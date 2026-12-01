// Đo khung hình khi cuộn hết trang bằng con lăn chuột (đi qua Lenis), có thể tắt từng lớp để tìm thủ phạm.
// node perf.js [base|novs|nodeco|nopre|all] [--url http://127.0.0.1:8765/] [--steps 240]
// Đạt: all.fps ≥ 55 và all.p95 ≤ 20 (ms). Chạy trên máy có GPU thật: số đo headless phần mềm không có ý nghĩa.
const { arg, positional, launch } = require('./_pw');

const VARIANTS = {
  base: '',
  // chặn ghi biến CSS lên <html> mỗi khung hình
  novs: `{const st=document.documentElement.style,set=CSSStyleDeclaration.prototype.setProperty;st.setProperty=function(n,v,p){if(n.startsWith('--'))return;return set.call(this,n,v,p);};}`,
  // ẩn các lớp trang trí
  nodeco: `{const s=document.createElement('style');s.textContent='.deco,[data-material]{display:none!important}.paper::before{display:none!important}';document.head.appendChild(s);}`,
  // tắt các lớp mờ và hoà trộn lớn
  nopre: `{const s=document.createElement('style');s.textContent='*{filter:none!important;mix-blend-mode:normal!important}';document.head.appendChild(s);}`,
};

(async () => {
  const [variant = 'base'] = positional();
  const url = arg('url', 'http://127.0.0.1:8765/');
  const steps = +arg('steps', 240);
  const gpu = ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])];
  const b = await launch(gpu);
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.25 });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  const renderer = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; });
  const code = variant === 'all' ? VARIANTS.novs + VARIANTS.nodeco + VARIANTS.nopre : VARIANTS[variant];
  if (code) await p.evaluate(code);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Performance.enable');
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  const m0 = await metrics();
  await p.evaluate(() => {
    window.__f = [];
    const sec = [...document.querySelectorAll('main>section,[data-chapter]')];
    (function loop(t) { let a = 'top'; for (const s of sec) if (s.getBoundingClientRect().top <= innerHeight * .5) a = s.id || s.dataset.chapter; __f.push([t, a]); requestAnimationFrame(loop); })(performance.now());
  });
  await p.mouse.move(700, 450);
  for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, 115); await p.waitForTimeout(45); }
  await p.waitForTimeout(1200);
  const m1 = await metrics();
  const f = await p.evaluate(() => window.__f);
  const d = [], by = {};
  for (let i = 1; i < f.length; i++) { const dt = f[i][0] - f[i - 1][0]; d.push(dt); (by[f[i][1]] ||= []).push(dt); }
  const st = a => { const s = [...a].sort((x, y) => x - y), q = k => s[Math.min(s.length - 1, Math.floor(s.length * k))]; return { n: s.length, fps: +(1000 / (a.reduce((x, y) => x + y, 0) / a.length)).toFixed(1), p50: +q(.5).toFixed(1), p95: +q(.95).toFixed(1), jank: a.filter(x => x > 25).length }; };
  const dm = k => +((m1[k] - m0[k]) * 1000).toFixed(0);
  console.log(JSON.stringify({ variant, gpu: renderer.slice(0, 60), all: st(d), ms: { style: dm('RecalcStyleDuration'), layout: dm('LayoutDuration'), script: dm('ScriptDuration') }, per: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, st(v)])) }));
  await b.close();
})();
