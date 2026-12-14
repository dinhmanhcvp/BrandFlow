// Bản deploy riêng cho thị trường Thái Nguyên (hộ chè): cùng nội dung web chính, đổi visual DNA.
// Bật bằng NEXT_PUBLIC_SITE_VARIANT=thai-nguyen trên Vercel (giá trị được nhúng lúc build).
export const IS_TEA = process.env.NEXT_PUBLIC_SITE_VARIANT === 'thai-nguyen';

// Tên gọi hiển thị. Muốn đổi tên bản chè: sửa đúng một dòng này.
export const BRAND = IS_TEA ? 'Tôm Hai Lá' : 'BrandFlow';

// Chuỗi dùng chung với web chính còn ghi "BrandFlow" thì thay tên ở đây, không phải sửa từng nơi.
export const brandify = (s: string): string => (IS_TEA ? s.replaceAll('BrandFlow', BRAND) : s);
