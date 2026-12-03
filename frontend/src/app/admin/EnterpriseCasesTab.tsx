"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, Legend, ReferenceLine, BarChart, Cell
} from 'recharts';
import {
  Building2, DollarSign, TrendingUp, ShieldCheck, Clock, Layers,
  CheckCircle2, AlertTriangle, Sparkles, CalendarDays,
  Target, Cpu, FileSpreadsheet, ArrowUpRight, Filter,
  Zap, Award, HelpCircle, Lock, ArrowRight, Flame
} from 'lucide-react';

export type EnterpriseCaseId = 'ameka' | 'kitelabs' | 'lamthao';

interface PnlRow {
  code: string;
  label: string;
  baseline: number | string;
  m1: number | string;
  m2: number | string;
  m3: number | string;
  quarter: number | string;
  growth: string;
  kind: 'normal' | 'cost' | 'subtotal' | 'profit' | 'ratio';
  driver: string;
}

interface ChannelRow {
  channel: string;
  role: string;
  m1Spend: number;
  m1Roas: number;
  m2Spend: number;
  m2Roas: number;
  m3Spend: number;
  m3Roas: number;
  mechanism: string;
}

interface FunnelRow {
  stage: string;
  metric: string;
  baseline: string;
  m1: string;
  m2: string;
  m3: string;
  quarter: string;
  delta: string;
  positive?: boolean;
  source: string;
}

interface GanttTask {
  code: string;
  name: string;
  feature: string;
  owner: string;
  oldSla: string;
  newSla: string;
  weeks: (0 | 1 | 2)[];
  deliverable: string;
}

interface ContingencyEvent {
  week: string;
  trigger: string;
  action: string;
  modules: string;
  impact: string;
}

interface DirectMetricProof {
  metricName: string;
  beforeVal: string;
  brandflowVal: string;
  engineFn: string;
  whyChatbotFails: string;
  cLevelHook: string;
}

interface BridgeMultiplier {
  brandflowTrigger: string;
  operationalShift: string;
  financialOutcome: string;
  deltaHighlight: string;
}

interface WaterfallBridgeItem {
  step: string;
  valueM: number;
  fill: string;
  note: string;
}

interface AttributionStory {
  saasCostQuarterVnd: number;
  hardCashSavedQuarterVnd: number;
  paybackTimeLabel: string;
  hardSavingsMultiple: string;
  totalIncrementalNmcVnd: number;
  robsMultiple: string; // Return on BrandFlow Subscription
  organicBaselineRevM: number;
  brandflowLiftRevM: number;
  execPitchOneLiner: string;
  tier1DirectMetrics: DirectMetricProof[];
  tier2BridgeMultipliers: BridgeMultiplier[];
  nmcWaterfallM: WaterfallBridgeItem[];
}

interface EnterpriseCaseData {
  id: EnterpriseCaseId;
  shortName: string;
  fullName: string;
  badge: string;
  sector: string;
  teamSize: number;
  monthlyCapVnd: number;
  quarterlyTargetVnd: number;
  quarterlyActualVnd: number;
  swotScore: number;
  gapVnd: number;
  accentColor: string;
  attribution: AttributionStory;
  interceptorAudit: {
    rawProposalVnd: number;
    lockedBudgetVnd: number;
    overflowSavedVnd: number;
    quarterTotalSavedVnd: number;
    actions: string[];
  };
  chartSeries: {
    period: string;
    netRevM: number;
    grossProfitM: number;
    nmcM: number;
    ebitdaM: number;
    ltvCac: number;
    lossProb: number;
  }[];
  pnl: PnlRow[];
  channels: ChannelRow[];
  blendedRoas: [number, number, number];
  funnel: FunnelRow[];
  gantt: GanttTask[];
  contingencies: ContingencyEvent[];
}

const fmtVnd = (v: number | string) => {
  if (typeof v === 'string') return v;
  const sign = v < 0 ? '-' : '';
  return `${sign}${Math.abs(v).toLocaleString('vi-VN')}đ`;
};

const fmtCompact = (v: number) => {
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)} tỷ`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)} tr`;
  return `${sign}${abs.toLocaleString('vi-VN')}đ`;
};

