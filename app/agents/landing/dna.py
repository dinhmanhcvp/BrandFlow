"""Bước 1: gộp Brand DNA từ các nguồn trong app thành DnaBrief, không bịa trường nào."""
import re

from app.agents.landing.schemas import DnaBrief

HEX = re.compile(r"^#[0-9A-Fa-f]{6}$")
# trường nào có trong một nguồn thì coi là đã có chất liệu đó
MISSING_KEYS = {
  "logo": ("logo", "logo_url"),
  "real_photos": ("photos", "images", "real_photos"),
  "products_prices": ("products", "menu", "prices", "price_list"),
  "address": ("address", "location"),
  "hours": ("hours", "opening_hours"),
  "phone": ("phone", "hotline", "zalo"),
  "reviews": ("reviews", "testimonials"),
}


def _sources(dna):
  """Thứ tự ưu tiên brandDNA > intakeAnalysis (cả lớp expert_business_analysis) > wizardAnswers > extractedAnswers."""
  intake = dna.get("intakeAnalysis") or {}
  out = [dna.get("brandDNA") or {}, intake]
  if isinstance(intake.get("expert_business_analysis"), dict):
    out.append(intake["expert_business_analysis"])
  out += [dna.get("wizardAnswers") or {}, dna.get("extractedAnswers") or {}]
  return [s for s in out if isinstance(s, dict)]


def _pick(srcs, *keys):
  for s in srcs:
    for k in keys:
      v = s.get(k)
      if v not in (None, "", [], {}):
        return v
  return None


def _visual(srcs):
  for s in srcs:
    v = s.get("visual_brand_dna") or s.get("visual_identity")
    if isinstance(v, dict):
      return v
  return {}


def _as_list(v):
  if v is None:
    return []
  if isinstance(v, str):
    return [v]
  return [str(x) for x in v if str(x).strip()] if isinstance(v, (list, tuple)) else [str(v)]


def _text(v):
  return None if v is None else (", ".join(_as_list(v)) if isinstance(v, (list, tuple)) else str(v))


def normalize_dna(dna: dict) -> DnaBrief:
  srcs = _sources(dna or {})
  vis = _visual(srcs)
  colors_raw = _pick(srcs, "color_palette") or vis.get("primary_colors") or vis.get("color_palette") or []
  colors = [c.upper() if c.startswith("#") else c for c in _as_list(colors_raw) if HEX.match(c.strip())]
  missing = [m for m, keys in MISSING_KEYS.items() if _pick(srcs, *keys) is None]
  return DnaBrief(
    brand_name=_text(_pick(srcs, "brand_name", "company_name")) or "",
    industry=_text(_pick(srcs, "industry")) or "",
    audience=_text(_pick(srcs, "target_audience")),
    usps=_as_list(_pick(srcs, "core_usps")),
    tone=_text(_pick(srcs, "tone_of_voice")),
    positioning=_text(_pick(srcs, "positioning")),
    archetype=_text(_pick(srcs, "brand_archetype", "brand_personality")) or _text(vis.get("visual_archetype")),
    visual_archetype=_text(vis.get("visual_archetype")),
    colors=colors,
    type_hint=_text(vis.get("typography_style")),
    mood=_as_list(vis.get("moodboard_keywords")),
    rules=_as_list(_pick(srcs, "strict_rules", "brand_rules")),
    missing=missing,
  )
