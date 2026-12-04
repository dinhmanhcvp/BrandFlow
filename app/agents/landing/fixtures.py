"""Bộ dữ liệu mẫu Bếp Nhà Mộc dựng đúng trang mẫu từ thư viện, và xuất JSON cho test giao diện.

Chạy: python -m app.agents.landing.fixtures frontend/e2e-tests/fixtures/landing-bnm.json frontend/public/demo/landing-bnm.json
"""
import json
import sys
from pathlib import Path

from app.agents.landing.assembler import DEFAULT_CTA, assemble
from app.agents.landing.dna import normalize_dna
from app.agents.landing.library import load_library
from app.agents.landing.schemas import (BuildEvent, ChapterPlan, ChapterSpec, ColorRole, Decision, DecisionMap, DesignSystem, Direction,
                                        DnaBrief, FontPick, GeneBasis, ImagePlan, ImageSlot, ObjectGene, TextureGene, TypeGene, AccentGene, VisualGenome)

# Brand DNA của Bếp Nhà Mộc như app đang giữ (frontend/src/mocks/bepNhaMocProfile.ts), viết theo docs/BepNhaMoc_BrandFlow.docx
BNM_DNA = {
  "brandDNA": {
    "brand_name": "Bếp Nhà Mộc",
    "industry": "F&B — Nhà hàng cơm gia đình Việt",
    "positioning": "\"Cơm nhà sạch sẽ, dễ ăn, giá vừa phải\" cho dân văn phòng và gia đình ở Cầu Giấy, Hà Đông: ăn được cả tuần mà không ngán.",
    "core_usps": ["Đúng chất cơm nhà: ít dầu mỡ, không quá mặn, ăn nhiều ngày không ngán", "Rau nhập buổi sáng, chế biến trong ngày",
                  "Đặt nhóm văn phòng qua Zalo được chăm sóc riêng"],
    "tone_of_voice": "Ấm áp, thật thà, thực dụng, gần gũi — như người bạn kể hôm nay có gì ăn",
    "brand_archetype": "The Caregiver (Người chăm sóc) + The Everyman (Người hàng xóm gần gũi)",
    "target_audience": "Dân văn phòng và gia đình trẻ quanh Cầu Giấy, Hà Đông, Thanh Xuân: cơm trưa văn phòng, đặt nhóm qua Zalo, cơm tối gia đình",
    "color_palette": ["#4A3728", "#E8D5B0", "#6B8F5E", "#C4622D", "#F5F0E8"],
    "strict_rules": ["Không dùng từ phóng đại: ngon nhất, số 1, tuyệt vời nhất", "Không tạo áp lực giả: flash sale, đừng bỏ lỡ, chỉ hôm nay",
                     "Mỗi bài đăng chỉ một CTA", "Thực đơn ngày đăng trước 10h00 mỗi ngày thường",
                     "Không giảm giá sâu hơn 25%, không chạy khuyến mãi trong giờ cao điểm", "Không dùng ảnh stock hay ảnh AI của món ăn"],
  },
  "intakeAnalysis": {
    "visual_brand_dna": {
      "visual_archetype": "Ấm áp, chân thật, mộc mạc — ánh sáng tự nhiên, nền gỗ, bát gốm",
      "primary_colors": ["#4A3728", "#C4622D", "#6B8F5E", "#F5F0E8"],
      "typography_style": "Serif Playfair Display cho tiêu đề, Sans Be Vietnam Pro cho nội dung, tối đa 2 font",
      "moodboard_keywords": ["Bát gốm", "Khay mây", "Ánh sáng cửa sổ buổi sáng", "Nền gỗ", "Suất cơm đủ món"],
    },
  },
}

BNM_BRIEF = normalize_dna(BNM_DNA)

