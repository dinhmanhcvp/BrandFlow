/* Hộp chè thượng hạng dựng bằng three.js, vật liệu vẽ tay trên canvas rồi đổ vào PBR:
   thân sơn mài (lớp phủ bóng + vân chổi + vàng ánh + vỏ trứng), đai nhãn giấy dó (xơ giấy nổi, in mộc bản lõm, ép kim vàng nổi),
   nắp có lá chè ép kim, triện son, đế gỗ tiện, và hai đàn lá (chè khô móc câu + lá tươi) để "bung" khi mở nắp.
   Dùng chung cho trang chủ (import) và Landing Studio (dán vào module, bỏ chữ export). Chỉ dùng API có từ three r150. */

export const TIN_GRADES = {
  dinh: { name: 'Chè Đinh', latin: 'DINH', lacquer: '#0D0E0B', lacquer2: '#23201A', paper: '#EFE6CE', ink: '#16201A', seal: '#A82418', tier: 'Thượng hạng', weight: '50g' },
  'non-tom': { name: 'Nõn Tôm', latin: 'NON TOM', lacquer: '#0B2316', lacquer2: '#1C3A26', paper: '#F0E8D2', ink: '#14261A', seal: '#B0281C', tier: 'Đặc biệt', weight: '100g' },
  'moc-cau': { name: 'Móc Câu', latin: 'MOC CAU', lacquer: '#4A110B', lacquer2: '#7A2416', paper: '#EEE3C6', ink: '#2A1610', seal: '#1E4D2B', tier: 'Phổ biến', weight: '200g' },
  'che-bup': { name: 'Chè Búp', latin: 'CHE BUP', lacquer: '#2E1E10', lacquer2: '#4E3520', paper: '#E9DEC1', ink: '#241A10', seal: '#A82418', tier: 'Hằng ngày', weight: '500g' },
};

const GOLD = '#C9A24B';

/* chữ trên hộp: mặc định là hộ Chè Đồi Nắng (trang chủ, landing demo); Bao bì Studio truyền nhãn riêng từ Brand DNA */
export const DEFAULT_LABEL = {
  header: 'CHÈ SAO TAY  ·  TÂN CƯƠNG  ·  THÁI NGUYÊN', brand: 'Chè Đồi Nắng', seal: ['Đồi', 'Nắng'], batch: 'LỨA THU 2026',
  side: ['Đệ', 'nhất', 'danh', 'trà'],
  rows: [['Ngày sao', '14 · 10 · 2026'], ['Lứa hái', 'Thu · đồi phía nam'], ['Người sao', 'Ông Thành · đời thứ ba'], ['Nước', 'Vàng xanh · hậu ngọt']],
  back: 'HỘ CHÈ ĐỒI NẮNG  ·  XÓM NAM ĐỒNG, TÂN CƯƠNG  ·  THÁI NGUYÊN', care: 'Bảo quản nơi khô, tránh nắng  ·  Mở nắp dùng trong 30 ngày',
  ring: 'CHÈ ĐỒI NẮNG  ·  SAO TAY CHẢO GANG  ·  TÂN CƯƠNG  ·  THÁI NGUYÊN  ·  ',
};

