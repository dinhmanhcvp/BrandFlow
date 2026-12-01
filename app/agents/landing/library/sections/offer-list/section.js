/* offer-list: đổi tab, món hiện dần, ảnh món tròn đi theo con trỏ */
LS.register('offer-list', (el, ctx) => {
  const $ = s => el.querySelector(s), list = $('.mn-list'), peek = $('.mn-peek');
  const show = tab => {
    el.querySelectorAll('.mn-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    const lis = [...list.children]; lis.forEach(li => li.hidden = li.dataset.tab !== tab);
    window.gsap && gsap.from(lis.filter(li => !li.hidden), { opacity: 0, y: 14, stagger: .07, duration: .8, ease: 'power2.out' });
  };
  el.querySelectorAll('.mn-tabs button').forEach(b => b.onclick = () => show(b.dataset.tab));
  if (!window.gsap) return;
  gsap.from(ctx.chars(el, '.mn-h'), { yPercent: 175, stagger: .025, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: $('.mn-h'), start: 'top 82%' } });
  if (!matchMedia('(hover:hover)').matches) return;
  const qx = gsap.quickTo(peek, 'x', { duration: .55, ease: 'power3' }), qy = gsap.quickTo(peek, 'y', { duration: .55, ease: 'power3' });
  list.addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); });
  list.addEventListener('pointerover', e => { const li = e.target.closest('li'); if (!li) return; const src = li.querySelector('img').src; if (peek.getAttribute('src') !== src) peek.src = src; gsap.to(peek, { scale: 1, opacity: 1, duration: .45, ease: 'power3.out' }); });
  list.addEventListener('pointerleave', () => gsap.to(peek, { scale: .4, opacity: 0, duration: .35 }));
});
