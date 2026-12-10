"use client";

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { TranslationKey } from '@/i18n/translations';
import { isAdminDemo, isDemoReplay } from '@/lib/landing/api';
import { type LandingScreen, useLandingStore } from '@/store/useLandingStore';
import BriefScreen from './BriefScreen';
import BuildScreen from './BuildScreen';
import DirectionsScreen from './DirectionsScreen';
import PreviewScreen from './PreviewScreen';
import { GhostButton } from './ui';

const STEPS: LandingScreen[] = ['brief', 'directions', 'build', 'preview'];
const DEMO_FLAG = 'bf_landing_demo_v2';

/** Phiên demo: lần đầu mở tab thì xoá phiên cũ (kể cả bản xem trước dựng sẵn trước đây) để buổi trình diễn đi đủ các bước từ đầu. */
function freshDemoStart(): boolean {
  try { return isAdminDemo() && !localStorage.getItem(DEMO_FLAG); } catch { return false; }
}

export default function LandingStudio({ dna }: { dna: Record<string, unknown> }) {
  const { t } = useLanguage();
  const { screen, reset } = useLandingStore();
  // store đọc từ localStorage: chờ nạp xong để không lệch giữa máy chủ và trình duyệt
  const ready = useSyncExternalStore(useLandingStore.persist.onFinishHydration, () => useLandingStore.persist.hasHydrated(), () => false);
  const [resetting, setResetting] = useState(freshDemoStart);
  useEffect(() => {
    if (!resetting || !ready) return;
    useLandingStore.getState().reset();
    localStorage.setItem(DEMO_FLAG, '1');
    queueMicrotask(() => setResetting(false));
  }, [resetting, ready]);
  if (!ready || resetting) return null;
  const replay = isDemoReplay((dna.brandDNA as { brand_name?: string } | null)?.brand_name);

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
      {replay && (
        <p data-testid="demo-replay-note" className="-mt-1 text-[11.5px] text-linear-text-muted">
          <span className="font-semibold text-amber-500">Phiên demo</span> · phát lại một lần dựng đã ghi cho {(dna.brandDNA as { brand_name?: string } | null)?.brand_name}, theo đúng các bước của trợ lý. Thương hiệu khác sẽ gọi trợ lý thật.
        </p>
      )}
      {screen === 'brief' && <BriefScreen dna={dna} />}
      {screen === 'directions' && <DirectionsScreen />}
      {screen === 'build' && <BuildScreen />}
      {screen === 'preview' && <PreviewScreen />}
    </div>
  );
}
