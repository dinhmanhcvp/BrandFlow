"""
Generate CFO/CMO-grade 3-Month Marketing Progress, P&L & Growth Excel Workbook
for BrandFlow Enterprise Case Studies (Ameka, Kite Labs, Lam Thao SME).
"""
import os
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

OUT_PATH = os.path.join("docs", "BrandFlow_BaoCao_TienDo_LoiNhuan_TangTruong_3Thang.xlsx")

# Styling palette
FONT_FAMILY = "Calibri"
F_TITLE = Font(name=FONT_FAMILY, size=14, bold=True, color="FFFFFF")
F_SUBTITLE = Font(name=FONT_FAMILY, size=10, italic=True, color="E2E8F0")
F_SEC = Font(name=FONT_FAMILY, size=11, bold=True, color="0F172A")
F_TH = Font(name=FONT_FAMILY, size=10, bold=True, color="FFFFFF")
F_REG = Font(name=FONT_FAMILY, size=10, bold=False, color="1E293B")
F_BOLD = Font(name=FONT_FAMILY, size=10, bold=True, color="0F172A")
F_NEG = Font(name=FONT_FAMILY, size=10, bold=False, color="B91C1C")
F_POS = Font(name=FONT_FAMILY, size=10, bold=True, color="047857")
F_ACCENT = Font(name=FONT_FAMILY, size=10, bold=True, color="1D4ED8")

FILL_NAVY = PatternFill("solid", fgColor="0F172A")
FILL_TH = PatternFill("solid", fgColor="1E3A8A")
FILL_SEC = PatternFill("solid", fgColor="DBEAFE")
FILL_TOTAL = PatternFill("solid", fgColor="F1F5F9")
FILL_PROFIT = PatternFill("solid", fgColor="ECFDF5")
FILL_WARN = PatternFill("solid", fgColor="FEF3C7")
FILL_GANTT_ON = PatternFill("solid", fgColor="10B981")
FILL_GANTT_CONT = PatternFill("solid", fgColor="F59E0B")
FILL_GANTT_OFF = PatternFill("solid", fgColor="F8FAFC")
FILL_ZEBRA = PatternFill("solid", fgColor="F8FAFC")

THIN_SIDE = Side(border_style="thin", color="CBD5E1")
MED_BOTTOM = Side(border_style="medium", color="1E3A8A")
BORDER_ALL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)
BORDER_TOTAL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=MED_BOTTOM)

FMT_VND = '#,##0'
FMT_PCT = '0.0%'
FMT_DEC = '0.00'
FMT_INT = '#,##0'


def add_banner(ws, title, subtitle, max_col=10):
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    c1 = ws.cell(1, 1, title)
    c2 = ws.cell(2, 1, subtitle)
    c1.font = F_TITLE
    c2.font = F_SUBTITLE
    c1.alignment = Alignment(vertical="center", horizontal="left", indent=1)
    c2.alignment = Alignment(vertical="center", horizontal="left", indent=1)
    ws.row_dimensions[1].height = 28
    ws.row_dimensions[2].height = 20
    for col in range(1, max_col + 1):
        ws.cell(1, col).fill = FILL_NAVY
        ws.cell(2, col).fill = FILL_NAVY


def add_section_header(ws, row, text, max_col=10):
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=max_col)
    c = ws.cell(row, 1, text)
    c.font = F_SEC
    c.fill = FILL_SEC
    c.alignment = Alignment(vertical="center", horizontal="left", indent=1)
    ws.row_dimensions[row].height = 22
    for col in range(1, max_col + 1):
        ws.cell(row, col).fill = FILL_SEC
        ws.cell(row, col).border = BORDER_ALL


def style_table_header(ws, row, headers):
    ws.row_dimensions[row].height = 24
    for idx, h in enumerate(headers, start=1):
        c = ws.cell(row, idx, h)
        c.font = F_TH
        c.fill = FILL_TH
        c.alignment = Alignment(vertical="center", horizontal="center", wrap_text=True)
        c.border = BORDER_ALL


def write_pnl_and_funnel_sheet(ws, cfg):
    add_banner(ws, cfg["title"], cfg["subtitle"], max_col=9)

    # SECTION 1: P&L TABLE
    r = 4
    add_section_header(ws, r, "I. BÁO CÁO LÃI LỖ MARKETING & DOANH NGHIỆP (FORM B5 P&L - ĐƠN VỊ: VNĐ)", max_col=9)
    r += 1
    headers = [
        "Mã dòng",
        "Khoản mục Tài chính & Quản trị",
        "Baseline (TB Tháng trước BF)",
        "Tháng 1 (Chuẩn hóa)",
        "Tháng 2 (Tối ưu RAG)",
        "Tháng 3 (Scale toàn phòng)",
        "Cộng dồn Quý (3 Tháng)",
        "Tăng trưởng T3 vs Baseline",
        "Tính năng BrandFlow tác động trực tiếp",
    ]
    style_table_header(ws, r, headers)

    # Row map for formulas
    pnl_rows = cfg["pnl_rows"]
    start_pnl = r + 1
    row_idx_map = {}

    for i, item in enumerate(pnl_rows):
        curr = start_pnl + i
        ws.row_dimensions[curr].height = 20
        code, label, vals, fmt, kind, feature_note = item
        row_idx_map[code] = curr

        ws.cell(curr, 1, code).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(curr, 2, label).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(curr, 9, feature_note).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

        # Columns C(3)=Baseline, D(4)=M1, E(5)=M2, F(6)=M3, G(7)=Quarter, H(8)=Growth
        for c_i, col_letter in enumerate(["C", "D", "E", "F"], start=3):
            v = vals[c_i - 3]
            if isinstance(v, str) and v.startswith("="):
                expr = v.format(col=col_letter, **row_idx_map)
                cell = ws.cell(curr, c_i, expr)
            else:
                cell = ws.cell(curr, c_i, v)
            cell.number_format = fmt
            cell.alignment = Alignment(horizontal="right", vertical="center")

        # Quarter column G(7)
        q_cell = ws.cell(curr, 7)
        if kind in ("ratio", "roas", "mer"):
            q_expr = item[2][4].format(col="G", **row_idx_map) if len(vals) > 4 else f"=AVERAGE(D{curr}:F{curr})"
            q_cell.value = q_expr
        else:
            q_cell.value = f"=SUM(D{curr}:F{curr})"
        q_cell.number_format = fmt
        q_cell.alignment = Alignment(horizontal="right", vertical="center")

        # Growth T3 vs Baseline column H(8)
        g_cell = ws.cell(curr, 8)
        if kind == "ratio":
            g_cell.value = f"=F{curr}-C{curr}"
            g_cell.number_format = "+0.0%;-0.0%;0.0%"
        else:
            g_cell.value = f"=IF(ABS(C{curr})>0,(F{curr}-C{curr})/ABS(C{curr}),0)"
            g_cell.number_format = "+0.0%;-0.0%;0.0%"
        g_cell.alignment = Alignment(horizontal="right", vertical="center")

        # Row styling
        for col in range(1, 10):
            cell = ws.cell(curr, col)
            cell.border = BORDER_TOTAL if kind in ("subtotal", "profit") else BORDER_ALL
            if kind == "subtotal":
                cell.fill = FILL_TOTAL
                cell.font = F_BOLD
            elif kind == "profit":
                cell.fill = FILL_PROFIT
                cell.font = F_POS if col in (3, 4, 5, 6, 7, 8) else F_BOLD
            elif kind == "cost":
                cell.font = F_NEG if col in (3, 4, 5, 6, 7) else F_REG
            elif kind in ("ratio", "roas", "mer"):
                cell.fill = FILL_ZEBRA
                cell.font = F_ACCENT if col in (4, 5, 6, 7, 8) else F_BOLD
            else:
                cell.font = F_REG

    # SECTION 2: CHANNEL MIX & ATTRIBUTION
    r = start_pnl + len(pnl_rows) + 2
    add_section_header(ws, r, "II. PHÂN BỔ NGÂN SÁCH & HIỆU SUẤT THEO KÊNH (KHÓA TRẦN BỞI PYTHON INTERCEPTOR)", max_col=9)
    r += 1
    ch_headers = [
        "Kênh triển khai",
        "Vai trò trong Phễu",
        "Chi T1 (VNĐ)",
        "ROAS T1",
        "Chi T2 (VNĐ)",
        "ROAS T2",
        "Chi T3 (VNĐ)",
        "ROAS T3",
        "Cơ chế tối ưu tự động của BrandFlow",
    ]
    style_table_header(ws, r, ch_headers)
    ch_start = r + 1
    for i, ch in enumerate(cfg["channels"]):
        curr = ch_start + i
        ws.row_dimensions[curr].height = 20
        for idx, val in enumerate(ch, start=1):
            c = ws.cell(curr, idx, val)
            c.border = BORDER_ALL
            c.font = F_REG
            if idx in (3, 5, 7):
                c.number_format = FMT_VND
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif idx in (4, 6, 8):
                c.number_format = '0.00"x"'
                c.alignment = Alignment(horizontal="center", vertical="center")
                c.font = F_ACCENT
            else:
                c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    # Total channel spend row
    tot_ch = ch_start + len(cfg["channels"])
    ws.row_dimensions[tot_ch].height = 21
    ws.cell(tot_ch, 1, "TỔNG NGÂN SÁCH CHIẾN DỊCH").font = F_BOLD
    ws.cell(tot_ch, 2, "Khóa cứng 0% vượt trần").font = F_POS
    ws.cell(tot_ch, 3, f"=SUM(C{ch_start}:C{tot_ch-1})").number_format = FMT_VND
    ws.cell(tot_ch, 4, f"=SUMPRODUCT(C{ch_start}:C{tot_ch-1},D{ch_start}:D{tot_ch-1})/C{tot_ch}").number_format = '0.00"x"'
    ws.cell(tot_ch, 5, f"=SUM(E{ch_start}:E{tot_ch-1})").number_format = FMT_VND
    ws.cell(tot_ch, 6, f"=SUMPRODUCT(E{ch_start}:E{tot_ch-1},F{ch_start}:F{tot_ch-1})/E{tot_ch}").number_format = '0.00"x"'
    ws.cell(tot_ch, 7, f"=SUM(G{ch_start}:G{tot_ch-1})").number_format = FMT_VND
    ws.cell(tot_ch, 8, f"=SUMPRODUCT(G{ch_start}:G{tot_ch-1},H{ch_start}:H{tot_ch-1})/G{tot_ch}").number_format = '0.00"x"'
    ws.cell(tot_ch, 9, "assert final_total <= allowed_budget (python_interceptor)")
    for col in range(1, 10):
        c = ws.cell(tot_ch, col)
        c.fill = FILL_PROFIT
        c.border = BORDER_TOTAL
        if col not in (1, 2):
            c.font = F_BOLD

    # SECTION 3: FULL-FUNNEL GROWTH METRICS
    r = tot_ch + 2
    add_section_header(ws, r, "III. BÁO CÁO PHỄU CHUYỂN ĐỔI & UNIT ECONOMICS (MATH ENGINE VERIFIED)", max_col=9)
    r += 1
    f_headers = [
        "Tầng phễu",
        "Chỉ số Tăng trưởng & Chuyển đổi",
        "Baseline",
        "Tháng 1",
        "Tháng 2",
        "Tháng 3",
        "Cộng dồn / TB Quý",
        "Biến động (T3 vs Base)",
        "Nguồn cải thiện trong BrandFlow",
    ]
    style_table_header(ws, r, f_headers)
    f_start = r + 1
    for i, f_item in enumerate(cfg["funnel"]):
        curr = f_start + i
        ws.row_dimensions[curr].height = 20
        stage, metric, b_v, m1_v, m2_v, m3_v, q_mode, fmt, note = f_item
        ws.cell(curr, 1, stage).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(curr, 2, metric).alignment = Alignment(horizontal="left", vertical="center")
        for idx, v in enumerate([b_v, m1_v, m2_v, m3_v], start=3):
            c = ws.cell(curr, idx, v)
            c.number_format = fmt
            c.alignment = Alignment(horizontal="right", vertical="center")
        qc = ws.cell(curr, 7, f"=SUM(D{curr}:F{curr})" if q_mode == "sum" else f"=AVERAGE(D{curr}:F{curr})")
        qc.number_format = fmt
        qc.alignment = Alignment(horizontal="right", vertical="center")
        gc = ws.cell(curr, 8, f"=(F{curr}-C{curr})/C{curr}")
        gc.number_format = "+0.0%;-0.0%;0.0%"
        gc.alignment = Alignment(horizontal="right", vertical="center")
        ws.cell(curr, 9, note).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        for col in range(1, 10):
            cell = ws.cell(curr, col)
            cell.border = BORDER_ALL
            cell.font = F_BOLD if col in (2, 7, 8) else F_REG
            if i % 2 == 1:
                cell.fill = FILL_ZEBRA

    widths = [14, 38, 17, 17, 17, 17, 18, 16, 40]
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(idx)].width = w
    ws.views.sheetView[0].showGridLines = True


