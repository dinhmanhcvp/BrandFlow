"""Suy gen thị giác từ Brand DNA không qua LLM: gợi ý cho trợ lý, phương án dự phòng, và đáp án cho kiểm thử."""
import re
import zlib

from app.agents.landing.schemas import AccentGene, DnaBrief, GeneBasis, GENES, ObjectGene, TextureGene, TypeGene, VisualGenome

# thứ tự trường khi dò từ khoá: ngành nói rõ nhất, rồi đến định hướng hình ảnh, cảm xúc, archetype, giọng
MATCH_FIELDS = ("industry", "visual_archetype", "mood", "archetype", "tone")

# (từ khoá, grid, shape, density, motion, texture, (object kind, shape), (label, divider), pairing)
RULES = [
  (("mộc mạc", "hoài niệm", "gia truyền", "truyền thống"), "editorial", "cut", "airy", "slow-caring", "fibers", ("vessel", "pot"), ("hairline-row", "torn"), "serif+sans"),
  (("caregiver", "chữa lành", "dịu", "thảo mộc", "spa"), "symmetric", "organic", "airy", "slow-caring", "topo", ("primitive", "sphere"), ("pill", "wave"), "serif+sans"),
  (("sage", "ruler", "luật", "tài chính", "kế toán", "tin cậy"), "symmetric", "sharp", "balanced", "precise", "lines", ("extrude", "arch"), ("index-number", "rule"), "serif+serif"),
  (("công nghệ", "phần mềm", "saas", "nhanh", "chính xác"), "modular", "soft", "dense", "precise", "mesh", ("primitive", "cluster"), ("bracket", "dotted"), "sans+sans"),
  (("lover", "thời trang", "làm đẹp", "sang", "táo bạo"), "split", "sharp", "airy", "cinematic", "grain", ("cutout", "product"), ("index-number", "rule"), "display+sans"),
  (("jester", "explorer", "trẻ em", "vui", "rực rỡ", "du lịch"), "modular", "organic", "balanced", "playful", "dots", ("extrude", "star"), ("pill", "wave"), "display+sans"),
]
DEFAULT = (None, "symmetric", "soft", "balanced", "precise", "grain", ("kinetic-type", "wordmark"), ("hairline-row", "rule"), "serif+sans")
CULTURE_ROW = 0  # chỉ hàng văn hoá truyền thống mang chất liệu văn hoá
SCALE = {"airy": 1.5, "balanced": 1.33, "dense": 1.25}


def _text(v) -> str:
  return ", ".join(v) if isinstance(v, list) else (v or "")


def _match(brief: DnaBrief):
  """(hàng, trường, câu trích nguyên văn) đầu tiên khớp; không khớp thì None."""
  for field in MATCH_FIELDS:
    text = _text(getattr(brief, field))
    low = text.lower()
    for i, row in enumerate(RULES):
      for kw in row[0]:
        m = re.search(re.escape(kw), low)
        if m:
          return i, field, text[m.start():m.end()]
  return None


def derive_genome(brief: DnaBrief) -> VisualGenome:
  hit = _match(brief)
  if hit:
    idx, source, quote = hit
    row = RULES[idx]
  else:
    idx, row = None, DEFAULT
    source, quote = ("brand_name", brief.brand_name) if brief.brand_name else ("industry", brief.industry) if brief.industry else ("brand_name", "")
  _, grid, shape, density, motion, texture, (okind, oshape), (label, divider), pairing = row
  serif = pairing.startswith("serif")
  return VisualGenome(
    grid=grid, shape=shape, density=density, motion=motion,
    type=TypeGene(scale=SCALE[density], display_case="upper" if grid == "modular" or density == "dense" else "normal",
                  display_weight=500 if serif else 700, tracking=-0.02 if serif else 0.0, pairing=pairing),
    texture=TextureGene(kind=texture, scale=1.0, density=0.5, angle=26, contrast=0.35),
    object=ObjectGene(kind=okind, shape=oshape),
    accent=AccentGene(label=label, divider=divider),
    culture="paper" if idx == CULTURE_ROW else "none",
    basis=[GeneBasis(gene=g, source=source, quote=quote) for g in GENES],
  )


def genome_seed(brand_name: str) -> int:
  return zlib.crc32(brand_name.strip().lower().encode()) % 2147483646 + 1


def genome_distance(a: VisualGenome, b: VisualGenome) -> int:
  pick = lambda g: (g.grid, g.shape, g.density, g.motion, g.texture.kind, g.object.kind, g.accent.label, g.type.pairing, g.culture)  # noqa: E731
  return sum(x != y for x, y in zip(pick(a), pick(b)))


TEXTURE_ALPHA_CAP = 0.17  # trên mức này hoạ tiết tranh với chữ


def texture_alpha(contrast: float) -> float:
  return round(min(TEXTURE_ALPHA_CAP, 0.04 + 0.22 * contrast), 3)


def default_materials(chapter_ids: list[str], genome: VisualGenome) -> dict[str, str]:
  """Hoạ tiết riêng của brand xen với chất liệu văn hoá (hoặc nền ánh sáng): không chương liền kề nào trùng."""
  other = genome.culture if genome.culture != "none" else "soft-light"
  return {cid: ("genome-texture", other)[i % 2] for i, cid in enumerate(chapter_ids)}
