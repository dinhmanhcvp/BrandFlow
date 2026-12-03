# Trend Radar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Quét trend theo lịch, chấm điểm tăng tốc, cảnh báo Telegram theo từng người dùng, và trang `/trends`.

**Architecture:** Mở rộng `app/services/trend_listener.py` (velocity, gom cụm lỏng, phân loại crisis). Thêm `app/services/trend_alerts.py` (liên kết Telegram, chọn cảnh báo, gửi, lượt cron) và `app/api/trend_routes.py`. GitHub Actions gọi cron mỗi 30'. Trang Next.js đọc API.

**Tech Stack:** FastAPI, SQLAlchemy `PersistentStore` (kv), urllib, Telegram Bot API, Next.js (App Router), pytest.

**Spec:** `docs/superpowers/specs/2026-12-03-trend-radar-design.md`

## Global Constraints
- Không thêm dependency, không migration: chỉ `PersistentStore`.
- Env: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `TELEGRAM_WEBHOOK_SECRET`, `TREND_CRON_SECRET`. Thiếu → tính năng tắt êm, không crash.
- So khớp secret bằng `hmac.compare_digest`.
- Token liên kết hết hạn sau 15 phút, dùng một lần.
- Mỗi chủ đề báo tối đa 1 lần/mức/người, nhớ 7 ngày. Bản tin 🟢 lúc lượt cron đầu tiên sau 8h giờ VN, 1 lần/ngày.
- Cron: tối đa 10 người/lượt, ưu tiên lâu chưa quét nhất. YouTube và Facebook dùng lại tối đa 6h.
- `POST /api/trends/scan`: tối đa 1 lần/5 phút/người.
- Phase 2 planner: vẫn chỉ nhận tin `marketing`; các test cũ của `test_trend_listener.py` phải pass.

## Review Focus
1. Webhook nhận `/start` với token sai/hết hạn/đã dùng → từ chối, không liên kết. (Task 2 test)
2. Telegram trả 403 (người dùng chặn bot) → huỷ liên kết, lượt cron tiếp tục cho người khác. (Task 2 test)
3. Một người dùng lỗi khi quét (DNA hỏng, mạng) → không chặn người khác trong lượt cron. (Task 2 test)
4. Người dùng chưa có Brand DNA mở `/trends` → 404 rõ nghĩa, trang hướng sang onboarding. (Task 3 test)
5. Tin không có ngày → không làm velocity sai/crash (coi như cũ). (Task 1 test)

---

### Task 1: Velocity, gom cụm, phân loại crisis trong trend_listener

**Files:** Modify `app/services/trend_listener.py`; Test `tests/test_trend_listener.py`

**Interfaces — Produces:**
- `_rank(...)` mỗi nhóm thêm `daily: list[int]` (7 phần tử, cũ→mới, theo ngày tuổi), `velocity: float`, `rising: bool`; gom tiêu đề có Jaccard từ ≥ 0.5 vào cùng nhóm (giữ `topic` của nhóm đầu).
- `_marketable(items, product, context) -> list[dict]`: giữ cả mục marketing và crisis; mỗi mục có `use` ∈ {"marketing","crisis"} và `action_24h: str`. Mục thiếu `use` coi như marketing.
- Snapshot thêm `crisis: list[dict]` (tin khủng hoảng, có `is_new`). `signals` chỉ còn mục marketing.
- YouTube dùng lại `prev["social"]` nếu < 6h và cùng subject (`yt_ts`).

- [ ] Test `test_velocity_and_daily_from_dates`: 3 tin cùng chủ đề hôm nay + 1 tin 5 ngày trước → `daily[-1]==3`, `daily[1]==1`, `rising is True`, velocity > 1; tin `date=""` không crash, `daily` tổng vẫn đúng với các tin có ngày.
- [ ] Test `test_loose_grouping_merges_rewordings`: "Trà sữa giảm đường lên ngôi" và "Trà sữa giảm đường lên ngôi mạnh" → 1 nhóm, `outlets==2`.
- [ ] Test `test_crisis_split_from_signals`: `_marketable` giả trả 1 mục use=crisis → nằm trong `snap["crisis"]`, không trong `signals`, không có trong `to_prompt`.
- [ ] Chạy → FAIL. Cài đặt. Chạy cả file → PASS (kể cả 11 test cũ).
- [ ] Commit `feat(trends): score topic velocity and keep brand crisis signals`.

