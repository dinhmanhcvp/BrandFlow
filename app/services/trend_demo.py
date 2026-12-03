"""
Radar Trend cho tài khoản demo: phát lại một ngày làm việc của Bếp Nhà Mộc (trend_demo_data.json) theo giờ thật VN.
Bài xuất hiện đúng giờ trong kịch bản; cứ 30 phút một lượt quét như cron (trend_alerts.run_cron):
lọc trùng → loại tin nhiễu → gom cụm → chấm tăng tốc → cảnh báo. Quy tắc "đang lên" và định dạng tin giống
trend_listener._rank / trend_alerts.format_alert. Không gọi mạng, không gửi Telegram.
Trước 06:00 và sau 22:00 trả trọn ngày (06:00–22:00).
"""
import json
import math
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote

from app.services import trend_alerts

VN = timezone(timedelta(hours=7))
DAY_START, DAY_END, SCAN_EVERY, DIGEST_AT = 6 * 60, 22 * 60, 30, 8 * 60
_FEED_LIMIT = 80


@lru_cache(maxsize=1)
def _data() -> dict:
  return json.loads((Path(__file__).with_name("trend_demo_data.json")).read_text(encoding="utf-8"))


def _min(t: str) -> int:
  h, m = t.split(":")
  return int(h) * 60 + int(m)


def _hhmm(m: int) -> str:
  return f"{m // 60:02d}:{m % 60:02d}"


def _search(q: str) -> str:
  return f"https://news.google.com/search?q={quote(q)}&hl=vi&gl=VN&ceid=VN:vi"


def _dated(items: list[dict], now: datetime) -> list[dict]:
  """Mục nền (các ngày trước): hours_ago → ngày tương đối so với now."""
  return [{**{k: v for k, v in it.items() if k != "hours_ago"}, "url": _search(it["title"]),
           "date": (now - timedelta(hours=it.get("hours_ago", 24))).isoformat()} for it in items]


def _live(item: dict, counts: dict, sources: dict) -> dict | None:
  hist = (item.get("daily") or [0] * 7)[:6]
  topic = item["topic"]
  today, hist_sum = counts.get(topic, 0), sum(hist)
  if not hist_sum and not today:
    return None
  srcs = sources.get(topic, [])
  outlets = len(srcs) + (1 if hist_sum else 0)  # +1: nguồn của các ngày trước
  velocity = round((today + 1) / (hist_sum / 6 + 1), 2)
  return {**item, "daily": hist + [today], "outlets": outlets, "velocity": velocity, "source": srcs[0] if srcs else item["source"],
          "is_new": not hist_sum, "rising": velocity >= 2 and today >= 2 and outlets >= 2}


def _score(s: dict) -> float:
  return 1.5 * math.log1p(s.get("outlets", 1)) + math.log2(max(1.0, s.get("velocity", 1))) + s["daily"][6] * 0.15


def _snapshot(base_crisis, base_signals, counts, sources) -> tuple[list, list]:
  crisis = [x for x in (_live(c, counts, sources) for c in base_crisis) if x and x["daily"][6] > 0]
  signals = sorted((x for x in (_live(s, counts, sources) for s in base_signals) if x), key=_score, reverse=True)
  return crisis, signals


def _digest(signals: list, subject: str) -> str:
  lines = [f"🟢 Bản tin trend sáng nay · {subject}"]
  lines += [f"{i}. {s['title']}" + (" (đang lên)" if s.get("rising") else "") for i, s in enumerate(signals[:5], 1)]
  lines.append(f"Chi tiết: {trend_alerts._app_url()}/trends")
  return "\n".join(lines)


