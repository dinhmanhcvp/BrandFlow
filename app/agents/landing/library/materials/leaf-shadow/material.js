LS.material('leaf-shadow', (layer, ctx) => {
  layer.innerHTML = [[56, 8], [67, 12], [81, 6]].map(([x, w], i) => `<i class="ray" style="left:${x}vw;width:${w}vw;animation-delay:${-i * 3.5}s"></i>`).join('');
  const rnd = ctx.seededRandom(7919);
  ctx.placeLeaf(layer, rnd, { W: 190, nt: 10, bend: .12, gap: .03 }, { x: -3, y: -8, h: 92, a: 142, vars: { sw: '2.2deg', t: '9s', dl: '-2s', bl: '3.5px' } });
  ctx.placeLeaf(layer, rnd, { W: 170, nt: 8, bend: -.1, gap: .03 }, { x: -5, y: 40, h: 60, a: 112, vars: { sw: '2.8deg', t: '7.5s', dl: '-5s', bl: '2.5px' } });
  ctx.placeLeaf(layer, rnd, { W: 190, nt: 10, bend: .08, gap: .03 }, { x: 102, y: 106, h: 80, a: -36, vars: { sw: '1.8deg', t: '10s', dl: '-1s', bl: '3px' } });
});
