/**
 * Demo Kho dữ liệu (Data Hub) của Bếp Nhà Mộc — chỉ dùng cho tài khoản Admin ở chế độ demo,
 * không chạm pipeline số hóa hay API /api/v1/data/* của khách thật.
 *
 * Mọi con số đến từ bepNhaMocDataHub.json, do scripts/bnm_datahub/build_demo.py sinh ra bằng cách chạy
 * CHÍNH pipeline số hóa của backend trên bộ file trong BepNhaMoc_DataHub_Demo.zip. Tải đúng bộ file đó
 * lên bằng tài khoản thật sẽ ra cùng báo cáo, cùng câu hỏi ánh xạ và cùng câu trả lời.
 */
import data from './bepNhaMocDataHub.json';
import { IS_TEA } from '@/lib/siteVariant';
// bản Thái Nguyên: hộ Chè Đồi Nắng thay Bếp Nhà Mộc trong cùng các hàm demo
import { CDN_ASK_SUGGESTIONS, CDN_INITIAL_UPLOAD_REPORTS, CDN_LIVE_INSIGHT, CDN_SAMPLE_UPLOAD_REPORTS, cdnAnswer, cdnInitialState, cdnTablePreviews } from './cheDoiNangDataHubDemo';

export interface DemoTableReport {
  table_name: string;
  sheet: string;
  range: string;
  entity: string;
  data_rows: number;
  issues: { message: string }[];
}

export interface DemoFileReport {
  filename: string;
  status: 'digitized' | 'duplicate' | 'skipped' | 'error';
  error?: string;
  tables?: DemoTableReport[];
  data_rows?: number;
  empty_sheets?: string[];
}

export interface DemoReadiness {
  score: number;
  coverage: { present: string[]; missing: string[] };
  pending_questions: number;
  integrity_issues: number;
  mapped_table_ratio?: number;
  mapping_confidence?: number;
  last_sales_date?: string;
}

export interface DemoQuestion {
  kind?: 'unpivot';
  period_columns?: string[];
  column: string;
  suggestion: string | null;
  options: string[];
  option_labels?: Record<string, string>;
  samples: string[];
  question: string;
}

export interface DemoRecipeQuestions {
  recipe_id: string;
  entity: string;
  loaded: boolean;
  column_map: Record<string, string>;
  questions: DemoQuestion[];
  applies_to: { file: string; sheet: string }[];
  unlock_rows: number;
  unlock_score: number;
  unlock_insights: { key: string; text: string }[];
}

export interface DemoCatalog {
  files: number;
  data_rows: number;
  canonical_tables: { table: string; rows: number; source_tables: number; description?: string }[];
  raw_tables: {
    table: string;
    file: string;
    sheet: string;
    range: string;
    entity: string | null;
    rows: number;
    columns?: string[];
    has_issue?: boolean;
  }[];
}

export interface DemoBrief {
  text: string;
  insights: { key: string; text: string; badge?: string }[];
  readiness: DemoReadiness | null;
  files: number;
}

export interface DemoAskResult {
  status: 'ok' | 'error';
  answer: string;
  data?: Record<string, unknown>[];
  sql?: string;
  lineage?: { file?: string; sheet?: string; rows?: number }[];
}

export interface DemoTablePreview {
  table: string;
  kind: 'canonical' | 'raw';
  title: string;
  subtitle: string;
  rows: number;
  file?: string;
  sheet?: string;
  range?: string;
  formulas?: string[];
  issues?: string[];
  columns: { name: string; original?: string; type: string; description?: string }[];
  sample: Record<string, string | number | null>[];
}

export interface DemoDataHubState {
  brief: DemoBrief;
  catalog: DemoCatalog;
  questions: DemoRecipeQuestions[];
  batchLoaded: boolean;
}

interface RawPreview {
  table: string;
  kind: string;
  description?: string;
  rows: number;
  file?: string;
  sheet?: string;
  range?: string;
  formulas?: Record<string, string>;
  issues?: string[];
  columns: { name: string; original?: string; type?: string; description?: string }[];
  sample: Record<string, string | number | null>[];
}

type AnswerKey = keyof typeof data.answers;

