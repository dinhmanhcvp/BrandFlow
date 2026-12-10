"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, DollarSign, Lightbulb, ChevronRight, ArrowLeft, Send } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFormStore } from '@/store/useFormStore';
import { IS_TEA } from '@/lib/siteVariant';
import { DEMO_BRAND_NAME } from '@/mocks/bepNhaMocProfile';

export default function Screen4_ObjectiveSetting({ onBack, onGoToWorkspace }: { onBack: () => void, onGoToWorkspace: () => void }) {
 const { t, language } = useLanguage();
 const { wizardAnswers, brandDNA, setWizardAnswer } = useFormStore();
 const isBepNhaMoc = brandDNA?.brand_name?.includes(DEMO_BRAND_NAME) || wizardAnswers?.company_name?.includes(DEMO_BRAND_NAME);
 
 const [objectives, setObjectives] = useState(isBepNhaMoc ? IS_TEA ? (language === 'vi' ? "Thương hiệu: Chè Đồi Nắng\nHộ làm chè ba đời ở Tân Cương, doanh thu 180–260 triệu/tháng, 52% sản lượng bán qua thương lái. Cần kế hoạch để khách quen nhớ tên nhà chè, mua lại qua Zalo và đặt quà Tết doanh nghiệp, trong ngân sách 6–10 triệu/tháng." : "Brand: Chè Đồi Nắng\nThree-generation tea household in Tan Cuong, 180–260M VND/month revenue, 52% of output sold via middlemen. Need a plan so regulars remember the family name, reorder via Zalo and order corporate Tet gifts, within 6–10M VND/month.") : (language === 'vi' ? "Thương hiệu: Bếp Nhà Mộc\nQuán cơm gia đình ở Cầu Giấy và Hà Đông, doanh thu 600–770 triệu/tháng, một nửa qua app giao đồ ăn. Cần kế hoạch kéo khách về đặt trực tiếp qua Zalo, xây 3 món chủ lực và lịch đăng thực đơn mỗi ngày, trong ngân sách 15–25 triệu/tháng." : "Brand: Bếp Nhà Mộc\nFamily rice restaurant in Cau Giay and Ha Dong, 600–770M VND/month revenue, half via delivery apps. Need a plan to move guests to direct Zalo orders, build 3 signature dishes and a daily menu post, within 15–25M VND/month.") : "");
 const [budget, setBudget] = useState(isBepNhaMoc ? (IS_TEA ? "14,000,000" : "35,000,000") : "50,000,000");

 const handleContinue = () => {
  // Save to store
  setWizardAnswer('campaign_objectives', objectives);
  // Budget is stored as a number/string in wizardAnswers
  setWizardAnswer('budget', budget);
  
  // Proceed to workspace
  onGoToWorkspace();
 };

 // Format currency while typing
 const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const rawValue = e.target.value.replace(/\D/g, '');
  if (rawValue) {
   setBudget(new Intl.NumberFormat('vi-VN').format(parseInt(rawValue)));
  } else {
   setBudget('');
  }
 };

 return (
  <div className="w-full h-full p-4 md:p-8 overflow-y-auto custom-scrollbar flex items-center justify-center relative">
   <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="max-w-4xl w-full bg-linear-surface/80 backdrop-blur-xl border border-linear-border rounded-2xl shadow-2xl p-6 md:p-10 relative overflow-hidden"
   >
    {/* Background glow */}
    <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />

    <div className="flex items-center justify-between mb-8 relative z-10">
     <div>
      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 flex items-center">
       <Target className="w-8 h-8 text-blue-500 mr-3" />
       {language === 'vi' ? 'Thiết lập Mục tiêu & Ngân sách' : 'Objective & Budget Setting'}
      </h2>
      <p className="text-linear-text-muted">
       {language === 'vi' 
        ? 'Xác định rõ mong muốn của bạn để các Giám đốc ảo (AI Agents) có cơ sở lập chiến lược chính xác nhất.' 
        : 'Define your requirements so our AI Agents can formulate the most accurate strategy.'}
      </p>
     </div>
     <button onClick={onBack} className="p-2 rounded-full hover:bg-linear-surface/80 transition-colors text-linear-text-muted">
      <ArrowLeft className="w-6 h-6" />
     </button>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
     
     {/* Left Column: Form Inputs */}
     <div className="lg:col-span-2 space-y-6">
      
      <div className="space-y-3">
       <label className="text-sm font-semibold text-foreground flex items-center">
        <Target className="w-4 h-4 mr-2 text-cyan-500" />
        {language === 'vi' ? 'Yêu cầu & Mục tiêu Chiến dịch' : 'Campaign Objectives & Requirements'}
       </label>
       <textarea 
        value={objectives}
        onChange={(e) => setObjectives(e.target.value)}
        placeholder={language === 'vi' ? 'VD: Tôi muốn thu hút thêm khách hàng Gen Z đến quán vào buổi tối, tăng 30% doanh thu...' : 'Ex: I want to attract more Gen Z customers...'}
        className="w-full h-40 bg-background/50 border border-linear-border rounded-xl p-4 text-sm md:text-base text-foreground focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all resize-none"
       />
      </div>

      <div className="space-y-3">
       <label className="text-sm font-semibold text-foreground flex items-center">
        <DollarSign className="w-4 h-4 mr-2 text-emerald-500" />
        {language === 'vi' ? 'Ngân sách Dự kiến (VND)' : 'Estimated Budget (VND)'}
       </label>
       <div className="relative">
        <input 
         type="text"
         value={budget}
         onChange={handleBudgetChange}
         placeholder="50,000,000"
         className="w-full bg-background/50 border border-linear-border rounded-xl py-4 pl-12 pr-4 text-lg font-bold text-foreground focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all"
        />
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
         <span className="text-linear-text-muted font-bold">₫</span>
        </div>
       </div>
      </div>

     </div>

     {/* Right Column: AI Recommendations */}
     <div className="lg:col-span-1">
      <div className="h-full bg-gradient-to-br from-blue-900/40 to-slate-900/80 border border-blue-500/30 rounded-xl p-5 relative overflow-hidden shadow-inner flex flex-col">
       <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Lightbulb className="w-24 h-24 text-amber-400" />
       </div>
       
       <h3 className="text-xs font-bold text-amber-400 uppercase tracking-widest mb-4 flex items-center relative z-10">
        <Lightbulb className="w-4 h-4 mr-2" />
        {language === 'vi' ? 'AI CMO Đề xuất' : 'AI CMO Recommendations'}
       </h3>
       
       <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4 relative z-10">
        {isBepNhaMoc ? (
         <>
          {/* Package 1: The Master Plan */}
          <div className="p-4 bg-slate-900/60 border border-emerald-500/30 hover:border-emerald-500/80 rounded-xl transition-all group">
           <div className="flex justify-between items-start mb-2">
            <h4 className="text-[11px] text-emerald-400 font-bold uppercase tracking-wider">{language === "vi" ? (IS_TEA ? "Gói 1: Tem QR & khách quen Zalo" : "Gói 1: Zalo O2O & Cơm văn phòng") : (IS_TEA ? "Package 1: QR tags & Zalo regulars" : "Package 1: Zalo O2O & Office Lunch")}</h4>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">{IS_TEA ? "14M VNĐ / 6 tuần" : "35M VNĐ / 6 tuần"}</span>
           </div>
           <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {language === "vi" ? (IS_TEA ? "Tem QR ghi lứa hái và ngày sao, thẻ nhắc chè, 12 bài \"Một mẻ chè\", FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh, 30 hộp quà mẫu. Mục tiêu: mua lại 60 ngày 30%, 300 khách Zalo mới." : "Thẻ QR trong mọi đơn app để kéo khách về Zalo, 3 món chủ lực, gói cơm văn phòng theo tháng cho nhóm 5+ người. Mục tiêu: 30% khách app đặt lại qua Zalo, +15% đơn trưa.") : (IS_TEA ? "QR tags with harvest and roasting dates, reorder cards, 12 \"One batch\" posts, FB/Zalo ads in Hanoi – Hai Phong – Bac Ninh, 30 sample boxes. Target: 30% 60-day repurchase, 300 new Zalo contacts." : "QR card in every app order to move guests to Zalo, 3 signature dishes, monthly office-lunch plan for groups of 5+. Target: 30% of app guests reorder via Zalo, +15% lunch orders.")}
           </p>
           <button 
            onClick={() => {
             setObjectives(language === 'vi' ? (IS_TEA ? "Bớt phụ thuộc thương lái: tem QR truy xuất trên mọi túi chè, nhắc khách quen mua lại qua Zalo, ảnh và video đồi chè – lò sao, gửi hộp quà mẫu cho 30 công ty. Mục tiêu: khách mua lại 60 ngày 18% → 30%. Ngân sách trong trần 6–10 triệu/tháng." : "Giảm phụ thuộc app giao đồ ăn: kéo 30% khách app sang đặt trực tiếp qua Zalo, ra gói cơm văn phòng theo tháng và 3 món chủ lực, tăng 15% đơn trưa ngày thường. Ngân sách trong trần 15–25 triệu/tháng.") : (IS_TEA ? "Rely less on middlemen: QR traceability tags on every tea bag, Zalo reorder reminders for regulars, real photos/videos of the hills and roasting pans, sample gift boxes for 30 companies. Target: 60-day repurchase 18% → 30%. Budget within the 6–10M/month ceiling." : "Cut delivery-app dependence: move 30% of app guests to direct Zalo orders, launch a monthly office-lunch plan and 3 signature dishes, +15% weekday lunch orders. Budget within the 15–25M/month ceiling."));
             setBudget(IS_TEA ? "14,000,000" : "35,000,000");
            }}
            className="w-full py-1.5 bg-emerald-500/10 hover:bg-emerald-500/30 border border-emerald-500/50 rounded-lg text-[10px] font-bold text-emerald-300 transition-colors"
           >
            {language === 'vi' ? 'Áp dụng Gói này' : 'Apply Package'}
           </button>
          </div>

          {/* Package 2: Retention Focus */}
          <div className="p-4 bg-slate-900/60 border border-blue-500/30 hover:border-blue-500/80 rounded-xl transition-all group">
           <div className="flex justify-between items-start mb-2">
            <h4 className="text-[11px] text-blue-400 font-bold uppercase tracking-wider">{language === "vi" ? (IS_TEA ? "Gói 2: Tết — Quà Tết có tên người làm chè" : "Gói 2: Tết — Bữa cơm cuối năm") : (IS_TEA ? "Package 2: Tet — Gift with the maker's name" : "Package 2: Tet — Year-end Family Meal")}</h4>
            <span className="text-[9px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono">{IS_TEA ? "16M VNĐ / 7 tuần" : "22M VNĐ / 7 tuần"}</span>
           </div>
           <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {language === "vi" ? (IS_TEA ? "Kịch bản Tết trong hồ sơ: hộp quà 320k in logo công ty, thẻ kể chuyện ba đời làm chè, Zalo broadcast khách quen. Mục tiêu: 8 công ty đặt, +40% doanh thu hộp quà." : "Kịch bản Tết trong hồ sơ: combo gia đình, tiệc nhỏ văn phòng 8–15 người, Zalo broadcast. Mục tiêu: +20% combo gia đình, 80+ liên hệ Zalo mới, gấp 3 đơn nhóm.") : (IS_TEA ? "The Tet scenario from the profile: 320k gift boxes with company logo, a story card about three generations, Zalo broadcast to regulars. Target: 8 companies, +40% gift-box revenue." : "The Tet scenario from the profile: family combos, office parties for 8–15, Zalo broadcast. Target: +20% family combos, 80+ new Zalo contacts, 3x group orders.")}
           </p>
           <button 
            onClick={() => {
             setObjectives(language === 'vi' ? (IS_TEA ? "Chiến dịch Tết 'Quà Tết có tên người làm chè' (1/11–20/1): 8 công ty đặt hộp quà in logo, +40% doanh thu hộp quà so với Tết trước. Không vượt công suất lò 6 kg/ngày, chốt đơn doanh nghiệp trước 15/12." : "Chiến dịch Tết 'Bữa cơm cuối năm, đừng để bếp nhà lạnh' (25/11–18/01): +20% đơn combo gia đình, 80+ liên hệ Zalo mới, gấp 3 đơn nhóm cuối năm. Tối đa 4 đơn nhóm lớn mỗi ngày, chốt đơn nhóm trước 8/1.") : (IS_TEA ? "Tet campaign 'A Tet gift with the tea maker's name' (1/11–20/1): 8 companies order logo gift boxes, +40% gift-box revenue vs last Tet. Never exceed 6 kg/day roasting capacity; corporate orders closed by 15/12." : "Tet campaign 'Year-end meal, keep the home kitchen warm' (25/11–18/01): +20% family combos, 80+ new Zalo contacts, 3x year-end group orders. Max 4 large group orders a day, group orders confirmed before 8/1."));
             setBudget(IS_TEA ? "16,000,000" : "22,000,000");
            }}
            className="w-full py-1.5 bg-blue-500/10 hover:bg-blue-500/30 border border-blue-500/50 rounded-lg text-[10px] font-bold text-blue-300 transition-colors"
           >
            Áp dụng Gói này (Apply)
           </button>
          </div>
         </>
        ) : (
         <div className="p-4 bg-slate-900/60 border border-amber-500/30 rounded-xl">
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
           {language === "vi" ? "Hệ thống tự động phát hiện quy mô doanh nghiệp SME. Mức ngân sách phù hợp để chạy Pilot (Thử nghiệm) trên Digital là khoảng 50 Triệu VNĐ." : "System auto-detected SME business scale. Recommended pilot digital marketing budget is 50M VND (~$2,000)."}
          </p>
          <button 
           onClick={() => {
            setObjectives(language === 'vi' ? "Tôi muốn chạy thử nghiệm các kênh Digital Marketing (Facebook/Tiktok) để đo lường CPA trước khi scale up." : "I want to run a pilot test on digital channels (Facebook/TikTok) to measure CPA before scaling up.");
            setBudget("50,000,000");
           }}
           className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/30 border border-amber-500/50 rounded-lg text-[10px] font-bold text-amber-300 transition-colors"
          >
           {language === 'vi' ? 'Dùng mẫu Pilot (50M)' : 'Use Pilot Template (50M)'}
          </button>
         </div>
        )}
       </div>
      </div>
     </div>
    </div>

    {/* Bottom CTA */}
    <div className="mt-10 pt-6 border-t border-linear-border flex justify-end">
     <button 
      id='btn-next-phase4-objective' onClick={handleContinue}
      disabled={!objectives || !budget}
      className="group relative px-8 py-4 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:-translate-y-1 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none overflow-hidden"
     >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
      <span className="relative z-10 flex items-center">
       {language === 'vi' ? 'Tiến hành Họp Chiến lược' : 'Start Strategic Meeting'} <Send className="w-5 h-5 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
      </span>
     </button>
    </div>

   </motion.div>
  </div>
 );
}