export function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// bản đồ độ cao (xám) → bản đồ pháp tuyến: chi tiết nổi/lõm thật dưới ánh sáng thay vì vẽ bóng giả
export function heightToNormal(src, strength) {
  const w = src.width, h = src.height, s = src.getContext('2d').getImageData(0, 0, w, h).data, out = cnv(w, h), oc = out.getContext('2d'), od = oc.createImageData(w, h), d = od.data;
  const H = (x, y) => s[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * strength, dy = (H(x, y - 1) - H(x, y + 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (-dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  oc.putImageData(od, 0, 0); return out;
}

// ba lớp vẽ song song: màu, ORM (G = nhám, B = kim loại), độ cao. Mỗi nét vẽ quyết định cả ba.
export function layers(w, h, base) {
  const L = { w, h, col: cnv(w, h), orm: cnv(w, h), hgt: cnv(w, h) };
  L.c = L.col.getContext('2d'); L.o = L.orm.getContext('2d'); L.g = L.hgt.getContext('2d');
  L.c.fillStyle = base.color; L.c.fillRect(0, 0, w, h);
  L.o.fillStyle = `rgb(0,${base.rough * 255 | 0},${base.metal * 255 | 0})`; L.o.fillRect(0, 0, w, h);
  L.g.fillStyle = '#808080'; L.g.fillRect(0, 0, w, h);
  // vẽ một hình lên cả ba lớp: fn(ctx) tạo path / vẽ chữ bằng fillStyle hiện tại
  L.paint = (fn, { color, rough = .5, metal = 0, height = 128 }) => {
    for (const [x, st] of [[L.c, color], [L.o, `rgb(0,${rough * 255 | 0},${metal * 255 | 0})`], [L.g, `rgb(${height},${height},${height})`]]) { x.save(); x.fillStyle = x.strokeStyle = st; fn(x); x.restore(); }
  };
  return L;
}

export function goldGrad(x, x0, y0, x1, y1) { const g = x.createLinearGradient(x0, y0, x1, y1); [[0, '#8C6A2A'], [.22, '#E9CF86'], [.45, '#B88E3E'], [.7, '#F3DD9A'], [1, '#9C7631']].forEach(([o, c]) => g.addColorStop(o, c)); return g; }

export function makeTex(THREE, canvas, srgb, repeatX) {
  const t = new THREE.CanvasTexture(canvas); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; if (repeatX) t.wrapS = THREE.RepeatWrapping; return t;
}

/* ---------- nhãn giấy dó quấn quanh thân ---------- */
function paintLabel(G, F, rnd, T = DEFAULT_LABEL) {
  const W = 4096, Hh = 720, L = layers(W, Hh, { color: G.paper, rough: .92, metal: 0 }), { c, g } = L, cx = W / 2;
  // xơ giấy dó: sợi dài cong, lốm đốm dày mỏng, mép rách dưới ánh sáng
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W, y = rnd() * Hh, len = 20 + rnd() * 120, a = rnd() * Math.PI, bend = (rnd() - .5) * 30, tone = rnd();
    for (const [ctx, st, lw] of [[c, `rgba(${tone < .7 ? '120,95,55' : '255,250,235'},${.05 + rnd() * .1})`, .6 + rnd() * 1.4], [g, `rgba(${tone < .7 ? 200 : 60},${tone < .7 ? 200 : 60},${tone < .7 ? 200 : 60},.35)`, 1.2]]) {
      ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len / 2 + bend, y + Math.sin(a) * len / 2 - bend, x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
    }
  }
  for (let i = 0; i < 60; i++) { const x = rnd() * W, y = rnd() * Hh, r = 40 + rnd() * 160, rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(150,120,70,${rnd() * .07})`); rg.addColorStop(1, 'rgba(150,120,70,0)'); c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 26000; i++) { const v = rnd(); g.fillStyle = `rgba(${v < .5 ? '0,0,0' : '255,255,255'},.12)`; g.fillRect(rnd() * W, rnd() * Hh, 2, 2); c.fillStyle = `rgba(70,50,25,${rnd() * .18})`; c.fillRect(rnd() * W, rnd() * Hh, 1.4, 1.4); }

  // mộc bản: ba dải đồi chè khắc gỗ chạy quanh chân nhãn, in mực lõm (letterpress)
  const ink = { color: G.ink, rough: .96, height: 92 };
  for (let k = 0; k < 3; k++) {
    const base = Hh - 40 - k * 46, amp = 34 - k * 6, ph = k * 1.7, f = (x) => base - amp * (.6 + .4 * Math.sin(x / 260 + ph)) * (.7 + .3 * Math.sin(x / 97 + ph * 2));
    L.paint(x => { x.globalAlpha = .18 + k * .1; x.beginPath(); x.moveTo(0, Hh); for (let xx = 0; xx <= W; xx += 8) x.lineTo(xx, f(xx)); x.lineTo(W, Hh); x.fill(); }, ink);
    // luống chè: nét khắc song song theo sườn đồi
    L.paint(x => { x.globalAlpha = .55; x.lineWidth = 2.2; for (let r = 1; r < 5; r++) { x.beginPath(); for (let xx = 0; xx <= W; xx += 10) { const yy = f(xx) + r * 9; xx ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.setLineDash([3, 9]); x.stroke(); } }, ink);
  }
  // mặt trời lên sau đồi (ép kim)
  const foil = (x0, y0, x1, y1) => ({ color: goldGrad(c, x0, y0, x1, y1), rough: .26, metal: 1, height: 205 });

  // khung ép kim mặt trước: viền kép + góc mây
  const fx = cx - 560, fy = 70, fw = 1120, fh = 470;
  L.paint(x => { x.lineWidth = 7; x.strokeRect(fx, fy, fw, fh); x.lineWidth = 2.5; x.strokeRect(fx + 18, fy + 18, fw - 36, fh - 36); }, foil(fx, fy, fx + fw, fy + fh));
  for (const [sx, sy] of [[fx, fy], [fx + fw, fy], [fx, fy + fh], [fx + fw, fy + fh]]) {
    L.paint(x => { x.translate(sx, sy); x.scale(sx > cx ? -1 : 1, sy > 300 ? -1 : 1); x.lineWidth = 5; x.beginPath(); x.arc(30, 30, 22, Math.PI, Math.PI * 2.4); x.arc(58, 22, 14, Math.PI * 1.1, Math.PI * 2.2); x.stroke(); x.beginPath(); x.arc(30, 30, 6, 0, 7); x.fill(); }, foil(sx - 60, sy - 60, sx + 60, sy + 60));
  }
  // chữ trên: dòng nhỏ giãn chữ, in mực
  const spaced = (x, txt, y, size, font, sp) => { x.font = `600 ${size}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if ('letterSpacing' in x) { x.letterSpacing = `${sp}px`; } x.fillText(txt, cx, y); };
  L.paint(x => spaced(x, T.header, fy + 82, 30, F.sans, 10), { color: G.ink, rough: .95, height: 100 });
  // tên phẩm cấp: chữ có chân lớn, in lõm sâu
  L.paint(x => { x.font = `600 172px ${F.serif}`; x.textAlign = 'center'; x.fillText(G.name, cx - 120, fy + 300); }, { color: G.ink, rough: .9, height: 70 });
  // tên nhà: ép kim nghiêng
  L.paint(x => { x.font = `italic 500 74px ${F.serif}`; x.textAlign = 'center'; x.fillText(T.brand, cx - 120, fy + 400); }, foil(cx - 400, fy + 330, cx + 260, fy + 410));
  // triện son: vuông, mép vỡ, chữ trắng âm bản
  const seal = (x0, y0, s, words) => {
    L.paint(x => { x.translate(x0, y0); x.beginPath(); const n = 36; for (let i = 0; i < n * 4; i++) { const side = i / n | 0, t = (i % n) / n, j = (rnd() - .5) * s * .025; const p = [[t * s, j], [s + j, t * s], [s - t * s, s + j], [j, s - t * s]][side]; i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.fill(); }, { color: G.seal, rough: .7, height: 150 });
    L.paint(x => { x.translate(x0, y0); x.font = `700 ${s * .34}px ${F.serif}`; x.textAlign = 'center'; x.textBaseline = 'middle'; words.forEach((w, i) => x.fillText(w, s / 2, s * (.3 + i * .4))); x.lineWidth = s * .035; x.strokeRect(s * .08, s * .08, s * .84, s * .84); }, { color: G.paper, rough: .9, height: 120 });
  };
  seal(cx + 345, fy + 140, 160, T.seal);
  L.paint(x => { x.font = `500 28px ${F.sans}`; x.textAlign = 'center'; x.fillText(`${G.tier.toUpperCase()}  ·  ${G.weight}${T.batch ? `  ·  ${T.batch}` : ''}`, cx, fy + fh - 34); }, { color: G.ink, rough: .95, height: 104 });

  // mặt bên trái (u = .25): búp một tôm hai lá ép kim + "Đệ nhất danh trà" dọc
  const lx = W * .25;
  L.paint(x => { x.translate(lx, 380); x.lineWidth = 6; x.beginPath(); x.moveTo(0, 230); x.bezierCurveTo(4, 120, -6, 0, 0, -190); x.stroke();
    const leaf = (ang, len, y) => { x.save(); x.translate(0, y); x.rotate(ang); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * .3, -len * .28, len * .8, -len * .22, len, 0); x.bezierCurveTo(len * .8, len * .18, len * .3, len * .2, 0, 0); x.fill(); x.restore(); };
    leaf(-.5, 190, 40); leaf(Math.PI + .45, 170, -40); x.beginPath(); x.ellipse(0, -215, 22, 62, 0, 0, 7); x.fill(); }, foil(lx - 200, 150, lx + 200, 610));
  L.paint(x => { x.font = `600 62px ${F.serif}`; x.textAlign = 'center'; T.side.forEach((w, i) => { x.fillText(w, lx - 300, 170 + i * 104); x.fillText(w, lx + 300, 170 + i * 104); }); }, { color: G.ink, rough: .9, height: 76 });

  // mặt bên phải (u = .75): lý lịch mẻ chè + mã QR (đúng các điểm nóng ở trang chủ)
  const rx = W * .75, rows = T.rows.slice(0, 4);
  L.paint(x => { x.lineWidth = 3; x.strokeRect(rx - 470, 80, 940, 450); }, foil(rx - 470, 80, rx + 470, 530));
  rows.forEach(([k, v], i) => {
    const y = 160 + i * 96;
    L.paint(x => { x.font = `500 26px ${F.sans}`; x.textAlign = 'left'; x.fillText(k.toUpperCase(), rx - 420, y); x.font = `600 46px ${F.serif}`; x.fillText(v, rx - 420, y + 50); }, { color: G.ink, rough: .92, height: 96 });
  });
  // shortcut: mã QR trang trí (ô ngẫu nhiên + 3 ô định vị), không quét được; tem thật in mã thật bằng qrcode.react
  const qx = rx + 170, qy = 170, qs = 250, m = 25, u = qs / m;
  L.paint(x => { for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const fin = (a, b) => a < 7 && b < 7; const inF = fin(i, j) || fin(m - 1 - i, j) || fin(i, m - 1 - j); if (inF) { const a = i < 7 ? i : m - 1 - i, b = j < 7 ? j : m - 1 - j, d = Math.min(a, b, 6 - a, 6 - b); if (d !== 1) x.fillRect(qx + i * u, qy + j * u, u + .5, u + .5); } else if (rnd() < .5) x.fillRect(qx + i * u, qy + j * u, u + .5, u + .5); } }, { color: G.ink, rough: .9, height: 100 });

  // phía sau (u ≈ 0): đường may giấy và chữ nhỏ
  L.paint(x => { x.font = `500 26px ${F.sans}`; x.textAlign = 'center'; x.fillText(T.back, 380, 120); x.fillText(T.care, W - 380, 120); }, { color: G.ink, rough: .95, height: 106 });
  return L;
}

/* ---------- sơn mài: thân và nắp ---------- */
function paintLacquer(G, rnd, { eggshell = true, w = 2048, h = 1024 } = {}) {
  const L = layers(w, h, { color: G.lacquer, rough: .32, metal: 0 }), { c, g } = L;
  // chiều sâu sơn: vệt chổi ngang mờ, lớp sơn thứ hai loang
  for (let i = 0; i < 90; i++) { const y = rnd() * h, hh = 2 + rnd() * 14; c.fillStyle = `${G.lacquer2}${(4 + rnd() * 12 | 0).toString(16).padStart(2, '0')}`; c.fillRect(0, y, w, hh); g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},.018)`; g.fillRect(0, y, w, hh); }
  for (let i = 0; i < 40; i++) { const x = rnd() * w, y = rnd() * h, r = 80 + rnd() * 300, rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `${G.lacquer2}55`); rg.addColorStop(1, `${G.lacquer2}00`); c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2); }
  // vàng ánh: vụn vàng lá rắc dày dần về phía dưới, mỗi vụn là kim loại thật
  for (let i = 0; i < 2600; i++) {
    const y = h * Math.pow(rnd(), .55), x = rnd() * w, s = 1 + rnd() * (y > h * .7 ? 5 : 2.6), a = rnd() * 3;
    L.paint(xx => { xx.translate(x, y); xx.rotate(a); xx.beginPath(); xx.moveTo(-s, -s * .4); xx.lineTo(s * .8, -s); xx.lineTo(s, s * .6); xx.lineTo(-s * .5, s); xx.fill(); }, { color: rnd() < .8 ? '#D7B66A' : '#F2E2B0', rough: .3 + rnd() * .25, metal: 1, height: 140 });
  }
  if (eggshell) { // vỏ trứng khảm: mảnh vỡ nhỏ, méo, ngà ngả vàng, kẽ nứt lộ sơn; thưa dần lên trên như rắc tay
    const y0 = h * .86, y1 = h * .965;
    for (let i = 0; i < 5200; i++) {
      const y = y0 + (y1 - y0) * Math.pow(rnd(), .7), x = rnd() * w;
      if (y < y0 + (y1 - y0) * .25 && rnd() < .6) continue;
      const r = 3 + rnd() * 7, n = 5 + (rnd() * 3 | 0), a0 = rnd() * 6, t = 214 + rnd() * 30 | 0;
      L.paint(xx => { xx.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * Math.PI * 2, rr = r * (.55 + rnd() * .5); k ? xx.lineTo(x + Math.cos(a) * rr * 1.3, y + Math.sin(a) * rr * .8) : xx.moveTo(x + Math.cos(a) * rr * 1.3, y + Math.sin(a) * rr * .8); } xx.closePath(); xx.fill(); },
        { color: `rgba(${t},${t - 10},${t - 38},${.75 + rnd() * .25})`, rough: .5, height: 146 + rnd() * 10 | 0 });
    }
  }
  return L;
}

// mặt nắp: vòng chữ ép kim, lá chè nổi ở giữa, triện son
function paintLidTop(G, F, rnd, T = DEFAULT_LABEL) {
  const S = 1024, L = paintLacquer(G, rnd, { eggshell: false, w: S, h: S }), { c } = L, m = S / 2;
  const foil = { color: goldGrad(c, 0, 0, S, S), rough: .24, metal: 1, height: 200 };
  L.paint(x => { x.lineWidth = 6; x.beginPath(); x.arc(m, m, 470, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(m, m, 448, 0, 7); x.stroke(); x.beginPath(); x.arc(m, m, 322, 0, 7); x.stroke();
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; x.beginPath(); x.arc(m + Math.cos(a) * 459, m + Math.sin(a) * 459, 3, 0, 7); x.fill(); } }, foil);
  const ring = T.ring;
  L.paint(x => { x.font = `600 40px ${F.serif}`; x.textAlign = 'center'; x.textBaseline = 'middle'; const chars = [...ring]; chars.forEach((ch, i) => { const a = i / chars.length * Math.PI * 2 - Math.PI / 2; x.save(); x.translate(m + Math.cos(a) * 386, m + Math.sin(a) * 386); x.rotate(a + Math.PI / 2); x.fillText(ch, 0, 0); x.restore(); }); }, foil);
  // lá chè lớn ép nổi, gân lõm
  const leafPath = x => { x.translate(m, m + 20); x.rotate(-.6); x.beginPath(); x.moveTo(0, 230); x.bezierCurveTo(150, 120, 150, -120, 0, -250); x.bezierCurveTo(-150, -120, -150, 120, 0, 230); };
  L.paint(x => { leafPath(x); x.fill(); }, { ...foil, height: 225 });
  L.paint(x => { leafPath(x); x.lineWidth = 7; x.beginPath(); x.moveTo(0, 230); x.lineTo(0, -230); x.stroke(); x.lineWidth = 4; for (let k = -3; k <= 3; k++) { if (!k) continue; const y = k * 55; x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(Math.sign(k) * 60, y - 50, Math.sign(k) * 95, y - 80 + Math.abs(k) * 10); x.moveTo(0, y); x.quadraticCurveTo(-Math.sign(k) * 60, y - 50, -Math.sign(k) * 95, y - 80 + Math.abs(k) * 10); x.stroke(); } }, { color: '#8C6A2A', rough: .4, metal: 1, height: 150 });
  L.paint(x => { x.translate(m + 170, m + 190); x.rotate(.08); x.fillRect(-58, -58, 116, 116); }, { color: G.seal, rough: .65, height: 170 });
  L.paint(x => { x.translate(m + 170, m + 190); x.rotate(.08); x.font = `700 38px ${F.serif}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T.seal[0] || '', 0, -20); x.fillText(T.seal[1] || '', 0, 24); }, { color: '#F3E6CB', rough: .8, height: 140 });
  return L;
}

