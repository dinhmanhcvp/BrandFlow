// Hồ sơ hộ chè "Chè Đồi Nắng" (Tân Cương, Thái Nguyên) — nhân vật demo của bản Thái Nguyên.
// Viết theo docs/CheDoiNang_BrandFlow.docx; cùng cấu trúc với bepNhaMocProfile.ts để mọi màn dùng chung.
// Hộ kinh doanh giả định: mọi con số là số liệu mô phỏng.

export const CDN_BRAND_DNA = {
  brand_name: 'Chè Đồi Nắng',
  industry: 'Nông sản — Hộ kinh doanh chè Tân Cương',
  core_value: 'Chè sao tay — Nguồn gốc rõ — Mua tận gốc',
  positioning: '"Chè Tân Cương có tên, có đồi, có lò" cho người uống chè mỗi ngày và người mua chè làm quà: quét mã là thấy lứa hái, ngày sao, người sao.',
  brand_archetype: 'The Caregiver (Người giữ nghề) + The Sage (Người hiểu chè)',
  tone_of_voice: 'Mộc, chậm rãi, thật thà — như người làm chè mời khách ngồi uống một chén',
  core_usps: [
    'Sao tay trên chảo gang, mẻ nhỏ 2–3 kg, ghi ngày sao trên từng túi',
    'Tem QR truy xuất từng lứa: đồi, ngày hái, ngày sao, người sao',
    'Nhắc chè theo lứa qua Zalo, giao tận nhà, đổi túi nếu khác vị',
  ],
  target_audience: 'Người uống chè hằng ngày ở Hà Nội, Hải Phòng, Bắc Ninh; công ty mua quà Tết cho đối tác; khách trẻ tìm trải nghiệm hái chè ở Tân Cương',
  color_palette: ['#1E4D2B', '#E9DFC4', '#6E8B3D', '#B8892B', '#F6F1E4'],
  strict_rules: [
    'Không dùng từ phóng đại: số 1, ngon nhất, đặc sản số 1',
    'Không chê chè nhà khác hay vùng chè khác',
    'Mỗi bài đăng chỉ một lời mời (CTA)',
    'Bài sản phẩm luôn ghi lứa hái và ngày sao',
    'Không giảm giá quá 15%, không xả hàng cận Tết',
    'Không dùng ảnh stock hay ảnh AI của chè và đồi chè',
  ],
  target_personas: [
    'Bác Bình, 62 — hưu trí ở Hải Phòng, uống chè mỗi sáng 30 năm, sợ chè tẩm màu',
    'Chị Hương, 38 — kế toán công ty ở Hà Nội, lo 40–80 hộp quà Tết cho đối tác',
    'Mai, 26 — nhân viên văn phòng Hà Nội, tìm trải nghiệm hái chè cuối tuần qua TikTok',
  ],
};

export const CDN_EXTRACTED_ANSWERS = {
  'Tên doanh nghiệp': 'Chè Đồi Nắng',
  company_name: 'Chè Đồi Nắng',
  'Mô hình kinh doanh': 'Hộ kinh doanh chè gia đình 3 thế hệ ở xóm Nam Đồng, xã Tân Cương, TP Thái Nguyên, đăng ký từ 2016. 2,4 ha đồi tự canh tác + búp tươi của 11 hộ liên kết, 2 lò sao (sao tay và máy sao quay), 6 lao động gia đình + 8 thời vụ. Bán chè móc câu 600k/kg, chè búp 350k/kg, nõn tôm 1,2 triệu/kg, hộp quà Tết 320k.',
  'Khách hàng mục tiêu': '3 persona: Bác Bình (uống chè hằng ngày, mua đều 4–6 kg/năm), Chị Hương (quà Tết doanh nghiệp — giá trị cao nhất), Mai (trải nghiệm hái chè, lan toả qua TikTok).',
  'Thực trạng Pain Points': 'Doanh thu 180–260 triệu/tháng, biên lãi ròng ~11%. 52% sản lượng bán qua thương lái dưới tên chung "chè Thái", giá thấp hơn bán lẻ 20–30%. Khách online sợ chè tẩm màu. 45% doanh thu dồn vào 10 tuần cuối năm. Không có người làm marketing, số khách quen nằm trong sổ tay, tỷ lệ mua lại 60 ngày chỉ 18%.',
  'Mục tiêu Chiến lược': '3–6 tháng: bán lẻ trực tiếp từ 48% lên 60%, tem QR truy xuất trên mọi túi, 25 đơn quà Tết doanh nghiệp, tỷ lệ mua lại 60 ngày lên 35%, 3 dòng chè chủ lực có tên.',
  'Ngân sách (OPEX)': '6–10 triệu VND/tháng cho marketing (chủ hộ duyệt từng khoản). Không có người làm thiết kế hay nội dung chuyên trách; con gái chủ hộ đăng bài buổi tối.',
};

