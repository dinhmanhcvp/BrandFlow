import React from 'react';

// Đầu mục dùng chung cho các khối trang chủ: nhãn nhỏ + tiêu đề vừa phải + một dòng mô tả.
// Một khuôn để mọi khối có cùng nhịp (không còn mỗi khối một tiêu đề 48px riêng).
export default function SectionHead({ eyebrow, title, desc, center = false, className = '' }: {
 eyebrow?: string;
 title: React.ReactNode;
 desc?: React.ReactNode;
 center?: boolean;
 className?: string;
}) {
 return (
  <div className={`mb-8 md:mb-10 ${center ? 'text-center mx-auto' : ''} max-w-3xl ${className}`}>
   {eyebrow && (
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-400 mb-3">{eyebrow}</p>
   )}
   <h2 className="text-2xl md:text-4xl font-bold text-foreground tracking-tight text-balance">{title}</h2>
   {desc && <p className="text-base md:text-lg text-linear-text-muted mt-3 leading-relaxed text-pretty">{desc}</p>}
  </div>
 );
}
