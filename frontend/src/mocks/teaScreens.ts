// Dữ liệu demo theo từng màn hình cho bản Thái Nguyên (hộ Chè Đồi Nắng, mô phỏng).
// Cùng câu chuyện với docs/CheDoiNang_BrandeaAI.docx: Gói 1 = 14 triệu / 6 tuần, 4 luồng 3,5 + 3 + 4,5 + 3.

export const TEA_BUDGET = 14000000;

// ── Phase 3: Tactics ──
export const TEA_P3_CONTENT = {
  pillars: [
    {
      title: 'Một mẻ chè (từ đồi tới lò)',
      angle: 'Mỗi tuần kể một mẻ chè thật: lứa hái nào, ai hái, sao mấy lượt, ra bao nhiêu cân. Khách mua chè vì tin người làm.',
      tone: 'Mộc, thật, chậm rãi — như bác chủ hộ kể chuyện bên ấm chè',
      formats: ['Ảnh lò sao buổi sớm', 'Video 30 giây quay điện thoại', 'Bài kể chuyện'],
      channels: ['Facebook', 'Zalo OA', 'TikTok'],
      example: 'Mẻ móc câu lứa 3, hái sáng 12/9 trên đồi nhà, sao tay 3 lượt trên chảo gang. Được 6 cân, nước xanh, hậu ngọt. Đặt qua Zalo: nhắn "MC3".',
    },
    {
      title: 'Tem QR truy xuất (cho Bác Bình)',
      angle: 'Khách lớn tuổi sợ chè pha màu, chè trộn. Mỗi túi có tem QR ghi lứa hái, ngày sao, người sao — quét là thấy.',
      tone: 'Đáng tin, cụ thể, không quảng cáo quá lời',
      formats: ['Ảnh cận tem QR', 'Video quét mã', 'Bài hỏi–đáp'],
      channels: ['Facebook', 'Shopee', 'Zalo OA'],
      example: 'Quét mã trên túi: lứa hái 12/9, sao ngày 12/9, người sao: ông Thành. Không hương liệu, không phẩm màu.',
    },
    {
      title: 'Nhắc chè theo lứa qua Zalo',
      angle: 'Khách quen quên chứ không chê. Túi 200g uống hết sau ~45 ngày: Zalo nhắn đúng lúc, kèm lứa chè mới.',
      tone: 'Ân cần, ngắn, không tạo áp lực',
      formats: ['Tin nhắn Zalo mẫu', 'Thẻ nhắc chè trong túi', 'Ưu đãi khách quen'],
      channels: ['Zalo OA', 'Thẻ trong túi chè'],
      example: 'Chào bác Bình, túi móc câu bác lấy hôm 20/7 chắc sắp hết. Lứa thu năm nay đã sao xong, nhà giữ cho bác 2 túi. Bác nhắn "GIỮ" là con gửi.',
    },
    {
      title: 'Quà Tết có tên người làm chè (cho Chị Hương)',
      angle: 'Doanh nghiệp tặng quà Tết cần đẹp, đúng hẹn, có câu chuyện. Hộp chè in logo công ty kèm thẻ kể về đồi chè.',
      tone: 'Trang trọng, ấm, rõ ràng về giá và lịch giao',
      formats: ['Ảnh hộp mẫu', 'Bảng giá theo số lượng', 'Catalog PDF'],
      channels: ['Zalo', 'Email', 'Facebook'],
      example: 'Hộp quà Tết 320k: móc câu 100g + nõn tôm 100g, thẻ kể chuyện đồi chè, in logo công ty từ 30 hộp. Chốt đơn trước 15/12 để kịp giao.',
    },
  ],
};

export const TEA_P3_DESIGN = {
  colors: [
    { hex: '#1F7A3A', name: 'Xanh đồi chè', usage: 'Text chính, logo, nền tối' },
    { hex: '#D7A544', name: 'Vàng đai hộp', usage: 'CTA, nhãn giá, điểm nhấn' },
    { hex: '#B3191F', name: 'Đỏ ép kim', usage: 'Tên nhà chè trên hộp, tem, dấu nhấn' },
    { hex: '#A6CF3C', name: 'Lá chè non', usage: 'Nhãn lứa hái, theo mùa' },
  ],
  typography: {
    heading: 'Noto Serif (Serif) — tiêu đề, tên sản phẩm, thẻ kể chuyện.',
    body: 'Be Vietnam Pro (Sans-serif) — nội dung, đọc rõ trên Zalo và điện thoại.',
  },
  guidelines: [
    'Chụp ở đồi và lò thật, ánh sáng sớm; không ảnh stock, không ảnh AI của chè.',
    'Luôn ghi lứa hái và ngày sao trên ảnh sản phẩm; nền tre, gỗ, giấy dó.',
    'Không dùng "số 1", "ngon nhất"; không chê chè nơi khác; mỗi bài một CTA.',
  ],
};

