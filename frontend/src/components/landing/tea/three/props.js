/* Đạo cụ nghề chè dựng bằng three.js, vật liệu vẽ trên canvas rồi đổ vào PBR như hộp chè:
   chảo gang (gang rỗ, lớp dầu lâu năm), bếp đất có lửa, nong tre đan, chén sứ có nước chè, cành chè một tôm hai lá,
   và địa hình đồi chè có luống. Mọi hàm nhận THREE để dùng được ở nơi khác. */
import { cnv, layers, pbr, heightToNormal, makeTex, freshLeafGeo, freshLeafTex } from './tin.js';

const V2 = (THREE, pts) => pts.map(([a, b]) => new THREE.Vector2(a, b));

/* chảo gang: lòng nông, mép cuộn, hai quai; mặt gang rỗ li ti, lòng bóng dầu, mép bạc đi do cọ */
export function castIronWok(THREE, rnd) {
  const L = layers(1024, 1024, { color: '#2A2724', rough: .62, metal: .55 }), { c, g, o } = L;
  for (let i = 0; i < 60000; i++) { const x = rnd() * 1024, y = rnd() * 1024, v = rnd(); g.fillStyle = `rgba(${v < .5 ? '0,0,0' : '255,255,255'},.18)`; g.fillRect(x, y, 1.5, 1.5); c.fillStyle = `rgba(${v < .3 ? '70,60,50' : '10,8,6'},${rnd() * .25})`; c.fillRect(x, y, 1.5, 1.5); }
  // lòng chảo bóng dầu: nhám thấp ở giữa (lathe: v chạy từ đáy lên mép)
  // CanvasTexture lật trục: đáy canvas = đáy chảo
  const gr = o.createLinearGradient(0, 1024, 0, 0); gr.addColorStop(0, 'rgba(0,70,140,.9)'); gr.addColorStop(.6, 'rgba(0,120,140,.4)'); gr.addColorStop(1, 'rgba(0,200,120,0)'); o.fillStyle = gr; o.fillRect(0, 0, 1024, 1024);
  const cg = c.createLinearGradient(0, 1024, 0, 0); cg.addColorStop(0, 'rgba(20,14,8,.6)'); cg.addColorStop(.85, 'rgba(20,14,8,0)'); cg.addColorStop(1, 'rgba(120,110,95,.35)'); c.fillStyle = cg; c.fillRect(0, 0, 1024, 1024);
  const mat = new THREE.MeshPhysicalMaterial({ ...pbr(THREE, L, 2.5), side: THREE.DoubleSide, clearcoat: .25, clearcoatRoughness: .35 });
  const prof = [[0, -.02], [.4, 0], [.85, .06], [1.18, .2], [1.38, .38], [1.46, .5], [1.5, .53], [1.52, .5]];
  const g0 = new THREE.Group(), wok = new THREE.Mesh(new THREE.LatheGeometry(V2(THREE, prof), 128), mat); g0.add(wok);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(.14, .035, 12, 32, Math.PI), mat); h.position.set(s * 1.56, .46, 0); h.rotation.set(0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0); g0.add(h); });
  return g0;
}

/* bếp đất trát vôi có lửa củi: thân trụ đất, miệng tròn, ánh lửa đỏ hắt ra cửa bếp */
export function clayStove(THREE, rnd) {
  const L = layers(1024, 512, { color: '#9A6B4A', rough: .95, metal: 0 }), { c, g } = L;
  for (let i = 0; i < 30000; i++) { const v = rnd(); c.fillStyle = `rgba(${v < .5 ? '60,35,20' : '200,160,120'},${rnd() * .15})`; c.fillRect(rnd() * 1024, rnd() * 512, 2, 2); g.fillStyle = `rgba(${v < .5 ? '0,0,0' : '255,255,255'},.2)`; g.fillRect(rnd() * 1024, rnd() * 512, 3, 3); }
  for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.beginPath(); let x = rnd() * 1024, y = rnd() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 60; y += rnd() * 40; g.lineTo(x, y); } g.stroke(); } // vết nứt đất khô
  const smoke = c.createLinearGradient(0, 0, 0, 512); smoke.addColorStop(0, 'rgba(25,18,12,.55)'); smoke.addColorStop(.35, 'rgba(25,18,12,0)'); c.fillStyle = smoke; c.fillRect(0, 0, 1024, 512);
  const mat = new THREE.MeshStandardMaterial({ ...pbr(THREE, L, 3) });
  const grp = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry(V2(THREE, [[1.3, -1.3], [1.45, -1.2], [1.5, -.3], [1.42, .1], [1.3, .14], [1.2, .1]]), 96), mat); grp.add(body);
  const glowC = cnv(256, 256), gx = glowC.getContext('2d'), rg = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, 'rgba(255,230,160,1)'); rg.addColorStop(.25, 'rgba(255,140,40,.9)'); rg.addColorStop(.6, 'rgba(200,60,10,.35)'); rg.addColorStop(1, 'rgba(160,30,0,0)'); gx.fillStyle = rg; gx.fillRect(0, 0, 256, 256);
  const fire = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(glowC), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  fire.position.set(0, -.15, 0); fire.scale.set(2.4, 1.6, 1); grp.add(fire);
  const light = new THREE.PointLight('#ff8a3a', 6, 6, 1.6); light.position.set(0, .1, .3); grp.add(light);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), new THREE.MeshBasicMaterial({ color: '#ff9a40' })); mouth.position.set(0, -.75, 1.47); grp.add(mouth); // cửa bếp
  return { group: grp, flicker(t) { const f = .82 + Math.sin(t * 13) * .08 + Math.sin(t * 7.3) * .07; fire.material.opacity = f; light.intensity = 6 * f; mouth.material.color.setHSL(.07, 1, .45 + f * .12); } };
}

