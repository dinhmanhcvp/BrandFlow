"""Nạp thư viện section, chất liệu và danh mục font của Landing Studio từ thư mục library/."""
import json
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, Field

from app.agents.landing.schemas import Layer, SectionType

LIB_ROOT = Path(__file__).resolve().parent / "library"


class FieldSpec(BaseModel):
  max_chars: int
  required: bool = True
  sample_label: bool = False


class SectionMeta(BaseModel):
  type: SectionType
  label: str = ""  # tên tiếng Việt hiện ở màn dựng
  variants: list[str]
  fields: dict[str, FieldSpec]
  slots: dict[str, str] = Field(default_factory=dict)  # ô ảnh → tỉ lệ
  layers: list[Layer]
  industries: list[str] = Field(default_factory=list)
  archetypes: list[str] = Field(default_factory=list)
  perf_cost: Literal["low", "mid", "high"] = "mid"
  object_pose: dict = Field(default_factory=dict)
  js_from: list[str] = Field(default_factory=list)  # file .js mượn của section khác (vd. hero-object/tin.js), đứng đầu module
  example: dict = Field(default_factory=dict)


class MaterialMeta(BaseModel):
  name: str
  label: str = ""
  industries: list[str] = Field(default_factory=list)
  perf_cost: str = "low"
  example_colors: dict = Field(default_factory=dict)


class Library(BaseModel):
  sections: dict[str, SectionMeta]
  materials: dict[str, MaterialMeta]
  fonts: list[dict]

  def verified_fonts(self) -> set[str]:
    return {f["family"] for f in self.fonts if f.get("verified")}

  def font(self, family: str) -> dict | None:
    return next((f for f in self.fonts if f["family"] == family), None)


def _read(p: Path) -> dict:
  return json.loads(p.read_text(encoding="utf-8"))


@lru_cache(maxsize=4)
def load_library(root: Path = LIB_ROOT) -> Library:
  sections = {p.parent.name: SectionMeta(**_read(p)) for p in sorted((root / "sections").glob("*/meta.json"))}
  materials = {p.parent.name: MaterialMeta(**_read(p)) for p in sorted((root / "materials").glob("*/meta.json"))}
  return Library(sections=sections, materials=materials, fonts=_read(root / "fonts.json"))
