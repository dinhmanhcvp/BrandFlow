// Phông nền của bản Thái Nguyên: ảnh đồi chè thật (Võ Tranh, Phú Lương, Bacthai20, CC0) làm mờ và phủ màu giấy,
// đủ để thấy chất ảnh mà không tranh chữ; chế độ tối phủ xanh đậm.
export function TeaBackdrop({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-[#F4EFE0] dark:bg-[#0B1A11]" />
      <div className="absolute -inset-6 bg-cover bg-center opacity-[.22] [filter:blur(10px)_saturate(.85)] dark:opacity-[.3] dark:[filter:blur(10px)_saturate(.7)_brightness(.6)]" style={{ backgroundImage: 'url(/demo/photos/cdn/luong-che-2.jpg)' }} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#F4EFE0]/55 via-[#F4EFE0]/10 to-[#F4EFE0]/75 dark:from-[#0B1A11]/60 dark:via-transparent dark:to-[#0B1A11]/80" />
    </div>
  );
}
