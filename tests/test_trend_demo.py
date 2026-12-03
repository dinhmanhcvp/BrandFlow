from datetime import datetime

from app.services.trend_demo import VN, replay


def at(h, m):
  return replay(datetime(2026, 12, 3, h, m, tzinfo=VN))


def test_full_day_matches_script():
  day = at(23, 0)
  assert day["totals"] == {"collected": 76, "duplicates": 5, "dropped": 7, "clustered": 57, "alerts": 9}
  assert len(day["scans"]) == 31 and day["next_scan"] is None and day["scanned_at"] == "2026-12-03 22:00"
  assert [(a["at"], a["level"]) for a in day["alerts"]][:3] == [("08:00", "digest"), ("08:30", "rising"), ("11:30", "crisis")]
  assert not any(f["status"]["kind"] == "pending" for f in day["feed"])
  assert sum(s["daily"][6] for s in day["signals"] + day["crisis"]) == 57
  assert at(5, 0)["totals"] == day["totals"]  # trước 06:00: trọn ngày


def test_follows_wall_clock():
  before, after = at(11, 29), at(11, 30)
  assert before["crisis"] == [] and len(after["crisis"]) == 1
  assert after["alerts"][-1]["level"] == "crisis" and "KHỦNG HOẢNG" in after["alerts"][-1]["text"]
  assert before["feed"][0]["status"] == {"kind": "pending"} and before["next_scan"] == "11:30"
  assert at(6, 5)["feed"] == [] and at(6, 5)["scans"] == []


def test_feed_statuses_explain_each_post():
  kinds = {f["status"]["kind"] for f in at(13, 0)["feed"]}
  assert kinds >= {"clustered", "duplicate", "dropped", "channel", "action"}
  clustered = next(f for f in at(13, 0)["feed"] if f["status"]["kind"] == "clustered")
  assert clustered["status"]["title"]  # tên chủ đề cho giao diện
