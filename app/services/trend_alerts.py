"""
Trend Radar: quét trend theo lịch cho người dùng đã kết nối Telegram và đẩy cảnh báo.
🔴 khủng hoảng (tin tiêu cực về chính brand) · 🟡 chủ đề đang lên · 🟢 bản tin sáng (lượt cron đầu sau 8h giờ VN).
Liên kết: trang /trends tạo link t.me/<bot>?start=<token> (1 lần, 15 phút) → webhook nhận /start lưu chat_id.
"""
import json
import logging
import os
import secrets
import time
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

from app.core.persistent_store import PersistentStore

logger = logging.getLogger(__name__)
# shortcut: mọi liên kết trong 1 bản ghi kv "all" (cập nhật có khoá), đủ cho vài trăm người; nhiều hơn → bảng riêng
_links = PersistentStore("telegram_links")
_tokens = PersistentStore("telegram_link_tokens")
_TOKEN_TTL = 15 * 60
_SENT_TTL = 7 * 86400
_MAX_PER_RUN = 10
_DIGEST_HOUR = 8
_VN = timezone(timedelta(hours=7))
_LEVELS = {"crisis": "🔴 KHỦNG HOẢNG", "rising": "🟡 ĐANG LÊN"}


def enabled() -> bool:
  return bool(os.environ.get("TELEGRAM_BOT_TOKEN") and os.environ.get("TELEGRAM_BOT_USERNAME"))


def _app_url() -> str:
  return os.environ.get("BRANDFLOW_APP_URL", "https://brand-flow-hust.vercel.app").rstrip("/")


def _post(method: str, body: dict) -> int:
  req = urllib.request.Request(f"https://api.telegram.org/bot{os.environ['TELEGRAM_BOT_TOKEN']}/{method}",
                               data=json.dumps(body).encode("utf-8"), headers={"Content-Type": "application/json"})
  with urllib.request.urlopen(req, timeout=10) as resp:
    return resp.status


def _all() -> dict:
  return _links.get("all") or {}


def _set_user(user_id: str, fn) -> None:
  """Sửa bản ghi của 1 người nếu vẫn còn liên kết (có thể vừa bị huỷ do chặn bot)."""
  def mutate(links):
    if user_id in links:
      fn(links[user_id])
  _links.update("all", mutate, default=dict)


def _unlink_chat(chat_id) -> None:
  _links.update("all", lambda links: {u: v for u, v in links.items() if v.get("chat_id") != chat_id}, default=dict)


def send(chat_id, text: str) -> bool:
  """Gửi tin thường (không parse_mode → không phải escape). 403 = người dùng chặn bot → huỷ liên kết."""
  if not enabled():
    return False
  try:
    _post("sendMessage", {"chat_id": chat_id, "text": text, "disable_web_page_preview": True})
    return True
  except urllib.error.HTTPError as e:
    if e.code == 403:
      _unlink_chat(chat_id)
    logger.warning(f"[TrendAlerts] Telegram {e.code} cho chat {chat_id}")
  except Exception as e:
    logger.warning(f"[TrendAlerts] Gửi Telegram lỗi: {e}")
  return False


# ── Liên kết ────────────────────────────────────────────────────────────────

def link_url(user_id: str) -> str:
  token = secrets.token_urlsafe(16)
  _tokens[token] = {"user_id": user_id, "exp": time.time() + _TOKEN_TTL}
  return f"https://t.me/{os.environ.get('TELEGRAM_BOT_USERNAME', '')}?start={token}"


def link_status(user_id: str) -> dict:
  return {"enabled": enabled(), "linked": user_id in _all(), "bot": os.environ.get("TELEGRAM_BOT_USERNAME", "")}


def unlink(user_id: str) -> None:
  _links.update("all", lambda links: links.pop(user_id, None) and None, default=dict)


def _claim(token: str) -> str | None:
  """Đổi token lấy user_id đúng 1 lần (đánh dấu đã dùng trong cùng transaction)."""
  got = {}
  def mutate(rec):
    if isinstance(rec, dict) and not rec.get("used") and rec.get("exp", 0) > time.time():
      got["user_id"] = rec["user_id"]
      rec["used"] = True
  _tokens.update(token, mutate)
  return got.get("user_id")


def handle_update(update: dict) -> None:
  msg = (update or {}).get("message") or {}
  chat_id = (msg.get("chat") or {}).get("id")
  text = str(msg.get("text") or "").strip()
  if chat_id is None:
    return
  if text.startswith("/start"):
    token = text[len("/start"):].strip()
    user_id = _claim(token) if token else None
    if not user_id:
      send(chat_id, "Link kết nối không hợp lệ hoặc đã hết hạn. Mở trang Trend trong BrandFlow và bấm 'Kết nối Telegram' lại.")
      return
    _links.update("all", lambda links: links.__setitem__(user_id, {"chat_id": chat_id, "sent": {}, "scan_ts": 0}), default=dict)
    send(chat_id, "✅ Đã kết nối BrandFlow Trend Radar. Bạn sẽ nhận cảnh báo khủng hoảng, trend đang lên và bản tin mỗi sáng. Gõ /stop để ngừng.")
  elif text == "/stop":
    _unlink_chat(chat_id)
    send(chat_id, "Đã ngừng nhận cảnh báo. Có thể kết nối lại từ trang Trend trong BrandFlow.")


