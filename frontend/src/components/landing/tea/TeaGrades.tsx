"use client";

// Phẩm cấp chè theo phần búp được hái + giá bán lẻ tham khảo (docs/ThaiNguyen_Tea_Research.md mục 5).
// Ảnh hộp chè là ảnh dựng 3D quang thực (Blender) của hộ mẫu Chè Đồi Nắng, đổi theo hạng được chọn.
import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

// pick: bao nhiêu phần tính từ đỉnh được hái (1 = chỉ đinh, 2 = tôm, 3 = tôm + 1 lá, 4 = tôm + 2 lá, 5 = tôm + 3 lá)
const GRADES = [
  { key: 'dinh', name: 'Chè Đinh', pick: 1, price: '2 – 5 triệu', note: 'Chỉ lấy phần đinh nhỏ nhất của búp. Rất ít, thường để biếu.', tier: 'Thượng hạng', bg: ['#F4EBD3', '#DCCBA2'], glow: '#7A5A1C' },
  { key: 'non-tom', name: 'Nõn tôm', pick: 3, price: '0,9 – 1,2 triệu+', note: 'Búp non (tôm) kèm lá non nhất. Nước vàng xanh, hương thơm dịu.', tier: 'Đặc biệt', bg: ['#EEF2DF', '#C8D6A8'], glow: '#1E4D2B' },
  { key: 'moc-cau', name: 'Móc câu', pick: 4, price: '300 – 600 nghìn', note: 'Một tôm hai lá, cánh xoăn như lưỡi câu. Loại được mua nhiều nhất.', tier: 'Phổ biến', bg: ['#F6E7D6', '#E3BFA0'], glow: '#8A3A1E' },
  { key: 'che-bup', name: 'Chè búp', pick: 5, price: '180 – 350 nghìn', note: 'Búp và lá bánh tẻ. Vị đậm, hợp uống hằng ngày.', tier: 'Hằng ngày', bg: ['#F2E6CF', '#D9C29C'], glow: '#6B4A26' },
];
const PARTS = ['Đinh', 'Tôm', 'Lá 1', 'Lá 2', 'Lá 3'];

export default function TeaGrades() {
  const [i, setI] = useState(2);
  const g = GRADES[i];
  return (
    <section className="bg-[#F6F1E4] py-20 text-[#18261D] md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6E8B3D]">Phẩm cấp · hái tới đâu, giá tới đó</p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.08] md:text-5xl [font-family:var(--font-tea-serif)]">Cùng một búp chè, bốn mức giá.</h2>
        </motion.div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
          <figure className="relative aspect-[3/2] overflow-hidden rounded-3xl bg-[#DDE6C6] shadow-[0_40px_80px_-50px_rgba(16,38,26,.75)]">
            {GRADES.map((x, k) => (
              <Image key={x.key} src={`/tea/render/${x.key}.jpg`} alt={`Hộp chè ${x.name} của hộ Chè Đồi Nắng, chén nước chè và chè khô`} fill sizes="(max-width: 1024px) 100vw, 760px" priority={k === 2}
                className={`object-cover transition-opacity duration-700 ${k === i ? 'opacity-100' : 'opacity-0'}`} />
            ))}
            <figcaption className="absolute bottom-3 left-4 rounded-full bg-[#10261A]/60 px-3 py-1 text-[11px] text-[#F1F4E8] backdrop-blur">Ảnh dựng 3D minh hoạ</figcaption>
          </figure>

          <div>
            <div role="tablist" aria-label="Chọn hạng chè" className="grid grid-cols-2 gap-2">
              {GRADES.map((x, k) => (
                <button key={x.key} role="tab" aria-selected={k === i} onClick={() => setI(k)}
                  className={`rounded-2xl border px-4 py-3 text-left transition-colors ${k === i ? 'border-[#1E4D2B] bg-[#1E4D2B] text-[#F6F1E4]' : 'border-[#CFC5A8] bg-[#FFFDF7] text-[#18261D] hover:border-[#1E4D2B]'}`}>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-75">{x.tier}</span>
                  <span className="mt-0.5 block text-lg font-semibold">{x.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-6" aria-live="polite">
              <p className="text-sm text-[#5F6B5E]">Giá bán lẻ tham khảo <b className="text-xl text-[#9A6F22] [font-family:var(--font-tea-serif)]">{g.price}</b> / kg</p>
              <p className="mt-3 text-[17px] leading-relaxed text-[#3E4A40]">{g.note}</p>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#5F6B5E]">Phần được hái</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {PARTS.map((p, k) => (
                  <span key={p} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${k < g.pick ? 'border-[#1E4D2B] bg-[#E3EBD0] text-[#1E4D2B]' : 'border-[#DDD3B8] bg-transparent text-[#A9A58F] line-through'}`}>{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <p className="mt-8 max-w-3xl text-xs text-[#5F6B5E]">Giá tham khảo từ ieem.vn, vitas.org.vn và các cửa hàng; khác nhau theo vùng, lứa và người bán.</p>
      </div>
    </section>
  );
}
