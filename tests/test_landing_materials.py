"""Thư viện chất liệu và trang Bếp Nhà Mộc ráp lại từ thư viện."""
import json

import pytest

from app.agents.landing.assembler import _ctx, _env, assemble
from app.agents.landing.fixtures import build_events, write_fixture
from app.agents.landing.gates import check_chapters, check_decisions, check_design_system, check_directions
from app.agents.landing.library import LIB_ROOT, load_library
from tests.fixtures.landing_bnm import BNM_BRIEF, BNM_CHAPTERS, BNM_DECISIONS, BNM_DIRECTION, BNM_GENOME, BNM_SYSTEM
from app.agents.landing.genome import TEXTURE_ALPHA_CAP, default_materials, texture_alpha
from tests.fixtures.landing_common import DS_COOL

LIB = load_library()


def test_fifteen_materials():
  assert len(LIB.materials) == 15 and "genome-texture" in LIB.materials


@pytest.mark.parametrize("kind", ["fibers", "grain", "dots", "lines", "topo", "mesh", "halftone", "weave", "none"])
def test_texture_kind_renders(kind):
  g = BNM_GENOME.model_copy(update={"texture": BNM_GENOME.texture.model_copy(update={"kind": kind})})
  ch = BNM_CHAPTERS[2].model_copy(update={"material": "genome-texture"})
  html = assemble(BNM_BRIEF, DS_COOL.model_copy(update={"genome": g, "materials": {"03": "genome-texture"}}), [ch], LIB)
  assert 'data-material="genome-texture"' in html and f'"kind": "{kind}"' in html and "LS.material('genome-texture'" in html


def test_texture_alpha_is_capped():
  assert texture_alpha(0) == 0.04 and texture_alpha(0.35) == 0.117 and texture_alpha(0.6) == TEXTURE_ALPHA_CAP == 0.17
  html = assemble(BNM_BRIEF, BNM_SYSTEM, BNM_CHAPTERS[:1], LIB)
  assert '"texture_alpha": 0.117' in html


def test_default_materials_alternate_without_neighbours():
  ids = [f"{i:02d}" for i in range(1, 8)]
  with_culture = default_materials(ids, BNM_GENOME)
  assert [with_culture[i] for i in ids[:3]] == ["genome-texture", "paper", "genome-texture"]
  plain = default_materials(ids, BNM_GENOME.model_copy(update={"culture": "none"}))
  assert set(plain.values()) == {"genome-texture", "soft-light"}
  for m in (with_culture, plain):
    vals = [m[i] for i in ids]
    assert all(a != b for a, b in zip(vals, vals[1:]))


@pytest.mark.parametrize("name", sorted(LIB.materials))
def test_material_renders_with_cool_palette(name):
  html = assemble(BNM_BRIEF, DS_COOL.model_copy(update={"materials": {"01": name}}), [BNM_CHAPTERS[0].model_copy(update={"material": name})], LIB)
  assert "{{" not in html and "{%" not in html and f'data-material="{name}"' in html
  assert f"chất liệu {name}" in html  # CSS của chất liệu đã được nạp
  css = _env.get_template(f"materials/{name}/material.css.j2").render(**_ctx(DS_COOL))
  leaked = {c.hex.replace("#", "%23") for c in BNM_SYSTEM.colors} | {c.hex for c in BNM_SYSTEM.colors}
  assert not [x for x in leaked if x in css]  # màu Bếp Nhà Mộc không được viết cứng


@pytest.mark.parametrize("name", sorted(LIB.materials))
def test_material_js_registers_its_own_name(name):
  js = LIB_ROOT / "materials" / name / "material.js"
  if js.exists():
    assert f"LS.material('{name}'" in js.read_text("utf-8")


def test_bep_nha_moc_reassembles_from_library():
  html = assemble(BNM_BRIEF, BNM_SYSTEM, BNM_CHAPTERS, LIB)
  assert html.count("data-chapter=") == 9 and "Bếp Nhà Mộc" in html
  assert not check_chapters(BNM_CHAPTERS, LIB)
  assert not check_design_system(BNM_SYSTEM, LIB.verified_fonts())
  assert not check_decisions(BNM_DECISIONS)
  assert not check_directions([BNM_DIRECTION, BNM_DIRECTION.model_copy(update={"id": "B", "chapters": BNM_DIRECTION.chapters[:1] + BNM_DIRECTION.chapters[2:]})])


def test_no_root_style_writes_per_frame_in_runtime():
  for p in [LIB_ROOT / "runtime" / "runtime.js", *LIB_ROOT.glob("materials/*/material.js"), *LIB_ROOT.glob("sections/*/*.js")]:
    assert "documentElement.style.setProperty" not in p.read_text("utf-8"), p


def test_build_events_follow_stage_chapter_layer_order():
  ev = build_events()
  layers = [e.layer for e in ev if e.type == "layer" and e.chapter == "01"]
  assert layers == ["layout", "material", "type", "media", "motion"] and ev[-1].type == "done"
  assert all(a.t <= b.t for a, b in zip(ev, ev[1:]))


def test_write_fixture(tmp_path):
  p = tmp_path / "bnm.json"
  write_fixture(p)
  d = json.loads(p.read_text("utf-8"))
  assert {"brief", "decisions", "directions", "image_plan", "events", "html"} <= set(d) and len(d["chapters"]) == 9
