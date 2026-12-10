"use client";

// Ngành chè Thái Nguyên bằng bản in mộc: mỗi con số có một hình đếm được (số thật, có nguồn — xem docs/ThaiNguyen_Tea_Research.md).
import React, { useEffect, useRef, useState } from 'react';
import { motion, animate, useInView, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;
const INK = '#18261D', GREEN = '#1E4D2B', GOLD = '#B8892B', PALE = '#CDBF9C', SEAL = '#A82418';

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

// 100 luống chè trên một quả đồi; 18 luống đậm = 18% diện tích chè cả nước
function AreaArt() {
  return (
    <svg viewBox="0 0 320 190" className="w-full h-auto" aria-hidden="true">
      <defs><clipPath id="tn-hill"><path d="M0 190 V120 C50 60 110 30 170 40 C230 50 280 90 320 104 V190Z" /></clipPath></defs>
      <path d="M0 190 V120 C50 60 110 30 170 40 C230 50 280 90 320 104 V190Z" fill="#EFE6CE" />
      <g clipPath="url(#tn-hill)">
        {Array.from({ length: 100 }, (_, r) => {
          const y = 34 + r * 1.6, on = r >= 82;
          return <motion.path key={r} d={`M-10 ${y + 70} C60 ${y} 130 ${y - 14} 200 ${y + 4} C250 ${y + 16} 290 ${y + 34} 330 ${y + 40}`} fill="none"
            stroke={on ? GREEN : PALE} strokeWidth={on ? 1.6 : 1.1} strokeDasharray="1.2 3.4" strokeLinecap="round"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: on ? .8 + (r - 82) * .04 : r * .004, ease: EASE }} />;
        })}
      </g>
      <path d="M0 120 C50 60 110 30 170 40 C230 50 280 90 320 104" fill="none" stroke={INK} strokeWidth="1.2" />
      <g transform="translate(232 150)"><rect x="-4" y="-13" width="86" height="20" rx="10" fill={GREEN} /><text x="39" y="1" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#F6F1E4">18 / 100 luống</text></g>
    </svg>
  );
}

// 100 búp chè, 24 búp xanh = 24% sản lượng cả nước
function Bud({ on, i }: { on: boolean; i: number }) {
  const x = (i % 20) * 16 + 8, y = Math.floor(i / 20) * 34 + 18;
  return (
    <motion.g initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .5, delay: i * .012, ease: EASE }}>
      <g transform={`translate(${x} ${y})`}>
        <path d="M0 14 V2" stroke={on ? GREEN : PALE} strokeWidth="1" />
        <path d="M0 2 C-3 -3 -2 -9 0 -12 C2 -9 3 -3 0 2Z" fill={on ? '#6E8B3D' : PALE} />
        <path d="M0 8 C-6 6 -8 1 -7 -2 C-3 -1 -1 3 0 8Z" fill={on ? GREEN : PALE} />
        <path d="M0 11 C6 9 8 4 7 1 C3 2 1 6 0 11Z" fill={on ? GREEN : PALE} />
      </g>
    </motion.g>
  );
}
function OutputArt() {
  return <svg viewBox="0 0 320 180" className="w-full h-auto" aria-hidden="true">{Array.from({ length: 100 }, (_, i) => <Bud key={i} i={i} on={i < 24} />)}</svg>;
}