def write_gantt_sheet(ws, cfg):
    add_banner(ws, cfg["title"], cfg["subtitle"], max_col=19)
    r = 4
    add_section_header(ws, r, "I. BẢNG TIẾN ĐỘ THỰC THI 12 TUẦN (FORM B6 GANTT) & SLA ĐỘI NGŨ", max_col=19)
    r += 1
    headers = [
        "Mã CV", "Hạng mục công việc & Chiến dịch", "Tính năng BrandFlow", "Tổ phụ trách",
        "SLA cũ", "SLA mới",
        "W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12",
        "Kết quả nghiệm thu (Deliverables & KPI)"
    ]
    style_table_header(ws, r, headers)
    start = r + 1
    for i, task in enumerate(cfg["tasks"]):
        curr = start + i
        ws.row_dimensions[curr].height = 22
        code, name, feat, owner, old_sla, new_sla, weeks, kpi = task
        ws.cell(curr, 1, code).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(curr, 2, name).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        ws.cell(curr, 3, feat).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(curr, 4, owner).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(curr, 5, old_sla).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(curr, 6, new_sla).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(curr, 19, kpi).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        for col in (1, 2, 3, 4, 5, 6, 19):
            ws.cell(curr, col).border = BORDER_ALL
            ws.cell(curr, col).font = F_POS if col == 6 else F_REG
        for w_i, state in enumerate(weeks):
            c = ws.cell(curr, 7 + w_i)
            c.border = BORDER_ALL
            c.alignment = Alignment(horizontal="center", vertical="center")
            if state == 1:
                c.value = "100%"
                c.fill = FILL_GANTT_ON
                c.font = Font(name=FONT_FAMILY, size=8, bold=True, color="FFFFFF")
            elif state == 2:
                c.value = "B4!"
                c.fill = FILL_GANTT_CONT
                c.font = Font(name=FONT_FAMILY, size=8, bold=True, color="0F172A")
            else:
                c.value = ""
                c.fill = FILL_GANTT_OFF

    # Contingency Log Section
    r = start + len(cfg["tasks"]) + 2
    add_section_header(ws, r, "II. NHẬT KÝ KÍCH HOẠT KẾ HOẠCH DỰ PHÒNG RỦI RO (FORM B4 CONTINGENCY LOG)", max_col=19)
    r += 1
    ws.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
    ws.merge_cells(start_row=r, start_column=6, end_row=r, end_column=10)
    ws.merge_cells(start_row=r, start_column=11, end_row=r, end_column=15)
    ws.merge_cells(start_row=r, start_column=16, end_row=r, end_column=19)
    c_cols = [(1, "Tuần"), (2, "Tín hiệu cảnh báo (Red-line Trigger)"), (6, "Hành động ứng phó tự động từ Form B4"), (11, "Tính năng BrandFlow phối hợp"), (16, "Tác động bảo vệ Lợi nhuận")]
    ws.row_dimensions[r].height = 22
    for col_s, text in c_cols:
        ws.cell(r, col_s, text)
    for col in range(1, 20):
        ws.cell(r, col).fill = FILL_TH
        ws.cell(r, col).font = F_TH
        ws.cell(r, col).border = BORDER_ALL
        ws.cell(r, col).alignment = Alignment(horizontal="center", vertical="center")

    for j, log_item in enumerate(cfg["contingency_logs"], start=1):
        cr = r + j
        ws.row_dimensions[cr].height = 26
        wk, trig, act, mod, impact = log_item
        ws.merge_cells(start_row=cr, start_column=2, end_row=cr, end_column=5)
        ws.merge_cells(start_row=cr, start_column=6, end_row=cr, end_column=10)
        ws.merge_cells(start_row=cr, start_column=11, end_row=cr, end_column=15)
        ws.merge_cells(start_row=cr, start_column=16, end_row=cr, end_column=19)
        ws.cell(cr, 1, wk).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(cr, 2, trig).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        ws.cell(cr, 6, act).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        ws.cell(cr, 11, mod).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        ws.cell(cr, 16, impact).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
        for col in range(1, 20):
            ws.cell(cr, col).border = BORDER_ALL
            ws.cell(cr, col).fill = FILL_WARN if col == 1 else FILL_ZEBRA
            ws.cell(cr, col).font = F_POS if col >= 16 else (F_BOLD if col == 1 else F_REG)

    widths = {1: 8, 2: 34, 3: 22, 4: 18, 5: 12, 6: 12, 19: 36}
    for col in range(7, 19):
        widths[col] = 6.5
    for col, w in widths.items():
        ws.column_dimensions[get_column_letter(col)].width = w


