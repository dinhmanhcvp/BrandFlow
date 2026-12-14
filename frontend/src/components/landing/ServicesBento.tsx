"use client";

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Megaphone, PenTool, BarChart, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SectionHead from './SectionHead';

export default function ServicesBento() {
 const { t } = useLanguage();

 // Mỗi trợ lý dẫn thẳng tới công cụ tương ứng trong app (trước đây nút "Kết nối" không dẫn đi đâu)
 const SERVICES = [
  {
   icon: Search,
   title: t('landing_services.s1_title'),
   description: t('landing_services.s1_desc'),
   href: "/content-lab",
   accent: "text-cyan-700 dark:text-cyan-400",
   accentBg: "bg-cyan-500/10 border-cyan-500/20",
   glowColor: "rgba(6,182,212,0.12)"
  },
  {
   icon: Megaphone,
   title: t('landing_services.s2_title'),
   description: t('landing_services.s2_desc'),
   href: "/planning/b3-budget",
   accent: "text-cyan-700 dark:text-cyan-400",
   accentBg: "bg-cyan-500/10 border-cyan-500/20",
   glowColor: "rgba(6,182,212,0.12)"
  },
  {
   icon: PenTool,
   title: t('landing_services.s3_title'),
   description: t('landing_services.s3_desc'),
   href: "/design-studio",
   accent: "text-blue-700 dark:text-blue-400",
   accentBg: "bg-blue-500/10 border-blue-500/20",
   glowColor: "rgba(37,99,235,0.12)"
  },
  {
   icon: BarChart,
   title: t('landing_services.s4_title'),
   description: t('landing_services.s4_desc'),
   href: "/data-hub",
   accent: "text-blue-700 dark:text-blue-400",
   accentBg: "bg-blue-500/10 border-blue-500/20",
   glowColor: "rgba(37,99,235,0.12)"
  }
 ];

 return (
  <section id="services" className="max-w-7xl mx-auto px-6 py-14 md:py-20 scroll-mt-20">
   <motion.div
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4 }}
   >
    <SectionHead
     title={<>{t('landing_services.title_1')} <span className="gradient-ai-text">{t('landing_services.title_2')}</span></>}
     desc={t('landing_services.desc')}
    />
   </motion.div>

   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    {SERVICES.map((service, idx) => (
     <motion.div
      key={idx}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: idx * 0.06 }}
     >
      <SpotlightCard className="h-full w-full !p-6" glowColor={service.glowColor}>
       <div>
        <div className={`w-11 h-11 rounded-xl ${service.accentBg} border flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-105`}>
         <service.icon className={`w-5 h-5 ${service.accent}`} aria-hidden="true" />
        </div>
        <h3 className="text-lg font-bold text-foreground mb-2 leading-snug">{service.title}</h3>
        <p className="text-sm text-linear-text-muted leading-relaxed relative z-10">{service.description}</p>
       </div>

       <div className="mt-6">
        <Link href={service.href} className={`inline-flex text-sm font-semibold ${service.accent} items-center gap-1.5 hover:underline underline-offset-4`}>
         {t('landing_services.connect')}
         <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </Link>
       </div>
      </SpotlightCard>
     </motion.div>
    ))}
   </div>
  </section>
 );
}

function SpotlightCard({ children, className = "", glowColor = "rgba(6,182,212,0.1)" }: { children: React.ReactNode, className?: string, glowColor?: string }) {
 const divRef = useRef<HTMLDivElement>(null);
 const [isFocused, setIsFocused] = useState(false);
 const [position, setPosition] = useState({ x: 0, y: 0 });
 const [opacity, setOpacity] = useState(0);

 const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
  if (!divRef.current || isFocused) return;

  const div = divRef.current;
  const rect = div.getBoundingClientRect();

  setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
 };

 const handleFocus = () => {
  setIsFocused(true);
  setOpacity(1);
 };

 const handleBlur = () => {
  setIsFocused(false);
  setOpacity(0);
 };

 const handleMouseEnter = () => {
  setOpacity(1);
 };

 const handleMouseLeave = () => {
  setOpacity(0);
 };

 return (
  <div
   ref={divRef}
   onMouseMove={handleMouseMove}
   onFocus={handleFocus}
   onBlur={handleBlur}
   onMouseEnter={handleMouseEnter}
   onMouseLeave={handleMouseLeave}
   className={`bento-card relative overflow-hidden group card-hover-lift ${className}`}
   style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
  >
   {/* Tighter, more focused spotlight gradient */}
   <div
    className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-0 rounded-2xl"
    style={{
     opacity,
     background: `radial-gradient(400px circle at ${position.x}px ${position.y}px, ${glowColor}, transparent 40%)`,
    }}
   />
   <div className="relative z-10 w-full h-full flex flex-col justify-between">
    {children}
   </div>
  </div>
 );
}
