"""Bước 1–3, 5 và luồng build của pipeline, chạy với FakeLLM."""
from app.agents.landing.fixtures import BNM_CHAPTERS, BNM_DNA, BNM_SYSTEM
from app.agents.landing.library import load_library
from app.agents.landing.llm import FakeLLM
from app.agents.landing.genome import derive_genome
from app.agents.landing.dna import normalize_dna
from app.agents.landing.pipeline import KV, PAIRING_FONTS, BriefDraft, ChapterDraft, LandingPipeline, SystemDraft
from app.agents.landing.prompts import system_for
from app.agents.landing.schemas import ChapterPlan, ColorRole, DecisionMap, Direction, DirectionSet, ImagePlan, ImageSlot, QaIssue
from tests.fixtures.landing_bnm import BNM_BRIEF, BNM_DECISIONS, BNM_DIRECTION, BNM_GENOME
from app.agents.landing.schemas import FontPick, GeneBasis

LIB = load_library()
DM_OK = BNM_DECISIONS
BRIEF_OK = BriefDraft(decisions=BNM_DECISIONS.decisions, genome=BNM_GENOME)
BRIEF_BAD_QUOTES = BriefDraft(decisions=BNM_DECISIONS.decisions, genome=BNM_GENOME.model_copy(update={"basis": [GeneBasis(gene=b.gene, source=b.source, quote="sang trọng tối giản") for b in BNM_GENOME.basis]}))


def direction(did, sections):
  return Direction(id=did, name=f"Hướng {did}", idea="ý tưởng", signature_object="nồi", signature_interaction="bày mâm", material="giấy",
                   chapters=[ChapterPlan(id=f"{i + 1:02d}", section=s, purpose=f"mục đích {i + 1}", headline="câu chính") for i, s in enumerate(sections)])


DIR_A = direction("A", ["hero-object", "split-stats", "space-gallery", "offer-list", "testimonials", "cta-footer"])
DIR_B = direction("B", ["hero-object", "timeline-stages", "manifesto", "interactive-picker", "testimonials", "cta-footer"])
DIRS_SAME = DirectionSet(directions=[DIR_A, DIR_A.model_copy(update={"id": "B"})])
DIRS_OK = DirectionSet(directions=[DIR_A, DIR_B])
PLAN_OK = ImagePlan(style_block="warm film", guide="tạo ảnh 1 trước", slots=[ImageSlot(slot="space-1", ratio="1:1", min_edge=10, description="cửa gỗ", prompt="wooden door")])

DIR_ONE = direction("A", ["hero-object"])
DIR_TWO = direction("A", ["hero-object", "cta-footer"])


def sys_draft(colors=None, materials=None):
  return SystemDraft(fonts=BNM_SYSTEM.fonts, colors=colors or BNM_SYSTEM.colors, motion="slow", cta=[KV(key="primary", value="Giữ cho tôi một chỗ")],
                     materials=[KV(key=k, value=v) for k, v in (materials or {"01": "leaf-shadow", "02": "dusk-leaves"}).items()])


SYS_OK = sys_draft()
SYS_LOW = sys_draft(colors=[ColorRole(name="Nền", hex="#F5DEB3", role="background", share=60), ColorRole(name="Mực", hex="#E8D9BC", role="ink", share=40)])


def draft(section):
  ch = next(c for c in BNM_CHAPTERS if c.section == section)
  return ChapterDraft(variant=ch.variant, texts=[KV(key=k, value=v) for k, v in ch.copy.items()])


CH1, CH2 = draft("hero-object"), draft("cta-footer")
CH1_TOO_LONG = ChapterDraft(variant="vessel", texts=[KV(key=k.key, value=k.value * (20 if k.key == "wordmark_left" else 1)) for k in CH1.texts])


def pipe(systems, chapters):
  fake = FakeLLM({SystemDraft: systems, ChapterDraft: chapters})
  return LandingPipeline(fake, LIB), fake


