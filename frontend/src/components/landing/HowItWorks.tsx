"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SectionHead from './SectionHead';

type L = { vi: string; en: string };

// Quy trình đúng theo các màn hình có thật trong app (onboarding → workspace → planning → design-studio).
const STEPS: { title: L; desc: L; href: string; tag: L }[] = [
 {
  title: { vi: 'Nạp dữ liệu doanh nghiệp', en: 'Bring in your business data' },
  desc: { vi: 'Tải hồ sơ, quét website và mạng xã hội hoặc tự khai báo. Excel/CSV rời rạc được Data Hub làm sạch và nối bảng.', en: 'Upload profiles, scan websites and social pages or fill in manually. Messy Excel/CSV files are cleaned and joined by the Data Hub.' },
  href: '/onboarding',
  tag: { vi: 'Onboarding · Data Hub', en: 'Onboarding · Data Hub' },
 },
 {
  title: { vi: 'Hội đồng trợ lý tranh luận', en: 'The agent board debates' },
  desc: { vi: 'Năm trợ lý đưa đề xuất và phản biện nhau qua các vòng, bạn theo dõi mức đồng thuận và nhật ký quyết định.', en: 'Five agents propose and challenge each other over several rounds while you follow consensus and the decision log.' },
  href: '/workspace',
  tag: { vi: 'Workspace', en: 'Workspace' },
 },
 {
  title: { vi: 'Math Engine kiểm toán ngân sách', en: 'Math Engine audits the budget' },
  desc: { vi: 'Con số do công cụ tính toán chứ không phải AI đoán. Chi phí vượt trần dòng tiền an toàn sẽ bị chặn và báo lý do.', en: 'Numbers are computed by a tool, not guessed by AI. Spend above the safe cash-flow ceiling is blocked with a reason.' },
  href: '/workspace',
  tag: { vi: 'Kiểm soát tài chính', en: 'Financial control' },
 },
 {
  title: { vi: 'Lập kế hoạch marketing', en: 'Build the marketing plan' },
  desc: { vi: 'Sứ mệnh, SWOT, chiến lược, ngân sách, Gantt và kế hoạch dự phòng, điền sẵn từ kết quả tranh luận.', en: 'Mission, SWOT, strategy, budget, Gantt and contingency, pre-filled from the debate result.' },
  href: '/planning',
  tag: { vi: 'Planning A–D', en: 'Planning A–D' },
 },
 {
  title: { vi: 'Sáng tạo và xuất báo cáo', en: 'Create and export' },
  desc: { vi: 'Logo, ấn phẩm, landing page và nội dung mỗi ngày bám theo Brand DNA; báo cáo xuất PDF để trình lãnh đạo.', en: 'Logo, collateral, landing pages and daily content follow your Brand DNA; reports export to PDF for leadership.' },
  href: '/design-studio',
  tag: { vi: 'Design Studio', en: 'Design Studio' },
 },
];

export default function HowItWorks() {
 const { language } = useLanguage();
 const vi = language === 'vi';

 return (
  <section id="quy-trinh" className="border-y border-linear-border/40 bg-linear-surface/30 scroll-mt-20">
   <div className="max-w-7xl mx-auto px-6 py-14 md:py-20">
    <SectionHead
     eyebrow={vi ? 'Quy trình' : 'How it works'}
     title={vi ? 'Từ dữ liệu thô đến kế hoạch có kiểm toán, trong năm bước' : 'From raw data to an audited plan in five steps'}
    />
    <ol className="grid gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-5 list-none p-0 m-0">
     {STEPS.map((s, i) => (
      <li key={s.href + i} className="relative flex flex-col">
       {/* đường nối giữa các bước (chỉ hiện khi 5 cột nằm ngang) */}
       {i < STEPS.length - 1 && <span aria-hidden="true" className="hidden lg:block absolute top-4 left-10 right-[-1.5rem] h-px bg-gradient-to-r from-cyan-500/40 to-transparent" />}
       <span className="relative z-10 w-8 h-8 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-300 text-sm font-bold flex items-center justify-center mb-4">{i + 1}</span>
       <h3 className="text-base font-bold text-foreground leading-snug">{s.title[language]}</h3>
       <p className="text-sm text-linear-text-muted leading-relaxed mt-2 flex-1">{s.desc[language]}</p>
       <Link href={s.href} className="inline-flex items-center gap-1 mt-4 text-xs font-semibold text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4">
        {s.tag[language]} <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
       </Link>
      </li>
     ))}
    </ol>
   </div>
  </section>
 );
}
