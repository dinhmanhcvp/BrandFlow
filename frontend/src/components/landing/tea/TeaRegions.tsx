"use client";

// Bốn vùng chè đặc sản của Thái Nguyên: chọn vùng để xem đặc điểm; ảnh thật, chú thích ghi đúng ảnh là gì.
import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';

const EASE = [0.22, 1, 0.36, 1] as const;

const REGIONS = [
  {
    id: 'tan-cuong', name: 'Tân Cương', where: 'Phía tây TP Thái Nguyên',
    taste: 'Nước xanh trong, hương cốm, hậu ngọt sâu',
    facts: ['“Đất tổ” của chè Thái: giống chè về đây những năm 1925–1926', 'Chỉ dẫn địa lý cho vùng gần 1.500 ha', 'Tri thức trồng và chế biến là di sản phi vật thể quốc gia'],
    photo: '/demo/photos/cdn/doi-bac-thang.jpg', cap: 'Đồi chè bậc thang ở Thái Nguyên (ảnh Bacthai20, CC0), minh hoạ chung cho vùng chè.',
  },
  {
    id: 'la-bang', name: 'La Bằng', where: 'Chân dãy Tam Đảo',
    taste: 'Vị đậm đà, mộc mạc',
    facts: ['Đồi chè dưới chân dãy Tam Đảo, cạnh suối', 'Nhãn hiệu tập thể chè La Bằng', 'Homestay có lúc đón 500 lượt khách mỗi ngày'],
    photo: '/demo/photos/cdn/luong-che.jpg', cap: 'Luống chè ở Thái Nguyên (ảnh Bacthai20, CC0), minh hoạ chung cho vùng chè.',
  },
  {
    id: 'trai-cai', name: 'Trại Cài', where: 'Xã Minh Lập, ~20 km phía bắc',
    taste: 'Hương vị gần với Tân Cương',
    facts: ['Cách trung tâm thành phố khoảng 20 km về phía bắc', 'Nhãn hiệu tập thể chè Trại Cài', 'Được xếp vào bốn vùng chè đặc sản của tỉnh'],
    photo: '/demo/photos/cdn/hai-che.jpg', cap: 'Hái chè trên đồi ở Việt Nam (ảnh Vinnie Cartabiano, CC BY 2.0), không phải ảnh riêng của vùng này.',
  },
  {
    id: 'khe-coc', name: 'Khe Cốc', where: 'Xã Tức Tranh, vùng Phú Lương',
    taste: 'Giống mới trên đất Phú Lương',
    facts: ['Diện tích chưa lớn nhưng đi đầu với giống chè mới', 'Canh tác theo kỹ thuật hiện đại', '“Chè Phú Lương” có nhãn hiệu chứng nhận'],
    photo: '/demo/photos/cdn/luong-che-2.jpg', cap: 'Đồi chè Võ Tranh, Phú Lương (ảnh Bacthai20, CC0).',
  },
];

export default function TeaRegions() {
  const [active, setActive] = useState(REGIONS[0].id);
  const r = REGIONS.find((x) => x.id === active)!;
  return (
    <section className="bg-[#F6F1E4] py-20 text-[#18261D] md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A6F22]">Từ đại danh trà</p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.08] md:text-5xl [font-family:var(--font-tea-serif)]">Mỗi vùng đồi một vị chè.</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#3E4A40]">Biết chè nhà thuộc vùng nào là biết kể chuyện đúng — khách hiểu vì sao chè Tân Cương khác chè Trại Cài.</p>
        </motion.div>

        <div role="tablist" aria-label="Chọn vùng chè" className="mt-8 flex flex-wrap gap-2">
          {REGIONS.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === active} onClick={() => setActive(x.id)}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${x.id === active ? 'border-[#1E4D2B] bg-[#1E4D2B] text-[#F6F1E4]' : 'border-[#CFC5A8] bg-[#FFFDF7] text-[#1E4D2B] hover:border-[#1E4D2B]'}`}>
              {x.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <figure className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-[#DDE6C6] shadow-[0_40px_70px_-50px_rgba(16,38,26,.7)]">
            <AnimatePresence mode="popLayout">
              <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .5 }} className="absolute inset-0">
                <Image src={r.photo} alt={r.cap} fill sizes="(max-width: 1024px) 100vw, 720px" className="object-cover" />
              </motion.div>
            </AnimatePresence>
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#10261A]/70 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-4 text-[12px] leading-snug text-[#F1F4E8]">{r.cap}</figcaption>
          </figure>

          <div className="rounded-3xl border border-[#D9CFB4] bg-[#FFFDF7] p-6 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A6F22]">{r.where}</p>
            <h3 className="mt-2 text-4xl font-semibold text-[#1E4D2B] [font-family:var(--font-tea-serif)]">{r.name}</h3>
            <p className="mt-3 text-lg italic leading-snug text-[#3E4A40] [font-family:var(--font-tea-serif)]">“{r.taste}”</p>
            <ul className="mt-6 space-y-3">
              {r.facts.map((f) => (
                <li key={f} className="flex gap-3 text-[15px] leading-relaxed text-[#18261D]"><Check className="mt-1 h-4 w-4 shrink-0 text-[#6E8B3D]" />{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
