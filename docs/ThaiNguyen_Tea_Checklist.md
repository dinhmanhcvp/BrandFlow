# Bản Thái Nguyên: checklist kiểm tra, visual DNA và kế hoạch sửa

Lập ngày 14/12/2026. **Chưa sửa dòng code nào.** Tài liệu này chờ bạn duyệt từng mã mục (vd. `P0-1`, `L-07`) rồi mới triển khai.

Nguyên tắc giữ nguyên từ trước (xem `thai-nguyen-tea-variant`): nội dung bám web chính, chỉ đổi visual DNA; mọi thay đổi chỉ bật khi `NEXT_PUBLIC_SITE_VARIANT=thai-nguyen`; link Vercel `brand-flow-hust` phải giữ nguyên giao diện chính. Mục nào đụng tới **chữ nghĩa** (copy) đều gắn nhãn `[COPY]` để bạn quyết riêng.

---

## 0. Đã soi những gì (và chưa soi gì)

Soi bằng trình duyệt thật, bản `frontend-tea` chạy local, đăng nhập demo Chè Đồi Nắng, desktop 1440 và mobile 390, sáng và tối (tối chỉ soi dashboard).

| Đã soi | Chưa soi (cần làm ở bước kiểm) |
|---|---|
| Trang chủ cuộn hết (desktop), đầu trang chủ + cảnh "nỗi khó" (mobile) | Trang chủ ở tablet 768; chế độ tối của trang chủ |
| Login, Dashboard (sáng, tối, mobile), Workspace (phần đầu + tờ kế hoạch) | Workspace các pha 3 đến 7, báo cáo điều hành |
| Onboarding, Daily content, Content Lab, Design Studio (desktop + mobile), Agents, Assets, Settings, menu bên | Tab Bao bì, tab Landing page trong Design Studio |
| Planning A.0 và A.5 | Planning A.2–A.4, A.6–A.9, B.0–B.6, C.0–C.4, D.0, Resources |
| Trends: chỉ thấy khung chờ vì backend chưa bật | Trends có dữ liệu, mọi trang gọi API backend, xuất PDF, in |
| | Admin, Data Hub sau khi bấm "Số hóa tự động" |

Số liệu và nguồn của ngành đã có sẵn ở `docs/ThaiNguyen_Tea_Research.md`, không lặp lại ở đây.

---

## 1. So với web chính: bản chè đã đổi gì, còn chưa đổi gì

| Lớp | Web chính | Bản chè hiện tại | Còn thiếu |
|---|---|---|---|
| Bảng màu | Slate/cyan/blue/purple, glow neon | Ghi đè biến Tailwind: xanh búp, nâu đất, vàng, giấy dó (`globals.css` dưới `html[data-site="tea"]`) | Còn vài khối nền tối hard-code và ảnh bìa ebook xanh navy + vàng |
| Chữ | Inter + Space Grotesk, mono | Be Vietnam Pro + Noto Serif, bỏ mono | Một khối terminal mono vẫn hiện (xem L-13) |
| Nền | Mạng node + glow | Luống chè đường đồng mức + sương + hạt giấy dó | Chỉ có ở lớp nền, chưa có hoạ tiết riêng cho thẻ/khung |
| Trang chủ | Hero công nghệ | 8 khối kể chuyện (hộp thiếc 3D, số liệu, 4 vùng, lịch sao chè, phẩm cấp, chất liệu, mùa vụ, câu chuyện) | 6 khối cuối vẫn là web chính, chỉ đổi màu |
| Trong app | Giao diện tối, thẻ kính | Giấy sáng, thẻ bo tròn, số liệu hộ Chè Đồi Nắng | Cấu trúc và icon giữ nguyên nên cảm giác "app công nghệ tô xanh" |
| Hoạt hình, rỗng, tải | Spinner, skeleton xám | Không đổi | Chưa có ngôn ngữ chuyển động riêng (xem mục 4.6) |
| Metadata | Tiếng Anh | Chỉ đổi `title` | `lang`, description, ảnh chia sẻ, favicon |

---

