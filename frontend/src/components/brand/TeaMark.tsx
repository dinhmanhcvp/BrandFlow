// Dấu hiệu của bản Thái Nguyên: một tôm hai lá trên nền xanh chè, viền vàng như tem triện.
export function TeaMark({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Tôm Hai Lá">
      <defs>
        <linearGradient id="tea-mark-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2F6E3F" />
          <stop offset="1" stopColor="#173D22" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="92" height="92" rx="26" fill="url(#tea-mark-bg)" />
      <rect x="9" y="9" width="82" height="82" rx="21" fill="none" stroke="#E9CF86" strokeOpacity=".55" strokeWidth="1.4" />
      <path d="M50 84 C50 68 50 52 50 34" stroke="#F6F1E4" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M50 14 C42 23 42 33 50 42 C58 33 58 23 50 14Z" fill="#E9CF86" />
      <path d="M50 62 C35 62 25 51 24 38 C38 39 48 49 50 62Z" fill="#F6F1E4" />
      <path d="M50 52 C65 52 75 41 76 28 C62 29 52 39 50 52Z" fill="#CFE0A6" />
    </svg>
  );
}
