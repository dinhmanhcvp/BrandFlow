LS.material('film-rails', (layer, ctx, sec) => {
  const nums = [...Array(16)].map((_, i) => `▸ ${12 + (i >> 1)}${i % 2 ? 'A' : ''}    PHIM 135    `).join('');
  layer.innerHTML = ['l', 'r'].map(s => `<div class="rail deco ${s}" aria-hidden="true"><div class="roll"><i></i><b>${nums}</b></div></div>`).join('') + '<div class="leak"></div><div class="leak b"></div><div class="scr"></div>';
  if (window.gsap && !ctx.reduce) gsap.to(layer.querySelectorAll('.roll'), { yPercent: -28, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: .4 } });
});
