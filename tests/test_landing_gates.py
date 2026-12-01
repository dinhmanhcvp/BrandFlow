"""Test các cổng kiểm tra của quy trình Landing Studio."""
from app.agents.landing.gates import check_copy, check_design_system, check_directions, contrast_ratio
from app.agents.landing.schemas import ChapterPlan, ColorRole, DesignSystem, Direction, FontPick


def make_ds(colors=(("#F2EADC", "background"), ("#1E160E", "ink")), display="Brygada 1918"):
  return DesignSystem(
    fonts=[FontPick(role="display", family=display), FontPick(role="text", family="Phudu")],
    colors=[ColorRole(name=f"m{i}", hex=h, role=r, share=50) for i, (h, r) in enumerate(colors)],
    motion="slow", cta={"primary": "Giữ cho tôi một chỗ"}, materials={"01": "paper", "02": "film-rails"},
  )


def make_dir(did, sections):
  return Direction(
    id=did, name="Về nhà", idea="Mở cửa là thấy nhà.",
    chapters=[ChapterPlan(id=f"{i + 1:02d}", section=s, purpose="p", headline="h") for i, s in enumerate(sections)],
    signature_object="nồi đất", signature_interaction="bày mâm", material="paper",
  )


def test_contrast_ratio_known_pair():
  assert round(contrast_ratio("#1E160E", "#F2EADC"), 1) >= 13.0


def test_check_design_system_rejects_low_contrast():
  ds = make_ds(colors=[("#F5DEB3", "background"), ("#E8D9BC", "ink")])
  assert any("tương phản" in e for e in check_design_system(ds, {"Brygada 1918", "Phudu"}))


def test_check_design_system_rejects_banned_display_font():
  assert any("Poppins" in e for e in check_design_system(make_ds(display="Poppins"), {"Poppins", "Phudu"}))


def test_check_directions_requires_distinct_sequences():
  a = make_dir("A", ["hero-object", "split-stats", "space-gallery", "offer-list", "testimonials", "cta-footer"])
  assert check_directions([a, a.model_copy(update={"id": "B"})])


def test_check_copy_flags_banned_words():
  assert check_copy("Giải pháp đột phá hàng đầu") and not check_copy("Về nhà ăn cơm")
