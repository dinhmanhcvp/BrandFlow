# Dùng thử BrandFlow như một agency và C-level: điểm bất hợp lý và hướng nâng cấp

*Ngày 2026-12-02. Vai giả lập: giám đốc một agency nhỏ, đăng nhập bằng tài khoản demo Bếp Nhà Mộc, dùng thử mọi màn trong menu. Frontend chạy trên máy dev, backend thật trên Render, mô hình Gemini thật.*

## Cách thử
- Đi qua 23 màn trong menu (Hub, Onboarding, Workspace, Dashboard, Bài viết & Caption, AI nâng cao, Thiết kế, Landing page, Số hoá dữ liệu, Đội ngũ trợ lý, Xây trợ lý, Tài liệu, Cài đặt, 7 trang Kế hoạch, Kho tri thức ngành, Agile, Tài nguyên). Ghi lỗi JS, request hỏng và thời gian tải; chụp ảnh từng màn.
- Gọi thẳng các API chính trên Render bằng token demo và token khách: viết nội dung, slide thương hiệu, landing, số hoá dữ liệu, kế hoạch.
- Mỗi tính năng được so với một câu hỏi: *nếu chỉ dùng ChatGPT hay Claude, agency có làm được việc này nhanh hơn hoặc tốt hơn không?*

## Kết luận nhanh
Phần lõi AI thật đã tốt: bài Facebook ra sau 3,6 giây, đúng giọng thương hiệu, có hashtag, lời kêu gọi, giờ đăng và gợi ý ảnh; slide thương hiệu 8 trang ra sau 11 giây; landing 8 chương ra sau 21 giây. Nhưng người dùng thử **không thấy được phần lõi đó**, vì giao diện và cách xác thực đặt nhiều lớp giả lên trên. Với một C-level, chỉ cần phát hiện một con số bịa là mất niềm tin vào cả hệ thống.

## Mức P0: làm mất niềm tin hoặc chặn người dùng
| # | Điểm bất hợp lý | Bằng chứng | Hệ quả |
|---|---|---|---|
| 1 | **Nút "Sinh Nội Dung (AI)" không gọi AI.** `daily-content/page.tsx` chờ 3,6 giây bằng `setTimeout` rồi hiện bài soạn sẵn. Với thương hiệu khác Bếp Nhà Mộc, mọi chủ đề đều ra cùng một đoạn: "Bạn đang gặp vấn đề với việc quản trị doanh nghiệp?…" | Đọc mã; backend có sẵn `/api/content-lab/generate` chạy thật nhưng màn này không gọi | Tính năng dùng hằng ngày lại kém một chatbot miễn phí; khách phát hiện ngay ở lần thử thứ hai |
| 2 | **Tài khoản demo bị chặn gần như mọi nơi.** 56 route dùng `get_current_user`, chỉ nhận JWT hoặc token `guest_*`; tài khoản demo ở trang đăng nhập lưu token `mock_*` | `POST /api/content-lab/generate` với `mock_bepnhamoc_token` → 401 "Không thể xác thực token" | C-level dùng demo chỉ đi qua được Onboarding và Kế hoạch; Content Lab, Thiết kế, Số hoá, Form… đều báo lỗi token |
| 3 | **Trợ lý tự tạo bị lộ giữa các doanh nghiệp.** `/api/v1/agents` không đòi đăng nhập; tạo mới thì gán cho người dùng *đầu tiên* trong CSDL; danh sách trả về trợ lý của *mọi* người kèm system prompt; ai cũng chat được với bất kỳ trợ lý nào | `agent_builder_routes.py` | Lộ bí mật kinh doanh trong prompt; ai cũng đốt được quota LLM. Ngoài ra màn Đội ngũ trợ lý gọi `/api/v1/agents` không có dấu `/` nên trả 500 |
| 4 | **"Chế độ mock bí mật" trong kế hoạch.** Dữ liệu nhập có chữ "bếp nhà mộc", "hương viên trà quán" hay "mã demo 1" thì backend chờ 5 giây cho giống AI rồi trả kế hoạch soạn sẵn từ file | `planning_routes.py` (`secret_keywords`) | Một khách thật có tên trùng, hoặc chỉ nhắc tới đối thủ Bếp Nhà Mộc, sẽ nhận kế hoạch giả mà không biết |
| 5 | **Số liệu bịa trình bày như số thật.** Dashboard ghi "Ngân sách còn lại 85.400.000đ", "Dự phóng doanh thu 2,5 tỷ", "ROAS 248%"; Tài liệu liệt kê file không tồn tại (`brand_guidelines_2024.pdf`…); Cài đặt hiện "BrandFlow Team Alpha / admin@brandflow.ai" cho mọi tài khoản | Hằng số trong `dashboard/page.tsx`, `assets/page.tsx`, `settings/page.tsx` | C-level hỏi "số này lấy ở đâu?" là hết chuyện |

