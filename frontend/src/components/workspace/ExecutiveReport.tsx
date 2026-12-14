import React from 'react';
import { useFormStore } from '@/store/useFormStore';
import { useLanguage } from '@/contexts/LanguageContext';
import { BRAND, IS_TEA } from '@/lib/siteVariant';
import { TEA_EXPERT_DATA } from '@/mocks/teaExecutiveReport';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Target, Briefcase, Zap, TrendingUp, ShieldAlert, BarChart3, Layers, MessageSquare, AlertTriangle, CheckCircle2, Globe, Crosshair, ArrowUpRight, Flame, Cpu, Compass } from 'lucide-react';

const COLORS = ['#0f766e', '#0369a1', '#b45309', '#4338ca', '#be185d', '#0f172a', '#3f6212', '#9f1239'];

// Bản kế hoạch mẫu cho Bếp Nhà Mộc: mọi số liệu đối chiếu được với hồ sơ docs/BepNhaMoc_BrandFlow.docx
// (Hà Nội, 2 chi nhánh, 28 nhân sự, doanh thu 600–770 triệu/tháng, marketing 15–25 triệu/tháng).
const DEMO_EXPERT_DATA_BEP = {
 "goal_setting": {
  "mission_statement": "Đưa Bếp Nhà Mộc từ \"quán cơm sạch ở Cầu Giấy\" thành thương hiệu cơm nhà được gọi đúng tên ở Cầu Giấy và Hà Đông: bữa cơm sạch, tiện, đáng tin mà dân văn phòng và gia đình đặt thẳng với bếp, không cần chờ mã giảm giá trên app.",
  "core_competencies": [
   { "competency": "Hương vị cơm nhà ăn được nhiều ngày liền: ít dầu mỡ, không quá mặn — khách đánh giá sạch và đúng vị nhà hơn các quán bình dân cùng khu (hồ sơ doanh nghiệp, mục 3.2).", "is_vrio": true },
   { "competency": "Quan hệ trực tiếp với nhóm văn phòng qua Zalo: 12% doanh thu đặt thẳng với giá trị đơn TB 220.000đ, 8% đơn nhóm 350–900 nghìn — kênh duy nhất bếp giữ được dữ liệu khách.", "is_vrio": true },
   { "competency": "Giá ở giữa: suất trưa 45–65k, không phải rẻ nhất, cũng không phải nhà hàng — dư địa tăng giá trị mà không phải giảm giá.", "is_vrio": false },
   { "competency": "Nguyên liệu nhập buổi sáng, chế biến trong ngày; nhà cung cấp quen lâu năm.", "is_vrio": false }
  ],
  "objectives": {
   "financial_goals": [
    "Giữ doanh thu 600–770 triệu/tháng nhưng kéo tỷ trọng app giao đồ ăn từ ~50% xuống 40% trong 6 tháng. Mỗi 10% doanh thu (~68 triệu) chuyển sang Zalo tiết kiệm khoảng 14–17 triệu hoa hồng/tháng (20–25%).",
    "Nâng biên lợi nhuận ròng từ 8–12% lên 12–14% nhờ bớt hoa hồng app và bỏ giảm giá app làm mặc định (tối đa 2 lần/tháng).",
    "Tăng 15% số đơn suất trưa ngày thường trong 3–6 tháng mà không vượt công suất bếp giờ cao điểm."
   ],
   "marketing_goals": [
    "Ít nhất 30% khách đến từ khuyến mãi app đặt lại qua Zalo ở lần sau (đo bằng mã Zalo riêng in trên thẻ QR).",
    "Xây nhận diện cho 3 món chủ lực; đăng thực đơn ngày trước 10h00 mọi ngày thường.",
    "Google Maps đạt và giữ 4.3+ sao, phản hồi 100% review trong 48 giờ."
   ],
   "cac_ltv_analysis": "Hồ sơ chưa có số đo CAC và tỷ lệ quay lại (mục 8.1). Kế hoạch không bịa con số: tháng đầu gắn mã riêng cho mỗi kênh (thẻ QR trong đơn app, tờ rơi văn phòng, Facebook Ads) để có CAC và tỷ lệ quay lại thật, rồi mới quyết định tăng ngân sách."
  },
  "red_lines": [
   "Ngân sách marketing trong trần 15–25 triệu/tháng; chủ duyệt mọi khoản trước khi chi.",
   "Không giảm giá sâu hơn 25%, không giảm cùng một món 2 tuần liền, không chạy khuyến mãi trong giờ cao điểm.",
   "Không dùng từ phóng đại (ngon nhất, số 1), không tạo áp lực giả (flash sale, chỉ hôm nay), không tuyên bố \"sạch 100%/hữu cơ\" khi không có nguồn gốc.",
   "Không mở kênh mới (TikTok, Instagram) khi chưa có người phụ trách cố định — bài học từ lần thử TikTok dừng sau 1 tháng."
  ]
 },
 "situation_audit": {
  "target_segments": [
   {
    "segment_name": "Cốt lõi: Minh — dân văn phòng đặt cơm trưa (Cầu Giấy, 29 tuổi)",
    "dmu_profiles": [
     {
      "role": "Người quyết định & người dùng",
      "pain_points": ["Hay đặt trễ giờ nghỉ trưa", "Ăn mãi một chỗ thấy chán", "Không muốn mất thời gian tìm quán mới"],
      "decision_drivers": ["Giá hợp lý, giao đúng giờ", "Phần ăn vừa đủ no", "Đã ăn thử thấy ổn"]
     }
    ],
    "value_proposition": "Cơm trưa đúng giờ, đổi món mỗi ngày, đặt lại một chạm qua Zalo.",
    "data_sources": ["Hồ sơ doanh nghiệp — Persona 1", "Cơ cấu kênh bán: app ~50% doanh thu"]
   },
   {
    "segment_name": "Giá trị cao nhất: Lan — admin đặt cơm nhóm văn phòng & bữa tối gia đình (Hà Đông, 34 tuổi)",
    "dmu_profiles": [
     {
      "role": "Người mua cho cả nhóm",
      "pain_points": ["Chịu trách nhiệm bữa trưa của cả nhóm", "Từng bị lỗi đơn nhóm, trễ giờ", "Nhạy cảm với an toàn thực phẩm"],
      "decision_drivers": ["Quán đáng tin, không lỗi đơn", "Đặt nhóm qua Zalo được hỗ trợ riêng", "Vệ sinh an toàn thực phẩm"]
     }
    ],
    "value_proposition": "Gói cơm văn phòng theo tháng: xác nhận đơn trong 15 phút, giao đúng giờ, một đầu mối Zalo.",
    "data_sources": ["Hồ sơ doanh nghiệp — Persona 2", "Đơn nhóm 350–900 nghìn/đơn"]
   },
   {
    "segment_name": "Lan toả: Thảo — người trẻ sống lành mạnh (Thanh Xuân, 26 tuổi)",
    "dmu_profiles": [
     {
      "role": "Người khởi xướng & lan toả",
      "pain_points": ["Giờ ăn thất thường", "Muốn ăn healthy nhưng lười nấu", "Thấy thương hiệu trông \"bình dân\""],
      "decision_drivers": ["Ảnh món ăn thật, đẹp", "Câu chuyện đằng sau món ăn", "Phần cơm lành mạnh rõ ràng"]
     }
    ],
    "value_proposition": "Cơm gạo lứt, ức gà, rau luộc 59–79k với ảnh thật chụp tại bếp.",
    "data_sources": ["Hồ sơ doanh nghiệp — Persona 3"]
   }
  ],
  "directional_policy": {
   "market_attractiveness": "Trung bình (6/10) — nhu cầu cơm ngày thường ổn định ở khu văn phòng, nhưng rất đông đối thủ và cạnh tranh chủ yếu bằng giá trên app.",
   "business_strength": "Trung bình khá (6.5/10) — sản phẩm được khen sạch và đúng vị nhà, nhưng định vị mờ, chưa có món chủ lực, dữ liệu khách phân mảnh, phụ thuộc vào chủ.",
   "investment_decision": "Tăng trưởng chọn lọc — dồn nguồn lực vào kênh trực tiếp (Zalo) và đơn nhóm văn phòng; ổn định Hà Đông trước khi mở thêm điểm."
  }
 },
 "strategy": {
  "ansoff_matrix_choice": "Thâm nhập thị trường (khách hiện tại ở Cầu Giấy, Hà Đông) + Phát triển sản phẩm nhẹ (gói cơm văn phòng theo tháng, 3 món chủ lực).",
  "positioning_statement": "Với dân văn phòng và gia đình ở Cầu Giấy, Hà Đông, Bếp Nhà Mộc là bữa cơm nhà sạch, tiện, đáng tin — ăn được cả tuần mà không ngán, vì nấu kiểu nhà, ít dầu mỡ, rau nhập buổi sáng.",
  "expected_roi_justification": "Ngân sách đợt 1: 35 triệu trong 6 tuần (trong trần 15–25 triệu/tháng). Nếu 30% khách app chuyển sang Zalo, khoảng 10% doanh thu đổi kênh, bớt 14–17 triệu hoa hồng mỗi tháng — đợt 1 hoàn vốn trong khoảng 2–3 tháng, chưa tính đơn nhóm tăng thêm."
 },
 "tactics": {
  "tactics_7ps": [
   { "p_name": "Product", "action_bullet": "Chọn 3 món chủ lực từ dữ liệu bán (vd. cơm gà rim gừng, thịt kho trứng, canh cua); ra gói cơm văn phòng theo tháng cho nhóm 5+ người.", "kpi": "3 món chiếm 35% đơn trưa; 10 nhóm đăng ký gói tháng.", "budget_vnd": 4000000, "budget_allocation_percent": 11.4, "moscow_tag": "MUST_HAVE" },
   { "p_name": "Price", "action_bullet": "Tăng giá trị thay vì giảm giá: tặng đồ uống kèm suất, combo 2 người 180k; giảm giá app tối đa 2 lần/tháng.", "kpi": "Biên lợi nhuận ròng ≥ 12%.", "budget_vnd": 0, "budget_allocation_percent": 0.0, "moscow_tag": "MUST_HAVE" },
   { "p_name": "Promotion", "action_bullet": "Đăng thực đơn ngày trước 10h00; Facebook Ads nhắm văn phòng bán kính 2km (9 triệu); 1 buổi chụp ảnh món thật bằng ánh sáng tự nhiên (3 triệu); xin review Google Maps (2 triệu).", "kpi": "Có số đơn/chi phí cho mỗi kênh; 4.3+ sao.", "budget_vnd": 14000000, "budget_allocation_percent": 40.0, "moscow_tag": "MUST_HAVE" },
   { "p_name": "Place", "action_bullet": "Thẻ QR \"Đặt lại qua Zalo\" trong mọi đơn GrabFood/ShopeeFood, mỗi thẻ một mã riêng để đo chuyển đổi.", "kpi": "30% khách app đặt lại qua Zalo.", "budget_vnd": 5000000, "budget_allocation_percent": 14.3, "moscow_tag": "MUST_HAVE" },
   { "p_name": "Physical Evid.", "action_bullet": "Nhãn dán và túi cho đơn nhóm, đơn gia đình theo bảng màu thương hiệu (nâu đất #4A3728, kho nâu đỏ #C4622D).", "kpi": "Khách nhắc tên Bếp Nhà Mộc trong review.", "budget_vnd": 3000000, "budget_allocation_percent": 8.6, "moscow_tag": "SHOULD_HAVE" },
   { "p_name": "Process", "action_bullet": "Zalo OA trả lời trong 15 phút (8h–13h, 17h–20h), mẫu xác nhận đơn; sổ khách hàng chung cho đơn app và Zalo; tối đa 4 đơn nhóm lớn mỗi ngày.", "kpi": "Không lỗi đơn nhóm; 80+ liên hệ Zalo mới.", "budget_vnd": 7000000, "budget_allocation_percent": 20.0, "moscow_tag": "MUST_HAVE" },
   { "p_name": "People", "action_bullet": "Hướng dẫn nhân viên quy trình xử lý phàn nàn 3 bước (nhận lỗi → chuyển Zalo → giải pháp cụ thể) và phản hồi review trong 48 giờ.", "kpi": "100% review được phản hồi trong 48 giờ.", "budget_vnd": 2000000, "budget_allocation_percent": 5.7, "moscow_tag": "COULD_HAVE" }
  ],
  "total_budget_used": 35000000,
  "task_ready_checklist": ["Chủ duyệt 3 món chủ lực và giá gói tháng", "In 2.000 thẻ QR mã riêng", "Lịch đăng thực đơn ngày trước 10h00", "Mẫu trả lời Zalo và quy trình phàn nàn 3 bước", "Đặt lịch 1 buổi chụp ảnh món buổi sáng"]
 },
 "cfo_risk": {
  "cfo_comment": "Đợt 1 chi 35 triệu trong 6 tuần, tức khoảng 25 triệu/tháng — đúng trần trên 15–25 triệu của hồ sơ, bằng khoảng 3,7% doanh thu. 74% ngân sách đi vào các khoản đo được bằng mã riêng (quảng cáo, thẻ QR, Zalo). Chưa duyệt bất kỳ khoản nào cần designer hay đội content chuyên trách vì doanh nghiệp chưa có.",
  "risk_assessment": [
   { "risk_scenario": "Quá tải bếp giờ cao điểm 11h15–12h45 khi đơn nhóm tăng.", "trigger_point_metric": "Trễ đơn trên 15 phút hoặc hơn 4 đơn nhóm lớn (10+ người) trong một ngày.", "contingency_plan_b": "Nhận đơn nhóm đặt trước từ 10h00, giao sớm 11h00; ngừng nhận đơn nhóm mới khi đủ 4 đơn/ngày." },
   { "risk_scenario": "Giá thịt heo, gà tăng giữa tháng 1 làm giảm biên lợi nhuận combo Tết.", "trigger_point_metric": "Giá nguyên liệu chính tăng hơn 10% so với lúc báo giá.", "contingency_plan_b": "Chốt giá với nhà cung cấp trước 28/12 cho các đơn đã xác nhận; đổi món trong combo theo nguyên liệu sẵn có." },
   { "risk_scenario": "Khách app không chuyển sang Zalo, ngân sách thẻ QR không hiệu quả.", "trigger_point_metric": "Dưới 10% mã QR được dùng sau 3 tuần.", "contingency_plan_b": "Đổi ưu đãi trên thẻ (tặng đồ uống ở đơn Zalo đầu tiên), dồn phần còn lại sang đơn nhóm văn phòng." }
  ]
 }
};

