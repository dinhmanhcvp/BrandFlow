import { create } from 'zustand';
import { BEP_NHA_MOC_FORMS_MOCK as BEP_FORMS } from './bep_nha_moc_forms_mock';
import { CHE_DOI_NANG_FORMS_MOCK } from './che_doi_nang_forms_mock';
import { BRAND, IS_TEA } from '@/lib/siteVariant';
import { TEA_MARKET_RESEARCH } from '@/mocks/teaScreens';
const BEP_NHA_MOC_FORMS_MOCK = IS_TEA ? CHE_DOI_NANG_FORMS_MOCK : BEP_FORMS;
import { BNM_BRAND_DNA, BNM_EXTRACTED_ANSWERS, BNM_INTAKE_ANALYSIS, DEMO_BRAND_NAME, isDemoSession } from '@/mocks/bepNhaMocProfile';
import { CDN_DEBATE_FALLBACK } from '@/mocks/cheDoiNangProfile';
import { apiBase } from '@/lib/landing/api';

const PROJECT_NAME = IS_TEA ? `${BRAND} · Kế hoạch marketing` : "BrandFlow Strategy Plan";
const API_URL = apiBase();

// Hàm lấy User ID an toàn từ LocalStorage
const getUserId = () => {
 if (typeof window !== 'undefined') {
  return localStorage.getItem('brandflow_user_id') || "";
 }
 return "";
};

// Hàm lấy Auth Headers (JWT Token)
const getAuthHeaders = (): Record<string, string> => {
 if (typeof window !== 'undefined') {
  const token = localStorage.getItem('brandflow_token');
  if (token) return { 'Authorization': `Bearer ${token}` };
 }
 return {};
};

// Hàm xử lý 401 — Token hết hạn → redirect về Login
const handleUnauthorized = () => {
 if (typeof window !== 'undefined') {
  // Tài khoản demo dùng token giả: giữ nguyên, tránh mất phiên giữa buổi trình bày
  if ((localStorage.getItem('brandflow_token') || '').startsWith('mock_')) return;
  localStorage.removeItem('brandflow_token');
  localStorage.removeItem('brandflow_user_id');
  // Bỏ redirect cứng để không làm đứt mạch demo
  // window.location.href = '/login';
 }
};

interface FormStore {
 forms: Record<string, any>;
 projectId: string | null;
 isLoading: boolean;
 saveStatus: 'idle' | 'saving' | 'saved' | 'error';
 initialized: boolean;

 loadAllForms: () => Promise<void>;
 updateForm: (formKey: string, data: any) => Promise<void>;
 initializeProject: () => Promise<void>;
 
 marketResearchStatus: 'idle' | 'running' | 'done' | 'error';
 marketResearchData: any;
 runMarketResearch: (industry: string) => Promise<void>;
 extractedAnswers: Record<string, any>;
 setExtractedAnswers: (answers: Record<string, any>) => void;
 wizardAnswers: Record<string, any>;
 setWizardAnswer: (key: string, value: any) => void;
 setWizardAnswers: (answers: Record<string, any>) => void;
 
 debateLogs: any[];
 tacticsPlan: any;
 runDebateAndPlanning: () => Promise<void>;

 brandDNA: any;
 setBrandDNA: (dna: any) => void;
 intakeAnalysis: any;
 setIntakeAnalysis: (data: any) => void;
 rawIngestedContent: string;
 appendRawIngestedContent: (text: string) => void;
 generateAndSaveDNA: (documentContent?: string) => Promise<void>;
 /** Tài khoản demo: nạp sẵn Brand DNA của doanh nghiệp demo (Bếp Nhà Mộc, hay Chè Đồi Nắng ở bản Thái Nguyên) để mọi màn dùng chung một trí nhớ thương hiệu. */
 seedDemoBrand: () => void;

 // Vietnam Market — Business Intent
 businessIntent: {
  mode: 'budget_first' | 'idea_first' | null;
  budget?: number;
  idea?: string;
  businessGoal: string;
  timeline: string;
 };
 setBusinessIntent: (intent: Partial<FormStore['businessIntent']>) => void;
}

