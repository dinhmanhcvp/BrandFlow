"""Bản dựng mẫu Chè Đồi Nắng cho bản Thái Nguyên: cùng pipeline với fixtures.py (Bếp Nhà Mộc), vật thể là hộp chè sơn mài 3D.

Mọi số liệu lấy từ app/agents/intake/cdn_profile.py (hộ giả định). Điều hồ sơ chưa có thì ghi "mẫu" hoặc "chờ bổ sung".
Chạy: python -m app.agents.landing.fixtures_cdn frontend/public/demo/landing-cdn.json
"""
import json
import sys
from pathlib import Path

from app.agents.intake.cdn_profile import CDN_INTAKE, CDN_BRAND_DNA
from app.agents.landing.dna import normalize_dna
from app.agents.landing.fixtures import _MATERIAL as _BNM_MATERIAL
from app.agents.landing.library import load_library
from app.agents.landing.schemas import (BuildEvent, ChapterPlan, ChapterSpec, ColorRole, Decision, DecisionMap, DesignSystem, Direction, FontPick,
                                        GeneBasis, ImagePlan, ImageSlot, ObjectGene, TextureGene, TypeGene, AccentGene, VisualGenome)

CDN_DNA = {"brandDNA": CDN_BRAND_DNA, "intakeAnalysis": {"visual_brand_dna": CDN_INTAKE["visual_brand_dna"]}}
CDN_BRIEF = normalize_dna(CDN_DNA)

CDN_DECISIONS = DecisionMap(decisions=[
  Decision(source="archetype", quote="Người giữ nghề", decision="Giọng mộc, chậm: nhà chè xưng “nhà”, mời khách như mời ngồi uống một chén", applies_to="copy"),
  Decision(source="type_hint", quote="Noto Serif", decision="Tiêu đề Noto Serif có dấu đẹp, chữ thường Be Vietnam Pro: đúng 2 font", applies_to="type"),
  Decision(source="colors", quote="#1E4D2B", decision="Nền kem #F6F1E4, mực xanh chè #1E4D2B, nhấn vàng ép kim #B8892B, xanh búp #6E8B3D", applies_to="color"),
  Decision(source="usps", quote="Tem QR truy xuất từng lứa", decision="Vật thể là hộp chè sơn mài có nhãn giấy dó in lý lịch mẻ chè: lứa hái, ngày sao, người sao, mã QR", applies_to="object"),
  Decision(source="mood", quote="Chảo gang sao chè", decision="Chất liệu nghề Việt: sơn mài vàng ánh, giấy dó, triện son, mộc bản đồi chè", applies_to="material"),
  Decision(source="rules", quote="Mỗi bài đăng chỉ một lời mời", decision="Cả trang chỉ một hành động: Nhắn nhà chè qua Zalo", applies_to="interaction"),
  Decision(source="rules", quote="Không dùng ảnh stock hay ảnh AI của chè và đồi chè", decision="Ô ảnh để trống chờ ảnh đồi, lò, chè thật của nhà", applies_to="material"),
  Decision(source="rules", quote="Không giảm giá quá 15%, không xả hàng cận Tết", decision="Không đếm ngược, không giá gạch; giá theo kg ghi rõ, nhịp cuộn chậm như pha trà", applies_to="motion"),
])

CDN_GENOME = VisualGenome(
  grid="editorial", shape="cut", density="airy",
  type=TypeGene(scale=1.5, display_case="normal", display_weight=600, tracking=-0.02, pairing="serif+sans"),
  motion="slow-caring",
  texture=TextureGene(kind="fibers", scale=1.0, density=0.55, angle=18, contrast=0.3),
  object=ObjectGene(kind="vessel", shape="tin"),
  accent=AccentGene(label="hairline-row", divider="torn"),
  culture="paper",
  basis=[
    GeneBasis(gene="grid", source="visual_archetype", quote="Mộc, sáng, có hơi sương"),
    GeneBasis(gene="shape", source="visual_archetype", quote="Mộc"),
    GeneBasis(gene="density", source="mood", quote="Sương sớm trên đồi"),
    GeneBasis(gene="type", source="type_hint", quote="Serif Noto Serif cho tiêu đề"),
    GeneBasis(gene="motion", source="tone", quote="chậm rãi"),
    GeneBasis(gene="texture", source="mood", quote="Chảo gang sao chè"),
    GeneBasis(gene="object", source="usps", quote="Tem QR truy xuất từng lứa"),
    GeneBasis(gene="accent", source="tone", quote="thật thà"),
    GeneBasis(gene="culture", source="industry", quote="chè Tân Cương"),
  ],
)

