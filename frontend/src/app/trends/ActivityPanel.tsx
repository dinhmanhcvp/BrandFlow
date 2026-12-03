"use client";

import React, { useEffect, useRef, useState } from 'react';
import {
 Newspaper, Users, Video, MessageCircle, MapPin, PlayCircle, Store, Search, CheckCircle2,
 Inbox, Copy, Filter, Layers, Gauge, Bell, Bot, Clock,
} from 'lucide-react';
import type { FeedItem, FeedSrc, TrendSnapshot } from '@/types/trends';

const SRC: Record<FeedSrc, { icon: React.ElementType; label: string }> = {
 news: { icon: Newspaper, label: 'Báo điện tử' },
 fb_group: { icon: Users, label: 'Nhóm Facebook' },
 tiktok: { icon: Video, label: 'TikTok' },
 threads: { icon: MessageCircle, label: 'Threads' },
 maps: { icon: MapPin, label: 'Đánh giá' },
 youtube: { icon: PlayCircle, label: 'YouTube' },
 fanpage: { icon: Store, label: 'Fanpage đối thủ' },
 gtrends: { icon: Search, label: 'Google Trends' },
 brand: { icon: CheckCircle2, label: 'Thương hiệu' },
};

const STAGES = [
 { key: 'collected', icon: Inbox, label: 'Thu thập', hint: 'báo, nhóm FB, TikTok, đánh giá' },
 { key: 'duplicates', icon: Copy, label: 'Lọc trùng', hint: 'bài đăng lại, chia sẻ lại' },
 { key: 'dropped', icon: Filter, label: 'AI loại nhiễu', hint: 'trùng chữ, tai nạn, scandal' },
 { key: 'clustered', icon: Layers, label: 'Gom cụm', hint: 'bài vào đúng chủ đề' },
 { key: 'rising', icon: Gauge, label: 'Chấm tăng tốc', hint: 'chủ đề đang lên' },
 { key: 'alerts', icon: Bell, label: 'Cảnh báo', hint: 'tin Telegram đã gửi' },
] as const;

const FILTERS = [
 { key: 'all', label: 'Tất cả' },
 { key: 'clustered', label: 'Vào chủ đề' },
 { key: 'removed', label: 'Bị lọc' },
 { key: 'channel', label: 'Kênh khác' },
] as const;

function StatusChip({ f, nextScan }: { f: FeedItem; nextScan?: string | null }) {
 const st = f.status;
 const base = 'inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border max-w-full';
 switch (st.kind) {
  case 'pending':
   return <span className={`${base} moscow-should`}><span className="w-1.5 h-1.5 rounded-full bg-amber-400 motion-safe:animate-pulse" />Chờ lượt quét{nextScan ? ` ${nextScan}` : ''}</span>;
  case 'clustered':
   return <span className={`${base} text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 border-cyan-500/20`}><span className="truncate">Vào chủ đề: {st.title}</span></span>;
  case 'duplicate':
   return <span className={`${base} moscow-could`}>Trùng · đăng lại từ {st.of}</span>;
  case 'dropped':
   return <span className={`${base} moscow-must`}>Loại · {st.reason}</span>;
  case 'channel':
   return <span className={`${base} text-blue-700 dark:text-blue-300 bg-blue-500/10 border-blue-500/20`}>Đưa vào {st.channel}</span>;
  case 'action':
   return <span className={`${base} text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/20`}>Thương hiệu đã phản hồi</span>;
 }
}

