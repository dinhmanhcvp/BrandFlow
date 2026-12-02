"""Visual Genome: schema, cổng kiểm tra và bộ suy diễn từ Brand DNA."""
import json

from app.agents.landing.dna import normalize_dna
from app.agents.landing.export_schemas import export
from app.agents.landing.gates import check_genome
from app.agents.landing.library import load_library
from app.agents.landing.schemas import GeneBasis, ObjectGene, VisualGenome
from tests.fixtures.landing_bnm import BNM_BRIEF, BNM_GENOME
from tests.fixtures.landing_common import BNM_DNA

LIB = load_library()


# ── Task 1: schema và cổng ──
def test_genome_round_trips_and_exports(tmp_path):
  assert VisualGenome.model_validate_json(BNM_GENOME.model_dump_json()) == BNM_GENOME
  names = {p.name for p in export(tmp_path)}
  assert "VisualGenome.json" in names
  assert "genome" in json.loads((tmp_path / "DesignSystem.json").read_text("utf-8"))["properties"]


def test_normalize_dna_keeps_visual_archetype():
  b = normalize_dna(BNM_DNA)
  assert b.archetype == "Caregiver + Innocent" and b.visual_archetype == "Mộc mạc, hoài niệm"


def test_bnm_genome_passes_gate():
  assert check_genome(BNM_GENOME, BNM_BRIEF, LIB) == []


def test_check_genome_rejects_invented_quote():
  g = BNM_GENOME.model_copy(update={"basis": [*BNM_GENOME.basis[:-1], GeneBasis(gene="culture", source="mood", quote="sang trọng hiện đại")]})
  assert any("trích" in e for e in check_genome(g, BNM_BRIEF, LIB))


def test_check_genome_rejects_unknown_source_field():
  g = BNM_GENOME.model_copy(update={"basis": [*BNM_GENOME.basis[:-1], GeneBasis(gene="culture", source="slogan", quote="mộc mạc")]})
  assert any("slogan" in e for e in check_genome(g, BNM_BRIEF, LIB))


def test_check_genome_rejects_missing_gene_and_bad_combo():
  g = BNM_GENOME.model_copy(update={"density": "dense", "basis": BNM_GENOME.basis[1:]})
  errs = check_genome(g, BNM_BRIEF, LIB)
  assert any("thiếu" in e for e in errs) and any("dense" in e for e in errs)


def test_check_genome_rejects_shape_not_matching_kind():
  g = BNM_GENOME.model_copy(update={"object": ObjectGene(kind="primitive", shape="pot")})
  assert check_genome(g, BNM_BRIEF, LIB)


def test_check_genome_rejects_unknown_culture_and_loud_texture():
  g = BNM_GENOME.model_copy(update={"culture": "marble", "texture": BNM_GENOME.texture.model_copy(update={"contrast": 0.8})})
  errs = check_genome(g, BNM_BRIEF, LIB)
  assert any("marble" in e for e in errs) and any("0,6" in e for e in errs)


def test_empty_quote_only_allowed_for_derived():
  g = BNM_GENOME.model_copy(update={"basis": [*BNM_GENOME.basis[:-1], GeneBasis(gene="culture", source="brand_name", quote="")]})
  assert check_genome(g, BNM_BRIEF, LIB) and not check_genome(g, BNM_BRIEF, LIB, derived=True)
