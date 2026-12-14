"use client";

// Bảng chất liệu: các mẫu vật liệu bao bì chè thượng hạng (sơn mài, giấy dó, triện son, ép kim, mộc bản, đai tre)
// lơ lửng trong không gian 3D, trôi theo cuộn và nghiêng theo chuột — bộ nhận diện BrandFlow dựng cho hộ chè.
import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useReducedMotion, type MotionValue } from 'framer-motion';
import { BRAND } from '@/lib/siteVariant';

const noise = (f: string, o = 3, extra = '') => `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='${o}' stitchTiles='stitch'/%3E${extra}%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const GOLD = 'linear-gradient(115deg,#8C6A2A 0%,#E9CF86 22%,#B88E3E 42%,#F3DD9A 62%,#9C7631 100%)';

type Swatch = { k: string; use: string; off: number; z: number; r: number; speed: number; face: React.ReactNode };

const SWATCHES: Swatch[] = [
  { k: 'Sơn mài vàng ánh', use: 'Màu hộp quà Tết, nền ảnh sản phẩm cao cấp', off: 0, z: 120, r: -8, speed: -160,
    face: <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,.16), transparent 40%), linear-gradient(160deg,#1C3A26,#0B2316 55%,#050D08)' }}>
      <div className="absolute inset-0" style={{ backgroundImage: noise('.75', 2, "%3CfeColorMatrix values='0 0 0 0 .92 0 0 0 0 .78 0 0 0 0 .45 0 0 0 14 -9.6'/%3E") }} />
      <div className="absolute inset-x-0 bottom-0 h-1/3" style={{ backgroundImage: noise('.5', 2, "%3CfeColorMatrix values='0 0 0 0 .93 0 0 0 0 .9 0 0 0 0 .8 0 0 0 11 -7.4'/%3E") }} /></div> },
  { k: 'Giấy dó', use: 'Nhãn quấn hộp, thiệp cảm ơn kèm đơn', off: 90, z: 40, r: 6, speed: -90,
    face: <div className="absolute inset-0 bg-[#EFE6CE]" style={{ clipPath: 'polygon(2% 1%,20% 0,38% 2%,61% 0,83% 1.5%,99% 0,100% 22%,98.5% 47%,100% 71%,99% 98%,77% 100%,52% 98.5%,30% 100%,8% 98%,0 100%,1.5% 76%,0 51%,1% 27%)' }}>
      <div className="absolute inset-0 opacity-[.28] mix-blend-multiply" style={{ backgroundImage: noise('.005 .09', 4) }} /><div className="absolute inset-0 opacity-[.14] mix-blend-multiply" style={{ backgroundImage: noise('.9', 1) }} /></div> },
  { k: 'Triện son', use: 'Dấu xác nhận mẻ chè, chữ ký của nhà làm', off: 30, z: 180, r: -4, speed: -260,
    face: <div className="absolute inset-0 grid place-items-center bg-[#EFE6CE]">
      <div className="relative grid h-[72%] w-[72%] place-items-center bg-[#A82418] text-center [font-family:var(--font-tea-serif)] text-[34px] font-bold leading-[1.05] text-[#F3E6CB]" style={{ WebkitMaskImage: noise('.6', 2, "%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.9'/%3E"), maskImage: noise('.6', 2, "%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.2 1.9'/%3E"), WebkitMaskSize: 'cover', maskSize: 'cover' }}>
        <span className="absolute inset-[7%] border-[3px] border-[#F3E6CB]" />Đồi<br />Nắng</div></div> },
  { k: 'Ép kim nổi', use: 'Tên phẩm cấp, viền khung nhãn, logo nắp hộp', off: 140, z: 260, r: 10, speed: -320,
    face: <div className="absolute inset-0 bg-[#0D0E0B] grid place-items-center">
      <svg viewBox="0 0 100 140" className="h-[78%]"><defs><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8C6A2A" /><stop offset=".3" stopColor="#F3DD9A" /><stop offset=".55" stopColor="#B88E3E" /><stop offset=".8" stopColor="#E9CF86" /><stop offset="1" stopColor="#7C5B22" /></linearGradient>
        <filter id="emb"><feGaussianBlur in="SourceAlpha" stdDeviation="1.2" /><feSpecularLighting surfaceScale="3" specularConstant="1" specularExponent="22" lightingColor="#fff6d8"><fePointLight x="-40" y="-60" z="90" /></feSpecularLighting><feComposite in2="SourceAlpha" operator="in" /><feComposite in="SourceGraphic" operator="arithmetic" k2="1" k3=".7" /></filter></defs>
        <g filter="url(#emb)" fill="url(#fg)"><path d="M50 132 C88 100 92 40 50 6 C8 40 12 100 50 132Z" /></g>
        <g stroke="#6B4E1A" strokeWidth="1.6" fill="none" opacity=".7"><path d="M50 128 V12" />{[30, 50, 70, 90, 108].map(y => <path key={y} d={`M50 ${y} Q66 ${y - 10} 78 ${y - 20} M50 ${y} Q34 ${y - 10} 22 ${y - 20}`} />)}</g></svg></div> },
  { k: 'Mộc bản đồi chè', use: 'Hoạ tiết khắc gỗ cho bài đăng, túi giấy, tem', off: 10, z: 70, r: 4, speed: -130,
    face: <div className="absolute inset-0" style={{ background: `${noise('.02 .5', 3)}, #EEE3C6`, backgroundBlendMode: 'multiply' }}>
      <svg viewBox="0 0 280 200" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        {[0, 1, 2].map(k => { const b = 70 + k * 45, d = `M0 ${b} C60 ${b - 40 + k * 8} 120 ${b - 30} 170 ${b - 6} S250 ${b - 34} 280 ${b - 20}`; return <g key={k}><path d={`${d} V200 H0Z`} fill="#16201A" opacity={.12 + k * .12} />{[10, 20, 30, 40].map(o => <path key={o} d={d.replace(/(\d+) (\d+)/g, (_m, a, c) => `${a} ${+c + o}`)} fill="none" stroke="#16201A" strokeWidth="1.6" strokeDasharray="2 6" opacity=".7" />)}</g>; })}
        <circle cx="205" cy="48" r="20" fill="#A82418" opacity=".85" /></svg></div> },
  { k: 'Đai tre đan', use: 'Quai xách hộp biếu, viền khay trưng bày', off: 60, z: 110, r: -10, speed: -200,
    face: <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(90deg, rgba(60,36,12,.0) 0 22px, rgba(60,36,12,.35) 22px 24px), repeating-linear-gradient(0deg, #C9A46A 0 18px, #B48A4E 18px 20px, #D8B77E 20px 38px, #A47A40 38px 40px)', boxShadow: 'inset 0 0 40px rgba(60,36,12,.45)' }}>
      <div className="absolute inset-0 opacity-40 mix-blend-multiply" style={{ backgroundImage: noise('.04 .9', 2) }} /></div> },
];

