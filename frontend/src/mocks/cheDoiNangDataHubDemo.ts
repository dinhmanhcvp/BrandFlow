/**
 * Kho dữ liệu demo (Data Hub) của hộ Chè Đồi Nắng — bản Thái Nguyên.
 * Cùng cấu trúc với bộ Bếp Nhà Mộc trong bepNhaMocDataHubDemo.ts; file đó chọn bộ này khi IS_TEA.
 *
 * Hộ giả định, số liệu mô phỏng nhưng khớp nhau ở mọi chỗ (hồ sơ docs/CheDoiNang_BrandFlow.docx, dashboard, phòng họp):
 * - Doanh thu 01/01–30/11/2026: 2,256 tỷ; T11 = 232 triệu.
 * - Sản lượng chè khô bán ra 4.711 kg; thương lái 2.473 kg (52,5%) nhưng chỉ 34,4% doanh thu.
 * - Mua lại 60 ngày 18%; Gói 1 = 14 triệu / 6 tuần, đã chi 5,8 triệu (tem QR 3,5 + quảng cáo có mã đo 2,3).
 * Tên doanh nghiệp mua quà là tên giả, không trùng thương hiệu thật.
 */
import type {
  DemoAskResult,
  DemoBrief,
  DemoCatalog,
  DemoDataHubState,
  DemoFileReport,
  DemoReadiness,
  DemoRecipeQuestions,
  DemoTablePreview,
} from './bepNhaMocDataHubDemo';

export const CDN_ASK_SUGGESTIONS: { en: string; vi: string }[] = [
  { vi: 'Top 8 sản phẩm theo doanh thu & lãi gộp', en: 'Top 8 products by revenue & gross margin' },
  { vi: 'Doanh thu theo tháng và theo mùa vụ (Tết, xuân, hè, thu)', en: 'Monthly revenue by tea season' },
  { vi: 'So sánh bán qua thương lái với bán lẻ: giá mỗi kg & phần chênh', en: 'Middlemen vs retail: price per kg & the gap' },
  { vi: 'Chi phí quảng cáo và chi phí mỗi đơn theo từng kênh', en: 'Ad spend & cost per order by channel' },
  { vi: 'Ngân sách theo phiên bản (bản nháp 25tr & Gói 1 đã duyệt 14tr)', en: 'Budget by version (25M draft vs 14M approved)' },
  { vi: 'Đơn quà Tết doanh nghiệp và công nợ', en: 'Corporate Tết gift orders & receivables' },
  { vi: 'Búp tươi thu mua theo vụ và theo hộ liên kết', en: 'Fresh leaf intake by season & partner household' },
  { vi: 'Nguyên nhân đổi túi, hoàn hàng & đánh giá 1–2 sao', en: 'Root causes of returns & 1–2 star reviews' },
];

const F = {
  banle: 'SoBanHang_TaiLo_ChoTanCuong_2026.xlsx',
  thuonglai: 'PhieuCan_BanThuongLai_2026.xlsx',
  shopee: 'DonHang_Shopee_GianHang_2026.csv',
  zalo: 'DonZalo_Facebook_KhachQuen_2026.xlsx',
  quatet: 'DonQuaTet_DoanhNghiep_2026.xlsx',
  danhmuc: 'DanhMuc_TonKho_SoThuBup_2026.xlsx',
  khach: 'SoKhachHang_Zalo_SoTay_2026.xlsx',
  mkt: 'ChiPhi_Marketing_Va_2PhienBan_NganSach.xlsx',
  tonghop: 'SoTongHop_DoanhThu_KPI_DiemBan.xlsx',
  phisan: 'SoChiPhi_PhiSan_Shopee_VietTat.xlsx',
  danhgia: 'DanhGia_Shopee_PhanHoi_Zalo_2026.csv',
};

// ─── 11 file Excel/CSV của hộ (23 bảng nguồn, 12.046 dòng) ───

const RAW_TABLES: DemoCatalog['raw_tables'] = [
  { table: 'raw_sobanle_t1_t6', file: F.banle, sheet: 'BanLe_T1_T6', range: 'A4:L1844', entity: 'sales_line', rows: 1840, columns: ['Ngày', 'Số phiếu', 'Tên khách', 'SĐT', 'Mã hàng', 'Tên hàng', 'Loại chè', 'SL (túi)', 'Khối lượng (g)', 'Đơn giá', 'Thành tiền', 'Nơi bán'] },
  { table: 'raw_sobanle_t7_t11', file: F.banle, sheet: 'BanLe_T7_T11', range: 'A4:L1584', entity: 'sales_line', rows: 1580, columns: ['Ngày', 'Số phiếu', 'Tên khách', 'SĐT', 'Mã hàng', 'Tên hàng', 'Loại chè', 'SL (túi)', 'Khối lượng (g)', 'Đơn giá', 'Thành tiền', 'Nơi bán'] },
  { table: 'raw_doitui_hoanhang', file: F.banle, sheet: 'DoiTui_HoanHang', range: 'A3:H131', entity: 'custom', rows: 128, columns: ['Ngày', 'Số phiếu gốc', 'Tên hàng', 'SL', 'Giá trị', 'Lý do', 'Kênh', 'Người xử lý'] },
  { table: 'raw_phieucan_thuonglai', file: F.thuonglai, sheet: 'PhieuCan_T1_T11', range: 'A5:J491', entity: 'sales_line', rows: 486, columns: ['Ngày cân', 'Số phiếu', 'Thương lái', 'SĐT', 'Loại chè', 'Số kg', 'Giá/kg', 'Thành tiền', 'Trả ngay', 'Còn nợ'] },
  { table: 'raw_shopee_orders_2026', file: F.shopee, sheet: 'Shopee_Orders', range: 'A1:K1181', entity: 'sales_line', rows: 1180, has_issue: true, columns: ['Ngày đặt hàng', 'Mã đơn hàng', 'Tên sản phẩm', 'Phân loại', 'Số lượng', 'Giá gốc', 'Voucher shop', 'Tổng tiền', 'Phí cố định', 'Phí thanh toán', 'Doanh thu thực nhận'] },
  { table: 'raw_zalo_fb_orders', file: F.zalo, sheet: 'DonZalo_FB_2026', range: 'A3:K2643', entity: 'sales_line', rows: 2640, columns: ['Ngày chốt', 'Mã đơn', 'Tên khách', 'SĐT Zalo', 'Tỉnh/TP', 'Hàng đặt', 'SL', 'Đơn giá', 'Phí ship', 'Tổng thu', 'Kênh (Zalo/FB)'] },
  { table: 'raw_fb_zalo_boost_log', file: F.zalo, sheet: 'QuangCao_TuChay_FB_Zalo', range: 'A3:H115', entity: 'marketing_spend', rows: 112, columns: ['Ngày', 'Nền tảng', 'Bài / Chiến dịch', 'Tiếp cận', 'Tin nhắn', 'Đơn', 'Số tiền', 'Ghi chú'] },
  { table: 'raw_quatet_orders', file: F.quatet, sheet: 'DonQuaTet', range: 'B4:L100', entity: 'sales_line', rows: 96, columns: ['Ngày đặt', 'Mã đơn', 'Doanh nghiệp', 'Người liên hệ', 'SĐT', 'Mẫu hộp', 'Số hộp', 'In logo', 'Đơn giá', 'Thành tiền', 'Ngày giao'] },
  { table: 'raw_quatet_congno', file: F.quatet, sheet: 'CongNo_HoaDon', range: 'B3:I49', entity: 'custom', rows: 46, columns: ['Mã đơn', 'Doanh nghiệp', 'Kỳ', 'Số HĐ', 'Giá trị', 'Đã thu', 'Còn nợ', 'Hạn thanh toán'] },
  { table: 'raw_danhmuc_sanpham', file: F.danhmuc, sheet: 'DanhMuc_14_MatHang', range: 'A3:H17', entity: 'product', rows: 14, columns: ['Mã hàng', 'Tên hàng', 'Loại chè', 'ĐVT', 'Giá bán lẻ', 'Giá vốn', 'Tồn', 'Ghi chú'] },
  { table: 'raw_tonkho_baobi_tem', file: F.danhmuc, sheet: 'TonKho_ChoThanh_BaoBi_Tem', range: 'A3:G41', entity: 'product', rows: 38, columns: ['Mã', 'Tên hàng / vật tư', 'Nhóm', 'ĐVT', 'Giá nhập', 'Tồn cuối kỳ', 'Nơi mua'] },
  { table: 'raw_sothumua_buptuoi', file: F.danhmuc, sheet: 'SoThuMua_BupTuoi_11Ho', range: 'A4:J1928', entity: 'custom', rows: 1924, columns: ['Ngày hái', 'Hộ', 'Lô đồi', 'Loại búp', 'Kg búp tươi', 'Đơn giá (k/kg)', 'Thành tiền', 'Kg chè khô quy đổi', 'Lò sao', 'Người sao'] },
  { table: 'raw_khachle_crm', file: F.khach, sheet: 'KhachLe_CaNhan', range: 'A2:H1242', entity: 'customer', rows: 1240, columns: ['Họ tên', 'Số điện thoại', 'Tỉnh/TP', 'Nhóm khách', 'Ngày mua đầu', 'Lần mua', 'Tổng chi tiêu', 'Ghi chú khẩu vị'] },
  { table: 'raw_khach_doanhnghiep', file: F.khach, sheet: 'DoanhNghiep_QuaTet', range: 'A3:H49', entity: 'customer', rows: 46, columns: ['Doanh nghiệp', 'Người liên hệ', 'SĐT', 'Quận', 'Số hộp/năm', 'Ngày gửi hộp mẫu', 'Tổng mua lũy kế', 'Trạng thái'] },
  { table: 'raw_chiphi_mkt_thucchi', file: F.mkt, sheet: 'ChiPhi_ThucChi_T1_T11', range: 'A3:I67', entity: 'marketing_spend', rows: 64, columns: ['Ngày', 'Kênh', 'Hạng mục', 'Tiếp cận', 'Khách mới / lưu Zalo', 'Đơn đo được', 'Số tiền', 'Mã đo', 'Ghi chú'] },
  { table: 'raw_ngansach_goi1_14tr', file: F.mkt, sheet: 'NganSach_Goi1_14Tr_DaDuyet', range: 'B4:H12', entity: 'budget_plan', rows: 8, columns: ['Tuần', 'Luồng', 'Hoạt động', 'KPI', 'Ngân sách', 'Đã chi', 'Ghi chú chủ hộ'] },
  { table: 'raw_ngansach_nhap_25tr', file: F.mkt, sheet: 'Nhap_25Tr_TruocPhanBien', range: 'B3:G10', entity: 'budget_plan', rows: 7, has_issue: true, columns: ['Kỳ', 'Hạng mục', 'Nội dung', 'Ngân sách', 'Thực chi', 'Ghi chú phản biện'] },
  { table: 'raw_dutoan_chiphi_ho_2026', file: F.mkt, sheet: 'DuToan_ChiPhi_Ho_2026', range: 'A4:G64', entity: 'budget_plan', rows: 60, columns: ['Tháng', 'Nhóm chi phí', 'Khoản mục', 'Dự trù', 'Thực tế', 'Chênh lệch', 'Ghi chú'] },
  { table: 'raw_kpi_ho_matran', file: F.tonghop, sheet: 'KPI_Ho_T1_T12', range: 'A3:N14', entity: 'kpi_target', rows: 132, columns: ['Chỉ số (dạng ngang T01..T12)', 'Bộ phận', 'Mục tiêu', 'Thực tế', 'ĐVT'] },
  { table: 'raw_doi_lo_diemban', file: F.tonghop, sheet: 'Doi_Lo_DiemBan', range: 'A3:F21', entity: 'store_outlet', rows: 18, columns: ['Tên điểm', 'Loại', 'Xóm / Khu vực', 'Tỉnh/TP', 'Diện tích / Công suất', 'Số điểm'] },
  { table: 'raw_matran_doanhthu_pending', file: F.tonghop, sheet: 'MaTran_DoanhThu_11Thang', range: 'A4:M9', entity: 'custom', rows: 55, columns: ['Kênh bán', 'Ghi chú', 'T01/2026', 'T02/2026', 'T03/2026', 'T04/2026', 'T05/2026', 'T06/2026', 'T07/2026', 'T08/2026', 'T09/2026', 'T10/2026', 'T11/2026'] },
  { table: 'raw_phisan_shopee_pending', file: F.phisan, sheet: 'TongHop_Phi_T7_T11', range: 'A3:F23', entity: 'custom', rows: 20, columns: ['Ngày quyết toán', 'Sàn', 'Doanh thu đơn', 'Phí CĐ+TT+Voucher', 'Mức trợ ship', 'Thực nhận'] },
  { table: 'raw_danhgia_shopee_zalo', file: F.danhgia, sheet: 'DanhGia_312_Luot', range: 'A1:G313', entity: 'custom', rows: 312, columns: ['Ngày', 'Nguồn (Shopee / Zalo)', 'Sản phẩm', 'Điểm sao (1-5)', 'Ngày sao ghi trên túi', 'Nhóm chủ đề', 'Nội dung'] },
];