# chất liệu: mở đầu và lời mời cuối là đồi chè mộc bản (cùng hình ảnh hành trình di sản ở trang chủ), giữa trang là giấy
# chất liệu nhà hàng của Bếp Nhà Mộc (chiếu cói, vải lanh, tường vôi) đổi sang giấy dó, bóng lá, đồi chè
_MATERIAL = {**_BNM_MATERIAL, "hero-object": "tea-hills", "cta-footer": "tea-hills", "manifesto": "paper", "space-gallery": "soft-light",
             "offer-list": "paper", "interactive-picker": "leaf-shadow", "testimonials": "soft-light",
             "heritage-journey": "soft-light"}

CDN_CTA = {"primary": "Nhắn nhà chè qua Zalo", "nav": "Đặt chè", "submit": "Gửi cho nhà chè", "form_label": "Phiếu đặt chè",
           "form_title": "Nhắn loại chè và số lạng, nhà gửi lứa đang có và ngày sao.", "tagline": "Chè Tân Cương có tên, có đồi, có lò"}

_COPY: dict[str, dict[str, str]] = {
  # hành trình di sản: bảy công đoạn từ đồi tới chén, ảnh thật toàn màn và bàn làm chè 3D trong đĩa sơn mài
  "heritage-journey": {
    "label": "Nº {n} — Hành trình một búp chè",
    "label_right": "Bảy công đoạn · một ngày",
    "ring": "CHÈ ĐỒI NẮNG  ·  SAO TAY CHẢO GANG  ·  TÂN CƯƠNG  ·  THÁI NGUYÊN  ·  ",
    "act_1_time": "5:30 · Xóm Nam Đồng",
    "act_1_title": "Mỗi chén chè bắt đầu từ một ngọn đồi.",
    "act_1_caption": "Đồi nhà 2,4 ha ở Tân Cương. Búp hái lúc sương còn đọng, về tới lò ngay trong buổi sáng.",
    "act_1_word": "ĐỒI",
    "act_1_fig": "Hình 01 · Đồi chè lúc sáng sớm",
    "act_2_time": "6:00 · Hái búp",
    "act_2_title": "Một tôm, hai lá.",
    "act_2_caption": "Ngắt bằng hai đầu ngón tay, không tuốt, không dùng máy. Hái theo luống, đủ giỏ thì về lò.",
    "act_2_word": "HÁI",
    "act_2_fig": "Hình 02 · Hái chè theo luống",
    "act_3_time": "8:00 · Héo trên nong",
    "act_3_title": "Để lá thở.",
    "act_3_caption": "Búp rải mỏng trên nong tre cho héo đều, lá mềm lại trước khi vò.",
    "act_3_word": "HÉO",
    "act_3_fig": "Hình 03 · Búp chè non",
    "act_4_time": "9:00 · Vò chè",
    "act_4_title": "Vò cho cánh xoăn.",
    "act_4_caption": "Vò tay cho cánh chè xoăn lại như lưỡi câu, nên mới gọi là chè móc câu.",
    "act_4_word": "VÒ",
    "act_4_fig": "Hình 04 · Luống chè giữa buổi",
    "act_5_time": "10:00 · Sao chảo gang",
    "act_5_title": "Lửa đều tay.",
    "act_5_caption": "Sao tay trong chảo gang, mẻ 2–3 kg, đảo liên tục cho chè khô đều mà không cháy cánh.",
    "act_5_word": "SAO",
    "act_5_fig": "Hình 05 · Bàn tay và chảo sao",
    "act_6_time": "Chiều · Lên hương",
    "act_6_title": "Dậy hương cốm.",
    "act_6_caption": "Sao lửa nhỏ lần cuối cho dậy hương cốm, sàng bỏ vụn, nghỉ chè rồi ghi ngày sao.",
    "act_6_word": "HƯƠNG",
    "act_6_fig": "Hình 06 · Đồi chè lúc chiều",
    "act_7_time": "Tới chén · Nước vàng xanh",
    "act_7_title": "Rồi mới tới chén.",
    "act_7_caption": "Nước vàng xanh, hậu ngọt. Mẻ chè vào hộp có tem ghi lứa hái, ngày sao và người sao.",
    "act_7_word": "CHÉN",
    "act_7_fig": "Hình 07 · Chén chè nước vàng xanh",
    "photo_note": "Ảnh minh hoạ · chờ bổ sung ảnh thật của nhà",
  },
  "hero-object": {
    "title": "Chè Đồi Nắng", "wordmark_left": "ĐỒI", "wordmark_mid": "", "wordmark_right": "NẮNG", "eyebrow_left": "Nº {n} — Chè sao tay",
    "eyebrow_right": "Tân Cương · Thái Nguyên", "foot_left": "Từ 2016 · 2,4 ha đồi", "foot_right": "Sao tay chảo gang",
    "greeting": "Lứa thu vừa sao xong.", "say": "Mở nắp, thơm hương cốm.", "cue": "Cuộn để mở nắp",
    "lede": "Chè Tân Cương có tên, có đồi, có lò: quét mã trên hộp là thấy lứa hái, ngày sao và người sao.",
    "seal": "ĐỒI", "seal_top": "CHÈ", "profile": "tin", "grade": "non-tom",
  },
  "timeline-stages": {
    "label_left": "Nº {n} — Một mẻ chè", "label_right": "Hái · sao · lên hương", "title_a": "Hái lúc sương,", "title_b": "sao trong ngày.",
    "stage_1_label": "5:30 · Hái búp", "stage_1_caption": "Ngắt bằng hai đầu ngón tay một tôm hai lá, không tuốt, không dùng máy.",
    "stage_1_fig": "Hình 01 · Luống chè lúc sáng sớm",
    "stage_2_label": "9:00 · Héo, sao, vò", "stage_2_caption": "Héo trên nong tre, sao tay chảo gang mẻ 2–3 kg, vò cho cánh xoăn.",
    "stage_2_fig": "Hình 02 · Chảo gang và bàn tay sao",
    "stage_3_label": "Chiều · Lên hương", "stage_3_caption": "Sao lửa nhỏ cho dậy hương cốm, nghỉ chè, rồi vào hộp có tem lý lịch.",
    "stage_3_fig": "Hình 03 · Đồi chè lúc chiều", "note": "“Mẻ này sao sáng nay đấy.”", "counter_label": "Mốc",
  },
  "split-stats": {
    "label": "Nº {n} — Thành phẩm", "word": "CHÈ", "fact_1_key": "Đăng ký", "fact_1_value": "Từ 2016", "fact_2_key": "Đồi nhà",
    "fact_2_value": "2,4 ha", "fact_3_key": "Hộ liên kết", "fact_3_value": "11", "title_a": "Có tên, có đồi,", "title_b": "có lò sao.",
    "body": "Ở giữa chè chợ không tên và chè hộp hãng lớn: nguồn gốc rõ hơn, sao tay hơn, và giá mua tận gốc.",
    "big_number": "600", "big_suffix": "k", "big_caption": "một kg móc câu đặc biệt",
    "stat_1_value": "3", "stat_1_label": "thế hệ giữ nghề sao tay", "stat_2_value": "2", "stat_2_label": "lò: sao tay và máy sao quay",
    "marquee": "Móc câu đặc biệt · Nõn tôm · Chè búp Tân Cương · Hộp quà Tết · Chè lứa thu · Chè lứa xuân",
  },
  "manifesto": {
    "label_left": "Nº {n} — Bàn tay sao chè", "label_right": "Ảnh · Nước vàng xanh", "line_a": "Sao tay.", "line_b": "Ghi ngày.",
    "em": "khách biết mình uống gì.", "stat_1_value": "2-3", "stat_1_suffix": "kg", "stat_1_label": "một mẻ sao tay",
    "stat_2_value": "11", "stat_2_suffix": "", "stat_2_label": "hộ liên kết", "stat_3_value": "2016", "stat_3_suffix": "",
    "stat_3_label": "năm đăng ký hộ", "breath_on": "Đảo chè…", "breath_off": "Hạ lửa…",
    "breath_note": "Khách sợ chè tẩm màu. Tem ghi lứa và ngày sao là cách nhà chè trả lời.",
  },
  "space-gallery": {
    "label": "Nº {n} — Bắt đầu từ đồi", "title": "Năm giờ sáng,", "title_em": "đồi còn sương.",
    "body": "Đồi nhà ở xóm Nam Đồng, Tân Cương. Búp hái lúc sương, về tới lò ngay trong buổi sáng.",
    "room_1_name": "Đồi phía nam", "room_1_note": "2,4 ha nhà tự canh tác", "room_2_name": "Lò sao tay", "room_2_note": "chảo gang, mẻ 2–3 kg",
    "room_3_name": "Một tôm hai lá", "room_3_note": "chỉ hái búp non lúc sương", "room_4_name": "Hái theo luống", "room_4_note": "không tuốt, không dùng máy",
    "need_note": "Ảnh minh hoạ · chờ bổ sung ảnh đồi và lò thật",
  },
  "offer-list": {
    "label": "Nº {n} — Nhà đang có chè gì?", "tab_1": "Uống hằng ngày", "tab_2": "Làm quà", "title": "Chè lứa này", "title_em": "giá theo kg, ghi rõ.",
    "item_1_name": "Móc câu đặc biệt", "item_1_desc": "một tôm hai lá, cánh xoăn như lưỡi câu", "item_1_price": "600k/kg · mẫu",
    "item_2_name": "Chè búp Tân Cương", "item_2_desc": "vị đậm, hợp uống mỗi sáng", "item_2_price": "350k/kg · mẫu",
    "item_3_name": "Nõn tôm", "item_3_desc": "búp non nhất, hương cốm dịu", "item_3_price": "1,2tr/kg · mẫu",
    "item_4_name": "Hộp quà Tết", "item_4_desc": "hộp sơn mài, in tên công ty", "item_4_price": "320k/hộp · mẫu",
    "item_5_name": "Túi thử 100g", "item_5_desc": "móc câu, cho khách mới làm quen", "item_5_price": "mẫu",
    "item_6_name": "Gói khách quen", "item_6_desc": "nhắc chè theo lứa qua Zalo", "item_6_price": "mẫu",
    "item_7_name": "Quà doanh nghiệp", "item_7_desc": "40–80 hộp, báo giá trong 24 giờ", "item_7_price": "báo giá · mẫu",
    "item_8_name": "Hái chè cuối tuần", "item_8_desc": "trải nghiệm trên đồi nhà", "item_8_price": "chờ bổ sung",
    "foot_note": "Bài sản phẩm luôn ghi lứa hái và ngày sao.", "need_note": "Giá theo hồ sơ hộ; mục ghi mẫu chờ nhà chè xác nhận",
  },
  "interactive-picker": {
    "label": "Nº {n} — Chọn chè làm quà", "label_right": "Gom thành một hộp", "title": "Chọn chè", "title_em": "cho từng người.",
    "count_label": "gói đã chọn", "status_empty": "Chưa chọn gói nào. Chọn chè cho từng người, nhà gom thành một đơn quà.",
    "status_more": "Thêm gói cho người nhà?", "status_full": "Đủ quà cho cả nhà rồi.", "cta": "Nhắn nhà chè qua Zalo",
    "option_1_name": "Móc câu", "option_2_name": "Nõn tôm", "option_3_name": "Chè búp", "option_4_name": "Hộp quà",
    "option_5_name": "Túi thử", "option_6_name": "Chè xuân", "option_7_name": "Chè thu", "option_8_name": "",
  },
  "testimonials": {
    "label": "Nº {n} — Khách nói gì", "label_right": "Lời khách mẫu", "title": "Khách nhớ chè", "title_em": "theo cách riêng.",
    "note_1_quote": "“Chè ông Thành ở Tân Cương ấy.”", "note_1_who": "Cách khách quen gọi nhà",
    "note_2_quote": "“Quét mã thấy ngày sao, yên tâm không tẩm màu.”", "note_2_who": "Khách uống sáng · mẫu",
    "note_3_quote": "“Hộp quà in tên công ty, giao đủ trước Tết.”", "note_3_who": "Kế toán công ty · mẫu",
    "note_4_quote": "“Hái chè buổi sớm xong ngồi uống luôn trên đồi.”", "note_4_who": "Khách trải nghiệm · mẫu", "hint": "Vuốt để đọc tiếp →",
    "sample_note": "Lời khách mẫu · thay bằng đánh giá thật trên sàn và Google Maps trước khi đăng",
  },
  "cta-footer": {
    "label": "Nº {n} — Đặt chè", "label_right": "Một lời mời", "title_a": "Mời bạn", "title_em": "một chén", "title_b": "chè lứa thu.",
    "cta": "Nhắn nhà chè qua Zalo", "invite": "Nhắn loại chè và số lạng, nhà gửi lứa đang có và ngày sao. Khác vị thì đổi túi.",
    "signature": "Nhà chè Đồi Nắng, Tân Cương", "footer_1_head": "Đồi chè", "footer_1_body": "Xóm Nam Đồng, xã Tân Cương, TP Thái Nguyên",
    "footer_2_head": "Giao chè", "footer_2_body": "Giao tận nhà Hà Nội, Hải Phòng, Bắc Ninh", "footer_3_head": "Nhắc chè", "footer_3_body": "Báo lứa mới qua Zalo cho khách quen",
    "footer_4_head": "Theo dõi nhà", "footer_4_body": "Zalo · Facebook · Shopee", "wordmark": "CHÈ ĐỒI NẮNG",
    "base_tagline": "Chè Tân Cương có tên, có đồi, có lò",
  },
}
_VARIANT = {"hero-object": "vessel", "split-stats": "botanical", "manifesto": "orb", "interactive-picker": "giftbox"}

