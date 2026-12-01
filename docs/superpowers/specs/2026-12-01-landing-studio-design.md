# Landing Studio: dựng landing page từ Brand DNA

Tài liệu thiết kế · 2026-12-01 · nhánh `feat/landing-studio`

Mockup màn build: [assets/landing-studio/build-screen.html](assets/landing-studio/build-screen.html). Mở trực tiếp bằng trình duyệt; mockup tự chạy cảnh dựng chương 05 rồi 06.

Trang mẫu chuẩn (golden sample): `.superpowers/brainstorm/1303-1796098688/content/landing-v3.html`, Bếp Nhà Mộc, đã qua 10 vòng góp ý. Khi làm, chép trang này vào repo theo mục 6.

---

## 1. Ý định

Chủ doanh nghiệp nhỏ dùng BrandFlow muốn có một landing page để kéo khách thật. Trang phải đẹp, có chuyển động và hiệu ứng đẳng cấp, mang đúng Brand DNA của họ, và không được trông như "AI slop". Trong app, họ xem trước trang như web thật; giai đoạn này chưa đăng lên tên miền nào.

Trang Bếp Nhà Mộc đã đạt chuẩn đó, nhưng là làm tay qua nhiều vòng. Việc này đóng gói chính quy trình ấy, cộng với quy trình đề xuất cũ (phân tích DNA, rồi đề xuất, rồi dựng), để dựng được trang cùng chất lượng cho thương hiệu khác. Có hai tầng dùng chung một quy trình:

- **Tầng 1, skill cho Claude Code.** Dùng cho khách cao cấp. Đây cũng là nơi tạo ra section mới cho thư viện.
- **Tầng 2, module trong BrandFlow.** Khách tự bấm dựng; agent Gemini đi đúng các bước của quy trình. Màn build phải chuyên nghiệp, chính xác, cùng tông với BrandFlow, không trông như terminal.

## 2. Mục tiêu, không làm, và thất bại dù vẫn chạy

**Mục tiêu**
- G1. Có skill `landing-from-brand-dna` dựng được trang cho một thương hiệu mới, qua đủ các cổng kiểm tra.
- G2. Có tab "Landing page" trong trang Thiết kế, đi qua 4 màn: Tóm tắt DNA, Chọn hướng, Build, Xem trước. Kết quả là một file HTML xem trước và tải về được.
- G3. Một quy trình chuẩn và một bộ cấu trúc dữ liệu dùng chung cho cả hai tầng (mục 5).
- G4. Thư viện section v1 tách từ trang Bếp Nhà Mộc, có tham số hoá (mục 7.7).

**Không làm ở v1**
- Không đăng web, không gắn tên miền.
- Không tự tạo ảnh bằng API.
- Không có trình chỉnh sửa kéo thả hay CMS.
- Trang chỉ có một ngôn ngữ (tiếng Việt).
- Không có thanh toán hay đặt chỗ thật; phiếu giữ chỗ chỉ là bản xem trước, ghi rõ "chưa gửi đi đâu".

**Thất bại dù vẫn chạy (cấm)**
- Trang trông chung chung:
  - Font sáo mòn (Inter, Poppins, Montserrat, Roboto làm tiêu đề).
  - Gradient tím, emoji, icon trang trí vô nghĩa.
  - Bố cục ba thẻ đều nhau.
- Bịa thông tin mà không gắn nhãn "mẫu": số liệu, đánh giá của khách, thực đơn, giá, địa chỉ.
- Chữ đè nhau, dấu tiếng Việt bị lẹm, hoặc tràn ngang trên điện thoại.
- Cuộn bị giật: dưới 55 khung/giây trên máy có GPU tích hợp.
- Màn build hiện log chữ đơn cách kiểu terminal, hoặc lệch tông BrandFlow.
- Push main làm hỏng build hoặc deploy trên Vercel/Render.

## 3. Ràng buộc

- **Frontend:**
  - Next.js 16, React 19, Tailwind v4, zustand, framer-motion, lucide-react.
  - `frontend/AGENTS.md`: Next 16 có thay đổi phá vỡ, phải đọc `node_modules/next/dist/docs/` trước khi viết code.
  - Giao diện song ngữ qua `useLanguage`, có chế độ sáng và tối.
  - Brand DNA nằm ở `useFormStore` (`brandDNA`, `intakeAnalysis`, `wizardAnswers`, `extractedAnswers`). Trang Thiết kế đã có hàm gộp `masterDNA`: tái dùng cách gộp này.
