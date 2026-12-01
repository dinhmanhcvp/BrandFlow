LS.material('wood-wall', (layer, ctx) => {
  const rnd = ctx.seededRandom(2828), f1 = n => n.toFixed(1); let h = '<div class="beam"></div>';
  for (let i = 0; i < 28; i++) h += `<i class="mote" style="left:${f1(40 + rnd() * 46)}%;top:${f1(6 + rnd() * 88)}%;--dx:${f1((rnd() - .5) * 8)}vw;--dy:${f1((rnd() - .3) * 12)}vh;--t:${f1(10 + rnd() * 12)}s;--dl:${f1(-rnd() * 22)}s;--o:${(.3 + rnd() * .6).toFixed(2)};--s:${f1(1.4 + rnd() * 2.4)}px"></i>`;
  layer.innerHTML = h;
});