_DIRECTIONS = [
  ("A", "Từ đồi tới chén", "Cuộn là đi trọn một mẻ chè: đồi lúc sương, bàn tay hái, chảo gang sao, lên hương, vào hộp sơn mài có tem lý lịch, rồi tới chén của khách.",
   "Hộp chè sơn mài mở nắp, cánh chè bung ra", "Chọn chè làm quà cho từng người rồi gửi một đơn qua Zalo", "Sơn mài, giấy dó và triện son",
   [("hero-object", "Mở nắp, thơm hương cốm"), ("heritage-journey", "Hành trình từ đồi tới chén"), ("manifesto", "Bàn tay sao chè"),
    ("split-stats", "Thành phẩm"), ("offer-list", "Chè lứa này"), ("interactive-picker", "Chọn chè làm quà"), ("testimonials", "Khách nói gì"),
    ("cta-footer", "Nhắn nhà chè qua Zalo")]),
  ("B", "Quà Tết doanh nghiệp", "Cho người lo 40–80 hộp quà: vào thẳng hộp quà, giá rõ, báo giá trong 24 giờ, giao đủ trước Tết.",
   "Hộp chè sơn mài mở nắp, cánh chè bung ra", "Chọn chè làm quà cho từng người rồi gửi một đơn qua Zalo", "Sơn mài vàng ánh và ép kim",
   [("hero-object", "Quà Tết có lý lịch"), ("offer-list", "Hộp quà và giá"), ("interactive-picker", "Chọn chè làm quà"), ("split-stats", "Giá tận gốc"),
    ("testimonials", "Kế toán công ty nói gì"), ("cta-footer", "Nhắn nhà chè qua Zalo")]),
  ("C", "Chén chè mỗi sáng", "Chậm và mộc, cho người uống chè mỗi sáng: vì sao có tem, đồi và lò, chè lứa này, rồi nhắc chè theo lứa.",
   "Hộp chè sơn mài mở nắp, cánh chè bung ra", "Xem chè theo nhu cầu uống hằng ngày và làm quà", "Giấy dó và mộc bản",
   [("hero-object", "Chè cho buổi sáng"), ("heritage-journey", "Từ đồi tới chén"), ("manifesto", "Vì sao có tem"), ("offer-list", "Chè lứa này"),
    ("testimonials", "Khách nói gì"), ("cta-footer", "Nhắn nhà chè qua Zalo")]),
]


