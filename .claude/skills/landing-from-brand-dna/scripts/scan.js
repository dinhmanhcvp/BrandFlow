// Text overlap + clipping scanner. Paste into page; call await __scanAll()
window.__scan = function () {
  const W = innerWidth, H = innerHeight, out = [];
  const effOpacity = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const items = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = tw.nextNode())) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (el.closest('#loader,#stairs,script,style,.marq,.cur,.deco,.odo,.nav,.bk,[hidden],.mbar,.skip')) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) {
      if (b.width < 2 || b.height < 2) continue;
      if (b.bottom < 0 || b.top > H || b.right < 0 || b.left > W) continue;
      if (effOpacity(el) < 0.15) continue;
      items.push({ el, b, t: n.nodeValue.trim().slice(0, 24) });
    }
  }
  // overlaps between unrelated text boxes (shrink boxes a bit: line boxes include leading)
  const shrink = b => ({ l: b.left + 1, r: b.right - 1, t: b.top + b.height * 0.18, bt: b.bottom - b.height * 0.18 });
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const A = items[i], B = items[j];
    if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
    const a = shrink(A.b), b = shrink(B.b);
    const ix = Math.min(a.r, b.r) - Math.max(a.l, b.l), iy = Math.min(a.bt, b.bt) - Math.max(a.t, b.t);
    if (ix > 2 && iy > 2) out.push(`OVERLAP "${A.t}" × "${B.t}" (${Math.round(ix)}×${Math.round(iy)})`);
  }
  // clipped by an overflow ancestor (ignore intentional .ch masks, odometer columns, pins/sections)
  for (const it of items) {
    for (let e = it.el.parentElement; e && e !== document.body; e = e.parentElement) {
      if (e.matches('.ch,.col,.pin,section,main,.g-ph,.sp-bot')) continue;
      const cs = getComputedStyle(e);
      if (cs.overflow === 'visible' && cs.overflowX === 'visible' && cs.overflowY === 'visible' && cs.clipPath === 'none') continue;
      const c = e.getBoundingClientRect();
      if (it.b.left < c.left - 1 || it.b.right > c.right + 1 || it.b.top < c.top - 1 || it.b.bottom > c.bottom + 1) { out.push(`CLIP "${it.t}" by <${e.tagName.toLowerCase()} class="${e.className}">`); break; }
    }
    if (it.b.right > W + 1 || it.b.left < -1) out.push(`OFFSCREEN-X "${it.t}" (${Math.round(it.b.left)}..${Math.round(it.b.right)})`);
  }
  return [...new Set(out)];
};
window.__scanAll = async function () {
  const res = {};
  const secs = ['hero', 'gens', 'split', 'band', 'tray', 'end'];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (const id of secs) {
    const s = document.getElementById(id), top = s.offsetTop, span = Math.max(1, s.offsetHeight - innerHeight);
    for (const f of [0, 0.25, 0.5, 0.75, 1]) {
      window.scrollTo(0, top + span * f); await wait(900);
      const r = __scan(); if (r.length) res[`${id}@${f}`] = r;
    }
  }
  window.scrollTo(0, 0);
  return { size: innerWidth + 'x' + innerHeight, issues: res };
};
'scanner ready';