# 6 brief mẫu khác ngành: dùng cho kiểm thử độ khác biệt và trang mẫu
SAMPLE_BRIEFS: dict[str, DnaBrief] = {
  "bnm": BNM_BRIEF,
  "saas": DnaBrief(brand_name="Sổ Sạch", industry="Phần mềm SaaS cho SME", audience="Chủ doanh nghiệp nhỏ tự làm sổ sách",
                   usps=["Tự động đối soát ngân hàng", "Báo cáo thuế một chạm"], tone="Rõ ràng, điềm tĩnh", positioning="Sổ sách gọn, quyết định nhanh",
                   archetype="Sage + Ruler", colors=["#0F3D5E", "#E9F1F7", "#19B394"], mood=["chính xác", "tin cậy", "nhanh"]),
  "fashion": DnaBrief(brand_name="Vải Lụa Studio", industry="Thời trang thiết kế", audience="Phụ nữ 25–40 yêu thích thiết kế tối giản",
                      usps=["Lụa tơ tằm Bảo Lộc", "Mỗi mẫu 30 chiếc"], tone="Táo bạo, kiệm lời", positioning="Lụa Việt, dáng đương đại",
                      archetype="Lover + Creator", colors=["#1A1A1A", "#F4EFE8", "#B23A48"], mood=["táo bạo", "biên tập", "sang"]),
  "spa": DnaBrief(brand_name="Lá Thở", industry="Spa thảo mộc", audience="Người đi làm cần nghỉ ngơi cuối tuần",
                  usps=["Thảo mộc trồng tại vườn", "Liệu trình 90 phút"], tone="Dịu dàng, chậm rãi", positioning="Thở chậm giữa thành phố",
                  archetype="Caregiver + Innocent", colors=["#5E7D63", "#F3F1EA", "#C9A66B"], mood=["dịu", "thở", "tự nhiên"]),
  "edu": DnaBrief(brand_name="Tí Hon English", industry="Giáo dục tiếng Anh trẻ em", audience="Phụ huynh có con 4–10 tuổi",
                  usps=["Lớp 8 bé", "Giáo viên bản ngữ"], tone="Vui vẻ, khích lệ", positioning="Học tiếng Anh như đi chơi",
                  archetype="Jester + Explorer", colors=["#FF6B35", "#FFF8EC", "#2EC4B6"], mood=["vui", "rực rỡ", "tò mò"]),
  "law": DnaBrief(brand_name="Công ty Luật Trách nhiệm Hữu hạn Minh Chính", industry="Dịch vụ luật doanh nghiệp", audience="Doanh nghiệp vừa và nhỏ",
                  usps=["20 năm tư vấn doanh nghiệp", "Bảo mật tuyệt đối"], tone="Nghiêm túc, kín đáo", positioning="Vững pháp lý, yên tâm kinh doanh",
                  archetype="Ruler + Sage", colors=["#14213D", "#F5F3EE", "#A68A64"], mood=["nghiêm", "kín đáo", "vững"]),
}


BNM_DECISIONS = DecisionMap(decisions=[
  Decision(source="archetype", quote="The Caregiver", decision="Giọng ấm áp, thật thà: bếp xưng “bếp”, gọi khách là “bạn”, nói hôm nay có gì ăn", applies_to="copy"),
  Decision(source="type_hint", quote="Playfair Display", decision="Tiêu đề Playfair Display, chữ thường Be Vietnam Pro: đúng 2 font như quy chuẩn", applies_to="type"),
  Decision(source="colors", quote="#4A3728", decision="Nền kem #F5F0E8, mực nâu đất #4A3728, nút cam kho #C4622D, xanh rau #6B8F5E cho nhãn", applies_to="color"),
  Decision(source="rules", quote="Mỗi bài đăng chỉ một CTA", decision="Cả trang chỉ một hành động: Đặt cơm qua Zalo", applies_to="interaction"),
  Decision(source="usps", quote="Rau nhập buổi sáng, chế biến trong ngày", decision="Kể một ngày của bếp: chợ sáng, thực đơn trước 10 giờ, giao trưa 11h45", applies_to="object"),
  Decision(source="audience", quote="đặt nhóm qua Zalo", decision="Tương tác chọn suất cho cả phòng rồi gửi một đơn nhóm", applies_to="interaction"),
  Decision(source="rules", quote="Không dùng ảnh stock hay ảnh AI của món ăn", decision="Ô ảnh để trống chờ ảnh món thật, không dùng ảnh tạo bằng AI", applies_to="material"),
  Decision(source="rules", quote="Không tạo áp lực giả", decision="Không đếm ngược, không flash sale; giá ghi rõ, nhịp cuộn thong thả", applies_to="motion"),
])