def _make_direction(d) -> Direction:
  did, name, idea, obj, inter, mat, plan = d
  return Direction(id=did, name=name, idea=idea, signature_object=obj, signature_interaction=inter, material=mat,
                   chapters=[ChapterPlan(id=f"{i:02d}", section=s, purpose=p, headline=p) for i, (s, p) in enumerate(plan, 1)])


CDN_DIRECTIONS = [_make_direction(d) for d in _DIRECTIONS]


def system_for(direction: Direction) -> DesignSystem:
  return DesignSystem(
    fonts=[FontPick(role="display", family="Noto Serif"), FontPick(role="text", family="Be Vietnam Pro")],
    colors=[
      ColorRole(name="Kem giấy dó", hex="#F6F1E4", role="background", share=60),
      ColorRole(name="Xanh chè", hex="#1E4D2B", role="ink", share=20),
      ColorRole(name="Vàng ép kim", hex="#9A6F22", role="accent", share=10),
      ColorRole(name="Xanh búp", hex="#6E8B3D", role="secondary", share=6),
      ColorRole(name="Nước chè", hex="#E9DFC4", role="highlight", share=4),
    ],
    motion="calm", cta=CDN_CTA, materials={c.id: _MATERIAL[c.section] for c in direction.chapters}, genome=CDN_GENOME,
  )


