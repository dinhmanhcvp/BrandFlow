# Thư viện chất liệu nền

Mỗi chương một chất liệu có thật của văn hoá thương hiệu. Mã gốc nằm trong `templates/bep-nha-moc/landing.html` (CSS dòng 453–536, JS dòng 1114–1245); bản tham số hoá cho app nằm ở `app/agents/landing/library/materials/`.

| Tên | Hình dung | Hợp với | Mã gốc |
|---|---|---|---|
| `paper` | Giấy dó: bột loang, xơ sáng ngắn đan dày, đốm vỏ dó | Thủ công, truyền thống, ẩm thực | CSS `.paper::before` 455; JS 1121–1133 |
| `leaf-shadow` | Bóng lá chuối rách in lên vách, đung đưa | Nhiệt đới, nhà vườn | CSS 460–466; JS 1135–1165 |
| `film-rails` | Mép phim 135: lỗ răng cưa, số khung, vệt cháy sáng | Câu chuyện thời gian, gia truyền | CSS 467–482; JS 1182–1183 |
| `botanical` | Bản vẽ thực vật nét mảnh, chú thích tay, vẽ dần khi cuộn | Nông sản, hữu cơ, thảo mộc | CSS 483–487; JS 1185–1207 |
| `banana-panel` | Phiến lá chuối: gân giữa, gân phụ xiên, vết rách | Xanh, tự nhiên | JS 1208–1221 |
| `wood-rings` | Vân gỗ vòng năm lệch tâm, thở theo nhịp | Chậm, bền, mộc | CSS 488–493; JS 1222–1229 |
| `roof-eave` | Mái ngói vảy cá, rêu ở mép | Nhà cổ, không gian | CSS 494–497; JS 1230–1244 |
| `wood-wall` | Vách ván gỗ, vệt nắng qua song cửa, bụi nắng | Không gian ấm | CSS 498–504; JS 1176–1181 |
| `linen` | Khăn vải thô, lá lót, vết cốc | Bàn ăn, thực đơn | CSS 505–511 |
| `straw-mat` | Chiếu cói trên nền gạch bát | Bữa cơm gia đình | CSS 512–518 |
| `limewash` | Tường vôi loang, vết nứt chân chim, dây phơi kẹp gỗ | Lời khách, kỷ niệm | CSS 519–527 |
| `dusk-leaves` | Chạng vạng: lá chuối thẫm, đom đóm, quầng nắng chiều | Lời mời cuối trang | CSS 528–536; JS 1170–1181 |
| `plain-grain` | Giấy trơn có hạt | Trung tính, khi không hợp ngành nào | mới |
| `soft-light` | Nền màu có quầng sáng mềm | Trung tính, hiện đại | mới |
| `genome-texture` | Hoạ tiết riêng của brand theo gen `texture` (xơ, hạt, chấm, nét, đồng mức, lưới, nửa tông, đan), lặp ô 512 liền mạch, hạt theo tên brand | Mọi ngành: chất riêng của từng brand | mới |

Quy tắc: không dùng cùng một chất liệu ở hai chương liền nhau; chất liệu nhận màu từ `DesignSystem` qua biến `--c-*`; ngẫu nhiên dùng hạt cố định; không làm mờ hay hoà trộn liên tục trên lớp lớn (`lessons.md`).