# genome viết tay của Bếp Nhà Mộc: mỗi gen trích đúng một trường của BNM_BRIEF
BNM_GENOME = VisualGenome(
  grid="editorial", shape="cut", density="airy",
  type=TypeGene(scale=1.5, display_case="normal", display_weight=500, tracking=-0.02, pairing="serif+sans"),
  motion="slow-caring",
  texture=TextureGene(kind="fibers", scale=1.0, density=0.6, angle=26, contrast=0.35),
  object=ObjectGene(kind="vessel", shape="pot"),
  accent=AccentGene(label="hairline-row", divider="torn"),
  culture="paper",
  basis=[
    GeneBasis(gene="grid", source="visual_archetype", quote="Ấm áp, chân thật, mộc mạc"),
    GeneBasis(gene="shape", source="visual_archetype", quote="mộc mạc"),
    GeneBasis(gene="density", source="mood", quote="Ánh sáng cửa sổ buổi sáng"),
    GeneBasis(gene="type", source="type_hint", quote="Serif Playfair Display cho tiêu đề"),
    GeneBasis(gene="motion", source="archetype", quote="The Caregiver"),
    GeneBasis(gene="texture", source="mood", quote="Nền gỗ"),
    GeneBasis(gene="object", source="usps", quote="Đúng chất cơm nhà"),
    GeneBasis(gene="accent", source="tone", quote="thật thà"),
    GeneBasis(gene="culture", source="industry", quote="cơm gia đình Việt"),
  ],
)

# chất liệu theo loại chương: các hướng dùng chung, nên hai chương liền nhau không bao giờ trùng
_MATERIAL = {"hero-object": "leaf-shadow", "timeline-stages": "film-rails", "split-stats": "botanical", "manifesto": "paper", "space-gallery": "wood-wall",
             "offer-list": "linen", "interactive-picker": "straw-mat", "testimonials": "limewash", "cta-footer": "dusk-leaves"}

BNM_CTA = {"primary": "Đặt cơm qua Zalo", "nav": "Đặt cơm", "submit": "Gửi cho bếp", "form_label": "Phiếu đặt cơm",
           "form_title": "Nhắn bếp số suất, bếp xác nhận trong 15 phút.", "tagline": "Cơm nhà sạch, giá vừa phải"}