export const TEA_P3_AGENTS = [
  { role: 'Trợ lý nội dung', avatar: 'bg-pink-500', description: 'Lên lịch bài "Một mẻ chè" mỗi tuần theo lứa hái, viết đúng giọng mộc của chủ hộ, luôn ghi lứa hái và ngày sao.', status: 'Active' },
  { role: 'Trợ lý hình ảnh & bao bì', avatar: 'bg-purple-500', description: 'Giữ Visual DNA: tem QR, túi chè, hộp quà Tết theo bảng màu xanh đồi – vàng nước chè; duyệt ảnh đồi và lò thật.', status: 'Active' },
  { role: 'Trợ lý quảng cáo', avatar: 'bg-blue-500', description: 'Chạy FB/Zalo Ads nhắm Hà Nội, Hải Phòng, Bắc Ninh; mỗi quảng cáo một mã riêng để đo đơn và chi phí mỗi đơn.', status: 'Active' },
  { role: 'Trợ lý quà Tết doanh nghiệp', avatar: 'bg-emerald-500', description: 'Tìm 30 công ty 20–200 người ở Hà Nội cần quà Tết; gửi hộp mẫu và báo giá theo số lượng.', status: 'Active' },
];

export const teaP3Plan = (budget: number, fmt: (v: number) => string) => [
  {
    id: 'TSK-01', name: 'Tem QR truy xuất & thẻ nhắc chè', phase: 'Tuần 1-2', lead: 'Trợ lý hình ảnh & bao bì', budget: fmt(budget * 0.25), status: 'Executing', progress: 60,
    kpis: '100% túi có tem QR | 25% khách quét mã',
    details: 'In tem QR cho mọi túi chè: lứa hái, ngày sao, người sao. Thẻ nhắc chè trong túi mời lưu Zalo nhà để được báo lứa mới.',
    subtasks: [
      { name: 'Trang truy xuất cho từng mẻ chè', done: true },
      { name: 'In 3.000 tem QR', done: true },
      { name: 'Thẻ nhắc chè "Hết chè, nhắn Zalo"', done: false },
      { name: 'Đo tỷ lệ quét mã sau 3 tuần', done: false },
    ],
  },
  {
    id: 'TSK-02', name: 'Ảnh & video đồi chè, lò sao', phase: 'Tuần 1-3', lead: 'Trợ lý nội dung', budget: fmt(budget * 0.215), status: 'Planning', progress: 30,
    kpis: '12 bài "Một mẻ chè" | 6 video ngắn',
    details: 'Hai buổi quay ở đồi lúc hái và ở lò lúc sao (5h30–9h). Ảnh thật, không ảnh stock hay ảnh AI. Lịch đăng 3 bài/tuần.',
    subtasks: [
      { name: 'Kịch bản 6 video ngắn', done: true },
      { name: 'Buổi quay đồi chè (lứa thu)', done: false },
      { name: 'Buổi quay lò sao', done: false },
      { name: 'Mẫu Canva bài "Một mẻ chè"', done: false },
    ],
  },
  {
    id: 'TSK-03', name: 'FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh', phase: 'Tuần 3-6', lead: 'Trợ lý quảng cáo', budget: fmt(budget * 0.32), status: 'Queued', progress: 0,
    kpis: 'Chi phí/đơn < 60k | 300 khách Zalo mới',
    details: 'Quảng cáo dẫn về Zalo OA, nhắm người 35–60 tuổi thích chè Thái. Mỗi nhóm quảng cáo một mã riêng để đo đơn.',
    subtasks: [
      { name: 'KPI tối thiểu cho từng nhóm quảng cáo', done: false },
      { name: 'Đường dẫn Zalo riêng cho từng mẫu', done: false },
      { name: 'Mẫu trả lời khách hỏi giá', done: false },
    ],
  },
  {
    id: 'TSK-04', name: 'Hộp quà Tết mẫu cho 30 công ty', phase: 'Tuần 4-6', lead: 'Trợ lý quà Tết doanh nghiệp', budget: fmt(budget * 0.215), status: 'Queued', progress: 0,
    kpis: '30 hộp mẫu gửi đi | 8 công ty đặt hàng',
    details: 'Hộp 320k in logo công ty từ 30 hộp, kèm thẻ kể chuyện đồi chè. Lò nhận tối đa 6 kg/ngày nên chốt đơn trước 15/12.',
    subtasks: [
      { name: 'Bảng giá theo số lượng (chủ duyệt)', done: false },
      { name: 'Danh sách 30 công ty Cầu Giấy, Thanh Xuân', done: false },
      { name: 'Gửi hộp mẫu & gọi lại sau 5 ngày', done: false },
    ],
  },
];

// ── Phase 4: Execution (Gantt 4 luồng = 14 triệu / 6 tuần) ──
const ms = (id: string, code: string, title: string, startWeek: number, spanWeeks: number, budget: number, status: string, kpi: string, description: string, deliverables: string[]) =>
  ({ id, code, title, weeks: spanWeeks === 1 ? `Tuần ${startWeek}` : `Tuần ${startWeek} - ${startWeek + spanWeeks - 1}`, startWeek, spanWeeks, budget, status, kpi, description, deliverables });

