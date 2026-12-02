/* Đo chất lượng ngay trong trình duyệt: cùng thuật toán với scripts/scan.js của skill, cộng đo khung hình khi cuộn. */
(function () {
  const SKIP = '#loader,#stairs,script,style,.cur,.deco,.nav,.bk,[hidden],.mbar,.skip,.marq,.odo,[data-scroll-x],.ls-box-tag'; // [data-scroll-x]: hàng vuốt ngang, thẻ ló ra là cố ý
  window.__lsScan = function () {
    const W = innerWidth, H = innerHeight, out = [], items = [];
    const effOpacity = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (!n.nodeValue.trim()) continue;
      const el = n.parentElement; if (el.closest(SKIP)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      // chữ tách trong mặt nạ .ch: chỉ tính phần đang lộ ra (ký tự chờ trồi lên không phải lỗi)
      const mask = el.parentElement && el.parentElement.classList.contains('ch') ? el.parentElement.getBoundingClientRect() : null;
      for (let b of r.getClientRects()) {
        if (mask) { const l = Math.max(b.left, mask.left), t = Math.max(b.top, mask.top), rr = Math.min(b.right, mask.right), bt = Math.min(b.bottom, mask.bottom); b = { left: l, top: t, right: rr, bottom: bt, width: rr - l, height: bt - t }; }
        if (b.width < 2 || b.height < 2 || b.bottom < 0 || b.top > H || b.right < 0 || b.left > W) continue;
        if (effOpacity(el) < 0.15) continue;
        const ch = el.closest('[data-chapter]');
        items.push({ el, b, t: n.nodeValue.trim().slice(0, 24), c: ch ? ch.dataset.chapter : null });
      }
    }
    const shrink = b => ({ l: b.left + 1, r: b.right - 1, t: b.top + b.height * 0.18, bt: b.bottom - b.height * 0.18 });
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const A = items[i], B = items[j];
      if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const a = shrink(A.b), b = shrink(B.b), ix = Math.min(a.r, b.r) - Math.max(a.l, b.l), iy = Math.min(a.bt, b.bt) - Math.max(a.t, b.t);
      // vệt ≤ 3px là ký tự đang trồi lên giữa hiệu ứng, không phải chữ đè
      if (ix > 3 && iy > 3) out.push({ chapter: A.c, kind: 'overlap', detail: `"${A.t}" × "${B.t}" (${Math.round(ix)}×${Math.round(iy)})` });
    }
    for (const it of items) {
      for (let e = it.el.parentElement; e && e !== document.body; e = e.parentElement) {
        if (e.matches('.ch,.col,.pin,section,main')) continue;
        const cs = getComputedStyle(e);
        if (cs.overflow === 'visible' && cs.overflowX === 'visible' && cs.overflowY === 'visible' && cs.clipPath === 'none') continue;
        const c = e.getBoundingClientRect();
        if (it.b.left < c.left - 1 || it.b.right > c.right + 1 || it.b.top < c.top - 1 || it.b.bottom > c.bottom + 1) { out.push({ chapter: it.c, kind: 'clip', detail: `"${it.t}" bị cắt bởi <${e.tagName.toLowerCase()} class="${e.className}">` }); break; }
      }
      if (it.b.right > W + 1 || it.b.left < -1) out.push({ chapter: it.c, kind: 'overflow', detail: `"${it.t}" tràn ngang (${Math.round(it.b.left)}..${Math.round(it.b.right)})` });
    }
    if (document.documentElement.scrollWidth > W + 1) out.push({ chapter: null, kind: 'overflow', detail: `Trang rộng ${document.documentElement.scrollWidth}px > ${W}px` });
    const seen = new Set(); return out.filter(x => { const k = x.kind + x.detail; return !seen.has(k) && seen.add(k); });
  };

  // cuộn từng bước tới cuối trang, đo khoảng cách giữa các khung hình
  // maxMs: máy yếu vẫn trả số đo từ phần đã cuộn được, thay vì không có kết quả
  window.__lsPerf = function ({ steps = 240, maxMs = 8000 } = {}) {
    return new Promise(resolve => {
      const total = document.documentElement.scrollHeight - innerHeight, dt = [];
      let i = 0, last = performance.now(); const t0 = last;
      scrollTo(0, 0);
      (function tick(t) {
        dt.push(t - last); last = t;
        if (i++ >= steps || t - t0 > maxMs) {
          const s = dt.slice(1).sort((a, b) => a - b), mean = s.reduce((a, b) => a + b, 0) / s.length;
          return resolve({ fps: +(1000 / mean).toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), jank: s.filter(x => x > 25).length });
        }
        const y = total * i / steps; window.LS && LS.ctx.lenis ? LS.ctx.lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
        requestAnimationFrame(tick);
      })(last);
    });
  };
})();
