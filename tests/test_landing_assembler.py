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
