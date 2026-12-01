/* testimonials: tiêu đề trồi lên; thẻ chỉ đung đưa khi chương đang trên màn hình */
LS.register('testimonials', (el, ctx) => {
  if (!window.gsap) return;
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: s => el.classList.toggle('off', !s.isActive) });
  gsap.from(ctx.chars(el, '.gs-h'), { yPercent: 175, stagger: .025, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.gs-h'), start: 'top 82%' } });
});