## 2. Checklist lỗi và khoảng trống đã quan sát

Mức độ: **P0** ảnh hưởng độ tin cậy khi pitching, **P1** lệch tông rõ, **P2** làm đẹp, **P3** chạm cuối.

### 2.1 Trang chủ (desktop)

- [ ] `L-01` **P1** Mục lục bên phải (Hộp chè / Nỗi khó / …) đè lên các tờ ghi chú ở cảnh "nỗi khó".
- [ ] `L-02` **P1** Cảnh chuyển từ "nỗi khó" sang "một buổi trò chuyện": tiêu đề kế tiếp hiện mờ chồng lên hộp chè và ghi chú, đọc thành chữ chồng chữ.
- [ ] `L-03` **P0** Ảnh "búp chè" (`bup-che.jpg`, tác giả Nborkakoty) và ảnh bàn tay áo sọc đỏ trắng ở "Cảnh 02 · Bên lò sao": cần xác minh có đúng Thái Nguyên/Việt Nam không. Người Thái Nguyên xem sẽ nhận ra ảnh lạ ngay. Giấy phép đã ghi ở `credits.json`, nhưng **địa điểm chụp thì chưa kiểm**.
- [ ] `L-04` **P1** Lịch sao chè dùng cả ảnh thật, 3D dựng và minh hoạ phẳng trong cùng một dòng thời gian. Ba ngôn ngữ hình ảnh khác nhau, chưa có khung chung.
- [ ] `L-05` **P2** Thẻ "Giấy dó" trong khối Chất liệu trông như ảnh nhiễu hạt, chưa giống tờ giấy; thẻ "ca-rô tre" thiếu chú thích.
- [ ] `L-06` **P2** Vòng mùa vụ: chữ quanh vành rất nhỏ (khoảng 7–8 px), khó đọc ở máy chiếu.
- [ ] `L-07` **P1** Từ khối "Chỉ số" trở đi (MetricsBanner, Ebook, Dịch vụ, "full-stack", Giá, Footer) là web chính đổi màu. Ranh giới giữa câu chuyện chè và phần sản phẩm đột ngột: từ khối xanh đậm "Từ đồi chè tới chén chè" nhảy sang "12+ AI Agents · 50ms".
- [ ] `L-08` **P1** Bìa 3 ebook là navy + vàng hi-tech, kèm tiêu đề "CEO & CMO Enterprise". Lạc màu và lạc đối tượng so với "hộ chè vừa và nhỏ". `[COPY]` nếu đổi chữ; đổi màu bìa thì không cần.
- [ ] `L-09` **P1** Khối "nhân sự full-stack": hộp tối "DEBATE KERNEL" chữ mono, là mảng tối duy nhất trên trang sáng.
- [ ] `L-10` **P2** Icon dịch vụ là bộ icon kỹ thuật mặc định (kính lúp, loa, bút…); chưa có bộ icon chè (búp, chảo, mẹt, ấm, tem).
- [ ] `L-11` **P2** Bảng giá, footer chỉ đổi màu: chưa có chi tiết chè, ví dụ đường kẻ lượn đồi, tem triện nhỏ.
- [ ] `L-12` **P3** Nút hộp chè và các cảnh 3D nặng: cần đo thời gian tải trên bản build thật (dev mất khoảng 8–10 giây, chưa phản ánh Vercel).

### 2.2 Trang chủ (mobile 390)

- [ ] `M-01` **P0** Cảnh "nỗi khó": các tờ ghi chú đè lên đoạn "Số liệu từ hộ chè mẫu…" và che hộp chè. Đoạn có nguồn số liệu bị che là đoạn BGK hay soi.
- [ ] `M-02` **P1** Đầu trang: chữ mờ khổng lồ "Chè Thái" đè lên đoạn mô tả; nút "Những nỗi khó chúng tôi hiểu" nằm đè lên đỉnh hộp thiếc.
- [ ] `M-03` **P2** Tiêu đề chia dòng xấu ("Chè nhà mình / ngon. / Ra chợ…"); nên chỉnh cỡ chữ và ngắt dòng theo cụm.