// giá trị ngành: chồng đồng tiền ép kim cạnh chén chè (minh hoạ, không theo tỉ lệ)
function ValueArt() {
  return (
    <svg viewBox="0 0 320 180" className="w-full h-auto" aria-hidden="true">
      <defs>
        <linearGradient id="tn-foil" x1="0" x2="1"><stop offset="0" stopColor="#8C6A2A" /><stop offset=".3" stopColor="#E9CF86" /><stop offset=".55" stopColor="#B88E3E" /><stop offset=".8" stopColor="#F3DD9A" /><stop offset="1" stopColor="#9C7631" /></linearGradient>
      </defs>
      <ellipse cx="160" cy="166" rx="130" ry="9" fill="#E2D6B8" />
      {[60, 112, 164, 216].map((cx, s) => Array.from({ length: 4 + s * 3 }, (_, k) => (
        <motion.g key={`${s}-${k}`} initial={{ opacity: 0, y: -30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .45, delay: s * .25 + k * .06, ease: EASE }}>
          <ellipse cx={cx} cy={158 - k * 7} rx="22" ry="7" fill="url(#tn-foil)" stroke="#7A5A1C" strokeWidth=".6" />
          <ellipse cx={cx} cy={156 - k * 7} rx="22" ry="6" fill="#E9CF86" stroke="#9A6F22" strokeWidth=".5" />
        </motion.g>
      )))}
      <g transform="translate(268 116)">
        <path d="M-26 0 H26 C26 26 14 40 0 40 C-14 40 -26 26 -26 0Z" fill="#FFFDF7" stroke={INK} strokeWidth="1.2" />
        <ellipse cx="0" cy="1" rx="25" ry="5" fill="#C79A2E" />
        {[-8, 0, 8].map((x, i) => <motion.path key={x} d={`M${x} -6 C${x - 5} -14 ${x + 5} -20 ${x} -30`} stroke={GOLD} strokeWidth="1.4" fill="none" strokeLinecap="round"
          animate={{ opacity: [0, .8, 0], y: [4, -6] }} transition={{ duration: 3, delay: i * .7, repeat: Infinity }} />)}
      </g>
    </svg>
  );
}

// 598 chấm, mỗi chấm một sản phẩm OCOP của tỉnh
function OcopArt() {
  const cols = 34;
  return (
    <svg viewBox="0 0 320 180" className="w-full h-auto" aria-hidden="true">
      {Array.from({ length: 598 }, (_, i) => (
        <motion.circle key={i} cx={6 + (i % cols) * 9.2} cy={8 + Math.floor(i / cols) * 9.4} r="3" fill={GREEN}
          initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: .3, delay: (i % cols) * .02 + Math.floor(i / cols) * .05 }} />
      ))}
    </svg>
  );
}

const PLATES = [
  { art: <AreaArt />, to: 23700, fmt: vi, unit: 'ha chè', note: 'hơn 18% diện tích chè cả nước', legend: 'Mỗi luống = 1% diện tích chè cả nước' },
  { art: <OutputArt />, to: 280000, fmt: vi, unit: 'tấn búp tươi mỗi năm', note: 'khoảng 24% sản lượng cả nước', legend: 'Mỗi búp = 1% sản lượng cả nước' },
  { art: <ValueArt />, to: 14.8, fmt: (n: number) => n.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), unit: 'nghìn tỷ đồng', note: 'giá trị ngành chè năm 2025', legend: 'Minh hoạ, không theo tỉ lệ' },
  { art: <OcopArt />, to: 598, fmt: (n: number) => vi(Math.round(n)), unit: 'sản phẩm OCOP', note: 'toàn tỉnh, chè chiếm đa số', legend: 'Mỗi chấm = 1 sản phẩm OCOP' },
];

// tem chứng nhận: 1 chỉ dẫn địa lý, 2 nhãn hiệu chứng nhận, 9 nhãn hiệu tập thể
const MARKS = [{ n: 1, off: 0, label: 'chỉ dẫn địa lý', c: GOLD }, { n: 2, off: 1, label: 'nhãn hiệu chứng nhận', c: SEAL }, { n: 9, off: 3, label: 'nhãn hiệu tập thể', c: GREEN }];
function Seal({ c, i }: { c: string; i: number }) {
  return (
    <motion.svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true" initial={{ scale: 1.6, opacity: 0, rotate: -12 }} whileInView={{ scale: 1, opacity: 1, rotate: (i % 3 - 1) * 4 }} viewport={{ once: true }} transition={{ duration: .35, delay: .3 + i * .08, ease: EASE }}>
      <rect x="3" y="3" width="34" height="34" rx="5" fill="none" stroke={c} strokeWidth="2.2" />
      <rect x="7" y="7" width="26" height="26" rx="3" fill={c} opacity=".9" />
      <path d="M20 11 C15 16 15 24 20 29 C25 24 25 16 20 11Z" fill="#F6F1E4" /><path d="M20 13 V28" stroke={c} strokeWidth="1" />
    </motion.svg>
  );
}