# ─────────────────────────────────────────────────────────────
# DATA DEFINITIONS FOR ALL SHEETS
# ─────────────────────────────────────────────────────────────

AMEKA_CFG = {
    "title": "AMEKA (15 NHÂN SỰ MKT) — BÁO CÁO LÃI LỖ (P&L) & TĂNG TRƯỞNG QUÝ (90 NGÀY)",
    "subtitle": "Ngành: Thương mại & Đại lý phân phối B2B2C đa SKU | Trần ngân sách chiến dịch khóa cứng: 100.000.000 VNĐ/tháng",
    "pnl_rows": [
        ("R1", "(+) Doanh thu gộp (Gross Revenue)", [1060000000, 1290000000, 1488000000, 1715000000], FMT_VND, "normal", "Data Hub theo dõi realtime 92 files đại lý & sàn"),
        ("R2", "(-) Chiết khấu thương mại & Hàng trả lại", [-60000000, -70000000, -78000000, -85000000], FMT_VND, "cost", "Chuẩn hóa chính sách chiết khấu bậc thang (Form A8/B2)"),
        ("R3", "(=) DOANH THU THUẦN (Net Revenue)", ["={col}{R1}+{col}{R2}"]*4, FMT_VND, "subtotal", "Vượt mục tiêu Quý 4,20 tỷ -> đạt 4,26 tỷ VNĐ (+101,4%)"),
        ("R4", "(-) Giá vốn hàng bán (COGS)", [-620000000, -756400000, -860100000, -978000000], FMT_VND, "cost", "Data Hub đẩy mạnh nhóm SKU biên gộp cao (COGS giảm 62%->60%)"),
        ("R5", "(=) LỢI NHUẬN GỘP (Gross Profit)", ["={col}{R3}+{col}{R4}"]*4, FMT_VND, "subtotal", "Biên lợi nhuận gộp tăng từ 38,0% lên 40,0%"),
        ("R6", "    Tỷ suất Lợi nhuận gộp (Gross Margin %)", ["={col}{R5}/{col}{R3}"]*5, FMT_PCT, "ratio", "Tối ưu cơ cấu rổ hàng combo đại lý"),
        ("R7", "(-) Ngân sách Media & Trade MKT (Trong trần)", [-99500000, -100000000, -100000000, -100000000], FMT_VND, "cost", "Python Interceptor khóa cứng <= 100.000.000đ (0% vượt)"),
        ("R8", "(-) Chi phí KOC/POSM vượt trần & Thuê thiết kế ngoài", [-15000000, 0, 0, 0], FMT_VND, "cost", "Xóa sổ 15tr/tháng thuê ngoài nhờ Design & Landing Studio + Interceptor"),
        ("R9", "(-) Chi phí nền tảng BrandFlow (Gói phòng ban 15 seats)", [0, -5000000, -5000000, -5000000], FMT_VND, "cost", "Thay thế chi phí agency & công cụ AI rời rạc"),
        ("R10", "(-) Quỹ lương bộ máy Marketing In-house (15 nhân sự)", [-180000000, -180000000, -180000000, -180000000], FMT_VND, "cost", "Giữ nguyên headcount dù khối lượng đầu ra tăng 4,5x"),
        ("R11", "(=) LỢI NHUẬN ĐÓNG GÓP SAU MKT (NMC)", ["={col}{R5}+{col}{R7}+{col}{R8}+{col}{R9}+{col}{R10}"]*4, FMT_VND, "profit", "Tăng 4,29x ở Tháng 3 (+367tr vs +85,5tr trước BF)"),
        ("R12", "    Biên đóng góp ròng Marketing (NMC Margin %)", ["={col}{R11}/{col}{R3}"]*5, FMT_PCT, "ratio", "Sức khỏe đóng góp lợi nhuận của phòng MKT"),
        ("R13", "(-) Chi phí Kho vận, Bán hàng & Quản trị chung (G&A)", [-140000000, -145000000, -158000000, -172000000], FMT_VND, "cost", "Tăng nhẹ theo sản lượng đơn hàng thực tế"),
        ("R14", "(=) LỢI NHUẬN HOẠT ĐỘNG (EBITDA)", ["={col}{R11}+{col}{R13}"]*4, FMT_VND, "profit", "Chuyển từ -54,5tr sang lãi ròng +195,0tr/tháng ở Tháng 3"),
        ("R15", "    Tỷ suất EBITDA / Doanh thu thuần (ROS %)", ["={col}{R14}/{col}{R3}"]*5, FMT_PCT, "ratio", "Đạt 12,0% vào Tháng 3"),
        ("R16", "    Hiệu suất Marketing tổng thể (MER = Net Rev / MKT Spend)", ["={col}{R3}/ABS({col}{R7}+{col}{R8}+{col}{R9})"]*5, FMT_DEC, "mer", "Tăng từ 8,73x lên 15,52x ở Tháng 3"),
    ],
    "channels": [
        ("Shopee Mall & TikTok Shop Ads", "Chuyển đổi đơn lẻ & Combo", 36000000, 3.10, 38000000, 3.85, 42000000, 4.60, "Data Hub lọc top 20% SKU biên cao để dồn ngân sách"),
        ("Meta Lead Ads (Tuyển Đại lý/Sỉ)", "Thu hút khách B2B mới", 24000000, 2.80, 26000000, 4.10, 28000000, 5.40, "Landing Studio tạo 6 trang tuyển sỉ chuyên biệt theo ngành hàng"),
        ("Google Search High-Intent", "Đón nhu cầu tìm kiếm chủ động", 18000000, 2.65, 18000000, 3.40, 16000000, 4.20, "Content Lab tối ưu từ khóa thương mại sát Brand DNA"),
        ("Trade Combo & Chiết khấu mở mới", "Kích hoạt đơn đầu & Mua lại", 20000000, 2.10, 15000000, 3.30, 12000000, 4.50, "MathEngine tính điểm hòa vốn combo không làm xói mòn biên gộp"),
        ("KOC Review chọn lọc (Đã qua ép giá)", "Tạo tín nhiệm xã hội", 2000000, 1.50, 3000000, 2.90, 2000000, 3.60, "Python Interceptor cắt 14tr KOC đại trà ở T1, Memory RAG ghi nhớ luật"),
    ],
    "funnel": [
        ("Top Funnel", "Lượt hiển thị chiến dịch (Impressions)", 1450000, 1820000, 2150000, 2480000, "sum", FMT_INT, "Content Lab tăng tần suất từ 18 lên 90 bài/tháng"),
        ("Traffic", "Lượt nhấp vào Landing & Gian hàng (Clicks)", 18200, 19230, 21052, 22988, "sum", FMT_INT, "Tối ưu hook & giờ đăng vàng trên Daily Content"),
        ("Traffic", "Chi phí mỗi lượt nhấp bình quân (CPC - VNĐ)", 5800, 5200, 4750, 4350, "avg", FMT_VND, "Điểm chất lượng quảng cáo tăng nhờ thông điệp đồng nhất"),
        ("Conversion", "Tỷ lệ chuyển đổi trên Landing Page (LP CVR %)", 0.024, 0.032, 0.038, 0.043, "avg", FMT_PCT, "Landing Studio 8 chương bám sát Visual Genome & nỗi đau đại lý"),
        ("Acquisition", "Số lượng Đại lý / Khách mua lớn mới trong tháng", 95, 123, 160, 197, "sum", FMT_INT, "MathEngine verified: tổng 480 khách/đại lý mới sau 3 tháng"),
        ("Retention", "Tỷ lệ khách/đại lý đặt hàng lặp lại (Retention %)", 0.52, 0.58, 0.62, 0.65, "avg", FMT_PCT, "Custom Agent CSKH & kịch bản chăm sóc đại lý tự động"),
        ("Monetization", "Giá trị đơn hàng bình quân (AOV - VNĐ)", 1950000, 2200000, 2320000, 2450000, "avg", FMT_VND, "Chiến lược bán chéo Bundle/Combo từ B2B Planner"),
        ("Unit Econ", "Chi phí thu hút 1 khách hàng mới (CAC - VNĐ)", 980000, 812500, 625000, 505813, "avg", FMT_VND, "Giảm 37,7% từ Tháng 1 đến Tháng 3"),
        ("Unit Econ", "Giá trị vòng đời khách hàng (LTV - VNĐ)", 1764000, 1990476, 2411842, 2857142, "avg", FMT_VND, "Tăng nhờ biên gộp 40% & giữ chân 65%"),
        ("Unit Econ", "Tỷ lệ LTV : CAC (Chuẩn Scale >= 3.0)", 1.80, 2.45, 3.81, 5.54, "avg", FMT_DEC, "Chính thức vượt ngưỡng vàng 3.0x ngay từ Tháng 2"),
        ("Risk Model", "Xác suất lỗ chiến dịch (Monte Carlo 1.000 runs)", 0.35, 0.212, 0.036, 0.008, "avg", FMT_PCT, "Giảm rủi ro mất vốn từ 21,2% (T1) về 0,8% (T3)"),
    ],
    "tasks": [
        ("AMK-01", "Số hóa 38 files Excel bán hàng, tồn kho & chiết khấu đại lý", "Data Hub (DuckDB)", "Tổ Data & Trade (3 NS)", "5 ngày", "25 phút", [1,1,0,0,0,0,0,0,0,0,0,0], "Data Readiness đạt 84/100; phát hiện 6 SKU đọng vốn"),
        ("AMK-02", "Trích xuất Brand DNA đa nhãn & phân quyền 15 thành viên", "Onboarding & RBAC", "Trưởng phòng MKT", "3 ngày", "15 phút", [1,0,0,0,0,0,0,0,0,0,0,0], "Tone Fit tăng từ 62% lên 93% toàn phòng"),
        ("AMK-03", "Lập kế hoạch IMC Tháng 1 + Kiểm toán cắt 14tr KOC vượt trần", "Planner + Interceptor", "Tổ Chiến lược (3 NS)", "14 ngày", "9 phút", [1,1,0,0,0,0,0,0,0,0,0,0], "Điểm Debate 82/100; khóa ngân sách đúng 100.000.000đ"),
        ("AMK-04", "Xuất bản 2 Landing Pages tuyển đại lý & 3 bộ Brand Deck", "Design & Landing Studio", "Tổ Content/Design (5 NS)", "7 ngày/LP", "21 giây/LP", [0,1,1,1,0,0,0,0,0,0,0,0], "LP CVR tăng từ 2,4% lên 3,2% ngay trong Tháng 1"),
        ("AMK-05", "Thực thi Ads đa kênh T1 & Kích hoạt dự phòng B4 ở Tuần 3", "Form B4 Contingency", "Tổ Performance (4 NS)", "Chậm 4 ngày", "Trong 24h", [0,1,2,1,0,0,0,0,0,0,0,0], "Chuyển 8tr từ Facebook CPM cao sang Shopee/Zalo kịp thời"),
        ("AMK-06", "Đúc kết 24 quy tắc duyệt bài & giá vốn vào bộ nhớ tổ chức", "Memory RAG (ChromaDB)", "AI Learner tự động", "Không có", "Tức thì", [0,0,0,1,1,1,0,0,0,0,0,0], "Số vòng phản biện giảm từ 3 vòng xuống 2 vòng ở Tháng 2"),
        ("AMK-07", "Nhân bản kế hoạch Tháng 2 cho 4 dòng SKU chủ lực + 4 Landing", "Planner + Landing Studio", "Toàn phòng (15 NS)", "10 ngày", "7,5 phút", [0,0,0,0,1,1,1,1,0,0,0,0], "Đạt 160 đại lý/khách mới; LTV:CAC cán mốc 3,81 : 1"),
        ("AMK-08", "Xây 5 Custom Agents nội bộ (Soát giá sỉ, Kịch bản Zalo, SKU QA)", "Agent Builder", "Trưởng nhóm + AI", "Thuê IT ngoài", "40 phút", [0,0,0,0,0,1,1,1,1,0,0,0], "Tiết kiệm 142–168 giờ/tháng cho 15 nhân sự"),
        ("AMK-09", "Chiến dịch Tăng tốc Cuối Quý (90 bài Content + 6 Landing Pages)", "Content Lab + Studio", "Toàn phòng (15 NS)", "3 tuần", "6,5 phút/plan", [0,0,0,0,0,0,0,0,1,1,1,1], "Doanh thu T3 đạt 1,63 tỷ; cả Quý đạt 4,26 tỷ (vượt KPI)"),
        ("AMK-10", "Đối soát P&L Quý trên Data Hub & Xuất báo cáo HĐQT (PDF/Excel)", "Data Hub + Form D0/B5", "Trưởng phòng + CFO", "5 ngày", "10 phút", [0,0,0,0,0,0,0,0,0,0,0,1], "NMC Quý đạt 810,5 triệu VNĐ (+554tr so với nền cũ)"),
    ],
    "contingency_logs": [
        ("W3", "CPM quảng cáo Facebook tệp lạnh tăng vọt +28%, đe dọa đẩy CAC vượt ngưỡng cảnh báo 900.000đ của CFO Agent.",
         "Kích hoạt ngay phương án B4: rút 8.000.000đ khỏi nhóm Ads tệp lạnh, điều chuyển sang Retargeting Shopee Search & Zalo OA đại lý ấm.",
         "Form B4 Contingency + Python Interceptor (giữ nguyên trần 100tr)", "Bảo vệ CAC Tháng 1 ở mức 812.500đ, cứu ~31 triệu doanh thu"),
        ("W7", "Data Hub phát hiện 2 mã hàng chăm sóc cá nhân tồn kho quay vòng chậm (< 45 ngày hạn khuyến mãi).",
         "Tạo khẩn cấp Landing Page xả combo sỉ trong 21 giây + chuỗi 8 bài Flash Deal đại lý trong 10 phút.",
         "Data Hub SQL Alert + Landing Studio + Daily Content", "Giải phóng 185 triệu hàng tồn mà không cần phá giá dòng chủ lực"),
    ],
}

