"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import {
 Database, UploadCloud, FolderUp, Loader2, CheckCircle2, AlertTriangle, XCircle, Copy,
 Sparkles, ArrowRight, Table2, HelpCircle, ShieldCheck, ChevronDown, LogIn, RotateCcw, Eye, X, Play, Download, Zap,
} from 'lucide-react';
import AgentDesk from '@/components/agents/AgentDesk';
import { apiBase } from '@/lib/landing/api';
import { IS_TEA } from '@/lib/siteVariant';
import {
 DEMO_ASK_SUGGESTIONS,
 DEMO_INITIAL_UPLOAD_REPORTS,
 DEMO_SAMPLE_UPLOAD_REPORTS,
 answerDemoQuestion,
 applyDemoBatchUpload,
 confirmDemoRecipeState,
 createEmptyDemoState,
 createInitialDemoState,
 getDemoTablePreview,
 type DemoDataHubState,
 type DemoTablePreview,
} from '@/mocks/bepNhaMocDataHubDemo';

const API_URL = apiBase();
// Bản Thái Nguyên dùng kho demo của hộ Chè Đồi Nắng (mocks/cheDoiNangDataHubDemo.ts)
const DEMO_BRAND = IS_TEA ? 'Chè Đồi Nắng' : 'Bếp Nhà Mộc';
const DEMO_ZIP = IS_TEA ? 'CheDoiNang_DataHub_Demo.zip' : 'BepNhaMoc_DataHub_Demo.zip';
const DEMO_ROWS = IS_TEA ? { vi: '12.046', en: '12,046' } : { vi: '148.640+', en: '148,640+' };
const TABULAR = /\.(xlsx|xlsm|xls|csv)$/i;
// Mỗi request chỉ tải file lên (server trả job_id ngay), số hóa chạy nền → batch chỉ để giới hạn dung lượng request
const BATCH_SIZE = 50;
const POLL_MS = 1500;

type Lang = 'en' | 'vi';
type Bi = { en: string; vi: string };

const TXT = {
 title: { en: "Data Hub", vi: "Kho Dữ liệu" },
 subtitle: {
  en: "Drop hundreds of messy Excel/CSV files. BrandFlow cleans them, maps them to a standard model and lets AI agents query the numbers instead of guessing.",
  vi: "Thả hàng trăm file Excel/CSV lộn xộn. BrandFlow tự làm sạch, ánh xạ về mô hình chuẩn và để AI truy vấn số liệu thay vì đoán.",
 },
 loginNeeded: {
  en: "Sign in with a real account to store data. Demo accounts can only view.",
  vi: "Đăng nhập bằng tài khoản thật để lưu dữ liệu. Tài khoản demo chỉ xem được.",
 },
 signIn: { en: "Sign in", vi: "Đăng nhập" },
 netError: {
  en: "Can't reach the server. Check your connection and try again.",
  vi: "Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.",
 },
 retry: { en: "Try again", vi: "Thử lại" },
 dropTitle: { en: "Smart Data Dropzone", vi: "Thả dữ liệu" },
 dropHint: { en: "Drag Excel/CSV files here", vi: "Kéo thả file Excel/CSV vào đây" },
 pickFiles: { en: "Choose files", vi: "Chọn file" },
 pickFolder: { en: "Choose a folder", vi: "Chọn cả thư mục" },
 uploading: { en: "Digitizing", vi: "Đang số hóa" },
 sending: { en: "Uploading", vi: "Đang tải lên" },
 matrix: { en: "Monthly matrix → one row per (period, value)", vi: "Bảng ma trận theo kỳ → mỗi ô thành một dòng (kỳ, giá trị)" },
 readiness: { en: "Data health", vi: "Sức khỏe dữ liệu" },
 missing: { en: "Missing", vi: "Còn thiếu" },
 present: { en: "Available", vi: "Đã có" },
 questions: { en: "Confirm column mapping", vi: "Xác nhận ánh xạ cột" },
 questionsHint: {
  en: "One answer applies to every file built from the same template.",
  vi: "Trả lời một lần, áp dụng cho mọi file cùng mẫu.",
 },
 skip: { en: "Not this", vi: "Không phải" },
 confirm: { en: "Confirm mapping", vi: "Xác nhận ánh xạ" },
 notLoaded: { en: "Waiting for you — not used by AI yet", vi: "Đang chờ bạn — AI chưa dùng bảng này" },
 showAll: { en: "Show all", vi: "Xem tất cả" },
 showLess: { en: "Show less", vi: "Thu gọn" },
 ask: { en: "Ask your data", vi: "Hỏi dữ liệu" },
 askPlaceholder: { en: "e.g. Which channel brought the most revenue last quarter?", vi: "VD: Kênh nào mang lại doanh thu cao nhất quý trước?" },
 sql: { en: "Query used", vi: "Truy vấn đã chạy" },
 source: { en: "Source", vi: "Nguồn" },
 tables: { en: "Digitized tables", vi: "Bảng đã số hóa" },
 insights: { en: "Verified insights", vi: "Chỉ số đã kiểm chứng" },
 empty: { en: "No data yet — drop your first files.", vi: "Chưa có dữ liệu — hãy thả file đầu tiên." },
 rows: { en: "rows", vi: "dòng" },
 files: { en: "files", vi: "file" },
 custom: { en: "Own table", vi: "Bảng riêng" },
} satisfies Record<string, Bi>;

const ENTITY_LABEL: Record<string, Bi> = {
 sales_line: { en: "Sales", vi: "Bán hàng" },
 product: { en: "Products", vi: "Sản phẩm" },
 customer: { en: "Customers", vi: "Khách hàng" },
 budget_plan: { en: "Budget plans", vi: "Ngân sách" },
 marketing_spend: { en: "Marketing spend", vi: "Chi phí marketing" },
 kpi_target: { en: "KPI targets", vi: "Chỉ tiêu KPI" },
 store_outlet: { en: "Outlets", vi: "Điểm bán" },
 custom: { en: "Own table", vi: "Bảng riêng" },
};