## Mức P1: làm việc chậm hoặc rối
| # | Điểm cần cải thiện | Bằng chứng |
|---|---|---|
| 6 | **Landing Studio nhiều chữ, chỗ nào nhìn cũng giống nhau.** Trên màn Dựng và Xem trước, tiêu đề trang, cảnh báo "chưa có Brand DNA", thanh trợ lý và thanh bước chiếm khoảng 520px trước khi thấy trang. Ba thẻ hướng kể chuyện gần như y hệt, mỗi thẻ liệt kê 9 dòng chữ. Gen thị giác là 9 ô chữ; mọi khối đều cùng kiểu hộp tối viền mảnh | Ảnh chụp 4 màn |
| 7 | **Brand DNA không đi theo tài khoản demo.** Đăng nhập Bếp Nhà Mộc vẫn thấy "Chưa có dữ liệu Brand DNA" ở Thiết kế, AI nâng cao và Landing | Ảnh chụp |
| 8 | **Workspace chặn 80 giây** khi chạy tranh luận và kế hoạch, không có tiến độ thật | Đo thời gian tải |
| 9 | **Mỗi file tự chọn địa chỉ backend.** 5 file mặc định `127.0.0.1:8000`, số còn lại mặc định Render | `NEXT_PUBLIC_API_URL || …` ở 10 chỗ |
| 10 | **Planner gọi Gemini bằng `with_structured_output` của langchain-google-genai 1.x**, đúng lỗi đã làm landing hỏng (không đổi được `list[Model]` của pydantic v2), nên nhiều khả năng đang chạy bằng Groq dự phòng | Tái hiện được bằng key giả với `GoalSettingPhase1` |
| 11 | Kho tri thức ngành hiện giao diện sáng giữa hệ thống nền tối | Ảnh chụp |

## Để vượt trội so với chỉ dùng một LLM (kể cả Claude)
Một agency có thể mở ChatGPT hay Claude và hỏi "viết bài Facebook cho quán cơm", "lập kế hoạch marketing quý 3". Muốn BrandFlow đáng tiền hơn, lợi thế phải nằm ở những thứ một khung chat không có:

1. **Trí nhớ thương hiệu dùng chung.** Brand DNA nhập một lần, mọi trợ lý dùng lại: bài viết, slide, landing, kế hoạch đều cùng giọng, cùng màu, cùng điểm mạnh. Hiện mỗi màn tự hỏi lại hoặc rơi về giá trị mặc định (P0-1, P1-7).
2. **Số liệu thật của doanh nghiệp.** Số hoá Excel đã có truy vấn SQL; kế hoạch và báo cáo phải trích số từ đây kèm nguồn, thay vì số tự nghĩ ra. Một LLM chung không có dữ liệu bán hàng của khách.
3. **Phản biện nhiều vai có kiểm chứng.** Phòng họp chiến lược, tài chính, vận hành, khách hàng có thể làm điều một lần hỏi LLM không làm: tự bắt lỗi ngân sách và năng lực vận hành. Muốn vậy phải chạy trên dữ liệu thật (P0-4), không phải kịch bản.
4. **Sản phẩm dùng được ngay.** Landing HTML tải về được, slide xuất PPTX, bài viết hiện đúng khung từng nền tảng. Đây là chỗ BrandFlow đã hơn hẳn khung chat và nên làm nổi bật.
5. **Vòng đo lường.** Dashboard phải đọc kết quả thật (chi tiêu, ROAS) và đưa ngược vào kế hoạch kỳ sau. Một LLM không làm được việc này.
6. **Trung thực về nguồn.** Mỗi con số và nhận định ghi rõ nguồn: DNA, dữ liệu nội bộ, xu hướng tìm kiếm hay suy luận của AI. Chính điều này làm C-level tin hơn câu trả lời trôi chảy của một chatbot.

## Thêm khi dùng thử
- Mỗi lần mở trang đầu tiên, màn chờ "BrandFlow" phủ kín vài giây trước khi thấy nội dung.
- Nút "Đăng bài" ở Bài viết & Caption chưa nối với kênh thật nào.

