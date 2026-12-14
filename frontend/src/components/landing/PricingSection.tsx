"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import SectionHead from './SectionHead';

export default function PricingSection() {
 const { t } = useLanguage();

 const TIERS = [
  {
   name: t('landing_pricing.tier1_name'),
   price: t('landing_pricing.tier1_price'),
   description: t('landing_pricing.tier1_desc'),
   features: [
    t('landing_pricing.tier1_f1'),
    t('landing_pricing.tier1_f2'),
    t('landing_pricing.tier1_f3'),
    t('landing_pricing.tier1_f4')
   ],
   cta: t('landing_pricing.tier1_cta'),
   link: "/onboarding",
   popular: false,
   checkColor: "text-slate-500 dark:text-slate-400"
  },
  {
   name: t('landing_pricing.tier2_name'),
   price: t('landing_pricing.tier2_price'),
   period: t('landing_pricing.tier2_period'),
   description: t('landing_pricing.tier2_desc'),
   features: [
    t('landing_pricing.tier2_f1'),
    t('landing_pricing.tier2_f2'),
    t('landing_pricing.tier2_f3'),
    t('landing_pricing.tier2_f4'),
    t('landing_pricing.tier2_f5')
   ],
   cta: t('landing_pricing.tier2_cta'),
   link: "/onboarding",
   popular: true,
   checkColor: "text-cyan-600 dark:text-cyan-400"
  },
  {
   name: t('landing_pricing.tier3_name'),
   price: t('landing_pricing.tier3_price'),
   description: t('landing_pricing.tier3_desc'),
   features: [
    t('landing_pricing.tier3_f1'),
    t('landing_pricing.tier3_f2'),
    t('landing_pricing.tier3_f3'),
    t('landing_pricing.tier3_f4')
   ],
   // gói tư vấn riêng: giá là chữ ("Tuỳ chọn") nên cỡ nhỏ hơn số tiền; liên hệ qua ô email ở chân trang
   custom: true,
   cta: t('landing_pricing.tier3_cta'),
   link: "#lien-he",
   popular: false,
   checkColor: "text-indigo-600 dark:text-indigo-400"
  }
 ];

 return (
  <section id="pricing" className="py-14 md:py-20 max-w-7xl mx-auto px-6 relative scroll-mt-20">
   <motion.div
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4 }}
   >
    <SectionHead center title={t('landing_pricing.title')} desc={t('landing_pricing.desc')} />
   </motion.div>

   <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 items-stretch">
    {TIERS.map((tier, idx) => (
     <motion.div
      key={idx}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: idx * 0.06 }}
      // !overflow-visible: .bento-card cắt phần tràn nên nhãn "Khuyên dùng" (top -12px) từng bị mất nửa trên
      className={`bento-card !p-6 lg:!p-7 flex flex-col ${
       tier.popular
        ? '!overflow-visible border-cyan-500/50 shadow-[0_0_40px_rgba(6,182,212,0.12)] relative z-10'
        : ''
      }`}
     >
      {tier.popular && (
       <>
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
         <span className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-xs font-semibold py-1 px-3.5 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.4)] whitespace-nowrap">
          {t('landing_pricing.tier2_badge')}
         </span>
        </div>
        {/* Inner glow overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-blue-500/3 pointer-events-none rounded-[inherit]" />
       </>
      )}

      <div className="mb-5 relative z-10">
       <h3 className="text-lg font-bold mb-1.5 text-foreground">{tier.name}</h3>
       <p className="text-sm text-linear-text-muted min-h-10">{tier.description}</p>
      </div>

      <div className="mb-5 relative z-10 flex items-baseline gap-1">
       <span className={`${tier.custom ? 'text-3xl' : 'text-4xl'} font-bold tracking-tight text-foreground`}>{tier.price}</span>
       {tier.period && <span className="text-linear-text-muted text-sm">{tier.period}</span>}
      </div>

      <ul className="relative z-10 mb-6 flex-1 space-y-2.5 list-none p-0 m-0 border-t ultra-thin-border pt-5">
       {tier.features.map((feat, i) => (
        <li key={i} className="flex items-start gap-2.5">
         <CheckCircle2 className={`w-[18px] h-[18px] shrink-0 mt-0.5 ${tier.checkColor}`} aria-hidden="true" />
         <span className="text-sm text-linear-text-muted leading-snug">{feat}</span>
        </li>
       ))}
      </ul>

      <Link
       href={tier.link}
       className={`w-full relative z-10 py-3 rounded-xl text-sm font-semibold transition-all group overflow-hidden flex items-center justify-center gap-2 ${
        tier.popular
        ? 'gradient-ai-bg shadow-lg shadow-cyan-500/20 text-white btn-shine'
        : 'bg-transparent border ultra-thin-border text-foreground hover:bg-linear-surface/80 hover:border-cyan-500/30'
       }`}
      >
       <span className="relative z-10">{tier.cta}</span>
       {tier.popular && <ArrowRight className="w-4 h-4 relative z-10 transition-transform group-hover:translate-x-1" aria-hidden="true" />}
      </Link>
     </motion.div>
    ))}
   </div>
  </section>
 );
}
