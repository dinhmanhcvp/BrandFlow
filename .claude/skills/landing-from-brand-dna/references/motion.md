# Mẫu chuyển động

Thư viện: GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13, three 0.160 (chỉ cho vật thể 3D). Số dòng trỏ vào `templates/bep-nha-moc/landing.html`.

| Mẫu | Dùng khi | Mã gốc |
|---|---|---|
| Cuộn mượt Lenis + ScrollTrigger | Mọi trang | 759–766 |
| Ẩn menu khi cuộn xuống, hiện khi cuộn lên | Mọi trang | 761 |
| Chữ tách ký tự có mặt nạ, trồi lên (`yPercent: 175`) | Tiêu đề chương | 768–770 |
| Mép giấy rách giữa hai chương | Chuyển cảnh mềm | 772–773 |
| Bậc thang (kiểu VIGA) | Chuyển cảnh mạnh | 775–776 |
| Dải chữ chéo chạy ngang | Ngắt nhịp giữa phần | 777–779 |
| Dải chữ chạy (marquee) theo tốc độ cuộn | Liệt kê nguyên liệu, dịch vụ | 780–783 |
| Chữ đổi như mực thấm | Câu thay theo trạng thái | 784–788 |
| Vật thể 3D đổi tư thế theo chương | Vật thể đặc trưng xuyên trang | 789–969 |
| Chương ghim cuộn, ảnh chuyển màu theo thời gian + bộ đếm | Câu chuyện nhiều giai đoạn | 971–979 |
| Tấm trượt lên, số lớn đếm, thẻ chạy ngang | Chỉ số, cam kết | 980–990 |
| Ảnh mở bằng clip-path, dải màu chéo | Tuyên ngôn | 991–997 |
| Lần lượt từng góc ảnh theo cuộn | Không gian | 1061–1068 |
| Ảnh theo con trỏ | Danh sách món, dịch vụ | 1069–1081 |
| Bày mâm: chọn món, món bay vào mâm | Tương tác đặc trưng | 1005–1016 |
| Thở 4 giây vào, 4 giây ra | Thương hiệu chậm, chữa lành | 1025–1027 |
| Màn chờ vẽ nét vật thể → bậc thang → mở đầu | Vào trang | 1093–1112 |

Nhịp theo giọng: chậm, ân cần 0,9–1,4 giây; thong thả 0,6–0,9 giây; sinh động 0,35–0,6 giây. Easing mặc định `cubic-bezier(.22,1,.36,1)`; không nảy cho thương hiệu chậm. Luôn có nhánh `prefers-reduced-motion` giữ trạng thái tĩnh rõ ràng.
