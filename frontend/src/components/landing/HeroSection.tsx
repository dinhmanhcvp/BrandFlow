"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MonitorPlay, Shield, Sparkles, Lock } from 'lucide-react';
import Link from 'next/link';
import LiveCommandCenter from './LiveCommandCenter';
import { useLanguage } from '@/contexts/LanguageContext';

export default function HeroSection() {
 const { t } = useLanguage();
 return (
  <section className="relative pt-28 pb-10 lg:pt-32 lg:pb-14 overflow-hidden bg-transparent">
   <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-center gap-10 lg:gap-12 relative z-10">

    {/* Cột trái: thông điệp + CTA */}
    <div className="flex flex-col items-start text-left z-20">
     <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-linear-border bg-linear-surface/60 backdrop-blur-sm mb-5"
     >
      <span className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-pulse mr-2.5 shrink-0" />
      <span className="text-sm font-semibold text-foreground">{t('landing_hero.badge')}</span>
     </motion.div>

     <motion.h1
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.12] mb-5 text-balance"
     >
      <span className="block">{t('landing_hero.title_1')}</span>
      <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-500 dark:to-cyan-400">
       {t('landing_hero.title_2')}
      </span>
     </motion.h1>

     <motion.p
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="text-base md:text-lg text-linear-text-muted mb-7 max-w-xl leading-relaxed text-pretty"
     >
      {t('landing_hero.desc')}
     </motion.p>

     {/* CTA: một hành động chính, một hành động phụ dẫn tới phần xem sản phẩm */}
     <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
     >
      <Link href="/login" className="group btn-shine flex items-center justify-center px-7 py-3.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-cyan-500/40 transition-shadow">
       {t('landing_hero.btn_start')} <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
      <a href="#san-pham" className="flex items-center justify-center px-7 py-3.5 rounded-full border border-linear-border bg-linear-surface/70 text-foreground font-semibold backdrop-blur-sm hover:border-cyan-500/40 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors">
       <MonitorPlay className="w-5 h-5 mr-2 text-cyan-600 dark:text-cyan-400" aria-hidden="true" /> {t('landing_hero.btn_demo')}
      </a>
     </motion.div>

     {/* Cam kết ngắn: chữ thường, không in hoa kéo giãn */}
     <motion.ul
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-7 text-sm text-linear-text-muted list-none p-0"
     >
      <li className="flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />SOC 2 Compliant</li>
      <li className="flex items-center gap-1.5"><Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />Zero Data Retention</li>
      <li className="flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />12+ AI Agents</li>
     </motion.ul>
    </div>

    {/* Cột phải: bảng điều phối trực tiếp */}
    <motion.div
     initial={{ opacity: 0, scale: 0.97 }}
     animate={{ opacity: 1, scale: 1 }}
     transition={{ duration: 0.5, delay: 0.2 }}
     className="w-full flex justify-center lg:justify-end z-10"
    >
     <LiveCommandCenter />
    </motion.div>

   </div>
  </section>
 );
}
