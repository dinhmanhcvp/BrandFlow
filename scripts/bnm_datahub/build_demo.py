"""
Dựng dữ liệu cho màn Data Hub của phiên demo admin từ CHÍNH pipeline số hóa của backend:
sinh bộ Excel mẫu (generate.py) → đóng zip cho nút "Tải bộ Excel mẫu" → số hóa từng file bằng digitize_file
→ lưu báo cáo, catalog, câu hỏi ánh xạ, chỉ số, dòng mẫu và câu trả lời tính bằng SQL vào một file JSON.
Nhờ vậy mọi con số trên màn demo đúng bằng con số hệ thống tính ra khi khách tải đúng bộ file này lên.

  PYTHONPATH=. python scripts/bnm_datahub/build_demo.py
"""

import hashlib
import json
import os
import shutil
import sys
import tempfile
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ZIP_OUT = os.path.join(ROOT, "frontend/public/demo-data/BepNhaMoc_DataHub_Demo.zip")
JSON_OUT = os.path.join(ROOT, "frontend/src/mocks/bepNhaMocDataHub.json")
TENANT = "bnm_demo"

WORK = tempfile.mkdtemp(prefix="bnm_datahub_")
os.environ["BRANDFLOW_WAREHOUSE_DIR"] = os.path.join(WORK, "wh")
os.environ["BRANDFLOW_DISABLE_LLM_MAPPING"] = "1"  # chỉ heuristic: lần nào dựng cũng ra cùng kết quả

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generate as gen  # noqa: E402
from app.services.digitization import warehouse as wh  # noqa: E402
from app.services.digitization.data_brief import build_data_brief  # noqa: E402
from app.services.digitization.pipeline import digitize_file, remap_recipe  # noqa: E402
from app.services.digitization.query_tools import describe_table, list_tables, pending_questions, query_sql  # noqa: E402


def fmt_vnd(x: float) -> str:
  x = float(x or 0)
  if abs(x) >= 1e9:
    return f"{x / 1e9:.2f} tỷ".replace(".", ",")
  if abs(x) >= 1e6:
    return f"{x / 1e6:.1f} triệu".replace(".", ",")
  return f"{num(x)}đ"


def num(x: float) -> str:
  return f"{x:,.0f}".replace(",", ".")


def pct(x: float) -> str:
  return f"{x * 100:.0f}%"


def sha(path: str) -> str:
  with open(path, "rb") as f:
    return hashlib.sha256(f.read()).hexdigest()


def file_report(r: dict) -> dict:
  if r["status"] == "duplicate":
    return {"filename": r["filename"], "status": "duplicate",
            "error": f"Trùng mã băm SHA-256 với {r['duplicate_of']} — không nạp lại để tránh tính doanh thu hai lần"}
  return {"filename": r["filename"], "status": "digitized", "data_rows": r["data_rows"],
          "empty_sheets": r.get("empty_sheets") or [],
          "tables": [{"table_name": t["table_name"], "sheet": t["sheet"], "range": t["range"], "entity": t["entity"],
                      "data_rows": t["data_rows"], "issues": t["issues"]} for t in r["tables"]]}


def digitize(tenant: str, folder: str, names) -> list:
  out = []
  for name in names:
    path = os.path.join(folder, name)
    r = digitize_file(tenant, path, name, sha(path))
    if r["status"] == "duplicate":
      r["duplicate_of"] = r["duplicate_of"]["filename"]
    out.append(file_report(r))
  return out


def write_zip(folder: str) -> None:
  # Mốc thời gian cố định để zip dựng lại không đổi byte khi dữ liệu không đổi
  with zipfile.ZipFile(ZIP_OUT, "w", zipfile.ZIP_DEFLATED) as z:
    for name in gen.FILES:
      info = zipfile.ZipInfo(f"BepNhaMoc_DataHub_Demo/{name}", date_time=(2026, 12, 1, 8, 0, 0))
      info.compress_type = zipfile.ZIP_DEFLATED
      with open(os.path.join(folder, name), "rb") as f:
        z.writestr(info, f.read())


