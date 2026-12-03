"""API /api/v1/landing với FakeLLM, gồm luồng SSE khi trợ lý lỗi giữa chừng."""
import json

import pytest

pytest.importorskip("fastapi")
pytest.importorskip("jwt")
from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.agents.landing.fixtures import BNM_CHAPTERS, BNM_DNA, BNM_SYSTEM  # noqa: E402
from app.agents.landing.library import load_library  # noqa: E402
from app.agents.landing.llm import FakeLLM  # noqa: E402
from app.agents.landing.pipeline import BriefDraft, ChapterDraft, LandingPipeline, SystemDraft  # noqa: E402
from app.api.landing_routes import get_pipeline, landing_user, router  # noqa: E402
from tests.fixtures.landing_bnm import BNM_BRIEF, BNM_DECISIONS  # noqa: E402
from tests.test_landing_pipeline import BRIEF_OK, CH1, CH2, DIR_TWO, SYS_OK  # noqa: E402

BUILD_BODY = {"brief": BNM_BRIEF.model_dump(), "decisions": BNM_DECISIONS.model_dump(), "direction": DIR_TWO.model_dump(), "image_slots": []}
ASSEMBLE_BODY = {"brief": BNM_BRIEF.model_dump(), "system": BNM_SYSTEM.model_dump(), "chapters": [c.model_dump() for c in BNM_CHAPTERS[:2]]}


def make_client(answers, auth=True):
  app = FastAPI()
  app.include_router(router)
  if auth:
    app.dependency_overrides[landing_user] = lambda: "u1"
  app.dependency_overrides[get_pipeline] = lambda: LandingPipeline(FakeLLM(answers), load_library())
  return TestClient(app)


def events(text):
  return [json.loads(line[6:]) for line in text.split("\n") if line.startswith("data: ")]


@pytest.fixture
def client():
  return make_client({BriefDraft: [BRIEF_OK], SystemDraft: [SYS_OK], ChapterDraft: [CH1, CH2]})


def test_brief_requires_auth():
  assert make_client({}, auth=False).post("/api/v1/landing/brief", json={"dna": {}}).status_code in (401, 403)


def test_brief_accepts_demo_login_tokens():
  # tài khoản demo ở trang đăng nhập lưu token mock_* (không phải JWT); onboarding nhận chúng nên landing cũng phải nhận
  c = make_client({BriefDraft: [BRIEF_OK]}, auth=False)
  for tok in ("mock_admin_token", "mock_bepnhamoc_token"):
    assert c.post("/api/v1/landing/brief", json={"dna": BNM_DNA}, headers={"Authorization": f"Bearer {tok}"}).status_code == 200, tok
    c = make_client({BriefDraft: [BRIEF_OK]}, auth=False)


@pytest.mark.parametrize("tok", ["not-a-jwt", "mock_<script>", "mock_" + "a" * 80])
def test_brief_rejects_other_bad_tokens(tok):
  r = make_client({}, auth=False).post("/api/v1/landing/brief", json={"dna": {}}, headers={"Authorization": f"Bearer {tok}"})
  assert r.status_code == 401


def test_brief_returns_brief_and_decisions(client):
  r = client.post("/api/v1/landing/brief", json={"dna": BNM_DNA})
  assert r.status_code == 200 and r.json()["brief"]["brand_name"] == "Bếp Nhà Mộc" and len(r.json()["decisions"]["decisions"]) >= 5
  assert r.json()["genome"]["grid"] == "editorial"


def test_build_accepts_genome(client):
  from tests.fixtures.landing_bnm import BNM_GENOME
  ev = events(client.post("/api/v1/landing/build", json={**BUILD_BODY, "genome": BNM_GENOME.model_dump()}).text)
  st = next(e for e in ev if e["type"] == "stage" and e["stage"] == 4 and e["status"] != "start")
  assert st["data"]["system"]["genome"]["culture"] == "paper"


def test_brief_llm_failure_is_502_with_plain_message():
  r = make_client({BriefDraft: [TimeoutError("deadline")]}).post("/api/v1/landing/brief", json={"dna": BNM_DNA})
  assert r.status_code == 502 and "thử lại" in r.json()["detail"] and "deadline" not in r.text


def test_build_stream_parses_into_events(client):
  r = client.post("/api/v1/landing/build", json=BUILD_BODY)
  assert r.headers["content-type"].startswith("text/event-stream") and r.headers["x-accel-buffering"] == "no"
  ev = events(r.text)
  assert ev[0]["type"] == "stage" and ev[-1]["type"] == "done" and sum(e["type"] == "layer" for e in ev) == 10


def test_build_stream_emits_error_event_on_llm_failure():
  # lỗi ở bước hệ thống thiết kế vẫn dừng bản dựng; lỗi ở một chương thì dùng chữ tạm (test_landing_pipeline)
  c = make_client({SystemDraft: [RuntimeError("Gemini hết giờ")]})
  ev = events(c.post("/api/v1/landing/build", json=BUILD_BODY).text)
  assert ev[-1]["type"] == "error" and ev[-1]["title"] and any(e["type"] == "stage" for e in ev[:-1])


def test_chapter_unknown_id_is_404(client):
  body = {"brief": BNM_BRIEF.model_dump(), "system": BNM_SYSTEM.model_dump(), "direction": DIR_TWO.model_dump(), "chapter_id": "99", "issues": []}
  assert client.post("/api/v1/landing/chapter", json=body).status_code == 404


def test_assemble_returns_html(client):
  r = client.post("/api/v1/landing/assemble", json=ASSEMBLE_BODY)
  assert r.status_code == 200 and "<html" in r.json()["html"] and r.json()["html"].count("data-chapter=") == 2
