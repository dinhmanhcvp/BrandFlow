"use client";

// Ba cảnh của một mẻ chè (đồi, lò sao, chén của khách): clip và ảnh thật, số liệu của hộ demo Chè Đồi Nắng (mô phỏng).
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Footage from './Footage';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

type Media = { kind: 'video'; name: string } | { kind: 'photo'; src: string };
const SCENES: { no: string; place: string; big: string; unit: string; title: string; body: string; media: Media }[] = [
  {
    no: '01', place: 'Trên đồi', big: '52%', unit: 'sản lượng',
    title: 'Ra chợ dưới tên chung “chè Thái”.',
    body: 'Hơn nửa số chè nhà làm ra được bán qua thương lái. Tới tay người uống, không ai còn biết chè của ai, hái lứa nào — và giá thấp hơn bán lẻ 20–30%.',
    media: { kind: 'video', name: 'pick-women' },
  },
  {
    no: '02', place: 'Bên lò sao', big: '3', unit: 'thế hệ sao tay',
    title: 'Tay nghề có, câu chuyện chưa ai kể.',
    body: 'Mỗi mẻ chè sao 3 lượt trên chảo gang từ 5 giờ sáng. Nhưng nhà không có ai làm marketing — trang Facebook đăng lúc rảnh, ảnh chụp vội, không lịch, không đo.',
    media: { kind: 'video', name: 'roast' },
  },
  {
    no: '03', place: 'Trong chén của khách', big: '18%', unit: 'khách quay lại',
    title: 'Khách quen quên, không phải chè dở.',
    body: 'Số điện thoại khách nằm trong sổ tay. Không ai nhắc khi túi chè sắp hết, nên chỉ 18% khách mua lại trong 60 ngày — dù ai uống cũng khen.',
    media: { kind: 'photo', src: '/demo/photos/cdn/chen-che.jpg' },
  },
];

const MORE = [
  { k: 'Không người làm', v: 'Không ai làm marketing. Bài đăng lúc rảnh, ảnh điện thoại mờ lẫn ảnh lấy trên mạng.' },
  { k: 'Niềm tin', v: 'Khách mua online sợ chè tẩm màu, không biết tin hộ nào.' },
  { k: 'Ba nơi bán', v: 'Đơn Zalo, Facebook, Shopee ghi ba chỗ. Cận Tết thiếu người đóng hộp.' },
  { k: 'Chi phí', v: 'Thuê agency thì đắt, tự học chạy quảng cáo thì không có thời gian.' },
];

export default function TeaStory() {
  return (
    <section id="ba-canh" className="relative scroll-mt-20 overflow-hidden bg-[#FFFDF7] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: .9, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Ba cảnh của một mẻ chè</p>
          <h2 className="mt-4 text-4xl font-semibold leading-[1.08] text-[#18261D] md:text-5xl">Chè ngon đi một đoạn đường dài — và rơi mất tên ở dọc đường.</h2>
          <p className="mt-5 text-lg text-[#5F6B5E]">Câu chuyện của hộ Chè Đồi Nắng, Tân Cương — cũng là câu chuyện của rất nhiều hộ chè vừa và nhỏ ở Thái Nguyên.</p>
        </motion.div>

        <div className="mt-14 space-y-16 md:space-y-20">
          {SCENES.map((s, i) => (
            <motion.article key={s.no} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-100px' }} transition={{ duration: .9, ease: EASE }}
              className={`grid items-center gap-8 md:grid-cols-2 md:gap-14 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#E2D9C3] shadow-[0_30px_60px_-46px_rgba(30,77,43,.6)]">
                {s.media.kind === 'video'
                  ? <Footage name={s.media.name} className="absolute inset-0 h-full w-full object-cover" />
                  : <Image src={s.media.src} alt="Chén nước chè xanh vàng trong chén sứ" fill sizes="(max-width: 768px) 100vw, 600px" className="object-cover" />}
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#18261D]/45 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-[#FFFDF7]/92 px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1E4D2B]">Cảnh {s.no} · {s.place}</span>
              </div>
              <div>
                <p className="flex items-baseline gap-3">
                  <span className="text-6xl font-semibold leading-none text-[#1E4D2B] tabular-nums md:text-7xl [font-family:var(--font-tea-serif)]">{s.big}</span>
                  <span className="text-sm font-semibold uppercase tracking-[0.14em] text-[#9A6F22]">{s.unit}</span>
                </p>
                <h3 className="mt-4 text-3xl font-semibold leading-tight text-[#18261D]">{s.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-[#3E4A40]">{s.body}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-16 rounded-3xl border border-[#E2D9C3] bg-[#F6F1E4] p-6 md:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A82418]">Và mấy nỗi khó khác</p>
          <ul className="mt-5 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
            {MORE.map((m) => (
              <li key={m.k} className="border-t border-[#1E4D2B]/25 pt-3">
                <p className="text-[15px] font-semibold text-[#18261D]">{m.k}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-[#3E4A40]">{m.v}</p>
              </li>
            ))}
          </ul>
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: .9, ease: EASE }}
          className="relative mt-16 overflow-hidden rounded-[32px] text-center">
          <Image src="/demo/photos/cdn/luong-che-2.jpg" alt="" fill sizes="(max-width: 1280px) 100vw, 1200px" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-[#10261A]/78" />
          <div className="relative px-8 py-14 md:px-16 md:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8BE5C]">{BRAND} ghép ba cảnh lại</p>
            <p className="mt-5 text-3xl font-semibold leading-tight text-[#F6F1E4] md:text-5xl [font-family:var(--font-tea-serif)]">Từ đồi chè tới chén chè, <br className="hidden md:block" />mỗi túi chè mang theo tên người làm ra nó.</p>
            <Link href="/login" className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#E8BE5C] px-7 py-4 font-semibold text-[#18261D] transition-transform hover:-translate-y-0.5">
              Xem bản demo hộ Chè Đồi Nắng <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-6 text-xs text-[#DDE5D6]/80">Số liệu trong ba cảnh là của hộ demo Chè Đồi Nắng (mô phỏng), không phải số thống kê của tỉnh.</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
