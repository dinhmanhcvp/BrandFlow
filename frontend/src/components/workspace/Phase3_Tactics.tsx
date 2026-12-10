"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, PenSquare, Palette, Share2, Calculator, CheckCircle2, Zap, ArrowRight, Activity, Smartphone, Hash, Heart, MessageCircle, RefreshCw, LayoutTemplate, Type, Box, Network, Users, Calendar, Clock, Target, AlignLeft, CheckSquare, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFormStore } from '@/store/useFormStore';
import { IS_TEA } from '@/lib/siteVariant';
import { DEMO_ASSETS } from '@/mocks/bepNhaMocProfile';
import { TEA_BUDGET, TEA_P3_CONTENT, TEA_P3_DESIGN, TEA_P3_AGENTS, teaP3Plan } from '@/mocks/teaScreens';

export default function Phase3_Tactics({ onNext, onBack, globalBudget }: { onNext: () => void, onBack: () => void, globalBudget: string }) {
 const { language } = useLanguage();
 const [activePanel, setActivePanel] = useState(0);
 const [isGenerating, setIsGenerating] = useState(false);
 const [hasGenerated, setHasGenerated] = useState<Record<number, boolean>>({});
 const [generatingStepText, setGeneratingStepText] = useState('Khởi tạo phân tích AI...');

 const { brandDNA, wizardAnswers, businessIntent } = useFormStore();
 // Luôn sử dụng bản mock Bếp Nhà Mộc chi tiết, chuyên nghiệp theo yêu cầu người dùng
 const isBepNhaMoc = true;

 let totalBudget = IS_TEA ? TEA_BUDGET : 35000000; // Khớp với ngân sách 35 triệu chốt từ phiên tranh luận Bếp Nhà Mộc
 if (businessIntent?.mode === 'budget_first' && businessIntent?.budget) {
  totalBudget = businessIntent.budget;
 } else if (businessIntent?.mode === 'idea_first') {
  totalBudget = 50000000; 
 }

 const formatCurrency = (val: number) => {
  if (val >= 1000000000) return (val / 1000000000).toFixed(1) + ' Tỷ';
  if (val >= 1000000) return (val / 1000000).toFixed(0) + 'M';
  return val.toLocaleString() + 'đ';
 };

 const contentMock = IS_TEA ? TEA_P3_CONTENT : isBepNhaMoc ? {
  pillars: [
   {
    title: "Thực đơn hôm nay (trước 10h00)",
    angle: "Thói quen quan trọng nhất trong hồ sơ: mỗi sáng ngày thường kể hôm nay bếp có gì, tên món thật, giá thật.",
    tone: "Thoải mái, trực tiếp, câu ngắn — như người bạn kể hôm nay có gì ăn",
    formats: ["Ảnh suất cơm thật", "Zalo broadcast", "Story"],
    channels: ["Facebook", "Zalo OA", "Google Maps"],
    example: "Hôm nay có cơm gà rim gừng — gà ta, nước kho đậm vừa, ăn với dưa cải. 55k ship về văn phòng. Đặt qua Zalo: reply '1'."
   },
   {
    title: "Đặt nhóm không rắc rối (cho Lan)",
    angle: "Người đặt cơm cho cả nhóm sợ nhất là lỗi đơn và trễ giờ. Kể cách bếp xác nhận đơn, đóng gói và giao đúng giờ.",
    tone: "Đáng tin, cụ thể, không hoa mỹ",
    formats: ["Ảnh đóng gói đơn nhóm", "Bài giới thiệu gói tháng", "Tin nhắn Zalo mẫu"],
    channels: ["Zalo OA", "Facebook"],
    example: "Nhóm 8 người ở Hà Đông? Nhắn số phần trước 10h, bếp xác nhận trong 15 phút và giao lúc 11h45. Gói cơm văn phòng theo tháng: một đầu mối Zalo, không phải đặt lại mỗi ngày."
   },
   {
    title: "Bếp làm thật (nguyên liệu & con người)",
    angle: "Kể chuyện bằng việc thật: rau nhập buổi sáng, nồi kho, người đầu bếp. Không nói 'sạch 100%' hay 'làm bằng cả trái tim'.",
    tone: "Thực tế, ấm áp, thật thà",
    formats: ["Ảnh hậu trường buổi sáng", "Video ngắn quay bằng điện thoại", "Bài kể chuyện"],
    channels: ["Facebook", "Instagram (khi có người phụ trách)"],
    example: "Rau nhập lúc 6h sáng, nhặt xong trước 9h. Canh cua đồng bữa nay chuẩn vị nhà — thêm rau rút tươi từ sáng sớm."
   },
   {
    title: "Về lại với bếp qua Zalo",
    angle: "Biến khách app thành khách quen: thẻ QR trong túi đơn, ưu đãi tặng đồ uống ở đơn Zalo đầu tiên — tăng giá trị thay vì giảm giá.",
    tone: "Hữu ích, không tạo áp lực",
    formats: ["Thẻ QR trong túi đơn", "Tin nhắn cảm ơn", "Ưu đãi khách Zalo thân thiết"],
    channels: ["GrabFood / ShopeeFood (túi đơn)", "Zalo OA"],
    example: "Cảm ơn bạn đã đặt Bếp Nhà Mộc trên app. Lần sau đặt thẳng qua Zalo, bếp tặng thêm trà tắc. Quét mã trên thẻ để lưu số bếp."
   }
  ]
 } : {
  pillars: [
   { title: "Core Value", angle: "Optimize business performance", tone: "Professional", formats: ["Blog", "Video"], channels: ["LinkedIn", "FB"], example: "How to save 40% cost." }
  ]
 };

 const designMock = IS_TEA ? TEA_P3_DESIGN : isBepNhaMoc ? {
  colors: [
   { hex: "#4A3728", name: "Đất nâu ấm", usage: "Text chính, viền, logo" },
   { hex: "#C4622D", name: "Kho nâu đỏ", usage: "CTA, nhãn giá, tiêu đề nổi bật" },
   { hex: "#E8D5B0", name: "Gạo", usage: "Nền ấm, panel làm nổi bật" },
   { hex: "#6B8F5E", name: "Rau xanh", usage: "Ký hiệu healthy, nhãn theo mùa" }
  ],
  typography: {
   heading: "Playfair Display / EB Garamond (Serif) — tiêu đề, tối đa 2 font mỗi bài.",
   body: "Be Vietnam Pro / DM Sans (Sans-serif) — nội dung, đọc rõ trên Zalo và điện thoại."
  },
  guidelines: [
   "Chỉ dùng ánh sáng tự nhiên, chụp gần cửa sổ buổi sáng; không flash, không filter nặng.",
   "Nền gỗ, khay mây hoặc bát gốm; không khay nhựa. Chụp đủ set: cơm, món chính, rau, đồ uống.",
   "Logo nhỏ góc dưới phải; không neon, không phối đỏ–vàng, không ảnh stock hay ảnh AI của món ăn."
  ]
 } : {
  colors: [{ hex: "#000", name: "Black", usage: "Primary" }], typography: { heading: "Arial", body: "Arial" }, guidelines: ["Minimalism"]
 };

 const agentsMock = IS_TEA ? TEA_P3_AGENTS : [
  {
   role: "Content Strategist Trợ lý AI",
   avatar: "bg-pink-500",
   description: "Phân tích tâm lý dân văn phòng, lập ma trận nội dung đa nền tảng. Lên lịch thực đơn ngày trước 10h00 và bài kể chuyện bếp theo đúng giọng thương hiệu.",
   status: "Active"
  },
  {
   role: "Creative Director Trợ lý AI",
   avatar: "bg-purple-500",
   description: "Quản lý Visual DNA. Đảm bảo mọi ấn phẩm thiết kế, packaging (hộp bã mía) và photography (chụp ảnh món ăn) tuân thủ quy chuẩn hình ảnh trong hồ sơ: ánh sáng tự nhiên, nền gỗ, bảng màu nâu đất.",
   status: "Active"
  },
  {
   role: "Performance Lead Trợ lý AI",
   avatar: "bg-blue-500",
   description: "Tối ưu ngân sách chạy Ads. Setup phễu chuyển đổi (Conversion Funnel) từ Facebook/Zalo Ads đổ về Zalo OA. Đo chi phí mỗi đơn bằng mã riêng cho từng kênh.",
   status: "Active"
  },
  {
   role: "B2B Growth Trợ lý AI",
   avatar: "bg-emerald-500",
   description: "Tìm các văn phòng 5–30 người quanh Cầu Giấy, Hà Đông; mời dùng thử và chào gói cơm văn phòng theo tháng.",
   status: "Active"
  }
 ];

 const planMock = IS_TEA ? teaP3Plan(totalBudget, formatCurrency) : isBepNhaMoc ? [
  { 
   id: "TSK-01",
   name: "Thẻ QR 'Đặt lại qua Zalo' & Zalo OA", 
   phase: "Tuần 1-6", 
   lead: "Performance Lead", 
   budget: `${formatCurrency(totalBudget * 0.35)}`, 
   status: "Executing",
   progress: 60,
   kpis: "30% khách app đặt lại qua Zalo | 80+ liên hệ mới",
   details: "Mọi đơn GrabFood/ShopeeFood kèm thẻ QR mã riêng. Zalo OA trả lời trong 15 phút (8h–13h, 17h–20h), mẫu xác nhận đơn, sổ khách hàng chung cho app và Zalo.",
   subtasks: [
    { name: "Xác thực Zalo OA & mẫu tin xác nhận đơn", done: true },
    { name: "In 2.000 thẻ QR, mỗi kênh một mã", done: true },
    { name: "Sổ khách hàng chung (đơn app + Zalo)", done: false },
    { name: "Đo tỷ lệ dùng mã sau 3 tuần", done: false }
   ]
  },
  { 
   id: "TSK-02",
   name: "3 món chủ lực & thực đơn ngày trước 10h00", 
   phase: "Tuần 1-2", 
   lead: "Creative Director", 
   budget: `${formatCurrency(totalBudget * 0.20)}`, 
   status: "Planning",
   progress: 30,
   kpis: "3 món chiếm 35% đơn trưa | Đăng đủ 100% ngày thường",
   details: "Chọn 3 món từ số liệu bán (cơm gà rim gừng, thịt kho trứng, canh cua), 1 buổi chụp ảnh món thật bằng ánh sáng tự nhiên, lịch đăng thực đơn ngày trước 10h00.",
   subtasks: [
    { name: "Chọn 3 món chủ lực từ dữ liệu POS", done: true },
    { name: "Chủ duyệt tên món & giá", done: false },
    { name: "Buổi chụp ảnh buổi sáng (1 buổi)", done: false },
    { name: "Mẫu Canva cho thực đơn ngày", done: false }
   ]
  },
  { 
   id: "TSK-03",
   name: "Facebook Ads văn phòng bán kính 2km & Google Maps", 
   phase: "Tuần 3-6", 
   lead: "Content Strategist", 
   budget: `${formatCurrency(totalBudget * 0.31)}`, 
   status: "Queued",
   progress: 0,
   kpis: "Có chi phí/đơn cho từng nhóm quảng cáo | 4.3+ sao",
   details: "Quảng cáo có mục tiêu đo được (số đơn, chi phí/đơn, tỷ lệ khách mới) quanh Cầu Giấy và Hà Đông; mời khách quen review Google Maps, phản hồi mọi review trong 48 giờ.",
   subtasks: [
    { name: "Đặt KPI tối thiểu cho mỗi nhóm quảng cáo", done: false },
    { name: "Gắn mã đặt hàng riêng cho quảng cáo", done: false },
    { name: "Quy trình phản hồi review 48 giờ", done: false }
   ]
  },
  { 
   id: "TSK-04",
   name: "Gói cơm văn phòng theo tháng", 
   phase: "Tuần 4-6", 
   lead: "B2B Growth", 
   budget: `${formatCurrency(totalBudget * 0.14)}`, 
   status: "Queued",
   progress: 0,
   kpis: "10 nhóm đăng ký | Không lỗi đơn nhóm",
   details: "Gói cho nhóm 5+ người, nhận đơn trước 10h, giao 11h–11h45 để tránh giờ quá tải; tối đa 4 đơn nhóm lớn mỗi ngày. Nhãn dán và túi đơn nhóm theo màu thương hiệu.",
   subtasks: [
    { name: "Bảng giá gói tháng (chủ duyệt)", done: false },
    { name: "Mời 30 văn phòng quanh bếp dùng thử", done: false },
    { name: "Nhãn dán & túi đơn nhóm", done: false }
   ]
  }
 ] : [
  { id: "TSK-01", name: "Setup Hub", phase: "M1", lead: "Tech", budget: "30M", status: "Ready", progress: 100, kpis: "Done", details: "Core setup.", subtasks: [] }
 ];

 useEffect(() => {
  if (!hasGenerated[activePanel]) {
   // có chủ đích: mở panel chưa sinh thì bắt đầu chuỗi hẹn giờ của hiệu ứng sinh nội dung
   // eslint-disable-next-line react-hooks/set-state-in-effect
   setIsGenerating(true);
   setGeneratingStepText(IS_TEA ? '1/3. Trợ lý chiến lược đang bóc tách kết luận phòng họp & ngân sách 14 triệu Chè Đồi Nắng...' : '1/3. Trợ lý chiến lược đang bóc tách kết luận phòng họp & ngân sách 35 triệu Bếp Nhà Mộc...');
   const t1 = setTimeout(() => {
    setGeneratingStepText(IS_TEA ? '2/3. Trợ lý nội dung đang cấu trúc trụ cột nội dung & 3 persona Bác Bình, Chị Hương, Mai...' : '2/3. Trợ lý nội dung đang cấu trúc trụ cột nội dung & 3 persona Minh, Lan, Thảo...');
   }, 800);
   const t2 = setTimeout(() => {
    setGeneratingStepText('3/3. Đang lập ma trận thực thi đa kênh & tối ưu cấu trúc chi phí...');
   }, 1700);
   const timer = setTimeout(() => {
    setIsGenerating(false);
    setHasGenerated(prev => ({...prev, [activePanel]: true}));
   }, 2600); 
   return () => {
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(timer);
   };
  }
 }, [activePanel, hasGenerated]);

 const tabs = [
  { id: 0, title: "Content Matrix", icon: PenSquare, color: "text-pink-400", bg: "bg-pink-500/10", border: "border-pink-500/30" },
  { id: 1, title: "Visual DNA", icon: Palette, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/30" },
  { id: 2, title: "AI Swarm", icon: Network, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
  { id: 3, title: "Action Plan", icon: Activity, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30" }
 ];

 return (
  <div className="w-full min-h-full flex flex-col p-4 md:p-8 max-w-[1600px] mx-auto z-10 relative pb-16">
   {/* ── Header ── */}
   <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
    <div>
     <div className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 mb-3 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
      <Zap className="w-4 h-4 text-blue-400 animate-pulse mr-2" />
      <span className="text-xs font-bold text-blue-400 tracking-widest uppercase">Multi-Agent AI Engine</span>
     </div>
     <h2 className="text-3xl md:text-5xl font-black text-foreground tracking-tight">
      Tactical Execution Hub
     </h2>
     <p className="text-linear-text-muted mt-2 font-medium text-sm md:text-base max-w-2xl">
      {language === 'vi' ? 'Kế hoạch chiến thuật chi tiết được xây dựng tự động bởi tổ hợp AI (AI Swarm) dựa trên kết quả Debate và Brand DNA.' : 'Detailed tactical roadmap autonomously generated by the AI Swarm based on debate consensus and Brand DNA.'}<br/>
      {businessIntent?.mode === 'idea_first' ? (
       <span className="text-emerald-600 dark:text-emerald-400 font-medium">{language === 'vi' ? `Ngân sách đề xuất: ${formatCurrency(totalBudget)} VNĐ dựa trên ý tưởng và quy mô công ty.` : `Recommended Budget: ${formatCurrency(totalBudget)} VND based on business concept & scale.`}</span>
      ) : (
       <span className="text-blue-600 dark:text-blue-400 font-medium">{language === 'vi' ? `Phân bổ ngân sách: ${formatCurrency(totalBudget)} VNĐ (Căn cứ trên nguồn vốn đã cấp).` : `Budget Allocation: ${formatCurrency(totalBudget)} VND (Allocated from available capital).`}</span>
      )}
     </p>
    </div>
    <div className="flex gap-3 w-full md:w-auto">
     <button 
      onClick={onBack} 
      className="px-5 py-3 rounded-xl border border-linear-border bg-linear-surface hover:bg-linear-surface/80 text-foreground font-bold transition-all shadow-sm flex items-center justify-center"
     >
      <ArrowRight className="w-4 h-4 mr-2 rotate-180" /> {language === 'vi' ? 'Quay lại' : 'Back'}
     </button>
     <button 
      onClick={onNext} 
      className="group relative px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold transition-all shadow-lg shadow-cyan-500/20 overflow-hidden flex-1 md:flex-none flex items-center justify-center"
     >
      <span className="relative z-10 flex items-center">
       {language === 'vi' ? 'Chuyển sang Lịch Trình (Gantt)' : 'Proceed to Schedule (Gantt)'} <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </span>
     </button>
    </div>
   </div>

   {/* ── Tabs Navigation ── */}
   <div className="flex space-x-2 md:space-x-4 mb-6 overflow-x-auto no-scrollbar pb-2">
    {tabs.map((tab) => {
     const isActive = activePanel === tab.id;
     return (
      <button
       key={tab.id}
       onClick={() => setActivePanel(tab.id)}
       className={`
        flex items-center px-6 py-3.5 rounded-2xl transition-all duration-300 whitespace-nowrap shrink-0 border
        ${isActive ? `bg-linear-surface/80 ${tab.border} shadow-xl scale-105` : 'bg-linear-surface/30 border-transparent hover:bg-linear-surface/50 opacity-70 hover:opacity-100'}
       `}
      >
       <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 ${isActive ? tab.bg : 'bg-slate-100 dark:bg-slate-800/50'}`}>
        <tab.icon className={`w-5 h-5 ${isActive ? tab.color : 'text-slate-600 dark:text-slate-400'}`} />
       </div>
       <span className={`font-black text-sm uppercase tracking-wide ${isActive ? 'text-foreground' : 'text-slate-600 dark:text-slate-400 font-bold'}`}>{tab.title}</span>
      </button>
     );
    })}
   </div>

   {/* ── Dynamic Content Area ── */}
   <div className="bg-linear-surface/40 backdrop-blur-md rounded-3xl p-6 md:p-10 relative flex flex-col border border-linear-border/30 shadow-2xl min-h-[600px]">
    <AnimatePresence mode="wait">
     
     {/* ════════ TAB 0: CONTENT MATRIX ════════ */}
     {activePanel === 0 && (
      <motion.div key="p0" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="h-full flex flex-col relative gap-8">
       <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-foreground flex items-center">
         <Sparkles className="w-6 h-6 mr-3 text-pink-400" />
         Ma Trận Nội Dung (Content Matrix)
        </h3>
        <div className="flex items-center text-pink-400/80 text-xs font-bold tracking-widest uppercase bg-pink-500/10 px-3 py-1.5 rounded-lg border border-pink-500/20">
         <PenSquare className="w-3 h-3 mr-2" /> Content Strategist Active
        </div>
       </div>
       
       {isGenerating ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20">
         <RefreshCw className="w-10 h-10 text-pink-500 animate-spin mb-4" />
         <p className="text-pink-400 font-bold tracking-widest uppercase text-sm animate-pulse">{generatingStepText}</p>
        </div>
       ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-6">
         {contentMock.pillars.map((pillar, i) => (
          <div key={i} className="group bg-background/40 border border-linear-border rounded-3xl overflow-hidden hover:border-pink-500/40 transition-all duration-500 shadow-lg hover:shadow-pink-500/10 flex flex-col relative">
           {/* Gradient Header */}
           <div className="h-2 w-full bg-gradient-to-r from-pink-500/40 to-purple-500/40 group-hover:from-pink-500 group-hover:to-purple-500 transition-colors"></div>
           
           <div className="p-6 flex flex-col flex-1">
            <div className="flex items-start justify-between mb-4">
             <div className="w-10 h-10 bg-pink-500/10 rounded-xl flex items-center justify-center border border-pink-500/20 text-pink-400">
              <Type className="w-5 h-5" />
             </div>
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 bg-slate-800/50 px-2 py-1 rounded">Pillar {i+1}</span>
            </div>
            
            <h4 className="text-lg font-black text-foreground mb-3 leading-tight">{pillar.title}</h4>
            
            <div className="bg-slate-100/90 dark:bg-slate-800/30 p-3 rounded-lg border border-slate-200 dark:border-slate-700/50 mb-4">
             <p className="text-[13px] text-slate-800 dark:text-slate-300 font-medium leading-relaxed"><strong className="text-pink-600 dark:text-pink-400">Angle:</strong> {pillar.angle}</p>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
             <div className="w-full text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-1">Tone & Voice</div>
             <span className="px-2 py-1 bg-pink-500/10 text-pink-700 dark:text-pink-300 text-[11px] font-bold rounded-md border border-pink-300 dark:border-pink-500/20">{pillar.tone}</span>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-linear-border/50 flex-1">
             <div>
              <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2">Định dạng (Formats)</div>
              <div className="flex flex-wrap gap-1.5">
               {pillar.formats.map(tag => (
                <span key={tag} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 text-[10px] font-bold rounded-md border border-slate-300 dark:border-slate-700">{tag}</span>
               ))}
              </div>
             </div>
             <div>
              <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2">Kênh phân phối (Channels)</div>
              <div className="flex flex-wrap gap-1.5">
               {pillar.channels.map(tag => (
                <span key={tag} className="px-2 py-1 bg-purple-500/10 text-purple-700 dark:text-purple-300 text-[10px] font-bold rounded-md border border-purple-300 dark:border-purple-500/20">{tag}</span>
               ))}
              </div>
             </div>
            </div>

            {/* Copywriting Example - Hover to reveal or always visible at bottom */}
            <div className="mt-6 bg-gradient-to-br from-pink-500/5 to-purple-500/5 border border-pink-500/10 rounded-xl p-4 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/5 rounded-bl-full"></div>
             <div className="text-[10px] font-black text-pink-400 uppercase tracking-widest mb-2 flex items-center">
              <PenSquare className="w-3 h-3 mr-1.5" /> Demo Copywriting
             </div>
             <p className="text-[13px] text-slate-800 dark:text-slate-300 font-medium italic leading-relaxed">&quot;{pillar.example}&quot;</p>
            </div>
           </div>
          </div>
         ))}
        </div>
       )}
      </motion.div>
     )}

     {/* ════════ TAB 1: VISUAL DNA ════════ */}
     {activePanel === 1 && (
      <motion.div key="p1" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="h-full flex flex-col relative gap-8">
       <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-foreground flex items-center">
         <Palette className="w-6 h-6 mr-3 text-purple-400" /> Bộ nhận diện Cốt lõi (Visual DNA)
        </h3>
        <div className="flex items-center text-purple-400/80 text-xs font-bold tracking-widest uppercase bg-purple-500/10 px-3 py-1.5 rounded-lg border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
         <Palette className="w-3 h-3 mr-2" /> Creative Director Active
        </div>
       </div>

       {isGenerating ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20">
         <RefreshCw className="w-10 h-10 text-purple-500 animate-spin mb-4" />
         <p className="text-purple-400 font-bold tracking-widest uppercase text-sm animate-pulse">{generatingStepText}</p>
        </div>
       ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         {/* Left: Colors & Typography */}
         <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-background/40 backdrop-blur-md border border-linear-border/50 rounded-3xl p-7 shadow-xl hover:border-purple-500/30 transition-all duration-300 relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center">
            <Palette className="w-3.5 h-3.5 mr-2 text-purple-400" /> Color Palette
           </h4>
           <div className="space-y-5 relative z-10">
            {designMock.colors.map(c => (
             <div key={c.hex} className="flex items-center gap-5 group/color">
              <div className="w-16 h-16 rounded-2xl shadow-inner border border-white/10 shrink-0 transform group-hover/color:scale-110 transition-transform duration-300 relative" style={{backgroundColor: c.hex}}>
               <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/color:opacity-100 transition-opacity rounded-2xl"></div>
              </div>
              <div>
               <div className="font-black text-foreground text-base mb-1">{c.name}</div>
               <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
                <span className="bg-slate-800/80 px-2 py-0.5 rounded text-purple-300">{c.hex}</span>
                <span>{c.usage}</span>
               </div>
              </div>
             </div>
            ))}
           </div>
          </div>

          <div className="bg-background/40 backdrop-blur-md border border-linear-border/50 rounded-3xl p-7 shadow-xl hover:border-purple-500/30 transition-all duration-300 relative overflow-hidden">
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center">
            <Type className="w-3.5 h-3.5 mr-2 text-purple-400" /> Typography
           </h4>
           <div className="space-y-6 relative z-10">
            <div>
             <div className="text-[10px] text-purple-400 uppercase tracking-widest font-black mb-2">Heading Font</div>
             <div className="text-base text-foreground font-medium bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">{designMock.typography.heading}</div>
            </div>
            <div>
             <div className="text-[10px] text-purple-400 uppercase tracking-widest font-black mb-2">Body Font</div>
             <div className="text-base text-foreground font-medium bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">{designMock.typography.body}</div>
            </div>
           </div>
          </div>
         </div>

         {/* Right: Moodboard & Rules */}
         <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-background/40 backdrop-blur-md border border-linear-border/50 rounded-3xl p-7 shadow-xl h-full flex flex-col hover:border-purple-500/30 transition-all duration-300">
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center">
            <Box className="w-3.5 h-3.5 mr-2 text-purple-400" /> Art Direction & Photography
           </h4>
           <div className="w-full aspect-video rounded-2xl overflow-hidden mb-8 relative group border border-slate-700 shadow-2xl">
            {isBepNhaMoc ? (
             <img src={DEMO_ASSETS.banner} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="Moodboard" />
            ) : (
             <div className="w-full h-full bg-slate-800 flex items-center justify-center text-slate-500 font-mono text-sm">Waiting for generation...</div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex items-end p-6">
             <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
              <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-widest rounded mb-3 inline-block border border-purple-500/30 backdrop-blur-md">Concept</span>
              <h5 className="text-white font-black text-xl tracking-wide">Ánh sáng cửa sổ buổi sáng</h5>
              <p className="text-slate-300 text-sm mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">{IS_TEA ? 'Đồi chè buổi sớm, sương mỏng, ánh vàng nước chè — tông ấm, không filter nặng.' : 'Suất cơm đủ món trên nền gỗ, ánh sáng tự nhiên, chỉ tăng nhẹ độ ấm.'}</p>
             </div>
            </div>
           </div>
           
           <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center">
            <CheckSquare className="w-3.5 h-3.5 mr-2 text-purple-400" /> Creative Guidelines
           </h4>
           <ul className="space-y-3 flex-1">
            {designMock.guidelines.map((rule, i) => (
             <li key={i} className="flex items-start gap-4 text-[14px] text-slate-800 dark:text-slate-300 font-medium bg-white/80 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors">
              <div className="w-6 h-6 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
               <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <span className="leading-relaxed">{rule}</span>
             </li>
            ))}
           </ul>
          </div>
         </div>
        </div>
       )}
      </motion.div>
     )}

     {/* ════════ TAB 2: AGENT SWARM ════════ */}
     {activePanel === 2 && (
      <motion.div key="p2" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="flex flex-col relative gap-8">
       <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-foreground flex items-center">
         <Network className="w-6 h-6 mr-3 text-blue-400" /> Biệt Đội AI Triển Khai (AI Trợ lý AI Swarm)
        </h3>
        <div className="flex items-center text-blue-400/80 text-xs font-bold tracking-widest uppercase bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
         <Network className="w-3 h-3 mr-2" /> System Orchestrator Active
        </div>
       </div>

       {isGenerating ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20">
         <RefreshCw className="w-10 h-10 text-blue-500 animate-spin mb-4" />
         <p className="text-blue-400 font-bold tracking-widest uppercase text-sm animate-pulse">{generatingStepText}</p>
        </div>
       ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         {agentsMock.map((agent, i) => {
          const colorName = agent.avatar.replace('bg-', '');
          return (
           <div 
            key={i} 
            className={`bg-background/40 backdrop-blur-md border border-linear-border/50 rounded-3xl p-6 flex flex-col md:flex-row gap-6 hover:border-${colorName}/40 transition-all duration-300 shadow-xl hover:shadow-${colorName}/10 cursor-pointer group relative overflow-hidden`}
            onClick={() => window.location.href = `/agent-builder`}
           >
            {/* Interactive Glow */}
            <div className={`absolute -top-20 -right-20 w-40 h-40 bg-${colorName}/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 bg-${colorName}/10 border border-${colorName}/30 shadow-inner group-hover:scale-110 transition-transform duration-300 relative`}>
             <Bot className={`w-8 h-8 text-${colorName}`} />
             <div className={`absolute inset-0 rounded-2xl bg-${colorName}/20 opacity-0 group-hover:opacity-100 animate-pulse`}></div>
            </div>

            <div className="flex-1 flex flex-col justify-center">
             <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-black text-foreground group-hover:text-white transition-colors">{agent.role}</h4>
              <span className="px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center shrink-0">
               <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse shadow-[0_0_5px_rgba(16,185,129,0.5)]" /> {agent.status}
              </span>
             </div>
             
             <p className="text-[13px] text-slate-400 leading-relaxed mb-4">{agent.description}</p>
             
             <div className="flex items-center justify-between mt-auto">
              <div className="flex gap-2">
               <span className="w-6 h-1 rounded-full bg-slate-700/50"></span>
               <span className="w-2 h-1 rounded-full bg-slate-700/50"></span>
               <span className="w-2 h-1 rounded-full bg-slate-700/50"></span>
              </div>
              <div className={`text-[10px] text-${colorName} font-black uppercase tracking-widest flex items-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0`}>
               Config <ArrowRight className="w-3 h-3 ml-1.5" />
              </div>
             </div>
            </div>
           </div>
          );
         })}
        </div>
       )}
      </motion.div>
     )}

     {/* ════════ TAB 3: ACTION PLAN ════════ */}
     {activePanel === 3 && (
      <motion.div key="p3" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} className="flex flex-col relative gap-6">
       <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-foreground flex items-center">
         <Activity className="w-6 h-6 mr-3 text-emerald-400" /> Kế Hoạch Triển Khai (Action Plan)
        </h3>
        <div className="flex items-center text-emerald-400/80 text-xs font-bold tracking-widest uppercase bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
         <AlignLeft className="w-3 h-3 mr-2" /> Task Engine Active
        </div>
       </div>

       {isGenerating ? (
        <div className="flex-1 flex flex-col items-center justify-center py-20">
         <RefreshCw className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
         <p className="text-emerald-400 font-bold tracking-widest uppercase text-sm animate-pulse">{generatingStepText}</p>
        </div>
       ) : (
        <div className="flex-1 pr-2 space-y-6">
         {planMock.map((task, i) => (
          <div key={i} className="bg-background/40 border border-linear-border rounded-3xl p-6 hover:border-emerald-500/40 transition-all duration-300 shadow-lg relative overflow-hidden group">
           
           {/* Background Status Indicator */}
           <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-20 transition-opacity rounded-full
            ${task.status === 'Executing' ? 'bg-emerald-500' : task.status === 'Planning' ? 'bg-amber-500' : 'bg-slate-500'}`}>
           </div>

           <div className="flex flex-col lg:flex-row gap-8 relative z-10">
            {/* Task Info Left */}
            <div className="flex-1">
             <div className="flex items-center gap-3 mb-3">
              <span className="px-2 py-1 bg-slate-800 text-slate-300 text-[10px] font-black tracking-widest rounded-md font-mono border border-slate-700">{task.id}</span>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-md uppercase tracking-widest border border-emerald-500/20 flex items-center">
               <Calendar className="w-3 h-3 mr-1.5" /> {task.phase}
              </span>
              <span className={`px-2 py-1 text-[10px] font-bold rounded-md uppercase tracking-wider flex items-center
               ${task.status === 'Executing' ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 
                task.status === 'Planning' ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' : 
                'text-slate-400 bg-slate-500/10 border border-slate-500/20'}`}>
               {task.status === 'Executing' && <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />}
               {task.status}
              </span>
             </div>
             
             <h4 className="text-xl font-black text-foreground mb-3 leading-tight">{task.name}</h4>
             <p className="text-[13.5px] text-slate-700 dark:text-slate-400 leading-relaxed mb-6 font-medium">{task.details}</p>
             
             {/* Subtasks */}
             <div className="space-y-3">
              <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest flex items-center">
               <CheckSquare className="w-3.5 h-3.5 mr-1.5" /> Sub-tasks List
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
               {task.subtasks.map((sub, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm">
                 <div className={`w-4 h-4 rounded-full mt-0.5 shrink-0 flex items-center justify-center border ${sub.done ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'border-slate-600 bg-slate-800/50 text-transparent'}`}>
                  {sub.done && <CheckCircle2 className="w-3 h-3" />}
                 </div>
                 <span className={sub.done ? 'text-slate-300' : 'text-slate-500'}>{sub.name}</span>
                </div>
               ))}
              </div>
             </div>
            </div>

            {/* Task Info Right: Metrics & Assignee */}
            <div className="w-full lg:w-[320px] flex flex-col gap-5 shrink-0 bg-slate-50/90 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/50 shadow-sm">
             {/* Progress */}
             <div>
              <div className="flex justify-between items-end mb-2">
               <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">Tiến độ</span>
               <span className="text-sm font-black text-foreground">{task.progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
               <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full relative" style={{ width: `${task.progress}%` }}>
                <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
               </div>
              </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
              <div>
               <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-1.5">Assignee (PIC)</div>
               <div className="flex items-center text-sm font-bold text-cyan-800 dark:text-cyan-400 bg-cyan-100 dark:bg-cyan-500/10 px-2.5 py-1.5 rounded-lg border border-cyan-300 dark:border-cyan-500/20 w-max font-bold">
                <Bot className="w-4 h-4 mr-2" /> {task.lead}
               </div>
              </div>
              <div>
               <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-1.5">Ngân sách</div>
               <div className="text-sm font-black text-foreground bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 w-max">
                {task.budget}
               </div>
              </div>
             </div>

             <div>
              <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-2 flex items-center">
               <Target className="w-3 h-3 mr-1.5 text-amber-500" /> KPI Cam Kết
              </div>
              <div className="text-[13px] font-bold text-amber-800 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/10 px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-500/20 leading-relaxed">
               {task.kpis}
              </div>
             </div>
            </div>

           </div>
          </div>
         ))}
        </div>
       )}
      </motion.div>
     )}

    </AnimatePresence>
   </div>
  </div>
 );
}
