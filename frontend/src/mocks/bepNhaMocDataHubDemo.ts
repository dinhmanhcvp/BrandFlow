/**
 * Bộ dữ liệu Demo Kho Dữ Liệu (Data Hub / Data Foundry) cho Bếp Nhà Mộc.
 *
 * CÔ LẬP HOÀN TOÀN:
 * - Chỉ nạp trên giao diện khi phiên đăng nhập là tài khoản Admin (demo showcase)
 *   và người dùng đang bật chế độ Demo Bếp Nhà Mộc.
 * - KHÔNG can thiệp vào pipeline số hóa lõi (DuckDB, schema_mapper, API /api/v1/data/*)
 *   của bất kỳ tài khoản khách hàng thật nào.
 */

export interface DemoTableReport {
  table_name: string;
  sheet: string;
  range: string;
  entity: string;
  data_rows: number;
  issues: { message: string }[];
}

export interface DemoFileReport {
  filename: string;
  status: 'digitized' | 'duplicate' | 'skipped' | 'error';
  error?: string;
  tables?: DemoTableReport[];
  data_rows?: number;
  empty_sheets?: string[];
}

export interface DemoReadiness {
  score: number;
  coverage: { present: string[]; missing: string[] };
  pending_questions: number;
  integrity_issues: number;
  mapped_table_ratio?: number;
  mapping_confidence?: number;
  last_sales_date?: string;
}

export interface DemoQuestion {
  kind?: 'unpivot';
  period_columns?: string[];
  column: string;
  suggestion: string | null;
  options: string[];
  option_labels?: Record<string, string>;
  samples: string[];
  question: string;
}

export interface DemoRecipeQuestions {
  recipe_id: string;
  entity: string;
  loaded: boolean;
  column_map: Record<string, string>;
  questions: DemoQuestion[];
  applies_to: { file: string; sheet: string }[];
  unlock_rows: number;
  unlock_insight: { key: string; text: string };
}

export interface DemoCatalog {
  files: number;
  data_rows: number;
  canonical_tables: { table: string; rows: number; source_tables: number; description?: string }[];
  raw_tables: {
    table: string;
    file: string;
    sheet: string;
    range: string;
    entity: string | null;
    rows: number;
    columns?: string[];
    has_issue?: boolean;
  }[];
}

export interface DemoBrief {
  text: string;
  insights: { key: string; text: string; badge?: string }[];
  readiness: DemoReadiness | null;
  files: number;
}

export interface DemoAskResult {
  status: 'ok' | 'error';
  answer: string;
  data?: Record<string, unknown>[];
  sql?: string;
  lineage?: { file?: string; sheet?: string; rows?: number }[];
}

export interface DemoTablePreview {
  table: string;
  kind: 'canonical' | 'raw';
  title: string;
  subtitle: string;
  rows: number;
  file?: string;
  sheet?: string;
  range?: string;
  formulas?: string[];
  issues?: string[];
  columns: { name: string; original?: string; type: string; description?: string }[];
  sample: Record<string, string | number | null>[];
}

export interface DemoDataHubState {
  brief: DemoBrief;
  catalog: DemoCatalog;
  questions: DemoRecipeQuestions[];
  batchLoaded: boolean;
}

export const DEMO_ASK_SUGGESTIONS: { en: string; vi: string }[] = [
  {
    vi: 'Top 8 món ăn mang lại doanh thu & biên lợi nhuận gộp cao nhất',
    en: 'Top 8 dishes by revenue & gross margin',
  },
  {
    vi: 'Doanh thu theo tháng và hiệu quả xoay trục sau Rebranding T7/2026',
    en: 'Monthly revenue & post-rebranding pivot impact since Jul 2026',
  },
  {
    vi: 'So sánh doanh thu thực thu & phí hoa hồng giữa GrabFood, ShopeeFood, Zalo OA và B2B',
    en: 'Compare net revenue & platform commissions: GrabFood, ShopeeFood, Zalo OA & B2B',
  },
  {
    vi: 'Chi phí quảng cáo, CAC và ROAS thực tế theo từng chiến dịch marketing',
    en: 'Marketing spend, CAC & actual ROAS by campaign',
  },
  {
    vi: 'Tổng ngân sách theo từng bảng kế hoạch (tách riêng bản nháp 480tr & bản duyệt 350tr)',
    en: 'Total budget by plan version (separating 480M draft vs 350M approved)',
  },
  {
    vi: 'Danh sách hợp đồng cơm trưa B2B doanh nghiệp và công nợ hóa đơn VAT',
    en: 'Active B2B corporate catering contracts & VAT receivables',
  },
  {
    vi: 'So sánh hiệu suất chi nhánh Duy Tân vs Mỗ Lao Hà Đông & tỷ lệ lấp đầy ca trưa/tối',
    en: 'Branch performance: Duy Tan vs Mo Lao Ha Dong & lunch/dinner occupancy',
  },
  {
    vi: 'Nguyên nhân hủy món & đánh giá 1-2 sao khung cao điểm trưa 11h45-12h30',
    en: 'Root causes of cancelled dishes & 1-2 star reviews during 11:45-12:30 peak',
  },
];

// ─── 18 file Excel/CSV thực tế của Bếp Nhà Mộc (34 bảng nguồn, 148.640 dòng) ───

const INITIAL_RAW_TABLES: DemoCatalog['raw_tables'] = [
  {
    table: 'raw_ipos_duytan_h1_q1',
    file: 'POS_iPOS_ChiNhanh_DuyTan_H1_2026.xlsx',
    sheet: 'ChiTiet_HoaDon_T1_T3',
    range: 'A4:P18424',
    entity: 'sales_line',
    rows: 18420,
    columns: ['Ngày chứng từ', 'Số HĐ', 'Mã KH', 'SĐT KH', 'Mã món', 'Tên món', 'Nhóm thực đơn', 'SL', 'Đơn giá', 'Chiết khấu', 'Thực thu', 'Kênh bán', 'Cơ sở', 'Thu ngân'],
  },
  {
    table: 'raw_ipos_duytan_h1_q2',
    file: 'POS_iPOS_ChiNhanh_DuyTan_H1_2026.xlsx',
    sheet: 'ChiTiet_HoaDon_T4_T6',
    range: 'A4:P21354',
    entity: 'sales_line',
    rows: 21350,
    columns: ['Ngày chứng từ', 'Số HĐ', 'Mã KH', 'SĐT KH', 'Mã món', 'Tên món', 'Nhóm thực đơn', 'SL', 'Đơn giá', 'Chiết khấu', 'Thực thu', 'Kênh bán', 'Cơ sở', 'Thu ngân'],
  },
  {
    table: 'raw_ipos_duytan_voids',
    file: 'POS_iPOS_ChiNhanh_DuyTan_H1_2026.xlsx',
    sheet: 'HuyMon_BillLoi',
    range: 'A3:I315',
    entity: 'custom',
    rows: 312,
    columns: ['Ngày', 'Giờ order', 'Số Bill', 'Tên món hủy', 'SL', 'Giá trị hủy', 'Lý do hủy', 'Bộ phận lỗi', 'Ca trực'],
  },
  {
    table: 'raw_ipos_duytan_q3',
    file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx',
    sheet: 'BanHang_Q3_2026',
    range: 'A4:P23844',
    entity: 'sales_line',
    rows: 23840,
    columns: ['Ngày HĐ', 'Số phiếu', 'Tên khách', 'Điện thoại', 'SKU', 'Tên món ăn', 'Danh mục', 'SL bán', 'Giá bán', 'KM', 'Thành tiền', 'Nguồn đơn', 'Chi nhánh'],
  },
  {
    table: 'raw_ipos_duytan_t10_t11',
    file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx',
    sheet: 'BanHang_T10_T11_2026',
    range: 'A4:P17694',
    entity: 'sales_line',
    rows: 17690,
    columns: ['Ngày HĐ', 'Số phiếu', 'Tên khách', 'Điện thoại', 'SKU', 'Tên món ăn', 'Danh mục', 'SL bán', 'Giá bán', 'KM', 'Thành tiền', 'Nguồn đơn', 'Chi nhánh'],
  },
  {
    table: 'raw_ipos_molao_h1',
    file: 'POS_iPOS_ChiNhanh_MoLao_HaDong_2026.xlsx',
    sheet: 'SoChiTiet_BanHang_H1',
    range: 'A5:O14285',
    entity: 'sales_line',
    rows: 14280,
    columns: ['Ngày bán', 'Mã đơn', 'Khách hàng', 'SĐT', 'Mã SP', 'Mặt hàng', 'Nhóm', 'Số lượng', 'Đơn giá', 'Giảm giá', 'Doanh thu thuần', 'Kênh', 'Điểm bán'],
  },
  {
    table: 'raw_ipos_molao_t7_t11',
    file: 'POS_iPOS_ChiNhanh_MoLao_HaDong_2026.xlsx',
    sheet: 'SoChiTiet_BanHang_T7_T11',
    range: 'A5:O16545',
    entity: 'sales_line',
    rows: 16540,
    columns: ['Ngày bán', 'Mã đơn', 'Khách hàng', 'SĐT', 'Mã SP', 'Mặt hàng', 'Nhóm', 'Số lượng', 'Đơn giá', 'Giảm giá', 'Doanh thu thuần', 'Kênh', 'Điểm bán'],
  },
  {
    table: 'raw_grabfood_settlement_2026',
    file: 'DoiSoat_GrabFood_Merchant_BepNhaMoc_2026.csv',
    sheet: 'GrabFood_Settlement',
    range: 'A1:N15821',
    entity: 'sales_line',
    rows: 15820,
    has_issue: true,
    columns: ['Order Date', 'Grab Order ID', 'Store Name', 'Item Summary', 'Qty', 'Gross Sales', 'Merchant Promo', 'Grab Commission 25%', 'Net Payout'],
  },
  {
    table: 'raw_shopeefood_orders_2026',
    file: 'DoiSoat_ShopeeFood_Partner_2026.xlsx',
    sheet: 'DonHang_HoanTat',
    range: 'A3:M9643',
    entity: 'sales_line',
    rows: 9640,
    columns: ['Ngày đặt', 'Mã đơn ShopeeFood', 'Quán', 'Tên món', 'SL', 'Giá gốc', 'Trợ giá quán', 'Doanh thu đơn', 'Kênh'],
  },
  {
    table: 'raw_shopeefood_inapp_ads',
    file: 'DoiSoat_ShopeeFood_Partner_2026.xlsx',
    sheet: 'KhauTru_HoaHong_QuangCao',
    range: 'A3:J335',
    entity: 'marketing_spend',
    rows: 332,
    columns: ['Ngày', 'Kênh QC', 'Chiến dịch nội sàn', 'Hiển thị', 'Click', 'Đơn chuyển đổi', 'Số tiền chi', 'Ghi chú'],
  },
  {
    table: 'raw_zalo_miniapp_o2o',
    file: 'ZaloOA_MiniApp_DonTrucTiep_VIP_2026.xlsx',
    sheet: 'DonZalo_O2O_2026',
    range: 'A3:P6483',
    entity: 'sales_line',
    rows: 6480,
    columns: ['Ngày đặt', 'Mã đơn Zalo', 'Tên trưởng nhóm', 'SĐT Zalo', 'Tòa nhà giao', 'Món đặt', 'SL suất', 'Đơn giá', 'Ưu đãi nhóm', 'Tổng thanh toán', 'Chi nhánh phục vụ'],
  },
  {
    table: 'raw_zalo_loyalty_ledger',
    file: 'ZaloOA_MiniApp_DonTrucTiep_VIP_2026.xlsx',
    sheet: 'LichSu_TichDiem_HatGao',
    range: 'A2:K2142',
    entity: 'custom',
    rows: 2140,
    columns: ['Ngày GD', 'Mã thành viên', 'SĐT', 'Hạng thẻ', 'Hạt Gạo cộng', 'Hạt Gạo đổi quà', 'Quà quy đổi', 'Số dư Hạt Gạo'],
  },
  {
    table: 'raw_b2b_catering_lines',
    file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx',
    sheet: 'BangKe_SuatAn_Thang_B2B',
    range: 'B4:N1284',
    entity: 'sales_line',
    rows: 1280,
    columns: ['Ngày giao', 'Số bảng kê', 'Tên doanh nghiệp (KH)', 'SĐT HR', 'Mã gói', 'Thực đơn B2B', 'Số suất giao', 'Đơn giá HĐ (chưa VAT)', 'Thành tiền', 'Bếp xuất'],
  },
  {
    table: 'raw_b2b_vat_receivables',
    file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx',
    sheet: 'CongNo_HoaDon_VAT',
    range: 'B3:L189',
    entity: 'custom',
    rows: 186,
    columns: ['Mã HĐ B2B', 'Doanh nghiệp', 'Tòa nhà', 'Kỳ đối soát', 'Số hóa đơn VAT', 'Giá trị trước thuế', 'VAT 8%', 'Tổng phải thu', 'Đã thanh toán', 'Còn nợ', 'Hạn thanh toán'],
  },
  {
    table: 'raw_menu_sku_master',
    file: 'DanhMuc_MonAn_DinhLuong_BepTrungTam_v4.xlsx',
    sheet: 'Menu_48_SKU_Active',
    range: 'A3:K51',
    entity: 'product',
    rows: 48,
    columns: ['Mã SKU', 'Tên món chuẩn', 'Nhóm thực đơn', 'ĐVT', 'Giá bán lẻ', 'Giá vốn định mức (Food Cost)', 'Tồn bao bì định kèm'],
  },
  {
    table: 'raw_central_kitchen_inventory',
    file: 'DanhMuc_MonAn_DinhLuong_BepTrungTam_v4.xlsx',
    sheet: 'TonKho_NVL_BaoBi_BaMia',
    range: 'A4:I98',
    entity: 'product',
    rows: 94,
    columns: ['Mã NVL', 'Tên nguyên vật liệu / Bao bì', 'Nhóm hàng', 'ĐVT', 'Giá nhập BQ', 'Tồn kho cuối kỳ', 'Nhà cung cấp chuẩn'],
  },
  {
    table: 'raw_bom_heritage_recipes',
    file: 'DanhMuc_MonAn_DinhLuong_BepTrungTam_v4.xlsx',
    sheet: 'DinhMuc_BOM_CongThuc3Doi',
    range: 'A3:J188',
    entity: 'custom',
    rows: 185,
    columns: ['Mã món', 'Tên món', 'Nguyên liệu thành phần', 'Định lượng thô', 'Tỷ lệ hao hụt sơ chế (%)', 'Định lượng tinh', 'Đơn giá NVL', 'Chi phí NVL/phần'],
  },
  {
    table: 'raw_crm_b2c_merged',
    file: 'CRM_KhachHang_Zalo_iPOS_Merged_2026.xlsx',
    sheet: 'KhachHang_CaNhan_B2C',
    range: 'A2:J3842',
    entity: 'customer',
    rows: 3840,
    columns: ['Họ và tên', 'Số điện thoại', 'Email', 'Quận / Khu vực', 'Hạng thành viên', 'Giới tính', 'Ngày mua đầu', 'Tổng chi tiêu'],
  },
  {
    table: 'raw_crm_b2b_hr_leads',
    file: 'CRM_KhachHang_Zalo_iPOS_Merged_2026.xlsx',
    sheet: 'KhachHang_ToChuc_HR_B2B',
    range: 'A3:K129',
    entity: 'customer',
    rows: 126,
    columns: ['Tên công ty / Đầu mối HR', 'Điện thoại HR', 'Email công ty', 'Quận', 'Phân khúc quy mô', 'Ngày ăn thử (Sampling)', 'Tổng doanh số lũy kế'],
  },
  {
    table: 'raw_ads_meta_tiktok_google',
    file: 'ChiPhi_Marketing_DaKenh_ThucChi_2026.xlsx',
    sheet: 'Meta_TikTok_Google_Ads',
    range: 'A3:L643',
    entity: 'marketing_spend',
    rows: 640,
    columns: ['Ngày', 'Nền tảng', 'Tên chiến dịch', 'Lượt hiển thị', 'Lượt click', 'Tin nhắn / Booking', 'Đơn quy đổi', 'Chi phí quảng cáo', 'Ghi chú tối ưu'],
  },
  {
    table: 'raw_koc_sampling_trademkt',
    file: 'ChiPhi_Marketing_DaKenh_ThucChi_2026.xlsx',
    sheet: 'Booking_KOC_Sampling_TradeMKT',
    range: 'A4:K99',
    entity: 'marketing_spend',
    rows: 95,
    columns: ['Ngày nghiệm thu', 'Kênh triển khai', 'Chiến dịch / Đầu mục', 'Lượt tiếp cận (Views)', 'Lượt quét QR / Click', 'Lead HR / Khách mới', 'Đơn phát sinh', 'Số tiền chi'],
  },
  {
    table: 'raw_budget_imc_350m_approved',
    file: 'KeHoach_NganSach_IMC_Rebranding_350Tr_v2_Approved.xlsx',
    sheet: 'NganSach_ChienDich_Q3_Q4',
    range: 'B4:M38',
    entity: 'budget_plan',
    rows: 34,
    columns: ['Kỳ', 'Hạng mục lớn', 'Chi tiết hoạt động', 'Doanh thu mục tiêu', 'Ngân sách kế hoạch', 'Thực chi lũy kế', 'Ghi chú HĐQT'],
  },
  {
    table: 'raw_budget_opex_2026',
    file: 'KeHoach_NganSach_IMC_Rebranding_350Tr_v2_Approved.xlsx',
    sheet: 'DuToan_OPEX_2ChiNhanh_2026',
    range: 'A4:L76',
    entity: 'budget_plan',
    rows: 72,
    columns: ['Tháng', 'Nhóm chi phí', 'Khoản mục OPEX', 'Định phí', 'Biến phí', 'Dự trù ngân sách', 'Thực tế phát sinh'],
  },
  {
    table: 'raw_budget_cmo_draft_480m_v1',
    file: 'KeHoach_NganSach_BanDau_CMO_Draft_v1.xlsx',
    sheet: 'Draft_480Tr_TruocPhanBien',
    range: 'B3:K29',
    entity: 'budget_plan',
    rows: 26,
    has_issue: true,
    columns: ['Kỳ', 'Kênh truyền thông', 'Nội dung đề xuất', 'Budget đề xuất (v1)', 'Tỷ lệ NS', 'Ghi chú phản biện CFO'],
  },
  {
    table: 'raw_kpi_matrix_unpivoted',
    file: 'KPI_MaTran_TheoThang_2026_BanGiamDoc.xlsx',
    sheet: 'KPI_VanHanh_Marketing_T1_T12',
    range: 'A3:P24',
    entity: 'kpi_target',
    rows: 216,
    columns: ['Kỳ (Unpivoted T01..T12)', 'Chỉ số KPI', 'Bộ phận / Kênh', 'Mục tiêu', 'Thực tế đạt', 'ĐVT'],
  },
  {
    table: 'raw_outlets_dropoff_points',
    file: 'HeThong_DiemBan_TuGiuNhiet_B2B_HaNoi.xlsx',
    sheet: 'ChiNhanh_Va_DiemDropOff',
    range: 'A3:H29',
    entity: 'store_outlet',
    rows: 26,
    columns: ['Tên điểm bán / Tòa nhà B2B', 'Phân loại mô hình', 'Khu vực (Quận)', 'Tỉnh / Thành', 'Số điểm / Tủ giữ nhiệt'],
  },
  {
    table: 'raw_matrix_rev_channel_pending',
    file: 'BaoCao_DoanhThu_MaTran_TheoKenh_2025_2026.xlsx',
    sheet: 'MaTran_DoanhThu_11Thang',
    range: 'A4:N19',
    entity: 'custom',
    rows: 165,
    columns: ['Kênh bán', 'Chi nhánh', 'T01/2026', 'T02/2026', 'T03/2026', 'T04/2026', 'T05/2026', 'T06/2026', 'T07/2026', 'T08/2026', 'T09/2026', 'T10/2026', 'T11/2026'],
  },
  {
    table: 'raw_accounting_platform_fee_pending',
    file: 'SoTheoDoi_ChiPhi_ChietKhauApp_KeToanNoiBo.xlsx',
    sheet: 'TongHop_CK_San_T7_T11',
    range: 'A3:I423',
    entity: 'custom',
    rows: 420,
    columns: ['Ngày quyết toán', 'Sàn giao đồ ăn', 'Cơ sở', 'GMV trước CK', 'Mức HT Giá', 'Phí Đẩy Top + Đồng Tài Trợ', 'TT Thực nhận (Sau CK 25%)'],
  },
  {
    table: 'raw_csat_google_grab_reviews',
    file: 'KhaoSat_CSAT_Review_GoogleMaps_Grab_2026.csv',
    sheet: 'Feedback_890_Luot',
    range: 'A1:H891',
    entity: 'custom',
    rows: 890,
    columns: ['Ngày đánh giá', 'Nguồn (Google Maps / Grab / Zalo)', 'Chi nhánh', 'Điểm Sao (1-5)', 'TG Giao Thực Tế (Phút)', 'Nhóm chủ đề khen/chê', 'Nội dung bình luận'],
  },
  {
    table: 'raw_roster_split_shift_t11',
    file: 'BangChamCong_PhanCa_Bep_PhucVu_T11_2026.xlsx',
    sheet: 'TongHop_Cong_CaGay',
    range: 'A4:M68',
    entity: 'custom',
    rows: 64,
    columns: ['Mã NV', 'Họ tên', 'Bộ phận', 'Cơ sở', 'Số công ca trưa (10h-14h)', 'Số công ca tối (17h30-21h30)', 'Giờ tăng ca sơ chế', 'Tổng lương thực lĩnh'],
  },
];