- **Backend:**
  - FastAPI; router đăng ký trong `main.py`; xác thực bằng `Depends(get_current_user)`.
  - LLM là Gemini qua `langchain-google-genai` (đang dùng `gemini-2.5-flash` và `gemini-2.5-pro`).
  - `design_routes.py` đã có một ví dụ `StreamingResponse` để làm theo.
- **Cấu trúc Brand DNA từ intake** (`IntakeAnalysisResult`):
  - `company_name`, `industry`, `target_audience`, `core_usps`, `tone_of_voice`.
  - `visual_brand_dna`: `primary_colors`, `typography_style`, `visual_archetype`, `moodboard_keywords`.
  - `expert_business_analysis`, `strategic_marketing_audit`.
  - Store còn có `positioning`, `brand_archetype`, `color_palette`, `strict_rules`.
  - Trường nào cũng có thể thiếu.
- **Render:** ổ đĩa mất dữ liệu khi deploy lại, và không nên cài trình duyệt ẩn. Vì vậy v1 không lưu file dự án trên máy chủ, và không chạy kiểm tra bằng trình duyệt trên máy chủ.
- **Ảnh:** tạo ảnh bằng Gemini cần bật thanh toán, nên v1 sinh bộ prompt để người dùng tự tạo ảnh rồi tải lên (giống cách đã làm với Bếp Nhà Mộc).
- **Trang sinh ra là một file HTML độc lập.** Thư viện lấy qua CDN, đúng phiên bản trang mẫu đang dùng: three 0.160, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13. Font lấy từ Google Fonts, bắt buộc có subset tiếng Việt.
- **Push main sẽ deploy cả Vercel lẫn Render.** Trước khi push: rebase lên `origin/main`, chạy `npm run build`, `npm run lint`, `npm run check:lang`, và kiểm tra backend import được.

## 4. Các cách đã cân nhắc

| Cách | Mô tả | Được | Mất |
|---|---|---|---|
| A. Chỉ skill | Quy trình và công cụ cho Claude Code; người trong đội dựng cho từng khách | Chất lượng cao nhất, xong nhanh | Khách không tự dùng được |
| B. Chỉ agent trong app | Gemini làm mọi bước, ráp từ thư viện section | Khách tự dùng | Lâu; chất lượng phụ thuộc thư viện; không có đường tạo section mới chất lượng cao |
| **C. Cả hai tầng (đã chọn)** | Một quy trình chuẩn dùng chung. Skill vừa dựng trang cao cấp vừa nuôi thư viện; app dùng Gemini đi đúng các bước, ráp từ thư viện | Có ngay đường chất lượng cao; app lớn dần theo thư viện; màn build hiển thị đúng các bước thật | Hai bề mặt cần giữ đồng bộ, giải quyết bằng một file quy trình và một bộ schema chung |

Trong tầng 2 còn một lựa chọn nữa. Hoặc để Gemini viết code trang thô, hoặc để Gemini ráp từ thư viện section. Chọn **ráp từ thư viện**: Gemini Flash không giữ được chất lượng khi phải viết cả nghìn dòng code 3D và animation, và lỗi chữ đè hay giật khung sẽ không kiểm soát được. Gemini chỉ quyết định nội dung và lựa chọn (hướng, chương, biến thể, chất liệu, câu chữ); code là phần đã kiểm chứng.

## 5. Quy trình chuẩn: 7 bước, mỗi bước một cổng

Cả hai tầng dùng chung file `process.md` và các schema dưới đây. Schema viết bằng Pydantic ở backend, kèm bản JSON Schema xuất ra cho skill và frontend. Nội dung chữ trong schema là tiếng Việt.

### Bước 1. Đọc Brand DNA, liệt kê chất liệu thiếu → `DnaBrief`
- **Vào:** DNA đã gộp.
- **Ra:**
  - Tóm tắt các trường: tên, ngành, khách mục tiêu, USP, giọng, định vị, archetype, màu, gợi ý chữ, từ khoá cảm xúc, quy tắc cấm.
  - `missing[]`: logo, ảnh thật, sản phẩm/giá, địa chỉ, giờ mở cửa, số điện thoại, đánh giá thật.
