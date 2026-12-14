"use client";

// Sân khấu cuộn của bản Thái Nguyên, nói với chủ hộ chè: một hộp chè 3D đi suốt năm nhịp —
// hộp thiếc trơn "chè Thái" → những nỗi khó khi tự quảng bá → BrandFlow khoác nhận diện lên chính hộp đó
// → tem lý lịch trả lời nỗi sợ chè tẩm màu → sắc vàng sánh, khách nhớ tên và quay lại.
// Chữ khổng lồ nằm sau vật thể, chữ thường nằm trước (học từ trang sản phẩm có vật thể xoay theo cuộn).
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { TinTarget, TinView } from './three/teaScene';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// khung hình chính theo tiến độ cuộn; giữa hai khung nội suy mượt
type Key = Omit<TinTarget, 'spin'> & { p: number };
const keys = (mob: boolean): Key[] => {
  const intro = { x: mob ? 0 : 1.5, y: mob ? -1.7 : -1.05, s: mob ? .62 : .95, rotX: .13, lid: 0, burst: 0, warm: 0, base: 1, brand: 0 };
  const pain = { x: 0, y: mob ? -1.5 : -1.2, s: mob ? .55 : .78, rotX: .16, lid: 0, burst: 0, warm: 0, base: 1, brand: 0 };
  const open = { x: 0, y: -1.3, s: mob ? .62 : .88, rotX: .2, lid: 1, burst: 1, warm: 0, base: 0, brand: 1 };
  const close = { x: mob ? -.15 : .55, y: mob ? -1.25 : -.98, s: mob ? 1.15 : 1.22, rotX: .04, lid: 0, burst: .3, warm: 0, base: 0, brand: 1 };
  const warm = { x: mob ? 0 : 1.45, y: mob ? -1.55 : -1.15, s: mob ? .7 : 1.02, rotX: .12, lid: .22, burst: .16, warm: 1, base: 1, brand: 1 };
  return [
    { p: 0, ...intro, rotY: -.55 }, { p: .12, ...intro, rotY: .35 },
    { p: .2, ...pain, rotY: .6 }, { p: .4, ...pain, rotY: 1.5 },
    { p: .46, ...pain, s: open.s, rotY: 1.9 }, { p: .54, ...open, rotY: .2 }, { p: .6, ...open, rotY: -.6 },
    { p: .66, ...close, rotY: -Math.PI / 2 }, { p: .79, ...close, rotY: -Math.PI / 2 + .12 },
    { p: .87, ...warm, rotY: -.25 }, { p: 1, ...warm, rotY: .3 },
  ];
};
function at(K: Key[], p: number) {
  let i = 0; while (i < K.length - 2 && p > K[i + 1].p) i++;
  const a = K[i], b = K[i + 1], t = ss(a.p, b.p, p), o = {} as Record<string, number>;
  for (const k of Object.keys(a)) o[k] = (a as unknown as Record<string, number>)[k] + ((b as unknown as Record<string, number>)[k] - (a as unknown as Record<string, number>)[k]) * t;
  return o as unknown as TinTarget;
}