export const TEA_P4_STREAMS = [
  {
    id: 'stream-crm', title: 'Luồng 1: Tem QR truy xuất & nhắc chè qua Zalo (Place + Process)', owner: 'Trợ lý chiến lược & Vận hành', ownerAvatar: 'bg-blue-600', color: 'blue',
    milestones: [
      ms('m1', 'QR-01', 'Tem QR truy xuất cho mọi túi chè', 1, 2, 1500000, 'completed', '100% túi có tem QR; 25% khách quét mã',
        'Mỗi mẻ chè có một trang truy xuất: lứa hái, ngày sao, người sao. In tem dán lên túi 100g, 200g và hộp quà.',
        ['3.000 tem QR theo bảng màu thương hiệu', 'Trang truy xuất cho từng mẻ', 'Bảng đếm lượt quét theo mẻ']),
      ms('m2', 'QR-02', 'Thẻ nhắc chè & Zalo OA nhà chè', 1, 6, 2000000, 'in_progress', 'Khách mua lại trong 60 ngày: 18% → 30%',
        'Thẻ trong túi mời lưu Zalo nhà. Sổ khách hàng ghi ngày mua; sau ~45 ngày Zalo nhắn khách kèm lứa chè mới.',
        ['Zalo OA Chè Đồi Nắng có danh mục chè ghim đầu trang', 'Thẻ nhắc chè "Hết chè, nhắn Zalo"', 'Sổ khách hàng chung (Google Sheet)']),
    ],
  },
  {
    id: 'stream-media', title: 'Luồng 2: Ảnh & video đồi chè, lò sao (Physical Evidence)', owner: 'Trợ lý góc nhìn khách hàng', ownerAvatar: 'bg-amber-600', color: 'amber',
    milestones: [
      ms('m3', 'MED-01', 'Hai buổi quay ở đồi và ở lò sao', 1, 2, 1800000, 'in_progress', '6 video ngắn + 40 ảnh thật',
        'Quay lúc hái (5h30–8h) và lúc sao tay trên chảo gang. Không ảnh stock, không ảnh AI.',
        ['6 video 30 giây cho Reels/TikTok', '40 ảnh đồi, lò, người làm chè', 'Ảnh sản phẩm ghi lứa hái và ngày sao']),
      ms('m4', 'MED-02', 'Lịch đăng "Một mẻ chè" 3 bài/tuần', 2, 5, 1200000, 'in_progress', '12 bài đúng lịch; mỗi bài một CTA',
        'Mỗi tuần kể một mẻ chè thật trên Facebook, Zalo, TikTok. Trợ lý AI soạn nháp, chủ hộ duyệt.',
        ['Mẫu Canva bài "Một mẻ chè"', 'Lịch đăng 6 tuần', 'Kho câu trả lời khách hỏi giá']),
    ],
  },
  {
    id: 'stream-b2b', title: 'Luồng 3: Quảng cáo Hà Nội – Hải Phòng – Bắc Ninh (Promotion)', owner: 'Trợ lý chiến lược', ownerAvatar: 'bg-purple-600', color: 'purple',
    milestones: [
      ms('m5', 'ADS-01', 'FB/Zalo Ads dẫn về Zalo OA', 3, 4, 3000000, 'scheduled', 'Chi phí/đơn < 60k; 300 khách Zalo mới',
        'Nhắm người 35–60 tuổi thích chè Thái ở HN, HP, BN. Mỗi mẫu quảng cáo một đường dẫn Zalo riêng để đo đơn.',
        ['3 mẫu quảng cáo dùng ảnh đồi thật', 'Đường dẫn Zalo riêng cho từng mẫu', 'Báo cáo chi phí / đơn mỗi tuần']),
      ms('m6', 'ADS-02', 'Gian hàng Shopee: ảnh thật & tem QR', 3, 3, 1500000, 'scheduled', 'Shopee: 6% → 10% doanh thu',
        'Thay ảnh gian hàng bằng ảnh đồi và lò thật, ghi lứa hái trên từng sản phẩm. Không giảm giá quá 15%.',
        ['Bộ ảnh gian hàng mới', 'Mô tả sản phẩm có lứa hái', 'Mẫu trả lời đánh giá']),
    ],
  },
  {
    id: 'stream-ops', title: 'Luồng 4: Hộp quà Tết mẫu cho 30 công ty (Product + Price)', owner: 'Trợ lý vận hành', ownerAvatar: 'bg-emerald-600', color: 'emerald',
    milestones: [
      ms('m7', 'TET-01', 'Thiết kế hộp quà Tết 320k in logo công ty', 4, 1, 1000000, 'scheduled', 'Chủ hộ duyệt mẫu hộp',
        'Hộp móc câu 100g + nõn tôm 100g kèm thẻ kể chuyện đồi chè; in logo công ty từ 30 hộp.',
        ['Mẫu hộp và thẻ kể chuyện', 'Bảng giá theo số lượng 30/100/300 hộp']),
      ms('m8', 'TET-02', 'Gửi 30 hộp mẫu & gọi lại', 4, 3, 2000000, 'scheduled', '8 công ty đặt hàng; lò không vượt 6 kg/ngày',
        'Gửi hộp mẫu cho 30 công ty 20–200 người ở Cầu Giấy, Thanh Xuân; gọi lại sau 5 ngày. Chốt đơn trước 15/12.',
        ['Danh sách 30 công ty', 'Kịch bản gọi lại', 'Lịch sao chè theo đơn đã chốt']),
    ],
  },
];

