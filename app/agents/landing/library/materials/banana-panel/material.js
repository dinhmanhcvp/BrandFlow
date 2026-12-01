LS.material('banana-panel', (layer, ctx) => {
  const f1 = n => n.toFixed(1), P = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); layer.appendChild(svg);
  const draw = () => {
    const W = layer.clientWidth, H = layer.clientHeight; if (!W || !H) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rnd = ctx.seededRandom(99), p0 = [-.06 * W, .96 * H], p1 = [.42 * W, .5 * H], p2 = [1.06 * W, .14 * H];
    const q = t => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
    const dq = t => [2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])];
    const n = Math.round(Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) / 5.5), L = H * 1.6; let a = '', b = '', tr = '';
    for (let i = 0; i <= n; i++) { const t = i / n, p = q(t), g = dq(t), ga = Math.atan2(g[1], g[0]);
      for (const sg of [1, -1]) { const va = ga + sg * 1.15, d = `M${f1(p[0])} ${f1(p[1])}L${f1(p[0] + Math.cos(va) * L)} ${f1(p[1] + Math.sin(va) * L)}`; if (i % 2) a += d; else b += d; } }
    for (let k = 0; k < 4; k++) { const t = .12 + rnd() * .8, p = q(t), g = dq(t), va = Math.atan2(g[1], g[0]) + (rnd() < .5 ? 1 : -1) * 1.15, ux = Math.cos(va), uy = Math.sin(va), d0 = 20 + rnd() * H * .3, w = 2 + rnd() * 3;
      tr += P([[p[0] + ux * d0, p[1] + uy * d0], [p[0] + ux * L - uy * w, p[1] + uy * L + ux * w], [p[0] + ux * L + uy * w, p[1] + uy * L - ux * w]]) + 'Z'; }
    const rib = `M${f1(p0[0])} ${f1(p0[1])}Q${f1(p1[0])} ${f1(p1[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    svg.innerHTML = `<path class="va" d="${a}" stroke-width="1"/><path class="vb" d="${b}" stroke-width="1"/><path class="tr" d="${tr}"/><path class="r1" d="${rib}" fill="none" stroke-width="16"/><path class="r2" d="${rib}" fill="none" stroke-width="9"/><path class="r3" d="${rib}" fill="none" stroke-width="1.5"/>`;
  };
  draw(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
});
