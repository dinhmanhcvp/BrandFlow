"""Trang mẫu cho 6 thương hiệu khác ngành: ráp sạch và mỗi trang mang genome riêng."""
import re

import pytest

from app.agents.landing.fixtures import SAMPLE_BRIEFS, sample_page


@pytest.mark.parametrize("key", sorted(SAMPLE_BRIEFS))
def test_sample_page_assembles_clean(key):
  html = sample_page(key)
  assert "{{" not in html and "g-grid-" in html


def test_bnm_sample_keeps_its_character():
  html = sample_page("bnm")
  assert "g-grid-editorial" in html and 'data-object="vessel"' in html


def test_samples_differ_in_layout_and_object():
  looks = {k: (re.search(r"g-grid-\w+", h := sample_page(k)).group(0), re.search(r'data-object="([^"]+)"', h).group(1)) for k in SAMPLE_BRIEFS}
  assert len(set(looks.values())) == len(looks), looks