### Task 2: trend_alerts — liên kết Telegram, chọn & gửi cảnh báo, lượt cron

**Files:** Create `app/services/trend_alerts.py`; Test `tests/test_trend_alerts.py`

**Interfaces — Consumes:** `trend_listener.listen`, snapshot fields Task 1; `agents_core._product_and_competitors(dna, None)`; `BrandDNA` (latest per user).
**Produces:**
- `new_link_token(user_id) -> str`; `handle_update(update: dict) -> None` (`/start <token>`, `/stop`); `link_status(user_id) -> dict {linked: bool, bot: str}`; `unlink(user_id)`.
- `pick_alerts(snap, sent: dict[str, list[str]]) -> list[tuple[str, dict]]` — level "crisis" cho `snap["crisis"]`, "rising" cho signal `rising`, bỏ topic đã nằm trong `sent[level]`.
- `format_alert(level, item, subject) -> str`, `format_digest(snap) -> str` (top 5 theo score).
- `send(chat_id, text) -> bool` (False + huỷ liên kết khi 403).
- `run_cron(now=None) -> dict {scanned, alerts}`; `watched_users() -> list[str]`.
- Store: `PersistentStore("telegram_links")` key `"all"` → `{user_id: {chat_id, sent:{level:[topic...]}, sent_ts, digest_day, scan_ts}}`; `PersistentStore("telegram_link_tokens")` key=token → `{user_id, exp}`.

- [ ] Tests: token hợp lệ liên kết đúng chat; token sai/hết hạn/dùng lại bị từ chối; `/stop` huỷ; `pick_alerts` không báo lại; 403 → huỷ liên kết; `run_cron` một user lỗi vẫn quét user khác; digest chỉ 1 lần/ngày sau 8h; giới hạn 10 user/lượt.
- [ ] FAIL → cài đặt → PASS. Commit `feat(trends): telegram linking, alert selection and scheduled scan`.

### Task 3: trend_routes + đăng ký router

**Files:** Create `app/api/trend_routes.py`; Modify `main.py`; Test `tests/test_trend_routes.py`

**Endpoints** (prefix `/api/trends`): `GET ""` (snapshot DNA mới nhất; 404 "Chưa có Brand DNA…"), `POST /scan` (429 nếu < 5'), `GET /telegram`, `POST /telegram/link` → `{url}`, `DELETE /telegram`, `POST /telegram/webhook` (header `X-Telegram-Bot-Api-Secret-Token`), `POST /cron` (header `X-Cron-Secret`, chạy nền, 202).

- [ ] Tests: cron/webhook sai secret → 403, thiếu env → 503; GET không có DNA → 404; scan 2 lần liền → 429.
- [ ] FAIL → cài đặt → PASS. Commit `feat(trends): trend radar API`.

### Task 4: Trang /trends + Sidebar

**Files:** Create `frontend/src/app/trends/page.tsx`; Modify `frontend/src/components/Sidebar.tsx`.
Dùng `apiBase`/`authHeaders` từ `frontend/src/lib/landing/api.ts`. Nhóm Khủng hoảng → Đang lên → Còn lại; sparkline SVG từ `daily`; nút Quét ngay, Kết nối/Ngắt Telegram; 404 → link `/onboarding`.
- [ ] `npx tsc --noEmit` sạch; mở trang trên dev server, chụp màn hình. Commit `feat(trends): trend radar page`.

### Task 5: GitHub cron

**Files:** Create `.github/workflows/trend-cron.yml` — `*/30 * * * *` + `workflow_dispatch`, `curl -fsS -X POST -H "X-Cron-Secret: ${{ secrets.TREND_CRON_SECRET }}" .../api/trends/cron`.
- [ ] Commit `ci(trends): schedule trend scan every 30 minutes`.