export const TEA_P4_LEDGER = [
  { category: 'Promotion — FB/Zalo Ads HN, HP, BN dẫn về Zalo OA', allocated: 4500000, percentage: '32.1%', targetChannel: 'Facebook · Zalo · Shopee', expectedKpi: 'Chi phí/đơn < 60k; 300 khách Zalo mới', status: 'audited' },
  { category: 'Physical Evidence — Ảnh & video đồi chè, lò sao', allocated: 3000000, percentage: '21.4%', targetChannel: 'Facebook · TikTok', expectedKpi: '6 video + 40 ảnh thật', status: 'audited' },
  { category: 'Product — Hộp quà Tết mẫu cho 30 công ty', allocated: 3000000, percentage: '21.4%', targetChannel: 'Zalo · Email', expectedKpi: '8 công ty đặt hàng', status: 'audited' },
  { category: 'Process — Zalo OA, sổ khách hàng, thẻ nhắc chè', allocated: 2000000, percentage: '14.3%', targetChannel: 'Zalo OA', expectedKpi: 'Mua lại 60 ngày: 18% → 30%', status: 'audited' },
  { category: 'Place — Tem QR truy xuất trên mọi túi chè', allocated: 1500000, percentage: '10.7%', targetChannel: 'Bao bì', expectedKpi: '25% khách quét mã', status: 'audited' },
  { category: 'People — Chủ hộ duyệt bài, con gái trả lời Zalo', allocated: 0, percentage: '0.0%', targetChannel: 'Gia đình', expectedKpi: 'Trả lời Zalo trong 2 giờ', status: 'audited' },
  { category: 'Price — Không giảm quá 15%, tặng thêm thay vì giảm', allocated: 0, percentage: '0.0%', targetChannel: 'Chính sách giá', expectedKpi: 'Giữ giá móc câu 600k/kg', status: 'audited' },
];

// Đơn Zalo lũy kế và doanh thu Zalo/tuần (triệu), ước tính
export const TEA_P4_CHART = [
  { week: 'T1', orders: 10, revenue: 2 },
  { week: 'T2', orders: 30, revenue: 5 },
  { week: 'T3', orders: 60, revenue: 9 },
  { week: 'T4', orders: 100, revenue: 13 },
  { week: 'T5', orders: 150, revenue: 17 },
  { week: 'T6', orders: 210, revenue: 21 },
];

// ── Phase 5: Creative ──
export const TEA_P5_PALETTE = [
  { name: 'Xanh đồi chè', enName: 'Tea Hill Green', hex: '#1F7A3A', role: 'Màu chính (Primary)', usage: 'Text chính, logo, nền tối của bao bì', rgb: 'RGB(31, 122, 58)', bgClass: 'bg-[#1F7A3A]' },
  { name: 'Vàng đai hộp', enName: 'Strap Gold', hex: '#D7A544', role: 'Màu nhấn (Accent)', usage: 'CTA, nhãn giá, tem lứa hái', rgb: 'RGB(215, 165, 68)', bgClass: 'bg-[#D7A544]' },
  { name: 'Lá chè non', enName: 'Young Leaf', hex: '#A6CF3C', role: 'Màu hỗ trợ (Support)', usage: 'Nhãn theo vụ, biểu tượng búp chè', rgb: 'RGB(166, 207, 60)', bgClass: 'bg-[#A6CF3C]' },
  { name: 'Đỏ ép kim', enName: 'Foil Red', hex: '#B3191F', role: 'Màu dấu ấn (Signature)', usage: 'Tên nhà chè trên hộp, băng rôn hạng chè', rgb: 'RGB(179, 25, 31)', bgClass: 'bg-[#B3191F]' },
  { name: 'Trắng sương', enName: 'Morning Mist', hex: '#F6F1E4', role: 'Nền cơ bản (Surface Light)', usage: 'Nền bài đăng, nền website', rgb: 'RGB(246, 241, 228)', bgClass: 'bg-[#F6F1E4]' },
];