/* nong tre: nan đan nong mốt, vành tre cuộn; mỗi nan có thớ và cạnh nổi */
export function bambooTray(THREE, rnd, R = 1.7) {
  const S = 1024, L = layers(S, S, { color: '#C9A46A', rough: .72, metal: 0 }), { c, g } = L, w = 16;
  for (let i = 0; i < S / w; i++) for (let j = 0; j < S / w; j++) {
    const over = (i + j) % 2 === 0, x = i * w, y = j * w, tone = 190 + rnd() * 40 | 0;
    c.fillStyle = over ? `rgb(${tone},${tone * .78 | 0},${tone * .5 | 0})` : `rgb(${tone * .82 | 0},${tone * .62 | 0},${tone * .38 | 0})`; c.fillRect(x + 1, y + 1, w - 2, w - 2);
    const hg = over ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + w); hg.addColorStop(0, '#555'); hg.addColorStop(.5, '#d8d8d8'); hg.addColorStop(1, '#555'); g.fillStyle = hg; g.fillRect(x, y, w, w);
    c.strokeStyle = 'rgba(90,60,30,.25)'; c.lineWidth = .6; for (let k = 3; k < w; k += 4) { c.beginPath(); over ? (c.moveTo(x + k, y + 1), c.lineTo(x + k, y + w - 1)) : (c.moveTo(x + 1, y + k), c.lineTo(x + w - 1, y + k)); c.stroke(); }
  }
  const mat = new THREE.MeshStandardMaterial({ ...pbr(THREE, L, 4), metalness: 0, metalnessMap: null, side: THREE.DoubleSide });
  const grp = new THREE.Group();
  const dg = new THREE.LatheGeometry(V2(THREE, [[0, 0], [R * .35, .005], [R * .7, .02], [R, .14]]), 96), dp = dg.attributes.position, du = dg.attributes.uv;
  for (let i = 0; i < dp.count; i++) du.setXY(i, dp.getX(i) / (2 * R) + .5, dp.getZ(i) / (2 * R) + .5); // UV phẳng: nan đan thẳng hàng, không xoáy về tâm
  const disc = new THREE.Mesh(dg, mat); grp.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, .06, 12, 120), new THREE.MeshStandardMaterial({ color: '#A87C45', roughness: .6 })); rim.rotation.x = Math.PI / 2; rim.position.y = .14; grp.add(rim);
  return grp;
}

/* chén sứ trắng men ngọc nhạt, viền vẽ lam; nước chè vàng sánh bên trong; đĩa lót */
export function porcelainCup(THREE) {
  const C = cnv(1024, 256), x = C.getContext('2d'); x.fillStyle = '#F4F6F1'; x.fillRect(0, 0, 1024, 256);
  x.strokeStyle = '#2F4F8F'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 226); x.lineTo(1024, 226); x.stroke(); x.lineWidth = 2; x.beginPath(); x.moveTo(0, 212); x.lineTo(1024, 212); x.stroke();
  for (let i = 0; i < 8; i++) { const cx = i * 128 + 64; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx - 30, 120); x.bezierCurveTo(cx - 10, 80, cx + 10, 160, cx + 30, 120); x.stroke(); x.beginPath(); x.ellipse(cx, 104, 9, 20, .5, 0, 7); x.stroke(); }
  const map = new THREE.CanvasTexture(C); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = THREE.RepeatWrapping;
  const glaze = new THREE.MeshPhysicalMaterial({ map, roughness: .14, clearcoat: 1, clearcoatRoughness: .04, sheen: .3, sheenColor: new THREE.Color('#dfe9df'), side: THREE.DoubleSide });
  const grp = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.LatheGeometry(V2(THREE, [[0, 0], [.32, 0], [.36, .04], [.34, .08], [.5, .2], [.68, .5], [.78, .78], [.8, .84], [.77, .84], [.75, .78], [.65, .5], [.47, .22], [0, .2]]), 96), glaze); grp.add(cup);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(.71, 64), new THREE.MeshPhysicalMaterial({ color: '#C79A2E', roughness: .03, clearcoat: 1, clearcoatRoughness: 0, emissive: '#5a3a06', emissiveIntensity: .35 }));
  tea.rotation.x = -Math.PI / 2; tea.position.y = .66; grp.add(tea);
  const saucer = new THREE.Mesh(new THREE.LatheGeometry(V2(THREE, [[0, -.04], [.9, -.03], [1.15, .04], [1.2, .07], [1.17, .07], [.9, 0], [0, 0]]), 96), glaze); grp.add(saucer);
  return grp;
}

