// Chụp trang ở nhiều vị trí cuộn bằng Chrome headless, để soát bằng mắt hoặc ghép trước/sau.
// node shoot.js <W> <H> <thư mục ra> '<json [[id, tỉ lệ cuộn 0..1], ...]>' [--url http://127.0.0.1:8765/]
const { arg, positional, launch } = require('./_pw');

(async () => {
  const [W, H, out, list] = positional();
  const url = arg('url', 'http://127.0.0.1:8765/');
  const b = await launch(['--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  const mobile = +W < 821;
  const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  const errs = [];
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(5500);
  for (const [id, f] of JSON.parse(list)) {
    await p.evaluate(([id, f]) => { const s = document.getElementById(id); scrollTo(0, s.getBoundingClientRect().top + scrollY + (s.offsetHeight - innerHeight) * f); }, [id, f]);
    await p.waitForTimeout(1700);
    await p.screenshot({ path: `${out}/${id}-${f}.jpg`, type: 'jpeg', quality: 82 });
  }
  console.log(errs.length ? errs.join('\n') : 'no errors');
  await b.close();
})();
