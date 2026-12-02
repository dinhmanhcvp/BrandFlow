"use client";

import type { ButtonHTMLAttributes, ReactNode } from 'react';

// Thành phần nhỏ theo token màn Build: khung bo 12px, nhãn 10,5px in hoa giãn 0,09em, chip 6px, nút chính gradient xanh → cyan

export const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`bg-linear-surface border border-linear-border rounded-xl ${className}`}>{children}</div>
);

export const Label = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`text-[10.5px] font-semibold uppercase tracking-[0.09em] text-linear-text-muted ${className}`}>{children}</div>
);

export const Chip = ({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'warn' | 'ok' }) => {
  const cls = { muted: 'border-linear-border text-linear-text-muted', warn: 'border-dashed border-amber-400/40 text-amber-500 bg-amber-400/5', ok: 'border-emerald-400/40 text-emerald-500 bg-emerald-400/5' }[tone];
  return <span className={`inline-flex items-center text-[11.5px] px-2 py-1 rounded-md border ${cls}`}>{children}</span>;
};

export const PrimaryButton = ({ className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} className={`h-9 px-4 rounded-lg text-[12.5px] font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 shadow-md shadow-cyan-500/20 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-95 ${className}`} />
);

export const GhostButton = ({ className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...p} className={`h-9 px-4 rounded-lg text-[12.5px] font-semibold border border-linear-border text-foreground hover:bg-slate-500/10 transition-colors ${className}`} />
);

export const Spinner = () => <span className="inline-block w-4 h-4 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" aria-hidden />;
