"""Test schema dùng chung, chuẩn hoá DNA và bản JSON Schema xuất sang skill."""
from pathlib import Path

from app.agents.landing.dna import normalize_dna
from app.agents.landing.export_schemas import export
from app.agents.landing.schemas import BuildEvent
from fixtures.landing_common import BNM_DNA

SKILL = Path(__file__).resolve().parents[1] / ".claude" / "skills" / "landing-from-brand-dna"


def test_normalize_dna_bep_nha_moc_example():
  b = normalize_dna(BNM_DNA)
  assert b.brand_name == "Bếp Nhà Mộc" and b.colors == ["#4A5D23", "#8B4513", "#F5DEB3"]
  assert "logo" in b.missing and "address" in b.missing


def test_normalize_dna_tolerates_missing_and_malformed():
  b = normalize_dna({"intakeAnalysis": {"core_usps": "một chuỗi", "visual_brand_dna": {"primary_colors": ["xanh", "#12345G", "#0E7490"]}}})
  assert b.brand_name == "" and b.usps == ["một chuỗi"] and b.colors == ["#0E7490"]


def test_build_event_round_trips_json():
  e = BuildEvent(type="layer", stage=6, chapter="05", layer="type", status="ok", title="Chữ", t=12.4)
  assert BuildEvent.model_validate_json(e.model_dump_json()) == e


def test_exported_schemas_match_models(tmp_path):
  paths = export(tmp_path)
  committed = SKILL / "schemas"
  assert {p.name for p in paths} == {p.name for p in committed.glob("*.json")}
  for p in paths:
    assert p.read_text("utf-8") == (committed / p.name).read_text("utf-8")
