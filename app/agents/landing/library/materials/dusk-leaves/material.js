LS.material('dusk-leaves', (layer, ctx) => {
  const rnd = ctx.seededRandom(1313), f1 = n => n.toFixed(1);
  ctx.placeLeaf(layer, rnd, { W: 230, nt: 9, bend: -.1, gap: .02 }, { x: 103, y: -3, h: 62, a: -148, vars: { sw: '2deg', t: '8s', dl: '-3s' } });
  ctx.placeLeaf(layer, rnd, { W: 200, nt: 8, bend: .1, gap: .02 }, { x: 105, y: 20, h: 50, a: -112, vars: { sw: '2.6deg', t: '6.5s', dl: '-1s' } });
  ctx.placeLeaf(layer, rnd, { W: 150, nt: 7, bend: .12, gap: .02 }, { x: -4, y: 60, h: 36, a: 58, vars: { sw: '2.2deg', t: '7.5s', dl: '-4s' } });
  let h = ''; for (let i = 0; i < 16; i++) h += `<i class="ff" style="left:${f1(2 + rnd() * 94)}%;top:${f1(8 + rnd() * 56)}%;--dx:${f1((rnd() - .5) * 10)}vw;--dy:${f1((rnd() - .5) * 10)}vh;--t:${f1(8 + rnd() * 10)}s;--dl:${f1(-rnd() * 18)}s;--o:${(.5 + rnd() * .5).toFixed(2)}"></i>`;
  layer.insertAdjacentHTML('beforeend', h);
});
