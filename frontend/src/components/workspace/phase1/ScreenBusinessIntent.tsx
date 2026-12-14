"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, Lightbulb, ArrowRight, Target, Clock, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useFormStore } from '@/store/useFormStore';
import { BRAND, IS_TEA } from '@/lib/siteVariant';
import { DEMO_BRAND_NAME } from '@/mocks/bepNhaMocProfile';
const PKG1_BUDGET = IS_TEA ? 14_000_000 : 35_000_000;
const PKG2_BUDGET = IS_TEA ? 16_000_000 : 22_000_000;

const TIMELINES = [
 { id: '3_months', label_vi: '3 tháng', label_en: '3 months' },
 { id: '6_months', label_vi: '6 tháng', label_en: '6 months' },
 { id: '12_months', label_vi: '1 năm', label_en: '1 year' },
];

const BUDGET_PRESETS = [
 { value: 50_000_000, label_vi: '50 triệu', label_en: '50M VND' },
 { value: 100_000_000, label_vi: '100 triệu', label_en: '100M VND' },
 { value: 300_000_000, label_vi: '300 triệu', label_en: '300M VND' },
 { value: 500_000_000, label_vi: '500 triệu', label_en: '500M VND' },
 { value: 1_000_000_000, label_vi: '1 tỷ', label_en: '1B VND' },
];

