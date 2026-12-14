"use client";

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { BrainCircuit, Zap, Bot, ShieldCheck } from 'lucide-react';

function AnimatedCounter({ end, suffix }: { end: number, suffix: string }) {
 const [count, setCount] = useState(0);

 useEffect(() => {
  let startTime: number | null = null;
  let raf = 0;
  const duration = 1600;
  // người dùng bật giảm chuyển động thì hiện luôn số cuối, không đếm
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animate = (time: number) => {
   if (!startTime) startTime = time;
   const progress = reduce ? 1 : Math.min((time - startTime) / duration, 1);
   // easeOutExpo
   const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
   setCount(Math.floor(ease * end));
   if (progress < 1) raf = requestAnimationFrame(animate);
  };
  raf = requestAnimationFrame(animate);
  return () => cancelAnimationFrame(raf);
 }, [end]);

 return <>{count}<span className="text-cyan-600 dark:text-cyan-400">{suffix}</span></>;
}

// Dải số liệu gọn nằm ngay dưới hero (không còn thẻ kính lớn đè lên hero)
export default function MetricsBanner() {
 const { t } = useLanguage();

 const METRICS = [
  { value: 12, suffix: "+", label: t('landing_metrics.m1'), icon: BrainCircuit },
  { value: 50, suffix: "ms", label: t('landing_metrics.m2'), icon: Zap },
  { value: 8, suffix: "+", label: t('landing_metrics.m3'), icon: Bot },
  { value: 100, suffix: "%", label: t('landing_metrics.m4'), icon: ShieldCheck },
 ];

 return (
  <section className="max-w-7xl mx-auto px-6 pb-6" aria-label="BrandFlow">
   <dl className="grid grid-cols-2 md:grid-cols-4 rounded-2xl border ultra-thin-border bg-linear-surface/70 backdrop-blur-sm overflow-hidden m-0">
    {METRICS.map((metric, idx) => {
     const Icon = metric.icon;
     return (
      <div
       key={idx}
       className={`flex items-center gap-3 px-5 py-5 md:px-6 ${idx % 2 === 1 ? 'border-l ultra-thin-border' : ''} ${idx > 1 ? 'border-t md:border-t-0 ultra-thin-border' : ''} ${idx > 0 ? 'md:border-l ultra-thin-border' : ''}`}
      >
       <Icon className="w-5 h-5 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
       <div className="min-w-0 flex flex-col">
        <dt className="order-2 text-xs md:text-[13px] text-linear-text-muted leading-snug">{metric.label}</dt>
        <dd className="order-1 m-0 text-2xl md:text-3xl font-bold tracking-tight text-foreground tabular-nums leading-none mb-1">
         <AnimatedCounter end={metric.value} suffix={metric.suffix} />
        </dd>
       </div>
      </div>
     );
    })}
   </dl>
  </section>
 );
}
