# Quy trình chuẩn: 7 bước, mỗi bước một cổng

Dùng chung cho cả skill (Claude dựng tay) và trợ lý trong BrandFlow (Gemini ráp từ thư viện). Cấu trúc dữ liệu của từng bước nằm trong `../schemas/` (xuất từ `app/agents/landing/schemas.py`). Mọi chữ viết ra là tiếng Việt có dấu, câu ngắn, theo giọng của thương hiệu.

Không bước nào được bịa thông tin. Số liệu, đánh giá, thực đơn, giá, địa chỉ chưa có thì để ô "chờ bổ sung" hoặc gắn nhãn "mẫu".

## Bước 1. Đọc Brand DNA, liệt kê chất liệu thiếu

**Vào**: DNA đã gộp theo thứ tự ưu tiên `brandDNA > intakeAnalysis > wizardAnswers > extractedAnswers`.

**Ra**: `DnaBrief` — tên, ngành, khách mục tiêu, USP, giọng, định vị, archetype, màu (chỉ mã `#RRGGBB` hợp lệ), gợi ý chữ, từ khoá cảm xúc, quy tắc cấm; và `missing[]` trong các mục: logo, ảnh thật, sản phẩm và giá, địa chỉ, giờ mở cửa, số điện thoại, đánh giá thật.

**Cổng**: trường nào không có thì để trống và đánh dấu thiếu. Không suy diễn thành sự thật.

## Bước 2. Quyết định thiết kế từ DNA

**Vào**: `DnaBrief`.

**Ra**: `DecisionMap` — ít nhất 5 dòng `{nguồn, trích, quyết định, áp dụng cho}`. Bắt buộc xét các ánh xạ:
- Giọng → nhịp chuyển động. Giọng "gần gũi, ân cần" thì 0,9–1,4 giây, không nảy.
- USP → một **vật thể đặc trưng** và một **tương tác đặc trưng** (ví dụ nồi đất 3D, bày mâm cơm).
- Định vị → câu chuyện xuyên suốt.
- Visual DNA → chữ và màu.
- Archetype và ngành → chất liệu nền.

**Cổng**: mỗi quyết định có trường nguồn và câu trích. Không có quyết định chung chung kiểu "hiện đại, chuyên nghiệp".

**Gen thị giác** (`VisualGenome`, ra cùng `DecisionMap`): 9 gen quyết định trang này trông khác mọi trang khác, mỗi gen một dòng căn cứ `{gen, trường DNA, câu trích nguyên văn}`.

| Gen | Giá trị |
|---|---|
| `grid` | `editorial` (lệch, nhiều khoảng trắng) · `symmetric` · `modular` (lưới ô) · `split` (chia đôi mạnh) |
| `shape` | `soft` · `sharp` · `cut` (cắt góc) · `organic` |
| `density` | `airy` · `balanced` · `dense` |
| `type` | thang 1,2–1,6; chữ hoa hay thường; độ đậm 300–900; giãn chữ; cặp `serif+sans` · `sans+sans` · `serif+serif` · `display+sans` |
| `motion` | `slow-caring` · `precise` · `playful` · `cinematic` |
| `texture` | `fibers` · `grain` · `dots` · `lines` · `topo` · `mesh` · `halftone` · `weave` · `none`; độ đậm ≤ 0,6 |
| `object` | `vessel` (pot/jar/cup/vase) · `primitive` (sphere/torus/knot/prism/cluster) · `extrude` (leaf/drop/bolt/star/grid/chevron/arch/wave) · `cutout` (product) · `kinetic-type` (wordmark) |
| `accent` | nhãn `hairline-row`/`pill`/`bracket`/`index-number`; đường chia `rule`/`dotted`/`torn`/`stair`/`wave` |
| `culture` | `none` hoặc một chất liệu văn hoá trong thư viện, chỉ khi DNA có chất văn hoá rõ |

**Cổng gen**: đủ 9 gen; câu trích có thật trong trường được dẫn; dáng vật thể hợp loại; không ghép `dense` với `editorial`. Trích sai hai lần thì dùng genome suy từ bảng quy tắc (`app/agents/landing/genome.py`).

## Bước 3. Hướng kể chuyện

**Vào**: `DnaBrief`, `DecisionMap`.

**Ra**: 2–3 `Direction`. Mỗi hướng có tên ngắn (ví dụ "Về nhà"), một câu ý tưởng, 6–9 chương (mỗi chương ghi loại section, mục đích, câu chính), vật thể đặc trưng, tương tác đặc trưng, chất liệu chủ đạo. Người dùng chọn một hướng.