def chapters_for(direction: Direction, system: DesignSystem) -> list[ChapterSpec]:
  lib = load_library()
  return [ChapterSpec(id=c.id, section=c.section, variant=_VARIANT.get(c.section, lib.sections[c.section].variants[0]),
                      copy={k: v.replace("{n}", c.id) for k, v in _COPY[c.section].items()}, images={},
                      material=system.materials[c.id], motion=system.motion) for c in direction.chapters]


_SHOT = "Ảnh thật, ánh sáng sớm có sương, không flash; nền gỗ mộc, chén sứ trắng, chảo gang; không filter nặng, giữ màu xanh chè và vàng nước"
_SLOT_DESC = {
  "object-still": "Hộp chè sơn mài trên đế gỗ, nắp hé", "stage-1": "Luống chè lúc sáng sớm", "stage-2": "Chảo gang đang sao chè",
  "stage-3": "Đồi chè lúc chiều", "photo": "Chén chè nước vàng xanh", "space-1": "Đồi chè phía nam buổi sớm",
  "space-2": "Lò sao tay và chảo gang", "space-3": "Búp một tôm hai lá", "space-4": "Người hái chè theo luống",
  **{f"journey-{i}": _COPY["heritage-journey"][f"act_{i}_fig"].split(" · ", 1)[1] for i in range(1, 8)},
  **{f"dish-{i}": f"Chè: {_COPY['offer-list'][f'item_{i}_name']}" for i in range(1, 9)},
  **{f"pick-{i}": f"Chè: {_COPY['interactive-picker'][f'option_{i}_name'] or 'Hộp chè'}" for i in range(1, 9)},
}


