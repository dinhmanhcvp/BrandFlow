"""
Sinh bộ Excel/CSV mẫu cho Data Hub demo Bếp Nhà Mộc, bám đúng hồ sơ docs/BepNhaMoc_BrandFlow.docx:
2 chi nhánh (Cầu Giấy chính, Hà Đông phụ), doanh thu 600–770 triệu/tháng, kênh app ~50% (hoa hồng 20–25%),
tại quán ~30%, Zalo/điện thoại ~12% (bữa tối gia đình ~220k), đơn nhóm văn phòng ~8% (350–900k),
bếp quá tải 11h15–12h45, không CRM, không đo lường quảng cáo, chi marketing thực tế ~15 triệu/tháng.

Dữ liệu là mô phỏng (hồ sơ cũng là mô phỏng), cố định hạt ngẫu nhiên để lần nào chạy cũng ra cùng một bộ file.

  python -m scripts.bnm_datahub.generate <thư_mục_ra>
"""

import csv
import os
import random
import shutil
import sys
from datetime import date, datetime, timedelta

from openpyxl import Workbook

SEED = 20260601
START, END = date(2026, 6, 1), date(2026, 11, 30)
WEEK1_DEC = (date(2026, 12, 1), date(2026, 12, 6))

# Doanh thu mục tiêu (triệu VND) theo tháng: hè chậm, mùa mưa đông hơn — trong khung 600–770 của hồ sơ
MONTH_TARGET = {6: 648, 7: 615, 8: 627, 9: 692, 10: 738, 11: 716, 12: 705}
BRANCH_SHARE = {"Cầu Giấy": 0.62, "Hà Đông": 0.38}

# (mã, tên, nhóm, giá bán, giá vốn ước tính) — món và khung giá theo mục 1.2, 1.3 của hồ sơ
MENU = [
  ("CVP01", "Cơm gà rim gừng", "Cơm văn phòng", 55000, 21000),
  ("CVP02", "Cơm thịt kho trứng", "Cơm văn phòng", 50000, 18500),
  ("CVP03", "Cơm cá kho", "Cơm văn phòng", 55000, 21500),
  ("CVP04", "Cơm bò xào cần tỏi", "Cơm văn phòng", 65000, 27000),
  ("CVP05", "Cơm sườn rim", "Cơm văn phòng", 60000, 23500),
  ("CVP06", "Cơm đậu phụ sốt cà", "Cơm văn phòng", 45000, 14500),
  ("CLM01", "Suất nhẹ gạo lứt ức gà", "Cơm lành mạnh", 65000, 24000),
  ("CLM02", "Cơm gạo lứt rau củ luộc", "Cơm lành mạnh", 59000, 19500),
  ("CLM03", "Gạo lứt cá hồi áp chảo", "Cơm lành mạnh", 79000, 34000),
  ("MGD01", "Canh cua rau rút", "Món gia đình", 65000, 26000),
  ("MGD02", "Rau luộc kho quẹt", "Món gia đình", 65000, 22000),
  ("MGD03", "Sườn rim (đĩa)", "Món gia đình", 110000, 44000),
  ("MGD04", "Đậu phụ sốt cà (đĩa)", "Món gia đình", 70000, 21000),
  ("MGD05", "Cá kho (niêu)", "Món gia đình", 120000, 48000),
  ("MGD06", "Thịt kho trứng (đĩa)", "Món gia đình", 95000, 36000),
  ("CB01", "Combo 2 người", "Combo", 180000, 68000),
  ("CB02", "Combo 2 người có canh cua", "Combo", 220000, 84000),
  ("CB03", "Combo dùng thử lần đầu", "Combo", 150000, 59000),
  ("DU01", "Trà đá", "Đồ uống", 10000, 2000),
  ("DU02", "Trà tắc", "Đồ uống", 20000, 5000),
  ("DU03", "Nước sấu", "Đồ uống", 25000, 7000),
  ("DU04", "Nước mơ", "Đồ uống", 25000, 7500),
  ("MT01", "Canh măng", "Món theo mùa", 65000, 24000),
  ("MT02", "Bún riêu", "Món theo mùa", 55000, 21000),
  ("MT03", "Lẩu nhỏ", "Món theo mùa", 290000, 118000),
  ("MT04", "Chè đậu đen", "Món theo mùa", 20000, 6000),
]
BY_CODE = {m[0]: m for m in MENU}
LUNCH = ["CVP01"] * 18 + ["CVP02"] * 15 + ["CVP03"] * 11 + ["CVP04"] * 8 + ["CVP05"] * 9 + ["CVP06"] * 6 + \
        ["CLM01"] * 6 + ["CLM02"] * 3 + ["CLM03"] * 2 + ["MT02"] * 3