# câu chữ từng loại chương; {n} là số thứ tự chương trong hướng đang dựng
_COPY: dict[str, dict[str, str]] = {
  "hero-object": {
    "title": "Bếp Nhà Mộc", "wordmark_left": "M", "wordmark_right": "C", "eyebrow_left": "Nº {n} — Cơm nhà", "eyebrow_right": "Cầu Giấy · Hà Đông",
    "foot_left": "Từ 2019 · Hai bếp", "foot_right": "Nấu trong ngày", "greeting": "Trưa nay về ăn cơm nhà nhé.", "say": "Mở nắp, cơm vừa chín.",
    "cue": "Cuộn để mở nắp", "lede": "Cơm nhà sạch sẽ, dễ ăn, giá vừa phải cho dân văn phòng và gia đình. Rau nhập buổi sáng, nấu trong ngày.",
    "seal": "MỘC", "seal_top": "BẾP NHÀ", "profile": "pot",
  },
  "timeline-stages": {
    "label_left": "Nº {n} — Một ngày của bếp", "label_right": "Sáng · trưa · tối", "title_a": "Một ngày,", "title_b": "ba lần đỏ lửa.",
    "stage_1_label": "6h00 · Chợ sáng", "stage_1_caption": "Rau, thịt nhập buổi sáng. Món nào cũng nấu trong ngày, không để qua đêm.",
    "stage_1_fig": "Hình 01 · Thùng rau vừa nhập",
    "stage_2_label": "10h00 · Thực đơn", "stage_2_caption": "Thực đơn hôm nay lên Zalo, Facebook trước 10 giờ. Nhóm văn phòng chốt suất.",
    "stage_2_fig": "Hình 02 · Bảng thực đơn ngày",
    "stage_3_label": "11h45 · Giao trưa", "stage_3_caption": "Mỗi suất ghi tên người nhận, giao tận văn phòng trước giờ nghỉ trưa.",
    "stage_3_fig": "Hình 03 · Khay cơm đủ món", "note": "“Nêm vừa miệng thôi, để mai ăn vẫn không ngán.”", "counter_label": "Mốc",
  },
  "split-stats": {
    "label": "Nº {n} — Cơm nhà, giá vừa phải", "word": "CƠM", "fact_1_key": "Mở bếp", "fact_1_value": "Từ 2019", "fact_2_key": "Chi nhánh",
    "fact_2_value": "02", "fact_3_key": "Người làm", "fact_3_value": "28", "title_a": "Ít dầu mỡ,", "title_b": "không quá mặn.",
    "body": "Đúng chất cơm nhà: ăn nhiều ngày liên tiếp vẫn không ngán. Rau nhập buổi sáng, chế biến trong ngày.",
    "big_number": "45", "big_suffix": "k", "big_caption": "một suất trưa, từ 45k đến 65k",
    "stat_1_value": "2", "stat_1_label": "bếp: Cầu Giấy và Hà Đông", "stat_2_value": "", "stat_2_label": "món trong thực đơn hôm nay",
    "marquee": "Gà rim gừng · Thịt kho trứng · Canh cua rau rút · Rau muống luộc · Đậu sốt cà · Gạo lứt ức gà · Trà tắc",
  },
  "manifesto": {
    "label_left": "Nº {n} — Ăn cả tuần", "label_right": "Ảnh · Khay cơm trưa", "line_a": "Ít dầu.", "line_b": "Vừa mặn.",
    "em": "ăn cả tuần không ngán.", "stat_1_value": "45", "stat_1_suffix": "k", "stat_1_label": "suất trưa thấp nhất",
    "stat_2_value": "02", "stat_2_suffix": "", "stat_2_label": "bếp: Cầu Giấy, Hà Đông", "stat_3_value": "2019", "stat_3_suffix": "",
    "stat_3_label": "năm bếp đỏ lửa", "breath_on": "Nồi sôi…", "breath_off": "Hạ lửa…",
    "breath_note": "Nấu vừa lửa, nêm vừa miệng: bữa trưa nhẹ bụng để chiều còn làm việc.",
  },
  "space-gallery": {
    "label": "Nº {n} — Hai bếp", "title": "Hai bếp nhỏ,", "title_em": "gần văn phòng bạn.",
    "body": "Bếp Cầu Giấy và bếp Hà Đông nấu cùng thực đơn, giao gần để cơm trưa còn nóng.",
    "room_1_name": "Bếp Cầu Giấy", "room_1_note": "nơi nhóm văn phòng hay đặt", "room_2_name": "Bếp Hà Đông", "room_2_note": "cơm trưa và cơm tối gia đình",
    "room_3_name": "Quầy giao đơn", "room_3_note": "mỗi suất ghi tên người nhận", "room_4_name": "Bàn ăn tại chỗ", "room_4_note": "ghé ăn nhanh giữa giờ trưa",
    "need_note": "Ảnh thật hai chi nhánh: chờ bổ sung",
  },
  "offer-list": {
    "label": "Nº {n} — Hôm nay bếp có gì?", "tab_1": "Bữa trưa", "tab_2": "Bữa tối", "title": "Thực đơn", "title_em": "đăng trước 10 giờ.",
    "item_1_name": "Cơm gà rim gừng", "item_1_desc": "gà ta, nước kho đậm vừa", "item_1_price": "55k · giá mẫu",
    "item_2_name": "Cơm thịt kho trứng", "item_2_desc": "kho lửa nhỏ, trứng thấm màu", "item_2_price": "50k · giá mẫu",
    "item_3_name": "Suất gạo lứt ức gà", "item_3_desc": "rau luộc, ít dầu, nhẹ bụng", "item_3_price": "65k · giá mẫu",
    "item_4_name": "Canh cua rau rút", "item_4_desc": "có trong mọi suất trưa", "item_4_price": "kèm suất · mẫu",
    "item_5_name": "Rau muống luộc", "item_5_desc": "chấm trứng dầm nước mắm", "item_5_price": "kèm suất · mẫu",
    "item_6_name": "Combo 2 người", "item_6_desc": "món gia đình cho bữa tối", "item_6_price": "180k · giá mẫu",
    "item_7_name": "Đậu sốt cà", "item_7_desc": "món chay, đưa cơm", "item_7_price": "kèm suất · mẫu",
    "item_8_name": "Trà tắc", "item_8_desc": "pha mỗi sáng, uống kèm cơm", "item_8_price": "10k · giá mẫu",
    "foot_note": "Thực đơn đổi mỗi ngày, đăng trên Zalo trước 10h00.", "need_note": "Thực đơn mẫu · chờ thực đơn và giá thật",
  },
  "interactive-picker": {
    "label": "Nº {n} — Đặt cơm nhóm", "label_right": "Chọn món cho cả phòng", "title": "Chọn suất", "title_em": "cho cả phòng.",
    "count_label": "suất đã chọn", "status_empty": "Chưa có suất nào. Chọn món cho từng người, bếp gom thành một đơn.",
    "status_more": "Thêm suất cho đồng nghiệp?", "status_full": "Đủ một đơn nhóm rồi.", "cta": "Gửi đơn nhóm qua Zalo",
    # tên ngắn (≤ 10 ký tự) để vòng món quanh khay không tràn trên điện thoại
    "option_1_name": "Gà rim", "option_2_name": "Thịt kho", "option_3_name": "Gạo lứt", "option_4_name": "Canh cua",
    "option_5_name": "Rau luộc", "option_6_name": "Đậu sốt cà", "option_7_name": "Trà tắc", "option_8_name": "",
  },
  "testimonials": {
    "label": "Nº {n} — Khách nói gì", "label_right": "Lời khách mẫu", "title": "Ăn trưa cả tuần,", "title_em": "vẫn chưa thấy ngán.",
    "note_1_quote": "“Cơm không nhiều dầu mỡ, chiều làm việc không buồn ngủ.”", "note_1_who": "Khách văn phòng",
    "note_2_quote": "“Đặt cho cả phòng 12 người qua Zalo, bếp ghi tên từng suất.”", "note_2_who": "Admin văn phòng",
    "note_3_quote": "“Tối lười nấu thì đặt combo hai người, ăn như cơm nhà.”", "note_3_who": "Khách bữa tối",
    "note_4_quote": "“Suất gạo lứt vừa đủ no, không bị ngấy.”", "note_4_who": "Khách ăn lành mạnh", "hint": "Vuốt để đọc tiếp →",
    "sample_note": "Lời khách mẫu · thay bằng đánh giá thật từ Google Maps trước khi đăng",
  },
  "cta-footer": {
    "label": "Nº {n} — Đặt cơm", "label_right": "Một lời mời", "title_a": "Trưa nay", "title_em": "ăn cơm nhà", "title_b": "ở gần bạn?",
    "cta": "Đặt cơm qua Zalo", "invite": "Nhắn bếp số suất trước 10h00. Bếp xác nhận trong 15 phút và giao lúc 11h00–11h45.",
    "signature": "thương, Bếp Nhà Mộc", "footer_1_head": "Hai bếp", "footer_1_body": "Cầu Giấy · Hà Đông (địa chỉ chờ bổ sung)",
    "footer_2_head": "Giờ nhận đơn", "footer_2_body": "Zalo trả lời 8h–13h và 17h–20h", "footer_3_head": "Đặt cơm", "footer_3_body": "Zalo OA Bếp Nhà Mộc",
    "footer_4_head": "Theo dõi bếp", "footer_4_body": "Facebook · TikTok · Zalo OA", "wordmark": "BẾP NHÀ MỘC",
    "base_tagline": "Cơm nhà sạch · Dễ ăn · Giá vừa phải",
  },
}
_VARIANT = {"hero-object": "vessel", "split-stats": "botanical", "manifesto": "rings"}

