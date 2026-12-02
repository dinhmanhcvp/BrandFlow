"""GeminiStructured gọi SDK google-generativeai ở chế độ JSON rồi tự kiểm bằng pydantic (langchain-google-genai 1.x không đổi được schema lồng của pydantic v2)."""
import json

import pytest

pytest.importorskip("google.generativeai")
import google.generativeai as genai  # noqa: E402

from app.agents.landing.llm import GeminiStructured  # noqa: E402
from app.agents.landing.pipeline import BriefDraft  # noqa: E402
from tests.test_landing_pipeline import BRIEF_OK  # noqa: E402


class FakeModel:
  def __init__(self, replies):
    self.replies, self.prompts = list(replies), []

  def generate_content(self, contents, **kw):
    self.prompts.append(contents)
    return type("R", (), {"text": self.replies.pop(0)})()


@pytest.fixture
def fake(monkeypatch):
  made = {}

  def model(name, system_instruction=None, generation_config=None):
    made.update(name=name, system=system_instruction, config=generation_config)
    return made["model"]
  monkeypatch.setenv("GEMINI_API_KEY", "test")
  monkeypatch.setattr(genai, "configure", lambda **kw: None)
  monkeypatch.setattr(genai, "GenerativeModel", model)
  return made


def test_nested_schema_round_trips_as_json(fake):
  fake["model"] = FakeModel([BRIEF_OK.model_dump_json()])
  out = GeminiStructured().call("hệ thống", "đầu vào", BriefDraft)
  assert out == BRIEF_OK
  assert fake["config"]["response_mime_type"] == "application/json"
  assert '"decisions"' in fake["system"] and "hệ thống" in fake["system"]  # schema JSON nằm trong chỉ dẫn


def test_retries_once_with_the_validation_error(fake):
  fake["model"] = m = FakeModel(["{không phải json", BRIEF_OK.model_dump_json()])
  assert GeminiStructured().call("s", "u", BriefDraft) == BRIEF_OK
  assert len(m.prompts) == 2 and "u" in m.prompts[1] and "JSON" in m.prompts[1]


def test_gives_up_after_two_bad_answers(fake):
  fake["model"] = FakeModel([json.dumps({"x": 1}), json.dumps({"y": 2})])
  with pytest.raises(ValueError):
    GeminiStructured().call("s", "u", BriefDraft)