export const CDN_INTAKE_ANALYSIS = {
  company_name: 'Chè Đồi Nắng',
  expert_business_analysis: {
    financial_health: 'Doanh thu khoảng 2,5 tỷ/năm (180–260 triệu/tháng), biên lãi ròng giảm từ 15% xuống 11% trong 3 năm. 52% sản lượng bán qua thương lái với giá thấp hơn bán lẻ 20–30%; công hái và giá búp tươi tăng 10–12%/năm nhưng giá thu mua đứng yên.',
    operational_bottlenecks: 'Cận Tết thiếu người đóng hộp, dễ giao trễ đơn quà. Tháng 4–8 chè hè bán chậm, lò còn dư công suất. Đơn Zalo, Facebook và Shopee ghi ở ba nơi khác nhau, không ai theo dõi khách mua lại.',
    brand_equity_assessment: 'Khách nhớ "chè ông Thành ở Tân Cương" chứ không nhớ tên Chè Đồi Nắng. Túi chè in đơn giản, chưa có tem truy xuất; ảnh đăng lẫn ảnh điện thoại mờ và ảnh mạng; lịch đăng bài theo lúc rảnh.',
    strategic_recommendation: '1) Dán tem QR truy xuất từng lứa lên mọi túi chè. 2) Mỗi đơn kèm thẻ "nhắc chè" mời đặt lại qua Zalo. 3) Chọn 3 dòng chè chủ lực và đăng nhật ký mẻ sao trước 9h sáng. 4) Ra gói quà Tết doanh nghiệp in logo, nhận đơn từ tháng 10.',
  },
  strategic_marketing_audit: {
    trust_score: 78,
    competitive_positioning: 'Ở giữa chè chợ không tên và chè hộp thương hiệu lớn: nguồn gốc rõ hơn, sao tay hơn, giá tận gốc. Đang bị kéo vào cuộc đua giá của chè chợ khi bán qua thương lái.',
    core_competences: [
      'Tay nghề sao tay 3 thế hệ, vị chè ổn định từng lô',
      'Tự canh tác 2,4 ha và kiểm soát búp tươi của 11 hộ liên kết',
      'Quan hệ thân với khách quen, nhớ khẩu vị từng người',
    ],
    marketing_objectives: [
      'Ít nhất 30% khách mua lần đầu trên sàn chuyển sang đặt Zalo lần sau',
      'Xây nhận diện cho 3 dòng chè chủ lực có tên',
      'Lượt quét QR đạt trên 20% số túi bán ra; đánh giá sàn giữ 4,7+',
    ],
    macro_environment_pestle: [
      'Người tiêu dùng ngày càng lo chè tẩm màu, chè giả mác vùng — truy xuất nguồn gốc thành lợi thế',
      'Chương trình OCOP và chính sách hỗ trợ nâng giá trị sản phẩm chè của tỉnh Thái Nguyên',
      'Du lịch trải nghiệm vùng chè và quà Tết doanh nghiệp tăng ở nhóm khách Hà Nội',
    ],
  },
  visual_brand_dna: {
    visual_archetype: 'Mộc, sáng, có hơi sương — đồi chè buổi sớm, chảo gang, chén sứ trắng, nước chè vàng sánh',
    primary_colors: ['#1E4D2B', '#B8892B', '#6E8B3D', '#F6F1E4'],
    typography_style: 'Serif Noto Serif cho tiêu đề, Sans Be Vietnam Pro cho nội dung, tối đa 2 font',
    moodboard_keywords: ['Sương sớm trên đồi', 'Chảo gang sao chè', 'Chén sứ trắng', 'Nước chè vàng sánh', 'Bàn tay hái một tôm hai lá'],
  },
};

/** Bài mẫu đúng quy chuẩn hồ sơ (một lời mời, ghi lứa hái và ngày sao, không phóng đại). Chỉ dùng khi trợ lý thật không trả lời. */
export const CDN_SAMPLE_POSTS: Record<string, string> = {
  Facebook: `Mẻ chè sáng nay sao lúc 5 giờ, chảo gang thứ hai của nhà.

Búp hái hôm qua ở đồi phía nam, một tôm hai lá. Sao 3 lượt, vò tay giữa các lượt — mẻ 2,5 kg búp còn lại chừng 6 lạng chè khô.

Lứa thu tháng 10, ghi ngày sao trên từng túi.

Nhắn Zalo nhà Đồi Nắng để đặt: 09xx xxx xxx

#CheDoiNang #CheTanCuong #MotMeChe`,
  Zalo: `Chào bác, lứa thu cuối năm nhà vừa sao xong:
• Chè móc câu đặc biệt · 600k/kg
• Chè búp Tân Cương · 350k/kg
• Nõn tôm hộp quà · 1,2tr/kg
Túi nào cũng có tem QR xem đồi và ngày sao.

Bác cần nhà gửi 5 lạng như lần trước không ạ?

Reply "1" — nhà gửi trong ngày, trả tiền khi nhận.`,
  LinkedIn: `Quà Tết cho đối tác: một hộp chè có tên người làm ra nó.

Chè Đồi Nắng là hộ chè 3 thế hệ ở Tân Cương, Thái Nguyên. Gói quà Tết doanh nghiệp 2027:
• 3 mẫu hộp từ 320.000đ, in logo công ty trên đai hộp
• Mỗi hộp có tem QR truy xuất lứa hái và ngày sao
• Báo giá trong 24 giờ, có hoá đơn
• Hạn nhận đơn in logo: 15/12

Nhắn Zalo để nhận 2 hộp mẫu nếm thử trước khi chốt số lượng.

#CheDoiNang #QuaTetDoanhNghiep`,
  TikTok: `[Video 25 giây, quay điện thoại, sương sớm trên đồi]

0–6s: 5h30 sáng, tay hái một tôm hai lá, sương còn trên lá.
7–15s: Chảo gang, tay đảo chè, tiếng xèo nhẹ, khói mỏng.
16–22s: Rót chén nước vàng sánh, hơi nóng bốc lên.
23–25s: Chữ trên màn hình: "Một mẻ chè đi từ đồi về chén mất 18 tiếng. Chè Đồi Nắng — Tân Cương."

Caption: Chè sao tay ở Tân Cương. Link đặt chè trong bio.

#CheDoiNang #CheThaiNguyen #TanCuong`,
  Instagram: `Chén chè đầu tiên của lứa thu: nước vàng sánh, chát dịu, hậu ngọt lâu.

Chụp lúc 6h sáng bên lò sao ở Tân Cương — chè thật, không chỉnh màu.

Chè móc câu đặc biệt 600k/kg, đặt qua link trong bio.

#CheDoiNang #CheTanCuong #TeaTime`,
};

