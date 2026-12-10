"use client";

// Phẩm cấp chè theo phần búp được hái + giá bán lẻ tham khảo (docs/ThaiNguyen_Tea_Research.md mục 5).
// Băng chuyền ghim theo cuộn: mỗi phẩm cấp một hộp sơn mài 3D, tên phẩm cấp khổng lồ trượt phía sau, đếm 1/4.
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import type { TinView } from './three/teaScene';

const EASE = [0.22, 1, 0.36, 1] as const;

// pick: bao nhiêu phần tính từ đỉnh được hái (1 = chỉ đinh, 2 = tôm, 3 = tôm + 1 lá, 4 = tôm + 2 lá, 5 = tôm + 3 lá)
const GRADES = [
  { key: 'dinh', name: 'Chè Đinh', pick: 1, price: '2 – 5 triệu', note: 'Chỉ lấy phần đinh nhỏ nhất của búp. Rất ít, thường để biếu.', tier: 'Thượng hạng', bg: ['#F4EBD3', '#DCCBA2'], glow: '#7A5A1C' },
  { key: 'non-tom', name: 'Nõn tôm', pick: 3, price: '0,9 – 1,2 triệu+', note: 'Búp non (tôm) kèm lá non nhất. Nước vàng xanh, hương thơm dịu.', tier: 'Đặc biệt', bg: ['#EEF2DF', '#C8D6A8'], glow: '#1E4D2B' },
  { key: 'moc-cau', name: 'Móc câu', pick: 4, price: '300 – 600 nghìn', note: 'Một tôm hai lá, cánh xoăn như lưỡi câu. Loại được mua nhiều nhất.', tier: 'Phổ biến', bg: ['#F6E7D6', '#E3BFA0'], glow: '#8A3A1E' },
  { key: 'che-bup', name: 'Chè búp', pick: 5, price: '180 – 350 nghìn', note: 'Búp và lá bánh tẻ. Vị đậm, hợp uống hằng ngày.', tier: 'Hằng ngày', bg: ['#F2E6CF', '#D9C29C'], glow: '#6B4A26' },
];

function Shoot({ pick }: { pick: number }) {
  // các phần từ đỉnh xuống: đinh, tôm, lá 1, lá 2, lá 3
  const on = (k: number) => k < pick;
  const fill = (k: number, base: string) => (on(k) ? base : '#D8D3C2');
  return (
    <svg viewBox="0 0 160 200" className="w-full h-full" aria-hidden="true">
      <path d="M80 196 V40" stroke="#8A8F7E" strokeWidth="4" />
      {/* lá 3 */}
      <path d="M80 168 C50 160 26 172 18 192 C44 196 70 186 80 176Z" fill={fill(4, '#5E7D34')} />
      {/* lá 2 */}
      <path d="M80 130 C110 122 138 136 146 158 C118 162 90 150 80 140Z" fill={fill(3, '#6E8B3D')} />
      {/* lá 1 */}
      <path d="M80 96 C56 88 34 100 28 120 C52 124 74 112 80 104Z" fill={fill(2, '#86A64B')} />
      {/* tôm */}
      <path d="M80 34 C70 52 70 72 80 84 C90 72 90 52 80 34Z" fill={fill(1, '#A9C46A')} />
      {/* đinh */}
      <path d="M80 18 C76 24 76 32 80 38 C84 32 84 24 80 18Z" fill={fill(0, '#C7DB8D')} />
      {pick > 0 && <path d={`M40 ${[30, 86, 116, 150, 186][pick - 1]} H122`} stroke="#B8892B" strokeWidth="2" strokeDasharray="4 4" />}
    </svg>
  );
}