// đế gỗ tiện: vân vòng năm + thớ chạy dọc
function paintWood(rnd) {
  const W = 1024, L = layers(W, 1024, { color: '#5A3A22', rough: .62, metal: 0 }), { c, g } = L;
  for (let r = 4; r < 720; r += 3 + rnd() * 9) { const dark = rnd() < .5; c.strokeStyle = dark ? `rgba(40,22,10,${.25 + rnd() * .3})` : `rgba(150,100,60,${.15 + rnd() * .2})`; c.lineWidth = 1 + rnd() * 3; g.strokeStyle = dark ? 'rgba(60,60,60,.5)' : 'rgba(190,190,190,.4)'; g.lineWidth = c.lineWidth;
    for (const x of [c, g]) { x.beginPath(); for (let a = 0; a <= 6.3; a += .05) { const rr = r * (1 + .03 * Math.sin(a * 3 + r * .02)) ; const px = 512 + Math.cos(a) * rr, py = 512 + Math.sin(a) * rr * .98; a ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } }
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(20,10,4,${rnd() * .25})`; c.fillRect(rnd() * W, rnd() * W, 1, 2 + rnd() * 5); }
  return L;
}

export function pbr(THREE, L, normal, extra = {}) {
  return { map: makeTex(THREE, L.col, true, extra.repeat), roughnessMap: makeTex(THREE, L.orm, false, extra.repeat), metalnessMap: makeTex(THREE, L.orm, false, extra.repeat), normalMap: makeTex(THREE, heightToNormal(L.hgt, normal), false, extra.repeat), roughness: 1, metalness: 1 };
}

/* ---------- lá chè ---------- */
export function freshLeafGeo(THREE) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.14, .1, .16, .36, 0, .56); s.bezierCurveTo(-.16, .36, -.14, .1, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 14), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x / .32 + .5, y / .56); p.setZ(i, x * x * 3.2 - y * y * .35 + Math.sin(y * 9) * .006); }
  geo.computeVertexNormals(); geo.translate(0, -.2, 0); return geo;
}
export function freshLeafTex(THREE, rnd) {
  const c = cnv(256, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#B9CF6A'); g.addColorStop(.5, '#6E9A3A'); g.addColorStop(1, '#3F6A26'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  x.strokeStyle = 'rgba(225,240,170,.75)'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 512); x.lineTo(128, 0); x.stroke();
  x.lineWidth = 1.6; for (let y = 470; y > 40; y -= 34) { x.beginPath(); x.moveTo(128, y); x.quadraticCurveTo(170, y - 30, 230, y - 60); x.moveTo(128, y); x.quadraticCurveTo(86, y - 30, 26, y - 60); x.stroke(); }
  for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(30,60,10,${rnd() * .12})`; x.fillRect(rnd() * 256, rnd() * 512, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// cánh chè khô "móc câu": sợi xoăn hình lưỡi câu
export function hookGeo(THREE) {
  const pts = [[0, -.12, 0], [.015, -.04, .01], [.01, .04, -.008], [-.02, .09, .006], [-.055, .1, 0], [-.07, .07, -.01], [-.055, .045, 0]].map(([a, b, d]) => new THREE.Vector3(a, b, d));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .014, 6, false), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + Math.sin(p.getY(i) * 60) * .25)); // xoắn dẹt như cánh chè vò
  geo.computeVertexNormals(); return geo;
}

