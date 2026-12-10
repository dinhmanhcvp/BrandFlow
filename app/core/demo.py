"""Tài khoản demo ở trang đăng nhập dùng token mock_* (không phải JWT). Chỉ họ mới nhận dữ liệu soạn sẵn."""


def is_demo_user(user_id: str | None) -> bool:
  return bool(user_id) and user_id.startswith("mock_")


# Token cố định của hai tài khoản demo ở trang đăng nhập. Backend coi mỗi token là một tenant riêng
# (như token khách guest_*): không phải JWT, không có quyền admin ở backend.
DEMO_TOKENS = frozenset({"mock_admin_token", "mock_bepnhamoc_token", "mock_chedoinang_token"})