const ENTERPRISE_CASES: Record<EnterpriseCaseId, EnterpriseCaseData> = {
  ameka: {
    id: 'ameka',
    shortName: 'AMEKA',
    fullName: 'Công ty TNHH Ameka (Thương mại & Phân phối B2B2C)',
    badge: '15 Nhân sự MKT · In-house Dept',
    sector: 'Thương mại & Đại lý phân phối đa SKU',
    teamSize: 15,
    monthlyCapVnd: 100_000_000,
    quarterlyTargetVnd: 4_200_000_000,
    quarterlyActualVnd: 4_260_000_000,
    swotScore: 6.35,
    gapVnd: 1_050_000_000,
    accentColor: '#10B981',
    attribution: {
      saasCostQuarterVnd: 15_000_000,
      hardCashSavedQuarterVnd: 79_000_000,
      paybackTimeLabel: '5,5 ngày đầu tiên',
      hardSavingsMultiple: '5.3x phí thuê bao',
      totalIncrementalNmcVnd: 540_500_000,
      robsMultiple: '36.0x ROI phần mềm',
      organicBaselineRevM: 3150,
      brandflowLiftRevM: 1110,
      execPitchOneLiner: 'Ngay cả khi chưa tính 1,11 tỷ doanh thu vượt nền tự nhiên, riêng 79 triệu tiền vượt trần KOC & thuê ngoài thiết kế bị BrandFlow cắt bỏ đã gấp 5,3 lần chi phí mua phần mềm cho cả phòng 15 người.',
      tier1DirectMetrics: [
        {
          metricName: 'Độ lệch Vượt Ngân sách (Budget Variance)',
          beforeVal: '+14.5% vượt trần',
          brandflowVal: '0.0% (Khóa tuyệt đối)',
          engineFn: 'python_interceptor() · assert <= 100tr',
          whyChatbotFails: 'ChatGPT/Claude cộng nhầm bảng chi phí và không có quyền ép cắt hạng mục COULD_HAVE.',
          cLevelHook: 'CFO nắm quyền kiểm soát tuyệt đối 300 triệu/quý trước khi tiền rời tài khoản.'
        },
        {
          metricName: 'Thời gian Lập Kế hoạch IMC theo Nhóm SKU',
          beforeVal: '84 giờ (~2 tuần)',
          brandflowVal: '6.5 – 9.0 phút',
          engineFn: 'Multi-Agent DAG + 23 B2B Forms',
          whyChatbotFails: 'Chat rời rạc mất ngữ cảnh giữa phân tích SWOT, tính Gap doanh thu và bảng 7Ps.',
          cLevelHook: 'Giải phóng 420 giờ công/quý của 15 nhân sự để tập trung chăm sóc đại lý & tối ưu chiến dịch.'
        },
        {
          metricName: 'Điểm Sẵn sàng & Truy xuất Dữ liệu Đại lý',
          beforeVal: '35/100 (Excel rời rạc)',
          brandflowVal: '98/100 (92 files SQL)',
          engineFn: 'Data Hub DuckDB + Schema Mapper',
          whyChatbotFails: 'Upload nhiều file Excel lên LLM bị cắt dòng (truncation) và tự bịa tổng tồn kho.',
          cLevelHook: 'Mọi quyết định đẩy hàng đều trích xuất chính xác từ tồn kho và biên lãi thật.'
        },
        {
          metricName: 'Tốc độ Dựng Landing Page Tuyển Đại lý',
          beforeVal: '7 ngày · 15tr/tháng thuê lẻ',
          brandflowVal: '21 giây/trang (12 trang/quý)',
          engineFn: 'Landing Studio · 8-Chapter Genome',
          whyChatbotFails: 'LLM chỉ nhả đoạn code thô thiếu bố cục chuyển đổi và lệch bộ nhận diện thương hiệu.',
          cLevelHook: 'Xóa vĩnh viễn dòng chi phí thuê thiết kế/code ngoài (tiết kiệm cứng 45 triệu/quý).'
        },
        {
          metricName: 'Xác suất Lỗ Dự phóng Trước Giải ngân',
          beforeVal: '~35.0% (Mù mờ rủi ro)',
          brandflowVal: '21.2% (T1) → 0.8% (T3)',
          engineFn: 'simulate_monte_carlo_roi(1000)',
          whyChatbotFails: 'AI thông thường chỉ khen kế hoạch "rất tiềm năng" bằng văn xuôi (Sycophancy).',
          cLevelHook: 'Ban Giám Đốc nhìn thấy phân phối xác suất lỗ 1.000 kịch bản trước khi ký duyệt chi.'
        },
        {
          metricName: 'Số Vòng Họp Phản biện & Quy tắc Tổ chức',
          beforeVal: '4 vòng họp · 0 quy tắc lưu',
          brandflowVal: '1 vòng duyệt · 35 quy tắc RAG',
          engineFn: 'Boardroom Debate + ChromaDB RAG',
          whyChatbotFails: 'Lịch sử nhắc nhở của sếp nằm ở máy cá nhân, tháng sau nhân viên khác lại mắc lỗi cũ.',
          cLevelHook: 'Tài sản hóa trí tuệ quản trị riêng của Ameka, nhân sự nghỉ việc không mất quy trình.'
        }
      ],
      tier2BridgeMultipliers: [
        {
          brandflowTrigger: 'Data Hub SQL chỉ ra Top 20% SKU biên lãi cao + 6 mã đọng vốn (Tuần 1 & Tuần 7)',
          operationalShift: 'Tổ Trade & Ads dồn 70% ngân sách vào nhóm combo biên cao thay vì chạy dàn trải',
          financialOutcome: 'Tỷ lệ Giá vốn (COGS) giảm từ 62% xuống 60% trên toàn bộ doanh thu',
          deltaHighlight: '+2.0% Gross Margin (+85,2tr lãi gộp thêm)'
        },
        {
          brandflowTrigger: 'Onboarding DNA + Content Lab giữ độ khớp giọng thương hiệu ở mức 97,2%',
          operationalShift: 'Điểm chất lượng mẫu quảng cáo (Ad Relevance) tăng trên Meta & Shopee/TikTok',
          financialOutcome: 'CPC bình quân giảm từ 5.800đ xuống 4.350đ, kéo thêm +26,3% lượt nhấp cùng ngân sách',
          deltaHighlight: '-25.0% CPC · +15.000 Clicks chất lượng'
        },
        {
          brandflowTrigger: 'Landing Studio xuất bản 12 trang đích chuyên biệt cho từng ngành hàng sỉ',
          operationalShift: 'Mỗi tệp đại lý nhìn thấy đúng bảng chiết khấu & bài toán vốn của ngành mình',
          financialOutcome: 'Tỷ lệ chuyển đổi trang đích (LP CVR) tăng vọt từ 2,40% lên 4,30%',
          deltaHighlight: '+79.2% CVR · CAC giảm sâu -48.4%'
        },
        {
          brandflowTrigger: 'Form B4 Contingency cài sẵn lằn ranh đỏ của CFO (cảnh báo khi CPM tăng >25%)',
          operationalShift: 'Ở Tuần 3, rút ngay 8tr khỏi Facebook tệp lạnh chuyển sang Shopee/Zalo ấm trong 24h',
          financialOutcome: 'Ngăn chặn đứt gãy đơn hàng giữa kỳ mà vẫn khóa chặt trần 100 triệu/tháng',
          deltaHighlight: 'Bảo vệ ~31 triệu doanh thu ở Tuần 3'
        }
      ],
      nmcWaterfallM: [
        { step: '1. NMC Nền tự nhiên (Không BF)', valueM: 270.0, fill: '#64748B', note: 'Nền quý cũ 256,5tr + tăng trưởng tự nhiên 5% của thị trường' },
        { step: '2. (+) Cắt thuê ngoài & Chặn chi lố', valueM: 79.0, fill: '#F59E0B', note: '100% do Interceptor + Design/Landing Studio tiết kiệm trực tiếp' },
        { step: '3. (+) Tối ưu rổ hàng biên cao', valueM: 85.2, fill: '#06B6D4', note: 'Đóng góp từ Data Hub DuckDB nâng biên gộp 38% → 40%' },
        { step: '4. (+) Tăng tốc Phễu LP & Retention', valueM: 391.3, fill: '#10B981', note: 'Cộng hưởng Landing 8 chương + Content Lab + 5 Custom Agents' },
        { step: '5. (-) Phí thuê bao BrandFlow Quý', valueM: -15.0, fill: '#F43F5E', note: 'Chi phí đầu tư gói phòng ban 15 nhân sự (5tr/tháng)' },
        { step: '6. (=) TỔNG NMC THỰC ĐẠT QUÝ', valueM: 810.5, fill: '#8B5CF6', note: 'Tăng gấp 3,0x so với để doanh nghiệp tự vận hành thủ công!' },
      ]
    },
    interceptorAudit: {
      rawProposalVnd: 114_000_000,
      lockedBudgetVnd: 100_000_000,
      overflowSavedVnd: 14_000_000,
      quarterTotalSavedVnd: 79_000_000,
      actions: [
        'Tháng 1: Ép giá hạng mục COULD_HAVE "Booking KOC review đại trà chưa kiểm chứng" (-14.000.000đ) → Khóa đúng 100.000.000đ.',
        'Cả Quý: Chặn 34.000.000đ đề xuất vượt trần + xóa bỏ 45.000.000đ phí thuê thiết kế/code Landing lẻ bên ngoài.'
      ]
    },
    chartSeries: [
      { period: 'Baseline', netRevM: 1000, grossProfitM: 380.0, nmcM: 85.5, ebitdaM: -54.5, ltvCac: 1.80, lossProb: 35.0 },
      { period: 'Tháng 1', netRevM: 1220, grossProfitM: 463.6, nmcM: 178.6, ebitdaM: 33.6, ltvCac: 2.45, lossProb: 21.2 },
      { period: 'Tháng 2', netRevM: 1410, grossProfitM: 549.9, nmcM: 264.9, ebitdaM: 106.9, ltvCac: 3.81, lossProb: 3.6 },
      { period: 'Tháng 3', netRevM: 1630, grossProfitM: 652.0, nmcM: 367.0, ebitdaM: 195.0, ltvCac: 5.54, lossProb: 0.8 },
    ],
    pnl: [
      { code: 'R1', label: '(+) Doanh thu gộp (Gross Revenue)', baseline: 1_060_000_000, m1: 1_290_000_000, m2: 1_488_000_000, m3: 1_715_000_000, quarter: 4_493_000_000, growth: '+61.8%', kind: 'normal', driver: 'Data Hub đồng bộ 92 files đại lý & sàn TMĐT' },
      { code: 'R2', label: '(-) Chiết khấu thương mại & Hàng trả lại', baseline: -60_000_000, m1: -70_000_000, m2: -78_000_000, m3: -85_000_000, quarter: -233_000_000, growth: '+41.7%', kind: 'cost', driver: 'Chuẩn hóa bậc chiết khấu sỉ (Form A8/B2)' },
      { code: 'R3', label: '(=) DOANH THU THUẦN (Net Revenue)', baseline: 1_000_000_000, m1: 1_220_000_000, m2: 1_410_000_000, m3: 1_630_000_000, quarter: 4_260_000_000, growth: '+63.0%', kind: 'subtotal', driver: 'Đạt 101,4% KPI Quý (Lấp vượt Gap 1,05 tỷ)' },
      { code: 'R4', label: '(-) Giá vốn hàng bán (COGS)', baseline: -620_000_000, m1: -756_400_000, m2: -860_100_000, m3: -978_000_000, quarter: -2_594_500_000, growth: '+57.7%', kind: 'cost', driver: 'Data Hub đẩy SKU biên cao → COGS giảm 62% về 60%' },
      { code: 'R5', label: '(=) LỢI NHUẬN GỘP (Gross Profit)', baseline: 380_000_000, m1: 463_600_000, m2: 549_900_000, m3: 652_000_000, quarter: 1_665_500_000, growth: '+71.6%', kind: 'subtotal', driver: 'Gross Margin tăng từ 38,0% → 40,0%' },
      { code: 'R7', label: '(-) Ngân sách Chiến dịch MKT (Trong trần)', baseline: -99_500_000, m1: -100_000_000, m2: -100_000_000, m3: -100_000_000, quarter: -300_000_000, growth: '0.0% vượt', kind: 'cost', driver: 'python_interceptor khóa cứng <= 100.000.000đ' },
      { code: 'R8', label: '(-) Chi lố KOC/POSM & Thuê làm Landing lẻ', baseline: -15_000_000, m1: 0, m2: 0, m3: 0, quarter: 0, growth: '-100.0%', kind: 'cost', driver: 'Xóa 15tr/tháng thuê ngoài nhờ Design & Landing Studio' },
      { code: 'R9', label: '(-) Chi phí nền tảng BrandFlow (15 seats)', baseline: 0, m1: -5_000_000, m2: -5_000_000, m3: -5_000_000, quarter: -15_000_000, growth: 'SaaS', kind: 'cost', driver: 'Gói phòng ban phân quyền OWNER/EDITOR/VIEWER' },
      { code: 'R10', label: '(-) Quỹ lương bộ máy MKT In-house (15 NS)', baseline: -180_000_000, m1: -180_000_000, m2: -180_000_000, m3: -180_000_000, quarter: -540_000_000, growth: '0.0%', kind: 'cost', driver: 'Giữ nguyên headcount dù đầu ra tăng 4,5x' },
      { code: 'R11', label: '(=) LỢI NHUẬN ĐÓNG GÓP SAU MKT (NMC)', baseline: 85_500_000, m1: 178_600_000, m2: 264_900_000, m3: 367_000_000, quarter: 810_500_000, growth: '+329.2%', kind: 'profit', driver: 'Biên NMC tăng vọt từ 8,6% → 22,5%' },
      { code: 'R13', label: '(-) Chi phí Kho vận, Bán hàng & G&A khác', baseline: -140_000_000, m1: -145_000_000, m2: -158_000_000, m3: -172_000_000, quarter: -475_000_000, growth: '+22.9%', kind: 'cost', driver: 'Biến phí vận hành theo sản lượng đơn' },
      { code: 'R14', label: '(=) LỢI NHUẬN HOẠT ĐỘNG (EBITDA)', baseline: -54_500_000, m1: 33_600_000, m2: 106_900_000, m3: 195_000_000, quarter: 335_500_000, growth: 'Đảo chiều lãi', kind: 'profit', driver: 'ROS đạt +12,0% vào Tháng 3' },
      { code: 'R16', label: 'Chỉ số MER (Doanh thu thuần / Tổng chi MKT)', baseline: '8.73x', m1: '11.62x', m2: '13.43x', m3: '15.52x', quarter: '13.52x', growth: '+77.8%', kind: 'ratio', driver: '1 đồng chi MKT tạo 15,52 đồng doanh thu thuần' },
    ],
    channels: [
      { channel: 'Shopee Mall & TikTok Shop Ads', role: 'Chuyển đổi đơn lẻ & Combo', m1Spend: 36_000_000, m1Roas: 3.10, m2Spend: 38_000_000, m2Roas: 3.85, m3Spend: 42_000_000, m3Roas: 4.60, mechanism: 'Data Hub lọc top 20% SKU biên cao để dồn ngân sách' },
      { channel: 'Meta Lead Ads (Tuyển Đại lý/Sỉ)', role: 'Thu hút đại lý B2B mới', m1Spend: 24_000_000, m1Roas: 2.80, m2Spend: 26_000_000, m2Roas: 4.10, m3Spend: 28_000_000, m3Roas: 5.40, mechanism: 'Landing Studio sinh 6 trang tuyển sỉ riêng từng nhóm hàng' },
      { channel: 'Google Search High-Intent', role: 'Đón nhu cầu tìm kiếm chủ động', m1Spend: 18_000_000, m1Roas: 2.65, m2Spend: 18_000_000, m2Roas: 3.40, m3Spend: 16_000_000, m3Roas: 4.20, mechanism: 'Content Lab tối ưu cụm từ khóa thương mại chuẩn DNA' },
      { channel: 'Trade Combo & Chiết khấu mở mới', role: 'Kích hoạt đơn đầu & Mua lại', m1Spend: 20_000_000, m1Roas: 2.10, m2Spend: 15_000_000, m2Roas: 3.30, m3Spend: 12_000_000, m3Roas: 4.50, mechanism: 'MathEngine tính điểm hòa vốn combo không xói mòn lãi gộp' },
      { channel: 'KOC Review chọn lọc (Sau ép giá)', role: 'Tín nhiệm xã hội', m1Spend: 2_000_000, m1Roas: 1.50, m2Spend: 3_000_000, m2Roas: 2.90, m3Spend: 2_000_000, m3Roas: 3.60, mechanism: 'Interceptor cắt 14tr KOC đại trà ở T1; Memory RAG nhớ luật' },
    ],
    blendedRoas: [2.71, 3.72, 4.73],
    funnel: [
      { stage: 'Top Funnel', metric: 'Lượt hiển thị chiến dịch (Impressions)', baseline: '1.450.000', m1: '1.820.000', m2: '2.150.000', m3: '2.480.000', quarter: '6.450.000', delta: '+71.0%', positive: true, source: 'Content Lab tăng từ 18 → 90 bài/tháng' },
      { stage: 'Traffic', metric: 'Lượt truy cập Landing & Gian hàng (Clicks)', baseline: '18.200', m1: '19.230', m2: '21.052', m3: '22.988', quarter: '63.270', delta: '+26.3%', positive: true, source: 'Daily Content tối ưu hook & giờ đăng vàng' },
      { stage: 'Traffic', metric: 'Chi phí mỗi lượt nhấp bình quân (CPC)', baseline: '5.800đ', m1: '5.200đ', m2: '4.750đ', m3: '4.350đ', quarter: '4.767đ', delta: '-25.0%', positive: true, source: 'Đồng nhất Tone-of-Voice đạt 97,2%' },
      { stage: 'Conversion', metric: 'Tỷ lệ chuyển đổi trên Landing Page (LP CVR)', baseline: '2.40%', m1: '3.20%', m2: '3.80%', m3: '4.30%', quarter: '3.77%', delta: '+79.2%', positive: true, source: 'Landing Studio 8 chương chuẩn Visual Genome' },
      { stage: 'Acquisition', metric: 'Đại lý / Khách mua lớn mở mới (MathEngine)', baseline: '95 KH', m1: '123 KH', m2: '160 KH', m3: '197 KH', quarter: '480 KH', delta: '+107.4%', positive: true, source: 'project_unit_economics() verified' },
      { stage: 'Retention', metric: 'Tỷ lệ đại lý đặt hàng lặp lại (Retention)', baseline: '52.0%', m1: '58.0%', m2: '62.0%', m3: '65.0%', quarter: '61.7%', delta: '+13.0 đ%', positive: true, source: 'Custom Agent chăm sóc đại lý tự động' },
      { stage: 'Monetization', metric: 'Giá trị đơn hàng bình quân (AOV)', baseline: '1.950.000đ', m1: '2.200.000đ', m2: '2.320.000đ', m3: '2.450.000đ', quarter: '2.323.333đ', delta: '+25.6%', positive: true, source: 'Bán chéo Bundle/Combo từ B2B Planner' },
      { stage: 'Unit Econ', metric: 'Chi phí thu hút 1 khách mới (CAC)', baseline: '980.000đ', m1: '812.500đ', m2: '625.000đ', m3: '505.813đ', quarter: '647.771đ', delta: '-48.4%', positive: true, source: 'Giảm 37,7% từ T1 → T3' },
      { stage: 'Unit Econ', metric: 'Tỷ lệ LTV : CAC (Chuẩn Scale ≥ 3.0)', baseline: '1.80x', m1: '2.45x', m2: '3.81x', m3: '5.54x', quarter: '3.93x', delta: '+207.8%', positive: true, source: 'Vượt ngưỡng vàng 3.0x ngay từ Tháng 2' },
      { stage: 'Risk Model', metric: 'Xác suất lỗ (Monte Carlo 1.000 kịch bản)', baseline: '~35.0%', m1: '21.2%', m2: '3.6%', m3: '0.8%', quarter: '8.5%', delta: '-34.2 đ%', positive: true, source: 'simulate_monte_carlo_roi() verified' },
    ],
    gantt: [
      { code: 'AMK-01', name: 'Số hóa 38→92 files Excel bán hàng, tồn kho & chiết khấu', feature: 'Data Hub (DuckDB)', owner: 'Tổ Data & Trade (3 NS)', oldSla: '5 ngày', newSla: '25 phút', weeks: [1,1,0,0,0,0,0,0,0,0,0,0], deliverable: 'Readiness 84→98/100; phát hiện 6 SKU đọng vốn' },
      { code: 'AMK-02', name: 'Trích xuất Brand DNA đa nhãn & phân quyền 15 nhân sự', feature: 'Onboarding + RBAC', owner: 'Trưởng phòng MKT', oldSla: '3 ngày', newSla: '15 phút', weeks: [1,0,0,0,0,0,0,0,0,0,0,0], deliverable: 'Tone Fit tăng từ 62% lên 93% toàn phòng' },
      { code: 'AMK-03', name: 'Lập kế hoạch IMC T1 + Kiểm toán cắt 14tr KOC vượt trần', feature: 'Planner + Interceptor', owner: 'Tổ Chiến lược (3 NS)', oldSla: '14 ngày', newSla: '9 phút', weeks: [1,1,0,0,0,0,0,0,0,0,0,0], deliverable: 'Debate 82/100; khóa ngân sách đúng 100.000.000đ' },
      { code: 'AMK-04', name: 'Xuất bản 2 Landing Pages tuyển đại lý & 3 Brand Decks', feature: 'Design & Landing Studio', owner: 'Tổ Content/Design (5 NS)', oldSla: '7 ngày/LP', newSla: '21 giây/LP', weeks: [0,1,1,1,0,0,0,0,0,0,0,0], deliverable: 'LP CVR tăng từ 2,4% lên 3,2% ngay Tháng 1' },
      { code: 'AMK-05', name: 'Chạy Ads đa kênh T1 & Kích hoạt dự phòng B4 ở Tuần 3', feature: 'Form B4 Contingency', owner: 'Tổ Performance (4 NS)', oldSla: 'Chậm 4 ngày', newSla: 'Trong 24h', weeks: [0,1,2,1,0,0,0,0,0,0,0,0], deliverable: 'Dịch chuyển 8tr từ Facebook CPM cao sang Shopee/Zalo' },
      { code: 'AMK-06', name: 'Đúc kết 35 quy tắc duyệt bài & biên giá vốn vào RAG', feature: 'Memory RAG (ChromaDB)', owner: 'AI Learner tự động', oldSla: 'Không có', newSla: 'Tức thì', weeks: [0,0,0,1,1,1,0,0,0,0,0,0], deliverable: 'Số vòng phản biện giảm từ 3 vòng xuống 1 vòng ở T3' },
      { code: 'AMK-07', name: 'Nhân bản kế hoạch T2 cho 4 dòng SKU chủ lực + 4 Landing', feature: 'Planner + Studio', owner: 'Toàn phòng (15 NS)', oldSla: '10 ngày', newSla: '7.5 phút', weeks: [0,0,0,0,1,1,1,1,0,0,0,0], deliverable: '160 khách/đại lý mới; LTV:CAC cán mốc 3,81x' },
      { code: 'AMK-08', name: 'Xây 5 Custom Agents (Soát giá sỉ, Kịch bản Zalo, SKU QA)', feature: 'Agent Builder', owner: 'Trưởng nhóm + AI', oldSla: 'Thuê IT', newSla: '40 phút', weeks: [0,0,0,0,0,1,1,1,1,0,0,0], deliverable: 'Tiết kiệm 142–168 giờ/tháng cho 15 nhân sự' },
      { code: 'AMK-09', name: 'Chiến dịch Tăng tốc Cuối Quý (90 bài Content + 6 Landing)', feature: 'Content Lab + Studio', owner: 'Toàn phòng (15 NS)', oldSla: '3 tuần', newSla: '6.5 phút', weeks: [0,0,0,0,0,0,0,0,1,1,1,1], deliverable: 'Doanh thu T3 đạt 1,63 tỷ; cả Quý đạt 4,26 tỷ' },
      { code: 'AMK-10', name: 'Đối soát P&L Quý trên Data Hub & Xuất báo cáo HĐQT', feature: 'Data Hub + Form B5/D0', owner: 'Trưởng phòng + CFO', oldSla: '5 ngày', newSla: '10 phút', weeks: [0,0,0,0,0,0,0,0,0,0,0,1], deliverable: 'NMC Quý đạt 810,5 triệu (+554tr vs nền cũ)' },
    ],
    contingencies: [
      {
        week: 'Tuần 3 (W3)',
        trigger: 'CPM quảng cáo Facebook tệp lạnh tăng đột biến +28%, đe dọa đẩy CAC vượt lằn ranh đỏ 900.000đ của CFO Agent.',
        action: 'Kích hoạt phương án dự phòng B4: rút 8.000.000đ khỏi tệp lạnh, điều chuyển sang Retargeting Shopee Search & Zalo OA đại lý ấm trong 24h.',
        modules: 'Form B4 Contingency + Python Budget Interceptor',
        impact: 'Giữ nguyên trần 100tr, bảo vệ CAC Tháng 1 ở mức 812.500đ và cứu ~31 triệu VNĐ doanh thu.'
      },
      {
        week: 'Tuần 7 (W7)',
        trigger: 'Truy vấn SQL trên Data Hub phát hiện 2 mã hàng chăm sóc cá nhân quay vòng chậm (< 45 ngày hạn khuyến mãi).',
        action: 'Dùng Landing Studio xuất trang xả Combo Sỉ trong 21 giây + Daily Content sinh 8 bài Flash Deal đại lý trong 10 phút.',
        modules: 'Data Hub SQL Alert + Landing Studio + Daily Content',
        impact: 'Giải phóng 185 triệu VNĐ hàng tồn mà không cần giảm giá làm hỏng biên lợi nhuận dòng chủ lực.'
      }
    ]
  },
  kitelabs: {
    id: 'kitelabs',
    shortName: 'KITE LABS',
    fullName: 'Kite Labs (Tech Product & Creative Digital Studio)',
    badge: '20 Nhân sự MKT & Creative · Multi-Project',
    sector: 'Sản phẩm Công nghệ & Giải pháp Sáng tạo B2B',
    teamSize: 20,
    monthlyCapVnd: 150_000_000,
    quarterlyTargetVnd: 6_800_000_000,
    quarterlyActualVnd: 6_880_000_000,
    swotScore: 6.40,
    gapVnd: 1_940_000_000,
    accentColor: '#06B6D4',
    attribution: {
      saasCostQuarterVnd: 36_000_000,
      hardCashSavedQuarterVnd: 192_000_000,
      paybackTimeLabel: '4,2 ngày đầu tiên',
      hardSavingsMultiple: '5.3x phí thuê bao',
      totalIncrementalNmcVnd: 1_602_000_000,
      robsMultiple: '44.5x ROI phần mềm',
      organicBaselineRevM: 4860,
      brandflowLiftRevM: 2020,
      execPitchOneLiner: 'Với đội ngũ 20 người chạy đa dự án, BrandFlow không chỉ rẻ hơn 33% so với mua lẻ 5 công cụ AI cũ mà còn xóa sạch 108 triệu/quý tiền thuê Freelance code Landing/vẽ Slide và giữ lại 100% tri thức khi luân chuyển nhân sự.',
      tier1DirectMetrics: [
        {
          metricName: 'Tốc độ Đóng gói Pitch Deck + Landing 8 Chương',
          beforeVal: '9 ngày chờ Dev/UI · 36tr/th',
          brandflowVal: 'Slide 11s · Landing 21s',
          engineFn: 'Landing Studio + Design Studio',
          whyChatbotFails: 'Claude/ChatGPT không tự kết xuất đồng bộ HTML đa chương + PPTX thương hiệu từ 1 gốc Visual Genome.',
          cLevelHook: 'Account tự ra lò 27 Decks & 24 Landing Pages trong Quý mà không tốn 1 giờ xếp hàng chờ Dev.'
        },
        {
          metricName: 'Kỷ luật Cắt Ngân sách Ngoài Chân dung ICP',
          beforeVal: 'Vượt +18.2% (Sự kiện lan man)',
          brandflowVal: '0.0% vượt (Cắt 66tr/quý)',
          engineFn: 'python_interceptor() · khóa 150tr',
          whyChatbotFails: 'AI thông thường chiều theo ý người hỏi, bảo làm kế hoạch tài trợ offline là liệt kê ngay.',
          cLevelHook: 'Chặn đứng các khoản đốt tiền "làm thương hiệu chung chung" không mang lại hợp đồng B2B.'
        },
        {
          metricName: 'Cô lập Bảo mật Trợ lý AI Đa Dự án',
          beforeVal: 'Dùng chung tài khoản lộ Prompt',
          brandflowVal: '10 Custom Agents cô lập 100%',
          engineFn: 'Agent Builder JWT + Tenant Isolation',
          whyChatbotFails: 'Chia sẻ tài khoản ChatGPT Team/Plus dễ rò rỉ dữ liệu mật của khách hàng A sang dự án B.',
          cLevelHook: 'Đáp ứng tiêu chuẩn bảo mật khắt khe khi làm việc với các khách hàng doanh nghiệp lớn.'
        },
        {
          metricName: 'Thời gian Onboard Nhân sự Mới Giữa Dự án',
          beforeVal: '3 tuần kèm cặp · đứt gãy SLA',
          brandflowVal: '1 ngày bắt nhịp · 48 quy tắc RAG',
          engineFn: 'Memory RAG (ChromaDB per-tenant)',
          whyChatbotFails: 'Nhân viên cũ nghỉ việc là toàn bộ lịch sử prompt và gu của khách hàng biến mất theo.',
          cLevelHook: 'Chứng minh ở Tuần 9: đổi 2 Copywriter giữa lúc chạy 10 dự án mà 0% bài giao trễ hạn.'
        },
        {
          metricName: 'Thời gian Bóc tách Brief sang 23 Form B2B',
          beforeVal: '112 giờ (~2,5–3 tuần)',
          brandflowVal: '8.0 – 12.0 phút',
          engineFn: 'Onboarding Intake + Industry Advisor',
          whyChatbotFails: 'Phải copy-paste qua hàng chục cửa sổ chat và tự kẻ bảng tài chính bằng tay.',
          cLevelHook: 'Nhận đề bài của khách buổi sáng, gửi bản Proposal có đủ dự phóng ROI ngay đầu giờ chiều.'
        },
        {
          metricName: 'Tỷ lệ Phê duyệt Proposal Ngay Vòng Đầu',
          beforeVal: 'Sửa đi sửa lại 4–5 vòng',
          brandflowVal: '95/100 điểm · Duyệt vòng 1',
          engineFn: 'Boardroom Debate (CMO-CFO-Persona)',
          whyChatbotFails: 'Thiếu góc nhìn đối kháng của Giám đốc Tài chính và Khách hàng khó tính trước khi trình sếp.',
          cLevelHook: 'Tiết kiệm 544 giờ họp nội bộ/quý cho đội ngũ 20 nhân sự chất lượng cao.'
        }
      ],
      tier2BridgeMultipliers: [
        {
          brandflowTrigger: 'Landing Studio tạo 24 trang đích may đo riêng cho từng ngành dọc B2B (Fintech, Retail, Edu...)',
          operationalShift: 'Quảng cáo Google Search & LinkedIn ABM dẫn khách vào đúng trang giải quyết bài toán ngành đó',
          financialOutcome: 'Tỷ lệ đăng ký nhận Demo (LP CVR) tăng từ 1,30% lên 2,40%, đưa MQL tăng từ 70 lên 195/tháng',
          deltaHighlight: '+84.6% LP CVR · CAC giảm -58.1%'
        },
        {
          brandflowTrigger: 'Memory RAG + Design/Landing Studio giảm tối đa sai sót làm lại (rework) khi triển khai dự án',
          operationalShift: '20 nhân sự giải phóng 544 giờ công để nhận thêm hợp đồng mới mà không phải tuyển thêm người',
          financialOutcome: 'Tỷ lệ Giá vốn Delivery giảm từ 38% xuống 35%, giữ cố định quỹ lương 320tr/tháng',
          deltaHighlight: '+3.0% Gross Margin · 0đ tăng quỹ lương'
        },
        {
          brandflowTrigger: 'Bộ 23 Biểu mẫu Chiến lược B2B nâng tầm gói dịch vụ từ "chạy thực thi lẻ" lên "tư vấn toàn diện"',
          operationalShift: 'Account Team tự tin upsell thêm cấu phần hoạch định chiến lược & kiểm soát P&L cho khách',
          financialOutcome: 'Giá trị hợp đồng bình quân (AOV) tăng từ 16,5 triệu lên 21,0 triệu/tháng, giữ chân đạt 63%',
          deltaHighlight: '+27.3% AOV · LTV:CAC vọt lên 9.57x'
        },
        {
          brandflowTrigger: 'Form B4 Contingency phát cảnh báo sớm 72h trước hội thảo C-level ở Tuần 6 (đăng ký mới đạt 62%)',
          operationalShift: 'Sinh tức thì Landing bản B xoay trục sang câu chuyện ROI + chuỗi tin nhắn ABM LinkedIn trong 12h',
          financialOutcome: 'Lượng khách dự chốt sổ đạt 108% KPI, mang về 9 hợp đồng B2B ngay sau sự kiện',
          deltaHighlight: 'Cứu ~162 triệu doanh thu hợp đồng mới'
        }
      ],
      nmcWaterfallM: [
        { step: '1. NMC Nền tự nhiên (Không BF)', valueM: 1343.6, fill: '#64748B', note: 'Nền quý cũ 1.244,1tr + mức tăng trưởng tự nhiên 8% của ngành Tech' },
        { step: '2. (+) Xóa Freelance & Gộp SaaS + Chặn lố', valueM: 192.0, fill: '#F59E0B', note: '108tr cắt Freelance LP/Deck + 66tr chặn ngoài ICP + 18tr gộp tool AI' },
        { step: '3. (+) Giảm Rework nâng Biên gộp', valueM: 206.4, fill: '#06B6D4', note: 'Memory RAG & Studio nâng Gross Margin từ 62% lên 65%' },
        { step: '4. (+) Mở rộng 86 Hợp đồng B2B mới', valueM: 1239.6, fill: '#10B981', note: 'Đòn bẩy từ 24 Landing ngành dọc + 27 Pitch Decks + 544 giờ giải phóng' },
        { step: '5. (-) Phí BrandFlow & MarTech Quý', valueM: -36.0, fill: '#F43F5E', note: '12tr/tháng cho toàn bộ 20 seats (rẻ hơn mức 18tr/tháng cũ)' },
        { step: '6. (=) TỔNG NMC THỰC ĐẠT QUÝ', valueM: 2945.6, fill: '#8B5CF6', note: 'Đưa EBITDA Tháng 3 cán mốc 970 triệu VNĐ (ROS 36,2%)' },
      ]
    },
    interceptorAudit: {
      rawProposalVnd: 179_000_000,
      lockedBudgetVnd: 150_000_000,
      overflowSavedVnd: 29_000_000,
      quarterTotalSavedVnd: 174_000_000,
      actions: [
        'Tháng 1: Cắt hẳn "Tài trợ sự kiện offline ngoài tệp ICP" (-25.000.000đ) + Ép giá "Quà tặng merchandise" (-4.000.000đ) → Khóa đúng 150.000.000đ.',
        'Cả Quý: Ngăn 66.000.000đ chi vượt trần + xóa sổ 108.000.000đ thuê Freelance code Landing/vẽ Slide bên ngoài.'
      ]
    },
    chartSeries: [
      { period: 'Baseline', netRevM: 1500, grossProfitM: 930.0, nmcM: 414.7, ebitdaM: 154.7, ltvCac: 2.40, lossProb: 22.0 },
      { period: 'Tháng 1', netRevM: 1920, grossProfitM: 1190.4, nmcM: 708.4, ebitdaM: 438.4, ltvCac: 3.31, lossProb: 0.3 },
      { period: 'Tháng 2', netRevM: 2280, grossProfitM: 1459.2, nmcM: 977.2, ebitdaM: 697.2, ltvCac: 5.80, lossProb: 0.1 },
      { period: 'Tháng 3', netRevM: 2680, grossProfitM: 1742.0, nmcM: 1260.0, ebitdaM: 970.0, ltvCac: 9.57, lossProb: 0.0 },
    ],
    pnl: [
      { code: 'R1', label: '(+) Tổng giá trị hợp đồng & Retainer nghiệm thu', baseline: 1_560_000_000, m1: 1_980_000_000, m2: 2_350_000_000, m3: 2_760_000_000, quarter: 7_090_000_000, growth: '+76.9%', kind: 'normal', driver: 'Data Hub đồng bộ CRM & tiến độ nghiệm thu đa dự án' },
      { code: 'R2', label: '(-) Giảm trừ thương mại / Điều chỉnh SLA', baseline: -60_000_000, m1: -60_000_000, m2: -70_000_000, m3: -80_000_000, quarter: -210_000_000, growth: '+33.3%', kind: 'cost', driver: 'Bóc tách chuẩn đề bài ngay bước Onboarding DNA' },
      { code: 'R3', label: '(=) DOANH THU THUẦN (Net Revenue)', baseline: 1_500_000_000, m1: 1_920_000_000, m2: 2_280_000_000, m3: 2_680_000_000, quarter: 6_880_000_000, growth: '+78.7%', kind: 'subtotal', driver: 'Đạt 101,2% mục tiêu Quý 6,80 tỷ VNĐ' },
      { code: 'R4', label: '(-) Giá vốn thực thi dự án & Hạ tầng (COGS)', baseline: -570_000_000, m1: -729_600_000, m2: -820_800_000, m3: -938_000_000, quarter: -2_488_400_000, growth: '+64.6%', kind: 'cost', driver: 'Giảm giờ làm lại (rework) nhờ Memory RAG & Studio' },
      { code: 'R5', label: '(=) LỢI NHUẬN GỘP (Gross Profit)', baseline: 930_000_000, m1: 1_190_400_000, m2: 1_459_200_000, m3: 1_742_000_000, quarter: 4_391_600_000, growth: '+87.3%', kind: 'subtotal', driver: 'Gross Margin tăng từ 62,0% → 65,0%' },
      { code: 'R7', label: '(-) Ngân sách Chiến dịch B2B (Trong trần)', baseline: -141_300_000, m1: -150_000_000, m2: -150_000_000, m3: -150_000_000, quarter: -450_000_000, growth: '0.0% vượt', kind: 'cost', driver: 'python_interceptor cắt 25tr ngoài ICP, khóa 150tr' },
      { code: 'R8', label: '(-) Thuê Freelance ngoài (Code Landing, Vẽ Deck)', baseline: -36_000_000, m1: 0, m2: 0, m3: 0, quarter: 0, growth: '-100.0%', kind: 'cost', driver: 'Tiết kiệm 108tr/quý nhờ tự sinh 24 LP + 27 Deck' },
      { code: 'R9', label: '(-) Chi phí BrandFlow (20 seats) & MarTech', baseline: -18_000_000, m1: -12_000_000, m2: -12_000_000, m3: -12_000_000, quarter: -36_000_000, growth: '-33.3%', kind: 'cost', driver: 'Hợp nhất 5 tài khoản AI lẻ vào 1 nền tảng cô lập' },
      { code: 'R10', label: '(-) Quỹ lương đội ngũ MKT, Creative & Account', baseline: -320_000_000, m1: -320_000_000, m2: -320_000_000, m3: -320_000_000, quarter: -960_000_000, growth: '0.0%', kind: 'cost', driver: 'Giải phóng 544 giờ/quý để nhận thêm dự án mới' },
      { code: 'R11', label: '(=) LỢI NHUẬN ĐÓNG GÓP SAU MKT (NMC)', baseline: 414_700_000, m1: 708_400_000, m2: 977_200_000, m3: 1_260_000_000, quarter: 2_945_600_000, growth: '+203.8%', kind: 'profit', driver: 'Biên NMC tăng mạnh từ 27,6% → 47,0%' },
      { code: 'R13', label: '(-) Chi phí Quản trị chung, Văn phòng & R&D lõi', baseline: -260_000_000, m1: -270_000_000, m2: -280_000_000, m3: -290_000_000, quarter: -840_000_000, growth: '+11.5%', kind: 'cost', driver: 'Chi phí vận hành cố định' },
      { code: 'R14', label: '(=) LỢI NHUẬN HOẠT ĐỘNG (EBITDA)', baseline: 154_700_000, m1: 438_400_000, m2: 697_200_000, m3: 970_000_000, quarter: 2_105_600_000, growth: '+527.0%', kind: 'profit', driver: 'Tăng gấp 6,27 lần; ROS Tháng 3 đạt 36,2%' },
      { code: 'R16', label: 'Chỉ số MER (Doanh thu thuần / Tổng chi MKT)', baseline: '7.68x', m1: '11.85x', m2: '14.07x', m3: '16.54x', quarter: '14.16x', growth: '+115.4%', kind: 'ratio', driver: 'Đòn bẩy lợi nhuận đặc thù ngành Tech/Creative B2B' },
    ],
    channels: [
      { channel: 'LinkedIn ABM & Thought Leadership', role: 'Tiếp cận C-level / Giám đốc', m1Spend: 62_000_000, m1Roas: 2.90, m2Spend: 65_000_000, m2Roas: 4.10, m3Spend: 68_000_000, m3Roas: 5.60, mechanism: 'Content Lab viết bài chuyên sâu đạt 97,8% giọng chuyên gia' },
      { channel: 'Google Search B2B Solution', role: 'Đón khách đang tìm giải pháp', m1Spend: 45_000_000, m1Roas: 2.60, m2Spend: 46_000_000, m2Roas: 3.80, m3Spend: 48_000_000, m3Roas: 5.10, mechanism: 'Đổ về 24 Landing Pages 8 chương chuyên biệt theo ngành dọc' },
      { channel: 'Executive Webinar & Live Demo', role: 'Chuyển đổi MQL → SQL → Deal', m1Spend: 35_000_000, m1Roas: 2.20, m2Spend: 31_000_000, m2Roas: 3.60, m3Spend: 28_000_000, m3Roas: 4.90, mechanism: 'Design Studio sinh Slide 8 trang trong 11s phục vụ hội thảo' },
      { channel: 'ABM Retargeting & Case Nurture', role: 'Rút ngắn chu kỳ chốt hợp đồng', m1Spend: 8_000_000, m1Roas: 1.90, m2Spend: 8_000_000, m2Roas: 3.20, m3Spend: 6_000_000, m3Roas: 4.40, mechanism: 'Memory RAG cá nhân hóa luận điểm theo nỗi đau từng ICP' },
    ],
    blendedRoas: [2.59, 3.86, 5.26],
    funnel: [
      { stage: 'Top Funnel', metric: 'Lượt tiếp cận nhóm Quyết định B2B (Reach)', baseline: '420.000', m1: '560.000', m2: '710.000', m3: '890.000', quarter: '2.160.000', delta: '+111.9%', positive: true, source: 'Mở rộng sang 4 ngành dọc mới nhờ Industry Advisor' },
      { stage: 'Traffic', metric: 'Lượt truy cập Landing Page chuyên ngành', baseline: '5.400', m1: '6.250', m2: '7.142', m3: '8.108', quarter: '21.500', delta: '+50.1%', positive: true, source: 'CPC B2B giảm từ 24.000đ xuống 18.500đ' },
      { stage: 'Conversion', metric: 'Tỷ lệ đăng ký Tư vấn / Demo (LP CVR %)', baseline: '1.30%', m1: '1.60%', m2: '2.00%', m3: '2.40%', quarter: '2.00%', delta: '+84.6%', positive: true, source: 'Landing Studio 8 chương cá nhân hóa theo ngành' },
      { stage: 'Pipeline', metric: 'Lead đạt chuẩn Marketing (MQLs)', baseline: '70 MQL', m1: '100 MQL', m2: '143 MQL', m3: '195 MQL', quarter: '438 MQL', delta: '+178.6%', positive: true, source: 'Tăng 2,78x lượng MQL đúng chân dung ICP' },
      { stage: 'Sales Won', metric: 'Hợp đồng / Gói giải pháp ký mới (MathEngine)', baseline: '14 HĐ', m1: '20 HĐ', m2: '28 HĐ', m3: '38 HĐ', quarter: '86 HĐ', delta: '+171.4%', positive: true, source: 'project_unit_economics() verified' },
      { stage: 'Retention', metric: 'Tỷ lệ gia hạn & mua thêm gói tháng sau', baseline: '50.0%', m1: '55.0%', m2: '59.0%', m3: '63.0%', quarter: '59.0%', delta: '+13.0 đ%', positive: true, source: 'Không đứt gãy chất lượng khi đổi nhân sự (RAG)' },
      { stage: 'Monetization', metric: 'Giá trị gói hợp đồng bình quân (AOV)', baseline: '16.500.000đ', m1: '18.000.000đ', m2: '19.500.000đ', m3: '21.000.000đ', quarter: '19.500.000đ', delta: '+27.3%', positive: true, source: 'Đóng gói kèm tư vấn 23 biểu mẫu B2B' },
      { stage: 'Unit Econ', metric: 'Chi phí thu hút 1 khách hàng B2B (CAC)', baseline: '9.200.000đ', m1: '7.500.000đ', m2: '5.250.000đ', m3: '3.854.166đ', quarter: '5.534.722đ', delta: '-58.1%', positive: true, source: 'Giảm 48,6% CAC từ T1 → T3' },
      { stage: 'Unit Econ', metric: 'Tỷ lệ LTV : CAC', baseline: '2.40x', m1: '3.31x', m2: '5.80x', m3: '9.57x', quarter: '6.23x', delta: '+298.8%', positive: true, source: 'Hiệu quả thu hút khách B2B vượt trội' },
      { stage: 'Operations', metric: 'Sản lượng Brand Decks & Landing Pages xuất bản', baseline: '2D · 1LP', m1: '6D · 5LP', m2: '9D · 8LP', m3: '12D · 11LP', quarter: '27D · 24LP', delta: '>10x tốc độ', positive: true, source: 'Tự chủ hoàn toàn không cần chờ Dev/UI' },
    ],
    gantt: [
      { code: 'KTL-01', name: 'Hợp nhất 45→118 files báo cáo chiến dịch & lịch sử báo giá', feature: 'Data Hub (DuckDB)', owner: 'Ops & Analytics (3 NS)', oldSla: '6 ngày', newSla: '30 phút', weeks: [1,1,0,0,0,0,0,0,0,0,0,0], deliverable: 'Readiness 99/100; chuẩn hóa benchmark CPL từng ngành' },
      { code: 'KTL-02', name: 'Thiết lập Workspace 20 người & Quy trình bóc tách DNA', feature: 'Onboarding + RBAC', owner: 'Account Team (5 NS)', oldSla: '3 ngày', newSla: '12 phút', weeks: [1,1,0,0,0,0,0,0,0,0,0,0], deliverable: 'Rút thời gian phản hồi brief khách từ 72h xuống 2h' },
      { code: 'KTL-03', name: 'Boardroom Debate chiến dịch Quý & Khóa trần 150tr', feature: 'Debate + Interceptor', owner: 'Strategy Lead + CFO', oldSla: '2.5 tuần', newSla: '12 phút', weeks: [1,0,0,0,0,0,0,0,0,0,0,0], deliverable: 'Cắt hẳn 25tr tài trợ ngoài ICP; Điểm duyệt 86/100' },
      { code: 'KTL-04', name: 'Sản xuất 6 Brand Decks & 5 Landing Pages 8 chương (T1)', feature: 'Design & Landing Studio', owner: 'Creative Team (7 NS)', oldSla: '9 ngày/bộ', newSla: '< 1 phút', weeks: [0,1,1,1,0,0,0,0,0,0,0,0], deliverable: 'Cắt 100% phí thuê Freelance UI/Frontend (36tr/tháng)' },
      { code: 'KTL-05', name: 'Khởi tạo 10 Custom Agents cô lập riêng theo từng dự án', feature: 'Agent Builder (Auth)', owner: 'Strategy + Copy (5 NS)', oldSla: 'Lộ prompt', newSla: 'Cô lập 100%', weeks: [0,0,1,1,1,1,0,0,0,0,0,0], deliverable: 'Bảo mật tuyệt đối bí mật kinh doanh giữa các khách hàng' },
      { code: 'KTL-06', name: 'Xử lý cảnh báo thiếu đăng ký Webinar B2B ở Tuần 6 (B4)', feature: 'Form B4 Contingency', owner: 'Performance (5 NS)', oldSla: 'Trễ lịch', newSla: 'Trong 12h', weeks: [0,0,0,0,0,2,1,0,0,0,0,0], deliverable: 'Tung Landing Variant B + DM LinkedIn, đạt 108% người dự' },
      { code: 'KTL-07', name: 'Mở rộng 8 Landing Pages ngành dọc + 75 bài ABM (T2)', feature: 'Landing + Content Lab', owner: 'Creative & Perf (12 NS)', oldSla: '4 tuần', newSla: 'Trong tuần', weeks: [0,0,0,0,1,1,1,1,0,0,0,0], deliverable: 'Ký mới 28 hợp đồng B2B trong T2; CAC giảm còn 5,25tr' },
      { code: 'KTL-08', name: 'Onboard 2 chuyên viên mới bằng 48 quy tắc Memory RAG', feature: 'Memory RAG (ChromaDB)', owner: 'HR & Team Lead', oldSla: '3 tuần kèm', newSla: '1 ngày', weeks: [0,0,0,0,0,0,0,1,1,0,0,0], deliverable: '0% đứt gãy SLA khi luân chuyển nhân sự ở Tuần 9' },
      { code: 'KTL-09', name: 'Chiến dịch Scale T3: 11 Landing + 12 Deck + 112 bài B2B', feature: 'Toàn bộ 9 modules', owner: 'Toàn bộ 20 nhân sự', oldSla: 'Quá tải', newSla: 'Đúng hạn', weeks: [0,0,0,0,0,0,0,0,1,1,1,1], deliverable: '38 hợp đồng mới T3; Doanh thu Quý đạt 6,88 tỷ VNĐ' },
      { code: 'KTL-10', name: 'Nghiệm thu P&L Quý & Đóng gói gói dịch vụ tăng trưởng mới', feature: 'Form B5 P&L + D0', owner: 'Ban Giám Đốc', oldSla: '1 tuần', newSla: '15 phút', weeks: [0,0,0,0,0,0,0,0,0,0,0,1], deliverable: 'EBITDA Tháng 3 đạt 970 triệu VNĐ (ROS 36,2%)' },
    ],
    contingencies: [
      {
        week: 'Tuần 6 (W6)',
        trigger: '72 giờ trước hội thảo C-level, lượng đăng ký mới đạt 62% KPI do thông điệp trang đích bản A thiên về kỹ thuật khô khan.',
        action: 'Kích hoạt Form B4: dùng Landing Studio sinh ngay phiên bản kể chuyện ROI trong 21 giây + chuỗi tin nhắn ABM LinkedIn.',
        modules: 'Form B4 Contingency + Landing Studio + Content Lab',
        impact: 'Lượng đăng ký chốt sổ đạt 108% mục tiêu, chuyển đổi thành 9 hợp đồng B2B ngay sau sự kiện.'
      },
      {
        week: 'Tuần 9 (W9)',
        trigger: '2 nhân sự Copywriter chuyển vị trí giữa lúc đang chạy song song 10 dự án, nguy cơ trễ hạn bàn giao nội dung.',
        action: 'Nhân sự kế cận truy cập thẳng Custom Agent của từng dự án + 48 quy tắc Memory RAG để viết tiếp đúng 97,8% Tone-of-Voice.',
        modules: 'Memory RAG + Agent Builder + Multi-seat RBAC',
        impact: '100% dự án giao đúng SLA, bảo vệ tỷ lệ gia hạn hợp đồng 63%.'
      }
    ]
  },
  lamthao: {
    id: 'lamthao',
    shortName: 'LAM THẢO SME',
    fullName: 'Công ty TNHH Mỹ phẩm Thiên nhiên Lam Thảo (Đối chứng SME)',
    badge: '4 Nhân sự kiêm nhiệm · Không có CMO',
    sector: 'Dược mỹ phẩm thiên nhiên nội địa (D2C & TMĐT)',
    teamSize: 4,
    monthlyCapVnd: 45_000_000,
    quarterlyTargetVnd: 1_650_000_000,
    quarterlyActualVnd: 1_685_000_000,
    swotScore: 6.20,
    gapVnd: 558_000_000,
    accentColor: '#F59E0B',
    attribution: {
      saasCostQuarterVnd: 3_750_000,
      hardCashSavedQuarterVnd: 85_000_000,
      paybackTimeLabel: '38 giờ đầu tiên',
      hardSavingsMultiple: '22.7x phí thuê bao',
      totalIncrementalNmcVnd: 424_800_000,
      robsMultiple: '113.3x ROI phần mềm',
      organicBaselineRevM: 1092,
      brandflowLiftRevM: 593,
      execPitchOneLiner: 'Trả lời trực diện bài toán 98% SME Việt Nam không có phòng Marketing: chỉ với 1,25 triệu/tháng (4% giá thuê Agency), BrandFlow cứu chủ shop khỏi cú đốt tiền KOL hạng A và kéo doanh nghiệp từ vùng LTV:CAC 0,95x (lỗ đơn đầu) lên 3,59x (lãi bền vững).',
      tier1DirectMetrics: [
        {
          metricName: 'Chi phí Sở hữu Bản Kế hoạch IMC Bài bản',
          beforeVal: '35.000.000đ thuê ngoài',
          brandflowVal: '1.250.000đ/tháng (~4%)',
          engineFn: 'Gói Plus (49 USD) · 8 phút/plan',
          whyChatbotFails: 'Chủ shop không biết câu lệnh chuyên môn (Ansoff, 7Ps, Unit Economics) để hỏi ChatGPT.',
          cLevelHook: 'Xóa bỏ rào cản chi phí để SME nhỏ tiếp cận tư duy quản trị của một CMO thực thụ.'
        },
        {
          metricName: 'Chốt chặn Cắt Đề xuất Thuê KOL Quá Sức',
          beforeVal: 'Định chi 54tr (Lố 9tr KOL)',
          brandflowVal: 'Khóa đúng 45.000.000đ',
          engineFn: 'python_interceptor() · ép COULD_HAVE',
          whyChatbotFails: 'Hỏi ChatGPT "làm sao nổi tiếng nhanh" thường được khuyên thuê KOL lớn vượt quá dòng tiền SME.',
          cLevelHook: 'Giữ lại 9 triệu tiền mặt ngay ngày đầu tiên — gấp 7,2 lần phí mua BrandFlow cả tháng!'
        },
        {
          metricName: 'Phản biện Chuyển hướng Chiến lược Giá',
          beforeVal: 'Định giảm giá sâu cắt máu',
          brandflowVal: 'Phễu Minisize → Liệu trình',
          engineFn: 'Boardroom Debate (CFO + Persona)',
          whyChatbotFails: 'Chatbot xuôi chiều theo ý chủ shop giảm giá, làm sập biên lợi nhuận mỹ phẩm.',
          cLevelHook: 'Bảo vệ biên lợi nhuận gộp tăng từ 55% lên 58% bất chấp sàn TMĐT tăng phí.'
        },
        {
          metricName: 'Xác suất Lỗ Chiến dịch Trước Khi Chạy Ads',
          beforeVal: '42.0% nguy cơ lỗ vốn',
          brandflowVal: '18.0% (T1) → 0.7% (T3)',
          engineFn: 'simulate_monte_carlo_roi(1000)',
          whyChatbotFails: 'Không có công cụ tính xác suất thống kê cho biên lợi nhuận và tỷ lệ chuyển đổi.',
          cLevelHook: 'Chủ doanh nghiệp nhỏ yên tâm giải ngân vì biết rõ ngưỡng hòa vốn.'
        },
        {
          metricName: 'Trang Tư vấn Routine Da Chuyển đổi Cao',
          beforeVal: '10 ngày thuê làm web lẻ',
          brandflowVal: '21 giây/Landing (9 trang/quý)',
          engineFn: 'Landing Studio · Visual Genome',
          whyChatbotFails: 'Nhân viên kiêm nhiệm không biết lập trình HTML/CSS để đưa code từ AI lên chạy thật.',
          cLevelHook: 'Tăng tỷ lệ chốt đơn (CVR) từ 2,8% lên 5,0% mà không tốn một đồng thuê lập trình viên.'
        },
        {
          metricName: 'Đều đặn Lịch Đăng & Trợ lý CSKH Chuẩn Da liễu',
          beforeVal: 'Đăng thưa · tư vấn inbox lệch',
          brandflowVal: '140 bài/quý · Agent chuẩn 96%',
          engineFn: 'Daily Content + Agent Builder',
          whyChatbotFails: 'Mỗi nhân viên trực page trả lời một kiểu, dễ vi phạm từ khóa nhạy cảm ngành mỹ phẩm.',
          cLevelHook: '4 nhân sự kiêm nhiệm vận hành trơn tru khối lượng công việc của phòng MKT 8 người.'
        }
      ],
      tier2BridgeMultipliers: [
        {
          brandflowTrigger: 'Boardroom Debate bác bỏ phương án giảm giá đơn lẻ, thiết lập phễu Minisize → Fullsize Combo',
          operationalShift: 'Khách mới dễ dàng mua thử Minisize, sau đó kịch bản Content Lab chăm sóc quay lại mua liệu trình',
          financialOutcome: 'Tỷ lệ khách mua lặp lại tăng từ 45% lên 66%, đẩy LTV:CAC vượt mốc 0,95x (lỗ) lên 3,59x',
          deltaHighlight: '+21.0 đ% Retention · Thoát bẫy đốt tiền'
        },
        {
          brandflowTrigger: 'Form B4 Contingency kích hoạt ở Tuần 5 ngay khi sàn TMĐT tăng phí hoa hồng thêm +2,5%',
          operationalShift: 'Chuyển hướng lưu lượng vào Landing Page Combo Sữa rửa mặt + Serum thay vì bán lẻ 1 chai',
          financialOutcome: 'Giá trị giỏ hàng (AOV) tăng từ 460.000đ lên 590.000đ, hấp thụ hoàn toàn phần phí sàn tăng thêm',
          deltaHighlight: '+28.3% AOV · Bảo toàn biên gộp 58%'
        }
      ],
      nmcWaterfallM: [
        { step: '1. NMC Nền tự nhiên (Không BF)', valueM: 280.8, fill: '#64748B', note: 'Nền quý cũ 270tr + tăng trưởng tự nhiên 4% (EBITDA gần như hòa vốn)' },
        { step: '2. (+) Thay Agency & Chặn lố KOL', valueM: 64.5, fill: '#F59E0B', note: 'Tiết kiệm trực tiếp 21,5tr/tháng chi lố KOL & phân bổ phí thuê tư vấn' },
        { step: '3. (+) Bán Liệu trình nâng Biên gộp', valueM: 50.6, fill: '#06B6D4', note: 'Tăng Gross Margin từ 55% lên 58% nhờ phễu Combo' },
        { step: '4. (+) Tăng CVR Landing & Mua lại', valueM: 313.4, fill: '#10B981', note: 'Landing Chẩn đoán Da + Custom Agent tư vấn chốt inbox +32%' },
        { step: '5. (-) Phí thuê bao BrandFlow Quý', valueM: -3.75, fill: '#F43F5E', note: 'Gói Plus 49 USD (~1,25tr/tháng × 3 tháng)' },
        { step: '6. (=) TỔNG NMC THỰC ĐẠT QUÝ', valueM: 705.55, fill: '#8B5CF6', note: 'Đưa lãi ròng EBITDA từ +6tr/tháng vọt lên +161,5tr/tháng ở Tháng 3!' },
      ]
    },
    interceptorAudit: {
      rawProposalVnd: 54_000_000,
      lockedBudgetVnd: 45_000_000,
      overflowSavedVnd: 9_000_000,
      quarterTotalSavedVnd: 85_000_000,
      actions: [
        'Tháng 1: Ép giá hạng mục COULD_HAVE "Thuê KOL hạng A vượt khả năng chi trả SME" (-9.000.000đ) → Khóa đúng 45.000.000đ.',
        'Cả Quý: Tiết kiệm 35.000.000đ phí thuê boutique agency lập kế hoạch + chặn 50.000.000đ chi lố KOL/thiết kế lẻ.'
      ]
    },
    chartSeries: [
      { period: 'Baseline', netRevM: 350, grossProfitM: 192.5, nmcM: 90.0, ebitdaM: 6.0, ltvCac: 0.95, lossProb: 42.0 },
      { period: 'Tháng 1', netRevM: 460, grossProfitM: 253.0, nmcM: 170.8, ebitdaM: 65.8, ltvCac: 1.31, lossProb: 18.0 },
      { period: 'Tháng 2', netRevM: 560, grossProfitM: 313.6, nmcM: 231.4, ebitdaM: 108.4, ltvCac: 2.23, lossProb: 4.2 },
      { period: 'Tháng 3', netRevM: 665, grossProfitM: 385.7, nmcM: 303.5, ebitdaM: 161.5, ltvCac: 3.59, lossProb: 0.7 },
    ],
    pnl: [
      { code: 'R1', label: '(+) Doanh thu gộp D2C & Sàn TMĐT', baseline: 375_000_000, m1: 490_000_000, m2: 595_000_000, m3: 705_000_000, quarter: 1_790_000_000, growth: '+88.0%', kind: 'normal', driver: 'Data Hub gom đơn Shopee, TikTok Shop & Web vào 1 bảng' },
      { code: 'R2', label: '(-) Voucher trợ giá & Hoàn hủy đơn hàng', baseline: -25_000_000, m1: -30_000_000, m2: -35_000_000, m3: -40_000_000, quarter: -105_000_000, growth: '+60.0%', kind: 'cost', driver: 'Kiểm soát tỷ lệ voucher không ăn lẹm biên lãi' },
      { code: 'R3', label: '(=) DOANH THU THUẦN (Net Revenue)', baseline: 350_000_000, m1: 460_000_000, m2: 560_000_000, m3: 665_000_000, quarter: 1_685_000_000, growth: '+90.0%', kind: 'subtotal', driver: 'Đạt 102,1% mục tiêu Quý 1,65 tỷ VNĐ' },
      { code: 'R4', label: '(-) Giá vốn sản xuất mỹ phẩm & bao bì (COGS)', baseline: -157_500_000, m1: -207_000_000, m2: -246_400_000, m3: -279_300_000, quarter: -732_700_000, growth: '+77.3%', kind: 'cost', driver: 'Bán theo liệu trình nâng biên gộp từ 55% → 58%' },
      { code: 'R5', label: '(=) LỢI NHUẬN GỘP (Gross Profit)', baseline: 192_500_000, m1: 253_000_000, m2: 313_600_000, m3: 385_700_000, quarter: 952_300_000, growth: '+100.4%', kind: 'subtotal', driver: 'Tăng gấp đôi lợi nhuận gộp hàng tháng' },
      { code: 'R7', label: '(-) Ngân sách Quảng cáo & Minisize (Trong trần)', baseline: -45_000_000, m1: -45_000_000, m2: -45_000_000, m3: -45_000_000, quarter: -135_000_000, growth: '0.0% vượt', kind: 'cost', driver: 'python_interceptor khóa chặt ở mức 45.000.000đ' },
      { code: 'R8', label: '(-) Chi lố KOL cảm tính & Phí thuê Agency ngoài', baseline: -21_500_000, m1: 0, m2: 0, m3: 0, quarter: 0, growth: '-100.0%', kind: 'cost', driver: 'Thay thế hoàn toàn gói thuê tư vấn ngoài 35tr/quý' },
      { code: 'R9', label: '(-) Phí thuê bao BrandFlow (Gói Plus 49 USD)', baseline: 0, m1: -1_250_000, m2: -1_250_000, m3: -1_250_000, quarter: -3_750_000, growth: '~4% Agency', kind: 'cost', driver: 'Chi phí bằng ~4% giá thuê boutique agency thấp nhất' },
      { code: 'R10', label: '(-) Lương nhóm 4 nhân sự kiêm nhiệm', baseline: -36_000_000, m1: -36_000_000, m2: -36_000_000, m3: -36_000_000, quarter: -108_000_000, growth: '0.0%', kind: 'cost', driver: 'Có "Phòng MKT AI" mà không tốn 35tr/tháng thuê CMO' },
      { code: 'R11', label: '(=) LỢI NHUẬN ĐÓNG GÓP SAU MKT (NMC)', baseline: 90_000_000, m1: 170_750_000, m2: 231_350_000, m3: 303_450_000, quarter: 705_550_000, growth: '+237.2%', kind: 'profit', driver: 'Biên NMC tăng từ 25,7% → 45,6%' },
      { code: 'R13', label: '(-) Phí sàn TMĐT, Vận chuyển & Kho bãi', baseline: -84_000_000, m1: -105_000_000, m2: -123_000_000, m3: -142_000_000, quarter: -370_000_000, growth: '+69.0%', kind: 'cost', driver: 'Biến phí sàn & vận đơn' },
      { code: 'R14', label: '(=) LỢI NHUẬN RÒNG / EBITDA', baseline: 6_000_000, m1: 65_750_000, m2: 108_350_000, m3: 161_450_000, quarter: 335_550_000, growth: '+2,590%', kind: 'profit', driver: 'Thoát cảnh làm không công (+6tr) lên lãi +161,5tr/tháng' },
      { code: 'R16', label: 'Chỉ số MER (Doanh thu thuần / Tổng chi MKT)', baseline: '5.26x', m1: '9.95x', m2: '12.11x', m3: '14.38x', quarter: '12.14x', growth: '+173.4%', kind: 'ratio', driver: 'Đủ căn cứ tài chính để nâng ngân sách Quý 2' },
    ],
    channels: [
      { channel: 'TikTok & Reels Short Video Ads', role: 'Thu hút khách lẻ đơn đầu', m1Spend: 22_000_000, m1Roas: 2.50, m2Spend: 23_000_000, m2Roas: 3.40, m3Spend: 24_000_000, m3Roas: 4.30, mechanism: 'Daily Content tạo kịch bản video ngắn bắt trend lành tính' },
      { channel: 'Chiến dịch Minisize Dùng thử', role: 'Hạ rào cản mua lần đầu', m1Spend: 10_000_000, m1Roas: 1.90, m2Spend: 10_000_000, m2Roas: 2.90, m3Spend: 9_000_000, m3Roas: 3.80, mechanism: 'Boardroom Debate đề xuất phễu Minisize → Fullsize thay vì phá giá' },
      { channel: 'Landing Page Chẩn đoán Da & Gian hàng', role: 'Tối ưu chốt giỏ hàng', m1Spend: 8_000_000, m1Roas: 2.80, m2Spend: 7_000_000, m2Roas: 3.90, m3Spend: 7_000_000, m3Roas: 5.10, mechanism: 'Landing Studio tạo trang tư vấn routine không tốn tiền thuê dev' },
      { channel: 'Micro-KOC trải nghiệm thật (Sau ép giá)', role: 'Review chân thực đúng tệp', m1Spend: 5_000_000, m1Roas: 1.80, m2Spend: 5_000_000, m2Roas: 3.10, m3Spend: 5_000_000, m3Roas: 4.20, mechanism: 'Interceptor chặn đề xuất thuê KOL hạng A 14tr (cắt 9tr)' },
    ],
    blendedRoas: [2.34, 3.33, 4.30],
    funnel: [
      { stage: 'Traffic', metric: 'Lượt nhấp vào Landing & Gian hàng (Clicks)', baseline: '11.200', m1: '12.857', m2: '14.516', m3: '16.071', quarter: '43.444', delta: '+43.5%', positive: true, source: 'CPC giảm dần từ 3.500đ xuống 2.800đ' },
      { stage: 'Conversion', metric: 'Tỷ lệ đặt hàng thành công (CVR %)', baseline: '2.80%', m1: '3.60%', m2: '4.30%', m3: '5.00%', quarter: '4.30%', delta: '+78.6%', positive: true, source: 'Trang tư vấn routine da 8 chương' },
      { stage: 'Acquisition', metric: 'Khách hàng cốt lõi mới (MathEngine)', baseline: '70 KH', m1: '92 KH', m2: '124 KH', m3: '160 KH', quarter: '376 KH', delta: '+128.6%', positive: true, source: 'project_unit_economics() verified' },
      { stage: 'Retention', metric: 'Tỷ lệ quay lại mua Fullsize / Liệu trình', baseline: '45.0%', m1: '55.0%', m2: '61.0%', m3: '66.0%', quarter: '60.7%', delta: '+21.0 đ%', positive: true, source: 'Lịch chăm sóc sau mua từ Content Lab' },
      { stage: 'Monetization', metric: 'Giá trị giỏ hàng bình quân (AOV)', baseline: '460.000đ', m1: '520.000đ', m2: '560.000đ', m3: '590.000đ', quarter: '556.667đ', delta: '+28.3%', positive: true, source: 'Ghép combo Sữa rửa mặt + Serum' },
      { stage: 'Unit Econ', metric: 'Chi phí thu hút khách mới (CAC)', baseline: '610.000đ', m1: '486.111đ', m2: '360.465đ', m3: '280.000đ', quarter: '375.525đ', delta: '-54.1%', positive: true, source: 'Giảm hơn một nửa chi phí ra đơn đầu' },
      { stage: 'Unit Econ', metric: 'Tỷ lệ LTV : CAC', baseline: '0.95x', m1: '1.31x', m2: '2.23x', m3: '3.59x', quarter: '2.38x', delta: '+277.9%', positive: true, source: 'Thoát vùng Đốt tiền (<1.0) sang Scale (>3.0)' },
      { stage: 'Risk Model', metric: 'Xác suất lỗ (Monte Carlo 1.000 kịch bản)', baseline: '~42.0%', m1: '18.0%', m2: '4.2%', m3: '0.7%', quarter: '7.6%', delta: '-41.3 đ%', positive: true, source: 'simulate_monte_carlo_roi() verified' },
    ],
    gantt: [
      { code: 'LTH-01', name: 'Số hóa 14→36 files đơn hàng Shopee, TikTok & sổ thu chi', feature: 'Data Hub (DuckDB)', owner: 'Chủ DN + Kế toán (2 NS)', oldSla: '3 ngày', newSla: '15 phút', weeks: [1,0,0,0,0,0,0,0,0,0,0,0], deliverable: 'Readiness 82→96/100; tách bạch lãi gộp từng dòng serum' },
      { code: 'LTH-02', name: 'Lập kế hoạch IMC Quý thay thế gói thuê Agency 35 triệu', feature: 'Onboarding + Planner', owner: 'Chủ DN (1 NS)', oldSla: '3 tuần thuê', newSla: '8 phút', weeks: [1,1,0,0,0,0,0,0,0,0,0,0], deliverable: 'Chốt phễu Minisize → Fullsize; Điểm duyệt 79/100' },
      { code: 'LTH-03', name: 'Python Interceptor cắt 9tr đề xuất thuê KOL hạng A quá sức', feature: 'Budget Interceptor', owner: 'Tự động bằng code', oldSla: 'Dễ chi lố', newSla: 'Tức thì', weeks: [1,0,0,0,0,0,0,0,0,0,0,0], deliverable: 'Khóa cứng ngân sách chiến dịch đúng 45.000.000đ/tháng' },
      { code: 'LTH-04', name: 'Dựng 2 Landing Pages Chẩn đoán Da 8 chương & 1 Brand Deck', feature: 'Design & Landing Studio', owner: 'NV Nội dung (1 NS)', oldSla: '10 ngày thuê', newSla: '21 giây/LP', weeks: [0,1,1,1,0,0,0,0,0,0,0,0], deliverable: 'CVR đặt hàng tăng từ 2,8% lên 3,6% ngay Tháng 1' },
      { code: 'LTH-05', name: 'Sản xuất đều đặn 32–60 bài Daily Content/tháng đúng giờ vàng', feature: 'Daily Content + Lab', owner: 'NV Nội dung + CSKH', oldSla: 'Đăng thưa', newSla: '10 giây/bài', weeks: [0,1,1,1,1,1,1,1,1,1,1,1], deliverable: 'Tăng đều traffic tự nhiên & tỷ lệ mua lại lên 66%' },
      { code: 'LTH-06', name: 'Kích hoạt dự phòng B4 ở Tuần 5 khi phí sàn tăng +2,5%', feature: 'Form B4 Contingency', owner: 'Chủ DN + AI CFO', oldSla: 'Mất biên lãi', newSla: 'Trong 24h', weeks: [0,0,0,0,2,1,0,0,0,0,0,0], deliverable: 'Ghép combo 2 món nâng AOV từ 520k lên 560k bù phí sàn' },
      { code: 'LTH-07', name: 'Huấn luyện Custom Agent Tư vấn Da liễu cho CSKH trực chat', feature: 'Agent Builder + RAG', owner: 'CSKH (2 NS)', oldSla: 'Tư vấn lệch', newSla: 'Chuẩn 96%', weeks: [0,0,0,0,0,1,1,1,1,1,1,1], deliverable: 'Chốt đơn inbox +32%; LTV:CAC đạt 3,59x ở Tháng 3' },
    ],
    contingencies: [
      {
        week: 'Tuần 5 (W5)',
        trigger: 'Sàn TMĐT điều chỉnh tăng phí hoa hồng ngành làm đẹp thêm +2,5%, đe dọa bào mòn biên lợi nhuận ròng của đơn lẻ.',
        action: 'Kích hoạt Form B4: dừng trợ giá đơn lẻ, đẩy lưu lượng về Landing Page Combo Liệu Trình 2 món để nâng giá trị giỏ hàng.',
        modules: 'Form B4 Contingency + Landing Studio + MathEngine',
        impact: 'AOV tăng lên 560.000đ, bảo toàn biên gộp 56% và đưa EBITDA Tháng 2 đạt +108,35 triệu VNĐ.'
      }
    ]
  }
};