export function createTin(THREE, { grade = 'non-tom', fonts = {}, seed = 7, label: labelText = null, colors = null } = {}) {
  // label/colors: nhãn và màu riêng (Bao bì Studio); bỏ trống thì là hộp Chè Đồi Nắng như cũ
  const T = { ...DEFAULT_LABEL, ...(labelText || {}) }, G = { ...(TIN_GRADES[grade] || TIN_GRADES['non-tom']), ...(colors || {}) }, F = { serif: fonts.serif || 'Georgia, serif', sans: fonts.sans || 'sans-serif' }, rnd = mulberry(seed);
  const group = new THREE.Group(), lid = new THREE.Group(), tin = new THREE.Group(); group.add(tin); tin.add(lid);
  const BH = 1.9, R = 1;

  // sơn mài: lớp phủ trong (clearcoat) có gợn vỏ cam nhẹ — thứ phân biệt sơn thật với nhựa
  const lac = paintLacquer(G, rnd), peel = cnv(512, 512), px = peel.getContext('2d'); px.fillStyle = '#808080'; px.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { const x = rnd() * 512, y = rnd() * 512, r = 3 + rnd() * 9, rg = px.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},.25)`); rg.addColorStop(1, 'rgba(128,128,128,0)'); px.fillStyle = rg; px.fillRect(x - r, y - r, r * 2, r * 2); }
  const peelN = makeTex(THREE, heightToNormal(peel, 2.2), false); peelN.wrapS = peelN.wrapT = THREE.RepeatWrapping; peelN.repeat.set(6, 3);
  const lacquerMat = new THREE.MeshPhysicalMaterial({ ...pbr(THREE, lac, 3.5, { repeat: true }), clearcoat: 1, clearcoatRoughness: .07, clearcoatNormalMap: peelN, clearcoatNormalScale: new THREE.Vector2(.12, .12), envMapIntensity: 1.1 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, BH, 160, 1, true, Math.PI, Math.PI * 2), lacquerMat); body.position.y = BH / 2; tin.add(body);
  const inside = new THREE.Mesh(new THREE.CylinderGeometry(R * .985, R * .985, BH, 96, 1, true), new THREE.MeshStandardMaterial({ color: '#B89A5E', metalness: 1, roughness: .38, side: THREE.BackSide })); inside.position.y = BH / 2; tin.add(inside); // lòng hộp tráng thiếc
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(R, 96), lacquerMat); bottom.rotation.x = Math.PI / 2; tin.add(bottom);

  // đai nhãn giấy dó: hơi cong lên khỏi thân, có độ "xốp" ánh sáng (sheen)
  const lab = paintLabel(G, F, rnd, T), LH = 1.08, LY = .3;
  const labelMat = new THREE.MeshPhysicalMaterial({ ...pbr(THREE, lab, 6), sheen: .6, sheenRoughness: .8, sheenColor: new THREE.Color('#fff4dc'), envMapIntensity: .9 });
  labelMat.normalScale.set(.9, .9);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(R + .006, R + .006, LH, 200, 1, true, Math.PI, Math.PI * 2), labelMat); label.position.y = LY + LH / 2; tin.add(label);

  // vàng: hơi xước mờ, không gương — như kim loại ép thật
  const goldMat = new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: .3, clearcoat: .3, clearcoatRoughness: .2 });
  const ring = (y, r, tube) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, 180), goldMat); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
  tin.add(ring(LY, R + .008, .012), ring(LY + LH, R + .008, .012), ring(.035, R + .004, .03));

  // lá chè khô lót miệng hộp, lộ ra khi nắp mở
  const bed = new THREE.Mesh(new THREE.CircleGeometry(R * .97, 64), new THREE.MeshStandardMaterial({ color: '#3A4422', roughness: .85 })); bed.rotation.x = -Math.PI / 2; bed.position.y = BH - .12; tin.add(bed);

  // nắp: thân trụ sơn mài + mặt ép kim + mép bo tròn
  const lidL = paintLidTop(G, F, rnd, T);
  const LIDH = .44, lidMatTop = new THREE.MeshPhysicalMaterial({ ...pbr(THREE, lidL, 5), clearcoat: 1, clearcoatRoughness: .08, clearcoatNormalMap: peelN, clearcoatNormalScale: new THREE.Vector2(.1, .1) });
  const lidSide = new THREE.Mesh(new THREE.CylinderGeometry(R + .03, R + .03, LIDH - .03, 160, 1, true), lacquerMat); lidSide.position.y = (LIDH - .03) / 2; lid.add(lidSide);
  const lidIn = new THREE.Mesh(new THREE.CylinderGeometry(R + .025, R + .025, LIDH, 96, 1, true), new THREE.MeshStandardMaterial({ color: '#B89A5E', metalness: 1, roughness: .4, side: THREE.BackSide })); lidIn.position.y = LIDH / 2; lid.add(lidIn);
  const cap = new THREE.Mesh(new THREE.CircleGeometry(R + .002, 128), lidMatTop); cap.rotation.x = -Math.PI / 2; cap.rotation.z = Math.PI; cap.position.y = LIDH; lid.add(cap);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(R + .001, .03, 16, 180), lacquerMat); edge.rotation.x = Math.PI / 2; edge.position.y = LIDH - .03; lid.add(edge);
  lid.add(ring(.012, R + .036, .016));
  const capIn = new THREE.Mesh(new THREE.CircleGeometry(R + .025, 96), lidIn.material); capIn.rotation.x = Math.PI / 2; capIn.position.y = LIDH - .01; lid.add(capIn); // lòng nắp tráng thiếc
  lid.position.y = BH - LIDH + .04;

  // vỏ "chưa có thương hiệu": thiếc trơn xước ngang, dán mảnh giấy viết tay — hộp chè như phần lớn hộ đang bán
  const bareL = layers(2048, 620, { color: '#BDBAB2', rough: .36, metal: 1 });
  for (let i = 0; i < 900; i++) { const y = rnd() * 620, a = .02 + rnd() * .06; bareL.g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,0'},${a})`; bareL.g.fillRect(0, y, 2048, 1); bareL.o.fillStyle = `rgba(0,${rnd() < .5 ? 140 : 70},255,.25)`; bareL.o.fillRect(0, y, 2048, 1); }
  bareL.paint(x => { x.translate(1024, 300); x.rotate(-.035); x.fillRect(-170, -95, 340, 190); }, { color: '#F4F1E8', rough: .95, height: 150 });
  bareL.paint(x => { x.translate(1024, 300); x.rotate(-.035); x.font = `italic 600 64px ${F.sans}`; x.textAlign = 'center'; x.fillText('Chè Thái', 0, -12); x.font = `italic 400 38px ${F.sans}`; x.fillText('1 kg — 300k', 0, 52); }, { color: '#2B3A8C', rough: .9, height: 140 });
  const bareMat = new THREE.MeshPhysicalMaterial({ ...pbr(THREE, bareL, 2), transparent: true, clearcoat: .2 });
  const plainMat = new THREE.MeshPhysicalMaterial({ color: '#BDBAB2', metalness: 1, roughness: .34, transparent: true });
  const bare = new THREE.Mesh(new THREE.CylinderGeometry(R + .016, R + .016, BH - .04, 160, 1, true, Math.PI, Math.PI * 2), bareMat); bare.position.y = BH / 2 - .01; tin.add(bare);
  const bareLid = new THREE.Group(); lid.add(bareLid);
  { const side = new THREE.Mesh(new THREE.CylinderGeometry(R + .046, R + .046, LIDH + .004, 160, 1, true), plainMat); side.position.y = LIDH / 2; const top = new THREE.Mesh(new THREE.CircleGeometry(R + .046, 96), plainMat); top.rotation.x = -Math.PI / 2; top.position.y = LIDH + .003; bareLid.add(side, top); }
  const setBrand = k => { bareMat.opacity = plainMat.opacity = 1 - k; bare.visible = bareLid.visible = k < .995; bareMat.depthWrite = plainMat.depthWrite = k < .5; };
  setBrand(1);

  // đế gỗ tiện, có rãnh và mép vát
  const wood = paintWood(rnd), woodMat = new THREE.MeshPhysicalMaterial({ ...pbr(THREE, wood, 4), metalness: 0, metalnessMap: null, clearcoat: .35, clearcoatRoughness: .45 });
  const plinth = new THREE.Mesh(new THREE.LatheGeometry([[0, -.2], [1.38, -.2], [1.45, -.17], [1.47, -.1], [1.43, -.05], [1.4, -.03], [1.36, 0], [0, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 128), woodMat);
  const top = new THREE.Mesh(new THREE.CircleGeometry(1.36, 96), woodMat); top.rotation.x = -Math.PI / 2; top.position.y = .001;
  const base = new THREE.Group(); base.add(plinth, top); group.add(base);

  // bóng đổ mềm dưới đế
  const sh = cnv(256, 256), sx = sh.getContext('2d'), rg = sx.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(0,0,0,.55)'); rg.addColorStop(.5, 'rgba(0,0,0,.2)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = rg; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.205; group.add(shadow);

  // hai đàn lá: khô (móc câu) nhiều, tươi ít; bay theo quỹ đạo riêng khi bung
  const dryN = 150, freshN = 16, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const dry = new THREE.InstancedMesh(hookGeo(THREE), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .62, sheen: .25, sheenColor: new THREE.Color('#5d6640'), sheenRoughness: .7 }), dryN);
  const fresh = new THREE.InstancedMesh(freshLeafGeo(THREE), new THREE.MeshPhysicalMaterial({ map: freshLeafTex(THREE, rnd), roughness: .42, side: THREE.DoubleSide, sheen: .4, sheenColor: new THREE.Color('#e8f5b0'), clearcoat: .4, clearcoatRoughness: .35 }), freshN);
  const col = new THREE.Color(); for (let i = 0; i < dryN; i++) dry.setColorAt(i, col.setHSL(.17 + rnd() * .08, .18 + rnd() * .18, .05 + rnd() * .07)); // xanh xám đen của chè sao kỹ
  const fly = [...Array(dryN + freshN)].map((_, i) => { const a = rnd() * Math.PI * 2, up = .15 + rnd() * .95, d = 1.3 + rnd() * 2.4; return { dir: new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - up * up), up, Math.sin(a) * Math.sqrt(1 - up * up)), d, sp: new THREE.Vector3(rnd() * 6, rnd() * 6, rnd() * 6), w: .3 + rnd() * .9, ph: rnd() * 9, s: i < dryN ? .55 + rnd() * .5 : .7 + rnd() * .5, delay: rnd() * .35 }; });
  dry.frustumCulled = fresh.frustumCulled = false; group.add(dry, fresh);
  const mouth = new THREE.Vector3(0, BH - .1, 0);
  function leaves(k, t) { // k: 0 = nằm trong hộp (ẩn), 1 = bung hết
    for (let i = 0; i < dryN + freshN; i++) {
      const f = fly[i], e = Math.max(0, Math.min(1, (k - f.delay) / (1 - f.delay))), ee = 1 - Math.pow(1 - e, 3);
      P.copy(mouth).addScaledVector(f.dir, f.d * ee); P.y += Math.sin(t * f.w + f.ph) * .08 * ee; P.x += Math.cos(t * f.w * .7 + f.ph) * .05 * ee;
      E.set(f.sp.x * ee + t * f.w * .3, f.sp.y * ee + t * f.w * .4, f.sp.z * ee); Q.setFromEuler(E); S.setScalar(e > .001 ? f.s * (i < dryN ? 1 : 1.1) : 0);
      M.compose(P, Q, S); i < dryN ? dry.setMatrixAt(i, M) : fresh.setMatrixAt(i - dryN, M);
    }
    dry.instanceMatrix.needsUpdate = fresh.instanceMatrix.needsUpdate = true;
  }
  leaves(0, 0);

  // điểm nóng trên nhãn (toạ độ cục bộ của `tin`): dùng để gắn chú thích HTML ở trang chủ
  const onLabel = (u, v) => { const th = Math.PI + u * Math.PI * 2; return new THREE.Vector3(Math.sin(th) * (R + .01), LY + v * LH, Math.cos(th) * (R + .01)); };
  const hotspots = { sao: onLabel(.75 - .095, .78), lua: onLabel(.75 - .095, .51), nguoi: onLabel(.75 - .095, .25), qr: onLabel(.75 + .07, .55), seal: onLabel(.5 + .055, .55), grade: onLabel(.49, .42) };

  return { group, tin, lid, base, shadow, leaves, hotspots, height: BH + .04, grade: G, labelCanvas: lab.col, lidCanvas: lidL.col,
    // 0 = hộp thiếc trơn chưa có thương hiệu, 1 = đã khoác bộ nhận diện
    setBrand,
    // mở nắp: k 0..1 — nắp nhấc lên rồi nghiêng ra sau
    openLid(k) { lid.position.y = BH - LIDH + .04 + k * 1.1; lid.position.z = -k * .35; lid.rotation.x = -k * .5; },
    dispose() { group.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) for (const key in m) if (m[key] && m[key].isTexture) m[key].dispose(); if (m && m.dispose) m.dispose(); }); } };
}

