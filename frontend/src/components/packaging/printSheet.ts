// Bao bì Studio: file gửi nhà in (nắp hộp trải phẳng, A3 ngang, 300 dpi) và ảnh mockup vuông để đăng bán.
import type { PackConcept } from '@/lib/landing/api';
import { BOX, type BoxArt } from './boxArt';

const MM = 300 / 25.4; // px mỗi mm ở 300 dpi
const SHEET = { w: 420, h: 297 }, BLEED = 3, GLUE = 12, LID = 38; // nắp cao 38 mm úp lên đáy; tai dán 12 mm
const FONT = (w: number | string, px: number, fam = 'sans-serif') => `${w} ${px}px ${fam}`;

export function dieline(art: BoxArt, c: PackConcept, display = 'Georgia, serif'): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = Math.round(SHEET.w * MM); cv.height = Math.round(SHEET.h * MM);
  const x = cv.getContext('2d')!, m = (v: number) => v * MM, { w, h } = BOX;
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
  const X = LID + 12, Y = LID + 12; // góc trên trái của mặt trước
  // bốn vách nắp lấy từ tranh mặt hông, gập ra sau nên trải ngược chiều với mặt trước
  const wall = (src: HTMLCanvasElement, cx: number, cy: number, len: number, rot: number) => { x.save(); x.translate(m(cx), m(cy)); x.rotate(rot); const k = src.width / len; x.beginPath(); x.rect(-m(len / 2) - 1, -m(LID / 2) - 1, m(len) + 2, m(LID + BLEED) + 2); x.clip(); x.drawImage(src, 0, 0, src.width, Math.min(src.height, (LID + BLEED) * k), -m(len / 2), -m(LID / 2), m(len), m(LID + BLEED)); x.restore(); };
  const rotated = (src: HTMLCanvasElement, dir: 1 | -1) => { const r = document.createElement('canvas'); r.width = src.height; r.height = src.width; const g = r.getContext('2d')!; g.translate(r.width / 2, r.height / 2); g.rotate(dir * Math.PI / 2); g.drawImage(src, -src.width / 2, -src.height / 2); return r; };
  wall(art.bottom.color, X + w / 2, Y + h + LID / 2, w, 0);
  wall(art.top.color, X + w / 2, Y - LID / 2, w, Math.PI);
  wall(rotated(art.left.color, -1), X - LID / 2, Y + h / 2, h, Math.PI / 2);
  wall(rotated(art.right.color, 1), X + w + LID / 2, Y + h / 2, h, -Math.PI / 2);
  x.drawImage(art.front.color, m(X), m(Y), m(w), m(h));

  // đường cắt (hồng sen liền), đường gấp (đen đứt), đường tràn lề (lam đứt)
  const cut = () => { x.setLineDash([]); x.strokeStyle = '#EC008C'; x.lineWidth = 3; };
  const fold = () => { x.setLineDash([m(2), m(1.2)]); x.strokeStyle = '#111'; x.lineWidth = 2; };
  const bleed = () => { x.setLineDash([m(1.5), m(1)]); x.strokeStyle = '#00AEEF'; x.lineWidth = 2.5; };
  const path = (p: number[][]) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(m(a), m(b)) : x.moveTo(m(a), m(b))); x.closePath(); x.stroke(); };
  const L = X - LID, R = X + w + LID, T = Y - LID, B = Y + h + LID, G = GLUE;
  cut(); path([[X, T], [X + w, T], [X + w, Y - 2], [X + w + 2, Y - G], [R - 2, Y - G], [R, Y], [R, Y + h], [R - 2, Y + h + G], [X + w + 2, Y + h + G], [X + w, Y + h + 2], [X + w, B], [X, B], [X, Y + h + 2], [X - 2, Y + h + G], [L + 2, Y + h + G], [L, Y + h], [L, Y], [L + 2, Y - G], [X - 2, Y - G], [X, Y - 2]]);
  fold(); x.strokeRect(m(X), m(Y), m(w), m(h)); for (const px of [[L, X], [X + w, R]]) for (const py of [Y, Y + h]) { x.beginPath(); x.moveTo(m(px[0]), m(py)); x.lineTo(m(px[1]), m(py)); x.stroke(); }
  bleed(); x.strokeRect(m(X - BLEED), m(T - BLEED), m(w + 2 * BLEED), m(B - T + 2 * BLEED)); x.strokeRect(m(L - BLEED), m(Y - BLEED), m(R - L + 2 * BLEED), m(h + 2 * BLEED)); x.setLineDash([]);

  // khối thông tin bên phải
  const bx = R + 12, by = Y; x.fillStyle = '#222'; x.textBaseline = 'alphabetic';
  x.font = FONT(700, m(9), display); x.fillText(c.brand, m(bx), m(by + 8), m(SHEET.w - bx - 6));
  const line = (t: string, y: number, px = 3, col = '#555', wt = 500) => { x.font = FONT(wt, m(px)); x.fillStyle = col; x.fillText(t, m(bx), m(y), m(SHEET.w - bx - 6)); };
  line(`${c.grade_name} · ${c.tier} · ${c.weight}`, by + 16, 4, '#222', 600);
  [`Phương án: ${c.name}`, `Nắp hộp quà ${w} × ${h} × ${LID} mm`, `Tai dán ${GLUE} mm, tràn lề ${BLEED} mm`, 'Vàng và đỏ ép kim, cán mờ', 'File RGB, 300 dpi, tỉ lệ 1:1 khổ A3', 'In thử trước khi in số lượng lớn'].forEach((t, i) => line(t, by + 26 + i * 6));
  ([['Đường cắt', cut], ['Đường gấp', fold], ['Đường tràn lề', bleed]] as const).forEach(([t, st], i) => { const yy = by + 72 + i * 7; st(); x.beginPath(); x.moveTo(m(bx), m(yy - 1)); x.lineTo(m(bx + 10), m(yy - 1)); x.stroke(); x.setLineDash([]); x.font = FONT(500, m(3)); x.fillStyle = '#333'; x.fillText(t, m(bx + 13), m(yy)); });
  Object.values(c.colors).forEach((v, i) => { const yy = by + 98 + i * 11; x.fillStyle = v; x.fillRect(m(bx), m(yy), m(12), m(8)); x.strokeStyle = '#999'; x.lineWidth = 1; x.strokeRect(m(bx), m(yy), m(12), m(8)); x.font = FONT(500, m(3)); x.fillStyle = '#333'; x.fillText(v, m(bx + 15), m(yy + 5.4)); });
  return cv;
}

