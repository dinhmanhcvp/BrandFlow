// Bản đồ nổi 3D các vùng chè Thái Nguyên (cách điệu, vị trí tương đối): địa hình đồi có luống chè, dãy Tam Đảo phía tây,
// sông Cầu, mốc cắm cho từng vùng; máy quay lượn tới vùng đang chọn. Toạ độ vào theo khung SVG 600×440 cũ.
import * as THREE from 'three';
import { studioEnvironment, mulberry } from './tin.js';
import { teaTerrain } from './props.js';

const SIZE = 12;
const toWorld = (sx: number, sy: number) => [(sx / 600 - .5) * SIZE, (sy / 440 - .5) * SIZE * .74] as const;

export function mountRegions(canvas: HTMLCanvasElement, regions: { id: string; x: number; y: number }[], city: { x: number; y: number }) {
  const rnd = mulberry(1926);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(); scene.environment = studioEnvironment(THREE, renderer, .5);
  scene.fog = new THREE.Fog('#F3EEDD', 11, 20);
  const sun = new THREE.DirectionalLight('#ffe9c4', 2.2); sun.position.set(-6, 7, 3); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 80);

  // dãy Tam Đảo: chuỗi núi phía tây nam; đồi thấp rải khắp
  const ridge = [...Array(7)].map((_, i) => ({ x: -5 + i * .35, z: 2.6 - i * .75, h: 1.6 - i * .08, r: .9 }));
  const bumps = [...Array(14)].map(() => ({ x: (rnd() - .5) * 9, z: (rnd() - .5) * 6, h: .25 + rnd() * .35, r: .6 + rnd() * .5 }));
  const { mesh, heightAt } = teaTerrain(THREE, rnd, { size: SIZE, height: .9, mountains: [...ridge, ...bumps] });
  scene.add(mesh);

  // sông Cầu chảy dọc phía đông thành phố
  const river = [[470, 40], [452, 120], [462, 170], [430, 230], [400, 280], [392, 320], [400, 360], [390, 440]].map(([a, b]) => { const [x, z] = toWorld(a, b); return new THREE.Vector3(x, heightAt(x, z) + .02, z); });
  river.forEach(p => { p.y = Math.max(p.y, .05) + .03; });
  const water = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(river), 200, .055, 8), new THREE.MeshPhysicalMaterial({ color: '#7FAFA6', roughness: .08, clearcoat: 1, metalness: .1 }));
  scene.add(water);

  // mốc: kim vàng ép kim, đầu là búp chè; thành phố là chấm mực
  const gold = new THREE.MeshPhysicalMaterial({ color: '#C9A24B', metalness: 1, roughness: .28, clearcoat: .4 });
  const leafM = new THREE.MeshPhysicalMaterial({ color: '#4F7A45', roughness: .4, sheen: .6, sheenColor: new THREE.Color('#d9f0a0') });
  const pins = regions.map(r => {
    const [x, z] = toWorld(r.x, r.y), g = new THREE.Group(), y = heightAt(x, z);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1, 12), gold); stem.position.y = .5; g.add(stem);
    const bud = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), leafM); bud.scale.set(.8, 1.7, .8); bud.position.y = 1.12; g.add(bud);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.25, .015, 8, 64), gold); ring.rotation.x = Math.PI / 2; ring.position.y = .02; g.add(ring);
    g.position.set(x, y, z); scene.add(g);
    return { id: r.id, g, ring, v: 0, top: new THREE.Vector3(x, y + 1.35, z), at: new THREE.Vector3(x, y, z) };
  });
  const [cx, cz] = toWorld(city.x, city.y);
  const cityDot = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, .08, 32), new THREE.MeshStandardMaterial({ color: '#18261D', roughness: .5 }));
  cityDot.position.set(cx, heightAt(cx, cz) + .04, cz); scene.add(cityDot);
  const cityTop = cityDot.position.clone().add(new THREE.Vector3(0, .2, 0));

  // mây mỏng trôi ngang
  const cc = document.createElement('canvas'); cc.width = cc.height = 256; const cx2 = cc.getContext('2d')!, g2 = cx2.createRadialGradient(128, 128, 0, 128, 128, 128);
  g2.addColorStop(0, 'rgba(255,253,247,.9)'); g2.addColorStop(1, 'rgba(255,253,247,0)'); cx2.fillStyle = g2; cx2.fillRect(0, 0, 256, 256);
  const cloudTex = new THREE.CanvasTexture(cc);
  const clouds = [...Array(9)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: .5 + rnd() * .3 })); s.scale.set(3 + rnd() * 3, 1.2 + rnd(), 1); s.position.set((rnd() - .5) * 14, 1.4 + rnd() * .8, (rnd() - .5) * 8); scene.add(s); return s; });

  let active = regions[0]?.id, alive = true, visible = true;
  const mouse = { x: 0, y: 0 }, tgt = new THREE.Vector3(), camP = new THREE.Vector3(0, 9, 9), camL = new THREE.Vector3();
  const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width - .5; mouse.y = (e.clientY - r.top) / r.height - .5; };
  canvas.addEventListener('pointermove', onMove);
  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);
  const frames: (() => void)[] = [], clock = new THREE.Clock(), v = new THREE.Vector3();

  const loop = () => {
    if (!alive) return; requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    if (!visible || document.hidden) return;
    const k = 1 - Math.exp(-dt * 2.4), a = pins.find(p => p.id === active);
    // máy quay: nhìn toàn tỉnh hơi nghiêng, trượt nửa đường về phía vùng đang chọn
    tgt.copy(a ? a.at : new THREE.Vector3()).multiplyScalar(.25);
    camL.lerp(tgt, k); camP.lerp(v.set(tgt.x + mouse.x * 1.4, 8.4 - mouse.y * .8, tgt.z + 9.6), k);
    camera.position.copy(camP); camera.lookAt(camL);
    for (const p of pins) { p.v += ((p.id === active ? 1 : 0) - p.v) * (1 - Math.exp(-dt * 6)); const s = .8 + p.v * .35; p.g.scale.setScalar(s); p.ring.scale.setScalar(1 + p.v * (.5 + Math.sin(t * 3) * .15)); p.g.rotation.y = t * .6 * p.v; }
    clouds.forEach((c, i) => { c.position.x += dt * (.12 + i * .01); if (c.position.x > 8) c.position.x = -8; });
    renderer.render(scene, camera);
    for (const f of frames) f();
  };
  requestAnimationFrame(loop);

  const project = (p: THREE.Vector3) => { v.copy(p).project(camera); const r = canvas.getBoundingClientRect(); return { x: (v.x * .5 + .5) * r.width, y: (-v.y * .5 + .5) * r.height, z: v.z }; };
  return {
    setActive: (id: string) => { active = id; },
    project: (id: string) => { const p = id === 'city' ? cityTop : pins.find(x => x.id === id)?.top; return p ? project(p) : null; },
    onFrame: (f: () => void) => { frames.push(f); },
    dispose() { alive = false; canvas.removeEventListener('pointermove', onMove); ro.disconnect(); io.disconnect(); scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); }); scene.environment?.dispose(); renderer.dispose(); },
  };
}
