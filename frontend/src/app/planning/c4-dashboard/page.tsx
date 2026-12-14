"use client";
import { IS_TEA } from '@/lib/siteVariant';

import { useAutoSaveForm } from '@/hooks/useAutoSaveForm';
import React, { useState, useSyncExternalStore } from 'react';
import B2BPageTemplate from '@/components/b2b/B2BPageTemplate';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { AlertTriangle, TrendingDown, RefreshCw, Zap, TrendingUp, CheckCircle2, Factory } from 'lucide-react';

const NORMAL_DATA_BEP = [
 { month: 'T1', 'Kênh Food App': 500, 'Kênh Zalo & B2B': 150, profit: 45 },
 { month: 'T2', 'Kênh Food App': 520, 'Kênh Zalo & B2B': 200, profit: 52 },
 { month: 'T3', 'Kênh Food App': 550, 'Kênh Zalo & B2B': 280, profit: 65 },
 { month: 'T4', 'Kênh Food App': 540, 'Kênh Zalo & B2B': 350, profit: 78 },
 { month: 'T5', 'Kênh Food App': 500, 'Kênh Zalo & B2B': 450, profit: 95 },
 { month: 'T6', 'Kênh Food App': 450, 'Kênh Zalo & B2B': 580, profit: 120 },
];

const SHOCK_DATA_BEP = [
 { month: 'T1', 'Kênh Food App': 500, 'Kênh Zalo & B2B': 150, profit: 45 },
 { month: 'T2', 'Kênh Food App': 520, 'Kênh Zalo & B2B': 200, profit: 52 },
 { month: 'T3', 'Kênh Food App': 550, 'Kênh Zalo & B2B': 280, profit: 65 },
 { month: 'T4', 'Kênh Food App': 600, 'Kênh Zalo & B2B': 290, profit: -15 }, // Thuật toán App đổi, phí tăng lên 35%
 { month: 'T5', 'Kênh Food App': 700, 'Kênh Zalo & B2B': 300, profit: -45 }, // Đáy (Bán càng nhiều càng lỗ)
 { month: 'T6', 'Kênh Food App': 800, 'Kênh Zalo & B2B': 310, profit: -80 }, 
];

const RECOVERY_DATA_BEP = [
 { month: 'T1', 'Kênh Food App': 500, 'Kênh Zalo & B2B': 150, profit: 45 },
 { month: 'T2', 'Kênh Food App': 520, 'Kênh Zalo & B2B': 200, profit: 52 },
 { month: 'T3', 'Kênh Food App': 550, 'Kênh Zalo & B2B': 280, profit: 65 },
 { month: 'T4', 'Kênh Food App': 600, 'Kênh Zalo & B2B': 290, profit: -15 }, // Shock
 { month: 'T5', 'Kênh Food App': 300, 'Kênh Zalo & B2B': 600, profit: 55 }, // AI Pivot Start (Tắt Ads App)
 { month: 'T6', 'Kênh Food App': 150, 'Kênh Zalo & B2B': 950, profit: 185 }, // B2B Success, High Margin
];


// Bản chè: kênh 1 = bán qua thương lái, kênh 2 = bán lẻ Zalo & quà Tết doanh nghiệp (triệu đồng/tháng)
const K1 = IS_TEA ? 'Bán qua thương lái' : 'Kênh Food App';
const K2 = IS_TEA ? 'Bán lẻ Zalo & quà Tết' : 'Kênh Zalo & B2B';
const tea = (rows: [string, number, number, number][]) => rows.map(([month, a, b, profit]) => ({ month, [K1]: a, [K2]: b, profit }));
const NORMAL_DATA = IS_TEA ? tea([['T7', 130, 60, 20], ['T8', 128, 70, 22], ['T9', 120, 85, 25], ['T10', 115, 100, 29], ['T11', 108, 118, 33], ['T12', 100, 150, 41]]) : NORMAL_DATA_BEP;
const SHOCK_DATA = IS_TEA ? tea([['T7', 130, 60, 20], ['T8', 128, 70, 22], ['T9', 120, 85, 25], ['T10', 150, 88, 9], ['T11', 175, 90, -4], ['T12', 190, 92, -12]]) : SHOCK_DATA_BEP;
const RECOVERY_DATA = IS_TEA ? tea([['T7', 130, 60, 20], ['T8', 128, 70, 22], ['T9', 120, 85, 25], ['T10', 150, 88, 9], ['T11', 95, 140, 30], ['T12', 80, 185, 47]]) : RECOVERY_DATA_BEP;