const FEATURE_MATRIX = [
  { id: 1, name: 'Data Hub / Data Foundry (DuckDB)', code: 'frontend/src/app/data-hub/page.tsx', before: 'Tra cứu tay hàng chục file Excel, lệch tồn kho & biên lãi', after: 'Số hóa 246 files; truy vấn SQL < 2s; Readiness 96–99/100', hours: 215, cashSaved: 0, pnlLine: 'Giảm COGS (-2% đến -3%) → Nâng Gross Margin' },
  { id: 2, name: 'Onboarding & Industry Advisor', code: 'app/api/onboarding_ingest_routes.py', before: '2–3 ngày đọc brief; nhân sự viết lệch giọng (~60% fit)', after: 'Trích xuất DNA 8–12 phút; khớp giọng 96,5–97,8%', hours: 118, cashSaved: 0, pnlLine: 'Tăng điểm chất lượng Ads → Giảm CPC (-16% đến -25%)' },
  { id: 3, name: 'Multi-Agent B2B Planner (23 Forms)', code: 'app/agents/planner/agents_core.py', before: '2–4 tuần lập kế hoạch hoặc tốn 30–50tr thuê ngoài', after: 'Hoàn tất SWOT trọng số, Gap, 7Ps trong 6,5–8,0 phút', hours: 340, cashSaved: 35_000_000, pnlLine: 'Xác định chiến lược đạt 101%–102% Doanh thu Thuần' },
  { id: 4, name: 'Python Math Engine & Interceptor', code: 'app/services/math_engine.py', before: 'Vượt ngân sách 14,5%–22%; mù mờ xác suất lỗ', after: '0% vượt trần suốt 90 ngày; rủi ro lỗ Monte Carlo < 1%', hours: 65, cashSaved: 120_500_000, pnlLine: 'Chặn chi phí COULD_HAVE vô bổ → Bảo vệ NMC & EBITDA' },
  { id: 5, name: 'Boardroom Debate & Form B4', code: 'workspace/debate/BoardroomDebate.tsx', before: 'Họp duyệt 4–5 vòng; bị động khi CPM/phí sàn tăng', after: 'Điểm kế hoạch 92–95/100 vòng 1; kích hoạt B4 trong 12–24h', hours: 95, cashSaved: 0, pnlLine: 'Bảo vệ doanh thu ở các tuần biến động (W3, W5, W6)' },
  { id: 6, name: 'Organizational Memory RAG', code: 'app/services/memory_rag.py', before: 'Nhân sự nghỉ là mất ngữ cảnh; onboard người mới 3 tuần', after: 'Tự học 106 quy tắc ChromaDB; onboard người mới 1 ngày', hours: 80, cashSaved: 30_000_000, pnlLine: 'Tăng Retention (+11% đến +13%) → Tăng mạnh LTV' },
  { id: 7, name: 'Content Lab & Daily Content', code: 'frontend/src/app/daily-content/page.tsx', before: '18–22 bài/tháng, bí ý tưởng & giờ đăng', after: '615 tài nguyên/quý bám sát phễu Tease–Launch–Sustain', hours: 120, cashSaved: 30_000_000, pnlLine: 'Tăng lưu lượng Clicks (+26% đến +50%) không tăng giá thầu' },
  { id: 8, name: 'Design & Landing Studio (8 Chương)', code: 'app/agents/landing/pipeline.py', before: 'Thuê ngoài 15–36tr/tháng, chờ 7–10 ngày/trang', after: '44 Brand Decks (~11s) & 45 Landing HTML (~21s)', hours: 70, cashSaved: 153_000_000, pnlLine: 'Xóa chi phí Freelance (R8 = 0đ) & tăng LP CVR (+34% đến +84%)' },
  { id: 9, name: 'Agent Builder & Multi-seat RBAC', code: 'app/api/agent_builder_routes.py', before: 'Mua lẻ nhiều tool AI & lộ prompt chung giữa dự án', after: '18 Custom Agents cô lập theo tenant cho 39 nhân sự', hours: 30, cashSaved: 18_000_000, pnlLine: 'Giữ cố định Quỹ lương MKT (R10) khi doanh thu tăng +63%–90%' },
];

