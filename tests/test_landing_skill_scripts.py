"""Test công cụ nhập ảnh của skill landing-from-brand-dna (cắt khung né logo Gemini)."""
import importlib.util
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parents[1] / ".claude" / "skills" / "landing-from-brand-dna" / "scripts"


def _load(name):
  # thư mục có dấu chấm (.claude) nên nạp theo đường dẫn thay vì import thường
  spec = importlib.util.spec_from_file_location(name, SCRIPTS / f"{name}.py")
  mod = importlib.util.module_from_spec(spec)
  spec.loader.exec_module(mod)
  return mod


imp = _load("import_images")
crop_box, spec_from_imageplan = imp.crop_box, imp.spec_from_imageplan


def test_crop_box_avoids_gemini_star_928x1152_4x5():
  x0, y0, x1, y1 = crop_box(928, 1152, 4 / 5, None)
  assert (x1 - x0, y1 - y0) == (800, 1000)
  assert x1 <= 928 - 152 + 1 or y1 <= 1152 - 152 + 1


def test_crop_box_dish_keeps_focus_centered():
  x0, y0, x1, y1 = crop_box(1024, 1024, 1.0, (0.5, 0.49))
  assert x1 - x0 == y1 - y0 == 740
  assert abs((x0 + x1) / 2 - 512) <= 1


def test_crop_box_wide_share_image():
  x0, y0, x1, y1 = crop_box(1424, 752, 1200 / 630, None)
  assert x1 <= 1424 - 152 + 1 and round((x1 - x0) / (y1 - y0), 2) == round(1200 / 630, 2)


def test_spec_from_imageplan_reads_ratios(tmp_path):
  p = tmp_path / "plan.json"
  p.write_text('{"style_block":"x","guide":"g","slots":[{"slot":"house-1","ratio":"4:5","min_edge":1600,"description":"d","prompt":"p"},{"slot":"share","ratio":"1200x630","min_edge":1200,"description":"d","prompt":"p"}]}', encoding="utf-8")
  spec, focus = spec_from_imageplan(p)
  assert spec["house-1"] == (0.8, 1600) and round(spec["share"][0], 3) == round(1200 / 630, 3)