### 2.3 Trong app

- [ ] `A-01` **P1** Login: tiêu đề tiếng Anh "Welcome to BrandFlow", ba nút Google/Facebook/LinkedIn (hộ chè dùng Zalo). `[COPY]` nếu đổi.
- [ ] `A-02` **P1** Onboarding: màn gần như trống, khoảng trắng lớn giữa trang và nút bị đẩy xuống đáy; không có yếu tố chè. Là màn người dùng thấy đầu tiên sau đăng nhập.
- [ ] `A-03` **P1** Design Studio (mobile): tiêu đề "Design Studio" gãy dòng, hàng tab bị cắt mép phải (mất tab "Bao bì" ngay trên bản chè).
- [ ] `A-04` **P1** Agents: hình đại diện trợ lý (lục giác, ngọc, tam giác) vẫn là hình học công nghệ, chỉ đổi sắc.
- [ ] `A-05` **P1** Settings hiện "$99.00 / tháng" trong khi landing ghi 499.000 VNĐ; ngoài ra khoá "OpenAI Secret Key". BGK sẽ hỏi giá nào là thật. `[COPY]`
- [ ] `A-06` **P2** Daily content, Content Lab, Assets: khung xem trước điện thoại/trống rỗng chỉ có icon chung, chưa có minh hoạ rỗng theo chè.
- [ ] `A-07` **P2** Dashboard, Workspace: tốt về màu, nhưng nhãn kỹ thuật tiếng Anh còn nhiều ("ALL SYSTEMS NOMINAL", "Command Center", "Workspace Engine"). `[COPY]`
- [ ] `A-08` **P2** Thanh bên: nhóm chữ "HỆ THỐNG", "Masterclass Ebooks" chưa có nhịp thị giác riêng cho chè.
- [ ] `A-09` **P2** Trends: kiểm trạng thái có dữ liệu và trạng thái lỗi (hiện chỉ thấy khung chờ vì backend tắt).
- [ ] `A-10` **P1** Planning: mới soi A.0 và A.5. Phải duyệt hết các trang còn lại (xem mục 0), nhất là bảng, Gantt, biểu đồ, báo cáo D.0.
- [ ] `A-11` **P2** Chế độ tối: dashboard ổn; còn phải soi Planning, Design Studio, Data Hub, landing.
- [ ] `A-12` **P1** Mọi trang: bảng chữ nhỏ (10–11 px) và màu `-400` trên nền giấy có thể thấp hơn tỉ lệ tương phản 4,5:1. Đo bằng công cụ, không đoán.

### 2.4 Kỹ thuật và độ tin cậy

- [ ] `T-01` **P0** `<html lang="en">` và `description` tiếng Anh. Phải `vi` cho bản chè.
- [ ] `T-02` **P1** Chưa thấy ảnh chia sẻ (Open Graph) và favicon riêng cho bản chè. Gửi link qua Zalo/Facebook sẽ ra thẻ trống hoặc logo chung.
- [ ] `T-03` **P1** Trang 404 và `error.tsx` chưa đổi theo tông chè (chưa soi, cần kiểm).
- [ ] `T-04` **P0** Bản chè không được làm đổi web chính: sau mỗi đợt sửa, dựng cả hai biến thể và so ảnh chụp.
- [ ] `T-05` **P2** `prefers-reduced-motion` đã có cho sương; cần kiểm cho các cảnh 3D và cuộn ghim.
- [ ] `T-06` **P3** Có `.dark` nhưng mặc định bản chè là sáng; xác nhận người xem pitching không bị rơi vào chế độ tối do cache `localStorage`.

---

## 3. Điểm mạnh nên giữ nguyên

- Hero kể chuyện "chè nhà mình ngon, ra chợ chỉ còn là chè Thái": đánh trúng nỗi đau thật, hợp ngôn ngữ người làm chè.
- Hộp thiếc 3D với tem QR truy xuất, nhãn "Đồi Nắng": biến tính năng thành vật thể sờ được.
- Số liệu ngành có nguồn và có ghi rõ "hộ mẫu là mô phỏng". Đây là chỗ BGK thường tin nhất.
- Vòng mùa vụ mặc định đúng mùa hiện tại (vụ đông, Tết).
- Trong app, số liệu của hộ Chè Đồi Nắng nhất quán giữa dashboard, workspace, planning (ngân sách, kênh Zalo, tem QR).

