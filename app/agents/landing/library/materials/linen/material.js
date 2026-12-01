LS.material('linen', (layer, ctx) => {
  const rnd = ctx.seededRandom(6060), cs = getComputedStyle(document.documentElement), acc = cs.getPropertyValue('--c-accent').trim() || '#4A5D23';
  const real = [acc, acc, 'rgba(232,242,196,.5)'];
  ctx.placeLeaf(layer, rnd, { W: 240, nt: 5, bend: .1, real }, { x: 103, y: 26, h: 44, a: -126 });
  ctx.placeLeaf(layer, rnd, { W: 220, nt: 4, bend: -.08, real }, { x: -3, y: 92, h: 30, a: 50 });
});
