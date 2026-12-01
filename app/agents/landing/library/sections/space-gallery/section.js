/* space-gallery: từng góc mở ra theo cuộn, tên và lời chú đổi theo góc đang xem */
LS.register('space-gallery', (el, ctx) => {
  if (!window.gsap) return;
  const $ = s => el.querySelector(s), R = JSON.parse($('.hs-data').textContent), n = R.length;
  let room = 0;
  const setRoom = r => { if (r === room) return; room = r; ctx.ink($('.hs-room b'), R[r][0]); ctx.ink($('.hs-room .hand'), R[r][1]); $('.hs-idx').textContent = `0${r + 1} / 0${n}`; };
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .8, onUpdate: s => setRoom(Math.min(n - 1, Math.floor(s.progress * (n + .2)))) } });
  tl.from(ctx.chars(el, '.hs-h'), { yPercent: 175, stagger: .015, duration: .1, ease: 'power3.out' }, 0);
  el.querySelectorAll('.hs-im').forEach((f, i) => {
    const at = Math.max(0, i * .24 - .04);
    if (i) tl.fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: .14 }, at);
    tl.fromTo(f.querySelector('img'), { scale: 1.18 }, { scale: 1, ease: 'none', duration: .3 }, at);
  });
  tl.set({}, {}, 1);
});