- **Cổng:** trường nào không có thì đánh dấu thiếu. Không suy diễn thành sự thật.

### Bước 2. Quyết định thiết kế từ DNA → `DecisionMap`
- **Ra:** ít nhất 5 dòng dạng `{nguồn: trường DNA, trích: "…", quyết định: "…", áp dụng cho: chữ | màu | chuyển động | vật thể | tương tác | chất liệu | câu chữ}`.
- **Các ánh xạ bắt buộc phải xét:**
  - Giọng → nhịp chuyển động. Ví dụ giọng "gần gũi, ân cần" thì chuyển động 0,9–1,4 giây, không nảy.
  - USP → một **vật thể đặc trưng** và một **tương tác đặc trưng**. Ví dụ: nồi đất 3D, bày mâm cơm.
  - Định vị → câu chuyện xuyên suốt.
  - Visual DNA → chữ và màu.
  - Archetype và ngành → chất liệu nền.
- **Cổng:** mỗi quyết định có trường nguồn. Không có quyết định chung chung kiểu "hiện đại, chuyên nghiệp".

### Bước 3. Hướng kể chuyện → `Direction[2..3]`
- **Mỗi hướng gồm:**
  - Tên ngắn (ví dụ "Về nhà") và một câu ý tưởng.
  - 6–9 chương, mỗi chương ghi loại section (mục 7.7), mục đích và câu chính.
  - Vật thể đặc trưng, tương tác đặc trưng, và chất liệu chủ đạo.
- **Người dùng chọn một hướng.**
- **Cổng:** các hướng phải khác nhau thật, tức là khác ẩn dụ và khác trình tự chương, không chỉ khác chữ. Bắt buộc có chương mở đầu và chương lời mời (CTA).

### Bước 4. Hệ thống thiết kế → `DesignSystem`
- **Chữ:** chọn từ **danh mục font đã kiểm dấu tiếng Việt** (`typography.md`). Mỗi cặp gồm tiêu đề, chữ thường và nét tay (tuỳ chọn). Trang mẫu dùng Brygada 1918, Phudu, Dancing Script. Font tiêu đề cấm: Inter, Poppins, Montserrat, Roboto.
- **Màu:** 4–6 màu lấy từ DNA, mỗi màu có vai trò và tỉ lệ (ví dụ 60 / 20 / 10 / 6 / 4).
- **Câu chữ nút** viết theo giọng. Ví dụ "Giữ cho tôi một chỗ" thay cho "Đặt bàn ngay".
- **Chuyển động:** một bộ cài sẵn gồm đường cong, nhịp và mức độ.
- **Chất liệu nền** cho từng chương, lấy từ thư viện chất liệu (mục 7.7).
- **Cổng:**
  - Tương phản chữ thường ≥ 4,5:1.
  - Font nằm trong danh mục.
  - Không trùng một chất liệu ở hai chương liền nhau.

### Bước 5. Ảnh thương hiệu → `ImagePlan`
- **Mỗi ô ảnh gồm:** `slot` (ví dụ `house-1`), tỉ lệ (4:5, 16:9, 1:1, 1200×630), cạnh dài cần có, mô tả tiếng Việt, và prompt tiếng Anh. Prompt = mô tả + **khối phong cách chung** sinh từ DNA (loại phim, ánh sáng, bảng màu, "no text, no letters, no logos, no watermark").
- **Hướng dẫn tạo ảnh:** tạo ảnh 1 trước, rồi dùng nó làm ảnh tham chiếu phong cách cho các ảnh sau. Chọn cỡ lớn nhất. Cảnh có người thì không lộ rõ mặt.
- **Nhập ảnh:**
  - Cắt đúng tỉ lệ, đặt tâm vào điểm chính. Ảnh món ăn thì lấy món làm tâm vì trang cắt hình tròn.
  - **Né logo Gemini**: ngôi sao ở góc phải dưới, cách mép 95–145px với ảnh khoảng 1MP. Khung cắt không được chạm góc này.
  - Nén JPEG chất lượng khoảng 84.
