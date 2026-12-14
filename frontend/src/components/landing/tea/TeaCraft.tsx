"use client";

// "Từ búp tới chén": 6 bước làm chè thủ công; bàn làm chè 3D bên trái (cành chè, nong tre, chảo gang, chén sứ) đổi theo bước đang cuộn tới.
import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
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

export default function TeaCraft() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 60%', 'end 60%'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)))));
  const stepRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null), scene = useRef<{ setStep(n: number): void; dispose(): void } | null>(null);
  useEffect(() => {
    let dead = false;
    import('./three/craftScene').then(({ mountCraft }) => { if (!dead && canvasRef.current) { scene.current = mountCraft(canvasRef.current); scene.current.setStep(stepRef.current); } });
    return () => { dead = true; scene.current?.dispose(); scene.current = null; };
  }, []);
  useEffect(() => { stepRef.current = step; scene.current?.setStep(step); }, [step]);

  return (
    <section className="relative bg-[#FFFDF7] py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Từ búp tới chén · một ngày của mẻ chè</p>
          <h2 className="mt-4 text-4xl md:text-6xl font-semibold leading-[1.08] text-[#18261D]">Mỗi bước làm chè là một câu chuyện khách muốn nghe.</h2>
          <p className="mt-5 text-lg text-[#5F6B5E]">Người làm chè đã có sẵn nội dung — chỉ là chưa ai ghi lại. {BRAND} biến từng bước thành bài đăng, tem truy xuất và tin nhắn chăm khách.</p>
        </motion.div>

        <div ref={ref} className="mt-16 grid md:grid-cols-[1fr_1.1fr] gap-10 md:gap-16">
          <div className="hidden md:block">
            <div className="sticky top-24 aspect-[4/5] rounded-[32px] border border-[#E2D9C3] overflow-hidden shadow-[0_40px_80px_-50px_rgba(30,77,43,.6)]" style={{ background: 'radial-gradient(120% 90% at 50% 30%, #FFFDF7 0%, #F3EAD2 55%, #E2D4B0 100%)' }}>
              <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
              <div className="absolute left-6 top-5 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#1E4D2B]/70">{STEPS[step].time} · Bước {step + 1}/6</div>
              <div className="absolute inset-x-6 bottom-6 h-1 rounded-full bg-[#1E4D2B]/10">
                <motion.div className="h-full rounded-full bg-[#B8892B]" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.5, ease: EASE }} />
              </div>
            </div>
          </div>

          <ol className="relative space-y-6 md:space-y-[22vh] md:py-[8vh]">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`relative rounded-3xl border p-6 md:p-8 transition-all duration-500 ${i === step ? 'border-[#1E4D2B]/30 bg-[#F6F1E4] shadow-[0_24px_50px_-36px_rgba(30,77,43,0.6)]' : 'border-[#E2D9C3] bg-[#FFFDF7] md:opacity-45'}`}>
                <div className="flex items-baseline gap-4">
                  <span className="text-4xl font-semibold text-[#B8892B] [font-family:var(--font-tea-serif)] tabular-nums">{s.time}</span>
                  <h3 className="text-2xl md:text-3xl font-semibold text-[#18261D]">{s.title}</h3>
                </div>
                <p className="mt-4 text-[17px] leading-relaxed text-[#3E4A40]">{s.body}</p>
                <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1E4D2B] px-4 py-1.5 text-[13px] font-semibold text-[#F6F1E4]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8BE5C]" />{s.tag}
                </p>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-10 text-xs text-[#8A8F7E]">Quy trình tổng hợp từ Nhân Dân, Báo Đầu tư, SGGP. Mốc giờ là ví dụ của một ngày làm chè.</p>
      </div>
    </section>
  );
}
