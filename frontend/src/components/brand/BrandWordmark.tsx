import { IS_TEA, BRAND } from '@/lib/siteVariant';

// Chữ thương hiệu dùng ở thanh trên, thanh bên và chân trang: web chính giữ "BrandFlow" cũ.
export function BrandWordmark() {
  if (IS_TEA) return <span className="font-heading whitespace-nowrap">{BRAND}</span>;
  return <>Brand<span className="text-cyan-500">F</span>low</>;
}
