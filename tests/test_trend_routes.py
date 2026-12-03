import pytest

pytest.importorskip("fastapi")
from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.api import trend_routes as tr  # noqa: E402


@pytest.fixture
def client(monkeypatch):
  app = FastAPI()
  app.include_router(tr.router)
  app.dependency_overrides[tr.trend_user] = lambda: "u1"
  monkeypatch.setattr(tr, "_last_scan", {})
  return TestClient(app)


def test_cron_and_webhook_need_secret(client, monkeypatch):
  monkeypatch.delenv("TREND_CRON_SECRET", raising=False)
  monkeypatch.delenv("TELEGRAM_WEBHOOK_SECRET", raising=False)
  assert client.post("/api/trends/cron").status_code == 503
  assert client.post("/api/trends/telegram/webhook", json={}).status_code == 503

  monkeypatch.setenv("TREND_CRON_SECRET", "s3cret")
  monkeypatch.setenv("TELEGRAM_WEBHOOK_SECRET", "w3bhook")
  ran, got = [], []
  monkeypatch.setattr(tr.trend_alerts, "run_cron", lambda: ran.append(1))
  monkeypatch.setattr(tr.trend_alerts, "handle_update", lambda u: got.append(u))
  assert client.post("/api/trends/cron", headers={"X-Cron-Secret": "sai"}).status_code == 403
  assert client.post("/api/trends/cron", headers={"X-Cron-Secret": "s3cret"}).status_code == 202 and ran == [1]
  assert client.post("/api/trends/telegram/webhook", json={"a": 1}, headers={"X-Telegram-Bot-Api-Secret-Token": "sai"}).status_code == 403
  assert client.post("/api/trends/telegram/webhook", json={"a": 1}, headers={"X-Telegram-Bot-Api-Secret-Token": "w3bhook"}).status_code == 200
  assert got == [{"a": 1}]


def test_get_without_dna_is_404(client, monkeypatch):
  monkeypatch.setattr(tr.trend_alerts, "latest_dna", lambda uid: {})
  r = client.get("/api/trends")
  assert r.status_code == 404 and "Brand DNA" in r.json()["detail"]


def test_scan_rate_limited(client, monkeypatch):
  monkeypatch.setattr(tr.trend_alerts, "latest_dna", lambda uid: {"brand_name": "X"})
  forced = []
  monkeypatch.setattr(tr.trend_alerts, "scan_for", lambda dna, force=False: forced.append(force) or {"signals": []})
  assert client.post("/api/trends/scan").status_code == 200
  assert client.post("/api/trends/scan").status_code == 429
  assert client.get("/api/trends").status_code == 200
  assert forced == [True, False]


def test_telegram_link_needs_bot(client, monkeypatch):
  monkeypatch.delenv("TELEGRAM_BOT_TOKEN", raising=False)
  assert client.post("/api/trends/telegram/link").status_code == 503
  monkeypatch.setenv("TELEGRAM_BOT_TOKEN", "1:a")
  monkeypatch.setenv("TELEGRAM_BOT_USERNAME", "bf_bot")
  monkeypatch.setattr(tr.trend_alerts, "link_url", lambda uid: f"https://t.me/bf_bot?start=tok-{uid}")
  assert client.post("/api/trends/telegram/link").json() == {"url": "https://t.me/bf_bot?start=tok-u1"}


def test_demo_account_gets_replay_and_linked_telegram(monkeypatch):
  app = FastAPI()
  app.include_router(tr.router)
  app.dependency_overrides[tr.trend_user] = lambda: "mock_demo"
  c = TestClient(app)
  monkeypatch.setattr(tr.trend_alerts, "latest_dna", lambda uid: (_ for _ in ()).throw(AssertionError("không đọc DB")))
  body = c.get("/api/trends").json()
  assert body["product"] == "Bếp Nhà Mộc" and "feed" in body and "alerts" in body
  assert c.get("/api/trends/telegram").json()["linked"] is True


def test_trend_demo_env_only_for_users_without_dna(client, monkeypatch):
  monkeypatch.setenv("TREND_DEMO", "1")
  monkeypatch.setattr(tr.trend_alerts, "latest_dna", lambda uid: {})
  assert client.get("/api/trends").json()["product"] == "Bếp Nhà Mộc"
  monkeypatch.setattr(tr.trend_alerts, "latest_dna", lambda uid: {"brand_name": "X"})
  monkeypatch.setattr(tr.trend_alerts, "scan_for", lambda dna, force=False: {"product": "X"})
  assert client.get("/api/trends").json() == {"product": "X"}
