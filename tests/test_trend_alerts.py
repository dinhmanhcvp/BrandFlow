import io
import json
import urllib.error
from datetime import datetime, timedelta, timezone

import pytest

from app.services import trend_alerts as ta

VN = timezone(timedelta(hours=7))


class FakeStore(dict):
  def update(self, key, mutate, default=None):
    cur = self.get(key, default() if default else None)
    res = mutate(cur)
    self[key] = cur if res is None else res
    return self[key]


@pytest.fixture
def env(monkeypatch):
  monkeypatch.setenv("TELEGRAM_BOT_TOKEN", "123:abc")
  monkeypatch.setenv("TELEGRAM_BOT_USERNAME", "brandflow_bot")
  monkeypatch.setattr(ta, "_links", FakeStore())
  monkeypatch.setattr(ta, "_tokens", FakeStore())
  sent = []
  monkeypatch.setattr(ta, "_post", lambda method, body: sent.append((method, body)) or 200)
  return sent


def _start(chat_id, text):
  return {"message": {"chat": {"id": chat_id}, "text": text}}


def test_link_flow_one_time_and_expiry(env, monkeypatch):
  url = ta.link_url("u1")
  token = url.split("start=")[1]
  assert url.startswith("https://t.me/brandflow_bot?start=")
  ta.handle_update(_start(42, f"/start {token}"))
  assert ta.link_status("u1")["linked"] is True and ta._links["all"]["u1"]["chat_id"] == 42

  ta.handle_update(_start(99, f"/start {token}"))  # dùng lại → từ chối
  assert ta._links["all"]["u1"]["chat_id"] == 42

  late = ta.link_url("u2").split("start=")[1]
  monkeypatch.setattr(ta.time, "time", lambda: 10**12)  # quá 15 phút
  ta.handle_update(_start(7, f"/start {late}"))
  ta.handle_update(_start(8, "/start sai-token"))
  assert "u2" not in ta._links["all"]


def test_stop_unlinks(env):
  ta.handle_update(_start(42, f"/start {ta.link_url('u1').split('start=')[1]}"))
  ta.handle_update(_start(42, "/stop"))
  assert ta.link_status("u1")["linked"] is False


def test_pick_alerts_skips_already_sent():
  snap = {"crisis": [{"topic": "c1"}], "signals": [{"topic": "r1", "rising": True}, {"topic": "x", "rising": False}]}
  assert [(lv, it["topic"]) for lv, it in ta.pick_alerts(snap, {})] == [("crisis", "c1"), ("rising", "r1")]
  assert ta.pick_alerts(snap, {"crisis": {"c1": 1}, "rising": {"r1": 1}}) == []


def test_send_403_unlinks(env, monkeypatch):
  ta._links["all"] = {"u1": {"chat_id": 42}}
  def blocked(method, body):
    raise urllib.error.HTTPError("u", 403, "Forbidden", {}, io.BytesIO(b""))
  monkeypatch.setattr(ta, "_post", blocked)
  assert ta.send(42, "hi") is False
  assert "u1" not in ta._links["all"]


def test_run_cron_alerts_once_digest_once_and_isolates_errors(env, monkeypatch):
  ta._links["all"] = {"bad": {"chat_id": 1, "scan_ts": 0}, "u1": {"chat_id": 2, "scan_ts": 5}}
  monkeypatch.setattr(ta, "latest_dna", lambda uid: {"brand_name": "Bếp Nhà Mộc"} if uid == "u1" else {})
  def scan(dna, force=False):
    if not dna:
      raise RuntimeError("DNA hỏng")
    return {"product": "Bếp Nhà Mộc", "crisis": [], "signals": [
      {"topic": "t", "title": "Cơm nhà lên ngôi", "rising": True, "score": 3, "outlets": 3, "daily": [0] * 6 + [4],
       "source": "vnexpress", "url": "http://x", "action_24h": "Đăng bài"}]}
  monkeypatch.setattr(ta, "scan_for", scan)

  out = ta.run_cron(datetime(2026, 12, 3, 9, 0, tzinfo=VN))
  texts = [b["text"] for _, b in env]
  assert out == {"scanned": 2, "alerts": 1}
  assert sum("ĐANG LÊN" in t for t in texts) == 1 and sum("Bản tin" in t for t in texts) == 1
  assert all(b["chat_id"] == 2 for _, b in env)

  env.clear()
  ta.run_cron(datetime(2026, 12, 3, 9, 30, tzinfo=VN))
  assert env == []  # không báo lại, bản tin đã gửi hôm nay


def test_no_digest_before_8am_and_max_users(env, monkeypatch):
  ta._links["all"] = {f"u{i}": {"chat_id": i, "scan_ts": i} for i in range(15)}
  monkeypatch.setattr(ta, "latest_dna", lambda uid: {"brand_name": "X"})
  monkeypatch.setattr(ta, "scan_for", lambda dna, force=False: {"product": "X", "crisis": [], "signals": []})
  out = ta.run_cron(datetime(2026, 12, 3, 7, 0, tzinfo=VN))
  assert out["scanned"] == 10 and env == []
  assert ta.watched_users()[0] == "u10"  # người đã quét bị đẩy xuống cuối


def test_disabled_without_bot_env(monkeypatch):
  monkeypatch.delenv("TELEGRAM_BOT_TOKEN", raising=False)
  assert ta.enabled() is False
  assert ta.send(1, "x") is False
