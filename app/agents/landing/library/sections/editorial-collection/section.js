/* editorial-collection: tiêu đề trồi lên; máy tính: dải ảnh trượt ngang theo cuộn dọc khi chương được ghim; điện thoại: vuốt ngang */
LS.register('editorial-collection', (el, ctx) => {
  if (!window.gsap) return;
  const track = el.querySelector('.ec-track');
  gsap.from(ctx.chars(el, '.ec-h'), { yPercent: 175, stagger: .02, duration: ctx.dur || 1.1, ease: ctx.ease || 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%' } });
  if (matchMedia('(max-width:820px)').matches) return;
  const dist = () => Math.max(0, track.scrollWidth - track.clientWidth);
  gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
  el.querySelectorAll('.ec-img').forEach((img, i) => gsap.fromTo(img, { xPercent: -5 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true } }));
});
