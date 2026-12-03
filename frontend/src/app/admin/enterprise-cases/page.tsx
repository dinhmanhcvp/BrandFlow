"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, ArrowLeft } from 'lucide-react';
import EnterpriseCasesTab from '../EnterpriseCasesTab';

export default function AdminEnterpriseCasesPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('brandflow_token');
    const isAdmin = localStorage.getItem('brandflow_is_admin');
    if (!token || isAdmin !== 'true') {
      router.push('/login');
      return;
    }
    setAuthorized(true);
  }, [router]);

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-linear-border/50 bg-linear-surface/30 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black text-foreground tracking-tight">Admin · Báo cáo Data Case Doanh nghiệp (3 Tháng)</h1>
              <p className="text-[11px] text-linear-text-muted">Ameka · Kite Labs · Lam Thảo SME — Tiến độ W1–W12, Marketing P&L & Tăng trưởng</p>
            </div>
          </div>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-linear-surface border border-linear-border rounded-lg hover:bg-background transition-colors text-xs font-bold text-foreground"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Về Command Center
          </Link>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 py-6">
        <EnterpriseCasesTab />
      </div>
    </div>
  );
}