const INSIGHTS: DemoBrief['insights'] = [
  { key: 'revenue_total', text: 'Tổng doanh thu 2,256 tỷ đồng từ 01/01 đến 30/11/2026 trên 7.822 dòng bán (6 bảng nguồn; tự bỏ 14 dòng "Cộng trang" viết tay trong sổ bán lẻ).' },
  { key: 'revenue_mom', text: 'Tháng 11/2026 đạt 232 triệu (+5,5% so với T10: 220 triệu). Tháng cao nhất là T1 (318 triệu) nhờ 500 hộp quà Tết; vụ hè T5–T8 chỉ 166–175 triệu/tháng.' },
  { key: 'top_products', text: 'Chè móc câu bán lẻ dẫn đầu (753 triệu, 1.255 kg, lãi gộp 58%). Hai dòng bán thương lái — chè búp (437 triệu) và móc câu (340 triệu) — đứng thứ 2 và 3 nhưng lãi gộp chỉ 31–36%.' },
  { key: 'revenue_by_channel', text: 'Thương lái chiếm 52,5% sản lượng (2.473/4.711 kg) nhưng chỉ 34,4% doanh thu. Zalo & Facebook 22,4% (505 triệu), bán tại lò & chợ 21,0% (474 triệu), quà Tết doanh nghiệp 12,0% (270 triệu), Shopee 10,2% (230 triệu, sau phí sàn còn khoảng 186 triệu).' },
  { key: 'price_gap', text: 'Cùng loại chè, thương lái trả thấp hơn bán lẻ 27%: móc câu 440k/kg so với 600k, chè búp 257k so với 350k. Đưa tỷ trọng thương lái từ 52% xuống 40% (khoảng 565 kg/năm) giúp nhà thêm khoảng 64 triệu/năm.' },
  { key: 'repeat_rate', text: 'Tỷ lệ mua lại trong 60 ngày: 18% trên 1.240 khách lẻ định danh. Hai tuần đầu Gói 1 (tem QR + Zalo nhắc chè, từ 16/11): nhóm khách được nhắc đạt 23%.' },
  { key: 'budget_tables', text: 'Ngân sách theo phiên bản (tách riêng, không cộng dồn): Gói 1 đã duyệt 14,0 triệu / 4 luồng (đã chi 5,8 triệu); bản nháp 25,0 triệu (KOL + quảng cáo toàn quốc, đã bị bác, thực chi 0đ); dự toán chi phí hộ năm 2026: 2,20 tỷ / 60 khoản.' },
  { key: 'marketing_spend_total', text: 'Chi marketing 11 tháng: 57,1 triệu (2,5% doanh thu), nhưng chỉ 16,5 triệu có số đơn đo được. Quảng cáo có đường dẫn Zalo riêng của Gói 1: 56.000đ/đơn; Shopee Ads: 148.000đ/đơn.' },
  { key: 'worst_spend', text: 'Khoản chi kém nhất: thuê 1 KOL review tháng 10 — 6,0 triệu, 9 đơn (667.000đ/đơn). Boost bài Facebook T1–T9 tổng 21,6 triệu không gắn mã đo nên không biết mang về bao nhiêu đơn.' },
  { key: 'leaf_supply', text: 'Sổ thu búp: 1.924 lượt cân, 21,2 tấn búp tươi (đồi nhà 45%, 11 hộ liên kết 55%) ≈ 4,71 tấn chè khô (4,5 kg búp cho 1 kg chè). Vụ hè chiếm 46% lượng búp nhưng là lúc giá thương lái thấp nhất năm.' },
  { key: 'outlets', text: '18 điểm trong kho: lò sao nhà (2 lò, khoảng 6 kg/ngày), 4 lô đồi nhà (2,4 ha), 11 hộ liên kết, 1 quầy ở chợ chè Tân Cương và 1 điểm gửi hàng ở Cầu Giấy, Hà Nội.' },
  { key: 'ops_returns_verified', text: 'Kiểm chứng vận hành: 128 phiếu đổi túi/hoàn hàng, 41% vì "chè cũ, nhạt hương" ở đơn Shopee giao xa. Từ T10 in ngày sao lên túi, lý do này giảm từ 18 xuống 4 phiếu/tháng.' },
];

const QUESTIONS: DemoRecipeQuestions[] = [
  {
    recipe_id: 'rcp_cdn_matrix_rev_11m',
    entity: 'kpi_target',
    loaded: false,
    column_map: { 'Kênh bán': 'channel', 'Ghi chú': 'metric' },
    applies_to: [{ file: F.tonghop, sheet: 'MaTran_DoanhThu_11Thang' }],
    unlock_rows: 55,
    unlock_score: 4,
    unlock_insights: [{ key: 'unpivoted_channel_matrix', text: 'Đã tháo ma trận 11 cột tháng (T01/2026..T11/2026) của bảng MaTran_DoanhThu_11Thang → thêm 55 dòng doanh thu theo kênh × tháng để so với sổ bán hàng chi tiết (lệch 0,4%, do 3 phiếu thương lái ghi muộn).' }],
    questions: [
      {
        kind: 'unpivot',
        period_columns: ['T01/2026', 'T02/2026', 'T03/2026', 'T04/2026', 'T05/2026', 'T06/2026', 'T07/2026', 'T08/2026', 'T09/2026', 'T10/2026', 'T11/2026'],
        column: '__unpivot_value__',
        suggestion: 'actual',
        options: ['actual', 'target'],
        option_labels: { actual: 'Thực tế đạt được (actual)', target: 'Chỉ tiêu kế hoạch (target)' },
        samples: ['T01/2026: 96.000.000', 'T06/2026: 61.500.000', 'T11/2026: 74.800.000'],
        question: 'Phát hiện 11 cột tháng xếp ngang (T01/2026 → T11/2026) trong sổ tổng hợp con gái chủ hộ lập. Khi xoay dọc thành (kỳ, giá trị), con số trong ô là gì?',
      },
    ],
  },
  {
    recipe_id: 'rcp_cdn_shopee_fee_audit',
    entity: 'marketing_spend',
    loaded: false,
    column_map: { 'Ngày quyết toán': 'date', 'Sàn': 'channel' },
    applies_to: [
      { file: F.phisan, sheet: 'TongHop_Phi_T7_T11' },
      { file: 'SoChiPhi_PhiSan_Shopee_T1_T6.xlsx', sheet: 'TongHop_Phi_T1_T6' },
    ],
    unlock_rows: 20,
    unlock_score: 4,
    unlock_insights: [{ key: 'shopee_fee_audit', text: 'Áp dụng mẫu ánh xạ cho 2 sổ phí sàn: phí thực tế trên Shopee là 19,2% doanh thu đơn (phí cố định + phí thanh toán + voucher shop 6,1%), không phải khoảng 12% như nhà vẫn ước tính.' }],
    questions: [
      {
        column: 'Phí CĐ+TT+Voucher',
        suggestion: 'amount',
        options: ['amount', 'clicks', 'orders'],
        option_labels: { amount: 'Chi phí thực trả (amount - VND)', clicks: 'Lượt click (clicks)', orders: 'Số đơn (orders)' },
        samples: ['1.240.000 đ', '986.000 đ', '1.512.000 đ (tháng có voucher 15%)'],
        question: 'Cột viết tắt "Phí CĐ+TT+Voucher" trong sổ chi phí tự ghi có nghĩa là gì?',
      },
      {
        column: 'Mức trợ ship',
        suggestion: 'note',
        options: ['note', 'campaign'],
        option_labels: { note: 'Ghi chú khoản giảm trừ (note)', campaign: 'Tên chương trình khuyến mãi (campaign)' },
        samples: ['Freeship đơn từ 300k', 'Trợ 15k ship nội thành HN', 'Không trợ'],
        question: 'Cột "Mức trợ ship" nên lưu vào trường nào của bảng Chi phí marketing?',
      },
    ],
  },
  {
    recipe_id: 'rcp_cdn_review_312',
    entity: 'kpi_target',
    loaded: true,
    column_map: { 'Nguồn (Shopee / Zalo)': 'channel', 'Nhóm chủ đề': 'metric' },
    applies_to: [{ file: F.danhgia, sheet: 'DanhGia_312_Luot' }],
    unlock_rows: 312,
    unlock_score: 4,
    unlock_insights: [{ key: 'review_roast_date', text: 'Sau khi in ngày sao và lứa hái lên túi (từ T10/2026), điểm đánh giá trung bình tăng từ 4,31 lên 4,74/5; phàn nàn "chè cũ, nhạt" giảm 78%.' }],
    questions: [
      {
        column: 'Điểm sao (1-5)',
        suggestion: 'actual',
        options: ['actual', 'target'],
        option_labels: { actual: 'Kết quả thực tế (actual)', target: 'Mục tiêu cam kết (target)' },
        samples: ['5 sao (Nước xanh vàng, hậu ngọt)', '2 sao (Chè nhạt, túi không ghi ngày)', '5 sao (Đóng gói kỹ, có thẻ hướng dẫn pha)'],
        question: 'Xác nhận ánh xạ cột "Điểm sao (1-5)" (độ tự tin 0.78) để chuẩn hóa 312 lượt đánh giá Shopee và phản hồi Zalo:',
      },
    ],
  },
];

