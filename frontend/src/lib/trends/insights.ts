/** Chỉ số điều hành tính từ snapshot Radar Trend (chạy được cả với dữ liệu thật lẫn dữ liệu mẫu). */
import type { TrendSignal, TrendSnapshot } from '@/types/trends';

const BRAND_KINDS = new Set(['product', 'tiktok']);
export const fmtX = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const mentions = (s: TrendSignal) => (s.daily?.length ? s.daily.reduce((a, b) => a + b, 0) : 1);

export type Insights = {
 volume: number[];            // tổng bài theo ngày, 7 ngày cũ→mới
 last24: number; avg6: number; lift: number;
 sov: { name: string; value: number; brand: boolean }[];   // thị phần thảo luận, %
 mix: { label: string; value: number }[];                 // số bài theo loại nguồn
 reach: { videoViews: number; fbEngagement: number };
};

export function computeInsights(snap: TrendSnapshot): Insights {
 const news = [...(snap.crisis ?? []), ...(snap.signals ?? [])];
 const volume = Array(7).fill(0) as number[];
 news.forEach(s => s.daily?.forEach((v, i) => { volume[i] += v; }));
 const last24 = volume[6];
 const avg6 = volume.slice(0, 6).reduce((a, b) => a + b, 0) / 6;

 const brand = snap.product || snap.industry || 'Thương hiệu';
 const counts: Record<string, number> = { [brand]: news.filter(s => BRAND_KINDS.has(s.kind)).reduce((a, s) => a + mentions(s), 0) };
 for (const c of snap.competitors ?? []) {
  const lc = c.toLowerCase();
  counts[c] = news.filter(s => s.kind === 'competitor' && s.title.toLowerCase().includes(lc)).reduce((a, s) => a + mentions(s), 0)
   + (snap.facebook ?? []).filter(p => p.source === c).length;
 }
 const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
 const sov = Object.entries(counts).map(([name, n]) => ({ name, value: Math.round((n / total) * 100), brand: name === brand }))
  .sort((a, b) => b.value - a.value);

 const LABELS: Record<string, string> = { product: 'Về thương hiệu', competitor: 'Đối thủ', industry: 'Ngành', tiktok: 'TikTok', social_trend: 'Trend MXH' };
 const byKind: Record<string, number> = {};
 news.forEach(s => { byKind[s.kind] = (byKind[s.kind] ?? 0) + mentions(s); });
 const mix = Object.entries(byKind).map(([k, value]) => ({ label: LABELS[k] ?? k, value })).sort((a, b) => b.value - a.value);

 return {
  volume, last24, avg6, lift: avg6 ? last24 / avg6 : last24 ? Infinity : 0, sov, mix,
  reach: {
   videoViews: (snap.social ?? []).reduce((a, v) => a + (v.views ?? 0), 0),
   fbEngagement: (snap.facebook ?? []).reduce((a, p) => a + (p.likes ?? 0) + (p.comments ?? 0) + (p.shares ?? 0), 0),
  },
 };
}

/** 3–4 câu tóm tắt cho lãnh đạo: rủi ro, đà thảo luận, vị thế, cơ hội lớn nhất. */
export function executiveSummary(snap: TrendSnapshot, ins: Insights): string[] {
 const out: string[] = [];
 const crisis = snap.crisis ?? [];
 const rising = (snap.signals ?? []).filter(s => s.rising).sort((a, b) => (b.velocity ?? 0) - (a.velocity ?? 0));
 out.push(crisis.length
  ? `${crisis.length} điểm nóng rủi ro thương hiệu cần phản hồi trong 24 giờ, nặng nhất: “${crisis[0].title}”.`
  : 'Không phát hiện rủi ro thương hiệu trong 7 ngày qua.');
 if (ins.last24) {
  const lift = Number.isFinite(ins.lift) ? `gấp ${fmtX(ins.lift)} lần trung bình 6 ngày trước` : 'tăng từ mức gần như bằng 0';
  out.push(`Lượng thảo luận 24 giờ qua đạt ${ins.last24} bài, ${lift}.`);
 }
 const me = ins.sov.find(x => x.brand);
 const top = ins.sov.find(x => !x.brand);
 if (me && top && ins.sov.length > 1) {
  out.push(me.value >= top.value
   ? `Thương hiệu dẫn thị phần thảo luận với ${me.value}%, đối thủ gần nhất ${top.name} ${top.value}%.`
   : `${top.name} đang chiếm ${top.value}% thị phần thảo luận, cao hơn thương hiệu (${me.value}%), cần tăng hiện diện.`);
 }
 if (rising[0]) out.push(`Cơ hội lớn nhất: “${rising[0].title}” (tăng ×${fmtX(rising[0].velocity ?? 0)}).`);
 return out;
}