def raw_name(tenant: str, sheet: str) -> str:
  with wh.connect(tenant, read_only=True) as con:
    return con.execute("SELECT table_name FROM _tables WHERE sheet = ? ORDER BY created_at LIMIT 1", [sheet]).fetchone()[0]


def col(tenant: str, table: str, original: str) -> str:
  with wh.connect(tenant, read_only=True) as con:
    meta = wh.table_meta(con, table)
  return next(c["name"] for c in meta["columns"] if c["original"].lstrip("﻿") == original)


def brief_of(tenant: str) -> dict:
  b = build_data_brief(tenant)
  return {"files": b["files"], "insights": [{"key": i["key"], "text": i["text"]} for i in b["insights"]],
          "readiness": b["readiness"]}


def clone(src: str, dst: str) -> None:
  shutil.copyfile(wh.tenant_db_path(src), wh.tenant_db_path(dst))


def preview(tenant: str, name: str) -> dict:
  d = describe_table(tenant, name, sample_rows=5)
  if d["kind"] == "raw":
    d["issues"] = [i.get("message", "") for i in d.get("issues") or []]
  d.pop("context", None)
  return d


# ─── Câu trả lời tính bằng SQL ───────────────────────────────────────────────

BRANCH = "CASE WHEN store ILIKE '%Hà Đông%' THEN 'Hà Đông' ELSE 'Cầu Giấy' END"
CHANNEL = ("CASE WHEN channel IN ('GrabFood', 'ShopeeFood') THEN channel WHEN channel = 'Tại quán' THEN 'Tại quán' "
           "WHEN category = 'Đơn nhóm văn phòng' THEN 'Đơn nhóm văn phòng (Zalo)' ELSE 'Zalo / điện thoại / inbox' END")


def ask(tenant: str, sql: str) -> dict:
  return query_sql(tenant, sql, max_rows=50)


def lineage(tenant: str, sheets) -> list:
  with wh.connect(tenant, read_only=True) as con:
    rows = con.execute(
      f"SELECT filename, sheet, data_row_count FROM _tables WHERE sheet IN ({','.join('?' * len(sheets))}) "
      "ORDER BY data_row_count DESC", list(sheets)).fetchall()
  return [{"file": f, "sheet": s, "rows": n} for f, s, n in rows]


SALES_SHEETS = ["ChiTiet_HoaDon", "SoBanHang", "03_GrabFood_DoiSoat_T6-T11_2026", "DonHoanTat", "DonZalo_DienThoai_2026"]