**Cổng**: các hướng khác nhau thật (khác ẩn dụ, khác trình tự chương), không chỉ khác chữ. Chương đầu là `hero-object`, chương cuối là `cta-footer`.

## Bước 4. Hệ thống thiết kế

**Vào**: hướng đã chọn, `DnaBrief`, `DecisionMap`, `VisualGenome` (bước 2).

**Ra**: `DesignSystem`:
- Chữ chọn từ danh mục đã kiểm dấu (`typography.md`): tiêu đề, chữ thường, nét tay tuỳ chọn. Cấm làm tiêu đề: Inter, Poppins, Montserrat, Roboto.
- 4–6 màu lấy từ DNA, mỗi màu có vai trò (nền, mực, nhấn, phụ, điểm sáng) và tỉ lệ (ví dụ 60/20/10/6/4).
- Câu chữ trên nút theo giọng ("Giữ cho tôi một chỗ" thay cho "Đặt bàn ngay").
- Bộ chuyển động: chậm, thong thả hoặc sinh động.
- Chất liệu nền cho từng chương, lấy từ thư viện chất liệu (`materials.md`). Mặc định xen hoạ tiết riêng `genome-texture` với chất liệu văn hoá (gen `culture`) hoặc `soft-light`.
- Cặp chữ phải hợp gen `type.pairing` (loại font trong `library/fonts.json`); lệch thì dùng cặp mặc định của gen và báo trong cảnh báo.
- `genome` gắn vào `DesignSystem`: trang nhận lớp `g-grid-*`, `g-shape-*`, `g-label-*`, `g-divider-*` trên `<html>` và biến `--g-*`; mọi section đọc các lớp này (bố cục lưới chỉ áp ở màn ≥ 821px, điện thoại giữ một cột).

**Cổng**: tương phản chữ thường trên nền ≥ 4,5:1; font nằm trong danh mục; không có hai chương liền nhau dùng cùng chất liệu.

## Bước 5. Ảnh thương hiệu

**Vào**: hướng đã chọn, `DnaBrief`.

**Ra**: `ImagePlan` — mỗi ô ảnh có `slot`, tỉ lệ (4:5, 16:9, 1:1, 1200x630), cạnh dài cần có, mô tả tiếng Việt, prompt tiếng Anh = mô tả + khối phong cách chung sinh từ DNA (loại phim, ánh sáng, bảng màu, "no text, no letters, no logos, no watermark"). Kèm hướng dẫn: tạo ảnh 1 trước làm chuẩn tông, các ảnh sau đính kèm ảnh 1 làm tham chiếu; chọn cỡ lớn nhất; cảnh có người không lộ rõ mặt. Nhập ảnh bằng `scripts/import_images.py` (cắt đúng tỉ lệ, né logo Gemini, JPEG 84).

**Cổng**: soát từng ảnh — không chữ, logo, mặt người rõ; không lặp cùng một đạo cụ ở các ảnh đặt cạnh nhau; món ăn, văn hoá đúng. Ô thiếu ảnh dùng ảnh tạm có nhãn "ảnh tạm".

## Bước 6. Dựng chương

**Vào**: `DesignSystem`, hướng đã chọn, ảnh.

**Ra**: mỗi chương một `ChapterSpec` (loại section, biến thể, câu chữ từng trường theo giới hạn ký tự, ảnh gán vào ô, chất liệu, chuyển động), dựng qua 5 lớp: bố cục, chất liệu nền, chữ, ảnh và chi tiết, chuyển động. Bắt buộc có: phiếu giữ chỗ hoặc liên hệ, thanh nút dưới đáy trên điện thoại, SEO/OG/JSON-LD, link bỏ qua phần giới thiệu, tôn trọng `prefers-reduced-motion`, âm thanh tắt mặc định (`conversion.md`).

**Cổng**: không còn ô câu chữ trống hoặc vượt giới hạn; mọi thông tin bịa mang nhãn mẫu; câu chữ qua danh sách từ cấm (`scripts/banned-words.json` ở gốc repo).

## Bước 7. Kiểm tra

**Vào**: trang đã ráp.

**Ra**: `QaReport` cho 3 cỡ 1440×900, 658×682, 390×844 — chữ đè, chữ lẹm, tràn ngang, lỗi JavaScript, khung hình khi cuộn (`scripts/scanrun.js`, `scripts/perf.js`).

**Cổng**: không chữ đè hay lẹm (trừ báo cáo đã biết), không tràn ngang, 0 lỗi JS, cuộn trung bình ≥ 55 khung/giây và p95 ≤ 20ms trên máy có GPU tích hợp. Lỗi thì quay lại đúng chương gây lỗi kèm gợi ý sửa; tối đa 2 vòng tự sửa rồi báo người dùng.
