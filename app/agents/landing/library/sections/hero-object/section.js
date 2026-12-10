/* hero-object: chữ tách quanh vật thể; cuộn thì nắp mở, vật thể lớn dần, máy quay lặn vào miệng rồi tan vào sương.
   Ghép SAU vessel.js trong cùng một module (assembler nối các file .js của section), nên dùng chung THREE đã import ở đó.
   Các chương khác mời vật thể ghé qua bằng data-pose (lấy từ object_pose trong meta.json của chúng). */
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

LS.register('hero-object', (el, ctx) => {
  const { $, chars, reduce } = ctx, W0 = () => innerWidth, H0 = () => innerHeight;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const kind = el.querySelector('.h-data').dataset.object || 'vessel', isVessel = kind === 'vessel';
  const reveal = () => window.gsap && gsap.from(chars(el, '.h-mark'), { yPercent: 175, duration: ctx.dur + .1, ease: ctx.ease, stagger: kind === 'kinetic-type' ? .04 : .08 });
  ctx.cfg.build ? reveal() : addEventListener('ls:intro', reveal, { once: true });
  if (!window.gsap) return;

  // chữ phụ mờ dần, hai nửa chữ thương hiệu tách ra theo tiến độ cuộn của chương
  let P = 0;
  const say = $('.h-say', el), greet = $('.h-greet', el), rows = [...el.querySelectorAll('.h-row')], L = $('.h-mark .L', el), R = $('.h-mark .R', el);
  const text = p => {
    if (say) say.style.opacity = ss(.3, .38, p) * (1 - ss(.58, .66, p));
    if (greet) greet.style.opacity = 1 - ss(.06, .18, p);
    const sp = ss(.24, .48, p) * 126, o = 1 - ss(.28, .44, p);
    if (L && R) { gsap.set(L, { xPercent: -sp, opacity: o }); gsap.set(R, { xPercent: sp, opacity: o }); }
    gsap.set(rows, { opacity: 1 - ss(.16, .28, p) });
  };
  ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: s => { P = s.progress; text(P); } });

  // chữ chuyển động: không có vật thể, tên thương hiệu giãn chữ và phóng nhẹ theo cuộn
  if (kind === 'kinetic-type') {
    gsap.to($('.h-kinetic', el), { letterSpacing: '.14em', scale: 1.06, opacity: .15, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .6 } });
    return;
  }

  const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
  const weak = (navigator.hardwareConcurrency || 8) <= 4 && W0() < 820;
  if (kind === 'cutout' || el.dataset.variant === 'image' || reduce || weak || !gl) { // ảnh sản phẩm tách nền, hoặc ảnh tĩnh thay vật thể 3D
    el.classList.add('no-gl'); if (kind === 'cutout') el.classList.add('is-cutout');
    gsap.to($('.oslot img', el), { scale: 2.4, yPercent: -30, rotate: kind === 'cutout' ? -8 : 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .6 } });
    return;
  }

  const root = getComputedStyle(document.documentElement), cv = n => root.getPropertyValue(n).trim(), data0 = $('.h-data', el).dataset;
  const data = $('.h-data', el).dataset, rnd = ctx.seededRandom(4242);
  const canvas = document.createElement('canvas'), fog = document.createElement('div');
  canvas.className = 'ls-gl deco'; canvas.setAttribute('aria-hidden', 'true'); fog.className = 'ls-fog deco';
  document.body.append(canvas, fog);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const MOB = W0() < 820; renderer.setPixelRatio(Math.min(devicePixelRatio, MOB ? 1.5 : 2)); renderer.setSize(W0(), H0(), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = data0.profile === 'tin' ? studioEnvironment(THREE, renderer) : pm.fromScene(new RoomEnvironment(), .04).texture; // sơn mài cần vệt đèn studio, phòng đều làm nó trông như nhựa
  const camera = new THREE.PerspectiveCamera(30, W0() / H0(), .04, 100); camera.position.set(0, 0, 8);
  const baseCam = camera.clone(); baseCam.updateMatrixWorld(true);
  scene.add(new THREE.HemisphereLight(0xfff0dc, 0x6a4024, .75));
  [[0xffd2a8, .9, [0, -2.5, 4]], [0xffe2bf, 2.4, [-3, 4, 4]], [0xff9a50, 3.2, [3, 1.6, -3.5]]].forEach(([c, i, p]) => { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); scene.add(l); });
  const emberLight = new THREE.PointLight(0xff6a1a, 0, 5, 1.6); scene.add(emberLight);

  const V = { group: new THREE.Group(), lid: new THREE.Group(), top: 1.39, height: 1.48, ember: null, shadow: null };
  scene.add(V.group);
  const fonts = { text: cv('--f-text') || 'sans-serif' };
  Promise.race([document.fonts.load(`800 70px ${fonts.text}`, data.seal || 'Ô'), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => {
    const v = kind === 'primitive' ? createPrimitive({ shape: data.shape, color: cv('--c-accent'), color2: cv('--c-secondary'), rnd })
      : kind === 'extrude' ? createExtrude({ shape: data.shape, color: cv('--c-accent') })
      : data.profile === 'tin' ? (t => ({ ...t, top: 1.5, height: t.height, ember: null }))(createTin(THREE, { grade: data.grade || 'non-tom', fonts: { serif: cv('--f-display') || fonts.text, sans: fonts.text } }))
      : createVessel({ profile: data.profile, glaze: { body: cv('--c-secondary') }, seal: { main: data.seal, top: data.sealTop, color: cv('--c-accent') }, fonts, rnd });
    scene.remove(V.group); Object.assign(V, v); scene.add(V.group);
  });

  // khói: hạt mềm bốc lên từ miệng vật thể
  const N = 260, sg = new THREE.BufferGeometry(), sp = new Float32Array(N * 3), ssz = new Float32Array(N), sa = new Float32Array(N), age = new Float32Array(N), life = new Float32Array(N), sv = new Float32Array(N * 3), seed = new Float32Array(N);
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aSize', new THREE.BufferAttribute(ssz, 1)); sg.setAttribute('aAlpha', new THREE.BufferAttribute(sa, 1));
  const steamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uVis: { value: 1 }, uColor: { value: new THREE.Color(0xfffaf2) }, uScale: { value: H0() * renderer.getPixelRatio() * .5 } },
    vertexShader: 'attribute float aSize;attribute float aAlpha;varying float vA;uniform float uScale;void main(){vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 uColor;uniform float uVis;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);a*=a;gl_FragColor=vec4(uColor,a*vA*uVis);}' });
  const steam = new THREE.Points(sg, steamMat); steam.frustumCulled = false; scene.add(steam);
  let spawnAcc = 0; const tmp = new THREE.Vector3();
  const spawn = i => { const a = rnd() * Math.PI * 2, r = rnd() * .5, s = V.group.scale.x; tmp.set(Math.cos(a) * r, V.top + .03, Math.sin(a) * r); V.group.localToWorld(tmp); sp.set([tmp.x, tmp.y, tmp.z], i * 3); sv.set([(rnd() - .5) * .08 * s, (.35 + rnd() * .45) * s, (rnd() - .5) * .08 * s], i * 3); age[i] = 0; life[i] = 2.2 + rnd() * 2.4; seed[i] = rnd() * 10; };
  const updSteam = (dt, rate, t) => {
    spawnAcc = Math.min(spawnAcc + rate * dt, 4); const s = V.group.scale.x;
    for (let i = 0; i < N; i++) {
      if (age[i] < life[i]) { age[i] += dt; const k = age[i] / life[i]; sp[i * 3] += (sv[i * 3] + Math.sin(t * 1.3 + seed[i]) * .14 * s) * dt; sp[i * 3 + 1] += sv[i * 3 + 1] * dt; sp[i * 3 + 2] += sv[i * 3 + 2] * dt; ssz[i] = (.5 + k * 3) * s * .55; sa[i] = Math.pow(Math.sin(Math.PI * k), 1.3) * .34; }
      else { sa[i] = 0; if (spawnAcc >= 1) { spawn(i); spawnAcc -= 1; } }
    }
    sg.attributes.position.needsUpdate = sg.attributes.aSize.needsUpdate = sg.attributes.aAlpha.needsUpdate = true;
  };

  // toạ độ màn hình → thế giới (mặt z=0) theo máy quay gốc
  const ray = new THREE.Vector3();
  const s2w = (px, py) => { ray.set(px / W0() * 2 - 1, -(py / H0()) * 2 + 1, .5).unproject(baseCam).sub(baseCam.position).normalize(); const t = -baseCam.position.z / ray.z; return baseCam.position.clone().addScaledVector(ray, t); };
  const pxH = hpx => s2w(W0() / 2, H0() / 2).y - s2w(W0() / 2, H0() / 2 + hpx).y;
  const anchorAt = (px, py, hpx) => { const w = s2w(px, py); return { x: w.x, y: w.y, s: pxH(hpx) / V.height }; };

  const chapters = () => [...document.querySelectorAll('[data-chapter]')];
  const progress = c => { const r = c.getBoundingClientRect(), span = Math.max(1, c.offsetHeight - H0()); return clamp(-r.top / span); };
  let active = el;
  const findActive = () => { let a = el; for (const c of chapters()) if (c.getBoundingClientRect().top <= H0() * .5) a = c; return a; };

  const C = { x: 0, y: 4, s: .5, lid: .12, steam: 0, ember: 0, shadow: 0, rz: 0, spin: .35, cy: 0, cz: 8, ly: 0, fog: 0, sv: 0 };
  let intro = ctx.cfg.build ? 1 : 0; const mouse = { x: 0, y: 0 };
  if (!intro) addEventListener('ls:intro', () => gsap.to({}, { duration: 1.4, onUpdate() { intro = this.progress(); } }), { once: true });
  addEventListener('pointermove', e => { mouse.x = e.clientX / W0() - .5; mouse.y = e.clientY / H0() - .5; });

  function target(t) {
    const T = { rz: 0, spin: .35, cy: 0, cz: 8, ly: 0, fog: 0 }, W = W0(), H = H0(), mob = W < 820;
    active = findActive();
    if (active === el) {
      const p = P, r = $('.oslot', el).getBoundingClientRect(), a = anchorAt(r.left + r.width / 2, r.bottom, r.height);
      const e1 = ss(.02, .26, p), e2 = ss(.24, .48, p), ea = ss(.46, .68, p), eb = ss(.66, .92, p), c = anchorAt(W / 2, H * .86, H * .46), top = c.y + V.top * c.s, mid = c.y + V.height * .5 * c.s;
      Object.assign(T, { x: mix(a.x, c.x, e2), y: mix(a.y, c.y, e2) + (1 - intro) * 3, s: mix(a.s, c.s, e2), lid: mix(.12, 1, e1) + e2 * .9, steam: .15 + e1 * 1.1 + eb * 3.2, ember: .85 + e1 * .3 - e2 * .45, shadow: (1 - ea) * .9, fog: ss(.8, .95, p), spin: .25 + e2 * .4 },
        // bình: máy quay lặn vào miệng bình; vật thể khác: máy quay tiến sát tâm vật thể
        isVessel ? { cy: mix(mix(0, top + 2.4 * c.s, ea), top + .15 * c.s, eb), cz: mix(mix(8, 1.1 * c.s, ea), .04, eb), ly: mix(0, top - .9 * c.s, ea) }
          : { cy: mix(0, mid, ea), cz: mix(8, mix(3.2 * c.s, 1.4 * c.s, eb), ea), ly: mix(0, mid, ea), spin: .25 + e2 * .4 + eb * 1.2 });
    } else if (active.dataset.pose) {
      // tư thế riêng theo lưới của genome (vd. lưới split đặt vật thể ở nửa không có chữ)
      const q = JSON.parse(active.dataset.pose), o = Object.assign({}, q, !mob && (q.grid || {})[(ctx.genome || {}).grid], mob && q.m), k = ss(.1, .9, progress(active));
      let a;
      if (o.anchor) { const sp = active.querySelector(o.anchor), r = sp ? sp.getBoundingClientRect() : { left: W / 2, width: 0, bottom: H * .6, height: H * .3 }; a = anchorAt(r.left + r.width / 2, r.bottom - r.height * .12, Math.min(r.height * .62, r.width / 1.9)); }
      else a = anchorAt(W * mix(o.x, o.x2 ?? o.x, k), H * mix(o.y, o.y2 ?? o.y, k), H * o.h);
      Object.assign(T, { x: a.x, y: a.y + Math.sin(t * 1.2) * .03, s: a.s, lid: (o.lid ?? .3) + Math.sin(t * 1.6) * .05, steam: o.steam ?? 1, ember: o.ember ?? .4, shadow: o.shadow ?? .6, spin: o.spin ?? .4, rz: o.tilt ?? 0 });
    } else Object.assign(T, { x: 0, y: -7, s: .6, lid: .12, steam: 0, ember: 0, shadow: 0 });
    if (!isVessel) { T.steam = 0; T.ember = 0; T.lid = .12; } // khói, tàn lửa, nắp chỉ thuộc về bình
    T.sv = T.steam > 0 || (!isVessel && T.s > 0 && T.y > -6) ? 1 : 0;
    return T;
  }

  const clock = new THREE.Clock(); let idle = 0;
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, T = target(t);
    // ngoài màn hình và đã ổn định thì không vẽ (tạm dừng trang trí khi khuất)
    if (T.sv === 0 && C.sv < .01 && C.fog < .01) { if (idle++ > 2) return; } else idle = 0;
    const k = 1 - Math.exp(-dt * (active === el ? 12 : 4.5));
    for (const key in T) C[key] += (T[key] - C[key]) * (key === 'sv' ? 1 - Math.exp(-dt * (T.sv ? 2 : 9)) : k);
    const g = V.group, vel = ctx.lenis ? ctx.lenis.velocity : 0;
    g.position.set(C.x, C.y, 0); g.scale.setScalar(Math.max(.001, C.s));
    // hình đùn là mảng phẳng: lắc quanh mặt trước thay vì xoay tròn (xoay tròn lộ cạnh mỏng phần lớn thời gian)
    if (kind === 'extrude') g.rotation.y = Math.sin(t * .7) * .55 + mouse.x * .4 + Math.min(vel * .002, .3);
    else g.rotation.y += dt * (C.spin + Math.min(Math.abs(vel) * .02, 2));
    g.rotation.z = C.rz + mouse.x * -.12; g.rotation.x = mouse.y * .12;
    const l = C.lid - .12; V.lid.position.set(l * 1.45, V.top + l * .92, 0); V.lid.rotation.z = -l * .55;
    if (V.leaves) V.leaves(clamp((C.lid - .12) * 1.15), t); // hộp chè: mở nắp thì cánh chè bung ra
    if (V.ember) { V.ember.material.opacity = clamp(C.ember) * (.82 + Math.sin(t * 13) * .07 + Math.sin(t * 7.3) * .06); V.shadow.material.opacity = C.shadow; }
    g.updateMatrixWorld(); tmp.set(0, -.2, .5); g.localToWorld(tmp); emberLight.position.copy(tmp); emberLight.intensity = C.ember * 3.2 * g.scale.x;
    camera.position.set(0, C.cy, C.cz); camera.lookAt(0, C.ly, 0);
    steamMat.uniforms.uVis.value = C.sv;
    updSteam(dt, C.steam * 58 * clamp(1 - Math.hypot(T.x - C.x, T.y - C.y) * 1.5), t);
    fog.style.opacity = C.fog.toFixed(3);
    renderer.render(scene, camera);
  }
  addEventListener('resize', () => { renderer.setSize(W0(), H0(), false); camera.aspect = baseCam.aspect = W0() / H0(); camera.updateProjectionMatrix(); baseCam.updateProjectionMatrix(); steamMat.uniforms.uScale.value = H0() * renderer.getPixelRatio() * .5; });
  requestAnimationFrame(frame);
});