export const CDN_CANONICAL: DemoCatalog['canonical_tables'] = [
  { table: 'sales_line', rows: 7822, source_tables: 6, description: 'Từng dòng bán: lẻ tại lò & chợ, thương lái, Shopee, Zalo/Facebook, quà Tết doanh nghiệp' },
  { table: 'customer', rows: 1286, source_tables: 2, description: '1.240 khách lẻ (sổ tay + Zalo) & 46 doanh nghiệp mua quà Tết' },
  { table: 'marketing_spend', rows: 176, source_tables: 2, description: 'Chi phí quảng cáo, hội chợ, KOL, tem QR thực chi' },
  { table: 'kpi_target', rows: 132, source_tables: 1, description: 'Chỉ tiêu của hộ theo tháng (đã tháo ma trận ngang)' },
  { table: 'product', rows: 52, source_tables: 2, description: '14 mặt hàng chè & 38 mã vật tư: chè chờ đóng, túi, hộp quà, tem QR' },
  { table: 'budget_plan', rows: 75, source_tables: 3, description: 'Gói 1 đã duyệt 14tr, bản nháp 25tr & dự toán chi phí hộ 2026' },
  { table: 'store_outlet', rows: 18, source_tables: 1, description: 'Lò sao, 4 lô đồi, 11 hộ liên kết, quầy chợ & điểm gửi hàng Hà Nội' },
];

export const CDN_META = {
  files: 11,
  data_rows: 12046,
  text: 'KHO DỮ LIỆU HỘ CHÈ ĐỒI NẮNG: 11 file Excel/CSV, 12.046 dòng đã số hóa & đối soát (sổ bán hàng, phiếu cân thương lái, sổ thu búp, đơn Zalo/Shopee, quà Tết).',
  readiness: {
    score: 84,
    coverage: { present: ['sales_line', 'product', 'customer', 'marketing_spend', 'budget_plan', 'kpi_target', 'store_outlet'], missing: [] },
    pending_questions: 3,
    integrity_issues: 2,
    mapped_table_ratio: 0.826,
    mapping_confidence: 0.912,
    last_sales_date: '2026-11-30',
  } as DemoReadiness,
};

export function cdnInitialState(): DemoDataHubState {
  return {
    batchLoaded: false,
    catalog: {
      files: CDN_META.files,
      data_rows: CDN_META.data_rows,
      canonical_tables: CDN_CANONICAL.map(t => ({ ...t })),
      raw_tables: RAW_TABLES.map(r => ({ ...r })),
    },
    questions: QUESTIONS.map(q => ({
      ...q,
      column_map: { ...q.column_map },
      questions: q.questions.map(item => ({ ...item })),
      applies_to: q.applies_to.map(a => ({ ...a })),
    })),
    brief: {
      files: CDN_META.files,
      text: CDN_META.text,
      insights: INSIGHTS.map(i => ({ ...i })),
      readiness: { ...CDN_META.readiness, coverage: { ...CDN_META.readiness.coverage } },
    },
  };
}

// ─── Báo cáo số hóa cho bộ file mẫu tải về (frontend/public/demo-data/CheDoiNang_DataHub_Demo.zip) ───

export const CDN_INITIAL_UPLOAD_REPORTS: DemoFileReport[] = [
  { filename: '01_SoBanHang_TaiLo_ChoTanCuong_2026.xlsx', status: 'digitized', data_rows: 3548, tables: [
    { table_name: 'raw_sobanle_t1_t11', sheet: 'SoBanLe_2026', range: 'A4:L3424', entity: 'sales_line', data_rows: 3420, issues: [{ message: 'Bỏ 14 dòng "Cộng trang" viết giữa sổ — chỉ nạp dòng bán chi tiết' }] },
    { table_name: 'raw_doitui_hoanhang', sheet: 'DoiTui_HoanHang', range: 'A3:H131', entity: 'custom', data_rows: 128, issues: [] },
  ] },
  { filename: '02_PhieuCan_BanThuongLai_2026.xlsx', status: 'digitized', data_rows: 486, tables: [
    { table_name: 'raw_phieucan_thuonglai', sheet: 'PhieuCan_T1_T11', range: 'A5:J491', entity: 'sales_line', data_rows: 486, issues: [] },
  ] },
  { filename: '03_DonHang_Shopee_GianHang_2026.csv', status: 'digitized', data_rows: 1180, tables: [
    { table_name: 'raw_shopee_orders_2026', sheet: 'Shopee_Orders', range: 'A1:K1181', entity: 'sales_line', data_rows: 1180, issues: [{ message: 'Dòng Tổng cuối file lệch 120.000đ do 1 đơn hoàn sau kỳ đối soát — chỉ nạp dòng chi tiết' }] },
  ] },
  { filename: '04_DonZalo_Facebook_KhachQuen_2026.xlsx', status: 'digitized', data_rows: 2752, empty_sheets: ['Sheet2'], tables: [
    { table_name: 'raw_zalo_fb_orders', sheet: 'DonZalo_FB_2026', range: 'A3:K2643', entity: 'sales_line', data_rows: 2640, issues: [] },
    { table_name: 'raw_fb_zalo_boost_log', sheet: 'QuangCao_TuChay_FB_Zalo', range: 'A3:H115', entity: 'marketing_spend', data_rows: 112, issues: [] },
  ] },
  { filename: '05_DonQuaTet_DoanhNghiep_2026.xlsx', status: 'digitized', data_rows: 142, tables: [
    { table_name: 'raw_quatet_orders', sheet: 'DonQuaTet', range: 'B4:L100', entity: 'sales_line', data_rows: 96, issues: [] },
    { table_name: 'raw_quatet_congno', sheet: 'CongNo_HoaDon', range: 'B3:I49', entity: 'custom', data_rows: 46, issues: [] },
  ] },
  { filename: '06_DanhMuc_TonKho_SoThuBup_2026.xlsx', status: 'digitized', data_rows: 1976, tables: [
    { table_name: 'raw_danhmuc_sanpham', sheet: 'DanhMuc_14_MatHang', range: 'A3:H17', entity: 'product', data_rows: 14, issues: [] },
    { table_name: 'raw_tonkho_baobi_tem', sheet: 'TonKho_ChoThanh_BaoBi_Tem', range: 'A3:G41', entity: 'product', data_rows: 38, issues: [] },
    { table_name: 'raw_sothumua_buptuoi', sheet: 'SoThuMua_BupTuoi_11Ho', range: 'A4:J1928', entity: 'custom', data_rows: 1924, issues: [] },
  ] },
  { filename: '07_SoKhachHang_Zalo_SoTay_2026.xlsx', status: 'digitized', data_rows: 1286, tables: [
    { table_name: 'raw_khachle_crm', sheet: 'KhachLe_CaNhan', range: 'A2:H1242', entity: 'customer', data_rows: 1240, issues: [] },
    { table_name: 'raw_khach_doanhnghiep', sheet: 'DoanhNghiep_QuaTet', range: 'A3:H49', entity: 'customer', data_rows: 46, issues: [] },
  ] },
  { filename: '08_ChiPhi_Marketing_Va_2PhienBan_NganSach.xlsx', status: 'digitized', data_rows: 139, tables: [
    { table_name: 'raw_chiphi_mkt_thucchi', sheet: 'ChiPhi_ThucChi_T1_T11', range: 'A3:I67', entity: 'marketing_spend', data_rows: 64, issues: [] },
    { table_name: 'raw_ngansach_goi1_14tr', sheet: 'NganSach_Goi1_14Tr_DaDuyet', range: 'B4:H12', entity: 'budget_plan', data_rows: 8, issues: [] },
    { table_name: 'raw_ngansach_nhap_25tr', sheet: 'Nhap_25Tr_TruocPhanBien', range: 'B3:G10', entity: 'budget_plan', data_rows: 7, issues: [{ message: 'Phát hiện phiên bản ngân sách khác (bản nháp 25tr) — tự tách theo _source_table, không cộng gộp' }] },
    { table_name: 'raw_dutoan_chiphi_ho_2026', sheet: 'DuToan_ChiPhi_Ho_2026', range: 'A4:G64', entity: 'budget_plan', data_rows: 60, issues: [] },
  ] },
  { filename: '09_SoTongHop_DoanhThu_KPI_DiemBan.xlsx', status: 'digitized', data_rows: 205, tables: [
    { table_name: 'raw_kpi_ho_matran', sheet: 'KPI_Ho_T1_T12', range: 'A3:N14', entity: 'kpi_target', data_rows: 132, issues: [] },
    { table_name: 'raw_doi_lo_diemban', sheet: 'Doi_Lo_DiemBan', range: 'A3:F21', entity: 'store_outlet', data_rows: 18, issues: [] },
    { table_name: 'raw_matran_doanhthu_pending', sheet: 'MaTran_DoanhThu_11Thang', range: 'A4:M9', entity: 'custom', data_rows: 55, issues: [] },
  ] },
  { filename: '10_SoChiPhi_PhiSan_VietTat_HitlDemo.xlsx', status: 'digitized', data_rows: 20, tables: [
    { table_name: 'raw_phisan_shopee_pending', sheet: 'TongHop_Phi_T7_T11', range: 'A3:F23', entity: 'custom', data_rows: 20, issues: [] },
  ] },
  { filename: '11_SoBanHang_TaiLo_ChoTanCuong_2026_BanSaoGuiKeToan.xlsx', status: 'duplicate', error: 'Trùng mã băm SHA-256 với 01_SoBanHang_TaiLo_ChoTanCuong_2026.xlsx — tự động chặn nạp trùng doanh thu' },
];

// ─── Thả thêm 6 file tuần 1 tháng 12 trên sân khấu ───

