"use client";

// Vòng 12 tháng của cây chè, ghép với lịch nội dung BrandFlow đề xuất cho hộ chè.
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND } from '@/lib/siteVariant';

const EASE = [0.22, 1, 0.36, 1] as const;

// tháng tính 1..12; from..to bao gồm cả hai đầu, đông vắt qua năm mới
const SEASONS = [
  { id: 'xuan', name: 'Vụ xuân', from: 2, to: 4, color: '#9DBB5A', tea: 'Búp đầu năm, người trồng chè cho là ngon nhất năm.', plan: 'Ra mắt “chè xuân đầu lứa”, mời khách quen đặt trước qua Zalo; bài kể chuyện Lễ hội Trà Xuân.' },
  { id: 'he', name: 'Vụ hè', from: 5, to: 8, color: '#6E8B3D', tea: 'Chè ra nhiều, giá thấp nhất trong năm; hộ nhỏ dễ bị ép giá.', plan: 'Đẩy chè búp uống hằng ngày, chè ướp lạnh; quay video hái chè cho TikTok; mở tour “một sáng làm chè”.' },
  { id: 'thu', name: 'Vụ thu', from: 9, to: 10, color: '#B8892B', tea: 'Lứa thu hương đậm; trong nghiên cứu của ĐH Nông Lâm, vụ có lãi thuần cao nhất.', plan: 'Bán móc câu lứa thu, nhắc khách mua lại theo lứa; nhận đặt hộp quà Tết doanh nghiệp từ đầu tháng 10.' },
  { id: 'dong', name: 'Vụ đông · Tết', from: 11, to: 1, color: '#7A5A1C', tea: 'Nhờ tưới phun, nhiều đồi hái được vụ đông; mỗi lứa chờ lâu gấp rưỡi. Nhu cầu cao nhất giáp Tết.', plan: 'Chiến dịch “Quà Tết có tên người làm chè”: hộp in logo công ty, chốt đơn trước 15/12, giới hạn theo công suất lò.' },
];

const R = 150, CX = 200, CY = 200;
const ang = (m: number) => ((m - 1) / 12) * Math.PI * 2 - Math.PI / 2; // tháng 1 ở đỉnh
// làm tròn để server và client ra cùng chuỗi (tránh lệch hydration do sai số float)
const pt = (a: number, r = R) => [Math.round((CX + r * Math.cos(a)) * 100) / 100, Math.round((CY + r * Math.sin(a)) * 100) / 100] as const;

function arc(from: number, to: number) {
  const span = ((to - from + 12) % 12) + 1;
  const a0 = ang(from) + 0.03, a1 = ang(from) + (span / 12) * Math.PI * 2 - 0.03;
  const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
  return `M${x0} ${y0} A${R} ${R} 0 ${span > 6 ? 1 : 0} 1 ${x1} ${y1}`;
}

// tâm đĩa: phong cảnh đồi chè đổi theo mùa (trời, nắng, sương, màu đồi), kiểu bản in mộc
const SKY: Record<string, [string, string, string]> = { xuan: ['#EEF3DA', '#F8F3E3', '#B5CC7A'], he: ['#FBE7B8', '#FFF6DE', '#5E8A3A'], thu: ['#F6DDB0', '#FBF0DA', '#A48A3E'], dong: ['#E4E4DA', '#F4F1E8', '#5E6E4A'] };
function Landscape({ id }: { id: string }) {
  const [top, bottom, hill] = SKY[id];
  return (
    <g>
      <defs>
        <clipPath id="ts-disc"><circle cx={CX} cy={CY} r="92" /></clipPath>
        <linearGradient id={`ts-sky-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      </defs>
      <g clipPath="url(#ts-disc)">
        <rect x="100" y="100" width="200" height="200" fill={`url(#ts-sky-${id})`} />
        {id === 'dong' ? <circle cx="246" cy="150" r="12" fill="#FFFDF7" stroke="#C9C4B2" /> : <motion.circle cx="240" cy={id === 'thu' ? 172 : 146} r={id === 'he' ? 20 : 14} fill={id === 'thu' ? '#D9822B' : '#E8BE5C'} animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 4, repeat: Infinity }} style={{ transformOrigin: '240px 150px' }} />}
        {[0, 1, 2].map((l) => {
          const y = 196 + l * 22, c = l === 0 ? hill + '88' : l === 1 ? hill : '#1E4D2B';
          return (
            <g key={l}>
              <path d={`M100 ${y + 10} C140 ${y - 26} 190 ${y - 30} 230 ${y - 6} C260 ${y + 10} 285 ${y - 4} 300 ${y - 8} V300 H100Z`} fill={c} />
              {Array.from({ length: 4 }, (_, r) => <path key={r} d={`M100 ${y + 18 + r * 6} C140 ${y - 18 + r * 6} 190 ${y - 22 + r * 6} 230 ${y + 2 + r * 6} C260 ${y + 18 + r * 6} 285 ${y + 4 + r * 6} 300 ${y + r * 6}`} fill="none" stroke="#F6F1E4" strokeOpacity=".35" strokeWidth="1.4" strokeDasharray=".5 4" strokeLinecap="round" />)}
            </g>
          );
        })}
        {(id === 'xuan' || id === 'dong') && [0, 1].map((k) => <motion.rect key={k} x="60" y={186 + k * 26} width="200" height="10" rx="5" fill="#FFFDF7" opacity=".55" animate={{ x: [60, 140, 60] }} transition={{ duration: 14 + k * 4, repeat: Infinity, ease: 'easeInOut' }} />)}
        {id === 'he' && [0, 1, 2].map((k) => <path key={k} d={`M${130 + k * 22} 150 l4 -6 l4 6`} fill="none" stroke="#18261D" strokeWidth="1.2" />)}
        {id === 'dong' && <g transform="translate(150 176)"><path d="M0 -14 V-4" stroke="#18261D" /><ellipse cx="0" cy="6" rx="9" ry="11" fill="#A82418" /><rect x="-5" y="-6" width="10" height="3" fill="#B8892B" /><rect x="-5" y="15" width="10" height="3" fill="#B8892B" /><path d="M0 18 V28" stroke="#B8892B" /></g>}
      </g>
      <circle cx={CX} cy={CY} r="92" fill="none" stroke="#B8892B" strokeWidth="1.5" />
      <circle cx={CX} cy={CY} r="97" fill="none" stroke="#B8892B" strokeWidth=".6" />
    </g>
  );
}