export const TEA_P5_CONTENT = {
  zalo: {
    platformName: 'Zalo OA · Nhắc chè khách quen',
    audience: 'Khách đã mua 40–50 ngày trước · gửi 8h sáng',
    copy: `Chào bác Bình, con là Hà ở Chè Đồi Nắng ạ.

Túi móc câu bác lấy hôm 20/7 chắc sắp hết. Lứa thu năm nay đã sao xong:
• Móc câu lứa 3 — hái 12/9, sao tay 3 lượt · 600k/kg
• Nõn tôm — chỉ có 4 kg · 1,2 triệu/kg

Nhà giữ cho bác 2 túi 200g. Bác nhắn "GIỮ" là con gửi chiều nay.`,
    hashtags: '#CheDoiNang #CheTanCuong #LuaThu',
    cta: 'Nhắn "GIỮ"',
    likes: '48', comments: '19', shares: '3',
    toneScores: { warm: 96, authentic: 97, ctaStrength: 88 },
  },
  facebook: {
    platformName: 'Facebook · Một mẻ chè',
    audience: 'Người 35–60 tuổi thích chè Thái ở Hà Nội, Hải Phòng, Bắc Ninh',
    copy: `Mẻ chè sáng nay ra lò lúc 10h.

Búp móc câu lứa 3, hái từ 5h30 trên đồi nhà ở Tân Cương. Bố tôi sao tay 3 lượt trên chảo gang, lửa củi — được 6 cân.

Nước xanh, hương cốm, hậu ngọt. Mỗi túi có tem QR ghi ngày hái, ngày sao và người sao.

Nhắn Zalo nhà để đặt: 09xx xxx xxx`,
    hashtags: '#CheDoiNang #MotMeChe #CheThaiNguyen',
    cta: 'Nhắn Zalo đặt chè',
    likes: '236', comments: '41', shares: '18',
    toneScores: { warm: 93, authentic: 98, ctaStrength: 85 },
  },
  tiktok: {
    platformName: 'Video ngắn TikTok / Reels (Mai phụ trách)',
    audience: 'Persona Mai · người trẻ thích trải nghiệm, tìm chỗ về đồi cuối tuần',
    copy: `KỊCH BẢN 25 GIÂY — quay điện thoại, ánh sáng sớm:

[00:00–00:05] 5h30, sương trên đồi, tay hái "một tôm hai lá".
[00:06–00:12] Chảo gang, lửa củi, tay bố đảo chè — tiếng chè xào xạc.
[00:13–00:19] Rót chè vào chén, nước xanh vàng, khói bốc nhẹ.
[00:20–00:25] Chữ trên màn hình: "Một mẻ chè, một ngày. Chè Đồi Nắng — Tân Cương."

Ghi chú: đăng 3 video/tuần; mời khách về đồi trải nghiệm hái – sao – thử chè 150k/người.`,
    hashtags: '#CheDoiNang #TanCuong #VeDoiChe',
    cta: 'Đặt lịch về đồi trong bio',
    likes: '—', comments: '—', shares: '—',
    toneScores: { warm: 90, authentic: 96, ctaStrength: 82 },
  },
  linkedin: {
    platformName: 'Thư chào quà Tết doanh nghiệp (Zalo / email)',
    audience: 'Người phụ trách quà Tết ở công ty 20–200 người (persona Chị Hương)',
    copy: `Chào chị Hương,

Nhà em là hộ làm chè ba đời ở Tân Cương, Thái Nguyên. Năm nay nhà nhận làm hộp quà Tết cho doanh nghiệp:

1. Hộp 320k: móc câu 100g + nõn tôm 100g, thẻ kể chuyện đồi chè.
2. In logo công ty từ 30 hộp, có tem QR truy xuất từng mẻ.
3. Lò sao tay chỉ làm được 6 kg/ngày, nên nhà chốt đơn trước 15/12.
4. Có hoá đơn, giao tận văn phòng ở Hà Nội.

Nếu chị muốn, nhà gửi 1 hộp mẫu để chị xem trước.`,
    hashtags: '#CheDoiNang #QuaTetDoanhNghiep',
    cta: 'Nhận 1 hộp mẫu',
    likes: '—', comments: '—', shares: '—',
    toneScores: { warm: 88, authentic: 96, ctaStrength: 93 },
  },
};

export const TEA_P5_PACKAGING = [
  { title: 'Tem QR truy xuất từng mẻ', subtitle: 'Dán trên mọi túi 100g, 200g và hộp quà', tag: 'Mỗi mẻ một mã',
    detail: 'Tem tròn 3 cm, nền giấy dó, chữ xanh đồi chè. Quét ra trang ghi lứa hái, ngày sao, người sao và ảnh mẻ chè.',
    features: ['Ghi lứa hái và ngày sao', 'Đếm lượt quét theo mẻ', 'Chống nhầm với chè trôi nổi'] },
  { title: 'Thẻ nhắc chè & hướng dẫn pha', subtitle: 'Bỏ vào mọi túi chè', tag: 'Kéo khách quen quay lại',
    detail: 'Thẻ 9×5,5 cm: mặt trước cách pha 80–90°C, 3–5 g cho 150–200 ml; mặt sau mời lưu Zalo nhà để được báo lứa mới.',
    features: ['Pha đúng thì chè ngon hơn', 'QR lưu Zalo nhà chè', 'Không giảm giá, tặng thêm khi đặt lại'] },
  { title: 'Hộp quà Tết in logo doanh nghiệp', subtitle: 'Từ 30 hộp, chốt trước 15/12', tag: 'Quà có câu chuyện',
    detail: 'Hộp quà giấy cứng màu xanh đồi chè, đai vàng hoa văn, thẻ kể chuyện ba thế hệ làm chè. Logo doanh nghiệp in nhũ vàng nước chè.',
    features: ['Theo bảng màu thương hiệu', 'Giới hạn theo công suất lò', 'Có hoá đơn'] },
];

export const TEA_P5_SHOT_BRIEF = 'KỊCH BẢN CHỤP ẢNH THẬT (luật thương hiệu: không ảnh AI, không ảnh stock) — 05:30 đồi chè còn sương, chụp ngược sáng tay hái "một tôm hai lá"; 10:00 cận chảo gang lửa củi, tay đảo chè, có khói; 14:00 chè trên nia tre, ánh sáng cửa sổ; 16:00 sản phẩm trên nền giấy dó, ghi rõ lứa hái và ngày sao; chén chè nước xanh vàng đặt cạnh túi có tem QR. Điện thoại, chế độ ảnh thường, không filter nặng.';

// ── Phase 6: Trợ lý Zalo CSKH ──
export const TEA_P6_GREETING = 'Dạ nhà chè chào anh/chị ạ. Em là trợ lý Zalo của Chè Đồi Nắng, trả lời theo đúng hồ sơ nhà: các loại chè, bảng giá, lứa hái, quà Tết doanh nghiệp và quy tắc khuyến mãi. Anh/chị thử một câu hỏi bên dưới nhé.';

