// Hồ sơ Bếp Nhà Mộc dùng chung cho mọi màn demo. Mọi con số lấy từ hồ sơ mẫu
// docs/BepNhaMoc_BrandFlow.docx (file mà người trình bày tải lên ở Onboarding), để
// màn nào cũng kể cùng một câu chuyện với tài liệu gốc.

/** Phiên demo = tài khoản admin hoặc tài khoản Bếp Nhà Mộc ở trang đăng nhập (token mock_*). */
import { IS_TEA } from '@/lib/siteVariant';
import { CDN_BRAND_DNA, CDN_EXTRACTED_ANSWERS, CDN_INTAKE_ANALYSIS, CDN_SAMPLE_POSTS } from './cheDoiNangProfile';

export const isDemoSession = (): boolean =>
  typeof window !== 'undefined' && (localStorage.getItem('brandflow_token') || '').startsWith('mock_');

const BNM_BRAND_DNA_BEP = {
  brand_name: 'Bếp Nhà Mộc',
  industry: 'F&B — Nhà hàng cơm gia đình Việt',
  core_value: 'Cơm nhà sạch — Tiện — Đáng tin',
  positioning: '"Cơm nhà sạch sẽ, dễ ăn, giá vừa phải" cho dân văn phòng và gia đình ở Cầu Giấy, Hà Đông: ăn được cả tuần mà không ngán.',
  brand_archetype: 'The Caregiver (Người chăm sóc) + The Everyman (Người hàng xóm gần gũi)',
  tone_of_voice: 'Ấm áp, thật thà, thực dụng, gần gũi — như người bạn kể hôm nay có gì ăn',
  core_usps: [
    'Đúng chất cơm nhà: ít dầu mỡ, không quá mặn, ăn nhiều ngày không ngán',
    'Rau nhập buổi sáng, chế biến trong ngày',
    'Đặt nhóm văn phòng qua Zalo được chăm sóc riêng',
  ],
  target_audience: 'Dân văn phòng và gia đình trẻ quanh Cầu Giấy, Hà Đông, Thanh Xuân: cơm trưa văn phòng, đặt nhóm qua Zalo, cơm tối gia đình',
  color_palette: ['#4A3728', '#E8D5B0', '#6B8F5E', '#C4622D', '#F5F0E8'],
  strict_rules: [
    'Không dùng từ phóng đại: ngon nhất, số 1, tuyệt vời nhất',
    'Không tạo áp lực giả: flash sale, đừng bỏ lỡ, chỉ hôm nay',
    'Mỗi bài đăng chỉ một CTA',
    'Thực đơn ngày đăng trước 10h00 mỗi ngày thường',
    'Không giảm giá sâu hơn 25%, không chạy khuyến mãi trong giờ cao điểm',
    'Không dùng ảnh stock hay ảnh AI của món ăn',
  ],
  target_personas: [
    'Minh, 29 — điều phối dự án IT ở Cầu Giấy, đặt cơm trưa qua GrabFood gần như mỗi ngày',
    'Lan, 34 — admin công ty ở Hà Đông, đặt cơm nhóm qua Zalo và cơm tối cho gia đình',
    'Thảo, 26 — freelancer ở Thanh Xuân, tìm quán qua TikTok, thích phần cơm lành mạnh',
  ],
};

const BNM_EXTRACTED_ANSWERS_BEP = {
  'Tên doanh nghiệp': 'Bếp Nhà Mộc',
  company_name: 'Bếp Nhà Mộc',
  'Mô hình kinh doanh': 'Nhà hàng cơm gia đình Việt, Hà Nội, 2 chi nhánh (Cầu Giấy, Hà Đông), 28 nhân sự, hoạt động từ 2019. Bán suất trưa văn phòng 45–65k, món gia đình buổi tối, combo 2 người 150–220k.',
  'Khách hàng mục tiêu': '3 persona: Minh (cơm trưa tần suất cao, GrabFood), Lan (đặt nhóm văn phòng qua Zalo + cơm tối gia đình — giá trị cao nhất), Thảo (healthy, khám phá qua TikTok — lan toả cao).',
  'Thực trạng Pain Points': 'Doanh thu 600–770 triệu/tháng, biên lợi nhuận ròng 8–12%. ~50% doanh thu qua app giao đồ ăn (hoa hồng cao, dữ liệu khách bị nền tảng giữ). Khách nhớ "quán cơm sạch ở Cầu Giấy" chứ không nhớ tên. Không có món chủ lực, không đo lường chiến dịch, không có CRM. Bếp quá tải 11h15–12h45.',
  'Mục tiêu Chiến lược': '3–6 tháng: +15% đơn trưa ngày thường, giảm phụ thuộc giảm giá trên app, kéo khách sang đặt trực tiếp qua Zalo, 3–5 món chủ lực, gói cơm văn phòng theo tháng.',
  'Ngân sách (OPEX)': '15–25 triệu VND/tháng cho marketing (chủ duyệt mọi khoản). Không có designer, không có người làm content chuyên trách.',
};

