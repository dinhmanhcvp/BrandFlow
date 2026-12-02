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


# ── Task 2: suy diễn không qua LLM ──
import pytest  # noqa: E402

from app.agents.landing.fixtures import SAMPLE_BRIEFS  # noqa: E402
from app.agents.landing.genome import derive_genome, genome_distance, genome_seed  # noqa: E402
from app.agents.landing.schemas import DnaBrief  # noqa: E402


@pytest.mark.parametrize("key", sorted(SAMPLE_BRIEFS))
def test_derived_genome_passes_gate(key):
  assert check_genome(derive_genome(SAMPLE_BRIEFS[key]), SAMPLE_BRIEFS[key], LIB, derived=True) == []


def test_bnm_regression():
  g = derive_genome(BNM_BRIEF)
  assert (g.grid, g.texture.kind, g.object.kind, g.object.shape, g.motion) == ("editorial", "fibers", "vessel", "pot", "slow-caring")
  assert g.culture == "paper" and all(b.quote for b in g.basis)


def test_different_industries_are_far_apart():
  gs = {k: derive_genome(b) for k, b in SAMPLE_BRIEFS.items()}
  pairs = [(a, b, genome_distance(gs[a], gs[b])) for a in gs for b in gs if a < b]
  assert all(d >= 4 for _, _, d in pairs), [p for p in pairs if p[2] < 4]


def test_derive_genome_from_empty_brief_passes_gate():
  b = DnaBrief(brand_name="An")
  g = derive_genome(b)
  assert check_genome(g, b, LIB, derived=True) == [] and g.object.kind == "kinetic-type"
  assert check_genome(derive_genome(DnaBrief()), DnaBrief(), LIB, derived=True) == []


def test_derived_quotes_keep_original_case():
  brief = SAMPLE_BRIEFS["fashion"]
  g = derive_genome(brief)
  text = lambda v: ", ".join(v) if isinstance(v, list) else str(v)  # noqa: E731
  assert all(b.quote in text(getattr(brief, b.source)) for b in g.basis)  # nguyên văn, giữ hoa thường
  assert check_genome(g, brief, LIB) == []  # quote thật, qua cổng cả khi không có cờ derived


def test_type_follows_density_and_pairing():
  g = derive_genome(SAMPLE_BRIEFS["saas"])
  assert (g.grid, g.density, g.type.scale, g.type.display_case, g.type.display_weight, g.type.pairing) == ("modular", "dense", 1.25, "upper", 700, "sans+sans")


def test_seed_is_stable_and_brand_specific():
  assert genome_seed("Bếp Nhà Mộc") == genome_seed(" bếp nhà mộc ") != genome_seed("Bếp Nhà Gỗ")
  assert 1 <= genome_seed("") < 2147483647


def test_distance_counts_listed_genes():
  g = derive_genome(BNM_BRIEF)
  assert genome_distance(g, g) == 0
  assert genome_distance(g, g.model_copy(update={"grid": "split", "culture": "none"})) == 2