---

## 4. Visual DNA đề xuất (nâng từ "đổi màu" thành "có chất liệu")

**Ghi chú về nguồn:** tìm kiếm web không ra tài liệu nhận diện hình ảnh chính thức nào cho chè Thái Nguyên (chỉ có thông tin lễ hội và thương hiệu tập thể). Phần dưới là đề xuất thiết kế của mình, dựa trên tài liệu `ThaiNguyen_Tea_Research.md` và quy trình làm chè đã được ghi ở đó, **không phải trích từ một bộ nhận diện có sẵn**.

### 4.1 Màu (giữ hệ hiện tại, thêm vai trò rõ)

| Vai trò | Hiện có | Dùng cho |
|---|---|---|
| Xanh búp (chủ đạo) | `#1E4D2B`, `#6E8B3D` | Nút chính, tiêu đề nhấn |
| Nâu đất đồi | `#9A4A2A` | Cảnh báo ấm, biểu đồ thứ hai, đế gỗ |
| Vàng nước chè | `#B8892B` | Số liệu nổi bật, viền vàng |
| Giấy dó | `#F6F1E4`, `#FFFDF7` | Nền, thẻ |
| Son triện (**thêm, dùng rất tiết kiệm**) | gần `#B3322A` | Chỉ tem triện, dấu "đã duyệt" |

### 4.2 Chữ

Giữ Noto Serif (tiêu đề) + Be Vietnam Pro (thân). Thêm quy tắc: số lớn dùng serif, nhãn nhỏ viết hoa cách chữ rộng (đang có) nhưng không dùng mono; chữ ký tay (nếu có) chỉ cho một điểm nhấn như lời chào, không rải khắp nơi.

### 4.3 Hoạ tiết và đường nét

- Đường đồng mức của luống chè làm ngôn ngữ chung: kẻ chia mục, viền thẻ nổi, nền thanh tiêu đề.
- Hoa tiêu "một tôm hai lá" thay cho dấu đầu dòng và dấu đánh giá.
- Tem triện vuông (đã có ở Chất liệu) dùng làm nhãn trạng thái ("Đã duyệt", "Mẫu").

### 4.4 Chất liệu

Giấy dó có thớ, mép thẻ hơi lệch như giấy cắt, bóng đổ mềm màu nâu xanh (không đen). Thay độ mờ kính bằng giấy bồi: nền kem đặc có viền mảnh.

### 4.5 Ảnh và minh hoạ

Chọn **một** hệ chính: ảnh thật cho "nơi chốn và người", minh hoạ phẳng một màu cho "quy trình". 3D chỉ giữ cho vật thể sản phẩm (hộp, tem). Mọi ảnh thật phải xác minh địa điểm Thái Nguyên và có chú thích nguồn.

### 4.6 Chuyển động và trạng thái

- Đang tải: ấm trà rót, hoặc búp chè nở dần, thay spinner.
- Rỗng: mẹt tre trống, chảo gang chưa lửa, kèm một câu hướng dẫn.
- Thành công: tem triện đóng xuống.
- Tôn trọng `prefers-reduced-motion`.

### 4.7 Bao bì và ấn phẩm xuất ra

Báo cáo PDF và ảnh chia sẻ dùng khung giấy dó, tem triện ở chân trang, mã QR truy xuất nhỏ.

---

## 5. Kế hoạch sửa theo đợt (chờ duyệt)

Mỗi đợt kết thúc bằng một lần kiểm đầy đủ (mục 6). Không gộp đợt để dễ hoàn tác.

