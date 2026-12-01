/* Chế độ build: trang cha (màn Build) gửi postMessage để gắn chương và hiện từng lớp. Chỉ nạp khi build_mode=True. */
(function () {
  const ORDER = ['layout', 'material', 'type', 'media', 'motion'];
  const css = document.createElement('style');
  css.textContent = `html.ls-build [data-chapter]:not(.ls-done) [data-layer]:not(.ls-on){opacity:0!important;transition:none}
html.ls-build [data-chapter] [data-layer].ls-on{transition:opacity .5s cubic-bezier(.22,1,.36,1)}
html.ls-build [data-box]{outline:1.5px dashed #22D3EE;outline-offset:-1.5px;position:relative}
html.ls-build [data-box]::after{content:attr(data-box);position:absolute;left:6px;top:6px;z-index:99;font:600 11px/1.4 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#0B1120;background:#22D3EE;padding:2px 6px;border-radius:4px;pointer-events:none}
html.ls-build [data-chapter].ls-done [data-box]{outline:0}html.ls-build [data-chapter].ls-done [data-box]::after{display:none}`;
  document.head.appendChild(css);
  document.documentElement.classList.add('ls-build');
  const post = m => parent !== window && parent.postMessage(m, '*');
  addEventListener('error', e => post({ type: 'ls:error', message: String(e.message || e.error) }));
  addEventListener('ls:error', e => post({ type: 'ls:error', message: e.detail }));

  function reveal(id, layer) {
    const ch = document.querySelector(`[data-chapter="${id}"]`); if (!ch) return;
    const upto = ORDER.indexOf(layer);
    ORDER.forEach((l, i) => { if (i <= upto) ch.querySelectorAll(`[data-layer="${l}"]`).forEach(x => x.classList.add('ls-on')); });
    if (upto === ORDER.length - 1) ch.classList.add('ls-done');
  }

  addEventListener('message', e => {
    const m = e.data || {};
    try {
      if (m.type === 'ls:append') {
        const host = document.getElementById('chapters'), t = document.createElement('template'); t.innerHTML = m.html.trim();
        const el = t.content.firstElementChild, old = el && document.querySelector(`[data-chapter="${el.dataset.chapter}"]`);
        old ? old.replaceWith(el) : host.appendChild(el);
        // script trong chương gắn bằng innerHTML không chạy: tạo lại để trình duyệt thực thi
        el.querySelectorAll('script').forEach(s => { if (s.type && !/^(module|text\/javascript)$/.test(s.type)) return; const n = document.createElement('script'); if (s.type) n.type = s.type; n.textContent = s.textContent; s.replaceWith(n); });
        LS.mount(el);
        if (m.scroll) el.scrollIntoView({ block: 'start' });
      } else if (m.type === 'ls:reveal') reveal(m.chapter, m.layer);
      else if (m.type === 'ls:build') {
        document.documentElement.classList.toggle('ls-build', !!m.on);
        if (!m.on) document.querySelectorAll('[data-chapter]').forEach(c => c.classList.add('ls-done'));
      } else if (m.type === 'ls:slot') LS.setSlot(m.slot, m.url);
    } catch (err) { post({ type: 'ls:error', message: String(err.message || err) }); }
  });
  const ready = () => post({ type: 'ls:ready' });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', ready) : ready();
})();
