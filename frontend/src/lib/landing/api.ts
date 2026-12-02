import type { BuildEvent, ChapterSpec, DecisionMap, DesignSystem, Direction, DnaBrief, ImagePlan, QaIssue, VisualGenome } from './types';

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

export const postBrief = (dna: object) => post<{ brief: DnaBrief; decisions: DecisionMap; genome: VisualGenome | null }>('brief', { dna });
export const postDirections = async (brief: DnaBrief, decisions: DecisionMap, genome: VisualGenome | null) => (await post<{ directions: Direction[] }>('directions', { brief, decisions, genome })).directions;
export const postImagePlan = (brief: DnaBrief, direction: Direction) => post<ImagePlan>('image-plan', { brief, direction });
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
