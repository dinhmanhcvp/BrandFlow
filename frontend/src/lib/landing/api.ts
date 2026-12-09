import type { BuildEvent, ChapterSpec, DecisionMap, DesignSystem, Direction, DnaBrief, ImagePlan, QaIssue, VisualGenome } from './types';

// Phiên demo với Bếp Nhà Mộc: phát lại một lần dựng đã ghi (app/agents/landing/fixtures.py chạy chính pipeline dựng trang),
// để buổi trình diễn thấy đủ các bước mà không phụ thuộc trợ lý hay mạng. Thương hiệu khác vẫn gọi trợ lý thật.
type DemoRun = { brief: DnaBrief; decisions: DecisionMap; genome: VisualGenome; directions: Direction[]; runs: Record<string, { image_plan: ImagePlan; events: BuildEvent[] }> };
let demoRun: Promise<DemoRun> | null = null;
const loadDemo = () => (demoRun ??= fetch('/demo/landing-bnm.json').then(r => { if (!r.ok) throw new Error(`Lỗi ${r.status}`); return r.json() as Promise<DemoRun>; }));
// chỉ tài khoản admin demo (đăng nhập demo) phát lại; token giả khác vẫn gọi API như thường
export const isAdminDemo = (): boolean => typeof window !== 'undefined' && localStorage.getItem('brandflow_token') === 'mock_admin_token';
export const isDemoReplay = (brandName?: string | null): boolean => isAdminDemo() && !!brandName?.includes('Nhà Mộc');
const pause = (ms: number, signal?: AbortSignal) => new Promise<void>((res, rej) => {
  if (signal?.aborted) return rej(new DOMException('Aborted', 'AbortError'));
  const id = setTimeout(res, ms);
  signal?.addEventListener('abort', () => { clearTimeout(id); rej(new DOMException('Aborted', 'AbortError')); }, { once: true });
});
// nhịp phát lại gần với một lần dựng thật: hệ thống thiết kế trước, rồi từng chương
const REPLAY_GAP: Record<string, number> = { stage: 700, decision: 160, chapter: 700, layer: 90, done: 400 };

export const apiBase = (): string => process.env.NEXT_PUBLIC_API_URL || 'https://brandflow-jfha.onrender.com';

export const authHeaders = (): HeadersInit => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('brandflow_token') : null;
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
};

async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${apiBase()}/api/v1/landing/${path}`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body) });
  if (!r.ok) {
    let detail = '';
    try { detail = (await r.json()).detail; } catch { /* thân lỗi không phải JSON */ }
    throw new Error(detail || `Lỗi ${r.status}`);
  }
  return r.json() as Promise<T>;
}

export const postBrief = async (dna: Record<string, unknown>) => {
  if (isDemoReplay((dna.brandDNA as { brand_name?: string } | null)?.brand_name)) { const d = await loadDemo(); await pause(2200); return { brief: d.brief, decisions: d.decisions, genome: d.genome }; }
  return post<{ brief: DnaBrief; decisions: DecisionMap; genome: VisualGenome | null }>('brief', { dna });
};
export const postDirections = async (brief: DnaBrief, decisions: DecisionMap, genome: VisualGenome | null) => {
  if (isDemoReplay(brief.brand_name)) { const d = await loadDemo(); await pause(2600); return d.directions; }
  return (await post<{ directions: Direction[] }>('directions', { brief, decisions, genome })).directions;
};
export const postImagePlan = async (brief: DnaBrief, direction: Direction) => {
  if (isDemoReplay(brief.brand_name)) { const d = await loadDemo(); await pause(1400); return d.runs[direction.id].image_plan; }
  return post<ImagePlan>('image-plan', { brief, direction });
};
export const postChapter = (brief: DnaBrief, system: DesignSystem, direction: Direction, chapter_id: string, issues: QaIssue[]) =>
  post<{ spec: ChapterSpec; html: string }>('chapter', { brief, system, direction, chapter_id, issues });
export const postAssemble = async (brief: DnaBrief, system: DesignSystem, chapters: ChapterSpec[]) => (await post<{ html: string }>('assemble', { brief, system, chapters })).html;

/** Tách các sự kiện `data: …` đã đủ dòng trống kết thúc; phần dở dang giữ lại làm carry cho lần đọc sau. */
export function parseSse(chunk: string, carry: string): { events: BuildEvent[]; carry: string } {
  const parts = (carry + chunk).split('\n\n');
  const rest = parts.pop() ?? '';
  const events = parts.flatMap(p => p.split('\n').filter(l => l.startsWith('data: ')).map(l => JSON.parse(l.slice(6)) as BuildEvent));
  return { events, carry: rest };
}

export async function* streamBuild(body: { brief: DnaBrief; decisions: DecisionMap; genome: VisualGenome | null; direction: Direction; image_slots: string[] }, signal?: AbortSignal): AsyncGenerator<BuildEvent> {
  if (isDemoReplay(body.brief.brand_name)) {
    const { runs } = await loadDemo(), t0 = performance.now();
    for (const e of runs[body.direction.id].events) {
      await pause(REPLAY_GAP[e.type] ?? 100, signal);
      yield { ...e, t: Math.round(performance.now() - t0) / 1000 };
    }
    return;
  }
  const r = await fetch(`${apiBase()}/api/v1/landing/build`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body), signal });
  if (!r.ok || !r.body) throw new Error(`Lỗi ${r.status}`);
  const reader = r.body.getReader(), dec = new TextDecoder();
  let carry = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const out = parseSse(dec.decode(value, { stream: true }), carry);
    carry = out.carry;
    yield* out.events;
  }
  if (carry.trim()) yield* parseSse('\n\n', carry).events;
}

// Bao bì Studio: ba phương án nhãn hộp thiếc tròn từ Brand DNA (app/agents/packaging.py)
export type PackColors = { lacquer: string; lacquer2: string; paper: string; ink: string; seal: string };
export type PackConcept = {
  id: string; name: string; idea: string; grade_name: string; tier: string; weight: string; header: string; brand: string;
  seal: string[]; batch: string; side: string[]; rows: string[][]; back: string; care: string; ring: string; colors: PackColors;
};
export const postPackaging = async (brief: DnaBrief): Promise<{ concepts: PackConcept[]; warnings: string[] }> => {
  // hộ chè mẫu: phát lại phương án đã ghi, như Landing Studio
  if (isAdminDemo() && brief.brand_name.includes('Chè Đồi Nắng')) {
    await pause(1800);
    const r = await fetch('/demo/packaging-cdn.json'); if (!r.ok) throw new Error(`Lỗi ${r.status}`); return r.json();
  }
  return post('packaging', { brief });
};
