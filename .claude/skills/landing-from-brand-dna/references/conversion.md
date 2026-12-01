# Phần chuyển đổi bắt buộc

Trang để chủ doanh nghiệp kéo khách thật, nên mỗi trang phải có đủ các phần dưới đây. Mã gốc trong `templates/bep-nha-moc/landing.html`.

- **Lời mời hành động lặp lại**: nút ở thanh trên, giữa trang (tương tác đặc trưng dẫn vào phiếu) và chương cuối. Câu chữ theo giọng (`DesignSystem.cta`).
- **Phiếu giữ chỗ hoặc liên hệ** (dòng 345–378 CSS, 1044–1060 JS): ngăn kéo bên phải, kiểm tra dữ liệu, bẫy focus bàn phím, đóng bằng Esc, `data-lenis-prevent` để cuộn trong phiếu. Giai đoạn xem trước: ghi rõ "Bản xem trước: phiếu này chưa được gửi đi đâu cả".
- **Thanh nút dưới đáy trên điện thoại** (432–451 CSS, 1085–1087 JS): hiện sau mở đầu, ẩn khi phiếu mở.
- **SEO**: `title`, `meta description`, `og:title`, `og:description`, `og:image` (ảnh chia sẻ 1200×630), `twitter:card`, JSON-LD (`Restaurant` hoặc `LocalBusiness` theo ngành) — dòng 1–22.
- **Truy cập**: link bỏ qua phần giới thiệu (379–383), `:focus-visible` rõ, `aria-label` cho nút chỉ có icon, ảnh có `alt` tiếng Việt.
- **Giảm chuyển động**: `prefers-reduced-motion` tắt cuộn mượt, hiệu ứng lặp, vật thể 3D (dùng ảnh tĩnh).
- **Âm thanh**: mặc định tắt, có nút bật rõ ràng.
- **Nhãn thật thà**: thực đơn, giá, đánh giá, địa chỉ, giờ mở cửa chưa có thì ô "chờ bổ sung" hoặc nhãn "mẫu". Đánh giá mẫu ghi "Lời khách mẫu · thay bằng đánh giá thật trước khi đăng".