- **Soát ảnh:**
  - Không có chữ, logo hay mặt người rõ.
  - Không dùng cùng một đạo cụ (nồi, bát) ở nhiều ảnh đặt cạnh nhau.
  - Món ăn và văn hoá phải đúng (ví dụ thịt kho trứng thì để trứng nguyên quả).
- **Cổng:** ô nào thiếu ảnh thì dùng ảnh tạm có nhãn "ảnh tạm".

### Bước 6. Dựng chương → `ChapterSpec[]` rồi ráp ra HTML
- **Mỗi chương gồm:** loại section và biến thể, câu chữ cho từng trường (giới hạn ký tự lấy từ `meta.json`), ảnh gán vào ô, chất liệu, bộ chuyển động.
- **Mỗi chương dựng qua 5 lớp:** bố cục, chất liệu nền, chữ, ảnh và chi tiết, chuyển động.
- **Phần chuyển đổi bắt buộc có:**
  - Phiếu giữ chỗ hoặc liên hệ.
  - Thanh nút dưới đáy trên điện thoại.
  - Thẻ SEO, OG, JSON-LD.
  - Link bỏ qua phần giới thiệu, hỗ trợ bàn phím.
  - Tôn trọng `prefers-reduced-motion`.
  - Âm thanh tắt mặc định.
- **Cổng:**
  - Không còn ô câu chữ nào trống hoặc vượt giới hạn ký tự.
  - Mọi thông tin bịa đều mang nhãn mẫu.

### Bước 7. Kiểm tra → `QaReport`
- **Các phép quét:**
  - Quét chữ đè và chữ bị lẹm ở 3 cỡ: 1440×900, 658×682, 390×844.
  - Không tràn ngang.
  - Không lỗi JavaScript.
  - Đo khung hình khi cuộn hết trang: trung bình ≥ 55 khung/giây, p95 ≤ 20ms.
- **Quy tắc hiệu năng:**
  - Không ghi biến CSS lên `<html>` ở mỗi khung hình.
  - Không chạy liên tục `filter: blur` hay `mix-blend-mode` trên lớp lớn.
  - Tạm dừng hiệu ứng khi section ra khỏi màn hình.
- **Cổng:** có lỗi thì quay lại đúng chương gây lỗi, kèm gợi ý sửa. Tối đa 2 vòng sửa tự động; sau đó báo cho người dùng.

### Bài học bắt buộc từ Bếp Nhà Mộc (đưa vào `lessons.md`)

**Chữ và dấu tiếng Việt**
- Chữ tách để làm hiệu ứng: mỗi ký tự có đệm `.34em` trên và `.2em` dưới để không lẹm dấu.
- Line-height ≥ 1,0.
- Nhãn chữ nhỏ ≥ 13,5px, độ đậm 600, không giảm độ mờ.
- Tách theo từ (`white-space: nowrap`) để dấu phẩy không rớt dòng.
- Ký tự đang ẩn dịch xuống 175% để dấu của chữ Ă không ló ra.

**Hiệu năng**
- Không cập nhật biến CSS gốc mỗi khung hình. Chỉ riêng lỗi này đã kéo trang từ 59 xuống 33 khung/giây.
- Nền ngẫu nhiên phải dùng hạt cố định, để mỗi lần tải ra cùng một hình.
- Vân giấy không vẽ nét tối, dài, rời rạc (trông như tóc rụng). Thay bằng xơ sáng, ngắn, đan dày cộng bột giấy loang.

**Bố cục và hình ảnh**
- Bóng lá phải nét, có vết rách thì mới nhận ra là lá chuối. Mờ quá sẽ thành mảng tròn.
- Tên trên nền có hoạ tiết (ví dụ chiếu cói) phải có nền tối phía sau để đọc được.
- Nhãn trên hình vẽ không được đè lên chữ lớn.

## 6. Tầng 1: skill `landing-from-brand-dna`

**Vị trí:** `.claude/skills/landing-from-brand-dna/`. Chỉ commit thư mục này; không commit `.claude/settings.local.json` hay các file cấu hình riêng khác.

