"""Tài khoản demo ở trang đăng nhập dùng token mock_* (không phải JWT). Chỉ họ mới nhận dữ liệu soạn sẵn."""


def is_demo_user(user_id: str | None) -> bool:
  return bool(user_id) and user_id.startswith("mock_")
