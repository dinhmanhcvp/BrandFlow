"use client";

// Ngành chè Thái Nguyên qua con số thật (có nguồn — docs/ThaiNguyen_Tea_Research.md), đặt cạnh clip đồi chè quay thật thay cho hình vẽ minh hoạ.
import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useInView, useReducedMotion } from 'framer-motion';
import Footage from './Footage';

const EASE = [0.22, 1, 0.36, 1] as const;

function Count({ to, fmt }: { to: number; fmt: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 2, ease: EASE, onUpdate: (v) => setN(to < 100 ? v : Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return <span ref={ref} className="tabular-nums">{fmt(n)}</span>;
}
const vi = (n: number) => n.toLocaleString('vi-VN');

const STATS = [
  { to: 23700, fmt: vi, unit: 'ha chè', note: 'hơn 18% diện tích chè cả nước' },
  { to: 280000, fmt: vi, unit: 'tấn búp tươi mỗi năm', note: 'khoảng 24% sản lượng cả nước' },
  { to: 14.8, fmt: (n: number) => n.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), unit: 'nghìn tỷ đồng', note: 'giá trị ngành chè năm 2025' },
  { to: 598, fmt: (n: number) => vi(Math.round(n)), unit: 'sản phẩm OCOP', note: 'toàn tỉnh, chè chiếm đa số' },
];

export default function TeaNumbers() {
  return (
    <section className="relative bg-[#F6F1E4] py-20 text-[#18261D] md:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <motion.figure initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .9, ease: EASE }}
          className="relative min-h-[360px] overflow-hidden rounded-[28px] shadow-[0_40px_70px_-45px_rgba(16,38,26,.7)] lg:min-h-[560px]">
          <Footage name="aerial-hill" className="absolute inset-0 h-full w-full object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#10261A]/70 via-transparent to-transparent" />
          <figcaption className="absolute inset-x-0 bottom-0 p-6 text-[#F6F1E4]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8BE5C]">Đồi chè trung du phía Bắc</p>
            <p className="mt-1 text-sm text-[#E4EBDC]">Cảnh quay trên cao, tư liệu minh hoạ.</p>
          </figcaption>
        </motion.figure>

        <div className="flex flex-col justify-center">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }}>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A6F22]">Thái Nguyên · Đệ nhất danh trà</p>
            <h2 className="mt-3 text-4xl font-semibold leading-[1.06] md:text-5xl [font-family:var(--font-tea-serif)]">Một tỉnh sống <span className="text-[#1E4D2B]">cùng cây chè.</span></h2>
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#3E4A40]">Chè Thái Nguyên nổi tiếng cả nước. Nhưng phần lớn hộ làm chè vẫn bán qua thương lái, và tên người làm chè dừng lại ở cổng nhà.</p>
          </motion.div>

          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-8">
            {STATS.map((s, i) => (
              <motion.div key={s.unit} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .7, delay: i * .08, ease: EASE }} className="border-t border-[#1E4D2B]/25 pt-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A6F22]">{s.unit}</dt>
                <dd className="mt-1 text-[34px] font-semibold leading-none text-[#1E4D2B] sm:text-[44px] [font-family:var(--font-tea-serif)]"><Count to={s.to} fmt={s.fmt} /></dd>
                <dd className="mt-2 text-[14px] leading-snug text-[#3E4A40]">{s.note}</dd>
              </motion.div>
            ))}
          </dl>

          <div className="mt-9 rounded-2xl border border-[#D9CFB4] bg-[#FFFDF7] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5F6B5E]">12 dấu bảo hộ tên chè Thái Nguyên</p>
            <p className="mt-2 text-[15px] leading-relaxed text-[#18261D]">1 chỉ dẫn địa lý · 2 nhãn hiệu chứng nhận · 9 nhãn hiệu tập thể. Tri thức trồng và chế biến chè Tân Cương là di sản văn hoá phi vật thể quốc gia.</p>
            <p className="mt-2 text-sm text-[#5F6B5E]">Danh tiếng đã có. Thứ còn thiếu là tên từng hộ làm chè đi cùng danh tiếng ấy.</p>
          </div>
          <p className="mt-5 text-xs text-[#8A8F7E]">Nguồn: UBND và Sở NN&amp;MT tỉnh Thái Nguyên qua Báo Chính phủ, VietnamPlus, Báo Thái Nguyên (số liệu 2025 – 6/2026).</p>
        </div>
      </div>
    </section>
  );
}