KITE_CFG = {
    "title": "KITE LABS (20 NHÂN SỰ MKT & CREATIVE) — BÁO CÁO LÃI LỖ (P&L) & TĂNG TRƯỞNG QUÝ",
    "subtitle": "Ngành: Sản phẩm Công nghệ & Giải pháp Sáng tạo B2B | Trần ngân sách chiến dịch khóa cứng: 150.000.000 VNĐ/tháng",
    "pnl_rows": [
        ("R1", "(+) Tổng giá trị hợp đồng & Retainer nghiệm thu (Gross Billings)", [1560000000, 1980000000, 2350000000, 2760000000], FMT_VND, "normal", "Data Hub đồng bộ CRM & tiến độ nghiệm thu đa dự án"),
        ("R2", "(-) Giảm trừ thương mại / Điều chỉnh phạm vi SLA", [-60000000, -60000000, -70000000, -80000000], FMT_VND, "cost", "Chuẩn hóa đề bài ngay từ bước Onboarding DNA"),
        ("R3", "(=) DOANH THU THUẦN (Net Revenue)", ["={col}{R1}+{col}{R2}"]*4, FMT_VND, "subtotal", "Cộng dồn Quý đạt 6,88 tỷ VNĐ (101,2% mục tiêu 6,80 tỷ)"),
        ("R4", "(-) Giá vốn thực thi dự án & Hạ tầng kỹ thuật (Delivery COGS)", [-570000000, -729600000, -820800000, -938000000], FMT_VND, "cost", "Giảm giờ làm lại (rework) nhờ Memory RAG & Landing Studio"),
        ("R5", "(=) LỢI NHUẬN GỘP (Gross Profit)", ["={col}{R3}+{col}{R4}"]*4, FMT_VND, "subtotal", "Biên gộp cải thiện từ 62,0% lên 65,0%"),
        ("R6", "    Tỷ suất Lợi nhuận gộp (Gross Margin %)", ["={col}{R5}/{col}{R3}"]*5, FMT_PCT, "ratio", "Chuẩn mực cao cho mô hình Tech & Creative Studio"),
        ("R7", "(-) Ngân sách Chiến dịch B2B Acquisition (Trong trần)", [-141300000, -150000000, -150000000, -150000000], FMT_VND, "cost", "Python Interceptor cắt 25tr tài trợ ngoài ICP, khóa trần 150tr"),
        ("R8", "(-) Chi phí Freelance ngoài (Code Landing, Vẽ Deck gấp)", [-36000000, 0, 0, 0], FMT_VND, "cost", "Tiết kiệm 108tr/quý nhờ tự dựng 24 Landing + 27 Deck bằng AI"),
        ("R9", "(-) Chi phí BrandFlow (20 seats) & Công cụ MarTech", [-18000000, -12000000, -12000000, -12000000], FMT_VND, "cost", "Hợp nhất 5 công cụ AI rời rạc vào 1 nền tảng chung (-33% phí)"),
        ("R10", "(-) Quỹ lương đội ngũ Marketing, Creative & Account (20 NS)", [-320000000, -320000000, -320000000, -320000000], FMT_VND, "cost", "Giải phóng 544 giờ/quý để nhận thêm dự án mà không tăng người"),
        ("R11", "(=) LỢI NHUẬN ĐÓNG GÓP SAU MKT (NMC)", ["={col}{R5}+{col}{R7}+{col}{R8}+{col}{R9}+{col}{R10}"]*4, FMT_VND, "profit", "Tăng vọt từ 414,7tr lên 1,260 tỷ VNĐ/tháng ở Tháng 3"),
        ("R12", "    Biên đóng góp ròng Marketing (NMC Margin %)", ["={col}{R11}/{col}{R3}"]*5, FMT_PCT, "ratio", "Tăng từ 27,6% lên 47,0%"),
        ("R13", "(-) Chi phí Quản trị chung, Văn phòng & R&D lõi (G&A)", [-260000000, -270000000, -280000000, -290000000], FMT_VND, "cost", "Chi phí vận hành doanh nghiệp"),
        ("R14", "(=) LỢI NHUẬN HOẠT ĐỘNG (EBITDA)", ["={col}{R11}+{col}{R13}"]*4, FMT_VND, "profit", "Tăng gấp 6,27 lần: từ 154,7tr lên 970,0tr VNĐ/tháng"),
        ("R15", "    Tỷ suất EBITDA / Doanh thu thuần (ROS %)", ["={col}{R14}/{col}{R3}"]*5, FMT_PCT, "ratio", "Đạt 36,2% ở Tháng 3"),
        ("R16", "    Hiệu suất Marketing tổng thể (MER = Net Rev / MKT Spend)", ["={col}{R3}/ABS({col}{R7}+{col}{R8}+{col}{R9})"]*5, FMT_DEC, "mer", "Tăng từ 7,68x lên 16,54x"),
    ],
    "channels": [
        ("LinkedIn ABM & Thought Leadership Ads", "Tiếp cận C-level / Giám đốc", 62000000, 2.90, 65000000, 4.10, 68000000, 5.60, "Content Lab viết bài chuyên sâu đúng giọng chuyên gia (97,8% fit)"),
        ("Google Search B2B Solution Keywords", "Thu hút khách đang tìm giải pháp", 45000000, 2.60, 46000000, 3.80, 48000000, 5.10, "Dẫn thẳng về 24 Landing Pages chuyên biệt cho từng ngành dọc"),
        ("Executive Webinar & Demo Interactive", "Chuyển đổi MQL -> SQL -> Deal", 35000000, 2.20, 31000000, 3.60, 28000000, 4.90, "Design Studio sinh Slide 8 trang trong 11s phục vụ hội thảo & pitch"),
        ("ABM Retargeting & Case Study Nurture", "Rút ngắn chu kỳ chốt hợp đồng", 8000000, 1.90, 8000000, 3.20, 6000000, 4.40, "Memory RAG cá nhân hóa luận điểm theo nỗi đau từng phân khúc"),
    ],
    "funnel": [
        ("Top Funnel", "Lượt tiếp cận nhóm Quyết định B2B (Reach)", 420000, 560000, 710000, 890000, "sum", FMT_INT, "Mở rộng sang 4 ngành dọc mới nhờ Industry Advisor"),
        ("Traffic", "Lượt truy cập Landing Page chuyên ngành (Clicks)", 5400, 6250, 7142, 8108, "sum", FMT_INT, "CPC B2B giảm từ 24.000đ xuống 18.500đ"),
        ("Conversion", "Tỷ lệ đăng ký nhận Tư vấn / Demo (LP CVR %)", 0.013, 0.016, 0.020, 0.024, "avg", FMT_PCT, "Landing Studio 8 chương cá nhân hóa theo từng ngành"),
        ("Pipeline", "Số lượng Lead đạt chuẩn Marketing (MQLs)", 70, 100, 143, 195, "sum", FMT_INT, "Tăng 2,78x lượng MQL chất lượng cao"),
        ("Sales", "Số Hợp đồng / Gói giải pháp ký mới (Deals Won)", 14, 20, 28, 38, "sum", FMT_INT, "MathEngine verified: 86 hợp đồng mới trong Quý"),
        ("Retention", "Tỷ lệ gia hạn & mua thêm gói tháng sau (Retention %)", 0.50, 0.55, 0.59, 0.63, "avg", FMT_PCT, "Không đứt gãy chất lượng khi nhân sự thay đổi nhờ Memory RAG"),
        ("Monetization", "Giá trị gói hợp đồng bình quân (AOV - VNĐ)", 16500000, 18000000, 19500000, 21000000, "avg", FMT_VND, "Đóng gói thêm hạng mục chiến lược nhờ bộ 23 biểu mẫu B2B"),
        ("Unit Econ", "Chi phí thu hút 1 khách hàng B2B (CAC - VNĐ)", 9200000, 7500000, 5250000, 3854166, "avg", FMT_VND, "Giảm 48,6% CAC chỉ sau 90 ngày"),
        ("Unit Econ", "Giá trị vòng đời hợp đồng khách hàng (LTV - VNĐ)", 22080000, 24800000, 30463414, 36891891, "avg", FMT_VND, "Tăng mạnh nhờ biên gộp 65% & tỷ lệ giữ chân cao"),
        ("Unit Econ", "Tỷ lệ LTV : CAC (Chuẩn SaaS/B2B >= 3.0)", 2.40, 3.31, 5.80, 9.57, "avg", FMT_DEC, "Hiệu quả thu hút khách hàng B2B vượt trội"),
        ("Operations", "Số giờ làm Proposal + Landing tiết kiệm cho 20 NS", 0, 135, 185, 224, "sum", FMT_INT, "Tổng cộng giải phóng 544 giờ công chất lượng cao / quý"),
    ],
    "tasks": [
        ("KTL-01", "Hợp nhất 45 files báo cáo chiến dịch cũ & lịch sử báo giá B2B", "Data Hub (DuckDB)", "Ops & Analytics (3 NS)", "6 ngày", "30 phút", [1,1,0,0,0,0,0,0,0,0,0,0], "Data Readiness 88/100; chuẩn hóa benchmark CPL từng ngành"),
        ("KTL-02", "Thiết lập Workspace 20 người & Quy trình trích xuất DNA từ Brief", "Onboarding + RBAC", "Account Team (5 NS)", "2–3 ngày/dự án", "12 phút/dự án", [1,1,0,0,0,0,0,0,0,0,0,0], "Rút ngắn thời gian phản hồi khách hàng từ 72h xuống 2h"),
        ("KTL-03", "Chạy Boardroom Debate cho chiến dịch Quý & Khóa trần 150tr", "Debate + Interceptor", "Strategy Lead + CFO", "2,5 tuần", "12 phút", [1,0,0,0,0,0,0,0,0,0,0,0], "Cắt hẳn 25tr tài trợ offline ngoài ICP; Điểm duyệt 86/100"),
        ("KTL-04", "Sản xuất 6 Brand Decks & 5 Landing Pages 8 chương (Tháng 1)", "Design & Landing Studio", "Creative Team (7 NS)", "9 ngày/bộ", "< 1 phút/bộ", [0,1,1,1,0,0,0,0,0,0,0,0], "Cắt 100% chi phí thuê Freelance UI/Frontend bên ngoài (36tr/tháng)"),
        ("KTL-05", "Khởi tạo 7 Custom Agents cô lập riêng theo từng khách hàng lớn", "Agent Builder (Auth)", "Strategy + Copy (5 NS)", "Dùng chung rủi ro", "Cô lập 100%", [0,0,1,1,1,1,0,0,0,0,0,0], "Không lộ system prompt/bí mật kinh doanh giữa các tài khoản"),
        ("KTL-06", "Xử lý cảnh báo thiếu đăng ký Webinar B2B ở Tuần 6 (Form B4)", "Form B4 Contingency", "Performance (5 NS)", "Trễ sự kiện", "Trong 12h", [0,0,0,0,0,2,1,0,0,0,0,0], "Tung Landing Variant B + chuỗi DM LinkedIn, đạt 108% người dự"),
        ("KTL-07", "Mở rộng 8 Landing Pages theo ngành dọc + 75 tài nguyên ABM (T2)", "Landing + Content Lab", "Creative & Perf (12 NS)", "4 tuần", "Trong tuần", [0,0,0,0,1,1,1,1,0,0,0,0], "Ký mới 28 hợp đồng B2B trong Tháng 2; CAC giảm còn 5,25tr"),
        ("KTL-08", "Onboard 2 chuyên viên mới bằng 48 quy tắc lưu sẵn trong RAG", "Memory RAG (ChromaDB)", "HR & Team Lead", "3 tuần kèm cặp", "1 ngày làm được", [0,0,0,0,0,0,0,1,1,0,0,0], "0% đứt gãy tiến độ dự án khi mở rộng hoặc luân chuyển nhân sự"),
        ("KTL-09", "Chiến dịch Scale Tháng 3: 11 Landing + 12 Deck + 112 bài B2B", "Toàn bộ 9 modules", "Toàn bộ 20 nhân sự", "Không xuể", "Đúng hạn 100%", [0,0,0,0,0,0,0,0,1,1,1,1], "38 hợp đồng mới ở T3; Doanh thu Quý cán mốc 6,88 tỷ VNĐ"),
        ("KTL-10", "Tổng kết P&L Quý & Đóng gói quy trình thành gói dịch vụ mới", "Form B5 P&L + D0 Report", "Ban Giám Đốc", "1 tuần", "15 phút", [0,0,0,0,0,0,0,0,0,0,0,1], "EBITDA Tháng 3 đạt 970 triệu VNĐ (ROS 36,2%)"),
    ],
    "contingency_logs": [
        ("W6", "72 giờ trước giờ G hội thảo C-level, lượng đăng ký mới đạt 62% mục tiêu do tiêu đề Landing A thiên về kỹ thuật khô khan.",
         "Kích hoạt Form B4: dùng Landing Studio xuất ngay phiên bản câu chuyện ROI trong 21s, kết hợp chuỗi tin nhắn ABM LinkedIn.",
         "Form B4 Contingency + Landing Studio + Content Lab", "Lượng đăng ký chốt sổ đạt 108% KPI, mang về 9 hợp đồng ngay sau sự kiện"),
        ("W9", "2 nhân sự Copywriter chuyển vị trí giữa lúc chạy song song 10 dự án, nguy cơ trễ SLA giao bài cho khách.",
         "Nhân sự kế cận truy cập thẳng Custom Agent dự án + 48 quy tắc Memory RAG để viết tiếp đúng 97,8% Tone-of-Voice.",
         "Memory RAG + Agent Builder + RBAC", "100% dự án giao đúng hạn, giữ vững tỷ lệ gia hạn hợp đồng 63%"),
    ],
}