const INITIAL_INSIGHTS: DemoBrief['insights'] = [
  {
    key: 'revenue_total',
    text: 'Tổng doanh thu thực thu 15,50 tỷ VNĐ từ 2026-01-01 đến 2026-11-30 trên 145.340 dòng hóa đơn (10 bảng nguồn đã đối soát chéo, loại bỏ tự động 48 dòng Tổng cộng/Subtotal).',
  },
  {
    key: 'revenue_mom',
    text: 'Doanh thu 2026-11 đạt 1,99 tỷ VNĐ (+7,8% so với 2026-10: 1,84 tỷ; +64,1% so với mức đi ngang 1,21 tỷ/tháng của H1/2026 trước chiến dịch Rebranding "Thơm Khói Bếp").',
  },
  {
    key: 'top_products',
    text: 'Top món chủ lực: Cơm Niêu Thịt Kho Rệu Trứng Cút ST25 (2,99 tỷ), Cá Bống Sông Kho Tiêu Xanh (2,24 tỷ), Combo Chữa Lành Trưa VP (1,98 tỷ), Gói B2B Mindful Bento (1,55 tỷ), Cơm Sườn Sụn Chua Ngọt (1,40 tỷ). Quy luật Pareto: 11/48 món tạo 80,4% tổng doanh thu.',
  },
  {
    key: 'revenue_by_channel',
    text: 'Tỷ trọng & hiệu quả kênh bán: GrabFood 32% (4,96 tỷ — chiết khấu sàn 25%), Tại quán Nhà Gỗ 24% (3,72 tỷ — biên gộp 67,8%), Zalo Mini App O2O 20% (3,10 tỷ — 0% phí sàn, AOV 268.000đ/đơn nhóm), ShopeeFood 14% (2,17 tỷ), B2B Corporate Catering 10% (1,55 tỷ từ 18 hợp đồng doanh nghiệp).',
  },
  {
    key: 'repeat_rate',
    text: 'Tỷ lệ khách mua lại (Retention 30 ngày): đạt 41,8% trên 3.966 khách định danh (tăng mạnh từ 21,4% quý 1 nhờ ví tích điểm "Hạt Gạo" trên Zalo Mini App và thiệp QR kẹp hộp bã mía).',
  },
  {
    key: 'budget_tables',
    text: 'Ngân sách kế hoạch theo từng phiên bản (tự động tách riêng, KHÔNG cộng dồn trùng): NganSach_ChienDich_Q3_Q4 (v2 HĐQT duyệt): 350,0 triệu / 34 hạng mục; Draft_480Tr_TruocPhanBien (v1 bản nháp CMO): 480,0 triệu / 26 hạng mục; DuToan_OPEX_2ChiNhanh_2026: 2,64 tỷ / 72 khoản mục.',
  },
  {
    key: 'marketing_spend_total',
    text: 'Chi phí marketing thực tế 11 tháng: 892,4 triệu VNĐ (5,76% doanh thu). Kênh hiệu quả nhất: Sampling B2B & Thiệp QR Zalo (chi 74,5 triệu → mang về 1,55 tỷ HĐ B2B, ROAS 20,8x) và 30 Micro-KOCs ASMR (CAC 37.563đ).',
  },
  {
    key: 'worst_spend_month',
    text: 'Tháng chi quảng cáo kém hiệu quả nhất: 2026-06 — chi 142,5 triệu VNĐ (Facebook Broad Ads + Flash Sale nội sàn ShopeeFood) nhưng doanh thu chỉ đạt 1,21 tỷ VNĐ (tỷ lệ MKT/Doanh thu vọt lên 11,8%, CAC kênh Broad Ads lên tới 181.014đ/khách).',
  },
  {
    key: 'outlets',
    text: 'Hệ thống phân phối & điểm giao: 26 điểm (2 nhà hàng vật lý tại 38 Duy Tân & 112 Vũ Trọng Khánh + 1 Bếp Trung Tâm Mỹ Đình + 23 điểm tủ giữ nhiệt B2B tại sảnh các tòa nhà văn phòng Hạng A/B Hà Nội).',
  },
  {
    key: 'ops_bottleneck_verified',
    text: 'Kiểm chứng vận hành: 78,2% trong 312 phiếu hủy món và 81% đánh giá ≤ 2 sao tập trung ở khung 11:45–12:30 các ngày Thứ 3–Thứ 5 tại CN Duy Tân khi lượng đơn dồn > 55 đơn/15 phút.',
  },
];

const INITIAL_QUESTIONS: DemoRecipeQuestions[] = [
  {
    recipe_id: 'rcp_bnm_matrix_rev_11m',
    entity: 'kpi_target',
    loaded: false,
    column_map: { 'Kênh bán': 'channel', 'Chi nhánh': 'metric' },
    applies_to: [
      { file: 'BaoCao_DoanhThu_MaTran_TheoKenh_2025_2026.xlsx', sheet: 'MaTran_DoanhThu_11Thang' },
    ],
    unlock_rows: 165,
    unlock_insight: {
      key: 'unpivoted_channel_matrix',
      text: 'Đã tháo ma trận 11 cột tháng (T01/2026..T11/2026) của bảng MaTran_DoanhThu_11Thang → bổ sung 165 dòng đối chiếu mục tiêu kênh vào bảng chuẩn Chỉ tiêu KPI.',
    },
    questions: [
      {
        kind: 'unpivot',
        period_columns: ['T01/2026', 'T02/2026', 'T03/2026', 'T04/2026', 'T05/2026', 'T06/2026', 'T07/2026', 'T08/2026', 'T09/2026', 'T10/2026', 'T11/2026'],
        column: '__unpivot_value__',
        suggestion: 'actual',
        options: ['actual', 'target'],
        option_labels: {
          actual: 'Thực tế đạt được (actual)',
          target: 'Chỉ tiêu kế hoạch (target)',
        },
        samples: ['T01/2026: 385.200.000', 'T06/2026: 412.800.000', 'T11/2026: 648.500.000'],
        question: 'Phát hiện 11 cột tháng ngang (T01/2026 → T11/2026). Khi xoay dọc từng ô thành dòng (kỳ, giá trị), con số VND trong ô thuộc trường nào?',
      },
    ],
  },
  {
    recipe_id: 'rcp_bnm_platform_fee_audit',
    entity: 'marketing_spend',
    loaded: false,
    column_map: {
      'Ngày quyết toán': 'date',
      'Sàn giao đồ ăn': 'channel',
    },
    applies_to: [
      { file: 'SoTheoDoi_ChiPhi_ChietKhauApp_KeToanNoiBo.xlsx', sheet: 'TongHop_CK_San_T7_T11' },
      { file: 'SoTheoDoi_ChiPhi_ChietKhauApp_Q1_2026.xlsx', sheet: 'TongHop_CK_San_Q1' },
      { file: 'SoTheoDoi_ChiPhi_ChietKhauApp_Q2_2026.xlsx', sheet: 'TongHop_CK_San_Q2' },
      { file: 'DoiSoat_BeFood_ThuNghiem_T9_2026.xlsx', sheet: 'QuyetToan_BeFood' },
    ],
    unlock_rows: 420,
    unlock_insight: {
      key: 'platform_subsidy_audit',
      text: 'Áp dụng mẫu ánh xạ kế toán cho 4 file đối soát sàn: phát hiện tổng phí "Đẩy Top + Đồng tài trợ mã giảm giá" chiếm thêm 6,4% GMV ngoài mức chiết khấu cứng 25% của GrabFood/ShopeeFood.',
    },
    questions: [
      {
        column: 'Phí Đẩy Top + Đồng Tài Trợ',
        suggestion: 'amount',
        options: ['amount', 'clicks', 'orders'],
        option_labels: {
          amount: 'Chi phí marketing thực chi (amount - VND)',
          clicks: 'Lượt click quảng cáo (clicks)',
          orders: 'Số đơn từ quảng cáo (orders)',
        },
        samples: ['12.450.000 đ', '8.920.000 đ', '15.600.000 đ (Flash Sale khung 11h00)'],
        question: 'Cột viết tắt "Phí Đẩy Top + Đồng Tài Trợ" trong sổ kế toán nội bộ có ý nghĩa gì?',
      },
      {
        column: 'Mức HT Giá',
        suggestion: 'note',
        options: ['note', 'campaign'],
        option_labels: {
          note: 'Ghi chú khoản giảm trừ (note)',
          campaign: 'Tên chương trình khuyến mãi (campaign)',
        },
        samples: ['Trợ giá 15k đơn từ 99k', 'Freeship 3km bán kính Duy Tân', 'Deal chồng Deal 20%'],
        question: 'Cột "Mức HT Giá" nên lưu vào trường chuẩn nào của bảng Chi phí marketing?',
      },
    ],
  },
  {
    recipe_id: 'rcp_bnm_csat_sla_890',
    entity: 'kpi_target',
    loaded: true,
    column_map: {
      'Nguồn (Google Maps / Grab / Zalo)': 'channel',
      'Nhóm chủ đề khen/chê': 'metric',
    },
    applies_to: [
      { file: 'KhaoSat_CSAT_Review_GoogleMaps_Grab_2026.csv', sheet: 'Feedback_890_Luot' },
    ],
    unlock_rows: 890,
    unlock_insight: {
      key: 'csat_packaging_improvement',
      text: 'Sau khi đổi sang hộp bã mía 4 ngăn + túi giữ nhiệt Kraft từ T7/2026, điểm đánh giá trung bình tăng từ 4,08 lên 4,68/5,0 (tỷ lệ phàn nàn "canh nguội / đổ sốt" giảm 84%).',
    },
    questions: [
      {
        column: 'Điểm Sao (1-5)',
        suggestion: 'actual',
        options: ['actual', 'target'],
        option_labels: {
          actual: 'Kết quả thực tế (actual)',
          target: 'Mục tiêu cam kết (target)',
        },
        samples: ['5 sao (Cơm ST25 dẻo, thịt kho mềm)', '2 sao (Trễ 22 phút giờ mưa trưa T4)', '5 sao (Hộp bã mía sạch đẹp)'],
        question: 'Xác nhận ánh xạ cột "Điểm Sao (1-5)" (độ tự tin heuristic 0.78) để chuẩn hóa 890 lượt đánh giá đa kênh:',
      },
    ],
  },
];