export const TEA_P6_QUESTIONS = [
  {
    q: 'Công ty mình 40 người ở Cầu Giấy, đặt quà Tết in logo được không?',
    ans: 'Dạ được ạ. Nhà nhận hộp quà Tết in logo công ty từ 30 hộp: mỗi hộp 320k gồm móc câu 100g, nõn tôm 100g và thẻ kể chuyện đồi chè, có tem QR truy xuất từng mẻ.\n\nLò sao tay của nhà làm được khoảng 6 kg/ngày nên nhà chốt đơn trước 15/12 để kịp giao. Có hoá đơn, giao tận văn phòng ở Hà Nội.\n\nChị muốn nhà gửi 1 hộp mẫu trước không ạ?',
    source: 'CheDoiNang_BrandeaAI.docx · Mục 7.1 (quà Tết) & 4.5 (CTA)',
    conf: 97.6,
  },
  {
    q: 'Chè nhà có pha màu không? Sao nước xanh thế?',
    ans: 'Dạ nhà không dùng phẩm màu hay hương liệu ạ. Nước xanh vàng là do búp non hái sáng và sao trong ngày.\n\nMỗi túi có tem QR, anh/chị quét là thấy lứa hái, ngày sao và người sao của đúng mẻ đó. Anh/chị pha nước 80–90°C, đừng dùng nước sôi già thì nước sẽ xanh và ngọt hậu hơn.',
    source: 'CheDoiNang_BrandeaAI.docx · Mục 4.3 (viết đúng) & 4.8 (hình ảnh)',
    conf: 98.8,
  },
  {
    q: 'Có giảm 50% cho đơn 5kg không nhà?',
    ans: 'Dạ nhà không giảm giá sâu ạ, tối đa 15% theo quy tắc của nhà. Với đơn 5 kg móc câu, nhà tặng thêm 2 túi 100g và miễn phí ship đi Hà Nội, Hải Phòng, Bắc Ninh.\n\nAnh/chị muốn lấy lứa thu vừa sao hay đợi lứa đông ạ?',
    source: 'CheDoiNang_BrandeaAI.docx · Mục 4.6 (không giảm quá 15%) & 4.10',
    conf: 99.0,
  },
];

export const TEA_P6_FALLBACK = (text: string) => `Dạ nhà đã ghi nhận câu hỏi của anh/chị về "${text}".\n\nCâu này chưa có trong hồ sơ nhà, nên em chuyển cho chú Thành trả lời trực tiếp qua Zalo trong 2 giờ (7h–20h) để không trả lời sai ạ.`;

export const TEA_P6_KNOWLEDGE = [
  { name: 'CheDoiNang_BrandeaAI.docx', vectors: '40 bảng · 9 chương', accuracy: 'Nguồn gốc', status: 'Indexed & Ready', desc: 'Hồ sơ hộ, sản phẩm & bảng giá, 3 persona, lịch sử chiến dịch, kịch bản Tết' },
  { name: 'quy_chuan_thuong_hieu (Mục 4)', vectors: '10 quy tắc', accuracy: 'Bắt buộc', status: 'Indexed & Ready', desc: 'Không "số 1/ngon nhất", không chê chè nơi khác, 1 CTA, luôn ghi lứa hái + ngày sao' },
  { name: 'lich_lua_hai_va_me_sao.csv', vectors: '38 mẻ', accuracy: 'Bắt buộc', status: 'Indexed & Ready', desc: 'Ngày hái, ngày sao, người sao, số cân của từng mẻ (nguồn của tem QR)' },
  { name: 'mau_tra_loi_zalo.txt', vectors: 'Mẫu nhắc chè', accuracy: 'Tham khảo', status: 'Indexed & Ready', desc: 'Xưng "nhà", giọng mộc, ân cần, không quảng cáo quá lời' },
];

export const TEA_P6_GUARDRAILS = [
  { title: 'Không nhận quá công suất lò (6 kg/ngày)', status: 'Enforced', rule: 'Đơn quà Tết cộng dồn vượt lịch sao thì hẹn ngày giao sau, không hứa giao trước 15/12 khi lò đã kín.' },
  { title: 'Không giảm quá 15%, không áp lực giả', status: 'Enforced', rule: 'Không "xả kho", "chỉ hôm nay"; ưu tiên tặng thêm túi nhỏ hoặc miễn ship thay vì cắt giá.' },
  { title: 'Hỏi về phẩm màu, chè giả: trả lời bằng bằng chứng', status: 'Active', rule: 'Luôn dẫn tem QR, lứa hái và ngày sao; không chê chè nơi khác; câu hỏi về an toàn thực phẩm chuyển chủ hộ.' },
];

// ── Design Studio ──
export const TEA_DS_ASSETS = {
  logo_url: '/assets/che-doi-nang/logo.png',
  banner_url: '/assets/che-doi-nang/banner.jpg',
  avatar_url: '/assets/che-doi-nang/avatar.jpg',
  color_palette: [
    { hex: '#1F7A3A', name: 'Xanh đồi chè (Chính)' },
    { hex: '#D7A544', name: 'Vàng đai hộp (Nhấn)' },
    { hex: '#A6CF3C', name: 'Lá chè non (Hỗ trợ)' },
    { hex: '#F6F1E4', name: 'Trắng sương (Nền)' },
  ],
  typography: { heading: 'Noto Serif, serif', body: 'Be Vietnam Pro, sans-serif' },
};

