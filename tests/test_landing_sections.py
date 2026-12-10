"""Mọi section trong thư viện phải render sạch với hai bảng màu khác hẳn nhau."""
import re

import pytest

from app.agents.landing.assembler import assemble, render_chapter
from app.agents.landing.gates import check_chapters
from app.agents.landing.library import LIB_ROOT, load_library
from app.agents.landing.schemas import ChapterSpec
from tests.fixtures.landing_common import BRIEF, DS_BNM, DS_COOL

LIB = load_library()


def spec_for(stype, cid="03"):
  meta = LIB.sections[stype]
  return ChapterSpec(id=cid, section=stype, variant=meta.variants[0], copy=meta.example["copy"], images={}, material="paper", motion="calm")


@pytest.mark.parametrize("stype", sorted(LIB.sections))
@pytest.mark.parametrize("ds", [DS_BNM, DS_COOL], ids=["bnm", "cool"])
def test_every_section_renders_clean(stype, ds):
  html = render_chapter(ds, spec_for(stype), LIB)
  assert "{{" not in html and "{%" not in html and 'data-chapter="03"' in html
  for layer in LIB.sections[stype].layers:
    assert f'data-layer="{layer}"' in html
  assert "data-box=" in html


def test_example_copy_respects_limits():
  for meta in LIB.sections.values():
    for k, f in meta.fields.items():
      v = meta.example["copy"].get(k, "")
      assert len(v) <= f.max_chars, (meta.type, k)


@pytest.mark.parametrize("stype", sorted(LIB.sections))
def test_example_copy_passes_gates(stype):
  assert not check_chapters([spec_for(stype)], LIB)


@pytest.mark.parametrize("stype", sorted(LIB.sections))
def test_every_variant_renders(stype):
  for v in LIB.sections[stype].variants:
    html = render_chapter(DS_COOL, spec_for(stype).model_copy(update={"variant": v}), LIB)
    assert f'data-variant="{v}"' in html


@pytest.mark.parametrize("stype", sorted(LIB.sections))
def test_section_assets_use_color_tokens_only(stype):
  # màu viết cứng làm hỏng bảng màu thứ hai: chỉ cho phép trắng/đen thuần và rgba trung tính
  d = LIB_ROOT / "sections" / stype
  text = "".join(p.read_text("utf-8") for p in [d / "section.css", d / "section.html.j2"] if p.exists())
  hexes = {h.upper() for h in re.findall(r"#[0-9A-Fa-f]{6}\b", text)} - {"#FFFFFF", "#000000"}
  assert not hexes, hexes


def test_slots_render_placeholders_with_declared_ratio():
  for meta in LIB.sections.values():
    html = render_chapter(DS_BNM, spec_for(meta.type), LIB)
    rendered = dict(re.findall(r'data-slot="([^"]+)" data-ratio="([^"]+)"', html))
    assert set(rendered) <= set(meta.slots) and all(meta.slots[k] == v for k, v in rendered.items()), meta.type
    assert bool(rendered) == bool(meta.slots), meta.type


def test_page_with_all_sections_loads_their_assets_once():
  chapters = [spec_for(t, f"{i + 1:02d}") for i, t in enumerate(sorted(LIB.sections))]
  html = assemble(BRIEF, DS_BNM, chapters, LIB)
  assert html.count("data-chapter=") == len(chapters)
  if "hero-object" in LIB.sections:
    assert html.count("three@0.160.0/build/three.module.js") == 1


def test_testimonials_always_render_sample_note():
  meta = LIB.sections["testimonials"]
  copy = dict(meta.example["copy"]); copy.pop("sample_note", None)
  errs = check_chapters([ChapterSpec(id="08", section="testimonials", variant=meta.variants[0], copy=copy, images={}, material="limewash", motion="calm")], LIB)
  assert any("sample_note" in e for e in errs)


def test_testimonials_sample_note_must_say_sample():
  meta = LIB.sections["testimonials"]
  copy = dict(meta.example["copy"], sample_note="Khách nói thật lòng")
  errs = check_chapters([ChapterSpec(id="08", section="testimonials", variant=meta.variants[0], copy=copy, images={}, material="limewash", motion="calm")], LIB)
  assert any("nhãn mẫu" in e for e in errs)


def test_cta_footer_marks_missing_contact_as_pending():
  meta = LIB.sections["cta-footer"]
  copy = {k: v for k, v in meta.example["copy"].items() if not k.endswith("_body")}
  html = render_chapter(DS_BNM, ChapterSpec(id="09", section="cta-footer", variant=meta.variants[0], copy=copy, images={}, material="dusk-leaves", motion="calm"), LIB)
  assert html.count("chờ bổ sung") >= 3


def test_thirteen_sections_in_library():
  assert len(LIB.sections) == 13


# ── vật thể đặc trưng theo gen object ──
from app.agents.landing.schemas import ObjectGene  # noqa: E402
from tests.fixtures.landing_bnm import BNM_GENOME  # noqa: E402


def hero_with(kind, shape):
  g = BNM_GENOME.model_copy(update={"object": ObjectGene(kind=kind, shape=shape)})
  return render_chapter(DS_COOL.model_copy(update={"genome": g}), spec_for("hero-object", "01"), LIB)