function Feed({ feed, nextScan }: { feed: FeedItem[]; nextScan?: string | null }) {
 const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');
 const items = feed.filter(f => {
  const k = f.status.kind;
  if (filter === 'clustered') return k === 'clustered' || k === 'action';
  if (filter === 'removed') return k === 'duplicate' || k === 'dropped';
  if (filter === 'channel') return k === 'channel';
  return true;
 });
 return (
  <section className="section-card !p-0 lg:col-span-3 flex flex-col" aria-labelledby="feed-title">
   <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-[var(--border)]">
    <div>
     <h3 id="feed-title" className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">Luồng bài đổ về</h3>
     <p className="text-[11px] text-[var(--text-muted)]">{feed.length} bài hôm nay · mới nhất ở trên</p>
    </div>
    <div className="flex gap-1" role="tablist" aria-label="Lọc luồng bài">
     {FILTERS.map(f => (
      <button key={f.key} role="tab" aria-selected={filter === f.key} onClick={() => setFilter(f.key)}
       className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors ${filter === f.key ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300' : 'border-transparent text-[var(--text-muted)] hover:text-[var(--foreground)]'}`}>
       {f.label}
      </button>
     ))}
    </div>
   </div>
   <ol className="flex-1 max-h-[520px] overflow-y-auto divide-y divide-[var(--border)]" aria-live="polite">
    {!items.length && <li className="px-5 py-10 text-center text-sm text-[var(--text-muted)]">Chưa có bài mới nào trong mục này.</li>}
    {items.map(f => {
     const { icon: Icon, label } = SRC[f.src] ?? SRC.news;
     const faded = f.status.kind === 'duplicate' || f.status.kind === 'dropped';
     return (
      <li key={f.id} className={`px-5 py-3 ${f.status.kind === 'pending' ? 'bg-amber-500/[0.04]' : ''} ${f.src === 'brand' ? 'bg-emerald-500/[0.05]' : ''}`}>
       <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)] mb-1">
        <span className="font-mono tabular-nums text-[var(--foreground)]">{f.at}</span>
        <Icon className="w-3.5 h-3.5" aria-hidden /><span className="sr-only">{label}</span>
        <span className="font-semibold text-[var(--foreground)] truncate">{f.source}</span>
        {f.views !== undefined && <span>· {f.views.toLocaleString('vi-VN')} lượt xem</span>}
       </div>
       <p className={`text-[13px] leading-snug mb-1.5 ${faded ? 'text-[var(--text-muted)] line-through decoration-[var(--text-muted)]/40' : 'text-[var(--foreground)]'}`}>
        {f.src === 'news' || f.src === 'gtrends' ? f.text : `“${f.text}”`}
       </p>
       <StatusChip f={f} nextScan={nextScan} />
      </li>
     );
    })}
   </ol>
  </section>
 );
}

function SentAlerts({ snap, linked }: { snap: TrendSnapshot; linked: boolean }) {
 const alerts = snap.alerts ?? [];
 const listRef = useRef<HTMLOListElement>(null);
 useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [alerts.length]);
 return (
  <section className="lg:col-span-2 section-card !p-0 flex flex-col" aria-labelledby="tele-title">
   <div className="flex items-center gap-3 px-5 py-3 border-b border-[var(--border)]">
    <div className="w-9 h-9 rounded-full gradient-ai-bg flex items-center justify-center shrink-0"><Bot className="w-5 h-5" aria-hidden /></div>
    <div className="min-w-0">
     <h3 id="tele-title" className="text-sm font-semibold text-[var(--foreground)]">Tin đã gửi tới Telegram</h3>
     <p className="text-[11px] text-[var(--text-muted)]">{linked ? 'Đã kết nối' : 'Chưa kết nối'} · {alerts.length} tin hôm nay</p>
    </div>
   </div>
   <ol ref={listRef} className="flex-1 max-h-[520px] overflow-y-auto px-4 py-4 space-y-2.5 bg-[#e7ebf0]/60 dark:bg-[#0e1621]/60" aria-live="polite">
    {!alerts.length && (
     <li className="text-center text-[12px] text-[var(--text-muted)] mt-8 px-6">
      Chưa có tin nào hôm nay. Bản tin sáng gửi ở lượt quét đầu tiên sau 8h; khủng hoảng và chủ đề đang lên được báo ngay khi phát hiện.
     </li>
    )}
    {alerts.map((a, i) => (
     <li key={`${a.at}-${i}`} className={`max-w-[95%] rounded-2xl rounded-tl-md px-3 py-2 bg-white dark:bg-[#182533] shadow-sm ${i === alerts.length - 1 ? 'motion-safe:animate-slide-up' : ''}`}>
      <p className="text-[13px] leading-snug whitespace-pre-line text-slate-900 dark:text-slate-100 break-words">{a.text}</p>
      <p className="text-[10px] text-right text-slate-400 mt-1 tabular-nums">{a.at}</p>
     </li>
    ))}
   </ol>
  </section>
 );
}

