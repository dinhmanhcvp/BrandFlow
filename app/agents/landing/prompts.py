"""Prompt hệ thống cho từng bước, trích từ quy trình chung của skill (một nguồn sự thật)."""
import re
from functools import lru_cache
from pathlib import Path

from app.agents.landing.library import Library

REFS = Path(__file__).resolve().parents[3] / ".claude" / "skills" / "landing-from-brand-dna" / "references"
ROLE = ("Bạn là giám đốc sáng tạo của BrandFlow, dựng landing page cho doanh nghiệp Việt từ Brand DNA. "
        "Chỉ chọn section, chất liệu và font có trong thư viện được liệt kê. Không bịa số liệu, giá, địa chỉ hay đánh giá.")


@lru_cache(maxsize=1)
def _process() -> str:
  return (REFS / "process.md").read_text(encoding="utf-8")


@lru_cache(maxsize=1)
def _lessons() -> str:
  return (REFS / "lessons.md").read_text(encoding="utf-8")


def step_text(step: int) -> str:
  m = re.search(rf"^## Bước {step}\..*?(?=^## |\Z)", _process(), re.S | re.M)
  return m.group(0).strip() if m else ""


def catalog(lib: Library, step: int) -> str:
  lines = []
  if step in (3, 6):
    lines.append("Section trong thư viện (loại: biến thể; hợp ngành; hợp archetype):")
    lines += [f"- {t}: {', '.join(m.variants)}; {', '.join(m.industries) or '*'}; {', '.join(m.archetypes) or '*'}" for t, m in lib.sections.items()]
  if step == 4:
    lines.append("Chất liệu trong thư viện (tên: hợp ngành):")
    lines += [f"- {n}: {', '.join(m.industries)}" for n, m in lib.materials.items()]
    lines.append("Font đã kiểm dấu tiếng Việt (tên: vai trò):")
    lines += [f"- {f['family']}: {', '.join(f['roles'])}" for f in lib.fonts if f.get("verified")]
  return "\n".join(lines)


def system_for(step: int, lib: Library | None = None) -> str:
  parts = [ROLE, step_text(step)]
  if step in (4, 6):
    parts.append(_lessons())
  if lib is not None:
    parts.append(catalog(lib, step))
  return "\n\n".join(p for p in parts if p)
