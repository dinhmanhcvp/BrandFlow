/* split-stats: mảng dưới trượt lên, số đếm lên tới giá trị thật, dải chữ chạy nhanh hơn khi cuộn mạnh */
LS.register('split-stats', (el, ctx) => {
  if (!window.gsap) return;
  const $ = s => el.querySelector(s), bot = $('.sp-bot');
  const count = (node, at, dur) => {
    const to = parseInt(node.dataset.count, 10); if (isNaN(to)) return;
    const pad = node.dataset.count.startsWith('0') ? node.dataset.count.length : 1, txt = node.firstChild, o = { v: 0 };
    txt.nodeValue = '0'.padStart(pad, '0');
    tl.to(o, { v: to, duration: dur, ease: 'power2.out', onUpdate() { txt.nodeValue = String(Math.round(o.v)).padStart(pad, '0'); } }, at);
  };
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .7 } });
  tl.to(bot, { yPercent: -100, ease: 'power3.out', duration: .2 }, 0);
  tl.from(ctx.chars(el, '.sp-title'), { yPercent: 175, stagger: .01, duration: .12, ease: 'power3.out' }, .12);
  el.querySelectorAll('[data-count]').forEach((n, i) => count(n, .18 + i * .12, .22));
  tl.set({}, {}, 1);
  const mq = gsap.to($('.marq div'), { xPercent: -50, repeat: -1, duration: 46, ease: 'none' });
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? mq.play() : mq.pause(), onUpdate: s => mq.timeScale(1 + Math.min(1.5, Math.abs(s.getVelocity()) / 900)) });
  const w = $('.sp-word'); if (w) gsap.fromTo(w, { xPercent: -58 }, { xPercent: -42, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
});