const JURY_QA_PLAYBOOK = [
  {
    q: 'Q1 (BGK / Nhà đầu tư): "Làm sao chứng minh doanh thu tăng +63% hay EBITDA tăng là nhờ BrandFlow chứ không phải do sản phẩm tốt sẵn hay đội chạy Ads giỏi?"',
    a: 'Chúng tôi tách bạch sòng phẳng thành 3 tầng: (1) Phần tăng trưởng tự nhiên 4–8% được trừ riêng vào cột Baseline Nền; (2) Phần Tiền mặt Bảo toàn Cứng (386,5 triệu/quý từ chặn vượt trần python_interceptor & xóa chi phí thuê làm Landing/Deck ngoài) là 100% do BrandFlow tạo ra độc lập với doanh thu bán hàng — riêng khoản này đã gấp 5,3x đến 22,7x phí thuê bao; (3) Phần tăng trưởng phễu đều truy vết được về biến số đầu vào do BrandFlow thay đổi (LP CVR tăng nhờ test 45 trang đích 8 chương, Gross Margin tăng 2–3% nhờ Data Hub lọc SKU biên cao).'
  },
  {
    q: 'Q2 (C-Level / Giám đốc MKT): "Đội tôi 15–20 người tự mua ChatGPT Plus hoặc dựng workflow trên Claude cũng làm được mà, sao phải mua BrandFlow?"',
    a: 'Đúng, LLM là động cơ, nhưng phòng Marketing dùng khung chat tự phát đang thủng 4 chỗ gây mất tiền thật: (1) Không có tường lửa code khóa trần ngân sách (LLM vẫn cộng lố 14–29tr); (2) Không nối thẳng SQL vào 100 file Excel bán hàng/tồn kho nội bộ nên AI bịa số; (3) Không tự xuất ra HTML Landing Page 8 chương & Slide thương hiệu đồng bộ từ Visual Genome trong 21 giây; (4) Nhân viên nghỉ việc là mang theo toàn bộ lịch sử chat, trong khi Memory RAG của BrandFlow giữ lại 100% quy tắc duyệt bài cho công ty.'
  },
  {
    q: 'Q3 (BGK Kiểm toán số liệu): "Ameka và Kite Labs mới dùng thử Beta 1 tháng, vậy các con số Tháng 2 và Tháng 3 lấy ở đâu?"',
    a: 'Hoàn toàn minh bạch: Tháng 1 ghi nhận các chỉ số dẫn dắt (Leading Indicators) đo trực tiếp từ log hệ thống như thời gian lập kế hoạch (8–12 phút), độ lệch ngân sách (0% vượt), điểm phản biện và tốc độ sinh tài nguyên. Sang Tháng 2–3, chúng tôi đưa tham số chuyển đổi và biên lợi nhuận thực tế của ngành chạy qua chính thuật toán project_unit_economics() và simulate_monte_carlo_roi(1000) trong math_engine.py để lập Hồ sơ Dự phóng Quản trị Quý (PoC Rollout Case) trình C-level duyệt mua cho cả phòng ban 35 người.'
  },
  {
    q: 'Q4 (Chủ doanh nghiệp SME): "Ngân sách quảng cáo của tôi chỉ 45 triệu/tháng như Lam Thảo thì mua phần mềm quản trị chiến lược có bị thừa không?"',
    a: 'Ngược lại, ngân sách càng mỏng thì sai lầm càng chí mạng. Trước BrandFlow, Lam Thảo có LTV:CAC = 0,95x (càng chạy càng lỗ) và xác suất lỗ 42% vì định chi 14 triệu thuê KOL hạng A theo cảm tính. Chỉ với 1,25 triệu/tháng (49 USD), Python Interceptor chặn ngay 9 triệu lố KOL ở phút đầu tiên (hoàn vốn phần mềm trong 38 giờ) và Boardroom Debate xoay sang phễu Minisize → Liệu trình, đưa LTV:CAC lên 3,59x.'
  }
];