const BNM_INTAKE_ANALYSIS_BEP = {
  company_name: 'Bếp Nhà Mộc',
  expert_business_analysis: {
    financial_health: 'Doanh thu ổn định 600–770 triệu/tháng nhưng biên lợi nhuận ròng chỉ 8–12%. Khoảng 50% doanh thu đi qua GrabFood/ShopeeFood: mỗi đơn mất 20–25% hoa hồng và mỗi đợt giảm giá trên app lại "dạy" khách chờ khuyến mãi.',
    operational_bottlenecks: 'Bếp quá tải 11h15–12h45 (trễ đơn, lỗi đơn nhóm). Đơn app và đơn Zalo không chung một chỗ theo dõi. Khung tối và cuối tuần còn trống công suất.',
    brand_equity_assessment: 'Khách nhớ "quán cơm sạch ở Cầu Giấy" chứ không nhớ tên Bếp Nhà Mộc. Chưa có món chủ lực; hình ảnh lẫn lộn giữa template Canva và ảnh điện thoại; lịch đăng bài chạy theo cảm hứng.',
    strategic_recommendation: '1) Dừng giảm giá app làm mặc định (tối đa 2 lần/tháng). 2) Mỗi đơn app kèm thẻ QR mời đặt lại qua Zalo. 3) Chọn 3 món chủ lực và đăng thực đơn ngày trước 10h00. 4) Ra gói cơm văn phòng theo tháng cho nhóm của persona Lan.',
  },
  strategic_marketing_audit: {
    trust_score: 82,
    competitive_positioning: 'Ở giữa quán cơm bình dân và nhà hàng: sạch hơn, đúng chất cơm nhà hơn, giá vừa phải. Đang bị kéo vào cuộc đua giá trên app với hàng loạt quán cơm văn phòng quanh Cầu Giấy, Hà Đông.',
    core_competences: [
      'Hương vị cơm nhà ăn được nhiều ngày liên tiếp, ít dầu mỡ',
      'Nguyên liệu nhập buổi sáng, chế biến trong ngày',
      'Chăm sóc riêng từng nhóm văn phòng đặt qua Zalo',
    ],
    marketing_objectives: [
      'Ít nhất 30% khách từ app promo chuyển sang đặt Zalo lần sau',
      'Xây nhận diện cho 3 món chủ lực',
      'Google Maps giữ 4.3+ sao, phản hồi mọi review trong 48 giờ',
    ],
    macro_environment_pestle: [
      'Dân văn phòng thắt chặt chi tiêu nhưng vẫn đòi hỏi vệ sinh an toàn thực phẩm',
      'Khuyến mãi trên app giao đồ ăn đã bão hoà, hoa hồng nền tảng 20–25%',
      'Một phần khách trẻ quan tâm nguyên liệu sạch, trình bày đẹp và câu chuyện thương hiệu',
    ],
  },
  visual_brand_dna: {
    visual_archetype: 'Ấm áp, chân thật, mộc mạc — ánh sáng tự nhiên, nền gỗ, bát gốm',
    primary_colors: ['#4A3728', '#C4622D', '#6B8F5E', '#F5F0E8'],
    typography_style: 'Serif Playfair Display cho tiêu đề, Sans Be Vietnam Pro cho nội dung, tối đa 2 font',
    moodboard_keywords: ['Bát gốm', 'Khay mây', 'Ánh sáng cửa sổ buổi sáng', 'Nền gỗ', 'Suất cơm đủ món'],
  },
};

