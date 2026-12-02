# Landing Studio: Visual Genome — mỗi thương hiệu một chất riêng

Ngày: 2026-12-02 · Tiếp nối `2026-12-01-landing-studio-design.md`

## 1. Ý định

Trợ lý BrandFlow dựng landing page cho khách thuộc mọi ngành, không riêng F&B. Mỗi trang sinh ra phải có chất riêng: visual DNA (hình khối, lưới, nhịp, chữ, chuyển động, hoạ tiết, vật thể) rút thẳng từ Brand DNA của chính khách đó, có dẫn nguồn, thay vì một bộ khung chung chỉ đổi màu.

**Hiện trạng cần sửa.** Thư viện v1 tách từ Bếp Nhà Mộc: mỗi thương hiệu chỉ đổi được màu, font, câu chữ, chất liệu. Bố cục 9 chương, hình khối, nhịp chuyển động, vật thể 3D (bình tiện) cố định; 14 chất liệu đều là chất liệu nhà Việt. Một hãng công nghệ hay thời trang sẽ ra trang trông như một quán cơm nhà.

## 2. Mục tiêu, không làm, phản mục tiêu

**Mục tiêu**
- Mỗi brand có một `VisualGenome` (bộ gen thị giác) suy ra từ Brand DNA; mỗi gen ghi rõ trường DNA và câu trích làm căn cứ.
- Cùng một section, hai genome khác nhau cho ra hai trang khác hẳn về lưới, hình khối, nhịp, chữ, hoạ tiết, vật thể.
- Phủ được các nhóm ngành chính: F&B, công nghệ/SaaS, thời trang/làm đẹp, spa/sức khoẻ, giáo dục, dịch vụ chuyên nghiệp, bán lẻ.
- Giữ nguyên mọi cổng chất lượng đã có (dấu tiếng Việt, tương phản ≥ 4,5, không tràn, 0 lỗi JS, ≥ 55 khung/giây với `perf.js`, nhãn mẫu).
- Bếp Nhà Mộc vẫn ra đúng chất hiện tại khi genome của nó được suy ra (bài kiểm tra hồi quy).

**Không làm**
- Không để trợ lý tự viết HTML/CSS tự do (hướng C đã loại).
- Không tích hợp Figma (connector chỉ đọc file có sẵn, không giúp trợ lý vẽ).
- Không đăng web, không tên miền.
- Chưa cho khách tự chỉnh từng gen trên giao diện (chỉ xem genome và căn cứ); muốn đổi thì dựng lại. Có thể thêm ở vòng sau.

**Phản mục tiêu** (đạt kỹ thuật vẫn là thất bại)
- Hai brand khác ngành trông như cùng một template đổi màu.
- Genome "ngẫu nhiên cho khác": gen không có căn cứ trong DNA.
- Đổi hình khối làm vỡ dấu tiếng Việt, tràn chữ, hoặc tụt khung hình.
- Trông như "AI slop": gradient tím, bo tròn mọi thứ, font Inter làm tiêu đề.

## 3. Ràng buộc

- Giữ kiến trúc hiện có: pipeline 7 bước có cổng, thư viện section/chất liệu, assembler Jinja, runtime `window.LS`, SSE `BuildEvent`, màn Build/Xem trước, kiểm tra trong trình duyệt.
- Gemini structured output không nhận dict tự do: genome là các trường có kiểu (Literal/số), danh sách khoá–giá trị nếu cần.
- Chi phí: không thêm quá một lần gọi Gemini cho mỗi lần dựng; tổng vẫn dưới khoảng 2 phút.
- Hiệu năng: hoạ tiết sinh một lần (canvas/SVG vẽ sẵn), không vẽ lại mỗi khung hình; hạt ngẫu nhiên cố định.
- Font chỉ lấy trong danh mục đã kiểm dấu tiếng Việt.

## 4. Các hướng đã cân nhắc

