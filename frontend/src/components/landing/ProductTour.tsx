"use client";

import React, { useId, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SectionHead from './SectionHead';

type L = { vi: string; en: string };
type Shot = { id: string; label: L; title: L; points: { vi: string[]; en: string[] }; href: string; cta: L };

// Ảnh chụp thật từ chính app (dữ liệu mẫu Bếp Nhà Mộc), lưu ở public/landing/tour-<id>-<dark|light>.jpg
const SHOTS: Shot[] = [
 {
  id: 'workspace',
  label: { vi: 'Hội đồng trợ lý', en: 'Agent board' },
  title: { vi: '5 trợ lý tranh luận, Math Engine giữ ngân sách', en: 'Five agents debate, the Math Engine guards the budget' },
  points: {
   vi: [
    'Trợ lý chiến lược, tài chính, vận hành, khách hàng và người quyết định đưa đề xuất theo từng vòng.',
    'Công cụ kiểm tra tài chính tự tính số liệu: đề xuất vượt trần dòng tiền bị đánh dấu "chưa khớp".',
    'Nhật ký quyết định lưu lại từng vòng, truy được vì sao chọn phương án.',
   ],
   en: [
    'Strategy, finance, operations, customer and decision-maker agents propose round by round.',
    'The finance checker calculates the numbers itself: proposals above the cash-flow ceiling are flagged.',
    'A decision log keeps every round, so you can trace why an option was chosen.',
   ],
  },
  href: '/workspace',
  cta: { vi: 'Mở không gian làm việc', en: 'Open the workspace' },
 },
 {
  id: 'planning',
  label: { vi: 'Kế hoạch', en: 'Planning' },
  title: { vi: 'Bộ biểu mẫu kế hoạch từ sứ mệnh đến báo cáo', en: 'Planning forms from mission to final report' },
  points: {
   vi: [
    'Bốn phần A–D: phân tích & chiến lược, thực thi & tài chính, đánh giá & tối ưu, xuất báo cáo.',
    'Biểu đồ doanh số, lợi nhuận, Gantt tiến độ và bảng rủi ro cập nhật theo dữ liệu nhập.',
    'Xuất PDF từng phần hoặc toàn bộ báo cáo.',
   ],
   en: [
    'Four parts A–D: analysis & strategy, execution & finance, review & optimisation, report output.',
    'Sales and profit charts, Gantt schedule and risk tables follow the data you enter.',
    'Export a single section or the full report as PDF.',
   ],
  },
  href: '/planning',
  cta: { vi: 'Mở bảng kế hoạch', en: 'Open planning' },
 },
 {
  id: 'dashboard',
  label: { vi: 'Bảng điều khiển', en: 'Dashboard' },
  title: { vi: 'Theo dõi ngân sách và chiến dịch trên một màn hình', en: 'Budget and campaigns on a single screen' },
  points: {
   vi: [
    'Ngân sách còn lại, doanh thu tháng và số chiến dịch đang chạy.',
    'Tiến độ giải ngân theo từng chiến dịch, đối chiếu với kế hoạch.',
    'Cảnh báo sai lệch ngân sách và các hạng mục chờ phê duyệt.',
   ],
   en: [
    'Remaining budget, monthly revenue and running campaigns.',
    'Spend progress per campaign, compared against the plan.',
    'Budget-drift warnings and items waiting for approval.',
   ],
  },
  href: '/dashboard',
  cta: { vi: 'Mở bảng điều khiển', en: 'Open the dashboard' },
 },
 {
  id: 'agents',
  label: { vi: 'Đội ngũ trợ lý', en: 'Agent team' },
  title: { vi: 'Trợ lý chuyên trách, dựng thêm trợ lý riêng khi cần', en: 'Specialist agents, plus your own when needed' },
  points: {
   vi: [
    'Mỗi trợ lý một mảng: chiến lược, tài chính, tăng trưởng, thị trường.',
    'Theo dõi công suất và kỹ năng của từng trợ lý.',
    'Mô tả công việc, Trợ lý kiến tạo dựng trợ lý riêng chạy trên dữ liệu doanh nghiệp.',
   ],
   en: [
    'One agent per field: strategy, finance, growth, market.',
    'Track the capacity and skills of each agent.',
    'Describe a job and the builder agent creates your own, running on your business data.',
   ],
  },
  href: '/agents',
  cta: { vi: 'Xem đội ngũ trợ lý', en: 'See the agent team' },
 },
];

export default function ProductTour() {
 const { language } = useLanguage();
 const [active, setActive] = useState(0);
 const uid = useId();
 const vi = language === 'vi';
 const shot = SHOTS[active];

 // Mũi tên trái/phải đổi tab như thanh tab chuẩn (WAI-ARIA tabs)
 const onKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (!dir) return;
  e.preventDefault();
  const next = (active + dir + SHOTS.length) % SHOTS.length;
  setActive(next);
  document.getElementById(`${uid}-tab-${next}`)?.focus();
 };

 return (
  <section id="san-pham" className="max-w-7xl mx-auto px-6 py-14 md:py-20 scroll-mt-20">
   <SectionHead
    eyebrow={vi ? 'Sản phẩm thật' : 'The real product'}
    title={vi ? 'Xem trước khi đăng ký: đây là màn hình đang chạy' : 'See it before you sign up: these are live screens'}
    desc={vi
     ? 'Bốn khu làm việc chính của BrandFlow, chụp trực tiếp từ ứng dụng với dữ liệu mẫu của Bếp Nhà Mộc.'
     : 'The four main work areas of BrandFlow, captured from the app with Bếp Nhà Mộc sample data.'}
   />

   <div role="tablist" aria-label={vi ? 'Các khu làm việc' : 'Work areas'} className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-linear-surface border ultra-thin-border mb-6">
    {SHOTS.map((s, i) => (
     <button
      key={s.id}
      id={`${uid}-tab-${i}`}
      role="tab"
      type="button"
      aria-selected={i === active}
      aria-controls={`${uid}-panel`}
      tabIndex={i === active ? 0 : -1}
      onClick={() => setActive(i)}
      onKeyDown={onKey}
      className={`px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
       i === active ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 shadow-sm' : 'text-linear-text-muted hover:text-foreground hover:bg-background/60'
      }`}
     >
      {s.label[language]}
     </button>
    ))}
   </div>

   <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${active}`} className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-10 items-start">
    <div className="order-2 lg:order-1">
     <h3 className="text-xl md:text-2xl font-bold text-foreground leading-snug text-balance">{shot.title[language]}</h3>
     <ul className="mt-5 space-y-3">
      {shot.points[language].map((p) => (
       <li key={p} className="flex items-start gap-3 text-[15px] leading-relaxed text-linear-text-muted">
        <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
        <span>{p}</span>
       </li>
      ))}
     </ul>
     <Link href={shot.href} className="inline-flex items-center gap-2 mt-7 px-5 py-2.5 rounded-full text-sm font-semibold text-foreground border ultra-thin-border bg-linear-surface hover:border-cyan-500/40 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors group">
      {shot.cta[language]} <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
     </Link>
    </div>

    <figure className="order-1 lg:order-2 m-0">
     <div className="rounded-xl border ultra-thin-border bg-linear-surface overflow-hidden shadow-[0_20px_50px_-20px_rgba(2,8,23,0.35)]">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b ultra-thin-border bg-background/60" aria-hidden="true">
       <span className="w-2.5 h-2.5 rounded-full bg-slate-400/50" />
       <span className="w-2.5 h-2.5 rounded-full bg-slate-400/50" />
       <span className="w-2.5 h-2.5 rounded-full bg-slate-400/50" />
       <span className="ml-3 text-[11px] text-linear-text-muted font-mono truncate">brandflow{shot.href}</span>
      </div>
      {/* Hai ảnh theo giao diện sáng/tối; chỉ ảnh đang dùng được tải nhờ loading="lazy" + display:none của ảnh còn lại */}
      {/* eslint-disable @next/next/no-img-element */}
      <img key={`${shot.id}-light`} src={`/landing/tour-${shot.id}-light.jpg`} alt={vi ? `Màn hình ${shot.label.vi} của BrandFlow` : `BrandFlow ${shot.label.en} screen`} width={1440} height={900} loading="lazy" decoding="async" className="block dark:hidden w-full h-auto aspect-[16/10] object-cover object-top bg-background" />
      <img key={`${shot.id}-dark`} src={`/landing/tour-${shot.id}-dark.jpg`} alt={vi ? `Màn hình ${shot.label.vi} của BrandFlow` : `BrandFlow ${shot.label.en} screen`} width={1440} height={900} loading="lazy" decoding="async" className="hidden dark:block w-full h-auto aspect-[16/10] object-cover object-top bg-background" />
      {/* eslint-enable @next/next/no-img-element */}
     </div>
     <figcaption className="mt-3 text-xs text-linear-text-muted">
      {vi ? 'Ảnh chụp từ ứng dụng, dữ liệu mẫu Bếp Nhà Mộc.' : 'Screenshot from the app, Bếp Nhà Mộc sample data.'}
     </figcaption>
    </figure>
   </div>
  </section>
 );
}
