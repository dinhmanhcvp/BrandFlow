/* Nhãn cho dữ liệu minh hoạ: số liệu mẫu không được trông như số thật của doanh nghiệp. */
export default function SampleBadge({ children = 'Số liệu minh hoạ' }: { children?: string }) {
  return (
    <span data-testid="sample-badge" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-dashed border-amber-400/60 bg-amber-400/10 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
      <i aria-hidden className="w-1.5 h-1.5 rounded-full bg-amber-500" />{children}
    </span>
  );
}
