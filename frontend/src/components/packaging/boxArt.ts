// Tranh in trên hộp quà chè: nền xanh chuyển vàng chanh, đai vàng hoa văn chữ triện, huy hiệu tròn, tên ép kim đỏ, đồi chè bậc thang.
// Cùng một bộ vẽ cho hộp 3D, file gửi nhà in và ảnh dựng Blender. Đơn vị vẽ là mm, nhân K để ra điểm ảnh.
import type { PackConcept } from '@/lib/landing/api';

export const BOX = { w: 230, h: 170, d: 50 } as const; // mm
export type Face = 'front' | 'back' | 'top' | 'bottom' | 'left' | 'right';
export type BoxArt = Record<Face, { color: HTMLCanvasElement; orm: HTMLCanvasElement }>;
const SIZE: Record<Face, [number, number]> = { front: [BOX.w, BOX.h], back: [BOX.w, BOX.h], top: [BOX.w, BOX.d], bottom: [BOX.w, BOX.d], left: [BOX.d, BOX.h], right: [BOX.d, BOX.h] };
const STRAP = { x: 50, w: 10 };
const CREAM = '#FFF8E1';

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const lum = (h: string) => rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

type Ctx = CanvasRenderingContext2D;
let hill: Promise<HTMLImageElement> | null = null;
export const loadHill = () => hill ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { hill = null; no(new Error('Không tải được tranh đồi chè')); }; i.src = '/tea/pack/hill.webp'; });

