"use client";
import React, { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ThemeToggle } from "./ThemeToggle";
import AmbientParticles from "./AmbientParticles";
import NodeNetworkCanvas from "./landing/NodeNetworkCanvas";
import SystemIntro from "./landing/SystemIntro";
import { useFormStore } from "@/store/useFormStore";
import { IS_TEA } from "@/lib/siteVariant";
import { TeaHills } from "@/components/brand/TeaHills";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
 const pathname = usePathname();
 const { language, setLanguage, toggleLanguage } = useLanguage();
 const isLandingPage = pathname === "/";
 const isLoginPage = pathname === "/login";
 const isOnePager = pathname === "/onepager";
 const isPublicRoute = isLandingPage || isLoginPage || isOnePager;

 const CommonBackground = IS_TEA ? (
  // Bản Thái Nguyên: luống chè theo đường đồng mức thay mạng lưới node + đốm glow
  <div className="print-hide fixed inset-x-0 bottom-0 h-[38vh] z-0 pointer-events-none opacity-60 dark:opacity-30">
   <TeaHills className="w-full h-full" />
   <div className="tea-mist absolute left-[-30%] top-[18%] w-[160%] h-24" style={{ background: "radial-gradient(ellipse at center, rgba(255,253,247,0.9) 0%, rgba(255,253,247,0.4) 40%, transparent 70%)", filter: "blur(12px)" }} />
  </div>
 ) : (

  <div className="print-hide">
   <div className="fixed top-[-10%] left-[-10%] w-[800px] h-[800px] bg-cyan-400/20 dark:bg-cyan-500/15 rounded-full blur-[150px] transition-colors duration-500 pointer-events-none z-0" />
   <div className="fixed bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-blue-400/20 dark:bg-blue-600/15 rounded-full blur-[150px] transition-colors duration-500 pointer-events-none z-0" />
   <div className="fixed inset-0 z-0 pointer-events-none opacity-80 dark:opacity-100">
    <NodeNetworkCanvas />
   </div>
  </div>
 );

 const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null); // null = đang kiểm tra
 const [isSidebarOpen, setIsSidebarOpen] = useState(false);
 // đổi trang thì đóng sidebar: chỉnh state ngay khi render thấy pathname khác, không cần effect
 const [prevPath, setPrevPath] = useState(pathname);
 if (pathname !== prevPath) { setPrevPath(pathname); setIsSidebarOpen(false); }

 useEffect(() => {
  let token = localStorage.getItem("brandflow_token");
  let userId = localStorage.getItem("brandflow_user_id");

  // Tự động cấp phát tài khoản Khách (Guest) để dùng thử luôn không cần đăng nhập
  if (!token) {
   token = "guest_token_" + Math.random().toString(36).substring(2);
   userId = "guest_" + Math.random().toString(36).substring(2, 10);
   localStorage.setItem("brandflow_token", token);
   localStorage.setItem("brandflow_user_id", userId);
   localStorage.setItem("brandflow_email", "guest@brandflow.ai");
  }

  // có chủ đích: phiên khách phải được ghi vào localStorage trước khi trang con render và gọi API
  // eslint-disable-next-line react-hooks/set-state-in-effect
  setIsAuthenticated(!!token);
  useFormStore.getState().seedDemoBrand();

  // Đã bỏ qua logic đá về trang login:
  // if (!token && !isPublicRoute) {
  //  window.location.href = "/login";
  // }
 }, [pathname, isPublicRoute]);

 // Đang kiểm tra trạng thái xác thực → hiển thị Loading
 if (isAuthenticated === null && !isPublicRoute) {
  return (
   <div className="flex items-center justify-center h-screen bg-slate-50 dark:bg-[#0B1120] relative overflow-hidden">
    {/* Ambient background */}
    <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-cyan-400/10 dark:bg-cyan-500/8 rounded-full blur-[120px] pointer-events-none" />
    <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-400/10 dark:bg-blue-600/8 rounded-full blur-[120px] pointer-events-none" />
    
    <div className="text-center relative z-10">
     {/* Logo pulse */}
     <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/20 animate-pulse">
      <span className="text-2xl font-black text-cyan-500">B</span>
     </div>
     
     {/* Loading bar */}
     <div className="w-48 h-1 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto mb-4 overflow-hidden">
      <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-[loading_1.5s_ease-in-out_infinite]" 
       style={{ width: '40%', animation: 'loading 1.5s ease-in-out infinite' }}
      />
     </div>
     
     <p className="text-slate-400 dark:text-slate-500 text-xs font-medium">Đang khởi tạo phiên làm việc...</p>
    </div>
    
    <style jsx>{`
     @keyframes loading {
      0% { transform: translateX(-100%); }
      50% { transform: translateX(150%); }
      100% { transform: translateX(-100%); }
     }
    `}</style>
   </div>
  );
 }

 // OnePager page → bypass completely
 if (isOnePager) {
  return (
   <main className="w-full min-h-screen bg-white">
    {children}
   </main>
  );
 }

 // Landing page → full width, không Sidebar
 if (isLandingPage) {
  return (
   <div className="relative min-h-screen w-full overflow-x-clip text-foreground bg-slate-50 dark:bg-[#0B1120]">
    <SystemIntro />
    {CommonBackground}
    <main className="relative z-10 w-full h-full">{children}</main>
   </div>
  );
 }

 // Login page → full width, không Sidebar
 if (isLoginPage) {
  return (
   <main className="w-full h-full min-h-screen">
    <SystemIntro />
    {children}
   </main>
  );
 }

 // Nếu chưa xác thực và không phải public route → không render gì (đang redirect)
 if (!isAuthenticated) {
  return null;
 }

 // Đã đăng nhập → Sidebar + nội dung chính
 return (
 <div className="flex flex-col text-foreground h-screen w-full relative overflow-hidden bg-slate-50 dark:bg-[#0B1120]">
  <SystemIntro />
  {/* Trong app: nền tĩnh dịu. Mạng node chuyển động chỉ giữ ở trang chủ, vì đường nối chạy dưới chữ làm khó đọc */}
  {IS_TEA ? CommonBackground : AppBackground}

  {/* Global Header with Menu Button */}
  <header className="h-16 bg-white/70 dark:bg-[#0B1120]/40 backdrop-blur-xl border-b border-linear-border/50 z-40 flex items-center px-4 md:px-6 print-hide transition-colors duration-500 shadow-sm shrink-0 accent-line-bottom">
   <button
    onClick={() => setIsSidebarOpen(true)}
    aria-label={language === 'vi' ? 'Mở menu' : 'Open menu'}
    aria-expanded={isSidebarOpen}
    className={`p-2.5 rounded-lg transition-all text-foreground flex items-center justify-center border ${
     isSidebarOpen 
      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-500' 
      : 'border-transparent hover:bg-linear-surface hover:border-linear-border'
    }`}
   >
    <Menu className="w-6 h-6" />
   </button>
   <div className="ml-4 font-bold text-xl tracking-tight hidden sm:block">
    Brand<span className="text-cyan-500">F</span>low
   </div>

   <div className="ml-auto flex items-center gap-3">
    <ThemeToggle />
    {/* Chỉ chữ EN/VI: emoji cờ hiện thành "US"/"VN" nhỏ xíu trên Windows */}
    <div role="group" aria-label="Language" className="flex bg-background/50 rounded-lg p-1 border ultra-thin-border h-10 w-[104px]">
     <button
      onClick={() => setLanguage('en')}
      aria-pressed={language === 'en'}
      className={`flex-1 text-xs font-bold rounded-md transition-all flex items-center justify-center ${language === 'en' ? "bg-linear-surface text-cyan-700 dark:text-cyan-400 shadow-sm border border-cyan-500/20" : "text-linear-text-muted hover:text-foreground"}`}
     >EN</button>
     <button
      onClick={() => setLanguage('vi')}
      aria-pressed={language === 'vi'}
      className={`flex-1 text-xs font-bold rounded-md transition-all flex items-center justify-center ${language === 'vi' ? "bg-linear-surface text-cyan-700 dark:text-cyan-400 shadow-sm border border-cyan-500/20" : "text-linear-text-muted hover:text-foreground"}`}
     >VI</button>
    </div>
   </div>
  </header>

  {/* LỚP GIAO DIỆN (UI LAYER) */}
  <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
  
  <main className="flex-1 overflow-y-auto overflow-x-hidden w-full relative z-10 flex flex-col">
   {children}
  </main>
 </div>
 );
}

// Nền của khung app (web chính): hai quầng sáng tĩnh, không canvas chuyển động
const AppBackground = (
 <div className="print-hide pointer-events-none" aria-hidden="true">
  <div className="fixed top-[-10%] left-[-10%] w-[700px] h-[700px] bg-cyan-400/10 dark:bg-cyan-500/10 rounded-full blur-[150px] z-0" />
  <div className="fixed bottom-[-10%] right-[-10%] w-[700px] h-[700px] bg-blue-400/10 dark:bg-blue-600/10 rounded-full blur-[150px] z-0" />
 </div>
);
