# Bài học bắt buộc từ Bếp Nhà Mộc

Mỗi dòng là một lỗi đã thật sự xảy ra qua 10 vòng góp ý. Áp dụng ở bước 4 và bước 6.

## Chữ và dấu tiếng Việt
- Chữ tách từng ký tự để làm hiệu ứng: mỗi ký tự có đệm `.34em` trên và `.2em` dưới (bù bằng lề âm), không thì dấu bị lẹm.
- Line-height của tiêu đề ≥ 1,0. Dưới mức đó hai dòng đè dấu lên nhau.
- Nhãn chữ nhỏ in hoa: ≥ 13,5px, độ đậm 600, không giảm độ mờ. Nhỏ hơn thì dấu biến mất.
- Tách theo từ (`white-space: nowrap` cho mỗi từ) để dấu phẩy không rớt một mình xuống dòng.
- Ký tự đang ẩn chờ trồi lên dịch xuống `yPercent: 175`; 110% vẫn để lộ dấu của chữ Ă.
- Font sáo mòn (Inter, Poppins, Montserrat, Roboto) làm tiêu đề thì trông như "AI slop". Dùng font có cá tính, có đủ dấu (`typography.md`).

## Hiệu năng
- Không ghi biến CSS lên `<html>` mỗi khung hình. Một dòng như vậy bắt trình duyệt tính lại style toàn trang và đã kéo trang từ 59 xuống 33 khung/giây.
- Không chạy liên tục `filter: blur` hay `mix-blend-mode` trên lớp lớn. Lớp mờ nên vẽ sẵn (gradient, SVG) thay vì làm mờ khi chạy.
- Tạm dừng hiệu ứng trang trí khi section ra khỏi màn hình.
- Ngẫu nhiên trong nền (sợi giấy, lá, ngói) dùng hạt cố định để mỗi lần tải ra cùng một hình.

## Gen thị giác (rút từ 6 trang mẫu khác ngành)
- Luật bố cục theo gen viết trong `@media (min-width:821px)`; trên điện thoại mọi lưới về một cột, không thì chữ bị bóp.
- Luật trên lớp dùng chung (`.pin`, `.lab-row`, `.need`) phải kèm `.s-<section>`: một luật `.pin` trần trong lưới split đã bóp mọi chương ghim còn 2 cột 190px (có test quét).
- Chất liệu thêm trang trí vào section (limewash thêm dây phơi, kẹp gỗ vào lời khách): bố cục modular phải ẩn cả chúng.
- Vật thể 3D ghé chương khác: lưới đổi chỗ chữ thì đổi tư thế (`object_pose.grid`) hoặc neo vào một ô trống (`anchor`), không thì vật thể đè tiêu đề.
- `clip-path` cắt góc chỉ dùng cho khung không có trang trí tràn ra ngoài; khung ảnh có viền, khung có vật trang trí lòi ra thì dùng bo góc.
- Hoạ tiết phủ kín nền (halftone, weave) phải nhạt hơn hoạ tiết nét mảnh; độ đậm chặn ở 0,17.
- Lỗi chỉ thấy trong ảnh chụp (nồi đè nút, dây phơi đè nhãn, chữ đè chiếu cói): mỗi tổ hợp lưới × hình khối phải chụp và tự xem, không chỉ chạy bộ quét.

## Chất liệu và hình ảnh
- Vân giấy dó: không vẽ nét tối, dài, cong, rời rạc — trông như tóc rụng. Dùng xơ mảnh, ngắn, sáng hơn nền, đan dày, cộng bột giấy loang.
- Bóng lá chuối phải nét (mờ 2,5–3,5px) và có nhiều vết rách dọc gân; mờ 9px trông như một mảng tròn.
- Nền từng chương phải là một chất liệu có thật của văn hoá thương hiệu, không phải màu phẳng cộng gradient.
- Tên hay nhãn đặt trên nền có hoạ tiết (chiếu cói, ván gỗ) phải có nền tối mờ phía sau để đọc được.
- Nhãn trên hình vẽ (bản vẽ thực vật) không được đè lên chữ lớn của chương.
- Con dấu, lá, vết cốc là chi tiết: đặt ở góc, không đè lên chữ cần đọc.

## Ảnh
- Ảnh từ app Gemini có ngôi sao ở góc phải dưới, cách mép 95–145px: cắt né góc đó, không chỉnh sửa bằng tay.
- Ảnh món ăn trên trang bị cắt tròn: lấy món làm tâm khung.
- Cùng một cái nồi, cái bát xuất hiện ở nhiều ảnh đặt cạnh nhau sẽ lộ là ảnh AI: đổi đạo cụ.
- Chi tiết văn hoá phải đúng (thịt kho trứng để trứng nguyên quả; cá kho không rắc vừng).

## Làm việc với người dùng
- Mỗi vòng góp ý chụp trước/sau cùng vị trí cuộn (`scripts/compare.py`) và gửi ảnh ghép.
- Soát ảnh chụp ở 1440×900 thật (Chrome headless), không dựa vào khung xem nhỏ trong app.
