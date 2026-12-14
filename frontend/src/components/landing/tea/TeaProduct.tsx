"use client";

// "Trợ lý AI làm gì cho nhà chè": ảnh chụp giao diện thật của hộ demo Chè Đồi Nắng, mỗi tab một việc marketing.
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

const TABS = [
  { key: 'workspace', tab: 'Hội đồng AI', title: 'Các trợ lý AI cùng bàn chiến lược', body: 'Trợ lý chiến lược, tài chính, vận hành và khách hàng cùng đọc hồ sơ hộ chè, tranh luận có số liệu, rồi đưa ra một phương án để người chủ quyết định.' },
  { key: 'plan', tab: 'Kế hoạch', title: 'Kế hoạch theo vụ chè, từng tuần', body: 'Khung chiến lược, việc cần làm, ngân sách và chỉ số đo, xếp theo lứa chè và dịp Tết. Sẵn để bạn duyệt rồi làm.' },
  { key: 'packaging', tab: 'Tem và hộp', title: 'Mẫu tem, hộp chè sửa ngay trên màn hình', body: 'Trợ lý thiết kế đề xuất phương án nhãn hộp từ tên hạng, khối lượng, dòng chữ của nhà chè. Bạn chỉnh chữ, xem hộp xoay 3D rồi tải về.' },
  { key: 'studio', tab: 'Nhận diện', title: 'Nhận diện thương hiệu rút ra từ chính hộ chè', body: 'Màu, chữ, giọng văn và điểm mạnh được tóm tắt từ hồ sơ hộ chè, rồi dựng thành trang giới thiệu riêng cho nhà bạn.' },
  { key: 'datahub', tab: 'Dữ liệu', title: 'Gom đơn và khách quen về một chỗ', body: 'Kéo file Excel, CSV từ Zalo, Facebook, Shopee và sổ tay vào một kho dữ liệu; AI kiểm tra chất lượng rồi dựng báo cáo.' },
];

export default function TeaProduct() {
  const [i, setI] = useState(0);
  const t = TABS[i];
  return (
    <section id="ai" className="scroll-mt-20 bg-[#10261A] py-20 text-[#F6F1E4] md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8BE5C]">{BRAND} · Trợ lý marketing AI</p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.08] md:text-5xl [font-family:var(--font-tea-serif)]">Một đội marketing AI, làm việc cho riêng nhà chè.</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#CFDCC8]">Đây là giao diện thật, chạy với hộ demo Chè Đồi Nắng. Mỗi trợ lý nhận một phần việc, mọi đề xuất đều chờ bạn duyệt.</p>
        </motion.div>

        <div role="tablist" aria-label="Các việc trợ lý làm" className="mt-8 flex flex-wrap gap-2">
          {TABS.map((x, k) => (
            <button key={x.key} role="tab" aria-selected={k === i} onClick={() => setI(k)}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${k === i ? 'border-[#E8BE5C] bg-[#E8BE5C] text-[#18261D]' : 'border-[#F6F1E4]/25 text-[#F6F1E4] hover:border-[#E8BE5C]'}`}>{x.tab}</button>
          ))}
        </div>

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="overflow-hidden rounded-2xl border border-[#F6F1E4]/15 bg-[#0B1B12] shadow-[0_50px_90px_-50px_rgba(0,0,0,.9)]">
            <div className="flex items-center gap-1.5 border-b border-[#F6F1E4]/10 bg-[#0E2316] px-4 py-2.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F6F1E4]/25" /><span className="h-2.5 w-2.5 rounded-full bg-[#F6F1E4]/25" /><span className="h-2.5 w-2.5 rounded-full bg-[#F6F1E4]/25" />
            </div>
            <div className="relative aspect-[16/10]">
              {TABS.map((x, k) => (
                <Image key={x.key} src={`/tea/ui/${x.key}.jpg`} alt={`Màn hình ${x.tab} của ${BRAND}`} fill sizes="(max-width: 1024px) 100vw, 780px"
                  className={`object-cover object-top transition-opacity duration-500 ${k === i ? 'opacity-100' : 'opacity-0'}`} />
              ))}
            </div>
          </div>
          <div aria-live="polite">
            <h3 className="text-3xl font-semibold leading-tight [font-family:var(--font-tea-serif)]">{t.title}</h3>
            <p className="mt-4 text-[17px] leading-relaxed text-[#CFDCC8]">{t.body}</p>
            <Link href="/login" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#E8BE5C] px-7 py-4 font-semibold text-[#18261D] transition-transform hover:-translate-y-0.5">
              Dùng thử ngay <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