// các nhịp: chữ lớn phía sau, nhãn nhịp, và khoảng tiến độ
const BEATS = [
  { from: 0, to: .15, giant: 'Chè Thái', n: '00', k: 'Hộp chè' },
  { from: .19, to: .41, giant: 'Ngon mà vô danh', n: '01', k: 'Nỗi khó' },
  { from: .46, to: .61, giant: 'Có tên', n: '02', k: 'Khoác nhận diện' },
  { from: .65, to: .8, giant: 'Có lý lịch', n: '03', k: 'Tem kể chuyện' },
  { from: .85, to: 1.1, giant: 'Có khách quen', n: '04', k: 'Khách quay lại' },
];
// phong cảnh di sản dùng chung với các phần dưới: bốn lớp đồi xa → gần, luống chè chấm theo đường đồng mức
const HILLS = [
  { d: 'M0 260 C160 180 320 170 520 220 C720 270 880 160 1100 170 C1250 176 1360 210 1440 230 L1440 520 L0 520 Z', fill: '#C8D6A8', rows: 0, speed: 30 },
  { d: 'M0 320 C200 250 380 250 600 300 C820 350 980 250 1200 262 C1320 268 1400 290 1440 300 L1440 520 L0 520 Z', fill: '#8FA77A', rows: 5, speed: 60 },
  { d: 'M0 380 C240 320 420 330 640 372 C860 414 1040 330 1260 340 C1360 344 1420 360 1440 366 L1440 520 L0 520 Z', fill: '#4F7A45', rows: 6, speed: 100 },
  { d: 'M0 440 C220 400 460 404 700 436 C940 468 1120 410 1440 420 L1440 520 L0 520 Z', fill: '#1E4D2B', rows: 4, speed: 150 },
];
const rowPath = (d: string, off: number) => d.split(' L1440')[0].replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, (_m, x, y) => `${x} ${Number(y) + off}`);

const vis = (b: { from: number; to: number }, p: number) => ss(b.from - .04, b.from, p) * (1 - ss(b.to, b.to + .04, p));

// nỗi khó của hộ kinh doanh chè khi tự quảng bá (số liệu từ hộ mẫu Chè Đồi Nắng, hộ giả định)
const PAINS = [
  { k: 'Thương lái', v: 'Hơn nửa sản lượng bán qua thương lái dưới tên chung “chè Thái”, giá thấp hơn bán lẻ 20–30%.', pos: 'md:right-[4%] md:top-[13%] right-3 top-[47%]', r: 3 },
  { k: 'Không người làm', v: 'Không ai làm marketing. Bài đăng lúc rảnh, ảnh điện thoại mờ lẫn ảnh lấy trên mạng.', pos: 'md:right-[10%] md:top-[46%] hidden md:block', r: -4 },
  { k: 'Niềm tin', v: 'Khách mua online sợ chè tẩm màu, không biết tin hộ nào.', pos: 'md:left-[5%] md:top-[60%] left-3 top-[67%]', r: -2 },
  { k: 'Khách quen', v: 'Số khách quen nằm trong sổ tay. Sau 60 ngày chỉ 18% quay lại mua.', pos: 'md:left-[23%] md:bottom-[5%] hidden md:block', r: 2 },
  { k: 'Ba nơi bán', v: 'Đơn Zalo, Facebook, Shopee ghi ba chỗ. Cận Tết thiếu người đóng hộp.', pos: 'md:right-[24%] md:bottom-[4%] hidden md:block', r: -3 },
  { k: 'Chi phí', v: 'Thuê agency thì đắt, tự học chạy quảng cáo thì không có thời gian.', pos: 'md:right-[29%] md:top-[7%] hidden md:block', r: 1.5 },
];

const HOTSPOTS = [
  { id: 'sao', k: 'Ngày sao', v: '14·10 — lấy từ nhật ký lò, không gõ tay' },
  { id: 'lua', k: 'Lứa hái', v: 'Thu · đồi phía nam, 5:30 sáng' },
  { id: 'nguoi', k: 'Người sao', v: 'Ông Thành · đời thứ ba giữ nghề sao tay' },
  { id: 'qr', k: 'Mã QR', v: 'Khách quét → xem đồi, lứa, người sao' },
];