export const TEA_DS_BLOCKS = [
  { type: 'HeroBlock', title: 'Chè Đồi Nắng', subtitle: 'Chè Tân Cương ba đời sao tay — mỗi túi ghi lứa hái và ngày sao', image_url: TEA_DS_ASSETS.banner_url, primary_color: '#1F7A3A' },
  { type: 'MissionBlock', headline: 'Từ "chè Thái" chung chung đến tên một nhà làm chè', body_text: 'Hơn nửa sản lượng của nhà đi qua thương lái và ra chợ dưới tên chung. Bộ nhận diện này giúp khách gọi đúng tên Chè Đồi Nắng: cùng một giọng kể, một bảng màu, một cách chụp đồi và lò trên mọi bài đăng, túi chè và hộp quà.', accent_color: '#1F7A3A', features: [
    { title: 'Sao tay trên chảo gang', desc: 'Ba thế hệ sao chè bằng lửa củi; mỗi mẻ sao 3 lượt, ghi tên người sao.' },
    { title: 'Biết rõ từng lứa hái', desc: 'Tem QR ghi ngày hái, ngày sao và đồi chè của từng mẻ.' },
  ]},
  { type: 'StatsBlock', headline: 'Chè Đồi Nắng hôm nay', background_color: '#1F7A3A', accent_color: '#F6F1E4', stats: [
    { value: '3', label: 'Thế hệ làm chè' },
    { value: '2,4 ha', label: 'Đồi chè nhà + 11 hộ liên kết' },
    { value: '2', label: 'Lò sao tay' },
    { value: 'OCOP 3★', label: 'Đang làm hồ sơ 4 sao' },
  ]},
  { type: 'PaletteBlock', colors: ['#1F7A3A', '#D7A544', '#A6CF3C', '#B3191F', '#F6F1E4'], description: 'Xanh đồi chè cho chữ và logo, vàng đai hộp cho nhãn giá và lời kêu gọi, lá chè non cho nhãn theo vụ, đỏ ép kim cho tên nhà chè, trắng sương làm nền.' },
  { type: 'TypographyBlock', heading_font: 'Noto Serif', body_font: 'Be Vietnam Pro', rationale: 'Serif có dấu tiếng Việt đẹp cho tên sản phẩm và thẻ kể chuyện; sans cho nội dung, đọc rõ trên Zalo và điện thoại.' },
  { type: 'BeforeAfterBlock', headline: 'Hình ảnh: từ ảnh chụp vội đến câu chuyện một mẻ chè', before_text: 'Ảnh túi chè trên nền gạch, chụp lúc rảnh, không ghi lứa hái, mỗi bài một kiểu chữ.', after_text: 'Đồi lúc sương sớm, tay đảo chè trên chảo gang, chén chè nước xanh; sản phẩm trên nền giấy dó, luôn ghi lứa hái và ngày sao.', accent_color: '#A6CF3C' },
  { type: 'TestimonialBlock', quote: 'Kể như bác chủ hộ bên ấm chè — mộc, thật, không quảng cáo quá lời.', author: 'Câu định vị giọng nói', role: 'Quy chuẩn thương hiệu Chè Đồi Nắng', background_color: '#F6F1E4', text_color: '#1F7A3A' },
  { type: 'GalleryBlock', screen_url: TEA_DS_ASSETS.banner_url, app_name: 'Ảnh đồi và lò thật — không dùng ảnh stock hay ảnh AI' },
];

export const teaDeck = (deckTemplate: string) => [
  { id: 'slide_1', type: 'title', title: 'CHÈ ĐỒI NẮNG: CHÈ TÂN CƯƠNG CÓ TÊN NGƯỜI LÀM', subtitle: deckTemplate === 'pitch_deck' ? 'Kế hoạch bán lẻ & quà Tết doanh nghiệp 2027' : 'Brand & Marketing Proposal 2026', speakerNotes: 'Mở bằng ảnh đồi chè lúc sương sớm. Câu định vị: chè Tân Cương biết rõ người làm.' },
  { id: 'slide_2', type: 'content', title: 'Vấn Đề: Chè Ngon Nhưng Mất Tên Dọc Đường', content: [
    'Doanh thu 180–260 triệu/tháng, biên lợi nhuận ròng 11%.',
    '52% sản lượng bán qua thương lái, giá thấp hơn bán lẻ 20–30%.',
    'Chỉ 18% khách mua lại trong 60 ngày — khách quên, không phải chè dở.',
  ], speakerNotes: 'Số liệu lấy từ hồ sơ hộ, mục 1.4 và 1.6.' },
  { id: 'slide_3', type: 'content', title: 'Giải Pháp: Để Khách Nhớ Tên Nhà Chè', content: [
    'Tem QR truy xuất trên mọi túi: lứa hái, ngày sao, người sao.',
    'Nhắc khách quen qua Zalo khi túi chè sắp hết, kèm lứa mới.',
    'Hộp quà Tết in logo cho doanh nghiệp (persona Chị Hương).',
  ], speakerNotes: 'Tặng thêm thay vì giảm giá — đúng quy tắc khuyến mãi mục 4.6 (tối đa 15%).' },
  { id: 'slide_4', type: 'metric', title: 'Chỉ Tiêu 6 Tuần (KPIs)', metrics: [
    { label: 'Khách mua lại 60 ngày', value: '18% → 30%' },
    { label: 'Công ty đặt quà Tết', value: '8' },
    { label: 'Khách Zalo mới', value: '300' },
  ], speakerNotes: 'Đưa tỷ trọng thương lái từ 52% xuống 40% (khoảng 565 kg/năm) thêm khoảng 64 triệu/năm, tức ~5 triệu/tháng.' },
  { id: 'slide_5', type: 'content', title: 'Lộ Trình 6 Tuần — Ngân Sách 14 Triệu', content: [
    'Tuần 1–2: In tem QR, quay đồi và lò sao, mở Zalo OA.',
    'Tuần 3–4: FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh, 3 bài "Một mẻ chè"/tuần.',
    'Tuần 4–6: Gửi 30 hộp quà mẫu, gọi lại, chốt đơn Tết trước 15/12.',
  ], speakerNotes: 'Ngân sách trong trần 6–10 triệu/tháng, chủ hộ duyệt từng khoản.' },
];

