# Nhãn giấy dán lên hộp chè của hộ mẫu Chè Đồi Nắng (hộ giả định), dùng làm texture cho tea_scenes.py.
# Chạy: python tea_labels.py <thư mục ra>
import sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]
F = lambda n, s: ImageFont.truetype('C:/Windows/Fonts/' + n, s)
GRADES = {
    'dinh':    ('Chè Đinh',  'THƯỢNG HẠNG', 'chỉ lấy phần đinh nhỏ nhất của búp'),
    'non-tom': ('Nõn Tôm',   'ĐẶC BIỆT',    'búp non kèm lá non nhất, sao tay'),
    'moc-cau': ('Móc Câu',   'PHỔ BIẾN',    'một tôm hai lá, cánh xoăn như lưỡi câu'),
    'che-bup': ('Chè Búp',   'HẰNG NGÀY',   'búp và lá bánh tẻ, vị đậm đà'),
}
GREEN, GOLD, RED, INK = (30, 77, 43), (154, 111, 34), (168, 36, 24), (36, 40, 34)
W, H = 1240, 700

def spaced(d, xy, text, font, fill, gap, anchor='m'):
    w = sum(d.textlength(c, font=font) for c in text) + gap * (len(text) - 1)
    x = xy[0] - w / 2 if anchor == 'm' else xy[0]
    for c in text:
        d.text((x, xy[1]), c, font=font, fill=fill); x += d.textlength(c, font=font) + gap

for key, (name, tier, tag) in GRADES.items():
    random.seed(key)
    im = Image.new('RGB', (W, H), (247, 240, 222)); d = ImageDraw.Draw(im)
    px = im.load()
    for _ in range(26000):  # xơ giấy
        x, y = random.randrange(W), random.randrange(H); v = random.randint(-9, 6)
        r, g, b = px[x, y]; px[x, y] = (r + v, g + v, b + v)
    d.rectangle((26, 26, W - 27, H - 27), outline=GREEN, width=7)
    d.rectangle((44, 44, W - 45, H - 45), outline=GOLD, width=2)
    spaced(d, (W / 2 - 60, 78), 'CHÈ ĐỒI NẮNG', F('timesbd.ttf', 50), GREEN, 14)
    spaced(d, (W / 2 - 60, 146), 'TÂN CƯƠNG · THÁI NGUYÊN', F('times.ttf', 30), GOLD, 7)
    d.line((W / 2 - 330, 206, W / 2 + 210, 206), fill=GOLD, width=2)
    f = F('timesbd.ttf', 168); w = d.textlength(name, font=f)
    d.text((W / 2 - 60 - w / 2, 226), name, font=f, fill=GREEN)
    f = F('timesi.ttf', 38); w = d.textlength(tag, font=f)
    d.text((W / 2 - 60 - w / 2, 440), tag, font=f, fill=INK)
    spaced(d, (W / 2 - 60, 540), tier, F('timesbd.ttf', 34), RED, 12)
    spaced(d, (W / 2 - 60, 600), 'KHỐI LƯỢNG TỊNH 100 g', F('times.ttf', 28), INK, 6)
    # triện son
    sx, sy, ss = W - 250, 250, 150
    d.rectangle((sx, sy, sx + ss, sy + ss), fill=RED)
    d.rectangle((sx + 9, sy + 9, sx + ss - 9, sy + ss - 9), outline=(247, 240, 222), width=3)
    for i, t in enumerate(('Đồi', 'Nắng')):
        f = F('timesbd.ttf', 52); w = d.textlength(t, font=f)
        d.text((sx + ss / 2 - w / 2, sy + 22 + i * 58), t, font=f, fill=(247, 240, 222))
    im = im.filter(ImageFilter.GaussianBlur(0.6))
    im.save(f'{OUT}/label_{key}.png')
print('labels ok')
