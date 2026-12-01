"""Dữ liệu mẫu dùng chung cho các test Landing Studio."""

# DNA mẫu của Bếp Nhà Mộc, đúng hình dạng mà frontend gửi lên (các nguồn trong useFormStore)
BNM_DNA = {
  "brandDNA": {
    "brand_name": "Bếp Nhà Mộc",
    "positioning": "Mindful Dining, ẩm thực chữa lành",
    "core_usps": ["Công thức gia truyền ba đời", "Rau củ hữu cơ chuẩn VietGAP", "Gian nhà gỗ cổ giữa phố"],
    "tone_of_voice": "Gần gũi, ân cần, chất thơ",
    "brand_archetype": "Caregiver + Innocent",
    "color_palette": ["#4A5D23", "#8B4513", "#F5DEB3"],
    "strict_rules": ["Không dùng từ khoa trương"],
  },
  "intakeAnalysis": {
    "industry": "F&B",
    "target_audience": "Dân văn phòng 28–45 tuổi ở Hà Nội, muốn bữa cơm nhà thong thả",
    "visual_brand_dna": {
      "primary_colors": ["#4A5D23", "#8B4513"],
      "typography_style": "Classic Serif + Minimalist Sans",
      "visual_archetype": "Mộc mạc, hoài niệm",
      "moodboard_keywords": ["mộc mạc", "hoài niệm", "chậm", "ấm"],
    },
  },
}

# --- Task 4: brief và hai bộ hệ thống thiết kế (bộ lạnh để bắt màu viết cứng) ---
from app.agents.landing.dna import normalize_dna  # noqa: E402
from app.agents.landing.schemas import ColorRole, DesignSystem, FontPick  # noqa: E402

BRIEF = normalize_dna(BNM_DNA)

DS_BNM = DesignSystem(
  fonts=[FontPick(role="display", family="Brygada 1918"), FontPick(role="text", family="Phudu"), FontPick(role="hand", family="Dancing Script")],
  colors=[
    ColorRole(name="Giấy dó", hex="#F2EADC", role="background", share=60),
    ColorRole(name="Mực", hex="#1E160E", role="ink", share=20),
    ColorRole(name="Lá chuối", hex="#4A5D23", role="accent", share=10),
    ColorRole(name="Trầm", hex="#8B4513", role="secondary", share=6),
    ColorRole(name="Lúa mì", hex="#F5DEB3", role="highlight", share=4),
  ],
  motion="slow",
  cta={"primary": "Giữ cho tôi một chỗ", "nav": "Giữ chỗ", "submit": "Ghi tên vào sổ"},
  materials={"01": "leaf-shadow", "02": "film-rails", "03": "botanical", "04": "paper", "05": "roof-eave", "06": "linen", "07": "straw-mat", "08": "limewash", "09": "dusk-leaves"},
)
DS = DS_BNM

DS_COOL = DesignSystem(
  fonts=[FontPick(role="display", family="Fraunces"), FontPick(role="text", family="Be Vietnam Pro")],
  colors=[
    ColorRole(name="Đêm", hex="#0E1A24", role="background", share=60),
    ColorRole(name="Sương", hex="#E6EEF2", role="ink", share=20),
    ColorRole(name="Ngọc", hex="#2FA4A0", role="accent", share=10),
    ColorRole(name="Thép", hex="#5B7083", role="secondary", share=6),
    ColorRole(name="Chanh", hex="#D7F25C", role="highlight", share=4),
  ],
  motion="lively",
  cta={"primary": "Đặt lịch tư vấn"},
  materials={"01": "plain-grain", "02": "soft-light"},
)
