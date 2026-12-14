"use client";

// "Ba cảnh của một mẻ chè": kể vấn đề của hộ chè trước khi nói tới tính năng.
// Số liệu lấy từ hộ demo Chè Đồi Nắng (mô phỏng) — ghi rõ trên trang theo yêu cầu cuộc thi.
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

const SCENES = [
  {
    no: '01', place: 'Trên đồi', big: '52%', unit: 'sản lượng',
    title: 'Ra chợ dưới tên chung “chè Thái”.',
    body: 'Hơn nửa số chè nhà làm ra được bán qua thương lái. Tới tay người uống, không ai còn biết chè của ai, hái lứa nào — và giá thấp hơn bán lẻ 20–30%.',
    art: 'hill', photo: '/demo/photos/cdn/doi-bac-thang.jpg',
  },
  {
    no: '02', place: 'Bên lò sao', big: '3', unit: 'thế hệ sao tay',
    title: 'Tay nghề có, câu chuyện chưa ai kể.',
    body: 'Mỗi mẻ chè sao 3 lượt trên chảo gang từ 5 giờ sáng. Nhưng nhà không có ai làm marketing — trang Facebook đăng lúc rảnh, ảnh chụp vội, không lịch, không đo.',
    art: 'pan', photo: null as string | null, // chưa có ảnh lò sao của Thái Nguyên có giấy phép: dùng bản vẽ thay vì ảnh vùng khác
  },
  {
    no: '03', place: 'Trong chén của khách', big: '18%', unit: 'khách quay lại',
    title: 'Khách quen quên, không phải chè dở.',
    body: 'Số điện thoại khách nằm trong sổ tay. Không ai nhắc khi túi chè sắp hết, nên chỉ 18% khách mua lại trong 60 ngày — dù ai uống cũng khen.',
    art: 'cup', photo: '/demo/photos/cdn/chen-che.jpg',
  },
];