export default function PageC4Dashboard() {
 const { saveStatus } = useAutoSaveForm('c4-dashboard', { items: [] });
 // tài khoản demo (admin, Bếp Nhà Mộc) đọc từ localStorage (máy chủ luôn coi là không phải)
 const isBepNhaMoc = useSyncExternalStore(() => () => {}, () => (localStorage.getItem('brandflow_token') || '').startsWith('mock_'), () => false);
 const [scenario, setScenario] = useState<'normal' | 'shock' | 'recovery'>('normal');

 const chartData = scenario === 'normal' ? NORMAL_DATA : scenario === 'shock' ? SHOCK_DATA : RECOVERY_DATA;

 const simulateShock = () => setScenario('shock');
 const triggerAIPivot = () => {
  setScenario('recovery');
 };

 return (
  <B2BPageTemplate
   saveStatus={saveStatus}
   title="Theo dõi thực thi & phòng điều hành"
   description="Bảng điều khiển trực tiếp dành cho C-Level theo dõi hiệu quả thực thi Kế hoạch Marketing."
  >
   <div className="space-y-6">
    {/* Header Actions */}
    {isBepNhaMoc && (
     <div className="flex justify-between items-center bg-[#0F172A] p-4 rounded-2xl border border-slate-800 shadow-xl">
      <div className="flex items-center gap-3">
       <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
        <Factory className="w-5 h-5 text-emerald-500" />
       </div>
       <div>
        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Demo Workspace</div>
        <div className="text-lg font-black text-white">{IS_TEA ? "Chè Đồi Nắng — Hộ chè ba đời · Tân Cương, Thái Nguyên" : "Bếp Nhà Mộc — Cơm gia đình · Cầu Giấy & Hà Đông"}</div>
       </div>
      </div>
      {scenario === 'normal' && (
       <button onClick={simulateShock} className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl text-sm font-bold border border-red-500/20 flex items-center gap-2 transition-all">
        <AlertTriangle className="w-4 h-4" /> Mô phỏng Yếu tố ngoại cảnh
       </button>
      )}
     </div>
    )}

    {/* Shock Alert & AI Intervention Panel */}
    <AnimatePresence mode="wait">
     {scenario === 'shock' && (
      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
       <div className="bg-gradient-to-r from-red-500/10 to-[#0F172A] border-l-4 border-l-red-500 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-start gap-4">
         <div className="p-3 bg-red-500/20 rounded-xl">
          <TrendingDown className="w-6 h-6 text-red-500" />
         </div>
         <div className="flex-1">
          <h3 className="text-xl font-black text-red-400 mb-2">{IS_TEA ? "CẢNH BÁO: Bán càng nhiều cho thương lái càng lỗ (Biên lợi nhuận âm)" : "CẢNH BÁO: Bán càng nhiều càng lỗ (Biên lợi nhuận âm)"}</h3>
          <p className="text-sm text-slate-300 mb-4 leading-relaxed">
           <strong>Phân tích nguyên nhân (Ngoại cảnh):</strong> {IS_TEA ? "Lứa thu được mùa, thương lái đồng loạt hạ giá thu mua chè búp 25% và đòi trả chậm 30 ngày. Nhà đẩy thêm hàng cho thương lái để có tiền công hái, nên sản lượng tăng mà mỗi kg lỗ công sao." : <>Nền tảng Giao thức ăn (App) vừa thay đổi thuật toán, ép buộc nhà hàng phải mua gói hiển thị &quot;Freeship Xtra Plus&quot;, đẩy tổng chi phí chiết khấu lên mức 35%. Điều này khiến Kênh App rơi vào trạng thái &quot;Bleeding&quot; (Chảy máu dòng tiền) dù doanh số tăng.</>}
          </p>
          <div className="flex gap-4">
           <div className="flex-1 bg-black/40 p-3 rounded-xl border border-red-500/20">
            <div className="text-xs text-red-400 font-bold">{IS_TEA ? "Sản lượng bán thương lái" : "Doanh số Kênh App"}</div>
            <div className="text-2xl font-black text-white">{IS_TEA ? "📈 +45%" : "📈 +30%"}</div>
           </div>
           <div className="flex-1 bg-black/40 p-3 rounded-xl border border-red-500/20">
            <div className="text-xs text-red-400 font-bold">Biên lợi nhuận ròng</div>
            <div className="text-2xl font-black text-white">🚨 -120%</div>
           </div>
          </div>
         </div>
         <div className="w-[300px] shrink-0 bg-slate-900 rounded-xl border border-blue-500/30 p-4 shadow-[0_0_20px_rgba(59,130,246,0.1)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400" />
          <div className="flex items-center gap-2 mb-2">
           <Zap className="w-4 h-4 text-blue-400" />
           <div className="text-xs font-bold text-blue-400 uppercase">AI CMO Đề Xuất Pivot</div>
          </div>
          <p className="text-[11px] text-slate-300 mb-4">
           {IS_TEA ? <>Bán thêm cho thương lái ở giá này là lỗ công sao. Đề xuất: giữ chè móc câu lứa thu lại, không xả giá. Dồn ngân sách sang <strong>Zalo nhắc khách quen</strong> và <strong>hộp quà Tết doanh nghiệp</strong> (chốt đơn trước 15/12).</> : <>Kênh App hiện tại không còn khả năng sinh lời. Đề xuất: Tắt ngay lập tức 100% quảng cáo nội sàn. Dịch chuyển toàn bộ ngân sách sang <strong>Remarketing Zalo OA</strong> và phát triển <strong>Mâm Cơm Gia Đình/Cơm B2B</strong>.</>}
          </p>
          <button onClick={triggerAIPivot} className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors">
           Áp dụng Chiến lược Pivoting mới
          </button>
         </div>
        </div>
       </div>
      </motion.div>
     )}

     {scenario === 'recovery' && (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between">
       <div className="flex items-center gap-3">
        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        <div>
         <h3 className="text-sm font-black text-emerald-400">{IS_TEA ? "Đã chuyển hướng: bán lẻ Zalo & quà Tết doanh nghiệp" : "Chiến lược Zalo Direct & B2B Pivot đã được kích hoạt thành công"}</h3>
         <p className="text-xs text-emerald-500/80">{IS_TEA ? "Giảm hàng bán thương lái, giữ chè ngon cho khách quen; ngân sách chuyển sang thẻ nhắc chè, tem QR và hộp quà mẫu cho 30 công ty." : "Hệ thống đã tự động dừng Ads trên nền tảng trung gian, chuyển dòng tiền đầu tư sang Loyalty Program và B2B Catering."}</p>
        </div>
       </div>
       <button onClick={() => setScenario('normal')} className="text-xs font-bold text-emerald-500 hover:underline">
        Reset Demo
       </button>
      </motion.div>
     )}
    </AnimatePresence>

    {/* Charts Section */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
     <div className="bento-card p-6 h-[400px]">
      <h3 className="text-sm font-bold text-slate-400 mb-6 uppercase tracking-wider">Doanh số theo SBU (Đơn vị: Triệu VNĐ)</h3>
      <ResponsiveContainer width="100%" height="100%">
       <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
        <RechartsTooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }} />
        <Line type="monotone" dataKey={K1} stroke="#F43F5E" strokeWidth={4} dot={{ r: 4, fill: '#F43F5E' }} activeDot={{ r: 6 }} />
        <Line type="monotone" dataKey={K2} stroke="#EAB308" strokeWidth={4} dot={{ r: 4, fill: '#EAB308' }} />
       </LineChart>
      </ResponsiveContainer>
     </div>

     <div className="bento-card p-6 h-[400px]">
      <h3 className="text-sm font-bold text-slate-400 mb-6 uppercase tracking-wider">Lợi nhuận ròng (Net Profit)</h3>
      <ResponsiveContainer width="100%" height="100%">
       <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 20 }}>
        <defs>
         <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor={scenario === 'shock' ? '#EF4444' : '#10B981'} stopOpacity={0.3}/>
          <stop offset="95%" stopColor={scenario === 'shock' ? '#EF4444' : '#10B981'} stopOpacity={0}/>
         </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
        <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} />
        <RechartsTooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px' }} />
        <Area type="monotone" dataKey="profit" stroke={scenario === 'shock' ? '#EF4444' : '#10B981'} fillOpacity={1} fill="url(#colorProfit)" strokeWidth={3} />
       </AreaChart>
      </ResponsiveContainer>
     </div>
    </div>

   </div>
  </B2BPageTemplate>
 );
}