DINNER = ["MGD01"] * 10 + ["MGD02"] * 7 + ["MGD03"] * 8 + ["MGD04"] * 7 + ["MGD05"] * 5 + ["MGD06"] * 8
DRINKS = ["DU01"] * 6 + ["DU02"] * 3 + ["DU03"] * 2 + ["DU04"] * 1
# Món theo mùa (mục 4.9): hè có nước sấu/mơ, mùa mưa (T9–T11) có canh măng, lẩu nhỏ
SEASONAL_DINNER = {9: ["MT01", "MT03"], 10: ["MT01", "MT03", "MT04"], 11: ["MT01", "MT03", "MT04"], 12: ["MT03"]}

# Tuần chạy giảm giá trên app khi doanh thu chậm (mục 6: "giảm giá app khi doanh thu giảm")
APP_PROMOS = [
  ("GrabFood", date(2026, 7, 6), date(2026, 7, 12), 0.15),
  ("ShopeeFood", date(2026, 7, 20), date(2026, 7, 26), 0.15),
  ("GrabFood", date(2026, 8, 10), date(2026, 8, 16), 0.15),
  ("ShopeeFood", date(2026, 8, 17), date(2026, 8, 23), 0.20),
  ("GrabFood", date(2026, 11, 2), date(2026, 11, 8), 0.10),
]
COMMISSION = {"GrabFood": 0.25, "ShopeeFood": 0.22}

# Facebook Ads "ngẫu nhiên khi chậm doanh thu" (mục 6) — không có cột đơn/chuyển đổi vì quán không đo
FB_ADS = [
  (date(2026, 6, 10), date(2026, 6, 23), "Com trua van phong Cau Giay", 4_500_000),
  (date(2026, 7, 1), date(2026, 7, 14), "Com trua van phong Cau Giay", 5_500_000),
  (date(2026, 7, 15), date(2026, 7, 31), "Bai dang thuc don - boost", 4_000_000),
  (date(2026, 8, 3), date(2026, 8, 23), "Com trua - ban kinh 3km", 7_000_000),
  (date(2026, 8, 24), date(2026, 8, 31), "Combo 2 nguoi Ha Dong", 3_000_000),
  (date(2026, 9, 14), date(2026, 9, 27), "Canh cua mua mua", 4_500_000),
  (date(2026, 10, 5), date(2026, 10, 18), "Com toi gia dinh - mua mua", 4_000_000),
  (date(2026, 11, 3), date(2026, 11, 16), "Com toi gia dinh Ha Dong", 5_500_000),
]
CONTENT_COSTS = [  # (ngày, khoản, số tiền) — chi lặt vặt chủ duyệt tay
  (date(2026, 6, 5), "Canva Pro (năm)", 1_490_000), (date(2026, 6, 20), "In tờ rơi 2.000 tờ - phát quanh văn phòng Cầu Giấy", 1_200_000),
  (date(2026, 7, 10), "In menu bàn Hà Đông", 650_000), (date(2026, 8, 2), "Tặng trà đá kèm suất trưa (tuần lễ)", 1_100_000),
  (date(2026, 9, 9), "Chụp ảnh món bằng điện thoại - đèn LED + nền gỗ", 850_000), (date(2026, 10, 12), "In thẻ tích điểm giấy (chưa dùng)", 700_000),
  (date(2026, 11, 20), "Túi giấy + nhãn dán đơn gia đình", 1_350_000),
]

STAFF = [("Chủ / quản lý vận hành", 1), ("Bếp trưởng", 2), ("Phụ bếp", 7), ("Nhân viên phục vụ", 8),
         ("Nhân viên bán thời gian", 5), ("Nhân viên đóng gói / giao hàng", 3), ("Admin / hỗ trợ marketing", 2)]
HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đỗ", "Bùi", "Đặng", "Ngô"]
DEM = ["Thị", "Văn", "Thu", "Minh", "Ngọc", "Quang", "Thanh", "Đức", "Hải", "Phương"]
TEN = ["Lan", "Hương", "Tuấn", "Hà", "Nam", "Trang", "Dũng", "Mai", "Long", "Hoa", "Sơn", "Linh", "Thảo", "Bình", "Quân"]
OFFICES = ["Tòa Duy Tân", "Tòa Trần Thái Tông", "Khu Dịch Vọng Hậu", "Tòa Hoàng Quốc Việt", "Tòa Phạm Hùng",
           "KĐT Văn Quán", "Tòa Quang Trung (Hà Đông)", "KĐT Mỗ Lao", "Tòa Nguyễn Trãi (Hà Đông)"]


def days(a: date, b: date):
  d = a
  while d <= b:
    yield d
    d += timedelta(days=1)


def money(x: float) -> int:
  return int(round(x / 1000.0)) * 1000


class World:
  """Toàn bộ đơn hàng sinh ra một lần, các file chỉ là các 'góc nhìn' khác nhau lên cùng dữ liệu."""

  def __init__(self, seed: int = SEED):
    self.r = random.Random(seed)
    self.pos, self.app, self.zalo = [], [], []
    self.contacts = {}
    self._bill = 0

  def _phone(self) -> str:
    return "09" + "".join(str(self.r.randint(0, 9)) for _ in range(8))

  def _name(self) -> str:
    return f"{self.r.choice(HO)} {self.r.choice(DEM)} {self.r.choice(TEN)}"

  def _promo(self, platform: str, d: date) -> float:
    return next((p for pl, a, b, p in APP_PROMOS if pl == platform and a <= d <= b), 0.0)

  def _scale(self, d: date) -> float:
    n_days = (date(d.year + d.month // 12, d.month % 12 + 1, 1) - date(d.year, d.month, 1)).days
    return MONTH_TARGET[d.month] / n_days / 25.3  # quy đổi mục tiêu tháng ra hệ số số đơn/ngày

  def build(self, start: date, end: date):
    for d in days(start, end):
      weekday = d.weekday() < 5
      s = self._scale(d)
      for branch, share in BRANCH_SHARE.items():
        k = s * share / 0.5
        self._dine_in(d, branch, int(self.r.gauss(33 if weekday else 19, 4) * k),
                      int(self.r.gauss(5 if weekday else 8, 1.5) * k))
        for platform, base in (("GrabFood", 51), ("ShopeeFood", 30)):
          promo = self._promo(platform, d)
          n = base * (1.0 if weekday else 0.7) * k * (1.28 if promo else 1.0)
          self._app_orders(d, branch, platform, int(self.r.gauss(n, n * 0.08)), promo)
        self._zalo_family(d, branch, int(self.r.gauss(8.2 * k, 1.5)))
        if weekday:
          self._zalo_group(d, branch, max(0, round(self.r.gauss(2.5 * k, 1.0))))
    return self

  def _lunch_time(self) -> datetime.time:
    m = int(self.r.triangular(10 * 60 + 40, 13 * 60 + 20, 11 * 60 + 55))
    return datetime(2026, 1, 1, m // 60, m % 60).time()

  def _dinner_time(self):
    m = int(self.r.triangular(17 * 60 + 30, 20 * 60 + 45, 18 * 60 + 50))
    return datetime(2026, 1, 1, m // 60, m % 60).time()

  def _dine_in(self, d, branch, n_lunch, n_dinner):
    for meal, n in (("trua", n_lunch), ("toi", n_dinner)):
      for _ in range(max(0, n)):
        self._bill += 1
        t = self._lunch_time() if meal == "trua" else self._dinner_time()
        bill = f"{'CG' if branch == 'Cầu Giấy' else 'HD'}{d:%y%m%d}-{self._bill % 10000:04d}"
        items = []
        if meal == "trua":
          for _ in range(self.r.choice([1, 1, 1, 1, 1, 2])):
            items.append((self.r.choice(LUNCH), 1))
          if self.r.random() < 0.15:
            items.append((self.r.choice(DRINKS), 1))
        else:
          pool = DINNER + SEASONAL_DINNER.get(d.month, []) * 3
          if self.r.random() < 0.3:
            items.append((self.r.choice(["CB01", "CB01", "CB02", "CB03"]), 1))
          for _ in range(self.r.randint(2, 4)):
            items.append((self.r.choice(pool), 1))
          items.append(("DU01", self.r.randint(2, 4)))
        for code, qty in items:
          price = BY_CODE[code][3]
          self.pos.append((d, t, bill, code, qty, price, branch))

  def _app_orders(self, d, branch, platform, n, promo):
    for i in range(max(0, n)):
      lunch = self.r.random() < 0.88
      if lunch:
        items = [(self.r.choice(LUNCH), 1)]
        if self.r.random() < 0.15:
          items.append((self.r.choice(LUNCH), 1))
        if self.r.random() < 0.25:
          items.append((self.r.choice(DRINKS[6:]), 1))
      else:  # cơm tối gia đình đặt qua app (persona Lan: 2 lần/tuần qua GrabFood)
        items = [(self.r.choice(["CB01", "CB02"]), 1)] if self.r.random() < 0.45 else \
                [(self.r.choice(DINNER), 1), (self.r.choice(DINNER), 1)]
      gross = sum(BY_CODE[c][3] * q for c, q in items)
      t = self._lunch_time() if lunch else self._dinner_time()
      oid = f"{'GF' if platform == 'GrabFood' else 'SPF'}-{d:%y%m%d}{self.r.randint(10000, 99999)}"
      late = lunch and datetime(2026, 1, 1, 11, 15).time() <= t <= datetime(2026, 1, 1, 12, 45).time() \
          and self.r.random() < 0.09
      self.app.append(dict(date=d, time=t, id=oid, platform=platform, branch=branch, items=items, gross=gross,
                           promo=money(gross * promo), late=late))

  def _contact(self, branch, group=False):
    if self.contacts and self.r.random() < (0.72 if group else 0.6):  # khách quen đặt lại
      key = self.r.choice([k for k, v in self.contacts.items() if v["group"] == group] or list(self.contacts))
      return self.contacts[key]
    phone = self._phone()
    c = dict(name=self._name(), phone=phone, branch=branch, group=group,
             office=self.r.choice(OFFICES) if group else None)
    self.contacts[phone] = c
    return c

  def _zalo_family(self, d, branch, n):
    for _ in range(max(0, n)):
      c = self._contact(branch)
      pool = DINNER + SEASONAL_DINNER.get(d.month, [])
      if self.r.random() < 0.5:
        items = [(self.r.choice(["CB01", "CB02", "CB01"]), 1)] + [(self.r.choice(pool), 1)] * self.r.randint(0, 1)
      else:
        items = [(self.r.choice(pool), 1) for _ in range(2)]
      self.zalo.append(dict(date=d, time=self._dinner_time(), contact=c, kind="Cơm tối gia đình", branch=branch,
                            items=items, source=self.r.choice(["Zalo", "Zalo", "Zalo", "Điện thoại", "Facebook inbox"])))

  def _zalo_group(self, d, branch, n):
    for _ in range(n):
      c = self._contact(branch, group=True)
      people = self.r.randint(5, 15)
      items = [(self.r.choice(LUNCH), 1) for _ in range(people)]
      if people >= 5:  # "Nhóm từ 5 người, bếp tặng trà tắc cả nhóm"
        items.append(("DU02", 0))
      self.zalo.append(dict(date=d, time=self._lunch_time(), contact=c, kind="Đơn nhóm văn phòng", branch=branch,
                            items=items, source="Zalo"))


# ─── Ghi file ────────────────────────────────────────────────────────────────

def _sheet(wb, title, header, rows, top=None):
  ws = wb.create_sheet(title)
  for line in top or []:
    ws.append(line)
  ws.append(header)
  for row in rows:
    ws.append(list(row))
  return ws


def _vn_phone(r, phone):
  """Số điện thoại gõ tay đủ kiểu như trong sổ thật: 09xx, +84, có dấu chấm."""
  x = r.random()
  if x < 0.2:
    return "+84" + phone[1:]
  if x < 0.35:
    return f"{phone[:4]}.{phone[4:7]}.{phone[7:]}"
  return phone


def write_pos(path, world, branch, start, end):
  wb = Workbook()
  wb.remove(wb.active)
  rows = [(d.strftime("%d/%m/%Y"), t.strftime("%H:%M"), bill, code, BY_CODE[code][1], BY_CODE[code][2], qty, price,
           qty * price, "Tại quán", f"Bếp Nhà Mộc {b}")
          for d, t, bill, code, qty, price, b in world.pos if b == branch and start <= d <= end]
  if branch == "Cầu Giấy":
    _sheet(wb, "ChiTiet_HoaDon", ["Ngày", "Giờ", "Số HĐ", "Mã món", "Tên món", "Nhóm thực đơn", "SL", "Đơn giá",
                                  "Thành tiền", "Kênh bán", "Cơ sở"], rows,
           top=[["BÁO CÁO CHI TIẾT HÓA ĐƠN — BẾP NHÀ MỘC CẦU GIẤY"], [f"Từ {start:%d/%m/%Y} đến {end:%d/%m/%Y}"], []])
  else:
    # Máy POS Hà Đông xuất kiểu khác: tên cột khác, có dòng "Cộng tháng" xen giữa
    ws = wb.create_sheet("SoBanHang")
    ws.append(["SỔ BÁN HÀNG CHI NHÁNH HÀ ĐÔNG"])
    ws.append([])
    ws.append(["Ngày bán", "Mã đơn", "Mặt hàng", "Nhóm", "Số lượng", "Giá", "Doanh thu", "Kênh", "Chi nhánh"])
    month, acc = None, 0
    for d, _, bill, code, qty, price, b in world.pos:
      if b != branch or not start <= d <= end:
        continue
      if month and d.month != month:
        ws.append([f"Cộng tháng {month}", None, None, None, None, None, acc, None, None])
        acc = 0
      month = d.month
      acc += qty * price
      ws.append([d, bill, BY_CODE[code][1], BY_CODE[code][2], qty, price, qty * price, "Tại quán", "Hà Đông"])
    ws.append([f"Cộng tháng {month}", None, None, None, None, None, acc, None, None])
  wb.create_sheet("Sheet2")
  wb.save(path)


def _app_lines(o):
  """Tách đơn app thành từng dòng món; khuyến mãi và hoa hồng chia theo tỷ lệ tiền món."""
  out = []
  for code, qty in o["items"]:
    gross = BY_CODE[code][3] * qty
    promo = money(o["promo"] * gross / o["gross"]) if o["gross"] else 0
    out.append((BY_CODE[code][1], qty, gross, promo, money((gross - promo) * COMMISSION[o["platform"]])))
  return out


def write_app_csv(path, world, platform, start, end):
  with open(path, "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["Order Date", "Order ID", "Store Name", "Channel", "Item Name", "Qty", "Gross Sales",
                "Merchant Discount", "Commission", "Net Payout"])
    for o in world.app:
      if o["platform"] != platform or not start <= o["date"] <= end:
        continue
      for name, qty, gross, promo, comm in _app_lines(o):
        w.writerow([o["date"].isoformat(), o["id"], f"Bếp Nhà Mộc - {o['branch']}", platform, name, qty,
                    gross, promo, comm, gross - promo - comm])


def write_shopee(path, world, start, end):
  wb = Workbook()
  wb.remove(wb.active)
  rows = []
  for o in world.app:
    if o["platform"] != "ShopeeFood" or not start <= o["date"] <= end:
      continue
    for name, qty, gross, promo, comm in _app_lines(o):
      rows.append((o["date"].strftime("%d/%m/%Y"), o["id"], o["branch"], name, qty, gross, promo, comm,
                   gross - promo - comm, "ShopeeFood"))
  _sheet(wb, "DonHoanTat", ["Ngày đặt", "Mã đơn", "Chi nhánh", "Tên món", "SL", "Tổng tiền món", "Khuyến mãi quán chịu",
                            "Phí dịch vụ", "Tiền về ví", "Kênh"], rows, top=[["ShopeeFood Partner — Đơn hoàn tất"], []])
  wb.save(path)


def write_zalo(path, world, start, end, contacts_sheet=True):
  wb = Workbook()
  wb.remove(wb.active)
  r = random.Random(SEED + 1)
  rows = []
  for o in world.zalo:
    if not start <= o["date"] <= end:
      continue
    dishes = {}
    for code, q in o["items"]:
      dishes[code] = dishes.get(code, 0) + q
    c = o["contact"]
    phone = _vn_phone(r, c["phone"])
    for code, q in dishes.items():
      rows.append((o["date"].strftime("%d/%m/%Y"), o["time"].strftime("%H:%M"),
                   c["name"] + (f" ({c['office']})" if c["office"] else ""), phone, o["kind"], BY_CODE[code][1],
                   max(q, 1), BY_CODE[code][3] * q, o["source"], o["branch"]))
  # Sổ do người nhà gõ lại từ tin nhắn: SĐT đủ kiểu, món tặng ghi 0 đồng
  _sheet(wb, f"DonZalo_DienThoai_{start.year}", ["Ngày", "Giờ giao", "Tên khách", "SĐT", "Loại đơn", "Món", "Số suất",
                                                  "Thành tiền", "Nguồn đơn", "Chi nhánh"], rows)
  contacts = [(c["name"], _vn_phone(r, c["phone"]), c["office"] or ("Hà Đông" if c["branch"] == "Hà Đông" else "Cầu Giấy"),
               "Nhóm văn phòng" if c["group"] else "Gia đình")
              for c in world.contacts.values()]
  if contacts_sheet:  # sổ tuần chỉ có đơn, danh bạ đã gửi từ lần đầu
    _sheet(wb, "DanhBa_KhachQuen", ["Tên khách hàng", "Số điện thoại", "Khu vực", "Nhóm khách"], contacts)
  wb.save(path)


def write_menu(path):
  wb = Workbook()
  wb.remove(wb.active)
  _sheet(wb, "ThucDon_GiaBan", ["Mã món", "Tên món", "Nhóm", "ĐVT", "Giá bán", "Giá vốn ước tính"],
         [(c, n, g, "Suất" if g in ("Cơm văn phòng", "Cơm lành mạnh") else "Phần", p, cost) for c, n, g, p, cost in MENU])
  wb.save(path)


def write_marketing(path, world):
  wb = Workbook()
  wb.remove(wb.active)
  r = random.Random(SEED + 3)
  fb = []
  for a, b, name, budget in FB_ADS:
    n = (b - a).days + 1
    for d in days(a, b):
      spend = money(budget / n * r.uniform(0.85, 1.15))
      reach = int(spend / r.uniform(38, 55))
      fb.append((d.isoformat(), name, spend, int(reach * r.uniform(1.4, 1.8)), reach, int(reach * r.uniform(0.006, 0.012)),
                 int(reach * r.uniform(0.0006, 0.0013))))
  # Xuất từ Trình quản lý quảng cáo: không có cột đơn hàng vì không gắn theo dõi (hồ sơ: "không đo lường")
  _sheet(wb, "QuangCao_Facebook", ["Ngày", "Tên chiến dịch", "Số tiền đã chi tiêu (VND)", "Lượt hiển thị", "Người tiếp cận",
                                   "Lượt click", "Tin nhắn"], fb)
  promo = []
  for platform, a, b, pct in APP_PROMOS:
    cost = sum(o["promo"] for o in world.app if o["platform"] == platform and a <= o["date"] <= b)
    promo.append((a.isoformat(), platform, f"Giảm {int(pct * 100)}% món trưa ({a:%d/%m}–{b:%d/%m})", cost,
                  "Quán tự trợ giá trên app"))
  _sheet(wb, "KhuyenMai_App", ["Ngày", "Kênh", "Chiến dịch", "Chi phí", "Ghi chú"], promo)
  _sheet(wb, "ChiKhac", ["Ngày", "Kênh", "Nội dung", "Chi phí"],
         [(d.isoformat(), "Ấn phẩm / nội dung", item, cost) for d, item, cost in CONTENT_COSTS])

  # Ngân sách: bảng tháng chủ tự đặt (~15 triệu) và bản nháp Tết theo mục 7 của hồ sơ — hai phiên bản, không cộng gộp
  monthly = []
  for m in range(6, 12):
    spent = sum(x[2] for x in fb if int(x[0][5:7]) == m) + sum(x[3] for x in promo if int(x[0][5:7]) == m) + \
            sum(c for d, _, c in CONTENT_COSTS if d.month == m)
    monthly.append((f"T{m:02d}/2026", "Marketing", "Facebook Ads + giảm giá app + ấn phẩm", 15_000_000, spent))
  _sheet(wb, "NganSach_MKT_2026", ["Tháng", "Hạng mục", "Chi tiết", "Ngân sách", "Thực chi"], monthly)
  tet = [("Facebook Ads (gia đình + nhóm văn phòng)", 8_000_000), ("Zalo broadcast danh sách có sẵn", 0),
         ("Chụp ảnh combo gia đình (1 buổi)", 2_500_000), ("Tăng hiển thị trên app (2 tuần đầu)", 5_500_000),
         ("Túi, nhãn dán đơn gia đình", 2_500_000), ("Dự phòng", 3_500_000)]
  _sheet(wb, "Tet_BanNhap_v1", ["Kỳ", "Hạng mục", "Ngân sách", "Ghi chú"],
         [("25/11–18/01", item, amt, "Bản nháp, chủ chưa duyệt") for item, amt in tet])
  wb.save(path)


def write_summary(path, world):
  wb = Workbook()
  wb.remove(wb.active)
  # Chỉ tiêu doanh thu tháng chủ quán đặt đầu năm (ma trận kênh × tháng) — đối chiếu với doanh thu thực từ POS/app/Zalo
  months = list(range(6, 12))
  goal = {6: 660, 7: 640, 8: 650, 9: 700, 10: 720, 11: 730}
  shares = {"GrabFood": 0.30, "ShopeeFood": 0.18, "Tại quán": 0.31, "Zalo / điện thoại": 0.13, "Đơn nhóm văn phòng": 0.08}
  header = ["Kênh bán"] + [f"T{m:02d}/2026" for m in months]
  rows = [[ch] + [int(goal[m] * sh * 1e6 // 1e6 * 1e6) for m in months] for ch, sh in shares.items()]
  _sheet(wb, "ChiTieu_DoanhThu_2026", header, rows, top=[["CHỈ TIÊU DOANH THU THEO KÊNH 2026 (VND)"], []])
  _sheet(wb, "ChiNhanh", ["Tên cửa hàng", "Loại", "Khu vực", "Tỉnh thành", "Số điểm"],
         [("Bếp Nhà Mộc Cầu Giấy", "Chi nhánh chính · ăn tại quán + giao", "Cầu Giấy", "Hà Nội", 1),
          ("Bếp Nhà Mộc Hà Đông", "Chi nhánh phụ · ăn tại quán + giao", "Hà Đông", "Hà Nội", 1)])
  wb.save(path)


def write_reviews(path, world):
  r = random.Random(SEED + 4)
  good = ["Cơm sạch, ăn như ở nhà", "Gà rim vừa miệng, không mặn", "Đóng gói cẩn thận", "Phần ăn vừa đủ no",
          "Canh cua ngon, rau tươi", "Giá hợp lý cho văn phòng", "Nhân viên nhắn Zalo nhanh"]
  bad_late = ["Giao trễ gần 30 phút giờ trưa", "Đặt 11h30 mà 12h20 mới tới", "Đơn nhóm giao thiếu 1 suất, gọi mãi mới bù"]
  bad_other = ["Hôm nay hơi mặn", "Hết món gà rim lúc 12h", "Canh hơi nguội", "Cơm khô"]
  with open(path, "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["Ngày đánh giá", "Nơi đánh giá", "Quán", "Giờ đặt", "Sao", "Khách viết", "Đã phản hồi"])
    for o in world.app:
      if r.random() > 0.016:
        continue
      if o["late"]:
        stars, text = r.choice([1, 2, 2, 3]), r.choice(bad_late)
      elif r.random() < 0.18:
        stars, text = r.choice([2, 3, 3]), r.choice(bad_other)
      else:
        stars, text = r.choice([4, 5, 5, 5]), r.choice(good)
      source = "Google Maps" if r.random() < 0.35 else o["platform"]
      # Hồ sơ: review "không được quản lý chủ động"
      w.writerow([o["date"].isoformat(), source, o["branch"], "" if source == "Google Maps" else o["time"].strftime("%H:%M"),
                  stars, text, "Có" if r.random() < 0.14 else ""])


def write_roster(path):
  r = random.Random(SEED + 5)
  wb = Workbook()
  wb.remove(wb.active)
  rows, n = [], 0
  for role, count in STAFF:
    for _ in range(count):
      n += 1
      branch = "Cầu Giấy" if n % 3 else "Hà Đông"
      lunch = r.randint(22, 26) if "bán thời gian" not in role else r.randint(10, 16)
      rows.append((f"NV{n:02d}", f"{r.choice(HO)} {r.choice(DEM)} {r.choice(TEN)}", role, branch, lunch,
                   r.randint(0, 20) if role not in ("Admin / hỗ trợ marketing",) else 0, r.randint(0, 14)))
  _sheet(wb, "ChamCong_T11", ["Mã NV", "Tên nhân viên", "Bộ phận", "Cơ sở", "Công ca trưa", "Công ca tối", "Giờ tăng ca"], rows,
         top=[["BẢNG CHẤM CÔNG THÁNG 11/2026"], []])
  wb.save(path)


FILES = [
  "01_POS_CauGiay_T6-T11_2026.xlsx", "02_POS_HaDong_T6-T11_2026.xlsx", "03_GrabFood_DoiSoat_T6-T11_2026.csv",
  "04_ShopeeFood_DonHang_T6-T11_2026.xlsx", "05_Zalo_DienThoai_DonHang_2026.xlsx", "06_ThucDon_GiaBan_2026.xlsx",
  "07_ChiPhi_Marketing_Va_NganSach_2026.xlsx", "08_ChiTieu_DoanhThu_Va_ChiNhanh_2026.xlsx",
  "09_DanhGia_GoogleMaps_App_2026.csv", "10_ChamCong_T11_2026.xlsx", "11_POS_CauGiay_T6-T11_2026 (ban sao).xlsx",
]
WEEK_FILES = [
  "POS_CauGiay_01-06_12_2026.xlsx", "GrabFood_DoiSoat_01-06_12_2026.csv", "Zalo_DonHang_01-06_12_2026.xlsx",
  "POS_CauGiay_01-06_12_2026 (ban sao).xlsx",
]


def generate(out_dir: str) -> World:
  world = World().build(START, WEEK1_DEC[1])
  base, week = os.path.join(out_dir, "BepNhaMoc_DataHub_Demo"), os.path.join(out_dir, "tuan1_T12")
  for d in (base, week):
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d)
  p = lambda name: os.path.join(base, name)
  write_pos(p(FILES[0]), world, "Cầu Giấy", START, END)
  write_pos(p(FILES[1]), world, "Hà Đông", START, END)
  write_app_csv(p(FILES[2]), world, "GrabFood", START, END)
  write_shopee(p(FILES[3]), world, START, END)
  write_zalo(p(FILES[4]), world, START, END)
  write_menu(p(FILES[5]))
  write_marketing(p(FILES[6]), world)
  write_summary(p(FILES[7]), world)
  write_reviews(p(FILES[8]), world)
  write_roster(p(FILES[9]))
  shutil.copyfile(p(FILES[0]), p(FILES[10]))  # bản sao kế toán gửi lại: phải bị chặn trùng

  a, b = WEEK1_DEC
  q = lambda name: os.path.join(week, name)
  write_pos(q(WEEK_FILES[0]), world, "Cầu Giấy", a, b)
  write_app_csv(q(WEEK_FILES[1]), world, "GrabFood", a, b)
  write_zalo(q(WEEK_FILES[2]), world, a, b, contacts_sheet=False)
  shutil.copyfile(q(WEEK_FILES[0]), q(WEEK_FILES[3]))
  return world


if __name__ == "__main__":
  out = sys.argv[1] if len(sys.argv) > 1 else "build/bnm_datahub"
  w = generate(out)
  rev = {}
  for d, _, _, _, q, p, _ in w.pos:
    rev[d.month] = rev.get(d.month, 0) + q * p
  for o in w.app:
    rev[o["date"].month] = rev.get(o["date"].month, 0) + o["gross"]
  for o in w.zalo:
    rev[o["date"].month] = rev.get(o["date"].month, 0) + sum(BY_CODE[c][3] * q for c, q in o["items"])
  print({m: round(v / 1e6) for m, v in sorted(rev.items())})
