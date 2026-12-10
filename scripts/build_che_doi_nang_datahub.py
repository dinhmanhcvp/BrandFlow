"""Tạo bộ file Excel/CSV "lộn xộn" của hộ Chè Đồi Nắng cho demo Data Hub (bản Thái Nguyên).

Ra frontend/public/demo-data/CheDoiNang_DataHub_Demo.zip, cùng tên file với CDN_INITIAL_UPLOAD_REPORTS
(frontend/src/mocks/cheDoiNangDataHubDemo.ts). Hộ giả định; tên khách, doanh nghiệp, thương lái đều là tên giả.
Chạy: PYTHONIOENCODING=utf-8 python scripts/build_che_doi_nang_datahub.py
"""
import csv
import io
import random
import shutil
import zipfile
from datetime import date, timedelta
from pathlib import Path

from openpyxl import Workbook

ROOT = Path(__file__).resolve().parents[1]
OUT_ZIP = ROOT / "frontend" / "public" / "demo-data" / "CheDoiNang_DataHub_Demo.zip"
FOLDER = "CheDoiNang_DataHub_Demo"
rnd = random.Random(2026)

KHACH = [
    ("Phạm Văn Bình", "0912 4{:02d} 318", "Hải Phòng"), ("Nguyễn Thu Hà", "098.36{:02d}.214", "Bắc Ninh"),
    ("Trần Minh Đức", "+84 904 2{:02d} 771", "Cầu Giấy, Hà Nội"), ("Lê Thị Hương", "09036{:02d}552", "Thanh Xuân, Hà Nội"),
    ("Mai Lan Anh", "0336 1{:02d} 908", "Đống Đa, Hà Nội"), ("Đỗ Quang Huy", "84 915 8{:02d} 014", "TP Thái Nguyên"),
    ("Vũ Thị Nga", "0977.4{:02d}.360", "Hà Đông, Hà Nội"), ("Hoàng Văn Tâm", "0868 2{:02d} 445", "Lê Chân, Hải Phòng"),
    ("Bùi Thu Trang", "0985 0{:02d} 219", "Long Biên, Hà Nội"), ("Khách lẻ chợ", "", "Tân Cương"),
]
HANG = [  # mã, tên, loại, gram/đv, giá
    ("CDN-MC-200", "Chè móc câu Tân Cương túi 200g", "Móc câu", 200, 120000),
    ("CDN-MC-500", "Chè móc câu Tân Cương túi 500g", "Móc câu", 500, 300000),
    ("CDN-BUP-500", "Chè búp túi 500g", "Chè búp", 500, 175000),
    ("CDN-NT-100", "Nõn tôm hộp 100g", "Nõn tôm", 100, 120000),
    ("CDN-XUAN-200", "Chè xuân đầu lứa túi 200g", "Móc câu", 200, 150000),
]
THUONG_LAI = [("Anh Tú (mối chợ Thái)", "0913 552 xxx"), ("Chị Loan (bao tiêu đi Hà Nội)", "0986 140 xxx"), ("Anh Khải (xe hàng đi Lạng Sơn)", "0974 668 xxx")]
DOANH_NGHIEP = [
    ("Công ty TNHH Kế toán An Khang", "Chị Hương", "0904 2xx 118", 80), ("Công ty CP Công nghệ Sao Bắc", "Anh Quân", "0983 5xx 774", 150),
    ("Văn phòng Luật Ngọc Minh", "Chị Lan", "0912 6xx 905", 60), ("Công ty TNHH Dược Phúc Thành", "Anh Sơn", "0969 1xx 502", 120),
    ("Công ty CP Xây dựng Hưng Đạt", "Chị Thảo", "0936 1xx 088", 100), ("Công ty TNHH In Bao bì Minh Phát", "Anh Hải", "0948 3xx 220", 40),
]


def d(start: date, end: date) -> date:
    return start + timedelta(days=rnd.randint(0, (end - start).days))


def fmt(x: date, style: int) -> str:
    # sổ tay ghi ngày mỗi lúc một kiểu
    return [x.strftime("%d/%m/%Y"), x.strftime("%d-%m-%y"), x.isoformat()][style % 3]


def title(ws, text: str, ncol: int):
    ws.append([text] + [None] * (ncol - 1))
    ws.merge_cells(start_row=ws.max_row, start_column=1, end_row=ws.max_row, end_column=ncol)


