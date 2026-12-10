// Bản deploy riêng cho thị trường Thái Nguyên (hộ chè): cùng nội dung web chính, đổi visual DNA.
// Bật bằng NEXT_PUBLIC_SITE_VARIANT=thai-nguyen trên Vercel (giá trị được nhúng lúc build).
export const IS_TEA = process.env.NEXT_PUBLIC_SITE_VARIANT === 'thai-nguyen';
