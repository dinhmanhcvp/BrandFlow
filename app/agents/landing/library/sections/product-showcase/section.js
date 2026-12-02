/* product-showcase: tiêu đề trồi lên, ảnh phóng nhẹ, các điểm nổi bật sáng lần lượt theo cuộn */
LS.register('product-showcase', (el, ctx) => {
  if (!window.gsap) return;
  const $ = s => el.querySelector(s), lis = [...el.querySelectorAll('.ps-points li')], count = $('.ps-count');
  gsap.from(ctx.chars(el, '.ps-h'), { yPercent: 175, stagger: .02, duration: ctx.dur || 1.1, ease: ctx.ease || 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%' } });
  if (matchMedia('(max-width:820px)').matches) {
    lis.forEach(li => gsap.from(li, { opacity: 0, y: 24, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 88%' } }));
    return;
  }
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .6 } });
  tl.fromTo($('.ps-img'), { scale: 1.12 }, { scale: 1, ease: 'none', duration: 1 }, 0);
  lis.forEach((li, i) => {
    tl.fromTo(li, { opacity: .18, y: 18 }, { opacity: 1, y: 0, duration: .14, ease: 'power2.out', onStart: () => count && (count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(lis.length).padStart(2, '0')}`) }, .12 + i * .2);
  });
  tl.set({}, {}, 1);
});
