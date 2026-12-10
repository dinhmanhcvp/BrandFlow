"use client";

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cropForSlot, getImageUrl, putImage, seedSamples } from '@/lib/landing/images';
import type { ImagePlan, ImageSlot } from '@/lib/landing/types';
import { Chip, Label, Panel } from './ui';

function SlotCard({ slot }: { slot: ImageSlot }) {
  const { t } = useLanguage();
  const [url, setUrl] = useState<string | null>(null);
  const [warn, setWarn] = useState<'small' | 'unsupported' | undefined>();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let dead = false;
    // bản demo: ô trống thì điền ảnh mẫu trước rồi mới hiện
    seedSamples([slot]).catch(() => ({})).then(() => getImageUrl(slot.slot)).then(u => { if (!dead) setUrl(u); }).catch(() => {});
    return () => { dead = true; };
  }, [slot]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const upload = async (f: File | undefined) => {
    if (!f) return;
    const r = await cropForSlot(f, slot);
    setWarn(r.warn);
    if (r.warn === 'unsupported') return;
    await putImage(slot.slot, r.blob);
    setUrl(URL.createObjectURL(r.blob));
  };
  const copy = async () => { await navigator.clipboard.writeText(slot.prompt); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div data-testid="image-slot" className="grid grid-cols-[72px_1fr] gap-3 rounded-lg border border-linear-border p-3">
      <label className="relative w-[72px] h-[72px] rounded-md overflow-hidden border border-dashed border-linear-border grid place-items-center text-[10.5px] text-linear-text-muted cursor-pointer hover:border-cyan-400/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {url ? <img src={url} alt={slot.description} className="w-full h-full object-cover" /> : <span className="text-center px-1">{t('landing_studio.upload')}</span>}
        <input type="file" accept="image/*" className="sr-only" aria-label={`${t('landing_studio.upload')}: ${slot.description || slot.slot}`} onChange={e => upload(e.target.files?.[0])} />
      </label>
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap"><b className="text-[12.5px] text-foreground">{slot.description || slot.slot}</b><Chip>{slot.slot}</Chip><Chip>{slot.ratio}</Chip>{warn && <Chip tone="warn">{t(warn === 'small' ? 'landing_studio.warn_small' : 'landing_studio.warn_unsupported')}</Chip>}</div>
        <div className="flex items-start gap-2 mt-2">
          <code className="flex-1 min-w-0 text-[11px] text-linear-text-muted bg-black/10 rounded px-2 py-1 line-clamp-2">{slot.prompt}</code>
          <button type="button" onClick={copy} className="shrink-0 text-[11.5px] font-semibold text-cyan-500 hover:text-cyan-400">{copied ? t('landing_studio.copied') : t('landing_studio.copy_prompt')}</button>
        </div>
      </div>
    </div>
  );
}

export default function ImageSlots({ plan }: { plan: ImagePlan }) {
  const { t } = useLanguage();
  return (
    <Panel className="p-5 flex flex-col gap-3">
      <div><Label>{t('landing_studio.images')}</Label><p className="text-[12px] text-linear-text-muted mt-1">{t('landing_studio.images_hint')}</p></div>
      {plan.guide && <p className="text-[12px] text-foreground">{plan.guide}</p>}
      <div className="grid grid-cols-1 2xl:grid-cols-2 gap-2">{plan.slots.map(s => <SlotCard key={s.slot} slot={s} />)}</div>
    </Panel>
  );
}