export async function dielinePdf(sheet: HTMLCanvasElement, name: string) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a3' });
  pdf.addImage(sheet.toDataURL('image/jpeg', .92), 'JPEG', 0, 0, SHEET.w, SHEET.h);
  pdf.save(name);
}

// ảnh vuông 1600 px: nền giấy dó, đồi chè mờ, khung chỉ vàng, hộp ở giữa có bóng mềm, chú thích dưới
export function mockup(box: HTMLCanvasElement, c: PackConcept, serif = 'Georgia, serif', size = 1600): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const x = cv.getContext('2d')!, s = size;
  const bg = x.createRadialGradient(s * .5, s * .38, s * .05, s * .5, s * .5, s * .8); bg.addColorStop(0, '#FBF6EA'); bg.addColorStop(1, '#E6DAC0');
  x.fillStyle = bg; x.fillRect(0, 0, s, s);
  // vân giấy
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(110,85,45,${rnd() * .06})`; x.fillRect(rnd() * s, rnd() * s, 1 + rnd() * 2, 1); }
  // ba lớp đồi có luống chè chấm
  [[.70, '#1E4D2B', .10], [.76, '#2C6A3D', .12], [.83, '#1E4D2B', .16]].forEach(([y0, col, a], k) => {
    const f = (t: number) => s * ((y0 as number) - .05 * Math.sin(t * 3 + k * 1.7) - .03 * Math.sin(t * 7 + k));
    x.globalAlpha = a as number; x.fillStyle = col as string; x.beginPath(); x.moveTo(0, s);
    for (let t = 0; t <= 1.001; t += .01) x.lineTo(t * s, f(t)); x.lineTo(s, s); x.fill();
    x.globalAlpha = (a as number) * 1.6; for (let r = 1; r < 5; r++) for (let t = 0; t <= 1; t += .008) { x.beginPath(); x.arc(t * s, f(t) + r * s * .012, s * .0016, 0, 7); x.fill(); }
  });
  x.globalAlpha = 1;
  // khung chỉ vàng kép
  x.strokeStyle = '#B8892B'; x.lineWidth = 3; x.strokeRect(s * .04, s * .04, s * .92, s * .92); x.lineWidth = 1.2; x.strokeRect(s * .055, s * .055, s * .89, s * .89);
  // bóng mềm dưới hộp + hộp
  const sh = x.createRadialGradient(s * .5, s * .75, 0, s * .5, s * .75, s * .3); sh.addColorStop(0, 'rgba(40,28,12,.38)'); sh.addColorStop(1, 'rgba(40,28,12,0)');
  x.save(); x.translate(s * .5, s * .75); x.scale(1, .14); x.translate(-s * .5, -s * .75); x.fillStyle = sh; x.fillRect(0, 0, s, s); x.restore();
  x.drawImage(box, s * .04, 0, s * .92, s * .92); // chân đế hộp rơi vào ~.75 s, khớp bóng
  // chú thích
  x.textAlign = 'center'; x.fillStyle = '#1E4D2B';
  x.font = `italic 600 ${s * .045}px ${serif}`; x.fillText(c.brand, s * .5, s * .885);
  x.font = `600 ${s * .02}px sans-serif`; x.fillStyle = '#3B3424';
  if ('letterSpacing' in x) (x as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${s * .004}px`;
  x.fillText(`${c.grade_name}  ·  ${c.weight}`.toUpperCase(), s * .5, s * .922);
  x.font = `500 ${s * .012}px sans-serif`; x.fillStyle = 'rgba(59,52,36,.6)'; x.textAlign = 'right'; x.fillText('Ảnh dựng 3D · mẫu', s * .935, s * .935);
  return cv;
}

export const download = (url: string, name: string) => { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); };
