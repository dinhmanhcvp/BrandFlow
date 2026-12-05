"""Bếp Nhà Mộc: phần phân tích hồ sơ mẫu dùng chung cho mọi đường trích xuất ở chế độ demo.

Số liệu theo docs/BepNhaMoc_BrandFlow.docx, cùng nội dung với frontend/src/mocks/bepNhaMocProfile.ts.
"""
import copy

BNM_INTAKE = {
      "expert_business_analysis": {
          "financial_health": "Doanh thu ổn định 600–770 triệu/tháng nhưng biên lợi nhuận ròng chỉ 8–12%. Khoảng 50% doanh thu đi qua GrabFood/ShopeeFood: mỗi đơn mất 20–25% hoa hồng và mỗi đợt giảm giá trên app lại dạy khách chờ khuyến mãi.",
          "operational_bottlenecks": "Bếp quá tải 11h15–12h45 (trễ đơn, lỗi đơn nhóm). Đơn app và đơn Zalo không chung một chỗ theo dõi. Khung tối và cuối tuần còn trống công suất.",
          "brand_equity_assessment": "Khách nhớ 'quán cơm sạch ở Cầu Giấy' chứ không nhớ tên Bếp Nhà Mộc. Chưa có món chủ lực; hình ảnh lẫn lộn giữa template Canva và ảnh điện thoại; lịch đăng bài chạy theo cảm hứng.",
          "strategic_recommendation": "1) Dừng giảm giá app làm mặc định (tối đa 2 lần/tháng). 2) Mỗi đơn app kèm thẻ QR mời đặt lại qua Zalo. 3) Chọn 3 món chủ lực và đăng thực đơn ngày trước 10h00. 4) Ra gói cơm văn phòng theo tháng cho nhóm 5+ người."
      },
      "strategic_marketing_audit": {
          "macro_environment_pestle": [
              "Dân văn phòng thắt chặt chi tiêu nhưng vẫn đòi hỏi vệ sinh an toàn thực phẩm.",
              "Khuyến mãi trên app giao đồ ăn đã bão hoà, hoa hồng nền tảng 20–25%.",
              "Một phần khách trẻ quan tâm nguyên liệu sạch, trình bày đẹp và câu chuyện thương hiệu."
          ],
          "competitive_positioning": "Ở giữa quán cơm bình dân và nhà hàng: sạch hơn, đúng chất cơm nhà hơn, giá vừa phải. Đang bị kéo vào cuộc đua giá trên app với các quán cơm văn phòng quanh Cầu Giấy, Hà Đông.",
          "core_competences": [
              "Hương vị cơm nhà ăn được nhiều ngày liên tiếp, ít dầu mỡ.",
              "Nguyên liệu nhập buổi sáng, chế biến trong ngày.",
              "Chăm sóc riêng từng nhóm văn phòng đặt qua Zalo."
          ],
          "marketing_objectives": [
              "Ít nhất 30% khách từ app promo chuyển sang đặt Zalo lần sau.",
              "Xây nhận diện cho 3 món chủ lực.",
              "Google Maps giữ 4.3+ sao, phản hồi mọi review trong 48 giờ."
          ],
          "trust_score": 82
      },
      "visual_brand_dna": {
          "primary_colors": ["#4A3728 (Đất nâu ấm)", "#C4622D (Kho nâu đỏ)", "#6B8F5E (Rau xanh)", "#F5F0E8 (Trắng ngà)"],
          "typography_style": "Serif cho tiêu đề (Playfair Display), Sans cho nội dung (Be Vietnam Pro)",
          "visual_archetype": "The Caregiver (Người chăm sóc) & The Everyman (Người hàng xóm gần gũi)",
          "moodboard_keywords": ["Bát gốm", "Khay mây", "Ánh sáng cửa sổ buổi sáng", "Nền gỗ", "Suất cơm đủ món"]
      },
      "company_name": "Bếp Nhà Mộc",
      "industry": "F&B — Nhà hàng cơm gia đình Việt (Hà Nội, 2 chi nhánh)",
      "target_audience": "Dân văn phòng và gia đình ở Cầu Giấy, Hà Đông: Minh (cơm trưa qua app), Lan (đặt cơm nhóm qua Zalo), Thảo (người trẻ thích cơm lành mạnh).",
      "core_usps": [
          "Đúng chất cơm nhà: ít dầu mỡ, không quá mặn, ăn nhiều ngày không ngán",
          "Rau nhập buổi sáng, chế biến trong ngày",
          "Đặt nhóm văn phòng qua Zalo được chăm sóc riêng"
      ],
      "tone_of_voice": "Ấm áp, thật thà, thực dụng, gần gũi — như người bạn kể hôm nay có gì ăn."
}

# cùng nội dung với BNM_BRAND_DNA ở frontend/src/mocks/bepNhaMocProfile.ts
BNM_BRAND_DNA = {
  "brand_name": "Bếp Nhà Mộc",
  "company_name": "Bếp Nhà Mộc",
  "industry": "F&B — Nhà hàng cơm gia đình Việt",
  "core_value": "Cơm nhà sạch — Tiện — Đáng tin",
  "positioning": "\"Cơm nhà sạch sẽ, dễ ăn, giá vừa phải\" cho dân văn phòng và gia đình ở Cầu Giấy, Hà Đông: ăn được cả tuần mà không ngán.",
  "brand_archetype": "The Caregiver (Người chăm sóc) + The Everyman (Người hàng xóm gần gũi)",
  "tone_of_voice": "Ấm áp, thật thà, thực dụng, gần gũi — như người bạn kể hôm nay có gì ăn",
  "core_usps": [
    "Đúng chất cơm nhà: ít dầu mỡ, không quá mặn, ăn nhiều ngày không ngán",
    "Rau nhập buổi sáng, chế biến trong ngày",
    "Đặt nhóm văn phòng qua Zalo được chăm sóc riêng",
  ],
  "target_audience": "Dân văn phòng và gia đình trẻ quanh Cầu Giấy, Hà Đông, Thanh Xuân: cơm trưa văn phòng, đặt nhóm qua Zalo, cơm tối gia đình",
  "color_palette": ["#4A3728", "#E8D5B0", "#6B8F5E", "#C4622D", "#F5F0E8"],
  "strict_rules": [
    "Không dùng từ phóng đại: ngon nhất, số 1, tuyệt vời nhất",
    "Không tạo áp lực giả: flash sale, đừng bỏ lỡ, chỉ hôm nay",
    "Mỗi bài đăng chỉ một CTA",
    "Thực đơn ngày đăng trước 10h00 mỗi ngày thường",
    "Không giảm giá sâu hơn 25%, không chạy khuyến mãi trong giờ cao điểm",
    "Không dùng ảnh stock hay ảnh AI của món ăn",
  ],
  "target_personas": [
    "Minh, 29 — điều phối dự án IT ở Cầu Giấy, đặt cơm trưa qua GrabFood gần như mỗi ngày",
    "Lan, 34 — admin công ty ở Hà Đông, đặt cơm nhóm qua Zalo và cơm tối cho gia đình",
    "Thảo, 26 — freelancer ở Thanh Xuân, tìm quán qua TikTok, thích phần cơm lành mạnh",
  ],
}


def bnm_intake() -> dict:
  """Bản sao để nơi gọi sửa thoải mái."""
  return copy.deepcopy(BNM_INTAKE)
