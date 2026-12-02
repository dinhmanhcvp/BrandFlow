---
name: landing-from-brand-dna
description: Dựng landing page đẳng cấp (chuyển động, vật thể 3D, chất liệu văn hoá) từ Brand DNA của một doanh nghiệp, theo quy trình 7 bước có cổng kiểm tra đã đúc kết từ trang Bếp Nhà Mộc. Dùng khi người dùng muốn làm landing page, trang giới thiệu, trang kéo khách cho một thương hiệu đã có Brand DNA trong BrandFlow, hoặc muốn thêm section mới vào thư viện của module Landing Studio.
---

# Landing page từ Brand DNA

Trang để chủ doanh nghiệp kéo khách thật: phải đẹp, có chuyển động, mang đúng DNA, và không được trông như "AI slop". Chuẩn chất lượng là `templates/bep-nha-moc/landing.html`.

## Khi nào dùng
- Dựng landing page cao cấp cho một khách hàng của BrandFlow (tầng 1: Claude dựng tay theo quy trình).
- Tạo section hoặc chất liệu mới cho thư viện của module Landing Studio trong app (tầng 2).

## Cách làm việc với người dùng
1. **Đề xuất trước khi dựng**: làm bước 1–3, gửi người dùng tóm tắt DNA, các quyết định thiết kế và 2–3 hướng kể chuyện. Chờ họ chọn.
2. **Duyệt hệ thống thiết kế** (bước 4) bằng một trang mẫu chữ, màu, chất liệu.
3. **Dựng** (bước 5–6), rồi **kiểm tra** (bước 7) trước khi gửi.
4. **Vòng góp ý**: mỗi vòng sửa đúng chỗ người dùng nói, chụp trước/sau cùng vị trí cuộn bằng `scripts/shoot.js` và ghép bằng `scripts/compare.py`, gửi ảnh ghép kèm vài dòng giải thích. Không đoán ý: điều gì làm thay đổi kết quả thì hỏi.

## 7 bước
Chi tiết đầu vào, đầu ra và cổng của từng bước: `references/process.md`. Cấu trúc dữ liệu: `schemas/`.

1. Đọc Brand DNA, liệt kê chất liệu thiếu.
2. Quyết định thiết kế và **gen thị giác** từ DNA: 9 gen (lưới, hình khối, mật độ, chữ, chuyển động, hoạ tiết, vật thể, điểm nhấn, văn hoá), mỗi gen trích một câu DNA làm căn cứ. Hai brand khác DNA phải ra hai trang khác bố cục, không chỉ khác màu.
3. Hướng kể chuyện (2–3 hướng, người dùng chọn).
4. Hệ thống thiết kế theo genome: chữ hợp gen `type.pairing` (`references/typography.md`), màu, câu chữ nút, chuyển động (`references/motion.md`), chất liệu nền (`references/materials.md`).
5. Ảnh thương hiệu: `references/image-prompts.md`, nhập bằng `scripts/import_images.py`.
6. Dựng chương, đủ phần chuyển đổi (`references/conversion.md`).
7. Kiểm tra.

Trước bước 4 và bước 6, đọc lại `references/lessons.md`: mỗi dòng là một lỗi đã xảy ra.

## Cổng và lệnh kiểm tra
Xem `scripts/README.md`. Tối thiểu trước khi gửi:
- `python scripts/serve.py landings/<slug> 8765` (chạy nền).
- `node scripts/scanrun.js 1440 900`, `658 682`, `390 844`: chỉ còn báo cáo đã biết, không tràn ngang, không lỗi JS.
- `node scripts/perf.js base` trên máy có GPU thật: trung bình ≥ 55 khung/giây, p95 ≤ 20ms.
- `node scripts/shoot.js` từng chương và tự xem lại ảnh.

## Thư mục kết quả
`landings/<slug>/` (đã gitignore, là sản phẩm của khách): `landing.html`, `images/`, `imageplan.json`, `decisions.json`, `qa.json`.

## Thu hoạch vào thư viện
Section hoặc chất liệu mới đạt cổng thì tách sang định dạng thư viện của app: `app/agents/landing/library/sections/<type>/` (`section.html.j2`, `meta.json`, `section.css`, `section.js`) hoặc `library/materials/<name>/`. Điều kiện nhận: qua quét chữ ở 3 cỡ, ≥ 55 khung/giây với `scripts/perf.js`, render được với 2 bộ màu khác nhau. Mở PR riêng cho mỗi lần thu hoạch.
