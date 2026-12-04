"use client";

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { isDemoReplay, postAssemble, postChapter } from '@/lib/landing/api';
import { exportHtml } from '@/lib/landing/export';
import { getImageBlob, listSlots } from '@/lib/landing/images';
import { failingChapters, runQa } from '@/lib/landing/qa';
import type { ChapterSpec, QaIssue } from '@/lib/landing/types';
import { useLandingStore } from '@/store/useLandingStore';
import PreviewFrame from './PreviewFrame';
import { Chip, GhostButton, Label, Panel, PrimaryButton, Spinner } from './ui';

export const AUTO_ROUNDS = 2;

export default function PreviewScreen() {
  const { t } = useLanguage();
  const { brief, directions, chosen, imagePlan, system, chapters, html, qa, set } = useLandingStore();
  const direction = directions.find(d => d.id === chosen);
  const replay = isDemoReplay(brief?.brand_name);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [phase, setPhase] = useState<'idle' | 'checking' | 'fixing'>('idle');
  const [round, setRound] = useState(0);
  const [filled, setFilled] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { listSlots().then(setFilled).catch(() => setFilled([])); }, []);

  // làm lại các chương lỗi rồi ráp lại trang
  const regenerate = async (failing: Record<string, QaIssue[]>, specs: ChapterSpec[]) => {
    const s = useLandingStore.getState();
    if (!s.brief || !s.system || !direction) return { specs, html: s.html! };
    let next = specs;
    for (const [id, issues] of Object.entries(failing)) {
      const r = await postChapter(s.brief, s.system, direction, id, issues);
      next = next.map(c => (c.id === id ? r.spec : c));
    }
    const page = await postAssemble(s.brief, s.system, next);
    set({ chapters: next, html: page });
    return { specs: next, html: page };
  };

  // cổng bước 7: kiểm tra, tự làm lại chương lỗi tối đa 2 vòng, sau đó mới để người dùng quyết định
  const gate = async (manual?: Record<string, QaIssue[]>) => {
    let page = useLandingStore.getState().html, specs = useLandingStore.getState().chapters;
    if (!page) return;
    setError(null);
    try {
      if (manual) { setPhase('fixing'); ({ specs, html: page } = await regenerate(manual, specs)); }
      for (let r = 0; ; r++) {
        setPhase('checking'); setRound(r);
        const reports = await runQa(page);
        set({ qa: reports });
        const failing = failingChapters(reports);
        // bản phát lại không có trợ lý để viết lại chương: chỉ báo lỗi, người dùng tự bấm làm lại
        if (manual || replay || !Object.keys(failing).length || r >= AUTO_ROUNDS) break;
        setPhase('fixing');
        ({ specs, html: page } = await regenerate(failing, specs));
      }
    } catch (e) { setError((e as Error).message); } finally { setPhase('idle'); }
  };

  const started = useRef(false); // StrictMode chạy effect hai lần: chỉ kiểm một lần
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!started.current && !qa.length) { started.current = true; gate(); } }, []);

  const download = async () => {
    if (!html) return;
    const blob = await exportHtml(html, imagePlan?.slots.map(s => s.slot) ?? [], getImageBlob);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(brief?.brand_name || 'landing').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-landing.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  if (!brief || !html || !direction) return null;
  const failing = failingChapters(qa);
  const missingSlots = (imagePlan?.slots ?? []).filter(s => !filled.includes(s.slot));

  return (
    <div data-testid="preview-screen" className="flex flex-col gap-3 min-h-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Label>{t('landing_studio.p_label')}</Label>
          <h2 className="text-[22px] font-semibold text-foreground mt-1" style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}>{brief.brand_name} · {direction.name}</h2>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex border border-linear-border rounded-md p-0.5 text-[11px]">
            {(['desktop', 'mobile'] as const).map(d => <button key={d} type="button" onClick={() => setDevice(d)} className={`px-2 py-0.5 rounded ${device === d ? 'bg-slate-500/15 text-foreground' : 'text-linear-text-muted'}`}>{t(`landing_studio.${d}`)}</button>)}
          </div>
          <GhostButton className="!h-8" onClick={() => set({ screen: 'build' })}>← {t('landing_studio.back')}</GhostButton>
          <PrimaryButton className="!h-8" onClick={download}>{t('landing_studio.p_download')}</PrimaryButton>
        </div>
      </div>

      <div className="grid gap-3.5 grid-cols-1 xl:grid-cols-[1fr_320px] min-h-0">
        <Panel className="flex flex-col overflow-hidden h-[clamp(380px,calc(100vh-380px),720px)]">
          <div className="flex items-center gap-3 h-[38px] px-3 border-b border-linear-border">
            <span className="flex gap-1.5">{[0, 1, 2].map(i => <i key={i} className="w-[9px] h-[9px] rounded-full bg-linear-border" />)}</span>
            <div className="flex-1 max-w-[340px] mx-auto h-6 rounded-md border border-linear-border flex items-center justify-center gap-2 text-[11.5px] text-linear-text-muted truncate">
              {brief.brand_name} · {t('landing_studio.preview_url')} <u className="no-underline text-[10px] font-semibold px-1.5 rounded bg-amber-400/10 text-amber-500">{t('landing_studio.not_published')}</u>
            </div>
          </div>
          <div className="flex-1 min-h-0 p-3.5"><PreviewFrame shell={html} device={device} title={t('landing_studio.preview_label')} /></div>
        </Panel>

        <aside className="flex flex-col gap-2.5 min-w-0">
          <Label>{t('landing_studio.p_todo')}</Label>
          <Panel className="p-3">
            {brief.missing.length + missingSlots.length === 0 ? <p className="text-[12px] text-linear-text-muted">{t('landing_studio.p_todo_none')}</p> : (
              <div className="flex flex-wrap gap-1.5">
                {brief.missing.map(m => <Chip key={m} tone="warn">{t(`landing_studio.m_${m}` as TranslationKey)}</Chip>)}
                {missingSlots.length > 0 && <span title={missingSlots.map(s => s.slot).join(', ')}><Chip tone="warn">{missingSlots.length} {t('landing_studio.p_todo_images')}</Chip></span>}
              </div>
            )}
          </Panel>

          <div className="flex items-center justify-between"><Label>{t('landing_studio.p_qa')}</Label>{phase === 'idle' && <button type="button" onClick={() => gate()} className="text-[11.5px] font-semibold text-cyan-500 hover:text-cyan-400">{t('landing_studio.p_recheck')}</button>}</div>
          <Panel className="p-3 flex flex-col gap-2">
            {phase !== 'idle' && <p className="flex items-center gap-2 text-[12px] text-linear-text-muted"><Spinner />{t(phase === 'checking' ? 'landing_studio.p_checking' : 'landing_studio.p_fixing')}{round > 0 && ` · ${t('landing_studio.p_round')} ${round + 1}`}</p>}
            {error && <p className="text-[12px] text-red-400">{error}</p>}
            <ol className="flex flex-col">
              {(chapters.length ? chapters : direction.chapters).map(c => {
                const issues = failing[c.id] ?? [], purpose = direction.chapters.find(p => p.id === c.id)?.purpose ?? '';
                return (
                  <li key={c.id} data-testid="qa-chapter" data-chapter={c.id} className="py-1.5 border-b border-linear-border last:border-0">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="text-foreground truncate"><b className="tabular-nums font-semibold">{c.id}</b> · {purpose}</span>
                      {qa.length > 0 && (issues.length ? <Chip tone="warn">{issues.length} {t('landing_studio.p_issues')}</Chip> : <Chip tone="ok">{t('landing_studio.p_pass')}</Chip>)}
                    </div>
                    {issues.length > 0 && phase === 'idle' && (
                      <div className="mt-1.5">
                        <p className="text-[11.5px] text-linear-text-muted line-clamp-2">{issues[0].detail}</p>
                        <p className="text-[11px] text-amber-500 mt-0.5">{t('landing_studio.p_still')}</p>
                        <GhostButton className="!h-7 !px-2.5 mt-1.5 text-[11.5px]" onClick={() => gate({ [c.id]: issues })}>{t('landing_studio.p_regen')}</GhostButton>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            {qa.some(r => r.fps) && (
              <div className="pt-1"><p className="text-[11px] text-linear-text-muted">{t('landing_studio.p_fps')}</p>
                <div className="flex gap-1.5 mt-1 flex-wrap">{qa.map(r => <Chip key={r.size}>{r.size} · {r.fps ?? '—'}/s</Chip>)}</div></div>
            )}
          </Panel>
          {system && <p className="text-[11px] text-linear-text-muted">{system.fonts.map(f => f.family).join(' · ')}</p>}
        </aside>
      </div>
    </div>
  );
}