# ba hướng kể chuyện: khác trình tự chương, cùng một bộ câu chữ đã kiểm
_DIRECTIONS = [
  ("A", "Một ngày của bếp", "Đi theo một ngày của bếp: chợ sáng, thực đơn trước 10 giờ, khay cơm giao tận văn phòng, rồi đặt nhóm qua Zalo.",
   "Nồi cơm mở nắp thành chữ Ô của MỘC", "Chọn suất cho cả phòng rồi gửi một đơn nhóm qua Zalo", "Giấy kraft, gỗ và khay mây của bếp",
   [("hero-object", "Mở nắp, cơm vừa chín"), ("timeline-stages", "Một ngày của bếp"), ("split-stats", "Cơm nhà, giá vừa phải"),
    ("manifesto", "Ăn cả tuần không ngán"), ("space-gallery", "Hai bếp gần văn phòng"), ("offer-list", "Thực đơn hôm nay"),
    ("interactive-picker", "Đặt cơm nhóm"), ("testimonials", "Khách nói gì"), ("cta-footer", "Đặt cơm qua Zalo")]),
  ("B", "Cơm trưa văn phòng", "Vào thẳng thực đơn và đặt nhóm: một đầu mối cơm trưa cho admin văn phòng, khỏi đặt lại mỗi ngày.",
   "Nồi cơm mở nắp thành chữ Ô của MỘC", "Chọn suất cho cả phòng rồi gửi một đơn nhóm qua Zalo", "Vải lanh và khay mây",
   [("hero-object", "Trưa nay ăn gì?"), ("offer-list", "Thực đơn hôm nay"), ("interactive-picker", "Đặt cơm nhóm"),
    ("split-stats", "Giá rõ, suất đủ"), ("timeline-stages", "Đặt trước 10h, nhận lúc 11h45"), ("testimonials", "Admin văn phòng nói gì"),
    ("cta-footer", "Đặt cơm qua Zalo")]),
  ("C", "Bữa tối cả nhà", "Chậm và ấm hơn: cơm nhà ăn cả tuần không ngán, hai bếp gần nhà, combo hai người cho bữa tối.",
   "Nồi cơm mở nắp thành chữ Ô của MỘC", "Xem thực đơn theo bữa trưa và bữa tối", "Giấy kraft và tường gỗ",
   [("hero-object", "Về ăn cơm nhà"), ("manifesto", "Ăn cả tuần không ngán"), ("offer-list", "Thực đơn trưa và tối"),
    ("space-gallery", "Hai bếp gần nhà"), ("testimonials", "Khách nói gì"), ("cta-footer", "Đặt cơm qua Zalo")]),
]