| Hướng | Được | Mất |
|---|---|---|
| A. Mở rộng thư viện theo ngành | Chất lượng kiểm soát chặt | Vẫn là ghép mẫu; khách cùng ngành na ná nhau; tốn công theo số ngành |
| **B. Visual Genome tham số hoá (đã chọn)** | Mỗi brand một tổ hợp riêng, có căn cứ DNA, vẫn qua mọi cổng | Viết lại 9 section theo genome; phải kiểm trên nhiều tổ hợp |
| C. Gemini tự viết HTML/CSS | Độc nhất nhất | Chất lượng khó đoán, dễ "AI slop", lẹm dấu, lỗi JS, tụt khung hình |

Người dùng chọn **B**, kèm một phần **A**: thêm 3 section mới cho những câu chuyện bộ khung Bếp Nhà Mộc không kể được.

## 5. Thiết kế

### 5.1 `VisualGenome` (bước 2b, schema mới)

Mỗi gen là một giá trị có kiểu kèm `source` (trường DNA) và `quote` (câu trích):

| Gen | Giá trị | Ảnh hưởng |
|---|---|---|
| `grid` | `editorial` (lệch, nhiều khoảng trắng) · `symmetric` (cân giữa) · `modular` (lưới ô, bento) · `split` (chia đôi mạnh) | bố cục mọi section |
| `shape` | `soft` (bo lớn) · `sharp` (vuông) · `cut` (cắt góc) · `organic` (đường cong tự do) | khung ảnh, nút, thẻ, mép chuyển chương |
| `density` | `airy` · `balanced` · `dense` | khoảng cách, cỡ chữ thân, số cột |
| `type` | `scale` (1,2–1,6), `display_case` (`normal`/`upper`), `display_weight` (300–900), `tracking` (−0,03…0,12em), `pairing` (`serif+sans`, `sans+sans`, `display+mono-free`…) | thang chữ toàn trang |
| `motion` | `slow-caring` · `precise` · `playful` · `cinematic` → bộ easing, thời lượng, kiểu trồi chữ, độ nảy | runtime + từng section |
| `texture` | `kind`: `fibers` · `grain` · `dots` · `lines` · `topo` · `mesh` · `halftone` · `weave` · `none`; `scale`, `density`, `angle`, `contrast` | chất liệu nền sinh theo tham số |
| `object` | `vessel` (giữ, có `profile`) · `primitive` (khối hình học: cầu, xuyến, khối lăng trụ…) · `extrude` (đùn 3D một hình SVG/ký hiệu) · `cutout` (ảnh sản phẩm tách nền) · `kinetic-type` (chữ chuyển động, không 3D) | vật thể đặc trưng ở hero và các chương mời nó ghé |
| `accent` | kiểu nhãn (`hairline-row`, `pill`, `bracket`, `index-number`), kiểu đường chia (`rule`, `dotted`, `torn`, `stair`, `wave`) | chi tiết lặp lại |
| `culture` | `none` hoặc một trong 14 chất liệu văn hoá hiện có | dùng khi DNA có chất văn hoá rõ (Bếp Nhà Mộc) |

- **Hạt (seed)**: suy từ tên thương hiệu → hoạ tiết và bố trí ngẫu nhiên khác nhau ngay cả khi hai brand trùng gen.
- **Cổng genome**: đủ gen, mỗi gen có `source` thuộc các trường của `DnaBrief` và `quote` xuất hiện trong DNA; tổ hợp hợp lệ (vd. `kinetic-type` không cần ảnh; `dense` + `editorial` bị cấm vì đọc kém); tương phản vẫn qua cổng hệ thống thiết kế. Thử lại 1 lần, sau đó dùng bộ suy diễn mặc định (5.2).
- `DnaBrief` thêm trường `visual_archetype` (hiện đang bị ghi đè bởi `brand_archetype`).

### 5.2 Bộ suy diễn mặc định (không qua LLM)

Bảng quy tắc ánh xạ archetype, ngành, mood, giọng → genome gợi ý (vd. Sage + tài chính → `symmetric`, `sharp`, `precise`, `lines`; Explorer + du lịch → `split`, `organic`, `cinematic`, `topo`). Dùng làm:
1. gợi ý đưa vào prompt cho Gemini;
2. phương án dự phòng khi Gemini hai lần không qua cổng;
3. đáp án cho kiểm thử.

Gemini được phép khác bảng nhưng phải dẫn căn cứ DNA.

### 5.3 Thư viện theo genome