const DATA = data as unknown as {
  reports: DemoFileReport[];
  catalog: DemoCatalog;
  questions: DemoRecipeQuestions[];
  brief: { files: number; insights: DemoBrief['insights']; readiness: DemoReadiness };
  previews: Record<string, RawPreview>;
  answers: Record<AnswerKey, Required<Omit<DemoAskResult, 'status'>>>;
  week_batch: {
    reports: DemoFileReport[];
    canonical_tables: DemoCatalog['canonical_tables'];
    raw_tables: DemoCatalog['raw_tables'];
    files: number;
    data_rows: number;
    last_sales_date: string;
    insight: { key: string; text: string };
  };
};

const ENTITY_DESCRIPTION: Record<string, string> = { kpi_target: 'Chỉ tiêu / mục tiêu theo kỳ' };

const DEMO_ASK_SUGGESTIONS_BEP: { en: string; vi: string; key: AnswerKey }[] = [
  { key: 'products', vi: 'Món nào mang lại doanh thu và lãi gộp cao nhất?', en: 'Which dishes bring the most revenue and gross profit?' },
  { key: 'monthly', vi: 'Doanh thu từng tháng T6–T11 thay đổi thế nào?', en: 'How did revenue move month by month, Jun–Nov?' },
  { key: 'channels', vi: 'Tỷ trọng kênh bán và hoa hồng app đã trả', en: 'Channel mix and delivery-app commission paid' },
  { key: 'promos', vi: 'Các tuần giảm giá trên app có đáng tiền không?', en: 'Were the app discount weeks worth it?' },
  { key: 'marketing', vi: 'Chi marketing bao nhiêu, đo được CAC không?', en: 'How much went to marketing, and can we measure CAC?' },
  { key: 'customers', vi: 'Bao nhiêu khách đặt lại qua Zalo?', en: 'How many customers reorder through Zalo?' },
  { key: 'branches', vi: 'So sánh chi nhánh Cầu Giấy và Hà Đông', en: 'Compare the Cầu Giấy and Hà Đông branches' },
  { key: 'reviews', vi: 'Đánh giá 1–2 sao đến từ đâu?', en: 'Where do the 1–2 star reviews come from?' },
];

export const DEMO_ASK_SUGGESTIONS: { en: string; vi: string; key?: AnswerKey }[] = IS_TEA ? CDN_ASK_SUGGESTIONS : DEMO_ASK_SUGGESTIONS_BEP;
export const DEMO_INITIAL_UPLOAD_REPORTS: DemoFileReport[] = IS_TEA ? CDN_INITIAL_UPLOAD_REPORTS : DATA.reports;
export const DEMO_SAMPLE_UPLOAD_REPORTS: DemoFileReport[] = IS_TEA ? CDN_SAMPLE_UPLOAD_REPORTS : DATA.week_batch.reports;

function briefText(files: number, rows: number): string {
  return `KHO DỮ LIỆU NỘI BỘ BẾP NHÀ MỘC: ${files} file, ${rows.toLocaleString('vi-VN')} dòng dữ liệu đã số hóa.`;
}

export function createEmptyDemoState(): DemoDataHubState {
  return {
    batchLoaded: false,
    catalog: { files: 0, data_rows: 0, canonical_tables: [], raw_tables: [] },
    questions: [],
    brief: { files: 0, text: '', insights: [], readiness: null },
  };
}

export function createInitialDemoState(): DemoDataHubState {
  if (IS_TEA) return cdnInitialState();
  const c = structuredClone(DATA.catalog);
  const questions = structuredClone(DATA.questions);
  return {
    batchLoaded: false,
    catalog: c,
    questions,
    brief: {
      files: c.files,
      text: briefText(c.files, c.data_rows),
      insights: structuredClone(DATA.brief.insights),
      readiness: { ...structuredClone(DATA.brief.readiness), pending_questions: questions.length },
    },
  };
}

