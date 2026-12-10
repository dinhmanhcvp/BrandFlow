from pathlib import Path
"""Test khung trang, thư viện và assembler của Landing Studio."""
from app.agents.landing.assembler import assemble, render_shell
from app.agents.landing.gates import check_chapters
from app.agents.landing.library import load_library
from app.agents.landing.schemas import ChapterSpec
from tests.fixtures.landing_common import BRIEF, DS, DS_COOL


def test_shell_has_fonts_with_vietnamese_subset_and_color_vars():
  html = render_shell(BRIEF, DS, set(), set(), load_library(), build_mode=False)
  assert "subset=vietnamese" in html and "--c-ink:#1E160E" in html.replace(" ", "")
  assert 'id="chapters"' in html and "lenis@1.1.13" in html and "gsap/3.12.5" in html


def test_font_vars_are_valid_css_not_html_escaped():
  """Dấu nháy quanh tên phông không được thành &#39; (CSS hỏng, cả trang rơi về Times New Roman)."""
  html = render_shell(BRIEF, DS, set(), set(), load_library(), build_mode=False)
  fam = DS.fonts[0].family
  assert f"--f-{DS.fonts[0].role}:'{fam}'," in html and "&#39;" not in html.split("</style>")[0]


def test_font_family_from_model_cannot_break_out_of_style():
  bad = DS.model_copy(update={"fonts": [DS.fonts[0].model_copy(update={"family": "X';}</style><script>alert(1)</script>"})] + DS.fonts[1:]})
  head = render_shell(BRIEF, bad, set(), set(), load_library(), build_mode=False).split("</head>")[0]
  assert "<script>alert" not in head and head.count("</style>") == 1


def test_shell_includes_build_mode_only_when_asked():
  lib = load_library()
  assert "ls:reveal" in render_shell(BRIEF, DS, set(), set(), lib, True)
  assert "ls:reveal" not in render_shell(BRIEF, DS, set(), set(), lib, False)


def test_shell_seo_has_jsonld_and_og_from_brief():
  html = render_shell(BRIEF, DS, set(), set(), load_library(), False)
  assert '"@type"' in html and f'content="{BRIEF.brand_name}' in html


def test_check_chapters_flags_over_limit_copy():
  lib = load_library()
  spec = ChapterSpec(id="01", section="hero-object", variant="vessel", copy={"wordmark_left": "X" * 999}, images={}, material="paper", motion="slow")
  assert any("vượt" in e for e in check_chapters([spec], lib))


def test_shell_uses_only_verified_font_families_and_cool_palette():
  html = render_shell(BRIEF, DS_COOL, set(), set(), load_library(), False)
  assert "family=Fraunces" in html and "--c-background:#0E1A24" in html.replace(" ", "")
  assert "#F2EADC" not in html  # không còn màu Bếp Nhà Mộc viết cứng trong khung trang


def test_assemble_puts_chapters_inside_main():
  html = assemble(BRIEF, DS, [], load_library())
  assert html.count('id="chapters"') == 1 and "</main>" in html


# ── genome trên khung trang ──
from app.agents.landing.genome import genome_seed  # noqa: E402
from tests.fixtures.landing_bnm import BNM_GENOME  # noqa: E402


def shell_with(genome):
  return render_shell(BRIEF, DS.model_copy(update={"genome": genome}), set(), set(), load_library(), False)


def test_shell_has_genome_classes_and_vars():
  html = shell_with(BNM_GENOME)
  for cls in ["g-grid-editorial", "g-shape-cut", "g-density-airy", "g-motion-slow-caring", "g-label-hairline-row", "g-divider-torn"]:
    assert cls in html.split("<head>")[0], cls  # class nằm trên thẻ <html>
  flat = html.replace(" ", "")
  assert "--g-radius:0" in flat and "--g-cut:14px" in flat and "--g-scale:1.5" in flat and "--g-case:none" in flat
  assert f'data-seed="{genome_seed(BRIEF.brand_name)}"' in html