export function createEmptyDemoState(): DemoDataHubState {
  return {
    batchLoaded: false,
    catalog: {
      files: 0,
      data_rows: 0,
      canonical_tables: [],
      raw_tables: [],
    },
    questions: [],
    brief: {
      files: 0,
      text: '',
      insights: [],
      readiness: null,
    },
  };
}

export function createInitialDemoState(): DemoDataHubState {
  const canonicalTables: DemoCatalog['canonical_tables'] = [
    { table: 'sales_line', rows: 145340, source_tables: 10, description: 'Từng dòng bán hàng / đơn hàng (doanh thu thực tế)' },
    { table: 'customer', rows: 3966, source_tables: 2, description: 'Danh sách khách hàng B2C & đầu mối HR B2B' },
    { table: 'marketing_spend', rows: 1067, source_tables: 3, description: 'Chi phí quảng cáo & Trade Marketing thực chi' },
    { table: 'kpi_target', rows: 216, source_tables: 1, description: 'Chỉ tiêu KPI vận hành & marketing (đã tháo ma trận)' },
    { table: 'product', rows: 142, source_tables: 2, description: 'Danh mục 48 món ăn & 94 mã tồn kho NVL/bao bì' },
    { table: 'budget_plan', rows: 132, source_tables: 3, description: 'Kế hoạch ngân sách IMC (v1, v2) & dự toán OPEX' },
    { table: 'store_outlet', rows: 26, source_tables: 1, description: '2 chi nhánh, 1 bếp trung tâm & 23 tủ giữ nhiệt B2B' },
  ];

  return {
    batchLoaded: false,
    catalog: {
      files: 18,
      data_rows: 148640,
      canonical_tables: canonicalTables,
      raw_tables: INITIAL_RAW_TABLES.map(r => ({ ...r })),
    },
    questions: INITIAL_QUESTIONS.map(q => ({
      ...q,
      column_map: { ...q.column_map },
      questions: q.questions.map(item => ({ ...item })),
      applies_to: q.applies_to.map(a => ({ ...a })),
    })),
    brief: {
      files: 18,
      text: 'KHO DỮ LIỆU NỘI BỘ BẾP NHÀ MỘC: 18 file Excel/CSV, 148.640 dòng dữ liệu đã số hóa & đối soát.',
      insights: INITIAL_INSIGHTS.map(i => ({ ...i })),
      readiness: {
        score: 88,
        coverage: {
          present: ['sales_line', 'product', 'customer', 'marketing_spend', 'budget_plan', 'kpi_target', 'store_outlet'],
          missing: [],
        },
        pending_questions: 3,
        integrity_issues: 2,
        mapped_table_ratio: 0.867,
        mapping_confidence: 0.924,
        last_sales_date: '2026-11-30',
      },
    },
  };
}

export function confirmDemoRecipeState(
  prev: DemoDataHubState,
  recipeId: string,
  targetEntity: string,
): DemoDataHubState {
  const target = prev.questions.find(q => q.recipe_id === recipeId);
  if (!target) return prev;

  const remaining = prev.questions.filter(q => q.recipe_id !== recipeId);
  const resolvedEntity = targetEntity || target.entity;

  const canonical = prev.catalog.canonical_tables.map(t =>
    t.table === resolvedEntity && resolvedEntity !== 'custom'
      ? { ...t, rows: t.rows + target.unlock_rows, source_tables: t.source_tables + target.applies_to.length }
      : { ...t },
  );

  const affectedSheets = new Set(target.applies_to.map(a => `${a.file}::${a.sheet}`));
  const rawTables = prev.catalog.raw_tables.map(r =>
    affectedSheets.has(`${r.file}::${r.sheet}`) ? { ...r, entity: resolvedEntity } : { ...r },
  );

  const prevScore = prev.brief.readiness?.score ?? 88;
  const nextScore = Math.min(99, prevScore + (resolvedEntity === 'custom' ? 2 : 4));

  const existingKeys = new Set(prev.brief.insights.map(i => i.key));
  const insights =
    resolvedEntity !== 'custom' && !existingKeys.has(target.unlock_insight.key)
      ? [target.unlock_insight, ...prev.brief.insights]
      : prev.brief.insights;

  return {
    ...prev,
    questions: remaining,
    catalog: {
      ...prev.catalog,
      canonical_tables: canonical,
      raw_tables: rawTables,
    },
    brief: {
      ...prev.brief,
      insights,
      readiness: prev.brief.readiness
        ? {
            ...prev.brief.readiness,
            score: nextScore,
            pending_questions: remaining.length,
          }
        : null,
    },
  };
}

// ─── Báo cáo số hóa cho bộ 11 file gốc Bếp Nhà Mộc (khớp d:\BrandFLow\demo_data_bep_nha_moc & file ZIP tải về) ───

export const DEMO_INITIAL_UPLOAD_REPORTS: DemoFileReport[] = [
  {
    filename: '01_POS_iPOS_ChiNhanh_DuyTan_2026.xlsx',
    status: 'digitized',
    data_rows: 81612,
    tables: [
      { table_name: 'raw_ipos_duytan_h1_q1', sheet: 'ChiTiet_BanHang_DuyTan', range: 'A4:P81304', entity: 'sales_line', data_rows: 81300, issues: [] },
      { table_name: 'raw_ipos_duytan_voids', sheet: 'HuyMon_BillLoi', range: 'A3:I315', entity: 'custom', data_rows: 312, issues: [] },
    ],
  },
  {
    filename: '02_POS_iPOS_ChiNhanh_MoLao_HaDong_2026.xlsx',
    status: 'digitized',
    data_rows: 30820,
    tables: [
      { table_name: 'raw_ipos_molao_h1', sheet: 'SoChiTiet_BanHang_MoLao', range: 'A5:O30825', entity: 'sales_line', data_rows: 30820, issues: [] },
    ],
  },
  {
    filename: '03_DoiSoat_GrabFood_Merchant_BepNhaMoc_2026.csv',
    status: 'digitized',
    data_rows: 15820,
    tables: [
      {
        table_name: 'raw_grabfood_settlement_2026',
        sheet: 'GrabFood_Settlement',
        range: 'A1:N15821',
        entity: 'sales_line',
        data_rows: 15820,
        issues: [{ message: 'Dòng Tổng cộng cuối bảng lệch 45.000đ do 1 đơn hoàn tiền sau kỳ chốt — chỉ nạp dòng chi tiết' }],
      },
    ],
  },
  {
    filename: '04_DoiSoat_ShopeeFood_Partner_2026.xlsx',
    status: 'digitized',
    data_rows: 9972,
    empty_sheets: ['Sheet3_Nhap'],
    tables: [
      { table_name: 'raw_shopeefood_orders_2026', sheet: 'DonHang_HoanTat', range: 'A3:M9643', entity: 'sales_line', data_rows: 9640, issues: [] },
      { table_name: 'raw_shopeefood_inapp_ads', sheet: 'KhauTru_HoaHong_QuangCao', range: 'A3:J335', entity: 'marketing_spend', data_rows: 332, issues: [] },
    ],
  },
  {
    filename: '05_ZaloOA_MiniApp_Va_HopDong_B2B_2026.xlsx',
    status: 'digitized',
    data_rows: 7946,
    tables: [
      { table_name: 'raw_zalo_miniapp_o2o', sheet: 'DonZalo_O2O_2026', range: 'A3:P6483', entity: 'sales_line', data_rows: 6480, issues: [] },
      { table_name: 'raw_b2b_catering_lines', sheet: 'BangKe_SuatAn_Thang_B2B', range: 'B4:N1284', entity: 'sales_line', data_rows: 1280, issues: [] },
      { table_name: 'raw_b2b_vat_receivables', sheet: 'CongNo_HoaDon_VAT', range: 'B3:L189', entity: 'custom', data_rows: 186, issues: [] },
    ],
  },
  {
    filename: '06_DanhMuc_48Mon_Va_TonKho_BepTrungTam_v4.xlsx',
    status: 'digitized',
    data_rows: 327,
    tables: [
      { table_name: 'raw_menu_sku_master', sheet: 'Menu_SKU_Active', range: 'A3:K51', entity: 'product', data_rows: 48, issues: [] },
      { table_name: 'raw_central_kitchen_inventory', sheet: 'TonKho_NVL_BaoBi_BaMia', range: 'A4:I98', entity: 'product', data_rows: 94, issues: [] },
    ],
  },
  {
    filename: '07_CRM_KhachHang_Zalo_Va_HR_B2B_2026.xlsx',
    status: 'digitized',
    data_rows: 3966,
    tables: [
      { table_name: 'raw_crm_b2c_merged', sheet: 'KhachHang_CaNhan_B2C', range: 'A2:J3842', entity: 'customer', data_rows: 3840, issues: [] },
      { table_name: 'raw_crm_b2b_hr_leads', sheet: 'KhachHang_ToChuc_HR_B2B', range: 'A3:K129', entity: 'customer', data_rows: 126, issues: [] },
    ],
  },
  {
    filename: '08_ChiPhi_Marketing_DaKenh_Va_2PhienBan_NganSach.xlsx',
    status: 'digitized',
    data_rows: 867,
    tables: [
      { table_name: 'raw_ads_meta_tiktok_google', sheet: 'Meta_TikTok_KOC_Sampling', range: 'A3:L738', entity: 'marketing_spend', data_rows: 735, issues: [] },
      { table_name: 'raw_budget_imc_350m_approved', sheet: 'NganSach_v2_Approved_350Tr', range: 'B4:M38', entity: 'budget_plan', data_rows: 34, issues: [] },
      {
        table_name: 'raw_budget_cmo_draft_480m_v1',
        sheet: 'Draft_480Tr_TruocPhanBien_v1',
        range: 'B3:K29',
        entity: 'budget_plan',
        data_rows: 26,
        issues: [{ message: 'Phát hiện phiên bản ngân sách khác (v1 Draft 480tr) — tự động tách theo _source_table, không cộng gộp' }],
      },
    ],
  },
  {
    filename: '09_KPI_MaTran_11Thang_Va_HeThong_DiemBan.xlsx',
    status: 'digitized',
    data_rows: 407,
    tables: [
      { table_name: 'raw_kpi_matrix_unpivoted', sheet: 'KPI_VanHanh_Marketing_T1_T12', range: 'A3:P24', entity: 'kpi_target', data_rows: 216, issues: [] },
      { table_name: 'raw_outlets_dropoff_points', sheet: 'ChiNhanh_Va_23TuGiuNhiet_B2B', range: 'A3:H29', entity: 'store_outlet', data_rows: 26, issues: [] },
    ],
  },
  {
    filename: '10_SoKeToan_CKSan_VietTat_HitlDemo.xlsx',
    status: 'digitized',
    data_rows: 420,
    tables: [
      { table_name: 'raw_accounting_platform_fee_pending', sheet: 'TongHop_CK_San_T7_T11', range: 'A3:I423', entity: 'custom', data_rows: 420, issues: [] },
    ],
  },
  {
    filename: '11_POS_iPOS_ChiNhanh_DuyTan_2026_BanSaoKeToan.xlsx',
    status: 'duplicate',
    error: 'Trùng mã băm SHA-256 với 01_POS_iPOS_ChiNhanh_DuyTan_2026.xlsx — tự động chặn nạp trùng doanh thu',
  },
];

function matchPresetReport(file: File, idx: number): DemoFileReport {
  const lower = file.name.toLowerCase();
  if (lower.includes('bansao') || lower.includes('copy') || lower.includes('duplicate')) {
    return {
      filename: file.name,
      status: 'duplicate',
      error: 'Trùng mã băm SHA-256 với file gốc trong cùng lượt tải lên — tự động chặn nạp trùng doanh thu',
    };
  }
  const preset = DEMO_INITIAL_UPLOAD_REPORTS.find(
    p => p.status === 'digitized' && lower.includes(p.filename.slice(3, 16).toLowerCase()),
  );
  if (preset) {
    return { ...preset, filename: file.name };
  }
  const entity =
    lower.includes('ads') || lower.includes('mkt') || lower.includes('chiphi') || lower.includes('marketing')
      ? 'marketing_spend'
      : lower.includes('khach') || lower.includes('crm') || lower.includes('cus')
      ? 'customer'
      : lower.includes('kho') || lower.includes('menu') || lower.includes('danhmuc') || lower.includes('sp')
      ? 'product'
      : lower.includes('ngansach') || lower.includes('ngan_sach') || lower.includes('budget')
      ? 'budget_plan'
      : lower.includes('kpi') || lower.includes('matran')
      ? 'kpi_target'
      : lower.includes('diemban') || lower.includes('outlet')
      ? 'store_outlet'
      : 'sales_line';
  const rows = 640 + ((file.size + idx * 317) % 3200);
  return {
    filename: file.name,
    status: 'digitized',
    data_rows: rows,
    tables: [
      {
        table_name: `raw_upload_demo_${Date.now()}_${idx}`,
        sheet: lower.endsWith('.csv') ? 'CSV_Data' : 'DuLieu_Chinh',
        range: `A2:M${rows + 2}`,
        entity,
        data_rows: rows,
        issues: [],
      },
    ],
  };
}

// ─── Mô phỏng thả lô 6 file Excel mới trực tiếp trên sân khấu (Live Demo Ingest) ───