## Đã sửa trong đợt này
| # | Đã làm | Kiểm chứng |
|---|---|---|
| 1 | Bài viết & Caption gọi `/api/content-lab/generate` thật: Brand DNA, xu hướng, quy tắc từng nền tảng. Bỏ khoảng 120 dòng bài soạn sẵn. Hiện giờ đăng đẹp, gợi ý ảnh, và lỗi thật nếu trợ lý không trả lời | Chạy trên trình duyệt với backend Render: bài ra sau 6–10 giây, hiện đúng trong khung Facebook |
| 3 | `/api/v1/agents` đòi đăng nhập; mỗi người chỉ thấy, chỉ chat được với trợ lý của mình; trợ lý mới thuộc về người tạo. Frontend gửi token và gọi đúng đường dẫn có `/` cuối (hết lỗi 500) | `tests/test_agent_builder_api.py` (3 test) |
| 4 | Ba nhánh trả dữ liệu soạn sẵn (lập kế hoạch, chỉnh kế hoạch, tải tài liệu onboarding) chỉ chạy cho tài khoản demo; khách thật luôn đi pipeline thật | `tests/test_demo_mode.py` |
| 5 | Dashboard và Tài liệu gắn nhãn "Số liệu minh hoạ" / "Tài liệu mẫu"; Cài đặt hiện email và tên thương hiệu của tài khoản đang đăng nhập | Kiểm tra kiểu, lint |
| 6 | Landing Studio bớt chữ: thẻ hướng kể chuyện mỗi hướng một màu, chương hiện bằng dải biểu tượng, chương chỉ hướng đó có được làm nổi; gen thị giác chỉ còn tên → giá trị (căn cứ ẩn sau "Xem căn cứ từ DNA"); quyết định thiết kế hiện 3 cái đầu; bỏ cảnh báo DNA trùng ở tab Landing để nút đi tiếp nằm trong màn hình đầu | Ảnh chụp; e2e landing 14/14 |
| 9 | Mọi file dùng chung một `apiBase()` | Kiểm tra kiểu, build |
| P0-2 | Backend nhận đúng hai token demo (`mock_admin_token`, `mock_bepnhamoc_token`) như một tenant riêng, giống token khách; không có quyền admin ở backend. Token `mock_*` khác vẫn bị từ chối | `tests/test_demo_mode.py`; `/api/v1/agents/`, `/api/v1/forms/projects` trả 200 |
| P1-7 | Brand DNA Bếp Nhà Mộc tự nạp cho tài khoản demo (`seedDemoBrand`), từ một hồ sơ chung `mocks/bepNhaMocProfile.ts` viết theo `docs/BepNhaMoc_BrandFlow.docx` | Ảnh chụp: Cài đặt, Design Studio, Content Lab hiện "Bếp Nhà Mộc" |
| 10 | Nội dung demo Bếp Nhà Mộc khớp hồ sơ ở mọi màn: Onboarding, gói ngân sách (35 triệu/6 tuần; Tết 22 triệu/7 tuần), Chiến thuật, Thực thi (4 luồng cộng đúng 35 triệu, khớp 7Ps của D.0), Sáng tạo, Trợ lý CSKH, Dashboard, Tài liệu (file thật tải được), D.0. Bỏ "Mindful Dining / chữa lành", biên 22%, ROI 250% | Kiểm tra kiểu, lint, ảnh chụp |
| 11 | Content Lab và Bài viết gọi AI thật trước; chỉ phiên demo mới rơi về bài mẫu, và bài mẫu có nhãn | Đọc mã, ảnh chụp |
| 12 | Màn chào chỉ hiện một lần mỗi phiên trình duyệt; D.0 không còn bị khung nhận xét che | Ảnh chụp 1440px |

## Chưa sửa
- P1-8 (Workspace chặn 80 giây), P1-10 (planner gọi Gemini kiểu cũ), P1-11 (Kho tri thức ngành nền sáng), nút "Đăng bài".
- Bộ dữ liệu mẫu Data Hub (`mocks/bepNhaMocDataHubDemo.ts`, `public/demo-data/*.zip`) và `mock_data/bep_nha_moc_strategy.md` của backend vẫn kể câu chuyện cũ (15,5 tỷ/11 tháng, "Combo Chữa Lành"). Các trang A.5 SWOT, B.6 Gantt, C.1 còn hằng số cũ.