const INK = '#18261D';
// đồi kiểu bản in mộc: lớp đồi, luống chấm, nắng
function Hills({ y0 = 110 }: { y0?: number }) {
  return (
    <g>
      <circle cx="262" cy="46" r="20" fill="#E8BE5C" opacity=".9" />
      {[['#C8D6A8', 0], ['#8FA968', 18], ['#4F7A45', 36]].map(([c, d], l) => {
        const y = y0 + (d as number);
        return (
          <g key={l}>
            <path d={`M0 ${y} C60 ${y - 40} 130 ${y - 44} 190 ${y - 12} C240 ${y + 12} 285 ${y - 6} 320 ${y - 14} V200 H0Z`} fill={c as string} />
            {Array.from({ length: 5 }, (_, r) => <path key={r} d={`M0 ${y + 10 + r * 8} C60 ${y - 30 + r * 8} 130 ${y - 34 + r * 8} 190 ${y - 2 + r * 8} C240 ${y + 22 + r * 8} 285 ${y + 4 + r * 8} 320 ${y - 4 + r * 8}`} fill="none" stroke="#F6F1E4" strokeOpacity=".4" strokeWidth="1.6" strokeDasharray=".6 6" strokeLinecap="round" />)}
          </g>
        );
      })}
    </g>
  );
}
function Art({ kind }: { kind: string }) {
  if (kind === 'hill') return (
    <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
      <Hills />
      {/* đường đất xuống chợ, xe thương lái chở bao chè không tên */}
      <path d="M40 200 C90 170 170 168 330 150" stroke="#E9DFC4" strokeWidth="10" fill="none" />
      <motion.g initial={{ x: -40 }} whileInView={{ x: 90 }} viewport={{ once: true }} transition={{ duration: 4, ease: 'easeInOut' }}>
        <g transform="translate(80 150)">
          <rect x="0" y="-20" width="46" height="20" rx="2" fill="#5F6B5E" />
          {[0, 1, 2].map((k) => <g key={k}><rect x={3 + k * 14} y="-34" width="13" height="16" rx="3" fill="#E9DFC4" stroke={INK} strokeWidth=".7" /><text x={9.5 + k * 14} y="-23" textAnchor="middle" fontSize="4.2" fill={INK}>chè Thái</text></g>)}
          <path d="M46 -16 H58 L64 -6 V0 H46Z" fill="#7A8A70" /><circle cx="10" cy="2" r="5" fill={INK} /><circle cx="54" cy="2" r="5" fill={INK} />
        </g>
      </motion.g>
      {/* nhà hộ chè, cổng có tên */}
      <g transform="translate(36 108)"><path d="M0 14 L16 0 L32 14Z" fill="#9A6F22" /><rect x="4" y="14" width="24" height="16" fill="#F6F1E4" stroke={INK} strokeWidth=".8" /><rect x="13" y="20" width="6" height="10" fill={INK} opacity=".7" /></g>
      <g transform="translate(250 118)"><rect x="-22" y="-12" width="44" height="18" rx="3" fill="#FFFDF7" stroke={INK} strokeWidth=".8" /><text y="0" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#A82418">−20–30%</text></g>
    </svg>
  );
  if (kind === 'pan') return (
    <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
      <defs><radialGradient id="st-fire" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#FFE3A0" /><stop offset=".4" stopColor="#F08A2A" /><stop offset="1" stopColor="#B8401A" stopOpacity="0" /></radialGradient></defs>
      {/* bếp đất */}
      <path d="M70 120 H250 L240 196 H80Z" fill="#9A6B4A" /><path d="M70 120 H250 L246 132 H74Z" fill="#7C5238" />
      <motion.ellipse cx="160" cy="176" rx="30" ry="16" fill="url(#st-fire)" animate={{ opacity: [.7, 1, .8, .95, .7] }} transition={{ duration: 1.4, repeat: Infinity }} />
      <path d="M134 196 V170 C134 160 186 160 186 170 V196" fill="#3B2416" opacity=".6" />
      {/* chảo gang và cánh chè */}
      <ellipse cx="160" cy="118" rx="98" ry="24" fill="#2B2724" /><ellipse cx="160" cy="113" rx="88" ry="17" fill="#45403A" />
      {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M${92 + (i * 37) % 136} ${106 + (i * 11) % 14} q4 -5 9 -1`} stroke={i % 3 ? '#5E6B3A' : '#7D8A4C'} strokeWidth="2.6" strokeLinecap="round" fill="none" />)}
      {/* bàn tay đảo chè */}
      <path d="M210 70 C222 84 222 98 206 108 C200 112 192 108 196 100 C202 92 200 82 196 74Z" fill="#C98F68" stroke={INK} strokeWidth=".7" />
      {[110, 150, 196].map((x, i) => <motion.path key={x} d={`M${x} 90 C${x - 10} 70 ${x + 10} 56 ${x} 30`} fill="none" stroke="#CFC4AA" strokeWidth="3" strokeLinecap="round" animate={{ opacity: [0, .8, 0], y: [6, -6, -14] }} transition={{ duration: 3, delay: i * .7, repeat: Infinity }} />)}
      {/* điện thoại úp, trang không bài mới */}
      <g transform="translate(266 150) rotate(-12)"><rect x="-16" y="-28" width="32" height="56" rx="5" fill="#FFFDF7" stroke={INK} /><rect x="-11" y="-20" width="22" height="5" rx="1" fill="#D9CFB4" /><rect x="-11" y="-11" width="22" height="20" rx="2" fill="#EFE6CE" /><text y="20" textAnchor="middle" fontSize="5.5" fill="#5F6B5E">0 bài mới</text></g>
    </svg>
  );
  return (
    <svg viewBox="0 0 320 200" className="w-full h-full" aria-hidden="true">
      {/* sổ tay ghi số khách */}
      <g transform="translate(36 52) rotate(-6)">
        <rect width="120" height="120" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth=".8" /><rect width="8" height="120" fill="#A82418" opacity=".8" />
        {Array.from({ length: 9 }, (_, r) => <g key={r}><line x1="14" x2="112" y1={18 + r * 12} y2={18 + r * 12} stroke="#D9CFB4" /><path d={`M18 ${15 + r * 12} q8 -4 16 0 t16 0 t16 0`} stroke="#3E4A40" strokeWidth=".9" fill="none" opacity={r % 3 === 2 ? .3 : .8} /><text x="72" y={16 + r * 12} fontSize="6" fill="#3E4A40" fontFamily="monospace">09xx…{(r * 37 + 11) % 90 + 10}</text></g>)}
      </g>
      {/* chén chè và lịch 60 ngày */}
      <ellipse cx="226" cy="176" rx="62" ry="10" fill="#E2D9C3" />
      <path d="M176 112 H276 C276 150 254 170 226 170 C198 170 176 150 176 112Z" fill="#FFFDF7" stroke={INK} strokeWidth="1.5" />
      <ellipse cx="226" cy="113" rx="48" ry="7" fill="#C9A13A" />
      {[206, 226, 246].map((x, i) => <motion.path key={x} d={`M${x} 102 C${x - 8} 86 ${x + 8} 74 ${x} 56`} fill="none" stroke="#B8892B" strokeWidth="2.5" strokeLinecap="round" animate={{ opacity: [0, .8, 0], y: [6, -6, -14] }} transition={{ duration: 3.2, delay: i * .6, repeat: Infinity }} />)}
      <g transform="translate(268 30)"><rect width="42" height="40" rx="4" fill="#FFFDF7" stroke={INK} strokeWidth=".8" /><rect width="42" height="11" rx="4" fill="#1E4D2B" /><text x="21" y="8" textAnchor="middle" fontSize="6" fontWeight="700" fill="#F6F1E4">60 NGÀY</text><text x="21" y="32" textAnchor="middle" fontSize="15" fontWeight="700" fill="#A82418">?</text></g>
    </svg>
  );
}

// hình đếm cho số lớn: 100 ô, phần đậm là con số
function Tally({ kind }: { kind: string }) {
  if (kind === 'pan') return (
    <div className="mt-4 flex items-end gap-3" aria-hidden="true">
      {[30, 36, 42].map((h, i) => (
        <motion.svg key={i} viewBox="0 0 20 44" style={{ height: h }} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .2 }}>
          <circle cx="10" cy="7" r="6" fill="#1E4D2B" /><path d="M1 44 V22 C1 15 19 15 19 22 V44Z" fill="#1E4D2B" opacity={.55 + i * .2} />
        </motion.svg>
      ))}
      <span className="pb-1 text-xs text-[#5F6B5E]">ông · cha · con</span>
    </div>
  );
  const n = kind === 'hill' ? 52 : 18;
  return (
    <div className="mt-4 grid w-full max-w-[300px] grid-cols-[repeat(25,minmax(0,1fr))] gap-[3px]" aria-hidden="true">
      {Array.from({ length: 100 }, (_, i) => (
        <motion.span key={i} className="aspect-square rounded-[2px]" style={{ background: i < n ? (kind === 'hill' ? '#9A6F22' : '#1E4D2B') : '#E2D9C3' }}
          initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: .25, delay: i * .008 }} />
      ))}
    </div>
  );
}

export default function TeaStory() {
  return (
    <section id="ba-canh" className="relative bg-[#FFFDF7] py-24 md:py-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.9, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Ba cảnh của một mẻ chè</p>
          <h2 className="mt-4 text-4xl md:text-6xl font-semibold leading-[1.08] text-[#18261D]">Chè ngon đi một đoạn đường dài — và rơi mất tên ở dọc đường.</h2>
          <p className="mt-5 text-lg text-[#5F6B5E]">Câu chuyện của hộ Chè Đồi Nắng, Tân Cương — cũng là câu chuyện của rất nhiều hộ chè vừa và nhỏ ở Thái Nguyên.</p>
        </motion.div>

        <div className="mt-20 space-y-24 md:space-y-32">
          {SCENES.map((s, i) => (
            <motion.article key={s.no} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-120px' }} transition={{ duration: 1, ease: EASE }}
              className={`grid md:grid-cols-2 gap-10 md:gap-16 items-center ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
              <div className="relative">
                <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-[#E2D9C3] shadow-[0_30px_60px_-46px_rgba(30,77,43,.55)]">
                  {s.photo
                    ? <Image src={s.photo} alt="" fill sizes="(max-width: 768px) 100vw, 560px" className="object-cover [filter:sepia(.16)_saturate(.92)]" />
                    : <div className="absolute inset-0 bg-gradient-to-b from-[#F7EFD9] to-[#E9EDD5]"><Art kind={s.art} /></div>}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#18261D]/55 via-transparent to-[#18261D]/10" aria-hidden="true" />
                  <div className="tea-grain pointer-events-none absolute inset-0 opacity-50 mix-blend-multiply" aria-hidden="true" />
                  <span className="absolute left-5 top-4 rounded-full bg-[#FFFDF7]/90 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#1E4D2B]">Cảnh {s.no} · {s.place}</span>
                </div>
                {/* bản vẽ ghim góc ảnh: điều ảnh không nói được */}
                {s.photo && <motion.div initial={{ opacity: 0, y: 20, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: i % 2 ? -2.5 : 2.5 }} viewport={{ once: true }} transition={{ duration: .8, delay: .3, ease: EASE }}
                  className={`absolute -bottom-8 w-[52%] overflow-hidden rounded-2xl border border-[#E2D9C3] bg-gradient-to-b from-[#F7EFD9] to-[#E9EDD5] shadow-[0_24px_40px_-20px_rgba(24,38,29,.55)] ${i % 2 ? '-left-4 md:-left-8' : '-right-4 md:-right-8'}`}>
                  <div className="aspect-[16/10]"><Art kind={s.art} /></div>
                  <span className="absolute left-2 top-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#9A6F22]">bản vẽ</span>
                </motion.div>}
              </div>
              <div>
                <p className="flex items-baseline gap-3">
                  <span className="text-7xl md:text-8xl font-semibold leading-none text-[#1E4D2B] [font-family:var(--font-tea-serif)] tabular-nums">{s.big}</span>
                  <span className="text-sm font-semibold uppercase tracking-[0.14em] text-[#9A6F22]">{s.unit}</span>
                </p>
                <Tally kind={s.art} />
                <h3 className="mt-5 text-3xl md:text-4xl font-semibold leading-tight text-[#18261D]">{s.title}</h3>
                <p className="mt-4 text-lg leading-relaxed text-[#3E4A40]">{s.body}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }}
          className="mt-28 relative overflow-hidden rounded-[32px] bg-[#1E4D2B] px-8 py-14 md:px-16 md:py-20 text-center">
          <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 w-full h-32 opacity-30" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((r) => (
              <path key={r} d={`M0 ${80 + r * 20} C300 ${30 + r * 20} 600 ${40 + r * 20} 900 ${80 + r * 18} C1020 ${96 + r * 18} 1120 ${84 + r * 18} 1200 ${80 + r * 18}`} fill="none" stroke="#F6F1E4" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" />
            ))}
          </svg>
          <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-[#E8BE5C]">{BRAND} ghép ba cảnh lại</p>
          <p className="relative mt-5 text-3xl md:text-5xl font-semibold leading-tight text-[#F6F1E4] [font-family:var(--font-tea-serif)]">Từ đồi chè tới chén chè, <br className="hidden md:block" />mỗi túi chè mang theo tên người làm ra nó.</p>
          <Link href="/login" className="relative mt-10 inline-flex items-center gap-3 rounded-full bg-[#E8BE5C] px-7 py-4 font-semibold text-[#18261D] transition-transform hover:-translate-y-0.5">
            Xem bản demo hộ Chè Đồi Nắng <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="relative mt-6 text-xs text-[#DDE5D6]/80">Số liệu trong ba cảnh là của hộ demo Chè Đồi Nắng (mô phỏng), không phải số thống kê của tỉnh.</p>
          <p className="relative mt-2 text-[11px] text-[#DDE5D6]/60">Ảnh minh hoạ từ Wikimedia Commons: Bacthai20 (CC0) và Robert Donovan (CC BY 2.0). Cảnh 02 là bản vẽ.</p>
        </motion.div>
      </div>
    </section>
  );
}
