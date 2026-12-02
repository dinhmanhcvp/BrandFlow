"""Máy chủ tĩnh cục bộ để kiểm tra trang: / → trang chính, /files/x → <root>/x (cách trang dùng ảnh).

Chạy:  python serve.py <thư mục> [port=8765] [--index landing.html]
"""
import argparse
import http.server
import os


def make_handler(root, index):
  class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
      path = path.split("?", 1)[0]
      name = index if path in ("/", "") else os.path.basename(path)
      return os.path.join(root, name)

    def log_message(self, *a):
      pass
  return H


if __name__ == "__main__":
  ap = argparse.ArgumentParser()
  ap.add_argument("root")
  ap.add_argument("port", nargs="?", type=int, default=8765)
  ap.add_argument("--index", default="landing.html")
  a = ap.parse_args()
  print(f"http://127.0.0.1:{a.port}/  <-  {os.path.join(a.root, a.index)}", flush=True)
  http.server.ThreadingHTTPServer(("127.0.0.1", a.port), make_handler(a.root, a.index)).serve_forever()