# ── Task 9 ──
def test_brief_marks_missing_without_llm_invention():
  brief, dm, _ = LandingPipeline(FakeLLM({BriefDraft: [BRIEF_OK]}), LIB).brief(BNM_DNA)
  assert "logo" in brief.missing and len(dm.decisions) >= 5


def test_brief_retries_once_when_decisions_fail_gate():
  fake = FakeLLM({BriefDraft: [BRIEF_OK.model_copy(update={"decisions": []}), BRIEF_OK]})
  LandingPipeline(fake, LIB).brief(BNM_DNA)
  assert fake.calls[BriefDraft] == 2 and "chưa đạt cổng" in fake.prompts[-1]


def test_brief_returns_genome_with_basis():
  fake = FakeLLM({BriefDraft: [BRIEF_OK]})
  _, _, g = LandingPipeline(fake, LIB).brief(BNM_DNA)
  assert g == BNM_GENOME and {b.gene for b in g.basis} == {"grid", "shape", "density", "type", "motion", "texture", "object", "accent", "culture"}
  assert "editorial" in fake.prompts[0]  # gợi ý từ derive_genome có trong prompt


def test_brief_falls_back_to_derived_genome_on_invented_quotes():
  fake = FakeLLM({BriefDraft: [BRIEF_BAD_QUOTES]})
  _, dm, g = LandingPipeline(fake, LIB).brief(BNM_DNA)
  assert fake.calls[BriefDraft] == 2 and g == derive_genome(normalize_dna(BNM_DNA)) and len(dm.decisions) >= 5


def test_directions_gate_rejects_identical_sequences_then_accepts():
  fake = FakeLLM({DirectionSet: [DIRS_SAME, DIRS_OK]})
  dirs = LandingPipeline(fake, LIB).directions(BNM_BRIEF, DM_OK)
  assert fake.calls[DirectionSet] == 2 and len({tuple(c.section for c in d.chapters) for d in dirs}) == len(dirs)


def test_image_plan_slots_follow_chosen_direction():
  plan = LandingPipeline(FakeLLM({ImagePlan: [PLAN_OK]}), LIB).image_plan(BNM_BRIEF, BNM_DIRECTION)
  by = {s.slot: s for s in plan.slots}
  assert set(by) >= {"space-1", "space-2", "space-3", "space-4", "og-image"}
  assert by["space-1"].ratio == "4:5" and by["space-1"].description == "cửa gỗ"  # tỉ lệ theo thư viện, mô tả theo trợ lý
  assert all("no watermark" in s.prompt for s in plan.slots)


def test_system_prompt_embeds_process_step():
  assert "Bước 2." in system_for(2) and "Cổng" in system_for(2)
  assert "Bài học" in system_for(6) and "leaf-shadow" in system_for(4, LIB) and "Brygada 1918" in system_for(4, LIB)


# ── Task 10 ──
def test_build_event_order_for_two_chapters():
  p, _ = pipe([SYS_OK], [CH1, CH2])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_TWO, []))
  kinds = [(e.type, e.layer or e.status) for e in ev if e.type in ("chapter", "layer")]
  assert kinds[:7] == [("chapter", "start"), ("layer", "layout"), ("layer", "material"), ("layer", "type"), ("layer", "media"), ("layer", "motion"), ("chapter", "ok")]
  assert ev[-1].type == "done" and ev[-1].data["html"].count("data-chapter=") == 2
  assert all(a.t <= b.t for a, b in zip(ev, ev[1:]))


def test_build_shell_sent_before_first_chapter():
  p, _ = pipe([SYS_OK], [CH1])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  i_shell = next(i for i, e in enumerate(ev) if e.stage == 6 and "shell" in e.data)
  i_ch = next(i for i, e in enumerate(ev) if e.type == "chapter")
  assert i_shell < i_ch and "ls:reveal" in ev[i_shell].data["shell"]


