LS.material('paper', (layer, ctx) => {
  if (!window.__lsPaper) {
    const rnd = ctx.seededRandom(31337), S = 520, c = document.createElement('canvas'), o = document.createElement('canvas'); c.width = c.height = o.width = o.height = S;
    const x = c.getContext('2d'), y = o.getContext('2d'), at = (px, py, m, f) => { const n = px < m || px > S - m || py < m || py > S - m; for (const ox of n ? [-S, 0, S] : [0]) for (const oy of n ? [-S, 0, S] : [0]) f(ox, oy); };
    for (let i = 0; i < 70; i++) { const px = rnd() * S, py = rnd() * S, r = 30 + rnd() * 90, lt = rnd() < .5;
      at(px, py, r, (ox, oy) => { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); g.addColorStop(0, lt ? 'rgba(255,251,242,.2)' : 'rgba(150,118,78,.08)'); g.addColorStop(1, 'rgba(150,118,78,0)'); x.fillStyle = g; x.fillRect(px + ox - r, py + oy - r, 2 * r, 2 * r); }); }
    y.lineCap = 'round';
    for (let i = 0; i < 1500; i++) { const px = rnd() * S, py = rnd() * S, a = rnd() * Math.PI * 2, l = 3 + rnd() * 16, cv = (rnd() - .5) * l * .5, ex = Math.cos(a) * l, ey = Math.sin(a) * l, lt = rnd() < .74;
      y.strokeStyle = lt ? `rgba(255,250,238,${(.26 + rnd() * .3).toFixed(2)})` : `rgba(140,108,70,${(.05 + rnd() * .07).toFixed(2)})`; y.lineWidth = .35 + rnd() * .5;
      at(px, py, 22, (ox, oy) => { y.beginPath(); y.moveTo(px + ox, py + oy); y.quadraticCurveTo(px + ox + ex / 2 - Math.sin(a) * cv, py + oy + ey / 2 + Math.cos(a) * cv, px + ox + ex, py + oy + ey); y.stroke(); }); }
    x.filter = 'blur(.45px)'; x.drawImage(o, 0, 0); x.filter = 'none';
    for (let i = 0; i < 46; i++) { x.fillStyle = `rgba(80,54,28,${(.1 + rnd() * .16).toFixed(2)})`; x.beginPath(); x.arc(rnd() * S, rnd() * S, .3 + rnd() * .6, 0, 7); x.fill(); }
    window.__lsPaper = `url(${c.toDataURL()})`;
  }
  layer.style.backgroundImage = window.__lsPaper;
});
