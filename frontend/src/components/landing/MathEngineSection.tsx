"use client";

import React from 'react';
import { Terminal, BrainCircuit, LineChart, ShieldCheck, Calculator, ScrollText } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SectionHead from './SectionHead';

// Khối "Về chúng tôi" (id=about): nội dung gốc giữ nguyên, thêm 3 điểm bằng chứng và bỏ chữ kẹt trong khung tiếng Anh.
export default function MathEngineSection() {
 const { language } = useLanguage();
 const vi = language === 'vi';

 const points = [
  { icon: Calculator, vi: 'Số liệu do công cụ tính, không do AI đoán', en: 'Numbers come from a calculator, not an AI guess' },
  { icon: ShieldCheck, vi: 'Đề xuất vượt trần dòng tiền bị chặn kèm lý do', en: 'Proposals above the cash-flow ceiling are blocked with a reason' },
  { icon: ScrollText, vi: 'Mỗi vòng quyết định đều được lưu lại', en: 'Every decision round is logged' },
 ];

 return (
  <section id="about" className="max-w-7xl mx-auto px-6 py-14 md:py-20 scroll-mt-20">
   <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
    <div>
     <SectionHead
      className="!mb-6"
      eyebrow={vi ? 'Về chúng tôi' : 'About us'}
      title={<>Không có khái niệm <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">&quot;nhân sự full-stack&quot;.</span></>}
     />
     <p className="text-linear-text-muted text-base md:text-lg mb-4 leading-relaxed">
      Tại sao phải phụ thuộc vào một cá nhân xử lý từ Content, SEO đến Ads phân mảnh, trong khi bạn có thể sử dụng sức mạnh tính toán song song của hàng loạt Model ngôn ngữ?
     </p>
     <p className="text-linear-text-muted text-base md:text-lg leading-relaxed">
      Tính năng độc quyền: Mỗi chiến lược chi tiêu đều bị thẩm định bởi &quot;Math Engine&quot; để chống lại ảo giác AI (Hallucination), đảm bảo ngân sách quảng cáo của bạn được kiểm soát tuyệt đối.
     </p>
     <ul className="mt-6 space-y-2.5">
      {points.map((p) => (
       <li key={p.vi} className="flex items-center gap-3 text-sm font-medium text-foreground">
        <span className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0">
         <p.icon className="w-4 h-4 text-cyan-700 dark:text-cyan-400" aria-hidden="true" />
        </span>
        {vi ? p.vi : p.en}
       </li>
      ))}
     </ul>
    </div>

    {/* Khung tranh luận mẫu (nền tối cố định như một cửa sổ terminal) */}
    <div className="w-full relative">
     <div className="rounded-2xl bg-slate-900 dark:bg-[#0B1120] border border-slate-700/50 dark:border-slate-800 p-5 md:p-6 shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
       <div className="flex items-center gap-2">
        <Terminal className="w-4 h-4 text-slate-400" aria-hidden="true" />
        <span className="font-mono text-xs font-bold text-slate-300 uppercase tracking-widest">{vi ? 'Phiên tranh luận' : 'Debate Kernel'}</span>
       </div>
       <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse shadow-[0_0_8px_rgba(6,182,212,0.8)]" aria-hidden="true" />
      </div>

      <div className="space-y-4 font-mono text-xs leading-relaxed">
       <div className="flex gap-3 items-start">
        <div className="w-7 h-7 rounded bg-cyan-500/20 flex items-center justify-center shrink-0 border border-cyan-500/30">
         <BrainCircuit className="w-4 h-4 text-cyan-400" aria-hidden="true" />
        </div>
        <div className="min-w-0">
         <div className="text-cyan-300 font-bold mb-1">Marketing Trợ lý AI</div>
         <div className="text-slate-200 bg-slate-800/50 p-3 rounded-lg rounded-tl-none border border-slate-700/50">
          Đề xuất tăng 20M VNĐ cho chiến dịch Facebook Ads tập trung vào tệp Lookalike (Thu mua khách mới).
         </div>
        </div>
       </div>

       <div className="flex gap-3 items-start justify-end">
        <div className="text-right min-w-0">
         <div className="text-blue-300 font-bold mb-1">Math Engine</div>
         <div className="text-slate-200 bg-blue-900/20 p-3 rounded-lg rounded-tr-none border border-blue-500/30 text-left">
          <span className="text-red-300 font-bold">X Phủ quyết.</span> Dựa trên lịch sử T-3, tệp LAL đang bị bão hòa (Frequency &gt; 3.5). Lợi nhuận gộp cận biên (Contribution Margin) dự phóng chỉ đạt 12% nếu tiếp tục nạp. Đề nghị luân chuyển sang SEO/AEO.
         </div>
        </div>
        <div className="w-7 h-7 rounded bg-blue-500/20 flex items-center justify-center shrink-0 border border-blue-500/30">
         <LineChart className="w-4 h-4 text-blue-300" aria-hidden="true" />
        </div>
       </div>

       <div className="pt-1 text-center">
        <span className="inline-block px-3 py-1 bg-slate-800/50 rounded-full text-[11px] text-slate-300 border border-slate-700/50">
         Ngân sách được điều hướng tự động. Hệ thống an toàn.
        </span>
       </div>
      </div>
     </div>
    </div>
   </div>
  </section>
 );
}
