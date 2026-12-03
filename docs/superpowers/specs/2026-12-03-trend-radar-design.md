# Trend Radar — lắng nghe trend gần realtime, cảnh báo Telegram, trang /trends

Ngày: 2026-12-03 · Trạng thái: chờ duyệt

## Mục đích
Marketer dùng BrandFlow cần biết **sớm** khi một chủ đề liên quan sản phẩm/đối thủ/ngành của họ đang tăng tốc
(để bắt trend) hoặc khi tin tiêu cực về chính thương hiệu tăng đột biến (để xử lý khủng hoảng), mà không phải
mở app. Hiện `app/services/trend_listener.py` chỉ quét khi có người lập kế hoạch (Phase 2), chỉ giữ 1 snapshot,
không có cảnh báo và không có trang xem.

## Mục tiêu
- Quét tự động mỗi ~30–60 phút cho mọi người dùng đã bật theo dõi.
- Xếp chủ đề theo **gia tốc** (đang lên), không theo tổng lượt nhắc.
- Đẩy cảnh báo Telegram cho đúng người dùng sở hữu Brand DNA đó, 3 mức:
  🔴 khủng hoảng (tin tiêu cực về chính brand tăng) · 🟡 trend có thể bắt · 🟢 bản tin sáng 8h.
  Mỗi cảnh báo có 1 dòng "nên làm gì trong 24h" + link trang /trends.
- Trang `/trends`: danh sách chủ đề theo điểm, sparkline 7 ngày, nguồn, nhãn MỚI/ĐANG LÊN/KHỦNG HOẢNG,
  nút "Quét ngay", nút "Kết nối Telegram".

## Không làm (lần này)
- Nguồn mới (TikTok, nhóm FB, Shopee): giữ nguyên nguồn hiện có (Google News, Google Trends VN, YouTube, Fanpage qua Apify).
- Mua API YouNet/Buzzmetrics.
- Theo dõi nhiều sản phẩm cho một người dùng: theo dõi Brand DNA **mới nhất** của người dùng (như planner đang làm).
- Gộp đường Google Trends riêng của Content Lab (`app/agents/content_lab/agent.py:300`) — để sau.

## Không được xảy ra (anti-goals)
- Gửi dữ liệu/brand của khách A cho chat của khách B.
- Spam: cùng một chủ đề báo lại nhiều lần; báo trend không an toàn thương hiệu.
- Vượt quota/chi phí: YouTube 10.000 đơn vị/ngày (~100 lần search), Apify tính tiền theo bài.
- Làm chậm hoặc gãy Phase 2 lập kế hoạch đang chạy.

## Ràng buộc
- Backend Render gói free chỉ có tiến trình web (`Procfile`), ngủ sau ~15 phút; GitHub Actions `keepalive.yml`
  đã ping `/health` mỗi 10 phút. Không có Celery worker chạy trên production.
- Request HTTP trên Render không nên chạy lâu; một lần `listen()` có thể tới ~55s (Apify).

## Các phương án đã cân nhắc
| | Cách | Đánh đổi |
|---|---|---|
| **A (chọn)** | Mở rộng `trend_listener`; GitHub Actions cron gọi endpoint có khoá; Telegram deep-link theo người dùng; trang Next.js | 0 hạ tầng mới, ~4–5 file. Độ trễ 30–60' (cron GitHub có thể trễ vài phút). |
| B | Celery beat + Redis worker trên Render | Lịch chuẩn nhưng trả phí thêm worker+Redis, nhiều cấu hình, không nhanh hơn về trend. |
| C | API YouNet/Buzzmetrics | Phủ FB/TikTok tốt nhất nhưng cần hợp đồng/chi phí, không triển khai nhanh được. |

Người dùng giao quyền chọn "tối ưu, hiệu quả, triển khai nhanh nhất" → chọn A (quyết định của Claude).
Telegram theo **từng người dùng** (không dùng 1 nhóm chung) vì BrandFlow nhiều khách → tránh lộ dữ liệu chéo.

## Thiết kế

### 1. Điểm trend (trong `trend_listener.py`, không cần lưu lịch sử)
Tin Google News có ngày đăng → từ **một** lần quét 7 ngày tính được cho mỗi cụm chủ đề:
- `daily`: số bài theo từng ngày trong 7 ngày (dùng luôn làm sparkline).
- `velocity` = bài 24h qua so với trung bình/ngày của 6 ngày trước (có làm trơn, vd `(last24 + 1) / (avg6 + 1)`).
- `spread` = số báo/kênh khác nhau (đã có: `outlets`).
- Gắn nhãn `ĐANG LÊN` khi velocity vượt ngưỡng và có ≥2 nguồn.
Điểm hiện có (`_rank`) giữ nguyên cho độ khớp; điểm mới cộng thêm thành phần velocity.
**Gom cụm**: hiện gom theo đúng tập từ của tiêu đề → nhiều báo viết khác nhau thành nhiều cụm, làm velocity thấp.
Cần gom lỏng hơn (vd Jaccard từ ≥ 0.5, hoặc embedding `get_embeddings` có sẵn nếu chi phí chấp nhận được) — builder chọn.

