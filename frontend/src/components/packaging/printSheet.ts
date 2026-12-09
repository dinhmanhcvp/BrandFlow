// Bao bì Studio: file gửi nhà in (dàn trang phẳng A4 ngang, 300 dpi) và ảnh mockup vuông để đăng bán.
import type { PackConcept } from '@/lib/landing/api';

const MM = 300 / 25.4; // px mỗi mm ở 300 dpi
const D = 80, LABEL_W = Math.PI * D, LABEL_H = 43.2, GLUE = 5, BLEED = 3; // hộp Ø80 mm; cao nhãn theo tỉ lệ mô hình 3D (1,08 : bán kính 1)
const FONT = (w: number | string, px: number, fam = 'sans-serif') => `${w} ${px}px ${fam}`;

export function dieline(label: HTMLCanvasElement, lid: HTMLCanvasElement, c: PackConcept, serif = 'Georgia, serif'): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = Math.round(297 * MM); cv.height = Math.round(210 * MM);
  const x = cv.getContext('2d')!, m = (v: number) => v * MM;
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);

  // nhãn quấn: ảnh phủ cả vùng tràn lề; phần dán chồng lặp lại đầu nhãn
  const lx = 17, ly = 24, tw = LABEL_W + GLUE;
  x.save(); x.beginPath(); x.rect(m(lx - BLEED), m(ly - BLEED), m(tw + 2 * BLEED), m(LABEL_H + 2 * BLEED)); x.clip();
  const sx = m(LABEL_W) / label.width, sy = m(LABEL_H + 2 * BLEED) / label.height; // trải dọc nhẹ để phủ tràn lề trên dưới
  x.drawImage(label, m(lx), m(ly - BLEED), m(LABEL_W), m(LABEL_H + 2 * BLEED));
  x.drawImage(label, 0, 0, Math.ceil((GLUE + BLEED) / LABEL_W * label.width), label.height, m(lx + LABEL_W), m(ly - BLEED), (GLUE + BLEED) / LABEL_W * label.width * sx, label.height * sy);
  x.drawImage(label, label.width - BLEED / LABEL_W * label.width, 0, BLEED / LABEL_W * label.width, label.height, m(lx - BLEED), m(ly - BLEED), m(BLEED), m(LABEL_H + 2 * BLEED));
  // vùng dán: gạch chéo mờ
  x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(m(lx + LABEL_W), m(ly), m(GLUE), m(LABEL_H));
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2;
  for (let k = -LABEL_H; k < GLUE; k += 1.6) { x.beginPath(); x.moveTo(m(lx + LABEL_W + k), m(ly + LABEL_H)); x.lineTo(m(lx + LABEL_W + k + LABEL_H), m(ly)); x.stroke(); }
  x.restore();

  // nắp: hình tròn + tràn lề
  const cx = lx + D / 2 + BLEED, cy = 122, r = D / 2;
  x.save(); x.beginPath(); x.arc(m(cx), m(cy), m(r + BLEED), 0, 7); x.clip();
  x.drawImage(lid, m(cx - r - BLEED), m(cy - r - BLEED), m(2 * (r + BLEED)), m(2 * (r + BLEED))); x.restore();

  // đường cắt (hồng sen liền), đường tràn lề (lam đứt)
  const cut = () => { x.setLineDash([]); x.strokeStyle = '#EC008C'; x.lineWidth = 3; };
  const bleed = () => { x.setLineDash([m(1.5), m(1)]); x.strokeStyle = '#00AEEF'; x.lineWidth = 2.5; };
  cut(); x.strokeRect(m(lx), m(ly), m(tw), m(LABEL_H)); x.beginPath(); x.arc(m(cx), m(cy), m(r), 0, 7); x.stroke();
  x.setLineDash([m(1), m(1)]); x.beginPath(); x.moveTo(m(lx + LABEL_W), m(ly)); x.lineTo(m(lx + LABEL_W), m(ly + LABEL_H)); x.stroke(); // nếp gấp dán
  bleed(); x.strokeRect(m(lx - BLEED), m(ly - BLEED), m(tw + 2 * BLEED), m(LABEL_H + 2 * BLEED)); x.beginPath(); x.arc(m(cx), m(cy), m(r + BLEED), 0, 7); x.stroke();
  x.setLineDash([]);

  // dấu cắt góc nhãn
  x.strokeStyle = '#000'; x.lineWidth = 2;
  for (const [px, py] of [[lx, ly], [lx + tw, ly], [lx, ly + LABEL_H], [lx + tw, ly + LABEL_H]]) {
    const dx = px === lx ? -1 : 1, dy = py === ly ? -1 : 1;
    x.beginPath(); x.moveTo(m(px + dx * (BLEED + 1)), m(py)); x.lineTo(m(px + dx * (BLEED + 6)), m(py));
    x.moveTo(m(px), m(py + dy * (BLEED + 1))); x.lineTo(m(px), m(py + dy * (BLEED + 6))); x.stroke();
  }

  // chú thích
  x.fillStyle = '#222'; x.textBaseline = 'alphabetic';
  x.font = FONT(600, m(3.2)); x.fillText(`NHÃN THÂN · ${LABEL_W.toFixed(1)} × ${LABEL_H} mm  (+${GLUE} mm dán chồng, +${BLEED} mm tràn lề)`, m(lx), m(ly - BLEED - 3));
  x.font = FONT(500, m(2.6)); x.save(); x.translate(m(lx + LABEL_W + GLUE / 2), m(ly + LABEL_H + BLEED + 4)); x.textAlign = 'center'; x.fillText('Vùng dán chồng 5mm', 0, 0); x.restore();
  x.font = FONT(600, m(3.2)); x.fillText(`NẮP · Ø${D} mm (+${BLEED} mm tràn lề)`, m(lx), m(cy - r - BLEED - 3));

  // khối thông tin
  const bx = cx + r + 22, by = 84;
  x.font = FONT('italic 600', m(9), serif); x.fillText(c.brand, m(bx), m(by + 8));
  x.font = FONT(600, m(4.4)); x.fillText(`${c.grade_name} · ${c.tier} · ${c.weight}`, m(bx), m(by + 17));
  x.font = FONT(500, m(3.4)); x.fillStyle = '#555';
  [`Phương án: ${c.name}`, `Hộp thiếc tròn Ø${D} mm · nhãn quấn ${LABEL_W.toFixed(1)} × ${LABEL_H} mm`, 'File RGB · in thử trước khi in số lượng lớn', 'Ảnh 300 dpi · đo lại kích thước hộp thật với nhà in']
    .forEach((t, i) => x.fillText(t, m(bx), m(by + 27 + i * 6)));
  const legend: [string, () => void][] = [['Đường cắt', cut], ['Đường tràn lề 3 mm', bleed]];
  legend.forEach(([t, st], i) => { const yy = by + 58 + i * 7; st(); x.beginPath(); x.moveTo(m(bx), m(yy - 1)); x.lineTo(m(bx + 12), m(yy - 1)); x.stroke(); x.setLineDash([]); x.fillStyle = '#333'; x.fillText(t, m(bx + 15), m(yy)); });
  // ô màu
  Object.entries(c.colors).forEach(([k, v], i) => { const sx2 = bx + i * 22; x.fillStyle = v; x.fillRect(m(sx2), m(by + 76), m(16), m(9)); x.strokeStyle = '#999'; x.lineWidth = 1; x.strokeRect(m(sx2), m(by + 76), m(16), m(9)); x.fillStyle = '#333'; x.font = FONT(500, m(2.4)); x.fillText(`${k} ${v}`, m(sx2), m(by + 89)); });
  return cv;
}

export async function dielinePdf(sheet: HTMLCanvasElement, name: string) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  pdf.addImage(sheet.toDataURL('image/jpeg', .95), 'JPEG', 0, 0, 297, 210);
  pdf.save(name);
}

// ảnh vuông 1600 px: nền giấy dó, đồi chè mờ, khung chỉ vàng, hộp ở giữa có bóng mềm, chú thích dưới
export function mockup(tin: HTMLCanvasElement, c: PackConcept, serif = 'Georgia, serif', size = 1600): HTMLCanvasElement {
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
  x.drawImage(tin, s * .04, 0, s * .92, s * .92); // chân đế hộp rơi vào ~.75 s, khớp bóng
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
