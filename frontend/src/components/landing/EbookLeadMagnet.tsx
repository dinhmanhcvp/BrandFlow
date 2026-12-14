"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Download, BookOpen, Star } from 'lucide-react';
import { IS_TEA } from '@/lib/siteVariant';

const EBOOKS = [
 {
  id: 1,
  title: "Branding Masterclass",
  desc: "Bí quyết định vị thương hiệu tinh gọn, khác biệt.",
  cover: "/resources/branding_cover.webp?v=4",
  pdf: "/resources/BRANDING_MASTERCLASS.pdf?v=3"
 },
 {
  id: 2,
  title: "Marketing Plan Masterclass",
  desc: "Xây dựng kế hoạch Marketing sinh lời bền vững.",
  cover: "/resources/marketing_plan_cover.webp?v=4",
  pdf: "/resources/MARKETING_PLAN_MASTERCLASS.pdf?v=3",
  featured: true
 },
 {
  id: 3,
  title: "The AI-Powered SME",
  desc: "Tự động hóa doanh nghiệp B2B với trí tuệ nhân tạo.",
  cover: "/resources/ai_marketing_cover.webp?v=4",
  pdf: "/resources/THE_AI_POWERED_SME.pdf?v=3"
 }
];

// Web chính: thẻ ngang gọn. Bản chè giữ bố cục bìa lớn như cũ (bìa vẽ riêng của bản chè cần chỗ rộng).
const S = IS_TEA
 ? {
  grid: 'grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-8 items-end mt-12',
  card: 'flex flex-col items-center group',
  coverWrap: 'w-full max-w-[260px] flex justify-center perspective-[1200px] mb-8 relative',
  cover: 'w-[220px] h-[300px] lg:w-[260px] lg:h-[350px]',
  info: 'text-center flex flex-col items-center w-full px-4',
  title: 'text-xl font-bold text-foreground mb-2 leading-tight h-14 flex items-center justify-center',
  desc: 'text-sm text-linear-text-muted mb-6 h-10',
  actions: 'flex flex-col w-full gap-3',
  dl: 'w-full py-3 px-4 font-bold rounded-xl shadow-lg hover:-translate-y-1',
  preview: 'w-full py-3 px-4 hover:bg-linear-surface/50 rounded-xl',
 }
 : {
  grid: 'grid grid-cols-1 lg:grid-cols-3 gap-4',
  card: 'flex items-center gap-5 group rounded-2xl border ultra-thin-border bg-linear-surface/60 p-5',
  coverWrap: 'shrink-0 w-[96px] flex justify-center perspective-[800px] relative',
  cover: 'w-[96px] h-[132px]',
  info: 'min-w-0 flex-1 text-left',
  title: 'text-base md:text-lg font-bold text-foreground mb-1 leading-snug',
  desc: 'text-sm text-linear-text-muted mb-4',
  actions: 'flex flex-wrap items-center gap-2',
  dl: 'py-2 px-4 text-sm font-semibold rounded-lg',
  preview: 'py-2 px-3 rounded-lg',
 };