export const CDN_SAMPLE_UPLOAD_REPORTS: DemoFileReport[] = [
  { filename: 'SoBanHang_TaiLo_Tuan1_T12_2026.xlsx', status: 'digitized', data_rows: 186, tables: [
    { table_name: 'raw_banle_w1_t12', sheet: 'BanLe_T12', range: 'A4:L190', entity: 'sales_line', data_rows: 186, issues: [] },
  ] },
  { filename: 'DonZalo_NhacChe_Goi1_Tuan1_T12.xlsx', status: 'digitized', data_rows: 142, tables: [
    { table_name: 'raw_zalo_w1_t12', sheet: 'DonZalo_T12', range: 'A3:K145', entity: 'sales_line', data_rows: 142, issues: [{ message: 'Dòng Tổng ô J146 lệch 60.000đ do 1 đơn khách đổi túi — chỉ nạp dòng chi tiết' }] },
  ] },
  { filename: 'DonQuaTet2027_DoanhNghiep_Dot1.xlsx', status: 'digitized', data_rows: 24, empty_sheets: ['Sheet2'], tables: [
    { table_name: 'raw_quatet2027_dot1', sheet: 'DonQuaTet_2027', range: 'B4:L28', entity: 'sales_line', data_rows: 24, issues: [] },
  ] },
  { filename: 'SoBanHang_TaiLo_Tuan1_T12_2026_BanSaoGuiKeToan.xlsx', status: 'duplicate', error: 'Trùng mã băm SHA-256 với SoBanHang_TaiLo_Tuan1_T12_2026.xlsx — tự động chặn nạp trùng doanh thu' },
  { filename: 'TonKho_HopQua_TemQR_T12.xlsx', status: 'digitized', data_rows: 22, tables: [
    { table_name: 'raw_tonkho_t12', sheet: 'KiemKe_Kho_T12', range: 'A3:G25', entity: 'product', data_rows: 22, issues: [] },
  ] },
  { filename: 'QuangCao_Zalo_FB_Goi1_Tuan3.xlsx', status: 'digitized', data_rows: 18, tables: [
    { table_name: 'raw_ads_goi1_w3', sheet: 'Ads_Goi1_Tuan3', range: 'A3:H21', entity: 'marketing_spend', data_rows: 18, issues: [] },
  ] },
];

export const CDN_LIVE_INSIGHT = {
  key: 'dec_w1_live_sync',
  text: 'Cập nhật tuần 1 T12/2026 (+352 dòng bán): doanh thu đã giao 48,6 triệu; 5 doanh nghiệp đã chốt 210 hộp quà Tết 2027 (67,2 triệu, giao từ 20/12) — đã có 5/8 công ty mục tiêu, còn trống khoảng 38% công suất lò trước hạn 15/12. Tự chặn 1 file gửi kế toán bị trùng.',
};

// ─── Xem cấu trúc & dòng mẫu của các bảng chuẩn ───

export function cdnTablePreviews(state: DemoDataHubState): Record<string, DemoTablePreview> {
  const rows = (t: string, d: number) => state.catalog.canonical_tables.find(c => c.table === t)?.rows ?? d;
  return {
    sales_line: {
      table: 'sales_line', kind: 'canonical',
      title: 'Bảng chuẩn: Bán hàng (sales_line)',
      subtitle: 'Hợp nhất từ sổ bán lẻ viết tay đã số hóa, phiếu cân thương lái, Shopee, đơn Zalo/Facebook và đơn quà Tết doanh nghiệp',
      rows: rows('sales_line', 7822),
      formulas: [
        'Tự bỏ 14 dòng "Cộng trang" viết giữa sổ để không nhân đôi doanh thu',
        'Quy đổi mọi dòng về kg chè khô (túi 100g/200g/500g, hộp quà 200g) để so giá mỗi kg giữa các kênh',
        'Chuẩn hóa SĐT (+84 / 84 / dấu chấm → 09xxxxxxxx) để nối khách Zalo với sổ tay',
      ],
      columns: [
        { name: 'date', type: 'date', description: 'Ngày bán / ngày cân' },
        { name: 'order_id', type: 'text', description: 'Số phiếu / mã đơn' },
        { name: 'product_name', type: 'text', description: 'Tên hàng chuẩn hóa' },
        { name: 'quantity', type: 'number', description: 'Số túi / hộp / kg' },
        { name: 'kg_kho', type: 'number', description: 'Quy đổi kg chè khô' },
        { name: 'revenue', type: 'number', description: 'Doanh thu thực thu (VND)' },
        { name: 'channel', type: 'text', description: 'Kênh bán' },
        { name: '_file', type: 'text', description: 'File nguồn (lineage)' },
        { name: '_source_row', type: 'number', description: 'Dòng Excel gốc' },
      ],
      sample: [
        { date: '2026-11-29', order_id: 'ZL-2611-0412', product_name: 'Chè móc câu Tân Cương túi 500g (lứa đông, sao 26/11)', quantity: 2, kg_kho: 1, revenue: 600000, channel: 'Zalo khách quen', _file: F.zalo, _source_row: 2611 },
        { date: '2026-11-28', order_id: 'PC-TL-1128-07', product_name: 'Chè búp bán buôn (bao 20kg)', quantity: 38, kg_kho: 38, revenue: 9690000, channel: 'Thương lái', _file: F.thuonglai, _source_row: 482 },
        { date: '2026-11-27', order_id: 'QT27-0003', product_name: 'Hộp quà Tết "Đồi Nắng" in logo (móc câu 100g + nõn tôm 100g)', quantity: 40, kg_kho: 8, revenue: 12800000, channel: 'Quà Tết doanh nghiệp', _file: F.quatet, _source_row: 98 },
        { date: '2026-11-26', order_id: '261126SHP8812', product_name: 'Chè móc câu túi 200g', quantity: 3, kg_kho: 0.6, revenue: 291000, channel: 'Shopee', _file: F.shopee, _source_row: 1166 },
        { date: '2026-11-24', order_id: 'BL-1124-031', product_name: 'Nõn tôm hộp 100g', quantity: 2, kg_kho: 0.2, revenue: 240000, channel: 'Tại lò & chợ Tân Cương', _file: F.banle, _source_row: 1571 },
      ],
    },
    product: {
      table: 'product', kind: 'canonical',
      title: 'Bảng chuẩn: Mặt hàng & vật tư (product)',
      subtitle: '14 mặt hàng chè (theo phẩm cấp) + 38 mã vật tư: chè đã sao chờ đóng, túi zip, vỏ hộp quà, tem QR theo mẻ',
      rows: rows('product', 52),
      columns: [
        { name: 'sku', type: 'text', description: 'Mã hàng / vật tư' },
        { name: 'product_name', type: 'text', description: 'Tên hàng' },
        { name: 'category', type: 'text', description: 'Loại chè / nhóm vật tư' },
        { name: 'unit', type: 'text', description: 'Đơn vị tính' },
        { name: 'unit_price', type: 'number', description: 'Giá bán lẻ (VND)' },
        { name: 'unit_cost', type: 'number', description: 'Giá vốn / giá nhập (VND)' },
        { name: 'stock_qty', type: 'number', description: 'Tồn' },
      ],
      sample: [
        { sku: 'CDN-MC-500', product_name: 'Chè móc câu Tân Cương túi 500g', category: 'Móc câu', unit: 'Túi', unit_price: 300000, unit_cost: 126000, stock_qty: 64 },
        { sku: 'CDN-NT-100', product_name: 'Nõn tôm hộp 100g', category: 'Nõn tôm', unit: 'Hộp', unit_price: 120000, unit_cost: 43000, stock_qty: 58 },
        { sku: 'CDN-QT-01', product_name: 'Hộp quà Tết "Đồi Nắng" (móc câu 100g + nõn tôm 100g)', category: 'Quà Tết', unit: 'Hộp', unit_price: 320000, unit_cost: 154000, stock_qty: 120 },
        { sku: 'CDN-BUP-500', product_name: 'Chè búp túi 500g', category: 'Chè búp', unit: 'Túi', unit_price: 175000, unit_cost: 89000, stock_qty: 96 },
        { sku: 'VT-TEMQR', product_name: 'Tem QR truy xuất theo mẻ (cuộn 500 tem)', category: 'Vật tư Gói 1', unit: 'Tem', unit_price: null, unit_cost: 1170, stock_qty: 1800 },
        { sku: 'VT-HOP-VO', product_name: 'Vỏ hộp quà in sẵn (chưa in logo công ty)', category: 'Bao bì', unit: 'Hộp', unit_price: null, unit_cost: 38000, stock_qty: 420 },
      ],
    },
    customer: {
      table: 'customer', kind: 'canonical',
      title: 'Bảng chuẩn: Khách hàng (customer)',
      subtitle: 'Gộp sổ tay khách quen, danh bạ Zalo và danh sách doanh nghiệp mua quà Tết (tên doanh nghiệp là tên giả định)',
      rows: rows('customer', 1286),
      columns: [
        { name: 'customer_name', type: 'text', description: 'Khách / doanh nghiệp' },
        { name: 'phone', type: 'text', description: 'SĐT chuẩn hóa' },
        { name: 'province', type: 'text', description: 'Tỉnh / thành' },
        { name: 'segment', type: 'text', description: 'Nhóm khách' },
        { name: 'first_purchase_date', type: 'date', description: 'Ngày mua đầu' },
        { name: 'total_spent', type: 'number', description: 'Tổng chi tiêu lũy kế (VND)' },
      ],
      sample: [
        { customer_name: 'Bác Phạm Văn Bình', phone: '0912 4xx xxx', province: 'Hải Phòng', segment: 'Khách quen lâu năm (mua theo lứa)', first_purchase_date: '2019-03-02', total_spent: 4860000 },
        { customer_name: 'Công ty TNHH Kế toán An Khang (chị Hương — hành chính)', phone: '0904 2xx xxx', province: 'Cầu Giấy, Hà Nội', segment: 'Doanh nghiệp quà Tết (80 hộp/năm)', first_purchase_date: '2025-12-12', total_spent: 25600000 },
        { customer_name: 'Chị Nguyễn Thu Hà', phone: '0983 6xx xxx', province: 'Bắc Ninh', segment: 'Khách Zalo mua 2–3 lần', first_purchase_date: '2026-04-18', total_spent: 1350000 },
        { customer_name: 'Mai Lan Anh', phone: '0336 1xx xxx', province: 'Đống Đa, Hà Nội', segment: 'Khách tour "một sáng làm chè"', first_purchase_date: '2026-08-24', total_spent: 450000 },
        { customer_name: 'Khách Shopee (tên ẩn)', phone: '—', province: 'TP. Hồ Chí Minh', segment: 'Khách Shopee 1 lần (chưa lưu Zalo)', first_purchase_date: '2026-06-09', total_spent: 291000 },
      ],
    },
    budget_plan: {
      table: 'budget_plan', kind: 'canonical',
      title: 'Bảng chuẩn: Ngân sách & dự toán chi phí (budget_plan)',
      subtitle: 'Giữ dấu vết _source_table để tách bản nháp 25tr (đã bị bác) với Gói 1 đã duyệt 14tr',
      rows: rows('budget_plan', 75),
      issues: ['Cảnh báo phiên bản: có 2 bảng ngân sách cho cùng đợt Tết (nháp 25tr và Gói 1 14tr) — hệ thống nhóm theo _source_table, không cộng gộp.'],
      columns: [
        { name: 'period', type: 'period', description: 'Tuần / kỳ' },
        { name: 'category', type: 'text', description: 'Luồng / hạng mục' },
        { name: 'line_item', type: 'text', description: 'Hoạt động' },
        { name: 'planned_amount', type: 'number', description: 'Ngân sách (VND)' },
        { name: 'actual_amount', type: 'number', description: 'Đã chi (VND)' },
        { name: '_source_table', type: 'text', description: 'Phiên bản bảng nguồn' },
      ],
      sample: [
        { period: 'Tuần 1–2', category: 'Luồng 1: Tem QR & thẻ nhắc chè', line_item: 'In 3.000 tem QR theo mẻ + thẻ nhắc chè, mở Zalo OA', planned_amount: 3500000, actual_amount: 3500000, _source_table: 'raw_ngansach_goi1_14tr' },
        { period: 'Tuần 1–2', category: 'Luồng 2: Ảnh & video thật', line_item: 'Hai buổi quay ở đồi và lò sao: 6 video, 40 ảnh', planned_amount: 3000000, actual_amount: 0, _source_table: 'raw_ngansach_goi1_14tr' },
        { period: 'Tuần 3–4', category: 'Luồng 3: Quảng cáo có mã đo', line_item: 'FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh, mỗi quảng cáo một đường dẫn Zalo', planned_amount: 4500000, actual_amount: 2300000, _source_table: 'raw_ngansach_goi1_14tr' },
        { period: 'Tuần 5–6', category: 'Luồng 4: Hộp quà mẫu', line_item: '30 hộp quà mẫu gửi công ty ở Cầu Giấy, Thanh Xuân', planned_amount: 3000000, actual_amount: 0, _source_table: 'raw_ngansach_goi1_14tr' },
        { period: 'Trước Tết', category: '[BẢN NHÁP ĐÃ BỊ BÁC]', line_item: 'Thuê 2 KOL ẩm thực 12tr + quảng cáo toàn quốc 8tr + trợ giá xả hàng 30%', planned_amount: 25000000, actual_amount: 0, _source_table: 'raw_ngansach_nhap_25tr' },
      ],
    },
    marketing_spend: {
      table: 'marketing_spend', kind: 'canonical',
      title: 'Bảng chuẩn: Chi phí marketing thực tế (marketing_spend)',
      subtitle: 'Nhật ký boost bài Facebook/Zalo tự chạy, Shopee Ads, hội chợ, KOL và chi tiêu Gói 1',
      rows: rows('marketing_spend', 176),
      columns: [
        { name: 'date', type: 'date', description: 'Ngày' },
        { name: 'channel', type: 'text', description: 'Kênh' },
        { name: 'campaign', type: 'text', description: 'Hạng mục / chiến dịch' },
        { name: 'amount', type: 'number', description: 'Số tiền (VND)' },
        { name: 'impressions', type: 'number', description: 'Tiếp cận' },
        { name: 'leads', type: 'number', description: 'Tin nhắn / lưu Zalo' },
        { name: 'orders', type: 'number', description: 'Đơn đo được' },
      ],
      sample: [
        { date: '2026-05-12', channel: 'Facebook boost bài (tự chạy)', campaign: 'Boost_BaiDoiCheMuaHe', amount: 500000, impressions: 18400, leads: 22, orders: null },
        { date: '2026-07-20', channel: 'Shopee Ads & voucher', campaign: 'Shopee_TuKhoa_CheThaiNguyen', amount: 1300000, impressions: 41000, leads: null, orders: 9 },
        { date: '2026-10-08', channel: 'KOL review (1 lần)', campaign: 'KOL_AmThuc_ReviewChe', amount: 6000000, impressions: 96000, leads: 31, orders: 9 },
        { date: '2026-11-02', channel: 'Festival Trà Thái Nguyên', campaign: 'Gian_hang_Festival_Tra_2026', amount: 5000000, impressions: 2600, leads: 41, orders: 18 },
        { date: '2026-11-22', channel: 'Gói 1 · FB/Zalo Ads có mã đo', campaign: 'Goi1_ZaloAds_HN_HP_BN_35_60', amount: 2300000, impressions: 38400, leads: 186, orders: 41 },
      ],
    },
    kpi_target: {
      table: 'kpi_target', kind: 'canonical',
      title: 'Bảng chuẩn: Chỉ tiêu của hộ (kpi_target)',
      subtitle: 'Xoay dọc từ bảng chỉ tiêu 12 cột tháng chủ hộ và con gái tự lập',
      rows: rows('kpi_target', 132),
      columns: [
        { name: 'period', type: 'period', description: 'Kỳ' },
        { name: 'metric', type: 'text', description: 'Chỉ số' },
        { name: 'channel', type: 'text', description: 'Phạm vi' },
        { name: 'target', type: 'number', description: 'Mục tiêu' },
        { name: 'actual', type: 'number', description: 'Thực tế' },
        { name: 'unit', type: 'text', description: 'Đơn vị' },
      ],
      sample: [
        { period: '2026-11', metric: 'Tỷ trọng sản lượng bán qua thương lái', channel: 'Toàn hộ', target: 48, actual: 52.5, unit: '%' },
        { period: '2026-11', metric: 'Tỷ lệ khách mua lại trong 60 ngày', channel: 'Khách được Zalo nhắc chè', target: 25, actual: 23, unit: '%' },
        { period: '2026-11', metric: 'Túi chè có tem QR theo mẻ', channel: 'Bán lẻ', target: 100, actual: 100, unit: '% (từ 16/11)' },
        { period: '2026-11', metric: 'Doanh nghiệp đã chốt quà Tết 2027', channel: 'Quà Tết', target: 8, actual: 3, unit: 'công ty' },
        { period: '2026-11', metric: 'Công suất 2 lò sao tay đã dùng', channel: 'Lò nhà', target: 85, actual: 72, unit: '%' },
      ],
    },
    store_outlet: {
      table: 'store_outlet', kind: 'canonical',
      title: 'Bảng chuẩn: Đồi, lò & điểm bán (store_outlet)',
      subtitle: 'Nơi chè được trồng, sao và bán — để mỗi mã QR trỏ đúng lô đồi và lò',
      rows: rows('store_outlet', 18),
      columns: [
        { name: 'store_name', type: 'text', description: 'Tên điểm' },
        { name: 'store_type', type: 'text', description: 'Loại' },
        { name: 'region', type: 'text', description: 'Xóm / khu vực' },
        { name: 'province', type: 'text', description: 'Tỉnh / thành' },
        { name: 'outlet_count', type: 'number', description: 'Số điểm' },
      ],
      sample: [
        { store_name: 'Lò sao nhà ông Thành (2 chảo gang, lửa củi)', store_type: 'Lò sao tay · khoảng 6 kg chè khô/ngày', region: 'Xóm Nam Đồng, Tân Cương', province: 'Thái Nguyên', outlet_count: 1 },
        { store_name: 'Đồi nhà — 4 lô (Đồi Nắng, Đồi Giữa, Đồi Suối, Đồi Mới)', store_type: 'Vùng trồng · 2,4 ha', region: 'Xóm Nam Đồng, Tân Cương', province: 'Thái Nguyên', outlet_count: 4 },
        { store_name: '11 hộ liên kết bán búp tươi', store_type: 'Điểm thu búp theo chuẩn một tôm hai lá', region: 'Tân Cương', province: 'Thái Nguyên', outlet_count: 11 },
        { store_name: 'Quầy chè ở chợ Tân Cương', store_type: 'Bán lẻ cuối tuần', region: 'Tân Cương', province: 'Thái Nguyên', outlet_count: 1 },
        { store_name: 'Điểm gửi hàng nhà người quen', store_type: 'Giao nội thành Hà Nội trong ngày', region: 'Cầu Giấy', province: 'Hà Nội', outlet_count: 1 },
      ],
    },
  };
}

