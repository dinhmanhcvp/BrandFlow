"use client";

// "Từ búp tới chén": 6 bước làm chè thủ công. Clip quay thật ở khung bên trái đổi theo bước đang cuộn tới; cuộn bình thường, không ghim cả màn hình.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import Footage from './Footage';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  { time: '5:30', title: 'Hái “một tôm hai lá”', body: 'Hái lúc sương còn trên lá. Chỉ lấy búp non và hai lá kề — tay hái quyết định nửa chất lượng mẻ chè.', tag: `${BRAND} ghi: lứa hái, đồi, người hái` },
  { time: '8:00', title: 'Làm héo', body: 'Búp hái về phải làm trong ngày. Rải mỏng cho bớt nước, lá mềm lại để vò không gãy.', tag: 'Ảnh hậu trường cho bài “Một mẻ chè”' },
  { time: '9:00', title: 'Vò cho xoăn cánh', body: 'Vò tay hoặc vò máy nhỏ để cánh chè xoăn như lưỡi câu — từ đó có tên “móc câu”.', tag: 'Video 30 giây cho TikTok, Reels' },
  { time: '10:00', title: 'Sao suốt trên chảo gang', body: 'Sao và vò xen kẽ trên chảo gang, lửa củi. Thợ thử nhiệt bằng tay; người giỏi sao được khoảng nửa cân mỗi giờ.', tag: 'Tem QR ghi ngày sao, người sao' },
  { time: '14:00', title: 'Sàng xẩy, lấy hương', body: 'Sàng bỏ vụn, sao lửa nhỏ lần cuối để lên hương cốm. Đóng túi khi chè nguội.', tag: 'Nhắc khách quen: “lứa mới đã sao xong”' },
  { time: '20:15', title: 'Pha ở 80–90°C', body: 'Không dùng nước sôi 100°C. 3–5 g chè cho 150–200 ml, tráng nhanh nước đầu, ủ 30–40 giây, pha được 3–4 nước.', tag: 'Thẻ hướng dẫn pha trong mỗi túi' },
];

// mỗi bước một cảnh thật (cùng clip nếu hai bước liền nhau cùng thao tác trên lá chè)
type Media = { kind: 'video'; name: string } | { kind: 'photo'; src: string; alt: string };
const MEDIA: Media[] = [
  { kind: 'video', name: 'pick-hands' }, { kind: 'video', name: 'leaves' }, { kind: 'video', name: 'leaves' },
  { kind: 'video', name: 'roast' }, { kind: 'video', name: 'sort' }, { kind: 'photo', src: '/demo/photos/cdn/chen-che.jpg', alt: 'Chén nước chè xanh vàng' },
];
const UNIQUE = Array.from(new Map(MEDIA.map((m) => [m.kind === 'video' ? m.name : m.src, m])).values());
const keyOf = (m: Media) => (m.kind === 'video' ? m.name : m.src);

function Step({ i, s, active, onActive }: { i: number; s: (typeof STEPS)[number]; active: boolean; onActive: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const hit = useInView(ref, { margin: '-42% 0px -48% 0px' });
  useEffect(() => { if (hit) onActive(i); }, [hit, i, onActive]);
  return (
    <li ref={ref} className={`rounded-3xl border p-6 transition-all duration-500 md:p-8 ${active ? 'border-[#1E4D2B]/30 bg-[#F6F1E4] shadow-[0_24px_50px_-36px_rgba(30,77,43,.6)]' : 'border-[#E2D9C3] bg-[#FFFDF7] md:opacity-60'}`}>
      <div className="flex items-baseline gap-4">
        <span className="text-4xl font-semibold tabular-nums text-[#B8892B] [font-family:var(--font-tea-serif)]">{s.time}</span>
        <h3 className="text-2xl font-semibold text-[#18261D] md:text-3xl">{s.title}</h3>
      </div>
      <p className="mt-4 text-[17px] leading-relaxed text-[#3E4A40]">{s.body}</p>
      <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1E4D2B] px-4 py-1.5 text-[13px] font-semibold text-[#F6F1E4]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#E8BE5C]" />{s.tag}
      </p>
    </li>
  );
}

export default function TeaCraft() {
  const [step, setStep] = useState(0);
  const onActive = useCallback((i: number) => setStep(i), []);
  const cur = keyOf(MEDIA[step]);
  return (
    <section className="bg-[#FFFDF7] py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Từ búp tới chén · một ngày của mẻ chè</p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.08] text-[#18261D] md:text-5xl">Mỗi bước làm chè là một câu chuyện khách muốn nghe.</h2>
          <p className="mt-4 text-lg text-[#5F6B5E]">Người làm chè đã có sẵn nội dung — chỉ là chưa ai ghi lại. {BRAND} biến từng bước thành bài đăng, tem truy xuất và tin nhắn chăm khách.</p>
        </motion.div>

        <div className="mt-10 grid items-start gap-6 md:mt-14 md:grid-cols-[1fr_1.05fr] md:gap-14">
          {/* khung cảnh thật: dính phía trên khi cuộn danh sách bước */}
          <div className="sticky top-[68px] z-20 -mx-6 md:top-24 md:mx-0">
            <div className="relative aspect-[16/9] overflow-hidden bg-[#10261A] shadow-[0_30px_60px_-40px_rgba(16,38,26,.8)] md:aspect-[4/5] md:rounded-[28px]">
              {UNIQUE.map((m) => {
                const k = keyOf(m), on = k === cur;
                return (
                  <div key={k} className={`absolute inset-0 transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-0'}`} aria-hidden={!on}>
                    {m.kind === 'video'
                      ? <Footage name={m.name} paused={!on} className="h-full w-full object-cover" />
                      : <Image src={m.src} alt={m.alt} fill sizes="(max-width: 768px) 100vw, 560px" className="object-cover" />}
                  </div>
                );
              })}
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#10261A]/65 to-transparent" />
              <p className="absolute left-5 top-4 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#F6F1E4]">{STEPS[step].time} · Bước {step + 1}/{STEPS.length}</p>
              <div className="absolute inset-x-5 bottom-4 h-1 rounded-full bg-white/25">
                <div className="h-full rounded-full bg-[#E8BE5C] transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
              </div>
            </div>
          </div>

          <ol className="space-y-5 md:space-y-[18vh] md:py-[6vh]">
            {STEPS.map((s, i) => <Step key={s.title} i={i} s={s} active={i === step} onActive={onActive} />)}
          </ol>
        </div>
        <p className="mt-10 text-xs text-[#8A8F7E]">Quy trình tổng hợp từ Nhân Dân, Báo Đầu tư, SGGP. Mốc giờ là ví dụ của một ngày làm chè. Clip minh hoạ, không phải clip của riêng hộ nào.</p>
      </div>
    </section>
  );
}