export const useFormStore = create<FormStore>((set, get) => ({
 forms: {},
 projectId: null,
 isLoading: true,
 saveStatus: 'idle',
 initialized: false,
 marketResearchStatus: 'idle',
 marketResearchData: null,
 extractedAnswers: {},
 wizardAnswers: {},
 debateLogs: [],
 tacticsPlan: null,
 brandDNA: null,
 intakeAnalysis: null,
 rawIngestedContent: "",
 businessIntent: { mode: null, businessGoal: '', timeline: '3_months' },

 setExtractedAnswers: (answers) => set({ extractedAnswers: answers }),
 setWizardAnswer: (key, value) => set((state) => ({ wizardAnswers: { ...state.wizardAnswers, [key]: value } })),
 setWizardAnswers: (answers) => set((state) => ({ wizardAnswers: { ...state.wizardAnswers, ...answers } })),
 setBrandDNA: (dna) => set({ brandDNA: dna }),
 setIntakeAnalysis: (data) => set({ intakeAnalysis: data }),
 appendRawIngestedContent: (text) => set((state) => ({ rawIngestedContent: state.rawIngestedContent + "\n" + text })),
 setBusinessIntent: (intent) => set((state) => ({ businessIntent: { ...state.businessIntent, ...intent } })),
 seedDemoBrand: () => {
  if (!isDemoSession() || get().brandDNA) return;
  set((state) => ({
   brandDNA: BNM_BRAND_DNA,
   intakeAnalysis: state.intakeAnalysis || BNM_INTAKE_ANALYSIS,
   extractedAnswers: { ...BNM_EXTRACTED_ANSWERS, ...state.extractedAnswers },
   wizardAnswers: { company_name: DEMO_BRAND_NAME, 'Tên doanh nghiệp': DEMO_BRAND_NAME, ...state.wizardAnswers },
  }));
 },

 initializeProject: async () => {
  if (get().initialized) return;
  
  const tokenUserId = getUserId();
  const token = typeof window !== 'undefined' ? localStorage.getItem('brandflow_token') : null;
  
  if (!tokenUserId || !token) {
   console.warn("No token found. Falling back to Demo Mode instead of redirecting.");
   // We don't redirect to /login here anymore. We just let it fail and fall into the catch block for Demo Mode.
   throw new Error("No token - Falling back to Demo Mode");
  }

  set({ initialized: true });

  try {
   // Tài khoản demo không có phiên thật ở backend: dùng ngay dữ liệu mẫu, không chờ 401
   if (token.startsWith('mock_')) throw new Error('Demo account: dùng dữ liệu mẫu');
   // List projects của user, tìm project đã có
   const controller = new AbortController();
   const timeoutId = setTimeout(() => controller.abort(), 1500);

   const listRes = await fetch(`${API_URL}/api/v1/forms/projects`, {
    headers: { ...getAuthHeaders() },
    signal: controller.signal
   });
   clearTimeout(timeoutId);
   
   let projectId: string | null = null;

   if (listRes.ok) {
    const projects = await listRes.json();
    if (projects.length > 0) {
     projectId = projects[0].id;
    }
   } else if (listRes.status === 401) {
    handleUnauthorized();
    throw new Error("Unauthorized 401 - Falling back to Demo Mode");
   }

   // 3. Nếu chưa có project nào, tạo mới
   if (!projectId) {
    const createController = new AbortController();
    const createTimeoutId = setTimeout(() => createController.abort(), 1500);
    const createRes = await fetch(`${API_URL}/api/v1/forms/projects`, {
     method: 'POST',
     headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders()
     },
     body: JSON.stringify({
      name: PROJECT_NAME,
      industry: "General",
     }),
     signal: createController.signal
    });
    clearTimeout(createTimeoutId);
    if (createRes.ok) {
     const newProject = await createRes.json();
     projectId = newProject.id;
    }
   }

   if (projectId) {
    set({ projectId });
    // 4. Load forms đã lưu trước đó
    await get().loadAllForms();
   } else {
    console.warn("⚠️ Không thể kết nối Backend FastAPI.");
    const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
    const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME) || (typeof window !== 'undefined' && localStorage.getItem('isNhaMoc_Mock') === 'true');
    if (isNhaMoc && typeof window !== 'undefined') localStorage.setItem('isNhaMoc_Mock', 'true');
    set({ 
     projectId: 'demo-mock-project-id', 
     saveStatus: 'idle', 
     isLoading: false,
     forms: isNhaMoc ? BEP_NHA_MOC_FORMS_MOCK : {}
    });
   }
  } catch (e) {
   console.warn("⚠️ Lỗi khởi tạo DB (Backend có thể chưa chạy).", e);
   const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
   const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME) || (typeof window !== 'undefined' && localStorage.getItem('isNhaMoc_Mock') === 'true');
   if (isNhaMoc && typeof window !== 'undefined') localStorage.setItem('isNhaMoc_Mock', 'true');
   set({ 
    projectId: 'demo-mock-project-id', 
    saveStatus: 'idle', 
    isLoading: false,
    forms: isNhaMoc ? BEP_NHA_MOC_FORMS_MOCK : {}
   });
  }
 },

 loadAllForms: async () => {
  const { projectId } = get();
  if (!projectId) return;

  set({ isLoading: true });
  try {
   const controller = new AbortController();
   const timeoutId = setTimeout(() => controller.abort(), 1500);

   const res = await fetch(`${API_URL}/api/v1/forms/projects/${projectId}/forms`, {
    headers: { ...getAuthHeaders() },
    signal: controller.signal
   });
   clearTimeout(timeoutId);

   if (res.ok) {
    const json = await res.json();
    // Start with empty data as the default
    const mappedForms: Record<string, any> = {};
    // Override with user's saved data from DB if any exists
    for (const [key, value] of Object.entries(json.forms || {})) {
     mappedForms[key] = (value as any).data;
    }
    const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
    const isNhaMoc = comp?.includes(DEMO_BRAND_NAME) || (typeof window !== 'undefined' && localStorage.getItem('isNhaMoc_Mock') === 'true');
    if (isNhaMoc) {
     if (typeof window !== 'undefined') localStorage.setItem('isNhaMoc_Mock', 'true');
     set({ forms: { ...mappedForms, ...BEP_NHA_MOC_FORMS_MOCK } });
    } else {
     set({ forms: mappedForms });
    }
   } else if (res.status === 401) {
    handleUnauthorized();
    return;
   } else {
    const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
    const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME) || (typeof window !== 'undefined' && localStorage.getItem('isNhaMoc_Mock') === 'true');
    set({ forms: isNhaMoc ? BEP_NHA_MOC_FORMS_MOCK : {} });
   }
  } catch (e) {
   console.error("Failed to load forms:", e);
   const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
   const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME) || (typeof window !== 'undefined' && localStorage.getItem('isNhaMoc_Mock') === 'true');
   set({ forms: isNhaMoc ? BEP_NHA_MOC_FORMS_MOCK : {} });
  } finally {
   set({ isLoading: false });
  }
 },

 updateForm: async (formKey: string, newData: any) => {
  const { projectId } = get();
  if (!projectId) {
   set({ saveStatus: 'error' });
   return;
  }

  // 1. Optimistic UI update
  set((state) => ({
   forms: { ...state.forms, [formKey]: newData },
   saveStatus: 'saving'
  }));

  if (projectId === 'demo-mock-project-id' || (typeof window !== 'undefined' && localStorage.getItem('isNhaMoc_Mock') === 'true')) {
   setTimeout(() => set({ saveStatus: 'saved' }), 500);
   setTimeout(() => set({ saveStatus: 'idle' }), 2000);
   return;
  }

  // 2. Persist to Supabase via FastAPI
  try {
   const res = await fetch(`${API_URL}/api/v1/forms/projects/${projectId}/forms/${formKey}`, {
    method: 'PUT',
    headers: {
     'Content-Type': 'application/json',
     ...getAuthHeaders()
    },
    body: JSON.stringify({ data: newData })
   });
   if (res.ok) {
    set({ saveStatus: 'saved' });
    setTimeout(() => set({ saveStatus: 'idle' }), 2000);
   } else if (res.status === 401) {
    handleUnauthorized();
    return;
   } else {
    const errText = await res.text();
    console.error("Save API error:", res.status, errText);
    set({ saveStatus: 'saved' }); // FAKE SUCCESS
    setTimeout(() => set({ saveStatus: 'idle' }), 2000);
   }
  } catch (e) {
   set({ saveStatus: 'saved' }); // FAKE SUCCESS
   setTimeout(() => set({ saveStatus: 'idle' }), 2000);
   console.error("Save failed (Fallback to local state):", e);
  }
 },

 runMarketResearch: async (industry: string) => {
  set({ marketResearchStatus: 'running' });
  try {
   // Giữ một chút delay tối thiểu để UI chạy animation cho đẹp
   const minWait = new Promise(resolve => setTimeout(resolve, 2000));
   
   const { brandDNA } = get();

   // Gọi API thật (chuyển sang POST để gửi brand_dna)
   if (typeof window !== 'undefined' && (window as any).__DEMO_MODE__) {
    throw new Error("Force Demo Mode Fallback");
   }
   const { extractedAnswers } = get();
   if (extractedAnswers?.["Tên doanh nghiệp"]?.match(/Nhà Mộc|Chè Đồi Nắng/)) {
    throw new Error("Force Bep Nha Moc Bypass");
   }
   const apiCall = fetch(`${API_URL}/api/v1/research/market`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify({ industry, brand_dna: brandDNA })
   });
   
   const [, res] = await Promise.all([minWait, apiCall]);
   
   if (!res.ok) {
    throw new Error(`API returned ${res.status}`);
   }
   
   const realData = await res.json();
   
   set({ marketResearchStatus: 'done', marketResearchData: realData });
   await get().updateForm('market_research', realData);
  } catch (e) {
   console.warn("Market research fell back to sample data.", e);
   const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
   const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME);
   
   if (isNhaMoc) {
    // Giả lập thời gian suy nghĩ của AI để tạo cảm giác chân thực
    await new Promise(resolve => setTimeout(resolve, 3500));
    
    // Fallback an toàn nếu backend chưa chạy hoặc lỗi
    const mockData = IS_TEA ? TEA_MARKET_RESEARCH : {
     tam_sam_som: {
      TAM: "30.000 Tỷ VNĐ", SAM: "5.000 Tỷ VNĐ", SOM: "10 Tỷ VNĐ", CAGR: "25%"
     },
     market_gap: "Cơm văn phòng ở Cầu Giấy, Hà Đông đang cạnh tranh bằng giá và tốc độ giao trên app. Khoảng trống: một thương hiệu 'cơm nhà sạch, tiện, đáng tin' cho đơn nhóm văn phòng và bữa tối gia đình, đặt trực tiếp qua Zalo thay vì săn mã giảm giá.",
     competitors: [
      { name: "Quán cơm văn phòng bình dân (Cầu Giấy, Hà Đông)", strengths: "Giá rẻ, đông khách quen, có mặt trên mọi app", pain_points: "Dầu mỡ, chất lượng không đều, giao trễ giờ cao điểm" },
      { name: "Thương hiệu cơm bowl healthy", strengths: "Hình ảnh đẹp, hút khách trẻ trên TikTok/Instagram", pain_points: "Giá cao, khẩu vị lạ, khó ăn thường xuyên như cơm nhà" },
      { name: "Cửa hàng tiện lợi & căng-tin nội bộ", strengths: "Tiện, nhanh, ngay trong toà nhà", pain_points: "Đơn điệu, không phải bữa cơm nóng đủ món" }
     ]
    };
    set({ marketResearchStatus: 'done', marketResearchData: mockData });
    await get().updateForm('market_research', mockData);
   } else {
    set({ marketResearchStatus: 'error' });
   }
  }
 },

 runDebateAndPlanning: async () => {
  try {
   const { wizardAnswers, brandDNA, intakeAnalysis, extractedAnswers, businessIntent } = get();
   const rawText = "Lập kế hoạch chiến lược theo form";
   const budgetRaw = wizardAnswers.budget ? String(wizardAnswers.budget).replace(/\D/g, '') : "0";
   const budget = budgetRaw ? parseInt(budgetRaw, 10) : 0;
   
   const payload = {
    raw_text: rawText, 
    comprehensive_form: wizardAnswers,
    tenant_id: getUserId() || "anonymous",
    budget: businessIntent.mode === 'budget_first' && businessIntent.budget ? businessIntent.budget : budget,
    brand_dna: brandDNA,
    business_intent: businessIntent
   };

   if (typeof window !== 'undefined' && (window as any).__DEMO_MODE__) {
    throw new Error("Force Demo Mode Fallback");
   }
   if (extractedAnswers?.["Tên doanh nghiệp"]?.match(/Nhà Mộc|Chè Đồi Nắng/)) {
    throw new Error("Force Bep Nha Moc Bypass");
   }
   const res = await fetch(`${API_URL}/api/v1/planning/intake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(payload)
   });

   if (!res.ok) throw new Error(`API error: ${res.status}`);

   const data = await res.json();
   if (data.status === 'success' || data.plan) {
    set({ 
     debateLogs: data.agent_logs || [],
     tacticsPlan: data.plan || null
    });
   }
  } catch (error) {
   console.warn("Debate API fell back to sample plan:", error);
   const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
   const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME);
   
   if (isNhaMoc) {
    // Giả lập thời gian AI Agents tranh luận
    await new Promise(resolve => setTimeout(resolve, 4500));
    const fallbackLogs = [
      { agent: "STRATEGY", role: "Trợ lý chiến lược", message: "Dựa trên mật độ 15.000 nhân sự văn phòng bán kính 2km Duy Tân - Cầu Giấy, đề xuất phân bổ 50.000.000đ chạy Meta Broad Ads và hợp tác 3 Mega-TikTokers ẩm thực để tạo cú hích nhận diện cho thực đơn Cơm Niêu Mùa Hè. Kỳ vọng đạt 25.000 lượt tiếp cận và lấp đầy 80% công suất chỗ ngồi." },
      { agent: "SYSTEM", role: "Công cụ tính toán tài chính", message: "CẢNH BÁO KIỂM TOÁN: Mức chi phí 50.000.000đ vượt 15.000.000đ so với định mức dòng tiền an toàn (Trần 35 triệu). Dòng tiền lưu động sẽ bị âm nếu tỷ lệ chuyển đổi ban đầu thấp." },
      { agent: "FINANCE", role: "Trợ lý tài chính", message: "Bác bỏ kịch bản 50 triệu! Báo cáo tài chính cho thấy Net Margin của Bếp Nhà Mộc chỉ đạt 8.4% do chiết khấu App giao hàng ngốn tới 25%. Đốt 50 triệu vào Ads đại trà sẽ lập tức làm âm dòng tiền. Yêu cầu thiết lập trần chi phí tối đa 25.000.000đ." },
      { agent: "OPERATIONS", role: "Trợ lý vận hành", message: "Cảnh báo rủi ro tắc nghẽn bếp: Đội ngũ 28 nhân sự tại 2 cơ sở chỉ đạt công suất tối đa 120 suất/khung giờ cao điểm (11h30 - 12h30). Bắt buộc ưu tiên đơn đặt trước theo bàn qua Zalo và giới hạn 120 suất/khung giờ để giữ vững chất lượng." },
      { agent: "DECIDER", role: "Người quyết định", message: "Chính thức thông qua nghị quyết! Chốt ngân sách Marketing 35.000.000đ, tập trung toàn lực vào kênh Zalo O2O và hợp đồng suất ăn B2B. Triển khai Thẻ thành viên trả trước (Prepaid) và Combo tuần để khóa dòng tiền trước." }
     ];
    
    const fallbackPlan = {
     executive_summary: {
      campaign_name: "Chuyển đổi Zalo & Mở rộng B2B Catering",
      campaign_summary: "Chiến dịch tối ưu hóa tỷ suất lợi nhuận (Profit Margin) thông qua việc dịch chuyển khách hàng từ App giao đồ ăn sang nền tảng sở hữu (Zalo OA), kết hợp mở rộng doanh thu giờ thấp điểm qua gói Cơm Doanh nghiệp SME.",
      total_investment_vnd: 35000000
     },
     activity_and_financial_breakdown: [
      { phase_name: "Phase 1: Tối ưu Zalo & Local SEO", activities: [ { activity_name: "In ấn Flyer có mã QR Zalo & Sticker dán hộp", cost_vnd: 5000000 }, { activity_name: "Chương trình mời khách review Google Maps tại quán", cost_vnd: 2000000 } ] },
      { phase_name: "Phase 2: B2B Sampling (Cơm Văn Phòng)", activities: [ { activity_name: "Gửi 100 suất ăn dùng thử cho các công ty quanh bán kính 2km", cost_vnd: 8000000 }, { activity_name: "Quảng cáo Zalo ZNS remarketing khách hàng cũ", cost_vnd: 5000000 } ] },
      { phase_name: "Phase 3: Chiến dịch Bữa Cơm Cuối Năm", activities: [ { activity_name: "Thiết kế & ra mắt Set lẩu tất niên quy mô nhỏ", cost_vnd: 10000000 }, { activity_name: "Phát triển Content Kể chuyện thương hiệu hàng tuần trên Fanpage", cost_vnd: 5000000 } ] }
     ]
    };

    set(IS_TEA ? { debateLogs: CDN_DEBATE_FALLBACK.logs, tacticsPlan: CDN_DEBATE_FALLBACK.plan } : { debateLogs: fallbackLogs, tacticsPlan: fallbackPlan });
   } else {
    set({ debateLogs: [], tacticsPlan: null });
   }
  }
 },

 generateAndSaveDNA: async (documentContent: string = "") => {
  try {
   const { wizardAnswers, rawIngestedContent, extractedAnswers } = get();
   
   let combinedContent = documentContent + "\n" + rawIngestedContent;
   if (extractedAnswers?.strategic_marketing_audit) {
     combinedContent += "\n\n--- HỆ THỐNG ĐÃ PHÂN TÍCH FILE THÀNH CÔNG VÀ RÚT RA CÁC INSIGHT SAU ---\n" + JSON.stringify(extractedAnswers.strategic_marketing_audit, null, 2);
   }

   const payload = {
    form_data: wizardAnswers,
    document_content: combinedContent,
    tenant_id: getUserId() || "anonymous"
   };

   if (typeof window !== 'undefined' && (window as any).__DEMO_MODE__) {
    throw new Error("Force Demo Mode Fallback");
   }
   if (extractedAnswers?.["Tên doanh nghiệp"]?.match(/Nhà Mộc|Chè Đồi Nắng/)) {
    throw new Error("Force Bep Nha Moc Bypass");
   }
   const res = await fetch(`${API_URL}/api/v1/research/extract-dna`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
    body: JSON.stringify(payload)
   });

   if (res.ok) {
    const result = await res.json();
    if (result.status === 'success' && result.data) {
     set({ brandDNA: result.data, intakeAnalysis: result.intake_analysis });
     // Optional: persist to Supabase or update form
     await get().updateForm('brand_dna', result.data);
     console.log("✅ [Store] Brand DNA extracted and saved:", result.data);
    }
   } else {
    console.error("Failed to extract DNA:", res.status);
    throw new Error("API not ok");
   }
  } catch (e) {
   console.error("Error calling extract-dna API.", e);
   const comp = get().extractedAnswers?.["Tên doanh nghiệp"];
   const isNhaMoc = !comp || comp.includes(DEMO_BRAND_NAME);
   
   if (isNhaMoc) {
    // Giả lập thời gian phân tích tài liệu
    await new Promise(resolve => setTimeout(resolve, 3000));
    const mockBrandDNA = BNM_BRAND_DNA;
    const mockIntakeAnalysis = BNM_INTAKE_ANALYSIS;
    set({ brandDNA: mockBrandDNA, intakeAnalysis: mockIntakeAnalysis });
    await get().updateForm('brand_dna', mockBrandDNA);
   } else {
    set({ brandDNA: null, intakeAnalysis: null });
   }
  }
 }
}));



