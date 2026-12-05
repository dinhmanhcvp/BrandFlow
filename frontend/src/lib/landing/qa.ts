import type { QaIssue, QaReport } from './types';

export const QA_SIZES: [number, number][] = [[1440, 900], [658, 682], [390, 844]];

type ProbeWin = Window & { __lsScan?: () => QaIssue[]; __lsPerf?: (o: { steps: number }) => Promise<{ fps: number; p95: number }>; __lsErrors?: string[]; LS?: { ctx: { lenis: { resize(): void; scrollTo(y: number, o: object): void } | null } } };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
// thu lỗi JS ngay từ script đầu tiên của trang
const CAPTURE = "<script>window.__lsErrors=[];addEventListener('error',function(e){__lsErrors.push(String(e.message||e.error))});</script>";

/** Nạp trang vào một iframe gần như trong suốt ở đúng cỡ màn, quét từng chương, đo khung hình. */
async function runOne(html: string, [w, h]: [number, number], perfSteps: number): Promise<QaReport> {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
  f.setAttribute('aria-hidden', 'true');
  f.tabIndex = -1;
  Object.assign(f.style, { position: 'fixed', left: '0', top: '0', width: `${w}px`, height: `${h}px`, opacity: '0.01', pointerEvents: 'none', zIndex: '2147483647', border: '0' }); // nằm trên cùng: khung bị che thì trình duyệt hạ nhịp vẽ
  const loaded = new Promise(r => f.addEventListener('load', r, { once: true }));
  f.srcdoc = html.replace(/<head>/i, `<head>${CAPTURE}`);
  document.body.appendChild(f);
  try {
    await Promise.race([loaded, wait(15000)]);
    const win = f.contentWindow as ProbeWin, doc = f.contentDocument!;
    // chờ màn chờ và chuyển cảnh bậc thang của trang tắt (tối đa 4 giây)
    for (let i = 0; i < 40 && doc.getElementById('loader') && win.getComputedStyle(doc.getElementById('loader')!).display !== 'none'; i++) await wait(100);
    // chờ hiệu ứng chữ mở đầu chạy xong (tối đa 1,4s + so le): quét sớm sẽ bắt nhầm chữ đang trồi lên là chữ đè
    await wait(1800);
    const issues: QaIssue[] = [];
    const scrollTo = (y: number) => { const l = win.LS?.ctx.lenis; if (l) { l.resize(); l.scrollTo(y, { immediate: true, force: true }); } else win.scrollTo(0, y); };
    for (const ch of [...doc.querySelectorAll<HTMLElement>('[data-chapter]')]) {
      const span = Math.max(0, ch.offsetHeight - h);
      for (const k of span ? [0.1, 0.6] : [0]) { // chương ghim cuộn: xem hai thời điểm
        scrollTo(ch.offsetTop + span * k);
        await wait(350);
        issues.push(...(win.__lsScan?.() ?? []));
      }
    }
    const perf = win.__lsPerf ? await Promise.race([win.__lsPerf({ steps: perfSteps }), wait(10000).then(() => null)]) : null;
    issues.push(...(win.__lsErrors ?? []).map(m => ({ chapter: null, kind: 'js_error' as const, detail: m })));
    const seen = new Set<string>();
    return { size: `${w}x${h}`, issues: issues.filter(i => { const k = `${i.chapter}|${i.kind}|${i.detail}`; return !seen.has(k) && !!seen.add(k); }), fps: perf?.fps ?? null, p95_ms: perf?.p95 ?? null };
  } finally {
    f.remove();
  }
}

export async function runQa(html: string, opts: { sizes?: [number, number][]; perfSteps?: number; onProgress?: (done: number, total: number) => void } = {}): Promise<QaReport[]> {
  const sizes = opts.sizes ?? QA_SIZES, out: QaReport[] = [];
  for (const s of sizes) { out.push(await runOne(html, s, opts.perfSteps ?? 120)); opts.onProgress?.(out.length, sizes.length); }
  return out;
}

/** Chương có lỗi cần làm lại (khung hình chỉ để tham khảo, lỗi JS không gắn được vào chương thì không tự làm lại). */
export function failingChapters(reports: QaReport[]): Record<string, QaIssue[]> {
  const by: Record<string, QaIssue[]> = {};
  for (const r of reports) for (const i of r.issues) if (i.chapter && i.kind !== 'fps') (by[i.chapter] ??= []).push({ ...i, detail: `${r.size}: ${i.detail}` });
  return by;
}