**Cấu trúc**
```
SKILL.md                    # khi nào dùng; 7 bước; cách làm việc với người dùng (đề xuất → duyệt → dựng → vòng góp ý); cổng
references/
  process.md                # bản đầy đủ mục 5 (file dùng chung với tầng 2)
  lessons.md                # bài học mục 5
  typography.md             # danh mục font đã kiểm dấu tiếng Việt, cặp gợi ý theo archetype
  materials.md              # thư viện chất liệu nền: mô tả, khi nào dùng, đoạn code
  motion.md                 # mẫu chuyển động: chương ghim cuộn, chữ tách ký tự, chuyển cảnh bậc thang,
                            # bộ đếm cuộn số, dải chữ chạy, vật thể 3D đổi trạng thái theo chương
  image-prompts.md          # mẫu khối phong cách + prompt theo loại ô ảnh
  conversion.md             # phiếu giữ chỗ, thanh điện thoại, SEO/OG/JSON-LD, nhãn mẫu
schemas/                    # JSON Schema xuất từ Pydantic (mục 5)
scripts/
  scan.js, scanrun.js       # quét chữ đè/lẹm, 3 cỡ màn
  shoot.js                  # chụp theo vị trí cuộn (Chrome headless)
  perf.js                   # đo khung hình khi cuộn, so biến thể
  serve.py                  # máy chủ tĩnh cục bộ: / → trang, /files/x → ảnh
  import_images.py          # cắt đúng khung, né logo Gemini, nén; đọc ImagePlan
  compare.py                # ghép ảnh trước/sau
templates/bep-nha-moc/landing.html   # trang mẫu chuẩn (chỉ HTML, ảnh dùng Unsplash dự phòng)
```

**Kết quả mỗi lần chạy:** thư mục `landings/<slug>/`, gồm `landing.html`, `images/`, `imageplan.json`, `decisions.json`, `qa.json`. Thư mục này được gitignore vì là sản phẩm của khách. Bước cuối của skill là **thu hoạch**: section nào mới và đạt cổng thì tách sang định dạng thư viện của tầng 2 (mục 7.7) và mở PR riêng.

Các script hiện nằm ở thư mục tạm của phiên làm việc. Chép vào skill rồi bỏ đường dẫn cứng (đường dẫn Playwright, Chrome) sang tham số hoặc biến môi trường.

## 7. Tầng 2: module trong BrandFlow

### 7.1 Vị trí và luồng màn hình
- Tab thứ 4 **"Landing page"** trong `/design-studio`, cạnh Visuals, Case Study, Brand Deck. Mở thẳng được qua `?tab=landing`. *(Lựa chọn của mình.)*
- **Màn 1, Tóm tắt DNA:** thẻ tóm tắt `DnaBrief` và danh sách chất liệu thiếu. Nếu chưa có DNA thì dẫn về trang phỏng vấn (`/onboarding`), giống cảnh báo đang có ở Thiết kế. Nút bắt đầu.
- **Màn 2, Chọn hướng:** 2–3 thẻ. Mỗi thẻ có tên, câu ý tưởng, dải chương, vật thể và tương tác đặc trưng, và bảng chất liệu thu nhỏ. Có nút "Duyệt & dựng". Bên dưới là danh sách ô ảnh kèm prompt (sao chép một chạm) và chỗ tải ảnh lên. Ô chưa có ảnh vẫn dựng được với ảnh tạm.
- **Màn 3, Build:** theo mockup (mục 7.2).
- **Màn 4, Xem trước:**
  - Khung trình duyệt chuyển được giữa máy tính và điện thoại.
  - Tải về một file HTML.
  - Danh sách việc cần bổ sung.
  - Báo cáo kiểm tra.
  - Nút "Làm lại chương này" cho từng chương.

### 7.2 Giao diện màn Build (đã duyệt theo mockup)
- **Bố cục ba cột:**
  - **Trái:** 7 bước của quy trình, mỗi bước có kết quả tóm tắt và thời gian. Bước đang chạy tách thành 5 lớp. Bên dưới là ô "Chờ bạn bổ sung".
  - **Giữa:** khung trình duyệt chứa trang thật đang dựng, kèm dải 9 chương (xong, đang làm, chưa tới).
  - **Phải:** quyết định đang áp dụng, hệ thống thiết kế (màu kèm tỉ lệ, mẫu chữ, đường cong chuyển động), kết quả kiểm tra.
