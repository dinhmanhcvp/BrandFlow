"use client";

// Lịch một năm của cây chè, ghép với việc marketing nên làm theo từng vụ (ý tưởng đề xuất cho hộ chè).
import React from 'react';
import { motion } from 'framer-motion';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

// tháng tính 1..12; from..to bao gồm cả hai đầu, đông vắt qua năm mới
const SEASONS = [
  { id: 'xuan', name: 'Vụ xuân', from: 2, to: 4, color: '#9DBB5A', tea: 'Búp đầu năm, người trồng chè cho là ngon nhất năm.', plan: 'Ra mắt “chè xuân đầu lứa”, mời khách quen đặt trước qua Zalo; bài kể chuyện Lễ hội Trà Xuân.' },
  { id: 'he', name: 'Vụ hè', from: 5, to: 8, color: '#6E8B3D', tea: 'Chè ra nhiều, giá thấp nhất trong năm; hộ nhỏ dễ bị ép giá.', plan: 'Đẩy chè búp uống hằng ngày, chè ướp lạnh; quay video hái chè cho TikTok; mở tour “một sáng làm chè”.' },
  { id: 'thu', name: 'Vụ thu', from: 9, to: 10, color: '#B8892B', tea: 'Lứa thu hương đậm; trong nghiên cứu của ĐH Nông Lâm, vụ có lãi thuần cao nhất.', plan: 'Bán móc câu lứa thu, nhắc khách mua lại theo lứa; nhận đặt hộp quà Tết doanh nghiệp từ đầu tháng 10.' },
  { id: 'dong', name: 'Vụ đông · Tết', from: 11, to: 1, color: '#7A5A1C', tea: 'Nhờ tưới phun, nhiều đồi hái được vụ đông; mỗi lứa chờ lâu gấp rưỡi. Nhu cầu cao nhất giáp Tết.', plan: 'Chiến dịch “Quà Tết có tên người làm chè”: hộp in logo công ty, chốt đơn trước 15/12, giới hạn theo công suất lò.' },
];

const inSeason = (s: { from: number; to: number }, m: number) => (s.from <= s.to ? m >= s.from && m <= s.to : m >= s.from || m <= s.to);
const range = (s: { from: number; to: number }) => (s.from === s.to ? `Tháng ${s.from}` : `Tháng ${s.from} – ${s.to}`);

export default function TeaSeasons() {
  return (
    <section className="bg-[#FFFDF7] py-20 text-[#18261D] md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Lịch một năm</p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.08] md:text-5xl [font-family:var(--font-tea-serif)]">Cây chè có lịch. Marketing cũng nên theo lịch đó.</h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[#3E4A40]">{BRAND} xếp sẵn việc nên làm theo từng vụ, để mỗi lứa chè ra đều có bài viết, ưu đãi và lời nhắc khách quen đi kèm.</p>
        </motion.div>

        <div className="mt-10" role="img" aria-label="Mười hai tháng chia theo bốn vụ chè">
          <div className="grid grid-cols-12 overflow-hidden rounded-xl border border-[#D9CFB4]">
            {Array.from({ length: 12 }, (_, i) => {
              const m = i + 1, s = SEASONS.find((x) => inSeason(x, m))!;
              return <div key={m} className="py-2.5 text-center text-[11px] font-semibold text-white md:text-xs" style={{ background: s.color }}>T{m}</div>;
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {SEASONS.map((s, i) => (
            <motion.article key={s.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .7, delay: i * .07, ease: EASE }}
              className="flex flex-col rounded-2xl border border-[#E2D9C3] bg-white p-5 shadow-[0_24px_50px_-42px_rgba(30,77,43,.6)]">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
                <h3 className="text-lg font-semibold">{s.name}</h3>
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#9A6F22]">{range(s)}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-[#3E4A40]">{s.tea}</p>
              <div className="mt-4 border-t border-dashed border-[#D9CFB4] pt-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E4D2B]">{BRAND} đề xuất</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#18261D]">{s.plan}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