def _make_direction(d) -> Direction:
  did, name, idea, obj, inter, mat, plan = d
  return Direction(id=did, name=name, idea=idea, signature_object=obj, signature_interaction=inter, material=mat,
                   chapters=[ChapterPlan(id=f"{i:02d}", section=s, purpose=p, headline=p) for i, (s, p) in enumerate(plan, 1)])


BNM_DIRECTIONS = [_make_direction(d) for d in _DIRECTIONS]
BNM_DIRECTION = BNM_DIRECTIONS[0]


def system_for(direction: Direction) -> DesignSystem:
  return DesignSystem(
    fonts=[FontPick(role="display", family="Playfair Display"), FontPick(role="text", family="Be Vietnam Pro")],
    colors=[
      ColorRole(name="Kem", hex="#F5F0E8", role="background", share=60),
      ColorRole(name="Nâu đất", hex="#4A3728", role="ink", share=20),
      ColorRole(name="Cam kho", hex="#C4622D", role="accent", share=10),
      ColorRole(name="Rau xanh", hex="#6B8F5E", role="secondary", share=6),
      ColorRole(name="Gạo", hex="#E8D5B0", role="highlight", share=4),
    ],
    motion="calm", cta=BNM_CTA, materials={c.id: _MATERIAL[c.section] for c in direction.chapters}, genome=BNM_GENOME,
  )


def chapters_for(direction: Direction, system: DesignSystem) -> list[ChapterSpec]:
  lib = load_library()
  return [ChapterSpec(id=c.id, section=c.section, variant=_VARIANT.get(c.section, lib.sections[c.section].variants[0]),
                      copy={k: v.replace("{n}", f"{i:02d}") for k, v in _COPY[c.section].items()}, images={},
                      material=system.materials[c.id], motion=system.motion) for i, c in enumerate(direction.chapters)]


