"use client";

import { IS_TEA } from '@/lib/siteVariant';
import React from 'react';
import Link from 'next/link';
import { useMounted } from '@/hooks/useMounted';
import { motion } from 'framer-motion';
import { Activity, Target, Zap, TrendingUp, BarChart3, Bot, DollarSign, ArrowUpRight, ShieldCheck, Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import ActivePlansCard from '@/components/dashboard/ActivePlansCard';
import BrandAssetsCard from '@/components/dashboard/BrandAssetsCard';
import FinancialRiskAlert from '@/components/dashboard/FinancialRiskAlert';
import SampleBadge from '@/components/shared/SampleBadge';

export default function DashboardPage() {
 const { t, language } = useLanguage();
 const mounted = useMounted();

 const stats = IS_TEA ? [
  { label: "Ngân sách Còn lại", value: "8,200,000đ", trend: "Đã chi 5,8 / 14 triệu · tuần 3/6", icon: DollarSign, color: "text-emerald-400" },
  { label: "Doanh thu Tháng", value: "232 triệu", trend: "Trong khoảng 180–260 triệu của hồ sơ", icon: TrendingUp, color: "text-blue-400" },
  { label: "Chiến dịch Đang chạy", value: "3", trend: "Tem QR · Một mẻ chè · Ads HN–HP–BN", icon: Target, color: "text-purple-400" },
  { label: "Khách mua lại 60 ngày", value: "23%", trend: "Từ 18%, mục tiêu 30% sau 6 tuần", icon: Bot, color: "text-cyan-400" },
 ] : [
  { label: "Ngân sách Còn lại", value: "20,400,000đ", trend: "Đã chi 14,6 / 35 triệu · tuần 3/6", icon: DollarSign, color: "text-emerald-400" },
  { label: "Doanh thu Tháng", value: "685 triệu", trend: "Trong khoảng 600–770 triệu của hồ sơ", icon: TrendingUp, color: "text-blue-400" },
  { label: "Chiến dịch Đang chạy", value: "3", trend: "Thẻ QR Zalo · Thực đơn ngày · Ads văn phòng", icon: Target, color: "text-purple-400" },
  { label: "Khách app đặt lại qua Zalo", value: "18%", trend: "Mục tiêu 30% sau 6 tuần", icon: Bot, color: "text-cyan-400" },
 ];

 const agentLogs = IS_TEA ? [
  { agent: "CFO", action: "Giữ FB/Zalo Ads ở 3 triệu: chưa đủ 2 tuần số liệu chi phí/đơn để tăng ngân sách", time: "10 phút trước", color: "text-orange-400" },
  { agent: "CMO", action: "Duyệt bài “Một mẻ chè” lứa thu, hẹn đăng 19h trên Facebook và Zalo OA", time: "45 phút trước", color: "text-blue-400" },
  { agent: "Content", action: "Soạn 14 tin nhắc chè cho khách mua 40–50 ngày trước, mỗi tin một CTA", time: "2 giờ trước", color: "text-pink-400" },
  { agent: "Sales", action: "3 công ty ở Cầu Giấy đã nhận hộp mẫu, đề xuất gọi lại kèm báo giá 30/100 hộp", time: "3 giờ trước", color: "text-emerald-400" },
 ] : [
  { agent: "CFO", action: "Giữ Facebook Ads ở mức 9 triệu: chưa đủ 2 tuần số liệu chi phí/đơn để tăng ngân sách", time: "10 phút trước", color: "text-orange-400" },
  { agent: "CMO", action: "Duyệt thực đơn ngày Thứ 5, hẹn đăng 9h30 trên Facebook và Zalo OA", time: "45 phút trước", color: "text-blue-400" },
  { agent: "Content", action: "Viết xong 5 bài thực đơn tuần theo quy chuẩn: một CTA, không từ phóng đại", time: "2 giờ trước", color: "text-pink-400" },
  { agent: "Sales", action: "Đề xuất gói cơm tháng cho 3 văn phòng ở Hà Đông đã đặt nhóm từ 3 lần", time: "3 giờ trước", color: "text-emerald-400" },
 ];

 if (!mounted) return null;

 return (
  <div className="w-full h-full overflow-y-auto custom-scrollbar relative bg-transparent pb-10">
   {/* ── Background Glow ── */}
   <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
   <div className="absolute top-[20%] right-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

   <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 relative z-10">
    
    {/* ── Header ── */}
    <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
     <div>
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
       <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
       <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{language === 'vi' ? 'Hệ thống hoạt động bình thường' : 'All systems nominal'}</span>
      </div>
      <div className="mb-3"><SampleBadge>{IS_TEA ? "Số liệu mẫu theo kế hoạch Chè Đồi Nắng · chưa nối dữ liệu bán hàng và quảng cáo thật" : "Số liệu mẫu theo kế hoạch Bếp Nhà Mộc · chưa nối dữ liệu bán hàng và quảng cáo thật"}</SampleBadge></div>
      <h1 className="w-fit text-3xl md:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-950 via-slate-800 to-slate-700 dark:from-white dark:to-slate-400 font-heading tracking-tight mb-2">
       {IS_TEA || language !== 'vi' ? 'Command Center' : 'Trung tâm điều hành'}
      </h1>
      <p className="text-slate-600 dark:text-slate-400 font-medium text-sm md:text-base">
       {language === 'vi' ? 'Tổng hợp toàn diện hoạt động kinh doanh, tài sản thương hiệu và hiệu suất Hệ thống AI.' : 'Comprehensive overview of business operations, brand assets, and AI Agent performance.'}
      </p>
     </div>
     <div className="flex flex-wrap gap-3">
      <Link href="/planning/d0-report" className="glassbox-card !px-5 !py-2.5 flex items-center gap-2 hover:bg-white/5 transition-colors group">
       <BarChart3 className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors" />
       <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{language === 'vi' ? 'Xuất Báo Cáo' : 'Export Report'}</span>
      </Link>
      <Link href="/workspace" className="glassbox-card !px-5 !py-2.5 flex items-center gap-2 hover:bg-white/5 transition-colors group bg-blue-600/20 border-blue-500/30">
       <Zap className="w-4 h-4 text-cyan-600 dark:text-cyan-400 group-hover:scale-110 transition-transform" />
       <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{language === 'vi' ? 'Tạo Chiến dịch Mới' : 'Create Campaign'}</span>
      </Link>
     </div>
    </div>

    {/* ── High-Level Aggregation Grid ── */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
     {stats.map((stat, idx) => {
      const Icon = stat.icon;
      return (
       <motion.div 
        key={idx}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: idx * 0.1 }}
        className="glassbox-card !p-5 flex flex-col justify-between group hover:border-slate-500/40 transition-colors relative overflow-hidden"
       >
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-transparent to-${stat.color.split('-')[1]}-500/10 rounded-bl-full pointer-events-none`} />
        <div className="flex justify-between items-start mb-6">
         <div className={`p-3 rounded-xl bg-slate-800/80 ${stat.color.replace('text-', 'bg-').replace('400', '500/20')} group-hover:scale-110 transition-transform shadow-lg`}>
          <Icon className={`w-6 h-6 ${stat.color}`} />
         </div>
         <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
        </div>
        <div>
         <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-1 tracking-tight">{stat.value}</h3>
         <p className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest mb-3">{stat.label}</p>
         <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{stat.trend}</span>
         </div>
        </div>
       </motion.div>
      );
     })}
    </div>

    {/* ── Main Dashboard Layout ── */}
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
     
     {/* Left Column: Aggregated Progress & ROI */}
     <div className="xl:col-span-2 flex flex-col gap-6">
      
      {/* ROI & Budget Utilization Panel */}
      <div className="glassbox-card !p-6 flex flex-col md:flex-row gap-8 bg-white/95 dark:bg-gradient-to-br dark:from-slate-900/80 dark:to-slate-800/50 border border-slate-200 dark:border-white/10 shadow-lg">
       <div className="flex-1">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-2">
         <Target className="w-4 h-4 text-purple-400" /> Tiến độ Giải ngân (tuần 3/6)
        </h3>
        
        <div className="space-y-6">
         <div>
          <div className="flex justify-between text-sm mb-2">
           <span className="font-bold text-slate-800 dark:text-slate-200">{IS_TEA ? "Tem QR & thẻ nhắc chè qua Zalo" : "Thẻ QR “Đặt lại qua Zalo”"}</span>
           <span className="text-cyan-400 font-mono">{IS_TEA ? "Đã chi 2,6 / 5 triệu" : "Đã chi 7,2 / 12 triệu"}</span>
          </div>
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex">
           <div className={`h-full bg-cyan-500 ${IS_TEA ? "w-[52%]" : "w-[60%]"}`} />
          </div>
         </div>
         
         <div>
          <div className="flex justify-between text-sm mb-2">
           <span className="font-bold text-slate-800 dark:text-slate-200">{IS_TEA ? "Nhật ký “Một mẻ chè” & 3 dòng chủ lực" : "Thực đơn ngày & 3 món chủ lực"}</span>
           <span className="text-emerald-400 font-mono">{IS_TEA ? "Đã chi 1,2 / 3 triệu" : "Đã chi 3,4 / 7 triệu"}</span>
          </div>
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
           <div className={`h-full bg-emerald-500 ${IS_TEA ? "w-[40%]" : "w-[49%]"}`} />
          </div>
         </div>
         
         <div>
          <div className="flex justify-between text-sm mb-2">
           <span className="font-bold text-slate-800 dark:text-slate-200">{IS_TEA ? "FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh" : "Facebook Ads văn phòng 2km"}</span>
           <span className="text-pink-400 font-mono">{IS_TEA ? "Đã chi 2 / 6 triệu" : "Đã chi 4 / 11 triệu"}</span>
          </div>
          <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
           <div className={`h-full bg-pink-500 ${IS_TEA ? "w-[33%]" : "w-[36%]"}`} />
          </div>
         </div>
        </div>
       </div>

       <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8 flex flex-col justify-center">
         <div className="text-center mb-6">
          <div className="text-4xl font-black text-slate-900 dark:text-white mb-2">{IS_TEA ? "52%" : "~5 triệu"}</div>
          <div className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-widest">{IS_TEA ? "Sản lượng còn bán qua thương lái (giá thấp hơn 20–30%)" : "Hoa hồng app bớt mỗi tháng (ước tính)"}</div>
         </div>
         <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Liên hệ Zalo mới</span>
          <span className="text-sm font-black text-emerald-400">+46</span>
         </div>
       </div>
      </div>

      {/* Trợ lý AI Activity Feed */}
      <div className="glassbox-card !p-0 overflow-hidden flex flex-col border border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.05)]">
       <div className="p-5 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-transparent to-cyan-500/10">
        <h3 className="font-bold text-slate-900 dark:text-slate-200 flex items-center gap-2">
         <Activity className="w-4 h-4 text-cyan-400" /> Luồng thực thi AI Multi-Trợ lý AI (Live)
        </h3>
        <span className="text-xs font-mono text-cyan-400/80 flex items-center gap-2 bg-cyan-500/10 px-3 py-1 rounded-full">
         <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" /> Đang giám sát
        </span>
       </div>
       <div className="p-6 flex-1 flex flex-col gap-6 bg-slate-50/90 dark:bg-black/40 border-t border-slate-200 dark:border-white/5">
        {agentLogs.map((log, i) => (
         <motion.div 
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }}
          key={i} className="flex gap-5 group"
         >
          <div className="flex flex-col items-center">
           <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${log.color.replace('text-', 'bg-').replace('400', '500/20')} border border-white/10 shadow-lg`}>
            <Bot className={`w-5 h-5 ${log.color}`} />
           </div>
           {i !== agentLogs.length - 1 && <div className="w-px h-full bg-white/10 my-2" />}
          </div>
          <div className="pb-4">
           <div className="flex items-center gap-3 mb-1.5">
            <span className={`text-xs font-black uppercase tracking-widest ${log.color}`}>{log.agent} Trợ lý AI</span>
            <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {log.time}</span>
           </div>
           <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{log.action}</p>
          </div>
         </motion.div>
        ))}
       </div>
      </div>

     </div>

     {/* Right Column: Risk Alerts & Approvals */}
     <div className="flex flex-col gap-6">
      <FinancialRiskAlert />
      
      <div className="glassbox-card !p-6 flex-1 bg-white/95 dark:bg-gradient-to-b dark:from-blue-900/40 dark:to-slate-900/60 border border-slate-200 dark:border-blue-500/30 shadow-lg shadow-[0_0_40px_rgba(59,130,246,0.1)] relative overflow-hidden group hover:border-blue-500/50 transition-colors">
       <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-[50px]" />
       
       <h3 className="text-sm font-bold text-slate-900 dark:text-slate-200 mb-6 flex items-center gap-2 uppercase tracking-widest">
        <ShieldCheck className="w-4 h-4 text-blue-400" /> Cần Phê Duyệt Khẩn Cấp
       </h3>
       
       <div className="flex flex-col gap-4">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-black/60 transition-colors">
         <div className="flex justify-between items-start mb-2">
          <p className="text-sm font-bold text-slate-900 dark:text-white">{IS_TEA ? "Hộp quà Tết in logo · đợt 2" : "Gói cơm văn phòng theo tháng"}</p>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400">High Priority</span>
         </div>
         <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">{IS_TEA ? "Trợ lý bán hàng đề xuất gửi thêm 15 hộp mẫu cho công ty ở Thanh Xuân, dùng 2,5 triệu còn lại của gói 1 (trong trần 14 triệu)." : "Trợ lý bán hàng đề xuất mở gói cơm tháng cho 3 văn phòng ở Hà Đông đã đặt nhóm từ 3 lần, dùng 5 triệu còn lại của đợt 1 (trong trần 35 triệu)."}</p>
         <div className="flex justify-between items-center text-xs">
           <span className="text-slate-600 dark:text-slate-500">Ngân sách mới:</span>
           <span className="font-bold text-blue-400">{IS_TEA ? '2,500,000đ' : '5,000,000đ'}</span>
         </div>
        </div>

        <div className="flex gap-3 mt-2">
         <button className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg shadow-blue-500/20 transition-transform hover:-translate-y-0.5">
          Phê duyệt
         </button>
         <button className="flex-1 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 text-sm font-bold transition-colors border border-slate-200 dark:border-transparent">
          Từ chối
         </button>
        </div>
       </div>
      </div>
      
      {/* Quick Assets Link */}
      <div className="glassbox-card !p-5 flex justify-between items-center group cursor-pointer hover:bg-white/5 transition-colors border-white/5 hover:border-white/20">
       <div className="flex items-center gap-4">
         <div className="p-2 rounded-lg bg-pink-500/10">
          <Target className="w-5 h-5 text-pink-400" />
         </div>
         <div>
          <h4 className="text-sm font-bold text-slate-200">Brand Assets Hub</h4>
          <p className="text-xs text-slate-500">Truy cập 24 tài nguyên đã sinh</p>
         </div>
       </div>
       <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
      </div>

     </div>
    </div>

    {/* ── Active Plans Detailed View ── */}
    <div className="mt-8">
     <ActivePlansCard />
    </div>

   </div>
  </div>
 );
}