def answers(t: str) -> dict:
  out = {}
  grab, shopee = raw_name(t, "03_GrabFood_DoiSoat_T6-T11_2026"), raw_name(t, "DonHoanTat")
  fb, reviews = raw_name(t, "QuangCao_Facebook"), raw_name(t, "09_DanhGia_GoogleMaps_App_2026")

  # 1) Món
  r = ask(t, "SELECT s.product_name AS mon, SUM(s.quantity) AS so_phan, SUM(s.revenue) AS doanh_thu, "
             "SUM(s.revenue) - SUM(s.quantity * p.unit_cost) AS lai_gop_uoc_tinh "
             "FROM sales_line s LEFT JOIN product p ON p.product_name = s.product_name "
             "GROUP BY 1 ORDER BY doanh_thu DESC LIMIT 8")
  total = ask(t, "SELECT SUM(revenue) AS t FROM sales_line")["rows"][0]["t"]
  top3 = sum(x["doanh_thu"] for x in r["rows"][:3])
  lines = [f"{i + 1}. {x['mon']}: {fmt_vnd(x['doanh_thu'])} ({num(x['so_phan'])} phần), lãi gộp ước tính {fmt_vnd(x['lai_gop_uoc_tinh'])}"
           for i, x in enumerate(r["rows"][:5])]
  out["products"] = {
    "answer": "Món theo doanh thu T6–T11/2026 (gộp POS 2 chi nhánh, GrabFood, ShopeeFood và sổ Zalo):\n" + "\n".join(lines)
              + f"\n\nBa món cơm văn phòng đầu bảng chiếm {pct(top3 / total)} doanh thu — ứng viên tự nhiên cho 3 món chủ lực "
              "mà hồ sơ đặt mục tiêu. Lãi gộp tính theo giá vốn ước tính trong file thực đơn, chưa trừ hoa hồng app.",
    "sql": r["sql"], "data": r["rows"], "lineage": lineage(t, SALES_SHEETS + ["ThucDon_GiaBan"])}

  # 2) Tháng
  r = ask(t, "SELECT strftime(date, '%Y-%m') AS thang, SUM(revenue) AS doanh_thu, COUNT(DISTINCT order_id) AS so_don "
             "FROM sales_line GROUP BY 1 ORDER BY 1")
  rows = r["rows"]
  lo, hi = min(rows, key=lambda x: x["doanh_thu"]), max(rows, key=lambda x: x["doanh_thu"])
  assert 600e6 <= lo["doanh_thu"] and hi["doanh_thu"] <= 770e6, "câu trả lời khẳng định khung 600–770 triệu của hồ sơ"
  out["monthly"] = {
    "answer": "Doanh thu theo tháng:\n" + "\n".join(f"• {x['thang']}: {fmt_vnd(x['doanh_thu'])} ({num(x['so_don'])} đơn)"
                                                     for x in rows)
              + f"\n\nThấp nhất {lo['thang']} ({fmt_vnd(lo['doanh_thu'])}), cao nhất {hi['thang']} ({fmt_vnd(hi['doanh_thu'])}): "
              "mùa hè chậm, vào mùa mưa đơn cơm tối gia đình và canh nóng tăng. Cả 6 tháng nằm trong khung 600–770 triệu của hồ sơ.",
    "sql": r["sql"], "data": rows, "lineage": lineage(t, SALES_SHEETS)}

  # 3) Kênh + hoa hồng
  r = ask(t, f"SELECT {CHANNEL} AS kenh, SUM(revenue) AS doanh_thu, ROUND(SUM(revenue) / (SELECT SUM(revenue) FROM sales_line), 3) AS ty_trong "
             "FROM sales_line GROUP BY 1 ORDER BY doanh_thu DESC")
  cg, cs = col(t, grab, "Commission"), col(t, shopee, "Phí dịch vụ")
  fee = ask(t, f"SELECT (SELECT SUM(TRY_CAST({cg} AS DOUBLE)) FROM {grab}) AS grab_fee, "
               f"(SELECT SUM(TRY_CAST({cs} AS DOUBLE)) FROM {shopee}) AS shopee_fee")["rows"][0]
  fees = fee["grab_fee"] + fee["shopee_fee"]
  app_rev = sum(x["doanh_thu"] for x in r["rows"] if x["kenh"] in ("GrabFood", "ShopeeFood"))
  assert 0.45 <= app_rev / total <= 0.55, "hồ sơ: app ~50% doanh thu"
  shift = total / 6 * 0.10
  out["channels"] = {
    "answer": "Tỷ trọng doanh thu theo kênh:\n" + "\n".join(f"• {x['kenh']}: {fmt_vnd(x['doanh_thu'])} ({pct(x['ty_trong'])})" for x in r["rows"])
              + f"\n\nHoa hồng app đã trả 6 tháng: {fmt_vnd(fees)} (GrabFood {fmt_vnd(fee['grab_fee'])}, ShopeeFood {fmt_vnd(fee['shopee_fee'])}), "
              f"bằng {pct(fees / app_rev)} doanh thu qua app. Nếu 10% doanh thu (~{fmt_vnd(shift)}/tháng) chuyển sang đặt trực tiếp qua Zalo, "
              f"quán bớt khoảng {fmt_vnd(shift * 0.20)}–{fmt_vnd(shift * 0.25)} hoa hồng mỗi tháng.",
    "sql": r["sql"] + f";\n-- hoa hồng: cột '{cg}' của {grab} và '{cs}' của {shopee}", "data": r["rows"],
    "lineage": lineage(t, SALES_SHEETS)}

  # 4) Tuần giảm giá trên app
  cases = " OR ".join(f"(channel = '{p}' AND date BETWEEN DATE '{a}' AND DATE '{b}')" for p, a, b, _ in gen.APP_PROMOS)
  r = ask(t, f"SELECT channel AS kenh, CASE WHEN {cases} THEN 'Tuần giảm giá' ELSE 'Tuần thường' END AS loai_tuan, "
             "ROUND(COUNT(DISTINCT order_id) / COUNT(DISTINCT date), 1) AS don_moi_ngay, "
             "ROUND(SUM(revenue) / COUNT(DISTINCT date)) AS doanh_thu_moi_ngay "
             "FROM sales_line WHERE channel IN ('GrabFood', 'ShopeeFood') AND date BETWEEN DATE '2026-07-01' AND DATE '2026-08-31' "
             "GROUP BY 1, 2 ORDER BY 1, 2")
  promo_cost = ask(t, "SELECT SUM(amount) AS c FROM marketing_spend WHERE note ILIKE '%trợ giá%'")["rows"][0]["c"]
  by = {(x["kenh"], x["loai_tuan"]): x for x in r["rows"]}
  lift = {k: by[(k, "Tuần giảm giá")]["don_moi_ngay"] / by[(k, "Tuần thường")]["don_moi_ngay"] - 1 for k in ("GrabFood", "ShopeeFood")}
  out["promos"] = {
    "answer": f"5 tuần giảm giá 10–20% trên app (T7, T8, T11) tốn {fmt_vnd(promo_cost)} tiền quán tự trợ giá. "
              f"Trong T7–T8, số đơn/ngày tuần giảm giá cao hơn tuần thường: GrabFood {lift['GrabFood']:+.0%}, ShopeeFood {lift['ShopeeFood']:+.0%}.\n\n"
              "Đơn tăng ngắn hạn nhưng quán vừa trợ giá vừa trả hoa hồng trên phần còn lại, và dữ liệu không cho biết khách mới hay khách quen "
              "(app không trả SĐT). Hồ sơ khuyến nghị giảm giá app tối đa 2 lần/tháng và kết thúc mỗi đợt bằng lời mời đặt lại qua Zalo.",
    "sql": r["sql"], "data": r["rows"], "lineage": lineage(t, SALES_SHEETS[2:4] + ["KhuyenMai_App"])}

  # 5) Marketing / CAC
  amt, lead = col(t, fb, "Số tiền đã chi tiêu (VND)"), col(t, fb, "Tin nhắn")
  r = ask(t, f"SELECT strftime(date, '%Y-%m') AS thang, SUM(amount) AS khuyen_mai_va_an_pham FROM marketing_spend GROUP BY 1 ORDER BY 1")
  fbm = ask(t, f"SELECT strftime({col(t, fb, 'Ngày')}, '%Y-%m') AS thang, SUM(TRY_CAST({amt} AS DOUBLE)) AS facebook_ads, "
               f"SUM(TRY_CAST({lead} AS DOUBLE)) AS tin_nhan FROM {fb} GROUP BY 1 ORDER BY 1")
  merged = {x["thang"]: {"thang": x["thang"], "khuyen_mai_va_an_pham": x["khuyen_mai_va_an_pham"], "facebook_ads": 0, "tin_nhan": 0}
            for x in r["rows"]}
  for x in fbm["rows"]:
    merged.setdefault(x["thang"], {"thang": x["thang"], "khuyen_mai_va_an_pham": 0})
    merged[x["thang"]].update(facebook_ads=x["facebook_ads"], tin_nhan=x["tin_nhan"])
  data = [dict(v, tong=v["khuyen_mai_va_an_pham"] + v["facebook_ads"]) for _, v in sorted(merged.items())]
  spend = sum(x["tong"] for x in data)
  peak = sorted(data, key=lambda x: -x["tong"])[:2]
  out["marketing"] = {
    "answer": f"Chi marketing T6–T11: {fmt_vnd(spend)}, trung bình {fmt_vnd(spend / 6)}/tháng (hồ sơ ghi ~15 triệu). "
              f"Tháng chi nhiều nhất là {peak[0]['thang']} ({fmt_vnd(peak[0]['tong'])}) và {peak[1]['thang']} ({fmt_vnd(peak[1]['tong'])}) "
              "— đúng lúc doanh thu chậm, quán bật Facebook Ads và giảm giá app.\n\n"
              "Không tính được CAC hay số đơn do quảng cáo: file Facebook Ads chỉ có hiển thị, click, tin nhắn — không có cột đơn, "
              "và đơn trên POS/app không ghi nguồn quảng cáo. Muốn đo, mỗi chiến dịch cần mã QR hoặc đường dẫn Zalo riêng.",
    "sql": r["sql"] + ";\n" + fbm["sql"], "data": data, "lineage": lineage(t, ["QuangCao_Facebook", "KhuyenMai_App", "ChiKhac"])}

  # 6) Khách Zalo
  r = ask(t, "WITH k AS (SELECT customer_phone, COUNT(DISTINCT date) AS so_lan, SUM(revenue) AS chi_tieu, "
             "  BOOL_OR(category = 'Đơn nhóm văn phòng') AS nhom FROM sales_line WHERE customer_phone IS NOT NULL GROUP BY 1) "
             "SELECT CASE WHEN nhom THEN 'Đầu mối đơn nhóm văn phòng' ELSE 'Khách cơm tối gia đình' END AS nhom_khach, "
             "COUNT(*) AS so_khach, COUNT(*) FILTER (WHERE so_lan > 1) AS dat_lai, ROUND(AVG(chi_tieu)) AS chi_tieu_tb "
             "FROM k GROUP BY 1 ORDER BY 1")
  known = ask(t, "SELECT SUM(revenue) FILTER (WHERE customer_phone IS NOT NULL) / SUM(revenue) AS r FROM sales_line")["rows"][0]["r"]
  n = sum(x["so_khach"] for x in r["rows"])
  again = sum(x["dat_lai"] for x in r["rows"])
  out["customers"] = {
    "answer": f"Chỉ {pct(known)} doanh thu có SĐT khách — toàn bộ từ sổ đơn Zalo / điện thoại / inbox. "
              "Khách app (50% doanh thu) và khách ăn tại quán không để lại thông tin, đúng như hồ sơ: chưa có CRM.\n\n"
              f"Trong {num(n)} khách có SĐT, {num(again)} người ({pct(again / n)}) đã đặt từ 2 lần trở lên. "
              + "Đầu mối đơn nhóm văn phòng (persona Lan) chi tiêu trung bình cao nhất — nhóm nên chăm sóc qua Zalo trước tiên.",
    "sql": r["sql"], "data": r["rows"], "lineage": lineage(t, ["DonZalo_DienThoai_2026", "DanhBa_KhachQuen"])}

  # 7) Chi nhánh
  r = ask(t, f"SELECT {BRANCH} AS chi_nhanh, {CHANNEL} AS kenh, SUM(revenue) AS doanh_thu FROM sales_line GROUP BY 1, 2 ORDER BY 1, 3 DESC")
  tot = {}
  for x in r["rows"]:
    tot[x["chi_nhanh"]] = tot.get(x["chi_nhanh"], 0) + x["doanh_thu"]
  out["branches"] = {
    "answer": "Doanh thu 6 tháng theo chi nhánh: " + ", ".join(f"{b} {fmt_vnd(v)} ({pct(v / total)})" for b, v in tot.items())
              + ".\n\nTên chi nhánh mỗi nguồn ghi một kiểu ('Bếp Nhà Mộc Cầu Giấy', 'Bếp Nhà Mộc - Cầu Giấy', 'Cầu Giấy'…) — "
              "truy vấn đã gom về 2 chi nhánh trước khi cộng.",
    "sql": r["sql"], "data": r["rows"], "lineage": lineage(t, SALES_SHEETS)}

  # 8) Đánh giá thấp
  stars, text, when, replied = (col(t, reviews, c) for c in ("Sao", "Khách viết", "Giờ đặt", "Đã phản hồi"))
  r = ask(t, f"SELECT CASE WHEN TRY_CAST({stars} AS INT) <= 2 THEN '1–2 sao' WHEN TRY_CAST({stars} AS INT) = 3 THEN '3 sao' ELSE '4–5 sao' END AS muc, "
             f"COUNT(*) AS so_danh_gia, COUNT(*) FILTER (WHERE {when} BETWEEN '11:15' AND '12:45') AS don_gio_cao_diem, "
             f"COUNT(*) FILTER (WHERE {text} ILIKE '%trễ%' OR {text} ILIKE '%tới%' OR {text} ILIKE '%thiếu%') AS giao_tre_thieu, "
             f"COUNT(*) FILTER (WHERE {replied} = 'Có') AS da_phan_hoi FROM {reviews} GROUP BY 1 ORDER BY 1")
  low = next(x for x in r["rows"] if x["muc"] == "1–2 sao")
  allr = sum(x["so_danh_gia"] for x in r["rows"])
  rep = sum(x["da_phan_hoi"] for x in r["rows"])
  avg = ask(t, f"SELECT AVG(TRY_CAST({stars} AS DOUBLE)) AS a FROM {reviews}")["rows"][0]["a"]
  assert avg < 4.3, "câu trả lời khẳng định điểm trung bình dưới mốc 4,3"
  out["reviews"] = {
    "answer": f"{allr} đánh giá (Google Maps, GrabFood, ShopeeFood), trung bình {f"{avg:.2f}".replace(".", ",")} sao — dưới mốc 4,3 hồ sơ đặt ra.\n\n"
              f"{low['so_danh_gia']} đánh giá 1–2 sao: {low['giao_tre_thieu']} là giao trễ / thiếu suất, và {low['don_gio_cao_diem']} đơn đặt "
              "trong khung 11h15–12h45 — đúng giờ bếp quá tải theo hồ sơ.\n\n"
              f"Mới phản hồi {rep}/{allr} đánh giá ({pct(rep / allr)}); quy chuẩn là phản hồi mọi review trong 48 giờ.",
    "sql": r["sql"], "data": r["rows"], "lineage": lineage(t, ["09_DanhGia_GoogleMaps_App_2026"])}
  return out


