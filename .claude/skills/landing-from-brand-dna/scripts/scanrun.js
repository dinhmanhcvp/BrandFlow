// Quét chữ đè / chữ bị lẹm / tràn ngang ở mọi chương, 5 vị trí cuộn mỗi chương.
// node scanrun.js <W> <H> [--url http://127.0.0.1:8765/]
// Đạt: chỉ còn các báo cáo đã biết (ký tự đang ẩn chờ trồi lên; thẻ carousel ló ra trên điện thoại).
const fs = require('fs');
const { arg, positional, launch } = require('./_pw');

(async () => {
  const [W, H] = positional().map(Number);
  const url = arg('url', 'http://127.0.0.1:8765/');
  const b = await launch(['--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: W < 821, hasTouch: W < 821 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(5500);
  await p.addScriptTag({ content: fs.readFileSync(__dirname + '/scan.js', 'utf8') });
  const ids = await p.evaluate(() => [...document.querySelectorAll('main>section,[data-chapter]')].map(s => s.id).filter(Boolean));
  const res = {};
  for (const id of ids) {
    for (const f of [0, .25, .5, .75, 1]) {
      await p.evaluate(([id, f]) => { const s = document.getElementById(id); scrollTo(0, s.offsetTop + Math.max(0, s.offsetHeight - innerHeight) * f); }, [id, f]);
      await p.waitForTimeout(800);
      const r = await p.evaluate(() => __scan());
      if (r.length) res[`${id}@${f}`] = r;
    }
  }
  const hx = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1 ? 'H-OVERFLOW ' + document.documentElement.scrollWidth : 'no h-overflow');
  console.log(JSON.stringify({ size: `${W}x${H}`, hx, errs, issues: res }, null, 1));
  await b.close();
})();
