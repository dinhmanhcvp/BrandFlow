"use client";

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { postImagePlan } from '@/lib/landing/api';
import type { Direction } from '@/lib/landing/types';
import { useLandingStore } from '@/store/useLandingStore';
import { Box, MousePointerClick } from 'lucide-react';
import ImageSlots from './ImageSlots';
import { SECTION_ICON } from './sectionIcons';
import { GhostButton, Label, Panel, PrimaryButton, Spinner } from './ui';

// mỗi hướng một màu để ba thẻ không trông như nhau (lớp viết đủ để Tailwind sinh ra)
const TONES = [
  { bar: 'bg-cyan-500', ring: 'border-cyan-400', ringSoft: 'ring-cyan-400/50', soft: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300', text: 'text-cyan-600 dark:text-cyan-400' },
  { bar: 'bg-violet-500', ring: 'border-violet-400', ringSoft: 'ring-violet-400/50', soft: 'bg-violet-500/15 text-violet-600 dark:text-violet-300', text: 'text-violet-600 dark:text-violet-400' },
  { bar: 'bg-amber-500', ring: 'border-amber-400', ringSoft: 'ring-amber-400/50', soft: 'bg-amber-500/15 text-amber-700 dark:text-amber-300', text: 'text-amber-700 dark:text-amber-400' },
];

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
        {directions.map((d, n) => {
          const tone = TONES[n % TONES.length];
          // section chỉ hướng này có: làm nổi để thấy ngay hướng khác nhau ở đâu
          const unique = new Set(d.chapters.map(c => c.section).filter(sec => directions.some(o => o !== d && !o.chapters.some(c => c.section === sec))));
          return (
          <button key={d.id} type="button" data-testid="direction-card" aria-pressed={chosen === d.id} onClick={() => choose(d)}
            className={`relative overflow-hidden text-left rounded-xl border p-4 pt-5 bg-linear-surface transition-all ${chosen === d.id ? `${tone.ring} shadow-lg` : 'border-linear-border hover:border-slate-400/40'}`}>
            <i aria-hidden className={`absolute inset-x-0 top-0 h-1 ${tone.bar}`} />
            <div className="flex items-center gap-2.5">
              <span className={`w-7 h-7 shrink-0 rounded-lg grid place-items-center text-[13px] font-bold text-white ${tone.bar}`}>{d.id}</span>
              <h3 className="text-[17px] font-semibold text-foreground leading-tight" style={{ fontFamily: "'Space Grotesk', Inter, sans-serif" }}>{d.name}</h3>
            </div>
            <p className="text-[13px] text-linear-text-muted mt-2 line-clamp-2">{d.idea}</p>
            <ol className="flex flex-wrap gap-1.5 mt-3.5" aria-label={`${d.chapters.length} ${t('landing_studio.chapters')}`}>
              {d.chapters.map(c => { const Icon = SECTION_ICON[c.section] ?? Box, own = unique.has(c.section);
                return <li key={c.id} title={`${c.id} · ${c.purpose}`} data-unique={own || undefined}
                  className={`w-8 h-8 rounded-lg grid place-items-center ${own ? `${tone.soft} ring-1 ${tone.ringSoft}` : 'bg-slate-500/10 text-linear-text-muted'}`}><Icon className="w-4 h-4" aria-hidden /><span className="sr-only">{c.purpose}</span></li>; })}
            </ol>
            <p className="text-[11px] text-linear-text-muted mt-1.5">{d.chapters.length} {t('landing_studio.chapters')}{unique.size > 0 && <> · <span className={tone.text}>{unique.size} chương chỉ hướng này có</span></>}</p>
            <div className="mt-3 pt-3 border-t border-linear-border/70 grid gap-1.5 text-[12px]">
              <p className="flex gap-2 min-w-0"><Box className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${tone.text}`} aria-label={t('landing_studio.signature_object')} /><span className="text-foreground truncate">{d.signature_object}</span></p>
              <p className="flex gap-2 min-w-0"><MousePointerClick className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${tone.text}`} aria-label={t('landing_studio.signature_interaction')} /><span className="text-foreground truncate">{d.signature_interaction}</span></p>
            </div>
          </button>
          );
        })}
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
