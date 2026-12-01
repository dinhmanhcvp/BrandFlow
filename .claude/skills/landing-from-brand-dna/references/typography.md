# Danh mục font đã kiểm dấu tiếng Việt

Chỉ dùng font trong bảng có cột "đã kiểm" là **có**. Nguồn dữ liệu máy đọc: `app/agents/landing/library/fonts.json` (giữ hai nơi khớp nhau).

| family | vai trò | đã kiểm | ghi chú |
|---|---|---|---|
| Brygada 1918 | tiêu đề, chữ thường | có | Serif cổ điển, ấm; dùng ở Bếp Nhà Mộc |
| Phudu | nhãn, số | có | Sans do người Việt thiết kế; nhãn in hoa ≥ 13,5px, đậm 600 |
| Dancing Script | nét tay | có | Chỉ cho chú thích ngắn, lời ký |
| Be Vietnam Pro | chữ thường | có | Sans rõ, hợp thương hiệu hiện đại |
| Cormorant Garamond | tiêu đề | cần kiểm | Đẹp ở cỡ lớn, mảnh ở cỡ nhỏ |
| Fraunces | tiêu đề | cần kiểm | Serif có cá tính, hợp thủ công, gốm |
| Alegreya | chữ thường | cần kiểm | Serif đọc dài tốt |
| Bricolage Grotesque | tiêu đề | cần kiểm | Grotesque có cá tính, hợp thương hiệu trẻ |

Cấm làm tiêu đề (dù có dấu): Inter, Poppins, Montserrat, Roboto.

## Cách kiểm một font trước khi đưa vào danh mục
1. Trên Google Fonts, font phải có subset `vietnamese`.
2. Render chuỗi thử `Ắ Ặ Ẫ Ở Ợ Ữ ộ ễ ỹ Đ` ở 13,5px và 120px, line-height 1,0, trong một ô `overflow: hidden`.
3. Không dấu nào bị cắt, không dấu nào chạm dòng trên. Chụp lại làm bằng chứng.
4. Đặt `verified: true` trong `fonts.json` và sửa cột "đã kiểm" ở đây.

## Cặp gợi ý theo archetype
- Caregiver, Innocent (ấm, gần gũi): Brygada 1918 + Phudu + Dancing Script.
- Creator, Artisan (thủ công): Fraunces + Be Vietnam Pro.
- Sage (tri thức): Alegreya + Be Vietnam Pro.
- Explorer, Hero (năng động): Bricolage Grotesque + Be Vietnam Pro.
- Lover, Luxury (sang): Cormorant Garamond + Be Vietnam Pro.