def sales_rows(n: int, start: date, end: date, prefix: str):
    rows = []
    for i in range(1, n + 1):
        k = rnd.choice(KHACH)
        h = rnd.choice(HANG)
        sl = rnd.randint(1, 4)
        day = d(start, end)
        rows.append([fmt(day, i), f"{prefix}-{day:%m%d}-{i:03d}", k[0], k[1].format(rnd.randint(10, 99)) if k[1] else "", h[0], h[1], h[2], sl, h[3] * sl, h[4], h[4] * sl, rnd.choice(["Tại lò", "Chợ Tân Cương", "Tại lò"])])
    return sorted(rows, key=lambda r: r[1])


def file01(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "SoBanLe_2026"
    head = ["Ngày", "Số phiếu", "Tên khách", "SĐT", "Mã hàng", "Tên hàng", "Loại chè", "SL (túi)", "Khối lượng (g)", "Đơn giá", "Thành tiền", "Nơi bán"]
    title(ws, "HỘ KINH DOANH CHÈ ĐỒI NẮNG — SỔ BÁN LẺ TẠI LÒ & CHỢ TÂN CƯƠNG NĂM 2026", len(head))
    ws.append(["Xóm Nam Đồng, Tân Cương, TP Thái Nguyên — con gái chủ hộ ghi lại từ sổ tay; đơn vị: đồng"] + [None] * (len(head) - 1))
    ws.append([None] * len(head))
    ws.append(head)
    rows = sales_rows(180, date(2026, 1, 3), date(2026, 11, 29), "BL")
    for i, r in enumerate(rows, 1):
        ws.append(r)
        if i % 45 == 0:  # dòng cộng trang viết tay giữa sổ
            ws.append([None, None, None, None, None, "Cộng trang", None, None, None, None, sum(x[10] for x in rows[i - 45:i]), None])
    ws2 = wb.create_sheet("DoiTui_HoanHang")
    title(ws2, "SỔ ĐỔI TÚI & HOÀN HÀNG 2026", 8)
    ws2.append(["Ngày", "Số phiếu gốc", "Tên hàng", "SL", "Giá trị", "Lý do", "Kênh", "Người xử lý"])
    reasons = [("Chè cũ, nhạt hương (túi chưa ghi ngày sao)", "Shopee"), ("Túi zip rách, chè bị ẩm", "Shopee"), ("Giao nhầm chè búp thay móc câu", "Zalo"), ("Khách đổi ý", "Shopee")]
    for i in range(1, 29):
        h = rnd.choice(HANG)
        why, kenh = reasons[0] if i <= 12 else rnd.choice(reasons)
        day = d(date(2026, 2, 1), date(2026, 11, 28)) if why != reasons[0][0] else d(date(2026, 2, 1), date(2026, 9, 30))
        ws2.append([fmt(day, 0), f"SPF-{day:%y%m%d}{i:03d}", h[1], 1, h[4], why, kenh, rnd.choice(["Hà", "Ông Thành"])])
    wb.save(path)


def file02(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "PhieuCan_T1_T11"
    head = ["Ngày cân", "Số phiếu", "Thương lái", "SĐT", "Loại chè", "Số kg", "Giá/kg", "Thành tiền", "Trả ngay", "Còn nợ"]
    title(ws, "PHIẾU CÂN BÁN CHÈ CHO THƯƠNG LÁI — CHÈ ĐỒI NẮNG 2026", len(head))
    ws.append(["Giá thương lái đặt theo từng chuyến; vụ hè bị ép giá"] + [None] * (len(head) - 1))
    ws.append([None] * len(head))
    ws.append(head)
    for i in range(1, 121):
        day = d(date(2026, 1, 5), date(2026, 11, 28))
        tl = rnd.choice(THUONG_LAI)
        loai = "Chè búp (bao)" if rnd.random() < 0.69 else "Móc câu (bao)"
        he = 5 <= day.month <= 8
        gia = (rnd.choice([240000, 250000, 255000]) if he else rnd.choice([260000, 270000])) if loai.startswith("Chè búp") else (rnd.choice([420000, 430000]) if he else rnd.choice([440000, 460000]))
        kg = rnd.randint(12, 40)
        tien = kg * gia
        tra = tien if rnd.random() > 0.38 else round(tien * 0.5, -3)
        ws.append([fmt(day, i), f"PC-TL-{day:%m%d}-{i:02d}", tl[0], tl[1], loai, kg, gia, tien, tra, tien - tra])
    wb.save(path)


def file03(path: Path):
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Ngày đặt hàng", "Mã đơn hàng", "Tên sản phẩm", "Phân loại", "Số lượng", "Giá gốc", "Voucher shop", "Tổng tiền", "Phí cố định", "Phí thanh toán", "Doanh thu thực nhận"])
    total = 0
    for i in range(1, 161):
        day = d(date(2026, 1, 2), date(2026, 11, 29))
        h = rnd.choice(HANG[:4])
        sl = rnd.randint(1, 3)
        goc = h[4] * sl
        vc = round(goc * rnd.choice([0, 0, 0.05, 0.1]), -3)
        tong = goc - vc
        co_dinh, tt = round(tong * 0.09, -2), round(tong * 0.04, -2)
        nhan = tong - co_dinh - tt
        total += nhan
        w.writerow([day.isoformat(), f"{day:%y%m%d}SHP{rnd.randint(1000, 9999)}", h[1], h[2], sl, goc, vc, tong, co_dinh, tt, nhan])
    w.writerow(["Tổng", "", "", "", "", "", "", "", "", "", total + 120000])  # lệch 1 đơn hoàn sau kỳ
    path.write_text(buf.getvalue(), encoding="utf-8-sig")


def file04(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "DonZalo_FB_2026"
    head = ["Ngày chốt", "Mã đơn", "Tên khách", "SĐT Zalo", "Tỉnh/TP", "Hàng đặt", "SL", "Đơn giá", "Phí ship", "Tổng thu", "Kênh (Zalo/FB)"]
    title(ws, "ĐƠN KHÁCH QUEN QUA ZALO & FACEBOOK — CHÈ ĐỒI NẮNG", len(head))
    ws.append(head)
    for i in range(1, 151):
        day = d(date(2026, 1, 2), date(2026, 11, 29))
        k = rnd.choice(KHACH[:9])
        h = rnd.choice(HANG)
        sl = rnd.randint(1, 4)
        ship = rnd.choice([0, 20000, 30000])
        ws.append([fmt(day, i), f"ZL-{day:%y%m}-{i:04d}", k[0], k[1].format(rnd.randint(10, 99)), k[2], h[1], sl, h[4], ship, h[4] * sl, rnd.choice(["Zalo", "Zalo", "Facebook"])])
    ws2 = wb.create_sheet("QuangCao_TuChay_FB_Zalo")
    ws2.append(["Ngày", "Nền tảng", "Bài / Chiến dịch", "Tiếp cận", "Tin nhắn", "Đơn", "Số tiền", "Ghi chú"])
    for m in range(1, 10):
        ws2.append([f"12/{m:02d}/2026", "Facebook", f"Boost_BaiDoiChe_T{m}", rnd.randint(30000, 60000), rnd.randint(15, 40), None, 2400000, "Tự boost, không gắn mã đo"])
    for day, reach, msg, don, tien in [("18/11/2026", 14200, 71, 15, 800000), ("22/11/2026", 13600, 64, 14, 800000), ("27/11/2026", 10600, 51, 12, 700000)]:
        ws2.append([day, "Zalo + Facebook", "Goi1_ZaloAds_HN_HP_BN_35_60", reach, msg, don, tien, "Gói 1 · đường dẫn Zalo riêng"])
    wb.create_sheet("Sheet2")
    wb.save(path)


def file05(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "DonQuaTet"
    head = ["Ngày đặt", "Mã đơn", "Doanh nghiệp", "Người liên hệ", "SĐT", "Mẫu hộp", "Số hộp", "In logo", "Đơn giá", "Thành tiền", "Ngày giao"]
    ws.append([None])
    title(ws, "ĐƠN HỘP QUÀ TẾT DOANH NGHIỆP — TẾT 2026 & ĐỢT SỚM TẾT 2027", len(head))
    ws.append([None] * len(head))
    ws.append(head)
    for i, (dn, lh, sdt, hop) in enumerate(DOANH_NGHIEP, 1):
        dat = d(date(2025, 12, 1), date(2026, 1, 10))
        ws.append([fmt(dat, 0), f"QT26-{i:03d}", dn, lh, sdt, "Hộp Đồi Nắng (móc câu 100g + nõn tôm 100g)", hop, "Có" if hop >= 60 else "Không", 320000, hop * 320000, fmt(dat + timedelta(days=14), 0)])
    for i, (dn, lh, sdt, hop) in enumerate(DOANH_NGHIEP[:3], 1):
        ws.append([f"{rnd.randint(18, 28)}/11/2026", f"QT27-{i:03d}", dn, lh, sdt, "Hộp Đồi Nắng 2027", rnd.choice([20, 30]), "Có", 320000, None, "Từ 20/12/2026"])
    ws2 = wb.create_sheet("CongNo_HoaDon")
    ws2.append(["Mã đơn", "Doanh nghiệp", "Kỳ", "Số HĐ", "Giá trị", "Đã thu", "Còn nợ", "Hạn thanh toán"])
    for i, (dn, _, _, hop) in enumerate(DOANH_NGHIEP, 1):
        v = hop * 320000
        thu = v if i not in (2, 4) else v - (9600000 if i == 2 else 5600000)
        ws2.append([f"QT26-{i:03d}", dn, "Tết 2026", f"00002{i:02d}", v, thu, v - thu, "30 ngày"])
    wb.save(path)


def file06(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "DanhMuc_14_MatHang"
    ws.append(["Mã hàng", "Tên hàng", "Loại chè", "ĐVT", "Giá bán lẻ", "Giá vốn", "Tồn", "Ghi chú"])
    for ma, ten, loai, g, gia in HANG:
        ws.append([ma, ten, loai, "Túi" if "túi" in ten else "Hộp", gia, round(gia * rnd.uniform(0.38, 0.5), -3), rnd.randint(40, 120), ""])
    ws.append(["CDN-QT-01", 'Hộp quà Tết "Đồi Nắng"', "Quà Tết", "Hộp", 320000, 154000, 120, "In logo từ 30 hộp"])
    ws.append(["CDN-TOUR", 'Tour "một sáng làm chè"', "Trải nghiệm", "Người", 150000, 45000, None, "Cuối tuần"])
    ws.append(["CDN-BB-BUP", "Chè búp bán buôn", "Chè búp", "Kg", None, 177000, None, "Giá theo thương lái"])
    ws.append(["CDN-BB-MC", "Chè móc câu bán buôn", "Móc câu", "Kg", None, 282000, None, "Giá theo thương lái"])
    ws2 = wb.create_sheet("TonKho_ChoThanh_BaoBi_Tem")
    ws2.append(["Mã", "Tên hàng / vật tư", "Nhóm", "ĐVT", "Giá nhập", "Tồn cuối kỳ", "Nơi mua"])
    for r in [("VT-HOP-VO", "Vỏ hộp quà in sẵn", "Bao bì", "Hộp", 38000, 420, "Xưởng in TP Thái Nguyên"),
              ("VT-TEMQR", "Tem QR truy xuất theo mẻ", "Vật tư Gói 1", "Tem", 1170, 1800, "In online"),
              ("VT-ZIP2L", "Túi zip 2 lớp 200g có van", "Bao bì", "Túi", 2400, 1350, "Chợ Đồng Xuân"),
              ("CK-MC", "Chè móc câu đã sao, chờ đóng", "Chè chờ đóng", "Kg", None, 86, "Lò nhà"),
              ("CK-NT", "Nõn tôm đã sao, chờ đóng", "Chè chờ đóng", "Kg", None, 6.5, "Lò nhà")]:
        ws2.append(list(r))
    ws3 = wb.create_sheet("SoThuMua_BupTuoi_11Ho")
    title(ws3, "SỔ THU MUA BÚP TƯƠI — ĐỒI NHÀ & 11 HỘ LIÊN KẾT", 10)
    ws3.append([None] * 10)
    ws3.append(["Ngày hái", "Hộ", "Lô đồi", "Loại búp", "Kg búp tươi", "Đơn giá (k/kg)", "Thành tiền", "Kg chè khô quy đổi", "Lò sao", "Người sao"])
    gia_vu = {2: 40, 3: 40, 4: 40, 5: 27, 6: 27, 7: 27, 8: 27, 9: 36, 10: 36, 11: 46, 1: 46}
    for i in range(1, 181):
        day = d(date(2026, 1, 3), date(2026, 11, 28))
        nha = rnd.random() < 0.45
        kg = round(rnd.uniform(6, 22), 1)
        gia = 18 if nha else gia_vu[day.month]
        ws3.append([fmt(day, i), "Nhà ông Thành" if nha else f"Hộ liên kết số {rnd.randint(1, 11)}", rnd.choice(["Đồi Nắng", "Đồi Giữa", "Đồi Suối", "Đồi Mới"]) if nha else "—",
                    "1 tôm 2 lá" if rnd.random() < 0.7 else "1 tôm 3 lá", kg, gia, round(kg * gia * 1000), round(kg / 4.5, 2), rnd.choice(["Lò 1", "Lò 2"]), rnd.choice(["Ông Thành", "Anh Minh"])])
    wb.save(path)


def file07(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "KhachLe_CaNhan"
    ws.append(["Họ tên", "Số điện thoại", "Tỉnh/TP", "Nhóm khách", "Ngày mua đầu", "Lần mua", "Tổng chi tiêu", "Ghi chú khẩu vị"])
    nhom = ["Khách quen lâu năm", "Khách Zalo mua 2–3 lần", "Khách Shopee 1 lần", "Khách tour & chợ"]
    for k in KHACH[:9]:
        n = rnd.choice(nhom)
        ws.append([k[0], k[1].format(rnd.randint(10, 99)), k[2], n, fmt(d(date(2019, 1, 1), date(2026, 10, 1)), 0), rnd.randint(1, 14), rnd.randint(3, 50) * 100000, rnd.choice(["Thích móc câu đậm", "Uống nhạt, chè búp", "Mua làm quà", ""])])
    ws2 = wb.create_sheet("DoanhNghiep_QuaTet")
    ws2.append(["Doanh nghiệp", "Người liên hệ", "SĐT", "Quận", "Số hộp/năm", "Ngày gửi hộp mẫu", "Tổng mua lũy kế", "Trạng thái"])
    for dn, lh, sdt, hop in DOANH_NGHIEP:
        ws2.append([dn, lh, sdt, rnd.choice(["Cầu Giấy", "Thanh Xuân", "Hoàn Kiếm", "Bắc Ninh", "Hải Phòng"]), hop, "", hop * 320000, "Đã mua Tết 2026"])
    wb.save(path)


def file08(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "ChiPhi_ThucChi_T1_T11"
    ws.append(["Ngày", "Kênh", "Hạng mục", "Tiếp cận", "Khách mới / lưu Zalo", "Đơn đo được", "Số tiền", "Mã đo", "Ghi chú"])
    for r in [("20/04/2026", "Hội chợ OCOP", "Gian hàng hội chợ OCOP tỉnh", 2800, 23, 13, 4500000, "Không", ""),
              ("08/10/2026", "KOL review", "KOL_AmThuc_ReviewChe", 96000, 31, 9, 6000000, "Mã giảm giá riêng", "667k/đơn — không lặp lại"),
              ("02/11/2026", "Festival Trà", "Gian hàng Festival Trà Thái Nguyên 2026", 2600, 41, 18, 5000000, "QR tại gian", ""),
              ("16/11/2026", "Gói 1 · Tem QR", "In 3.000 tem QR + thẻ nhắc chè", 1200, 97, 29, 3500000, "QR theo mẻ", "Luồng 1"),
              ("22/11/2026", "Gói 1 · Ads", "FB/Zalo Ads HN–HP–BN 35–60 tuổi", 38400, 186, 41, 2300000, "Link Zalo riêng", "Luồng 3")]:
        ws.append(list(r))
    for m in range(1, 12):
        ws.append([f"28/{m:02d}/2026", "Shopee Ads", "Shopee_TuKhoa_CheThaiNguyen", rnd.randint(35000, 48000), 0, rnd.randint(7, 11), 1290000, "Shopee", ""])
    ws2 = wb.create_sheet("NganSach_Goi1_14Tr_DaDuyet")
    ws2.append([None])
    title(ws2, "GÓI 1 — 14 TRIỆU / 6 TUẦN (CHỦ HỘ ĐÃ DUYỆT SAU PHÒNG HỌP)", 7)
    ws2.append(["Tuần", "Luồng", "Hoạt động", "KPI", "Ngân sách", "Đã chi", "Ghi chú chủ hộ"])
    for r in [("1–2", "Tem QR & thẻ nhắc chè", "In 3.000 tem QR theo mẻ, thẻ nhắc chè, mở Zalo OA", "25% khách quét mã", 3500000, 3500000, "Đã in"),
              ("1–2", "Ảnh & video thật", "Hai buổi quay ở đồi và lò sao", "12 bài Một mẻ chè", 3000000, 0, "Hẹn quay 12/12"),
              ("3–4", "Quảng cáo có mã đo", "FB/Zalo Ads HN–HP–BN, mỗi quảng cáo 1 link Zalo", "Chi phí/đơn < 60k", 4500000, 2300000, "Đang chạy"),
              ("5–6", "Hộp quà mẫu", "30 hộp quà mẫu cho công ty", "8 công ty đặt", 3000000, 0, "Chốt trước 15/12")]:
        ws2.append(list(r))
    ws3 = wb.create_sheet("Nhap_25Tr_TruocPhanBien")
    title(ws3, "BẢN NHÁP 25 TRIỆU — TRƯỚC KHI PHẢN BIỆN (KHÔNG DÙNG)", 6)
    ws3.append(["Kỳ", "Hạng mục", "Nội dung", "Ngân sách", "Thực chi", "Ghi chú phản biện"])
    for r in [("Trước Tết", "KOL ẩm thực", "Thuê 2 KOL review chè", 12000000, 0, "Không đo được đơn"),
              ("Trước Tết", "Quảng cáo toàn quốc", "Chạy rộng cả nước", 8000000, 0, "Khách chính ở HN–HP–BN"),
              ("Trước Tết", "Trợ giá", "Giảm 30% xả hàng cuối năm", 5000000, 0, "Lỗ trên móc câu; trần giảm 15%")]:
        ws3.append(list(r))
    ws4 = wb.create_sheet("DuToan_ChiPhi_Ho_2026")
    ws4.append(["Tháng", "Nhóm chi phí", "Khoản mục", "Dự trù", "Thực tế", "Chênh lệch", "Ghi chú"])
    for m in range(1, 12):
        for nhom, kv, dt in [("Nguyên liệu", "Búp mua của 11 hộ", 92000000), ("Nhân công", "Công hái & sao thời vụ", 48000000), ("Năng lượng", "Củi, điện lò", 9000000), ("Bao bì & ship", "Túi, hộp, ship", 14000000)]:
            tt = round(dt * rnd.uniform(0.85, 1.05), -3)
            ws4.append([f"T{m:02d}/2026", nhom, kv, dt, tt, tt - dt, ""])
    wb.save(path)


def file09(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "MaTran_DoanhThu_11Thang"
    thang = [f"T{m:02d}/2026" for m in range(1, 12)]
    title(ws, "SỔ TỔNG HỢP DOANH THU THEO KÊNH — 11 THÁNG 2026 (TRIỆU ĐỒNG × 1.000.000)", 13)
    ws.append([None] * 13)
    ws.append([None] * 13)
    ws.append(["Kênh bán", "Ghi chú"] + thang)
    kenh = {
        "Thương lái": [96, 70, 62, 61, 72, 61.5, 74, 76, 68, 62, 74.8],
        "Zalo & Facebook": [34, 32, 40, 52, 38, 40, 36, 38, 52, 64, 79],
        "Tại lò & chợ": [28, 51, 55, 65, 39, 41, 37, 38, 43, 50.8, 26.2],
        "Quà Tết doanh nghiệp": [160, 83, 0, 0, 0, 0, 0, 0, 0, 0, 27],
        "Shopee": [0, 0, 19, 27, 23, 23.5, 23, 23, 23, 43.2, 25],
    }
    # tự kiểm: cộng theo tháng phải ra đúng doanh thu tháng trong cheDoiNangDataHubDemo.ts
    thang_tr = [318, 236, 176, 205, 172, 166, 170, 175, 186, 220, 232]
    assert [round(sum(v[m] for v in kenh.values()), 1) for m in range(11)] == thang_tr
    assert round(sum(sum(v) for v in kenh.values())) == 2256
    for k, v in kenh.items():
        ws.append([k, ""] + [round(x * 1_000_000) for x in v])
    ws2 = wb.create_sheet("KPI_Ho_T1_T12")
    ws2.append(["Chỉ số"] + [f"T{m:02d}" for m in range(1, 13)] + ["ĐVT"])
    ws2.append(["Tỷ trọng sản lượng bán thương lái (mục tiêu)"] + [52] * 10 + [48, 45] + ["%"])
    ws2.append(["Tỷ trọng sản lượng bán thương lái (thực tế)"] + [54, 51, 47, 46, 58, 60, 59, 58, 52, 49, 52.5, None] + ["%"])
    ws2.append(["Mua lại 60 ngày (thực tế)"] + [17, 18, 18, 19, 17, 16, 17, 18, 19, 18, 23, None] + ["%"])
    ws3 = wb.create_sheet("Doi_Lo_DiemBan")
    ws3.append(["Tên điểm", "Loại", "Xóm / Khu vực", "Tỉnh/TP", "Diện tích / Công suất", "Số điểm"])
    ws3.append(["Lò sao nhà ông Thành", "Lò sao tay", "Xóm Nam Đồng, Tân Cương", "Thái Nguyên", "2 chảo gang · ~6 kg/ngày", 1])
    for lo, ha in [("Đồi Nắng", 0.8), ("Đồi Giữa", 0.6), ("Đồi Suối", 0.5), ("Đồi Mới", 0.5)]:
        ws3.append([f"Lô {lo}", "Vùng trồng nhà", "Xóm Nam Đồng, Tân Cương", "Thái Nguyên", f"{ha} ha", 1])
    for i in range(1, 12):
        ws3.append([f"Hộ liên kết số {i}", "Điểm thu búp", "Tân Cương", "Thái Nguyên", "", 1])
    ws3.append(["Quầy chè chợ Tân Cương", "Bán lẻ cuối tuần", "Tân Cương", "Thái Nguyên", "", 1])
    ws3.append(["Điểm gửi hàng nhà người quen", "Giao nội thành", "Cầu Giấy", "Hà Nội", "", 1])
    wb.save(path)


def file10(path: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "TongHop_Phi_T7_T11"
    ws.append(["Ngày quyết toán", "Sàn", "Doanh thu đơn", "Phí CĐ+TT+Voucher", "Mức trợ ship", "Thực nhận"])
    for m in range(7, 12):
        for half in (15, 28):
            dt = rnd.randint(70, 180) * 100000 if m < 11 else rnd.randint(250, 330) * 100000
            phi = round(dt * 0.192, -3)
            ws.append([f"{half}/{m:02d}/2026", "Shopee", dt, phi, rnd.choice(["Freeship đơn từ 300k", "Trợ 15k ship nội thành HN", "Không trợ"]), dt - phi])
    wb.save(path)


def main():
    work = ROOT / "frontend" / ".tmp_cdn_datahub" / FOLDER
    if work.parent.exists():
        shutil.rmtree(work.parent)
    work.mkdir(parents=True)
    builders = {
        "01_SoBanHang_TaiLo_ChoTanCuong_2026.xlsx": file01, "02_PhieuCan_BanThuongLai_2026.xlsx": file02,
        "03_DonHang_Shopee_GianHang_2026.csv": file03, "04_DonZalo_Facebook_KhachQuen_2026.xlsx": file04,
        "05_DonQuaTet_DoanhNghiep_2026.xlsx": file05, "06_DanhMuc_TonKho_SoThuBup_2026.xlsx": file06,
        "07_SoKhachHang_Zalo_SoTay_2026.xlsx": file07, "08_ChiPhi_Marketing_Va_2PhienBan_NganSach.xlsx": file08,
        "09_SoTongHop_DoanhThu_KPI_DiemBan.xlsx": file09, "10_SoChiPhi_PhiSan_VietTat_HitlDemo.xlsx": file10,
    }
    for name, fn in builders.items():
        fn(work / name)
    # bản sao gửi kế toán: cùng nội dung byte → demo chặn trùng bằng SHA-256
    shutil.copyfile(work / "01_SoBanHang_TaiLo_ChoTanCuong_2026.xlsx", work / "11_SoBanHang_TaiLo_ChoTanCuong_2026_BanSaoGuiKeToan.xlsx")
    OUT_ZIP.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT_ZIP, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(work.iterdir()):
            z.write(f, f"{FOLDER}/{f.name}")
    shutil.rmtree(work.parent)
    with zipfile.ZipFile(OUT_ZIP) as z:
        names = z.namelist()
    assert len(names) == 11, names
    print(f"OK {OUT_ZIP} ({OUT_ZIP.stat().st_size} bytes, {len(names)} file)")


if __name__ == "__main__":
    main()
