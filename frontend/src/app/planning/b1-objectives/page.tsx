"use client";

import { useAutoSaveForm } from '@/hooks/useAutoSaveForm';
import React from 'react';
import { IS_TEA } from '@/lib/siteVariant';
import B2BPageTemplate from '@/components/b2b/B2BPageTemplate';
import InstructionAlert from '@/components/b2b/InstructionAlert';
import PastelTable from '@/components/b2b/PastelTable';
import WizardNavigation from '@/components/b2b/WizardNavigation';
import { RationaleTooltip } from '@/components/ui/RationaleTooltip';

const OBJ_DATA_BEP = [
 { pair: 'Thịt kho niêu / Dân văn phòng', vol: '120k phần', margin: '45%', strategy: 'Kích cầu qua Review TikTok & Reels', budget: '150 triệu' },
 { pair: 'Gói Cơm B2B / Doanh nghiệp', vol: '150 Hợp đồng', margin: '35%', strategy: 'Tiếp cận trực tiếp (Direct Sales)', budget: '50 triệu' },
];
const OBJ_DATA = IS_TEA ? [
 { pair: 'Chè móc câu / Khách quen', vol: '150 kg', margin: '30%', strategy: 'Zalo nhắc chè & tem QR truy xuất', budget: '5,5 triệu' },
 { pair: 'Hộp quà Tết / Doanh nghiệp', vol: '8 công ty · 400 hộp', margin: '35%', strategy: 'Gửi hộp mẫu & báo giá trực tiếp', budget: '3 triệu' },
] : OBJ_DATA_BEP;

export default function PageB1Objectives() {
 const { localData, saveStatus } = useAutoSaveForm('b1-objectives', { items: [] });
 const COLUMNS = [
  { key: 'pair', header: 'Cặp Sản phẩm / Phân khúc', className: 'bg-linear-surface font-medium text-linear-text-muted' },
  { key: 'vol', header: 'Mục tiêu Khối lượng', align: 'center' as const, className: 'bg-indigo-50 dark:bg-indigo-500/10 font-semibold text-indigo-700 dark:text-indigo-400' },
  { key: 'margin', header: 'Mục tiêu Biên LN Gộp', align: 'center' as const, className: 'bg-cyan-500/10 font-bold text-cyan-400 border-l border-white dark:border-slate-800' },
  { key: 'strategy', header: 'Chiến lược chính', className: 'bg-slate-50 dark:bg-slate-800/50 text-linear-text-muted',
   render: (row: any) => (
    <div className="flex items-center justify-between">
     <span>{row.strategy}</span>
     {row.rationale && (
      <RationaleTooltip rationale={row.rationale} type="rationale">
       <span className="sr-only">Why</span>
      </RationaleTooltip>
     )}
    </div>
   )
  },
  { key: 'budget', header: 'Ngân sách (Triệu)', align: 'right' as const, headerClassName: 'bg-rose-100 dark:bg-rose-900/30 text-rose-900 dark:text-rose-400', className: 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 font-bold' },
 ];

 return (
  <>
  <B2BPageTemplate
   saveStatus={saveStatus}
   title="Mục tiêu và Chiến lược Tổng thể (1 Năm)"
   description="Chiến lược và ngân sách phân bổ theo từng Sản phẩm / Phân khúc."
  >
   <div className="space-y-6">
    <InstructionAlert>
     Bảng Mục tiêu Định lượng và Danh sách Chiến lược (đã gộp Form 1 & 2 của Kế hoạch Vận hành).
    </InstructionAlert>
    
    <div className="bento-card p-6">
      <PastelTable columns={COLUMNS} data={localData?.items?.length > 0 ? localData.items : OBJ_DATA} />
    </div>
   </div>
  </B2BPageTemplate>
     </>
 );
}
