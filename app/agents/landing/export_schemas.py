"""Xuất JSON Schema của mọi model sang thư mục (mặc định schemas/ của skill), để skill và frontend dùng chung.

Chạy:  python -m app.agents.landing.export_schemas [thư mục ra]
"""
import json
import sys
from pathlib import Path

from app.agents.landing.schemas import ALL_MODELS

DEFAULT_OUT = Path(__file__).resolve().parents[3] / ".claude" / "skills" / "landing-from-brand-dna" / "schemas"


def export(out_dir: Path = DEFAULT_OUT) -> list[Path]:
  out_dir = Path(out_dir)
  out_dir.mkdir(parents=True, exist_ok=True)
  paths = []
  for m in ALL_MODELS:
    p = out_dir / f"{m.__name__}.json"
    p.write_text(json.dumps(m.model_json_schema(), ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    paths.append(p)
  return paths


if __name__ == "__main__":
  for p in export(Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_OUT):
    print(p)