- **Trong khung giữa:** khung bố cục nét đứt có nhãn (ví dụ "Tiêu đề H2", "Ảnh 4:5"), rồi các lớp hiện dần. **Mỗi lúc chỉ một chú thích**, có đường dẫn trỏ vào đúng phần tử.
- **Không có log chữ đơn cách**, không hiện toạ độ pixel.
- **Token (chế độ tối):**

  | Vai trò | Giá trị |
  |---|---|
  | Nền | `#0B1120` |
  | Bề mặt | `#0F172A` / `#121B2E` / `#172238` |
  | Viền | `#1E293B` / `#2A3850` |
  | Chữ | `#E2E8F0` / `#94A3B8` / `#64748B` |
  | Đang chạy | cyan `#22D3EE` / `#06B6D4` |
  | Nút chính | gradient `#2563EB → #06B6D4` |
  | Xong | `#34D399` |
  | Thiếu | `#FBBF24` |

  - Tiêu đề Space Grotesk, chữ thường Inter, nhãn 10,5px in hoa giãn chữ 0,09em.
  - Bo góc 12px cho khung, 6–8px cho chip.
  - Số dùng tabular nums.
  - Easing `cubic-bezier(.22,1,.36,1)`.
  - Chế độ sáng ánh xạ theo token `:root` trong `globals.css`.
- **Không dùng:** chữ gradient, phát sáng tràn lan, emoji, hạt sáng bay loạn.

### 7.3 Backend
```
app/agents/landing/
  schemas.py        # DnaBrief, DecisionMap, Direction, DesignSystem, ImagePlan, ChapterSpec, QaReport, BuildEvent
  prompts/          # một prompt mỗi bước, trích từ process.md + lessons.md
  pipeline.py       # chạy bước 1→6, phát BuildEvent; gọi Gemini với structured output + kiểm tra cổng + thử lại
  assembler.py      # ráp HTML từ thư viện section + runtime chung + DesignSystem + ChapterSpec + ảnh
  library/
    sections/<type>/section.html.j2, meta.json, section.css, section.js
    materials/<name>/material.css(.j2), material.js, meta.json
    runtime/        # Lenis + GSAP + tách chữ + đổi ảnh + phiếu giữ chỗ + chế độ build + đo đạc
app/api/landing_routes.py   # prefix /api/v1/landing
```
- **API:**
  - `POST /brief` trả `DnaBrief` và `DecisionMap`.
  - `POST /directions` trả `Direction[]` và `ImagePlan`.
  - `POST /build` là luồng SSE gửi `BuildEvent`. Đầu vào là hướng đã chọn và ô ảnh. Đầu ra là `DesignSystem`, `ChapterSpec[]`, và HTML từng chương.
  - `POST /chapter` làm lại một chương, có kèm gợi ý sửa từ kiểm tra.
  - `POST /assemble` trả HTML hoàn chỉnh.
- **Không lưu trạng thái trên máy chủ:** client giữ toàn bộ dự án (zustand + localStorage) và gửi phần cần thiết ở mỗi lần gọi.
- **Thêm `jinja2` vào `requirements.txt`.**
- **Giới hạn chi phí:** tổng thời gian gọi Gemini cho một lần dựng nên dưới khoảng 2 phút. Chọn model cho từng bước là việc của người làm.
- **Câu chữ** phải qua danh sách từ cấm và từ khoa trương mà `npm run check:lang` đang dùng (chuyển danh sách sang dạng dùng chung được cho Python).

### 7.4 Hợp đồng sự kiện `BuildEvent`
```json
{"type":"stage|chapter|layer|decision|qa|done|error",
 "stage":1, "chapter":"05", "layer":"layout|material|type|media|motion",
 "status":"start|ok|warn|fail", "title":"…", "detail":"…", "data":{}, "t":12.4}
```
- Màn Build chỉ dựng giao diện từ các sự kiện này. Mockup đã mô phỏng đúng thứ tự: stage → chapter → layer ×5 → qa.
- Sự kiện `layer` phải phản ánh việc thật: chương đó đã được ráp và lớp đó đã có trong HTML.

### 7.5 Chế độ build trong trang
- Mỗi template section đánh dấu lớp bằng `data-layer="layout|material|type|media|motion"`, và đánh dấu khung bằng `data-box="Tiêu đề H2"`.
- **Khi chạy ở chế độ build** (khung xem trước nhận `postMessage({reveal:'05', layer:'type'})`):
  - Runtime ẩn các lớp chưa tới lượt.
  - Vẽ khung nét đứt kèm nhãn từ `data-box`.
  - Hiện lớp theo thứ tự.
