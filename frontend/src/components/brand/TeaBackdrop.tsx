// Phông nền của bản Thái Nguyên: một buổi sáng trên đồi chè, vẽ bằng SVG, gồm dãy Tam Đảo xa, hai lớp đồi,
// luống chè (mỗi luống là một hàng búp nhỏ), bụi chè phía trước, sương trôi và vài chiếc lá rơi.
// Màu lấy từ biến --tb-* trong globals.css để chế độ tối đổi sang đêm trên đồi mà không phải vẽ lại.

// Luống chè: dải đường cong song song cùng hình đồi, nét đứt tròn để mỗi chấm là một bụi chè.
function Rows({ d, count, gap, w, dash, stroke, clip }: { d: (o: number) => string; count: number; gap: number; w: number; dash: string; stroke: string; clip: string }) {
  return (
    <g clipPath={`url(#${clip})`} fill="none" strokeLinecap="round">
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={d(i * gap)} stroke={stroke} strokeWidth={w + i * 0.18} strokeDasharray={dash} strokeOpacity={0.55 + (i / count) * 0.4} />
      ))}
    </g>
  );
}

// Dải bụi chè phía trước: các nửa elip nối nhau.
function bushes(y: number, step: number, rise: number, offset = 0) {
  let d = `M${-step + offset} 900 V${y}`;
  for (let x = -step + offset; x < 1700; x += step) d += ` a${step / 2} ${rise} 0 0 1 ${step} 0`;
  return d + ' V900 Z';
}

function Sprig({ x, y, s, r, o }: { x: number; y: number; s: number; r: number; o: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
      <path d="M0 0 C2 30 -2 60 0 100" stroke="var(--tb-sprig)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M0 -26 C-9 -14 -9 -2 0 8 C9 -2 9 -14 0 -26Z" fill="var(--tb-sprig)" />
      <path d="M0 44 C-26 44 -44 28 -46 6 C-22 8 -4 24 0 44Z" fill="var(--tb-sprig)" />
      <path d="M0 26 C26 26 44 10 46 -12 C22 -10 4 6 0 26Z" fill="var(--tb-sprig)" />
    </g>
  );
}

const LEAVES = [
  { l: '8%', d: '0s', t: '38s', s: 0.9 }, { l: '27%', d: '-14s', t: '46s', s: 0.7 }, { l: '49%', d: '-27s', t: '41s', s: 1 },
  { l: '71%', d: '-8s', t: '52s', s: 0.8 }, { l: '90%', d: '-33s', t: '44s', s: 0.65 },
];

export function TeaBackdrop({ className = '' }: { className?: string }) {
  const hillA = (o: number) => `M-80 ${690 + o} C90 ${600 + o} 300 ${590 + o} 520 ${650 + o} C700 ${700 + o} 880 ${760 + o} 1020 ${900 + o}`;
  const hillB = (o: number) => `M560 ${900 + o} C760 ${770 + o} 980 ${690 + o} 1220 ${690 + o} C1400 ${690 + o} 1520 ${730 + o} 1700 ${690 + o}`;
  return (
    <div className={`tea-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`} aria-hidden="true">
      <div className="absolute inset-0" style={{ background: 'var(--tb-sky)' }} />
      <div className="absolute -right-[8vw] -top-[14vh] h-[70vh] w-[70vh] rounded-full" style={{ background: 'var(--tb-sun)' }} />
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <defs>
          <clipPath id="tb-clip-a"><path d={hillA(0) + ' L1020 900 L-80 900Z'} /></clipPath>
          <clipPath id="tb-clip-b"><path d={hillB(0) + ' L1700 900 L560 900Z'} /></clipPath>
          <linearGradient id="tb-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tb-mist)" stopOpacity="0" />
            <stop offset="0.65" stopColor="var(--tb-mist)" stopOpacity="0.8" />
            <stop offset="1" stopColor="var(--tb-mist)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tb-hill-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--tb-hill-a1)" />
            <stop offset="1" stopColor="var(--tb-hill-a2)" />
          </linearGradient>
        </defs>

        {/* Tam Đảo xa: ba đỉnh nhoè trong sương */}
        <path d="M0 560 V470 C120 430 190 360 270 350 C330 342 360 380 420 372 C500 362 560 280 650 262 C720 250 760 290 820 320 C880 350 940 330 1010 300 C1090 268 1150 300 1210 340 C1290 392 1400 380 1600 330 V900 H0Z" fill="var(--tb-far)" />
        <rect x="0" y="330" width="1600" height="260" fill="url(#tb-mist)" />
        <path d="M0 640 C140 600 260 560 380 575 C520 592 600 650 760 640 C900 631 1000 560 1140 556 C1280 552 1400 600 1600 590 V900 H0Z" fill="var(--tb-mid)" />
        <rect x="0" y="540" width="1600" height="200" fill="url(#tb-mist)" opacity="0.7" />

        {/* Đồi trái: luống chè theo đường đồng mức */}
        <path d={hillA(0) + ' L1020 900 L-80 900Z'} fill="url(#tb-hill-a)" />
        <Rows d={hillA} count={12} gap={19} w={5} dash="0.1 11" stroke="var(--tb-row-a)" clip="tb-clip-a" />
        <Rows d={(o) => hillA(o + 9)} count={12} gap={19} w={3.2} dash="0.1 8" stroke="var(--tb-row-b)" clip="tb-clip-a" />

        {/* Đồi phải */}
        <path d={hillB(0) + ' L1700 900 L560 900Z'} fill="var(--tb-hill-b)" />
        <Rows d={hillB} count={9} gap={22} w={4.6} dash="0.1 10" stroke="var(--tb-row-a)" clip="tb-clip-b" />
        <Rows d={(o) => hillB(o + 11)} count={9} gap={22} w={3} dash="0.1 8" stroke="var(--tb-row-b)" clip="tb-clip-b" />

        {/* Bụi chè phía trước */}
        <path d={bushes(842, 96, 30, 20)} fill="var(--tb-bush-2)" />
        <path d={bushes(866, 84, 26)} fill="var(--tb-bush-1)" />

        {/* Cành chè góc trên phải, như bóng lá rọi xuống */}
        <Sprig x={1540} y={-10} s={1.5} r={152} o={0.5} />
        <Sprig x={1380} y={20} s={1.05} r={140} o={0.4} />
        <Sprig x={1230} y={-30} s={0.8} r={160} o={0.3} />
      </svg>

      <div className="tea-mist absolute left-[-30%] top-[46%] h-28 w-[160%]" style={{ background: 'radial-gradient(ellipse at center, var(--tb-mist) 0%, transparent 68%)', opacity: 0.7, filter: 'blur(14px)' }} />
      <div className="tea-mist-slow absolute left-[-20%] top-[62%] h-24 w-[150%]" style={{ background: 'radial-gradient(ellipse at center, var(--tb-mist) 0%, transparent 70%)', opacity: 0.6, filter: 'blur(16px)' }} />

      {LEAVES.map((v, i) => (
        <svg key={i} viewBox="0 0 40 60" className="tea-leaf absolute top-0 h-8 w-5" style={{ left: v.l, animationDelay: v.d, animationDuration: v.t, transform: `scale(${v.s})` }}>
          <path d="M20 2 C4 16 4 40 20 58 C36 40 36 16 20 2Z" fill="var(--tb-leaf)" />
          <path d="M20 8 V54" stroke="var(--tb-sky-line)" strokeWidth="1.2" />
        </svg>
      ))}
      <div className="absolute inset-0" style={{ background: 'var(--tb-vignette)' }} />
    </div>
  );
}
