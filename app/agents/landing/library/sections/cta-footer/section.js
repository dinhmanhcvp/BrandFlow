/* cta-footer: lời mời và chữ thương hiệu cuối trang trồi lên khi vào khung */
LS.register('cta-footer', (el, ctx) => {
  const w = el.querySelector('.f-word'); w.style.setProperty('--n', Math.max(4, w.textContent.trim().length));
  if (!window.gsap) return;
  gsap.from(ctx.chars(el, '.e-h'), { yPercent: 175, stagger: .025, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.e-h'), start: 'top 82%' } });
  gsap.from(el.querySelector('.e-h em'), { opacity: 0, y: 60, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.e-h'), start: 'top 80%' } });
  gsap.from(ctx.chars(el, '.f-word'), { yPercent: 175, stagger: .03, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: w, start: 'top 95%' } });
});