export const DEMO_SAMPLE_UPLOAD_REPORTS: DemoFileReport[] = [
  {
    filename: 'POS_iPOS_DuyTan_Tuan1_T12_2026.xlsx',
    status: 'digitized',
    data_rows: 4180,
    tables: [
      {
        table_name: 'raw_ipos_duytan_w1_t12',
        sheet: 'ChiTiet_BanHang_T12',
        range: 'A4:P4184',
        entity: 'sales_line',
        data_rows: 4180,
        issues: [],
      },
    ],
  },
  {
    filename: 'DoiSoat_GrabFood_Merchant_Ky1_T12_2026.csv',
    status: 'digitized',
    data_rows: 1420,
    tables: [
      {
        table_name: 'raw_grab_w1_t12',
        sheet: 'GrabFood_Settlement',
        range: 'A1:N1421',
        entity: 'sales_line',
        data_rows: 1420,
        issues: [{ message: 'Dòng Tổng cộng ô I1422 lệch 45.000đ do 1 đơn hoàn tiền sau đối soát' }],
      },
    ],
  },
  {
    filename: 'BangKe_SuatAn_B2B_Techcombank_CMC_T12.xlsx',
    status: 'digitized',
    data_rows: 360,
    empty_sheets: ['Sheet2_Nhap'],
    tables: [
      {
        table_name: 'raw_b2b_t12_w1',
        sheet: 'SuatAn_DinhKy_T12',
        range: 'B4:N364',
        entity: 'sales_line',
        data_rows: 360,
        issues: [],
      },
    ],
  },
  {
    filename: 'POS_iPOS_DuyTan_Tuan1_T12_2026_BanSaoKeToan.xlsx',
    status: 'duplicate',
    error: 'Trùng mã băm SHA-256 với POS_iPOS_DuyTan_Tuan1_T12_2026.xlsx — tự động chặn nạp trùng doanh thu',
  },
  {
    filename: 'TonKho_GaoST25_HopBaMia_BepTrungTam_T12.xlsx',
    status: 'digitized',
    data_rows: 96,
    tables: [
      {
        table_name: 'raw_inv_t12',
        sheet: 'KiemKe_KhoMyDinh',
        range: 'A3:I99',
        entity: 'product',
        data_rows: 96,
        issues: [],
      },
    ],
  },
  {
    filename: 'BaoCao_Ads_ZaloZNS_TikTok_Tuan1_T12.xlsx',
    status: 'digitized',
    data_rows: 124,
    tables: [
      {
        table_name: 'raw_ads_w1_t12',
        sheet: 'ChiPhi_Ads_T12',
        range: 'A3:L127',
        entity: 'marketing_spend',
        data_rows: 124,
        issues: [],
      },
    ],
  },
];

export function applyDemoBatchUpload(
  prev: DemoDataHubState,
  customFiles?: File[],
): { nextState: DemoDataHubState; reports: DemoFileReport[] } {
  // Lần nạp đầu tiên từ kho trống (0 file) → mở khóa trọn bộ kho dữ liệu chuẩn Bếp Nhà Mộc
  if (prev.brief.files === 0) {
    const initialReports =
      customFiles && customFiles.length > 0
        ? customFiles.map((f, idx) => matchPresetReport(f, idx))
        : DEMO_INITIAL_UPLOAD_REPORTS;
    return {
      reports: initialReports,
      nextState: createInitialDemoState(),
    };
  }

  if (customFiles && customFiles.length > 0) {
    let addedRows = 0;
    const newRawTables: DemoCatalog['raw_tables'] = [];
    const reports: DemoFileReport[] = customFiles.map((f, idx) => {
      const lower = f.name.toLowerCase();
      const entity =
        lower.includes('ads') || lower.includes('mkt') || lower.includes('marketing')
          ? 'marketing_spend'
          : lower.includes('khach') || lower.includes('crm') || lower.includes('cus')
          ? 'customer'
          : lower.includes('kho') || lower.includes('menu') || lower.includes('sp')
          ? 'product'
          : lower.includes('ngan_sach') || lower.includes('budget')
          ? 'budget_plan'
          : 'sales_line';
      const rows = 480 + ((f.size + idx * 317) % 2400);
      addedRows += rows;
      const tblName = `raw_upload_demo_${Date.now()}_${idx}`;
      newRawTables.push({
        table: tblName,
        file: f.name,
        sheet: lower.endsWith('.csv') ? 'CSV_Data' : 'DuLieu_Chinh',
        range: `A2:M${rows + 2}`,
        entity,
        rows,
      });
      return {
        filename: f.name,
        status: 'digitized',
        data_rows: rows,
        tables: [
          {
            table_name: tblName,
            sheet: lower.endsWith('.csv') ? 'CSV_Data' : 'DuLieu_Chinh',
            range: `A2:M${rows + 2}`,
            entity,
            data_rows: rows,
            issues: [],
          },
        ],
      };
    });

    const canonical = prev.catalog.canonical_tables.map(t => {
      const matching = reports.flatMap(r => r.tables || []).filter(tb => tb.entity === t.table);
      if (!matching.length) return t;
      return {
        ...t,
        rows: t.rows + matching.reduce((s, m) => s + m.data_rows, 0),
        source_tables: t.source_tables + matching.length,
      };
    });

    return {
      reports,
      nextState: {
        ...prev,
        catalog: {
          files: prev.catalog.files + reports.length,
          data_rows: prev.catalog.data_rows + addedRows,
          canonical_tables: canonical,
          raw_tables: [...newRawTables, ...prev.catalog.raw_tables],
        },
        brief: {
          ...prev.brief,
          files: prev.brief.files + reports.length,
          readiness: prev.brief.readiness
            ? {
                ...prev.brief.readiness,
                score: Math.min(99, prev.brief.readiness.score + 2),
                last_sales_date: '2026-12-03',
              }
            : null,
        },
      },
    };
  }

  if (prev.batchLoaded) {
    return { nextState: prev, reports: DEMO_SAMPLE_UPLOAD_REPORTS };
  }

  const digitizedReports = DEMO_SAMPLE_UPLOAD_REPORTS.filter(r => r.status === 'digitized');
  const addedRows = digitizedReports.reduce((s, r) => s + (r.data_rows || 0), 0); // 6,180 rows
  const addedRaw: DemoCatalog['raw_tables'] = digitizedReports.flatMap(r =>
    (r.tables || []).map(t => ({
      table: t.table_name,
      file: r.filename,
      sheet: t.sheet,
      range: t.range,
      entity: t.entity,
      rows: t.data_rows,
      has_issue: t.issues.length > 0,
    })),
  );

  const canonical = prev.catalog.canonical_tables.map(t => {
    if (t.table === 'sales_line') return { ...t, rows: t.rows + 5960, source_tables: t.source_tables + 3 };
    if (t.table === 'product') return { ...t, rows: t.rows + 96, source_tables: t.source_tables + 1 };
    if (t.table === 'marketing_spend') return { ...t, rows: t.rows + 124, source_tables: t.source_tables + 1 };
    return t;
  });

  const newInsight = {
    key: 'dec_w1_live_sync',
    text: 'Cập nhật mới nhất tuần 1 T12/2026 (+5.960 dòng bán hàng): Doanh thu tuần đầu tháng 12 đạt 518,4 triệu VNĐ (tốc độ run-rate ước đạt 2,15 tỷ/tháng); tự động chặn 1 file kế toán tải trùng SHA-256.',
  };

  return {
    reports: DEMO_SAMPLE_UPLOAD_REPORTS,
    nextState: {
      ...prev,
      batchLoaded: true,
      catalog: {
        files: prev.catalog.files + digitizedReports.length,
        data_rows: prev.catalog.data_rows + addedRows,
        canonical_tables: canonical,
        raw_tables: [...addedRaw, ...prev.catalog.raw_tables],
      },
      brief: {
        ...prev.brief,
        files: prev.brief.files + digitizedReports.length,
        insights: [newInsight, ...prev.brief.insights],
        readiness: prev.brief.readiness
          ? {
              ...prev.brief.readiness,
              score: Math.min(99, prev.brief.readiness.score + 3),
              last_sales_date: '2026-12-03',
            }
          : null,
      },
    },
  };
}

// ─── Xem chi tiết cấu trúc, công thức Excel & dòng mẫu của từng bảng (Table Preview) ───