def test_build_retries_over_limit_chapter_once():
  p, fake = pipe([SYS_OK], [CH1_TOO_LONG, CH1])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  assert fake.calls[ChapterDraft] == 2 and next(e for e in ev if e.type == "chapter" and e.status != "start").status == "ok"


def test_build_cuts_copy_after_second_failure_and_warns():
  p, _ = pipe([SYS_OK], [CH1_TOO_LONG])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  done = next(e for e in ev if e.type == "chapter" and e.status != "start")
  assert done.status == "warn" and len(done.data["spec"]["copy"]["wordmark_left"]) <= 6


def test_build_forces_ink_after_failed_contrast_twice():
  p, _ = pipe([SYS_LOW], [CH1])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  st = next(e for e in ev if e.type == "stage" and e.stage == 4 and e.status != "start")
  assert st.status == "warn" and any(c["role"] == "ink" and c["hex"] == "#1E160E" for c in st.data["system"]["colors"])


def test_build_replaces_unknown_material_with_neutral():
  p, _ = pipe([sys_draft(materials={"01": "marble"})], [CH1])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  st = next(e for e in ev if e.type == "stage" and e.stage == 4 and e.status != "start")
  assert st.data["system"]["materials"]["01"] == "genome-texture"


def test_regenerate_chapter_passes_issues_to_llm():
  p, fake = pipe([SYS_OK], [CH1])
  spec, html = p.regenerate_chapter(BNM_BRIEF, BNM_SYSTEM, DIR_ONE, "01", [QaIssue(chapter="01", kind="overlap", detail="chữ đè lên ảnh")])
  assert spec.id == "01" and 'data-chapter="01"' in html and "chữ đè lên ảnh" in fake.prompts[-1]


def stage4(ev):
  return next(e for e in ev if e.type == "stage" and e.stage == 4 and e.status != "start")


def test_build_system_carries_genome_and_pairing_fonts():
  p, fake = pipe([SYS_OK], [CH1])
  st = stage4(list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, [], genome=BNM_GENOME)))
  assert st.data["system"]["genome"]["grid"] == "editorial"
  display = next(f["family"] for f in st.data["system"]["fonts"] if f["role"] == "display")
  # font trợ lý chọn được giữ khi hợp gen serif+sans (tiêu đề là serif)
  assert LIB.font(display)["category"] == "serif" and "editorial" in fake.prompts[0]


def test_build_without_genome_derives_one():
  p, _ = pipe([SYS_OK], [CH1])
  st = stage4(list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, [])))
  assert st.data["system"]["genome"] == derive_genome(BNM_BRIEF).model_dump()


def test_build_replaces_fonts_that_break_the_pairing():
  g = BNM_GENOME.model_copy(update={"type": BNM_GENOME.type.model_copy(update={"pairing": "sans+sans"})})
  p, _ = pipe([SYS_OK], [CH1])
  st = stage4(list(p.build(BNM_BRIEF, DM_OK, DIR_ONE, [], genome=g)))
  fams = {f["role"]: f["family"] for f in st.data["system"]["fonts"]}
  assert st.status == "warn" and (fams["display"], fams["text"]) == PAIRING_FONTS["sans+sans"]


def test_build_keeps_going_when_the_assistant_fails_on_a_chapter():
  # Gemini trả JSON hỏng hay hết quota ở một chương: chương đó dùng chữ tạm, trang vẫn dựng xong
  p, _ = pipe([SYS_OK], [ValueError("Gemini không trả dữ liệu đúng cấu trúc"), CH2])
  ev = list(p.build(BNM_BRIEF, DM_OK, DIR_TWO, []))
  done = [e for e in ev if e.type == "chapter" and e.status != "start"]
  assert [e.status for e in done] == ["warn", "ok"] and "trợ lý" in done[0].detail.lower()
  assert ev[-1].type == "done" and ev[-1].data["html"].count("data-chapter=") == 2
  html = done[0].data["html"]
  assert "chờ bổ sung" in html and "Cá kho" not in html  # chữ tạm, không mượn chữ mẫu của Bếp Nhà Mộc