def test_shell_without_genome_derives_one():
  html = shell_with(None)
  assert "g-grid-editorial" in html.split("<head>")[0]  # Bếp Nhà Mộc suy ra lưới editorial


def test_motion_vars_follow_genome():
  html = shell_with(BNM_GENOME.model_copy(update={"motion": "playful"}))
  assert "cubic-bezier(.34,1.56,.64,1)" in html and "--g-dur:.8s" in html.replace(" ", "")


def test_config_carries_genome_and_seed():
  import json
  html = shell_with(BNM_GENOME)
  cfg = json.loads(html.split("window.LS_CONFIG=")[1].split(";</script>")[0])
  assert cfg["genome"]["object"]["kind"] == "vessel" and cfg["seed"] == genome_seed(BRIEF.brand_name)


def test_genome_vars_per_shape_and_density():
  from app.agents.landing.assembler import genome_css_vars
  soft = genome_css_vars(BNM_GENOME.model_copy(update={"shape": "soft", "density": "dense"}))
  assert soft["--g-radius"] == "22px" and soft["--g-cut"] == "0px" and soft["--g-gap"] == ".72"
  org = genome_css_vars(BNM_GENOME.model_copy(update={"shape": "organic"}))
  assert org["--g-radius"] == "40px"


def test_runtime_css_styles_every_label_and_divider():
  from app.agents.landing.library import LIB_ROOT
  css = (LIB_ROOT / "runtime" / "runtime.css").read_text("utf-8")
  for v in ["hairline-row", "pill", "bracket", "index-number"]:
    assert f"g-label-{v}" in css, v
  for v in ["rule", "dotted", "torn", "stair", "wave"]:
    assert f"g-divider-{v}" in css, v
  assert "var(--g-radius)" in css and "g-shape-cut" in css


def test_runtime_js_exposes_genome_and_motion_to_sections():
  from app.agents.landing.library import LIB_ROOT
  js = (LIB_ROOT / "runtime" / "runtime.js").read_text("utf-8")
  import re
  assert re.search(r"const ctx = \{[^\n]*genome: cfg\.genome[^\n]*\bease\b[^\n]*\bdur\b", js) and "seed = cfg.seed" in js


def test_tin_copy_in_sync():
  # hộp chè 3D dùng chung cho trang chủ bản chè và Landing Studio: hai bản phải giống hệt
  from pathlib import Path
  root = Path(__file__).resolve().parents[1]
  a = root / "frontend/src/components/landing/tea/three/tin.js"
  b = root / "app/agents/landing/library/sections/hero-object/tin.js"
  assert a.read_text(encoding="utf-8") == b.read_text(encoding="utf-8")


def test_cdn_demo_copy_passes_gates():
  # bản nháp trượt cổng thì trợ lý giả lấy bản nháp chương sau, cả dãy chương lệch theo
  from app.agents.landing import fixtures_cdn as F
  from app.agents.landing.gates import check_chapters
  from app.agents.landing.library import load_library
  from app.agents.landing.llm import FakeLLM
  from app.agents.landing.pipeline import KV, ChapterDraft, LandingPipeline
  lib = load_library(); pipe = LandingPipeline(FakeLLM({}), lib)
  for d in F.CDN_DIRECTIONS:
    system = F.system_for(d)
    for plan, c in zip(d.chapters, F.chapters_for(d, system)):
      draft = ChapterDraft(variant=c.variant, texts=[KV(key=k, value=v) for k, v in c.copy.items()])
      assert check_chapters([pipe._to_spec(draft, plan, system, [])], lib) == [], (d.id, plan.section)


def test_journey_props_copy_in_sync():
  # props.js của landing là bản của trang chủ bỏ dòng import (tin.js đã được ghép đầu module qua js_from)
  root = Path(__file__).resolve().parents[1]
  home = [l for l in (root / "frontend/src/components/landing/tea/three/props.js").read_text("utf-8").splitlines() if not l.startswith("import ")]
  assert home == (root / "app/agents/landing/library/sections/heritage-journey/props.js").read_text("utf-8").splitlines()