- Ở chế độ thường, mọi thứ này tắt hẳn.
- Khung xem trước là iframe `srcdoc`, `sandbox="allow-scripts allow-same-origin"`, để trang cha gửi lệnh và đọc kết quả kiểm tra.

### 7.6 Kiểm tra chạy trong trình duyệt người dùng
- Sau khi dựng xong, client lần lượt nạp trang vào iframe ẩn ở 3 cỡ.
- **Các phép kiểm tra:**
  - Chạy bộ quét chữ đè và lẹm (cùng mã với `scan.js`).
  - Cuộn tự động hết trang và đo khung hình bằng `requestAnimationFrame`.
  - Thu lỗi JS.
- **Kết quả** hiện ở cột phải và màn Xem trước. Chương lỗi được gắn nút sửa, gọi `POST /chapter` kèm mô tả lỗi.
- Đo khung hình trên máy người dùng chỉ để tham khảo. Ngưỡng 55 khung/giây là cổng của thư viện, kiểm bằng `perf.js` lúc đưa section vào thư viện.

### 7.7 Thư viện v1, tách từ Bếp Nhà Mộc

| Loại section | Từ chương mẫu | Biến số chính |
|---|---|---|
| `hero-object` | Mở đầu MỘC + nồi 3D | Wordmark tách quanh vật thể. Vật thể là bình tiện 3D tham số hoá (dáng, màu men, chữ con dấu), hoặc ảnh tách nền khi không hợp. |
| `timeline-stages` | Ba đời | 3 giai đoạn, ảnh chuyển màu theo cuộn, bộ đếm. |
| `split-stats` | Từ vườn đến mâm | Câu chính, số lớn, 2 chỉ số, dải chữ chạy, bản vẽ thực vật tuỳ chọn. |
| `manifesto` | Nấu chậm | 2 câu lớn, 3 chỉ số, lớp "thở" (vân gỗ hoặc vòng tròn). |
| `space-gallery` | Gian nhà gỗ | 4 ảnh ghim cuộn, chú thích tay. |
| `offer-list` | Thực đơn | Danh sách viết tay, tab, ảnh theo con trỏ. |
| `interactive-picker` | Bày mâm | Chọn món hoặc gói, kết quả đưa vào phiếu giữ chỗ. |
| `testimonials` | Sổ lưu bút | Thẻ treo dây phơi, **luôn gắn nhãn mẫu** cho đến khi có đánh giá thật. |
| `cta-footer` | Giữ chỗ | Lời mời, phiếu giữ chỗ, chân trang. |

- **Chất liệu v1:** giấy dó, bóng lá, mép phim, bản vẽ thực vật, phiến lá, vân gỗ, mái ngói, vách gỗ + nắng song cửa, khăn vải, chiếu cói + gạch, tường vôi + dây phơi, chạng vạng + đom đóm. Thêm 2 nền trung tính để dùng khi không hợp ngành nào: giấy trơn có hạt, nền màu có ánh sáng.
- Mỗi chất liệu nhận màu từ `DesignSystem`.
- `meta.json` của mỗi mục ghi:
  - ngành và archetype hợp;
  - trường câu chữ kèm giới hạn ký tự;
  - các ô ảnh và tỉ lệ;
  - các lớp;
  - chi phí hiệu năng.
- Agent chỉ được chọn trong thư viện.
- **Cổng đưa vào thư viện:** qua quét chữ ở 3 cỡ, đạt ≥ 55 khung/giây với `perf.js`, render được với 2 bộ màu khác nhau.

## 8. Đã chốt và để lại cho người làm

**Bạn đã chốt**
- Làm cả hai tầng.
- Module theo visual DNA BrandFlow.
- Màn build theo mockup.
- Chỉ xem trước, chưa đăng web.
- Ảnh do người dùng tự tạo từ bộ prompt.
- Push main khi xong, không để xung đột hay lỗi.