export default function TeaGrades() {
  const ref = useRef<HTMLElement>(null), canvasRef = useRef<HTMLCanvasElement>(null), view = useRef<TinView | null>(null), nameRef = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0), idx = useRef(0), spin = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', p => {
    const n = Math.min(GRADES.length - 1, Math.floor(p * GRADES.length)), local = p * GRADES.length - n;
    if (nameRef.current) nameRef.current.style.transform = `translate3d(${(.5 - local) * 30}vw,0,0)`;
    if (n !== idx.current) {
      const dir = n > idx.current ? 1 : -1; idx.current = n; setI(n);
      const v = view.current; if (!v) return;
      // quay nhanh một vòng, đổi hộp ở giữa vòng quay để che lúc dựng vật liệu
      spin.current += dir * Math.PI * 2; v.target.rotY = spin.current - .35; v.target.burst = .6;
      setTimeout(() => { v.setGrade(GRADES[n].key); v.target.burst = .12; }, 260);
    }
  });

  useEffect(() => {
    let dead = false;
    const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
    if (!gl) return;
    import('./three/teaScene').then(({ mountTin }) => {
      if (dead || !canvasRef.current) return;
      const mob = innerWidth < 820;
      view.current = mountTin(canvasRef.current, GRADES[idx.current].key, { x: 0, y: mob ? -1.35 : -1.18, s: mob ? .66 : .98, rotY: -.35, rotX: .14, burst: .12, lid: .18, base: 1 });
    });
    return () => { dead = true; view.current?.dispose(); view.current = null; };
  }, []);

  const go = (n: number) => { const el = ref.current; if (!el) return; const span = el.offsetHeight - innerHeight; scrollTo({ top: el.offsetTop + span * (n + .5) / GRADES.length, behavior: 'smooth' }); };
  const g = GRADES[i];

  return (
    <section ref={ref} className="relative h-[400vh]" aria-label="Phẩm cấp chè">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {GRADES.map((x, k) => (
          <div key={x.key} aria-hidden="true" className="absolute inset-0 transition-opacity duration-700" style={{ opacity: k === i ? 1 : 0, background: `radial-gradient(90% 80% at 50% 55%, ${x.bg[0]} 0%, ${x.bg[1]} 100%)` }} />
        ))}
        <div aria-hidden="true" className="absolute inset-0 opacity-[.14] mix-blend-multiply tea-grain" />

        {/* tên phẩm cấp khổng lồ, trượt sau hộp */}
        <div ref={nameRef} aria-hidden="true" className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform">
          <AnimatePresence mode="wait">
            <motion.span key={g.key} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -60 }} transition={{ duration: .6, ease: EASE }}
              className="whitespace-nowrap [font-family:var(--font-tea-serif)] font-semibold leading-none tracking-[-0.04em] text-[clamp(96px,21vw,360px)]"
              style={{ color: 'transparent', WebkitTextStroke: `1.5px ${g.glow}40`, backgroundImage: `linear-gradient(180deg, ${g.glow}22, transparent 80%)`, WebkitBackgroundClip: 'text' }}>{g.name}</motion.span>
          </AnimatePresence>
        </div>

        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-6 py-24 md:py-20">
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-md">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6E8B3D]">Phẩm cấp · hái tới đâu, giá tới đó</p>
              <h2 className="mt-3 text-3xl md:text-5xl font-semibold leading-[1.08] text-[#18261D]">Cùng một búp chè, bốn mức giá.</h2>
            </div>
            <p className="shrink-0 [font-family:var(--font-tea-serif)] text-[#18261D] tabular-nums"><span className="text-5xl md:text-7xl">{i + 1}</span><span className="text-xl text-[#18261D]/40"> / {GRADES.length}</span></p>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <AnimatePresence mode="wait">
              <motion.div key={g.key} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .5, ease: EASE }}
                className="flex max-w-md items-end gap-5 rounded-3xl border border-[#E2D9C3] bg-[#FFFDF7]/80 p-5 shadow-[0_30px_60px_-40px_rgba(30,77,43,.6)] backdrop-blur-md">
                <div className="h-32 w-24 shrink-0"><Shoot pick={g.pick} /></div>
                <div>
                  <span className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ background: `${g.glow}26`, color: g.glow }}>{g.tier}</span>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#3E4A40]">{g.note}</p>
                  <p className="mt-3 text-sm text-[#5F6B5E]">Giá bán lẻ tham khảo <b className="[font-family:var(--font-tea-serif)] text-xl text-[#9A6F22]">{g.price}</b> / kg</p>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <div className="flex gap-2">
                {GRADES.map((x, k) => (
                  <button key={x.key} onClick={() => go(k)} aria-label={x.name} aria-current={k === i}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${k === i ? 'border-[#1E4D2B] bg-[#1E4D2B] text-[#F6F1E4]' : 'border-[#1E4D2B]/25 bg-[#FFFDF7]/60 text-[#1E4D2B] hover:border-[#1E4D2B]/60'}`}>{x.name}</button>
                ))}
              </div>
              <p className="max-w-sm text-xs text-[#5F6B5E] md:text-right">Giá tham khảo từ ieem.vn, vitas.org.vn và các cửa hàng; khác nhau theo vùng, lứa và người bán. Phần tô màu là phần được hái.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
