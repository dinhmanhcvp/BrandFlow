"use client";

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Radar, RefreshCw, Send, AlertTriangle, TrendingUp, ExternalLink, Unlink, Activity, PlayCircle, Users, Search } from 'lucide-react';
import { apiBase, authHeaders } from '@/lib/landing/api';
import ActivityPanel from './ActivityPanel';
import ExecutivePanel from './ExecutivePanel';
import { fmtX } from '@/lib/trends/insights';
import type { TelegramStatus, TrendSignal, TrendSnapshot } from '@/types/trends';

const KIND_LABEL: Record<string, string> = {
 product: 'Sản phẩm', competitor: 'Đối thủ', industry: 'Ngành', tiktok: 'TikTok', social_trend: 'Trend MXH',
};

const REFRESH_MS = 60_000; // backend quét 30 phút/lần; làm mới 1 phút để thấy bài mới sớm

async function call<T>(path: string, method = 'GET'): Promise<T> {
 const r = await fetch(`${apiBase()}/api/trends${path}`, { method, headers: authHeaders() });
 if (!r.ok) {
  let detail = '';
  try { detail = (await r.json()).detail; } catch { /* thân lỗi không phải JSON */ }
  throw Object.assign(new Error(detail || `Lỗi ${r.status}`), { status: r.status });
 }
 return r.json() as Promise<T>;
}