BNM_SYSTEM = system_for(BNM_DIRECTION)
BNM_CHAPTERS = chapters_for(BNM_DIRECTION, BNM_SYSTEM)

_SHOT = "Ảnh thật chụp bằng điện thoại cạnh cửa sổ buổi sáng, nền gỗ hoặc khay mây, không filter nặng"
_SLOT_DESC = {
  "object-still": "Nồi cơm vừa mở nắp, hơi nóng bốc lên", "stage-1": "Thùng rau vừa nhập lúc 6h sáng", "stage-2": "Bảng thực đơn ngày viết tay",
  "stage-3": "Khay cơm đủ món ghi tên người nhận", "photo": "Khay cơm trưa trên bàn làm việc", "space-1": "Mặt tiền bếp Cầu Giấy",
  "space-2": "Bếp Hà Đông giờ cơm tối", "space-3": "Quầy giao đơn giờ trưa", "space-4": "Bàn ăn tại chỗ",
  **{f"dish-{i}": f"Món: {_COPY['offer-list'][f'item_{i}_name']}" for i in range(1, 9)},
  **{f"pick-{i}": f"Món: {_COPY['interactive-picker'][f'option_{i}_name'] or 'Suất cơm đủ món'}" for i in range(1, 9)},
}


def image_plan_for(direction: Direction) -> ImagePlan:
  lib = load_library()
  slots = {s: r for c in direction.chapters for s, r in lib.sections[c.section].slots.items()}
  return ImagePlan(
    style_block=f"{_SHOT}.",
    guide="Luật thương hiệu: chỉ dùng ảnh món thật, không ảnh stock hay ảnh AI. Món đặt giữa khung vì ô món sẽ cắt tròn.",
    slots=[ImageSlot(slot=s, ratio=r, min_edge=1200 if r == "16:9" else 900, description=_SLOT_DESC.get(s, s), prompt=f"{_SLOT_DESC.get(s, s)}. {_SHOT}.")
           for s, r in slots.items()])


BNM_IMAGE_PLAN = image_plan_for(BNM_DIRECTION)


def build_events(direction: Direction = BNM_DIRECTION) -> list[BuildEvent]:
  """Chuỗi sự kiện của một lần dựng thật: chạy chính LandingPipeline.build với trợ lý giả trả đúng dữ liệu Bếp Nhà Mộc."""
  from app.agents.landing.llm import FakeLLM
  from app.agents.landing.pipeline import KV, ChapterDraft, LandingPipeline, SystemDraft
  system = system_for(direction)
  sys_draft = SystemDraft(fonts=system.fonts, colors=system.colors, motion=system.motion,
                          cta=[KV(key=k, value=v) for k, v in system.cta.items()], materials=[KV(key=k, value=v) for k, v in system.materials.items()])
  drafts = [ChapterDraft(variant=c.variant, texts=[KV(key=k, value=v) for k, v in c.copy.items()]) for c in chapters_for(direction, system)]
  pipe = LandingPipeline(FakeLLM({SystemDraft: [sys_draft], ChapterDraft: drafts}), load_library())
  return list(pipe.build(BNM_BRIEF, BNM_DECISIONS, direction, [], genome=BNM_GENOME))


# chương của trang mẫu theo nhóm ngành (bnm dùng 9 chương của Bếp Nhà Mộc)
SAMPLE_SECTIONS = {
  "saas": ["hero-object", "product-showcase", "feature-grid", "split-stats", "testimonials", "cta-footer"],
  "fashion": ["hero-object", "editorial-collection", "manifesto", "space-gallery", "testimonials", "cta-footer"],
  "spa": ["hero-object", "manifesto", "offer-list", "space-gallery", "testimonials", "cta-footer"],
  "edu": ["hero-object", "feature-grid", "timeline-stages", "interactive-picker", "testimonials", "cta-footer"],
  "law": ["hero-object", "split-stats", "feature-grid", "timeline-stages", "testimonials", "cta-footer"],
}
_MOTION = {"slow-caring": "slow", "cinematic": "slow", "precise": "calm", "playful": "lively"}


