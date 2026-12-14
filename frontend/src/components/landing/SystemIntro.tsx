"use client";

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { IS_TEA } from '@/lib/siteVariant';

// Chỉ chào một lần mỗi phiên trình duyệt: chuyển trang, đăng nhập hay tải lại trong buổi demo không hiện lại.
const SEEN_KEY = 'brandflow_intro_seen';
let seenAtLoad: boolean | undefined;
let playedThisLoad = false;
const getSeen = () => playedThisLoad || (seenAtLoad ??= sessionStorage.getItem(SEEN_KEY) === '1');
const noopSubscribe = () => () => {};

export default function SystemIntro() {
 const seen = useSyncExternalStore(noopSubscribe, getSeen, () => false);
 const [stage, setStage] = useState<'intro' | 'zoom' | 'hidden'>('intro');

 useEffect(() => {
  // Hold the "hello" screen for 2.5 seconds, then zoom out
  if (seen) return;
  sessionStorage.setItem(SEEN_KEY, '1');
  // web chính chào ngắn (≈2 giây) để không chặn người vào xem; bản chè giữ nhịp chậm như cũ
  const zoomTimer = setTimeout(() => {
   setStage('zoom');
  }, IS_TEA ? 2500 : 900);

  const hideTimer = setTimeout(() => {
   playedThisLoad = true;
   setStage('hidden');
  }, IS_TEA ? 4000 : 1900);

  return () => {
   clearTimeout(zoomTimer);
   clearTimeout(hideTimer);
  };
 }, [seen]);

 if (seen || stage === 'hidden') return null;

 return (
  <div 
   className={`fixed inset-0 z-[10000] flex items-center justify-center bg-[#070B14] transition-opacity duration-1000 ${
    stage === 'zoom' ? 'opacity-0 pointer-events-none' : 'opacity-100'
   }`}
  >
   {/* Ambient Gradient Background - Mimicking the iOS Hello Screen but with BrandFlow Tone */}
   <div 
    className={`absolute inset-0 transition-transform duration-[1500ms] ease-in-out ${
     stage === 'zoom' ? 'scale-[2]' : 'scale-100'
    }`}
   >
    {/* Top ambient glow (Deep Blue/Purple tinted) */}
    <div className="absolute top-[-20%] left-[-20%] right-[-20%] h-[60vh] bg-gradient-to-b from-[#1E293B]/60 via-[#0F172A]/40 to-transparent blur-[100px] pointer-events-none opacity-90" />
    
    {/* Bottom ambient glow (Cyan/Teal tinted) */}
    <div className={`absolute bottom-[-20%] left-[-20%] right-[-20%] h-[60vh] bg-gradient-to-t ${IS_TEA ? 'from-[#6E8B3D]/30 via-[#B8892B]/15' : 'from-[#06b6d4]/40 via-[#0284c7]/30'} to-transparent blur-[120px] pointer-events-none opacity-90`} />
    
    {/* Central soft glow behind text */}
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-900/20 blur-[100px] rounded-full pointer-events-none" />
   </div>

   {/* Screen Content - The elegant text */}
   <div 
    className={`relative z-10 w-full h-full flex flex-col items-center justify-center px-6 transition-all duration-[1200ms] ease-in-out ${
     stage === 'zoom' ? 'scale-[4] opacity-0 blur-xl' : 'scale-100 opacity-100 blur-0'
    }`}
   >
    {/* Greeting / Brand Text */}
    <div className="flex flex-col items-center justify-center text-center">
     <h1 
      className={`text-6xl sm:text-8xl md:text-9xl ${IS_TEA ? 'text-[#1E4D2B]' : 'text-[#E2E8F0]'} tracking-tight animate-[fadeIn_1.5s_ease-out_forwards]`}
      style={{
       fontFamily: "'Dancing Script', 'Brush Script MT', 'Great Vibes', 'Playfair Display', cursive",
       fontWeight: 400,
       textShadow: "0 4px 20px rgba(255, 255, 255, 0.1)"
      }}
     >
      BrandFlow
     </h1>
     {IS_TEA && (
      // Bản Thái Nguyên: búp chè một tôm hai lá tự vẽ, kèm dòng địa danh
      <>
       <svg viewBox="0 0 120 120" className="order-first w-24 h-24 mb-4" aria-hidden="true">
        <path d="M60 108 C60 84 60 52 60 18 C70 32 70 48 60 62" fill="none" stroke="#1E4D2B" strokeWidth="3" strokeLinecap="round" strokeDasharray="200" strokeDashoffset="200" style={{ animation: 'teaDraw 1.6s ease-out forwards' }} />
        <path d="M60 92 C40 90 30 74 30 56 C46 58 58 72 60 92 Z" fill="#6E8B3D" style={{ opacity: 0, animation: 'fadeIn 1s ease-out 0.9s forwards' }} />
        <path d="M60 80 C80 78 90 62 90 44 C74 46 62 60 60 80 Z" fill="#B8892B" style={{ opacity: 0, animation: 'fadeIn 1s ease-out 1.2s forwards' }} />
       </svg>
       <p className="mt-4 text-sm sm:text-base font-semibold uppercase tracking-[0.3em] text-[#6E8B3D]" style={{ opacity: 0, animation: 'fadeIn 1.2s ease-out 1s forwards' }}>
        Thái Nguyên · Đệ nhất danh trà
       </p>
      </>
     )}
    </div>
   </div>

   <style dangerouslySetInnerHTML={{__html: `
    @keyframes teaDraw { to { stroke-dashoffset: 0; } }
    @keyframes fadeIn {
     0% { opacity: 0; transform: scale(0.95); filter: blur(10px); }
     100% { opacity: 1; transform: scale(1); filter: blur(0px); }
    }
   `}} />
  </div>
 );
}