function Sparkline({ daily, tone }: { daily: number[]; tone: string }) {
 const max = Math.max(1, ...daily);
 const pts = daily.map((v, i) => [(i / (daily.length - 1)) * 76 + 2, 26 - (v / max) * 22] as const);
 const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
 return (
  <div className="shrink-0 text-right">
   <svg width="80" height="28" viewBox="0 0 80 28" role="img" aria-label={`Số bài 7 ngày qua: ${daily.join(', ')}`} className={tone}>
    <polygon points={`2,26 ${line} 78,26`} fill="currentColor" opacity="0.12" />
    <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill="currentColor" />
   </svg>
   <div className="text-[10px] text-[var(--text-muted)] mt-0.5">7 ngày</div>
  </div>
 );
}

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
 return <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${className}`}>{children}</span>;
}

function SignalCard({ s, variant, i }: { s: TrendSignal; variant: 'crisis' | 'rising' | 'normal'; i: number }) {
 const accent = {
  crisis: 'border-red-300 dark:border-red-500/30 glow-amber',
  rising: 'border-amber-200 dark:border-amber-500/20',
  normal: '',
 }[variant];
 const tone = variant === 'crisis' ? 'text-red-500' : variant === 'rising' ? 'text-amber-500' : 'text-cyan-500';
 return (
  <motion.li initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
   className={`section-card !p-4 ${accent}`}>
   <div className="flex items-start gap-4">
    <div className="min-w-0 flex-1">
     <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
      {variant === 'crisis' && <Pill className="moscow-must">Khủng hoảng</Pill>}
      {variant === 'rising' && <Pill className="moscow-should">Đang lên{s.velocity ? ` ×${fmtX(s.velocity)}` : ''}</Pill>}
      {s.is_new && <Pill className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20">Mới</Pill>}
      {KIND_LABEL[s.kind] && <Pill className="moscow-could">{KIND_LABEL[s.kind]}</Pill>}
     </div>
     <a href={s.url} target="_blank" rel="noopener noreferrer"
      className="font-heading text-[15px] font-semibold leading-snug text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
      {s.title}<ExternalLink className="inline w-3 h-3 ml-1 -mt-0.5 opacity-50" aria-hidden />
     </a>
     <div className="text-xs text-[var(--text-muted)] mt-1">
      {s.source}{s.outlets ? ` · ${s.outlets} nguồn đưa tin` : ''}{s.daily ? ` · ${s.daily[s.daily.length - 1]} bài 24h qua` : ''}
     </div>
     {s.action_24h && (
      <div className="mt-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-3 py-2 text-[13px] text-[var(--foreground)]">
       <span className="font-semibold text-gradient-cyan-blue">Gợi ý 24h · </span>{s.action_24h}
      </div>
     )}
    </div>
    {s.daily && <Sparkline daily={s.daily} tone={tone} />}
   </div>
  </motion.li>
 );
}

function Section({ title, icon: Icon, tone, children }: { title: string; icon: React.ElementType; tone: string; children: React.ReactNode }) {
 return (
  <section className="space-y-3">
   <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 text-[var(--foreground)]"><Icon className={`w-4 h-4 ${tone}`} aria-hidden />{title}</h2>
   {children}
  </section>
 );
}

export default function TrendsPage() {
 const [snap, setSnap] = useState<TrendSnapshot | null>(null);
 const [tele, setTele] = useState<TelegramStatus | null>(null);
 const [loading, setLoading] = useState(true);
 const [busy, setBusy] = useState(false);
 const [notice, setNotice] = useState<{ msg: string; noDna?: boolean } | null>(null);

 const load = useCallback(async (path = '', method = 'GET', quiet = false) => {
  if (!quiet) setBusy(true);
  try {
   setSnap(await call<TrendSnapshot>(path, method));
   setNotice(null);
  } catch (e) {
   const err = e as Error & { status?: number };
   if (!quiet) setNotice({ msg: err.message, noDna: err.status === 404 && err.message.includes('Brand DNA') });
  } finally {
   setBusy(false);
   setLoading(false);
  }
 }, []);

 useEffect(() => {
  load();
  call<TelegramStatus>('/telegram').then(setTele).catch(() => undefined);
  const id = setInterval(() => load('', 'GET', true), REFRESH_MS);
  return () => clearInterval(id);
 }, [load]);

 const scan = () => load('/scan', 'POST');
 const connect = async () => {
  try {
   const { url } = await call<{ url: string }>('/telegram/link', 'POST');
   window.open(url, '_blank', 'noopener');
   setNotice({ msg: 'Bấm "Start" trong Telegram để hoàn tất, rồi tải lại trang này.' });
  } catch (e) { setNotice({ msg: (e as Error).message }); }
 };
 const disconnect = async () => {
  await call('/telegram', 'DELETE').catch(() => null);
  setTele(t => t && { ...t, linked: false });
 };

 const signals = snap?.signals ?? [];
 const crisis = snap?.crisis ?? [];
 const rising = signals.filter(s => s.rising);
 const rest = signals.filter(s => !s.rising);

 return (
  <div className="page-container max-w-6xl min-h-full space-y-8">
   <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
    <div>
     <span className="page-badge text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 border-cyan-500/20">
      <span className="relative flex w-2 h-2 mr-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-60" /><span className="relative inline-flex rounded-full w-2 h-2 bg-cyan-500" /></span>
      Lắng nghe gần thời gian thực
     </span>
     <h1 className="page-title flex items-center"><Radar className="w-7 h-7 mr-3 text-cyan-600" aria-hidden />Radar <span className="gradient-ai-text ml-2">Trend</span></h1>
     <p className="page-desc">
      {snap?.product || snap?.industry ? <>Đang theo dõi <b className="text-[var(--foreground)]">{snap.product || snap.industry}</b> · tin tức, Google Trends, YouTube, Fanpage đối thủ{snap.scanned_at ? ` · quét lúc ${snap.scanned_at.slice(11)}` : ''}</> : 'Theo dõi trend cho Brand DNA của bạn'}
     </p>
    </div>
    <div className="flex flex-wrap gap-2">
     <button onClick={scan} disabled={busy} className="btn-secondary gap-2">
      <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} aria-hidden />Quét ngay
     </button>
     {tele?.linked ? (
      <button onClick={disconnect} className="btn-secondary gap-2"><Unlink className="w-4 h-4" aria-hidden />Ngắt Telegram</button>
     ) : tele?.enabled ? (
      <button onClick={connect} className="btn-primary btn-shine gap-2"><Send className="w-4 h-4" aria-hidden />Nhận cảnh báo qua Telegram</button>
     ) : null}
    </div>
   </header>

   {notice && (
    <div role="status" className="section-card !p-4 border-cyan-500/30 text-sm text-[var(--foreground)]">
     {notice.msg} {notice.noDna && <Link href="/onboarding" className="font-semibold text-cyan-600 dark:text-cyan-400 underline">Làm onboarding →</Link>}
    </div>
   )}

   {loading ? (
    <div className="space-y-3" role="status" aria-label="Đang quét">
     <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[0, 1, 2, 3].map(i => <div key={i} className="skeleton h-20" />)}</div>
     {[0, 1, 2].map(i => <div key={i} className="skeleton h-24" />)}
     <p className="text-xs text-[var(--text-muted)]">Đang quét tin tức và mạng xã hội, lần đầu có thể mất tới 1 phút…</p>
    </div>
   ) : snap && (
    <>
     <ExecutivePanel snap={snap} />
     <ActivityPanel snap={snap} linked={!!tele?.linked} />

     {!!crisis.length && (
      <Section title="Khủng hoảng cần xử lý" icon={AlertTriangle} tone="text-red-500">
       <ul className="space-y-3">{crisis.map((s, i) => <SignalCard key={s.url + i} s={s} variant="crisis" i={i} />)}</ul>
      </Section>
     )}
     {!!rising.length && (
      <Section title="Đang lên" icon={TrendingUp} tone="text-amber-500">
       <ul className="space-y-3">{rising.map((s, i) => <SignalCard key={s.url + i} s={s} variant="rising" i={i} />)}</ul>
      </Section>
     )}
     {!!rest.length && (
      <Section title="Tín hiệu 7 ngày qua" icon={Activity} tone="text-cyan-500">
       <ul className="space-y-3">{rest.map((s, i) => <SignalCard key={s.url + i} s={s} variant="normal" i={i} />)}</ul>
      </Section>
     )}
     {!signals.length && !crisis.length && (
      <div className="section-card text-sm text-[var(--text-muted)]">Chưa thấy tín hiệu liên quan trong 7 ngày qua. Radar sẽ tiếp tục quét mỗi 30 phút.</div>
     )}

     <div className="grid md:grid-cols-3 gap-4">
      {!!snap.google_trends?.length && (
       <div className="glassbox-card section-card">
        <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-3 text-[var(--foreground)]"><Search className="w-4 h-4 text-blue-500" aria-hidden />Google Trends VN</h3>
        <div className="flex flex-wrap gap-2">{snap.google_trends.map(t => <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-300">{t}</span>)}</div>
       </div>
      )}
      {!!snap.social?.length && (
       <div className="section-card">
        <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-3 text-[var(--foreground)]"><PlayCircle className="w-4 h-4 text-red-500" aria-hidden />YouTube VN</h3>
        <ul className="space-y-2.5">{snap.social.map((v, i) => (
         <li key={v.url + i} className="text-sm">
          <a href={v.url} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-400">{v.title}</a>
          <div className="text-xs text-[var(--text-muted)]">{v.source} · {(v.views ?? 0).toLocaleString('vi-VN')} lượt xem{v.kind === 'youtube_trending' ? ' · Thịnh hành' : ''}</div>
         </li>
        ))}</ul>
       </div>
      )}
      {!!snap.facebook?.length && (
       <div className="section-card">
        <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-3 text-[var(--foreground)]"><Users className="w-4 h-4 text-blue-600" aria-hidden />Fanpage đối thủ</h3>
        <ul className="space-y-2.5">{snap.facebook.map((p, i) => (
         <li key={p.url + i} className="text-sm">
          <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-medium text-[var(--foreground)] hover:text-cyan-600 dark:hover:text-cyan-400 line-clamp-2">{p.title}</a>
          <div className="text-xs text-[var(--text-muted)]">{p.source} · {(p.likes ?? 0).toLocaleString('vi-VN')} thích · {(p.comments ?? 0).toLocaleString('vi-VN')} bình luận</div>
         </li>
        ))}</ul>
       </div>
      )}
     </div>
    </>
   )}
  </div>
 );
}