export default function EnterpriseCasesTab({ initialCase = 'ameka' }: { initialCase?: EnterpriseCaseId }) {
  const [selectedId, setSelectedId] = useState<EnterpriseCaseId>(initialCase);
  const [subView, setSubView] = useState<'attribution' | 'pnl' | 'funnel' | 'gantt' | 'features'>('attribution');

  React.useEffect(() => {
    setSelectedId(initialCase);
  }, [initialCase]);

  const active = ENTERPRISE_CASES[selectedId];
  const attr = active.attribution;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
      {/* ─── TOP GOVERNANCE & EXPORT HEADER ─── */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/80 border border-amber-500/30 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30">
              C-Level & BGK Attribution Report · 90-Day Q-Cycle
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Bóc tách Nhân quả 3 Tầng (MathEngine Verified)
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Báo cáo Tiến độ (W1–W12), Lãi Lỗ (P&L) & Phân tích Chỉ số do BrandFlow Kiến tạo
          </h2>
          <p className="text-xs text-slate-300 max-w-4xl leading-relaxed">
            Không chỉ trình bày kết quả kinh doanh cuối kỳ, báo cáo này <strong>bóc tách rành mạch phần giá trị nào do nội lực tự nhiên của doanh nghiệp, phần chỉ số nào được sinh ra trực tiếp 100% bởi thuật toán BrandFlow</strong> trên 3 quy mô: <strong>Ameka</strong> (15 NS), <strong>Kite Labs</strong> (20 NS) và đối chứng SME <strong>Lam Thảo</strong> (4 NS).
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="/reports/BrandFlow_BaoCao_TienDo_LoiNhuan_TangTruong_3Thang.xlsx"
            download
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Tải Workbook Excel (7 Sheets)
          </a>
        </div>
      </div>

      {/* ─── ROLLUP SCORECARD ACROSS ALL 3 ENTERPRISES ─── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-linear-surface border border-linear-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10">100% Do Code BF</span>
          </div>
          <div className="text-xl font-black text-amber-400">0.0% vượt</div>
          <div className="text-[11px] text-linear-text-muted mt-0.5">Kỷ luật Trần Ngân sách</div>
          <div className="text-[10px] text-amber-400/80 mt-0.5">885tr giải ngân khóa bằng code</div>
        </div>

        <div className="bg-linear-surface border border-linear-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-rose-400 mb-2">
            <Lock className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10">Tiết kiệm cứng</span>
          </div>
          <div className="text-xl font-black text-foreground">386.5 tr</div>
          <div className="text-[11px] text-linear-text-muted mt-0.5">Tiền Lãng phí & Thuê ngoài cắt</div>
          <div className="text-[10px] text-emerald-400 mt-0.5">Gấp 7.1x tổng phí thuê bao BF</div>
        </div>

        <div className="bg-linear-surface border border-linear-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-blue-400 mb-2">
            <Clock className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10">Tự động hóa 99%</span>
          </div>
          <div className="text-xl font-black text-foreground">1,133 giờ</div>
          <div className="text-[11px] text-linear-text-muted mt-0.5">Giờ công Giải phóng / Quý</div>
          <div className="text-[10px] text-blue-400 mt-0.5">Plan: 2–3 tuần → 6.5–8 phút</div>
        </div>

        <div className="bg-linear-surface border border-linear-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-cyan-400 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/10">101.4% KH Quý</span>
          </div>
          <div className="text-xl font-black text-foreground">12.83 tỷ</div>
          <div className="text-[11px] text-linear-text-muted mt-0.5">Tổng Doanh thu Thuần Quý</div>
          <div className="text-[10px] text-emerald-400 mt-0.5">+3,72 tỷ vượt nền tự nhiên</div>
        </div>

        <div className="bg-linear-surface border border-linear-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <DollarSign className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10">+2,57 tỷ nhờ BF</span>
          </div>
          <div className="text-xl font-black text-foreground">4.46 tỷ</div>
          <div className="text-[11px] text-linear-text-muted mt-0.5">Đóng góp ròng MKT (NMC)</div>
          <div className="text-[10px] text-emerald-400 mt-0.5">ROI phần mềm TB: 46.8x</div>
        </div>

        <div className="bg-linear-surface border border-linear-border rounded-2xl p-4">
          <div className="flex items-center justify-between text-purple-400 mb-2">
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10">Form B5 P&L</span>
          </div>
          <div className="text-xl font-black text-foreground">2.78 tỷ</div>
          <div className="text-[11px] text-linear-text-muted mt-0.5">Tổng EBITDA Cộng dồn Quý</div>
          <div className="text-[10px] text-purple-400 mt-0.5">Rủi ro lỗ Monte Carlo &lt; 1%</div>
        </div>
      </div>

      {/* ─── ENTERPRISE SELECTOR CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['ameka', 'kitelabs', 'lamthao'] as EnterpriseCaseId[]).map((cid) => {
          const item = ENTERPRISE_CASES[cid];
          const isSelected = selectedId === cid;
          const last = item.chartSeries[3];
          return (
            <button
              key={cid}
              onClick={() => setSelectedId(cid)}
              className={`text-left p-5 rounded-2xl border transition-all relative overflow-hidden ${
                isSelected
                  ? 'bg-slate-900/90 border-amber-500 shadow-lg shadow-amber-500/10'
                  : 'bg-linear-surface border-linear-border hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl" style={{ backgroundColor: `${item.accentColor}20` }}>
                    <Building2 className="w-4 h-4" style={{ color: item.accentColor }} />
                  </div>
                  <div>
                    <div className="text-sm font-black text-foreground flex items-center gap-1.5">
                      {item.shortName}
                      {cid !== 'lamthao' && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">PILOT</span>
                      )}
                    </div>
                    <div className="text-[11px] text-linear-text-muted">{item.badge}</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold">
                  {item.attribution.robsMultiple}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-linear-border/50 text-xs">
                <div>
                  <div className="text-[10px] text-linear-text-muted">Hoàn vốn SaaS</div>
                  <div className="font-black text-cyan-400">{item.attribution.paybackTimeLabel}</div>
                </div>
                <div>
                  <div className="text-[10px] text-linear-text-muted">NMC tăng nhờ BF</div>
                  <div className="font-black text-emerald-400">+{fmtCompact(item.attribution.totalIncrementalNmcVnd)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-linear-text-muted">LTV:CAC T3</div>
                  <div className="font-black text-amber-400">{last.ltvCac}x</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ─── SUB-NAVIGATION TABS FOR SELECTED ENTERPRISE ─── */}
      <div className="bg-linear-surface border border-linear-border rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div>
          <div className="text-base font-black text-foreground">{active.fullName}</div>
          <div className="text-xs text-linear-text-muted mt-0.5">
            SWOT Trọng số: <strong className="text-amber-400">{active.swotScore}/10</strong> · Khoảng trống doanh thu Quý (Gap): <strong className="text-cyan-400">{fmtCompact(active.gapVnd)}</strong> · Thực đạt Quý: <strong className="text-emerald-400">{fmtCompact(active.quarterlyActualVnd)} ({((active.quarterlyActualVnd / active.quarterlyTargetVnd) * 100).toFixed(1)}%)</strong>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            { key: 'attribution' as const, icon: Flame, label: '1. Chỉ số do BrandFlow Tạo ra (BGK & C-Level)' },
            { key: 'pnl' as const, icon: DollarSign, label: '2. Báo cáo Lãi Lỗ (P&L)' },
            { key: 'funnel' as const, icon: Filter, label: '3. Kênh & Phễu' },
            { key: 'gantt' as const, icon: CalendarDays, label: '4. Tiến độ 12 Tuần & B4' },
            { key: 'features' as const, icon: Cpu, label: '5. Ma trận 9 Tính năng' },
          ]).map((t) => (
            <button
              key={t.key}
              onClick={() => setSubView(t.key)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                subView === t.key
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-black/20 text-linear-text-muted hover:text-foreground border border-linear-border'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── SUB-VIEW CONTENT ─── */}
      <AnimatePresence mode="wait">
        {/* ════════ 1. CAUSAL ATTRIBUTION FOR C-LEVEL & JURY (NEW CENTERPIECE) ════════ */}
        {subView === 'attribution' && (
          <motion.div key={`${selectedId}-attribution`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {/* Block A: Executive Hook & Immediate SaaS Payback Strip */}
            <div className="bg-gradient-to-br from-emerald-950/60 via-slate-900 to-amber-950/40 border border-emerald-500/30 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-400">
                    <Award className="w-4 h-4" /> Luận điểm Chốt Deal C-Level & Thuyết phục Ban Giám Khảo ({active.shortName})
                  </div>
                  <p className="text-sm md:text-base font-bold text-white leading-relaxed max-w-4xl">
                    &ldquo;{attr.execPitchOneLiner}&rdquo;
                  </p>
                </div>
                <div className="shrink-0 px-4 py-3 rounded-xl bg-black/40 border border-amber-500/40 text-center">
                  <div className="text-[10px] uppercase font-bold text-amber-300">Tỷ suất Sinh lời trên Phí BrandFlow</div>
                  <div className="text-2xl font-black text-amber-400 mt-0.5">{attr.robsMultiple}</div>
                  <div className="text-[10px] text-slate-400">Hoàn vốn trong {attr.paybackTimeLabel}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-white/10">
                <div className="p-3.5 rounded-xl bg-black/30 border border-white/10">
                  <div className="text-[10px] uppercase font-bold text-slate-400">1. Phí Thuê bao BrandFlow Cả Quý</div>
                  <div className="text-lg font-black text-white mt-1">{fmtVnd(attr.saasCostQuarterVnd)}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Cho toàn bộ đội ngũ {active.teamSize} nhân sự</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/30 border border-amber-500/30">
                  <div className="text-[10px] uppercase font-bold text-amber-400">2. Tiền mặt Cắt Lãng phí Cứng (100% Do BF)</div>
                  <div className="text-lg font-black text-amber-300 mt-1">+{fmtVnd(attr.hardCashSavedQuarterVnd)}</div>
                  <div className="text-[11px] text-emerald-400 font-semibold mt-0.5">Độc lập doanh thu · Bằng {attr.hardSavingsMultiple}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/30 border border-cyan-500/30">
                  <div className="text-[10px] uppercase font-bold text-cyan-400">3. Bóc tách Doanh thu Quý (Nền vs Nhờ BF)</div>
                  <div className="text-lg font-black text-cyan-300 mt-1">
                    {fmtCompact(attr.organicBaselineRevM * 1_000_000)} <span className="text-xs text-slate-400">nền</span> + {fmtCompact(attr.brandflowLiftRevM * 1_000_000)} <span className="text-xs text-emerald-400">BF mở khóa</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">Không nhận vơ doanh thu tự nhiên của DN</div>
                </div>
                <div className="p-3.5 rounded-xl bg-black/30 border border-emerald-500/30">
                  <div className="text-[10px] uppercase font-bold text-emerald-400">4. Lợi nhuận NMC Ròng Tăng thêm Nhờ BF</div>
                  <div className="text-lg font-black text-emerald-400 mt-1">+{fmtVnd(attr.totalIncrementalNmcVnd)}</div>
                  <div className="text-[11px] text-emerald-300/80 mt-0.5">Phần chênh lệch ròng trên mức tự tăng trưởng</div>
                </div>
              </div>
            </div>

            {/* Block B: TIER 1 — 100% Directly Generated by BrandFlow Code */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm md:text-base font-black text-foreground flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    TẦNG 1 — BỘ 6 CHỈ SỐ NỘI SINH DO CODE BRANDFLOW TẠO RA TRỰC TIẾP 100% (LEADING METRICS)
                  </h3>
                  <p className="text-xs text-linear-text-muted">
                    Đây là các chỉ số sinh ra ngay từ thuật toán của BrandFlow, không phụ thuộc may rủi thị trường — Ban Giám Khảo có thể bấm chạy kiểm chứng trực tiếp trên sân khấu
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-bold">
                  Zero External Noise · 100% Auditable
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {attr.tier1DirectMetrics.map((m, idx) => (
                  <div key={idx} className="bg-linear-surface border border-linear-border hover:border-amber-500/40 rounded-2xl p-5 flex flex-col justify-between transition-all">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs font-black text-foreground leading-snug">{m.metricName}</div>
                        <span className="shrink-0 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-mono text-[9px] font-bold">
                          TIER 1
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-black/30 border border-linear-border/60">
                        <div>
                          <div className="text-[9px] uppercase text-slate-400 font-bold">Trước / Tự làm</div>
                          <div className="text-xs font-bold text-rose-400 mt-0.5 line-through">{m.beforeVal}</div>
                        </div>
                        <div className="border-l border-slate-700 pl-2.5">
                          <div className="text-[9px] uppercase text-emerald-400 font-bold">BrandFlow Tạo ra</div>
                          <div className="text-xs font-black text-emerald-300 mt-0.5">{m.brandflowVal}</div>
                        </div>
                      </div>

                      <div className="text-[11px] font-mono text-cyan-400 bg-cyan-950/30 border border-cyan-500/20 px-2.5 py-1 rounded-lg truncate" title={m.engineFn}>
                        ⚙️ {m.engineFn}
                      </div>

                      <div className="text-[11px] text-slate-300 leading-relaxed">
                        <strong className="text-rose-300">Vì sao ChatGPT/Claude chịu thua: </strong>
                        {m.whyChatbotFails}
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-linear-border/50 text-[11px] font-semibold text-amber-300 flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{m.cLevelHook}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Block C: TIER 2 (Causal Bridge) + TIER 3 (Incremental NMC Waterfall Chart) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 7 cols: Causal Bridge Chain */}
              <div className="lg:col-span-7 bg-linear-surface border border-linear-border rounded-2xl p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                    <ArrowRight className="w-4 h-4 text-cyan-400" />
                    TẦNG 2 — CẦU NỐI NHÂN QUẢ: TỪ TÍNH NĂNG BRANDFLOW SANG CHỈ SỐ PHỄU & BIÊN LÃI
                  </h3>
                  <p className="text-[11px] text-linear-text-muted mt-0.5">
                    Giải thích cơ chế tại sao các đầu ra của BrandFlow ở Tầng 1 tất yếu đẩy CPC giảm, CVR tăng và Biên lợi nhuận gộp mở rộng khi đội ngũ thực thi
                  </p>
                </div>

                <div className="space-y-3">
                  {attr.tier2BridgeMultipliers.map((bm, i) => (
                    <div key={i} className="p-4 rounded-xl bg-black/25 border border-linear-border/70 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400">
                          Cơ chế chuyển hóa #{i + 1}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-black">
                          {bm.deltaHighlight}
                        </span>
                      </div>
                      <div className="text-xs text-slate-200">
                        <strong className="text-amber-300">Kích hoạt từ BrandFlow: </strong>{bm.brandflowTrigger}
                      </div>
                      <div className="text-xs text-slate-300">
                        <strong className="text-cyan-300">Thay đổi hành vi thực thi: </strong>{bm.operationalShift}
                      </div>
                      <div className="text-xs font-bold text-emerald-400">
                        → Tác động Tài chính: {bm.financialOutcome}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5 cols: Tier 3 Incremental NMC Waterfall Chart */}
              <div className="lg:col-span-5 bg-linear-surface border border-linear-border rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    TẦNG 3 — THÁC BÓC TÁCH ĐÓNG GÓP LỢI NHUẬN QUÝ (TRIỆU VNĐ)
                  </h3>
                  <p className="text-[11px] text-linear-text-muted mt-0.5">
                    Tách riêng nền tự nhiên của {active.shortName} và từng lớp lợi nhuận do BrandFlow đóng góp thêm
                  </p>
                </div>

                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attr.nmcWaterfallM} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                      <XAxis type="number" stroke="#94A3B8" fontSize={10} />
                      <YAxis type="category" dataKey="step" stroke="#E2E8F0" fontSize={10} width={155} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '10px', color: '#fff', fontSize: '11px' }}
                        formatter={(val: any) => [`${Number(val).toFixed(1)} Triệu VNĐ`, 'Giá trị']}
                      />
                      <ReferenceLine x={0} stroke="#64748B" />
                      <Bar dataKey="valueM" radius={[0, 6, 6, 0]} maxBarSize={26}>
                        {attr.nmcWaterfallM.map((entry, idx) => (
                          <Cell key={idx} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-linear-border/50">
                  {attr.nmcWaterfallM.map((w, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2 text-[11px]">
                      <span className="text-slate-300 font-medium">{w.step}: <em className="text-slate-400 not-italic">{w.note}</em></span>
                      <span className="font-mono font-bold shrink-0" style={{ color: w.fill }}>
                        {w.valueM > 0 ? `+${w.valueM.toFixed(1)}tr` : `${w.valueM.toFixed(1)}tr`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Block D: Jury & C-Level Tough Q&A Defense Playbook */}
            <div className="bg-linear-surface border border-purple-500/30 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm md:text-base font-black text-foreground flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-purple-400" />
                  CẨM NANG ĐỐI ĐÁP PHẢN BIỆN GẮT TỪ BAN GIÁM KHẢO & CFO KHÁCH HÀNG (Q&A PLAYBOOK)
                </h3>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  Sẵn sàng bảo vệ số liệu trên sân khấu
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {JURY_QA_PLAYBOOK.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-black/30 border border-linear-border space-y-2">
                    <div className="text-xs font-black text-amber-300 leading-relaxed">{item.q}</div>
                    <div className="text-xs text-slate-200 leading-relaxed">{item.a}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ════════ 2. P&L & FINANCIAL TRAJECTORY ════════ */}
        {subView === 'pnl' && (
          <motion.div key={`${selectedId}-pnl`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-linear-surface border border-linear-border rounded-2xl p-5">
                <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  Cấu trúc Doanh thu Thuần, Lợi nhuận Gộp, NMC & EBITDA (Triệu VNĐ)
                </h3>
                <p className="text-[11px] text-linear-text-muted mb-4">Đối chiếu tháng nền trước BrandFlow (Baseline) với 3 tháng triển khai</p>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={active.chartSeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="period" stroke="#94A3B8" fontSize={11} />
                      <YAxis stroke="#94A3B8" fontSize={11} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <ReferenceLine y={0} stroke="#64748B" />
                      <Bar dataKey="netRevM" name="Doanh thu thuần (Tr)" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={36} />
                      <Bar dataKey="grossProfitM" name="Lợi nhuận gộp (Tr)" fill="#06B6D4" radius={[4, 4, 0, 0]} maxBarSize={36} />
                      <Bar dataKey="nmcM" name="Đóng góp sau MKT - NMC (Tr)" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={36} />
                      <Line type="monotone" dataKey="ebitdaM" name="EBITDA (Tr)" stroke="#F59E0B" strokeWidth={3} dot={{ r: 5, fill: '#F59E0B' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-linear-surface border border-linear-border rounded-2xl p-5">
                <h3 className="text-sm font-bold text-foreground mb-1 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  Đà tăng LTV:CAC vs Sự sụt giảm Xác suất Lỗ (Monte Carlo 1.000 kịch bản)
                </h3>
                <p className="text-[11px] text-linear-text-muted mb-4">Chuẩn mở rộng quy mô bền vững: LTV:CAC ≥ 3.0x và Xác suất lỗ &lt; 5%</p>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={active.chartSeries} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="period" stroke="#94A3B8" fontSize={11} />
                      <YAxis yAxisId="left" stroke="#10B981" fontSize={11} />
                      <YAxis yAxisId="right" orientation="right" stroke="#F43F5E" fontSize={11} unit="%" />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <ReferenceLine yAxisId="left" y={3} stroke="#10B981" strokeDasharray="4 4" />
                      <Bar yAxisId="right" dataKey="lossProb" name="Xác suất lỗ Monte Carlo (%)" fill="#F43F5E" radius={[4, 4, 0, 0]} maxBarSize={40} fillOpacity={0.75} />
                      <Line yAxisId="left" type="monotone" dataKey="ltvCac" name="Tỷ lệ LTV:CAC (x)" stroke="#10B981" strokeWidth={3} dot={{ r: 5, fill: '#10B981' }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-linear-surface border border-linear-border rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-linear-border flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-foreground">BẢNG BÁO CÁO LÃI LỖ MARKETING & DOANH NGHIỆP CHI TIẾT (FORM B5 P&L)</h3>
                  <p className="text-[11px] text-linear-text-muted">Đơn vị tính: VNĐ · Khớp 100% công thức trong Workbook Excel đính kèm</p>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Trần khóa cứng: {fmtVnd(active.monthlyCapVnd)} / tháng
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-300 border-b border-linear-border text-[11px] uppercase">
                      <th className="py-3 px-4">Mã</th>
                      <th className="py-3 px-4 min-w-[230px]">Khoản mục Tài chính</th>
                      <th className="py-3 px-4 text-right">Baseline (Tháng cũ)</th>
                      <th className="py-3 px-4 text-right">Tháng 1</th>
                      <th className="py-3 px-4 text-right">Tháng 2</th>
                      <th className="py-3 px-4 text-right">Tháng 3</th>
                      <th className="py-3 px-4 text-right bg-indigo-500/10 text-indigo-300">Cộng dồn Quý</th>
                      <th className="py-3 px-4 text-right">T3 vs Base</th>
                      <th className="py-3 px-4 min-w-[240px]">Tính năng BrandFlow tác động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linear-border/40">
                    {active.pnl.map((r) => {
                      const rowCls =
                        r.kind === 'profit'
                          ? 'bg-emerald-500/10 font-bold text-emerald-300'
                          : r.kind === 'subtotal'
                          ? 'bg-slate-800/60 font-bold text-white'
                          : r.kind === 'ratio'
                          ? 'bg-amber-500/5 font-bold text-amber-300'
                          : r.kind === 'cost'
                          ? 'text-rose-300/90'
                          : 'text-slate-200';
                      return (
                        <tr key={r.code} className={`${rowCls} hover:bg-white/5 transition-colors`}>
                          <td className="py-2.5 px-4 font-mono text-[11px] opacity-80">{r.code}</td>
                          <td className="py-2.5 px-4">{r.label}</td>
                          <td className="py-2.5 px-4 text-right font-mono">{fmtVnd(r.baseline)}</td>
                          <td className="py-2.5 px-4 text-right font-mono">{fmtVnd(r.m1)}</td>
                          <td className="py-2.5 px-4 text-right font-mono">{fmtVnd(r.m2)}</td>
                          <td className="py-2.5 px-4 text-right font-mono">{fmtVnd(r.m3)}</td>
                          <td className="py-2.5 px-4 text-right font-mono font-bold bg-indigo-500/5">{fmtVnd(r.quarter)}</td>
                          <td className="py-2.5 px-4 text-right font-bold text-emerald-400">{r.growth}</td>
                          <td className="py-2.5 px-4 text-[11px] text-slate-300 font-normal">{r.driver}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ════════ 3. CHANNEL MIX & FULL FUNNEL ════════ */}
        {subView === 'funnel' && (
          <motion.div key={`${selectedId}-funnel`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-emerald-500/10 border border-amber-500/30 rounded-2xl p-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                  <h3 className="text-sm font-black text-foreground">
                    Bằng chứng Kiểm toán Ngân sách Tự động (`python_interceptor` Log)
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    Đề xuất thô T1: {fmtVnd(active.interceptorAudit.rawProposalVnd)}
                  </span>
                  <span className="text-slate-400">→</span>
                  <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                    Sau khóa code: {fmtVnd(active.interceptorAudit.lockedBudgetVnd)} (0đ vượt)
                  </span>
                </div>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {active.interceptorAudit.actions.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-linear-surface border border-linear-border rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-linear-border">
                <h3 className="text-sm font-black text-foreground">PHÂN BỔ NGÂN SÁCH & HIỆU SUẤT ROAS THEO KÊNH (T1 → T2 → T3)</h3>
                <p className="text-[11px] text-linear-text-muted">Tổng chi mỗi tháng luôn khóa chặt bằng đúng trần ngân sách, nhưng ROAS tăng mạnh nhờ tái phân bổ sang kênh hiệu quả cao</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-300 border-b border-linear-border text-[11px] uppercase">
                      <th className="py-3 px-4">Kênh triển khai</th>
                      <th className="py-3 px-4">Vai trò Phễu</th>
                      <th className="py-3 px-4 text-right">Chi T1</th>
                      <th className="py-3 px-4 text-center">ROAS T1</th>
                      <th className="py-3 px-4 text-right">Chi T2</th>
                      <th className="py-3 px-4 text-center">ROAS T2</th>
                      <th className="py-3 px-4 text-right">Chi T3</th>
                      <th className="py-3 px-4 text-center">ROAS T3</th>
                      <th className="py-3 px-4 min-w-[240px]">Cơ chế tối ưu tự động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linear-border/40">
                    {active.channels.map((ch, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 font-bold text-foreground">{ch.channel}</td>
                        <td className="py-3 px-4 text-linear-text-muted">{ch.role}</td>
                        <td className="py-3 px-4 text-right font-mono">{fmtVnd(ch.m1Spend)}</td>
                        <td className="py-3 px-4 text-center font-mono text-cyan-400 font-bold">{ch.m1Roas.toFixed(2)}x</td>
                        <td className="py-3 px-4 text-right font-mono">{fmtVnd(ch.m2Spend)}</td>
                        <td className="py-3 px-4 text-center font-mono text-cyan-400 font-bold">{ch.m2Roas.toFixed(2)}x</td>
                        <td className="py-3 px-4 text-right font-mono">{fmtVnd(ch.m3Spend)}</td>
                        <td className="py-3 px-4 text-center font-mono text-emerald-400 font-black">{ch.m3Roas.toFixed(2)}x</td>
                        <td className="py-3 px-4 text-[11px] text-slate-300">{ch.mechanism}</td>
                      </tr>
                    ))}
                    <tr className="bg-emerald-500/10 font-black text-emerald-300 border-t-2 border-emerald-500/30">
                      <td className="py-3 px-4">TỔNG CHIẾN DỊCH KHÓA TRẦN</td>
                      <td className="py-3 px-4">0.0% vượt trần</td>
                      <td className="py-3 px-4 text-right font-mono">{fmtVnd(active.monthlyCapVnd)}</td>
                      <td className="py-3 px-4 text-center font-mono">{active.blendedRoas[0]}x</td>
                      <td className="py-3 px-4 text-right font-mono">{fmtVnd(active.monthlyCapVnd)}</td>
                      <td className="py-3 px-4 text-center font-mono">{active.blendedRoas[1]}x</td>
                      <td className="py-3 px-4 text-right font-mono">{fmtVnd(active.monthlyCapVnd)}</td>
                      <td className="py-3 px-4 text-center font-mono text-amber-300">{active.blendedRoas[2]}x</td>
                      <td className="py-3 px-4 text-[11px] font-normal text-emerald-200">assert final_total &lt;= allowed_budget</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-linear-surface border border-linear-border rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-linear-border">
                <h3 className="text-sm font-black text-foreground">BÁO CÁO PHỄU CHUYỂN ĐỔI & UNIT ECONOMICS (MATH ENGINE VERIFIED)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-300 border-b border-linear-border text-[11px] uppercase">
                      <th className="py-3 px-4">Tầng phễu</th>
                      <th className="py-3 px-4">Chỉ số Đo lường</th>
                      <th className="py-3 px-4 text-right">Baseline</th>
                      <th className="py-3 px-4 text-right">Tháng 1</th>
                      <th className="py-3 px-4 text-right">Tháng 2</th>
                      <th className="py-3 px-4 text-right">Tháng 3</th>
                      <th className="py-3 px-4 text-right bg-indigo-500/10 text-indigo-300">Cộng dồn / TB Quý</th>
                      <th className="py-3 px-4 text-right">Biến động</th>
                      <th className="py-3 px-4 min-w-[220px]">Nguồn cải thiện</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linear-border/40">
                    {active.funnel.map((f, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold">{f.stage}</span>
                        </td>
                        <td className="py-2.5 px-4 font-bold text-foreground">{f.metric}</td>
                        <td className="py-2.5 px-4 text-right font-mono text-slate-400">{f.baseline}</td>
                        <td className="py-2.5 px-4 text-right font-mono">{f.m1}</td>
                        <td className="py-2.5 px-4 text-right font-mono">{f.m2}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold text-white">{f.m3}</td>
                        <td className="py-2.5 px-4 text-right font-mono font-bold bg-indigo-500/5 text-indigo-300">{f.quarter}</td>
                        <td className="py-2.5 px-4 text-right font-bold text-emerald-400">{f.delta}</td>
                        <td className="py-2.5 px-4 text-[11px] text-slate-300">{f.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* ════════ 4. 12-WEEK GANTT & B4 CONTINGENCY LOG ════════ */}
        {subView === 'gantt' && (
          <motion.div key={`${selectedId}-gantt`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="bg-linear-surface border border-linear-border rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-linear-border flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-black text-foreground">BẢNG TIẾN ĐỘ THỰC THI 12 TUẦN (FORM B6 GANTT) & ĐỐI CHIẾU SLA</h3>
                  <p className="text-[11px] text-linear-text-muted">Theo dõi từng hạng mục công việc của đội ngũ {active.teamSize} nhân sự qua Quý 1 (W1–W12)</p>
                </div>
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Hoàn thành 100%</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Kích hoạt Dự phòng B4!</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-300 border-b border-linear-border text-[10px] uppercase">
                      <th className="py-3 px-3">Mã</th>
                      <th className="py-3 px-3 min-w-[230px]">Hạng mục công việc & Chiến dịch</th>
                      <th className="py-3 px-3">Mô-đun BrandFlow</th>
                      <th className="py-3 px-3">Tổ phụ trách</th>
                      <th className="py-3 px-3 text-center">SLA cũ → Mới</th>
                      {Array.from({ length: 12 }, (_, i) => (
                        <th key={i} className="py-3 px-1.5 text-center border-l border-slate-800">W{i + 1}</th>
                      ))}
                      <th className="py-3 px-3 min-w-[220px]">Kết quả nghiệm thu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linear-border/40">
                    {active.gantt.map((t) => (
                      <tr key={t.code} className="hover:bg-white/5 transition-colors">
                        <td className="py-2.5 px-3 font-mono text-[11px] text-amber-400 font-bold">{t.code}</td>
                        <td className="py-2.5 px-3 font-medium text-foreground">{t.name}</td>
                        <td className="py-2.5 px-3 text-[11px] text-cyan-400 font-semibold">{t.feature}</td>
                        <td className="py-2.5 px-3 text-[11px] text-linear-text-muted">{t.owner}</td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span className="line-through text-slate-500 text-[10px] mr-1">{t.oldSla}</span>
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold text-[10px]">{t.newSla}</span>
                        </td>
                        {t.weeks.map((st, wi) => (
                          <td key={wi} className="p-1 text-center border-l border-slate-800/60">
                            {st === 1 && (
                              <div className="h-6 rounded bg-emerald-500/85 text-slate-950 font-black text-[9px] flex items-center justify-center">
                                ✓
                              </div>
                            )}
                            {st === 2 && (
                              <div className="h-6 rounded bg-amber-400 text-slate-950 font-black text-[9px] flex items-center justify-center animate-pulse" title="Kích hoạt Form B4 Contingency">
                                B4!
                              </div>
                            )}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-[11px] text-slate-300">{t.deliverable}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                NHẬT KÝ KÍCH HOẠT KẾ HOẠCH DỰ PHÒNG RỦI RO (FORM B4 CONTINGENCY LOG)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {active.contingencies.map((c, idx) => (
                  <div key={idx} className="bg-linear-surface border border-amber-500/30 rounded-2xl p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-xs font-black">
                        {c.week}
                      </span>
                      <span className="text-[11px] font-mono text-cyan-400">{c.modules}</span>
                    </div>
                    <div className="text-xs text-rose-300">
                      <strong className="text-rose-400">Tín hiệu cảnh báo (Red-line): </strong>{c.trigger}
                    </div>
                    <div className="text-xs text-slate-200">
                      <strong className="text-amber-300">Hành động tự động Form B4: </strong>{c.action}
                    </div>
                    <div className="pt-2 border-t border-linear-border/50 text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                      {c.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ════════ 5. 9-MODULE FEATURE-TO-P&L ATTRIBUTION ════════ */}
        {subView === 'features' && (
          <motion.div key="features-matrix" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="bg-linear-surface border border-linear-border rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-linear-border">
                <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  MA TRẬN ĐÓNG GÓP LỢI NHUẬN & NĂNG SUẤT CỦA TỪNG TÍNH NĂNG BRANDFLOW (TỔNG HỢP 3 DOANH NGHIỆP / QUÝ)
                </h3>
                <p className="text-[11px] text-linear-text-muted">Đối chiếu trực tiếp từng module mã nguồn với giờ công tiết kiệm, tiền mặt bảo toàn và dòng chỉ tiêu trên Báo cáo Lãi Lỗ (P&L)</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-300 border-b border-linear-border text-[11px] uppercase">
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4 min-w-[220px]">Tính năng BrandFlow</th>
                      <th className="py-3 px-4 min-w-[210px]">Thực trạng trước khi dùng</th>
                      <th className="py-3 px-4 min-w-[220px]">Kết quả định lượng sau 3 tháng</th>
                      <th className="py-3 px-4 text-right">Giờ tiết kiệm</th>
                      <th className="py-3 px-4 text-right">Tiền cắt giảm trực tiếp</th>
                      <th className="py-3 px-4 min-w-[230px]">Dòng P&L được cải thiện</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-linear-border/40">
                    {FEATURE_MATRIX.map((fm) => (
                      <tr key={fm.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-amber-400">{fm.id}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-foreground">{fm.name}</div>
                          <div className="font-mono text-[10px] text-slate-400 mt-0.5">{fm.code}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{fm.before}</td>
                        <td className="py-3 px-4 text-slate-200 font-medium">{fm.after}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-cyan-400">{fm.hours} giờ</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                          {fm.cashSaved > 0 ? fmtVnd(fm.cashSaved) : 'Gián tiếp qua CVR/Margin'}
                        </td>
                        <td className="py-3 px-4 text-amber-300 font-medium">{fm.pnlLine}</td>
                      </tr>
                    ))}
                    <tr className="bg-emerald-500/10 font-black text-emerald-300 border-t-2 border-emerald-500/30">
                      <td className="py-3 px-4" colSpan={4}>TỔNG ĐÓNG GÓP ĐỊNH LƯỢNG TRỰC TIẾP (3 DOANH NGHIỆP / 1 QUÝ)</td>
                      <td className="py-3 px-4 text-right font-mono">1,133 giờ</td>
                      <td className="py-3 px-4 text-right font-mono">386.500.000đ</td>
                      <td className="py-3 px-4 text-emerald-200">Tổng NMC đạt 4,46 tỷ VNĐ / Quý</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
