"""Bao bì Studio: trợ lý đọc Brand DNA (DnaBrief của Landing Studio) và đề xuất ba phương án hộp quà giấy cứng.
Mỗi phương án là chữ trên nhãn + năm màu; frontend vẽ tranh in lên hộp 3D (boxArt.ts), xuất file in và ảnh mockup."""
import json
import re

from pydantic import BaseModel, Field

from app.agents.landing.gates import contrast_ratio
from app.agents.landing.schemas import DnaBrief

HEX = re.compile(r"#[0-9A-Fa-f]{6}")
# độ dài tối đa theo chỗ trên nhãn 4096×720 (đo bằng chữ Noto Serif); quá thì tràn khung ép kim
LIMITS = {"grade_name": 12, "header": 44, "brand": 22, "batch": 18, "tier": 14, "weight": 8, "back": 64, "care": 64, "ring": 70, "idea": 160, "name": 32}


class PackColors(BaseModel):
  lacquer: str = Field(description="màu thân hộp, đậm")
  lacquer2: str = Field(description="màu nền sáng mặt trước, cùng tông với thân, chuyển dần từ màu thân")
  paper: str = Field(description="màu đai hoa văn, ánh vàng")
  ink: str = Field(description="màu chữ nhỏ, đọc rõ trên nền sáng mặt trước")
  seal: str = Field(description="màu ép kim cho tên thương hiệu và băng rôn, nổi trên nền sáng")


class PackConcept(BaseModel):
  id: str
  name: str = Field(description="tên phương án")
  idea: str = Field(description="một câu: vì sao phương án này hợp thương hiệu, dẫn từ DNA")
  grade_name: str = Field(description="tên sản phẩm trên băng rôn mặt trước")
  tier: str
  weight: str
  header: str = Field(description="dòng nhỏ cuối mặt trước, ba ý cách nhau bằng ' · ', ý giữa là tên vùng")
  brand: str
  seal: list[str] = Field(description="đúng 2 chữ ngắn trên huy hiệu")
  batch: str = Field(description="lứa / mẻ / năm; không biết thì để trống")
  side: list[str] = Field(description="4 chữ xếp dọc ở mặt hông")
  rows: list[list[str]] = Field(description="4 cặp [nhãn, giá trị] cho ô lý lịch sản phẩm")
  back: str
  care: str
  ring: str = Field(description="dòng chữ ở cạnh trên hộp, kết thúc bằng ' · '")
  colors: PackColors


class PackConcepts(BaseModel):
  concepts: list[PackConcept]


SYSTEM = """Bạn là giám đốc thiết kế bao bì cho doanh nghiệp nhỏ Việt Nam. Từ Brand DNA, đề xuất đúng 3 phương án hộp quà giấy cứng
(thân đậm, mặt trước nền sáng có tranh đồi chè, đai vàng hoa văn, huy hiệu tròn, tên thương hiệu ép kim). Ba phương án phải khác nhau rõ về cảm giác và bảng màu, cùng bám DNA.
Luật: chỉ dùng sự thật có trong DNA (tên, vùng, quy trình, sản phẩm). Không bịa ngày, số liệu, chứng nhận, giải thưởng, tên người.
Ô lý lịch không có dữ liệu thì ghi giá trị "chờ bổ sung". Màu là mã hex 6 chữ số; chữ nhỏ phải đọc rõ trên nền sáng mặt trước (tương phản từ 4.5:1)."""


def check(c: PackConcepts) -> list[str]:
  errs = [] if len(c.concepts) == 3 else [f"cần đúng 3 phương án, đang có {len(c.concepts)}"]
  for p in c.concepts:
    for k, mx in LIMITS.items():
      if len(getattr(p, k)) > mx:
        errs.append(f"{p.id}: {k} dài {len(getattr(p, k))} ký tự, tối đa {mx}")
    if len(p.seal) != 2 or any(len(w) > 5 for w in p.seal):
      errs.append(f"{p.id}: huy hiệu cần đúng 2 chữ, mỗi chữ tối đa 5 ký tự")
    if len(p.side) != 4 or any(len(w) > 6 for w in p.side):
      errs.append(f"{p.id}: chữ mặt hông cần đúng 4 từ, mỗi từ tối đa 6 ký tự")
    if len(p.rows) != 4 or any(len(r) != 2 or len(r[0]) > 12 or len(r[1]) > 24 for r in p.rows):
      errs.append(f"{p.id}: ô lý lịch cần 4 cặp [nhãn ≤12, giá trị ≤24]")
    cols = p.colors.model_dump()
    bad = [k for k, v in cols.items() if not HEX.fullmatch(v)]
    if bad:
      errs.append(f"{p.id}: màu không phải hex 6 chữ số: {', '.join(bad)}")
    elif contrast_ratio(cols["ink"], cols["lacquer2"]) < 4.5:
      errs.append(f"{p.id}: chữ nhỏ {cols['ink']} trên nền {cols['lacquer2']} tương phản {contrast_ratio(cols['ink'], cols['lacquer2']):.1f}:1, cần từ 4.5:1")
  return errs


def concepts(llm, brief: DnaBrief) -> tuple[PackConcepts, list[str]]:
  """Gọi một lần; chưa qua cổng thì gọi lại một lần kèm lỗi (cùng cách Landing Studio). Trả (kết quả, lỗi còn lại)."""
  user = f"Brand DNA:\n{json.dumps(brief.model_dump(), ensure_ascii=False, indent=1)}\n\nViết tiếng Việt có dấu, theo giọng: {brief.tone or 'gần gũi, rõ ràng'}."
  out = llm.call(SYSTEM, user, PackConcepts)
  errs = check(out)
  if errs:
    out = llm.call(SYSTEM, user + "\n\nLần trước chưa đạt cổng kiểm tra. Sửa đúng các lỗi sau:\n- " + "\n- ".join(errs), PackConcepts)
    errs = check(out)
  return out, errs
