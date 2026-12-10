"use client";

import { useEffect, useRef, useState } from 'react';
import { seedSamples } from '@/lib/landing/images';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import type { Layer, QaIssue } from '@/lib/landing/types';
import { geneValue } from '@/lib/landing/genome';
import { useLandingStore } from '@/store/useLandingStore';
import PreviewFrame, { type PreviewHandle } from './PreviewFrame';
import { useBuildRun } from './useBuildRun';
import { Chip, GhostButton, Label, Panel, PrimaryButton } from './ui';

const LAYERS: Layer[] = ['layout', 'material', 'type', 'media', 'motion'];
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
type State = 'done' | 'run' | 'wait';

function Step({ n, state, title, sub, time, children }: { n: number; state: State; title: string; sub?: string; time?: string; children?: React.ReactNode }) {
  return (
    <li data-testid={`step-${n}`} data-state={state} className={`relative grid grid-cols-[22px_1fr_auto] gap-2.5 px-2 py-2.5 rounded-lg ${state === 'run' ? 'bg-cyan-500/[.06] ring-1 ring-linear-border' : ''}`}>
      <span className={`w-5 h-5 rounded-full grid place-items-center text-[10px] border ${state === 'done' ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-500' : state === 'run' ? 'border-cyan-400 text-cyan-500' : 'border-linear-border text-linear-text-muted'}`}>{state === 'done' ? '✓' : n}</span>
      <div className="min-w-0"><b className={`block text-[13px] font-semibold ${state === 'wait' ? 'text-linear-text-muted' : 'text-foreground'}`}>{title}</b>{sub && <small className="block text-[11.5px] text-linear-text-muted mt-0.5">{sub}</small>}{children}</div>
      <time className="text-[11px] text-linear-text-muted tabular-nums pt-0.5">{time ?? '—'}</time>
    </li>
  );
}

