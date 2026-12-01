/* manifesto: ảnh mở dần, dải màu chéo rơi xuống, hai câu trồi lên, số đếm, lớp thở theo nhịp 8 giây */
LS.register('manifesto', (el, ctx) => {
  const $ = s => el.querySelector(s), rings = $('.rings');
  if (rings) { // vân gỗ: vòng năm lệch tâm, vài vết nứt chân chim (hạt cố định)
    const rnd = ctx.seededRandom(1717), f1 = n => n.toFixed(1), P = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    let a = '', b = '', c = ''; const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    for (let i = 1; i <= 19; i++) {
      const r = i * 5 + rnd() * 1.6, cx = i * .3, cy = -i * .18, pts = [];
      for (let k = 0; k <= 120; k++) { const t = k / 120 * Math.PI * 2, rr = r * (1 + .045 * Math.sin(3 * t + ph[0] + i * .12) + .022 * Math.sin(5 * t + ph[1] - i * .2) + .01 * Math.sin(13 * t + ph[2] + i)); pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); }
      if (i % 4) a += P(pts) + 'Z'; else b += P(pts) + 'Z';
    }
    for (let j = 0; j < 2; j++) { const t = rnd() * Math.PI * 2, r0 = 12 + rnd() * 10, r1 = r0 + 25 + rnd() * 30, m = (r0 + r1) / 2; c += P([[Math.cos(t) * r0, Math.sin(t) * r0], [Math.cos(t + .03) * m, Math.sin(t + .03) * m], [Math.cos(t - .01) * r1, Math.sin(t - .01) * r1]]); }
    rings.innerHTML = `<path d="${a}"/><path class="lw" d="${b}"/><path class="ck" d="${c}"/>`;
  }
  // thở cùng thương hiệu: chỉ chạy khi chương đang trên màn hình
  const orb = $('.breath-orb'), bt = $('.breath b'); let inhale = true, timer = 0;
  orb.classList.add('on');
  const run = on => { orb.classList.toggle('off', !on); clearInterval(timer); if (on && !ctx.reduce) timer = setInterval(() => { inhale = !inhale; bt.style.opacity = 0; setTimeout(() => { bt.textContent = inhale ? bt.dataset.on : bt.dataset.off; bt.style.opacity = 1; }, 450); }, 4000); };
  if (!window.gsap) return run(true);
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: s => run(s.isActive) });
  const stats = [...el.querySelectorAll('[data-count]')].filter(n => !isNaN(parseInt(n.dataset.count, 10))), o = { a: 0 };
  const fmt = (n, v) => String(Math.round(v)).padStart(n.dataset.count.startsWith('0') ? n.dataset.count.length : 1, '0') + n.dataset.suffix;
  stats.forEach(n => { n.textContent = fmt(n, 0); });
  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .6 } })
    .to($('.bd-photo'), { clipPath: 'inset(0 0 0 0%)', ease: 'power2.inOut', duration: .25 }, 0)
    .to($('.bd-stripe'), { scaleY: 1, ease: 'power3.inOut', duration: .25 }, .05)
    .from(ctx.chars(el, '.bd-h.a'), { yPercent: 175, stagger: .015, duration: .18, ease: 'power3.out' }, .08)
    .from(ctx.chars(el, '.bd-h.b'), { yPercent: 175, stagger: .015, duration: .18, ease: 'power3.out' }, .42)
    .from($('.bd-em'), { opacity: 0, y: 30, duration: .12 }, .52)
    .to(o, { a: 1, duration: .25, onUpdate() { stats.forEach(n => { n.textContent = fmt(n, o.a * parseInt(n.dataset.count, 10)); }); } }, .62)
    .set({}, {}, 1);
  // ảnh nghiêng nhẹ theo chuột
  const ph = $('.bd-photo'), im = ph.querySelector('img');
  ph.addEventListener('mousemove', e => { const r = ph.getBoundingClientRect(); gsap.to(im, { rotateY: ((e.clientX - r.left) / r.width - .5) * 6, rotateX: -((e.clientY - r.top) / r.height - .5) * 6, scale: 1.04, duration: .8 }); });
  ph.addEventListener('mouseleave', () => gsap.to(im, { rotateY: 0, rotateX: 0, scale: 1, duration: 1.2 }));
});