**Mình quyết, bạn có thể đổi**
- Đặt thành tab trong trang Thiết kế.
- Client giữ trạng thái dự án, máy chủ không lưu.
- Kiểm tra chạy trong trình duyệt người dùng.
- Xuất một file HTML.
- Dùng template Jinja2.
- Hợp đồng `BuildEvent`.
- Thư viện v1 gồm 9 loại section và 14 chất liệu.
- Làm việc trên nhánh `feat/landing-studio`, cuối cùng gộp vào main rồi push.

**Chốt thêm sau khi đọc soát với vai người làm** (lựa chọn của mình)
- **Ảnh nằm ở trình duyệt.**
  - Ảnh người dùng tải lên được cắt và nén ngay trên trình duyệt (canvas), rồi lưu trong **IndexedDB**, vì localStorage chỉ chứa được khoảng 5MB.
  - HTML từ máy chủ chỉ ghi chỗ đặt ảnh theo ô, ví dụ `data-slot="house-1"` (giống cơ chế `data-ai` của trang mẫu). Client thay bằng blob URL khi xem trước, và bằng data URI khi xuất file.
  - Máy chủ không nhận ảnh.
- **Quyền dùng:** giống các tính năng khác của trang Thiết kế. Dùng `get_current_user` và giới hạn tần suất bằng `slowapi` như các route thiết kế đang làm.
- **Vật thể đặc trưng khi bình 3D không hợp ngành:** dùng ảnh sản phẩm chụp trên nền trơn cùng màu nền trang. Prompt trong `ImagePlan` ghi rõ màu nền, nên không cần tách nền.
- **Vật thể 3D trên điện thoại và máy yếu:** khi bật giảm chuyển động, hoặc máy có ≤ 4 nhân và màn hình hẹp, thay bằng ảnh tĩnh chụp sẵn của vật thể.
- **Danh mục font khởi đầu:** Brygada 1918, Phudu, Dancing Script, Be Vietnam Pro, Cormorant Garamond, Fraunces, Alegreya, Bricolage Grotesque.
  - Mỗi font phải được kiểm trước khi vào danh mục: có subset `vietnamese` trên Google Fonts, và hiển thị đúng chuỗi thử `Ắ Ặ Ẫ Ở Ợ Ữ ộ ễ ỹ Đ` ở cỡ 13,5px và 120px, không lẹm.
  - Font sáo mòn (mục 2) không được làm tiêu đề, dù có dấu.
- **Chữ trên giao diện module** dùng song ngữ qua i18n sẵn có của app. Trang được sinh ra chỉ có tiếng Việt.

**Để lại cho người làm**
- Model Gemini cho từng bước.
- Cách chia component React.
- Ánh xạ chế độ sáng.
- Cách tách code section từ trang mẫu.
- Chi tiết prompt, chiến lược thử lại.
- Bộ test cụ thể.

## 9. Thứ tự làm và tiêu chí xong

1. **Skill (tầng 1):** chép script và trang mẫu, viết `process.md`, `lessons.md` và các tài liệu tham chiếu.
2. **Schema và `BuildEvent`:** Pydantic + JSON Schema.
3. **Runtime và thư viện:** tách 9 section và các chất liệu, viết assembler. Ráp lại Bếp Nhà Mộc từ thư viện; kết quả phải qua đủ các cổng của bước 7.
4. **Pipeline Gemini bước 1–6 và API SSE.**
5. **Giao diện:** 4 màn, màn Build theo mockup, chế độ build trong iframe.
6. **Kiểm tra trong trình duyệt và luồng sửa chương.**
7. **Thử với một thương hiệu thứ hai** khác ngành (ví dụ một quán cà phê hoặc studio gốm lấy từ dữ liệu mẫu). Trang phải qua các cổng, và không được trông giống Bếp Nhà Mộc đổi màu.
8. **Kiểm tra và push:**
   - Test backend cho schema và assembler: mọi section render được, không còn placeholder.
   - Test e2e Playwright cho luồng 4 màn, giả lập SSE.
   - `npm run build`, `npm run lint`, `npm run check:lang` đều sạch.
   - Rebase lên `origin/main`, gộp vào main, push.

**Xong khi:**
- G1–G4 đạt.
- Bước 7 của danh sách trên ra trang qua cổng.
- Màn Build khớp mockup ở cả chế độ tối lẫn sáng.
- main build xanh trên Vercel và Render.
