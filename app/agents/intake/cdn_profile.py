"""Chè Đồi Nắng (hộ chè Tân Cương): hồ sơ mẫu cho bản Thái Nguyên, cùng vai trò với bnm_profile.py.

Số liệu theo docs/CheDoiNang_BrandFlow.docx, cùng nội dung với frontend/src/mocks/cheDoiNangProfile.ts. Hộ giả định.
"""
import copy

CDN_INTAKE = {
  "company_name": "Chè Đồi Nắng",
  "expert_business_analysis": {
    "financial_health": "Doanh thu khoảng 2,5 tỷ/năm (180–260 triệu/tháng), biên lãi ròng giảm từ 15% xuống 11% trong 3 năm. 52% sản lượng bán qua thương lái với giá thấp hơn bán lẻ 20–30%; công hái và giá búp tươi tăng 10–12%/năm nhưng giá thu mua đứng yên.",
    "operational_bottlenecks": "Cận Tết thiếu người đóng hộp, dễ giao trễ đơn quà. Tháng 4–8 chè hè bán chậm, lò còn dư công suất. Đơn Zalo, Facebook và Shopee ghi ở ba nơi khác nhau, không ai theo dõi khách mua lại.",
    "brand_equity_assessment": "Khách nhớ \"chè ông Thành ở Tân Cương\" chứ không nhớ tên Chè Đồi Nắng. Túi chè in đơn giản, chưa có tem truy xuất; ảnh đăng lẫn ảnh điện thoại mờ và ảnh mạng; lịch đăng bài theo lúc rảnh.",
    "strategic_recommendation": "1) Dán tem QR truy xuất từng lứa lên mọi túi chè. 2) Mỗi đơn kèm thẻ \"nhắc chè\" mời đặt lại qua Zalo. 3) Chọn 3 dòng chè chủ lực và đăng nhật ký mẻ sao trước 9h sáng. 4) Ra gói quà Tết doanh nghiệp in logo, nhận đơn từ tháng 10."
  },
  "strategic_marketing_audit": {
    "trust_score": 78,
    "competitive_positioning": "Ở giữa chè chợ không tên và chè hộp thương hiệu lớn: nguồn gốc rõ hơn, sao tay hơn, giá tận gốc. Đang bị kéo vào cuộc đua giá của chè chợ khi bán qua thương lái.",
    "core_competences": [
      "Tay nghề sao tay 3 thế hệ, vị chè ổn định từng lô",
      "Tự canh tác 2,4 ha và kiểm soát búp tươi của 11 hộ liên kết",
      "Quan hệ thân với khách quen, nhớ khẩu vị từng người"
    ],
    "marketing_objectives": [
      "Ít nhất 30% khách mua lần đầu trên sàn chuyển sang đặt Zalo lần sau",
      "Xây nhận diện cho 3 dòng chè chủ lực có tên",
      "Lượt quét QR đạt trên 20% số túi bán ra; đánh giá sàn giữ 4,7+"
    ],
    "macro_environment_pestle": [
      "Người tiêu dùng ngày càng lo chè tẩm màu, chè giả mác vùng — truy xuất nguồn gốc thành lợi thế",
      "Chương trình OCOP và chính sách hỗ trợ nâng giá trị sản phẩm chè của tỉnh Thái Nguyên",
      "Du lịch trải nghiệm vùng chè và quà Tết doanh nghiệp tăng ở nhóm khách Hà Nội"
    ]
  },
  "visual_brand_dna": {
    "visual_archetype": "Mộc, sáng, có hơi sương — đồi chè buổi sớm, chảo gang, chén sứ trắng, nước chè vàng sánh",
    "primary_colors": [
      "#1E4D2B",
      "#B8892B",
      "#6E8B3D",
      "#F6F1E4"
    ],
    "typography_style": "Serif Noto Serif cho tiêu đề, Sans Be Vietnam Pro cho nội dung, tối đa 2 font",
    "moodboard_keywords": [
      "Sương sớm trên đồi",
      "Chảo gang sao chè",
      "Chén sứ trắng",
      "Nước chè vàng sánh",
      "Bàn tay hái một tôm hai lá"
    ]
  },
  "industry": "Nông sản — Hộ kinh doanh chè Tân Cương",
  "target_audience": "Người uống chè hằng ngày ở Hà Nội, Hải Phòng, Bắc Ninh; công ty mua quà Tết cho đối tác; khách trẻ tìm trải nghiệm hái chè ở Tân Cương",
  "core_usps": [
    "Sao tay trên chảo gang, mẻ nhỏ 2–3 kg, ghi ngày sao trên từng túi",
    "Tem QR truy xuất từng lứa: đồi, ngày hái, ngày sao, người sao",
    "Nhắc chè theo lứa qua Zalo, giao tận nhà, đổi túi nếu khác vị"
  ],
  "tone_of_voice": "Mộc, chậm rãi, thật thà — như người làm chè mời khách ngồi uống một chén"
}