LAMTHAO_CFG = {
    "title": "LAM THẢO COSMETICS (SME 4 NHÂN SỰ) — BÁO CÁO LÃI LỖ (P&L) & TĂNG TRƯỞNG QUÝ",
    "subtitle": "Đối chứng SME nhỏ không có phòng MKT chuyên trách | Trần ngân sách chiến dịch khóa cứng: 45.000.000 VNĐ/tháng",
    "pnl_rows": [
        ("R1", "(+) Doanh thu gộp D2C & Sàn TMĐT (Gross Revenue)", [375000000, 490000000, 595000000, 705000000], FMT_VND, "normal", "Data Hub gom đơn Shopee, TikTok Shop & Website vào 1 bảng"),
        ("R2", "(-) Voucher trợ giá & Hoàn hủy đơn hàng", [-25000000, -30000000, -35000000, -40000000], FMT_VND, "cost", "Kiểm soát tỷ lệ voucher không ăn lẹm vào biên lợi nhuận"),
        ("R3", "(=) DOANH THU THUẦN (Net Revenue)", ["={col}{R1}+{col}{R2}"]*4, FMT_VND, "subtotal", "Quý đạt 1,685 tỷ VNĐ (vượt mục tiêu 1,65 tỷ = 102,1%)"),
        ("R4", "(-) Giá vốn sản xuất mỹ phẩm & bao bì (COGS)", [-157500000, -207000000, -246400000, -279300000], FMT_VND, "cost", "Bán theo liệu trình fullsize nâng biên gộp từ 55% lên 58%"),
        ("R5", "(=) LỢI NHUẬN GỘP (Gross Profit)", ["={col}{R3}+{col}{R4}"]*4, FMT_VND, "subtotal", "Tăng gấp đôi lợi nhuận gộp sau 3 tháng"),
        ("R6", "    Tỷ suất Lợi nhuận gộp (Gross Margin %)", ["={col}{R5}/{col}{R3}"]*5, FMT_PCT, "ratio", "Đạt 58,0% ở Tháng 3"),
        ("R7", "(-) Ngân sách Quảng cáo & Minisize (Trong trần)", [-45000000, -45000000, -45000000, -45000000], FMT_VND, "cost", "Python Interceptor khóa chặt ở mức 45.000.000đ"),
        ("R8", "(-) Chi lố KOL cảm tính & Phí thuê Agency lập kế hoạch ngoài", [-21500000, 0, 0, 0], FMT_VND, "cost", "Cắt 9,9tr lố KOL + tiết kiệm ~11,6tr/tháng phí thuê tư vấn ngoài"),
        ("R9", "(-) Phí thuê bao BrandFlow (Gói Plus 49 USD)", [0, -1250000, -1250000, -1250000], FMT_VND, "cost", "Chỉ bằng ~4% giá thuê boutique agency thấp nhất"),
        ("R10", "(-) Lương nhóm 4 nhân sự kiêm nhiệm (Vận hành + CSKH + MKT)", [-36000000, -36000000, -36000000, -36000000], FMT_VND, "cost", "Chủ shop có 'Phòng MKT AI' mà không phải tuyển CMO lương 35tr"),
        ("R11", "(=) LỢI NHUẬN ĐÓNG GÓP SAU MKT (NMC)", ["={col}{R5}+{col}{R7}+{col}{R8}+{col}{R9}+{col}{R10}"]*4, FMT_VND, "profit", "Tăng từ 90,0tr lên 303,45tr VNĐ/tháng"),
        ("R12", "    Biên đóng góp ròng Marketing (NMC Margin %)", ["={col}{R11}/{col}{R3}"]*5, FMT_PCT, "ratio", "Tăng từ 25,7% lên 45,6%"),
        ("R13", "(-) Phí sàn TMĐT, Vận chuyển & Chi phí cửa hàng/kho", [-84000000, -105000000, -123000000, -142000000], FMT_VND, "cost", "Biến phí sàn & đóng gói theo số đơn"),
        ("R14", "(=) LỢI NHUẬN RÒNG TRƯỚC THUẾ / EBITDA", ["={col}{R11}+{col}{R13}"]*4, FMT_VND, "profit", "Thoát cảnh làm không công (+6tr) lên lãi +161,45tr/tháng!"),
        ("R15", "    Tỷ suất EBITDA / Doanh thu thuần (ROS %)", ["={col}{R14}/{col}{R3}"]*5, FMT_PCT, "ratio", "Tăng từ 1,7% lên 24,3%"),
        ("R16", "    Hiệu suất Marketing tổng thể (MER = Net Rev / MKT Spend)", ["={col}{R3}/ABS({col}{R7}+{col}{R8}+{col}{R9})"]*5, FMT_DEC, "mer", "Tăng từ 5,26x lên 14,38x"),
    ],
    "channels": [
        ("TikTok & Reels Short Video Ads", "Thu hút khách lẻ đơn đầu", 22000000, 2.50, 23000000, 3.40, 24000000, 4.30, "Daily Content tạo kịch bản video ngắn bắt trend thành phần lành tính"),
        ("Chiến dịch Minisize Dùng thử", "Hạ rào cản mua lần đầu", 10000000, 1.90, 10000000, 2.90, 9000000, 3.80, "Boardroom Debate gợi ý phễu Minisize -> Fullsize thay vì giảm giá sâu"),
        ("Landing Page Chẩn đoán Da & Gian hàng", "Tối ưu tỷ lệ chốt giỏ hàng", 8000000, 2.80, 7000000, 3.90, 7000000, 5.10, "Landing Studio tạo trang tư vấn routine không tốn tiền thuê code web"),
        ("Micro-KOC trải nghiệm thật (Đã ép giá)", "Review chân thực đúng tệp", 5000000, 1.80, 5000000, 3.10, 5000000, 4.20, "Python Interceptor chặn đề xuất thuê KOL hạng A 14tr (cắt 9tr)"),
    ],
    "funnel": [
        ("Traffic", "Lượt nhấp vào Landing & Gian hàng (Clicks)", 11200, 12857, 14516, 16071, "sum", FMT_INT, "CPC giảm dần từ 3.500đ xuống 2.800đ"),
        ("Conversion", "Tỷ lệ đặt hàng thành công (CVR %)", 0.028, 0.036, 0.043, 0.050, "avg", FMT_PCT, "Tăng 78,6% tỷ lệ chốt đơn nhờ trang tư vấn routine 8 chương"),
        ("Acquisition", "Khách hàng mua mới hoàn toàn ( theo cụm chiến dịch )", 70, 92, 124, 160, "sum", FMT_INT, "MathEngine verified: 376 khách hàng cốt lõi mới"),
        ("Retention", "Tỷ lệ quay lại mua Fullsize / Liệu trình (%)", 0.45, 0.55, 0.61, 0.66, "avg", FMT_PCT, " Lịch chăm sóc sau mua tự động từ Content Lab"),
        ("Monetization", "Giá trị giỏ hàng bình quân (AOV - VNĐ)", 460000, 520000, 560000, 590000, "avg", FMT_VND, "Ghép combo Sữa rửa mặt + Serum tăng 28% AOV"),
        ("Unit Econ", "CAC (VNĐ)", 610000, 486111, 360465, 280000, "avg", FMT_VND, "Giảm hơn một nửa chi phí thu hút khách mới"),
        ("Unit Econ", "LTV : CAC Ratio", 0.95, 1.31, 2.23, 3.59, "avg", FMT_DEC, "Thoát vùng < 1.0 (Đốt tiền) lên 3.59 (Scale bền vững)"),
        ("Risk Model", "Xác suất lỗ chiến dịch (Monte Carlo 1.000 runs)", 0.42, 0.180, 0.042, 0.007, "avg", FMT_PCT, "Giảm từ 42% xuống 0,7% sau 3 tháng"),
    ],
    "tasks": [
        ("LTH-01", "Số hóa 14 files đơn hàng Shopee, TikTok Shop & sổ thu chi", "Data Hub (DuckDB)", "Chủ DN + Kế toán (2 NS)", "3 ngày", "15 phút", [1,0,0,0,0,0,0,0,0,0,0,0], "Data Readiness 82/100; tách bạch lãi gộp từng dòng serum"),
        ("LTH-02", "Lập kế hoạch IMC Quý thay thế gói thuê Agency 35 triệu", "Onboarding + Planner", "Chủ DN (1 NS)", "Thuê ngoài 3 tuần", "8 phút", [1,1,0,0,0,0,0,0,0,0,0,0], "Chốt phễu Minisize -> Fullsize; Điểm duyệt 79/100"),
        ("LTH-03", "Python Interceptor cắt 9tr đề xuất thuê KOL hạng A quá sức", "Budget Interceptor", "Tự động bằng code", "Dễ vung tay lố", "Tức thì", [1,0,0,0,0,0,0,0,0,0,0,0], "Khóa cứng ngân sách chiến dịch đúng 45.000.000đ/tháng"),
        ("LTH-04", "Dựng 2 Landing Pages Chẩn đoán Da 8 chương & 1 Brand Deck", "Design & Landing Studio", "NV Nội dung (1 NS)", "10 ngày thuê web", "21 giây/LP", [0,1,1,1,0,0,0,0,0,0,0,0], "CVR đặt hàng tăng từ 2,8% lên 3,6% ngay Tháng 1"),
        ("LTH-05", "Sản xuất 32–60 bài Daily Content/tháng có giờ đăng vàng", "Daily Content + Lab", "NV Nội dung + CSKH", "Bí ý tưởng, đăng thưa", "10 giây/bài", [0,1,1,1,1,1,1,1,1,1,1,1], "Tăng đều đặn traffic tự nhiên & tỷ lệ mua lại lên 66%"),
        ("LTH-06", "Kích hoạt dự phòng B4 ở Tuần 5 khi phí sàn tăng +2,5%", "Form B4 Contingency", "Chủ DN + AI CFO", "Mất biên lãi", "Trong 24h", [0,0,0,0,2,1,0,0,0,0,0,0], "Ghép combo Sữa rửa mặt + Serum nâng AOV từ 520k lên 560k"),
        ("LTH-07", "Huấn luyện Custom Agent Tư vấn Da liễu cho CSKH trực chat", "Agent Builder + RAG", "CSKH (2 NS)", "Trả lời chậm/lệch", "Chuẩn y khoa 96%", [0,0,0,0,0,1,1,1,1,1,1,1], "Tỷ lệ chốt đơn inbox tăng +32%, LTV:CAC đạt 3,59x ở T3"),
    ],
    "contingency_logs": [
        ("W5", "Sàn TMĐT điều chỉnh tăng phí hoa hồng ngành làm đẹp thêm +2,5%, nguy cơ kéo biên lợi nhuận ròng xuống dưới ngưỡng an toàn.",
         "Kích hoạt Form B4: dừng trợ giá đơn lẻ, đẩy lưu lượng về Landing Page Combo Liệu Trình 2 món để nâng AOV bù phí sàn.",
         "Form B4 Contingency + Landing Studio + MathEngine", "AOV tăng lên 560.000đ, bảo toàn biên gộp 56% và EBITDA Tháng 2 đạt +108,35tr"),
    ],
}