function Card({ s, progress, mx, my, reduce }: { s: Swatch; progress: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; reduce: boolean | null }) {
  const y = useTransform(progress, [0, 1], [0, reduce ? 0 : s.speed]);
  const rx = useTransform(my, v => v * -14), ry = useTransform(mx, v => v * 18 + s.r * .6);
  // vệt sáng quét theo chuột: thứ khiến bề mặt đọc ra là vật liệu thật (bóng, nhám, kim loại)
  const glare = useTransform(mx, v => `linear-gradient(${105 + v * 40}deg, transparent 30%, rgba(255,255,255,.28) 48%, transparent 62%)`);
  return (
    <motion.figure style={{ marginTop: s.off, y, z: s.z, rotateX: rx, rotateY: ry, rotateZ: s.r * .5 }} className="mx-auto w-full max-w-[280px] [transform-style:preserve-3d]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] shadow-[0_50px_80px_-30px_rgba(24,38,29,.55),0_10px_20px_-10px_rgba(24,38,29,.4)]">
        {s.face}
        <motion.div className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: glare }} />
      </div>
      <figcaption className="mt-3 [transform:translateZ(20px)]">
        <p className="[font-family:var(--font-tea-serif)] text-lg font-semibold text-[#18261D]">{s.k}</p>
        <p className="text-[13px] leading-snug text-[#5F6B5E]">{s.use}</p>
      </figcaption>
    </motion.figure>
  );
}

export default function TeaMaterials() {
  const ref = useRef<HTMLElement>(null), reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 }), my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const move = (e: React.PointerEvent) => { if (reduce) return; const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - .5); my.set((e.clientY - r.top) / r.height - .5); };

  return (
    <section ref={ref} onPointerMove={move} className="relative overflow-hidden bg-[#F6F1E4] py-24 md:py-32">
      <div aria-hidden="true" className="absolute inset-0 opacity-[.35] mix-blend-multiply" style={{ backgroundImage: noise('.015 .3', 3) }} />
      <div className="relative mx-auto max-w-7xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6E8B3D]">Chất liệu nhận diện</p>
          <h2 className="mt-4 text-4xl md:text-6xl font-semibold leading-[1.06] text-[#18261D]">Chè thượng hạng phải <span className="italic text-[#9A6F22]">sờ</span> được là sang.</h2>
          <p className="mt-5 text-lg text-[#5F6B5E]">{BRAND} không dựng logo trên nền trắng. Bộ nhận diện của hộ chè được dựng từ chất liệu thật của nghề Việt — sơn mài, giấy dó, triện son, mộc bản — rồi dùng nhất quán trên hộp, tem, bài đăng và trang giới thiệu.</p>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 md:gap-x-14 md:gap-y-4 [perspective:1400px]">
          {SWATCHES.map(s => <Card key={s.k} s={s} progress={scrollYProgress} mx={mx} my={my} reduce={reduce} />)}
        </div>
      </div>
    </section>
  );
}
