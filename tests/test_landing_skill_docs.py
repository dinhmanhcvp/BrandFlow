"""Test cấu trúc tài liệu của skill landing-from-brand-dna."""
import re
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1] / ".claude" / "skills" / "landing-from-brand-dna"


def read(rel):
  return (SKILL / rel).read_text(encoding="utf-8")


def test_skill_frontmatter_has_name_and_description():
  head = read("SKILL.md").split("---")[1]
  assert "name: landing-from-brand-dna" in head and "description:" in head


def test_process_has_seven_steps_with_gates():
  text = read("references/process.md")
  assert [f"## Bước {i}." in text for i in range(1, 8)] == [True] * 7
  assert text.count("**Cổng**") == 7


def test_every_path_named_in_skill_md_exists():
  for rel in re.findall(r"`((?:references|scripts|templates|schemas)/[^`]+)`", read("SKILL.md")):
    assert (SKILL / rel).exists(), rel


def test_golden_template_is_full_page():
  html = read("templates/bep-nha-moc/landing.html")
  assert html.count("<section id=") == 9 and "lenis@1.1.13" in html