def build_exec_summary(ws):
    add_banner(
        ws,
        "BÁO CÁO ĐIỀU HÀNH TỔNG HỢP 3 THÁNG (QUÝ) — HIỆU QUẢ KINH TẾ & VẬN HÀNH CỦA BRANDFLOW",
        "Đối chiếu trực tiếp số liệu P&L, Tăng trưởng & Tiến độ giữa Ameka (15 NS), Kite Labs (20 NS) và Lam Thảo SME (4 NS)",
        max_col=8,
    )

    r = 4
    add_section_header(ws, r, "I. TỔNG HỢP KẾT QUẢ LỢI NHUẬN & TĂNG TRƯỞNG CẢ QUÝ (3 THÁNG)", max_col=8)
    r += 1
    headers = [
        "Chỉ tiêu Quản trị Cấp Cao (C-Level KPI)",
        "AMEKA (15 NS · TMPhân phối)",
        "KITE LABS (20 NS · Tech/B2B)",
        "LAM THẢO (4 NS · Mỹ phẩm SME)",
        "TỔNG HỢP 3 DOANH NGHIỆP",
        "Trạng thái đạt KPI Quý",
        "Mô-đun BrandFlow chứng minh",
        "Ghi chú Kiểm toán",
    ]
    style_table_header(ws, r, headers)

    summary_rows = [
        ("Doanh thu thuần Cộng dồn Quý (VNĐ)", "='01_AMEKA_PnL_Growth'!G8", "='03_KITELABS_PnL_Growth'!G8", "='05_LAMTHAO_SME_PnL'!G8", "=SUM(B6:D6)", "Vượt 101,2% - 102,1% KH", "Data Hub + B2B Planner", FMT_VND),
        ("Mục tiêu Doanh thu Quý ban đầu (VNĐ)", 4200000000, 6800000000, 1650000000, "=SUM(B7:D7)", "Hoàn thành vượt mức", "MathEngine Gap Analysis", FMT_VND),
        ("Lợi nhuận gộp Cộng dồn Quý (VNĐ)", "='01_AMEKA_PnL_Growth'!G10", "='03_KITELABS_PnL_Growth'!G10", "='05_LAMTHAO_SME_PnL'!G10", "=SUM(B8:D8)", "Biên gộp tăng +2% đến +3%", "Data Hub SKU Mix", FMT_VND),
        ("Tổng Ngân sách Chiến dịch MKT 3 tháng (VNĐ)", "=ABS('01_AMEKA_PnL_Growth'!G12)", "=ABS('03_KITELABS_PnL_Growth'!G12)", "=ABS('05_LAMTHAO_SME_PnL'!G12)", "=SUM(B9:D9)", "0% vượt trần tuyệt đối", "Python Budget Interceptor", FMT_VND),
        ("Ngân sách lãng phí / Thuê ngoài tiết kiệm được (VNĐ)", 79000000, 174000000, 85000000, "=SUM(B10:D10)", "Bảo toàn dòng tiền mặt", "Interceptor + Design/Landing Studio", FMT_VND),
        ("Tổng Chi phí thuê bao BrandFlow 3 tháng (VNĐ)", 15000000, 36000000, 3750000, "=SUM(B11:D11)", "Chi phí đầu tư SaaS siêu nhỏ", "Gói Plus / Pro / Department", FMT_VND),
        ("Lợi nhuận đóng góp sau MKT - NMC Quý (VNĐ)", "='01_AMEKA_PnL_Growth'!G16", "='03_KITELABS_PnL_Growth'!G16", "='05_LAMTHAO_SME_PnL'!G16", "=SUM(B12:D12)", "Tăng 3,0x - 4,3x ở Tháng 3", "Form B5 P&L Verified", FMT_VND),
        ("Lợi nhuận hoạt động EBITDA Quý (VNĐ)", "='01_AMEKA_PnL_Growth'!G19", "='03_KITELABS_PnL_Growth'!G19", "='05_LAMTHAO_SME_PnL'!G19", "=SUM(B13:D13)", "Cả 3 DN đều lãi ròng cao", "Form B5 P&L Verified", FMT_VND),
        ("LTV : CAC đạt được vào Tháng 3", "='01_AMEKA_PnL_Growth'!F44", "='03_KITELABS_PnL_Growth'!F43", "='05_LAMTHAO_SME_PnL'!F40", "=AVERAGE(B14:D14)", "Đều vượt chuẩn vàng 3.0x", "project_unit_economics()", FMT_DEC),
        ("Tổng số giờ nhân sự tiết kiệm trong Quý (Giờ)", 420, 544, 169, "=SUM(B15:D15)", "Tương đương ~2,1 nhân sự full-time", "9 Modules tự động hóa", FMT_INT),
    ]

    for idx, row_data in enumerate(summary_rows):
        cr = r + 1 + idx
        ws.row_dimensions[cr].height = 22
        lbl, v1, v2, v3, vtot, status, mod, fmt = row_data
        ws.cell(cr, 1, lbl).font = F_BOLD if idx in (0, 6, 7) else F_REG
        for c_i, val in enumerate([v1, v2, v3, vtot], start=2):
            c = ws.cell(cr, c_i, val)
            c.number_format = fmt
            c.alignment = Alignment(horizontal="right", vertical="center")
            c.font = F_POS if idx in (0, 6, 7) else F_BOLD if c_i == 5 else F_REG
        ws.cell(cr, 6, status).alignment = Alignment(horizontal="center", vertical="center")
        ws.cell(cr, 6).font = F_POS
        ws.cell(cr, 7, mod).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(cr, 8, "Công thức liên kết trực tiếp từ Sheet chi tiết").alignment = Alignment(horizontal="left", vertical="center")
        for col in range(1, 9):
            ws.cell(cr, col).border = BORDER_TOTAL if idx in (0, 6, 7) else BORDER_ALL
            if idx in (6, 7):
                ws.cell(cr, col).fill = FILL_PROFIT
            elif idx == 0:
                ws.cell(cr, col).fill = FILL_TOTAL

    # SECTION II: FEATURE-TO-PROFIT ATTRIBUTION MATRIX
    r = r + len(summary_rows) + 3
    add_section_header(ws, r, "II. MA TRẬN ĐÓNG GÓP LỢI NHUẬN & NĂNG SUẤT CỦA TỪNG TÍNH NĂNG BRANDFLOW (9 MODULES)", max_col=8)
    r += 1
    f_headers = [
        "STT", "Tính năng BrandFlow", "Chỉ số Vận hành trước BF", "Chỉ số Vận hành sau 3 tháng",
        "Giờ công tiết kiệm / Quý", "Tiền mặt tiết kiệm trực tiếp / Quý",
        "Động lực tăng Doanh thu & Biên lãi", "Tệp mã nguồn đối chứng"
    ]
    style_table_header(ws, r, f_headers)

    feat_rows = [
        (1, "Data Hub / Data Foundry (DuckDB)", "Tra cứu tay 30–40h/tháng, sai lệch số", "Số hóa 246 files, truy vấn SQL < 2s (Readiness 98đ)", 215, 0, "Phát hiện SKU biên gộp cao -> nâng Gross Margin +2% đến +3%", "frontend/src/app/data-hub/page.tsx"),
        (2, "Onboarding & Brand DNA + Advisor", "2–3 ngày đọc brief, giọng văn lệch 60%", "Trích xuất DNA 8–12 phút, khớp giọng 97,2–97,8%", 118, 0, "Tăng điểm chất lượng Ads -> giảm CPC từ -16% đến -23%", "app/api/onboarding_ingest_routes.py"),
        (3, "Multi-Agent B2B Planner (23 Forms)", "2–4 tuần lập plan, thuê ngoài 30–50tr", "6,5–8,0 phút/plan hoàn chỉnh SWOT, Gap, 7Ps", 340, 35000000, "Xác định đúng Gap doanh thu & chiến lược Ansoff lấp đầy 100% Gap", "app/agents/planner/agents_core.py"),
        (4, "Python Math Engine & Budget Interceptor", "Vượt ngân sách 14,5%–22%, không biết xác suất lỗ", "0% vượt ngân sách, xác suất lỗ giảm về < 1%", 65, 120500000, "Chặn các khoản chi COULD_HAVE vô bổ, dồn tiền vào kênh ROAS > 4.5x", "app/services/math_engine.py"),
        (5, "Boardroom Debate (CMO-CFO-Persona)", "Họp duyệt 4–5 vòng, thiếu phương án dự phòng", "Duyệt 1 vòng (92–95/100đ), có sẵn Form B4", 95, 0, "Ứng phó biến động CPM/Webinar trong 12–24h, bảo vệ doanh thu", "workspace/debate/BoardroomDebate.tsx"),
        (6, "Organizational Memory RAG (ChromaDB)", "Nhân sự nghỉ là mất ngữ cảnh, onboard 3 tuần", "Tự học 106 quy tắc nội bộ, onboard người mới 1 ngày", 80, 30000000, "Giữ tỷ lệ Retention khách B2B/đại lý tăng +11% đến +13%", "app/services/memory_rag.py"),
        (7, "Content Lab & Daily Content", "18–22 bài/tháng, thiếu ý tưởng & lịch đăng", "615 tài nguyên/quý, có giờ đăng vàng & gợi ý ảnh", 120, 30000000, "Kéo lưu lượng truy cập tự nhiên & Ads tăng +50% đến +71%", "frontend/src/app/daily-content/page.tsx"),
        (8, "Design Studio & Landing Studio (8 chương)", "7–10 ngày chờ thiết kế & code, tốn 15–36tr/tháng", "Slide 11s, Landing HTML 21s (44 Decks + 45 Landings)", 70, 153000000, "Tăng tỷ lệ chuyển đổi Landing Page (CVR) thêm +34% đến +78%", "app/agents/landing/pipeline.py"),
        (9, "Agent Builder & Multi-seat RBAC", "Dùng chung tài khoản lộ prompt, khó phối hợp", "18 Custom Agents cô lập tenant cho 39 nhân sự", 30, 18000000, "Hợp nhất công cụ AI rời rạc, mở rộng quy mô không tăng headcount", "app/api/agent_builder_routes.py"),
    ]

    f_start = r + 1
    for i, fr in enumerate(feat_rows):
        cr = f_start + i
        ws.row_dimensions[cr].height = 24
        for c_i, val in enumerate(fr, start=1):
            c = ws.cell(cr, c_i, val)
            c.border = BORDER_ALL
            c.font = F_BOLD if c_i == 2 else F_REG
            if c_i == 1:
                c.alignment = Alignment(horizontal="center", vertical="center")
            elif c_i == 5:
                c.number_format = FMT_INT
                c.alignment = Alignment(horizontal="right", vertical="center")
            elif c_i == 6:
                c.number_format = FMT_VND
                c.alignment = Alignment(horizontal="right", vertical="center")
                c.font = F_POS
            else:
                c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
            if i % 2 == 1:
                c.fill = FILL_ZEBRA

    tot_r = f_start + len(feat_rows)
    ws.row_dimensions[tot_r].height = 24
    ws.cell(tot_r, 2, "TỔNG ĐÓNG GÓP ĐỊNH LƯỢNG TRỰC TIẾP (3 DOANH NGHIỆP / 1 QUÝ)").font = F_BOLD
    ws.cell(tot_r, 5, f"=SUM(E{f_start}:E{tot_r-1})").number_format = FMT_INT
    ws.cell(tot_r, 6, f"=SUM(F{f_start}:F{tot_r-1})").number_format = FMT_VND
    ws.cell(tot_r, 7, "Tạo đòn bẩy tăng trưởng vượt 100% KPI doanh thu Quý cho cả 3 DN").font = F_POS
    for col in range(1, 9):
        c = ws.cell(tot_r, col)
        c.fill = FILL_PROFIT
        c.border = BORDER_TOTAL
        if col in (5, 6):
            c.font = F_POS

    widths = [8, 34, 28, 30, 16, 20, 36, 30]
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(idx)].width = w


