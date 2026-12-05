"""Mọi đường trích xuất ở chế độ demo trả cùng một hồ sơ Bếp Nhà Mộc, đúng số liệu docs/BepNhaMoc_BrandFlow.docx."""
import json

from app.agents.intake.bnm_profile import BNM_BRAND_DNA, bnm_intake
from app.agents.intake.intake_agent import extract_document_summary
from app.services.memory_rag import extract_unified_dna

OLD_STORY = ("1.2 tỷ", "hữu cơ", "chữa lành", "quán nhậu", "VietGAP", "gia truyền")


def test_intake_mock_is_the_shared_profile():
  got = extract_document_summary("Hồ sơ Bếp Nhà Mộc " * 10)
  assert got == bnm_intake()
  assert "600–770 triệu" in got["expert_business_analysis"]["financial_health"]


def test_unified_dna_mock_uses_profile_and_no_old_story():
  r = extract_unified_dna({}, "Bếp Nhà Mộc", "t")
  assert r["data"]["brand_name"] == "Bếp Nhà Mộc" and r["data"]["color_palette"] == BNM_BRAND_DNA["color_palette"]
  text = json.dumps(r, ensure_ascii=False).lower()
  assert not [w for w in OLD_STORY if w.lower() in text]