- **Runtime CSS**: genome thành biến `--g-*` (bán kính, cắt góc, khoảng cách, thang chữ, tracking, easing, thời lượng) và class trên `<html>` (`g-grid-editorial`, `g-shape-cut`…).
- **9 section hiện có** viết lại để đọc biến/class genome: mỗi section có bố cục cho 4 kiểu `grid`, khung theo `shape`, chuyển động theo `motion`. Biến thể cũ (vd. `botanical`, `rings`) giữ nguyên.
- **Chất liệu**: thêm chất liệu `genome-texture` sinh hoạ tiết theo `texture` + seed (canvas vẽ một lần, màu từ bảng màu); 14 chất liệu văn hoá giữ nguyên, chỉ dùng khi `culture` khác `none` hoặc trợ lý chọn có căn cứ.
- **Vật thể**: `hero-object` tách thành các bộ dựng `vessel` / `primitive` / `extrude` / `cutout` / `kinetic-type`, cùng giao diện `object_pose` để các chương khác mời vật thể ghé.
- **3 section mới** (phần A):
  - `product-showcase`: sản phẩm hoặc dịch vụ cùng 3–4 điểm nổi bật, vật thể xoay theo cuộn;
  - `feature-grid`: lưới ô (bento) cho tính năng hoặc dịch vụ;
  - `editorial-collection`: lưới ảnh kiểu tạp chí cho bộ sưu tập, danh mục.

### 5.4 Pipeline

- Bước 2 sinh thêm `VisualGenome` (gộp vào lần gọi `DecisionMap` bằng một schema bọc, không thêm lần gọi).
- Bước 3: hướng kể chuyện được chọn trong 12 section; prompt nhận genome.
- Bước 4: `DesignSystem` mang genome; font chọn theo `type.pairing` trong danh mục đã kiểm.
- Bước 6: chương nhận genome để chọn biến thể phù hợp.
- `process.md`, `lessons.md`, `schemas/*.json` của skill cập nhật tương ứng (một nguồn sự thật).

### 5.5 Giao diện

- Màn Tóm tắt DNA: thêm thẻ "Gen thị giác": mỗi gen kèm căn cứ DNA (nguồn + câu trích).
- Màn Build: panel Hệ thống thiết kế hiện genome tóm tắt.

### 5.6 Kiểm chứng

- **Unit**: cổng genome; bộ suy diễn cho 7 nhóm ngành; mọi section × 4 `grid` × 4 `shape` render sạch; hoạ tiết theo seed ổn định.
- **Trình duyệt**: 6 brand mẫu (Bếp Nhà Mộc, một SaaS, một thương hiệu thời trang, một spa, một trung tâm giáo dục, một văn phòng luật) ráp và quét ở 3 cỡ màn: 0 lỗi JS, 0 chữ đè/lẹm, không tràn.
- **Độ khác biệt**: ảnh chụp hero và 2 chương của 6 brand đặt cạnh nhau; khoảng cách genome giữa mọi cặp brand khác ngành ≥ 4 gen.
- **Hồi quy**: Bếp Nhà Mộc với genome suy ra vẫn ra chất hiện tại (lưới editorial, sợi giấy dó, bình tiện, nhịp chậm).
- `perf.js` ≥ 55 khung/giây: chỉ đo được trên máy có GPU thật (ghi rõ chưa đo ở môi trường này).

## 6. Quyết định của người làm (đã chốt trong thiết kế)

- Danh sách gen và giá trị ở 5.1; bảng suy diễn ở 5.2.
- Genome gộp vào lần gọi bước 2, không thêm lần gọi Gemini.
- 3 section mới như 5.3; giữ nguyên 9 section và 14 chất liệu hiện có.
- `extrude` đùn hình SVG đơn giản (monogram hình học hoặc biểu tượng ngành từ bộ hình có sẵn), không đùn font chữ (tránh tải font 3D nặng).

## 7. Để lại cho người lập kế hoạch

- Thứ tự viết lại section; cách chia nhỏ để mỗi bước đều chạy được.
- Chi tiết bảng suy diễn (giá trị cụ thể cho từng archetype và mood).
- Nội dung mẫu (`example`) cho 3 section mới và 6 brand mẫu.
