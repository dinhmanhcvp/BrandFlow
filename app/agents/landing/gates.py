"""Cổng kiểm tra của từng bước: trả danh sách lỗi tiếng Việt, rỗng là đạt."""
import json
import re
from functools import lru_cache
from pathlib import Path

from app.agents.landing.schemas import GENES, OBJECT_SHAPES, ChapterSpec, DecisionMap, DesignSystem, Direction, DnaBrief, VisualGenome

BANNED_DISPLAY = {"Inter", "Poppins", "Montserrat", "Roboto"}
SAMPLE_MARKS = ("mẫu", "chờ bổ sung", "tạm")
WORDS_FILE = Path(__file__).resolve().parents[3] / "scripts" / "banned-words.json"


@lru_cache(maxsize=1)
def _banned():
  return [(re.compile(x["pattern"], re.IGNORECASE), x["reason"]) for x in json.loads(WORDS_FILE.read_text(encoding="utf-8"))]


def _lum(hex_):
  r, g, b = (int(hex_.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4))
  lin = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contrast_ratio(a: str, b: str) -> float:
  la, lb = sorted((_lum(a), _lum(b)), reverse=True)
  return (la + 0.05) / (lb + 0.05)


def check_copy(text: str) -> list[str]:
  return [f'"{m.group(0)}": {reason}' for rx, reason in _banned() for m in [rx.search(text or "")] if m]


def check_decisions(dm: DecisionMap) -> list[str]:
  errs = [] if len(dm.decisions) >= 5 else [f"Cần ít nhất 5 quyết định, mới có {len(dm.decisions)}"]
  errs += [f"Quyết định {i + 1} thiếu trường nguồn hoặc câu trích" for i, d in enumerate(dm.decisions) if not d.source.strip() or not d.quote.strip()]
  return errs


def check_directions(ds: list[Direction]) -> list[str]:
  errs = [] if 2 <= len(ds) <= 3 else [f"Cần 2–3 hướng, có {len(ds)}"]
  for d in ds:
    secs = [c.section for c in d.chapters]
    if not 6 <= len(secs) <= 9:
      errs.append(f"Hướng {d.id}: cần 6–9 chương, có {len(secs)}")
    if secs and (secs[0] != "hero-object" or secs[-1] != "cta-footer"):
      errs.append(f"Hướng {d.id}: chương đầu phải là hero-object và chương cuối là cta-footer")
  seqs = [tuple(c.section for c in d.chapters) for d in ds]
  if len(set(seqs)) < len(seqs):
    errs.append("Các hướng phải khác trình tự chương, không chỉ khác chữ")
  return errs


def check_design_system(ds: DesignSystem, verified_fonts: set[str]) -> list[str]:
  errs = []
  for f in ds.fonts:
    if f.role == "display" and f.family in BANNED_DISPLAY:
      errs.append(f"Font {f.family} bị cấm làm tiêu đề")
    if f.family not in verified_fonts:
      errs.append(f"Font {f.family} chưa có trong danh mục đã kiểm dấu tiếng Việt")
  by_role = {c.role: c.hex for c in ds.colors}
  if "background" not in by_role or "ink" not in by_role:
    errs.append("Thiếu màu nền hoặc màu mực")
  elif contrast_ratio(by_role["ink"], by_role["background"]) < 4.5:
    errs.append(f"Màu mực {by_role['ink']} trên nền {by_role['background']} có tương phản {contrast_ratio(by_role['ink'], by_role['background']):.2f} < 4,5")
  order = [ds.materials[k] for k in sorted(ds.materials)]
  errs += [f"Hai chương liền nhau cùng chất liệu {a}" for a, b in zip(order, order[1:]) if a == b]
  return errs


def check_chapters(specs: list[ChapterSpec], library) -> list[str]:
  errs = []
  for s in specs:
    meta = library.sections.get(s.section)
    if meta is None:
      errs.append(f"Chương {s.id}: không có section {s.section} trong thư viện")
      continue
    for key, f in meta.fields.items():
      v = (s.copy.get(key) or "").strip()
      if f.required and not v:
        errs.append(f"Chương {s.id}: thiếu trường {key}")
      elif len(v) > f.max_chars:
        errs.append(f"Chương {s.id}: trường {key} vượt {f.max_chars} ký tự ({len(v)})")
      if v and f.sample_label and not any(m in v.lower() for m in SAMPLE_MARKS):
        errs.append(f"Chương {s.id}: trường {key} phải gắn nhãn mẫu")
    for key, v in s.copy.items():
      errs += [f"Chương {s.id}, trường {key}: {e}" for e in check_copy(v)]
  return errs


TEXTURE_CONTRAST_MAX = 0.6  # trên mức này hoạ tiết bắt đầu tranh với chữ


def _norm(text) -> str:
  if isinstance(text, (list, tuple)):
    text = ", ".join(str(x) for x in text)
  return re.sub(r"\s+", " ", str(text or "")).strip().lower()


def check_genome(g: VisualGenome, brief: DnaBrief, library, derived: bool = False) -> list[str]:
  """Mỗi gen phải dẫn nguồn từ Brand DNA; quote rỗng chỉ chấp nhận với genome do derive_genome sinh."""
  errs = []
  have = {b.gene for b in g.basis}
  errs += [f"Gen {x} thiếu căn cứ từ Brand DNA" for x in GENES if x not in have]
  fields = DnaBrief.model_fields
  for b in g.basis:
    if b.source not in fields:
      errs.append(f"Gen {b.gene}: trường nguồn {b.source} không có trong Brand DNA")
      continue
    quote = _norm(b.quote)
    if not quote:
      if not derived:
        errs.append(f"Gen {b.gene}: thiếu câu trích từ {b.source}")
    elif quote not in _norm(getattr(brief, b.source)):
      errs.append(f"Gen {b.gene}: câu trích “{b.quote}” không có trong {b.source}")
  if g.object.shape not in OBJECT_SHAPES[g.object.kind]:
    errs.append(f"Vật thể {g.object.kind} không có dáng {g.object.shape}")
  if g.culture != "none" and g.culture not in library.materials:
    errs.append(f"Chất liệu văn hoá {g.culture} không có trong thư viện")
  if g.density == "dense" and g.grid == "editorial":
    errs.append("Lưới editorial không đi với độ dày dense (khó đọc)")
  if g.texture.contrast > TEXTURE_CONTRAST_MAX:
    errs.append(f"Độ đậm hoạ tiết {g.texture.contrast} vượt 0,6, sẽ tranh với chữ")
  return errs
