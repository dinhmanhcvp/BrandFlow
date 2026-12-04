# Kịch bản demo BrandFlow — Bếp Nhà Mộc (tài khoản admin)

**Người xem:** mentor, CEO/CMO/CFO chuỗi F&B.
**Ý chính:** từ một hồ sơ doanh nghiệp thật, BrandFlow ra một kế hoạch có số liệu khớp hồ sơ, đúng luật thương hiệu, và người trình bày giải thích được mọi con số.
**Nguồn số liệu duy nhất:** `docs/BepNhaMoc_BrandFlow.docx` (cũng tải được ở trang Tài liệu). Nội dung demo trong app lấy từ `frontend/src/mocks/bepNhaMocProfile.ts`, viết theo file này.

## Chuẩn bị (2 phút trước buổi demo)
1. Chạy backend (cổng 8000) và frontend (cổng 3000).
2. Đăng nhập `admin@brandflow.ai`. Tài khoản demo có sẵn Brand DNA Bếp Nhà Mộc ở mọi màn; màn chào chỉ hiện một lần mỗi phiên trình duyệt.
3. Mở sẵn file `BepNhaMoc_BrandFlow.docx` để kéo vào Onboarding.

## Câu chuyện cần nhớ (đều có trong hồ sơ)
- Nhà hàng cơm gia đình Việt, Hà Nội, 2 chi nhánh (Cầu Giấy, Hà Đông), 28 nhân sự, từ 2019. Suất trưa 45–65k.
- Doanh thu 600–770 triệu/tháng, biên lợi nhuận ròng 8–12%. Khoảng 50% doanh thu qua app giao đồ ăn, hoa hồng 20–25%.
- Khách nhớ "quán cơm sạch ở Cầu Giấy", không nhớ tên. Chưa có món chủ lực, chưa đo lường, chưa có CRM. Bếp quá tải 11h15–12h45.
- Ngân sách marketing 15–25 triệu/tháng, chủ duyệt mọi khoản.
- Luật thương hiệu: không từ phóng đại, không flash sale, mỗi bài một CTA, thực đơn ngày trước 10h00, không giảm sâu quá 25%, không ảnh stock/ảnh AI món ăn.

## 1. Onboarding — đọc hồ sơ (1 phút)
Kéo `BepNhaMoc_BrandFlow.docx` vào ô tải lên → "Bắt đầu trích xuất".
**Nói:** "Hệ thống đọc 9 chương, 36 bảng của hồ sơ và tách ra mô hình kinh doanh, khách hàng, điểm nghẽn, mục tiêu và ngân sách."
Chỉ vào thẻ thẩm định: điểm tin cậy 82, khuyến nghị 4 việc (dừng giảm giá app làm mặc định, thẻ QR mời đặt lại qua Zalo, 3 món chủ lực, gói cơm văn phòng theo tháng).

## 2. Mục tiêu & ngân sách (30 giây)
Chọn **Gói 1: Zalo O2O & Cơm văn phòng — 35 triệu / 6 tuần**. Gói 2 (Tết — Bữa cơm cuối năm, 22 triệu / 7 tuần) để dành cho mùa Tết.
**Nói:** "35 triệu chia 6 tuần là khoảng 25 triệu/tháng — đúng trần trên ngân sách hồ sơ cho phép, khoảng 3,7% doanh thu."

## 3. Workspace — tranh luận và thực thi (2 phút)
- Phiên tranh luận: các trợ lý (chiến lược, CFO, góc nhìn khách hàng, vận hành) phản biện nhau trước khi chốt.
- Chiến thuật (Phase 3): 4 trụ nội dung — Thực đơn hôm nay trước 10h00; Đặt nhóm không rắc rối; Bếp làm thật; Về lại với bếp qua Zalo.
- Thực thi (Phase 4): 4 luồng, 10 đầu việc, cộng đúng 35 triệu, khớp 7Ps của báo cáo D.0. Trần 4 đơn nhóm lớn/ngày để bếp không quá tải.
**Nói về tiền:** "Nếu 10% doanh thu (khoảng 68 triệu/tháng) chuyển từ app sang Zalo, quán bớt 14–17 triệu hoa hồng mỗi tháng, hoàn vốn đợt 1 trong 2–3 tháng. Đây là ước tính, chưa phải số đo — vì thế mỗi thẻ QR có mã riêng để đo."

## 4. Nội dung & thiết kế (2 phút)
- **Bài viết & Caption:** gọi trợ lý AI thật. Nếu mạng chậm, app hiện bài mẫu có ghi rõ "Bài mẫu soạn theo quy chuẩn hồ sơ".
- **Content Lab:** phân tích nguồn nội dung bằng AI thật; chỉ dùng báo cáo mẫu khi trợ lý không trả lời.
- **Design Studio:** case study và brand deck 5 slide dùng bảng màu hồ sơ (#4A3728, #E8D5B0, #6B8F5E, #C4622D, #F5F0E8) và ảnh món thật.
- **Design Studio → Landing page (khoảng 1–2 phút):** mở lần đầu trong phiên admin thì luồng bắt đầu lại từ đầu, có ghi chú "Phiên demo · phát lại một lần dựng đã ghi". Đi đủ 4 bước:
  1. Đọc Brand DNA: 8 quyết định và "gen thị giác", mỗi gen trích nguyên câu trong hồ sơ.
  2. Chọn 1 trong 3 hướng: A "Một ngày của bếp", B "Cơm trưa văn phòng", C "Bữa tối cả nhà".
  3. Xem trợ lý dựng từng chương, từng lớp.
  4. Kiểm tra QA ở 3 cỡ màn hình, rồi "Tải HTML".

  **Nói:** "Một CTA duy nhất 'Đặt cơm qua Zalo', đúng bảng màu và 2 font của hồ sơ. Ô ảnh để 'ảnh tạm' vì luật thương hiệu cấm ảnh stock/AI — quán chụp ảnh thật rồi tải vào." Muốn xem lại thì bấm "Làm lại từ đầu". "Làm lại chương" gọi trợ lý thật nên cần backend.
- **Trợ lý CSKH (Phase 6):** hỏi "Công ty mình 12 người ở Hà Đông đặt cơm trưa được không?" — câu trả lời trích mục trong hồ sơ; câu ngoài hồ sơ thì chuyển chủ quán.

## 5. Dashboard & báo cáo D.0 (1 phút)
- **Dashboard:** số liệu mẫu theo kế hoạch (tuần 3/6, đã chi 14,6/35 triệu), có nhãn "Số liệu mẫu" — nói rõ là chưa nối dữ liệu bán hàng thật.
- **Lập kế hoạch → D.0:** báo cáo đầy đủ: sứ mệnh, mục tiêu tài chính, 3 persona (Minh, Lan, Thảo), 7Ps 35 triệu, thư CFO, 3 rủi ro (bếp quá tải, giá thịt tháng 1, QR không hiệu quả). "Tải PDF" để xuất.

## Câu hỏi hay gặp
- **"CAC bao nhiêu?"** — Hồ sơ chưa đo. Kế hoạch đo từ tuần 1 bằng mã QR và đường dẫn Zalo riêng cho quảng cáo.
- **"Số trên dashboard là thật?"** — Không, là số mẫu theo kế hoạch; nối dữ liệu bán hàng là bước tiếp theo (trang Data Hub có bộ dữ liệu mẫu).
- **"Nếu AI không trả lời?"** — App gọi AI thật trước; chỉ tài khoản demo mới rơi về bài mẫu, và bài mẫu luôn có nhãn.
