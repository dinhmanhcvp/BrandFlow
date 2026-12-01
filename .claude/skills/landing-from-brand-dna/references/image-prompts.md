# Prompt ảnh thương hiệu

## Quy trình tạo
1. Tạo **ảnh 1 trước** (thường là ô gian nhà hoặc ô sản phẩm chính). Ưng tông màu rồi mới làm tiếp.
2. Ảnh sau đính kèm ảnh 1 làm tham chiếu phong cách: Midjourney dùng `--sref`; ChatGPT, Gemini thì đính kèm và thêm câu *"match the color grade and film look of the attached image"*.
3. Cùng một công cụ, cùng một phiên. Chọn cỡ lớn nhất (cạnh dài ≥ 1600px).
4. Loại ảnh có chữ, logo, ngón tay lỗi, mặt người rõ. Cảnh có người chỉ cần thấy đôi tay.
5. Tải ảnh về, đặt tên file bắt đầu bằng tên ô (`house-1.png`), chạy `scripts/import_images.py`.

## Khối phong cách (sinh từ DNA, dán vào cuối MỌI prompt)
Mẫu cho Bếp Nhà Mộc:
```
Shot on 35mm film, Kodak Portra 400, natural window light, warm late-afternoon tones, soft film grain, gentle shallow depth of field. Muted earthy palette: banana-leaf green, agarwood brown, clay beige. Quiet, nostalgic, mindful mood. Authentic northern Vietnamese home cooking. No text, no letters, no logos, no watermark.
```
Thay theo DNA: loại phim và ánh sáng theo archetype (ấm, hoài niệm → phim màu ấm; hiện đại → ánh sáng studio mềm), bảng màu lấy từ màu DNA đặt tên bằng chất liệu thật, câu cảm xúc từ từ khoá cảm xúc, câu bối cảnh từ ngành và vùng miền. Câu cuối luôn là "No text, no letters, no logos, no watermark."

## Prompt theo loại ô
- Không gian (4:5): "<góc không gian cụ thể>, <đồ vật đặc trưng>, <ánh sáng>, empty and calm. [khối phong cách] --ar 4:5"
- Câu chuyện, giai đoạn (16:9): "<thời kỳ> photograph, <đôi tay đang làm việc đặc trưng>, face not visible. [khối phong cách] --ar 16:9"
- Sản phẩm, món (1:1, sẽ bị cắt tròn): "Top-down overhead photo of <sản phẩm>, centered on <cùng một mặt bàn cho cả bộ>, generous empty margin. [khối phong cách] --ar 1:1"
- Vật thể đặc trưng thay 3D: "<sản phẩm> standing alone on a plain seamless <màu nền trang> background, soft shadow, studio light. [khối phong cách] --ar 1:1"
- Ảnh chia sẻ (1200×630): "Wide shot of <không gian đẹp nhất> at golden hour, <cảnh sử dụng> in the foreground. [khối phong cách] --ar 191:100"

## Soát sau khi nhập
Không chữ hay logo; không mặt người rõ; không cùng một đạo cụ ở các ảnh đặt cạnh nhau; món và chi tiết văn hoá đúng; cả bộ cùng tông. Ảnh lỗi thì gửi lại prompt sửa cụ thể (ví dụ "make the chalkboard completely blank").