export function paintBox(c: PackConcept, font: { display: string; sans: string }, hillImg: HTMLImageElement, K = 9): BoxArt {
  const { lacquer, lacquer2, paper: gold, ink, seal } = c.colors;
  // chữ ép kim phải nổi trên nền chuyển màu; màu trợ lý chọn mà chìm thì lùi về kem
  const foil = contrast(seal, lacquer2) >= 2 ? seal : CREAM, small = contrast(ink, lacquer2) >= 3 ? ink : CREAM, onDark = contrast(CREAM, lacquer) >= 3 ? CREAM : ink;
  const out = {} as BoxArt;

  for (const face of Object.keys(SIZE) as Face[]) {
    const [W, H] = SIZE[face];
    const mk = () => { const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K; const x = cv.getContext('2d')!; x.scale(K, K); return [cv, x] as const; };
    const [color, x] = mk(), [orm, o] = mk();
    o.fillStyle = 'rgb(0,118,0)'; o.fillRect(0, 0, W, H); // G = độ nhám, B = kim loại: giấy cán mờ
    // vẽ cùng một hình lên lớp màu và lớp kim loại (ép kim)
    const stamp = (fill: string | CanvasGradient, metal: boolean, draw: (g: Ctx) => void) => {
      x.save(); x.fillStyle = x.strokeStyle = fill; draw(x); x.restore();
      o.save(); o.fillStyle = o.strokeStyle = metal ? 'rgb(0,88,64)' /* ép nhũ: một phần kim loại, kim loại hẳn thì tối sầm ở góc không có đèn */ : 'rgb(0,118,0)'; draw(o); o.restore();
    };
    const text = (g: Ctx, s: string, px: number, py: number, size: number, o2: { font?: string; weight?: number; align?: CanvasTextAlign; track?: number; max?: number; sx?: number } = {}) => {
      g.font = `${o2.weight ?? 600} ${size}px ${o2.font ?? font.sans}`; g.textAlign = o2.align ?? 'center'; g.textBaseline = 'alphabetic';
      if ('letterSpacing' in g) (g as Ctx & { letterSpacing: string }).letterSpacing = `${o2.track ?? 0}px`;
      const sx = o2.sx ?? 1, k = o2.max ? Math.min(1, o2.max / (g.measureText(s).width * sx)) : 1;
      g.save(); g.translate(px, py); g.scale(sx * k, k); g.fillText(s, 0, 0); g.restore();
    };
    const goldFill = (g: Ctx, x0: number, y0: number, x1: number, y1: number) => { const r = g.createLinearGradient(x0, y0, x1, y1); [[0, -.18], [.25, .32], [.5, 0], [.75, .38], [1, -.12]].forEach(([p, t]) => r.addColorStop(p, t < 0 ? mix(gold, '#5A3A0C', -t) : mix(gold, '#FFF3C4', t))); return r; };
    const strap = (y0: number, y1: number) => {
      stamp(goldFill(x, STRAP.x, 0, STRAP.x + STRAP.w, 0), true, g => g.fillRect(STRAP.x, y0, STRAP.w, y1 - y0));
      // hoa văn hồi văn (chữ triện) chạy dọc đai
      x.save(); x.beginPath(); x.rect(STRAP.x, y0, STRAP.w, y1 - y0); x.clip(); x.strokeStyle = mix(gold, '#4A2E08', .55); x.globalAlpha = .55; x.lineWidth = .32;
      for (let y = y0 - (y0 % 6) - 6; y < y1; y += 6) for (const dx of [1.1, 5.2]) { const a = STRAP.x + dx; x.beginPath(); ([[0, 5.4], [0, .6], [3.7, .6], [3.7, 4.4], [1.3, 4.4], [1.3, 2], [2.5, 2], [2.5, 3.2]] as const).forEach(([u, v], i) => i ? x.lineTo(a + u, y + v) : x.moveTo(a + u, y + v)); x.stroke(); }
      x.globalAlpha = .8; x.lineWidth = .22; for (const a of [.45, STRAP.w - .45]) { x.beginPath(); x.moveTo(STRAP.x + a, y0); x.lineTo(STRAP.x + a, y1); x.stroke(); }
      x.restore();
    };
    const field = (x0: number) => { // nền sáng bên phải đai
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(lacquer, lacquer2, .52)); g.addColorStop(.52, lacquer2); g.addColorStop(1, mix(lacquer, lacquer2, .46)); x.fillStyle = g; x.fillRect(x0, 0, W - x0, H);
      const s = x.createLinearGradient(x0, 0, W, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, mix(lacquer, lacquer2, .25).replace('rgb', 'rgba').replace(')', ',.45)')); x.fillStyle = s; x.fillRect(x0, 0, W - x0, H);
    };
    const dark = () => { const g = x.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, mix(lacquer, '#FFFFFF', .07)); g.addColorStop(1, mix(lacquer, '#000000', .1)); x.fillStyle = g; x.fillRect(0, 0, W, H); };
    const emblem = (cx: number, cy: number, r: number) => { // huy hiệu tròn: vành xanh có chữ, búp chè, dải núi, băng tên
      const green = mix(lacquer, '#06351A', .55);
      stamp(green, false, g => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });
      x.strokeStyle = mix(gold, '#FFF3C4', .5); x.lineWidth = r * .04; x.beginPath(); x.arc(cx, cy, r * .96, 0, 7); x.stroke();
      x.fillStyle = '#FFFEF8'; x.beginPath(); x.arc(cx, cy, r * .68, 0, 7); x.fill();
      // chữ chạy theo nửa vành trên
      const s = (c.header.split('·')[1] ?? c.brand).trim().toUpperCase(); x.fillStyle = '#FFFEF8'; x.font = `800 ${r * .235}px ${font.sans}`; x.textAlign = 'center'; x.textBaseline = 'middle';
      const raw = [...s].reduce((t, ch) => t + x.measureText(ch).width + r * .035, 0), fit = Math.min(1, r * .82 * 3.5 / raw); x.font = `800 ${r * .235 * fit}px ${font.sans}`; // tên dài thì nhỏ chữ, không chạy quá nửa vành
      const ws = [...s].map(ch => x.measureText(ch).width + r * .035 * fit), tot = ws.reduce((a, b) => a + b, 0); let a = -tot / 2 / (r * .82);
      [...s].forEach((ch, i) => { const da = ws[i] / (r * .82); a += da / 2; x.save(); x.translate(cx, cy); x.rotate(a); x.fillText(ch, 0, -r * .815); x.restore(); a += da / 2; });
      // một tôm hai lá
      x.save(); x.beginPath(); x.arc(cx, cy, r * .68, 0, 7); x.clip(); x.translate(cx, cy + r * .12); x.fillStyle = green;
      const leaf = (rot: number, len: number, w: number) => { x.save(); x.rotate(rot); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(w, -len * .3, w * .8, -len * .78, 0, -len); x.bezierCurveTo(-w * .8, -len * .78, -w, -len * .3, 0, 0); x.fill(); x.strokeStyle = '#FFFEF8'; x.lineWidth = r * .018; x.beginPath(); x.moveTo(0, -len * .08); x.lineTo(0, -len * .86); x.stroke(); x.restore(); };
      leaf(-.95, r * .62, r * .17); leaf(.95, r * .62, r * .17); leaf(0, r * .72, r * .115);
      x.restore();
      x.fillStyle = mix(lacquer, lacquer2, .3); x.strokeStyle = '#FFFEF8'; x.lineWidth = r * .035; x.beginPath(); x.moveTo(cx - r * 1.02, cy + r * .78);
      ([[-.62, .3], [-.3, .56], [.06, .16], [.36, .5], [.62, .28], [1.02, .78]] as const).forEach(([u, v]) => x.lineTo(cx + u * r, cy + v * r)); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#FFFEF8'; x.fillRect(cx - r * 1.04, cy + r * .74, r * 2.08, r * .4); x.strokeStyle = green; x.lineWidth = r * .03; x.strokeRect(cx - r * 1.04, cy + r * .74, r * 2.08, r * .4);
      x.fillStyle = contrast(seal, '#FFFEF8') >= 3 ? seal : green; x.textBaseline = 'alphabetic'; text(x, c.seal.join(' ').toUpperCase(), cx, cy + r * 1.035, r * .3, { weight: 800, max: r * 1.9, track: r * .03 });
    };

    if (face === 'front') {
      dark(); field(STRAP.x + STRAP.w);
      const hw = 172, hh = hw * hillImg.height / hillImg.width; x.drawImage(hillImg, W - hw, 62, hw, hh);
      strap(0, H);
      // thẻ huy hiệu vàng ôm qua đai
      const bx = STRAP.x + STRAP.w / 2 - 20, by = 40;
      x.save(); x.shadowColor = 'rgba(20,30,0,.35)'; x.shadowBlur = 3 * K; x.shadowOffsetY = .8 * K; stamp(goldFill(x, bx, by, bx + 40, by + 46), true, g => { g.beginPath(); g.roundRect(bx, by, 40, 46, 4); g.fill(); }); x.restore();
      x.strokeStyle = mix(gold, '#FFF8DC', .7); x.lineWidth = .35; x.beginPath(); x.roundRect(bx + 1.2, by + 1.2, 37.6, 43.6, 3); x.stroke();
      emblem(bx + 20, by + 21.5, 15.5);
      // tên ép kim: chữ cao hẹp, ánh kim chuyển sắc
      const cx = 148, size = 27; const fg = x.createLinearGradient(cx - 55, 18, cx + 55, 48); [[0, .25], [.3, -.15], [.52, .35], [.7, -.1], [1, .22]].forEach(([p, t]) => fg.addColorStop(p, t < 0 ? mix(foil, '#2A0406', -t) : mix(foil, '#FFB08A', t * .7)));
      stamp(fg, true, g => text(g, c.brand, cx, 41, size, { font: font.display, weight: 700, sx: .86, max: 122 }));
      // băng rôn mang tên hạng chè
      const gw = (() => { x.font = `700 8.4px ${font.sans}`; return Math.min(86, Math.max(44, x.measureText(c.grade_name.toUpperCase()).width * 1.22 + 16)); })(), ry = 48, rh = 12.5;
      stamp(fg, true, g => {
        g.beginPath(); g.moveTo(cx - gw / 2 + 5, ry); g.lineTo(cx + gw / 2 + 3, ry); g.quadraticCurveTo(cx + gw / 2 - 3, ry + rh * .5, cx + gw / 2 - 5, ry + rh); g.lineTo(cx - gw / 2 - 3, ry + rh); g.quadraticCurveTo(cx - gw / 2 + 4, ry + rh * .5, cx - gw / 2 + 5, ry); g.fill();
        g.lineWidth = 1.5; g.lineCap = 'round';
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * (gw / 2 - 1), ry + (s < 0 ? rh : 0) + (s < 0 ? -.8 : .8)); g.bezierCurveTo(cx + s * (gw / 2 + 10), ry + (s < 0 ? rh : 0), cx + s * (gw / 2 + 7), ry + rh * .5, cx + s * (gw / 2 + 14), ry + rh * .45); g.bezierCurveTo(cx + s * (gw / 2 + 20), ry + rh * .4, cx + s * (gw / 2 + 18), ry + (s < 0 ? -1 : rh + 1), cx + s * (gw / 2 + 12), ry + (s < 0 ? .5 : rh - .5)); g.stroke(); }
      });
      stamp(contrast(CREAM, foil) >= 2.5 ? CREAM : lacquer, false, g => text(g, c.grade_name.toUpperCase(), cx, ry + 9.3, 8.4, { weight: 700, track: .9, max: gw - 12 }));
      x.fillStyle = contrast(foil, lacquer2) >= 3.2 && foil === seal ? foil : small;
      text(x, c.header.toUpperCase(), cx, 152, 4.5, { weight: 700, track: .35, max: 150 });
      text(x, `${c.tier} · Khối lượng tịnh ${c.weight}${c.batch ? ` · ${c.batch}` : ''}`.toUpperCase(), cx, 159.5, 4.1, { weight: 600, track: .3, max: 150 });
    } else if (face === 'top' || face === 'bottom') {
      dark(); field(STRAP.x + STRAP.w); strap(0, H);
      x.fillStyle = small;
      if (face === 'top') { x.fillStyle = foil; text(x, c.brand, 145, 25, 15, { font: font.display, weight: 700, sx: .88, max: 150 }); x.fillStyle = small; text(x, c.ring.replace(/\s*·\s*$/, ''), 145, 37, 4, { weight: 600, track: .3, max: 158 }); }
      else c.rows.slice(0, 4).forEach(([k, v], i) => { const px = 72 + (i % 2) * 78, py = 19 + Math.floor(i / 2) * 17; text(x, k.toUpperCase(), px, py, 3.4, { align: 'left', track: .3, weight: 600 }); text(x, v, px, py + 6.6, 5, { align: 'left', weight: 700, max: 74 }); });
    } else if (face === 'left') { // mặt hông tối: bốn chữ xếp dọc
      dark(); emblem(W / 2, 34, 13);
      stamp(goldFill(x, 8, 60, 42, 130), true, g => c.side.slice(0, 4).forEach((w, i) => text(g, w, W / 2, 76 + i * 18, 13.5, { font: font.display, weight: 700, max: 40 })));
      x.fillStyle = onDark; text(x, c.weight, W / 2, 152, 6, { weight: 700 });
    } else if (face === 'right') {
      field(0); const hh = 72, hw = hh * hillImg.width / hillImg.height; x.drawImage(hillImg, -hw * .42, 62, hw, hh);
      x.fillStyle = foil; text(x, c.grade_name, W / 2, 40, 11, { font: font.display, weight: 700, max: 42 }); x.fillStyle = small; text(x, c.tier.toUpperCase(), W / 2, 50, 4, { weight: 700, track: .4, max: 42 });
    } else { // mặt sau: lý lịch, nơi làm, bảo quản
      dark(); emblem(40, 44, 19);
      x.fillStyle = onDark; text(x, c.brand, 78, 44, 17, { font: font.display, weight: 700, align: 'left', max: 138 }); text(x, c.back, 78, 55, 4.2, { align: 'left', weight: 500, max: 140 });
      x.strokeStyle = mix(gold, '#FFF3C4', .2); x.lineWidth = .4; x.beginPath(); x.moveTo(20, 80); x.lineTo(210, 80); x.stroke();
      x.fillStyle = onDark; c.rows.slice(0, 4).forEach(([k, v], i) => { const py = 96 + i * 13; text(x, k, 24, py, 5, { align: 'left', weight: 500 }); text(x, v, 206, py, 5.4, { align: 'right', weight: 700, max: 130 }); x.globalAlpha = .25; x.beginPath(); x.moveTo(24, py + 4); x.lineTo(206, py + 4); x.stroke(); x.globalAlpha = 1; });
      text(x, c.care, W / 2, 158, 4, { weight: 500, max: 190 });
    }
    // thớ giấy rất nhẹ để mặt lớn không phẳng lì
    let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); for (let i = 0; i < W * H * .12; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,30,0'},${rnd() * .035})`; x.fillRect(rnd() * W, rnd() * H, .3 + rnd() * .9, .12); }
    out[face] = { color, orm };
  }
  return out;
}