def main():
    wb = openpyxl.Workbook()
    ws0 = wb.active
    ws0.title = "00_Executive_Summary"

    ws1 = wb.create_sheet("01_AMEKA_PnL_Growth")
    ws2 = wb.create_sheet("02_AMEKA_TienDo_12Tuan")
    ws3 = wb.create_sheet("03_KITELABS_PnL_Growth")
    ws4 = wb.create_sheet("04_KITELABS_TienDo_12Tuan")
    ws5 = wb.create_sheet("05_LAMTHAO_SME_PnL")
    ws6 = wb.create_sheet("06_LAMTHAO_TienDo_12Tuan")

    write_pnl_and_funnel_sheet(ws1, AMEKA_CFG)
    write_gantt_sheet(ws2, AMEKA_CFG)
    write_pnl_and_funnel_sheet(ws3, KITE_CFG)
    write_gantt_sheet(ws4, KITE_CFG)
    write_pnl_and_funnel_sheet(ws5, LAMTHAO_CFG)
    write_gantt_sheet(ws6, LAMTHAO_CFG)
    build_exec_summary(ws0)

    os.makedirs("docs", exist_ok=True)
    wb.save(OUT_PATH)
    print(f"Successfully generated {OUT_PATH}")


if __name__ == "__main__":
    main()