const DEMO_EXPERT_DATA = IS_TEA ? TEA_EXPERT_DATA : DEMO_EXPERT_DATA_BEP;

type MarketSignal = { kind: string; title: string; source: string; url?: string; date?: string; is_new?: boolean };

const SIGNAL_LABELS: Record<string, string> = {
 product: 'Sản phẩm', competitor: 'Đối thủ', industry: 'Ngành', tiktok: 'TikTok',
 social_trend: 'Trend MXH', youtube: 'YouTube', youtube_trending: 'YouTube', facebook: 'Facebook',
};

export default function ExecutiveReport() {
 const { wizardAnswers, tacticsPlan, debateLogs, brandDNA } = useFormStore();
 const { t, language } = useLanguage();

 const planData = (tacticsPlan && Object.keys(tacticsPlan).length > 0) ? tacticsPlan : DEMO_EXPERT_DATA;
 
 const goal = planData.goal_setting || DEMO_EXPERT_DATA.goal_setting;
 const audit = planData.situation_audit || DEMO_EXPERT_DATA.situation_audit;
 const strategy = planData.strategy || DEMO_EXPERT_DATA.strategy;
 const tactics = planData.tactics || DEMO_EXPERT_DATA.tactics;
 const cfo = planData.cfo_risk || DEMO_EXPERT_DATA.cfo_risk;
 const brandName = brandDNA?.brand_name || wizardAnswers?.company_name || wizardAnswers?.industry || (IS_TEA ? 'Hộ chè' : 'BrandFlow Client');
 // Backend trả 2 trường này ở cấp ngoài cùng của plan (engine_adapters.final_plan)
 const trendOpportunities: string[] = planData.trend_opportunities || [];
 const marketSignals: MarketSignal[] = planData.market_signals || [];
 const marketScannedAt: string | undefined = planData.market_scanned_at;

 const budgetPieData = React.useMemo(() => {
  if (!tactics || !tactics.tactics_7ps) return [];
  return tactics.tactics_7ps.map((act: any) => ({
   name: act.p_name,
   value: act.budget_vnd
  }));
 }, [tactics]);

 const barChartData = [
  { name: 'Tháng 1', Rev: 1200, Margin: 60 },
  { name: 'Tháng 2', Rev: 1800, Margin: 65 },
  { name: 'Tháng 3', Rev: 2500, Margin: 70 },
  { name: 'Tháng 4', Rev: 2900, Margin: 72 },
  { name: 'Tháng 5', Rev: 3400, Margin: 73 },
  { name: 'Tháng 6', Rev: 3800, Margin: 73.5 },
 ];

 // Modern McKinsey/BCG aesthetic report class
 const pageClass = "w-full max-w-[210mm] mx-auto bg-white text-slate-900 shadow-2xl print:shadow-none print:m-0 relative overflow-hidden font-inter mb-12 print:mb-0 print:break-after-page rounded-sm border border-slate-200/60";
 const innerPageClass = "p-[15mm] sm:p-[20mm] flex flex-col h-full";
 
 const LoraFont = 'font-lora';
 const InterFont = 'font-inter';

 return (
  <div className="flex flex-col items-center pb-8 print:pb-0 bg-slate-100/50 py-12">
   
   {/* ── FONT INJECTION ── */}
   <style dangerouslySetInnerHTML={{__html: `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&display=swap');
    .font-inter { font-family: 'Inter', sans-serif; }
    .font-lora { font-family: 'Lora', serif; }
    .report-gradient { background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); }
    .glass-panel { background: rgba(255,255,255,0.8); backdrop-filter: blur(12px); border: 1px solid rgba(0,0,0,0.05); }
   `}} />

   {/* ════════════════════════════════════════════════
     PAGE 1: COVER
   ════════════════════════════════════════════════ */}
   <div className={`${pageClass} min-h-[100vh] sm:min-h-[297mm] flex flex-col report-gradient text-white`}>
    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[100px]"></div>
    <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px]"></div>
    
    <div className="relative z-10 p-[20mm] flex flex-col h-full flex-1">
     <div className="flex justify-between items-start mb-24">
      <div className="font-inter font-black text-3xl tracking-tighter flex items-center text-white">
       <Zap className="w-8 h-8 mr-2 text-teal-400" />
       BRANDFLOW
      </div>
      <div className="text-right">
       <div className="text-[10px] font-inter font-bold text-teal-400 uppercase tracking-widest border border-teal-400/30 bg-teal-400/10 px-3 py-1.5 inline-block rounded-full">
        Strictly Confidential
       </div>
      </div>
     </div>
     
     <div className="mt-auto mb-32 max-w-[85%]">
      <div className="flex items-center gap-3 mb-6">
       <div className="h-px w-12 bg-teal-400"></div>
       <h2 className="text-teal-400 font-inter font-bold uppercase tracking-[0.2em] text-xs">Strategic Marketing Plan & Growth Thesis</h2>
      </div>
      <h1 className={`${LoraFont} text-5xl sm:text-[64px] font-bold text-white tracking-tight leading-[1.05] mb-8`}>
       Báo Cáo<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-400">Kế Hoạch Chiến Lược</span>
      </h1>
      <p className={`${InterFont} text-slate-300 text-lg leading-relaxed max-w-xl font-light`}>
       Tài liệu hoạch định chiến lược kinh doanh và Marketing tổng thể, được sinh tự động bởi hệ thống Multi-Trợ lý AI AI (CEO, CMO, CFO, COO) dựa trên nguồn lực lõi của doanh nghiệp.
      </p>
     </div>
     
     <div className="flex justify-between items-end border-t border-slate-700/50 pt-8 mt-auto">
      <div>
       <div className={`${InterFont} text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-[0.15em]`}>Prepared for</div>
       <div className={`${LoraFont} font-bold text-white text-2xl mb-1`}>{brandName}</div>
       <div className={`${InterFont} text-xs text-teal-400 font-medium`}>{wizardAnswers.industry || 'Food & Beverage / Wellness'}</div>
      </div>
      <div className="text-right">
       <div className={`${InterFont} text-[10px] text-slate-400 uppercase font-bold mb-2 tracking-[0.15em]`}>Date Published</div>
       <div className={`${InterFont} font-bold text-white text-lg`}>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
      </div>
     </div>
    </div>
   </div>

   {/* ════════════════════════════════════════════════
     PAGE 2: EXECUTIVE SUMMARY & STRATEGIC FOUNDATION
   ════════════════════════════════════════════════ */}
   <div className={`${pageClass}`}>
    <div className={innerPageClass}>
     {/* Header */}
     <header className="border-b border-slate-200 pb-4 mb-8 flex justify-between items-end shrink-0">
      <div className={`${InterFont} text-lg font-black text-slate-900 uppercase tracking-tighter`}>BRANDFLOW</div>
      <div className={`${InterFont} text-slate-400 font-bold text-[9px] tracking-[0.2em] uppercase`}>01 / Strategic Foundation & Objectives</div>
     </header>

     <div className="flex-1">
      {/* Mission Statement */}
      <section className="mb-10">
       <div className="flex items-center mb-6">
        <Target className="w-5 h-5 text-teal-600 mr-3" />
        <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Sứ mệnh & Định vị cốt lõi</h2>
       </div>
       <div className="bg-slate-50 border-l-4 border-teal-600 p-6 rounded-r-lg">
        <p className={`${LoraFont} text-slate-800 text-lg sm:text-xl leading-[1.7] italic`}>
         &quot;{goal.mission_statement}&quot;
        </p>
       </div>
      </section>

      {/* Core Competencies (VRIO) */}
      <section className="mb-10">
       <div className="flex items-center mb-6">
        <ShieldAlert className="w-5 h-5 text-teal-600 mr-3" />
        <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Phân tích Năng lực Lõi (VRIO Framework)</h2>
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goal.core_competencies.map((c: any, i: number) => (
         <div key={i} className="glass-panel p-5 rounded-lg">
          <div className="flex items-start">
           <div className="flex-1">
            <div className="flex items-center mb-2">
             <span className={`${InterFont} text-[10px] font-black uppercase tracking-widest text-teal-600`}>Năng lực {i+1}</span>
             {c.is_vrio && <span className={`${InterFont} ml-3 text-[8px] bg-slate-900 text-white px-2 py-0.5 rounded-sm font-bold uppercase tracking-widest`}>Lợi thế Bền vững (VRIO)</span>}
            </div>
            <p className={`${InterFont} text-sm text-slate-700 leading-[1.6]`}>{c.competency}</p>
           </div>
          </div>
         </div>
        ))}
       </div>
      </section>

      {/* Objectives */}
      <section>
       <div className="flex items-center mb-6">
        <TrendingUp className="w-5 h-5 text-teal-600 mr-3" />
        <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Tuyên ngôn Mục tiêu (Business Objectives)</h2>
       </div>
       
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-sm">
         <h3 className={`${InterFont} font-black text-slate-900 mb-4 text-xs uppercase tracking-widest border-b border-slate-100 pb-3 flex items-center`}>
          <BarChart3 className="w-4 h-4 mr-2 text-blue-600" /> Mục tiêu Tài chính (Financial)
         </h3>
         <ul className="space-y-3">
          {goal.objectives.financial_goals.map((g: string, i: number) => (
           <li key={i} className="flex items-start">
            <CheckCircle2 className="w-4 h-4 text-blue-500 mr-3 mt-0.5 shrink-0" />
            <span className={`${InterFont} text-sm text-slate-600 leading-relaxed`}>{g}</span>
           </li>
          ))}
         </ul>
        </div>
        
        <div className="border border-slate-200 rounded-lg p-6 bg-white shadow-sm">
         <h3 className={`${InterFont} font-black text-slate-900 mb-4 text-xs uppercase tracking-widest border-b border-slate-100 pb-3 flex items-center`}>
          <Globe className="w-4 h-4 mr-2 text-teal-600" /> Mục tiêu Marketing & Thị phần
         </h3>
         <ul className="space-y-3">
          {goal.objectives.marketing_goals.map((g: string, i: number) => (
           <li key={i} className="flex items-start">
            <CheckCircle2 className="w-4 h-4 text-teal-500 mr-3 mt-0.5 shrink-0" />
            <span className={`${InterFont} text-sm text-slate-600 leading-relaxed`}>{g}</span>
           </li>
          ))}
         </ul>
        </div>
       </div>

       {/* CAC LTV & Red Lines */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 border border-slate-200 rounded-lg p-5 bg-slate-50">
         <div className={`${InterFont} text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2`}>Unit Economics (CAC:LTV)</div>
         <p className={`${InterFont} text-sm text-slate-700 leading-relaxed font-medium`}>{goal.objectives.cac_ltv_analysis}</p>
        </div>
        <div className="lg:col-span-2 border border-red-200 rounded-lg p-5 bg-red-50/30">
         <div className={`${InterFont} text-[10px] font-black text-red-600 uppercase tracking-widest mb-3 flex items-center`}>
          <AlertTriangle className="w-3 h-3 mr-1.5" /> Lằn Ranh Đỏ (Red Lines)
         </div>
         <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {goal.red_lines.map((g: string, i: number) => (
           <li key={i} className="flex items-start">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2 mt-1.5 shrink-0" />
            <span className={`${InterFont} text-[11px] text-slate-700 leading-relaxed`}>{g}</span>
           </li>
          ))}
         </ul>
        </div>
       </div>
      </section>
     </div>
     
     <footer className="border-t border-slate-200 pt-4 mt-12 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest">
      <span>{IS_TEA ? `${BRAND} · Kế hoạch marketing` : 'BrandFlow Strategic Report'}</span>
      <span>Page 1</span>
     </footer>
    </div>
   </div>

   {/* ════════════════════════════════════════════════
     PAGE 3: AUDIENCE & POSITIONING
   ════════════════════════════════════════════════ */}
   <div className={`${pageClass}`}>
    <div className={innerPageClass}>
     <header className="border-b border-slate-200 pb-4 mb-8 flex justify-between items-end shrink-0">
      <div className={`${InterFont} text-lg font-black text-slate-900 uppercase tracking-tighter`}>BRANDFLOW</div>
      <div className={`${InterFont} text-slate-400 font-bold text-[9px] tracking-[0.2em] uppercase`}>02 / Market Analysis & Positioning</div>
     </header>

     <div className="flex-1">
      {/* Directional Policy */}
      <section className="mb-10">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-900 text-white p-6">
         <div className={`${InterFont} text-[9px] text-teal-400 font-black uppercase tracking-widest mb-3 flex items-center`}><Flame className="w-3 h-3 mr-2"/> Market Attractiveness</div>
         <p className={`${InterFont} text-sm leading-relaxed`}>{audit.directional_policy.market_attractiveness}</p>
        </div>
        <div className="bg-slate-800 text-white p-6 border-l border-slate-700">
         <div className={`${InterFont} text-[9px] text-teal-400 font-black uppercase tracking-widest mb-3 flex items-center`}><Cpu className="w-3 h-3 mr-2"/> Business Strength</div>
         <p className={`${InterFont} text-sm leading-relaxed`}>{audit.directional_policy.business_strength}</p>
        </div>
        <div className="bg-teal-600 text-white p-6">
         <div className={`${InterFont} text-[9px] text-teal-100 font-black uppercase tracking-widest mb-3 flex items-center`}><ArrowUpRight className="w-3 h-3 mr-2"/> Investment Decision</div>
         <p className={`${InterFont} text-sm font-bold leading-relaxed`}>{audit.directional_policy.investment_decision}</p>
        </div>
       </div>
      </section>

      {/* Trend đang lên — chỉ có ở kế hoạch thật (bản demo không có), kèm nguồn để người đọc tự kiểm chứng */}
      {(trendOpportunities.length > 0 || marketSignals.length > 0) && (
       <section className="mb-10">
        <div className="flex items-center mb-4">
         <TrendingUp className="w-5 h-5 text-teal-600 mr-3" />
         <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Trend đang lên & Tín hiệu thị trường</h2>
        </div>
        {trendOpportunities.length > 0 && (
         <ol className="space-y-2 mb-5">
          {trendOpportunities.map((trend, i) => (
           <li key={i} className="flex items-start border-l-4 border-teal-500 bg-teal-50/60 px-4 py-3 rounded-r-md">
            <span className={`${InterFont} text-[10px] font-black text-teal-700 mr-3 mt-0.5`}>{String(i + 1).padStart(2, '0')}</span>
            <span className={`${InterFont} text-xs text-slate-700 leading-relaxed`}>{trend}</span>
           </li>
          ))}
         </ol>
        )}
        {marketSignals.length > 0 && (
         <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className={`${InterFont} bg-slate-50 border-b border-slate-200 px-4 py-2 text-[9px] text-slate-500 font-bold uppercase tracking-widest`}>
           Nguồn tín hiệu 7 ngày qua{marketScannedAt ? ` · quét lúc ${marketScannedAt}` : ''}
          </div>
          <ul className="divide-y divide-slate-100">
           {marketSignals.slice(0, 8).map((s, i) => (
            <li key={i} className="px-4 py-2 flex items-start gap-3">
             <span className={`${InterFont} shrink-0 w-24 text-[9px] font-bold uppercase tracking-wider text-slate-400 pt-0.5`}>
              {SIGNAL_LABELS[s.kind] || s.kind}{s.is_new ? <span className="ml-1 text-rose-500">· Mới</span> : null}
             </span>
             <span className={`${InterFont} text-xs text-slate-700 leading-relaxed flex-1`}>
              {/^https:\/\//.test(s.url || '') ? (
               <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-teal-700 hover:underline">{s.title}</a>
              ) : s.title}
              <span className="text-slate-400"> — {s.source}{s.date ? `, ${s.date.slice(0, 10)}` : ''}</span>
             </span>
            </li>
           ))}
          </ul>
         </div>
        )}
       </section>
      )}

      {/* Target Audience */}
      <section>
       <div className="flex items-center mb-6">
        <Briefcase className="w-5 h-5 text-teal-600 mr-3" />
        <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Chân dung Khách hàng Mục tiêu (Target Audience)</h2>
       </div>
       
       <div className="space-y-6">
        {audit.target_segments.map((seg: any, i: number) => (
         <div key={i} className="border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm">
          <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex justify-between items-center">
           <div className={`${InterFont} font-black text-slate-900 text-xs uppercase tracking-widest`}>
            {seg.segment_name}
           </div>
           <div className={`${InterFont} text-[9px] text-slate-500 font-bold uppercase`}>Segment {i+1}</div>
          </div>
          <div className="p-5">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-5">
            {seg.dmu_profiles.map((dmu: any, j: number) => (
             <React.Fragment key={j}>
              <div>
               <div className={`${InterFont} text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2 border-b border-slate-100 pb-1 flex items-center`}>
                <AlertTriangle className="w-3 h-3 mr-1.5 text-orange-500"/> Pain Points (Nỗi đau)
               </div>
               <ul className="space-y-2">
                {dmu.pain_points.map((p: string, k: number) => (
                 <li key={k} className="flex items-start">
                  <span className="w-1 h-1 rounded-full bg-orange-400 mr-2 mt-1.5 shrink-0" />
                  <span className={`${InterFont} text-xs text-slate-600 leading-relaxed`}>{p}</span>
                 </li>
                ))}
               </ul>
              </div>
              <div>
               <div className={`${InterFont} text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2 border-b border-slate-100 pb-1 flex items-center`}>
                <Target className="w-3 h-3 mr-1.5 text-teal-500"/> Decision Drivers (Động lực)
               </div>
               <ul className="space-y-2">
                {dmu.decision_drivers.map((d: string, k: number) => (
                 <li key={k} className="flex items-start">
                  <span className="w-1 h-1 rounded-full bg-teal-500 mr-2 mt-1.5 shrink-0" />
                  <span className={`${InterFont} text-xs text-slate-600 leading-relaxed`}>{d}</span>
                 </li>
                ))}
               </ul>
              </div>
             </React.Fragment>
            ))}
           </div>
           <div className="bg-slate-900 text-white p-4 rounded-md">
            <div className={`${InterFont} text-[9px] text-teal-400 font-black uppercase tracking-widest mb-1`}>Value Proposition (Tuyên ngôn giá trị)</div>
            <div className={`${LoraFont} text-sm leading-relaxed italic`}>{seg.value_proposition}</div>
           </div>
          </div>
         </div>
        ))}
       </div>
      </section>
     </div>
     
     <footer className="border-t border-slate-200 pt-4 mt-12 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest">
      <span>{IS_TEA ? `${BRAND} · Kế hoạch marketing` : 'BrandFlow Strategic Report'}</span>
      <span>Page 2</span>
     </footer>
    </div>
   </div>

   {/* ════════════════════════════════════════════════
     PAGE 4: TACTICS, BUDGET & RISK
   ════════════════════════════════════════════════ */}
   <div className={`${pageClass}`}>
    <div className={innerPageClass}>
     <header className="border-b border-slate-200 pb-4 mb-8 flex justify-between items-end shrink-0">
      <div className={`${InterFont} text-lg font-black text-slate-900 uppercase tracking-tighter`}>BRANDFLOW</div>
      <div className={`${InterFont} text-slate-400 font-bold text-[9px] tracking-[0.2em] uppercase`}>03 / Execution, Budget & Risk</div>
     </header>

     <div className="flex-1">
      {/* Budget & Data Visualization */}
      <section className="mb-10">
       <div className="flex items-center mb-6">
        <Layers className="w-5 h-5 text-teal-600 mr-3" />
        <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Phân bổ Ngân sách 7Ps (Zero-Based Budgeting)</h2>
       </div>
       
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="flex flex-col justify-center">
         <div className={`${InterFont} text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1`}>Total Investment Budget</div>
         <div className={`${InterFont} text-4xl font-black text-slate-900 mb-6 tracking-tight`}>
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(tactics.total_budget_used)}
         </div>
         
         <div className="w-full h-3 flex bg-slate-100 rounded-full overflow-hidden mb-6 border border-slate-200">
          {tactics.tactics_7ps.map((t: any, i: number) => (
           <div key={i} style={{ width: `${t.budget_allocation_percent}%`, background: COLORS[i % COLORS.length] }} className="h-full border-r border-white/20" />
          ))}
         </div>
         
         <div className="grid grid-cols-2 gap-y-3 gap-x-4">
          {tactics.tactics_7ps.map((t: any, i: number) => (
           <div key={i} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
            <span className={`${InterFont} text-[11px] text-slate-600 uppercase font-bold truncate`}>{t.p_name}</span>
            <span className={`${InterFont} ml-auto font-black text-slate-900 text-xs`}>{t.budget_allocation_percent}%</span>
           </div>
          ))}
         </div>
        </div>
        
        <div className="h-[250px] border border-slate-100 rounded-lg bg-slate-50/50 p-4 flex flex-col">
         <div className={`${InterFont} text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center mb-2`}>Dự phóng Tăng trưởng Doanh thu (6 Tháng)</div>
         <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
           <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b', fontFamily: 'Inter'}} />
           <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b', fontFamily: 'Inter'}} />
           <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
           <Bar yAxisId="left" dataKey="Rev" name="Revenue (Triệu VNĐ)" fill="#0f766e" radius={[4, 4, 0, 0]} />
          </BarChart>
         </ResponsiveContainer>
        </div>
       </div>

       {/* Tactics Table */}
       <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse">
         <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-slate-900">
           <th className={`${InterFont} py-3 px-4 font-black text-[10px] uppercase tracking-widest border-r border-slate-200 w-[15%]`}>Initiative</th>
           <th className={`${InterFont} py-3 px-4 font-black text-[10px] uppercase tracking-widest border-r border-slate-200 w-[55%]`}>Action Plan & KPIs</th>
           <th className={`${InterFont} py-3 px-4 font-black text-[10px] uppercase tracking-widest border-r border-slate-200 text-center w-[15%]`}>Priority</th>
           <th className={`${InterFont} py-3 px-4 font-black text-[10px] uppercase tracking-widest text-right w-[15%]`}>Budget</th>
          </tr>
         </thead>
         <tbody>
          {tactics.tactics_7ps.map((task: any, idx: number) => (
           <tr key={idx} className="border-b border-slate-100 last:border-none hover:bg-slate-50/50 transition-colors">
            <td className={`${InterFont} py-3 px-4 font-bold text-slate-900 text-xs border-r border-slate-100 uppercase`}>
             <span className="px-2 py-1 bg-slate-100 rounded text-[10px]">{task.p_name}</span>
            </td>
            <td className={`${InterFont} py-3 px-4 text-xs text-slate-700 leading-relaxed border-r border-slate-100`}>
             <span className="font-medium">{task.action_bullet}</span>
             <div className="mt-1.5 flex items-center text-teal-600 font-bold bg-teal-50 inline-block px-2 py-0.5 rounded-sm text-[10px]">
              <Compass className="w-3 h-3 mr-1" /> KPI: {task.kpi}
             </div>
            </td>
            <td className="py-3 px-4 text-center border-r border-slate-100">
             <span className={`${InterFont} font-black text-[9px] uppercase tracking-widest px-2 py-1 rounded-sm ${
              task.moscow_tag === 'MUST_HAVE' ? 'bg-slate-900 text-white' : 
              task.moscow_tag === 'SHOULD_HAVE' ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-400'
             }`}>
              {task.moscow_tag?.replace('_',' ')}
             </span>
            </td>
            <td className={`${InterFont} py-3 px-4 text-right font-black text-slate-900 text-xs`}>
             {new Intl.NumberFormat('vi-VN').format(task.budget_vnd)}
            </td>
           </tr>
          ))}
         </tbody>
        </table>
       </div>
      </section>

      {/* CFO Risk Assessment */}
      <section>
       <div className="flex items-center mb-6">
        <ShieldAlert className="w-5 h-5 text-teal-600 mr-3" />
        <h2 className={`${InterFont} text-sm font-black text-slate-900 uppercase tracking-widest`}>Quản trị Rủi ro & Báo cáo CFO (Risk Management)</h2>
       </div>
       <div className="border border-slate-200 rounded-lg overflow-hidden">
        <div className="bg-slate-900 p-5">
         <div className={`${InterFont} text-[10px] font-black text-teal-400 uppercase tracking-widest mb-2 flex items-center`}>
          <MessageSquare className="w-3 h-3 mr-1.5" /> CFO Executive Memo
         </div>
         <div className={`${LoraFont} text-sm text-slate-300 italic leading-relaxed`}>&quot; {cfo.cfo_comment} &quot;</div>
        </div>
        <div className="p-5 grid grid-cols-1 gap-5 bg-white">
         {cfo.risk_assessment.map((risk: any, i: number) => (
          <div key={i} className="border border-slate-100 rounded-lg p-4 bg-slate-50/50">
           <div className={`${InterFont} font-black text-slate-900 mb-1 text-[11px] uppercase tracking-wider`}>Risk {i+1}: {risk.risk_scenario.split(':')[0]}</div>
           <div className={`${InterFont} text-xs text-slate-600 mb-4 leading-relaxed`}>{risk.risk_scenario.split(':')[1] || risk.risk_scenario}</div>
           
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 rounded overflow-hidden">
            <div className="bg-white p-3">
             <span className={`${InterFont} text-[9px] text-red-500 font-black uppercase tracking-widest block mb-1`}>Trigger Point (Ngưỡng báo động)</span>
             <span className={`${InterFont} text-[11px] text-slate-800 font-medium`}>{risk.trigger_point_metric}</span>
            </div>
            <div className="bg-teal-50 p-3">
             <span className={`${InterFont} text-[9px] text-teal-700 font-black uppercase tracking-widest block mb-1`}>Contingency (Kế hoạch Plan B)</span>
             <span className={`${InterFont} text-[11px] text-teal-900 font-bold leading-relaxed`}>{risk.contingency_plan_b}</span>
            </div>
           </div>
          </div>
         ))}
        </div>
       </div>
      </section>
     </div>
     
     <footer className="border-t border-slate-200 pt-4 mt-12 flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest">
      <span>{IS_TEA ? `${BRAND} · Kế hoạch marketing` : 'BrandFlow Strategic Report'}</span>
      <span>Page 3</span>
     </footer>
    </div>
   </div>

  </div>
 );
}