export default function ScreenBusinessIntent({ onNext }: { onNext: () => void }) {
 const { language } = useLanguage();
 const { businessIntent, setBusinessIntent, wizardAnswers, brandDNA } = useFormStore();
 const isBepNhaMoc = brandDNA?.brand_name?.includes(DEMO_BRAND_NAME) || wizardAnswers?.company_name?.includes(DEMO_BRAND_NAME);
 const [mode, setMode] = useState<'budget_first' | 'idea_first' | null>(businessIntent.mode);
 const [budget, setBudget] = useState<number>(businessIntent.budget || 0);
 const [idea, setIdea] = useState(businessIntent.idea || '');
 const [goal, setGoal] = useState(businessIntent.businessGoal || '');
 const [timeline, setTimeline] = useState(businessIntent.timeline || '3_months');
 const [customBudget, setCustomBudget] = useState('');

 const canProceed = mode && goal.trim().length > 10 && (
  mode === 'budget_first' ? budget > 0 : idea.trim().length > 10
 );

 const handleProceed = () => {
  setBusinessIntent({
   mode,
   budget: mode === 'budget_first' ? budget : undefined,
   idea: mode === 'idea_first' ? idea : undefined,
   businessGoal: goal,
   timeline,
  });
  onNext();
 };

 const formatVND = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + ' VNĐ';

 return (
  <div className="w-full h-full overflow-y-auto">
   <div className="flex flex-col items-center p-8 max-w-4xl mx-auto w-full min-h-full">

    {/* Header */}
    <motion.div
     initial={{ opacity: 0, y: -20 }}
     animate={{ opacity: 1, y: 0 }}
     className="text-center mb-10"
    >
     <div className="inline-flex items-center px-4 py-2 rounded-full border border-linear-border bg-linear-surface/50 backdrop-blur-sm mb-4 shadow-sm">
      <Target className="w-4 h-4 text-cyan-500 mr-2" />
      <span className="text-xs font-semibold text-foreground tracking-wide uppercase">
       {language === 'vi' ? 'Xác định Mục tiêu' : 'Define Your Goal'}
      </span>
     </div>
     <h2 className="text-3xl md:text-4xl font-black text-foreground tracking-tight mb-3">
      {language === 'vi' ? `Bạn cần ${BRAND} ` : `How can ${BRAND} `}
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
       {language === 'vi' ? 'giúp gì?' : 'help you?'}
      </span>
     </h2>
     <p className="text-linear-text-muted max-w-xl mx-auto text-sm">
      {language === 'vi'
       ? 'Cho hệ thống biết bạn đang ở tình huống nào để AI đưa ra chiến lược phù hợp nhất.'
       : 'Tell us your situation so our AI can deliver the most relevant strategy.'}
     </p>
    </motion.div>

    {/* Mode Selection */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full mb-8">
     {/* Budget-first */}
     <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      id="mode-budget-first"
      onClick={() => setMode('budget_first')}
      className={`relative group flex flex-col p-7 rounded-2xl cursor-pointer transition-all duration-300 border backdrop-blur-xl overflow-hidden ${
       mode === 'budget_first'
        ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.15)]'
        : 'bg-linear-surface hover:bg-linear-surface/80 border-linear-border hover:border-emerald-500/30'
      }`}
     >
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-colors ${
       mode === 'budget_first'
        ? 'bg-emerald-500/20 border border-emerald-500/40'
        : 'bg-linear-surface/60 border border-linear-border'
      }`}>
       <Wallet className={`w-7 h-7 ${mode === 'budget_first' ? 'text-emerald-700 dark:text-emerald-400' : 'text-linear-text-muted'}`} />
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">
       {language === 'vi' ? 'Tôi có Ngân sách' : 'I Have a Budget'}
      </h3>
      <p className="text-xs text-linear-text-muted leading-relaxed">
       {language === 'vi'
        ? '"Tôi có một khoản ngân sách cụ thể, hãy cho tôi biết cần triển khai những gì để đạt hiệu quả tối đa."'
        : '"I have a specific budget — tell me what to do to maximize results."'}
      </p>
      {mode === 'budget_first' && (
       <div className="absolute top-5 right-5">
        <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
         <ChevronRight className="w-4 h-4 text-white" />
        </div>
       </div>
      )}
     </motion.div>

     {/* Idea-first */}
     <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      onClick={() => setMode('idea_first')}
      className={`relative group flex flex-col p-7 rounded-2xl cursor-pointer transition-all duration-300 border backdrop-blur-xl overflow-hidden ${
       mode === 'idea_first'
        ? 'bg-violet-50/80 dark:bg-violet-500/10 border-violet-500 shadow-[0_0_25px_rgba(139,92,246,0.15)]'
        : 'bg-linear-surface hover:bg-linear-surface/80 border-linear-border hover:border-violet-500/30'
      }`}
     >
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 transition-colors ${
       mode === 'idea_first'
        ? 'bg-violet-500/20 border border-violet-500/40'
        : 'bg-linear-surface/60 border border-linear-border'
      }`}>
       <Lightbulb className={`w-7 h-7 ${mode === 'idea_first' ? 'text-violet-700 dark:text-violet-400' : 'text-linear-text-muted'}`} />
      </div>
      <h3 className="text-lg font-bold text-foreground mb-2">
       {language === 'vi' ? 'Tôi có Ý tưởng' : 'I Have an Idea'}
      </h3>
      <p className="text-xs text-linear-text-muted leading-relaxed">
       {language === 'vi'
        ? '"Tôi có một ý tưởng kinh doanh hoặc sản phẩm, hãy cho tôi biết cần đầu tư bao nhiêu và lộ trình thực hiện."'
        : '"I have a business idea or product — tell me how much it costs and the roadmap to execute."'}
      </p>
      {mode === 'idea_first' && (
       <div className="absolute top-5 right-5">
        <div className="w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center">
         <ChevronRight className="w-4 h-4 text-white" />
        </div>
       </div>
      )}
     </motion.div>
    </div>

    {/* Dynamic Input Section */}
    <AnimatePresence mode="wait">
     {mode && (
      <motion.div
       key={mode}
       initial={{ opacity: 0, y: 20, height: 0 }}
       animate={{ opacity: 1, y: 0, height: 'auto' }}
       exit={{ opacity: 0, y: -10, height: 0 }}
       className="w-full space-y-6 overflow-hidden"
      >
       <div className="p-6 rounded-2xl bg-linear-surface/60 border border-linear-border backdrop-blur-md space-y-6">

        {/* Budget Input (Budget-first mode) */}
        {mode === 'budget_first' && (
         <div>
          <label className="text-sm font-bold text-foreground flex items-center mb-3">
           <Wallet className="w-4 h-4 mr-2 text-emerald-500" />
           {language === 'vi' ? 'Ngân sách Marketing (VNĐ)' : 'Marketing Budget (VND)'}
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
           {BUDGET_PRESETS.map((p) => (
            <button
             key={p.value}
             id={`btn-budget-${p.value}`}
             onClick={() => { setBudget(p.value); setCustomBudget(''); }}
             className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              budget === p.value
               ? 'bg-emerald-100 dark:bg-emerald-500/20 border-2 border-emerald-600 dark:border-emerald-400 text-emerald-950 dark:text-emerald-300 font-bold shadow-sm'
               : 'bg-white dark:bg-linear-surface border border-slate-200 dark:border-linear-border text-slate-700 dark:text-linear-text-muted hover:border-emerald-500/40'
             }`}
            >
             {language === "vi" ? p.label_vi : p.label_en}
            </button>
           ))}
          </div>
          <div className="relative">
           <input
            type="text"
            placeholder={language === 'vi' ? 'Hoặc nhập số tiền cụ thể...' : 'Or enter exact amount...'}
            value={customBudget}
            onChange={(e) => {
             const raw = e.target.value.replace(/\D/g, '');
             setCustomBudget(raw ? new Intl.NumberFormat('vi-VN').format(Number(raw)) : '');
             if (raw) setBudget(Number(raw));
            }}
            className="w-full bg-background border border-linear-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-all"
           />
           {budget > 0 && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-emerald-500 font-medium">
             {formatVND(budget)}
            </span>
           )}
          </div>
          
          {/* Bep Nha Moc AI Packages */}
          {isBepNhaMoc && (
           <div className="mt-6 pt-6 border-t border-linear-border/50">
            <div className="flex items-center mb-4">
             <Lightbulb className="w-4 h-4 text-emerald-400 mr-2" />
             <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">{language === "vi" ? (IS_TEA ? "AI CMO Đề xuất riêng cho Chè Đồi Nắng" : "AI CMO Đề xuất riêng cho Bếp Nhà Mộc") : (IS_TEA ? "AI CMO Tailored Recommendations for Chè Đồi Nắng" : "AI CMO Tailored Recommendations for Bếp Nhà Mộc")}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             {/* Package 1 */}
             <div 
              onClick={() => {
               setBudget(PKG1_BUDGET);
               setCustomBudget('');
               setGoal(language === 'vi' ? (IS_TEA ? "Bớt phụ thuộc thương lái: tem QR truy xuất trên mọi túi chè, nhắc khách quen mua lại qua Zalo, ảnh và video đồi chè – lò sao, gửi hộp quà mẫu cho 30 công ty. Mục tiêu: khách mua lại 60 ngày 18% → 30%. Ngân sách trong trần 6–10 triệu/tháng." : "Giảm phụ thuộc app giao đồ ăn: kéo 30% khách app sang đặt trực tiếp qua Zalo, ra gói cơm văn phòng theo tháng và 3 món chủ lực, tăng 15% đơn trưa ngày thường. Ngân sách trong trần 15–25 triệu/tháng.") : (IS_TEA ? "Rely less on middlemen: QR traceability tags on every tea bag, Zalo reorder reminders for regulars, real photos/videos of the hills and roasting pans, sample gift boxes for 30 companies. Target: 60-day repurchase 18% → 30%. Budget within the 6–10M/month ceiling." : "Cut delivery-app dependence: move 30% of app guests to direct Zalo orders, launch a monthly office-lunch plan and 3 signature dishes, +15% weekday lunch orders. Budget within the 15–25M/month ceiling."));
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
               budget === PKG1_BUDGET
                ? 'bg-emerald-50 dark:bg-emerald-500/20 border-2 border-emerald-600 dark:border-emerald-500 shadow-md'
                : 'bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-emerald-500/30 hover:border-emerald-400'
              }`}
             >
              <div className="flex justify-between items-start mb-2">
               <h4 className="text-[11px] text-emerald-800 dark:text-emerald-400 font-bold uppercase tracking-wider">{language === "vi" ? (IS_TEA ? "Gói 1: Tem QR & khách quen Zalo" : "Gói 1: Zalo O2O & Cơm văn phòng") : (IS_TEA ? "Package 1: QR tags & Zalo regulars" : "Package 1: Zalo O2O & Office Lunch")}</h4>
               <span className="text-[9px] bg-emerald-100 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 px-2 py-0.5 rounded font-mono font-bold">{IS_TEA ? "14M VNĐ / 6 tuần" : "35M VNĐ / 6 tuần"}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-2 font-medium">
               {language === "vi" ? (IS_TEA ? "Tem QR ghi lứa hái và ngày sao, thẻ nhắc chè, 12 bài \"Một mẻ chè\", FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh, 30 hộp quà mẫu. Mục tiêu: mua lại 60 ngày 30%, 300 khách Zalo mới." : "Thẻ QR trong mọi đơn app để kéo khách về Zalo, 3 món chủ lực, gói cơm văn phòng theo tháng cho nhóm 5+ người. Mục tiêu: 30% khách app đặt lại qua Zalo, +15% đơn trưa.") : (IS_TEA ? "QR tags with harvest and roasting dates, reorder cards, 12 \"One batch\" posts, FB/Zalo ads in Hanoi – Hai Phong – Bac Ninh, 30 sample boxes. Target: 30% 60-day repurchase, 300 new Zalo contacts." : "QR card in every app order to move guests to Zalo, 3 signature dishes, monthly office-lunch plan for groups of 5+. Target: 30% of app guests reorder via Zalo, +15% lunch orders.")}
              </p>
              <div className="text-[10px] font-bold text-emerald-500 mt-2">
               {budget === PKG1_BUDGET ? (language === 'vi' ? '✓ Đang chọn' : '✓ Selected') : (language === 'vi' ? 'Nhấn để áp dụng' : 'Click to apply')}
              </div>
             </div>
             
             {/* Package 2 */}
             <div 
              onClick={() => {
               setBudget(PKG2_BUDGET);
               setCustomBudget('');
               setGoal(language === 'vi' ? (IS_TEA ? "Chiến dịch Tết 'Quà Tết có tên người làm chè' (1/11–20/1): 8 công ty đặt hộp quà in logo, +40% doanh thu hộp quà so với Tết trước. Không vượt công suất lò 6 kg/ngày, chốt đơn doanh nghiệp trước 15/12." : "Chiến dịch Tết 'Bữa cơm cuối năm, đừng để bếp nhà lạnh' (25/11–18/01): +20% đơn combo gia đình, 80+ liên hệ Zalo mới, gấp 3 đơn nhóm cuối năm. Tối đa 4 đơn nhóm lớn mỗi ngày, chốt đơn nhóm trước 8/1.") : (IS_TEA ? "Tet campaign 'A Tet gift with the tea maker's name' (1/11–20/1): 8 companies order logo gift boxes, +40% gift-box revenue vs last Tet. Never exceed 6 kg/day roasting capacity; corporate orders closed by 15/12." : "Tet campaign 'Year-end meal, keep the home kitchen warm' (25/11–18/01): +20% family combos, 80+ new Zalo contacts, 3x year-end group orders. Max 4 large group orders a day, group orders confirmed before 8/1."));
              }}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
               budget === PKG2_BUDGET 
                ? 'bg-blue-500/20 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
                : 'bg-slate-900/40 border-blue-500/30 hover:border-blue-500/80'
              }`}
             >
              <div className="flex justify-between items-start mb-2">
               <h4 className="text-[11px] text-blue-400 font-bold uppercase tracking-wider">{language === "vi" ? (IS_TEA ? "Gói 2: Tết — Quà Tết có tên người làm chè" : "Gói 2: Tết — Bữa cơm cuối năm") : (IS_TEA ? "Package 2: Tet — Gift with the maker's name" : "Package 2: Tet — Year-end Family Meal")}</h4>
               <span className="text-[9px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono">{IS_TEA ? "16M VNĐ / 7 tuần" : "22M VNĐ / 7 tuần"}</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-2 font-medium">
               {language === "vi" ? (IS_TEA ? "Kịch bản Tết trong hồ sơ: hộp quà 320k in logo công ty, thẻ kể chuyện ba đời làm chè, Zalo broadcast khách quen. Mục tiêu: 8 công ty đặt, +40% doanh thu hộp quà." : "Kịch bản Tết trong hồ sơ: combo gia đình, tiệc nhỏ văn phòng 8–15 người, Zalo broadcast. Mục tiêu: +20% combo gia đình, 80+ liên hệ Zalo mới, gấp 3 đơn nhóm.") : (IS_TEA ? "The Tet scenario from the profile: 320k gift boxes with company logo, a story card about three generations, Zalo broadcast to regulars. Target: 8 companies, +40% gift-box revenue." : "The Tet scenario from the profile: family combos, office parties for 8–15, Zalo broadcast. Target: +20% family combos, 80+ new Zalo contacts, 3x group orders.")}
              </p>
              <div className="text-[10px] font-bold text-blue-500 mt-2">
               {budget === PKG2_BUDGET ? (language === 'vi' ? '✓ Đang chọn' : '✓ Selected') : (language === 'vi' ? 'Nhấn để áp dụng' : 'Click to apply')}
              </div>
             </div>
            </div>
           </div>
          )}
         </div>
        )}

        {/* Idea Input (Idea-first mode) */}
        {mode === 'idea_first' && (
         <div>
          <label className="text-sm font-bold text-foreground flex items-center mb-3">
           <Lightbulb className="w-4 h-4 mr-2 text-violet-500" />
           {language === 'vi' ? 'Mô tả Ý tưởng Kinh doanh' : 'Describe Your Business Idea'}
          </label>
          <textarea
           value={idea}
           onChange={(e) => setIdea(e.target.value)}
           placeholder={language === 'vi'
            ? 'VD: Tôi muốn mở chuỗi cà phê healthy kết hợp không gian coworking cho freelancer tại TP.HCM, phân khúc tầm trung...'
            : 'E.g., I want to launch a healthy coffee chain with coworking space for freelancers in HCMC...'}
           rows={4}
           className="w-full bg-background border border-linear-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30 transition-all resize-none"
          />
         </div>
        )}

        {/* Business Goal (both modes) */}
        <div>
         <label className="text-sm font-bold text-foreground flex items-center mb-3">
          <Target className="w-4 h-4 mr-2 text-cyan-500" />
          {language === 'vi' ? 'Mục tiêu Kinh doanh cụ thể' : 'Specific Business Objective'}
         </label>
         <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder={language === 'vi'
           ? 'VD: Tăng 30% doanh thu quý 3, mở rộng thêm 2 chi nhánh, xây dựng nhận diện thương hiệu trên TikTok...'
           : 'E.g., Increase Q3 revenue by 30%, expand 2 branches, build brand presence on TikTok...'}
          rows={3}
          className="w-full bg-background border border-linear-border rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all resize-none"
         />
        </div>

        {/* Timeline */}
        <div>
         <label className="text-sm font-bold text-foreground flex items-center mb-3">
          <Clock className="w-4 h-4 mr-2 text-amber-500" />
          {language === 'vi' ? 'Thời gian triển khai' : 'Implementation Timeline'}
         </label>
         <div className="flex gap-3">
          {TIMELINES.map((t) => (
           <button
            key={t.id}
            onClick={() => setTimeline(t.id)}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
             timeline === t.id
              ? 'bg-amber-500/20 border border-amber-500/50 text-amber-400'
              : 'bg-linear-surface border border-linear-border text-linear-text-muted hover:border-amber-500/30'
            }`}
           >
            {language === 'vi' ? t.label_vi : t.label_en}
           </button>
          ))}
         </div>
        </div>
       </div>

       {/* Proceed Button */}
       <motion.button
        id="btn-proceed-intent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        onClick={handleProceed}
        disabled={!canProceed}
        className={`w-full py-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
         canProceed
          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg hover:shadow-cyan-500/30 hover:scale-[1.01]'
          : 'bg-linear-surface border border-linear-border text-linear-text-muted cursor-not-allowed opacity-50'
        }`}
       >
        {language === 'vi' ? 'Tiếp tục Thiết lập Chiến lược' : 'Continue to Strategy Setup'}
        <ArrowRight className="w-4 h-4" />
       </motion.button>
      </motion.div>
     )}
    </AnimatePresence>
   </div>
  </div>
 );
}

