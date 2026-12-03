"use client";

import React, { useState } from 'react';
import { AlertTriangle, TrendingUp, Activity, PlayCircle, Briefcase } from 'lucide-react';
import type { TrendSnapshot } from '@/types/trends';
import { computeInsights, executiveSummary, fmtX } from '@/lib/trends/insights';

// Nhấn = thương hiệu (cyan), ngữ cảnh = đối thủ (xám); đã kiểm bằng validate_palette (cả 2 chế độ), mọi cột có nhãn số.
const ACCENT = 'fill-[#0891b2] dark:fill-[#22d3ee] bg-[#0891b2] dark:bg-[#22d3ee]';
const CONTEXT = 'bg-[#cbd5e1] dark:bg-[#475569]';
const fmt = (n: number) => n.toLocaleString('vi-VN');
const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} tr` : n >= 1e3 ? `${Math.round(n / 1e3)} N` : String(n));

function Kpi({ icon: Icon, label, value, sub, tone }: { icon: React.ElementType; label: string; value: string; sub?: string; tone: string }) {
 return (
  <div className="bento-card !p-4">
   <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]"><Icon className={`w-4 h-4 ${tone}`} aria-hidden />{label}</div>
   <div className="font-heading text-2xl font-bold text-[var(--foreground)] mt-1">{value}</div>
   {sub && <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{sub}</div>}
  </div>
 );
}

function VolumeChart({ volume }: { volume: number[] }) {
 const [hover, setHover] = useState<number | null>(null);
 const max = Math.max(1, ...volume);
 const today = new Date();
 const label = (i: number) => {
  if (i === 6) return 'Hôm nay';
  const d = new Date(today.getTime() - (6 - i) * 86400_000);
  return `${d.getDate()}/${d.getMonth() + 1}`;
 };
 return (
  <div>
   <div className="relative h-64 flex items-end gap-2 border-b border-[var(--border)]" role="img"
    aria-label={`Số bài 7 ngày qua: ${volume.map((v, i) => `${label(i)} ${v}`).join(', ')}`}>
    {[0.5, 1].map(f => <div key={f} className="absolute inset-x-0 border-t border-dashed border-[var(--border)] opacity-60" style={{ bottom: `${f * 100}%` }} />)}
    {volume.map((v, i) => (
     <div key={i} className="relative flex-1 h-full flex items-end justify-center" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
      {(hover === i || i === 6) && (
       <div className="absolute -top-1 -translate-y-full text-[11px] font-semibold text-[var(--foreground)] whitespace-nowrap">{v} bài</div>
      )}
      <div className={`w-full max-w-9 rounded-t ${i === 6 ? ACCENT : CONTEXT} ${hover === i ? 'opacity-80' : ''} transition-all`}
       style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />
     </div>
    ))}
   </div>
   <div className="flex gap-2 mt-1.5">{volume.map((_, i) => <div key={i} className="flex-1 text-center text-[10px] text-[var(--text-muted)]">{label(i)}</div>)}</div>
  </div>
 );
}

function BarRows({ rows, unit }: { rows: { label: string; value: number; accent?: boolean }[]; unit: string }) {
 const max = Math.max(1, ...rows.map(r => r.value));
 return (
  <ul className="space-y-2.5">
   {rows.map(r => (
    <li key={r.label} title={`${r.label}: ${r.value}${unit}`}>
     <div className="flex justify-between text-xs mb-1">
      <span className={`truncate ${r.accent ? 'font-semibold text-[var(--foreground)]' : 'text-[var(--text-muted)]'}`}>{r.label}</span>
      <span className="font-semibold text-[var(--foreground)] tabular-nums ml-2">{r.value}{unit}</span>
     </div>
     <div className="h-2 rounded-full bg-[var(--border)]/40 overflow-hidden">
      <div className={`h-full rounded-full ${r.accent ? ACCENT : CONTEXT}`} style={{ width: `${(r.value / max) * 100}%` }} />
     </div>
    </li>
   ))}
  </ul>
 );
}

export default function ExecutivePanel({ snap }: { snap: TrendSnapshot }) {
 const ins = computeInsights(snap);
 const summary = executiveSummary(snap, ins);
 const crisis = snap.crisis?.length ?? 0;
 const rising = (snap.signals ?? []).filter(s => s.rising).length;
 const lift = Number.isFinite(ins.lift) && ins.lift > 0 ? `×${fmtX(ins.lift)} so với TB 6 ngày` : undefined;

 return (
  <div className="space-y-4">
   <section className="bento-card !p-6 border-cyan-500/20" aria-labelledby="exec-title">
    <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" aria-hidden />
    <h2 id="exec-title" className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--foreground)] mb-3">
     <Briefcase className="w-4 h-4 text-cyan-500" aria-hidden />Tóm tắt điều hành
    </h2>
    <ol className="space-y-2">
     {summary.map((line, i) => (
      <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-[var(--foreground)]">
       <span className="font-heading font-bold text-gradient-cyan-blue tabular-nums">{String(i + 1).padStart(2, '0')}</span>{line}
      </li>
     ))}
    </ol>
   </section>

   <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
    <Kpi icon={AlertTriangle} label="Rủi ro thương hiệu" value={String(crisis)} sub={crisis ? 'cần phản hồi trong 24h' : 'an toàn'} tone="text-red-500" />
    <Kpi icon={TrendingUp} label="Chủ đề đang lên" value={String(rising)} sub="cơ hội bắt trend" tone="text-amber-500" />
    <Kpi icon={Activity} label="Thảo luận 24h" value={`${ins.last24} bài`} sub={lift} tone="text-cyan-500" />
    <Kpi icon={PlayCircle} label="Lượt xem video liên quan" value={compact(ins.reach.videoViews)} sub={`${fmt(ins.reach.fbEngagement)} tương tác Fanpage đối thủ`} tone="text-blue-500" />
   </div>

   <div className="grid lg:grid-cols-5 gap-4">
    <section className="section-card lg:col-span-3">
     <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">Lượng thảo luận 7 ngày</h3>
     <p className="text-[11px] text-[var(--text-muted)] mb-6">Số bài báo và bài MXH liên quan mỗi ngày</p>
     <VolumeChart volume={ins.volume} />
    </section>
    <section className="section-card lg:col-span-2">
     <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">Thị phần thảo luận</h3>
     <p className="text-[11px] text-[var(--text-muted)] mb-4">Share of voice 7 ngày, so với đối thủ đang theo dõi</p>
     <BarRows rows={ins.sov.map(s => ({ label: s.name, value: s.value, accent: s.brand }))} unit="%" />
     <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)] mt-6 mb-3">Nguồn thảo luận</h3>
     <BarRows rows={ins.mix.map(m => ({ label: m.label, value: m.value }))} unit=" bài" />
    </section>
   </div>
  </div>
 );
}
