/* Vật thể tiện tròn 3D tham số hoá (nồi, hũ, chén, bình): dáng, màu men, chữ con dấu. Tách từ chiếc nồi đất của Bếp Nhà Mộc. */
import * as THREE from 'three';

// dáng: điểm điều khiển (bán kính, độ cao), miệng ở `top`, có nắp hay quai
const PROFILES = {
  pot: { ctrl: [[.42, 0], [.7, .04], [.95, .18], [1.12, .42], [1.17, .66], [1.12, .9], [1.0, 1.08], [.88, 1.2], [.83, 1.27], [.87, 1.33], [.92, 1.37], [.9, 1.4], [.82, 1.38]], top: 1.39, lid: .93, handles: true, broth: .84 },
  jar: { ctrl: [[.4, 0], [.68, .05], [.9, .25], [1.0, .6], [.98, 1.0], [.86, 1.34], [.64, 1.58], [.56, 1.7], [.6, 1.78], [.59, 1.83], [.52, 1.82]], top: 1.82, lid: .62, handles: false, broth: .5 },
  cup: { ctrl: [[.5, 0], [.62, .02], [.7, .1], [.85, .5], [.98, .95], [1.03, 1.12], [1.01, 1.16], [.95, 1.13]], top: 1.13, lid: 0, handles: false, broth: .92 },
  vase: { ctrl: [[.4, 0], [.62, .06], [.82, .32], [.9, .62], [.78, .95], [.5, 1.25], [.38, 1.5], [.44, 1.75], [.5, 1.82], [.46, 1.84]], top: 1.82, lid: 0, handles: false, broth: 0 },
};

const shade = (hex, f) => { const n = parseInt(hex.replace('#', ''), 16); const c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f)))); return `rgb(${c.join(',')})`; };

function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function radialTex(stops) { return canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false); }

