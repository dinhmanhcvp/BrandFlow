// Một cảnh WebGL trong suốt chứa hộp chè; component React ghi `target` theo cuộn, vòng lặp làm mượt và vẽ.
// Tự dừng khi canvas ra khỏi màn hình hoặc tab ẩn.
import * as THREE from 'three';
import { createTin, studioEnvironment } from './tin.js';

export type TinTarget = { x: number; y: number; s: number; rotY: number; rotX: number; spin: number; lid: number; burst: number; warm: number; base: number; brand: number };
export type TinView = { target: TinTarget; setGrade(g: string): void; project(name: string): { x: number; y: number; front: boolean } | null; onFrame(fn: () => void): void; dispose(): void };

type Tin = { group: THREE.Group; tin: THREE.Group; base: THREE.Group; shadow: THREE.Mesh; leaves(k: number, t: number): void; openLid(k: number): void; setBrand(k: number): void; hotspots: Record<string, THREE.Vector3>; dispose(): void };

export function mountTin(canvas: HTMLCanvasElement, grade: string, initial: Partial<TinTarget> = {}): TinView {
  const root = getComputedStyle(document.documentElement);
  const fonts = { serif: root.getPropertyValue('--font-tea-serif').trim() || 'Georgia, serif', sans: root.getPropertyValue('--font-tea-sans').trim() || 'sans-serif' };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const mob = innerWidth < 820;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(THREE, renderer, 0);
  const camera = new THREE.PerspectiveCamera(26, 1, .05, 60); camera.position.set(0, .4, 9); camera.lookAt(0, .2, 0);
  const key = new THREE.DirectionalLight('#fff0d8', 1.6); key.position.set(-4, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#dfe8ff', 2.2); rim.position.set(5, 2, -4); scene.add(rim);
  const warmL = new THREE.PointLight('#ffb35c', 0, 12, 1.5); warmL.position.set(2, 1, 4); scene.add(warmL);

  let T: Tin | null = null, alive = true, visible = true;
  const target: TinTarget = { x: 0, y: -1, s: 1, rotY: 0, rotX: .08, spin: 0, lid: 0, burst: 0, warm: 0, base: 1, brand: 1, ...initial };
  const C = { ...target };
  const build = (g: string) => {
    const next: Tin = createTin(THREE, { grade: g, fonts });
    if (T) { scene.remove(T.group); T.dispose(); }
    T = next; scene.add(T.group);
  };
  Promise.race([Promise.all([document.fonts.load(`600 196px ${fonts.serif}`, 'Nõn Tôm Đồi Nắng'), document.fonts.load(`600 30px ${fonts.sans}`, 'CHÈ')]), new Promise(r => setTimeout(r, 1500))])
    .catch(() => {}).then(() => alive && build(grade));

  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }); io.observe(canvas);

  const frames: (() => void)[] = [], clock = new THREE.Clock(), v = new THREE.Vector3(), n = new THREE.Vector3(), cam = new THREE.Vector3();
  let spinAcc = 0, lastWarm = 0;
  const loop = () => {
    if (!alive) return;
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    if (!visible || document.hidden || !T) return;
    const k = 1 - Math.exp(-dt * 6);
    for (const key of Object.keys(target) as (keyof TinTarget)[]) C[key] += (target[key] - C[key]) * k;
    spinAcc += C.spin * dt;
    const g = T.group; g.position.set(C.x, C.y + Math.sin(t * .9) * .03, 0); g.scale.setScalar(C.s);
    T.tin.rotation.y = C.rotY + spinAcc; g.rotation.x = C.rotX; g.rotation.z = Math.sin(t * .6) * .012;
    T.base.visible = T.shadow.visible = C.base > .02; T.base.position.y = -(1 - C.base) * .6;
    T.openLid(C.lid); T.leaves(C.burst, t); T.setBrand(Math.min(1, Math.max(0, C.brand)));
    // chuyển màu ấm "nước chè vàng sánh": dựng lại môi trường khi đổi đủ nhiều
    warmL.intensity = C.warm * 40;
    if (Math.abs(C.warm - lastWarm) > .12) { const old = scene.environment; scene.environment = studioEnvironment(THREE, renderer, C.warm); old?.dispose(); lastWarm = C.warm; }
    renderer.render(scene, camera);
    for (const f of frames) f();
  };
  requestAnimationFrame(loop);

  return {
    target,
    setGrade: g => build(g),
    // vị trí màn hình (px trong canvas) của một điểm nóng trên nhãn; front = điểm đang quay về phía người xem
    project(name) {
      if (!T || !T.hotspots[name]) return null;
      T.group.updateMatrixWorld(); v.copy(T.hotspots[name]); n.set(v.x, 0, v.z).normalize();
      T.tin.localToWorld(v); n.transformDirection(T.tin.matrixWorld); cam.copy(camera.position).sub(v).normalize();
      const front = n.dot(cam) > .25; v.project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: (v.x * .5 + .5) * r.width, y: (-v.y * .5 + .5) * r.height, front };
    },
    onFrame: fn => { frames.push(fn); },
    dispose() { alive = false; ro.disconnect(); io.disconnect(); T?.dispose(); scene.environment?.dispose(); renderer.dispose(); },
  };
}
