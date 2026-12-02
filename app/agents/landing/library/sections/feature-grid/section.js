/* feature-grid: tiêu đề trồi lên, các ô hiện lần lượt, ô lớn có ảnh trôi chậm theo cuộn */
LS.register('feature-grid', (el, ctx) => {
  if (!window.gsap) return;
  gsap.from(ctx.chars(el, '.fg-h'), { yPercent: 175, stagger: .02, duration: ctx.dur || 1.1, ease: ctx.ease || 'expo.out', scrollTrigger: { trigger: el.querySelector('.fg-h'), start: 'top 82%' } });
  gsap.from(el.querySelectorAll('.fg-cell'), { opacity: 0, y: 40, stagger: .09, duration: .9, ease: ctx.ease || 'power3.out', scrollTrigger: { trigger: el.querySelector('.fg-grid'), start: 'top 80%' } });
  el.querySelectorAll('.fg-img').forEach(img => gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.fg-cell'), start: 'top bottom', end: 'bottom top', scrub: true } }));
});
