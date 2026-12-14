// Màn thông báo (404, lỗi) của bản Thái Nguyên: một tách chè và lời nhắn ngắn, thay cho trang trống.
import Link from 'next/link';
import { BrandFlowLogo } from './BrandFlowLogo';

export function TeaNotice({ code, title, body, action }: { code: string; title: string; body: string; action?: { label: string; href?: string; onClick?: () => void } }) {
  const btn = 'inline-flex items-center rounded-full bg-[#1E4D2B] px-6 py-3 text-sm font-bold text-[#F6F1E4] shadow-[0_10px_24px_-14px_rgba(30,77,43,0.7)] transition hover:bg-[#173D22]';
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F6F1E4] px-6 text-center text-[#1B261D]">
      <div className="max-w-md">
        <BrandFlowLogo className="mx-auto h-16 w-16" />
        <p className="mt-6 font-heading text-6xl font-bold text-[#B8892B]">{code}</p>
        <h1 className="mt-3 font-heading text-2xl font-bold">{title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-[#5F6B5E]">{body}</p>
        {action && (action.href
          ? <Link href={action.href} className={`${btn} mt-8`}>{action.label}</Link>
          : <button type="button" onClick={action.onClick} className={`${btn} mt-8`}>{action.label}</button>)}
      </div>
    </main>
  );
}