# ─── Dựng ────────────────────────────────────────────────────────────────────

def main():
  files_dir = os.path.join(WORK, "files")
  gen.generate(files_dir)
  base, week = os.path.join(files_dir, "BepNhaMoc_DataHub_Demo"), os.path.join(files_dir, "tuan1_T12")
  write_zip(base)

  reports = digitize(TENANT, base, gen.FILES)
  # Chủ quán đã trả lời từ lần tải trước: bảng đánh giá giữ là bảng riêng, không phải doanh thu
  review_recipe = next(q["recipe_id"] for q in pending_questions(TENANT)
                       if any(a["sheet"].startswith("09_DanhGia") for a in q["applies_to"]))
  remap_recipe(TENANT, review_recipe, "custom", {})

  catalog = list_tables(TENANT)
  questions = pending_questions(TENANT)
  brief = brief_of(TENANT)
  before = {t["table"]: t["rows"] for t in catalog["canonical_tables"]}
  old_keys = {i["text"] for i in brief["insights"]}

  # Thử trả lời từng câu hỏi trên bản sao kho để biết xác nhận sẽ mở thêm bao nhiêu dòng, chỉ số nào
  for q in questions:
    tmp = f"{TENANT}_q"
    clone(TENANT, tmp)
    cmap, value_col = dict(q["column_map"]), None
    for item in q["questions"]:
      if item.get("kind") == "unpivot":
        value_col = item["suggestion"]
      elif item["column"] == "Số tiền đã chi tiêu (VND)":
        cmap[item["column"]] = "amount"
      elif item["column"] == "Số suất":
        cmap[item["column"]] = "quantity"
    remap_recipe(tmp, q["recipe_id"], q["entity"], cmap, value_col)
    after = {t["table"]: t["rows"] for t in list_tables(tmp)["canonical_tables"]}
    q["unlock_rows"] = max(0, after.get(q["entity"], 0) - before.get(q["entity"], 0))
    after_brief = brief_of(tmp)
    new = [i for i in after_brief["insights"] if i["text"] not in old_keys]
    q["unlock_insights"] = new if q["unlock_rows"] else []
    q["unlock_score"] = after_brief["readiness"]["score"] - brief["readiness"]["score"]
    os.remove(wh.tenant_db_path(tmp))

  previews = {t["table"]: preview(TENANT, t["table"]) for t in catalog["canonical_tables"]}
  previews.update({t["table"]: preview(TENANT, t["table"]) for t in catalog["raw_tables"]})
  qa = answers(TENANT)

  # Lô tải trực tiếp trên sân khấu: tuần đầu tháng 12 (kèm một bản sao để thấy chặn trùng)
  clone(TENANT, f"{TENANT}_w")
  week_reports = digitize(f"{TENANT}_w", week, gen.WEEK_FILES)
  assert [r["status"] for r in week_reports].count("duplicate") == 1 and reports[-1]["status"] == "duplicate"
  week_catalog = list_tables(f"{TENANT}_w")
  wk = query_sql(f"{TENANT}_w", "SELECT SUM(revenue) AS r, COUNT(DISTINCT order_id) AS n FROM sales_line "
                                "WHERE date >= DATE '2026-12-01'")["rows"][0]
  week_new = {t["table"] for t in week_catalog["raw_tables"]} - {t["table"] for t in catalog["raw_tables"]}
  previews.update({name: preview(f"{TENANT}_w", name) for name in week_new})
  week = {
    "reports": week_reports,
    "canonical_tables": week_catalog["canonical_tables"],
    "raw_tables": [t for t in week_catalog["raw_tables"] if t["table"] in week_new],
    "files": week_catalog["files"], "data_rows": week_catalog["data_rows"],
    "last_sales_date": brief_of(f"{TENANT}_w")["readiness"]["last_sales_date"],
    "insight": {"key": "week1_dec", "text": f"Tuần 01–06/12/2026 (Cầu Giấy tại quán, GrabFood, sổ Zalo): {fmt_vnd(wk['r'])} "
                                           f"từ {num(wk['n'])} đơn. Bản sao file POS gửi lại đã bị chặn trùng."},
  }

  data = {"reports": reports, "catalog": catalog, "questions": questions, "brief": brief, "previews": previews,
          "answers": qa, "week_batch": week}
  with open(JSON_OUT, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1, default=str)
    f.write("\n")
  print(json.dumps({"files": catalog["files"], "rows": catalog["data_rows"], "score": brief["readiness"]["score"],
                    "questions": [(q["recipe_id"], q["entity"], q["unlock_rows"]) for q in questions]}, ensure_ascii=False))
  shutil.rmtree(WORK, ignore_errors=True)


if __name__ == "__main__":
  main()
