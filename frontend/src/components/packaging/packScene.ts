// Bao bì Studio: hộp thiếc tròn xoay được, khoác nhãn của phương án đang chọn. Kéo để xoay, thả ra tự quay chậm.
// Cùng hộp với trang chủ (tin.js), chỉ thay chữ và màu.
import * as THREE from 'three';
import { createTin, studioEnvironment } from '../landing/tea/three/tin.js';
import type { PackConcept } from '@/lib/landing/api';

type Tin = { group: THREE.Group; tin: THREE.Group; base: THREE.Group; shadow: THREE.Mesh; leaves(k: number, t: number): void; openLid(k: number): void; setBrand(k: number): void; labelCanvas: HTMLCanvasElement; lidCanvas: HTMLCanvasElement; dispose(): void };
export type PackView = { setConcept(c: PackConcept): void; art(): { label: HTMLCanvasElement; lid: HTMLCanvasElement } | null; snapshot(size: number): HTMLCanvasElement; dispose(): void };

export const tinOptions = (c: PackConcept) => ({
  label: { header: c.header, brand: c.brand, seal: c.seal, batch: c.batch, side: c.side, rows: c.rows, back: c.back, care: c.care, ring: c.ring },
  colors: { ...c.colors, name: c.grade_name, tier: c.tier, weight: c.weight },
});

export function mountPack(canvas: HTMLCanvasElement): PackView {
  const root = getComputedStyle(document.documentElement);
  const fonts = { serif: root.getPropertyValue('--font-tea-serif').trim() || 'Georgia, serif', sans: root.getPropertyValue('--font-tea-sans').trim() || 'sans-serif' };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(THREE, renderer, 0);
  const camera = new THREE.PerspectiveCamera(26, 1, .05, 60); camera.position.set(0, .6, 10.8); camera.lookAt(0, .05, 0);
  const key = new THREE.DirectionalLight('#fff0d8', 1.6); key.position.set(-4, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#dfe8ff', 2.2); rim.position.set(5, 2, -4); scene.add(rim);

  let T: Tin | null = null, alive = true, visible = true, pending: PackConcept | null = null, timer = 0;
  const ready = Promise.race([Promise.all([document.fonts.load(`600 172px ${fonts.serif}`, 'Nõn Tôm Đồi Nắng'), document.fonts.load(`600 30px ${fonts.sans}`, 'CHÈ')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  const build = () => {
    if (!alive || !pending) return;
    // tin.js không khai kiểu cho label/colors (mặc định null): ép kiểu tại đây thay vì sửa tin.js dùng chung
    const next = (createTin as (t: typeof THREE, o: object) => Tin)(THREE, { grade: 'non-tom', fonts, ...tinOptions(pending) });
    if (T) { scene.remove(T.group); T.dispose(); }
    T = next; T.group.position.y = -1; T.setBrand(1); T.openLid(0); T.leaves(0, 0); scene.add(T.group);
  };

  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);

  // kéo để xoay; thả ra quay chậm tiếp
  let rotY = -.35, vel = 0, drag: number | null = null, idle = 0;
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
    T.tin.rotation.y = rotY; T.group.rotation.x = .1;
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);

  return {
    // vẽ lại nhãn tốn ~0,3 s: chờ người dùng ngừng gõ rồi mới dựng
    setConcept(c) { pending = c; clearTimeout(timer); timer = window.setTimeout(() => ready.then(build), T ? 450 : 0); },
    art: () => T ? { label: T.labelCanvas, lid: T.lidCanvas } : null,
    // ảnh vuông nền trong suốt, góc 3/4 cho thấy cả mặt trước và nắp
    snapshot(px) {
      const ry = T?.tin.rotation.y ?? 0;
      renderer.setPixelRatio(1); renderer.setSize(px, px, false); camera.aspect = 1; camera.updateProjectionMatrix();
      if (T) T.tin.rotation.y = -.35;
      renderer.render(scene, camera);
      const out = document.createElement('canvas'); out.width = out.height = px; out.getContext('2d')!.drawImage(canvas, 0, 0);
      if (T) T.tin.rotation.y = ry;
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
