"use client";

import React from 'react';
import Link from 'next/link';
import { BrandFlowLogo } from '../brand/BrandFlowLogo';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Footer() {
 const { t } = useLanguage();
 return (
  <footer className="bg-transparent pt-16 pb-8 overflow-hidden relative">
   {/* Gradient Top Line */}
   <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
   <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent blur-[2px]" />

   <div className="max-w-7xl mx-auto px-6 relative z-10">
    <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 pb-12">
     
     {/* Brand Column */}
     <div className="md:col-span-4 lg:col-span-4 flex flex-col items-start justify-start">
      <Link href="/" className="flex items-center gap-3 mb-6 group">
       <BrandFlowLogo className="w-12 h-12 group-hover:scale-110 transition-transform duration-300" />
       <span className="text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-cyan-500">
        Brand<span className="text-cyan-500">F</span>low
       </span>
      </Link>
      <p className="text-linear-text-muted text-sm leading-relaxed max-w-xs mb-8">
       {t('landing_footer.desc')}
      </p>
     </div>

     {/* Links Columns */}
     <nav aria-label="Footer" className="md:col-span-4 lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-8">
      {/* Mục có đích đến thật thì là liên kết; mục chưa có trang thì là chữ thường (không còn span "bấm được" giả) */}
      {[
       { title: t('landing_footer.col1_title'), links: [
        { label: t('landing_footer.col1_l1'), href: '/agents' },
        { label: t('landing_footer.col1_l2'), href: '/login' },
        { label: t('landing_footer.col1_l3'), href: '/planning/a1-mission' },
        { label: t('landing_footer.col1_l4'), href: '#pricing' },
       ] },
       { title: t('landing_footer.col2_title'), links: [
        { label: t('landing_footer.col2_l1'), href: '#pricing' },
        { label: t('landing_footer.col2_l2'), href: '#services' },
        { label: t('landing_footer.col2_l3'), href: '#pricing' },
        { label: t('landing_footer.col2_l4'), href: '#san-pham' },
       ] },
       { title: t('landing_footer.col3_title'), links: [
        { label: t('landing_footer.col3_l1'), href: '#about' },
        { label: t('landing_footer.col3_l2') },
        { label: t('landing_footer.col3_l3'), href: '#lien-he' },
        { label: t('landing_footer.col3_l4') },
       ] },
      ].map((col) => (
       <div key={col.title}>
        <h4 className="font-semibold text-foreground mb-4">{col.title}</h4>
        <ul className="space-y-3 text-sm text-linear-text-muted list-none p-0 m-0">
         {col.links.map((l) => (
          <li key={l.label}>
           {l.href ? <Link href={l.href} className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">{l.label}</Link> : <span>{l.label}</span>}
          </li>
         ))}
        </ul>
       </div>
      ))}
     </nav>

     {/* Newsletter Column */}
     <div id="lien-he" className="md:col-span-4 lg:col-span-3 scroll-mt-24">
      <h4 className="font-semibold text-foreground mb-4">{t('landing_footer.nl_title')}</h4>
      <p className="text-sm text-linear-text-muted mb-4">{t('landing_footer.nl_desc')}</p>
      <form className="flex focus-within:ring-2 focus-within:ring-cyan-500/50 rounded-lg transition-all" onSubmit={(e) => e.preventDefault()}>
       <input
        type="email"
        name="email"
        required
        autoComplete="email"
        aria-label={t('landing_footer.nl_ph')}
        placeholder={t('landing_footer.nl_ph')}
        className="w-full min-w-0 bg-linear-surface border ultra-thin-border rounded-l-lg px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-transparent transition-colors"
       />
       <button
        type="submit"
        className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2.5 rounded-r-lg text-sm font-semibold transition-colors btn-shine shrink-0"
       >
        {t('landing_footer.nl_btn')}
       </button>
      </form>
     </div>
    </div>

    {/* Bottom */}
    <div className="pt-8 border-t border-linear-border/30 flex flex-col md:flex-row items-center justify-between gap-4">
     <p className="text-linear-text-muted text-sm">{t('landing_footer.copyright')}</p>
    </div>
   </div>
  </footer>
 );
}