export default function EbookLeadMagnet() {
 return (
  <section id="tai-lieu" className="py-14 md:py-20 relative overflow-hidden bg-transparent scroll-mt-20">
   {/* Background Glows (kept subtle for seamless integration) */}
   <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
   <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

   <div className="max-w-7xl mx-auto px-6 relative z-10">
    
    {/* Header Section */}
    <div className="max-w-3xl mb-8 md:mb-10 space-y-3">
     <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-400 text-xs font-semibold">
      <Star className="w-3.5 h-3.5 mr-2 fill-current" />
      Tài Nguyên Độc Quyền Dành Cho Lãnh Đạo
     </div>
     <h2 className="text-2xl md:text-4xl font-bold text-foreground tracking-tight leading-tight text-balance">
      Bộ 3 Cẩm Nang Thực Chiến{' '}
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-400 dark:to-blue-500">
       Dành Cho CEO & CMO Enterprise
      </span>
     </h2>
     <p className="text-linear-text-muted text-base md:text-lg">
      Hệ thống kiến thức độc quyền giúp bạn tối ưu chi phí, tự động hóa quy trình và xây dựng đế chế kinh doanh trong kỷ nguyên AI. Tải miễn phí toàn bộ!
     </p>
    </div>

    {/* 3 Ebooks: bìa nhỏ bên trái, chữ và nút bên phải (trước đây 3 bìa cao 350px chiếm ~900px) */}
    <div className={S.grid}>
     {EBOOKS.map((ebook) => (
      <div key={ebook.id} className={S.card}>

       {/* 3D Ebook Mô phỏng */}
       <div className={S.coverWrap}>
        {ebook.featured && (
         <div className="absolute -top-4 -right-4 w-16 h-16 bg-cyan-500/30 blur-[28px] rounded-full z-0 pointer-events-none" />
        )}
        <motion.div
         initial={{ rotateY: -15, rotateX: 5 }}
         whileHover={{ rotateY: 0, rotateX: 0, scale: ebook.featured ? 1.1 : 1.05 }}
         transition={{ type: 'spring', stiffness: 100, damping: 20 }}
         className={`relative transform-gpu preserve-3d z-10 ${S.cover} ${IS_TEA ? 'cursor-pointer' : ''} ${IS_TEA && ebook.featured ? 'scale-105' : ''}`}
        >
         {/* Ebook Cover - Clean Image Only */}
         <div 
          className="absolute inset-0 bg-slate-900 dark:bg-[#1a2744] rounded-r-2xl rounded-l-md shadow-[15px_15px_40px_rgba(0,0,0,0.15)] dark:shadow-[15px_15px_40px_rgba(0,0,0,0.5),inset_2px_0_10px_rgba(255,255,255,0.1)] overflow-hidden bg-contain bg-no-repeat bg-center transition-all duration-300"
          style={{ backgroundImage: `url('${ebook.cover}')` }}
         >
          {/* Spine */}
          <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-gradient-to-r from-slate-950/80 to-slate-800/20 shadow-[inset_-1px_0_2px_rgba(0,0,0,0.5)] z-10" />
         </div>
         
         {/* Ebook Pages (Side view thickness - softer) */}
         <div className="absolute top-2 bottom-2 right-[-8px] w-[8px] bg-white dark:bg-slate-200 rounded-r-sm transform-gpu origin-left translate-z-[-8px] rotate-y-90 shadow-[inset_0_0_10px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_10px_rgba(0,0,0,0.2)] flex flex-col justify-evenly z-0">
           <div className="w-full h-px bg-slate-200 dark:bg-slate-300"></div>
           <div className="w-full h-px bg-slate-200 dark:bg-slate-300"></div>
           <div className="w-full h-px bg-slate-200 dark:bg-slate-300"></div>
           <div className="w-full h-px bg-slate-200 dark:bg-slate-300"></div>
         </div>
        </motion.div>
       </div>

       {/* Info & Buttons */}
       <div className={S.info}>
        <h3 className={S.title}>{ebook.title}</h3>
        <p className={S.desc}>{ebook.desc}</p>

        <div className={S.actions}>
         <a
          href={ebook.pdf}
          download
          className={`${S.dl} transition-all flex items-center justify-center relative overflow-hidden btn-shine ${
           ebook.featured
            ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white'
            : 'bg-linear-surface text-foreground border ultra-thin-border hover:border-cyan-500/40'
          }`}
         >
          <Download className="w-4 h-4 mr-2 relative z-10" />
          <span className="relative z-10">Tải Miễn Phí</span>
         </a>
         <a
          href={ebook.pdf}
          target="_blank"
          rel="noopener noreferrer"
          className={`${S.preview} bg-transparent text-linear-text-muted hover:text-foreground font-medium transition-colors flex items-center justify-center text-sm focus-ring`}
         >
          <BookOpen className="w-4 h-4 mr-1.5" />
          Xem trước
         </a>
        </div>
       </div>

      </div>
     ))}
    </div>
    
   </div>
  </section>
 );
}
