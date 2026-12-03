"""Dữ liệu demo soạn sẵn chỉ dành cho tài khoản demo (token mock_*); khách thật nhắc tới "Bếp Nhà Mộc" vẫn chạy pipeline thật."""
from pathlib import Path

from app.core.demo import is_demo_user


def test_only_demo_tokens_count_as_demo():
  assert is_demo_user("mock_bepnhamoc_token") and is_demo_user("mock_admin_token")
  for uid in (None, "", "guest_token_x", "3f2a9c1e-real-user", "bepnhamoc"):
    assert not is_demo_user(uid), uid


def test_every_canned_branch_checks_the_demo_account():
  # mỗi nhánh trả dữ liệu soạn sẵn theo từ khoá phải đi kèm is_demo_user(user_id)
  for f, marker in [("app/api/planning_routes.py", "secret_keywords"), ("app/api/planning_routes.py", 'plan_str.lower().replace(" ", "")'), ("app/api/onboarding_ingest_routes.py", "has_bep_nha_moc = True")]:
    src = Path(f).read_text("utf-8")
    i = src.index(marker)
    assert "is_demo_user(user_id)" in src[max(0, i - 300): i + 300], (f, marker)


def test_demo_tokens_pass_auth_as_their_own_tenant_without_admin():
  import pytest
  from fastapi import HTTPException
  from app.api.auth_routes import get_current_user, get_admin_user

  # trước đây token demo bị 401 ở mọi route cần đăng nhập (Content Lab, Thiết kế, Trợ lý…)
  assert get_current_user("mock_admin_token") == "mock_admin_token"
  assert get_current_user("mock_bepnhamoc_token") == "mock_bepnhamoc_token"
  for bad in ("mock_anything", "mock_admin_token2"):
    with pytest.raises(HTTPException):
      get_current_user(bad)

  class _Q:
    def filter(self, *_):
      return self
    def first(self):
      return None
  class _Db:
    def query(self, *_):
      return _Q()
  # token demo không mở được API quản trị của backend
  with pytest.raises(HTTPException) as e:
    get_admin_user("mock_admin_token", _Db())
  assert e.value.status_code == 403