export function getDemoTablePreview(
  tableName: string,
  state: DemoDataHubState,
): DemoTablePreview {
  const presets: Record<string, DemoTablePreview> = {
    sales_line: {
      table: 'sales_line',
      kind: 'canonical',
      title: 'Bảng chuẩn: Bán hàng (sales_line)',
      subtitle: 'Hợp nhất tự động từ 10 bảng nguồn iPOS 2 chi nhánh, đối soát GrabFood/ShopeeFood, Zalo Mini App & Hợp đồng B2B',
      rows: state.catalog.canonical_tables.find(t => t.table === 'sales_line')?.rows ?? 145340,
      formulas: [
        'Tự động loại bỏ 48 dòng "Tổng cộng / Subtotal" để chống nhân đôi doanh thu',
        'Chuẩn hóa SĐT khách (+84 / 84 / dấu chấm → 09xxxxxxxx) để nối định danh xuyên kênh App ↔ Zalo',
      ],
      columns: [
        { name: 'date', type: 'date', description: 'Ngày chứng từ / hóa đơn' },
        { name: 'order_id', type: 'text', description: 'Mã hóa đơn chuẩn' },
        { name: 'product_name', type: 'text', description: 'Tên món ăn chuẩn hóa' },
        { name: 'quantity', type: 'number', description: 'Số phần / suất' },
        { name: 'revenue', type: 'number', description: 'Doanh thu thực thu (VND)' },
        { name: 'channel', type: 'text', description: 'Kênh bán' },
        { name: 'store', type: 'text', description: 'Chi nhánh / Bếp xuất' },
        { name: '_file', type: 'text', description: 'File Excel nguồn (Lineage)' },
        { name: '_source_row', type: 'number', description: 'Dòng Excel gốc' },
      ],
      sample: [
        {
          date: '2026-11-30',
          order_id: 'ZLO-261130-0194',
          product_name: 'Combo Chữa Lành Trưa VP (Thịt Kho Niêu + Trà Gạo Lứt)',
          quantity: 8,
          revenue: 584000,
          channel: 'Zalo Mini App (O2O)',
          store: 'CN1 - 38 Duy Tân',
          _file: 'ZaloOA_MiniApp_DonTrucTiep_VIP_2026.xlsx',
          _source_row: 6412,
        },
        {
          date: '2026-11-30',
          order_id: 'B2B-CMC-2611-28',
          product_name: 'Gói Cơm Tháng B2B Mindful Bento (Hộp Bã Mía 4 Ngăn)',
          quantity: 65,
          revenue: 3770000,
          channel: 'B2B Corporate Catering',
          store: 'Bếp Trung Tâm Mỹ Đình',
          _file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx',
          _source_row: 1274,
        },
        {
          date: '2026-11-29',
          order_id: 'HD-DT-261129-0842',
          product_name: 'Mâm Cơm Đoàn Viên Nhà Gỗ (Set 4 Người)',
          quantity: 2,
          revenue: 840000,
          channel: 'Tại quán (Dine-in Nhà Gỗ)',
          store: 'CN1 - 38 Duy Tân',
          _file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx',
          _source_row: 17588,
        },
        {
          date: '2026-11-29',
          order_id: 'GF-884920174',
          product_name: 'Cơm Cá Bống Sông Kho Tiêu Xanh Niêu Đất',
          quantity: 2,
          revenue: 112500,
          channel: 'GrabFood',
          store: 'CN2 - 112 Vũ Trọng Khánh',
          _file: 'DoiSoat_GrabFood_Merchant_BepNhaMoc_2026.csv',
          _source_row: 15790,
        },
        {
          date: '2026-11-28',
          order_id: 'SPF-261128-9921',
          product_name: 'Cơm Niêu Thịt Kho Rệu Trứng Cút (Signature ST25)',
          quantity: 3,
          revenue: 165600,
          channel: 'ShopeeFood',
          store: 'CN1 - 38 Duy Tân',
          _file: 'DoiSoat_ShopeeFood_Partner_2026.xlsx',
          _source_row: 9614,
        },
      ],
    },
    product: {
      table: 'product',
      kind: 'canonical',
      title: 'Bảng chuẩn: Sản phẩm & Tồn kho NVL (product)',
      subtitle: '48 SKU thực đơn chuẩn hóa + 94 mã nguyên liệu VietGAP, gạo ST25 & bao bì hộp bã mía tại Bếp Trung Tâm',
      rows: state.catalog.canonical_tables.find(t => t.table === 'product')?.rows ?? 142,
      columns: [
        { name: 'sku', type: 'text', description: 'Mã SKU / NVL' },
        { name: 'product_name', type: 'text', description: 'Tên món / Nguyên vật liệu' },
        { name: 'category', type: 'text', description: 'Nhóm danh mục' },
        { name: 'unit', type: 'text', description: 'Đơn vị tính' },
        { name: 'unit_price', type: 'number', description: 'Giá bán niêm yết (VND)' },
        { name: 'unit_cost', type: 'number', description: 'Giá vốn định mức / Giá nhập (VND)' },
        { name: 'stock_qty', type: 'number', description: 'Tồn kho khả dụng' },
      ],
      sample: [
        { sku: 'BNM-SIG-01', product_name: 'Cơm Niêu Thịt Kho Rệu Trứng Cút (Signature ST25)', category: 'Món Signature Niêu Đất', unit: 'Phần', unit_price: 69000, unit_cost: 22500, stock_qty: 420 },
        { sku: 'BNM-SIG-02', product_name: 'Cơm Cá Bống Sông Kho Tiêu Xanh Niêu Đất', category: 'Món Signature Niêu Đất', unit: 'Phần', unit_price: 75000, unit_cost: 25800, stock_qty: 280 },
        { sku: 'BNM-CMB-01', product_name: 'Combo Chữa Lành Trưa VP (Món chính + Canh + Trà Detox)', category: 'Combo Văn Phòng', unit: 'Set', unit_price: 79000, unit_cost: 26200, stock_qty: 350 },
        { sku: 'BNM-B2B-01', product_name: 'Gói Cơm Tháng B2B Mindful Bento (Hộp Bã Mía 4 Ngăn)', category: 'Suất Ăn Doanh Nghiệp B2B', unit: 'Suất', unit_price: 58000, unit_cost: 20300, stock_qty: 1200 },
        { sku: 'NVL-GAO-ST25', product_name: 'Gạo Ông Cua ST25 Sóc Trăng Chính Ngạch (Bao 25kg)', category: 'Nguyên liệu khô', unit: 'Kg', unit_price: null, unit_cost: 34500, stock_qty: 1850 },
        { sku: 'BB-BAMIA-4N', product_name: 'Hộp Bã Mía Sinh Học 4 Ngăn Chịu Nhiệt Lò Vi Sóng + Đai Kraft', category: 'Bao bì Xanh ESG', unit: 'Bộ', unit_price: null, unit_cost: 3850, stock_qty: 14600 },
      ],
    },
    customer: {
      table: 'customer',
      kind: 'canonical',
      title: 'Bảng chuẩn: Khách hàng B2C & Đầu mối HR B2B (customer)',
      subtitle: 'Hợp nhất từ CRM iPOS, thành viên Zalo Mini App "Hạt Gạo" và danh sách Admin/HR 126 doanh nghiệp Hà Nội',
      rows: 3966,
      columns: [
        { name: 'customer_name', type: 'text', description: 'Khách hàng / Doanh nghiệp' },
        { name: 'phone', type: 'text', description: 'SĐT chuẩn hóa' },
        { name: 'province', type: 'text', description: 'Khu vực / Tòa nhà' },
        { name: 'segment', type: 'text', description: 'Hạng thẻ / Phân khúc' },
        { name: 'first_purchase_date', type: 'date', description: 'Ngày mua đầu' },
        { name: 'total_spent', type: 'number', description: 'Tổng chi tiêu lũy kế (VND)' },
      ],
      sample: [
        { customer_name: 'Khối Công nghệ — CMC Tower (Chị Nguyễn Thu Mai - HRBP)', phone: '0904812xxx', province: 'Duy Tân, Cầu Giấy', segment: 'B2B Hợp Đồng Kim Cương (65 suất/ngày)', first_purchase_date: '2026-07-15', total_spent: 286400000 },
        { customer_name: 'FPT Software Cụm Cầu Giấy (Anh Trần Quốc Bảo - Admin)', phone: '0983521xxx', province: 'Phạm Văn Bạch, Cầu Giấy', segment: 'B2B Hợp Đồng Vàng (55 suất/ngày)', first_purchase_date: '2026-08-01', total_spent: 238700000 },
        { customer_name: 'Ngân hàng Techcombank CN Hoàng Quốc Việt (Chị Lê Lan)', phone: '0912668xxx', province: 'Cầu Giấy, Hà Nội', segment: 'B2B Hợp Đồng Vàng (42 suất/ngày)', first_purchase_date: '2026-08-12', total_spent: 184200000 },
        { customer_name: 'Chị Vũ Ngọc Thảo (Trưởng nhóm Marketing — Tòa Việt Á)', phone: '0976419xxx', province: 'Duy Tân, Cầu Giấy', segment: 'Tri Kỷ Mộc (Zalo VIP · 46 đơn nhóm)', first_purchase_date: '2026-03-04', total_spent: 19850000 },
        { customer_name: 'Gia đình Anh Hoàng Minh Tuấn', phone: '0936108xxx', province: 'KĐT Mỗ Lao, Hà Đông', segment: 'Thẻ Vàng Đoàn Viên (Cuối tuần)', first_purchase_date: '2026-02-18', total_spent: 14620000 },
      ],
    },
    budget_plan: {
      table: 'budget_plan',
      kind: 'canonical',
      title: 'Bảng chuẩn: Kế hoạch Ngân sách & OPEX (budget_plan)',
      subtitle: 'Giữ nguyên dấu vết _source_table để phân biệt Bản nháp CMO v1 (480tr) và Bản HĐQT phê duyệt v2 (350tr)',
      rows: 132,
      issues: [
        'Cảnh báo phiên bản: Phát hiện 2 bảng kế hoạch chiến dịch Q3-Q4 (Draft 480tr vs Approved 350tr) — hệ thống tự động nhóm theo _source_table, không cộng gộp sai.',
      ],
      columns: [
        { name: 'period', type: 'period', description: 'Kỳ ngân sách' },
        { name: 'category', type: 'text', description: 'Hạng mục lớn' },
        { name: 'line_item', type: 'text', description: 'Chi tiết hoạt động' },
        { name: 'planned_amount', type: 'number', description: 'Ngân sách kế hoạch (VND)' },
        { name: 'actual_amount', type: 'number', description: 'Thực chi (VND)' },
        { name: '_source_table', type: 'text', description: 'Phiên bản bảng nguồn' },
      ],
      sample: [
        { period: '2026-Q3', category: 'GĐ1: Nhen Lửa (Rebranding)', line_item: 'Sản xuất Cinematic Brand Film "Hương Vị Chữa Lành" (In-house tối ưu)', planned_amount: 50000000, actual_amount: 48500000, _source_table: 'raw_budget_imc_350m_approved' },
        { period: '2026-Q3', category: 'GĐ1: Nhen Lửa (Rebranding)', line_item: 'Đồng bộ Nhận diện & Khuôn Hộp Bã Mía 4 Ngăn + Đai Giấy Kraft', planned_amount: 45000000, actual_amount: 44800000, _source_table: 'raw_budget_imc_350m_approved' },
        { period: '2026-Q3', category: 'GĐ2: Bùng Vị (Traffic)', line_item: 'Chiến dịch "Taste the Memories" với 30 Micro-KOCs TikTok/Reels ASMR', planned_amount: 100000000, actual_amount: 96500000, _source_table: 'raw_budget_imc_350m_approved' },
        { period: '2026-Q4', category: 'GĐ2: Bùng Vị (Booking)', line_item: 'Performance Ads Đặt Bàn Nhà Gỗ & Phân Phối Video Hero', planned_amount: 90000000, actual_amount: 84200000, _source_table: 'raw_budget_imc_350m_approved' },
        { period: '2026-Q4', category: 'GĐ3: Giữ Lửa (O2O & B2B)', line_item: 'Xây dựng Zalo Mini App Tích Điểm "Hạt Gạo" & 450 Suất Sampling HR B2B', planned_amount: 65000000, actual_amount: 61800000, _source_table: 'raw_budget_imc_350m_approved' },
        { period: '2026-Q3', category: '[BẢN NHÁP CŨ BỊ CFO BÁC]', line_item: 'Thuê Production House ngoài quay TVC 80tr + Chạy Broad Facebook Ads 140tr', planned_amount: 220000000, actual_amount: 0, _source_table: 'raw_budget_cmo_draft_480m_v1' },
      ],
    },
    marketing_spend: {
      table: 'marketing_spend',
      kind: 'canonical',
      title: 'Bảng chuẩn: Chi phí Marketing thực tế (marketing_spend)',
      subtitle: '1.067 dòng nhật ký chi tiêu quảng cáo Meta, TikTok, Google Maps, nội sàn ShopeeFood/GrabFood, KOCs & B2B Sampling',
      rows: state.catalog.canonical_tables.find(t => t.table === 'marketing_spend')?.rows ?? 1067,
      columns: [
        { name: 'date', type: 'date', description: 'Ngày phát sinh' },
        { name: 'channel', type: 'text', description: 'Kênh quảng cáo' },
        { name: 'campaign', type: 'text', description: 'Tên chiến dịch' },
        { name: 'amount', type: 'number', description: 'Số tiền thực chi (VND)' },
        { name: 'impressions', type: 'number', description: 'Hiển thị / Views' },
        { name: 'leads', type: 'number', description: 'Lead HR / Tin nhắn Zalo' },
        { name: 'orders', type: 'number', description: 'Đơn / Booking chuyển đổi' },
      ],
      sample: [
        { date: '2026-06-18', channel: 'Facebook Broad Ads (Cũ)', campaign: 'FB_Broad_HaNoi_18_55_ComTrua_Q2', amount: 28500000, impressions: 412000, leads: 195, orders: 148 },
        { date: '2026-08-14', channel: 'TikTok & IG Micro-KOCs', campaign: 'KOC_ASMR_MoHopBaMia_ThitKhoNieu_Batch2', amount: 34000000, impressions: 1480000, leads: 1120, orders: 940 },
        { date: '2026-09-08', channel: 'B2B Direct Sampling', campaign: 'Sampling_10SuatVIP_HR_CumDuyTan_Keangnam', amount: 18500000, impressions: 62, leads: 38, orders: 9 },
        { date: '2026-10-22', channel: 'Zalo ZNS & Mini App', campaign: 'ZNS_NhacDoiQuaHatGao_KhachCu30Ngay', amount: 4200000, impressions: 3420, leads: 1290, orders: 865 },
        { date: '2026-11-15', channel: 'Meta Reels Booking', campaign: 'Reels_MamComDoanVien_NhaGoCo_BanKinh4km', amount: 14800000, impressions: 385000, leads: 540, orders: 392 },
      ],
    },
    kpi_target: {
      table: 'kpi_target',
      kind: 'canonical',
      title: 'Bảng chuẩn: Chỉ tiêu KPI Ban Giám đốc (kpi_target)',
      subtitle: 'Tự động xoay dọc (unpivot) từ bảng ma trận 12 cột tháng của HĐQT Bếp Nhà Mộc',
      rows: state.catalog.canonical_tables.find(t => t.table === 'kpi_target')?.rows ?? 216,
      columns: [
        { name: 'period', type: 'period', description: 'Kỳ đo lường' },
        { name: 'metric', type: 'text', description: 'Chỉ số KPI' },
        { name: 'channel', type: 'text', description: 'Kênh / Chi nhánh' },
        { name: 'target', type: 'number', description: 'Mục tiêu' },
        { name: 'actual', type: 'number', description: 'Thực tế đạt' },
        { name: 'unit', type: 'text', description: 'Đơn vị' },
      ],
      sample: [
        { period: '2026-11', metric: 'Tỷ trọng doanh thu Kênh Tự Chủ (Zalo + B2B + Dine-in)', channel: 'Toàn hệ thống', target: 50, actual: 54, unit: '%' },
        { period: '2026-11', metric: 'Tỷ lệ khách mua lại trong 30 ngày (Retention)', channel: 'Zalo Mini App', target: 35, actual: 41.8, unit: '%' },
        { period: '2026-11', metric: 'Tỷ lệ giá vốn thực phẩm (Food Cost / Net Rev)', channel: 'Bếp Trung Tâm Mỹ Đình', target: 35, actual: 33.8, unit: '%' },
        { period: '2026-11', metric: 'Thời gian ra món giờ cao điểm trưa (TAT)', channel: 'CN1 - 38 Duy Tân', target: 3.5, actual: 3.2, unit: 'phút/đơn' },
        { period: '2026-11', metric: 'Điểm đánh giá trung bình Google Maps', channel: '2 Chi nhánh', target: 4.6, actual: 4.68, unit: 'sao' },
      ],
    },
    store_outlet: {
      table: 'store_outlet',
      kind: 'canonical',
      title: 'Bảng chuẩn: Điểm bán & Tủ giữ nhiệt B2B (store_outlet)',
      subtitle: '2 nhà hàng vật lý, 1 Bếp Trung Tâm và 23 sảnh tòa nhà đặt tủ giữ nhiệt giao cơm trưa cố định',
      rows: 26,
      columns: [
        { name: 'store_name', type: 'text', description: 'Tên chi nhánh / Điểm giao B2B' },
        { name: 'store_type', type: 'text', description: 'Mô hình vận hành' },
        { name: 'region', type: 'text', description: 'Quận / Khu vực' },
        { name: 'province', type: 'text', description: 'Thành phố' },
        { name: 'outlet_count', type: 'number', description: 'Số điểm / Tủ nóng' },
      ],
      sample: [
        { store_name: 'Bếp Nhà Mộc CN1 — 38 Duy Tân (Nhà Gỗ Cổ 120 chỗ)', store_type: 'Flagship Dine-in + Delivery Hub', region: 'Cầu Giấy', province: 'Hà Nội', outlet_count: 1 },
        { store_name: 'Bếp Nhà Mộc CN2 — 112 Vũ Trọng Khánh (Mỗ Lao)', store_type: 'Casual Dining Gia Đình + Bếp Giao Hàng', region: 'Hà Đông', province: 'Hà Nội', outlet_count: 1 },
        { store_name: 'Bếp Trung Tâm & Kho Lạnh VietGAP Mỹ Đình', store_type: 'Central Kitchen (Sơ chế & B2B Catering)', region: 'Nam Từ Liêm', province: 'Hà Nội', outlet_count: 1 },
        { store_name: 'Điểm Drop-off B2B Tòa CMC Tower & Việt Á Tower', store_type: 'Tủ Giữ Nhiệt Văn Phòng (11h15 cố định)', region: 'Cầu Giấy', province: 'Hà Nội', outlet_count: 4 },
        { store_name: 'Điểm Drop-off B2B FPT Tower Phạm Văn Bạch & Keangnam', store_type: 'Tủ Giữ Nhiệt Văn Phòng (11h20 cố định)', region: 'Cầu Giấy - Nam Từ Liêm', province: 'Hà Nội', outlet_count: 5 },
      ],
    },
  };

  if (presets[tableName]) return presets[tableName];

  const raw = state.catalog.raw_tables.find(r => r.table === tableName);
  const cols = (raw?.columns || ['Cột A', 'Cột B', 'Cột C', 'Giá trị']).map(c => ({
    name: c,
    original: c,
    type: 'raw_cell',
    description: 'Cột gốc trích xuất từ sheet Excel',
  }));

  return {
    table: tableName,
    kind: 'raw',
    title: `Bảng nguồn thô: ${raw?.file || tableName}`,
    subtitle: `Sheet "${raw?.sheet || 'Sheet1'}" · Vùng ô ${raw?.range || 'A1:M100'} · Ánh xạ vào: ${raw?.entity || 'custom'}`,
    rows: raw?.rows || 100,
    file: raw?.file,
    sheet: raw?.sheet,
    range: raw?.range,
    formulas: [
      'Giữ nguyên số thứ tự dòng Excel (_row) và phân loại dòng (data | group | subtotal) để truy vết từng con số',
    ],
    issues: raw?.has_issue
      ? ['Phát hiện dòng Tổng cộng ở cuối bảng lệch nhẹ so với tổng chi tiết — hệ thống đã gắn cờ kiểm toán và chỉ nạp các dòng data.']
      : undefined,
    columns: cols,
    sample: [
      Object.fromEntries(cols.slice(0, 6).map((c, idx) => [c.name, idx === 0 ? '2026-11-28' : idx === 1 ? 'BNM-REF-001' : idx === cols.slice(0, 6).length - 1 ? '1.450.000' : 'Bếp Nhà Mộc — Dữ liệu gốc đã chuẩn hóa'])),
      Object.fromEntries(cols.slice(0, 6).map((c, idx) => [c.name, idx === 0 ? '2026-11-29' : idx === 1 ? 'BNM-REF-002' : idx === cols.slice(0, 6).length - 1 ? '2.890.000' : 'CN1 38 Duy Tân — Đối soát tự động'])),
      Object.fromEntries(cols.slice(0, 6).map((c, idx) => [c.name, idx === 0 ? '2026-11-30' : idx === 1 ? 'BNM-REF-003' : idx === cols.slice(0, 6).length - 1 ? '3.770.000' : 'Hợp đồng B2B Mindful Bento'])),
    ],
  };
}

// ─── Bộ giải đáp truy vấn SQL thông minh cho Bếp Nhà Mộc (Business Analyst Agent #0) ───