const ASK_SUGGESTIONS: Bi[] = [
 { en: "Top 5 products by revenue", vi: "Top 5 sản phẩm theo doanh thu" },
 { en: "Revenue by month", vi: "Doanh thu theo tháng" },
 { en: "Total budget by plan table", vi: "Tổng ngân sách theo từng bảng kế hoạch" },
];

interface TableReport { table_name: string; sheet: string; range: string; entity: string; data_rows: number; issues: { message: string }[] }
interface FileReport { filename: string; status: string; error?: string; tables?: TableReport[]; data_rows?: number; empty_sheets?: string[] }
interface UploadJob { job_id: string; status: 'queued' | 'running' | 'done' | 'failed'; total: number; processed: number; current_file: string | null; results: FileReport[]; error: string | null }
interface Readiness { score: number; coverage: { present: string[]; missing: string[] }; pending_questions: number; integrity_issues: number; last_sales_date?: string }
interface Question { kind?: 'unpivot'; period_columns?: string[]; column: string; suggestion: string | null; options: string[]; option_labels?: Record<string, string>; samples: string[]; question: string }
interface RecipeQuestions { recipe_id: string; entity: string; loaded: boolean; column_map: Record<string, string>; questions: Question[]; applies_to: { file: string; sheet: string }[] }
interface Catalog { files: number; data_rows: number; canonical_tables: { table: string; rows: number; source_tables: number }[]; raw_tables: { table: string; file: string; sheet: string; range: string; entity: string | null; rows: number; has_issue?: boolean }[] }
interface Brief { text: string; insights: { key: string; text: string }[]; readiness: Readiness | null; files: number }
interface AskResult { status: string; answer: string; data?: Record<string, unknown>[]; sql?: string; lineage?: { file?: string; sheet?: string; rows?: number }[] }

const subscribeNoop = () => () => {};

function getToken(): string | null {
 if (typeof window === 'undefined') return null;
 return localStorage.getItem('brandflow_token');
}

function hasRealToken(): boolean {
 const token = getToken();
 return !!token && !token.startsWith('mock_');
}

function checkIsAdminSession(): boolean {
 if (typeof window === 'undefined') return false;
 return (
  localStorage.getItem('brandflow_token') === 'mock_admin_token' ||
  (IS_TEA && localStorage.getItem('brandflow_token') === 'mock_chedoinang_token') ||
  localStorage.getItem('brandflow_is_admin') === 'true' ||
  localStorage.getItem('brandflow_email') === 'admin@brandflow.ai' ||
  localStorage.getItem('brandflow_user_id') === 'admin'
 );
}

