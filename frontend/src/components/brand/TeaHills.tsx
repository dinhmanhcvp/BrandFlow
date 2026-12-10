/** Hoạ tiết duy nhất của visual DNA Thái Nguyên: luống chè chạy theo đường đồng mức của đồi. */
export function TeaHills({ className = '', tone = '#1E4D2B' }: { className?: string; tone?: string }) {
  const rows = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg viewBox="0 0 1200 360" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 360 L0 210 C180 120 360 110 560 170 C760 230 920 120 1200 150 L1200 360 Z" fill={tone} opacity="0.10" />
      <path d="M0 360 L0 260 C220 200 420 210 640 250 C860 290 1000 220 1200 230 L1200 360 Z" fill={tone} opacity="0.16" />
      {rows.map((i) => (
        <path
          key={i}
          d={`M0 ${222 + i * 15} C180 ${140 + i * 17} 360 ${130 + i * 17} 560 ${188 + i * 14} C760 ${246 + i * 12} 920 ${140 + i * 16} 1200 ${168 + i * 15}`}
          fill="none"
          stroke={tone}
          strokeOpacity={0.22 + i * 0.03}
          strokeWidth="1.4"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