export default function BuildScreen() {
  const { t } = useLanguage();
  const { brief, decisions, genome: briefGenome, directions, chosen, imagePlan, system, events, html, setScreen } = useLandingStore();
  const direction = directions.find(d => d.id === chosen);
  const genome = system?.genome ?? briefGenome;
  const frame = useRef<PreviewHandle>(null);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [qa, setQa] = useState<{ checked: Set<string>; issues: QaIssue[]; js: number }>({ checked: new Set(), issues: [], js: 0 });
  // kiểm tra nhanh mỗi chương vừa hiện đủ 5 lớp (cùng bộ quét với scan.js, chạy ngay trong khung xem trước)
  const run = useBuildRun(frame, ch => {
    const w = frame.current?.window() as (Window & { __lsScan?: () => QaIssue[] }) | null;
    const found = (w?.__lsScan?.() ?? []).filter(i => i.chapter === ch);
    setQa(q => ({ ...q, checked: new Set(q.checked).add(ch), issues: [...q.issues, ...found] }));
  });

  // vào màn thì dựng, rời màn thì huỷ luồng (StrictMode gỡ-gắn lại cũng đi đúng đường này)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { run.start(); return run.cancel; }, []);
  // ảnh mẫu của bản demo: điền xong sau khi khung xem trước đã sẵn sàng thì đẩy thẳng vào khung
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (imagePlan) seedSamples(imagePlan.slots).then(m => frame.current?.setSlots(m)).catch(() => {}); }, []);

  // dựng xong và đã hiện hết lớp thì sang màn Xem trước
  useEffect(() => {
    if (!run.drained || run.running || run.error || !html) return;
    const id = setTimeout(() => setScreen('preview'), 1200);
    return () => clearTimeout(id);
  }, [run.drained, run.running, run.error, html, setScreen]);

  if (!brief || !direction) return null;
  const chapters = direction.chapters;
  const st4 = events.filter(e => e.type === 'stage' && e.stage === 4);
  const st4Done = st4.find(e => e.status !== 'start');
  const doneEv = events.find(e => e.type === 'done');
  const total = chapters.length;
  const doneChapters = chapters.filter(c => (run.shown[c.id]?.length ?? 0) >= LAYERS.length).length;
  const cur = run.current;
  const curPlan = chapters.find(c => c.id === cur?.chapter) ?? chapters[Math.min(doneChapters, total - 1)];
  const step6: State = doneEv && run.drained ? 'done' : run.shell ? 'run' : 'wait';
  const lastT = events.length ? events[events.length - 1].t : 0;
  const curLayers = run.shown[curPlan.id] ?? [];
  const label = (l: Layer) => t(`landing_studio.l_${l}` as TranslationKey);
  const count = (k: QaIssue['kind']) => qa.issues.filter(i => i.kind === k).length;

  return (
    <div data-testid="build-screen" className="flex flex-col gap-3 min-h-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Label>{t('landing_studio.tab')} · {t('landing_studio.b_direction')} {direction.id} · {direction.name}</Label>
          <h2 className="text-[22px] font-semibold text-foreground mt-1" style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}>{t('landing_studio.b_heading')} {brief.brand_name}</h2>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-2 h-8 px-3 rounded-full border border-cyan-400/25 bg-cyan-400/5 text-cyan-500 text-[12px] font-semibold">
            <i className={`w-[7px] h-[7px] rounded-full bg-cyan-400 ${run.running ? 'animate-pulse' : ''}`} />
            {step6 === 'done' ? t('landing_studio.b_done_pill') : <span>{t('landing_studio.building')} · {t('landing_studio.b_chapter')} <b className="tabular-nums">{curPlan.id}</b>/{String(total).padStart(2, '0')}</span>}
          </span>
          <span className="text-[13px] text-foreground tabular-nums">{mmss(lastT)}</span>
          <GhostButton onClick={() => run.setPaused(!run.paused)} className="!h-8">{run.paused ? t('landing_studio.b_resume') : t('landing_studio.b_pause')}</GhostButton>
          <PrimaryButton className="!h-8" disabled={!html} onClick={() => setScreen('preview')}>{t('landing_studio.b_draft')}</PrimaryButton>
        </div>
      </div>

      <div className="grid gap-3.5 min-h-0 grid-cols-1 xl:grid-cols-[292px_1fr_300px]">
        {/* cột trái: quy trình 7 bước + mục chờ bổ sung */}
        <aside className="flex flex-col gap-2.5 min-w-0">
          <div className="flex justify-between px-0.5"><Label>{t('landing_studio.b_process')}</Label><span className="text-[11.5px] text-linear-text-muted tabular-nums">{[true, true, true, !!st4Done, true, step6 === 'done', false].filter(Boolean).length}/7 {t('landing_studio.b_steps')}</span></div>
          <Panel className="p-1.5">
            <ol>
              <Step n={1} state="done" title={t('landing_studio.s1')} sub={`${brief.missing.length} ${t('landing_studio.s1_sub')}`} />
              <Step n={2} state="done" title={t('landing_studio.s2')} sub={`${decisions?.decisions.length ?? 0} ${t('landing_studio.s2_sub')}`} />
              <Step n={3} state="done" title={t('landing_studio.s3')} sub={`${t('landing_studio.s3_sub')} ${direction.id} · ${direction.name}`} />
              <Step n={4} state={st4Done ? 'done' : st4.length ? 'run' : 'wait'} title={t('landing_studio.s4')} time={st4Done ? mmss(st4Done.t) : undefined}
                sub={system ? `${system.fonts.length} font · ${system.colors.length} màu · ${Object.keys(system.materials).length} ${t('landing_studio.l_material').toLowerCase()}` : undefined} />
              <Step n={5} state="done" title={t('landing_studio.s5')} sub={`${imagePlan?.slots.length ?? 0} ${t('landing_studio.s5_sub')}`} />
              <Step n={6} state={step6} title={`${t('landing_studio.s6')} · ${total}`} sub={`${t('landing_studio.b_chapter')} ${curPlan.id} · ${curPlan.purpose}`} time={doneEv ? mmss(doneEv.t) : undefined}>
                <div className="h-[3px] rounded bg-linear-border mt-2 overflow-hidden"><i className="block h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-[width] duration-500" style={{ width: `${(doneChapters / total) * 100}%` }} /></div>
                <ul className="mt-2.5 grid gap-1">
                  {LAYERS.map(l => { const on = cur?.chapter === curPlan.id && cur.layer === l, ok = curLayers.some(x => x.layer === l);
                    return <li key={l} className={`flex items-center gap-2 text-[12px] ${on ? 'text-foreground' : ok ? 'text-linear-text-muted' : 'text-linear-text-muted/70'}`}><i className={`w-3 h-3 rounded-[3px] border ${on ? 'border-cyan-400 bg-cyan-400/40' : ok ? 'border-emerald-400/50 bg-emerald-400/15' : 'border-linear-border'}`} />{label(l)}</li>; })}
                </ul>
              </Step>
              <Step n={7} state="wait" title={t('landing_studio.s7')} sub={t('landing_studio.s7_sub')} />
            </ol>
          </Panel>
          {brief.missing.length > 0 && (
            <Panel className="p-3">
              <Label className="!text-amber-500">{t('landing_studio.missing')}</Label>
              <div className="flex flex-wrap gap-1.5 mt-2">{brief.missing.map(m => <Chip key={m} tone="warn">{t(`landing_studio.m_${m}` as TranslationKey)}</Chip>)}</div>
              <p className="text-[11.5px] text-linear-text-muted mt-2">{t('landing_studio.gaps_note')}</p>
            </Panel>
          )}
        </aside>

        {/* giữa: khung trình duyệt + dải chương */}
        <main className="flex flex-col gap-3 min-w-0">
          <Panel className="flex flex-col overflow-hidden h-[clamp(340px,calc(100vh-470px),620px)]">
            <div className="flex items-center gap-3 h-[38px] px-3 border-b border-linear-border">
              <span className="flex gap-1.5">{[0, 1, 2].map(i => <i key={i} className="w-[9px] h-[9px] rounded-full bg-linear-border" />)}</span>
              <div className="flex-1 max-w-[340px] mx-auto h-6 rounded-md border border-linear-border flex items-center justify-center gap-2 text-[11.5px] text-linear-text-muted truncate">
                {brief.brand_name} · {t('landing_studio.preview_url')} <u className="no-underline text-[10px] font-semibold px-1.5 rounded bg-amber-400/10 text-amber-500">{t('landing_studio.not_published')}</u>
              </div>
              <div className="flex border border-linear-border rounded-md p-0.5 text-[11px]">
                {(['desktop', 'mobile'] as const).map(d => <button key={d} type="button" onClick={() => setDevice(d)} className={`px-2 py-0.5 rounded ${device === d ? 'bg-slate-500/15 text-foreground' : 'text-linear-text-muted'}`}>{t(`landing_studio.${d}`)}</button>)}
              </div>
            </div>
            <div className="relative flex-1 min-h-0 p-3.5 dark:bg-[radial-gradient(80%_80%_at_50%_50%,rgba(16,26,46,.6),transparent)] bg-slate-500/5">
              {run.shell && <PreviewFrame ref={frame} shell={run.shell} device={device} title={t('landing_studio.preview_label')} onError={() => setQa(q => ({ ...q, js: q.js + 1 }))} />}
              {cur && (
                <div data-testid="callout" className="absolute left-6 bottom-6 max-w-[280px] px-2.5 py-2 rounded-lg bg-slate-950/90 border border-cyan-400/35 text-[11.5px] leading-snug text-slate-100 shadow-lg">
                  <b className="block text-[9.5px] font-bold tracking-[.09em] uppercase text-cyan-400 mb-0.5">{cur.chapter} · {label(cur.layer)}</b>{cur.detail}
                </div>
              )}
            </div>
          </Panel>
          <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
            {chapters.map(c => { const n = run.shown[c.id]?.length ?? 0, state: State = n >= LAYERS.length ? 'done' : n > 0 || cur?.chapter === c.id ? 'run' : 'wait';
              return (
                <li key={c.id} data-testid="chapter-frame" data-state={state} title={c.purpose}
                  className={`relative aspect-[16/10] rounded-md border overflow-hidden bg-linear-surface ${state === 'run' ? 'border-cyan-400 shadow-[0_0_0_3px_rgba(34,211,238,.12)]' : 'border-linear-border'}`}>
                  <i className="absolute left-0 top-0 h-[2px] bg-cyan-400 transition-[width] duration-500" style={{ width: `${(n / LAYERS.length) * 100}%` }} />
                  {state === 'done' && <span className="absolute right-1 top-1 w-4 h-4 rounded-full grid place-items-center bg-emerald-400/15 text-emerald-500 text-[9px]">✓</span>}
                  <span className={`absolute left-0 right-0 bottom-0 flex items-center gap-1 px-1.5 pb-1 text-[10px] font-semibold ${state === 'wait' ? 'text-linear-text-muted' : 'text-foreground'}`}>{c.id}<s className="no-underline font-medium opacity-75 truncate">{c.purpose}</s></span>
                </li>
              ); })}
          </ol>
        </main>

        {/* cột phải: đang áp dụng, hệ thống thiết kế, kiểm tra */}
        <aside className="flex flex-col gap-2.5 min-w-0">
          <div className="flex justify-between px-0.5"><Label>{t('landing_studio.applying')}</Label><span className="text-[11.5px] text-linear-text-muted tabular-nums">{t('landing_studio.b_chapter')} {curPlan.id}</span></div>
          <Panel className="p-1.5">
            <dl>{LAYERS.map(l => { const x = curLayers.find(s => s.layer === l), on = cur?.chapter === curPlan.id && cur.layer === l;
              return <div key={l} className={`grid grid-cols-[84px_1fr] gap-2.5 px-2.5 py-1.5 rounded-lg text-[12px] border-l-2 ${on ? 'bg-cyan-500/[.06] border-cyan-400' : 'border-transparent'}`}><dt className="text-linear-text-muted">{label(l)}</dt><dd className={on ? 'text-foreground' : 'text-linear-text-muted'}>{x?.detail ?? '—'}</dd></div>; })}</dl>
          </Panel>
          {system && <>
            <div className="flex justify-between px-0.5"><Label>{t('landing_studio.system')}</Label><span className="text-[11.5px] text-linear-text-muted">{t('landing_studio.from_dna')}</span></div>
            <Panel className="p-3">
              <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${system.colors.length}, 1fr)` }}>
                {system.colors.map(c => <div key={c.hex + c.role}><div className="h-6 rounded-md ring-1 ring-white/10" style={{ background: c.hex }} /><div className="text-[10px] text-linear-text-muted mt-1 leading-tight"><b className="block text-foreground/80 font-semibold truncate">{c.name}</b>{c.share}%</div></div>)}
              </div>
              <div className="flex h-1 rounded overflow-hidden mt-2.5">{system.colors.map(c => <i key={c.hex + c.role} style={{ flex: c.share, background: c.hex }} />)}</div>
              <div className="h-px bg-linear-border my-2.5" />
              <p className="text-[11px] text-linear-text-muted">{system.fonts.map(f => f.family).join(' · ')}</p>
              <p className="text-[12px] font-semibold text-foreground mt-1.5">{t(`landing_studio.motion_${system.motion}` as TranslationKey)}</p>
              {genome && <p data-testid="genome-summary" className="text-[11px] text-linear-text-muted mt-1.5 leading-snug">{(['grid', 'shape', 'motion', 'texture', 'object'] as const).map(g => geneValue(genome, g, t)).join(' · ')}</p>}
            </Panel>
          </>}
          <div className="flex justify-between px-0.5"><Label>{t('landing_studio.qa_title')}</Label><span className="text-[11.5px] text-linear-text-muted tabular-nums">{qa.checked.size}/{total}</span></div>
          <Panel className="px-3 pb-3 pt-1.5">
            {([['qa_overlap', count('overlap')], ['qa_clip', count('clip')], ['qa_overflow', count('overflow')], ['qa_js', qa.js]] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 border-b border-linear-border last:border-0 text-[12px] text-linear-text-muted"><span>{t(`landing_studio.${k}`)}</span><b className={`tabular-nums font-semibold ${v ? 'text-amber-500' : 'text-emerald-500'}`}>{v}</b></div>
            ))}
            <div className="h-[3px] rounded bg-linear-border mt-2 overflow-hidden"><i className="block h-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: `${(qa.checked.size / total) * 100}%` }} /></div>
          </Panel>
        </aside>
      </div>

      {run.error && (
        <Panel className="p-4 border-red-400/40 flex items-center justify-between gap-4" >
          <div role="alert"><b className="text-sm text-red-400">{t('landing_studio.error_title')}</b><p className="text-[12.5px] text-linear-text-muted mt-0.5">{run.error.title}{run.error.detail ? ` · ${run.error.detail}` : ''}</p></div>
          <GhostButton onClick={run.start}>{t('landing_studio.retry')}</GhostButton>
        </Panel>
      )}
    </div>
  );
}
