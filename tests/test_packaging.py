"""Bao bì Studio: phương án demo qua cổng kiểm tra; phương án sai bị chặn."""
import json
from pathlib import Path

from app.agents.packaging import PackConcepts, check

DEMO = Path(__file__).resolve().parents[1] / "frontend/public/demo/packaging-cdn.json"


def _demo() -> PackConcepts:
  return PackConcepts(concepts=json.loads(DEMO.read_text(encoding="utf-8"))["concepts"])


def test_demo_concepts_pass_gate():
  assert check(_demo()) == []


def test_bad_concept_fails_gate():
  c = _demo()
  bad = c.concepts[0]
  bad.grade_name = "Một cái tên quá dài cho nhãn"
  bad.colors.ink = "#C0B8A0"  # chữ nhạt trên nền sáng: không đọc được
  bad.seal = ["Một"]
  errs = check(c)
  assert any("grade_name" in e for e in errs)
  assert any("tương phản" in e for e in errs)
  assert any("huy hiệu" in e for e in errs)
  c.concepts.pop()
  assert any("đúng 3" in e for e in check(c))