/** Hoạt động hôm nay của Radar: các bước mỗi lượt quét, luồng bài và tin Telegram. Ẩn khi API không trả feed. */
export default function ActivityPanel({ snap, linked }: { snap: TrendSnapshot; linked: boolean }) {
 const scans = snap.scans ?? [];
 const last = scans[0];
 // khi có lượt quét mới: các bước sáng lần lượt
 const [pulseAt, setPulseAt] = useState(0);
 const [now, setNow] = useState(0);
 const seen = useRef(scans.length);
 useEffect(() => {
  if (scans.length !== seen.current) { seen.current = scans.length; setPulseAt(Date.now()); }
 }, [scans.length]);
 useEffect(() => {
  if (!pulseAt) return;
  const id = setInterval(() => setNow(Date.now()), 200);
  const stop = setTimeout(() => clearInterval(id), STAGES.length * 260 + 300);
  return () => { clearInterval(id); clearTimeout(stop); };
 }, [pulseAt]);
 const active = pulseAt && now - pulseAt < STAGES.length * 260 ? Math.floor((now - pulseAt) / 260) : -1;

 if (!snap.feed) return null;
 const t = snap.totals;
 const values: Record<(typeof STAGES)[number]['key'], number> = {
  collected: t?.collected ?? 0, duplicates: t?.duplicates ?? 0, dropped: t?.dropped ?? 0, clustered: t?.clustered ?? 0,
  rising: (snap.signals ?? []).filter(s => s.rising).length, alerts: t?.alerts ?? 0,
 };

 return (
  <div className="space-y-4">
   <section className="section-card" aria-label="Các bước xử lý của mỗi lượt quét">
    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
     <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">Hôm nay Radar đã xử lý</h3>
     <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
      {last
       ? <>Lượt #{last.no} lúc {last.at}: {last.fresh} bài mới · {last.duplicates} trùng · {last.dropped} loại · {last.touched} chủ đề cập nhật · {last.alerts} cảnh báo</>
       : <>Lượt quét đầu tiên lúc {snap.next_scan ?? '06:30'}</>}
      {snap.next_scan && last ? <> · lượt tiếp theo {snap.next_scan}</> : null}
     </p>
    </div>
    <ol className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2">
     {STAGES.map((st, i) => (
      <li key={st.key} className={`rounded-xl border px-3 py-2.5 transition-all duration-200 ${active === i ? 'border-cyan-500/60 bg-cyan-500/10 glow-cyan' : 'border-[var(--border)]'}`}>
       <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--foreground)]">
        <span className="text-[10px] text-[var(--text-muted)] tabular-nums">{i + 1}</span><st.icon className="w-3.5 h-3.5 text-cyan-500" aria-hidden />{st.label}
       </div>
       <div className="font-heading text-xl font-bold tabular-nums text-[var(--foreground)] mt-0.5">{values[st.key]}</div>
       <div className="text-[10px] text-[var(--text-muted)] leading-tight">{st.hint}</div>
      </li>
     ))}
    </ol>
    {scans.length > 1 && (
     <details className="mt-3 text-[11px] text-[var(--text-muted)]">
      <summary className="cursor-pointer select-none inline-flex items-center gap-1"><Clock className="w-3 h-3" aria-hidden />Nhật ký {scans.length} lượt quét hôm nay</summary>
      <ul className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-1 tabular-nums">
       {scans.map(s => (
        <li key={s.no}>#{s.no} {s.at} · {s.fresh} mới · {s.duplicates} trùng · {s.dropped} loại · {s.touched} chủ đề{s.alerts ? ` · ${s.alerts} cảnh báo` : ''}</li>
       ))}
      </ul>
     </details>
    )}
   </section>

   <div className="grid lg:grid-cols-5 gap-4 items-start">
    <Feed feed={snap.feed} nextScan={snap.next_scan} />
    <SentAlerts snap={snap} linked={linked} />
   </div>
  </div>
 );
}