export default function TeaHero() {
  const ref = useRef<HTMLElement>(null), canvasRef = useRef<HTMLCanvasElement>(null), view = useRef<TinView | null>(null);
  const giantRefs = useRef<(HTMLDivElement | null)[]>([]), copyRefs = useRef<(HTMLDivElement | null)[]>([]), tickRefs = useRef<(HTMLLIElement | null)[]>([]);
  const hillRefs = useRef<(SVGSVGElement | null)[]>([]), sunRef = useRef<HTMLDivElement>(null), mistRef = useRef<HTMLDivElement>(null);
  const hotRefs = useRef<(HTMLDivElement | null)[]>([]), painRefs = useRef<(HTMLDivElement | null)[]>([]), warmRef = useRef<HTMLDivElement>(null);
  const P = useRef(0), mouse = useRef({ x: 0, y: 0 });
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  const apply = (p: number) => {
    P.current = p;
    const v = view.current, mob = innerWidth < 820;
    if (v) { const t = at(keys(mob), p); Object.assign(v.target, t, { rotY: t.rotY + mouse.current.x * .25, rotX: t.rotX + mouse.current.y * .08 }); }
    BEATS.forEach((b, i) => {
      const o = vis(b, p), local = clamp((p - b.from) / (b.to - b.from));
      const g = giantRefs.current[i]; if (g) { g.style.opacity = String(o); g.style.transform = `translate3d(${(.5 - local) * 18}vw,0,0)`; }
      const c = copyRefs.current[i]; if (c) { c.style.opacity = String(o); c.style.transform = `translate3d(0,${(1 - o) * 24}px,0)`; c.style.pointerEvents = o > .5 ? 'auto' : 'none'; }
      const tk = tickRefs.current[i]; if (tk) tk.dataset.on = String(p >= b.from - .05);
    });
    // giấy ghi nỗi khó: hiện lần lượt, trôi lên chậm, rơi đi khi hộp được khoác nhận diện
    const pv = vis(BEATS[1], p), local = clamp((p - BEATS[1].from) / (BEATS[1].to - BEATS[1].from));
    PAINS.forEach((x, i) => { const el = painRefs.current[i]; if (!el) return; const o = pv * ss(.04 + i * .1, .14 + i * .1, local); el.style.opacity = String(o); el.style.transform = `translate3d(0,${(1 - o) * 40 - local * 30}px,0) rotate(${x.r}deg)`; });
    if (warmRef.current) warmRef.current.style.opacity = String(ss(.8, .9, p));
    // đồi trôi chậm theo cuộn, sương dày lên ở nhịp "vô danh", mặt trời lên khi hộp chè có tên
    hillRefs.current.forEach((el, i) => { if (el) el.style.transform = `translate3d(0,${-p * HILLS[i].speed}px,0)`; });
    if (mistRef.current) mistRef.current.style.opacity = String(.55 + vis(BEATS[1], p) * .45);
    if (sunRef.current) sunRef.current.style.transform = `translate3d(0,${(1 - ss(.4, .6, p)) * 120 - ss(.8, 1, p) * 40}px,0) scale(${1 + ss(.8, 1, p) * .25})`;
  };
  useMotionValueEvent(scrollYProgress, 'change', apply);

  useEffect(() => {
    let dead = false;
    const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
    if (!gl || !canvasRef.current) return;
    import('./three/teaScene').then(({ mountTin }) => {
      if (dead || !canvasRef.current) return;
      const v = mountTin(canvasRef.current, 'non-tom', at(keys(innerWidth < 820), 0));
      view.current = v; apply(P.current);
      // chú thích bám theo điểm nóng trên nhãn mỗi khung hình
      v.onFrame(() => {
        const show = vis(BEATS[3], P.current);
        HOTSPOTS.forEach((h, i) => {
          const el = hotRefs.current[i], q = v.project(h.id); if (!el) return;
          if (!q) { el.style.opacity = '0'; return; }
          el.style.transform = `translate3d(${q.x}px,${q.y}px,0)`;
          el.style.opacity = String(q.front ? show * ss(.67 + i * .02, .7 + i * .02, P.current) : 0);
        });
      });
    });
    const mm = (e: PointerEvent) => { if (reduce) return; mouse.current = { x: e.clientX / innerWidth - .5, y: e.clientY / innerHeight - .5 }; apply(P.current); };
    addEventListener('pointermove', mm);
    return () => { dead = true; removeEventListener('pointermove', mm); view.current?.dispose(); view.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  const words1 = 'Chè nhà mình ngon.'.split(' ');
  const words2 = 'Ra chợ, nó chỉ còn là “chè Thái”.'.split(' ');

  return (
    <section ref={ref} className="relative h-[620vh] bg-[#F6F1E4]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* nền: đồi chè lúc sớm (cùng phong cảnh với hành trình di sản bên dưới) → nắng chiều vàng như nước chè */}
        <div aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #F7EFD9 0%, #F6F1E4 40%, #EEF0DC 66%, #DDE6C6 100%)' }} />
        <div ref={warmRef} aria-hidden="true" className="absolute inset-0 opacity-0" style={{ background: 'linear-gradient(180deg, #F6D58E 0%, #F1C46A 38%, #E9DFC4 72%, #DDE6C6 100%)' }} />
        <div ref={sunRef} aria-hidden="true" className="absolute right-[12%] top-[10%] h-[340px] w-[340px] rounded-full pointer-events-none will-change-transform">
          <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(232,190,92,.9) 0%, rgba(232,190,92,.35) 38%, rgba(246,241,228,0) 70%)' }} />
          <div className="absolute inset-[34%] rounded-full bg-[#F2CF7A]" />
        </div>
        {HILLS.map((h, i) => (
          <svg key={i} ref={el => { hillRefs.current[i] = el; }} viewBox="0 0 1440 520" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-[60px] h-[calc(64%+60px)] w-full will-change-transform">
            <path d={h.d} fill={h.fill} />
            {Array.from({ length: h.rows }, (_, r) => <path key={r} d={rowPath(h.d, 18 + r * 16)} fill="none" stroke={i === 3 ? '#6E8B3D' : '#F6F1E4'} strokeOpacity={i === 3 ? .55 : .28} strokeWidth="2.2" strokeDasharray="1 9" strokeLinecap="round" />)}
          </svg>
        ))}
        <div ref={mistRef} aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ opacity: .55 }}>
          {[['44%', 38], ['56%', 46], ['68%', 52], ['30%', 60]].map(([top, dur], i) => (
            <motion.div key={i} className="absolute left-[-40%] h-28 w-[180%]" style={{ top, background: 'radial-gradient(ellipse at center, rgba(255,253,247,.95) 0%, rgba(255,253,247,.55) 35%, transparent 70%)', filter: 'blur(14px)' }}
              animate={reduce ? undefined : { x: ['0%', '16%', '0%'] }} transition={{ duration: dur as number, delay: i * 2, repeat: Infinity, ease: 'easeInOut' }} />
          ))}
        </div>
        <div aria-hidden="true" className="absolute inset-0 opacity-[.22] mix-blend-multiply tea-grain" />

        {/* chữ khổng lồ phía sau vật thể */}
        {BEATS.map((b, i) => (
          <div key={b.n} ref={el => { giantRefs.current[i] = el; }} aria-hidden="true" style={{ opacity: i ? 0 : 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform">
            <span className="whitespace-nowrap [font-family:var(--font-tea-serif)] font-semibold leading-none tracking-[-0.04em] text-[clamp(84px,17vw,300px)] text-transparent [-webkit-text-stroke:1.5px_rgba(30,77,43,.22)]"
              style={{ backgroundImage: 'linear-gradient(180deg, rgba(30,77,43,.12), rgba(30,77,43,0))', WebkitBackgroundClip: 'text' }}>{b.giant}</span>
          </div>
        ))}

        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

        {/* chú thích điểm nóng */}
        {HOTSPOTS.map((h, i) => (
          <div key={h.id} ref={el => { hotRefs.current[i] = el; }} className="absolute left-0 top-0 opacity-0 pointer-events-none will-change-transform" aria-hidden="true">
            <span className="absolute -left-[7px] -top-[7px] h-3.5 w-3.5 rounded-full border-2 border-[#FFFDF7] bg-[#B8892B] shadow-[0_0_0_6px_rgba(184,137,43,.22)]" />
            <span className="absolute left-0 top-0 h-px w-[min(18vw,220px)] origin-left bg-gradient-to-r from-[#9A6F22] to-[#9A6F22]/0" />
            <div className="absolute left-[min(18vw,220px)] -top-5 w-56 rounded-xl border border-[#B8892B]/40 bg-[#FFFDF7]/85 px-3.5 py-2.5 shadow-[0_18px_40px_-24px_rgba(30,77,43,.6)] backdrop-blur-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9A6F22]">{h.k}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-[#18261D]">{h.v}</p>
            </div>
          </div>
        ))}

        {/* nhịp 0: lời giới thiệu */}
        <div ref={el => { copyRefs.current[0] = el; }} className="absolute inset-0 z-10 flex items-center">
          <div className="mx-auto w-full max-w-7xl px-6 pt-10 md:pt-0">
            <div className="max-w-[640px]">
              <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .2, ease: EASE }}
                className="inline-flex items-center gap-3 rounded-full border border-[#1E4D2B]/20 bg-[#FFFDF7]/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#1E4D2B] backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B8892B]" /> Cho hộ chè vừa và nhỏ · Thái Nguyên
              </motion.p>
              <h1 className="mt-6 text-[36px] sm:text-[52px] xl:text-[64px] font-semibold leading-[1.06] tracking-tight text-[#18261D]">
                <span className="block">{words1.map((w, i) => (
                  <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-1 align-bottom"><motion.span className="inline-block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: .9, delay: .35 + i * .07, ease: EASE }}>{w}</motion.span></span>
                ))}</span>
                <span className="block text-[#1E4D2B]">{words2.map((w, i) => (
                  <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-1 align-bottom"><motion.span className={`inline-block ${w.includes('“') || w.includes('”') ? 'italic text-[#9A6F22]' : ''}`} initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: .9, delay: .8 + i * .07, ease: EASE }}>{w}</motion.span></span>
                ))}</span>
              </h1>
              <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: 1.5, ease: EASE }} className="mt-6 max-w-lg text-base md:text-lg leading-relaxed text-[#3E4A40]">
                Hộ chè không thiếu chè ngon. Thiếu thời gian, thiếu người làm marketing, và thiếu một cái tên để khách nhớ. {BRAND} làm phần đó, để nhà mình chỉ lo đồi và lò.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: 1.75, ease: EASE }} className="mt-8 flex flex-wrap gap-4">
                <Link href="/login" className="group inline-flex items-center gap-3 rounded-full bg-[#1E4D2B] px-7 py-4 text-base font-semibold text-[#F6F1E4] shadow-[0_18px_40px_-18px_rgba(30,77,43,.8)] transition-transform hover:-translate-y-0.5">
                  Xem hộ Chè Đồi Nắng dùng {BRAND} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <a href="#ba-canh" className="inline-flex items-center gap-2 rounded-full border border-[#1E4D2B]/30 bg-[#FFFDF7]/70 px-7 py-4 text-base font-semibold text-[#1E4D2B] hover:bg-[#FFFDF7]">Những nỗi khó chúng tôi hiểu</a>
              </motion.div>
            </div>
          </div>
        </div>

        {/* nhịp 1: những mảnh giấy ghi nỗi khó, rải quanh hộp chè trơn */}
        {PAINS.map((x, i) => (
          <div key={x.k} ref={el => { painRefs.current[i] = el; }} style={{ opacity: 0 }} className={`absolute z-10 w-[min(64vw,270px)] md:w-[min(78vw,270px)] pointer-events-none will-change-transform ${x.pos}`}>
            <div className="relative rounded-[3px] bg-[#F3EEDD] px-4 pb-4 pt-5 text-[#2A2A24] shadow-[0_30px_50px_-24px_rgba(30,77,43,.55)]" style={{ backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 25px, rgba(43,58,140,.13) 25px 26px)' }}>
              <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-2deg] bg-[#E9DFC4]/80 shadow-sm" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A82418]">{x.k}</p>
              <p className="mt-1.5 [font-family:var(--font-tea-serif)] text-[15px] italic leading-[26px]">{x.v}</p>
            </div>
          </div>
        ))}

        {/* nhịp 1–4: chú giải ngắn */}
        {[
          { h: 'Chè ngon mà vô danh là nỗi khó chung của hộ nhỏ.', p: 'Đây là chuyện của hộ chè mẫu Đồi Nắng — và của rất nhiều hộ kinh doanh nhỏ lẻ khác: làm giỏi nghề, nhưng không ai làm thương hiệu cho mình.', pos: 'items-start pt-[13vh] md:pt-[16vh]', w: 'max-w-sm', foot: 'Số liệu từ hộ chè mẫu Đồi Nắng (hộ giả định, dựng theo khảo sát vùng chè Tân Cương).' },
          { h: 'Một buổi trò chuyện, hộp chè có tên.', p: `${BRAND} nghe chuyện nhà chè rồi dựng tên, màu, chất liệu, giọng nói — sơn mài, giấy dó, triện son — và khoác lên chính hộp chè của bạn.`, pos: 'items-end pb-[12vh]', w: 'max-w-md' },
          { h: 'Khách hết sợ chè tẩm màu.', p: 'Tem in ngày sao, lứa hái, người sao từ nhật ký lò. Khách quét mã là thấy đồi chè thật — thứ hàng chợ không giả được.', pos: 'items-end md:items-center pb-[10vh] md:pb-0', w: 'max-w-md' },
          { h: 'Khách nhớ tên nhà, rồi quay lại.', p: `${BRAND} nhắc chè theo lứa qua Zalo, viết bài từ chính mẻ chè nhà bạn trước 9 giờ sáng, gom đơn ba nơi về một chỗ. Nhà mình chỉ lo đồi và lò.`, pos: 'items-end md:items-center pb-[9vh] md:pb-0', w: 'max-w-xl', cta: true },
        ].map((c, i) => (
          <div key={i} ref={el => { copyRefs.current[i + 1] = el; }} style={{ opacity: 0 }} className={`absolute inset-0 z-10 flex pointer-events-none ${c.pos}`}>
            <div className="mx-auto w-full max-w-7xl px-6">
              <div className={c.w}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9A6F22]">{BEATS[i + 1].n} — {BEATS[i + 1].k}</p>
                <h2 className="mt-3 text-[28px] md:text-[44px] font-semibold leading-[1.1] text-[#18261D]">{c.h}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#3E4A40]">{c.p}</p>
                {c.foot && <p className="mt-3 text-[11px] text-[#5F6B5E]">{c.foot}</p>}
                {c.cta && <Link href="/login" className="pointer-events-auto mt-6 inline-flex items-center gap-3 rounded-full bg-[#1E4D2B] px-7 py-4 text-base font-semibold text-[#F6F1E4] hover:-translate-y-0.5 transition-transform">Dựng thương hiệu cho hộ của bạn <ArrowRight className="h-4 w-4" /></Link>}
              </div>
            </div>
          </div>
        ))}

        {/* thanh nhịp bên phải */}
        <ol className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-4 md:flex" aria-hidden="true">
          {BEATS.map((b, i) => (
            <li key={b.n} ref={el => { tickRefs.current[i] = el; }} data-on={i === 0} className="group flex items-center justify-end gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1E4D2B]/35 transition-colors data-[on=true]:text-[#9A6F22]">
              {b.k}<span className="h-px w-6 bg-current transition-all group-data-[on=true]:w-10" />
            </li>
          ))}
        </ol>

        <a href="#ba-canh" className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-xs font-medium text-[#F6F1E4]">
          Cuộn xem chuyện của một hộ chè
          <motion.span animate={reduce ? undefined : { y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity }}><ChevronDown className="h-5 w-5" /></motion.span>
        </a>
      </div>
    </section>
  );
}