export function createVessel({ profile = 'pot', glaze = {}, seal = {}, fonts = {}, rnd = Math.random }) {
  const P = PROFILES[profile] || PROFILES.pot, body = glaze.body || '#A35B33', rim = glaze.rim || shade(body, .55), inside = glaze.inside || shade(body, .26);
  const drips = [...Array(70)].map(() => ({ x: rnd(), len: .02 + rnd() * .11, w: 5 + rnd() * 12 }));
  const glazeTop = (x, W, H, col, fade) => {
    const top = H * .085; x.fillStyle = col; x.fillRect(0, 0, W, top);
    for (const d of drips) { const xx = d.x * W, yy = top + d.len * H, g = x.createLinearGradient(0, top, 0, yy); g.addColorStop(0, col); g.addColorStop(1, fade); x.fillStyle = g; x.beginPath(); x.moveTo(xx - d.w / 2, top - 2); x.lineTo(xx + d.w / 2, top - 2); x.quadraticCurveTo(xx + d.w * .4, yy - d.w, xx, yy); x.quadraticCurveTo(xx - d.w * .4, yy - d.w, xx - d.w / 2, top - 2); x.fill(); }
  };
  const roughTex = () => canvasTex(1024, 512, (x, W, H) => { x.fillStyle = '#dcdcdc'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9000; i++) { const v = 180 + rnd() * 60 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); } glazeTop(x, W, H, '#4a4a4a', 'rgba(220,220,220,0)'); }, false);
  const ringBump = () => { const t = canvasTex(64, 1024, (x, W, H) => { for (let y = 0; y < H; y++) { const v = 128 + Math.sin(y * .55) * 34 + Math.sin(y * .13) * 22 + (rnd() - .5) * 30 | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, y, W, 1); } }, false); t.wrapS = THREE.RepeatWrapping; return t; };
  const clayTex = withSeal => canvasTex(2048, 1024, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    [[0, 1.18], [.1, .98], [.45, 1.02], [.72, .88], [.9, .7], [1, .45]].forEach(([o, f]) => g.addColorStop(o, shade(body, f)));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 2) { x.fillStyle = `rgba(${rnd() < .5 ? '255,215,170' : '40,14,4'},${rnd() * .06})`; x.fillRect(0, y, W, 1 + rnd() * 2); }
    for (let i = 0; i < 34000; i++) { const r = rnd() * 1.8; x.fillStyle = `rgba(${rnd() < .65 ? '28,10,3' : '255,226,190'},${rnd() * .28})`; x.fillRect(rnd() * W, rnd() * H, r, r); }
    for (let i = 0; i < 55; i++) { const cx = rnd() * W, cy = H * .62 + rnd() * H * .38, rr = 50 + rnd() * 190, rg = x.createRadialGradient(cx, cy, 0, cx, cy, rr); rg.addColorStop(0, 'rgba(14,7,3,.22)'); rg.addColorStop(1, 'rgba(14,7,3,0)'); x.fillStyle = rg; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    glazeTop(x, W, H, rim, 'rgba(0,0,0,0)');
    if (withSeal && seal.main) { // con dấu in trên thân
      x.save(); x.translate(W * .5, H * .4); x.scale(1, .64);
      x.fillStyle = seal.color || 'rgba(168,28,20,.9)'; x.beginPath(); x.roundRect(-78, -96, 156, 192, 16); x.fill();
      x.strokeStyle = 'rgba(245,225,195,.85)'; x.lineWidth = 4; x.beginPath(); x.roundRect(-66, -84, 132, 168, 10); x.stroke();
      x.fillStyle = '#f5e3c4'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const big = Math.min(70, 300 / Math.max(1, [...seal.main].length)); x.font = `800 ${big}px ${fonts.text || 'sans-serif'}`; x.fillText(seal.main, 0, -6);
      if (seal.top) { x.font = `600 22px ${fonts.text || 'sans-serif'}`; x.fillText(seal.top, 0, 58); }
      x.restore();
    }
  });

  const group = new THREE.Group(), lid = new THREE.Group(); group.add(lid);
  const clay = new THREE.MeshStandardMaterial({ map: clayTex(true), roughnessMap: roughTex(), roughness: 1, metalness: 0, bumpMap: ringBump(), bumpScale: .018, envMapIntensity: .75 });
  const prof = [new THREE.Vector2(0, 0), ...new THREE.SplineCurve(P.ctrl.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(110)];
  const bodyG = new THREE.LatheGeometry(prof, 160);
  { const A = bodyG.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), th = Math.atan2(x, z), f = 1 + .013 * Math.sin(3 * th + y * 2.1) + .006 * Math.sin(7 * th + 1.3) + .004 * Math.sin(11 * th - y * 5); A.setXYZ(i, x * f, y, z * f); } bodyG.computeVertexNormals(); } // méo nhẹ kiểu nặn tay
  group.add(new THREE.Mesh(bodyG, clay));
  group.add(new THREE.Mesh(bodyG, new THREE.MeshStandardMaterial({ color: new THREE.Color(inside), roughness: 1, side: THREE.BackSide })));
  if (P.broth) { const b = new THREE.Mesh(new THREE.CircleGeometry(P.broth, 64), new THREE.MeshStandardMaterial({ color: new THREE.Color(inside), roughness: .18, metalness: .1 })); b.rotation.x = -Math.PI / 2; b.position.y = P.top * .8; group.add(b); }
  if (P.handles) { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(shade(body, .85)), roughness: .8 }); [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 14, 40, Math.PI * 1.25), m); h.position.set(s * 1.08, 1.02, 0); h.rotation.set(0, s > 0 ? 0 : Math.PI, Math.PI * .375); group.add(h); }); }
  if (P.lid) {
    const k = P.lid / .93, lp = [[0, .36], [.1, .35], [.13, .3], [.09, .24], [.16, .21], [.42, .17], [.7, .09], [.9, .02], [.93, 0], [.86, -.015]].map(([a, b]) => new THREE.Vector2(a * k, b * k));
    const lm = clay.clone(); lm.map = clayTex(false); lm.side = THREE.DoubleSide;
    lid.add(new THREE.Mesh(new THREE.LatheGeometry(lp, 128), lm));
  }
  lid.position.y = P.top;
  const ember = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(255,240,200,1)'], [.18, 'rgba(255,150,60,.95)'], [.5, 'rgba(255,90,20,.35)'], [1, 'rgba(255,60,0,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  ember.position.set(0, -.3, 0); ember.scale.setScalar(.4); group.add(ember);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: radialTex([[0, 'rgba(30,16,6,.55)'], [.45, 'rgba(30,16,6,.18)'], [1, 'rgba(30,16,6,0)']]), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; group.add(shadow);
  return { group, lid, ember, shadow, top: P.top, height: P.top + (P.lid ? .09 : 0), hasLid: !!P.lid };
}
