// Bao bì Studio: hộp quà giấy cứng xoay được, khoác tranh in của phương án đang chọn. Kéo để xoay, thả ra tự quay chậm.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { studioEnvironment } from '../landing/tea/three/tin.js';
import type { PackConcept } from '@/lib/landing/api';
import { BOX, loadHill, paintBox, type BoxArt, type Face } from './boxArt';

export type PackView = { setConcept(c: PackConcept): void; art(): BoxArt | null; snapshot(size: number): HTMLCanvasElement; dispose(): void };

const MM = .016; // mm → đơn vị cảnh
type GiftBox = { group: THREE.Group; spin: THREE.Group; art: BoxArt; dispose(): void };
function giftBox(art: BoxArt): GiftBox {
  const group = new THREE.Group(), spin = new THREE.Group(); group.add(spin);
  const tex = (cv: HTMLCanvasElement, srgb: boolean) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };
  const order: Face[] = ['right', 'left', 'top', 'bottom', 'front', 'back']; // thứ tự mặt của BoxGeometry
  const mats = order.map(f => { const orm = tex(art[f].orm, false); return new THREE.MeshPhysicalMaterial({ map: tex(art[f].color, true), metalnessMap: orm, roughnessMap: orm, metalness: 1, roughness: 1, clearcoat: .22, clearcoatRoughness: .38, envMapIntensity: .85 }); });
  const { w, h, d } = BOX, box = new THREE.Mesh(new RoundedBoxGeometry(w * MM, h * MM, d * MM, 4, 1.1 * MM), mats); box.position.y = h * MM / 2; spin.add(box);
  // khe nắp: đường hở mảnh chạy quanh thân, cho thấy đây là hộp nắp úp
  const seam = new THREE.Mesh(new RoundedBoxGeometry(w * MM + .003, h * MM + .003, .012, 2, .005), new THREE.MeshStandardMaterial({ color: '#10240f', roughness: .9 })); seam.position.set(0, h * MM / 2, -d * MM * .18); spin.add(seam);
  // bóng đổ mềm dưới đáy
  const sh = document.createElement('canvas'); sh.width = sh.height = 256; const x = sh.getContext('2d')!, g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(30,24,8,.6)'); g.addColorStop(.45, 'rgba(30,24,8,.24)'); g.addColorStop(1, 'rgba(30,24,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * MM * 1.45, d * MM * 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; spin.add(shadow);
  return { group, spin, art, dispose() { group.traverse(n => { const m = n as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); ([] as THREE.Material[]).concat(m.material).forEach(q => { for (const v of Object.values(q)) if (v instanceof THREE.Texture) v.dispose(); q.dispose(); }); }); } };
}

export function mountPack(canvas: HTMLCanvasElement): PackView {
  const root = getComputedStyle(document.documentElement);
  const fonts = { display: root.getPropertyValue('--font-tea-display').trim() || 'Georgia, serif', sans: root.getPropertyValue('--font-tea-sans').trim() || 'sans-serif' };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(THREE, renderer, 0);
  const camera = new THREE.PerspectiveCamera(26, 1, .05, 60); camera.position.set(0, .6, 10.8); camera.lookAt(0, .05, 0);
  const key = new THREE.DirectionalLight('#fff0d8', 2.1); key.position.set(-4, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#dfe8ff', 2.2); rim.position.set(5, 2, -4); scene.add(rim);

  let T: GiftBox | null = null, hill: HTMLImageElement | null = null, alive = true, visible = true, pending: PackConcept | null = null, timer = 0;
  const ready = Promise.all([loadHill().then(i => { hill = i; }), Promise.race([Promise.all([document.fonts.load(`700 172px ${fonts.display}`, 'Chè Đồi Nắng'), document.fonts.load(`700 30px ${fonts.sans}`, 'CHÈ')]), new Promise(r => setTimeout(r, 1500))])]);
  const build = () => {
    if (!alive || !pending || !hill) return;
    const next = giftBox(paintBox(pending, fonts, hill));
    if (T) { scene.remove(T.group); T.dispose(); }
    T = next; T.group.position.y = -BOX.h * MM / 2; scene.add(T.group);
  };

  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);

  // kéo để xoay; thả ra quay chậm tiếp
  let rotY = -.42, vel = 0, drag: number | null = null, idle = 0;
  const down = (e: PointerEvent) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (drag === null) return; const d = (e.clientX - drag) * .01; rotY += d; vel = d * 30; drag = e.clientX; idle = 0; };
  const up = () => { drag = null; };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

  const clock = new THREE.Clock();
  const loop = () => {
    if (!alive) return;
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible || document.hidden || !T) return;
    idle += dt;
    if (drag === null) { rotY += vel * dt; vel *= Math.exp(-dt * 3); if (idle > 2) rotY += dt * .25; }
    T.spin.rotation.y = rotY; T.group.rotation.x = .12;
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);

  return {
    // vẽ lại nhãn tốn ~0,3 s: chờ người dùng ngừng gõ rồi mới dựng
    setConcept(c) { pending = c; clearTimeout(timer); timer = window.setTimeout(() => ready.then(build, e => console.error(e)), T ? 450 : 0); },
    art: () => T?.art ?? null,
    // ảnh vuông nền trong suốt, góc 3/4 cho thấy mặt trước và hông
    snapshot(px) {
      const ry = T?.spin.rotation.y ?? 0;
      renderer.setPixelRatio(1); renderer.setSize(px, px, false); camera.aspect = 1; camera.updateProjectionMatrix();
      if (T) T.spin.rotation.y = -.42;
      renderer.render(scene, camera);
      const out = document.createElement('canvas'); out.width = out.height = px; out.getContext('2d')!.drawImage(canvas, 0, 0);
      if (T) T.spin.rotation.y = ry;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); size();
      return out;
    },
    dispose() {
      alive = false; clearTimeout(timer); ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up);
      T?.dispose(); scene.environment?.dispose(); renderer.dispose();
    },
  };
}
