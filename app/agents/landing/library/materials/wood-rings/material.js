LS.material('wood-rings', (layer, ctx) => {
  const rnd = ctx.seededRandom(2203), f1 = n => n.toFixed(1), P = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  let a = '', b = '', c = ''; const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  for (let i = 1; i <= 19; i++) { const r = i * 5 + rnd() * 1.6, cx = i * .3, cy = -i * .18, pts = [];
    for (let k = 0; k <= 120; k++) { const t = k / 120 * Math.PI * 2, rr = r * (1 + .045 * Math.sin(3 * t + ph[0] + i * .12) + .022 * Math.sin(5 * t + ph[1] - i * .2) + .01 * Math.sin(13 * t + ph[2] + i)); pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); }
    if (i % 4) a += P(pts) + 'Z'; else b += P(pts) + 'Z'; }
  for (let j = 0; j < 2; j++) { const t = rnd() * Math.PI * 2, r0 = 12 + rnd() * 10, r1 = r0 + 25 + rnd() * 30, m = (r0 + r1) / 2; c += P([[Math.cos(t) * r0, Math.sin(t) * r0], [Math.cos(t + .03) * m, Math.sin(t + .03) * m], [Math.cos(t - .01) * r1, Math.sin(t - .01) * r1]]); }
  layer.innerHTML = `<svg viewBox="-100 -100 200 200"><path d="${a}"/><path class="lw" d="${b}"/><path class="ck" d="${c}"/></svg>`;
});
