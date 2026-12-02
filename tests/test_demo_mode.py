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
