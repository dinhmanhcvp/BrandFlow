LS.material('roof-eave', (layer, ctx) => {
  const rnd = ctx.seededRandom(5150), f1 = n => n.toFixed(1), W = 2800, tw = 46, rh = 17, rows = 5, ry = 18.4, H = Math.ceil((rows - 1) * rh - 12 + 10 + ry + 2); let t = '', m = '';
  for (let r = rows - 1; r >= 0; r--) { const y = r * rh - 12; for (let x = r % 2 ? -tw / 2 : 0; x < W; x += tw) { const g = 1 + (rnd() * 3 | 0);
    t += `<path class="t${g}" d="M${x} ${y}h${tw}v10a${tw / 2} ${ry} 0 0 1 ${-tw} 0z"/><path class="rim" d="M${x + tw} ${y + 10}a${tw / 2} ${ry} 0 0 1 ${-tw} 0"/><path class="hl" d="M${x + tw - 4} ${y + 9}a${tw / 2 - 4} ${ry - 4} 0 0 1 ${-(tw - 8)} 0"/>`;
    if (rnd() < .07) m += `<ellipse class="moss" cx="${f1(x + tw * (.3 + rnd() * .4))}" cy="${f1(y + 22 + rnd() * 5)}" rx="${f1(6 + rnd() * 8)}" ry="${f1(2 + rnd() * 3)}"/>`; } }
  layer.innerHTML = `<div class="eave"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${t}${m}<path d="M0 .5H${W}" stroke="rgba(30,10,3,.7)"/></svg></div>`;
});