// ── Content Lab (phân tích nguồn mẫu) ──
export const TEA_CL_SOURCE = { title: 'Kênh một hộ chè Tân Cương — Bài phân tích thực chiến', description: 'Phân tích cách một hộ chè cùng vùng kể chuyện trên mạng xã hội.', content: 'Dữ liệu bóc tách từ video và bài đăng của một hộ chè cùng vùng. Dùng làm benchmarking cho Chè Đồi Nắng.' };
export const TEA_CL_REPORT = {
  vibe_summary: 'Mộc, thật & ân cần',
  vibe_keywords: ['Một mẻ chè', 'Lứa hái', 'Sao tay', 'Không quảng cáo quá lời'],
  vibe_analysis: 'Nội dung mạnh nhất là cảnh làm thật: tiếng chè xào trên chảo gang, khói lò, tay hái lúc sương sớm. Khách tin vì thấy quy trình, không vì tính từ.',
  vibe_and_tone: 'Mộc, chậm rãi, ân cần — như bác chủ hộ kể chuyện bên ấm chè.',
  visual_style: 'Đồi sương sớm & lò sao',
  visual_colors: ['Xanh đồi chè #1F7A3A', 'Vàng đai hộp #D7A544', 'Trắng sương #F6F1E4'],
  visual_analysis: 'Ánh sáng sớm, ngược sáng trên đồi; cận cảnh búp "một tôm hai lá" và chén chè nước xanh vàng. Nền tre, gỗ, giấy dó.',
  copywriting_hooks: ['Mở bằng giờ và việc thật: "5h30, sương còn trên lá…".', 'Ghi rõ lứa hái, ngày sao, số cân của mẻ.', 'Một CTA duy nhất: "Nhắn Zalo nhà để đặt".'],
  target_audience: [
    'Bác Bình — người uống chè lâu năm ở Hải Phòng, sợ chè pha màu.',
    'Chị Hương — phụ trách quà Tết cho công ty ở Cầu Giấy.',
    'Mai — người trẻ thích trải nghiệm, tìm chỗ về đồi cuối tuần.',
  ],
  learning_actions: ['Mỗi tuần một bài "Một mẻ chè" có số liệu thật của mẻ.', 'Quay video hái – sao – pha 25 giây, đăng 3 lần/tuần.', 'Gắn tem QR và nhắc khách quét trong mọi bài sản phẩm.'],
  community_feedback: { sentiment: 'Tích cực & tin tưởng', key_themes: ['Hỏi giá theo loại', 'Hỏi có pha màu không', 'Muốn về đồi trải nghiệm'], audience_quotes: ['Nhìn chảo chè mà nhớ nhà ngoại', 'Cuối tuần cho về đồi hái chè được không nhà?'] },
  deep_transcript_analysis: ['Giọng kể đời thường, nói về đồi, lửa, tay người sao.', 'Không dùng "số 1", "ngon nhất"; để bằng chứng tự nói.'],
};
export const TEA_TRENDS = ['Chè móc câu lứa thu', 'Quà Tết doanh nghiệp', 'Tem QR truy xuất chè', 'Về đồi hái chè cuối tuần'];

// Nghiên cứu thị trường (fallback demo) — số ngành lấy từ docs/ThaiNguyen_Tea_Research.md
export const TEA_MARKET_RESEARCH = {
  tam_sam_som: { TAM: "14.800 Tỷ VNĐ (giá trị ngành chè tỉnh)", SAM: "~1.200 Tỷ VNĐ (ước tính)", SOM: "~3 Tỷ VNĐ (mục tiêu của hộ)", CAGR: "~8% (ước tính)" },
  market_gap: "Chè Thái Nguyên nổi tiếng cả nước nhưng phần lớn hộ nhỏ bán qua thương lái, khách thành phố không biết chè mình uống của nhà ai, nhiều chè trôi nổi gắn mác Tân Cương. Khoảng trống: một hộ chè có tên, có mặt người làm, có tem QR ghi lứa hái và ngày sao — bán thẳng cho khách quen qua Zalo và làm quà Tết doanh nghiệp.",
  competitors: [
    { name: "Thương lái & sạp chè chợ đầu mối", strengths: "Thu mua số lượng lớn, trả tiền ngay", pain_points: "Ép giá vụ hè, trộn chè nhiều vùng, người mua không truy được nguồn" },
    { name: "Thương hiệu chè lớn đã có hệ thống đại lý", strengths: "Bao bì chuyên nghiệp, có mặt ở siêu thị và sàn TMĐT", pain_points: "Khó kể câu chuyện một gia đình, giá hộp quà cao" },
    { name: "Gian hàng chè online không rõ nguồn", strengths: "Giá rẻ, quảng cáo nhiều", pain_points: "Chè pha màu, ướp hương; khách mất niềm tin vào 'chè Thái'" },
  ],
};
