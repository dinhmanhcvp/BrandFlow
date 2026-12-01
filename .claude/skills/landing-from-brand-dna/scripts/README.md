# Công cụ của skill

Mỗi script một dòng: dùng khi nào, lệnh chạy, ngưỡng đạt. Script Node cần Playwright (mặc định `frontend/node_modules/playwright`, hoặc `--playwright`, `PLAYWRIGHT_PATH`) và tuỳ chọn Chrome thật (`--chrome`, `CHROME_PATH`).

| Script | Khi nào | Lệnh | Đạt khi |
|---|---|---|---|
| `serve.py` | Trước mọi kiểm tra trình duyệt | `python serve.py landings/<slug> 8765` | In ra địa chỉ, `/files/<ảnh>` trả ảnh |
| `scan.js` | Nạp vào trang (scanrun tự nạp) | `window.__scan()` | Mảng rỗng |
| `scanrun.js` | Bước 7, sau mỗi vòng sửa | `node scanrun.js 1440 900`, rồi `658 682`, `390 844` | Chỉ còn báo cáo đã biết: ký tự đang ẩn chờ trồi lên, thẻ carousel ló trên điện thoại; `no h-overflow`; `errs` rỗng |
| `shoot.js` | Soát bằng mắt, gửi người dùng | `node shoot.js 1440 900 out '[["c01",0.3],["c05",0.4]]'` | Ảnh rõ, `no errors` |
| `perf.js` | Bước 7 và khi nhận section vào thư viện | `node perf.js base` (thêm `novs`, `nodeco`, `nopre` để tìm thủ phạm) | `all.fps` ≥ 55, `all.p95` ≤ 20 trên máy có GPU thật |
| `import_images.py` | Bước 5, khi người dùng gửi ảnh | `python import_images.py anh/ landings/<slug>/images --plan imageplan.json` | Mọi ô có ảnh in `✓`; cắt đúng tỉ lệ, né logo Gemini (`--wm 0` nếu ảnh không có logo) |
| `compare.py` | Cuối mỗi vòng góp ý | `python compare.py truoc/ sau/ so-sanh.jpg` | Ảnh ghép trước/sau có nhãn |