/* cành chè: thân hoá gỗ, nách lá, búp tôm phủ lông tơ bạc, giọt sương */
export function teaBranch(THREE, rnd) {
  const grp = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -1.6, 0], [.05, -.8, .04], [-.02, 0, 0], [.03, .7, -.02], [0, 1.25, 0]].map(p => new THREE.Vector3(...p))), 60, .035, 10), new THREE.MeshStandardMaterial({ color: '#6B5A3A', roughness: .8 }));
  grp.add(stem);
  const geo = freshLeafGeo(THREE), map = freshLeafTex(THREE, rnd), leafMat = new THREE.MeshPhysicalMaterial({ map, roughness: .38, clearcoat: .5, clearcoatRoughness: .3, sheen: .4, sheenColor: new THREE.Color('#e8f5b0'), side: THREE.DoubleSide });
  [[-1.2, .4, 2.6, 1.9], [-.6, -.7, 2.3, 1.8], [0, .9, 2.0, 1.6], [.55, -.6, 1.6, 1.35], [.95, .5, 1.3, 1.1]].forEach(([y, a, s, tilt], i) => {
    const m = new THREE.Mesh(geo, leafMat); m.scale.setScalar(s * .95); m.position.set(0, y, 0); m.rotation.set(-tilt * .5, a + i * 2.1, (i % 2 ? 1 : -1) * tilt * .7); grp.add(m);
  });
  const bud = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#C9DB8A', roughness: .6, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: .4 }));
  bud.scale.set(1, 3.2, 1); bud.position.y = 1.5; grp.add(bud); // tôm: búp non có lông tơ trắng bạc (sheen)
  const dew = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transmission: 1, thickness: .2, ior: 1.33 });
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.03 + rnd() * .025, 16, 12), dew); d.position.set((rnd() - .5) * .5, -1 + rnd() * 2.2, .12 + rnd() * .1); grp.add(d); }
  return grp;
}

/* địa hình đồi chè: lưới nâng theo nhiễu, màu theo độ cao, luống chè chạy theo đường đồng mức (vẽ thẳng vào bản đồ màu) */
/** @param {any} THREE @param {() => number} rnd @param {{ size?: number, seg?: number, height?: number, mountains?: { x: number, z: number, h: number, r: number }[] }} [opts] */
export function teaTerrain(THREE, rnd, { size = 12, seg = 220, height = 1.6, mountains = [] } = {}) {
  const geo = new THREE.PlaneGeometry(size, size * .74, seg, Math.round(seg * .74)); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, hs = [...Array(5)].map(() => [rnd() * 9, rnd() * 9, .6 + rnd() * .9]);
  const hAt = (x, z) => {
    let h = 0; for (const [a, b, f] of hs) h += Math.sin(x * f * .7 + a) * Math.cos(z * f * .8 + b) * .22;
    for (const m of mountains) { const d = Math.hypot(x - m.x, z - m.z); h += m.h * Math.exp(-(d * d) / (m.r * m.r)); }
    const edge = Math.min(1, Math.hypot(x / (size * .5), z / (size * .37)) ** 3); return (h * height + .35) * (1 - edge) - edge * .2;
  };
  for (let i = 0; i < P.count; i++) P.setY(i, hAt(P.getX(i), P.getZ(i)));
  geo.computeVertexNormals();
  const S = 2048, L = layers(S, Math.round(S * .74), { color: '#9DB27A', rough: .85, metal: 0 }), { c, g, h: HH } = L;
  for (let y = 0; y < HH; y += 2) for (let x = 0; x < S; x += 2) {
    const wx = (x / S - .5) * size, wz = (y / HH - .5) * size * .74, e = hAt(wx, wz);
    const row = (Math.sin(e * 70 + Math.sin(wx * 3) * .6) + 1) * .5; // luống chè: sọc theo đường đồng mức
    const t = Math.max(0, Math.min(1, e / 1.6));
    c.fillStyle = `rgb(${(150 - t * 80 - row * 12) | 0},${(178 - t * 60 - row * 14) | 0},${(110 - t * 60 - row * 12) | 0})`; c.fillRect(x, y, 2, 2);
    const v = 110 + row * 90 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2);
  }
  const mat = new THREE.MeshStandardMaterial({ map: makeTex(THREE, L.col, true), normalMap: makeTex(THREE, heightToNormal(L.hgt, 3), false), roughness: .85, metalness: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, heightAt: hAt };
}