// đĩa sơn mài: vòng tháng có vạch, vòng vụ có luống chấm; đĩa xoay để vụ đang chọn nằm dưới kim vàng ở đỉnh
function Wheel({ active, setActive }: { active: string; setActive: (id: string) => void }) {
  const s = SEASONS.find((x) => x.id === active)!, span = ((s.to - s.from + 12) % 12) + 1, mid = s.from - 1 + span / 2;
  const rot = -(mid / 12) * 360;
  return (
    <svg viewBox="0 0 400 400" className="w-full h-auto drop-shadow-[0_30px_40px_rgba(30,77,43,.25)]" role="img" aria-label="Vòng 12 tháng của các vụ chè">
      <defs>
        <radialGradient id="ts-lac" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#3A2418" /><stop offset=".7" stopColor="#24140D" /><stop offset="1" stopColor="#140A06" /></radialGradient>
        <pattern id="ts-rows" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#F6F1E4" opacity=".55" /><circle cx="6" cy="6" r="1.1" fill="#F6F1E4" opacity=".3" /></pattern>
      </defs>
      <circle cx={CX} cy={CY} r="194" fill="url(#ts-lac)" />
      <circle cx={CX} cy={CY} r="188" fill="none" stroke="#B8892B" strokeWidth="1" opacity=".8" />
      <motion.g animate={{ rotate: rot }} transition={{ duration: 1.1, ease: EASE }} style={{ transformOrigin: '200px 200px' }}>
        {Array.from({ length: 48 }, (_, k) => { const a = (k / 48) * Math.PI * 2 - Math.PI / 2, [x0, y0] = pt(a, 176), [x1, y1] = pt(a, k % 4 ? 172 : 166); return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#E9CF86" strokeWidth={k % 4 ? .6 : 1.4} opacity=".8" />; })}
        {Array.from({ length: 12 }, (_, k) => { const [x, y] = pt(ang(k + 1) + Math.PI / 12, 182); return <text key={k} x={x} y={y + 3.5} textAnchor="middle" fontSize="9.5" fill="#E9CF86" fontWeight="700" transform={`rotate(${(k + .5) * 30} ${x} ${y})`}>T{k + 1}</text>; })}
        {SEASONS.map((x) => (
          <g key={x.id} className="cursor-pointer" onClick={() => setActive(x.id)}>
            <path d={arc(x.from, x.to)} fill="none" stroke={x.color} strokeWidth={x.id === active ? 36 : 30} opacity={x.id === active ? 1 : .55} className="transition-all duration-500" />
            <path d={arc(x.from, x.to)} fill="none" stroke="url(#ts-rows)" strokeWidth={x.id === active ? 36 : 30} />
          </g>
        ))}
        {(() => { const [x, y] = pt(ang(1.6), R); return (
          <g>
            <motion.circle cx={x} cy={y} r="13" fill="#A82418" stroke="#E9CF86" strokeWidth="1.5" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ transformOrigin: `${x}px ${y}px` }} />
            <text x={x} y={y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#FFFDF7" transform={`rotate(${0.6 / 12 * 360} ${x} ${y})`}>Tết</text>
          </g>
        ); })()}
      </motion.g>
      <path id="ts-ring" d="M200 78 A122 122 0 1 1 199.9 78" fill="none" />
      <text fontSize="9" letterSpacing="3.2" fill="#E9CF86" opacity=".75" fontWeight="600"><textPath href="#ts-ring">MƯỜI HAI THÁNG CỦA CÂY CHÈ · HÁI · SAO · BÁN · KỂ CHUYỆN · MƯỜI HAI THÁNG CỦA CÂY CHÈ · HÁI · SAO · BÁN ·</textPath></text>
      <circle cx={CX} cy={CY} r="111" fill="none" stroke="#B8892B" strokeWidth=".7" opacity=".7" />
      <circle cx={CX} cy={CY} r="104" fill="#F6F1E4" />
      <AnimatePresence mode="wait">
        <motion.g key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <Landscape id={s.id} />
        </motion.g>
      </AnimatePresence>
      {/* kim vàng cố định ở đỉnh */}
      <path d="M200 4 L209 24 L200 34 L191 24Z" fill="#E9CF86" stroke="#7A5A1C" strokeWidth="1" />
      <rect x="148" y="250" width="104" height="34" rx="17" fill="#FFFDF7" stroke="#B8892B" />
      <text x={CX} y={265} textAnchor="middle" fontSize="13" fontWeight="700" fill="#18261D" style={{ fontFamily: 'var(--font-tea-serif)' }}>{s.name}</text>
      <text x={CX} y={278} textAnchor="middle" fontSize="9.5" fill="#5F6B5E">{s.from === 11 ? 'T11 – T1' : `T${s.from} – T${s.to}`}</text>
    </svg>
  );
}

// dải 12 tháng: vụ chè ở trên, việc BrandFlow nhắc ở dưới
const MILESTONES = [{ m: 2.2, t: 'Mở đặt chè xuân' }, { m: 6, t: 'Video hái chè' }, { m: 10.1, t: 'Nhận đặt quà Tết' }, { m: 12.45, t: 'Chốt đơn 15/12' }];
function Ribbon({ active, setActive }: { active: string; setActive: (id: string) => void }) {
  const cells = Array.from({ length: 12 }, (_, i) => SEASONS.find((x) => (x.from <= x.to ? i + 1 >= x.from && i + 1 <= x.to : i + 1 >= x.from || i + 1 <= x.to))!);
  return (
    <div className="mt-8">
      <div className="grid grid-cols-12 gap-[3px]">
        {cells.map((x, i) => (
          <button key={i} onClick={() => setActive(x.id)} aria-label={`Tháng ${i + 1}: ${x.name}`} className="group text-center">
            <span className="block h-7 rounded-md transition-all duration-500" style={{ background: x.color, opacity: x.id === active ? 1 : .35 }} />
            <span className="mt-1 block text-[10px] font-semibold text-[#5F6B5E]">T{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="relative mt-1 h-12">
        {MILESTONES.map((m) => (
          <div key={m.t} className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `${((m.m - 1) / 12) * 100}%` }}>
            <span className="mx-auto block h-3 w-px bg-[#9A6F22]" />
            <span className="mt-0.5 block whitespace-nowrap rounded-full bg-[#FFFDF7] border border-[#E2D9C3] px-2 py-0.5 text-[10.5px] font-semibold text-[#1E4D2B]">{m.t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TeaSeasons() {
  const [active, setActive] = useState('dong');
  const s = SEASONS.find((x) => x.id === active)!;

  return (
    <section className="relative overflow-hidden bg-[#FFFDF7] py-24 md:py-32">
      <div className="tea-grain pointer-events-none absolute inset-0 opacity-50 mix-blend-multiply" aria-hidden="true" />
      <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-14 items-center">
        <div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6E8B3D]">Lịch nội dung theo mùa chè</p>
            <h2 className="mt-4 text-4xl md:text-6xl font-semibold leading-[1.08] text-[#18261D]">Cây chè có lịch. Marketing cũng nên theo lịch đó.</h2>
          </motion.div>
          <div className="mt-8 flex flex-wrap gap-2">
            {SEASONS.map((x) => (
              <button key={x.id} onClick={() => setActive(x.id)} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${x.id === active ? 'text-[#FFFDF7]' : 'bg-[#E9DFC4]/70 text-[#1E4D2B] hover:bg-[#E9DFC4]'}`} style={x.id === active ? { background: x.color } : undefined}>{x.name}</button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={s.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }} className="mt-8 space-y-5">
              <div className="rounded-3xl border border-[#E2D9C3] bg-[#F6F1E4] p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5F6B5E]">Trên đồi</p>
                <p className="mt-2 text-[17px] leading-relaxed text-[#18261D]">{s.tea}</p>
              </div>
              <div className="rounded-3xl bg-[#1E4D2B] p-6 text-[#F6F1E4]">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8BE5C]">{BRAND} lên kế hoạch</p>
                <p className="mt-2 text-[17px] leading-relaxed">{s.plan}</p>
              </div>
            </motion.div>
          </AnimatePresence>
          <Ribbon active={active} setActive={setActive} />
          <p className="mt-6 text-xs text-[#8A8F7E]">Mốc tháng là gần đúng, thay đổi theo vùng và thời tiết. Nguồn: Đại biểu Nhân dân, Tạp chí KH&CN ĐH Thái Nguyên.</p>
        </div>

        <motion.div initial={{ opacity: 0, scale: .94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} className="relative mx-auto w-full max-w-[500px]">
          <Wheel active={active} setActive={setActive} />
        </motion.div>
      </div>
    </section>
  );
}
