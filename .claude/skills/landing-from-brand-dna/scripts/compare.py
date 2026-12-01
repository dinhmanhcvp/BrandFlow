"""Ghép ảnh chụp trước/sau thành từng cặp có nhãn, để gửi người dùng duyệt mỗi vòng góp ý.

Chạy:  python compare.py <thư mục trước> <thư mục sau> <ảnh ra.jpg> [tên1 tên2 ...]
Tên là tên file không đuôi do shoot.js tạo (vd: hero-0.3). Bỏ trống = mọi ảnh có ở cả hai thư mục.
"""
import pathlib
import sys

from PIL import Image, ImageDraw, ImageFont


def font(size):
  for f in ("C:/Windows/Fonts/segoeuib.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
    if pathlib.Path(f).exists():
      return ImageFont.truetype(f, size)
  return ImageFont.load_default()


def compare(before, after, out, names=None, w=760, h=475):
  before, after = pathlib.Path(before), pathlib.Path(after)
  names = names or sorted(p.stem for p in before.glob("*.jpg") if (after / p.name).exists())
  F = font(22)
  sheet = Image.new("RGB", (2 * w + 30, len(names) * (h + 46) + 10), "#1b140d")
  d = ImageDraw.Draw(sheet)
  for i, n in enumerate(names):
    y = i * (h + 46) + 40
    d.text((10, y - 32), n, font=F, fill="#F5DEB3")
    for k, (folder, tag) in enumerate(((before, "Trước"), (after, "Sau"))):
      x = 10 + k * (w + 10)
      sheet.paste(Image.open(folder / f"{n}.jpg").convert("RGB").resize((w, h)), (x, y))
      d.rectangle([x, y, x + 70, y + 30], fill="#000000")
      d.text((x + 8, y + 2), tag, font=F, fill="#FFD9A0")
  sheet.save(out, quality=84)
  return out


if __name__ == "__main__":
  sys.stdout.reconfigure(encoding="utf-8", errors="replace")
  b, a, o, *n = sys.argv[1:]
  print(compare(b, a, o, n or None))
