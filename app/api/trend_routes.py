"""Trend Radar API: xem trend của Brand DNA mới nhất, quét ngay, kết nối Telegram, webhook bot và cron theo lịch.
Tài khoản demo (mock_*) — và mọi người chưa có Brand DNA khi TREND_DEMO=1 — nhận trend_demo.replay() theo giờ thật."""
import hmac
import os
import re
import time

from fastapi import APIRouter, BackgroundTasks, Body, Depends, Header, HTTPException

from app.api.auth_routes import get_current_user, oauth2_scheme
from app.services import trend_alerts, trend_demo

router = APIRouter(prefix="/api/trends", tags=["Trend Radar"])
_SCAN_COOLDOWN = 5 * 60
# shortcut: giới hạn quét trong bộ nhớ tiến trình (1 instance Render); nhiều instance → chuyển sang PersistentStore
_last_scan: dict[str, float] = {}
DEMO_TOKEN = re.compile(r"mock_[a-z0-9_]{1,40}")  # tài khoản demo ở trang đăng nhập, giống landing_routes


def trend_user(token: str | None = Depends(oauth2_scheme)) -> str:
  if token and DEMO_TOKEN.fullmatch(token):
    return token
  return get_current_user(token)


def _is_demo(user_id: str) -> bool:
  return user_id.startswith("mock_")


def _check_secret(env_name: str, given: str | None) -> None:
  expected = os.environ.get(env_name)
  if not expected:
    raise HTTPException(503, f"Chưa cấu hình {env_name}")
  if not hmac.compare_digest(expected.encode(), (given or "").encode()):
    raise HTTPException(403, "Sai khoá")


def _snapshot(user_id: str, force: bool = False) -> dict:
  if _is_demo(user_id):
    return trend_demo.replay()
  dna = trend_alerts.latest_dna(user_id)
  if dna:
    return trend_alerts.scan_for(dna, force=force)
  if os.environ.get("TREND_DEMO") == "1":
    return trend_demo.replay()
  raise HTTPException(404, "Chưa có Brand DNA. Hoàn thành onboarding để bắt đầu theo dõi trend.")


@router.get("")
def get_trends(user_id: str = Depends(trend_user)):
  return _snapshot(user_id)


@router.post("/scan")
def scan_now(user_id: str = Depends(trend_user)):
  wait = _SCAN_COOLDOWN - (time.time() - _last_scan.get(user_id, 0))
  if wait > 0:
    raise HTTPException(429, f"Vừa quét xong, thử lại sau {int(wait // 60) + 1} phút.")
  snap = _snapshot(user_id, force=True)
  _last_scan[user_id] = time.time()
  return snap


@router.get("/telegram")
def telegram_status(user_id: str = Depends(trend_user)):
  if _is_demo(user_id):
    return {"enabled": True, "linked": True, "bot": os.environ.get("TELEGRAM_BOT_USERNAME", "brandflow_radar_bot")}
  return trend_alerts.link_status(user_id)


@router.post("/telegram/link")
def telegram_link(user_id: str = Depends(trend_user)):
  if not trend_alerts.enabled():
    raise HTTPException(503, "Chưa cấu hình bot Telegram trên máy chủ.")
  return {"url": trend_alerts.link_url(user_id)}


@router.delete("/telegram")
def telegram_unlink(user_id: str = Depends(trend_user)):
  if not _is_demo(user_id):
    trend_alerts.unlink(user_id)
  return {"linked": False}


@router.post("/telegram/webhook")
def telegram_webhook(update: dict = Body(...), x_telegram_bot_api_secret_token: str | None = Header(None)):
  _check_secret("TELEGRAM_WEBHOOK_SECRET", x_telegram_bot_api_secret_token)
  trend_alerts.handle_update(update)  # hàm sync → FastAPI chạy trong threadpool, không chặn event loop khi gửi tin
  return {"ok": True}


@router.post("/cron", status_code=202)
def cron(background: BackgroundTasks, x_cron_secret: str | None = Header(None)):
  _check_secret("TREND_CRON_SECRET", x_cron_secret)
  background.add_task(trend_alerts.run_cron)  # một lượt có thể > 1 phút (Apify) → trả 202 ngay
  return {"queued": True}
