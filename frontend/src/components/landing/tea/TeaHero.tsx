"use client";

// Mở đầu bản Thái Nguyên: clip đồi chè quay thật làm nền, một thông điệp rõ (trợ lý marketing AI cho hộ chè), cuộn bình thường.
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, PenLine, PackageOpen, MessageCircleHeart } from 'lucide-react';
import Footage from './Footage';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

const DOES = [
  { Icon: PenLine, k: 'Viết bài', v: 'Từ chính mẻ chè nhà bạn, đúng giọng nhà chè' },
  { Icon: PackageOpen, k: 'Làm tem, hộp, ảnh', v: 'Bộ nhận diện và mẫu bao bì cho từng hạng chè' },
  { Icon: MessageCircleHeart, k: 'Chăm khách quen', v: 'Nhắc theo lứa qua Zalo, gom đơn về một chỗ' },
];

export default function TeaHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#10261A] text-[#F6F1E4]">
      <Footage name="hero-hill" eager className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(90deg, rgba(9,26,15,.86) 0%, rgba(9,26,15,.6) 42%, rgba(9,26,15,.1) 82%), linear-gradient(0deg, rgba(9,26,15,.78) 0%, rgba(9,26,15,0) 42%)' }} />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pb-10 pt-32 md:pt-36">
        <div className="max-w-[660px]">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .15, ease: EASE }}
            className="inline-flex items-center gap-3 rounded-full border border-[#F6F1E4]/25 bg-[#F6F1E4]/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F6F1E4] backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E8BE5C]" /> Trợ lý marketing AI · hộ chè Thái Nguyên
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: .3, ease: EASE }}
            className="mt-6 text-[38px] font-semibold leading-[1.06] tracking-tight sm:text-[54px] xl:text-[66px]">
            Chè nhà mình ngon.
            <span className="block text-[#E8BE5C]">Ra chợ, nó chỉ còn là <em className="font-semibold italic">“chè Thái”.</em></span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: .55, ease: EASE }} className="mt-6 max-w-xl text-base leading-relaxed text-[#EEF0E4] md:text-lg">
            Hộ chè không thiếu chè ngon. Thiếu thời gian, thiếu người làm marketing, và thiếu một cái tên để khách nhớ. {BRAND} là đội trợ lý AI làm marketing cho nhà chè, để nhà mình chỉ lo đồi và lò.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: .7, ease: EASE }} className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="group inline-flex items-center gap-3 rounded-full bg-[#E8BE5C] px-7 py-4 text-base font-semibold text-[#18261D] shadow-[0_18px_40px_-18px_rgba(0,0,0,.7)] transition-transform hover:-translate-y-0.5">
              Dùng thử với hộ Chè Đồi Nắng <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="#ai" className="inline-flex items-center gap-2 rounded-full border border-[#F6F1E4]/40 bg-[#F6F1E4]/10 px-7 py-4 text-base font-semibold text-[#F6F1E4] backdrop-blur transition-colors hover:bg-[#F6F1E4]/20">
              Xem {BRAND} làm gì
            </a>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-6 pb-8">
        <motion.ul initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: .95, ease: EASE }} className="grid gap-3 md:grid-cols-3">
          {DOES.map(({ Icon, k, v }) => (
            <li key={k} className="flex items-start gap-4 rounded-2xl border border-[#F6F1E4]/20 bg-[#0E2316]/55 px-5 py-4 backdrop-blur-md">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8BE5C]/90 text-[#18261D]"><Icon className="h-5 w-5" /></span>
              <span><span className="block text-[15px] font-semibold">{k}</span><span className="mt-0.5 block text-[13px] leading-snug text-[#D9E2D0]">{v}</span></span>
            </li>
          ))}
        </motion.ul>
        <a href="#ba-canh" className="mx-auto mt-6 flex w-fit flex-col items-center gap-1 text-xs font-medium text-[#F6F1E4]/85">
          Cuộn xem chuyện của một hộ chè <ChevronDown className="h-5 w-5" />
        </a>
      </div>
    </section>
  );
}