@pytest.mark.parametrize("kind,shape", [("vessel", "pot"), ("primitive", "torus"), ("extrude", "leaf"), ("cutout", "product"), ("kinetic-type", "wordmark")])
def test_hero_renders_each_object_kind(kind, shape):
  html = hero_with(kind, shape)
  assert "{{" not in html and f'data-object="{kind}"' in html and f'data-shape="{shape}"' in html


def test_kinetic_type_has_no_object_slot_and_shows_full_name():
  html = hero_with("kinetic-type", "wordmark")
  assert 'class="oslot"' not in html and "h-kinetic" in html and LIB.sections["hero-object"].example["copy"]["title"] in html


def test_cutout_shows_the_product_image():
  html = hero_with("cutout", "product")
  assert 'data-slot="object-still"' in html and "h-obj" in html


def test_vessel_shape_comes_from_genome():
  assert 'data-shape="jar"' in hero_with("vessel", "jar")


def test_hero_without_genome_keeps_vessel():
  html = render_chapter(DS_COOL.model_copy(update={"genome": None}), spec_for("hero-object", "01"), LIB)
  assert 'data-object="vessel"' in html


def test_hero_js_has_a_builder_for_every_webgl_kind():
  d = LIB_ROOT / "sections" / "hero-object"
  js = "".join(p.read_text("utf-8") for p in d.glob("*.js"))
  assert "function createPrimitive" in js and "function createExtrude" in js
  for shape in ["sphere", "torus", "knot", "prism", "cluster", "leaf", "drop", "bolt", "star", "grid", "chevron", "arch", "wave"]:
    assert f"{shape}:" in js or f"'{shape}'" in js, shape


# ── bố cục theo gen grid và khung theo gen shape ──
GRID_SECTIONS_1 = ["hero-object", "timeline-stages", "split-stats", "manifesto", "space-gallery"]
GRID_SECTIONS = GRID_SECTIONS_1 + ["offer-list", "interactive-picker", "testimonials", "cta-footer", "product-showcase", "feature-grid", "editorial-collection", "heritage-journey"]


@pytest.mark.parametrize("stype", GRID_SECTIONS)
def test_section_css_covers_every_grid_and_shape(stype):
  css = (LIB_ROOT / "sections" / stype / "section.css").read_text("utf-8")
  for v in ["symmetric", "modular", "split"]:  # editorial là bố cục mặc định hiện có
    assert f"g-grid-{v}" in css, (stype, v)
  assert "var(--g-radius" in css or "var(--g-cut" in css, stype
  assert "var(--g-scale" in css and "var(--g-case" in css, stype  # cỡ và kiểu chữ tiêu đề theo gen type


@pytest.mark.parametrize("stype", GRID_SECTIONS)
def test_grid_rules_only_apply_on_wide_screens(stype):
  css = (LIB_ROOT / "sections" / stype / "section.css").read_text("utf-8")
  import re
  for m in re.finditer(r"html\.g-grid-(symmetric|modular|split)", css):
    before = css[:m.start()]
    assert before.rfind("@media (min-width:821px)") > before.rfind("}\n}"), (stype, m.group(0))  # nằm trong khối media ≥ 821px


def test_split_stats_moves_the_object_away_from_text_in_split_grid():
  pose = LIB.sections["split-stats"].object_pose
  assert pose["grid"]["split"]["x"] <= 0.3  # nửa trái, xa cột chữ ở nửa phải


def test_hero_js_applies_pose_per_grid():
  js = (LIB_ROOT / "sections" / "hero-object" / "section.js").read_text("utf-8")
  assert "q.grid" in js and "ctx.genome" in js


def test_product_showcase_invites_the_object_to_its_dock():
  assert LIB.sections["product-showcase"].object_pose["anchor"] == ".ps-dock"
  html = render_chapter(DS_BNM, spec_for("product-showcase"), LIB)
  assert 'class="ps-dock"' in html and "data-pose=" in html


def test_feature_grid_hides_missing_stats():
  meta = LIB.sections["feature-grid"]
  copy = {k: v for k, v in meta.example["copy"].items() if not k.endswith("_stat")}
  html = render_chapter(DS_BNM, spec_for("feature-grid").model_copy(update={"copy": copy}), LIB)
  assert "fg-stat" not in html


def test_editorial_collection_marks_prices_as_sample_and_swipes_on_phone():
  meta = LIB.sections["editorial-collection"]
  assert meta.fields["item_1_price"].sample_label and meta.fields["need_note"].sample_label
  assert "data-scroll-x" in render_chapter(DS_BNM, spec_for("editorial-collection"), LIB)


@pytest.mark.parametrize("stype", sorted(LIB.sections))
def test_rules_on_shared_pin_are_scoped_to_their_section(stype):
  # .pin có ở mọi chương ghim: luật không gắn .s-<section> sẽ làm hỏng bố cục chương khác
  css = re.sub(r"/\*.*?\*/", "", (LIB_ROOT / "sections" / stype / "section.css").read_text("utf-8"), flags=re.S)
  for sel in re.findall(r"([^{}]+)\{", css):
    for part in sel.split(","):
      if re.search(r"\.pin\b", part):
        assert f".s-{stype}" in part, (stype, part.strip())
