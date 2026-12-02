"""Bộ dữ liệu mẫu Bếp Nhà Mộc dựng đúng trang mẫu từ thư viện, và xuất JSON cho test giao diện.

Chạy: python -m app.agents.landing.fixtures <đường-dẫn.json>
"""
import json
import sys
from pathlib import Path

from app.agents.landing.assembler import assemble
from app.agents.landing.dna import normalize_dna
from app.agents.landing.library import load_library
from app.agents.landing.schemas import (BuildEvent, ChapterPlan, ChapterSpec, ColorRole, Decision, DecisionMap, DesignSystem, Direction,
                                        DnaBrief, FontPick, GeneBasis, ImagePlan, ImageSlot, ObjectGene, TextureGene, TypeGene, AccentGene, VisualGenome)

BNM_DNA = {
  "brandDNA": {
    "brand_name": "Bếp Nhà Mộc",
    "positioning": "Mindful Dining, ẩm thực chữa lành",
    "core_usps": ["Công thức gia truyền ba đời", "Rau củ hữu cơ chuẩn VietGAP", "Gian nhà gỗ cổ giữa phố"],
    "tone_of_voice": "Gần gũi, ân cần, chất thơ",
    "brand_archetype": "Caregiver + Innocent",
    "color_palette": ["#4A5D23", "#8B4513", "#F5DEB3"],
    "strict_rules": ["Không dùng từ khoa trương"],
  },
  "intakeAnalysis": {
    "industry": "F&B",
    "target_audience": "Dân văn phòng 28–45 tuổi ở Hà Nội, muốn bữa cơm nhà thong thả",
    "visual_brand_dna": {
      "primary_colors": ["#4A5D23", "#8B4513"],
      "typography_style": "Classic Serif + Minimalist Sans",
      "visual_archetype": "Mộc mạc, hoài niệm",
      "moodboard_keywords": ["mộc mạc", "hoài niệm", "chậm", "ấm"],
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
  Decision(source="brand_archetype", quote="Caregiver + Innocent", decision="Giọng ân cần, gọi khách là “bạn”, bếp xưng “bếp”", applies_to="copy"),
  Decision(source="typography_style", quote="Classic Serif + Minimalist Sans", decision="Tiêu đề Brygada 1918, chữ thường Phudu, chữ tay Dancing Script", applies_to="type"),
  Decision(source="color_palette", quote="#4A5D23 #8B4513 #F5DEB3", decision="Nền giấy dó, mực nâu đen, lá chuối làm điểm nhấn", applies_to="color"),
  Decision(source="positioning", quote="Mindful Dining, ẩm thực chữa lành", decision="Nhịp chậm: cuộn mượt, chữ trồi lên từ từ, lớp thở 8 giây", applies_to="motion"),
  Decision(source="core_usps", quote="Công thức gia truyền ba đời", decision="Vật thể đặc trưng là nồi đất đứng vào chữ Ô của MỘC", applies_to="object"),
  Decision(source="target_audience", quote="muốn bữa cơm nhà thong thả", decision="Tương tác bày mâm: chọn món rồi giữ chỗ cho đúng mâm đó", applies_to="interaction"),
  Decision(source="moodboard_keywords", quote="mộc mạc, hoài niệm", decision="Mỗi chương một chất liệu nhà Việt: giấy dó, phim cũ, mái ngói, chiếu cói", applies_to="material"),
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
    GeneBasis(gene="grid", source="visual_archetype", quote="Mộc mạc, hoài niệm"),
    GeneBasis(gene="shape", source="mood", quote="mộc mạc"),
    GeneBasis(gene="density", source="mood", quote="chậm"),
    GeneBasis(gene="type", source="type_hint", quote="Classic Serif + Minimalist Sans"),
    GeneBasis(gene="motion", source="positioning", quote="ẩm thực chữa lành"),
    GeneBasis(gene="texture", source="mood", quote="hoài niệm"),
    GeneBasis(gene="object", source="usps", quote="Công thức gia truyền ba đời"),
    GeneBasis(gene="accent", source="tone", quote="chất thơ"),
    GeneBasis(gene="culture", source="usps", quote="Gian nhà gỗ cổ giữa phố"),
  ],
)

BNM_SYSTEM = DesignSystem(
  fonts=[FontPick(role="display", family="Brygada 1918"), FontPick(role="text", family="Phudu"), FontPick(role="hand", family="Dancing Script")],
  colors=[
    ColorRole(name="Giấy dó", hex="#F2EADC", role="background", share=60),
    ColorRole(name="Mực", hex="#1E160E", role="ink", share=20),
    ColorRole(name="Lá chuối", hex="#4A5D23", role="accent", share=10),
    ColorRole(name="Trầm", hex="#8B4513", role="secondary", share=6),
    ColorRole(name="Lúa mì", hex="#F5DEB3", role="highlight", share=4),
  ],
  motion="slow",
  cta={"primary": "Giữ cho tôi một chỗ", "nav": "Giữ chỗ", "submit": "Ghi tên vào sổ", "form_label": "Phiếu giữ chỗ", "form_title": "Để bếp dành cho bạn một chỗ ngồi.", "tagline": "Về nhà ăn cơm"},
  materials={"01": "leaf-shadow", "02": "film-rails", "03": "botanical", "04": "paper", "05": "roof-eave", "06": "linen", "07": "straw-mat", "08": "limewash", "09": "dusk-leaves"},
  genome=BNM_GENOME,
)

# thứ tự chương, biến thể và mục đích của trang mẫu
_PLAN = [
  ("hero-object", "vessel", "Mở nắp là thấy nhà"),
  ("timeline-stages", "film", "Ba đời giữ một công thức"),
  ("split-stats", "botanical", "Từ vườn đến mâm"),
  ("manifesto", "rings", "Nấu chậm, ăn chậm"),
  ("space-gallery", "frame", "Gian nhà gỗ giữa phố"),
  ("offer-list", "handwritten", "Thực đơn viết tay"),
  ("interactive-picker", "tray", "Bày mâm cơm của bạn"),
  ("testimonials", "notes", "Sổ lưu bút"),
  ("cta-footer", "invite", "Còn một chỗ bên mâm cơm"),
]


def _chapters() -> list[ChapterSpec]:
  lib = load_library()
  return [ChapterSpec(id=f"{i:02d}", section=s, variant=v, copy=dict(lib.sections[s].example["copy"]), images={},
                      material=BNM_SYSTEM.materials[f"{i:02d}"], motion=BNM_SYSTEM.motion) for i, (s, v, _) in enumerate(_PLAN, 1)]


BNM_CHAPTERS = _chapters()

BNM_DIRECTION = Direction(
  id="A", name="Về nhà ăn cơm", idea="Mở nắp nồi đất là bước vào nhà: ba đời, gian nhà gỗ, rồi tự tay bày mâm và giữ chỗ.",
  chapters=[ChapterPlan(id=f"{i:02d}", section=s, purpose=p, headline=p) for i, (s, _, p) in enumerate(_PLAN, 1)],
  signature_object="Nồi đất đứng vào chữ Ô của MỘC", signature_interaction="Bày mâm rồi giữ chỗ cho đúng mâm đó", material="Giấy dó và các chất liệu nhà Việt",
)

BNM_IMAGE_PLAN = ImagePlan(
  style_block="Ảnh phim ấm, ánh sáng tự nhiên xiên qua song cửa, gỗ cũ, gốm nâu, không người nhìn thẳng ống kính.",
  guide="Mỗi ảnh cắt đúng tỉ lệ ô; món ăn đặt giữa khung vì sẽ bị cắt tròn.",
  slots=[ImageSlot(slot=slot, ratio=ratio, min_edge=1200 if ratio == "16:9" else 900, description=f"Ảnh {slot} cho chương {s}", prompt=f"{slot}, phong cách phim ấm")
         for s in [p[0] for p in _PLAN] for slot, ratio in load_library().sections[s].slots.items()],
)


def build_events() -> list[BuildEvent]:
  """Chuỗi sự kiện của một lần dựng thật: chạy chính LandingPipeline.build với trợ lý giả trả đúng dữ liệu Bếp Nhà Mộc."""
  from app.agents.landing.llm import FakeLLM
  from app.agents.landing.pipeline import KV, ChapterDraft, LandingPipeline, SystemDraft
  sys_draft = SystemDraft(fonts=BNM_SYSTEM.fonts, colors=BNM_SYSTEM.colors, motion=BNM_SYSTEM.motion,
                          cta=[KV(key=k, value=v) for k, v in BNM_SYSTEM.cta.items()], materials=[KV(key=k, value=v) for k, v in BNM_SYSTEM.materials.items()])
  drafts = [ChapterDraft(variant=c.variant, texts=[KV(key=k, value=v) for k, v in c.copy.items()]) for c in BNM_CHAPTERS]
  pipe = LandingPipeline(FakeLLM({SystemDraft: [sys_draft], ChapterDraft: drafts}), load_library())
  return list(pipe.build(BNM_BRIEF, BNM_DECISIONS, BNM_DIRECTION, [], genome=BNM_GENOME))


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
  ds = DesignSystem(fonts=[], colors=colors, motion=_MOTION[genome.motion], cta=dict(BNM_SYSTEM.cta, tagline=brief.positioning or brief.brand_name), materials={})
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


if __name__ == "__main__":
  write_fixture(Path(sys.argv[1]))