/* studio ảnh sản phẩm: phòng tối, hộp đèn lớn ấm bên trái, dải đèn mảnh viền phải, đèn đáy hắt vàng —
   tạo vệt sáng dài trên sơn mài như ảnh chụp sản phẩm thật (RoomEnvironment quá đều, làm vật liệu trông nhựa) */
export function studioEnvironment(THREE, renderer, warm = 0) {
  const sc = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color('#0c0d0b').lerp(new THREE.Color('#2a1a0c'), warm), side: THREE.BackSide })); sc.add(room);
  const panel = (c, i, pos, sz) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(...pos); m.scale.set(...sz); m.lookAt(0, 0, 0); sc.add(m); };
  panel('#fff1dc', 9, [-6, 2.5, 4], [4.5, 6, .1]);            // hộp đèn chính
  panel('#e8f0ff', 14, [6.5, 1, -2], [.4, 7, .1]);            // dải viền
  panel('#ffd28a', 4, [0, -5.5, 3], [8, .1, 3]);              // hắt đáy
  panel('#ffffff', 6, [0, 6, 0], [5, .1, 5]);                 // đèn trần
  panel('#ffe0b0', 2 + warm * 6, [3, 3, 7], [3, 3, .1]);      // đèn phụ trước, ấm dần khi chuyển màu
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(sc, .02).texture; pm.dispose(); box.dispose();
  return env;
}