export default function TeaNumbers() {
  return (
    <section className="relative overflow-hidden bg-[#F6F1E4] text-[#18261D]">
      <div className="tea-grain pointer-events-none absolute inset-0 opacity-60 mix-blend-multiply" aria-hidden="true" />
      <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-32">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }} className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9A6F22]">Thái Nguyên · Đệ nhất danh trà</p>
            <h2 className="mt-3 text-4xl md:text-6xl font-semibold leading-[1.05] [font-family:var(--font-tea-serif)]">Một tỉnh sống <em className="not-italic text-[#1E4D2B]">cùng cây chè.</em></h2>
          </div>
          <p className="max-w-md text-[16px] leading-relaxed text-[#3E4A40]">
            Chè Thái Nguyên nổi tiếng cả nước. Nhưng phần lớn hộ làm chè vẫn bán qua thương lái, và tên người làm chè dừng lại ở cổng nhà.
          </p>
        </motion.div>

        <div className="mt-14 grid sm:grid-cols-2 gap-5 md:gap-6">
          {PLATES.map((s, i) => (
            <motion.figure key={s.unit} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .9, delay: (i % 2) * .12, ease: EASE }}
              className="relative rounded-[28px] border border-[#D9CFB4] bg-[#FFFDF7] p-6 md:p-8 shadow-[0_30px_60px_-46px_rgba(30,77,43,.55)]">
              {/* khung đôi kiểu bản in mộc */}
              <div className="pointer-events-none absolute inset-2.5 rounded-[22px] border border-[#E9DFC4]" aria-hidden="true" />
              <div className="relative flex items-baseline justify-between gap-4">
                <p className="text-5xl md:text-6xl font-semibold leading-none text-[#1E4D2B] [font-family:var(--font-tea-serif)]"><Count to={s.to} fmt={s.fmt} /></p>
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A6F22]">0{i + 1}</span>
              </div>
              <p className="relative mt-2 text-sm font-semibold uppercase tracking-[0.12em] text-[#9A6F22]">{s.unit}</p>
              <div className="relative mt-6">{s.art}</div>
              <figcaption className="relative mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-dashed border-[#D9CFB4] pt-3">
                <span className="text-[15px] font-semibold">{s.note}</span>
                <span className="text-[11px] italic text-[#5F6B5E]">{s.legend}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <div className="mt-6 grid md:grid-cols-[1.3fr_1fr] gap-5 md:gap-6">
          <div className="rounded-[28px] border border-[#D9CFB4] bg-[#FFFDF7] p-6 md:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#5F6B5E]">12 con dấu bảo hộ tên chè Thái Nguyên</p>
            <div className="mt-5 space-y-4">
              {MARKS.map((m) => (
                <div key={m.label} className="flex flex-wrap items-center gap-3">
                  <span className="w-10 text-3xl font-semibold text-[#18261D] [font-family:var(--font-tea-serif)] tabular-nums">{m.n}</span>
                  <div className="flex flex-wrap gap-1.5">{Array.from({ length: m.n }, (_, j) => <Seal key={j} c={m.c} i={m.off + j} />)}</div>
                  <span className="text-sm text-[#3E4A40]">{m.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[28px] bg-[#1E4D2B] p-6 md:p-8 text-[#F6F1E4]">
            <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-24 w-full opacity-25" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((r) => <path key={r} d={`M0 ${50 + r * 16} C120 ${20 + r * 16} 260 ${30 + r * 15} 400 ${54 + r * 14}`} fill="none" stroke="#F6F1E4" strokeWidth="2" strokeDasharray="1 8" strokeLinecap="round" />)}
            </svg>
            <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-[#E8BE5C]">Di sản văn hoá phi vật thể quốc gia</p>
            <p className="relative mt-4 text-2xl md:text-3xl leading-snug [font-family:var(--font-tea-serif)]">Tri thức trồng và chế biến chè Tân Cương.</p>
            <p className="relative mt-4 text-sm text-[#DDE5D6]">Danh tiếng đã có. Thứ còn thiếu là tên từng hộ làm chè đi cùng danh tiếng ấy.</p>
          </div>
        </div>
        <p className="mt-6 text-xs text-[#8A8F7E]">Nguồn: UBND và Sở NN&MT tỉnh Thái Nguyên qua Báo Chính phủ, VietnamPlus, Báo Thái Nguyên (số liệu 2025 – 6/2026). Hình đếm làm tròn theo phần trăm.</p>
      </div>
    </section>
  );
}
