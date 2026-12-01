LS.material('botanical', (layer, ctx, sec) => {
  const f1 = n => n.toFixed(1), P = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
  const leafD = (kind, l, w) => {
    const half = kind === 'long' ? u => w * Math.pow(Math.sin(Math.PI * Math.pow(u, .45)), .9) : kind === 'serr' ? u => w * Math.pow(Math.sin(Math.PI * Math.pow(u, .7)), .8) * (u > .1 && u < .93 ? 1 - .14 * Math.abs(Math.sin(u * Math.PI * 9)) : 1) : u => w * Math.pow(Math.sin(Math.PI * u), .7);
    const up = [], dn = []; for (let i = 0; i <= 30; i++) { const u = i / 30; up.push([u * l, -half(u)]); dn.push([u * l, half(u)]); }
    let d = P(up.concat(dn.reverse())) + `ZM0 0L${f1(l * .95)} 0`;
    if (kind !== 'oval') for (const u of [.2, .37, .54, .7]) for (const g of [1, -1]) d += `M${f1(u * l)} 0Q${f1((u + .08) * l)} ${f1(g * half(u) * .35)} ${f1((u + .15) * l)} ${f1(g * half(u + .15) * .85)}`;
    return d; };
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); layer.appendChild(svg);
  const draw = () => {
    const W = layer.clientWidth, H = layer.clientHeight; if (!W || !H) return; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const rnd = ctx.seededRandom(4242); let h = ''; // cùng một cành mỗi lần vẽ lại khi đổi cỡ
    const sprig = (x, len, ang, cur, n, kind, ll, lw, opp) => {
      const y = H + 6, a = ang * Math.PI / 180, ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len, cx = (x + ex) / 2 + Math.cos(a) * cur * len, cy = (y + ey) / 2 + Math.sin(a) * cur * len;
      const q = t => [(1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey], dq = t => [2 * (1 - t) * (cx - x) + 2 * t * (ex - cx), 2 * (1 - t) * (cy - y) + 2 * t * (ey - cy)];
      h += `<path pathLength="1" d="M${f1(x)} ${f1(y)}Q${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}"/>`;
      for (let i = 0; i < n; i++) { const t = .16 + i * (.8 / n), p = q(t), g = dq(t), ta = Math.atan2(g[1], g[0]) * 180 / Math.PI, k = 1 - .45 * t;
        for (const sg of opp ? [1, -1] : [i % 2 ? 1 : -1]) { const la = ta + sg * (46 + rnd() * 16), pl = ll * .1 * k;
          h += `<g transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(la)})"><path pathLength="1" d="M0 0L${f1(pl)} 0"/><path pathLength="1" transform="translate(${f1(pl)} 0)" d="${leafD(kind, ll * k, lw * k)}"/></g>`; } }
    };
    sprig(W * .09, H * .6, 8, .12, 5, 'long', H * .2, H * .036, 0);
    sprig(W * .19, H * .46, -6, -.14, 9, 'oval', H * .085, H * .032, 0);
    sprig(W * .88, H * .5, -12, .1, 4, 'serr', H * .16, H * .08, 1);
    svg.innerHTML = h;
  };
  draw(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  if (window.gsap && !ctx.reduce) gsap.fromTo(svg, { '--d': 1 }, { '--d': 0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 92%', end: 'top 5%', scrub: .6 } });
});
