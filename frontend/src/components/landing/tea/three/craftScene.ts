// Sân khấu 3D "Từ búp tới chén": một bàn làm chè, đạo cụ thật và cùng một đàn lá chè biến đổi qua sáu bước
// (cành chè → nong héo → vò xoăn → chảo gang sao → sàng lấy hương → chén nước vàng cạnh hộp chè).
import * as THREE from 'three';
import { createTin, studioEnvironment, freshLeafGeo, freshLeafTex, hookGeo, mulberry } from './tin.js';
import { castIronWok, clayStove, bambooTray, porcelainCup, teaBranch } from './props.js';

type Prop = { obj: THREE.Object3D; on: number[]; v: number; base: THREE.Vector3; s: number };

export function mountCraft(canvas: HTMLCanvasElement) {
  const root = getComputedStyle(document.documentElement), fonts = { serif: root.getPropertyValue('--font-tea-serif').trim(), sans: root.getPropertyValue('--font-tea-sans').trim() };
  const rnd = mulberry(1925);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(); scene.environment = studioEnvironment(THREE, renderer, .3);
  const camera = new THREE.PerspectiveCamera(30, 1, .05, 60);
  const key = new THREE.DirectionalLight('#fff1dc', 1.4); key.position.set(-3, 5, 4); scene.add(key);

  // mặt bàn gỗ mờ dưới đạo cụ: bóng đổ mềm
  const sh = document.createElement('canvas'); sh.width = sh.height = 256; const sx = sh.getContext('2d')!, rg = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
  rg.addColorStop(0, 'rgba(40,30,15,.45)'); rg.addColorStop(1, 'rgba(40,30,15,0)'); sx.fillStyle = rg; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; scene.add(shadow);

  const stove = clayStove(THREE, rnd);
  const wokGroup = new THREE.Group(); wokGroup.add(stove.group); const wok = castIronWok(THREE, rnd); wok.position.y = .1; wokGroup.add(wok);
  const tin = createTin(THREE, { grade: 'moc-cau', fonts }); tin.group.scale.setScalar(.62); tin.group.remove(tin.shadow);
  const props: Prop[] = [];
  const add = (obj: THREE.Object3D, on: number[], pos: [number, number, number], s = 1) => { obj.position.set(...pos); props.push({ obj, on, v: 0, base: new THREE.Vector3(...pos), s }); obj.scale.setScalar(.001); scene.add(obj); };
  add(teaBranch(THREE, rnd), [0], [0, .2, 0]);
  add(bambooTray(THREE, rnd), [1, 2, 4], [0, 0, 0]);
  add(wokGroup, [3], [0, 0, 0]);
  add(porcelainCup(THREE), [5], [-.85, 0, .35], 1.1);
  add(tin.group, [5], [.95, .12, -.35], .62);

  // đàn lá: lá tươi (có vân) và cánh chè vò (móc câu); cùng các cá thể đi qua mọi bước
  const FN = 72, HN = 160;
  const fresh = new THREE.InstancedMesh(freshLeafGeo(THREE), new THREE.MeshPhysicalMaterial({ map: freshLeafTex(THREE, rnd), roughness: .45, side: THREE.DoubleSide, sheen: .4, sheenColor: new THREE.Color('#e8f5b0'), clearcoat: .3 }), FN);
  const hooks = new THREE.InstancedMesh(hookGeo(THREE), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .6, sheen: .25, sheenColor: new THREE.Color('#5d6640') }), HN);
  const col = new THREE.Color();
  for (let i = 0; i < HN; i++) hooks.setColorAt(i, col.setHSL(.17 + rnd() * .08, .2 + rnd() * .15, .06 + rnd() * .06));
  for (let i = 0; i < FN; i++) fresh.setColorAt(i, col.set('#ffffff'));
  fresh.frustumCulled = hooks.frustumCulled = false; scene.add(fresh, hooks);
  const seeds = [...Array(FN + HN)].map(() => ({ a: rnd() * Math.PI * 2, r: Math.sqrt(rnd()), h: rnd(), ph: rnd() * 9, sp: [rnd() * 6, rnd() * 6, rnd() * 6] }));
  const cur = seeds.map(() => ({ p: new THREE.Vector3(0, -3, 0), q: new THREE.Quaternion(), s: 0 }));
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), wilt = new THREE.Color('#b8ad6c'), white = new THREE.Color('#ffffff');

  // vị trí đích của từng lá theo bước
  function leafTarget(i: number, step: number, t: number): [number, number, number, number, number, number, number] {
    const z = seeds[i], isFresh = i < FN, shake = step === 4 ? Math.sin(t * 7) * .09 : 0;
    if (isFresh) {
      if (step === 1) return [Math.cos(z.a) * z.r * 1.3, .1 + z.h * .03, Math.sin(z.a) * z.r * 1.3, -Math.PI / 2 + (z.h - .5) * .3, z.a, 0, .95];
      return [0, step === 0 ? .2 : .1, 0, 0, 0, 0, 0];
    }
    if (step === 2) { const a = z.a + t * .8, r = z.r * .55; return [Math.cos(a) * r, .25 + z.h * .35 + Math.sin(t * 3 + z.ph) * .02, Math.sin(a) * r, z.sp[0] + t, z.sp[1], z.sp[2], 1.35]; }
    if (step === 3) { const r = z.r * 1.05, jump = Math.max(0, Math.sin(t * 3.2 + z.ph)) ** 6 * .55; return [Math.cos(z.a) * r, .18 + r * r * .28 + jump, Math.sin(z.a) * r, z.sp[0] + jump * 6, z.sp[1] + t * .3, z.sp[2], 1.25]; }
    if (step === 4) return [Math.cos(z.a) * z.r * 1.25 + shake, .12 + z.h * .05, Math.sin(z.a) * z.r * 1.25, z.sp[0], z.sp[1], z.sp[2], 1.2];
    return [0, .2, 0, 0, 0, 0, 0];
  }

  // khói: hạt mềm bốc lên ở bước sao và bước pha
  const N = 120, sg = new THREE.BufferGeometry(), sp = new Float32Array(N * 3), sa = new Float32Array(N), age = new Float32Array(N).map(() => rnd() * 3);
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aAlpha', new THREE.BufferAttribute(sa, 1));
  const steamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uScale: { value: 300 } },
    vertexShader: 'attribute float aAlpha;varying float vA;uniform float uScale;void main(){vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(1.,.99,.96,a*a*vA);}' });
  const steam = new THREE.Points(sg, steamMat); steam.frustumCulled = false; scene.add(steam);

  const CAM: [number, number, number, number, number, number][] = [[0, .7, 5.4, 0, .15, 0], [0, 3.4, 4.4, 0, 0, 0], [0, 2.6, 3.5, 0, .2, 0], [0, 3.6, 5.6, 0, -.2, 0], [0, 3.4, 4.2, 0, 0, 0], [0, 1.6, 7.4, 0, .75, 0]];
  const cam = { p: new THREE.Vector3(0, 1, 7), l: new THREE.Vector3() };
  let step = 0, alive = true, visible = true;
  const size = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix(); steamMat.uniforms.uScale.value = r.height * renderer.getPixelRatio() * .35; };
  size(); const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);
  const clock = new THREE.Clock();

  const loop = () => {
    if (!alive) return; requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    if (!visible || document.hidden) return;
    const k = 1 - Math.exp(-dt * 4.5);
    for (const pr of props) {
      pr.v += ((pr.on.includes(step) ? 1 : 0) - pr.v) * k;
      const e = pr.v * pr.v * (3 - 2 * pr.v); pr.obj.scale.setScalar(Math.max(.001, e * pr.s)); pr.obj.position.y = pr.base.y - (1 - e) * .6; pr.obj.visible = pr.v > .01;
    }
    props[1].obj.position.x = step === 4 ? Math.sin(t * 7) * .09 : 0; // sàng: lắc nong
    props[0].obj.rotation.y = Math.sin(t * .5) * .25;
    stove.flicker(t);
    const lk = 1 - Math.exp(-dt * 3.2);
    for (let i = 0; i < FN + HN; i++) {
      const [x, y, z, rx, ry, rz, s] = leafTarget(i, step, t), c = cur[i];
      P.set(x, y, z); c.p.lerp(P, lk); E.set(rx, ry, rz, 'YXZ'); Q.setFromEuler(E); c.q.slerp(Q, lk); c.s += (s - c.s) * lk; // YXZ: nằm phẳng trước, xoay hướng sau
      S.setScalar(Math.max(.0001, c.s)); M.compose(c.p, c.q, S); i < FN ? fresh.setMatrixAt(i, M) : hooks.setMatrixAt(i - FN, M);
    }
    for (let i = 0; i < FN; i++) fresh.setColorAt(i, col.copy(white).lerp(wilt, step >= 1 ? .55 : 0));
    fresh.instanceMatrix.needsUpdate = hooks.instanceMatrix.needsUpdate = true; if (fresh.instanceColor) fresh.instanceColor.needsUpdate = true;
    // khói
    const src = step === 3 ? [0, .5, 0, 1.1] : step === 5 ? [-.85, .85, .35, .5] : null;
    for (let i = 0; i < N; i++) {
      age[i] += dt; const life = 3; if (age[i] > life) { age[i] = 0; if (src) { const a = rnd() * 6.28, r = rnd() * src[3]; sp.set([src[0] + Math.cos(a) * r, src[1], src[2] + Math.sin(a) * r], i * 3); } }
      const kk = age[i] / life; sp[i * 3 + 1] += dt * .45; sp[i * 3] += Math.sin(t + i) * dt * .05; sa[i] = src ? Math.sin(Math.PI * kk) * .28 : sa[i] * .9;
    }
    sg.attributes.position.needsUpdate = sg.attributes.aAlpha.needsUpdate = true;
    const C = CAM[step]; cam.p.lerp(P.set(C[0], C[1], C[2]), k * .8); cam.l.lerp(P.set(C[3], C[4], C[5]), k * .8);
    camera.position.copy(cam.p); camera.lookAt(cam.l);
    tin.group.rotation.y = -.5 + Math.sin(t * .4) * .1;
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);
  return { setStep: (n: number) => { step = n; }, dispose() { alive = false; ro.disconnect(); io.disconnect(); tin.dispose(); scene.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); }); scene.environment?.dispose(); renderer.dispose(); } };
}
