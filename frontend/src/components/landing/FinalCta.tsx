"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

// Lời kêu gọi cuối trang: một việc để làm tiếp, thay vì kết thúc ở bảng giá rồi chân trang.
export default function FinalCta() {
 const { language } = useLanguage();
 const vi = language === 'vi';
 return (
  <section className="max-w-7xl mx-auto px-6 pb-14 md:pb-20">
   <div className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 px-6 py-8 md:px-10 md:py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
    <div className="max-w-xl">
     <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight text-balance">
      {vi ? 'Chạy thử quy trình trên dữ liệu doanh nghiệp của bạn' : 'Run the workflow on your own business data'}
     </h2>
     <p className="text-sm md:text-base text-linear-text-muted mt-2 leading-relaxed">
      {vi ? 'Vào ngay bằng tài khoản khách, không cần đăng ký. Dữ liệu mẫu có sẵn để xem trước cách các trợ lý làm việc.' : 'Jump in with a guest account, no sign-up. Sample data is ready so you can see how the agents work.'}
     </p>
    </div>
    <div className="flex flex-col sm:flex-row gap-3 shrink-0">
     <Link href="/login" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full gradient-ai-bg text-sm font-semibold btn-shine">
      {vi ? 'Bắt đầu miễn phí' : 'Start for free'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
     </Link>
     <Link href="/workspace" className="inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-semibold text-foreground border ultra-thin-border bg-linear-surface hover:border-cyan-500/40 transition-colors">
      {vi ? 'Xem workspace mẫu' : 'See the sample workspace'}
     </Link>
    </div>
   </div>
  </section>
 );
}
