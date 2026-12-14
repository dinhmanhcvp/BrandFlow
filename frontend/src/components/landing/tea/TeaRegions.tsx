"use client";

// Bản đồ nổi 3D bốn vùng chè đặc sản (cách điệu, vị trí tương đối, không đúng tỉ lệ): đồi có luống chè, dãy Tam Đảo, sông Cầu.
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

const REGIONS = [
  {
    id: 'tan-cuong', name: 'Tân Cương', where: 'Phía tây TP Thái Nguyên', x: 268, y: 318,
    taste: 'Nước xanh trong, hương cốm, hậu ngọt sâu',
    facts: ['“Đất tổ” của chè Thái: giống chè về đây những năm 1925–1926', 'Chỉ dẫn địa lý cho vùng gần 1.500 ha', 'Tri thức trồng và chế biến là di sản phi vật thể quốc gia'],
  },
  {
    id: 'la-bang', name: 'La Bằng', where: 'Chân dãy Tam Đảo', x: 128, y: 214,
    taste: 'Vị đậm đà, mộc mạc',
    facts: ['Đồi chè dưới chân dãy Tam Đảo, cạnh suối', 'Nhãn hiệu tập thể chè La Bằng', 'Homestay có lúc đón 500 lượt khách mỗi ngày'],
  },
  {
    id: 'trai-cai', name: 'Trại Cài', where: 'Xã Minh Lập, ~20 km phía bắc', x: 452, y: 168,
    taste: 'Hương vị gần với Tân Cương',
    facts: ['Cách trung tâm thành phố khoảng 20 km về phía bắc', 'Nhãn hiệu tập thể chè Trại Cài', 'Được xếp vào bốn vùng chè đặc sản của tỉnh'],
  },
  {
    id: 'khe-coc', name: 'Khe Cốc', where: 'Xã Tức Tranh, vùng Phú Lương', x: 322, y: 104,
    taste: 'Giống mới trên đất Phú Lương',
    facts: ['Diện tích chưa lớn nhưng đi đầu với giống chè mới', 'Canh tác theo kỹ thuật hiện đại', '“Chè Phú Lương” có nhãn hiệu chứng nhận'],
  },
];

export default function TeaRegions() {
  const [active, setActive] = useState(REGIONS[0].id);
  const r = REGIONS.find((x) => x.id === active)!;
  const canvasRef = useRef<HTMLCanvasElement>(null), labelRefs = useRef<(HTMLButtonElement | null)[]>([]), cityRef = useRef<HTMLDivElement>(null);
  const view = useRef<{ setActive(id: string): void; dispose(): void } | null>(null), activeRef = useRef(active);
  useEffect(() => {
    let dead = false;
    import('./three/regionScene').then(({ mountRegions }) => {
      if (dead || !canvasRef.current) return;
      const v = mountRegions(canvasRef.current, REGIONS, { x: 372, y: 300 }); v.setActive(activeRef.current); view.current = v;
      // nhãn HTML bám theo đầu mốc 3D
      v.onFrame(() => {
        REGIONS.forEach((g, i) => { const el = labelRefs.current[i], q = v.project(g.id); if (el && q) { el.style.transform = `translate3d(${q.x}px,${Math.max(q.y, 40)}px,0) translate(-50%,-120%)`; el.style.opacity = q.z < 1 ? '1' : '0'; } });
        const c = v.project('city'); if (cityRef.current && c) cityRef.current.style.transform = `translate3d(${c.x}px,${c.y}px,0) translate(-50%,-140%)`;
      });
    });
    return () => { dead = true; view.current?.dispose(); view.current = null; };
  }, []);
  useEffect(() => { activeRef.current = active; view.current?.setActive(active); }, [active]);

  return (
    <section className="relative bg-[#F6F1E4] py-24 md:py-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Tứ đại danh trà</p>
          <h2 className="mt-4 text-4xl md:text-6xl font-semibold leading-[1.08] text-[#18261D]">Mỗi vùng đồi một vị chè.</h2>
          <p className="mt-5 text-lg text-[#5F6B5E]">{BRAND} kể câu chuyện theo đúng vùng đồi của từng hộ — khách hiểu vì sao chè nhà bạn khác chè nhà bên.</p>
        </motion.div>

        <div className="mt-14 grid lg:grid-cols-[1.25fr_1fr] gap-10 items-center">
          <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }}
            className="relative rounded-[32px] border border-[#E2D9C3] bg-[#FFFDF7] p-3 shadow-[0_30px_60px_-40px_rgba(30,77,43,0.45)]">
            <div className="relative aspect-[600/460] overflow-hidden rounded-[26px]" style={{ background: 'linear-gradient(180deg, #F7EFD9 0%, #F3EEDD 60%, #EEF0DC 100%)' }}>
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label="Bản đồ nổi cách điệu bốn vùng chè đặc sản Thái Nguyên" />
              {REGIONS.map((g, i) => {
                const on = g.id === active;
                return (
                  <button key={g.id} ref={el => { labelRefs.current[i] = el; }} onClick={() => setActive(g.id)} onMouseEnter={() => setActive(g.id)} aria-pressed={on}
                    className={`absolute left-0 top-0 whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-semibold shadow-[0_10px_24px_-14px_rgba(30,77,43,.7)] transition-colors [font-family:var(--font-tea-serif)] ${on ? 'border-[#1E4D2B] bg-[#1E4D2B] text-[#F6F1E4]' : 'border-[#E2D9C3] bg-[#FFFDF7]/90 text-[#18261D] hover:border-[#1E4D2B]/50'}`}>
                    {g.name}{g.id === 'tan-cuong' && <span className={`ml-2 text-[10px] font-bold uppercase tracking-[0.12em] ${on ? 'text-[#E8BE5C]' : 'text-[#9A6F22]'}`}>hộ demo</span>}
                  </button>
                );
              })}
              <div ref={cityRef} aria-hidden="true" className="absolute left-0 top-0 whitespace-nowrap text-[12px] font-semibold text-[#18261D]/80">TP Thái Nguyên</div>
              <p className="absolute left-4 bottom-3 text-[11px] italic text-[#5F6B5E]">dãy Tam Đảo ở phía tây nam · sông Cầu ở phía đông</p>
            </div>
            <p className="px-4 pb-2 text-[11px] text-[#8A8F7E]">Bản đồ nổi cách điệu, vị trí tương đối, không đúng tỉ lệ. Rê chuột để nghiêng.</p>
          </motion.div>

          <div className="relative min-h-[340px]">
            <AnimatePresence mode="wait">
              <motion.div key={r.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.45, ease: EASE }}>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9A6F22]">{r.where}</p>
                <h3 className="mt-3 text-5xl md:text-6xl font-semibold text-[#1E4D2B] [font-family:var(--font-tea-serif)]">{r.name}</h3>
                <p className="mt-4 text-xl italic text-[#3E4A40] [font-family:var(--font-tea-serif)]">“{r.taste}”</p>
                <ul className="mt-8 space-y-4">
                  {r.facts.map((f) => (
                    <li key={f} className="flex gap-3 text-[16px] leading-relaxed text-[#3E4A40]">
                      <span className="mt-2.5 h-1.5 w-6 shrink-0 rounded-full bg-[#6E8B3D]" />{f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
            <div className="mt-10 flex flex-wrap gap-2">
              {REGIONS.map((g) => (
                <button key={g.id} onClick={() => setActive(g.id)} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${g.id === active ? 'bg-[#1E4D2B] text-[#F6F1E4]' : 'bg-[#E9DFC4]/70 text-[#1E4D2B] hover:bg-[#E9DFC4]'}`}>{g.name}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