const NETWORK_ERR = 'network';

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
 const token = getToken();
 const res = await fetch(`${API_URL}${path}`, {
  ...init,
  headers: { ...(init.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
 }).catch(() => { throw Object.assign(new Error(NETWORK_ERR), { status: 0 }); }); // mất mạng/CORS: không để lộ "Failed to fetch"
 if (!res.ok) {
  const body = await res.json().catch(() => ({}));
  throw Object.assign(new Error(body.detail || `HTTP ${res.status}`), { status: res.status });
 }
 return res.json();
}

function entityLabel(entity: string | null | undefined, lang: Lang): string {
 return (ENTITY_LABEL[entity || 'custom'] || ENTITY_LABEL.custom)[lang];
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
 return <div className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 ${className}`}>{children}</div>;
}

function CardTitle({ icon: Icon, children, tone = "text-cyan-600" }: { icon: React.ElementType; children: React.ReactNode; tone?: string }) {
 return (
  <h2 className="font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
   <Icon className={`w-5 h-5 ${tone}`} />{children}
  </h2>
 );
}

export default function DataHubPage() {
 const { language } = useLanguage();
 const lang = language as Lang;
 const tr = (k: keyof typeof TXT) => TXT[k][lang];

 const realToken = useSyncExternalStore(subscribeNoop, hasRealToken, () => false);
 const isAdmin = useSyncExternalStore(subscribeNoop, checkIsAdminSession, () => false);
 const [adminUseLiveWarehouse, setAdminUseLiveWarehouse] = useState(false);

 // Chế độ Demo Bếp Nhà Mộc chỉ kích hoạt cho tài khoản Admin (hoàn toàn không chạm luồng người dùng thật)
 const demoMode = isAdmin && (!realToken || !adminUseLiveWarehouse);

 const [demoState, setDemoState] = useState<DemoDataHubState>(() => {
  if (typeof window !== 'undefined' && sessionStorage.getItem('bf_admin_datahub_loaded') === '1') {
   return createInitialDemoState();
  }
  return createEmptyDemoState();
 });
 const [tablePreview, setTablePreview] = useState<DemoTablePreview | null>(null);
 const [loadingPreview, setLoadingPreview] = useState(false);

 const [authFailed, setAuthFailed] = useState(false);
 const [liveBrief, setLiveBrief] = useState<Brief | null>(null);
 const [liveCatalog, setLiveCatalog] = useState<Catalog | null>(null);
 const [liveQuestions, setLiveQuestions] = useState<RecipeQuestions[]>([]);
 const [answers, setAnswers] = useState<Record<string, Record<string, string | null>>>({});
 const [showAllQuestions, setShowAllQuestions] = useState(false);
 const [reports, setReports] = useState<FileReport[]>([]);
 const [progress, setProgress] = useState<{ phase: 'sending' | 'uploading'; done: number; total: number; current?: string | null } | null>(null);
 const [dragging, setDragging] = useState(false);
 const [question, setQuestion] = useState('');
 const [asking, setAsking] = useState(false);
 const [askResult, setAskResult] = useState<AskResult | null>(null);
 const [error, setError] = useState('');
 const fileInput = useRef<HTMLInputElement>(null);
 const folderInput = useRef<HTMLInputElement>(null);

 const canWrite = demoMode || (realToken && !authFailed);
 const brief: Brief | null = demoMode ? demoState.brief : liveBrief;
 const catalog: Catalog | null = demoMode ? demoState.catalog : liveCatalog;
 const questions: RecipeQuestions[] = demoMode ? demoState.questions : liveQuestions;

 const refresh = useCallback(async () => {
  if (demoMode || !hasRealToken()) return;
  try {
   const [b, c, q] = await Promise.all([
    api<Brief>('/api/v1/data/brief'),
    api<Catalog>('/api/v1/data/tables'),
    api<RecipeQuestions[]>('/api/v1/data/questions'),
   ]);
   setLiveBrief(b); setLiveCatalog(c); setLiveQuestions(q);
  } catch (e) {
   const err = e as Error & { status?: number };
   if (err.status === 401) setAuthFailed(true);
   else setError(err.message);
  }
 }, [demoMode]);

 useEffect(() => {
  // Thư mục chọn qua input cần thuộc tính webkitdirectory (không có trong typings của React)
  folderInput.current?.setAttribute('webkitdirectory', '');
  void refresh();
 }, [refresh]);

 const runDemoUploadSimulation = async (customFiles?: File[]) => {
  const isFirstLoad = demoState.brief.files === 0;
  const sampleNames = customFiles && customFiles.length > 0
   ? customFiles.map(f => f.name)
   : (isFirstLoad ? DEMO_INITIAL_UPLOAD_REPORTS : DEMO_SAMPLE_UPLOAD_REPORTS).map(r => r.filename);
  setError('');
  setReports([]);
  setProgress({ phase: 'sending', done: Math.ceil(sampleNames.length / 2), total: sampleNames.length, current: sampleNames[0] });
  await new Promise(r => setTimeout(r, 340));
  setProgress({ phase: 'sending', done: sampleNames.length, total: sampleNames.length, current: sampleNames[sampleNames.length - 1] });
  await new Promise(r => setTimeout(r, 260));

  const perFileDelay = Math.max(150, Math.min(260, Math.round(2200 / Math.max(1, sampleNames.length))));
  for (let i = 0; i < sampleNames.length; i++) {
   setProgress({ phase: 'uploading', done: i, total: sampleNames.length, current: sampleNames[i] });
   await new Promise(r => setTimeout(r, perFileDelay));
  }
  setProgress({ phase: 'uploading', done: sampleNames.length, total: sampleNames.length, current: null });
  await new Promise(r => setTimeout(r, 180));

  const { nextState, reports: nextReports } = applyDemoBatchUpload(demoState, customFiles);
  setDemoState(nextState);
  setReports(nextReports);
  setProgress(null);
  if (typeof window !== 'undefined') sessionStorage.setItem('bf_admin_datahub_loaded', '1');
 };

 const loadInstantDemoWarehouse = () => {
  setDemoState(createInitialDemoState());
  setReports(DEMO_INITIAL_UPLOAD_REPORTS);
  setError('');
  if (typeof window !== 'undefined') sessionStorage.setItem('bf_admin_datahub_loaded', '1');
 };

 const resetDemoWarehouse = () => {
  setDemoState(createEmptyDemoState());
  setReports([]);
  setAskResult(null);
  setQuestion('');
  setAnswers({});
  setTablePreview(null);
  setError('');
  if (typeof window !== 'undefined') sessionStorage.removeItem('bf_admin_datahub_loaded');
 };

 const inspectTable = async (tableName: string) => {
  if (tablePreview?.table === tableName) {
   setTablePreview(null);
   return;
  }
  if (demoMode) {
   setTablePreview(getDemoTablePreview(tableName, demoState));
   return;
  }
  if (!canWrite) return;
  setLoadingPreview(true);
  try {
   const detail = await api<{
    table: string;
    kind: 'canonical' | 'raw';
    description?: string;
    rows: number;
    file?: string;
    sheet?: string;
    range?: string;
    formulas?: string[];
    issues?: { message?: string }[];
    columns: { name: string; original?: string; type?: string; description?: string }[];
    sample: Record<string, string | number | null>[];
   }>(`/api/v1/data/tables/${encodeURIComponent(tableName)}`);
   setTablePreview({
    table: detail.table,
    kind: detail.kind,
    title: detail.kind === 'canonical' ? `${entityLabel(detail.table, lang)} (${detail.table})` : `${detail.file || detail.table}`,
    subtitle: detail.description || (detail.sheet ? `Sheet "${detail.sheet}" · ${detail.range || ''}` : ''),
    rows: detail.rows,
    file: detail.file,
    sheet: detail.sheet,
    range: detail.range,
    formulas: detail.formulas,
    issues: detail.issues?.map(x => x.message || '').filter(Boolean),
    columns: detail.columns.map(c => ({ name: c.name, original: c.original, type: c.type || 'text', description: c.description })),
    sample: detail.sample,
   });
  } catch (e) {
   setError((e as Error).message);
  } finally {
   setLoadingPreview(false);
  }
 };

 const upload = async (fileList: File[]) => {
  const files = fileList.filter(f => TABULAR.test(f.name));
  if (!files.length || !canWrite) return;
  if (demoMode) {
   await runDemoUploadSimulation(files);
   return;
  }
  setError('');
  setReports([]);
  // 1) Tải lên theo batch — mỗi batch được server xếp thành một job nền
  setProgress({ phase: 'sending', done: 0, total: files.length });
  const jobIds: string[] = [];
  for (let i = 0; i < files.length; i += BATCH_SIZE) {
   const form = new FormData();
   files.slice(i, i + BATCH_SIZE).forEach(f => form.append('files', f, f.name));
   try {
    const job = await api<UploadJob>('/api/v1/data/upload', { method: 'POST', body: form });
    jobIds.push(job.job_id);
   } catch (e) {
    setError((e as Error).message);
    break;
   }
   setProgress({ phase: 'sending', done: Math.min(i + BATCH_SIZE, files.length), total: files.length });
  }
  // 2) Poll tiến độ số hóa của mọi job cho tới khi xong
  const jobs: Record<string, UploadJob> = {};
  while (jobIds.length) {
   try {
    const latest = await Promise.all(jobIds.map(id => api<UploadJob>(`/api/v1/data/jobs/${id}`)));
    latest.forEach(j => { jobs[j.job_id] = j; });
   } catch (e) {
    setError((e as Error).message);
    break;
   }
   const all = jobIds.map(id => jobs[id]);
   const running = all.find(j => j.status === 'queued' || j.status === 'running');
   setProgress({
    phase: 'uploading',
    done: all.reduce((n, j) => n + j.processed, 0),
    total: all.reduce((n, j) => n + j.total, 0),
    current: running?.current_file,
   });
   setReports(all.flatMap(j => j.results));
   const failed = all.find(j => j.status === 'failed');
   if (failed?.error) setError(failed.error);
   if (!running) break;
   await new Promise(r => setTimeout(r, POLL_MS));
  }
  setProgress(null);
  await refresh();
 };

 const onDrop = (e: React.DragEvent) => {
  e.preventDefault();
  setDragging(false);
  void upload(Array.from(e.dataTransfer.files));
 };

 const choose = (recipeId: string, column: string, value: string | null) => {
  setAnswers(prev => ({ ...prev, [recipeId]: { ...(prev[recipeId] || {}), [column]: value } }));
 };

 const confirmRecipe = async (rq: RecipeQuestions) => {
  const chosen = answers[rq.recipe_id] || {};
  const columnMap: Record<string, string> = { ...rq.column_map };
  let valueColumn: string | null = null;
  for (const q of rq.questions) {
   const value = q.column in chosen ? chosen[q.column] : q.suggestion;
   if (q.kind === 'unpivot') {
    // Cột kỳ không map trực tiếp: giá trị các ô tháng/quý đổ vào một cột số chuẩn
    valueColumn = value;
    continue;
   }
   if (value) columnMap[q.column] = value;
   else delete columnMap[q.column];
  }
  const unpivotSkipped = rq.questions.some(q => q.kind === 'unpivot') && !valueColumn;
  if (demoMode) {
   const targetEntity = unpivotSkipped ? 'custom' : rq.entity;
   setDemoState(prev => confirmDemoRecipeState(prev, rq.recipe_id, targetEntity));
   return;
  }
  try {
   await api(`/api/v1/data/recipes/${rq.recipe_id}/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(unpivotSkipped
     ? { entity: 'custom', column_map: {} }
     : { entity: rq.entity, column_map: columnMap, value_column: valueColumn }),
   });
   await refresh();
  } catch (e) {
   setError((e as Error).message);
  }
 };

 const ask = async (text: string) => {
  if (!text.trim() || !canWrite) return;
  setAsking(true);
  setAskResult(null);
  if (demoMode) {
   await new Promise(r => setTimeout(r, 620));
   setAskResult(answerDemoQuestion(text));
   setAsking(false);
   return;
  }
  try {
   setAskResult(await api<AskResult>('/api/v1/data/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: text }),
   }));
  } catch (e) {
   setAskResult({ status: 'error', answer: (e as Error).message });
  } finally {
   setAsking(false);
  }
 };

 const readiness = brief?.readiness;
 const activeSuggestions = demoMode ? DEMO_ASK_SUGGESTIONS : ASK_SUGGESTIONS;

 return (
  <div className="min-h-screen bg-slate-100 dark:bg-slate-950 p-4 md:p-8">
   <div className="max-w-6xl mx-auto space-y-5">
    <AgentDesk
     agent="data"
     state={progress || asking ? 'thinking' : 'idle'}
     say={
      progress
       ? 'Mình đang đọc, tháo ma trận tháng và đối soát dòng Tổng cộng trên các bảng tính của bạn…'
       : asking
       ? 'Mình đang chạy truy vấn SQL trên kho DuckDB nội bộ và kiểm tra dòng nguồn (lineage)…'
       : demoMode && demoState.brief.files > 0
       ? (IS_TEA
        ? 'Kho dữ liệu hộ Chè Đồi Nắng (lò sao, 2,4 ha đồi nhà & 11 hộ liên kết) đã sẵn sàng: 11 file nguồn, 12.046 dòng đã chuẩn hóa — sổ bán hàng, phiếu cân thương lái, sổ thu búp, đơn Zalo/Shopee, quà Tết. Bạn có thể xác nhận ánh xạ cột hoặc hỏi số liệu doanh thu, giá mỗi kg, kênh bán, công nợ quà Tết.'
        : `Kho dữ liệu Bếp Nhà Mộc (Cầu Giấy & Hà Đông) đã sẵn sàng: ${demoState.catalog.files} file, ${demoState.catalog.data_rows.toLocaleString('vi-VN')} dòng đã chuẩn hóa. Bạn có thể xác nhận ánh xạ cột hoặc hỏi về món, kênh bán, khách Zalo, marketing và đánh giá.`)
       : demoMode
       ? `Kéo thả thư mục Excel/CSV của ${DEMO_BRAND} vào bên dưới (hoặc bấm "Số hóa tự động bộ mẫu" trên thanh Admin) để xem mình tự dọn bảng lộn xộn, tháo ma trận tháng, chặn file trùng và nối dữ liệu chuẩn.`
       : 'Gửi mình file Excel hoặc CSV. Mình dọn dữ liệu, nối các bảng và chuẩn bị để các trợ lý khác trả lời bằng số thật của bạn.'
     }
    />

    {isAdmin && (
     <div className="rounded-2xl border border-cyan-300/70 dark:border-cyan-500/30 bg-gradient-to-r from-cyan-50 via-white to-emerald-50 dark:from-cyan-500/10 dark:via-slate-900 dark:to-emerald-500/10 p-4 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
       <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
         <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-500/20 border border-cyan-300 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-300">
          TV Showcase Demo · Admin
         </span>
         <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
          {!demoMode
           ? (lang === 'vi' ? 'Đang dùng: Kho dữ liệu thật (Backend)' : 'Using: Live Backend Warehouse')
           : demoState.brief.files > 0
           ? (IS_TEA ? (lang === 'vi' ? `Đã số hóa: ${DEMO_BRAND} (${DEMO_ROWS.vi} dòng · Cô lập an toàn)` : `Digitized: ${DEMO_BRAND} (${DEMO_ROWS.en} rows · Isolated)`) : (lang === 'vi' ? `Đã số hóa: Bếp Nhà Mộc (${demoState.catalog.data_rows.toLocaleString('vi-VN')} dòng · chỉ trong phiên demo)` : `Digitized: Bếp Nhà Mộc (${demoState.catalog.data_rows.toLocaleString('en-US')} rows · demo session only)`))
           : (IS_TEA ? (lang === 'vi' ? `Sẵn sàng kéo thả Demo: ${DEMO_BRAND} (11 file Excel/CSV mẫu)` : `Ready for Live Upload: ${DEMO_BRAND} (11 sample Excel/CSV files)`) : (lang === 'vi' ? `Sẵn sàng kéo thả Demo: Bếp Nhà Mộc (${DEMO_INITIAL_UPLOAD_REPORTS.length} file Excel/CSV mẫu)` : `Ready for Live Upload: Bếp Nhà Mộc (${DEMO_INITIAL_UPLOAD_REPORTS.length} sample Excel/CSV files)`))}
         </span>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300">
         {lang === 'vi'
          ? `Tải bộ file Excel/CSV lộn xộn của ${DEMO_BRAND} về máy để kéo thả trực tiếp vào ô bên dưới (hoặc bấm Số hóa 1 chạm). Toàn bộ demo nhúng riêng cho Admin, không chạm luồng lõi.`
          : `Download the messy ${DEMO_BRAND} Excel/CSV bundle to drag-and-drop live below (or click 1-touch digitize). Strictly isolated to Admin.`}
        </p>
       </div>
       <div className="flex flex-wrap items-center gap-2 shrink-0">
        {demoMode && (
         <>
          <a
           href={`/demo-data/${DEMO_ZIP}`}
           download={DEMO_ZIP}
           className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-cyan-300 dark:border-cyan-500/40 bg-white dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-slate-700 text-cyan-800 dark:text-cyan-200 text-xs font-bold transition-colors"
          >
           <Download className="w-3.5 h-3.5" />
           {lang === 'vi' ? 'Tải bộ Excel mẫu (.zip)' : 'Download sample Excel (.zip)'}
          </a>
          {demoState.brief.files === 0 ? (
           <>
            <button
             type="button"
             disabled={!!progress}
             onClick={() => void runDemoUploadSimulation()}
             className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
             <Play className="w-3.5 h-3.5" />
             {lang === 'vi' ? 'Số hóa tự động bộ mẫu (1 chạm)' : 'Auto-digitize sample bundle'}
            </button>
            <button
             type="button"
             disabled={!!progress}
             onClick={loadInstantDemoWarehouse}
             className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
             <Zap className="w-3.5 h-3.5 text-amber-500" />
             {lang === 'vi' ? 'Mở sẵn kết quả' : 'Instant load'}
            </button>
           </>
          ) : (
           <>
            <button
             type="button"
             disabled={!!progress}
             onClick={() => void runDemoUploadSimulation()}
             className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
             <Play className="w-3.5 h-3.5" />
             {demoState.batchLoaded
              ? (lang === 'vi' ? 'Gửi lại lô tuần 01–06/12' : 'Resend the Dec 1–6 batch')
              : (lang === 'vi' ? `Thả lô tuần 01–06/12 (${DEMO_SAMPLE_UPLOAD_REPORTS.length} file)` : `Drop the Dec 1–6 batch (${DEMO_SAMPLE_UPLOAD_REPORTS.length} files)`)}
            </button>
            <button
             type="button"
             disabled={!!progress}
             onClick={resetDemoWarehouse}
             className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
             <RotateCcw className="w-3.5 h-3.5" />
             {lang === 'vi' ? 'Làm trống kho (Demo lại từ 0)' : 'Empty warehouse (Reset)'}
            </button>
           </>
          )}
         </>
        )}
        {realToken && (
         <button
          type="button"
          onClick={() => {
           setAdminUseLiveWarehouse(v => !v);
           setReports([]);
           setAskResult(null);
           setTablePreview(null);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
         >
          {adminUseLiveWarehouse
           ? (lang === 'vi' ? `Bật Demo ${DEMO_BRAND}` : `Switch to ${DEMO_BRAND} Demo`)
           : (lang === 'vi' ? 'Chuyển sang Kho thật' : 'Switch to Live Warehouse')}
         </button>
        )}
       </div>
      </div>
     </div>
    )}

    <Card>
     <div className="flex items-start gap-4">
      <div className="w-12 h-12 shrink-0 bg-cyan-100 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400 rounded-xl flex items-center justify-center">
       <Database className="w-6 h-6" />
      </div>
      <div className="min-w-0">
       <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">{tr('title')}</h1>
       <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{tr('subtitle')}</p>
      </div>
     </div>
     {!canWrite && (
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
       <AlertTriangle className="w-4 h-4 shrink-0" />
       <span className="flex-1">{tr('loginNeeded')}</span>
       <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-200 hover:underline">
        <LogIn className="w-4 h-4" />{tr('signIn')}
       </Link>
      </div>
     )}
     {error && (
      <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 px-4 py-3 text-sm text-red-800 dark:text-red-200">
       <span className="flex-1 min-w-0">{error === NETWORK_ERR ? tr('netError') : error}</span>
       {error === NETWORK_ERR && (
        <button
         type="button"
         onClick={() => { setError(''); void refresh(); }}
         className="shrink-0 rounded-lg border border-red-300 dark:border-red-400/40 px-3 py-1.5 font-semibold hover:bg-red-100 dark:hover:bg-red-500/20"
        >
         {tr('retry')}
        </button>
       )}
      </div>
     )}
    </Card>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
     <Card className="lg:col-span-2">
      <CardTitle icon={UploadCloud}>{tr('dropTitle')}</CardTitle>
      <div
       onDragOver={e => { e.preventDefault(); setDragging(true); }}
       onDragLeave={() => setDragging(false)}
       onDrop={onDrop}
       className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${dragging ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-500/10' : 'border-slate-300 dark:border-slate-700'} ${canWrite ? '' : 'opacity-50 pointer-events-none'}`}
      >
       {progress ? (
        <div className="flex flex-col items-center gap-2 text-slate-700 dark:text-slate-300">
         <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
         <div className="text-sm font-medium">{tr(progress.phase)} {progress.done}/{progress.total} {tr('files')}…</div>
         <div className="w-full max-w-xs h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-cyan-500 transition-all" style={{ width: `${progress.total ? (100 * progress.done) / progress.total : 0}%` }} />
         </div>
         {progress.current && <div className="text-xs text-slate-500 truncate max-w-xs">{progress.current}</div>}
        </div>
       ) : (
        <>
         <UploadCloud className="w-9 h-9 mx-auto text-slate-400 mb-2" />
         <div className="text-sm font-medium text-slate-700 dark:text-slate-300">{tr('dropHint')}</div>
         <div className="text-xs text-slate-500 mt-1">.xlsx · .xlsm · .xls · .csv</div>
         <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button onClick={() => fileInput.current?.click()} className="px-4 py-2 rounded-lg bg-cyan-600 text-white text-sm font-semibold hover:bg-cyan-700 cursor-pointer">{tr('pickFiles')}</button>
          <button onClick={() => folderInput.current?.click()} className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer">
           <FolderUp className="w-4 h-4" />{tr('pickFolder')}
          </button>
         </div>
        </>
       )}
       <input ref={fileInput} type="file" multiple accept=".xlsx,.xlsm,.xls,.csv" className="hidden"
        onChange={e => { void upload(Array.from(e.target.files || [])); e.target.value = ''; }} />
       <input ref={folderInput} type="file" multiple className="hidden"
        onChange={e => { void upload(Array.from(e.target.files || [])); e.target.value = ''; }} />
      </div>

      {reports.length > 0 && (
       <ul className="mt-4 space-y-2 max-h-72 overflow-y-auto">
        {reports.map((r, i) => (
         <li key={`${r.filename}-${i}`} className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm">
          <div className="flex items-center gap-2">
           {r.status === 'digitized' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            : r.status === 'duplicate' ? <Copy className="w-4 h-4 text-slate-400 shrink-0" />
            : <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
           <span className="font-medium text-slate-800 dark:text-slate-200 truncate flex-1">{r.filename}</span>
           {r.status === 'digitized' && <span className="text-xs text-slate-500 shrink-0">{r.tables?.length} {lang === 'vi' ? 'bảng' : 'tables'} · {(r.data_rows || 0).toLocaleString()} {tr('rows')}</span>}
          </div>
          {r.error && <div className="text-xs text-slate-500 mt-1 pl-6">{r.error}</div>}
          {r.empty_sheets && r.empty_sheets.length > 0 && (
           <div className="text-[11px] text-slate-400 mt-1 pl-6">
            {lang === 'vi' ? `Đã bỏ qua sheet trống: ${r.empty_sheets.join(', ')}` : `Skipped empty sheets: ${r.empty_sheets.join(', ')}`}
           </div>
          )}
          {r.tables && r.tables.length > 0 && (
           <div className="flex flex-wrap gap-1.5 mt-1.5 pl-6">
            {r.tables.filter(t => t.entity !== 'custom').map(t => (
             <span key={t.table_name} title={t.issues.map(x => x.message).join('; ')} className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 dark:bg-cyan-500/10 dark:text-cyan-300">
              {t.sheet} → {entityLabel(t.entity, lang)}{t.issues.length ? ' ⚠' : ''}
             </span>
            ))}
           </div>
          )}
         </li>
        ))}
       </ul>
      )}
     </Card>

     <Card>
      <CardTitle icon={ShieldCheck} tone="text-emerald-600">{tr('readiness')}</CardTitle>
      {readiness ? (
       <div className="space-y-3">
        <div className="flex items-end gap-2">
         <span className="text-5xl font-black text-slate-900 dark:text-slate-100">{readiness.score}</span>
         <span className="text-slate-500 mb-1.5">/100</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
         <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${readiness.score}%` }} />
        </div>
        <div className="text-sm text-slate-700 dark:text-slate-300">
         {(catalog?.files || 0).toLocaleString()} {tr('files')} · {(catalog?.data_rows || 0).toLocaleString()} {tr('rows')}
        </div>
        {(readiness.pending_questions > 0 || readiness.integrity_issues > 0 || readiness.last_sales_date) && (
         <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
          {readiness.last_sales_date && (
           <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 text-slate-600 dark:text-slate-300">
            <span className="text-slate-400 block">{lang === 'vi' ? 'Đơn mới nhất' : 'Latest sale'}</span>
            <span className="font-semibold">{readiness.last_sales_date}</span>
           </div>
          )}
          <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 text-slate-600 dark:text-slate-300">
           <span className="text-slate-400 block">{lang === 'vi' ? 'Chờ xác nhận' : 'Pending HITL'}</span>
           <span className="font-semibold">{readiness.pending_questions} {lang === 'vi' ? 'mẫu' : 'recipes'}</span>
          </div>
         </div>
        )}
        <div className="text-xs">
         <div className="text-slate-500 mb-1">{tr('present')}</div>
         <div className="flex flex-wrap gap-1">
          {readiness.coverage.present.map(e => <span key={e} className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">{entityLabel(e, lang)}</span>)}
         </div>
         {readiness.coverage.missing.length > 0 && <>
          <div className="text-slate-500 mt-2 mb-1">{tr('missing')}</div>
          <div className="flex flex-wrap gap-1">
           {readiness.coverage.missing.map(e => <span key={e} className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">{entityLabel(e, lang)}</span>)}
          </div>
         </>}
        </div>
       </div>
      ) : (
       <p className="text-sm text-slate-500">{tr('empty')}</p>
      )}
     </Card>
    </div>

    {questions.length > 0 && (
     <Card>
      <CardTitle icon={HelpCircle} tone="text-amber-600">{tr('questions')}</CardTitle>
      <p className="text-xs text-slate-500 -mt-2 mb-3">{tr('questionsHint')}</p>
      <div className="space-y-4">
       {(showAllQuestions ? questions : questions.slice(0, 3)).map(rq => (
        <div key={rq.recipe_id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
         {!rq.loaded && <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 mb-1">{tr('notLoaded')}</div>}
         <div className="text-xs text-slate-500 mb-2">
          {entityLabel(rq.entity, lang)} · {rq.applies_to.slice(0, 3).map(a => `${a.file} / ${a.sheet}`).join(', ')}
          {rq.applies_to.length > 3 ? ` +${rq.applies_to.length - 3}` : ''}
         </div>
         <div className="space-y-3">
          {rq.questions.map(q => {
           const chosen = answers[rq.recipe_id]?.[q.column];
           const current = chosen === undefined ? q.suggestion : chosen;
           return (
            <div key={q.column}>
             {q.kind === 'unpivot' && <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 mb-0.5">{tr('matrix')}</div>}
             <div className="text-sm font-medium text-slate-800 dark:text-slate-200">{q.question}</div>
             {q.samples.length > 0 && <div className="text-xs text-slate-500 mt-0.5">{q.samples.join(' · ')}</div>}
             <div className="flex flex-wrap gap-1.5 mt-2">
              {q.options.map(opt => (
               <button key={opt} onClick={() => choose(rq.recipe_id, q.column, opt)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${current === opt ? 'bg-cyan-600 border-cyan-600 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500'}`}>
                {lang === 'vi' && q.option_labels?.[opt] ? q.option_labels[opt] : opt}
               </button>
              ))}
              <button onClick={() => choose(rq.recipe_id, q.column, null)}
               className={`text-xs px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${current === null ? 'bg-slate-700 border-slate-700 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-slate-500'}`}>
               {tr('skip')}
              </button>
             </div>
            </div>
           );
          })}
         </div>
         <button onClick={() => void confirmRecipe(rq)} className="mt-4 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer">
          {tr('confirm')}
         </button>
        </div>
       ))}
      </div>
      {questions.length > 3 && (
       <button onClick={() => setShowAllQuestions(v => !v)} className="mt-3 text-sm font-semibold text-cyan-700 dark:text-cyan-400 hover:underline">
        {showAllQuestions ? tr('showLess') : `${tr('showAll')} (${questions.length})`}
       </button>
      )}
     </Card>
    )}

    <Card>
     <CardTitle icon={Sparkles} tone="text-violet-600">{tr('ask')}</CardTitle>
     <form onSubmit={e => { e.preventDefault(); void ask(question); }} className="relative">
      <input value={question} onChange={e => setQuestion(e.target.value)} disabled={!canWrite || !brief?.files}
       placeholder={tr('askPlaceholder')}
       className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500/30 disabled:opacity-60" />
      <button type="submit" disabled={asking || !question.trim() || !canWrite}
       className="absolute right-2 top-2 bottom-2 bg-violet-600 text-white rounded-lg px-3 hover:bg-violet-700 disabled:opacity-50 flex items-center cursor-pointer">
       {asking ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
      </button>
     </form>
     <div className="flex flex-wrap gap-1.5 mt-2.5">
      {activeSuggestions.map(s => (
       <button key={s.en} disabled={!canWrite || !brief?.files} onClick={() => { setQuestion(s[lang]); void ask(s[lang]); }}
        className="text-xs px-2.5 py-1 rounded-full bg-violet-50 text-violet-800 dark:bg-violet-500/10 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/20 disabled:opacity-50 transition-colors cursor-pointer text-left">
        {s[lang]}
       </button>
      ))}
     </div>
     {askResult && (
      <div className="mt-4 space-y-3">
       <div className={`rounded-xl p-4 text-sm whitespace-pre-wrap leading-relaxed ${askResult.status === 'ok' ? 'bg-violet-50 dark:bg-violet-500/10 text-slate-800 dark:text-slate-200' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-900 dark:text-amber-200'}`}>
        {askResult.answer}
       </div>
       {askResult.data && askResult.data.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
         <table className="w-full text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
           <tr>{Object.keys(askResult.data[0]).map(k => <th key={k} className="text-left px-3 py-2 font-semibold whitespace-nowrap">{k}</th>)}</tr>
          </thead>
          <tbody>
           {askResult.data.slice(0, 20).map((row, i) => (
            <tr key={i} className="border-t border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">
             {Object.values(row).map((v, j) => <td key={j} className="px-3 py-1.5 whitespace-nowrap">{typeof v === 'number' ? v.toLocaleString() : String(v ?? '—')}</td>)}
            </tr>
           ))}
          </tbody>
         </table>
        </div>
       )}
       {askResult.lineage && askResult.lineage.length > 0 && (
        <div className="text-xs text-slate-500">
         {tr('source')}: {askResult.lineage.slice(0, 4).map(l => `${l.file} / ${l.sheet} (${l.rows?.toLocaleString()} ${tr('rows')})`).join(' · ')}
        </div>
       )}
       {askResult.sql && (
        <details className="text-xs text-slate-500">
         <summary className="cursor-pointer inline-flex items-center gap-1"><ChevronDown className="w-3 h-3" />{tr('sql')}</summary>
         <pre className="mt-2 p-3 rounded-lg bg-slate-900 text-slate-100 overflow-x-auto">{askResult.sql}</pre>
        </details>
       )}
      </div>
     )}
    </Card>

    {brief && brief.files > 0 && (
     <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <Card>
       <CardTitle icon={CheckCircle2} tone="text-emerald-600">{tr('insights')}</CardTitle>
       {brief.insights.length ? (
        <ul className="space-y-2.5">
         {brief.insights.map(i => (
          <li key={i.key} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed flex gap-2">
           <span className="text-emerald-500 font-bold shrink-0">•</span>
           <span>{i.text}</span>
          </li>
         ))}
        </ul>
       ) : <p className="text-sm text-slate-500">—</p>}
      </Card>
      <Card>
       <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
         <Table2 className="w-5 h-5 text-cyan-600" />{tr('tables')}
        </h2>
        <span className="text-[11px] text-slate-400">
         {lang === 'vi' ? 'Nhấn vào bảng để xem dòng mẫu & lineage' : 'Click a table to inspect rows & lineage'}
        </span>
       </div>
       <div className="flex flex-wrap gap-1.5 mb-3">
        {catalog?.canonical_tables.map(t => (
         <button
          key={t.table}
          type="button"
          onClick={() => void inspectTable(t.table)}
          className={`text-xs px-2.5 py-1 rounded-full border transition-colors inline-flex items-center gap-1 cursor-pointer ${
           tablePreview?.table === t.table
            ? 'bg-cyan-600 border-cyan-600 text-white'
            : 'bg-cyan-50 border-cyan-200/70 text-cyan-800 hover:bg-cyan-100 dark:bg-cyan-500/10 dark:border-cyan-500/20 dark:text-cyan-300 dark:hover:bg-cyan-500/20'
          }`}
         >
          <Eye className="w-3 h-3 opacity-75" />
          {entityLabel(t.table, lang)} · {t.rows.toLocaleString()} {tr('rows')}
         </button>
        ))}
       </div>
       <ul className="space-y-1 max-h-80 overflow-y-auto text-xs pr-1">
        {catalog?.raw_tables.map(t => (
         <li key={t.table}>
          <button
           type="button"
           onClick={() => void inspectTable(t.table)}
           className={`w-full flex items-center gap-2 text-left rounded-lg px-2 py-1.5 transition-colors cursor-pointer ${
            tablePreview?.table === t.table
             ? 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-900 dark:text-cyan-200 font-medium'
             : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70'
           }`}
          >
           <span className="truncate flex-1">
            {t.file} / {t.sheet} <span className="text-slate-400">{t.range}</span>
            {t.has_issue ? <span className="text-amber-500 ml-1" title="Có lưu ý kiểm toán dòng tổng">⚠</span> : null}
           </span>
           <span className="shrink-0 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px]">{entityLabel(t.entity, lang)}</span>
           <span className="shrink-0 w-16 text-right tabular-nums">{t.rows.toLocaleString()}</span>
          </button>
         </li>
        ))}
       </ul>
      </Card>
     </div>
    )}

    {(loadingPreview || tablePreview) && (
     <Card>
      {loadingPreview ? (
       <div className="flex items-center gap-2 text-sm text-slate-500 py-4">
        <Loader2 className="w-4 h-4 animate-spin text-cyan-600" />
        {lang === 'vi' ? 'Đang tải dòng mẫu và lược đồ bảng…' : 'Loading sample rows and schema…'}
       </div>
      ) : tablePreview ? (
       <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
         <div>
          <div className="flex items-center gap-2 flex-wrap">
           <h3 className="font-bold text-slate-900 dark:text-slate-100">{tablePreview.title}</h3>
           <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 dark:bg-cyan-500/10 dark:text-cyan-300">
            {tablePreview.rows.toLocaleString()} {tr('rows')}
           </span>
          </div>
          {tablePreview.subtitle && <p className="text-xs text-slate-500 mt-0.5">{tablePreview.subtitle}</p>}
         </div>
         <button
          type="button"
          onClick={() => setTablePreview(null)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close preview"
         >
          <X className="w-4 h-4" />
         </button>
        </div>

        {tablePreview.formulas && tablePreview.formulas.length > 0 && (
         <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
          {tablePreview.formulas.map((f, idx) => <div key={idx}>✓ {f}</div>)}
         </div>
        )}

        {tablePreview.issues && tablePreview.issues.length > 0 && (
         <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          {tablePreview.issues.map((iss, idx) => <div key={idx}>⚠ {iss}</div>)}
         </div>
        )}

        {tablePreview.sample.length > 0 && (
         <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs">
           <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <tr>
             {Object.keys(tablePreview.sample[0]).map(col => (
              <th key={col} className="text-left px-3 py-2 font-semibold whitespace-nowrap">{col}</th>
             ))}
            </tr>
           </thead>
           <tbody>
            {tablePreview.sample.map((row, idx) => (
             <tr key={idx} className="border-t border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200">
              {Object.values(row).map((v, j) => (
               <td key={j} className="px-3 py-1.5 whitespace-nowrap">
                {typeof v === 'number' ? v.toLocaleString() : String(v ?? '—')}
               </td>
              ))}
             </tr>
            ))}
           </tbody>
          </table>
         </div>
        )}
       </div>
      ) : null}
     </Card>
    )}

   </div>
  </div>
 );
}