### Đợt P0: độ tin cậy (nhỏ, làm trước)
| Mã | Việc | Xong khi |
|---|---|---|
| P0-1 | `T-01` đặt `lang="vi"` và description tiếng Việt cho bản chè | Thẻ `<html>` và meta đúng khi bật cờ, web chính không đổi |
| P0-2 | `L-03` xác minh nguồn và địa điểm ảnh; thay ảnh nào không phải Thái Nguyên/Việt Nam; cập nhật `credits.json` | Mỗi ảnh có địa điểm xác minh được hoặc đã thay |
| P0-3 | `M-01` sửa chồng ghi chú trên mobile | Không còn chữ bị che ở 360, 390, 430 px |
| P0-4 | `T-04` dựng khung so sánh hai biến thể | Ảnh chụp web chính trước/sau trùng nhau |

### Đợt P1: nhất quán tông
| Mã | Việc |
|---|---|
| P1-1 | `L-01`, `L-02`, `M-02`, `M-03` sửa bố cục cảnh hero/nỗi khó trên desktop và mobile |
| P1-2 | `L-07` thêm khối chuyển tiếp "từ câu chuyện chè sang sản phẩm" bằng hình, không đổi chữ nội dung chính |
| P1-3 | `L-08` đổi bìa ebook sang tông giấy + xanh + vàng, giữ chữ (hoặc `[COPY]` nếu bạn muốn đổi) |
| P1-4 | `L-09` đổi hộp "Debate Kernel" thành sổ tay/giấy bồi, bỏ mono, giữ nội dung hội thoại |
| P1-5 | `A-02`, `A-03`, `A-04` onboarding có hình chè, Design Studio mobile, hình đại diện trợ lý |
| P1-6 | `A-10`, `A-12` duyệt hết Planning/Resources; đo tương phản và sửa chỗ dưới ngưỡng |
| P1-7 | `A-01`, `A-05` `[COPY]` quyết định thống nhất tiền tệ và lời chào đăng nhập |

### Đợt P2: làm đẹp có chất liệu
| Mã | Việc |
|---|---|
| P2-1 | Bộ hoạ tiết dùng chung (đường đồng mức, búp chè, tem triện) và áp vào thẻ, tiêu đề, bảng giá, footer (`L-10`, `L-11`) |
| P2-2 | Trạng thái đang tải, rỗng, thành công (mục 4.6) cho Daily content, Content Lab, Assets, Trends (`A-06`, `A-09`) |
| P2-3 | Hệ ảnh thống nhất cho lịch sao chè, thẻ "Giấy dó" thật hơn (`L-04`, `L-05`) |
| P2-4 | Vòng mùa vụ: tăng cỡ chữ, thêm tương tác chạm (`L-06`) |
| P2-5 | Chế độ tối cho trang chủ và Planning (`A-11`) |

### Đợt P3: chạm cuối pitching
| Mã | Việc |
|---|---|
| P3-1 | Ảnh chia sẻ + favicon búp chè + 404/error (`T-02`, `T-03`) |
| P3-2 | Đo hiệu năng bản build, giảm nặng nếu cần (`L-12`) |
| P3-3 | Báo cáo PDF/in theo khung giấy dó (mục 4.7) |
| P3-4 | Kiểm giảm chuyển động và chế độ tối khi pitching (`T-05`, `T-06`) |

---

## 6. Quy trình kiểm sau mỗi đợt

1. `npm run build` ở cả hai biến thể (có và không có `NEXT_PUBLIC_SITE_VARIANT=thai-nguyen`); không lỗi, không cảnh báo mới.
2. Chụp màn hình trước/sau cho từng trang đã đụng: 1440, 768, 390; sáng và tối.
3. Web chính: chụp lại 6 trang chính, so khớp ảnh với bản trước đợt.
4. Bảng điều khiển trình duyệt không có lỗi; mạng không có 404 ảnh.
5. Đo tương phản chữ thân và chữ nhỏ (mục tiêu 4,5:1 chữ thường, 3:1 chữ lớn).
6. Bật `prefers-reduced-motion`: không có chuyển động mạnh, nội dung vẫn đọc được.
7. Duyệt tay luồng demo: đăng nhập demo → dashboard → workspace → planning → design studio → data hub.