export function confirmDemoRecipeState(
  prev: DemoDataHubState,
  recipeId: string,
  targetEntity: string,
): DemoDataHubState {
  const target = prev.questions.find(q => q.recipe_id === recipeId);
  if (!target) return prev;
  const remaining = prev.questions.filter(q => q.recipe_id !== recipeId);
  const entity = targetEntity || target.entity;
  const unlocks = entity !== 'custom' && target.unlock_rows > 0;

  let canonical = prev.catalog.canonical_tables;
  if (unlocks) {
    canonical = canonical.some(t => t.table === entity)
      ? canonical.map(t => (t.table === entity
        ? { ...t, rows: t.rows + target.unlock_rows, source_tables: t.source_tables + target.applies_to.length }
        : t))
      : [...canonical, { table: entity, rows: target.unlock_rows, source_tables: target.applies_to.length, description: ENTITY_DESCRIPTION[entity] }];
  }

  const affected = new Set(target.applies_to.map(a => `${a.file}::${a.sheet}`));
  const rawTables = prev.catalog.raw_tables.map(r => (affected.has(`${r.file}::${r.sheet}`) ? { ...r, entity } : r));

  // Chỉ số tính lại sau khi xác nhận thay chỉ số cùng khóa và lên đầu danh sách
  const fresh = unlocks ? target.unlock_insights : [];
  const insights = [...fresh, ...prev.brief.insights.filter(i => !fresh.some(f => f.key === i.key))];

  return {
    ...prev,
    questions: remaining,
    catalog: { ...prev.catalog, canonical_tables: canonical, raw_tables: rawTables },
    brief: {
      ...prev.brief,
      insights,
      readiness: prev.brief.readiness && {
        ...prev.brief.readiness,
        score: Math.min(100, prev.brief.readiness.score + (entity === 'custom' ? 0 : target.unlock_score)),
        pending_questions: remaining.length,
      },
    },
  };
}

// File khách tự kéo thả: khớp theo tên với bộ mẫu (zip hoặc lô tuần 1/12); file lạ chỉ ghi nhận tên,
// vì bản demo không đọc nội dung file — muốn số hóa thật thì dùng tài khoản thật.
function matchPresetReport(file: File): DemoFileReport {
  const name = file.name.normalize('NFC');
  const preset = [...DATA.reports, ...DATA.week_batch.reports].find(r => r.filename === name);
  if (preset) return preset;
  return {
    filename: file.name,
    status: 'skipped',
    error: 'Bản demo chỉ dựng sẵn kết quả cho bộ file mẫu Bếp Nhà Mộc. Đăng nhập tài khoản thật để số hóa file này.',
  };
}

function addWeekBatch(prev: DemoDataHubState): DemoDataHubState {
  const w = DATA.week_batch;
  const base = new Map(DATA.catalog.canonical_tables.map(t => [t.table, t]));
  const canonical = prev.catalog.canonical_tables.map(t => {
    const after = w.canonical_tables.find(x => x.table === t.table);
    const before = base.get(t.table);
    return after && before
      ? { ...t, rows: t.rows + after.rows - before.rows, source_tables: t.source_tables + after.source_tables - before.source_tables }
      : t;
  });
  const files = prev.catalog.files + w.files - DATA.catalog.files;
  const rows = prev.catalog.data_rows + w.data_rows - DATA.catalog.data_rows;
  return {
    ...prev,
    batchLoaded: true,
    catalog: { files, data_rows: rows, canonical_tables: canonical, raw_tables: [...w.raw_tables, ...prev.catalog.raw_tables] },
    brief: {
      ...prev.brief,
      files,
      text: briefText(files, rows),
      insights: [w.insight, ...prev.brief.insights],
      readiness: prev.brief.readiness && { ...prev.brief.readiness, last_sales_date: w.last_sales_date },
    },
  };
}

function asDuplicate(r: DemoFileReport): DemoFileReport {
  if (r.status === 'skipped') return r;
  return {
    filename: r.filename,
    status: 'duplicate',
    error: 'Trùng mã băm SHA-256 với file đã nạp trước đó — không nạp lại để tránh tính doanh thu hai lần',
  };
}

export function applyDemoBatchUpload(
  prev: DemoDataHubState,
  customFiles?: File[],
): { nextState: DemoDataHubState; reports: DemoFileReport[] } {
  if (IS_TEA) { // hộ chè: lần đầu mở cả kho mẫu, lần sau là lô tuần 1/12, nạp lại thì báo trùng
    if (prev.brief.files === 0) return { reports: CDN_INITIAL_UPLOAD_REPORTS, nextState: cdnInitialState() };
    if (prev.batchLoaded) return { reports: CDN_SAMPLE_UPLOAD_REPORTS.map(asDuplicate), nextState: prev };
    return { reports: CDN_SAMPLE_UPLOAD_REPORTS, nextState: { ...prev, batchLoaded: true, brief: { ...prev.brief, insights: [CDN_LIVE_INSIGHT, ...prev.brief.insights] } } };
  }
  const custom = customFiles && customFiles.length > 0 ? customFiles.map(matchPresetReport) : null;
  const weekNames = new Set(DATA.week_batch.reports.map(r => r.filename));

  if (prev.brief.files === 0) {
    if (custom && !custom.some(r => r.status === 'digitized')) return { reports: custom, nextState: prev };
    // shortcut: chỉ cần một file của bộ mẫu là mở cả kho dựng sẵn; tách theo từng file nếu demo cần tải lẻ
    return { reports: custom ?? DATA.reports, nextState: createInitialDemoState() };
  }
  const wantsWeek = custom ? custom.some(r => weekNames.has(r.filename)) : true;
  if (!wantsWeek || prev.batchLoaded) {
    return { reports: (custom ?? DATA.week_batch.reports).map(asDuplicate), nextState: prev };
  }
  return { reports: custom ?? DATA.week_batch.reports, nextState: addWeekBatch(prev) };
}

