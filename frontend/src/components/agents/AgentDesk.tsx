"use client";

/* Một trợ lý đang làm việc trực tiếp với chủ doanh nghiệp: ký hiệu 3D, danh xưng, trạng thái và lời trợ lý nói với bạn.
   Dùng ở đầu mỗi màn của trợ lý đơn lẻ; phòng họp nhiều trợ lý dùng BoardroomDebate. */
import type { ReactNode } from 'react';
import AgentGlyph, { type AgentState } from './AgentGlyph';
import { SOLO, type SoloKey } from './roster';

const STATUS: Record<AgentState, string> = { idle: 'Đang làm việc cùng bạn', thinking: 'Đang suy nghĩ…', speaking: 'Đang trình bày' };

export default function AgentDesk({ agent, state = 'idle', say, children }: { agent: SoloKey; state?: AgentState; say?: ReactNode; children?: ReactNode }) {
  const a = SOLO[agent];
  return (
    <section data-testid="agent-desk" data-agent={agent} data-state={state} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-2xl border border-linear-border bg-linear-surface/70 backdrop-blur px-4 py-3 mb-4">
      <div className="flex items-center gap-3 min-w-0 sm:w-[300px] shrink-0">
        <div className={`relative shrink-0 rounded-xl ${a.bgColor} p-0.5`}>
          <AgentGlyph shape={a.shape} color={a.colorToken} state={state} size={52} label={a.title} />
          <i aria-hidden className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[var(--surface)] ${state === 'idle' ? 'bg-emerald-500' : 'bg-cyan-400 animate-pulse'}`} />
        </div>
        <div className="min-w-0">
          <p className={`text-[13px] font-bold leading-tight ${a.textColor}`} style={{ fontFamily: 'var(--font-heading)' }}>{a.title}</p>
          <p className="text-[11.5px] text-linear-text-muted truncate">{a.subtitle}</p>
          <p className="text-[11px] text-linear-text-muted mt-0.5" aria-live="polite">{STATUS[state]}</p>
        </div>
      </div>
      {say && (
        <div className={`relative flex-1 min-w-0 rounded-xl border ${a.borderColor} border-opacity-40 bg-[var(--background)]/40 px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground`}>
          <span aria-hidden className={`hidden sm:block absolute -left-[6px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 border-l border-b ${a.borderColor} bg-[var(--background)]`} />
          {say}
        </div>
      )}
      {children && <div className="flex items-center gap-2 shrink-0">{children}</div>}
    </section>
  );
}
