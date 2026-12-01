"use client";

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { postImagePlan } from '@/lib/landing/api';
import type { Direction } from '@/lib/landing/types';
import { useLandingStore } from '@/store/useLandingStore';
import ImageSlots from './ImageSlots';
import { GhostButton, Label, Panel, PrimaryButton, Spinner } from './ui';

export default function DirectionsScreen() {
  const { t } = useLanguage();
  const { brief, directions, chosen, imagePlan, set, setScreen } = useLandingStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const choose = async (d: Direction) => {
    if (!brief) return;
    set({ chosen: d.id, imagePlan: null }); setBusy(true); setError(null);
    try { set({ imagePlan: await postImagePlan(brief, d) }); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Label>{t('landing_studio.choose_direction')}</Label>
        <GhostButton onClick={() => setScreen('brief')}>← {t('landing_studio.back')}</GhostButton>
      </div>
      <div className={`grid grid-cols-1 gap-3 ${directions.length > 2 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'}`}>
        {directions.map(d => (
          <button key={d.id} type="button" data-testid="direction-card" aria-pressed={chosen === d.id} onClick={() => choose(d)}
            className={`text-left rounded-xl border p-4 bg-linear-surface transition-all ${chosen === d.id ? 'border-cyan-400 shadow-[0_0_0_3px_rgba(34,211,238,.12)]' : 'border-linear-border hover:border-cyan-400/40'}`}>
            <div className="flex items-baseline gap-2"><span className="text-[11px] font-bold text-cyan-500">{d.id}</span><h3 className="text-base font-semibold text-foreground" style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}>{d.name}</h3></div>
            <p className="text-[13px] text-linear-text-muted mt-1">{d.idea}</p>
            <ol className="flex gap-1 mt-3" aria-label={`${d.chapters.length} ${t('landing_studio.chapters')}`}>
              {d.chapters.map(c => <li key={c.id} title={`${c.id} · ${c.section} · ${c.purpose}`} className="flex-1 h-1.5 rounded-full bg-cyan-400/25" />)}
            </ol>
            <ul className="mt-2 space-y-0.5 text-[11.5px] text-linear-text-muted">{d.chapters.map(c => <li key={c.id}><span className="tabular-nums text-foreground/70">{c.id}</span> · {c.purpose}</li>)}</ul>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-[11.5px]">
              <dt className="text-linear-text-muted">{t('landing_studio.signature_object')}</dt><dd className="text-foreground">{d.signature_object}</dd>
              <dt className="text-linear-text-muted">{t('landing_studio.signature_interaction')}</dt><dd className="text-foreground">{d.signature_interaction}</dd>
            </dl>
          </button>
        ))}
      </div>
      {busy && <Panel className="p-4 flex items-center gap-3 text-sm text-linear-text-muted"><Spinner />{t('landing_studio.images')}…</Panel>}
      {error && <Panel className="p-4 text-sm text-red-400">{error}</Panel>}
      {imagePlan && <ImageSlots plan={imagePlan} />}
      <div className="flex justify-end">
        <PrimaryButton disabled={!chosen || !imagePlan} onClick={() => set({ screen: 'build', events: [], chapters: [], html: null, system: null, qa: [] })}>{t('landing_studio.approve_build')} →</PrimaryButton>
      </div>
    </div>
  );
}