const ENTITY_TITLE: Record<string, string> = {
  sales_line: 'Bán hàng', product: 'Sản phẩm / thực đơn', customer: 'Khách hàng', marketing_spend: 'Chi phí marketing',
  budget_plan: 'Ngân sách kế hoạch', kpi_target: 'Chỉ tiêu', store_outlet: 'Chi nhánh / điểm bán',
};

export function getDemoTablePreview(tableName: string, state: DemoDataHubState): DemoTablePreview {
  const tea = IS_TEA ? cdnTablePreviews(state)[tableName] : undefined;
  if (tea) return tea;
  const p = DATA.previews[tableName];
  const rows = state.catalog.canonical_tables.find(t => t.table === tableName)?.rows
    ?? state.catalog.raw_tables.find(t => t.table === tableName)?.rows ?? p?.rows ?? 0;
  if (!p) {
    return {
      table: tableName, kind: 'raw', title: tableName, rows, columns: [], sample: [],
      subtitle: 'Bảng này chưa có trong bộ demo dựng sẵn — chưa có dòng mẫu để xem.',
    };
  }
  const canonical = p.kind === 'canonical';
  return {
    table: p.table,
    kind: canonical ? 'canonical' : 'raw',
    title: canonical ? `${ENTITY_TITLE[p.table] ?? p.table} (${p.table})` : p.file || p.table,
    subtitle: p.description || (p.sheet ? `Sheet "${p.sheet}" · ${p.range || ''}` : ''),
    rows,
    file: p.file,
    sheet: p.sheet,
    range: p.range,
    formulas: Object.entries(p.formulas ?? {}).map(([cell, f]) => `${cell}: ${f}`),
    issues: p.issues?.filter(Boolean),
    columns: p.columns.map(c => ({ name: c.name, original: c.original, type: c.type || 'text', description: c.description })),
    sample: p.sample,
  };
}

function norm(input: string): string {
  return input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
}

// Thứ tự có nghĩa: chủ đề hẹp đứng trước để "doanh thu theo kênh" không rơi vào "doanh thu theo tháng"
const ROUTES: [AnswerKey, RegExp][] = [
  ['reviews', /danh gia|review|rating|\d\s*(-|–)?\s*\d?\s*sao|google maps|phan hoi/],
  ['promos', /giam gia|khuyen mai|promo|discount|tro gia/],
  ['marketing', /marketing|quang cao|facebook|\bads?\b|\bcac\b|roas/],
  ['branches', /chi nhanh|cau giay|ha dong|branch/],
  ['customers', /khach|zalo|crm|mua lai|dat lai|repeat|customer|reorder/],
  ['channels', /kenh|hoa hong|grab|shopee|channel|commission|app/],
  ['monthly', /thang|month|xu huong|trend/],
  ['products', /\bmon\b|thuc don|lai gop|bien|dish|product|menu|margin/],
];

export function answerDemoQuestion(rawQuestion: string): DemoAskResult {
  const q = norm(rawQuestion);
  if (IS_TEA) return cdnAnswer(q);
  const key = ROUTES.find(([, re]) => re.test(q))?.[0];
  if (key) return { status: 'ok', ...DATA.answers[key] };
  return {
    status: 'ok',
    answer:
      'Bản demo trả lời sẵn 8 câu hỏi gợi ý bên dưới — mỗi câu tính bằng SQL thật trên bộ file mẫu Bếp Nhà Mộc. ' +
      'Câu hỏi tự do cần tài khoản thật để trợ lý viết truy vấn mới.\n\nTóm tắt kho hiện tại:\n' +
      DATA.brief.insights.slice(0, 4).map(i => `• ${i.text}`).join('\n'),
    lineage: [],
  };
}