/** Phiên tranh luận dự phòng (khi API không trả lời) — chốt Gói 1: 14 triệu / 6 tuần, 4 luồng cộng đúng 14 triệu. */
export const CDN_DEBATE_FALLBACK = {
  logs: [
    { agent: 'STRATEGY', role: 'Trợ lý chiến lược', message: 'Mùa chè thu và Festival Trà là cơ hội lớn nhất năm. Đề xuất 25.000.000đ chạy quảng cáo diện rộng toàn miền Bắc và mời 3 KOL du lịch – ẩm thực về Tân Cương quay video, kỳ vọng 40.000 lượt tiếp cận.' },
    { agent: 'SYSTEM', role: 'Công cụ tính toán tài chính', message: 'CẢNH BÁO KIỂM TOÁN: 25.000.000đ vượt 11.000.000đ so với trần dòng tiền an toàn của hộ (14 triệu cho 6 tuần ≈ 10 triệu/tháng, trần trên của hồ sơ).' },
    { agent: 'FINANCE', role: 'Trợ lý tài chính', message: 'Bác bỏ kịch bản 25 triệu. Biên lãi ròng của Chè Đồi Nắng chỉ 11% và 52% sản lượng đang bán qua thương lái. Tiền phải đi vào việc giữ giá trị mỗi kg chè — tem truy xuất, khách quen — chứ không vào lượt xem. Trần 14.000.000đ.' },
    { agent: 'OPERATIONS', role: 'Trợ lý vận hành', message: 'Lò sao tay chỉ ra khoảng 6 kg chè móc câu khô mỗi ngày. Nếu quảng cáo đẩy 300 đơn/tuần sẽ thiếu hàng giữa chiến dịch. Giới hạn 40 đơn đặt trước mỗi tuần và chuẩn bị bao bì, tem QR trước 2 tuần.' },
    { agent: 'DECIDER', role: 'Người quyết định', message: 'Chốt 14.000.000đ: tem QR truy xuất và thẻ nhắc chè, bộ ảnh thật ở đồi và lò, quảng cáo nhắm vùng cho bài "Một mẻ chè", hộp mẫu quà Tết cho 30 công ty. Đo bằng mã QR riêng từng lứa.' },
  ],
  plan: {
    executive_summary: {
      campaign_name: 'Bán tận gốc & Khách quen Zalo',
      campaign_summary: 'Chuyển dần sản lượng từ thương lái sang bán lẻ trực tiếp: tem QR truy xuất làm khách ngoài tỉnh yên tâm mua lần đầu, thẻ nhắc chè kéo khách về Zalo cho lần sau, và gói quà Tết doanh nghiệp đưa doanh thu Tết vào đơn đặt trước.',
      total_investment_vnd: 14000000,
    },
    activity_and_financial_breakdown: [
      { phase_name: 'Phase 1: Dựng nền tin cậy', activities: [ { activity_name: 'In tem QR truy xuất từng lứa & thẻ "nhắc chè" kèm đơn', cost_vnd: 3500000 }, { activity_name: 'Chụp ảnh, quay video thật ở đồi và lò sao', cost_vnd: 3000000 } ] },
      { phase_name: 'Phase 2: Kéo khách mua tận gốc', activities: [ { activity_name: 'Quảng cáo Facebook/Zalo nhắm Hà Nội, Hải Phòng, Bắc Ninh cho chuỗi "Một mẻ chè"', cost_vnd: 4500000 } ] },
      { phase_name: 'Phase 3: Quà Tết doanh nghiệp', activities: [ { activity_name: 'Hộp mẫu nếm thử & catalogue cho 30 công ty ở Hà Nội', cost_vnd: 3000000 } ] },
    ],
  },
};
