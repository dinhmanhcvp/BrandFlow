/* Danh sách trợ lý của BrandFlow: một chỗ cho tên, nhiệm vụ, hình học và màu (theo debate/DESIGN.md).
   Danh xưng tiếng Việt, không dùng CMO/CFO/CEO; mỗi trợ lý một ký hiệu hình học, không avatar người hay robot. */
import { IS_TEA } from '@/lib/siteVariant';

export type AgentShape = 'diamond' | 'hexagon' | 'octagon' | 'semicircle' | 'star' | 'triangle' | 'pentagon' | 'square' | 'circle';

export interface AgentProfile {
  key: string;
  title: string;
  subtitle: string;
  shape: AgentShape;
  colorToken: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
}

/** Hội đồng trong phòng họp kế hoạch (thứ tự ghế). */
export const BOARD: AgentProfile[] = [
  { key: 'strategy', title: 'Trợ lý chiến lược', subtitle: 'Thị trường & Kênh', shape: 'diamond', colorToken: '#2563EB', textColor: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-950/40', borderColor: 'border-blue-400 dark:border-blue-500' },
  { key: 'finance', title: 'Trợ lý tài chính', subtitle: 'Dòng tiền & Lợi nhuận', shape: 'hexagon', colorToken: '#D97706', textColor: 'text-amber-800 dark:text-amber-400', bgColor: 'bg-amber-50 dark:bg-amber-950/40', borderColor: 'border-amber-400 dark:border-amber-500' },
  { key: 'operations', title: 'Trợ lý vận hành', subtitle: IS_TEA ? 'Công suất lò sao & Mùa vụ' : 'Công suất & Năng lực bếp', shape: 'octagon', colorToken: '#7C3AED', textColor: 'text-purple-800 dark:text-purple-400', bgColor: 'bg-purple-50 dark:bg-purple-950/40', borderColor: 'border-purple-400 dark:border-purple-500' },
  { key: 'customer', title: 'Trợ lý khách hàng', subtitle: 'Trải nghiệm & Hành vi', shape: 'semicircle', colorToken: '#0D9488', textColor: 'text-teal-800 dark:text-teal-400', bgColor: 'bg-teal-50 dark:bg-teal-950/40', borderColor: 'border-teal-400 dark:border-teal-500' },
  { key: 'decider', title: 'Người quyết định', subtitle: 'Hội đồng quản trị', shape: 'star', colorToken: '#E11D48', textColor: 'text-rose-800 dark:text-rose-400', bgColor: 'bg-rose-50 dark:bg-rose-950/40', borderColor: 'border-rose-400 dark:border-rose-500' },
];

/** Trợ lý làm việc một mình với chủ doanh nghiệp, mỗi màn một trợ lý. */
export const SOLO = {
  interviewer: { key: 'interviewer', title: 'Trợ lý phỏng vấn', subtitle: 'Hiểu doanh nghiệp của bạn', shape: 'triangle', colorToken: '#0284C7', textColor: 'text-sky-700 dark:text-sky-400', bgColor: 'bg-sky-50 dark:bg-sky-950/40', borderColor: 'border-sky-400 dark:border-sky-500' },
  writer: { key: 'writer', title: 'Trợ lý nội dung', subtitle: 'Bài viết & Caption mỗi ngày', shape: 'pentagon', colorToken: '#0891B2', textColor: 'text-cyan-700 dark:text-cyan-400', bgColor: 'bg-cyan-50 dark:bg-cyan-950/40', borderColor: 'border-cyan-400 dark:border-cyan-500' },
  creative: { key: 'creative', title: 'Trợ lý sáng tạo', subtitle: 'Ý tưởng & Nội dung nâng cao', shape: 'circle', colorToken: '#4F46E5', textColor: 'text-indigo-700 dark:text-indigo-400', bgColor: 'bg-indigo-50 dark:bg-indigo-950/40', borderColor: 'border-indigo-400 dark:border-indigo-500' },
  designer: { key: 'designer', title: 'Trợ lý thiết kế', subtitle: 'Nhận diện, ấn phẩm & Landing page', shape: 'square', colorToken: '#DB2777', textColor: 'text-pink-700 dark:text-pink-400', bgColor: 'bg-pink-50 dark:bg-pink-950/40', borderColor: 'border-pink-400 dark:border-pink-500' },
  data: { key: 'data', title: 'Trợ lý dữ liệu', subtitle: 'Số hoá bảng tính cho AI', shape: 'hexagon', colorToken: '#059669', textColor: 'text-emerald-700 dark:text-emerald-400', bgColor: 'bg-emerald-50 dark:bg-emerald-950/40', borderColor: 'border-emerald-400 dark:border-emerald-500' },
  builder: { key: 'builder', title: 'Trợ lý kiến tạo', subtitle: 'Dựng trợ lý riêng cho bạn', shape: 'octagon', colorToken: '#2563EB', textColor: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-50 dark:bg-blue-950/40', borderColor: 'border-blue-400 dark:border-blue-500' },
} satisfies Record<string, AgentProfile>;

export type SoloKey = keyof typeof SOLO;
