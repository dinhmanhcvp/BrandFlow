"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { postBrief, postDirections } from '@/lib/landing/api';
import { codeLabel, geneValue } from '@/lib/landing/genome';
import { GENES } from '@/lib/landing/types';
import { useLandingStore } from '@/store/useLandingStore';
import { Chip, GhostButton, Label, Panel, PrimaryButton, Spinner } from './ui';

export default function BriefScreen({ dna }: { dna: Record<string, unknown> }) {
  const { t } = useLanguage();
  const { brief, decisions, genome, set } = useLandingStore();
  const [busy, setBusy] = useState<'brief' | 'directions' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showBasis, setShowBasis] = useState(false);
  const [allDecisions, setAllDecisions] = useState(false);

  const loadBrief = async () => {
    setBusy('brief'); setError(null);
    try { set(await postBrief(dna)); } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  };
  // StrictMode chạy effect hai lần: chỉ gọi trợ lý một lần
  const started = useRef(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!brief && !started.current) { started.current = true; loadBrief(); } }, []);

  const next = async () => {
    if (!brief || !decisions) return;
    setBusy('directions'); setError(null);
    try { set({ directions: await postDirections(brief, decisions, genome), chosen: null, imagePlan: null, screen: 'directions' }); }
    catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  };

  if (busy === 'brief' || (!brief && !error)) return <Panel className="p-8 flex items-center gap-3 text-sm text-linear-text-muted"><Spinner />{t('landing_studio.reading')}</Panel>;
  if (!brief) return <Panel className="p-6 text-sm"><p className="text-red-400 mb-3">{error}</p><GhostButton onClick={loadBrief}>{t('landing_studio.retry')}</GhostButton></Panel>;

  if (!brief.brand_name) return (
    <Panel className="p-6 max-w-xl">
      <h2 className="text-base font-semibold text-foreground mb-1">{t('landing_studio.no_dna_title')}</h2>
      <p className="text-sm text-linear-text-muted mb-4">{t('landing_studio.no_dna_body')}</p>
      <Link href="/onboarding" className="inline-flex h-9 items-center px-4 rounded-lg text-[12.5px] font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500">{t('landing_studio.go_onboarding')}</Link>
    </Panel>
  );

  const rows: [string, string | null][] = [
    [t('landing_studio.industry'), brief.industry], [t('landing_studio.positioning'), brief.positioning], [t('landing_studio.audience'), brief.audience],
    [t('landing_studio.tone'), brief.tone], [t('landing_studio.archetype'), brief.archetype],
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <Panel className="xl:col-span-5 p-5 flex flex-col gap-4">
        <div><Label>{t('landing_studio.summary')}</Label><h2 className="text-xl font-semibold text-foreground mt-1" style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}>{brief.brand_name}</h2></div>
        <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2 text-[13px]">
          {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-linear-text-muted">{k}</dt><dd className="text-foreground">{v}</dd></div>)}
        </dl>
        {brief.usps.length > 0 && <div><Label className="mb-2">{t('landing_studio.usps')}</Label><ul className="text-[13px] text-foreground list-disc pl-4 space-y-1">{brief.usps.map(u => <li key={u}>{u}</li>)}</ul></div>}
        {brief.colors.length > 0 && <div><Label className="mb-2">{t('landing_studio.colors')}</Label><div className="flex gap-2">{brief.colors.map(c => <span key={c} className="flex items-center gap-1.5 text-[11.5px] text-linear-text-muted"><i className="w-5 h-5 rounded-md border border-linear-border" style={{ background: c }} />{c}</span>)}</div></div>}
        {brief.missing.length > 0 && (
          <div className="rounded-lg border border-dashed border-amber-400/30 p-3">
            <Label className="!text-amber-500">{t('landing_studio.missing')}</Label>
            <div className="flex flex-wrap gap-1.5 mt-2">{brief.missing.map(m => <Chip key={m} tone="warn">{t(`landing_studio.m_${m}` as TranslationKey)}</Chip>)}</div>
            <p className="text-[11.5px] text-linear-text-muted mt-2">{t('landing_studio.missing_note')}</p>
          </div>
        )}
      </Panel>

      <Panel className="xl:col-span-7 p-5 flex flex-col gap-3">
        {genome && (
          <section data-testid="genome-card" className="flex flex-col gap-2">
            <div className="flex justify-between items-baseline gap-3"><Label>{t('landing_studio.genome')}</Label>
              <button type="button" onClick={() => setShowBasis(v => !v)} aria-expanded={showBasis} className="text-[11.5px] text-cyan-600 dark:text-cyan-400 hover:underline">{showBasis ? 'Ẩn căn cứ' : 'Xem căn cứ từ DNA'}</button></div>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {GENES.map(g => { const b = genome.basis.find(x => x.gene === g);
                return (
                  <li key={g} data-testid="genome-row" title={b ? `“${b.quote}” · ${codeLabel('src', b.source, t)}` : undefined} className="rounded-lg border border-linear-border p-2.5">
                    <p className="text-[11px] text-linear-text-muted">{t(`landing_studio.g_${g}` as TranslationKey)}</p>
                    <p className="text-[13px] font-semibold text-foreground mt-0.5">{geneValue(genome, g, t)}</p>
                    {b && showBasis && <p className="text-[11px] text-linear-text-muted mt-1 line-clamp-2">“{b.quote}” · {codeLabel('src', b.source, t)}</p>}
                  </li>
                ); })}
            </ul>
          </section>
        )}
        <Label className="mt-1">{t('landing_studio.decisions')}</Label>
        <ol className="flex flex-col gap-2">
          {decisions?.decisions.slice(0, allDecisions ? undefined : 3).map((d, i) => (
            <li key={i} className="grid grid-cols-[1fr_auto] gap-3 rounded-lg border border-linear-border p-3">
              <div><p className="text-[13px] text-foreground">{d.decision}</p><p className="text-[11.5px] text-linear-text-muted mt-1">“{d.quote}” · {codeLabel('src', d.source, t)}</p></div>
              <Chip>{codeLabel('ap', d.applies_to, t)}</Chip>
            </li>
          ))}
        </ol>
        {(decisions?.decisions.length ?? 0) > 3 && <button type="button" onClick={() => setAllDecisions(v => !v)} className="self-start text-[12px] text-cyan-600 dark:text-cyan-400 hover:underline">{allDecisions ? 'Thu gọn' : `Xem thêm ${(decisions?.decisions.length ?? 0) - 3} quyết định`}</button>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end mt-1">
          <PrimaryButton onClick={next} disabled={busy === 'directions'}>{busy === 'directions' ? <span className="inline-flex items-center gap-2"><Spinner />{t('landing_studio.thinking_directions')}</span> : `${t('landing_studio.see_directions')} →`}</PrimaryButton>
        </div>
      </Panel>
    </div>
  );
}