def _sample_system(brief: DnaBrief, genome: VisualGenome, chapter_ids: list[str]) -> DesignSystem:
  """Hệ thống thiết kế không qua trợ lý: màu brand xếp theo độ sáng, cặp chữ và chất liệu theo genome, rồi sửa tương phản như pipeline."""
  from app.agents.landing.gates import _lum
  from app.agents.landing.pipeline import LandingPipeline
  light, *mid, dark = sorted(brief.colors, key=_lum, reverse=True)
  accent = mid[0] if mid else dark
  colors = [ColorRole(name="Nền", hex=light, role="background", share=60), ColorRole(name="Mực", hex=dark, role="ink", share=20),
            ColorRole(name="Nhấn", hex=accent, role="accent", share=10), ColorRole(name="Phụ", hex=dark, role="secondary", share=6),
            ColorRole(name="Sáng", hex=accent, role="highlight", share=4)]
  direction = Direction(id="A", name=brief.brand_name, idea=brief.positioning or "", signature_object="", signature_interaction="", material="",
                        chapters=[ChapterPlan(id=c, section="hero-object", purpose="", headline="") for c in chapter_ids])
  pipe = LandingPipeline(None, load_library())
  ds = DesignSystem(fonts=[], colors=colors, motion=_MOTION[genome.motion], cta=dict(DEFAULT_CTA, tagline=brief.positioning or brief.brand_name), materials={})
  ds, _ = pipe._pair_fonts(ds, genome)
  return pipe._repair_system(ds, direction, genome).model_copy(update={"genome": genome})


def sample_page(key: str) -> str:
  """Trang mẫu của một brand trong SAMPLE_BRIEFS: genome suy từ DNA, câu chữ là ví dụ của từng section (nhãn mẫu giữ nguyên)."""
  from app.agents.landing.genome import derive_genome
  lib = load_library()
  if key == "bnm":
    return assemble(BNM_BRIEF, BNM_SYSTEM, BNM_CHAPTERS, lib)
  brief = SAMPLE_BRIEFS[key]
  genome = derive_genome(brief)
  ids = [f"{i:02d}" for i in range(1, len(SAMPLE_SECTIONS[key]) + 1)]
  ds = _sample_system(brief, genome, ids)
  chapters = [ChapterSpec(id=cid, section=s, variant=lib.sections[s].variants[0], copy=dict(lib.sections[s].example["copy"]), images={},
                          material=ds.materials[cid], motion=ds.motion) for cid, s in zip(ids, SAMPLE_SECTIONS[key])]
  return assemble(brief, ds, chapters, lib)


def write_fixture(path: Path) -> None:
  lib = load_library()
  data = {
    "brief": BNM_BRIEF.model_dump(), "decisions": BNM_DECISIONS.model_dump(), "genome": BNM_GENOME.model_dump(), "directions": [BNM_DIRECTION.model_dump()],
    "image_plan": BNM_IMAGE_PLAN.model_dump(), "system": BNM_SYSTEM.model_dump(), "chapters": [c.model_dump() for c in BNM_CHAPTERS],
    "events": [e.model_dump() for e in build_events()], "html": assemble(BNM_BRIEF, BNM_SYSTEM, BNM_CHAPTERS, lib),
  }
  path.parent.mkdir(parents=True, exist_ok=True)
  path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")


def write_demo(path: Path) -> None:
  """Bản dựng đã ghi cho phiên demo trong app: brief, ba hướng, và với mỗi hướng một kế hoạch ảnh và chuỗi sự kiện dựng đầy đủ để phát lại."""
  data = {
    "brief": BNM_BRIEF.model_dump(), "decisions": BNM_DECISIONS.model_dump(), "genome": BNM_GENOME.model_dump(),
    "directions": [d.model_dump() for d in BNM_DIRECTIONS],
    "runs": {d.id: {"image_plan": image_plan_for(d).model_dump(), "events": [e.model_dump(exclude_none=True) for e in build_events(d)]} for d in BNM_DIRECTIONS},
  }
  path.parent.mkdir(parents=True, exist_ok=True)
  path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
  # python -m app.agents.landing.fixtures <e2e.json> [<demo.json>]
  write_fixture(Path(sys.argv[1]))
  if len(sys.argv) > 2:
    write_demo(Path(sys.argv[2]))
