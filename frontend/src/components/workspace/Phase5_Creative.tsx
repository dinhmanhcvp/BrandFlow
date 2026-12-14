"use client";

import { BRAND, IS_TEA } from '@/lib/siteVariant';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Palette, FileText, Image as ImageIcon, Wand2, Type, Layout, 
  RefreshCw, CheckCircle2, Copy, Check, ArrowRight, Share2, 
  Sparkles, Smartphone, Heart, MessageCircle, Send, Bookmark, 
  Download, Eye, ThumbsUp, ShieldCheck, Box, Sliders, Layers
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { TEA_P5_PALETTE, TEA_P5_CONTENT, TEA_P5_PACKAGING, TEA_P5_SHOT_BRIEF } from '@/mocks/teaScreens';

export default function Phase5_Creative({ onNext, onBack }: { onNext: () => void, onBack?: () => void }) {
  const { language } = useLanguage();
  const [activePlatform, setActivePlatform] = useState<'zalo' | 'facebook' | 'tiktok' | 'linkedin'>('zalo');
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [specimenText, setSpecimenText] = useState(IS_TEA ? 'Chè Đồi Nắng · Mỗi mẻ chè một câu chuyện' : 'Bếp Nhà Mộc · Cơm nhà sạch, tiện, đáng tin');
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 400),
      setTimeout(() => setStep(2), 900),
      setTimeout(() => setStep(3), 1500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  // Copy to clipboard helper
  const handleCopyColor = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 2000);
  };

  const handleCopyText = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // ── 1. Heritage Color System ──
  const COLOR_PALETTE = IS_TEA ? TEA_P5_PALETTE : [
    { name: 'Đất nâu ấm', enName: 'Warm Earth Brown', hex: '#4A3728', role: 'Màu chính (Primary)', usage: 'Text chính, viền, yếu tố logo', rgb: 'RGB(74, 55, 40)', bgClass: 'bg-[#4A3728]' },
    { name: 'Kho nâu đỏ', enName: 'Braise Red-Brown', hex: '#C4622D', role: 'Màu nhấn (Accent)', usage: 'CTA, nhãn giá, tiêu đề nổi bật — thay cho đỏ thuần', rgb: 'RGB(196, 98, 45)', bgClass: 'bg-[#C4622D]' },
    { name: 'Rau xanh', enName: 'Vegetable Green', hex: '#6B8F5E', role: 'Màu hỗ trợ (Support)', usage: 'Ký hiệu suất lành mạnh, nhãn theo mùa', rgb: 'RGB(107, 143, 94)', bgClass: 'bg-[#6B8F5E]' },
    { name: 'Gạo', enName: 'Rice Beige', hex: '#E8D5B0', role: 'Nền phụ (Warm Surface)', usage: 'Nền ấm, panel làm nổi bật', rgb: 'RGB(232, 213, 176)', bgClass: 'bg-[#E8D5B0]' },
    { name: 'Trắng ngà', enName: 'Ivory White', hex: '#F5F0E8', role: 'Nền cơ bản (Surface Light)', usage: 'Nền bài đăng, cảm giác bao bì', rgb: 'RGB(245, 240, 232)', bgClass: 'bg-[#F5F0E8]' }
  ];

  // ── 2. Content Templates by Platform ──
  const PLATFORM_CONTENT = IS_TEA ? TEA_P5_CONTENT : {
    zalo: {
      platformName: 'Zalo OA Broadcast',
      audience: 'Khách quen đã lưu số bếp · gửi trước 10h00 ngày thường',
      copy: `Hôm nay bếp có:
• Cơm gà rim gừng — gà ta, nước kho đậm vừa, ăn với dưa cải · 55k
• Cơm thịt kho trứng · 50k
• Canh cua rau rút (rau nhập sáng nay)

Đặt từ 5 phần trở lên cho văn phòng, bếp giao lúc 11h45.

Reply "1" để đặt — bếp xác nhận trong 15 phút.`,
      hashtags: '#BepNhaMoc #ComNhaCauGiay #ThucDonHomNay',
      cta: 'Reply "1" để đặt',
      likes: '64',
      comments: '23',
      shares: '5',
      toneScores: { warm: 94, authentic: 96, ctaStrength: 90 }
    },
    facebook: {
      platformName: 'Facebook Feed · Thực đơn ngày',
      audience: 'Dân văn phòng 24–40 tuổi, bán kính 2km quanh Cầu Giấy và Hà Đông',
      copy: `Trưa nay ăn gì ở Cầu Giấy?

Cơm cá kho — cá kho riềng, nước kho cô đặc, thịt mềm không bở. Kèm rau luộc chấm kho quẹt và canh rau ngót. 55k, ship tận văn phòng.

Rau nhập buổi sáng, chế biến trong ngày.

Đặt qua Zalo bếp: 09xx xxx xxx`,
      hashtags: '#BepNhaMoc #ComVanPhong #ComNha',
      cta: 'Đặt qua Zalo',
      likes: '182',
      comments: '31',
      shares: '12',
      toneScores: { warm: 90, authentic: 97, ctaStrength: 86 }
    },
    tiktok: {
      platformName: 'Video ngắn (chỉ chạy khi có người phụ trách cố định)',
      audience: 'Persona Thảo · người trẻ thích cơm lành mạnh, khám phá quán qua video',
      copy: `KỊCH BẢN 20 GIÂY — quay bằng điện thoại, ánh sáng cửa sổ buổi sáng:

[00:00–00:05] 6h sáng: thùng rau vừa nhập, tay nhặt rau rút.
[00:06–00:12] Nồi gà rim gừng sôi lăn tăn, cận cảnh nước kho.
[00:13–00:18] Suất cơm đủ món trên khay gỗ: cơm, gà, rau, canh.
[00:19–00:20] Chữ trên màn hình: "Cơm nhà, nấu mỗi sáng. Bếp Nhà Mộc — Cầu Giấy."

Ghi chú từ hồ sơ: lần thử TikTok trước dừng sau 1 tháng vì không có người phụ trách. Chỉ bắt đầu khi đã có người đăng đều 3 video/tuần.`,
      hashtags: '#BepNhaMoc #ComNha #HaNoiAnGi',
      cta: 'Link đặt cơm trong bio',
      likes: '—',
      comments: '—',
      shares: '—',
      toneScores: { warm: 88, authentic: 95, ctaStrength: 80 }
    },
    linkedin: {
      platformName: 'Thư chào gói cơm văn phòng (gửi qua Zalo / email)',
      audience: 'Người phụ trách bữa trưa ở văn phòng 5–30 người (persona Lan)',
      copy: `Chào chị,

Bếp Nhà Mộc nấu cơm trưa cho văn phòng quanh Cầu Giấy và Hà Đông từ năm 2019. Gói cơm văn phòng theo tháng giúp chị khỏi phải đặt lại mỗi ngày:

1. Nhắn số phần trước 10h, bếp xác nhận trong 15 phút.
2. Giao 11h–11h45, mỗi suất ghi tên người nhận.
3. Thực đơn đổi mỗi ngày, có suất nhẹ gạo lứt – ức gà.
4. Một đầu mối Zalo, đối soát cuối tháng, có hoá đơn.

Nếu chị muốn, bếp gửi 5 suất để cả nhóm ăn thử trước.`,
      hashtags: '#BepNhaMoc #ComVanPhong',
      cta: 'Nhắn Zalo để nhận 5 suất ăn thử',
      likes: '—',
      comments: '—',
      shares: '—',
      toneScores: { warm: 86, authentic: 95, ctaStrength: 92 }
    }
  };

  // ── 3. Packaging Specs Data ──
  const PACKAGING_SPECS = IS_TEA ? TEA_P5_PACKAGING : [
    {
      title: 'Thẻ QR "Đặt lại qua Zalo"',
      subtitle: 'Bỏ vào mọi túi đơn GrabFood / ShopeeFood',
      tag: 'Mỗi kênh một mã',
      detail: 'Thẻ 9×5,5 cm, nền trắng ngà, chữ nâu đất. Mỗi lô in một mã riêng để đo bao nhiêu khách app quay lại đặt thẳng với bếp.',
      features: ['Ưu đãi tặng đồ uống ở đơn Zalo đầu tiên', 'Không giảm giá', 'Đo được tỷ lệ chuyển đổi']
    },
    {
      title: 'Nhãn dán đơn nhóm văn phòng',
      subtitle: 'Ghi tên người nhận trên từng suất',
      tag: 'Giảm lỗi đơn nhóm',
      detail: 'Nhãn tròn 5 cm màu kho nâu đỏ, ghi tên người nhận và món. Logo nhỏ góc dưới phải theo quy chuẩn.',
      features: ['Đúng tên, đúng món', 'Theo bảng màu thương hiệu', 'In theo lô nhỏ, chi phí thấp']
    },
    {
      title: 'Gói cơm văn phòng theo tháng',
      subtitle: 'Dành cho nhóm từ 5 người',
      tag: 'Một đầu mối Zalo',
      detail: 'Đặt trước 10h, giao 11h–11h45 để tránh giờ bếp quá tải. Tối đa 4 đơn nhóm lớn mỗi ngày để giữ chất lượng.',
      features: ['Đối soát cuối tháng', 'Bảo lưu ngày nghỉ', 'Có suất nhẹ gạo lứt – ức gà']
    }
  ];

  const currentPlatformData = PLATFORM_CONTENT[activePlatform];

  return (
    <div className="w-full min-h-full flex flex-col p-4 md:p-8 max-w-[1600px] mx-auto z-10 relative pb-20">
      
      {/* ── 1. HEADER SECTION ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 shrink-0 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-300 dark:border-purple-700/60 text-xs font-black uppercase tracking-widest text-purple-800 dark:text-purple-300 mb-2.5">
            <Palette className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            Studio Thiết Kế & Sáng Tạo Nội Dung Đa Kênh · {BRAND}
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Creative & Content Studio
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1.5 text-xs md:text-sm font-medium max-w-3xl leading-relaxed">
            {IS_TEA ? "Hệ thống nhận diện theo quy chuẩn trong hồ sơ Chè Đồi Nắng, kết hợp mô phỏng nội dung đa kênh. Mọi điểm chạm từ tin nhắn Zalo, tem QR đến hộp quà Tết đều cùng giọng, cùng màu với Brand DNA." : "Hệ thống nhận diện theo quy chuẩn trong hồ sơ Bếp Nhà Mộc, kết hợp mô phỏng nội dung truyền thông đa kênh theo thời gian thực. Đảm bảo mọi điểm chạm từ bài đăng Zalo đến túi đơn đều cùng giọng, cùng màu với Brand DNA."}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={onBack} 
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold transition-all text-xs flex items-center justify-center cursor-pointer shadow-sm"
          >
            <ArrowRight className="w-4 h-4 mr-1.5 rotate-180" /> Quay lại (Phase 4)
          </button>
          
          {onNext && (
            <button 
              onClick={onNext}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/25 transition-all flex items-center group cursor-pointer"
            >
              Tiến hành sang Phase 6 (AI Deployment)
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </div>
      </div>

      {/* ── 2. TWO-COLUMN STUDIO STAGE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">

        {/* LEFT COLUMN (Cols 1-7): INTERACTIVE SOCIAL / O2O CONTENT SIMULATOR */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          <div className="bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6 flex flex-col">
            
            {/* Header with Platform Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
              <div>
                <span className="text-[10px] font-mono uppercase text-purple-600 dark:text-purple-400 font-bold block">
                  Trình Mô Phỏng Bài Đăng Thực Tế (Live Feed Simulator)
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  Nội Dung Truyền Thông Chuẩn Hóa
                </h3>
              </div>

              {/* 4 Platform Buttons */}
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
                {[
                  { key: 'zalo', label: '📱 Zalo OA' },
                  { key: 'facebook', label: '📘 Facebook' },
                  { key: 'tiktok', label: '🎵 TikTok' },
                  { key: 'linkedin', label: '💼 LinkedIn' }
                ].map((p) => (
                  <button
                    key={p.key}
                    onClick={() => setActivePlatform(p.key as any)}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer text-xs ${
                      activePlatform === p.key
                        ? 'bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-300 shadow-sm font-black'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Audience Badge */}
            <div className="flex items-center gap-2 mb-4 p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-xs text-purple-900 dark:text-purple-300">
              <span className="font-bold">🎯 Đối tượng mục tiêu:</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">{currentPlatformData.audience}</span>
            </div>

            {/* REALISTIC MOBILE FEED CARD MOCKUP */}
            <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm relative">
              
              {/* Post Header: Brand Avatar & Verified Badge */}
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4A2E18] to-[#C2410C] flex items-center justify-center text-white font-black text-sm shadow-md ring-2 ring-white dark:ring-slate-700">
                    {IS_TEA ? 'CHÈ' : 'MỘC'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-xs md:text-sm text-slate-900 dark:text-white">
                        {IS_TEA ? 'Chè Đồi Nắng · Tân Cương' : 'Bếp Nhà Mộc · Cơm nhà sạch, tiện, đáng tin'}
                      </span>
                      <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[9px] font-black">
                        ✓
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium">
                      Hôm nay lúc 10:45 · Được tài trợ bởi {BRAND}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => handleCopyText(currentPlatformData.copy)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {copiedText ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Đã sao chép!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Sao chép bài
                    </>
                  )}
                </button>
              </div>

              {/* Post Content Body */}
              <div className="text-xs md:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-normal mb-4">
                {currentPlatformData.copy}
              </div>

              {/* Hashtags */}
              <div className="text-xs font-bold text-purple-700 dark:text-purple-400 mb-4">
                {currentPlatformData.hashtags}
              </div>

              {/* Simulated Food Image Showcase Banner */}
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-gradient-to-br from-[#3b2314] to-[#1e130c] p-6 text-white mb-4 shadow-inner">
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold tracking-wider uppercase text-amber-300 border border-amber-400/30">
                  ✨ Visual Asset Chuẩn DNA
                </div>
                
                <div className="max-w-md">
                  <span className="text-[11px] uppercase tracking-widest text-amber-400 font-mono font-bold block mb-1">
                    {IS_TEA ? "Móc câu lứa 3 · Hái 12/9 · Sao tay 3 lượt" : "Cơm gà rim gừng · Thịt kho trứng · Canh cua rau rút"}
                  </span>
                  <h4 className="text-lg md:text-xl font-serif font-black tracking-tight leading-tight">
                    {IS_TEA ? "Một mẻ chè, một ngày" : "Suất cơm nhà đủ món"}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                    {IS_TEA ? "Hái từ 5h30, sao tay trên chảo gang lửa củi. Nước xanh, hương cốm, hậu ngọt." : "Nấu thủ công từng niêu gang, thơm giòn lớp cháy đáy nồi, đượm vị mộc mạc của gian bếp xưa."}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-amber-300">
                    {IS_TEA ? <>Túi 200g: 120.000đ</> : <>Giá dùng thử: 49.000đ <span className="line-through text-slate-400 text-[10px]">65.000đ</span></>}
                  </span>
                  <span className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-xs shadow-md">
                    {currentPlatformData.cta} ➔
                  </span>
                </div>
              </div>

              {/* Post Engagement Bar */}
              <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-200 dark:border-slate-700/60 pt-3 font-medium">
                <div className="flex items-center gap-1.5">
                  <ThumbsUp className="w-3.5 h-3.5 text-blue-500" />
                  <span>{currentPlatformData.likes}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span>{currentPlatformData.comments} bình luận</span>
                  <span>{currentPlatformData.shares} chia sẻ</span>
                </div>
              </div>

            </div>

            {/* Live Copywriting Quality Audit Score */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Ấm áp (Warm)</span>
                <span className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
                  {currentPlatformData.toneScores.warm}%
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Mộc Mạc (Authentic)</span>
                <span className="text-base font-black text-blue-600 dark:text-blue-400 font-mono">
                  {currentPlatformData.toneScores.authentic}%
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Kêu Gọi (CTA Score)</span>
                <span className="text-base font-black text-purple-600 dark:text-purple-400 font-mono">
                  {currentPlatformData.toneScores.ctaStrength}%
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN (Cols 8-12): HERITAGE VISUAL TOKENS & TYPOGRAPHY SPECIMEN */}
        <div className="lg:col-span-5 flex flex-col gap-6">

          {/* 1. HERITAGE COLOR PALETTE SYSTEM */}
          <div className="bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-purple-600 dark:text-purple-400 font-bold block">
                  Bảng Màu Di Sản (Brand Color Tokens)
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  {IS_TEA ? "Nguyên Bản Chè Đồi Nắng" : "Nguyên Bản Bếp Nhà Mộc"}
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">5 Mã Màu Chuẩn</span>
            </div>

            <div className="space-y-3">
              {COLOR_PALETTE.map((color) => {
                const isCopied = copiedColor === color.hex;
                return (
                  <div 
                    key={color.hex}
                    onClick={() => handleCopyColor(color.hex)}
                    className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-500 transition-all cursor-pointer flex items-center justify-between group bg-slate-50/50 dark:bg-slate-800/40"
                    title="Click để sao chép mã HEX"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div 
                        className="w-10 h-10 rounded-xl shrink-0 shadow-md ring-2 ring-black/5 flex items-center justify-center text-white" 
                        style={{ backgroundColor: color.hex }}
                      >
                        {isCopied && <Check className="w-4 h-4 text-white drop-shadow-md" />}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                            {color.name}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 font-bold">
                            {color.hex}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {color.usage}
                        </p>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono font-bold text-slate-400 group-hover:text-purple-600 transition-colors shrink-0 ml-2">
                      {isCopied ? 'Đã chép!' : 'Copy HEX'}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[10px] text-slate-400 italic text-center mt-3">
              * Click vào bất kỳ ô màu nào để sao chép mã màu HEX trực tiếp vào bộ nhớ tạm.
            </p>
          </div>

          {/* 2. TYPOGRAPHY HIERARCHY SPECIMEN */}
          <div className="bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div>
                <span className="text-[10px] font-mono uppercase text-purple-600 dark:text-purple-400 font-bold block">
                  Hệ Thống Phông Chữ (Typography Stack)
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                  Serif Truyền Thống & Sans Hiện Đại
                </h3>
              </div>
            </div>

            {/* Specimen Live Preview */}
            <div className="space-y-4">
              
              {/* Heading Specimen */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-1.5 text-[10px] text-slate-500 font-bold uppercase font-mono">
                  <span>Primary Display: Playfair Display / Noto Serif</span>
                  <span>Heading H1 - H3</span>
                </div>
                <p className="text-lg md:text-xl font-serif font-black text-slate-900 dark:text-white leading-snug">
                  Hương Vị Niêu Cơm Xưa Giữa Lòng Thủ Đô
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Sử dụng cho Menu, slogan nhận diện và tiêu đề chiến dịch.
                </span>
              </div>

              {/* Body Specimen */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-1.5 text-[10px] text-slate-500 font-bold uppercase font-mono">
                  <span>Secondary Body: Be Vietnam Pro / Sans-Serif</span>
                  <span>UI & Body Text</span>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                  {IS_TEA ? "Mẻ móc câu lứa 3 ra lò lúc 10h — nước xanh, hương cốm. Túi 200g, nhắn Zalo nhà để đặt." : "Hôm nay có cơm gà rim gừng — gà ta, nước kho đậm vừa, ăn với dưa cải. 55k ship về văn phòng."}
                </p>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Tối ưu đọc rõ ràng trên Zalo và điện thoại.
                </span>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ── 3. ECO-PACKAGING ENGINEERING SPECIFICATIONS (3 CARDS) ── */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-xs font-black uppercase text-purple-700 dark:text-purple-400 tracking-wider">
              Bao Bì & Điểm Chạm Thực Địa (Physical Brand Touchpoints)
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-white mt-0.5">
              Quy Chuẩn Đóng Gói Sinh Học & Trải Nghiệm Mở Hộp
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">Tiêu chuẩn FDA & ESG</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PACKAGING_SPECS.map((spec, idx) => (
            <div 
              key={idx}
              className="p-6 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-md flex flex-col justify-between hover:border-purple-400 dark:hover:border-purple-600 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {spec.tag}
                  </span>
                  <Box className="w-5 h-5 text-slate-400" />
                </div>

                <h3 className="text-base font-black text-slate-900 dark:text-white mb-1">
                  {spec.title}
                </h3>
                <span className="text-xs text-purple-700 dark:text-purple-400 font-bold block mb-3">
                  {spec.subtitle}
                </span>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {spec.detail}
                </p>

                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {spec.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] font-mono text-slate-500">
                {IS_TEA ? "✓ Đã khớp với công suất lò (6 kg/ngày)" : "✓ Đã khớp với công suất bếp trung tâm"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 4. MIDJOURNEY / FLUX FOOD PHOTOGRAPHY PROMPT PROMPT KIT ── */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">
                {IS_TEA ? "Kịch Bản Chụp Ảnh Thật Ở Đồi & Lò Sao" : "Prompt Kỹ Thuật Sinh Ảnh Món Ăn (AI Food Photography Prompt)"}
              </h3>
              <p className="text-xs text-slate-400">
                {IS_TEA ? `Luật thương hiệu cấm ảnh AI của chè: ${BRAND} soạn shot list để nhà tự chụp bằng điện thoại.` : "Tối ưu cho Midjourney v6 & Flux Pro để tạo ảnh thực đơn chuẩn ánh sáng mộc mạc không bị giả."}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              const promptText = IS_TEA ? TEA_P5_SHOT_BRIEF : `/imagine prompt: authentic Vietnamese traditional claypot rice with braised goby fish, steaming hot, sliced red chili and fresh green onions, warm golden hour ambient lighting, rustic wooden table surface, handmade ceramic bowl, hyper-realistic food photography, commercial culinary shot, 8k resolution, depth of field --ar 16:9 --style raw --v 6.0`;
              navigator.clipboard.writeText(promptText);
              setCopiedPrompt(true);
              setTimeout(() => setCopiedPrompt(false), 2000);
            }}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-md shrink-0"
          >
            {copiedPrompt ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedPrompt ? 'Đã sao chép Prompt!' : 'Sao chép Prompt Studio'}
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 font-mono text-xs text-purple-300 leading-relaxed select-all">
          {IS_TEA ? TEA_P5_SHOT_BRIEF : null}{!IS_TEA && <>/imagine prompt: authentic Vietnamese traditional claypot rice with braised goby fish, steaming hot, sliced red chili and fresh green onions, warm golden hour ambient lighting, rustic wooden table surface, handmade ceramic bowl, hyper-realistic food photography, commercial culinary shot, 8k resolution, depth of field --ar 16:9 --style raw --v 6.0</>}
        </div>
      </div>

    </div>
  );
}