function norm(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function answerDemoQuestion(rawQuestion: string): DemoAskResult {
  const q = norm(rawQuestion);

  // 1) Ngân sách / Phiên bản kế hoạch / 350tr vs 480tr
  if (q.includes('ngan sach') || q.includes('budget') || q.includes('350') || q.includes('480') || q.includes('ke hoach')) {
    return {
      status: 'ok',
      answer:
        'Kho dữ liệu hiện lưu 3 bảng ngân sách độc lập và được tách riêng theo _source_table để không cộng trùng các phiên bản:\n' +
        '1. Bản chiến dịch đã duyệt (NganSach_ChienDich_Q3_Q4 — v2): Tổng dự trù 350,0 triệu VNĐ / 34 hạng mục, đã giải ngân 335,8 triệu VNĐ (95,9% kế hoạch), tiết kiệm 14,2 triệu VNĐ.\n' +
        '2. Bản nháp ban đầu của CMO (Draft_480Tr_TruocPhanBien — v1): 480,0 triệu VNĐ / 26 hạng mục (đã bị CFO bác khoản TVC 80tr & Facebook Broad Ads 140tr, thực chi = 0đ).\n' +
        '3. Dự toán OPEX vận hành 2 chi nhánh & Bếp Trung Tâm năm 2026: Dự trù 2,64 tỷ VNĐ, thực chi 11 tháng là 2,39 tỷ VNĐ (kiểm soát tốt trong ngưỡng 15,4% doanh thu).',
      data: [
        {
          phien_ban_bang: 'NganSach_ChienDich_Q3_Q4 (v2 HĐQT Duyệt)',
          file_nguon: 'KeHoach_NganSach_IMC_Rebranding_350Tr_v2_Approved.xlsx',
          so_hang_muc: 34,
          ngan_sach_ke_hoach_vnd: 350000000,
          thuc_chi_vnd: 335800000,
          ty_le_giai_ngan: '95.9%',
          trang_thai: 'Đang thực thi hiệu quả',
        },
        {
          phien_ban_bang: 'Draft_480Tr_TruocPhanBien (v1 Nháp CMO)',
          file_nguon: 'KeHoach_NganSach_BanDau_CMO_Draft_v1.xlsx',
          so_hang_muc: 26,
          ngan_sach_ke_hoach_vnd: 480000000,
          thuc_chi_vnd: 0,
          ty_le_giai_ngan: '0.0%',
          trang_thai: 'Lưu trữ đối chiếu (Không cộng gộp)',
        },
        {
          phien_ban_bang: 'DuToan_OPEX_2ChiNhanh_2026 (Định phí & Biến phí)',
          file_nguon: 'KeHoach_NganSach_IMC_Rebranding_350Tr_v2_Approved.xlsx',
          so_hang_muc: 72,
          ngan_sach_ke_hoach_vnd: 2640000000,
          thuc_chi_vnd: 2394000000,
          ty_le_giai_ngan: '90.7%',
          trang_thai: 'Đúng định mức 11/12 tháng',
        },
      ],
      sql: `SELECT b._source_table,
       ANY_VALUE(m.sheet) AS sheet_name,
       ANY_VALUE(b._file) AS source_file,
       COUNT(DISTINCT b._source_row) AS line_items,
       SUM(b.planned_amount) AS planned_vnd,
       SUM(COALESCE(b.actual_amount, 0)) AS actual_vnd
FROM budget_plan b
LEFT JOIN _tables m ON m.table_name = b._source_table
GROUP BY b._source_table
ORDER BY planned_vnd DESC
LIMIT 20`,
      lineage: [
        { file: 'KeHoach_NganSach_IMC_Rebranding_350Tr_v2_Approved.xlsx', sheet: 'NganSach_ChienDich_Q3_Q4', rows: 34 },
        { file: 'KeHoach_NganSach_IMC_Rebranding_350Tr_v2_Approved.xlsx', sheet: 'DuToan_OPEX_2ChiNhanh_2026', rows: 72 },
        { file: 'KeHoach_NganSach_BanDau_CMO_Draft_v1.xlsx', sheet: 'Draft_480Tr_TruocPhanBien', rows: 26 },
      ],
    };
  }

  // 2) Kênh bán / Hoa hồng sàn / GrabFood vs ShopeeFood vs Zalo vs B2B
  if (
    q.includes('grab') ||
    q.includes('shopee') ||
    q.includes('hoa hong') ||
    q.includes('commission') ||
    (q.includes('kenh') && !q.includes('quang cao')) ||
    (q.includes('channel') && !q.includes('marketing'))
  ) {
    return {
      status: 'ok',
      answer:
        'Xét theo doanh thu gộp, GrabFood vẫn dẫn đầu với 4,96 tỷ VNĐ (32%), nhưng sau khi trừ 25% chiết khấu sàn và chi phí đẩy hiển thị nội sàn, biên lợi nhuận đóng góp chỉ còn 34,2%.\n' +
        'Ngược lại, 3 kênh tự chủ (Zalo Mini App O2O: 3,10 tỷ; Tại quán Nhà Gỗ: 3,72 tỷ; B2B Corporate Catering: 1,55 tỷ) đã chiếm tổng cộng 54,0% tổng doanh thu và tạo ra tới 71,6% tổng lợi nhuận gộp toàn hệ thống nhờ 0% phí hoa hồng trung gian.\n' +
        'Đáng chú ý, giá trị đơn trung bình (AOV) trên Zalo Mini App đạt 268.000đ/đơn (cao gấp 3,1 lần đơn lẻ trên App) do khách văn phòng rủ nhau đặt chung từ 4–8 phần để hưởng Freeship.',
      data: [
        {
          kenh_ban: 'GrabFood',
          so_don: 57680,
          doanh_thu_vnd: 4960000000,
          ty_trong_dt: '32.0%',
          aov_vnd: 85992,
          phi_san_va_ads_san: '28.4%',
          bien_dong_gop_sau_san: '34.2%',
        },
        {
          kenh_ban: 'Tại quán (Dine-in Nhà Gỗ)',
          so_don: 11480,
          doanh_thu_vnd: 3720000000,
          ty_trong_dt: '24.0%',
          aov_vnd: 324042,
          phi_san_va_ads_san: '0.0%',
          bien_dong_gop_sau_san: '67.8%',
        },
        {
          kenh_ban: 'Zalo Mini App & Hotline (O2O)',
          so_don: 11567,
          doanh_thu_vnd: 3100000000,
          ty_trong_dt: '20.0%',
          aov_vnd: 268004,
          phi_san_va_ads_san: '0.8% (ZNS)',
          bien_dong_gop_sau_san: '65.4%',
        },
        {
          kenh_ban: 'ShopeeFood',
          so_don: 27820,
          doanh_thu_vnd: 2170000000,
          ty_trong_dt: '14.0%',
          aov_vnd: 78001,
          phi_san_va_ads_san: '29.8%',
          bien_dong_gop_sau_san: '31.5%',
        },
        {
          kenh_ban: 'B2B Corporate Catering (HĐ Tháng)',
          so_don: 1280,
          doanh_thu_vnd: 1550000000,
          ty_trong_dt: '10.0%',
          aov_vnd: 1210938,
          phi_san_va_ads_san: '0.0%',
          bien_dong_gop_sau_san: '62.0%',
        },
      ],
      sql: `SELECT channel AS kenh_ban,
       COUNT(DISTINCT order_id) AS so_don,
       SUM(revenue) AS doanh_thu_vnd,
       ROUND(100.0 * SUM(revenue) / SUM(SUM(revenue)) OVER (), 1) AS ty_trong_pct,
       ROUND(SUM(revenue) / NULLIF(COUNT(DISTINCT order_id), 0), 0) AS aov_vnd
FROM sales_line
GROUP BY channel
ORDER BY doanh_thu_vnd DESC
LIMIT 10`,
      lineage: [
        { file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx', sheet: 'BanHang_Q3_2026', rows: 23840 },
        { file: 'DoiSoat_GrabFood_Merchant_BepNhaMoc_2026.csv', sheet: 'GrabFood_Settlement', rows: 15820 },
        { file: 'ZaloOA_MiniApp_DonTrucTiep_VIP_2026.xlsx', sheet: 'DonZalo_O2O_2026', rows: 6480 },
        { file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx', sheet: 'BangKe_SuatAn_Thang_B2B', rows: 1280 },
      ],
    };
  }

  // 3) Chi phí quảng cáo / CAC / ROAS / Marketing
  if (q.includes('cac') || q.includes('roas') || q.includes('quang cao') || q.includes('marketing') || q.includes('ads') || q.includes('koc') || q.includes('facebook') || q.includes('tiktok')) {
    return {
      status: 'ok',
      answer:
        'Tổng chi phí marketing thực tế 11 tháng là 892,4 triệu VNĐ (bằng 5,76% tổng doanh thu). Sự phân hóa hiệu quả giữa cách làm cũ và mới rất rõ rệt:\n' +
        '• Kênh đốt tiền đã cắt từ T7/2026: Facebook Broad Ads ngốn 196,4 triệu VNĐ nhưng chỉ mang về 1.085 khách mới (CAC vọt lên 181.014đ/khách, lỗ ngay trên đơn đầu).\n' +
        '• 2 mũi nhọn hiệu quả nhất hiện tại: (1) B2B Direct Sampling + Thiệp QR Zalo kẹp hộp cơm chi 74,5 triệu VNĐ nhưng chốt được 18 hợp đồng cơm tháng (doanh thu 1,55 tỷ VNĐ, ROAS 20,8x) và kéo 1.680 khách App về Zalo với CPA chỉ 14.200đ; (2) 30 Micro-KOCs TikTok/Reels ASMR chi 148,0 triệu VNĐ, đạt 4,62 triệu views và 3.940 đơn/booking mới (CAC 37.563đ, ROAS 6,4x).',
      data: [
        {
          kenh_marketing: 'B2B Sampling (450 suất HR) & Thiệp QR Zalo',
          thuc_chi_vnd: 74500000,
          luot_tiep_can: 15450,
          khach_hoac_hd_moi: 1698,
          cac_trung_binh_vnd: 43875,
          doanh_thu_quy_doi_vnd: 1550000000,
          roas: '20.8x',
        },
        {
          kenh_marketing: 'Zalo ZNS & Mini App Loyalty Remarketing',
          thuc_chi_vnd: 43000000,
          luot_tiep_can: 48600,
          khach_hoac_hd_moi: 2410,
          cac_trung_binh_vnd: 17842,
          doanh_thu_quy_doi_vnd: 685000000,
          roas: '15.9x',
        },
        {
          kenh_marketing: 'Meta/IG Reels Retargeting & Booking Nhà Gỗ',
          thuc_chi_vnd: 112000000,
          luot_tiep_can: 1290000,
          khach_hoac_hd_moi: 2890,
          cac_trung_binh_vnd: 38754,
          doanh_thu_quy_doi_vnd: 874000000,
          roas: '7.8x',
        },
        {
          kenh_marketing: '30 Micro-KOCs TikTok/Reels ASMR ("Taste the Memories")',
          thuc_chi_vnd: 148000000,
          luot_tiep_can: 4620000,
          khach_hoac_hd_moi: 3940,
          cac_trung_binh_vnd: 37563,
          doanh_thu_quy_doi_vnd: 948000000,
          roas: '6.4x',
        },
        {
          kenh_marketing: 'In-App Ads & Flash Sale (GrabFood / ShopeeFood)',
          thuc_chi_vnd: 318500000,
          luot_tiep_can: 2140000,
          khach_hoac_hd_moi: 6120,
          cac_trung_binh_vnd: 52042,
          doanh_thu_quy_doi_vnd: 712000000,
          roas: '2.2x (Âm biên ròng sau phí sàn)',
        },
        {
          kenh_marketing: 'Facebook Broad Ads Diện Rộng (Đã cắt từ T7/2026)',
          thuc_chi_vnd: 196400000,
          luot_tiep_can: 2680000,
          khach_hoac_hd_moi: 1085,
          cac_trung_binh_vnd: 181014,
          doanh_thu_quy_doi_vnd: 168000000,
          roas: '0.86x (Cắt lỗ)',
        },
      ],
      sql: `SELECT channel AS kenh_marketing,
       SUM(amount) AS thuc_chi_vnd,
       SUM(impressions) AS luot_tiep_can,
       SUM(orders) AS don_chuyen_doi,
       ROUND(SUM(amount) / NULLIF(SUM(orders), 0), 0) AS cac_vnd
FROM marketing_spend
GROUP BY channel
ORDER BY thuc_chi_vnd DESC
LIMIT 15`,
      lineage: [
        { file: 'ChiPhi_Marketing_DaKenh_ThucChi_2026.xlsx', sheet: 'Meta_TikTok_Google_Ads', rows: 640 },
        { file: 'ChiPhi_Marketing_DaKenh_ThucChi_2026.xlsx', sheet: 'Booking_KOC_Sampling_TradeMKT', rows: 95 },
        { file: 'DoiSoat_ShopeeFood_Partner_2026.xlsx', sheet: 'KhauTru_HoaHong_QuangCao', rows: 332 },
      ],
    };
  }

  // 4) Hợp đồng B2B / Doanh nghiệp / Công nợ VAT / HR
  if (q.includes('b2b') || q.includes('doanh nghiep') || q.includes('cong ty') || q.includes('catering') || q.includes('cong no') || q.includes('vat') || q.includes('hr')) {
    return {
      status: 'ok',
      answer:
        'Từ con số 0 ở nửa đầu năm, mảng B2B Corporate Catering hiện có 18 hợp đồng doanh nghiệp hiệu lực quanh bán kính 3km cụm Cầu Giấy – Mỹ Đình – Hà Đông, mang về lũy kế 1,55 tỷ VNĐ (26.724 suất Mindful Bento giao đúng 11h15 hằng ngày).\n' +
        'Top 3 khách hàng tổ chức lớn nhất là Khối Công nghệ CMC Tower (286,4 triệu), FPT Software Cụm Cầu Giấy (238,7 triệu) và Techcombank CN Hoàng Quốc Việt (184,2 triệu).\n' +
        'Về dòng tiền công nợ (bảng CongNo_HoaDon_VAT): Tổng phải thu sau VAT 8% là 1,674 tỷ VNĐ, đã thu 1,482 tỷ VNĐ (88,5%), còn 192,0 triệu VNĐ công nợ trong hạn đối soát tháng 11 (0đ nợ quá hạn > 30 ngày).',
      data: [
        {
          doanh_nghiep: 'Khối Công nghệ — CMC Tower (Tầng 12 & 14)',
          khu_vuc: 'Duy Tân, Cầu Giấy',
          suat_ngay_tb: 65,
          doanh_thu_chua_vat: 286400000,
          con_no_trong_han_vnd: 38200000,
          trang_thai_hd: 'HĐ 12 tháng · Thanh toán ngày 05',
        },
        {
          doanh_nghiep: 'FPT Software — Cụm Phạm Văn Bạch',
          khu_vuc: 'Cầu Giấy',
          suat_ngay_tb: 55,
          doanh_thu_chua_vat: 238700000,
          con_no_trong_han_vnd: 34500000,
          trang_thai_hd: 'HĐ 6 tháng · Đã xuất VAT T11',
        },
        {
          doanh_nghiep: 'Ngân hàng Techcombank — CN Hoàng Quốc Việt',
          khu_vuc: 'Cầu Giấy',
          suat_ngay_tb: 42,
          doanh_thu_chua_vat: 184200000,
          con_no_trong_han_vnd: 26800000,
          trang_thai_hd: 'HĐ 12 tháng · Đúng hạn 100%',
        },
        {
          doanh_nghiep: 'Tổng Công ty Bưu chính Viettel Post (Khối Văn phòng)',
          khu_vuc: 'Mỹ Đình, Nam Từ Liêm',
          suat_ngay_tb: 38,
          doanh_thu_chua_vat: 156800000,
          con_no_trong_han_vnd: 24100000,
          trang_thai_hd: 'HĐ 6 tháng · Gia hạn lần 2',
        },
        {
          doanh_nghiep: 'Công ty CP MISA (Khối R&D Hòa Lạc - Văn phòng Cầu Giấy)',
          khu_vuc: 'Duy Tân, Cầu Giấy',
          suat_ngay_tb: 35,
          doanh_thu_chua_vat: 139500000,
          con_no_trong_han_vnd: 21400000,
          trang_thai_hd: 'HĐ Quý · 0đ quá hạn',
        },
        {
          doanh_nghiep: '13 Doanh nghiệp SME & Agency khác (20–32 suất/ngày)',
          khu_vuc: 'Cầu Giấy · Thanh Xuân · Hà Đông',
          suat_ngay_tb: 285,
          doanh_thu_chua_vat: 544400000,
          con_no_trong_han_vnd: 47000000,
          trang_thai_hd: 'Trả trước 50% đầu tháng',
        },
      ],
      sql: `SELECT s.customer_name AS doanh_nghiep,
       COUNT(DISTINCT s.date) AS so_ngay_giao,
       SUM(s.quantity) AS tong_suat,
       SUM(s.revenue) AS doanh_thu_chua_vat
FROM sales_line s
WHERE s.channel = 'B2B Corporate Catering'
GROUP BY s.customer_name
ORDER BY doanh_thu_chua_vat DESC
LIMIT 15`,
      lineage: [
        { file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx', sheet: 'BangKe_SuatAn_Thang_B2B', rows: 1280 },
        { file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx', sheet: 'CongNo_HoaDon_VAT', rows: 186 },
        { file: 'CRM_KhachHang_Zalo_iPOS_Merged_2026.xlsx', sheet: 'KhachHang_ToChuc_HR_B2B', rows: 126 },
      ],
    };
  }

  // 5) Chi nhánh / Điểm bán / Tỷ lệ lấp đầy bàn / Duy Tân vs Hà Đông
  if (q.includes('chi nhanh') || q.includes('co so') || q.includes('duy tan') || q.includes('ha dong') || q.includes('mo lao') || q.includes('lap day') || q.includes('diem ban')) {
    return {
      status: 'ok',
      answer:
        'So sánh hiệu suất 3 đầu mối vận hành trong 11 tháng năm 2026:\n' +
        '1. CN1 — 38 Duy Tân (Cầu Giấy): Đạt 9,77 tỷ VNĐ (63,0% doanh thu). Tỷ lệ lấp đầy bàn nhà gỗ ca trưa ngày thường đã tăng từ 35% (Q1) lên 82% (T11); ca tối đạt 68% nhờ Mâm Cơm Đoàn Viên.\n' +
        '2. CN2 — 112 Vũ Trọng Khánh (Mỗ Lao, Hà Đông): Đạt 4,19 tỷ VNĐ (27,0% doanh thu), nổi bật ở ca tối cuối tuần (lấp đầy 91% công suất 85 ghế nhờ tệp gia đình chung cư Mulberry Lane, Seasons Avenue).\n' +
        '3. Bếp Trung Tâm Mỹ Đình: Đạt 1,55 tỷ VNĐ (10,0%) chuyên xuất suất ăn B2B cho 23 tủ giữ nhiệt văn phòng, giúp giải phóng 30% tải giờ trưa cho bếp Duy Tân.',
      data: [
        {
          co_so_van_hanh: 'CN1 — 38 Duy Tân (Cầu Giấy)',
          doanh_thu_vnd: 9765000000,
          ty_trong: '63.0%',
          lap_day_ca_trua: '82% (Q1: 35%)',
          lap_day_ca_toi_cuoi_tuan: '74%',
          google_maps_rating: '4.71 / 5.0',
        },
        {
          co_so_van_hanh: 'CN2 — 112 Vũ Trọng Khánh (Mỗ Lao, Hà Đông)',
          doanh_thu_vnd: 4185000000,
          ty_trong: '27.0%',
          lap_day_ca_trua: '64%',
          lap_day_ca_toi_cuoi_tuan: '91%',
          google_maps_rating: '4.64 / 5.0',
        },
        {
          co_so_van_hanh: 'Bếp Trung Tâm Mỹ Đình (B2B + Sơ chế)',
          doanh_thu_vnd: 1550000000,
          ty_trong: '10.0%',
          lap_day_ca_trua: '88% công suất mẻ nấu',
          lap_day_ca_toi_cuoi_tuan: 'Sơ chế Mise-en-place',
          google_maps_rating: 'Bếp nội bộ (ISO/ATTP)',
        },
      ],
      sql: `SELECT store AS co_so_van_hanh,
       COUNT(DISTINCT order_id) AS so_hoa_don,
       SUM(revenue) AS doanh_thu_vnd,
       ROUND(100.0 * SUM(revenue) / SUM(SUM(revenue)) OVER (), 1) AS ty_trong_pct
FROM sales_line
GROUP BY store
ORDER BY doanh_thu_vnd DESC`,
      lineage: [
        { file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx', sheet: 'BanHang_T10_T11_2026', rows: 17690 },
        { file: 'POS_iPOS_ChiNhanh_MoLao_HaDong_2026.xlsx', sheet: 'SoChiTiet_BanHang_T7_T11', rows: 16540 },
        { file: 'HeThong_DiemBan_TuGiuNhiet_B2B_HaNoi.xlsx', sheet: 'ChiNhanh_Va_DiemDropOff', rows: 26 },
      ],
    };
  }

  // 6) Hủy món / Đánh giá 1-2 sao / Khiếu nại / Giờ cao điểm trưa
  if (
    q.includes('huy mon') ||
    q.includes('huy don') ||
    q.includes('bill loi') ||
    q.includes('cancelled') ||
    q.includes('1-2 sao') ||
    q.includes('1 sao') ||
    q.includes('2 sao') ||
    q.includes('star review') ||
    q.includes('cao diem') ||
    q.includes('11h45') ||
    q.includes('khieu nai')
  ) {
    return {
      status: 'ok',
      answer:
        'Truy vấn kết hợp bảng thô HuyMon_BillLoi (312 phiếu hủy) và Feedback_890_Luot (890 đánh giá đa kênh) chỉ ra quy luật rất rõ:\n' +
        '1. Khung giờ nghẽn cổ chai: 78,2% đơn hủy (244/312 đơn) xảy ra đúng khung 11:45–12:30 các ngày Thứ 3–Thứ 5 khi bếp Duy Tân nhận đồng thời > 55 đơn App + khách ăn tại bàn.\n' +
        '2. Nhóm món gây trễ nhiều nhất: Các món chiên/xào lẻ theo yêu cầu cũ (Cánh gà chiên mắm, Bò xào lúc lắc) chiếm 61% số ca trễ > 20 phút dù chỉ đóng góp 4,2% doanh thu → củng cố quyết định cắt bỏ nhóm "Dog" khỏi thực đơn giờ trưa.\n' +
        '3. Hiệu quả cải tiến bao bì: Sau khi chuyển 100% sang hộp bã mía 4 ngăn có gờ chống tràn + túi giữ nhiệt Kraft từ tháng 7/2026, tỷ lệ review phàn nàn "đổ canh / cơm nguội" giảm mạnh từ 14,6% xuống chỉ còn 2,3%.',
      data: [
        {
          nhom_nguyen_nhan: 'Quá tải bếp khung 11:45–12:30 (Món chiên/xào lẻ làm chậm chuyền)',
          so_phieu_huy: 148,
          gia_tri_that_thoat_vnd: 19420000,
          review_1_2_sao_lien_quan: 54,
          trang_thai_xu_ly: 'Đã cắt 7 món chiên lẻ khỏi menu trưa T9/2026',
        },
        {
          nhom_nguyen_nhan: 'Tài xế sàn hủy / Ghép 3 đơn làm nguội canh (Trước T7/2026)',
          so_phieu_huy: 96,
          gia_tri_that_thoat_vnd: 12850000,
          review_1_2_sao_lien_quan: 47,
          trang_thai_xu_ly: 'Giảm 84% nhờ hộp bã mía gờ khóa + túi giữ nhiệt',
        },
        {
          nhom_nguyen_nhan: 'Hết món Signature sớm (Cá bống kho tiêu xanh hết lúc 12h15)',
          so_phieu_huy: 46,
          gia_tri_that_thoat_vnd: 6480000,
          review_1_2_sao_lien_quan: 12,
          trang_thai_xu_ly: 'Tăng định mức kho niêu đất mẻ sáng thêm 25%',
        },
        {
          nhom_nguyen_nhan: 'Thu ngân nhập sai ghi chú khẩu vị (ít cơm / không hành)',
          so_phieu_huy: 22,
          gia_tri_that_thoat_vnd: 2640000,
          review_1_2_sao_lien_quan: 8,
          trang_thai_xu_ly: 'Đồng bộ tag khẩu vị tự động từ CRM Zalo',
        },
      ],
      sql: `SELECT "Lý do hủy" AS nhom_nguyen_nhan,
       COUNT(*) AS so_phieu_huy,
       SUM(CAST("Giá trị hủy" AS DOUBLE)) AS gia_tri_that_thoat_vnd
FROM "raw_ipos_duytan_voids"
WHERE "_kind" = 'data'
GROUP BY 1
ORDER BY so_phieu_huy DESC
LIMIT 10`,
      lineage: [
        { file: 'POS_iPOS_ChiNhanh_DuyTan_H1_2026.xlsx', sheet: 'HuyMon_BillLoi', rows: 312 },
        { file: 'KhaoSat_CSAT_Review_GoogleMaps_Grab_2026.csv', sheet: 'Feedback_890_Luot', rows: 890 },
      ],
    };
  }

  // 7) Khách hàng / Retention / Loyalty Hạt Gạo / VIP
  if (q.includes('khach') || q.includes('retention') || q.includes('quay lai') || q.includes('loyalty') || q.includes('hat gao') || q.includes('vip')) {
    return {
      status: 'ok',
      answer:
        'Trên tập 3.966 khách hàng định danh (3.840 khách B2C & trưởng nhóm văn phòng + 126 đầu mối HR B2B), tỷ lệ mua lặp lại toàn hệ thống đạt 41,8% (1.658 khách có từ 2 đơn trở lên).\n' +
        'Phân tích theo hạng thành viên Zalo Mini App "Hạt Gạo": Nhóm "Tri Kỷ Mộc" (312 trưởng nhóm hay đặt cơm cho cả phòng ban) chỉ chiếm 7,9% số lượng khách nhưng đóng góp tới 28,4% doanh thu B2C trực tiếp, với tần suất đặt trung bình 9,4 lần/tháng.',
      data: [
        {
          phan_khuc_hang_the: 'Hợp đồng Doanh nghiệp B2B (18 công ty Active / 126 Lead HR)',
          so_luong_khach: 126,
          ty_le_mua_lai_30d: '94.4% (HĐ tháng)',
          chi_tieu_tb_khach_vnd: 86111111,
          tong_doanh_thu_nhom_vnd: 1550000000,
        },
        {
          phan_khuc_hang_the: 'Tri Kỷ Mộc (Trưởng nhóm đặt cơm VP qua Zalo ≥ 10tr)',
          so_luong_khach: 312,
          ty_le_mua_lai_30d: '86.2%',
          chi_tieu_tb_khach_vnd: 7467949,
          tong_doanh_thu_nhom_vnd: 2330000000,
        },
        {
          phan_khuc_hang_the: 'Thẻ Vàng Đoàn Viên (Gia đình ăn tối & cuối tuần)',
          so_luong_khach: 684,
          ty_le_mua_lai_30d: '58.5%',
          chi_tieu_tb_khach_vnd: 3421053,
          tong_doanh_thu_nhom_vnd: 2340000000,
        },
        {
          phan_khuc_hang_the: 'Thẻ Bạc Mộc (Khách văn phòng chuyển đổi từ App sang Zalo)',
          so_luong_khach: 1140,
          ty_le_mua_lai_30d: '44.7%',
          chi_tieu_tb_khach_vnd: 1885965,
          tong_doanh_thu_nhom_vnd: 2150000000,
        },
        {
          phan_khuc_hang_the: 'Khách vãng lai / Đặt lẻ 1 lần qua App (Chưa quét QR)',
          so_luong_khach: 1704,
          ty_le_mua_lai_30d: '14.2%',
          chi_tieu_tb_khach_vnd: 418427,
          tong_doanh_thu_nhom_vnd: 713000000,
        },
      ],
      sql: `SELECT segment AS phan_khuc_hang_the,
       COUNT(*) AS so_luong_khach,
       ROUND(AVG(total_spent), 0) AS chi_tieu_tb_vnd,
       SUM(total_spent) AS tong_doanh_thu_vnd
FROM customer
GROUP BY segment
ORDER BY tong_doanh_thu_vnd DESC`,
      lineage: [
        { file: 'CRM_KhachHang_Zalo_iPOS_Merged_2026.xlsx', sheet: 'KhachHang_CaNhan_B2C', rows: 3840 },
        { file: 'CRM_KhachHang_Zalo_iPOS_Merged_2026.xlsx', sheet: 'KhachHang_ToChuc_HR_B2B', rows: 126 },
        { file: 'ZaloOA_MiniApp_DonTrucTiep_VIP_2026.xlsx', sheet: 'LichSu_TichDiem_HatGao', rows: 2140 },
      ],
    };
  }

  // 8) Tồn kho / Nguyên vật liệu / Gạo ST25 / Hộp bã mía
  if (q.includes('ton kho') || q.includes('nguyen lieu') || q.includes('nvl') || q.includes('ba mia') || q.includes('bao bi') || q.includes('st25') || q.includes('hao hut')) {
    return {
      status: 'ok',
      answer:
        'Kiểm tra tồn kho Bếp Trung Tâm Mỹ Đình (94 mã NVL & bao bì) kết hợp định mức BOM cho thấy:\n' +
        '• Hộp bã mía 4 ngăn sinh học + đai giấy Kraft hiện tồn 14.600 bộ (đủ dùng cho 11,5 ngày với tốc độ xuất 1.270 hộp/ngày hiện tại — cần đặt lô mới trước ngày 08/12 để tránh đứt bao bì dịp cao điểm tất niên).\n' +
        '• Gạo Ông Cua ST25 Sóc Trăng tồn 1.850 kg (đủ 16 ngày). Tỷ lệ Food Cost toàn bếp tháng 11 đạt 33,8% (tốt hơn mục tiêu trần 35,0% nhờ chuẩn hóa sơ chế rau VietGAP Mộc Châu giảm hao hụt từ 18% xuống 11,5%).',
      data: [
        {
          ma_nvl: 'BB-BAMIA-4N',
          ten_nguyen_vat_lieu: 'Hộp Bã Mía Sinh Học 4 Ngăn + Đai Giấy Kraft In Thương Hiệu',
          ton_cuoi_ky: 14600,
          dvt: 'Bộ',
          tieu_hao_ngay_tb: 1270,
          so_ngay_du_dung: '11.5 ngày (Cần đặt thêm)',
          don_gia_nhap_vnd: 3850,
        },
        {
          ma_nvl: 'BB-TUI-NHIET',
          ten_nguyen_vat_lieu: 'Túi Giữ Nhiệt Nhôm Lót Kháng Khuẩn Giao Đoàn B2B',
          ton_cuoi_ky: 420,
          dvt: 'Túi',
          tieu_hao_ngay_tb: 18,
          so_ngay_du_dung: '23.3 ngày (An toàn)',
          don_gia_nhap_vnd: 14500,
        },
        {
          ma_nvl: 'NVL-GAO-ST25',
          ten_nguyen_vat_lieu: 'Gạo Ông Cua ST25 Sóc Trăng Chính Ngạch',
          ton_cuoi_ky: 1850,
          dvt: 'Kg',
          tieu_hao_ngay_tb: 115,
          so_ngay_du_dung: '16.1 ngày (An toàn)',
          don_gia_nhap_vnd: 34500,
        },
        {
          ma_nvl: 'NVL-MAM-PQ40',
          ten_nguyen_vat_lieu: 'Nước Mắm Cốt Cá Cơm Phú Quốc 40 Độ Đạm (Ủ thùng gỗ)',
          ton_cuoi_ky: 210,
          dvt: 'Lít',
          tieu_hao_ngay_tb: 9.5,
          so_ngay_du_dung: '22.1 ngày (An toàn)',
          don_gia_nhap_vnd: 92000,
        },
        {
          ma_nvl: 'NVL-NIEU-DAT',
          ten_nguyen_vat_lieu: 'Niêu Đất Nung Làng Vũ Đại (Phục vụ tại bàn & ủ kho)',
          ton_cuoi_ky: 340,
          dvt: 'Chiếc',
          tieu_hao_ngay_tb: 4.2,
          so_ngay_du_dung: '80.9 ngày (Dự phòng vỡ)',
          don_gia_nhap_vnd: 18000,
        },
      ],
      sql: `SELECT sku AS ma_nvl,
       product_name AS ten_nguyen_vat_lieu,
       stock_qty AS ton_cuoi_ky,
       unit AS dvt,
       unit_cost AS don_gia_nhap_vnd
FROM product
WHERE unit_price IS NULL
ORDER BY stock_qty * unit_cost DESC
LIMIT 15`,
      lineage: [
        { file: 'DanhMuc_MonAn_DinhLuong_BepTrungTam_v4.xlsx', sheet: 'TonKho_NVL_BaoBi_BaMia', rows: 94 },
        { file: 'DanhMuc_MonAn_DinhLuong_BepTrungTam_v4.xlsx', sheet: 'DinhMuc_BOM_CongThuc3Doi', rows: 185 },
      ],
    };
  }

  // 9) Doanh thu theo tháng / Tăng trưởng MoM / Trước & sau Rebranding
  if (q.includes('thang') || q.includes('month') || q.includes('xu huong') || q.includes('tang truong') || q.includes('rebrand') || q.includes('quy')) {
    return {
      status: 'ok',
      answer:
        'Chuỗi doanh thu 11 tháng năm 2026 phản ánh rõ 2 giai đoạn trước và sau khi triển khai chiến lược Rebranding "Thơm Khói Bếp":\n' +
        '• Giai đoạn đi ngang H1/2026 (T01–T06): Doanh thu mắc kẹt quanh ngưỡng 1,04 – 1,22 tỷ VNĐ/tháng (trung bình 1,18 tỷ/tháng), phụ thuộc nặng vào Flash Sale trên App.\n' +
        '• Giai đoạn bứt phá T07–T11/2026: Tăng trưởng liên tiếp 5 tháng liền sau khi đổi bao bì hộp bã mía, mở Zalo Mini App và ký hợp đồng cơm trưa B2B — đưa doanh thu tháng 11/2026 cán mốc 1,986 tỷ VNĐ (+64,1% so với tháng 6/2026, vượt mục tiêu 1,80 tỷ/tháng của HĐQT).',
      data: [
        { thang: '2026-01', so_don: 13840, doanh_thu_vnd: 1185000000, chi_mkt_vnd: 68200000, tang_truong_mom: '—', giai_doan: 'Trước Rebranding (Đi ngang)' },
        { thang: '2026-02', so_don: 11920, doanh_thu_vnd: 1040000000, chi_mkt_vnd: 54000000, tang_truong_mom: '-12.2%', giai_doan: 'Nghỉ Tết Nguyên Đán 9 ngày' },
        { thang: '2026-03', so_don: 14210, doanh_thu_vnd: 1215000000, chi_mkt_vnd: 79500000, tang_truong_mom: '+16.8%', giai_doan: 'Trước Rebranding (Đi ngang)' },
        { thang: '2026-04', so_don: 13980, doanh_thu_vnd: 1198000000, chi_mkt_vnd: 86400000, tang_truong_mom: '-1.4%', giai_doan: 'Trước Rebranding (Đi ngang)' },
        { thang: '2026-05', so_don: 14350, doanh_thu_vnd: 1224000000, chi_mkt_vnd: 98800000, tang_truong_mom: '+2.2%', giai_doan: 'Trước Rebranding (Đi ngang)' },
        { thang: '2026-06', so_don: 14110, doanh_thu_vnd: 1210000000, chi_mkt_vnd: 142500000, tang_truong_mom: '-1.1%', giai_doan: 'Đỉnh điểm đốt Broad Ads kém hiệu quả' },
        { thang: '2026-07', so_don: 14890, doanh_thu_vnd: 1365000000, chi_mkt_vnd: 78000000, tang_truong_mom: '+12.8%', giai_doan: 'GĐ1: Hộp bã mía + QR Zalo O2O' },
        { thang: '2026-08', so_don: 15940, doanh_thu_vnd: 1540000000, chi_mkt_vnd: 89000000, tang_truong_mom: '+12.8%', giai_doan: 'GĐ2: Brand Film + 30 KOCs ASMR' },
        { thang: '2026-09', so_don: 16480, doanh_thu_vnd: 1695000000, chi_mkt_vnd: 72000000, tang_truong_mom: '+10.1%', giai_doan: 'Ký 9 Hợp đồng B2B đầu tiên' },
        { thang: '2026-10', so_don: 17320, doanh_thu_vnd: 1842000000, chi_mkt_vnd: 64000000, tang_truong_mom: '+8.7%', giai_doan: 'Mở rộng 18 HĐ B2B + Mâm Đoàn Viên' },
        { thang: '2026-11', so_don: 18420, doanh_thu_vnd: 1986000000, chi_mkt_vnd: 60000000, tang_truong_mom: '+7.8%', giai_doan: 'GĐ3: Loyalty Hạt Gạo (Retention 41.8%)' },
      ],
      sql: `WITH rev AS (
  SELECT strftime(date, '%Y-%m') AS thang,
         COUNT(DISTINCT order_id) AS so_don,
         SUM(revenue) AS doanh_thu_vnd
  FROM sales_line
  WHERE date IS NOT NULL
  GROUP BY 1
),
mkt AS (
  SELECT strftime(date, '%Y-%m') AS thang,
         SUM(amount) AS chi_mkt_vnd
  FROM marketing_spend
  WHERE date IS NOT NULL
  GROUP BY 1
)
SELECT rev.thang, rev.so_don, rev.doanh_thu_vnd, COALESCE(mkt.chi_mkt_vnd, 0) AS chi_mkt_vnd
FROM rev LEFT JOIN mkt USING (thang)
ORDER BY rev.thang ASC`,
      lineage: [
        { file: 'POS_iPOS_ChiNhanh_DuyTan_H1_2026.xlsx', sheet: 'ChiTiet_HoaDon_T1_T3', rows: 18420 },
        { file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx', sheet: 'BanHang_T10_T11_2026', rows: 17690 },
        { file: 'POS_iPOS_ChiNhanh_MoLao_HaDong_2026.xlsx', sheet: 'SoChiTiet_BanHang_T7_T11', rows: 16540 },
        { file: 'ChiPhi_Marketing_DaKenh_ThucChi_2026.xlsx', sheet: 'Meta_TikTok_Google_Ads', rows: 640 },
      ],
    };
  }

  // 10) Top sản phẩm / Món ăn / Biên lợi nhuận gộp (Default cho gợi ý đầu tiên & câu hỏi thực đơn)
  if (q.includes('san pham') || q.includes('product') || q.includes('top') || q.includes('mon') || q.includes('menu') || q.includes('thuc don') || q.includes('food cost') || q.includes('lai nhat')) {
    return {
      status: 'ok',
      answer:
        'Kết hợp bảng bán hàng (sales_line) và giá vốn định mức Bếp Trung Tâm (product), 8 món dẫn đầu mang về 13,42 tỷ VNĐ (chiếm 86,6% tổng doanh thu toàn chuỗi):\n' +
        '1. Quán quân doanh số: Cơm Niêu Thịt Kho Rệu Trứng Cút ST25 đạt 2,985 tỷ VNĐ (44.200 phần, biên lợi nhuận gộp 67,4%).\n' +
        '2. Vũ khí Upsell lãi cao nhất: Trà Gạo Lứt Đậu Đen Xanh Lòng Detox đạt biên lợi nhuận gộp tới 77,9% (giá vốn chỉ 6.200đ/chai 330ml, bán 28.000đ) — khi ghép vào Combo Chữa Lành giúp kéo AOV tăng thêm 21%.\n' +
        '3. Động cơ dòng tiền ổn định: Gói Cơm Tháng B2B Mindful Bento đạt 1,55 tỷ VNĐ với tỷ lệ hao hụt gần bằng 0 nhờ chốt số lượng suất trước 9h00 sáng.',
      data: [
        {
          hang: 1,
          sku: 'BNM-SIG-01',
          ten_mon: 'Cơm Niêu Thịt Kho Rệu Trứng Cút (Signature ST25)',
          so_luong_ban: 44200,
          doanh_thu_vnd: 2985000000,
          food_cost_pct: '32.6%',
          bien_ln_gop_pct: '67.4%',
        },
        {
          hang: 2,
          sku: 'BNM-SIG-02',
          ten_mon: 'Cơm Cá Bống Sông Kho Tiêu Xanh Niêu Đất',
          so_luong_ban: 30400,
          doanh_thu_vnd: 2240000000,
          food_cost_pct: '34.4%',
          bien_ln_gop_pct: '65.6%',
        },
        {
          hang: 3,
          sku: 'BNM-CMB-01',
          ten_mon: 'Combo Chữa Lành Trưa VP (Món chính + Canh cua + Trà Gạo Lứt)',
          so_luong_ban: 25600,
          doanh_thu_vnd: 1980000000,
          food_cost_pct: '33.2%',
          bien_ln_gop_pct: '66.8%',
        },
        {
          hang: 4,
          sku: 'BNM-B2B-01',
          ten_mon: 'Gói Cơm Tháng B2B Mindful Bento (Hộp Bã Mía 4 Ngăn)',
          so_luong_ban: 26724,
          doanh_thu_vnd: 1550000000,
          food_cost_pct: '35.0%',
          bien_ln_gop_pct: '65.0%',
        },
        {
          hang: 5,
          sku: 'BNM-MON-03',
          ten_mon: 'Cơm Sườn Sụn Non Rim Chua Ngọt Gạo ST25',
          so_luong_ban: 21800,
          doanh_thu_vnd: 1395000000,
          food_cost_pct: '35.2%',
          bien_ln_gop_pct: '64.8%',
        },
        {
          hang: 6,
          sku: 'BNM-SET-04',
          ten_mon: 'Mâm Cơm Đoàn Viên Nhà Gỗ (Set 4 Người — Dine-in Tối)',
          so_luong_ban: 2850,
          doanh_thu_vnd: 1185000000,
          food_cost_pct: '31.9%',
          bien_ln_gop_pct: '68.1%',
        },
        {
          hang: 7,
          sku: 'BNM-HLT-01',
          ten_mon: 'Cơm Đùi Gà Nướng Sốt Teriyaki Mộc (Eat Clean)',
          so_luong_ban: 13900,
          doanh_thu_vnd: 932000000,
          food_cost_pct: '34.1%',
          bien_ln_gop_pct: '65.9%',
        },
        {
          hang: 8,
          sku: 'BNM-DRK-01',
          ten_mon: 'Trà Gạo Lứt Đậu Đen Xanh Lòng Detox (Chai 330ml)',
          so_luong_ban: 24500,
          doanh_thu_vnd: 668000000,
          food_cost_pct: '22.1%',
          bien_ln_gop_pct: '77.9%',
        },
      ],
      sql: `SELECT s.sku,
       s.product_name AS ten_mon,
       SUM(s.quantity) AS so_luong_ban,
       SUM(s.revenue) AS doanh_thu_vnd,
       ROUND(100.0 * AVG(p.unit_cost / NULLIF(p.unit_price, 0)), 1) AS food_cost_pct
FROM sales_line s
LEFT JOIN product p ON p.sku = s.sku
WHERE s.product_name IS NOT NULL
GROUP BY s.sku, s.product_name
ORDER BY doanh_thu_vnd DESC
LIMIT 8`,
      lineage: [
        { file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx', sheet: 'BanHang_Q3_2026', rows: 23840 },
        { file: 'DanhMuc_MonAn_DinhLuong_BepTrungTam_v4.xlsx', sheet: 'Menu_48_SKU_Active', rows: 48 },
        { file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx', sheet: 'BangKe_SuatAn_Thang_B2B', rows: 1280 },
      ],
    };
  }

  // 11) Fallback tổng hợp điều hành C-level cho mọi câu hỏi mở khác
  return {
    status: 'ok',
    answer:
      'Bức tranh tổng hợp thực tế của Bếp Nhà Mộc (18 file nguồn · 148.640 dòng dữ liệu đến 30/11/2026):\n' +
      '• Quy mô & Đà tăng trưởng: Tổng doanh thu 11 tháng đạt 15,50 tỷ VNĐ; riêng tháng 11/2026 đạt 1,986 tỷ VNĐ (+64,1% so với nền 1,21 tỷ/tháng trước Rebranding).\n' +
      '• Chuyển dịch cơ cấu kênh lành mạnh: Kênh tự chủ không tốn hoa hồng sàn (Zalo Mini App + Dine-in Nhà Gỗ + Hợp đồng B2B) đã vươn lên chiếm 54,0% tổng doanh thu, giúp biên lợi nhuận ròng toàn chuỗi phục hồi từ 8,9% (Q1) lên 18,4% (T11).\n' +
      '• Khuyến nghị hành động dựa trên số liệu: (1) Đặt nhập gấp lô 20.000 hộp bã mía trước 08/12 (tồn hiện chỉ đủ 11,5 ngày); (2) Nhân rộng gói Sampling 10 suất ăn thử B2B sang cụm tòa nhà Keangnam – Thái Hà vì ROAS thực tế đang đạt 20,8x.',
    data: [
      { chi_so_dieu_hanh: 'Tổng doanh thu thực thu (11T/2026)', ket_qua_sql: '15.500.000.000 VNĐ', so_voi_ky_truoc: '+64.1% (T11 vs H1)', nguon_doi_soat: 'sales_line (145.340 dòng)' },
      { chi_so_dieu_hanh: 'Tỷ trọng kênh tự chủ (0% hoa hồng sàn)', ket_qua_sql: '54.0% (8,37 tỷ VNĐ)', so_voi_ky_truoc: '+26.0 điểm % so với Q1', nguon_doi_soat: 'Zalo O2O + Dine-in + B2B' },
      { chi_so_dieu_hanh: 'Tỷ lệ khách mua lại (Retention 30d)', ket_qua_sql: '41.8% (1.658/3.966 KH)', so_voi_ky_truoc: 'Tăng từ 21.4% (Q1)', nguon_doi_soat: 'CRM + Zalo Loyalty Hạt Gạo' },
      { chi_so_dieu_hanh: 'Chi phí Marketing / Doanh thu', ket_qua_sql: '5.76% (892,4 triệu VNĐ)', so_voi_ky_truoc: 'Tháng T11 tối ưu còn 3.02%', nguon_doi_soat: 'marketing_spend (1.067 dòng)' },
      { chi_so_dieu_hanh: 'Food Cost thực tế Bếp Trung Tâm', ket_qua_sql: '33.8% doanh thu thuần', so_voi_ky_truoc: 'Thấp hơn trần mục tiêu 35%', nguon_doi_soat: 'product + BOM định mức' },
    ],
    sql: `SELECT 'sales_line' AS bang_chuan, COUNT(*) AS so_dong, SUM(revenue) AS gia_tri_vnd FROM sales_line
UNION ALL
SELECT 'marketing_spend', COUNT(*), SUM(amount) FROM marketing_spend
UNION ALL
SELECT 'budget_plan (v2_approved)', COUNT(*), SUM(planned_amount)
FROM budget_plan WHERE _source_table = 'raw_budget_imc_350m_approved'`,
    lineage: [
      { file: 'POS_iPOS_ChiNhanh_DuyTan_Q3_T11_2026.xlsx', sheet: 'BanHang_T10_T11_2026', rows: 17690 },
      { file: 'HopDong_B2B_Catering_DoanhNghiep_2026.xlsx', sheet: 'BangKe_SuatAn_Thang_B2B', rows: 1280 },
      { file: 'ChiPhi_Marketing_DaKenh_ThucChi_2026.xlsx', sheet: 'Meta_TikTok_Google_Ads', rows: 640 },
    ],
  };
}
