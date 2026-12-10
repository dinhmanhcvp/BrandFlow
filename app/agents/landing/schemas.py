"""Cấu trúc dữ liệu dùng chung của quy trình 7 bước (backend, skill, frontend đều theo đúng tên trường này)."""
import warnings
from typing import Literal

from pydantic import BaseModel, Field

# Trường "copy" của ChapterSpec là tên trong hợp đồng JSON; che phương thức .copy() đã lỗi thời của Pydantic (dùng model_copy).
warnings.filterwarnings("ignore", message='Field name "copy" in "ChapterSpec" shadows')

SectionType = Literal["hero-object", "timeline-stages", "split-stats", "manifesto", "space-gallery", "offer-list", "interactive-picker", "testimonials", "cta-footer", "product-showcase", "feature-grid", "editorial-collection", "heritage-journey"]
Layer = Literal["layout", "material", "type", "media", "motion"]
LAYERS: tuple[str, ...] = ("layout", "material", "type", "media", "motion")
Missing = Literal["logo", "real_photos", "products_prices", "address", "hours", "phone", "reviews"]


# Bước 1
class DnaBrief(BaseModel):
  brand_name: str = ""
  industry: str = ""
  audience: str | None = None
  usps: list[str] = Field(default_factory=list)
  tone: str | None = None
  positioning: str | None = None
  archetype: str | None = None
  visual_archetype: str | None = None
  colors: list[str] = Field(default_factory=list)
  type_hint: str | None = None
  mood: list[str] = Field(default_factory=list)
  rules: list[str] = Field(default_factory=list)
  missing: list[Missing] = Field(default_factory=list)


# Bước 2
class Decision(BaseModel):
  source: str
  quote: str
  decision: str
  applies_to: Literal["type", "color", "motion", "object", "interaction", "material", "copy"]


class DecisionMap(BaseModel):
  decisions: list[Decision]


# Bước 3
class ChapterPlan(BaseModel):
  id: str
  section: SectionType
  purpose: str
  headline: str


class Direction(BaseModel):
  id: Literal["A", "B", "C"]
  name: str
  idea: str
  chapters: list[ChapterPlan]
  signature_object: str
  signature_interaction: str
  material: str


class DirectionSet(BaseModel):
  directions: list[Direction]


# Bước 2b: gen thị giác — mỗi gen phải trích một trường của DnaBrief làm căn cứ
Gene = Literal["grid", "shape", "density", "type", "motion", "texture", "object", "accent", "culture"]
GENES: tuple[str, ...] = ("grid", "shape", "density", "type", "motion", "texture", "object", "accent", "culture")
OBJECT_SHAPES: dict[str, set[str]] = {
  "vessel": {"pot", "jar", "cup", "vase"},
  "primitive": {"sphere", "torus", "knot", "prism", "cluster"},
  "extrude": {"leaf", "drop", "bolt", "star", "grid", "chevron", "arch", "wave"},
  "cutout": {"product"},
  "kinetic-type": {"wordmark"},
}


class GeneBasis(BaseModel):
  gene: Gene
  source: str  # tên trường của DnaBrief
  quote: str  # trích nguyên văn từ trường đó


class TypeGene(BaseModel):
  scale: float = Field(ge=1.2, le=1.6)
  display_case: Literal["normal", "upper"]
  display_weight: int = Field(ge=300, le=900)
  tracking: float = Field(ge=-0.03, le=0.12)
  pairing: Literal["serif+sans", "sans+sans", "serif+serif", "display+sans"]


class TextureGene(BaseModel):
  kind: Literal["fibers", "grain", "dots", "lines", "topo", "mesh", "halftone", "weave", "none"]
  scale: float = Field(ge=0.5, le=2)
  density: float = Field(ge=0, le=1)
  angle: int = Field(ge=0, le=180)
  contrast: float = Field(ge=0, le=1)


class ObjectGene(BaseModel):
  kind: Literal["vessel", "primitive", "extrude", "cutout", "kinetic-type"]
  shape: str


class AccentGene(BaseModel):
  label: Literal["hairline-row", "pill", "bracket", "index-number"]
  divider: Literal["rule", "dotted", "torn", "stair", "wave"]


class VisualGenome(BaseModel):
  grid: Literal["editorial", "symmetric", "modular", "split"]
  shape: Literal["soft", "sharp", "cut", "organic"]
  density: Literal["airy", "balanced", "dense"]
  type: TypeGene
  motion: Literal["slow-caring", "precise", "playful", "cinematic"]
  texture: TextureGene
  object: ObjectGene
  accent: AccentGene
  culture: str = "none"  # "none" hoặc tên một chất liệu văn hoá trong thư viện
  basis: list[GeneBasis]


# Bước 4
class ColorRole(BaseModel):
  name: str
  hex: str
  role: Literal["background", "ink", "accent", "secondary", "highlight"]
  share: int


class FontPick(BaseModel):
  role: Literal["display", "text", "hand"]
  family: str


class DesignSystem(BaseModel):
  fonts: list[FontPick]
  colors: list[ColorRole]
  motion: Literal["slow", "calm", "lively"]
  cta: dict[str, str]
  materials: dict[str, str]  # id chương → tên chất liệu
  genome: VisualGenome | None = None


# Bước 5
class ImageSlot(BaseModel):
  slot: str
  ratio: Literal["4:5", "16:9", "1:1", "1200x630"]
  min_edge: int
  description: str
  prompt: str


class ImagePlan(BaseModel):
  style_block: str
  guide: str
  slots: list[ImageSlot]


# Bước 6
class ChapterSpec(BaseModel):
  id: str
  section: SectionType
  variant: str
  copy: dict[str, str]
  images: dict[str, str] = Field(default_factory=dict)  # trường ảnh → ô ảnh
  material: str
  motion: str


# Bước 7
class QaIssue(BaseModel):
  chapter: str | None = None
  kind: Literal["overlap", "clip", "overflow", "js_error", "fps"]
  detail: str


class QaReport(BaseModel):
  size: str
  issues: list[QaIssue] = Field(default_factory=list)
  fps: float | None = None
  p95_ms: float | None = None


# Sự kiện màn Build
class BuildEvent(BaseModel):
  type: Literal["stage", "chapter", "layer", "decision", "qa", "done", "error"]
  stage: int | None = None
  chapter: str | None = None
  layer: Layer | None = None
  status: Literal["start", "ok", "warn", "fail"]
  title: str
  detail: str = ""
  data: dict = Field(default_factory=dict)
  t: float


ALL_MODELS = (DnaBrief, Decision, DecisionMap, GeneBasis, TypeGene, TextureGene, ObjectGene, AccentGene, VisualGenome, ChapterPlan, Direction, DirectionSet, ColorRole, FontPick, DesignSystem, ImageSlot, ImagePlan, ChapterSpec, QaIssue, QaReport, BuildEvent)