# ảnh mẫu cho bản demo (Wikimedia Commons, giấy phép mở; nguồn đầy đủ trong frontend/public/demo/photos/cdn/credits.json)
_SAMPLE = {"space-1": "doi-bac-thang", "space-2": "sao-chao", "space-3": "bup-che", "space-4": "hai-che",
           "stage-1": "luong-che", "stage-2": "sao-chao", "stage-3": "luong-che-2", "photo": "chen-che",
           **{f"journey-{i}": n for i, n in enumerate(["doi-bac-thang", "hai-che", "bup-che", "luong-che", "sao-chao", "luong-che-2", "chen-che"], 1)}}
_CREDIT = ("Ảnh mẫu từ Wikimedia Commons: Bacthai20 (CC0), Vinnie Cartabiano (CC BY 2.0), Nborkakoty (CC BY-SA 3.0), "
           "Gerd Eichmann (CC BY-SA 4.0), Robert Donovan (CC BY 2.0). Thay bằng ảnh thật của nhà trước khi đăng.")


def image_plan_for(direction: Direction) -> ImagePlan:
  lib = load_library()
  slots = {s: r for c in direction.chapters for s, r in lib.sections[c.section].slots.items()}
  return ImagePlan(
    style_block=f"{_SHOT}.",
    guide="Luật thương hiệu: chỉ dùng ảnh chè, đồi và lò thật của nhà, không ảnh stock hay ảnh AI. Chè đặt giữa khung vì ô sẽ cắt tròn.",
    slots=[ImageSlot(slot=s, ratio=r, min_edge=1200 if r == "16:9" else 900, description=_SLOT_DESC.get(s, s), prompt=f"{_SLOT_DESC.get(s, s)}. {_SHOT}.")
           for s, r in slots.items()])