---

## 7. Phản hồi từ góc nhìn ban giám khảo cuộc thi khởi nghiệp

Đây là nhận xét của mình khi đứng ghế BGK, dựa trên đúng những gì đã soi. Mình không chấm điểm số vì chưa có tiêu chí chính thức của cuộc thi.

**Mạnh**
- **Hiểu khách hàng:** câu chuyện "chè ngon mà vô danh" có thật, có số liệu tỉnh có nguồn. Đây là điểm cộng lớn về "vấn đề rõ ràng".
- **Có sản phẩm chạy được:** từ hộp thiếc có tem QR tới dashboard, kế hoạch, thiết kế bao bì, kho dữ liệu, cùng một hộ mẫu xuyên suốt. BGK thích thấy một mạch chứ không phải màn rời.
- **Trung thực về dữ liệu:** ghi "hộ mẫu mô phỏng" và nguồn. Giữ nguyên điều này.
- **Thời điểm:** vòng mùa vụ mở đúng vụ đông giáp Tết, và dữ liệu mẫu có cả Festival Trà tháng 11.

**Yếu hoặc dễ bị hỏi**
1. **"Hộ chè dùng cái này thế nào?"** Nửa dưới trang chủ vẫn nói với CEO/CMO doanh nghiệp lớn ("Cẩm nang CEO & CMO Enterprise", "12+ AI Agents", "50ms"). BGK sẽ thấy hai khách hàng khác nhau trên một trang. Đây là rủi ro lớn nhất về thông điệp.
2. **Giá:** landing 499.000 VNĐ/tháng, Settings $99/tháng. BGK sẽ hỏi hộ chè trả bao nhiêu và vì sao họ trả. Cần một con số và một lý do (ví dụ doanh thu tăng thêm từ khách mua lại).
3. **Con số "12+ agents, 50ms, 100% minh bạch":** không có chứng cứ trên trang. BGK hay chọn đúng chỗ này để hỏi "đo ở đâu?".
4. **Chưa có người dùng thật:** toàn bộ là hộ mẫu. Nếu có thể, thêm một dòng "đã thử với X hộ" hoặc ảnh một cuộc phỏng vấn thật. Nếu chưa có, nói thẳng đây là bản thử nghiệm.
5. **Ảnh minh hoạ:** ảnh sai địa phương (xem `L-03`) làm mất uy tín nhanh hơn một lỗi chức năng, nhất là khi có giám khảo người địa phương.
6. **Thẩm mỹ:** phần trên trang chủ rất ấn tượng, nhưng trong app trông như giao diện công nghệ phủ màu xanh. Khoảng cách này làm câu "BrandFlow cho người làm chè" kém thuyết phục khi demo sâu.
7. **Tải trang:** nhiều cảnh 3D; trên mạng 4G hoặc máy yếu có thể mất vài giây trước khi thấy hộp chè. Cần đo thật.
8. **Quyền sử dụng ảnh:** ảnh Wikimedia có giấy phép khác nhau (CC0, CC BY, CC BY-SA). Phải ghi ghi công đủ trên trang, không chỉ trong tệp JSON.

**Nếu chỉ sửa 5 việc trước buổi pitching:** `P0-2` (ảnh), `P0-3` (mobile), `P1-2` + `P1-3` (nửa dưới trang chủ cho cùng tông và cùng đối tượng), `P1-7` (thống nhất giá), `P3-2` (tốc độ tải).

---

## 8. Cần bạn quyết định

1. Duyệt đợt nào trước: P0 và P1, hay cả bốn đợt.
2. Các mục `[COPY]` (`L-08`, `A-01`, `A-05`, `A-07`): giữ chữ web chính hay cho phép đổi chữ ở bản chè.
3. Giá hiển thị: giữ 499.000 VNĐ, hay thống nhất con số khác.
4. Có muốn thêm màu son triện (mục 4.1) hay giữ đúng 4 màu hiện tại.
5. Có ảnh thật của hộ chè (hoặc bạn chụp được) để thay ảnh Wikimedia không.