# ── Chọn & định dạng cảnh báo ───────────────────────────────────────────────

def pick_alerts(snap: dict, sent: dict) -> list[tuple[str, dict]]:
  """Cảnh báo chưa gửi: mọi tin crisis, và signal đang lên. sent: {level: {topic: ts}}."""
  out = [("crisis", s) for s in snap.get("crisis", [])] + [("rising", s) for s in snap.get("signals", []) if s.get("rising")]
  return [(lv, s) for lv, s in out if s.get("topic") not in (sent.get(lv) or {})]


def format_alert(level: str, item: dict, subject: str) -> str:
  daily = item.get("daily") or []
  stats = f"{item.get('outlets', 1)} nguồn" + (f" · {daily[-1]} bài 24h qua" if daily else "")
  lines = [f"{_LEVELS[level]} · {subject}", item.get("title", ""), f"{item.get('source', '')} — {stats}"]
  if item.get("action_24h"):
    lines.append(f"👉 {item['action_24h']}")
  lines += [item.get("url", ""), f"Xem tất cả: {_app_url()}/trends"]
  return "\n".join(x for x in lines if x)


def format_digest(snap: dict, subject: str) -> str:
  top = sorted(snap.get("signals", []), key=lambda s: s.get("score", 0), reverse=True)[:5]
  if not top:
    return ""
  lines = [f"🟢 Bản tin trend sáng nay · {subject}"]
  lines += [f"{i}. {s.get('title', '')}" + (" (đang lên)" if s.get("rising") else "") for i, s in enumerate(top, 1)]
  lines.append(f"Chi tiết: {_app_url()}/trends")
  return "\n".join(lines)


# ── Quét theo lịch ──────────────────────────────────────────────────────────

def latest_dna(user_id: str) -> dict:
  from app.core.database import SessionLocal
  from app.models.models import BrandDNA

  db = SessionLocal()
  try:
    row = db.query(BrandDNA).filter(BrandDNA.user_id == user_id).order_by(BrandDNA.created_at.desc()).first()
    return dict(row.dna_data or {}) if row else {}
  finally:
    db.close()


def scan_for(dna: dict, force: bool = False) -> dict:
  from app.agents.planner.agents_core import _product_and_competitors
  from app.services import trend_listener

  product, competitors = _product_and_competitors(dna, None)
  context = " ".join([str(dna.get("target_audience") or ""), " ".join(map(str, dna.get("core_usps") or []))])
  return trend_listener.listen(str(dna.get("industry") or "General"), product, competitors,
                               context=context, force=force, pages=dna.get("competitor_pages"))


def watched_users() -> list[str]:
  """Người đã kết nối Telegram, lâu chưa quét nhất trước."""
  return [u for u, _ in sorted(_all().items(), key=lambda kv: kv[1].get("scan_ts", 0))]


def run_cron(now: datetime | None = None) -> dict:
  now = (now or datetime.now(_VN)).astimezone(_VN)
  today, ts = now.strftime("%Y-%m-%d"), now.timestamp()
  scanned = alerts = 0
  for user_id in watched_users()[:_MAX_PER_RUN]:
    scanned += 1
    _set_user(user_id, lambda rec: rec.__setitem__("scan_ts", ts))
    try:
      snap = scan_for(latest_dna(user_id))
    except Exception as e:
      logger.warning(f"[TrendAlerts] Quét {user_id} lỗi: {e}")
      continue
    rec = _all().get(user_id)
    if not rec:
      continue
    subject = snap.get("product") or snap.get("industry") or "thương hiệu của bạn"
    sent = {lv: {t: v for t, v in (topics or {}).items() if ts - v < _SENT_TTL} for lv, topics in (rec.get("sent") or {}).items()}
    for level, item in pick_alerts(snap, sent):
      if send(rec["chat_id"], format_alert(level, item, subject)):
        sent.setdefault(level, {})[item.get("topic")] = ts
        alerts += 1
    digest_day = rec.get("digest_day")
    if now.hour >= _DIGEST_HOUR and digest_day != today:
      text = format_digest(snap, subject)
      if not text or send(rec["chat_id"], text):
        digest_day = today
    _set_user(user_id, lambda r: r.update(sent=sent, digest_day=digest_day))
  return {"scanned": scanned, "alerts": alerts}
