"""Nhập ảnh người dùng tự tạo: cắt đúng khung từng ô, né logo Gemini, nén JPEG, ghi manifest.

Chạy:  python import_images.py <thư mục ảnh nguồn> <thư mục đích> --plan imageplan.json
Tên file nguồn chỉ cần bắt đầu bằng tên ô (vd: house-1.png, house-1 (2).webp); bản mới nhất thắng.
"""
import argparse
import json
import pathlib
import sys

from PIL import Image, ImageOps

# Ảnh tải từ app Gemini có ngôi sao logo cách mép phải/dưới 95–145px; khung cắt không được chạm góc đó.
# shortcut: tính theo ảnh ~1MP của app Gemini; ảnh từ công cụ khác (không logo) thì truyền --wm 0.
WM = 152
# Ô món ăn bị trang cắt tròn nên giữ tâm món (tỉ lệ x, y trong ảnh) ở giữa khung.
FOCUS = {"dish-": (0.5, 0.49)}
RATIOS = {"4:5": 4 / 5, "16:9": 16 / 9, "1:1": 1.0, "1200x630": 1200 / 630}


def crop_box(w, h, ratio, focus, wm=WM):
  """Khung lớn nhất đúng tỉ lệ nằm trọn trong ảnh đã bỏ dải phải hoặc dải dưới chứa logo."""
  best = None
  for rw, rh in ((w - wm, h), (w, h - wm)):
    if focus:  # khung đối xứng quanh tâm món
      fx, fy = focus[0] * w, focus[1] * h
      hw = min(fx, rw - fx, min(fy, rh - fy) * ratio)
      cw, ch = 2 * hw, 2 * hw / ratio
      x0, y0 = fx - hw, fy - ch / 2
    else:  # khung lớn nhất, đặt giữa phần còn lại
      cw = min(rw, rh * ratio)
      ch = cw / ratio
      x0, y0 = (rw - cw) / 2, (rh - ch) / 2
    if cw > 0 and (best is None or cw > best[2] - best[0]):
      best = tuple(round(v) for v in (x0, y0, x0 + cw, y0 + ch))
  x0, y0, x1, y1 = best
  assert x0 >= 0 and y0 >= 0 and x1 <= w and y1 <= h and (x1 <= w - wm + 1 or y1 <= h - wm + 1), best
  return best


def spec_from_imageplan(path):
  """ImagePlan JSON → ({ô: (tỉ lệ, cạnh dài)}, {ô: tâm})."""
  plan = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
  spec, focus = {}, {}
  for s in plan["slots"]:
    spec[s["slot"]] = (RATIOS[s["ratio"]], int(s["min_edge"]))
    f = next((v for p, v in FOCUS.items() if s["slot"].startswith(p)), None)
    if f:
      focus[s["slot"]] = f
  return spec, focus


def import_dir(src, out, spec, focus, wm=WM):
  """Cắt, nén từng ô có ảnh nguồn; trả danh sách file đã ghi. Ghi manifest.json gồm mọi ảnh đang có."""
  src, out = pathlib.Path(src), pathlib.Path(out)
  out.mkdir(parents=True, exist_ok=True)
  files = [f for f in src.iterdir() if f.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp")]
  done = []
  for name, (ratio, edge) in spec.items():
    cand = sorted((f for f in files if f.stem.lower().startswith(name)), key=lambda f: f.stat().st_mtime)
    if not cand:
      continue
    im = Image.open(cand[-1])
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA", "P"):  # nền trong suốt → phủ trắng trước khi ra JPEG
      im = im.convert("RGBA")
      bg = Image.new("RGB", im.size, "white")
      bg.paste(im, mask=im.split()[-1])
      im = bg
    im = im.convert("RGB")
    im = im.crop(crop_box(*im.size, ratio, focus.get(name), wm))
    im.thumbnail((edge, edge), Image.LANCZOS)
    im.save(out / f"{name}.jpg", "JPEG", quality=84, optimize=True, progressive=True)
    done.append(f"{name}.jpg")
    print(f"✓ {cand[-1].name} → {name}.jpg {im.size[0]}×{im.size[1]}")
  have = sorted(p.name for p in out.glob("*.jpg"))
  (out / "manifest.json").write_text(json.dumps(have), encoding="utf-8")
  missing = [n for n in spec if f"{n}.jpg" not in have]
  print(f"Xong: {len(done)} ảnh mới. Còn thiếu: {', '.join(missing) or 'không'}")
  return done


if __name__ == "__main__":
  sys.stdout.reconfigure(encoding="utf-8", errors="replace")
  ap = argparse.ArgumentParser()
  ap.add_argument("src")
  ap.add_argument("out")
  ap.add_argument("--plan", required=True, help="ImagePlan JSON (bước 5)")
  ap.add_argument("--wm", type=int, default=WM, help="0 nếu ảnh không có logo Gemini")
  a = ap.parse_args()
  spec, focus = spec_from_imageplan(a.plan)
  import_dir(a.src, a.out, spec, focus, a.wm)