def build_events(direction: Direction) -> list[BuildEvent]:
  """Chạy chính LandingPipeline.build với trợ lý giả trả đúng dữ liệu Chè Đồi Nắng."""
  from app.agents.landing.llm import FakeLLM
  from app.agents.landing.pipeline import KV, ChapterDraft, LandingPipeline, SystemDraft
  system = system_for(direction)
  sys_draft = SystemDraft(fonts=system.fonts, colors=system.colors, motion=system.motion,
                          cta=[KV(key=k, value=v) for k, v in system.cta.items()], materials=[KV(key=k, value=v) for k, v in system.materials.items()])
  drafts = [ChapterDraft(variant=c.variant, texts=[KV(key=k, value=v) for k, v in c.copy.items()]) for c in chapters_for(direction, system)]
  pipe = LandingPipeline(FakeLLM({SystemDraft: [sys_draft], ChapterDraft: drafts}), load_library())
  return list(pipe.build(CDN_BRIEF, CDN_DECISIONS, direction, [], genome=CDN_GENOME))


def _with_samples(plan: dict) -> dict:
  """Bản demo tự điền ảnh mẫu vào ô trống; ghi nguồn ảnh ngay trong hướng dẫn."""
  for sl in plan["slots"]:
    if sl["slot"] in _SAMPLE: sl["sample"] = f"/demo/photos/cdn/{_SAMPLE[sl['slot']]}.jpg"
  plan["guide"] += " " + _CREDIT
  return plan


def write_demo(path: Path) -> None:
  data = {
    "brief": CDN_BRIEF.model_dump(), "decisions": CDN_DECISIONS.model_dump(), "genome": CDN_GENOME.model_dump(),
    "directions": [d.model_dump() for d in CDN_DIRECTIONS],
    "runs": {d.id: {"image_plan": _with_samples(image_plan_for(d).model_dump()), "events": [e.model_dump(exclude_none=True) for e in build_events(d)]} for d in CDN_DIRECTIONS},
  }
  path.parent.mkdir(parents=True, exist_ok=True)
  path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


if __name__ == "__main__":
  write_demo(Path(sys.argv[1]))