/** Bài mẫu theo đúng quy chuẩn hồ sơ (một CTA, không giảm sâu, không từ phóng đại). Chỉ dùng khi trợ lý thật không trả lời. */
const BNM_SAMPLE_POSTS_BEP: Record<string, string> = {
  Facebook: `Trưa nay ăn gì ở Cầu Giấy?

Cơm gà rim gừng — gà ta, nước kho đậm vừa, ăn với dưa cải và canh rau ngót. 55k, ship tận văn phòng.

Rau nhập buổi sáng, chế biến trong ngày.

Đặt qua Zalo bếp: 09xx xxx xxx

#BepNhaMoc #ComVanPhong #ThucDonHomNay`,
  Zalo: `Hôm nay bếp có:
• Cơm gà rim gừng · 55k
• Cơm thịt kho trứng · 50k
• Suất nhẹ gạo lứt – ức gà – rau luộc · 65k
Canh cua rau rút cho mọi suất.

Nhóm từ 5 người, bếp tặng trà tắc cả nhóm và giao lúc 11h45.

Reply "1" để đặt — bếp xác nhận trong 15 phút.`,
  LinkedIn: `Bữa trưa của văn phòng 5–30 người: một đầu mối, khỏi đặt lại mỗi ngày.

Bếp Nhà Mộc nấu cơm trưa cho văn phòng quanh Cầu Giấy và Hà Đông từ năm 2019. Gói cơm văn phòng theo tháng:
• Nhắn số phần trước 10h, bếp xác nhận trong 15 phút
• Giao 11h–11h45, mỗi suất ghi tên người nhận
• Thực đơn đổi mỗi ngày, có suất nhẹ gạo lứt – ức gà
• Đối soát cuối tháng, có hoá đơn

Nhắn Zalo để nhận 5 suất ăn thử cho cả nhóm.

#BepNhaMoc #ComVanPhong`,
  TikTok: `[Video 20 giây, quay bằng điện thoại, ánh sáng cửa sổ buổi sáng]

0–5s: 6h sáng, thùng rau vừa nhập, tay nhặt rau rút.
6–12s: Nồi gà rim gừng sôi lăn tăn, cận cảnh nước kho.
13–18s: Suất cơm đủ món trên khay gỗ: cơm, gà, rau, canh.
19–20s: Chữ trên màn hình: "Cơm nhà, nấu mỗi sáng. Bếp Nhà Mộc — Cầu Giấy."

Caption: Cơm nhà nấu mỗi sáng ở Cầu Giấy. Link đặt cơm trong bio.

#BepNhaMoc #ComNha #HaNoiAnGi`,
  Instagram: `Suất cơm trưa hôm nay của bếp: cơm gạo lứt, ức gà áp chảo, rau củ luộc, canh rau ngót.

Chụp lúc 10h sáng bên cửa sổ bếp Cầu Giấy — món thật, không chỉnh màu.

59k cho suất nhẹ, đặt qua link trong bio.

#BepNhaMoc #ComLanhManh #HaNoiAnTrua`,
};

// Bản Thái Nguyên (NEXT_PUBLIC_SITE_VARIANT=thai-nguyen): mọi màn demo kể chuyện hộ Chè Đồi Nắng.
// Giữ tên BNM_* để các màn đang import không phải đổi.
export const BNM_BRAND_DNA = IS_TEA ? CDN_BRAND_DNA : BNM_BRAND_DNA_BEP;
export const BNM_EXTRACTED_ANSWERS = IS_TEA ? CDN_EXTRACTED_ANSWERS : BNM_EXTRACTED_ANSWERS_BEP;
export const BNM_INTAKE_ANALYSIS = IS_TEA ? CDN_INTAKE_ANALYSIS : BNM_INTAKE_ANALYSIS_BEP;
export const BNM_SAMPLE_POSTS = IS_TEA ? CDN_SAMPLE_POSTS : BNM_SAMPLE_POSTS_BEP;
/** Tên doanh nghiệp demo đang dùng — cho các câu chữ cần nhắc tên. */
export const DEMO_BRAND_NAME = BNM_BRAND_DNA.brand_name;

// Ảnh thương hiệu dùng trong demo. post: ảnh kèm bài đăng; reel: nền video dọc
export const DEMO_ASSETS = IS_TEA
  ? { logo: '/assets/che-doi-nang/logo.png', banner: '/assets/che-doi-nang/banner.jpg', avatar: '/assets/che-doi-nang/avatar.jpg', post: '/tea/render/moc-cau.jpg', reel: '/assets/che-doi-nang/reel.jpg' }
  : { logo: '/assets/bep-nha-moc/logo.jpg', banner: '/assets/bep-nha-moc/banner.jpg', avatar: '/assets/bep-nha-moc/avatar.jpg', post: '/assets/bep-nha-moc/banner.jpg', reel: '/assets/bep-nha-moc/banner.jpg' };
