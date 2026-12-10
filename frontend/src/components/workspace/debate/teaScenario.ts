// Kịch bản phòng họp cho hộ demo Chè Đồi Nắng (bản Thái Nguyên). Cùng cấu trúc với bep_nha_moc trong showcaseScenarios.ts.
import { IndustryScenario } from './debateTypes';

const fc = (revenue: number, expense: number, balance: number, status: 'exceeded' | 'checking' | 'matched', verificationMessage: string, diffAmount = 0) =>
  ({ revenue, expense, budgetLimit: 14000000, balance, status, diffAmount, verificationMessage, isAudited: status === 'matched' });

export const TEA_SCENARIO: IndustryScenario = {
  id: 'che_doi_nang',
  name: 'Nông sản & Chè đặc sản',
  businessName: 'Chè Đồi Nắng',
  industryLabel: 'Hộ sản xuất chè · Tân Cương, Thái Nguyên',
  tagline: 'Chiến dịch: Bớt phụ thuộc thương lái, để khách quen nhớ tên nhà chè & mùa quà Tết doanh nghiệp',
  initialPlan: {
    budget: '25.000.000đ',
    channels: 'Thuê KOL ẩm thực & quảng cáo đại trà toàn quốc',
    timeline: '1 tháng trước Tết',
    operations: 'Nhận mọi đơn, không giới hạn',
    pricing: 'Giảm 30% xả hàng cuối năm',
  },
  finalPlan: {
    budget: '14.000.000đ',
    channels: 'Zalo OA khách quen, FB/Zalo Ads HN–HP–BN & 30 hộp quà mẫu cho doanh nghiệp',
    timeline: '6 tuần (chốt đơn Tết trước 15/12)',
    operations: 'Không vượt công suất 2 lò sao tay (~6 kg/ngày)',
    pricing: 'Giữ giá, tặng thêm thay vì giảm (tối đa 15%)',
    highlights: [
      'Cắt 11.000.000đ thuê KOL và quảng cáo đại trà, dồn vào kênh nhà tự sở hữu (Zalo, tem QR)',
      'Khoá lịch nhận đơn theo công suất lò, không hứa giao khi lò đã kín',
      'Biên lợi nhuận ròng giữ ≥ 15% nhờ bán lẻ thay vì bán qua thương lái',
    ],
  },
  turns: [
    {
      id: 'turn-1', round: 1, totalRounds: 3, speaker: 'strategy', speakerName: 'Trợ lý chiến lược', speakerTitle: 'Phân tích & Tăng trưởng thị trường', stance: 'proposal',
      message: 'Mùa Tết là lúc nhu cầu chè quà biếu cao nhất năm. Đề xuất chi 25.000.000đ: thuê 2 KOL ẩm thực review chè và chạy quảng cáo toàn quốc để bán hết lứa đông trong một tháng.',
      targetField: 'budget', targetFieldLabel: 'Tổng ngân sách Marketing', oldValue: 'Chưa xác định', newValue: '25.000.000đ', consensusLevel: 25,
      financialCheck: fc(230000000, 216000000, -11000000, 'exceeded', 'Chưa khớp: 25.000.000đ vượt 11.000.000đ so với trần marketing 6–10 triệu/tháng của hồ sơ (Gói 1 tối đa 14 triệu)', 11000000),
      decisionSaved: { id: 'dec-1', title: 'Khởi tạo đề xuất ban đầu', detail: 'Ghi nhận mục tiêu bán hết lứa đông trước Tết.', turnIndex: 1, agentRole: 'Trợ lý chiến lược', timestamp: 'Vòng 1 · 00:04' },
      durationSeconds: 5,
    },
    {
      id: 'turn-2', round: 1, totalRounds: 3, speaker: 'finance', speakerName: 'Trợ lý tài chính', speakerTitle: 'Kiểm soát dòng tiền & Biên lợi nhuận', stance: 'disagree',
      message: 'Không đồng ý mức 25 triệu. Biên lợi nhuận ròng của nhà chỉ 11%, doanh thu 180–260 triệu/tháng. KOL không đo được đơn, giảm 30% thì lỗ trên móc câu. Trần tối đa cho 6 tuần là 14.000.000đ, mỗi khoản phải có mã đo riêng.',
      targetField: 'budget', targetFieldLabel: 'Tổng ngân sách Marketing', oldValue: '25.000.000đ', newValue: '14.000.000đ', consensusLevel: 40,
      financialCheck: fc(230000000, 205000000, 3000000, 'checking', 'Đang kiểm tra: 14.000.000đ an toàn dòng tiền, cần chứng minh kênh đủ lực'),
      decisionSaved: { id: 'dec-2', title: 'Áp trần ngân sách', detail: 'Không vượt 14 triệu cho 6 tuần; chủ hộ duyệt từng khoản.', turnIndex: 2, agentRole: 'Trợ lý tài chính', timestamp: 'Vòng 1 · 00:09' },
      durationSeconds: 5,
    },
    {
      id: 'turn-3', round: 2, totalRounds: 3, speaker: 'customer', speakerName: 'Trợ lý góc nhìn khách hàng', speakerTitle: 'Chân dung khách hàng & Trải nghiệm thực tế', stance: 'proposal',
      message: 'Khách quen như Bác Bình không cần KOL — họ cần được nhắc khi túi chè sắp hết và cần biết chè không pha màu. Chị Hương mua quà Tết cho công ty cần hộp mẫu và báo giá theo số lượng. Đề xuất: tem QR truy xuất, Zalo nhắc chè, 30 hộp quà mẫu.',
      targetField: 'channels', targetFieldLabel: 'Kênh truyền thông & Tiếp cận', oldValue: 'KOL ẩm thực & quảng cáo toàn quốc', newValue: 'Zalo khách quen, tem QR & hộp quà mẫu', consensusLevel: 65,
      financialCheck: fc(240000000, 212000000, 4000000, 'checking', 'Đang phân tích: kênh nhà tự sở hữu chi phí thấp, đo được bằng mã QR và đường dẫn Zalo riêng'),
      decisionSaved: { id: 'dec-3', title: 'Đổi kênh tiếp cận trọng tâm', detail: 'Ưu tiên khách quen và doanh nghiệp mua quà Tết.', turnIndex: 3, agentRole: 'Trợ lý góc nhìn khách hàng', timestamp: 'Vòng 2 · 00:15' },
      durationSeconds: 5,
    },
    {
      id: 'turn-4', round: 2, totalRounds: 3, speaker: 'operations', speakerName: 'Trợ lý vận hành', speakerTitle: 'Năng lực cung ứng & Lò sao', stance: 'disagree',
      message: 'Cảnh báo: nhà có 2 lò sao tay, làm được khoảng 6 kg chè/ngày, tối đa 40 đơn/tuần. Nếu nhận đơn quà Tết không giới hạn, sẽ phải mua chè ngoài để bù — mất đúng điều khách tin. Bắt buộc chốt đơn doanh nghiệp trước 15/12 và khoá lịch theo công suất lò.',
      targetField: 'operations', targetFieldLabel: 'Công suất & Lịch nhận đơn', oldValue: 'Nhận mọi đơn, không giới hạn', newValue: 'Tối đa 6 kg/ngày, chốt trước 15/12', consensusLevel: 80,
      financialCheck: fc(245000000, 214000000, 5000000, 'checking', 'Đang tính toán: giữ chất lượng sao tay, tránh hoàn đơn và mua chè ngoài'),
      decisionSaved: { id: 'dec-4', title: 'Chốt ngưỡng công suất lò', detail: 'Lịch nhận đơn gắn với lịch sao của 2 lò.', turnIndex: 4, agentRole: 'Trợ lý vận hành', timestamp: 'Vòng 2 · 00:21' },
      durationSeconds: 5,
    },
    {
      id: 'turn-5', round: 3, totalRounds: 3, speaker: 'strategy', speakerName: 'Trợ lý chiến lược', speakerTitle: 'Phân tích & Tăng trưởng thị trường', stance: 'proposal',
      message: 'Phương án dung hoà: 14.000.000đ cho 6 tuần. 3,5 triệu tem QR và thẻ nhắc chè; 3 triệu quay ảnh, video đồi và lò; 4,5 triệu FB/Zalo Ads Hà Nội – Hải Phòng – Bắc Ninh; 3 triệu hộp quà mẫu cho 30 công ty.',
      targetField: 'budget', targetFieldLabel: 'Tổng ngân sách Marketing', oldValue: '14.000.000đ (trần)', newValue: '14.000.000đ · 4 luồng', consensusLevel: 92,
      financialCheck: fc(250000000, 214000000, 0, 'matched', 'Đã khớp: tổng 4 luồng = 14.000.000đ, biên lợi nhuận ròng dự phóng 15%'),
      decisionSaved: { id: 'dec-5', title: 'Đồng thuận ngân sách 4 luồng', detail: 'Mỗi luồng có KPI và mã đo riêng.', turnIndex: 5, agentRole: 'Trợ lý chiến lược', timestamp: 'Vòng 3 · 00:27' },
      durationSeconds: 5,
    },
    {
      id: 'turn-6', round: 3, totalRounds: 3, speaker: 'decider', speakerName: 'Người quyết định', speakerTitle: 'Chủ hộ · Ông Nguyễn Văn Thành', stance: 'agree',
      message: 'Thông qua. Chốt 14.000.000đ cho 6 tuần, không thuê KOL, không giảm giá quá 15%. Tem QR trên mọi túi, Zalo nhắc khách quen, 30 hộp quà mẫu gửi doanh nghiệp. Chuyển sang lập kế hoạch thực thi.',
      targetField: 'pricing', targetFieldLabel: 'Chính sách ưu đãi & Giữ chân', oldValue: 'Giảm 30% xả hàng cuối năm', newValue: 'Giữ giá, tặng thêm thay vì giảm', consensusLevel: 100,
      financialCheck: fc(250000000, 214000000, 0, 'matched', 'Đã kiểm toán: toàn bộ chỉ số đã được công cụ tài chính kiểm chứng, sẵn sàng giải ngân'),
      decisionSaved: { id: 'dec-6', title: 'Phê duyệt kế hoạch triển khai', detail: 'Đã lưu vào hồ sơ hộ. Sẵn sàng tạo Gantt và kế hoạch chi tiết.', turnIndex: 6, agentRole: 'Người quyết định', timestamp: 'Vòng 3 · 00:33' },
      durationSeconds: 5,
    },
  ],
};
