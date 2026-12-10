// Bộ form kế hoạch A1–C4 cho hộ chè demo "Chè Đồi Nắng" (Tân Cương, Thái Nguyên) — bản Thái Nguyên.
// Cùng khoá và cấu trúc với BEP_NHA_MOC_FORMS_MOCK; số liệu khớp mocks/cheDoiNangProfile.ts:
// doanh thu ~210 triệu/tháng (2,5 tỷ/năm), 52% qua thương lái, marketing 6–10 triệu/tháng.
export const CHE_DOI_NANG_FORMS_MOCK: Record<string, any> = {
 "a1-mission": {
  role: "Hộ chè gia đình ở Tân Cương bán chè sao tay có tên, có đồi, có lò — mua tận gốc, quét mã là thấy nguồn gốc.",
  role_rationale: "Hơn nửa sản lượng hiện ra chợ dưới tên chung \"chè Thái\" qua thương lái. Định vị \"có tên, có đồi, có lò\" biến nguồn gốc rõ ràng — thứ mà chè trôi nổi không có — thành lý do để khách trả đúng giá bán lẻ và quay lại mua tiếp.",
  business_def: "Chè Đồi Nắng không đua giá với chè chợ hay chè đóng gói công nghiệp. Nhà bán chè cho người uống chè mỗi ngày và người mua chè làm quà: sao tay từng mẻ nhỏ, ghi lứa hái và ngày sao trên túi, giao tận nhà.",
  business_def_rationale: "Cạnh tranh giá với chè chợ là cuộc chiến \"đáy\": thương lái ép giá 20–30% so với bán lẻ. Khách sợ chè tẩm màu sẵn sàng trả thêm cho chè có nguồn gốc kiểm chứng — đó là phân khúc nhà có lợi thế tự nhiên.",
  purpose: "Giúp người uống chè mua được chè Tân Cương thật với giá tận gốc, và giúp nghề chè của gia đình sống được bằng chính tên mình thay vì bán qua tay người khác.",
  purpose_rationale: "Mục đích này trả lời đúng nỗi lo lớn nhất của 3 nhóm khách chính (bác Bình sợ chè tẩm màu, chị Hương cần quà Tết tin được, Mai muốn trải nghiệm thật ở đồi) và kéo dài vòng đời khách mua lại theo từng lứa chè.",
  competency: "Ba thế hệ làm chè, 2,4 ha đồi tự canh tác cộng búp tươi của 11 hộ liên kết, 2 lò sao (sao tay chảo gang và máy sao quay), chứng nhận OCOP 3 sao năm 2024, và quan hệ thân với khách quen qua Zalo.",
  competency_rationale: "Sao tay mẻ nhỏ và tem truy xuất từng lứa là thứ xưởng chè công nghiệp không làm được. Nhớ được khẩu vị khách quen (thích chè móc câu nước đầu chát, hay chè búp dịu) là lợi thế giữ chân khách.",
  directions: [
   { type: 'will_do', text: 'Chuyển dần sản lượng từ thương lái sang bán lẻ trực tiếp qua Zalo, Facebook và sàn.', rationale: 'Mỗi kg bán qua thương lái mất 20–30% giá trị. Kéo thêm 10% sản lượng sang bán lẻ là cách nhanh nhất để tăng biên lãi mà không cần thêm đồi.' },
   { type: 'will_do', text: 'Dán tem QR truy xuất (đồi, lứa hái, ngày sao, người sao) lên mọi túi chè.', rationale: 'Nỗi sợ chè tẩm màu là rào cản lớn nhất khi khách ngoài tỉnh mua online. Tem QR biến nguồn gốc thành thứ khách tự kiểm được.' },
   { type: 'will_do', text: 'Ra gói quà Tết doanh nghiệp có in logo, nhận đơn từ tháng 10.', rationale: 'Tận dụng chè thu tháng 10 — lứa ngon nhất năm — và đưa doanh thu Tết vào các đơn đặt trước có hoá đơn, dòng tiền chắc hơn bán lẻ cận Tết.' },
   { type: 'never_do', text: 'Không xả hàng giảm sâu cận Tết hay chạy "flash sale".', rationale: 'Giảm sâu dạy khách chờ khuyến mãi và làm chè nhà trông như chè chợ. Trần giảm giá là 15%.' },
   { type: 'never_do', text: 'Không gom chè vùng khác về đóng túi mang tên Tân Cương.', rationale: 'Một lần mất uy tín về nguồn gốc là mất luôn lý do tồn tại của thương hiệu. Sản lượng tăng phải đi từ hộ liên kết có tên trong sổ.' }
  ]
 },
 "a2-performance": {
  items: [
   { metric: 'Doanh thu (Net Rev)', y3: '1,8 tỷ', y2: '2,2 tỷ', y1: '2,5 tỷ', reason: 'Tốc độ tăng chậm lại từ 22% xuống 14%. Sản lượng tăng nhờ hộ liên kết nhưng giá bán qua thương lái gần như đứng yên.', rationale: 'Hộ đang chạm trần của mô hình bán sỉ. Muốn tăng tiếp phải tăng giá trị mỗi kg — tức bán lẻ trực tiếp và quà Tết doanh nghiệp — thay vì chỉ tăng sản lượng.' },
   { metric: 'Biên lãi ròng (Net Margin)', y3: '15%', y2: '13%', y1: '11% (Cần chú ý)', reason: 'Công hái và giá búp tươi mua của hộ liên kết tăng 10–12%/năm; thương lái không tăng giá thu mua tương ứng.', rationale: 'Biên bị ép từ hai phía. Mỗi 10% sản lượng chuyển sang bán lẻ giúp biên tăng khoảng 2–3 điểm phần trăm.' },
   { metric: 'Chi phí có khách (CAC) vs LTV', y3: 'Chưa đo', y2: 'Chưa đo', y1: 'Ước: 60k | 1,4tr', reason: 'Khách mới chủ yếu đến từ người quen giới thiệu và bài Facebook cá nhân; chưa đo được kênh nào ra đơn.', rationale: 'Một khách uống chè hằng ngày mua 4–6 kg/năm. Giá trị vòng đời cao — đáng đầu tư giữ chân hơn là đổ tiền tìm khách mới.' },
   { metric: 'Tỷ lệ khách mua lại (60 ngày)', y3: '25%', y2: '21%', y1: '18%', reason: 'Số điện thoại khách nằm trong sổ tay và danh bạ; không ai nhắc khách khi túi chè sắp hết.', rationale: 'Khách không bỏ đi vì chè dở mà vì quên. Nhắc theo lứa chè qua Zalo là việc rẻ nhất có thể làm ngay.' },
   { metric: 'Đánh giá cửa hàng & sàn', y3: '—', y2: '4,6/5 (38 đánh giá)', y1: '4,5/5 (112 đánh giá)', reason: 'Gian Shopee mở 2025, khách khen vị chè nhưng phàn nàn giao chậm dịp cao điểm và bao bì đơn giản.', rationale: 'Đánh giá trên sàn là "tem bảo đảm" cho khách ngoài tỉnh. Cần nâng bao bì và hẹn giờ gửi hàng rõ ràng trước mùa Tết.' }
  ]
 },
 "a3-revenue": {
  items: [
   { metric: 'Thương lái / mối buôn', t0: '1,30 tỷ', t1: '1,20 tỷ', t2: '1,10 tỷ', t3: '1,00 tỷ', source: 'Giảm có chủ đích: giữ các mối buôn trả giá tốt, thôi bán phần chè ngon nhất cho thương lái ép giá.', rationale: 'Không cắt hẳn kênh sỉ vì nó giữ dòng tiền mùa thấp điểm, nhưng chè móc câu và nõn tôm phải để dành cho kênh bán lẻ.' },
   { metric: 'Khách quen (Zalo, điện thoại)', t0: '0,60 tỷ', t1: '0,85 tỷ', t2: '1,10 tỷ', t3: '1,35 tỷ', source: 'Động cơ tăng trưởng chính: nhắc mua lại theo lứa chè, thẻ "nhắc chè" kèm mỗi đơn.', rationale: 'Biên lãi cao nhất (không phí sàn, không chiết khấu sỉ) và khách ổn định quanh năm, kể cả mùa chè hè.' },
   { metric: 'Online (Facebook, Shopee, TikTok Shop)', t0: '0,50 tỷ', t1: '0,70 tỷ', t2: '0,95 tỷ', t3: '1,20 tỷ', source: 'Nội dung "Một mẻ chè" và video lò sao kéo khách ngoài tỉnh; tem QR làm khách yên tâm đặt lần đầu.', rationale: 'Kênh tìm khách mới. Khách mua lần đầu trên sàn được mời sang Zalo cho lần sau để tránh phí sàn.' },
   { metric: 'Quà Tết doanh nghiệp', t0: '0,10 tỷ', t1: '0,25 tỷ', t2: '0,45 tỷ', t3: '0,70 tỷ', source: 'Catalogue quà Tết, hộp mẫu gửi công ty, nhận đơn in logo từ tháng 10.', rationale: 'Đơn lớn, đặt trước, có hoá đơn. Giúp san doanh thu Tết ra sớm thay vì dồn vào 3 tuần cuối năm.' },
   { metric: 'Tổng doanh thu', t0: '2,50 tỷ', t1: '3,00 tỷ', t2: '3,60 tỷ', t3: '4,25 tỷ', source: 'Tăng trưởng kép mục tiêu khoảng 19%/năm.', rationale: 'Tăng nhờ đổi cơ cấu kênh sang bán lẻ có biên cao, không nhờ đốt tiền quảng cáo hay mở thêm đồi.' }
  ]
 },
 "a4-market": {
  items: [
   { role: 'Bác Bình - Người uống chè mỗi sáng', pain_points: 'Uống chè 30 năm, sợ chè tẩm màu, chè vùng khác gắn mác Tân Cương. Mua ngoài chợ thì không biết hỏi ai.', decision_drivers: 'Vị chát dịu hậu ngọt, nước vàng sánh, biết rõ ai sao. Giao tận nhà, trả tiền khi nhận.', opportunism_risk: 'Rất trung thành khi đã tin, nhưng một lần nhận chè khác vị là đổi nhà ngay.', icon: 'Leaf', color: 'emerald', rationale: 'Bác Bình là khách đều đặn (4–6 kg/năm). Giữ bằng nhắc chè theo lứa và giữ đúng vị từng lô.' },
   { role: 'Chị Hương - Người lo quà Tết công ty', pain_points: 'Cần 40–80 hộp quà cho đối tác, sợ quà trông rẻ hoặc giao trễ. Cần hoá đơn và in logo công ty.', decision_drivers: 'Hộp đẹp, nguồn gốc rõ để giới thiệu với đối tác, báo giá nhanh, giao đúng hẹn trước Tết.', opportunism_risk: 'Một lần giao trễ dịp Tết là mất luôn khách cả năm sau.', icon: 'Users', color: 'amber', rationale: 'Chị Hương là khách giá trị cao nhất. Ít nhạy giá nhưng cần đúng hẹn và chuyên nghiệp.' },
   { role: 'Mai - Người trẻ tìm trải nghiệm', pain_points: 'Muốn về đồi chè hái chè, chụp ảnh, mua quà mang về; không biết nhà nào đón khách tử tế.', decision_drivers: 'Trải nghiệm thật (hái, sao, thử chè), hướng dẫn rõ, ảnh đẹp để chia sẻ, giá vé hợp lý.', opportunism_risk: 'Ít mua lại, nhưng lan toả mạnh trên TikTok/Instagram.', icon: 'Zap', color: 'indigo', rationale: 'Mai là người lan toả thương hiệu. Mỗi video ở đồi là quảng cáo miễn phí tới đúng nhóm khách trẻ ở Hà Nội.' }
  ]
 },
 "a5-swot": {
  items: [
   { ksf: 'Chất lượng chè (Core Product)', weight: '30%', our_score: 8, comp_score: 6, issue: '[S] Điểm mạnh rõ. Chè sao tay mẻ nhỏ, vị ổn định, khách quen khen nước vàng sánh. Nhưng chưa kể được vì sao chè nhà khác chè chợ.', rationale: 'Chè ngon chưa đủ, phải cho khách thấy vì sao ngon: lứa hái, giờ hái, cách sao. Chuỗi bài "Một mẻ chè" biến tay nghề thành câu chuyện.' },
   { ksf: 'Nhận diện thương hiệu (Brand Equity)', weight: '20%', our_score: 3, comp_score: 7, issue: '[W] Điểm yếu lớn nhất. Hơn nửa sản lượng ra chợ không tên; túi chè in đơn giản, khách nhớ "chè ông Thành ở Tân Cương" chứ không nhớ Chè Đồi Nắng.', rationale: 'Không có tên thì không định giá cao được. Ưu tiên quý đầu: bao bì có tên, tem QR, bộ ảnh thật ở đồi.' },
   { ksf: 'Niềm tin nguồn gốc (Traceability)', weight: '25%', our_score: 6, comp_score: 4, issue: '[O] Cơ hội. Khách online rất sợ chè tẩm màu và chè giả mác, nhưng ít hộ chè nhỏ có truy xuất thật.', rationale: 'Đi đầu dùng tem QR từng lứa trong nhóm hộ nhỏ ở Tân Cương — lợi thế người đến trước, đối thủ khó sao chép nhanh.' },
   { ksf: 'Đa dạng kênh bán (Channel Mix)', weight: '15%', our_score: 3, comp_score: 7, issue: '[T] Rủi ro. 52% doanh thu phụ thuộc thương lái; khi giá chợ xuống, cả hộ bị kéo theo.', rationale: 'Phải dựng ba chân: khách quen Zalo, bán online, quà Tết doanh nghiệp — để không bị một kênh quyết định giá.' },
   { ksf: 'Chăm sóc khách quen (CRM)', weight: '10%', our_score: 5, comp_score: 3, issue: '[O] Cơ hội. Các hộ chè xung quanh gần như không chăm sóc sau bán; khách mua xong là thôi.', rationale: 'Chỉ cần Zalo OA và lịch nhắc theo lứa chè là đã hơn hẳn mặt bằng chung.' }
  ]
 },
 "a6-portfolio": {
  items: [
   { segment: 'Chè búp bán sỉ cho thương lái', attr: 'Cao (Cash Cow)', pos: 'Mạnh', decision: 'Giữ ổn định, không mở rộng (Harvest).', rationale: 'Giữ dòng tiền mùa thấp điểm và đầu ra cho hộ liên kết. Không bán chè loại ngon nhất qua kênh này.' },
   { segment: 'Chè móc câu đặc biệt (Signature)', attr: 'Cao (Star)', pos: 'Trung bình', decision: 'Dồn truyền thông (Build).', rationale: 'Dòng chè gắn với tay nghề sao tay, biên cao nhất. Là "mặt tiền" của thương hiệu trong mọi bài đăng và hộp quà.' },
   { segment: 'Quà Tết doanh nghiệp in logo', attr: 'Rất cao (Question)', pos: 'Mới', decision: 'Thử có kiểm soát với 30 công ty đầu tiên.', rationale: 'Nếu tỷ lệ chốt sau hộp mẫu đạt trên 25% thì mở rộng sang khối ngân hàng, bảo hiểm ở Hà Nội.' },
   { segment: 'Chè túi lọc trộn hương', attr: 'Thấp (Dog)', pos: 'Yếu', decision: 'Dừng (Divest).', rationale: 'Biên thấp, phải mua hương liệu ngoài và làm loãng định vị "chè sao tay nguyên vị".' }
  ]
 },
 "a7-assumptions": {
  items: [
   { core: 'Khách ngoài tỉnh sẵn sàng mua online nếu kiểm được nguồn gốc.', logic: 'Rào cản chính là sợ chè tẩm màu, không phải giá.', action: 'Tem QR từng lứa, video lò sao, cho đổi trả nếu khác vị.', rationale: 'Khi niềm tin được giải quyết, khách trả giá bán lẻ mà không mặc cả.' },
   { core: 'Ngân sách marketing rất hẹp (6–10 triệu/tháng).', logic: 'Biên lãi ròng 11%, không thể đổ tiền quảng cáo diện rộng.', action: 'Ưu tiên khách cũ (Zalo), nội dung ảnh thật tự quay, quảng cáo nhắm vùng Hà Nội – Hải Phòng – Bắc Ninh.', rationale: 'Ngân sách nhỏ phải "bắn tỉa": đúng người đã uống chè, đúng mùa chè.' },
   { core: 'Lò sao đủ công suất cho thêm 25% đơn bán lẻ.', logic: 'Mùa chè thu lò còn dư công suất buổi chiều; bán lẻ đóng gói nhỏ hơn bán sỉ.', action: 'Chỉ đẩy quảng cáo khi đã chuẩn bị đủ chè thành phẩm và bao bì trước 2 tuần.', rationale: 'Hết hàng giữa chiến dịch còn hại hơn không chạy chiến dịch.' }
  ]
 },
 "a8-strategies": {
  items: [
   { level: 'Doanh thu tháng', past: '210 triệu', now: '210 triệu', target: '260 triệu', note: 'Tăng nhờ bán lẻ và quà Tết doanh nghiệp', rationale: 'Bù chi phí công hái tăng và có tiền làm lại xưởng sao.' },
   { level: 'Biên lãi ròng', past: '11%', now: '11%', target: '17%', note: 'Giảm phần sản lượng bán qua thương lái', rationale: 'KPI sống còn để hộ có tích luỹ, không chỉ "lấy công làm lãi".' },
   { level: 'Tỷ trọng bán lẻ trực tiếp', past: '48%', now: '48%', target: '65%', note: 'Zalo, Facebook, sàn và quà Tết', rationale: 'Bán lẻ là nơi giữ được tên và giá của chè nhà.' },
   { level: 'Đánh giá trên sàn', past: '4,5', now: '4,5', target: '4,8', note: 'Bao bì mới, hẹn giờ gửi hàng rõ', rationale: 'Điểm đánh giá là "tem bảo đảm" cho khách ngoài tỉnh mua lần đầu.' }
  ],
  campaign_phasing: [
   { phase: 'GĐ1: Dựng nền tin cậy', description: 'Chụp ảnh đồi và lò sao, in tem QR truy xuất, chuẩn hoá Zalo OA và trang Facebook.', time: 'Tháng 8 - Tháng 9', rationale: 'Có niềm tin rồi mới đổ khách mới vào, không thì tốn tiền mà không giữ được ai.' },
   { phase: 'GĐ2: Chè thu — mùa ngon nhất', description: 'Chuỗi "Một mẻ chè", mở đặt trước chè thu, nhắc khách quen theo lứa.', time: 'Tháng 9 - Tháng 10', rationale: 'Chè thu tháng 10 là lứa ngon nhất năm — thời điểm tốt nhất để khách mới nếm và nhớ tên nhà.' },
   { phase: 'GĐ3: Quà Tết doanh nghiệp', description: 'Catalogue quà Tết, gửi hộp mẫu cho 30 công ty, chốt đơn in logo trước 15/12.', time: 'Tháng 10 - Tháng 12', rationale: 'Đưa doanh thu Tết vào đơn đặt trước, tránh dồn hàng và xả giá cận Tết.' }
  ]
 },
 "a9-budget": {
  items: [
   { item: 'Doanh thu mục tiêu (tháng)', t0: '210 tr', t1: '230 tr', t2: '250 tr', t3: '270 tr', rationale: 'Tăng 8–10% mỗi quý là vừa sức lò sao và hộ liên kết.' },
   { item: 'Chiết khấu sỉ, phí sàn, vận chuyển', t0: '22 tr', t1: '20 tr', t2: '19 tr', t3: '18 tr', rationale: 'Giảm dần khi khách chuyển từ sàn và thương lái sang Zalo.' },
   { item: 'Giá vốn (búp tươi, công hái, củi/điện sao) ~45%', t0: '95 tr', t1: '104 tr', t2: '113 tr', t3: '122 tr', rationale: 'Giữ quanh 45%. Búp tươi mua của hộ liên kết theo giá thoả thuận đầu vụ.' },
   { item: 'Vận hành (thời vụ, bao bì, điện, vận chuyển nội bộ)', t0: '62 tr', t1: '62 tr', t2: '64 tr', t3: '66 tr', rationale: 'Phần lớn cố định; doanh thu tăng thì biên tăng.' },
   { item: 'Marketing (~4% doanh thu)', t0: '8 tr', t1: '9 tr', t2: '10 tr', t3: '11 tr', rationale: 'Tập trung tem QR, ảnh thật, Zalo OA và quảng cáo nhắm vùng.' },
   { item: 'Lãi ròng', t0: '23 tr', t1: '35 tr', t2: '44 tr', t3: '53 tr', rationale: 'Lãi tăng hơn gấp đôi sau 4 quý nhờ đổi cơ cấu kênh bán.' }
  ]
 },
 "b1-objectives": {
  items: [
   { pair: 'Người uống chè hằng ngày / Zalo', vol: '120 đơn/tháng', margin: '42%', strategy: 'Thẻ "nhắc chè" có QR Zalo kèm mỗi đơn; nhắn nhắc khi túi chè sắp hết (khoảng 30–40 ngày).', budget: '2 tr', rationale: 'Chi phí có khách gần như bằng 0 vì tận dụng chính đơn hàng đã bán.' },
   { pair: 'Công ty / Quà Tết in logo', vol: '25 đơn', margin: '38%', strategy: 'Gửi hộp mẫu cho 30 công ty ở Hà Nội; báo giá trong 24 giờ; hạn in logo 15/12.', budget: '3 tr', rationale: 'Khách tổ chức quyết định bằng việc được nếm thử và thấy hộp thật.' },
   { pair: 'Khách trẻ / Ngày hội hái chè', vol: '4 đoàn/tháng', margin: '50%', strategy: 'Vé trải nghiệm hái – sao – thử chè cuối tuần, đặt qua Facebook.', budget: '1,5 tr', rationale: 'Biên cao, lấp mùa chè hè và tạo nội dung lan toả tự nhiên.' }
  ]
 },
 "b2-action": {
  items: [
   { obj: 'Tem QR truy xuất', tactic: 'In 3.000 tem QR cho 3 dòng chè; mỗi lứa một mã riêng dẫn tới trang đồi, ngày sao, người sao.', owner: 'Con gái chủ hộ', deadline: 'Tuần 1, T8', cost: '2M', rationale: 'Điểm chạm vật lý trên từng túi chè là cách rẻ nhất để chứng minh nguồn gốc.' },
   { obj: 'Nội dung "Một mẻ chè"', tactic: 'Đăng Facebook/Zalo 3 bài/tuần trước 9h sáng, ảnh thật ở lò và đồi, ghi ngày sao.', owner: 'Con gái chủ hộ', deadline: 'Hằng tuần', cost: '0M', rationale: 'Sáng sớm là giờ người uống chè pha ấm đầu ngày — đúng lúc họ nghĩ tới chè.' },
   { obj: 'Nhắc chè theo lứa', tactic: 'Lập danh sách khách từ sổ tay vào Zalo OA, nhắn nhắc khi lứa mới sao xong.', owner: 'Chủ hộ', deadline: 'Tuần 2, T8', cost: '0,5M', rationale: 'Khách quen bỏ đi vì quên, không phải vì chè dở.' },
   { obj: 'Quà Tết doanh nghiệp', tactic: 'Làm catalogue 3 mẫu hộp, gửi hộp mẫu cho 30 công ty, chốt đơn in logo.', owner: 'Chủ hộ', deadline: 'Tuần 2, T10', cost: '3M', rationale: 'Đơn lớn, đặt trước, có hoá đơn — dòng tiền chắc trước Tết.' },
   { obj: 'Ngày hội hái chè', tactic: 'Mở 2 buổi trải nghiệm mỗi tháng cho nhóm 10–15 người, kèm thử chè và mua quà.', owner: 'Cả nhà', deadline: 'Tuần 3, T9', cost: '1,5M', rationale: 'Lấp mùa thấp điểm và tạo ảnh/video thật để đăng.' }
  ]
 },
 "b3-budget": {
  items: [
   { item: 'Tem QR truy xuất & thẻ "nhắc chè"', past: '0 tr', now: '2 tr', next: '1,5 tr', rationale: 'Đầu tư một lần cho cả vụ; mã riêng từng lứa để đo khách quét.' },
   { item: 'Chè mẫu thử (công ty, quán trà)', past: '0 tr', now: '1,5 tr', next: '2 tr', rationale: 'Cho nếm thử là cách chốt đơn sỉ và quà Tết hiệu quả nhất.' },
   { item: 'Quảng cáo Facebook theo vùng (HN, HP, BN)', past: '3 tr', now: '2,5 tr', next: '3 tr', rationale: 'Chỉ chạy cho bài "Một mẻ chè" đã có tương tác tốt, nhắm người quan tâm chè và quà biếu.' },
   { item: 'Zalo OA & tin nhắn chăm sóc', past: '0 tr', now: '0,5 tr', next: '0,5 tr', rationale: 'Nuôi khách cũ rất rẻ so với tìm khách mới.' },
   { item: 'Chụp ảnh, quay video đồi và lò sao', past: '0 tr', now: '2 tr', next: '0 tr', rationale: 'Làm một lần, dùng cả năm cho bài đăng, sàn và hộp quà.' }
  ]
 },
 "b4-contingency": {
  items: [
   { risk: 'Mưa dầm, thiếu búp lứa thu', level: 'Cao', impact: 'Thiếu chè cho đơn đặt trước.', trigger: 'Mưa liên tục quá 7 ngày trong tháng 9–10.', action: 'Tạm dừng quảng cáo, báo khách lùi ngày giao, ưu tiên đơn quà Tết đã cọc.', rationale: 'Giữ chữ tín với khách đã đặt quan trọng hơn bán thêm đơn mới.' },
   { risk: 'Khách phản ánh chè khác vị', level: 'Trung bình', impact: 'Mất niềm tin, đánh giá xấu trên sàn.', trigger: 'Có đánh giá dưới 4 sao hoặc khách nhắn phàn nàn.', action: 'Ba bước: xin lỗi → hỏi mã lô trên tem → đổi túi mới hoặc hoàn tiền.', rationale: 'Tem QR giúp truy đúng lô bị lỗi; xử lý thật lòng biến khách phàn nàn thành khách trung thành.' },
   { risk: 'Khách không quét QR', level: 'Trung bình', impact: 'Tốn tiền in tem mà không ra khách.', trigger: 'Sau 3 tuần lượt quét dưới 5% số túi bán ra.', action: 'Đổi lời mời trên tem thành "Quét để xem đồi và nhận 1 lạng chè thử lứa mới".', rationale: 'Lời mời chưa đủ hấp dẫn thì phải sửa ngay, không đợi hết vụ.' }
  ]
 },
 "b5-pnl": {
  items: [
   { item: 'Tổng doanh thu (12 tháng tới)', val: '3.100.000.000 đ', ratio: '100%', rationale: 'Dự phóng dựa trên tăng bán lẻ trực tiếp và quà Tết doanh nghiệp.' },
   { item: '(-) Giảm trừ (chiết khấu sỉ, phí sàn, freeship)', val: '186.000.000 đ', ratio: '6,0%', rationale: 'Giảm so với năm trước nhờ khách chuyển sang đặt qua Zalo.' },
   { item: 'Doanh thu thuần', val: '2.914.000.000 đ', ratio: '94,0%', rationale: 'Dòng tiền thực về hộ để tính giá vốn.' },
   { item: '(-) Giá vốn (búp tươi, công hái, củi/điện sao)', val: '1.395.000.000 đ', ratio: '45,0%', rationale: 'Giữ quanh 45%. Giá búp tươi thoả thuận với hộ liên kết từ đầu vụ.' },
   { item: 'Lãi gộp', val: '1.519.000.000 đ', ratio: '49,0%', rationale: 'Biên gộp tốt nhờ tự canh tác một phần và sao tay mẻ nhỏ bán giá lẻ.' },
   { item: '(-) Chi phí bán hàng & marketing', val: '186.000.000 đ', ratio: '6,0%', rationale: 'Gồm tem QR, bao bì quà, chè mẫu, quảng cáo nhắm vùng và vận chuyển đơn lẻ.' },
   { item: '(-) Chi phí quản lý (lương thời vụ, bao bì, điện)', val: '775.000.000 đ', ratio: '25,0%', rationale: 'Phần lớn là công lao động thời vụ mùa hái; ổn định qua các năm.' },
   { item: 'EBITDA', val: '558.000.000 đ', ratio: '18,0%', rationale: 'Khả năng tạo tiền thật của hộ trước khấu hao máy sao và nhà xưởng.' },
   { item: '(-) Khấu hao (máy sao, lò, nhà xưởng)', val: '62.000.000 đ', ratio: '2,0%', rationale: 'Khấu hao máy sao quay và nhà xưởng trong 5 năm.' },
   { item: 'Lãi trước thuế', val: '496.000.000 đ', ratio: '16,0%', rationale: 'Từ 11% lên 16% — mức tốt cho hộ chè, đủ để tích luỹ làm lại xưởng sao.' }
  ]
 },
 "b6-gantt": {
  items: [
   { name: 'Chụp ảnh đồi & lò sao, in tem QR', t8: true, t9: false, t10: false, t11: false, t12: false, rationale: 'Nền tin cậy phải có trước khi tìm khách mới.' },
   { name: 'Làm bao bì có tên & hộp quà', t8: true, t9: true, t10: false, t11: false, t12: false, rationale: 'Túi và hộp là điểm chạm cuối cùng — khách nhớ tên nhà từ đây.' },
   { name: 'Zalo OA & lịch nhắc chè theo lứa', t8: false, t9: true, t10: true, t11: false, t12: false, rationale: 'Giữ khách quen là việc rẻ nhất, làm sớm để kịp mùa chè thu.' },
   { name: 'Chuỗi "Một mẻ chè" & đặt trước chè thu', t8: false, t9: true, t10: true, t11: true, t12: false, rationale: 'Chè thu là lứa ngon nhất năm — thời điểm khách mới dễ nhớ tên nhất.' },
   { name: 'Gửi hộp mẫu & chốt quà Tết doanh nghiệp', t8: false, t9: false, t10: true, t11: true, t12: true, rationale: 'Đơn in logo cần chốt trước 15/12 để kịp sản xuất hộp.' },
   { name: 'Ngày hội hái chè cuối tuần', t8: false, t9: true, t10: true, t11: false, t12: false, rationale: 'Tạo nội dung thật và doanh thu phụ trước mùa Tết bận rộn.' }
  ]
 },
 "c1-direction": {
  items: [
   { item: 'Định vị kênh', content: 'Khách quen qua Zalo là trụ cột lợi nhuận. Sàn và Facebook để tìm khách mới. Thương lái chỉ giữ ở mức đủ dòng tiền mùa thấp điểm, tối đa 35% sản lượng.', rationale: 'Không để một kênh quyết định giá chè của cả nhà.' },
   { item: 'Lợi thế khác biệt', content: 'Nguồn gốc kiểm được: tem QR từng lứa, ghi ngày sao, người sao. Sao tay mẻ nhỏ, nhớ khẩu vị từng khách quen.', rationale: 'Xưởng lớn sao nhanh và rẻ hơn, nhưng không kể được câu chuyện từng mẻ chè.' },
   { item: 'Quy tắc truyền thông', content: 'Ảnh và video thật ở đồi, lò sao. Không nói "số 1", "ngon nhất", không chê chè nhà khác. Mỗi bài một lời mời. Luôn ghi lứa hái và ngày sao.', rationale: 'Giữ chất "mộc, thật" — đúng thứ khách tìm khi mua chè tận gốc.' }
  ]
 },
 "c2-history": {
  items: [
   { bcg: 'Ngôi sao (Star)', sbu: 'Chè móc câu đặc biệt bán lẻ', rev: '0,45 tỷ', target: '1,2 tỷ', rationale: 'Biên cao nhất, gắn với tay nghề sao tay. Dồn nội dung và hộp quà vào dòng này.' },
   { bcg: 'Bò sữa (Cash Cow)', sbu: 'Chè búp bán sỉ cho thương lái', rev: '1,3 tỷ', target: '1,0 tỷ', rationale: 'Giữ dòng tiền và đầu ra cho hộ liên kết, không đầu tư thêm.' },
   { bcg: 'Dấu hỏi (Question)', sbu: 'Quà Tết doanh nghiệp in logo', rev: '0,1 tỷ', target: '0,7 tỷ', rationale: 'Tiềm năng lớn nhưng cần thử với 30 công ty đầu để biết tỷ lệ chốt.' },
   { bcg: 'Chó mực (Dog)', sbu: 'Chè túi lọc trộn hương', rev: '0,05 tỷ', target: '0 tỷ', rationale: 'Biên thấp, làm loãng định vị chè nguyên vị. Dừng sản xuất.' }
  ]
 },
 "c3-issues": {
  items: [
   { sbu: 'Phụ thuộc thương lái', market: '52% sản lượng bán sỉ', comp: 'Chè chợ "chè Thái"', issue: 'Giá bị ép 20–30% so với bán lẻ; chè nhà ra chợ mất tên.', rationale: 'Giữ chè ngon nhất cho kênh bán lẻ, giảm dần tỷ trọng sỉ xuống 35%.' },
   { sbu: 'Dữ liệu khách hàng', market: 'Nằm trong sổ tay', comp: 'Cửa hàng chè có CRM', issue: 'Không ai nhắc khách khi túi chè sắp hết; tỷ lệ mua lại 60 ngày chỉ 18%.', rationale: 'Đưa danh sách khách vào Zalo OA, nhắn nhắc theo lứa chè.' },
   { sbu: 'Doanh thu dồn vào Tết', market: '45% doanh thu trong 10 tuần cuối năm', comp: 'Hộp quà công nghiệp giá rẻ', issue: 'Cận Tết thiếu người đóng hộp, dễ giao trễ; tháng 4–8 bán chậm.', rationale: 'Nhận đơn quà Tết từ tháng 10 và mở Ngày hội hái chè cho mùa hè.' }
  ]
 },
 "c4-dashboard": {
  items: [
   { sbu: 'Kênh bán', kpi: 'Tỷ trọng bán lẻ trực tiếp / tổng doanh thu', now: '48%', next: '65%', rationale: 'Chỉ báo dẫn dắt cho biên lãi.' },
   { sbu: 'Niềm tin', kpi: 'Lượt quét QR / số túi bán ra', now: '0%', next: '> 20%', rationale: 'Đo xem khách có thật sự kiểm nguồn gốc không.' },
   { sbu: 'Tài chính', kpi: 'Biên lãi ròng', now: '11%', next: '17%', rationale: 'Mục tiêu chính của chủ hộ.' },
   { sbu: 'Khách hàng', kpi: 'Tỷ lệ mua lại trong 60 ngày', now: '18%', next: '35%', rationale: 'Đo sức khoẻ thật của quan hệ với khách quen.' },
   { sbu: 'Thương hiệu', kpi: 'Đánh giá 5 sao trên sàn / tháng', now: '6', next: '25', rationale: 'Bằng chứng xã hội miễn phí cho khách ngoài tỉnh.' }
  ]
 }
};