### 2. Phân loại bằng AI (mở rộng `_marketable`, vẫn 1 lần gọi/lần quét)
Hiện `_marketable` **loại** tin tiêu cực về chính sản phẩm — đúng cho kế hoạch, nhưng làm mất tín hiệu khủng hoảng.
Đổi output thành mỗi mục: `use` ∈ {marketing, crisis, drop} + `action_24h` (1 câu). Planner vẫn chỉ nhận `marketing`;
`crisis` chỉ dùng cho cảnh báo 🔴 và trang /trends. AI lỗi → giữ hành vi cũ (bỏ trend MXH chung), không báo 🔴.

### 3. Lịch quét
- Endpoint `POST /api/trends/cron`, yêu cầu header bí mật (`TREND_CRON_SECRET`, so sánh hằng thời gian).
  Trả 202 ngay, chạy nền (FastAPI BackgroundTasks/thread) để không giữ request.
- Mỗi lần chạy: lấy người dùng đã bật theo dõi (đã kết nối Telegram), Brand DNA mới nhất → `listen(...)`
  (cache 1h sẵn có lo phần không quét quá dày) → so với snapshot trước → gửi cảnh báo.
- Thêm job vào `.github/workflows/keepalive.yml` (hoặc workflow riêng) mỗi 30 phút, secret trong GitHub Secrets.
- Quota: YouTube chỉ quét lại mỗi 6h/người (giống Facebook) khi chạy theo lịch; giới hạn số người quét mỗi lượt
  (vd 10) theo thứ tự lâu chưa quét nhất. Phase 2 lập kế hoạch giữ nguyên hành vi.

### 4. Telegram
- Bot do chủ BrandFlow tạo qua BotFather; env `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`.
- Kết nối: trang /trends gọi `POST /api/trends/telegram/link` → token một lần (hết hạn 15') lưu kv → mở
  `https://t.me/<bot>?start=<token>`. Webhook `POST /api/trends/telegram/webhook` (kiểm header
  `X-Telegram-Bot-Api-Secret-Token`) nhận `/start <token>` → lưu `user_id → chat_id`, trả lời "Đã kết nối".
  `/stop` → huỷ. Nút "Ngắt kết nối" trên trang.
- Gửi bằng `sendMessage` (urllib như phần còn lại của file). Gửi lỗi 403 (người dùng chặn bot) → tự huỷ liên kết.
- Chống spam: lưu tập `topic` đã báo theo người dùng (7 ngày); một chủ đề chỉ báo một lần mỗi mức.
  🔴/🟡 gửi ngay; 🟢 gom 1 tin lúc ~8h sáng giờ VN (lượt cron đầu tiên sau 8h, đánh dấu ngày đã gửi).
- Nội dung tin không chứa dữ liệu nhạy cảm ngoài tên brand/chủ đề/link nguồn.

### 5. Lưu trữ
Dùng `PersistentStore` (bảng kv sẵn có), không thêm migration:
`trend_snapshots` (có sẵn), `telegram_links` (user_id → chat_id, đã báo, ngày gửi digest), `telegram_link_tokens`.

### 6. API cho trang
- `GET /api/trends` (đăng nhập) → snapshot của Brand DNA mới nhất của người dùng (dùng cache 1h).
- `POST /api/trends/scan` → `force=True`, giới hạn tần suất (vd 1 lần/5') để chống đốt quota.
- `GET /api/trends/telegram` → đã kết nối chưa; `POST .../link`, `DELETE ...` như trên.

### 7. Trang `/trends` (Next.js, `frontend/src/app/trends/page.tsx`)
Theo kiểu các trang hiện có (gọi API kèm token như các trang khác, thêm mục vào Sidebar).
Khối trên: trạng thái Telegram + "Quét ngay" + giờ quét gần nhất. Danh sách: tiêu đề cụm, nhãn, sparkline 7 ngày,
số báo, `action_24h`, link nguồn. Nhóm: Khủng hoảng → Đang lên → Còn lại; YouTube/Fanpage/Google Trends như khối phụ.
Chưa có Brand DNA → hướng sang onboarding.

## Để builder quyết
Ngưỡng velocity, cách gom cụm cụ thể, giao diện chi tiết, tên chính xác của khoá kv, giới hạn người/lượt.

## Kiểm thử
- Unit: tính velocity/daily từ danh sách tin có ngày giả; gom cụm; chống báo trùng; kiểm secret cron/webhook.
- Webhook giả lập `/start <token>` → lưu đúng chat_id; token hết hạn/sai bị từ chối.
- Chạy thật 1 lượt cron trên local với bot thử, xác nhận tin đến Telegram và trang /trends hiển thị.