// ─── Hỏi đáp số liệu cho hộ chè (trợ lý phân tích #0) ───

export function cdnAnswer(q: string): DemoAskResult {
  // q đã bỏ dấu, chữ thường (norm ở bepNhaMocDataHubDemo.ts)

  if (q.includes('ngan sach') || q.includes('budget') || q.includes('14tr') || q.includes('25tr') || q.includes('ke hoach') || q.includes('goi 1')) {
    return {
      status: 'ok',
      answer:
        'Kho đang giữ 3 bảng ngân sách, tách riêng theo _source_table để không cộng trùng:\n' +
        '1. Gói 1 đã duyệt (NganSach_Goi1_14Tr_DaDuyet): 14,0 triệu / 4 luồng cho 6 tuần; đã chi 5,8 triệu (tem QR 3,5 triệu + quảng cáo có mã đo 2,3 triệu), còn 8,2 triệu.\n' +
        '2. Bản nháp trước phản biện (Nhap_25Tr_TruocPhanBien): 25,0 triệu cho KOL, quảng cáo toàn quốc và trợ giá xả hàng 30% — bị bác trong phòng họp, thực chi 0đ.\n' +
        '3. Dự toán chi phí hộ năm 2026: 2,20 tỷ / 60 khoản (công hái, búp mua ngoài, củi, bao bì, ship…); thực chi 11 tháng 2,01 tỷ (91,4%).',
      data: [
        { phien_ban_bang: 'Gói 1 đã duyệt (14tr · 6 tuần)', file_nguon: F.mkt, so_hang_muc: 8, ngan_sach_vnd: 14000000, da_chi_vnd: 5800000, ty_le_giai_ngan: '41.4%', trang_thai: 'Đang chạy · tuần 3/6' },
        { phien_ban_bang: 'Bản nháp 25tr (trước phản biện)', file_nguon: F.mkt, so_hang_muc: 7, ngan_sach_vnd: 25000000, da_chi_vnd: 0, ty_le_giai_ngan: '0.0%', trang_thai: 'Lưu đối chiếu (không cộng gộp)' },
        { phien_ban_bang: 'Dự toán chi phí hộ 2026', file_nguon: F.mkt, so_hang_muc: 60, ngan_sach_vnd: 2200000000, da_chi_vnd: 2010000000, ty_le_giai_ngan: '91.4%', trang_thai: 'Trong dự toán 11/12 tháng' },
      ],
      sql: `SELECT b._source_table,
       ANY_VALUE(m.sheet) AS sheet_name,
       COUNT(DISTINCT b._source_row) AS line_items,
       SUM(b.planned_amount) AS planned_vnd,
       SUM(COALESCE(b.actual_amount, 0)) AS actual_vnd
FROM budget_plan b
LEFT JOIN _tables m ON m.table_name = b._source_table
GROUP BY b._source_table
ORDER BY planned_vnd DESC`,
      lineage: [
        { file: F.mkt, sheet: 'NganSach_Goi1_14Tr_DaDuyet', rows: 8 },
        { file: F.mkt, sheet: 'Nhap_25Tr_TruocPhanBien', rows: 7 },
        { file: F.mkt, sheet: 'DuToan_ChiPhi_Ho_2026', rows: 60 },
      ],
    };
  }

  if (q.includes('thuong lai') || q.includes('ban buon') || q.includes('kenh') || q.includes('channel') || q.includes('shopee') || q.includes('zalo') || q.includes('chenh') || q.includes('gia moi kg') || q.includes('ban le')) {
    return {
      status: 'ok',
      answer:
        'Thương lái mua 2.473 kg — 52,5% sản lượng chè khô — nhưng chỉ đem về 777 triệu (34,4% doanh thu), giá trung bình 314k/kg. Bốn kênh bán lẻ bán 2.238 kg được 1,479 tỷ (trung bình 661k/kg, cả hộp quà).\n' +
        'Cùng loại chè, thương lái trả thấp hơn bán lẻ 27%: móc câu 440k/kg so với 600k, chè búp 257k so với 350k; 38% phiếu cân còn bị trả chậm 30 ngày.\n' +
        'Shopee có giá/kg cao nhất (697k, do túi nhỏ) nhưng phí sàn thực tế 19,2%, còn Zalo & Facebook gần như không mất phí (ship nhà chịu 3,1%).',
      data: [
        { kenh_ban: 'Thương lái (bán buôn)', kg_che_kho: 2473, doanh_thu_vnd: 777000000, ty_trong_dt: '34.4%', gia_tb_kg_vnd: 314200, phi_kenh: '0% (bị ép giá, 38% phiếu trả chậm)', bien_gop: '33%' },
        { kenh_ban: 'Zalo & Facebook khách quen', kg_che_kho: 870, doanh_thu_vnd: 505000000, ty_trong_dt: '22.4%', gia_tb_kg_vnd: 580500, phi_kenh: '3.1% (ship)', bien_gop: '55%' },
        { kenh_ban: 'Tại lò & chợ Tân Cương', kg_che_kho: 870, doanh_thu_vnd: 474000000, ty_trong_dt: '21.0%', gia_tb_kg_vnd: 544800, phi_kenh: '0%', bien_gop: '54%' },
        { kenh_ban: 'Quà Tết doanh nghiệp (840 hộp)', kg_che_kho: 168, doanh_thu_vnd: 270000000, ty_trong_dt: '12.0%', gia_tb_kg_vnd: 1607100, phi_kenh: '0%', bien_gop: '52%' },
        { kenh_ban: 'Shopee', kg_che_kho: 330, doanh_thu_vnd: 230000000, ty_trong_dt: '10.2%', gia_tb_kg_vnd: 697000, phi_kenh: '19.2% (phí + voucher)', bien_gop: '41%' },
      ],
      sql: `SELECT channel AS kenh_ban,
       ROUND(SUM(kg_kho), 0) AS kg_che_kho,
       SUM(revenue) AS doanh_thu_vnd,
       ROUND(100.0 * SUM(revenue) / SUM(SUM(revenue)) OVER (), 1) AS ty_trong_pct,
       ROUND(SUM(revenue) / NULLIF(SUM(kg_kho), 0), -2) AS gia_tb_kg_vnd
FROM sales_line
GROUP BY channel
ORDER BY doanh_thu_vnd DESC`,
      lineage: [
        { file: F.thuonglai, sheet: 'PhieuCan_T1_T11', rows: 486 },
        { file: F.zalo, sheet: 'DonZalo_FB_2026', rows: 2640 },
        { file: F.banle, sheet: 'BanLe_T7_T11', rows: 1580 },
        { file: F.shopee, sheet: 'Shopee_Orders', rows: 1180 },
      ],
    };
  }

  if (q.includes('quang cao') || q.includes('ads') || q.includes('marketing') || q.includes('cac') || q.includes('roas') || q.includes('kol') || q.includes('facebook') || q.includes('chi phi moi don')) {
    return {
      status: 'ok',
      answer:
        'Chi marketing 11 tháng là 57,1 triệu (2,5% doanh thu), nhưng chỉ 16,5 triệu có số đơn đo được:\n' +
        '• Rẻ nhất mỗi đơn: quảng cáo FB/Zalo của Gói 1, mỗi quảng cáo một đường dẫn Zalo riêng — 2,3 triệu, 41 đơn (56.000đ/đơn), 186 khách mới lưu Zalo.\n' +
        '• Đắt nhất: thuê 1 KOL review tháng 10 — 6,0 triệu, 9 đơn (667.000đ/đơn). Boost bài Facebook T1–T9 tốn 21,6 triệu nhưng không gắn mã đo.\n' +
        '• Shopee Ads & voucher 14,2 triệu, 96 đơn (148.000đ/đơn) — đơn đầu thường lỗ sau phí sàn.',
      data: [
        { kenh_marketing: 'Gói 1 · FB/Zalo Ads có mã đo (từ 16/11)', thuc_chi_vnd: 2300000, tiep_can: 38400, khach_moi_luu_zalo: 186, don_do_duoc: 41, chi_phi_moi_don_vnd: 56100, doanh_thu_quy_doi_vnd: 24600000 },
        { kenh_marketing: 'Gói 1 · Tem QR & thẻ nhắc chè', thuc_chi_vnd: 3500000, tiep_can: 1200, khach_moi_luu_zalo: 97, don_do_duoc: 29, chi_phi_moi_don_vnd: 120700, doanh_thu_quy_doi_vnd: 17400000 },
        { kenh_marketing: 'Hội chợ OCOP T4 & Festival Trà T11', thuc_chi_vnd: 9500000, tiep_can: 5400, khach_moi_luu_zalo: 64, don_do_duoc: 31, chi_phi_moi_don_vnd: 306500, doanh_thu_quy_doi_vnd: 22800000 },
        { kenh_marketing: 'Shopee Ads & voucher', thuc_chi_vnd: 14200000, tiep_can: 452000, khach_moi_luu_zalo: 0, don_do_duoc: 96, chi_phi_moi_don_vnd: 147900, doanh_thu_quy_doi_vnd: 52800000 },
        { kenh_marketing: 'Boost bài Facebook tự chạy (T1–T9)', thuc_chi_vnd: 21600000, tiep_can: 412000, khach_moi_luu_zalo: null, don_do_duoc: null, chi_phi_moi_don_vnd: null, doanh_thu_quy_doi_vnd: null },
        { kenh_marketing: 'KOL review ẩm thực (1 lần, T10)', thuc_chi_vnd: 6000000, tiep_can: 96000, khach_moi_luu_zalo: 31, don_do_duoc: 9, chi_phi_moi_don_vnd: 666700, doanh_thu_quy_doi_vnd: 5200000 },
      ],
      sql: `SELECT channel AS kenh_marketing,
       SUM(amount) AS thuc_chi_vnd,
       SUM(impressions) AS tiep_can,
       SUM(orders) AS don_do_duoc,
       ROUND(SUM(amount) / NULLIF(SUM(orders), 0), -2) AS chi_phi_moi_don_vnd
FROM marketing_spend
GROUP BY channel
ORDER BY chi_phi_moi_don_vnd NULLS LAST`,
      lineage: [
        { file: F.mkt, sheet: 'ChiPhi_ThucChi_T1_T11', rows: 64 },
        { file: F.zalo, sheet: 'QuangCao_TuChay_FB_Zalo', rows: 112 },
      ],
    };
  }

  if (q.includes('qua tet') || q.includes('doanh nghiep') || q.includes('cong ty') || q.includes('cong no') || q.includes('hop qua') || q.includes('b2b')) {
    return {
      status: 'ok',
      answer:
        'Tết 2026: 12 doanh nghiệp đặt 760 hộp quà (243 triệu, giao trong T1–T2). Đợt sớm Tết 2027 (T11): 3 doanh nghiệp, 80 hộp (27 triệu). Cộng 840 hộp, 270 triệu — 12% doanh thu, lãi gộp 52%.\n' +
        'Công nợ: tổng phải thu 270 triệu, đã thu 254,8 triệu; còn 15,2 triệu của 2 công ty, đều trong hạn 30 ngày.\n' +
        'Theo kế hoạch Gói 1, mục tiêu là 8 doanh nghiệp cho Tết 2027 và chốt trước 15/12 để không vượt công suất 2 lò.',
      data: [
        { doanh_nghiep: 'Công ty TNHH Kế toán An Khang', khu_vuc: 'Cầu Giấy, Hà Nội', so_hop: 80, doanh_thu_vnd: 25600000, con_no_vnd: 0, ghi_chu: 'Khách cũ Tết 2026 · đã chốt lại Tết 2027' },
        { doanh_nghiep: 'Công ty CP Công nghệ Sao Bắc', khu_vuc: 'Thanh Xuân, Hà Nội', so_hop: 150, doanh_thu_vnd: 48000000, con_no_vnd: 9600000, ghi_chu: 'In logo · giao 2 đợt' },
        { doanh_nghiep: 'Văn phòng Luật Ngọc Minh', khu_vuc: 'Hoàn Kiếm, Hà Nội', so_hop: 60, doanh_thu_vnd: 19200000, con_no_vnd: 0, ghi_chu: 'Kèm thẻ kể chuyện ba đời làm chè' },
        { doanh_nghiep: 'Công ty TNHH Dược Phúc Thành', khu_vuc: 'Bắc Ninh', so_hop: 120, doanh_thu_vnd: 38400000, con_no_vnd: 5600000, ghi_chu: 'Trả 2 lần · trong hạn' },
        { doanh_nghiep: 'Công ty CP Xây dựng Hưng Đạt', khu_vuc: 'Hải Phòng', so_hop: 100, doanh_thu_vnd: 32000000, con_no_vnd: 0, ghi_chu: 'Biết qua Bác Bình giới thiệu' },
        { doanh_nghiep: '9 doanh nghiệp nhỏ khác (20–70 hộp)', khu_vuc: 'Hà Nội · Thái Nguyên', so_hop: 330, doanh_thu_vnd: 106800000, con_no_vnd: 0, ghi_chu: 'Trả trước 50% khi đặt' },
      ],
      sql: `SELECT customer_name AS doanh_nghiep,
       SUM(quantity) AS so_hop,
       SUM(revenue) AS doanh_thu_vnd
FROM sales_line
WHERE channel = 'Quà Tết doanh nghiệp'
GROUP BY customer_name
ORDER BY doanh_thu_vnd DESC`,
      lineage: [
        { file: F.quatet, sheet: 'DonQuaTet', rows: 96 },
        { file: F.quatet, sheet: 'CongNo_HoaDon', rows: 46 },
        { file: F.khach, sheet: 'DoanhNghiep_QuaTet', rows: 46 },
      ],
    };
  }

  if (q.includes('bup') || q.includes('thu mua') || q.includes('ho lien ket') || q.includes('nguyen lieu') || q.includes('lo sao') || q.includes('cong suat')) {
    return {
      status: 'ok',
      answer:
        'Sổ thu búp có 1.924 lượt cân, tổng 21,2 tấn búp tươi ≈ 4,71 tấn chè khô (4,5 kg búp cho 1 kg chè). Đồi nhà 2,4 ha cho 9,6 tấn (45%), 11 hộ liên kết bán 11,6 tấn (55%).\n' +
        'Vụ hè (T5–T8) chiếm 46% lượng búp nhưng búp to, giá thương lái thấp nhất năm — nên đây là phần nhà buộc phải bán buôn nhiều nhất. Vụ xuân ít búp hơn mà búp đẹp nhất, dành cho móc câu và nõn tôm bán lẻ.\n' +
        '2 lò sao tay chạy trung bình 72% công suất trong T11; nếu chốt đủ 8 doanh nghiệp quà Tết trước 15/12 thì lên khoảng 90%, vẫn trong ngưỡng.',
      data: [
        { vu: 'Vụ xuân (T2–T4)', tan_bup_tuoi: 5.1, tan_che_kho: 1.13, gia_bup_tb_k_kg: 40, dung_cho: 'Móc câu, nõn tôm, chè xuân đầu lứa' },
        { vu: 'Vụ hè (T5–T8)', tan_bup_tuoi: 9.8, tan_che_kho: 2.18, gia_bup_tb_k_kg: 27, dung_cho: 'Chè búp; phần lớn bán thương lái' },
        { vu: 'Vụ thu (T9–T10)', tan_bup_tuoi: 4.2, tan_che_kho: 0.93, gia_bup_tb_k_kg: 36, dung_cho: 'Móc câu lứa thu hương đậm' },
        { vu: 'Vụ đông (T1 & T11)', tan_bup_tuoi: 2.1, tan_che_kho: 0.47, gia_bup_tb_k_kg: 46, dung_cho: 'Hộp quà Tết' },
        { vu: 'Cộng (đồi nhà 45% · 11 hộ 55%)', tan_bup_tuoi: 21.2, tan_che_kho: 4.71, gia_bup_tb_k_kg: 34, dung_cho: '—' },
      ],
      sql: `SELECT CASE WHEN month(date) BETWEEN 2 AND 4 THEN 'Vụ xuân'
            WHEN month(date) BETWEEN 5 AND 8 THEN 'Vụ hè'
            WHEN month(date) BETWEEN 9 AND 10 THEN 'Vụ thu'
            ELSE 'Vụ đông' END AS vu,
       ROUND(SUM("Kg búp tươi") / 1000, 1) AS tan_bup_tuoi,
       ROUND(SUM("Kg chè khô quy đổi") / 1000, 2) AS tan_che_kho
FROM "raw_sothumua_buptuoi"
WHERE "_kind" = 'data'
GROUP BY 1`,
      lineage: [{ file: F.danhmuc, sheet: 'SoThuMua_BupTuoi_11Ho', rows: 1924 }],
    };
  }

  if (q.includes('doi tui') || q.includes('hoan') || q.includes('tra hang') || q.includes('1-2 sao') || q.includes('1 sao') || q.includes('2 sao') || q.includes('danh gia') || q.includes('khieu nai') || q.includes('review')) {
    return {
      status: 'ok',
      answer:
        'Ghép bảng DoiTui_HoanHang (128 phiếu) với 312 lượt đánh giá Shopee/Zalo:\n' +
        '1. 41% phiếu (52/128) vì "chè cũ, nhạt hương", gần như toàn bộ là đơn Shopee giao xa trước tháng 10, khi túi chưa ghi ngày sao.\n' +
        '2. Từ T10 in ngày sao và lứa hái lên túi: lý do này giảm từ khoảng 18 xuống 4 phiếu/tháng, điểm đánh giá trung bình tăng từ 4,31 lên 4,74/5.\n' +
        '3. Việc nên làm tiếp: đổi túi zip 2 lớp (31 phiếu vì túi ẩm, rách) và dán nhãn màu theo loại chè (24 phiếu giao nhầm búp ↔ móc câu).',
      data: [
        { nguyen_nhan: 'Chè cũ, nhạt hương (đơn Shopee giao xa, túi chưa ghi ngày sao)', so_phieu: 52, gia_tri_vnd: 9800000, danh_gia_1_2_sao: 21, xu_ly: 'In ngày sao + lứa hái trên túi từ T10' },
        { nguyen_nhan: 'Túi rách / ẩm khi giao (túi zip mỏng)', so_phieu: 31, gia_tri_vnd: 4600000, danh_gia_1_2_sao: 12, xu_ly: 'Đổi túi zip 2 lớp có gói hút ẩm' },
        { nguyen_nhan: 'Giao nhầm loại (chè búp ↔ móc câu)', so_phieu: 24, gia_tri_vnd: 5200000, danh_gia_1_2_sao: 9, xu_ly: 'Dán nhãn màu theo loại chè' },
        { nguyen_nhan: 'Khách đổi ý / trả hàng Shopee', so_phieu: 21, gia_tri_vnd: 3100000, danh_gia_1_2_sao: 4, xu_ly: 'Giữ nguyên chính sách đổi trả' },
      ],
      sql: `SELECT "Lý do" AS nguyen_nhan,
       COUNT(*) AS so_phieu,
       SUM(CAST("Giá trị" AS DOUBLE)) AS gia_tri_vnd
FROM "raw_doitui_hoanhang"
WHERE "_kind" = 'data'
GROUP BY 1
ORDER BY so_phieu DESC`,
      lineage: [
        { file: F.banle, sheet: 'DoiTui_HoanHang', rows: 128 },
        { file: F.danhgia, sheet: 'DanhGia_312_Luot', rows: 312 },
      ],
    };
  }

  if (q.includes('khach') || q.includes('mua lai') || q.includes('retention') || q.includes('quay lai') || q.includes('nhac che')) {
    return {
      status: 'ok',
      answer:
        'Có 1.286 khách định danh: 1.240 khách lẻ (sổ tay + Zalo) và 46 doanh nghiệp. Tỷ lệ mua lại trong 60 ngày của khách lẻ là 18%.\n' +
        '214 khách quen lâu năm (17% số khách lẻ) mua lại 58% và đem về 304 triệu. 512 khách Shopee mua một lần gần như không quay lại (4%) vì chưa lưu Zalo của nhà.\n' +
        'Hai tuần đầu Gói 1, nhóm khách được Zalo nhắc chè đạt 23%. Bước tiếp theo: in lời mời lưu Zalo lên thẻ trong mọi đơn Shopee.',
      data: [
        { nhom_khach: 'Khách quen lâu năm (≥4 lần/năm, mua theo lứa)', so_khach: 214, mua_lai_60_ngay: '58%', chi_tieu_tb_vnd: 1420000, tong_doanh_thu_vnd: 304000000 },
        { nhom_khach: 'Doanh nghiệp quà Tết (15 đã đặt / 46 trong danh sách)', so_khach: 46, mua_lai_60_ngay: 'Theo mùa', chi_tieu_tb_vnd: 5870000, tong_doanh_thu_vnd: 270000000 },
        { nhom_khach: 'Khách Zalo/Facebook mua 2–3 lần', so_khach: 386, mua_lai_60_ngay: '18%', chi_tieu_tb_vnd: 620000, tong_doanh_thu_vnd: 239000000 },
        { nhom_khach: 'Khách Shopee mua 1 lần (chưa lưu Zalo)', so_khach: 512, mua_lai_60_ngay: '4%', chi_tieu_tb_vnd: 450000, tong_doanh_thu_vnd: 230000000 },
        { nhom_khach: 'Khách tour "một sáng làm chè" & chợ', so_khach: 128, mua_lai_60_ngay: '9%', chi_tieu_tb_vnd: 380000, tong_doanh_thu_vnd: 49000000 },
      ],
      sql: `SELECT segment AS nhom_khach,
       COUNT(*) AS so_khach,
       ROUND(AVG(total_spent), -4) AS chi_tieu_tb_vnd,
       SUM(total_spent) AS tong_doanh_thu_vnd
FROM customer
GROUP BY segment
ORDER BY tong_doanh_thu_vnd DESC`,
      lineage: [
        { file: F.khach, sheet: 'KhachLe_CaNhan', rows: 1240 },
        { file: F.khach, sheet: 'DoanhNghiep_QuaTet', rows: 46 },
        { file: F.zalo, sheet: 'DonZalo_FB_2026', rows: 2640 },
      ],
    };
  }

  if (q.includes('ton kho') || q.includes('bao bi') || q.includes('tem') || q.includes('vo hop') || q.includes('tui zip') || q.includes('vat tu')) {
    return {
      status: 'ok',
      answer:
        'Kiểm kho cuối tháng 11 (38 mã vật tư + chè đã sao chờ đóng):\n' +
        '• Vỏ hộp quà còn 420 hộp. 5 doanh nghiệp đã chốt 210 hộp, nếu đủ 8 công ty (khoảng 640 hộp) thì thiếu ~220 hộp — cần đặt in thêm trước 10/12.\n' +
        '• Tem QR còn 1.800/3.000 tem (đã dán 1.200), đủ khoảng 6 tuần bán lẻ.\n' +
        '• Chè móc câu đã sao chờ đóng 86 kg, nõn tôm 6,5 kg — nõn tôm là thứ sẽ hết trước nếu hộp quà Tết bán chạy.',
      data: [
        { ma: 'VT-HOP-VO', ten: 'Vỏ hộp quà in sẵn (chưa in logo công ty)', ton: 420, dvt: 'Hộp', can_cho_tet: 640, tinh_trang: 'Thiếu ~220 · đặt trước 10/12' },
        { ma: 'VT-TEMQR', ten: 'Tem QR truy xuất theo mẻ', ton: 1800, dvt: 'Tem', can_cho_tet: 1500, tinh_trang: 'Đủ ~6 tuần' },
        { ma: 'CK-MC', ten: 'Chè móc câu đã sao, chờ đóng', ton: 86, dvt: 'Kg', can_cho_tet: 64, tinh_trang: 'Đủ' },
        { ma: 'CK-NT', ten: 'Nõn tôm đã sao, chờ đóng', ton: 6.5, dvt: 'Kg', can_cho_tet: 64, tinh_trang: 'Thiếu — ưu tiên lứa đông cho nõn tôm' },
        { ma: 'VT-ZIP2L', ten: 'Túi zip 2 lớp 200g có van', ton: 1350, dvt: 'Túi', can_cho_tet: 900, tinh_trang: 'Đủ' },
      ],
      sql: `SELECT sku AS ma, product_name AS ten, stock_qty AS ton, unit AS dvt
FROM product
WHERE unit_price IS NULL OR category IN ('Chè chờ đóng')
ORDER BY stock_qty * unit_cost DESC`,
      lineage: [
        { file: F.danhmuc, sheet: 'TonKho_ChoThanh_BaoBi_Tem', rows: 38 },
        { file: F.quatet, sheet: 'DonQuaTet', rows: 96 },
      ],
    };
  }

  if (q.includes('thang') || q.includes('month') || q.includes('mua vu') || q.includes(' vu ') || q.includes('xu huong') || q.includes('tang truong') || q.includes('tet')) {
    return {
      status: 'ok',
      answer:
        'Doanh thu chạy theo mùa chè và mùa quà:\n' +
        '• T1 cao nhất năm (318 triệu) nhờ 500 hộp quà Tết; T2 có Tết Bính Ngọ (17/2) và lò nghỉ 10 ngày.\n' +
        '• Vụ hè T5–T8 thấp nhất (166–175 triệu/tháng): búp nhiều, giá thương lái xuống, nhà phải bán buôn nhiều nhất.\n' +
        '• T9–T11 đi lên đều; T11 đạt 232 triệu (+5,5% so với T10) với hai tuần đầu của Gói 1.',
      data: [
        { thang: '2026-01', so_dong_ban: 980, doanh_thu_vnd: 318000000, chi_mkt_vnd: 3700000, mua_vu: 'Cao điểm quà Tết (500 hộp)' },
        { thang: '2026-02', so_dong_ban: 690, doanh_thu_vnd: 236000000, chi_mkt_vnd: 3700000, mua_vu: 'Tết Bính Ngọ · lò nghỉ 10 ngày' },
        { thang: '2026-03', so_dong_ban: 640, doanh_thu_vnd: 176000000, chi_mkt_vnd: 3700000, mua_vu: 'Đầu vụ xuân' },
        { thang: '2026-04', so_dong_ban: 760, doanh_thu_vnd: 205000000, chi_mkt_vnd: 8200000, mua_vu: 'Chè xuân đầu lứa + hội chợ OCOP' },
        { thang: '2026-05', so_dong_ban: 620, doanh_thu_vnd: 172000000, chi_mkt_vnd: 3700000, mua_vu: 'Vụ hè' },
        { thang: '2026-06', so_dong_ban: 590, doanh_thu_vnd: 166000000, chi_mkt_vnd: 3700000, mua_vu: 'Vụ hè · thấp nhất năm' },
        { thang: '2026-07', so_dong_ban: 600, doanh_thu_vnd: 170000000, chi_mkt_vnd: 3700000, mua_vu: 'Vụ hè' },
        { thang: '2026-08', so_dong_ban: 620, doanh_thu_vnd: 175000000, chi_mkt_vnd: 3700000, mua_vu: 'Vụ hè · mở tour làm chè' },
        { thang: '2026-09', so_dong_ban: 660, doanh_thu_vnd: 186000000, chi_mkt_vnd: 3600000, mua_vu: 'Vụ thu' },
        { thang: '2026-10', so_dong_ban: 780, doanh_thu_vnd: 220000000, chi_mkt_vnd: 7300000, mua_vu: 'Vụ thu · in ngày sao lên túi' },
        { thang: '2026-11', so_dong_ban: 882, doanh_thu_vnd: 232000000, chi_mkt_vnd: 12100000, mua_vu: 'Festival Trà + Gói 1 (từ 16/11)' },
      ],
      sql: `WITH rev AS (
  SELECT strftime(date, '%Y-%m') AS thang, COUNT(*) AS so_dong_ban, SUM(revenue) AS doanh_thu_vnd
  FROM sales_line GROUP BY 1
), mkt AS (
  SELECT strftime(date, '%Y-%m') AS thang, SUM(amount) AS chi_mkt_vnd
  FROM marketing_spend GROUP BY 1
)
SELECT rev.*, COALESCE(mkt.chi_mkt_vnd, 0) AS chi_mkt_vnd
FROM rev LEFT JOIN mkt USING (thang)
ORDER BY thang`,
      lineage: [
        { file: F.banle, sheet: 'BanLe_T1_T6', rows: 1840 },
        { file: F.banle, sheet: 'BanLe_T7_T11', rows: 1580 },
        { file: F.thuonglai, sheet: 'PhieuCan_T1_T11', rows: 486 },
        { file: F.mkt, sheet: 'ChiPhi_ThucChi_T1_T11', rows: 64 },
      ],
    };
  }

  if (q.includes('san pham') || q.includes('product') || q.includes('top') || q.includes('mat hang') || q.includes('loai che') || q.includes('lai gop') || q.includes('moc cau') || q.includes('non tom')) {
    return {
      status: 'ok',
      answer:
        '8 mặt hàng làm nên toàn bộ 2,256 tỷ doanh thu:\n' +
        '1. Chè móc câu bán lẻ dẫn đầu: 753 triệu (1.255 kg), lãi gộp 58%.\n' +
        '2. Hai dòng bán thương lái đứng thứ 2 và 3 (777 triệu cộng lại) nhưng lãi gộp chỉ 31–36%.\n' +
        '3. Lãi gộp cao nhất là nõn tôm (64%) và tour "một sáng làm chè" (70%), nhưng sản lượng nhỏ — hợp để làm điểm nhấn trong hộp quà và bài đăng, không phải nguồn doanh thu chính.',
      data: [
        { hang: 1, ma: 'CDN-MC', ten: 'Chè móc câu bán lẻ (túi 200g/500g)', so_luong: '1.255 kg', doanh_thu_vnd: 753000000, lai_gop: '58%' },
        { hang: 2, ma: 'CDN-BB-BUP', ten: 'Chè búp bán thương lái', so_luong: '1.700 kg', doanh_thu_vnd: 437000000, lai_gop: '31%' },
        { hang: 3, ma: 'CDN-BB-MC', ten: 'Chè móc câu bán thương lái', so_luong: '773 kg', doanh_thu_vnd: 340000000, lai_gop: '36%' },
        { hang: 4, ma: 'CDN-QT-01', ten: 'Hộp quà Tết "Đồi Nắng" (320k)', so_luong: '840 hộp', doanh_thu_vnd: 270000000, lai_gop: '52%' },
        { hang: 5, ma: 'CDN-BUP', ten: 'Chè búp bán lẻ (túi 500g)', so_luong: '600 kg', doanh_thu_vnd: 210000000, lai_gop: '49%' },
        { hang: 6, ma: 'CDN-NT-100', ten: 'Nõn tôm hộp 100g', so_luong: '115 kg', doanh_thu_vnd: 138000000, lai_gop: '64%' },
        { hang: 7, ma: 'CDN-XUAN-200', ten: 'Chè xuân đầu lứa túi 200g', so_luong: '100 kg', doanh_thu_vnd: 75000000, lai_gop: '61%' },
        { hang: 8, ma: 'CDN-TOUR', ten: 'Tour "một sáng làm chè" (150k/người)', so_luong: '220 lượt', doanh_thu_vnd: 33000000, lai_gop: '70%' },
      ],
      sql: `SELECT s.sku AS ma, s.product_name AS ten,
       SUM(s.revenue) AS doanh_thu_vnd,
       ROUND(100.0 * (1 - SUM(s.quantity * p.unit_cost) / NULLIF(SUM(s.revenue), 0)), 0) AS lai_gop_pct
FROM sales_line s
LEFT JOIN product p ON p.sku = s.sku
GROUP BY s.sku, s.product_name
ORDER BY doanh_thu_vnd DESC
LIMIT 8`,
      lineage: [
        { file: F.banle, sheet: 'BanLe_T7_T11', rows: 1580 },
        { file: F.thuonglai, sheet: 'PhieuCan_T1_T11', rows: 486 },
        { file: F.danhmuc, sheet: 'DanhMuc_14_MatHang', rows: 14 },
      ],
    };
  }

  return {
    status: 'ok',
    answer:
      'Bức tranh chung của hộ Chè Đồi Nắng (11 file nguồn · 12.046 dòng, đến 30/11/2026):\n' +
      '• Doanh thu 11 tháng 2,256 tỷ; T11 đạt 232 triệu. Biên lợi nhuận ròng khoảng 11%.\n' +
      '• Điểm nghẽn: 52,5% sản lượng vẫn bán qua thương lái với giá thấp hơn bán lẻ 27%; 512 khách Shopee mua một lần không quay lại.\n' +
      '• Việc nên làm theo số liệu: (1) đặt in thêm khoảng 220 vỏ hộp quà trước 10/12; (2) dồn phần ngân sách quảng cáo còn lại của Gói 1 vào quảng cáo có mã đo (56.000đ/đơn) thay vì boost bài không đo; (3) kẹp thẻ mời lưu Zalo trong mọi đơn Shopee.',
    data: [
      { chi_so: 'Doanh thu 11 tháng', ket_qua: '2.256.000.000 đ', ghi_chu: 'T1 cao nhất (318tr), T6 thấp nhất (166tr)', nguon: 'sales_line (7.822 dòng)' },
      { chi_so: 'Tỷ trọng sản lượng bán thương lái', ket_qua: '52,5% (2.473 kg)', ghi_chu: 'Chỉ 34,4% doanh thu', nguon: 'Phiếu cân thương lái' },
      { chi_so: 'Mua lại trong 60 ngày', ket_qua: '18% → 23% (nhóm được nhắc)', ghi_chu: 'Từ khi có Zalo nhắc chè (16/11)', nguon: 'customer + đơn Zalo' },
      { chi_so: 'Chi marketing / doanh thu', ket_qua: '2,5% (57,1 triệu)', ghi_chu: 'Chỉ 16,5 triệu có mã đo đơn', nguon: 'marketing_spend (176 dòng)' },
      { chi_so: 'Gói 1 đã chi', ket_qua: '5,8 / 14 triệu', ghi_chu: 'Tuần 3/6', nguon: 'budget_plan (Gói 1)' },
    ],
    sql: `SELECT 'sales_line' AS bang_chuan, COUNT(*) AS so_dong, SUM(revenue) AS gia_tri_vnd FROM sales_line
UNION ALL
SELECT 'marketing_spend', COUNT(*), SUM(amount) FROM marketing_spend
UNION ALL
SELECT 'budget_plan (Gói 1)', COUNT(*), SUM(planned_amount)
FROM budget_plan WHERE _source_table = 'raw_ngansach_goi1_14tr'`,
    lineage: [
      { file: F.banle, sheet: 'BanLe_T7_T11', rows: 1580 },
      { file: F.thuonglai, sheet: 'PhieuCan_T1_T11', rows: 486 },
      { file: F.mkt, sheet: 'NganSach_Goi1_14Tr_DaDuyet', rows: 8 },
    ],
  };
}
