/* timeline-stages: ảnh lần lượt hiện theo cuộn, bộ đếm lăn số, chú thích đổi như mực thấm */
LS.register('timeline-stages', (el, ctx) => {
  if (!window.gsap) return;
  const $ = s => el.querySelector(s), D = JSON.parse($('.g-data').textContent), odo = $('.g-odo'), cap = $('.g-cap'), fig = $('.g-fig');
  let gen = 0;
  const setGen = g => {
    if (g === gen) return; gen = g; odo.style.transform = `translateY(${-g * 25}%)`;
    ctx.ink(cap.querySelector('b'), D.labels[g - 1], .5); ctx.ink(cap.querySelector('span'), D.captions[g - 1]);
    if (fig && D.figs[g - 1]) ctx.ink(fig, D.figs[g - 1], .6);
  };
  odo.style.transform = 'translateY(-25%)'; gen = 1;
  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: .6, onUpdate: s => setGen(s.progress < .36 ? 1 : s.progress < .7 ? 2 : 3) } })
    .fromTo($('.g-ph'), { clipPath: 'inset(16% 12% 16% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out', duration: .14 }, 0)
    .to($('.g-ph .i0'), { scale: 1, ease: 'none', duration: .4 }, 0)
    .to($('.g-ph .i1'), { opacity: 1, duration: .08 }, .32).to($('.g-ph .i1'), { scale: 1, ease: 'none', duration: .4 }, .32)
    .to($('.g-ph .i2'), { opacity: 1, duration: .08 }, .66).to($('.g-ph .i2'), { scale: 1, ease: 'none', duration: .34 }, .66)
    .to($('.halftone'), { opacity: 0, ease: 'none', duration: .7 }, 0)
    .to($('.g-line .f'), { width: '100%', ease: 'none', duration: 1 }, 0);
  gsap.from(ctx.chars(el, '.g-left h2'), { yPercent: 175, stagger: .025, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 60%' } });
});