def replay(now: datetime | None = None) -> dict:
  """Snapshot cùng hình dạng trend_listener.listen() + feed/scans/alerts/totals, tại giờ thật `now`."""
  now = (now or datetime.now(VN)).astimezone(VN)
  data = _data()
  minute = now.hour * 60 + now.minute
  until = minute if DAY_START <= minute < DAY_END else DAY_END
  day = now.replace(hour=0, minute=0, second=0, microsecond=0)
  at = lambda m: (day + timedelta(minutes=m)).isoformat()
  base_crisis, base_signals = _dated(data["crisis"], now), _dated(data["signals"], now)
  titles = {x["topic"]: x["title"] for x in base_crisis + base_signals}
  subject = data["product"]

  feed, scans, alerts, sent = [], [], [], set()
  counts, sources = {}, {}
  gtrends, social, facebook = list(data["google_trends"]), _dated(data["social"], now), _dated(data["facebook"], now)
  totals = {"collected": 0, "duplicates": 0, "dropped": 0, "clustered": 0, "alerts": 0}
  digest_sent = False
  script = [s for s in data["script"] if _min(s["t"]) <= until]
  cursor = 0

  def scan(m: int):
    nonlocal digest_sent
    log = {"no": len(scans) + 1, "at": _hhmm(m), "fresh": 0, "duplicates": 0, "dropped": 0, "touched": 0, "alerts": 0}
    touched = set()
    for f in feed:  # feed đang theo thứ tự cũ → mới
      if f["status"]["kind"] != "pending":
        continue
      log["fresh"] += 1
      src, text = f["src"], f["text"]
      if f.get("dupOf"):
        f["status"] = {"kind": "duplicate", "of": f["dupOf"]}
        log["duplicates"] += 1; totals["duplicates"] += 1
      elif f.get("drop"):
        f["status"] = {"kind": "dropped", "reason": f["drop"]}
        log["dropped"] += 1; totals["dropped"] += 1
      elif src == "youtube":
        social.insert(0, {"kind": "youtube", "title": text, "source": f["source"], "url": _search(text), "date": f["date"], "views": f.get("views", 0)})
        f["status"] = {"kind": "channel", "channel": "YouTube VN"}
      elif src == "fanpage":
        likes, comments, shares = f.get("engagement") or [0, 0, 0]
        facebook.insert(0, {"kind": "facebook", "title": text, "source": f["source"], "url": _search(text), "date": f["date"],
                            "likes": likes, "comments": comments, "shares": shares})
        f["status"] = {"kind": "channel", "channel": "Fanpage đối thủ"}
      elif src == "gtrends":
        gtrends.insert(0, text)
        f["status"] = {"kind": "channel", "channel": "Google Trends VN"}
      elif f.get("cluster"):
        c = f["cluster"]
        counts[c] = counts.get(c, 0) + 1
        sources.setdefault(c, [])
        if f["source"] not in sources[c]:
          sources[c].append(f["source"])
        touched.add(c)
        f["status"] = {"kind": "clustered", "cluster": c, "title": titles.get(c, c)}
        totals["clustered"] += 1
    log["touched"] = len(touched)
    crisis, signals = _snapshot(base_crisis, base_signals, counts, sources)

    def fire(level: str, text: str):
      alerts.append({"at": _hhmm(m), "level": level, "text": text})
      log["alerts"] += 1; totals["alerts"] += 1

    for level, items in (("crisis", crisis), ("rising", [s for s in signals if s["rising"]])):
      for it in items:
        if (level, it["topic"]) not in sent:
          sent.add((level, it["topic"]))
          fire(level, trend_alerts.format_alert(level, {**it, "url": ""}, subject))
    if not digest_sent and m >= DIGEST_AT:
      digest_sent = True
      fire("digest", _digest(signals, subject))
    scans.insert(0, log)

  m = DAY_START
  while True:
    next_scan = (m // SCAN_EVERY + 1) * SCAN_EVERY
    item_at = _min(script[cursor]["t"]) if cursor < len(script) else math.inf
    if item_at <= until and item_at <= next_scan:
      m = item_at
      it = script[cursor]; cursor += 1
      brand = it["src"] == "brand"
      feed.append({**it, "id": cursor, "at": it["t"], "date": at(m),
                   "status": {"kind": "action"} if brand else {"kind": "pending"}})
      if not brand:
        totals["collected"] += 1
    elif next_scan <= until:
      m = next_scan
      scan(m)
    else:
      break

  crisis, signals = _snapshot(base_crisis, base_signals, counts, sources)
  last = scans[0]["at"] if scans else None
  return {
    "product": subject, "industry": data["industry"], "competitors": data["competitors"],
    "scanned_at": f"{day:%Y-%m-%d} {last}" if last else None,
    "next_scan": _hhmm(min((until // SCAN_EVERY + 1) * SCAN_EVERY, DAY_END)) if until < DAY_END else None,
    "crisis": crisis, "signals": signals, "google_trends": gtrends, "social": social, "facebook": facebook,
    "feed": [{k: v for k, v in f.items() if k not in ("dupOf", "drop", "cluster", "engagement", "t")} for f in reversed(feed)][:_FEED_LIMIT],
    "scans": scans, "alerts": alerts, "totals": totals,
  }