CDN_BRAND_DNA = {
  "brand_name": "Chè Đồi Nắng",
  "industry": "Nông sản — Hộ kinh doanh chè Tân Cương",
  "core_value": "Chè sao tay — Nguồn gốc rõ — Mua tận gốc",
  "positioning": "\"Chè Tân Cương có tên, có đồi, có lò\" cho người uống chè mỗi ngày và người mua chè làm quà: quét mã là thấy lứa hái, ngày sao, người sao.",
  "brand_archetype": "The Caregiver (Người giữ nghề) + The Sage (Người hiểu chè)",
  "tone_of_voice": "Mộc, chậm rãi, thật thà — như người làm chè mời khách ngồi uống một chén",
  "core_usps": [
    "Sao tay trên chảo gang, mẻ nhỏ 2–3 kg, ghi ngày sao trên từng túi",
    "Tem QR truy xuất từng lứa: đồi, ngày hái, ngày sao, người sao",
    "Nhắc chè theo lứa qua Zalo, giao tận nhà, đổi túi nếu khác vị"
  ],
  "target_audience": "Người uống chè hằng ngày ở Hà Nội, Hải Phòng, Bắc Ninh; công ty mua quà Tết cho đối tác; khách trẻ tìm trải nghiệm hái chè ở Tân Cương",
  "color_palette": [
    "#1E4D2B",
    "#E9DFC4",
    "#6E8B3D",
    "#B8892B",
    "#F6F1E4"
  ],
  "strict_rules": [
    "Không dùng từ phóng đại: số 1, ngon nhất, đặc sản số 1",
    "Không chê chè nhà khác hay vùng chè khác",
    "Mỗi bài đăng chỉ một lời mời (CTA)",
    "Bài sản phẩm luôn ghi lứa hái và ngày sao",
    "Không giảm giá quá 15%, không xả hàng cận Tết",
    "Không dùng ảnh stock hay ảnh AI của chè và đồi chè"
  ],
  "target_personas": [
    "Bác Bình, 62 — hưu trí ở Hải Phòng, uống chè mỗi sáng 30 năm, sợ chè tẩm màu",
    "Chị Hương, 38 — kế toán công ty ở Hà Nội, lo 40–80 hộp quà Tết cho đối tác",
    "Mai, 26 — nhân viên văn phòng Hà Nội, tìm trải nghiệm hái chè cuối tuần qua TikTok"
  ],
  "company_name": "Chè Đồi Nắng"
}

CDN_KEYWORDS = ("chè đồi nắng", "chedoinang", "che_doi_nang", "che doi nang")


def is_cdn(text) -> bool:
  t = str(text or "").lower()
  return any(k in t for k in CDN_KEYWORDS)


def cdn_intake() -> dict:
  """Bản sao để nơi gọi sửa thoải mái."""
  return copy.deepcopy(CDN_INTAKE)
