"use client";

import { IS_TEA } from '@/lib/siteVariant';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Calculator, Download, CheckCircle, ArrowRight, Target, 
  BarChart3, Users, Zap, Calendar, DollarSign, LayoutDashboard, 
  Share2, RefreshCw, CheckCircle2, ShieldCheck, ChevronRight, 
  Layers, Clock, TrendingUp, Sparkles, Building, ShieldAlert,
  Sliders, ArrowUpRight, CheckSquare, MessageSquare
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFormStore } from '@/store/useFormStore';
import { TEA_BUDGET, TEA_P4_STREAMS, TEA_P4_LEDGER, TEA_P4_CHART } from '@/mocks/teaScreens';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';

export default function Phase4_Execution({ onBack, onNext }: { onBack: () => void, onNext?: () => void }) {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'gantt' | 'ledger' | 'projection'>('gantt');
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>('m1');
  const [step, setStep] = useState(0); 
  const { brandDNA, wizardAnswers, businessIntent } = useFormStore();
  const isBepNhaMoc = true;

  // Ngân sách 35.000.000đ chốt từ phiên tranh luận đa tác nhân
  const totalBudget = IS_TEA ? TEA_BUDGET : 35000000; 

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN').format(val) + 'đ';
  };

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 400),
      setTimeout(() => setStep(2), 900),
      setTimeout(() => setStep(3), 1500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // ── Multi-Track Gantt Streams ──
  // Cùng kế hoạch {IS_TEA ? "14 triệu / 6 tuần" : "35 triệu / 6 tuần"} với báo cáo D.0 (7Ps); nguồn: docs/BepNhaMoc_BrandFlow.docx
  const GANTT_STREAMS = IS_TEA ? TEA_P4_STREAMS : [
    {
      id: 'stream-crm',
      title: 'Luồng 1: Kéo khách app về Zalo (Place + Process)',
      owner: 'Trợ lý chiến lược & Vận hành',
      ownerAvatar: 'bg-blue-600',
      color: 'blue',
      milestones: [
        {
          id: 'm1',
          code: 'ZLO-01',
          title: 'Zalo OA + mẫu xác nhận đơn + sổ khách hàng chung',
          weeks: 'Tuần 1',
          startWeek: 1,
          spanWeeks: 1,
          budget: 3000000,
          status: 'completed',
          kpi: 'Trả lời Zalo trong 15 phút (8h–13h, 17h–20h)',
          description: 'Mở Zalo OA cho cả hai chi nhánh, soạn mẫu xác nhận đơn và gom đơn app, đơn Zalo về một sổ khách hàng để biết ai quay lại.',
          deliverables: [
            'Zalo OA Bếp Nhà Mộc với thực đơn ngày ghim đầu trang',
            'Mẫu tin xác nhận đơn và hẹn giờ giao',
            'Sổ khách hàng chung (Google Sheet) cho đơn app và Zalo'
          ]
        },
        {
          id: 'm2',
          code: 'ZLO-02',
          title: 'Thẻ QR “Đặt lại qua Zalo” trong mọi đơn app',
          weeks: 'Tuần 1 - 6',
          startWeek: 1,
          spanWeeks: 6,
          budget: 5000000,
          status: 'in_progress',
          kpi: '30% khách app đặt lại qua Zalo',
          description: 'Mỗi đơn GrabFood/ShopeeFood kèm một thẻ QR mời đặt lại trực tiếp qua Zalo. Mỗi thẻ in một mã riêng để đếm được chuyển đổi.',
          deliverables: [
            'Thẻ QR theo bảng màu thương hiệu, mã riêng theo tuần',
            'Ưu đãi giữ giá trị: tặng trà tắc, không giảm sâu',
            'Bảng đếm khách đặt lại theo mã thẻ'
          ]
        },
        {
          id: 'm3',
          code: 'ZLO-03',
          title: 'Giới hạn đơn nhóm lớn để bếp không quá tải',
          weeks: 'Tuần 2 - 6',
          startWeek: 2,
          spanWeeks: 5,
          budget: 4000000,
          status: 'in_progress',
          kpi: 'Không lỗi đơn nhóm; tối đa 4 đơn nhóm lớn/ngày',
          description: 'Bếp quá tải 11h15–12h45: chốt đơn nhóm trước 10h, giao sớm 11h–11h45 và nhận tối đa 4 đơn nhóm lớn mỗi ngày.',
          deliverables: [
            'Quy trình chốt đơn nhóm trước 10h00',
            'Nhãn ghi tên người nhận cho từng suất',
            'Lịch giao sớm cho văn phòng 5–30 người'
          ]
        }
      ]
    },
    {
      id: 'stream-media',
      title: 'Luồng 2: Thực đơn ngày & quảng cáo văn phòng (Promotion)',
      owner: 'Trợ lý góc nhìn khách hàng',
      ownerAvatar: 'bg-amber-600',
      color: 'amber',
      milestones: [
        {
          id: 'm4',
          code: 'MED-01',
          title: 'Chụp ảnh món thật & đăng thực đơn ngày trước 10h00',
          weeks: 'Tuần 1 - 6',
          startWeek: 1,
          spanWeeks: 6,
          budget: 3000000,
          status: 'in_progress',
          kpi: 'Đăng đủ thực đơn mọi ngày thường trước 10h00',
          description: 'Một buổi chụp món thật bằng ánh sáng tự nhiên, không ảnh stock hay ảnh AI. Thực đơn ngày đăng Facebook, Zalo trước 10h00.',
          deliverables: [
            'Bộ ảnh 3 món chủ lực và suất cơm đủ món',
            'Mẫu bài thực đơn ngày, một CTA mỗi bài',
            'Lịch đăng 6 tuần'
          ]
        },
        {
          id: 'm5',
          code: 'MED-02',
          title: 'Facebook Ads nhắm văn phòng bán kính 2km',
          weeks: 'Tuần 2 - 6',
          startWeek: 2,
          spanWeeks: 5,
          budget: 9000000,
          status: 'in_progress',
          kpi: 'Có số đơn / chi phí cho từng nhóm quảng cáo',
          description: 'Quảng cáo khung 9h30–10h45 quanh hai chi nhánh Cầu Giấy và Hà Đông, dẫn về Zalo đặt cơm. Không chạy khuyến mãi trong giờ cao điểm.',
          deliverables: [
            '3 mẫu quảng cáo dùng ảnh món thật',
            'Đường dẫn Zalo riêng cho quảng cáo để đo đơn',
            'Báo cáo chi phí / đơn mỗi tuần'
          ]
        },
        {
          id: 'm6',
          code: 'MED-03',
          title: 'Xin review Google Maps & trả lời mọi review trong 48 giờ',
          weeks: 'Tuần 3 - 6',
          startWeek: 3,
          spanWeeks: 4,
          budget: 2000000,
          status: 'scheduled',
          kpi: 'Giữ 4.3+ sao, 100% review được trả lời trong 48 giờ',
          description: 'Mời khách quen để lại review sau bữa ăn; nhân viên trả lời theo quy trình phàn nàn 3 bước.',
          deliverables: [
            'Thẻ mời review đặt tại quầy',
            'Mẫu trả lời review khen và chê',
            'Quy trình phàn nàn 3 bước: nhận lỗi → chuyển Zalo → giải pháp cụ thể'
          ]
        }
      ]
    },
    {
      id: 'stream-b2b',
      title: 'Luồng 3: Món chủ lực & gói cơm văn phòng (Product + Price)',
      owner: 'Trợ lý chiến lược',
      ownerAvatar: 'bg-purple-600',
      color: 'purple',
      milestones: [
        {
          id: 'm7',
          code: 'PRD-01',
          title: 'Chọn 3 món chủ lực từ dữ liệu bán',
          weeks: 'Tuần 1 - 2',
          startWeek: 1,
          spanWeeks: 2,
          budget: 1000000,
          status: 'completed',
          kpi: '3 món chiếm 35% đơn trưa',
          description: 'Chọn từ các món bán đều nhất (vd. cơm gà rim gừng, thịt kho trứng, canh cua) để khách nhớ tên quán qua món.',
          deliverables: [
            'Danh sách 3 món chủ lực và câu chuyện từng món',
            'Thẻ món đặt tại quầy và trên thực đơn Zalo'
          ]
        },
        {
          id: 'm8',
          code: 'PRD-02',
          title: 'Gói cơm văn phòng theo tháng cho nhóm 5+ người',
          weeks: 'Tuần 3 - 6',
          startWeek: 3,
          spanWeeks: 4,
          budget: 3000000,
          status: 'scheduled',
          kpi: '10 nhóm đăng ký gói tháng; biên lợi nhuận ròng ≥ 12%',
          description: 'Tăng giá trị thay vì giảm giá: một đầu mối, đổi món mỗi ngày, đối soát cuối tháng có hoá đơn. Giảm giá app tối đa 2 lần/tháng.',
          deliverables: [
            '5 suất ăn thử cho nhóm mới',
            'Bảng giá gói tháng, không giảm sâu hơn 25%',
            'Mẫu đối soát cuối tháng'
          ]
        }
      ]
    },
    {
      id: 'stream-ops',
      title: 'Luồng 4: Nhận diện trên bao bì & con người (Physical + People)',
      owner: 'Trợ lý vận hành',
      ownerAvatar: 'bg-emerald-600',
      color: 'emerald',
      milestones: [
        {
          id: 'm9',
          code: 'OPS-01',
          title: 'Nhãn dán, túi đơn nhóm theo bảng màu thương hiệu',
          weeks: 'Tuần 2 - 3',
          startWeek: 2,
          spanWeeks: 2,
          budget: 3000000,
          status: 'in_progress',
          kpi: 'Khách nhắc tên Bếp Nhà Mộc trong review',
          description: 'Khách đang nhớ "quán cơm sạch ở Cầu Giấy" chứ không nhớ tên: in tên quán lên nhãn dán và túi đơn nhóm, đơn gia đình.',
          deliverables: [
            'Nhãn dán nâu đất #4A3728 / kho nâu đỏ #C4622D',
            'Túi đơn nhóm có QR Zalo'
          ]
        },
        {
          id: 'm10',
          code: 'OPS-02',
          title: 'Hướng dẫn nhân viên phản hồi khách',
          weeks: 'Tuần 1 - 2',
          startWeek: 1,
          spanWeeks: 2,
          budget: 2000000,
          status: 'completed',
          kpi: 'Mọi phàn nàn được chuyển Zalo và xử lý trong ngày',
          description: 'Một buổi hướng dẫn cho nhân viên hai chi nhánh về giọng thương hiệu và quy trình phàn nàn 3 bước.',
          deliverables: [
            'Tài liệu giọng thương hiệu một trang',
            'Kịch bản trả lời 5 tình huống hay gặp'
          ]
        }
      ]
    }
  ];

  // ── Financial Ledger Table Data ── (khớp 7Ps ở báo cáo D.0, tổng 35.000.000đ)
  const BUDGET_LEDGER = IS_TEA ? TEA_P4_LEDGER : [
    { category: 'Promotion — Facebook Ads 2km, chụp ảnh món thật, review Google Maps', allocated: 14000000, percentage: '40.0%', targetChannel: 'Facebook · Google Maps', expectedKpi: 'Có số đơn / chi phí mỗi kênh; giữ 4.3+ sao', status: 'audited' },
    { category: 'Process — Zalo OA, sổ khách hàng chung, giới hạn đơn nhóm', allocated: 7000000, percentage: '20.0%', targetChannel: 'Zalo OA', expectedKpi: 'Không lỗi đơn nhóm; 80+ liên hệ Zalo mới', status: 'audited' },
    { category: 'Place — Thẻ QR “Đặt lại qua Zalo” trong đơn app', allocated: 5000000, percentage: '14.3%', targetChannel: 'GrabFood · ShopeeFood → Zalo', expectedKpi: '30% khách app đặt lại qua Zalo', status: 'audited' },
    { category: 'Product — 3 món chủ lực & gói cơm văn phòng theo tháng', allocated: 4000000, percentage: '11.4%', targetChannel: 'Thực đơn · Zalo', expectedKpi: '3 món chiếm 35% đơn trưa; 10 nhóm gói tháng', status: 'audited' },
    { category: 'Physical Evidence — Nhãn dán, túi đơn nhóm theo màu thương hiệu', allocated: 3000000, percentage: '8.6%', targetChannel: 'Bao bì', expectedKpi: 'Khách nhắc tên Bếp Nhà Mộc trong review', status: 'audited' },
    { category: 'People — Hướng dẫn phản hồi khách & review 48 giờ', allocated: 2000000, percentage: '5.7%', targetChannel: 'Nhân viên 2 chi nhánh', expectedKpi: '100% review được trả lời trong 48 giờ', status: 'audited' },
    { category: 'Price — Tăng giá trị thay vì giảm giá (giảm giá app tối đa 2 lần/tháng)', allocated: 0, percentage: '0.0%', targetChannel: 'Chính sách giá', expectedKpi: 'Biên lợi nhuận ròng ≥ 12%', status: 'audited' }
  ];

  // ── Growth Chart Data ── Ước tính: đơn Zalo lũy kế và doanh thu Zalo/tuần (triệu). Tuần 6 ≈ 10% doanh thu chuyển từ app.
  const chartData = IS_TEA ? TEA_P4_CHART : [
    { week: 'T1', orders: 60, revenue: 3 },
    { week: 'T2', orders: 150, revenue: 7 },
    { week: 'T3', orders: 270, revenue: 11 },
    { week: 'T4', orders: 420, revenue: 14 },
    { week: 'T5', orders: 600, revenue: 16 },
    { week: 'T6', orders: 800, revenue: 17 },
  ];

  const currentSelectedMilestone = GANTT_STREAMS
    .flatMap(s => s.milestones)
    .find(m => m.id === selectedMilestone) || GANTT_STREAMS[0].milestones[0];

  return (
    <div className="w-full min-h-full flex flex-col p-4 md:p-8 max-w-[1600px] mx-auto z-10 relative pb-20">
      
      {/* ── 1. HEADER SECTION ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 shrink-0 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-300 dark:border-cyan-700/60 text-xs font-black uppercase tracking-widest text-cyan-800 dark:text-cyan-300 mb-2.5">
            <LayoutDashboard className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            {IS_TEA ? "Bảng Điều Khiển Thực Thi Chiến Dịch · Chè Đồi Nắng 2026" : "Bảng Điều Khiển Thực Thi Chiến Dịch · Bếp Nhà Mộc 2026"}
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Kế Hoạch Thực Thi Tích Hợp (IMC Master Plan)
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1.5 text-xs md:text-sm font-medium max-w-3xl leading-relaxed">
            {IS_TEA ? "Kế hoạch 6 tuần: bớt phụ thuộc thương lái (52% sản lượng), để khách nhớ tên nhà chè qua tem QR và Zalo, nâng biên lợi nhuận ròng từ 11% lên 15%." : "Kế hoạch 6 tuần: kéo khách app sang đặt trực tiếp qua Zalo, bớt phụ thuộc hoa hồng 20–25% của app và nâng biên lợi nhuận ròng từ 8–12% lên 12–14%."}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={onBack} 
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold transition-all text-xs flex items-center justify-center cursor-pointer shadow-sm"
          >
            <ArrowRight className="w-4 h-4 mr-1.5 rotate-180" /> Quay lại (Debate)
          </button>
          
          {onNext && (
            <button 
              onClick={onNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 transition-all flex items-center group cursor-pointer"
            >
              Tiến hành sang Phase 5 (Creative Studio)
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>

      {/* ── 2. EXECUTIVE METRIC TICKER (5 KEY MISSION INDICATORS) ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 mb-8">
        
        {/* Metric 1 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Ngân Sách Thực Thi</span>
            <DollarSign className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-xl md:text-2xl font-black text-slate-900 dark:text-white font-mono">
            {formatCurrency(totalBudget)}
          </div>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">
            ✓ Đã chốt sau Debate
          </span>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>{IS_TEA ? "Chênh Giá So Với Thương Lái" : "Hoa Hồng App Bớt Được"}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {IS_TEA ? "20–30% / kg" : "14–17 Triệu/tháng"}
          </div>
          <span className="text-[10px] text-slate-500 font-medium mt-1">
            {IS_TEA ? "Khi bán lẻ trực tiếp thay vì qua thương lái" : "Khi 10% doanh thu chuyển từ app sang Zalo"}
          </span>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>{IS_TEA ? "Khách Mua Lại 60 Ngày" : "Khách App → Zalo"}</span>
            <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-xl md:text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">
            {IS_TEA ? '18% → 30%' : '30%'}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold mt-1">
            {IS_TEA ? "Đo bằng sổ khách Zalo & tem QR" : "Đo bằng mã riêng trên thẻ QR"}
          </span>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>Hoàn Vốn (Payback)</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-xl md:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
            {IS_TEA ? "Trước Tết" : "2–3 Tháng"}
          </div>
          <span className="text-[10px] text-slate-500 font-medium mt-1">
            {IS_TEA ? "Từ đơn quà Tết doanh nghiệp" : "Từ phần hoa hồng app bớt được"}
          </span>
        </div>

        {/* Metric 5 */}
        <div className="col-span-2 md:col-span-1 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-2">
            <span>{IS_TEA ? "Trần Công Suất Lò" : "Trần Công Suất Bếp"}</span>
            <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-xl md:text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">
            {IS_TEA ? "6 Kg Chè/Ngày" : "4 Đơn Nhóm/Ngày"}
          </div>
          <span className="text-[10px] text-emerald-600 font-bold mt-1">
            {IS_TEA ? "✓ 2 lò sao tay, không nhận quá sức" : "✓ Trần đơn nhóm lớn để bếp không quá tải"}
          </span>
        </div>

      </div>

      {/* ── 3. VIEW TABS SWITCHER ── */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/80 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('gantt')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'gantt'
                ? 'bg-white dark:bg-slate-800 text-cyan-800 dark:text-cyan-300 shadow-sm font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Lộ Trình Đa Luồng (Multi-Track Gantt)
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'ledger'
                ? 'bg-white dark:bg-slate-800 text-cyan-800 dark:text-cyan-300 shadow-sm font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            Sổ Cái Phân Bổ Ngân Sách (35Mđ)
          </button>

          <button
            onClick={() => setActiveTab('projection')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'projection'
                ? 'bg-white dark:bg-slate-800 text-cyan-800 dark:text-cyan-300 shadow-sm font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Dự Phóng Tăng Trưởng & P&L
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Kế hoạch đã thẩm định tài chính độc lập</span>
        </div>
      </div>

      {/* ── 4. TAB CONTENT ── */}
      {activeTab === 'gantt' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT GANTT BOARD (Cols 1-8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Week Ruler Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                <span>Luồng Triển Khai Nghiệp Vụ</span>
                <div className="hidden sm:flex items-center gap-6 pr-4">
                  <span>Tuần 1-2</span>
                  <span>Tuần 3-4</span>
                  <span>Tuần 5-6</span>
                                  </div>
              </div>

              {/* Streams */}
              <div className="space-y-4">
                {GANTT_STREAMS.map((stream) => (
                  <div key={stream.id} className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" />
                        <h3 className="text-xs font-black uppercase text-slate-800 dark:text-slate-200 tracking-tight">
                          {stream.title}
                        </h3>
                      </div>
                      <span className="text-[10px] font-semibold text-slate-500">
                        Chủ trì: <strong>{stream.owner}</strong>
                      </span>
                    </div>

                    {/* Milestones chips inside stream */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {stream.milestones.map((m) => {
                        const isSelected = selectedMilestone === m.id;
                        return (
                          <div
                            key={m.id}
                            onClick={() => setSelectedMilestone(m.id)}
                            className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                              isSelected
                                ? 'bg-cyan-50/90 dark:bg-cyan-950/40 border-cyan-500 shadow-sm ring-1 ring-cyan-500'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="font-mono text-[10px] font-black text-cyan-700 dark:text-cyan-400">
                                #{m.code}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                m.status === 'completed' 
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' 
                                  : m.status === 'in_progress'
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 animate-pulse'
                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                              }`}>
                                {m.status === 'completed' ? 'Xong' : m.status === 'in_progress' ? 'Đang chạy' : 'Lên lịch'}
                              </span>
                            </div>

                            <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-2 leading-snug">
                              {m.title}
                            </p>

                            <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-slate-500">
                              <span>{m.weeks}</span>
                              <strong className="text-slate-900 dark:text-slate-100">{formatCurrency(m.budget)}</strong>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT DETAIL INSPECTOR (Cols 9-12) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 p-6 rounded-3xl shadow-xl flex flex-col justify-between sticky top-24">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-cyan-600 dark:text-cyan-400 font-bold block">
                      Chi Tiết Nhiệm Vụ #{currentSelectedMilestone.code}
                    </span>
                    <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                      {currentSelectedMilestone.title}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300">
                    {currentSelectedMilestone.weeks}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {currentSelectedMilestone.description}
                </p>

                {/* Target KPI badge */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 mb-5 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">KPI Mục Tiêu:</span>
                  <strong className="text-cyan-800 dark:text-cyan-300 font-bold leading-snug block">
                    {currentSelectedMilestone.kpi}
                  </strong>
                </div>

                {/* Deliverables Checklist */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                    Sản Phẩm Đầu Ra Cam Kết (Deliverables):
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                    {currentSelectedMilestone.deliverables.map((del, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Budget allocated for this milestone */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">Ngân sách giai đoạn:</span>
                  <span className="text-lg font-black text-slate-900 dark:text-white font-mono">
                    {formatCurrency(currentSelectedMilestone.budget)}
                  </span>
                </div>
                <button 
                  onClick={() => alert(`Đã tải xuống tài liệu chi tiết cho #${currentSelectedMilestone.code}`)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Tải hồ sơ task
                </button>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* ── 5. TAB 2: FINANCIAL LEDGER TABLE ── */}
      {activeTab === 'ledger' && (
        <div className="bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden p-6">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Sổ Cái Phân Bổ Ngân Sách Chiến Dịch (35.000.000 VNĐ)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Mỗi đồng chi phí đều gắn liền với đơn vị thụ hưởng và chỉ tiêu hoàn vốn trực tiếp.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-400 block">Tổng ngân sách:</span>
              <span className="text-xl font-black text-cyan-600 dark:text-cyan-400 font-mono">35.000.000đ</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="pb-3 px-3">Hạng Mục Đầu Tư</th>
                  <th className="pb-3 px-3 text-right">Số Tiền (VNĐ)</th>
                  <th className="pb-3 px-3 text-center">Tỷ Trọng</th>
                  <th className="pb-3 px-3">Kênh / Nền Tảng</th>
                  <th className="pb-3 px-3">Chỉ Số Cam Kết</th>
                  <th className="pb-3 px-3 text-center">Thẩm Định</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium">
                {BUDGET_LEDGER.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-black text-slate-900 dark:text-white">
                      {formatCurrency(item.allocated)}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-cyan-700 dark:text-cyan-400 font-bold">
                      {item.percentage}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-400">
                      {item.targetChannel}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-400">
                      {item.expectedKpi}
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Đã kiểm
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── 6. TAB 3: PROJECTION & GROWTH CHART ── */}
      {activeTab === 'projection' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {IS_TEA ? "Ước Tính Đơn & Doanh Thu Bán Lẻ Qua Zalo, 6 Tuần" : "Ước Tính Đơn & Doanh Thu Qua Zalo, 6 Tuần"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {IS_TEA ? "Đơn Zalo lũy kế và doanh thu Zalo mỗi tuần khi khách quen và khách mới mua thẳng từ nhà chè." : "Đơn Zalo lũy kế và doanh thu Zalo mỗi tuần khi khách app chuyển sang đặt trực tiếp."}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="flex items-center gap-1.5 text-cyan-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> Doanh thu Zalo/tuần (triệu)
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Đơn Zalo lũy kế
                  </span>
                </div>
              </div>

              <div className="w-full h-[320px] mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="colorOrd" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px', color: '#fff' }} 
                    />
                    <Area type="monotone" dataKey="revenue" name="Doanh thu Zalo/tuần (triệu)" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                    <Area type="monotone" dataKey="orders" name="Đơn Zalo lũy kế" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOrd)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 mt-4 text-center italic">
              {IS_TEA ? "* Ước tính theo giả định doanh thu Zalo tăng từ 24% lên ~35% sau 6 tuần; số liệu hộ demo mô phỏng, chưa phải số đo thật." : "* Ước tính theo giả định 10% doanh thu app (≈ 68 triệu/tháng) chuyển sang Zalo sau 6 tuần; chưa phải số đo thật."}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-5">
            <div className="p-6 rounded-3xl bg-emerald-50/70 dark:bg-emerald-950/30 border-2 border-emerald-400 dark:border-emerald-600 shadow-md">
              <span className="text-xs font-black uppercase text-emerald-800 dark:text-emerald-300 block mb-2">
                So Sánh Hiệu Quả Mô Hình
              </span>
              <ul className="space-y-3 text-xs leading-relaxed">
                <li className="flex justify-between pb-2 border-b border-emerald-200/60 dark:border-emerald-900/40">
                  <span className="text-slate-600 dark:text-slate-400">{IS_TEA ? "Thương lái trả thấp hơn bán lẻ:" : "Hoa hồng app mỗi đơn:"}</span>
                  <strong className="text-rose-600 font-bold">{IS_TEA ? "20–30%" : "20–25%"}</strong>
                </li>
                <li className="flex justify-between pb-2 border-b border-emerald-200/60 dark:border-emerald-900/40">
                  <span className="text-slate-600 dark:text-slate-400">Ngân sách đợt 1:</span>
                  <strong className="text-emerald-700 dark:text-emerald-300 font-black">{IS_TEA ? "14 triệu / 6 tuần" : "35 triệu / 6 tuần"}</strong>
                </li>
                <li className="flex justify-between pb-2 border-b border-emerald-200/60 dark:border-emerald-900/40">
                  <span className="text-slate-600 dark:text-slate-400">{IS_TEA ? "Thêm mỗi tháng khi bán lẻ:" : "Hoa hồng giữ lại:"}</span>
                  <strong className="text-emerald-700 dark:text-emerald-300 font-black">{IS_TEA ? "≈ 5 triệu/tháng (64 tr/năm)" : "≈ 14–17 triệu/tháng"}</strong>
                </li>
                <li className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Tệp dữ liệu khách hàng:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">100% Thuộc quyền sở hữu</strong>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-black uppercase text-slate-800 dark:text-slate-200 block">
                  Xuất Hồ Sơ Master Plan
                </span>
                <span className="text-[11px] text-slate-500">File tài liệu trình Hội đồng quản trị (PDF 45 trang)</span>
              </div>
              <button 
                onClick={() => alert('Đang tạo và tải xuống bản báo cáo PDF...')}
                className="p-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white shadow-md cursor-pointer transition-colors"
                title="Tải PDF"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
