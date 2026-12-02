/* Runtime chung (window.LS): cuộn mượt, tách chữ, mép chương, ô ảnh, phiếu giữ chỗ, màn chờ.
   Script thường đặt inline: định nghĩa LS ngay, việc cần GSAP/Lenis (nạp defer) chờ tới DOMContentLoaded. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cfg = window.LS_CONFIG || {};
  const registry = {}, materials = {}, slots = {}, mounted = new WeakSet();
  let lenis = null, picked = [], started = false, refreshT = 0;

  // ngẫu nhiên có hạt cố định: lần tải nào cũng ra cùng một hình
  // hạt mặc định theo thương hiệu (cfg.seed): hai brand trùng gen vẫn ra hoạ tiết khác nhau
  const seededRandom = (seed = cfg.seed || 1) => { let s = (seed % 2147483647 + 2147483647) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };

  function split(root) {
    $$('[data-split]', root).forEach(el => {
      if (el.dataset.splitDone) return; el.dataset.splitDone = 1;
      el.innerHTML = el.textContent.split(' ').map(w => `<span class="wd">${[...w].map(c => `<span class="ch"><span>${c}</span></span>`).join('')}</span>`).join(' ');
    });
  }
  const chars = (root, sel = '') => $$(`${sel} [data-split] .ch>span`.trim(), root);

  // mép giấy rách: hạt theo id chương để không đổi hình giữa các lần tải
  function torn(root) {
    $$('.torn', root).forEach((el, k) => {
      const rnd = seededRandom(7919 + k * 101 + (+root.dataset.chapter || 0) * 13), W = 1600, H = 24;
      const edge = (base, amp, step) => { let y = base, d = `M0 ${H} L0 ${base} `; for (let x = 0; x <= W; x += step) { y += (rnd() - .5) * amp; y = Math.max(1.5, Math.min(H - 3, y * .94 + base * .06)); d += `L${x} ${y.toFixed(1)} `; } return d + `L${W} ${H} Z`; };
      const c = el.dataset.c || getComputedStyle(el.parentElement).backgroundColor, f = el.dataset.f || c;
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${edge(9, 3.4, 3)}" fill="${f}" opacity=".9"/><path d="${edge(12, 2.6, 4)}" fill="${c}"/></svg>`;
    });
    // bậc thang: mép chương đi lên theo 9 bậc
    $$('.stair', root).forEach(el => { const n = 9, pts = ['0% 100%']; for (let i = 0; i < n; i++) { const y = (100 - (i + 1) / n * 100).toFixed(2); pts.push(`${(i / n * 100).toFixed(2)}% ${y}%`, `${((i + 1) / n * 100).toFixed(2)}% ${y}%`); } pts.push('100% 100%'); el.style.clipPath = `polygon(${pts.join(',')})`; });
  }

  // chữ đổi như mực thấm: mờ đi rồi hiện chữ mới (không nhảy ký tự loạn)
  function ink(el, text, dur = .9) {
    if (!el) return; if (!window.gsap || reduce) { el.textContent = text; return; }
    gsap.killTweensOf(el);
    gsap.to(el, { opacity: 0, y: 6, duration: .35, ease: 'power1.in', onComplete() { el.textContent = text; gsap.to(el, { opacity: 1, y: 0, duration: dur, ease: 'power2.out' }); } });
  }

  // lá chuối: gân giữa cong rũ, mép rách dọc theo gân phụ. Trả svg (gốc cuống ở fx, fy tính theo tỉ lệ khung)
  function leaf(rnd, { L = 1000, W, nt, bend, gap = .006, fill = 'currentColor', real = null }) {
    const f1 = n => n.toFixed(1), P = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
    const mid = t => [bend * L * t * t, -L * t], nrm = t => { const tx = 2 * bend * L * t, m = Math.hypot(tx, L); return [L / m, tx / m]; };
    const half = t => W * Math.pow(Math.sin(Math.PI * Math.min(t, 1)), .62);
    const edge = (t, s) => { const m = mid(t), n = nrm(t), h = half(t) * s; return [m[0] + n[0] * h, m[1] + n[1] * h]; };
    const side = s => { const tr = [...Array(nt)].map(() => .14 + rnd() * .78).sort((a, b) => a - b), pts = []; let k = 0;
      for (let i = 0; i <= 72; i++) { const t = i / 72;
        while (k < tr.length && tr[k] <= t) { const tv = tr[k++], a = edge(tv, s), b = mid(Math.max(0, tv - .05)), d = .3 + rnd() * .66; pts.push(a, [a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d], edge(tv + gap, s)); }
        pts.push(edge(t, s)); }
      return pts; };
    const o = P(side(1).concat(side(-1).reverse())) + 'Z', x0 = Math.min(-W * 1.15, bend * L - W * 1.15), y0 = -L * 1.02, x1 = Math.max(W * 1.15, bend * L + W * 1.15), y1 = L * .14;
    const stem = `<path d="M0 0L0 ${f1(L * .13)}" stroke="${real ? real[0] : fill}" stroke-width="${f1(W * .09)}" stroke-linecap="round"/>`;
    let body = `<path d="${o}" fill="${real ? real[1] : fill}"/>`;
    if (real) body += `<path d="${P([...Array(31)].map((_, i) => mid(i / 30)))}" fill="none" stroke="${real[2]}" stroke-width="${f1(W * .05)}" stroke-linecap="round"/>`;
    return { svg: `<svg class="lf" viewBox="${f1(x0)} ${f1(y0)} ${f1(x1 - x0)} ${f1(y1 - y0)}">${stem}${body}</svg>`, fx: -x0 / (x1 - x0), fy: -y0 / (y1 - y0) };
  }
  // đặt lá vào lớp: gốc cuống ở (x%, y%), cao h% khung, nghiêng a độ
  function placeLeaf(layer, rnd, opts, { x, y, h, a, vars = {} }) {
    const { svg, fx, fy } = leaf(rnd, opts), t = document.createElement('template'); t.innerHTML = svg; const s = t.content.firstChild;
    Object.assign(s.style, { left: x + '%', top: y + '%', height: h + '%', translate: `${(-fx * 100).toFixed(1)}% ${(-fy * 100).toFixed(1)}%`, transformOrigin: `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%` });
    s.style.setProperty('--a', a + 'deg'); for (const k in vars) s.style.setProperty('--' + k, vars[k]);
    layer.appendChild(s); return s;
  }

  function applySlots(root) { $$('img[data-slot]', root).forEach(img => { const u = slots[img.dataset.slot]; if (u && img.src !== u) { img.removeAttribute('srcset'); img.src = u; } }); }
  function setSlot(slot, url) { slots[slot] = url; applySlots(document); }

  function magnet(root) {
    if (!window.gsap || reduce) return;
    $$('.btn,.ncta', root).forEach(b => {
      if (b.dataset.mag) return; b.dataset.mag = 1;
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .4 }); });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,.35)' }));
    });
  }

  function bindLinks(root) {
    $$('[data-book]', root).forEach(a => { if (!a.dataset.bound) { a.dataset.bound = 1; a.addEventListener('click', booking.open); } });
    $$('[data-to]', root).forEach(a => { if (a.dataset.bound) return; a.dataset.bound = 1; a.addEventListener('click', e => { e.preventDefault(); const t = $(a.dataset.to); if (!t) return; lenis ? lenis.scrollTo(t, { duration: 1.8, easing: x => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView({ behavior: 'smooth' }); }); });
  }

  function refresh() { clearTimeout(refreshT); refreshT = setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 120); }

  // khởi tạo một chương: tách chữ, mép, ảnh, rồi hiệu ứng riêng của section
  function mount(el) {
    if (!el || mounted.has(el)) return; mounted.add(el);
    split(el); torn(el); applySlots(el); bindLinks(el); magnet(el);
    const fn = registry[el.dataset.section];
    if (fn) { el.dataset.fx = 1; try { fn(el, ctx); } catch (err) { console.error(err); window.dispatchEvent(new CustomEvent('ls:error', { detail: String(err && err.message || err) })); } }
    applyMaterial(el);
    refresh();
  }

  // chất liệu: một lớp nền riêng (.m-layer) trong khung ghim nếu có; hoạt ảnh dừng khi chương khuất
  function applyMaterial(el) {
    const fn = materials[el.dataset.material]; if (!fn || el.querySelector('.m-layer')) return;
    const host = el.querySelector('[data-mat-host]') || el.querySelector('.pin') || el, layer = document.createElement('div');
    layer.className = `m-layer m-${el.dataset.material} deco`; layer.dataset.layer = 'material'; layer.setAttribute('aria-hidden', 'true');
    host.prepend(layer);
    try { fn(layer, ctx, el); } catch (err) { console.error(err); window.dispatchEvent(new CustomEvent('ls:error', { detail: String(err && err.message || err) })); }
    if (window.ScrollTrigger) ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: s => layer.classList.toggle('off', !s.isActive) });
  }
  function material(name, fn) { materials[name] = fn; $$(`[data-material="${name}"]`).forEach(el => { if (mounted.has(el)) applyMaterial(el); }); }
  function register(type, fn) { registry[type] = fn; $$(`[data-section="${type}"]`).forEach(el => { if (mounted.has(el) && !el.dataset.fx) { el.dataset.fx = 1; fn(el, ctx); } }); }

  /* ── phiếu giữ chỗ (bản xem trước, không gửi đi đâu) ── */
  const booking = {
    open(e) {
      e && e.preventDefault && e.preventDefault();
      const bk = $('#book'), back = $('#bkBack'); if (!bk) return;
      booking.last = document.activeElement; bk.hidden = back.hidden = false;
      $('#bkPicked').textContent = picked.length ? `${picked.length} lựa chọn: ${picked.join(', ')}.` : 'Chưa chọn gì. Chúng tôi sẽ gợi ý khi gọi lại.';
      requestAnimationFrame(() => { bk.classList.add('open'); back.classList.add('open'); });
      lenis && lenis.stop(); setTimeout(() => { const i = bk.querySelector('input'); i && i.focus({ preventScroll: true }); }, 500);
    },
    close() {
      const bk = $('#book'), back = $('#bkBack'); if (!bk) return;
      bk.classList.remove('open'); back.classList.remove('open'); lenis && lenis.start();
      setTimeout(() => { bk.hidden = back.hidden = true; }, 800); booking.last && booking.last.focus({ preventScroll: true });
    },
    setPicked(names) { picked = [...names]; },
  };
  function initBooking() {
    const bk = $('#book'), form = $('#bkForm'); if (!bk) return;
    let n = 2; const pad = x => String(x).padStart(2, '0'), d = new Date(), date = $('#bkDate');
    date.min = date.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    $('#bkClose').onclick = booking.close; $('#bkBack').onclick = booking.close;
    $$('.step button', bk).forEach(b => b.onclick = () => { n = Math.max(1, Math.min(20, n + +b.dataset.d)); $('#bkN').textContent = n; });
    addEventListener('keydown', e => {
      if (!bk.classList.contains('open')) return;
      if (e.key === 'Escape') return booking.close();
      if (e.key !== 'Tab') return; // giữ focus trong phiếu
      const f = $$('button,input,textarea,a[href]', bk).filter(x => !x.closest('[hidden]') && x.offsetParent !== null); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(form), name = (fd.get('name') || '').trim(), phone = (fd.get('phone') || '').replace(/[\s.]/g, ''), day = fd.get('date'), time = fd.get('time');
      const err = !name ? 'Bạn cho chúng tôi xin tên để gọi cho đúng nhé.' : !/^0\d{9,10}$/.test(phone) ? 'Số điện thoại hình như chưa đúng, bạn xem lại giúp nhé.' : !day ? 'Bạn chọn ngày giúp nhé.' : !time ? 'Bạn chọn giờ giúp nhé.' : '';
      $('#bkErr').textContent = err; if (err) return;
      const [, mo, dd] = day.split('-'); form.hidden = true; $('#bkDone').hidden = false; $('#dName').textContent = name;
      $('#dMsg').textContent = `Đã ghi: ${n} người, ${time} ngày ${dd}/${mo}.` + (picked.length ? ` Kèm ${picked.length} lựa chọn.` : '') + ' Chúng tôi sẽ gọi lại cho bạn trước giờ hẹn.';
      window.gsap && gsap.fromTo('#stamp', { scale: 2.2, opacity: 0, rotate: -20 }, { scale: 1, opacity: .85, rotate: -8, duration: .55, ease: 'back.out(2.2)' });
    });
    const mbar = $('#mbar');
    if (mbar) new MutationObserver(() => mbar.style.visibility = bk.classList.contains('open') ? 'hidden' : '').observe(bk, { attributes: true, attributeFilter: ['class'] });
  }

  function initScroll() {
    if (!window.gsap) return;
    gsap.registerPlugin(ScrollTrigger);
    const nav = $('.nav'), mbar = $('#mbar');
    const onScroll = dir => { const y = scrollY; nav && nav.classList.toggle('hide', dir > 0 && y > innerHeight * .5); nav && nav.classList.toggle('solid', y > innerHeight * .5); mbar && mbar.classList.toggle('show', y > innerHeight * .6); };
    if (!reduce && window.Lenis) {
      lenis = new Lenis({ lerp: cfg.motion === 'lively' ? .09 : cfg.motion === 'calm' ? .075 : .062, wheelMultiplier: .85 });
      lenis.on('scroll', e => { ScrollTrigger.update(); onScroll(e.direction); });
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    } else { let ly = 0; addEventListener('scroll', () => { onScroll(scrollY > ly ? 1 : -1); ly = scrollY; }); }
  }

  function initCursor() {
    const cur = $('#cur'), lbl = $('#curl'); if (!cur || !window.gsap || !matchMedia('(hover:hover)').matches) return;
    document.body.classList.add('ls-cur');
    const qx = gsap.quickTo(cur, 'x', { duration: .3, ease: 'power3' }), qy = gsap.quickTo(cur, 'y', { duration: .3, ease: 'power3' });
    addEventListener('pointermove', e => { qx(e.clientX); qy(e.clientY); const h = e.target.closest && e.target.closest('[data-cur]'); cur.classList.toggle('big', !!h); lbl.textContent = h ? h.dataset.cur : ''; });
  }

  // màn chờ → bậc thang → vào trang; tối đa 2,5 giây kể cả khi CDN chậm
  function intro() {
    const loader = $('#loader'), stairs = $('#stairs');
    if (!loader || cfg.build || !window.gsap) { loader && (loader.style.display = 'none'); return; }
    lenis && lenis.stop();
    const R = 7, C = 12; for (let i = 0; i < R * C; i++) stairs.appendChild(document.createElement('i'));
    const cells = $$('i', stairs), L = { v: 0 }, num = $('#lnum'), bar = $('#lbar');
    const ready = Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]);
    const go = () => {
      scrollTo(0, 0); ScrollTrigger.refresh();
      const st = (i, k) => { const r = Math.floor(i / C), c = i % C; return (c + (R - 1 - r)) * k; };
      gsap.timeline()
        .to(cells, { scaleY: 1, duration: .5, ease: 'power3.inOut', stagger: i => st(i, .035) })
        .set(loader, { display: 'none' })
        .to(cells, { scaleY: 0, transformOrigin: '50% 0%', duration: .5, ease: 'power3.inOut', stagger: i => st(i, .03) })
        .add(() => { lenis && lenis.start(); window.dispatchEvent(new Event('ls:intro')); });
    };
    gsap.to(L, { v: 100, duration: reduce ? .2 : 2.2, ease: 'power2.inOut', onUpdate() { num.textContent = String(Math.round(L.v)).padStart(3, '0'); bar.style.width = L.v + '%'; }, onComplete: () => ready.then(go) });
  }

  function start() {
    if (started) return; started = true;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    initScroll(); initCursor(); initBooking(); bindLinks(document); magnet(document);
    $$('[data-chapter]').forEach(mount);
    intro();
    addEventListener('load', refresh);
  }

  // nhịp chuyển động của gen motion cho GSAP (section dùng thay số viết cứng)
  const MOTION = { 'slow-caring': ['expo.out', 1.2], precise: ['power2.inOut', .6], playful: ['back.out(1.7)', .8], cinematic: ['power4.inOut', 1.4] };
  const [ease, dur] = MOTION[(cfg.genome || {}).motion] || MOTION['slow-caring'];
  const ctx = { $, $$, reduce, chars, seededRandom, ink, placeLeaf, get lenis() { return lenis; }, cfg, genome: cfg.genome || null, ease, dur };
  window.LS = { mount, register, material, setSlot, booking, seededRandom, chars, ctx, reduce };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
