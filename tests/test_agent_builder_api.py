"""/api/v1/agents: trợ lý tự tạo thuộc về người tạo; không đăng nhập thì không xem, không tạo, không chat được."""
import pytest

pytest.importorskip("fastapi")
from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine  # noqa: E402
from sqlalchemy.orm import sessionmaker  # noqa: E402

from app.api import agent_builder_routes  # noqa: E402
from app.core.database import Base, get_db  # noqa: E402

AGENT = {"name": "Trợ lý giá", "role": "Định giá", "system_prompt": "Bí mật: biên lợi nhuận 32%", "capabilities": ["data_analysis"]}


@pytest.fixture
def client(tmp_path):
  import app.models.models  # noqa: F401 — đăng ký bảng
  engine = create_engine(f"sqlite:///{tmp_path / 'a.db'}", connect_args={"check_same_thread": False})
  Base.metadata.create_all(bind=engine)
  S = sessionmaker(bind=engine, autoflush=False, autocommit=False)
  app = FastAPI()
  app.include_router(agent_builder_routes.router, prefix="/api/v1/agents")

  def _db():
    db = S()
    try:
      yield db
    finally:
      db.close()
  app.dependency_overrides[get_db] = _db
  return TestClient(app)


A = {"Authorization": "Bearer guest_owner_a"}
B = {"Authorization": "Bearer guest_owner_b"}


def test_requires_login(client):
  assert client.get("/api/v1/agents/").status_code == 401
  assert client.post("/api/v1/agents/", json=AGENT).status_code == 401


def test_each_owner_sees_only_their_agents(client):
  made = client.post("/api/v1/agents/", json=AGENT, headers=A)
  assert made.status_code == 200, made.text
  assert [a["name"] for a in client.get("/api/v1/agents/", headers=A).json()] == ["Trợ lý giá"]
  assert client.get("/api/v1/agents/", headers=B).json() == []  # B không thấy prompt bí mật của A


def test_cannot_chat_with_someone_elses_agent(client):
  agent_id = client.post("/api/v1/agents/", json=AGENT, headers=A).json()["id"]
  assert client.post(f"/api/v1/agents/{agent_id}/chat", json={"message": "giá vốn?"}, headers=B).status_code == 404
