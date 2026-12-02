"use client";

import { useSyncExternalStore } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { type LandingScreen, useLandingStore } from '@/store/useLandingStore';
import BriefScreen from './BriefScreen';
import BuildScreen from './BuildScreen';
import DirectionsScreen from './DirectionsScreen';
import { GhostButton } from './ui';

const STEPS: LandingScreen[] = ['brief', 'directions', 'build', 'preview'];

export default function LandingStudio({ dna }: { dna: Record<string, unknown> }) {
  const { t } = useLanguage();
  const { screen, reset } = useLandingStore();
  // store đọc từ localStorage: chờ nạp xong để không lệch giữa máy chủ và trình duyệt
  const ready = useSyncExternalStore(useLandingStore.persist.onFinishHydration, () => useLandingStore.persist.hasHydrated(), () => false);
  if (!ready) return null;

  return (
    <div className="flex flex-col gap-4 h-full min-h-0 overflow-y-auto no-scrollbar pb-4">
      <div className="flex items-center justify-between gap-3">
        <ol className="flex items-center gap-2 text-[12px]">
          {STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-2 ${s === screen ? 'text-cyan-500 font-semibold' : STEPS.indexOf(screen) > i ? 'text-foreground' : 'text-linear-text-muted'}`}>
              <span className={`w-5 h-5 grid place-items-center rounded-full border text-[10px] ${s === screen ? 'border-cyan-400' : 'border-linear-border'}`}>{i + 1}</span>
              {t(`landing_studio.step_${s}` as TranslationKey)}
              {i < STEPS.length - 1 && <span className="w-6 h-px bg-linear-border" />}
            </li>
          ))}
        </ol>
        <GhostButton onClick={reset}>{t('landing_studio.restart')}</GhostButton>
      </div>
      {screen === 'brief' && <BriefScreen dna={dna} />}
      {screen === 'directions' && <DirectionsScreen />}
      {screen === 'build' && <BuildScreen />}
      {screen === 'preview' && <div className="text-sm text-linear-text-muted">{t('landing_studio.preview_label')}…</div>}
    </div>
  );
}
