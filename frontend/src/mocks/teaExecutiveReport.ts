// Báo cáo D.0 (7Ps) cho hộ demo Chè Đồi Nắng; cùng cấu trúc DEMO_EXPERT_DATA trong ExecutiveReport.tsx.
// Số liệu khớp docs/CheDoiNang_BrandeaAI.docx và TEA_P4_LEDGER (Gói 1 = 14 triệu / 6 tuần).
export const TEA_EXPERT_DATA = {
  goal_setting: {
    mission_statement: 'Đưa Chè Đồi Nắng từ "chè Thái bán qua thương lái" thành cái tên khách quen gọi đúng: chè của nhà ông Thành ở Tân Cương, ba đời sao tay, mỗi túi ghi rõ lứa hái và ngày sao.',
    core_competencies: [
      { competency: 'Ba thế hệ sao tay trên chảo gang, lửa củi; 2,4 ha đồi nhà ở vùng chỉ dẫn địa lý Tân Cương (hồ sơ, mục 3.2).', is_vrio: true },
      { competency: 'Liên kết 11 hộ quanh xóm Nam Đồng: chủ động nguyên liệu búp, kiểm soát được cách hái "một tôm hai lá".', is_vrio: true },
      { competency: 'OCOP 3 sao (2024), đang làm hồ sơ 4 sao — bằng chứng chất lượng có sẵn để kể.', is_vrio: false },
      { competency: 'Khách quen lâu năm ở Hải Phòng, Hà Nội khen chè nhưng chưa có kênh nhắc mua lại.', is_vrio: false },
    ],
    objectives: {
      financial_goals: [
        'Giảm tỷ trọng bán qua thương lái từ 52% xuống 40% sản lượng trong 12 tháng; phần chuyển sang bán lẻ được giá cao hơn 20–30%/kg.',
        'Nâng biên lợi nhuận ròng từ 11% lên 15% nhờ bán lẻ và quà Tết doanh nghiệp.',
        'Mùa Tết: 8 công ty đặt hộp quà in logo, không vượt công suất lò 6 kg/ngày.',
      ],
      marketing_goals: [
        'Tỷ lệ khách mua lại trong 60 ngày tăng từ 18% lên 30% nhờ thẻ nhắc chè và Zalo OA.',
        '100% túi chè có tem QR truy xuất; 25% khách quét mã.',
        '12 bài "Một mẻ chè" và 6 video ngắn trong 6 tuần, mỗi bài một CTA.',
      ],
      cac_ltv_analysis: 'Hồ sơ chưa có số đo chi phí mỗi khách mới (mục 8.1). Kế hoạch không bịa số: mỗi quảng cáo một đường dẫn Zalo riêng, mỗi mẻ một mã QR, sau 3 tuần mới quyết định tăng ngân sách.',
    },
    red_lines: [
      'Ngân sách marketing trong trần 6–10 triệu/tháng; chủ hộ duyệt mọi khoản trước khi chi.',
      'Không giảm giá quá 15%; tặng thêm túi nhỏ hoặc miễn ship thay vì cắt giá.',
      'Không dùng "số 1", "ngon nhất"; không chê chè nơi khác; không ảnh stock hay ảnh AI của chè.',
      'Không nhận đơn vượt công suất 2 lò sao tay (khoảng 6 kg/ngày).',
    ],
  },
  situation_audit: {
    target_segments: [
      {
        segment_name: 'Cốt lõi: Bác Bình — người uống chè lâu năm (Hải Phòng, 62 tuổi)',
        dmu_profiles: [{ role: 'Người quyết định & người dùng', pain_points: ['Sợ chè pha màu, chè trộn', 'Hay quên khi túi chè sắp hết', 'Ngại mua online'], decision_drivers: ['Biết rõ chè của nhà ai', 'Có người quen giới thiệu', 'Giá ổn định'] }],
        value_proposition: 'Chè đúng vùng Tân Cương, có tem QR ghi lứa hái; nhà nhắn Zalo khi lứa mới sao xong.',
        data_sources: ['Hồ sơ hộ — Persona 1', 'Khách mua lại 60 ngày: 18%'],
      },
      {
        segment_name: 'Giá trị cao nhất: Chị Hương — phụ trách quà Tết doanh nghiệp (Cầu Giấy, 38 tuổi)',
        dmu_profiles: [{ role: 'Người mua cho cả công ty', pain_points: ['Quà Tết na ná nhau', 'Sợ giao trễ, sai số lượng', 'Cần hoá đơn'], decision_drivers: ['Quà có câu chuyện địa phương', 'In được logo công ty', 'Giao đúng hẹn'] }],
        value_proposition: 'Hộp quà 320k in logo từ 30 hộp, thẻ kể chuyện ba đời làm chè, chốt đơn trước 15/12.',
        data_sources: ['Hồ sơ hộ — Persona 2', 'Kịch bản Tết (mục 7.1)'],
      },
      {
        segment_name: 'Lan toả: Mai — người trẻ thích trải nghiệm (Hà Nội, 26 tuổi)',
        dmu_profiles: [{ role: 'Người khởi xướng & lan toả', pain_points: ['Không biết chè ngon khác chè thường ở đâu', 'Muốn trải nghiệm thật, không phải check-in giả'], decision_drivers: ['Video hái chè, sao chè', 'Tour về đồi cuối tuần', 'Bao bì đẹp để tặng'] }],
        value_proposition: 'Một buổi sáng về đồi: hái – sao – thử chè 150k/người, mang về túi chè tự tay sao.',
        data_sources: ['Hồ sơ hộ — Persona 3'],
      },
    ],
    directional_policy: {
      market_attractiveness: 'Khá (7/10) — chè Thái Nguyên có danh tiếng cả nước, nhu cầu quà Tết và trải nghiệm tăng; nhưng nhiều chè trôi nổi gắn mác.',
      business_strength: 'Trung bình khá (6.5/10) — tay nghề và nguồn búp tốt, có OCOP 3 sao; nhưng không có người làm marketing, dữ liệu khách nằm trong sổ tay.',
      investment_decision: 'Tăng trưởng chọn lọc — dồn nguồn lực vào bán lẻ qua Zalo và quà Tết doanh nghiệp; giữ thương lái cho phần sản lượng hè.',
    },
  },
  strategy: {
    ansoff_matrix_choice: 'Thâm nhập thị trường (khách quen ở Hà Nội, Hải Phòng) + Phát triển sản phẩm nhẹ (hộp quà Tết doanh nghiệp, tour trải nghiệm).',
    positioning_statement: 'Với người uống chè lâu năm và doanh nghiệp tìm quà Tết có bản sắc, Chè Đồi Nắng là chè Tân Cương biết rõ người làm — ba đời sao tay, mỗi túi ghi lứa hái và ngày sao.',
    expected_roi_justification: 'Gói 1: 14 triệu trong 6 tuần (trong trần 6–10 triệu/tháng). Đưa tỷ trọng thương lái từ 52% xuống 40% (khoảng 565 kg/năm sang bán lẻ) giúp nhà thêm khoảng 64 triệu/năm (~5 triệu/tháng); 8 đơn quà Tết doanh nghiệp đủ hoàn vốn trước Tết.',
  },
  tactics: {
    tactics_7ps: [
      { p_name: 'Product', action_bullet: 'Hộp quà Tết 320k in logo công ty từ 30 hộp; gửi 30 hộp mẫu cho công ty ở Cầu Giấy, Thanh Xuân.', kpi: '8 công ty đặt hàng.', budget_vnd: 3000000, budget_allocation_percent: 21.4, moscow_tag: 'MUST_HAVE' },
      { p_name: 'Price', action_bullet: 'Giữ giá móc câu 600k/kg; không giảm quá 15%, tặng thêm túi 100g hoặc miễn ship cho đơn lớn.', kpi: 'Biên lợi nhuận ròng ≥ 15%.', budget_vnd: 0, budget_allocation_percent: 0.0, moscow_tag: 'MUST_HAVE' },
      { p_name: 'Promotion', action_bullet: 'FB/Zalo Ads nhắm người 35–60 tuổi ở Hà Nội, Hải Phòng, Bắc Ninh (3 triệu); ảnh thật cho gian hàng Shopee (1,5 triệu).', kpi: 'Chi phí/đơn < 60k; 300 khách Zalo mới.', budget_vnd: 4500000, budget_allocation_percent: 32.1, moscow_tag: 'MUST_HAVE' },
      { p_name: 'Place', action_bullet: 'Tem QR truy xuất trên mọi túi 100g, 200g và hộp quà; mỗi mẻ một mã.', kpi: '25% khách quét mã.', budget_vnd: 1500000, budget_allocation_percent: 10.7, moscow_tag: 'MUST_HAVE' },
      { p_name: 'Physical Evid.', action_bullet: 'Hai buổi quay ở đồi và lò sao: 6 video ngắn, 40 ảnh thật; bảng màu xanh đồi chè #1F7A3A, vàng nước chè #B8892B.', kpi: '12 bài "Một mẻ chè" đúng lịch.', budget_vnd: 3000000, budget_allocation_percent: 21.4, moscow_tag: 'SHOULD_HAVE' },
      { p_name: 'Process', action_bullet: 'Zalo OA, sổ khách hàng ghi ngày mua; thẻ nhắc chè trong túi; Zalo nhắn khách sau ~45 ngày kèm lứa mới.', kpi: 'Mua lại 60 ngày: 18% → 30%.', budget_vnd: 2000000, budget_allocation_percent: 14.3, moscow_tag: 'MUST_HAVE' },
      { p_name: 'People', action_bullet: 'Chủ hộ duyệt bài; con gái (Hà) trả lời Zalo trong 2 giờ, theo mẫu trả lời của trợ lý.', kpi: '100% tin nhắn được trả lời trong 2 giờ.', budget_vnd: 0, budget_allocation_percent: 0.0, moscow_tag: 'COULD_HAVE' },
    ],
    total_budget_used: 14000000,
    task_ready_checklist: ['Chủ hộ duyệt mẫu hộp quà Tết và bảng giá theo số lượng', 'In 3.000 tem QR', 'Lịch đăng "Một mẻ chè" 3 bài/tuần', 'Mẫu tin nhắn nhắc chè trên Zalo', 'Đặt lịch hai buổi quay ở đồi và lò'],
  },
  cfo_risk: {
    cfo_comment: 'Gói 1 chi 14 triệu trong 6 tuần, khoảng 9,3 triệu/tháng — trong trần 6–10 triệu của hồ sơ, khoảng 4–5% doanh thu tháng. 8 trên 14 triệu (57%) đi vào các khoản đo được bằng mã riêng (quảng cáo, tem QR, Zalo). Không duyệt khoản thuê agency hay KOL vì chưa có số đo.',
    risk_assessment: [
      { risk_scenario: 'Đơn quà Tết dồn cuối tháng 12 vượt công suất lò.', trigger_point_metric: 'Đơn đã chốt vượt 6 kg/ngày theo lịch sao.', contingency_plan_b: 'Chốt đơn trước 15/12; đơn sau đó hẹn giao sau Tết hoặc dùng chè đã sao sẵn của lứa thu.' },
      { risk_scenario: 'Thời tiết làm lứa đông ít búp, thiếu chè móc câu.', trigger_point_metric: 'Sản lượng lứa đông thấp hơn 30% so với kế hoạch.', contingency_plan_b: 'Lấy thêm búp từ 11 hộ liên kết theo đúng chuẩn hái; ghi rõ trên tem QR.' },
      { risk_scenario: 'Khách không quét tem QR, không lưu Zalo.', trigger_point_metric: 'Dưới 10% túi được quét sau 3 tuần.', contingency_plan_b: 'Đổi lời mời trên thẻ (tặng túi 100g lứa sau khi lưu Zalo), in QR to hơn trên mặt trước túi.' },
    ],
  },
};
