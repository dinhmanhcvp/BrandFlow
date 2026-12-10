LS.material('tea-hills', (layer, ctx) => {
  // bốn lớp đồi xa → gần; lớp càng gần càng đậm, luống chè chạy theo sườn như nét khắc mộc bản
  const rnd = ctx.seededRandom(1925), hill = (base, amp, ph) => { let d = `M0 ${base}`; for (let x = 0; x <= 1440; x += 60) d += ` L${x} ${(base - amp * (.55 + .45 * Math.sin(x / 260 + ph)) * (.75 + .25 * Math.sin(x / 97 + ph * 2))).toFixed(1)}`; return d; };
  const layers = [[250, 70, .2, .07], [320, 60, 1.6, .12], [390, 50, 2.9, .2], [450, 40, 4.1, .32]].map(([b, a, ph, o], i) => {
    const top = hill(b, a, ph), rows = [...Array(i + 2)].map((_, r) => `<path d="${hill(b + 16 + r * 15, a, ph)}" fill="none" stroke="var(--c-bg)" stroke-opacity="${(.5 - i * .06).toFixed(2)}" stroke-width="2.2" stroke-dasharray="1 9" stroke-linecap="round"/>`).join('');
    return `<path d="${top} L1440 520 L0 520 Z" fill="var(--c-ink)" fill-opacity="${o}"/>${rows}`;
  }).join('');
  layer.innerHTML = `<i class="sun"></i><svg viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true">${layers}</svg>`
    + [[44, 38], [58, 46], [72, 52]].map(([top, t], i) => `<i class="mist" style="top:${top}%;--t:${t}s;--dl:${(-rnd() * t).toFixed(1)}s;opacity:${.85 - i * .15}"></i>`).join('');
});
