"""Pipeline 7 bước của Landing Studio: Gemini đưa ra quyết định, trang được ráp từ thư viện đã kiểm chứng."""
import json
import time
from collections.abc import Iterator
from typing import Literal

from pydantic import BaseModel, ConfigDict

from app.agents.landing.assembler import assemble, render_chapter, render_shell
from app.agents.landing.dna import normalize_dna
from app.agents.landing.gates import check_chapters, check_decisions, check_design_system, check_directions, check_genome, contrast_ratio
from app.agents.landing.genome import default_materials, derive_genome
from app.agents.landing.library import Library
from app.agents.landing.llm import StructuredLLM
from app.agents.landing.prompts import system_for
from app.agents.landing.schemas import (LAYERS, BuildEvent, ChapterSpec, ColorRole, Decision, DecisionMap, DesignSystem, Direction, DirectionSet,
                                        DnaBrief, FontPick, ImagePlan, ImageSlot, QaIssue, VisualGenome)

NO_TEXT = "no text, no letters, no logos, no watermark"
NEUTRAL = ("plain-grain", "soft-light")
FALLBACK_FONTS = {"display": "Brygada 1918", "text": "Be Vietnam Pro"}
MIN_EDGE = {"16:9": 1600, "4:5": 1200, "1:1": 1000, "1200x630": 1200}
_FONT_ROLE = {"display": "tiêu đề", "text": "nội dung", "hand": "viết tay"}
_COLOR_ROLE = {"background": "nền", "ink": "chữ", "accent": "nhấn", "secondary": "phụ", "highlight": "làm nổi"}
# cặp chữ mặc định theo gen type.pairing (display, text) — đều có trong danh mục đã kiểm dấu
PAIRING_FONTS = {"serif+sans": ("Brygada 1918", "Be Vietnam Pro"), "sans+sans": ("Space Grotesk", "Be Vietnam Pro"),
                 "serif+serif": ("Playfair Display", "Lora"), "display+sans": ("Fraunces", "Be Vietnam Pro")}
# loại font mà mỗi vai trong cặp nhận (display+sans: tiêu đề nhận cả serif dạng tiêu đề)
PAIRING_CATEGORIES = {"serif+sans": ({"serif"}, {"sans"}), "sans+sans": ({"sans"}, {"sans"}),
                      "serif+serif": ({"serif"}, {"serif"}), "display+sans": ({"display", "serif"}, {"sans"})}


# Gemini không nhận trường dict tự do trong structured output: trợ lý điền danh sách khoá/giá trị, pipeline đổi sang schema chuẩn
class KV(BaseModel):
  model_config = ConfigDict(coerce_numbers_to_str=True)  # Gemini hay trả số liệu (100, 03) dạng số
  key: str
  value: str


class BriefDraft(BaseModel):
  """Bước 2: quyết định thiết kế và gen thị giác trong cùng một lần gọi."""
  decisions: list[Decision]
  genome: VisualGenome


class SystemDraft(BaseModel):
  fonts: list[FontPick]
  colors: list[ColorRole]
  motion: Literal["slow", "calm", "lively"]
  cta: list[KV]
  materials: list[KV]  # id chương → tên chất liệu


class ChapterDraft(BaseModel):
  variant: str
  texts: list[KV]  # trường chữ → câu chữ


def _cut(text: str, n: int) -> str:
  """Cắt ở ranh giới từ, không để lại từ cụt."""
  if len(text) <= n:
    return text
  head = text[:n + 1].rsplit(" ", 1)[0] if " " in text[:n + 1] else text[:n]
  return head[:n].rstrip(" ,;:·—-")


class LandingPipeline:
  def __init__(self, llm: StructuredLLM, lib: Library):
    self.llm, self.lib = llm, lib

  # ── tiện ích ──
  def _user(self, b: DnaBrief, /, **parts) -> str:
    body = "\n\n".join(f"{k}:\n{json.dumps(v, ensure_ascii=False, indent=1) if not isinstance(v, str) else v}" for k, v in parts.items())
    return f"{body}\n\nViết tiếng Việt có dấu, câu ngắn, theo giọng: {b.tone or 'gần gũi, rõ ràng'}."

  def _gated(self, step: int, user: str, schema, gate):
    """Gọi một lần; chưa qua cổng thì gọi lại một lần kèm danh sách lỗi. Trả (kết quả, lỗi còn lại)."""
    system = system_for(step, self.lib)
    out = self.llm.call(system, user, schema)
    errs = gate(out)
    if errs:
      out = self.llm.call(system, user + "\n\nLần trước chưa đạt cổng kiểm tra. Sửa đúng các lỗi sau:\n- " + "\n- ".join(errs), schema)
      errs = gate(out)
    return out, errs

  # ── bước 1–2 ──
  def brief(self, dna: dict) -> tuple[DnaBrief, DecisionMap, VisualGenome]:
    b = normalize_dna(dna)  # không qua LLM: trường thiếu là thiếu, không bịa
    hint = derive_genome(b)
    user = self._user(b, brief=b.model_dump(), genome_hint=hint.model_dump(exclude={"basis"}),
                      genome_rule="Gen thị giác: mỗi gen một dòng basis, trích nguyên văn từ brief (source là tên trường). Gợi ý chỉ để tham khảo; chọn khác nếu DNA nói khác.")
    gate = lambda d: check_decisions(DecisionMap(decisions=d.decisions)) + check_genome(d.genome, b, self.lib)  # noqa: E731
    draft, _ = self._gated(2, user, BriefDraft, gate)
    # genome trích sai hai lần thì dùng bản suy diễn từ DNA (mọi gen vẫn có căn cứ thật)
    genome = draft.genome if not check_genome(draft.genome, b, self.lib) else hint
    return b, DecisionMap(decisions=draft.decisions), genome

  # ── bước 3 ──
  def directions(self, brief: DnaBrief, decisions: DecisionMap, genome: VisualGenome | None = None) -> list[Direction]:
    extra = {"genome": genome.model_dump(exclude={"basis"})} if genome else {}
    ds, _ = self._gated(3, self._user(brief, brief=brief.model_dump(), decisions=decisions.model_dump(), **extra), DirectionSet, lambda d: check_directions(d.directions))
    return ds.directions

  # ── bước 5 ──
  def _slots(self, direction: Direction) -> dict[str, str]:
    # shortcut: một section dùng hai lần thì dùng chung ô ảnh; tách tên ô khi thư viện có section lặp
    slots = {s: r for c in direction.chapters for s, r in self.lib.sections[c.section].slots.items()}
    return slots | {"og-image": "1200x630"}

  def image_plan(self, brief: DnaBrief, direction: Direction) -> ImagePlan:
    need = self._slots(direction)
    asked = [{"slot": s, "ratio": r, "chapter": next((c.purpose for c in direction.chapters if s in self.lib.sections[c.section].slots), "ảnh chia sẻ")} for s, r in need.items()]
    plan = self.llm.call(system_for(5), self._user(brief, brief=brief.model_dump(), direction=direction.model_dump(), slots=asked), ImagePlan)
    got = {s.slot: s for s in plan.slots}
    slots = []
    for s, r in need.items():  # ô ảnh lấy từ thư viện, không theo trợ lý: tỉ lệ và tên phải khớp template
      g = got.get(s)
      prompt = g.prompt if g and g.prompt else f"{s}, {plan.style_block}"
      if NO_TEXT not in prompt:
        prompt = f"{prompt.rstrip('. ')}, {NO_TEXT}"
      slots.append(ImageSlot(slot=s, ratio=r, min_edge=MIN_EDGE[r], description=g.description if g else s, prompt=prompt))
    return ImagePlan(style_block=plan.style_block, guide=plan.guide, slots=slots)

  # ── bước 4 ──
  def _system_gate(self, direction: Direction):
    ids = [c.id for c in direction.chapters]

    def gate(d: SystemDraft) -> list[str]:
      ds = self._to_system(d)
      errs = check_design_system(ds, self.lib.verified_fonts())
      errs += [f"Chất liệu {m} không có trong thư viện" for m in ds.materials.values() if m not in self.lib.materials]
      errs += [f"Chương {i} chưa có chất liệu" for i in ids if i not in ds.materials]
      return errs
    return gate

  @staticmethod
  def _to_system(d: SystemDraft) -> DesignSystem:
    return DesignSystem(fonts=d.fonts, colors=d.colors, motion=d.motion, cta={k.key: k.value for k in d.cta}, materials={k.key: k.value for k in d.materials})

  def _repair_system(self, ds: DesignSystem, direction: Direction, genome: VisualGenome) -> DesignSystem:
    """Sửa tối thiểu để trang vẫn đọc được khi trợ lý hai lần chưa đạt cổng."""
    verified = self.lib.verified_fonts()
    fonts = [f if f.family in verified and not (f.role == "display" and f.family in ("Inter", "Poppins", "Montserrat", "Roboto")) else FontPick(role=f.role, family=FALLBACK_FONTS.get(f.role, "Dancing Script")) for f in ds.fonts]
    colors = list(ds.colors)
    bg = next((c.hex for c in colors if c.role == "background"), None)
    if bg is None:
      bg = "#F2EADC"
      colors.append(ColorRole(name="Nền", hex=bg, role="background", share=60))
    ink = next((c.hex for c in colors if c.role == "ink"), None)
    if ink is None or contrast_ratio(ink, bg) < 4.5:
      dark = "#1E160E" if contrast_ratio("#1E160E", bg) >= contrast_ratio("#F7F3EC", bg) else "#F7F3EC"
      colors = [c for c in colors if c.role != "ink"] + [ColorRole(name="Mực", hex=dark, role="ink", share=20)]
    fallback = default_materials([c.id for c in direction.chapters], genome)
    mats, prev = {}, None
    for c in direction.chapters:
      m = ds.materials.get(c.id)
      if m not in self.lib.materials or m == prev:  # chất liệu lạ hoặc trùng chương trước: dùng chất liệu mặc định của genome
        m = fallback[c.id] if fallback[c.id] != prev else next(x for x in (*dict.fromkeys(fallback.values()), "plain-grain") if x != prev)
      mats[c.id], prev = m, m
    return ds.model_copy(update={"fonts": fonts, "colors": colors, "materials": mats})

  def _pair_fonts(self, ds: DesignSystem, genome: VisualGenome) -> tuple[DesignSystem, list[str]]:
    """Font trợ lý chọn phải hợp gen type.pairing; lệch thì dùng cặp mặc định và báo."""
    cat = {f["family"]: f.get("category") for f in self.lib.fonts}
    want = PAIRING_CATEGORIES[genome.type.pairing]
    fams = {f.role: f.family for f in ds.fonts}
    if cat.get(fams.get("display")) in want[0] and cat.get(fams.get("text")) in want[1]:
      return ds, []
    display, text = PAIRING_FONTS[genome.type.pairing]
    fonts = [FontPick(role="display", family=display), FontPick(role="text", family=text)] + [f for f in ds.fonts if f.role == "hand"]
    return ds.model_copy(update={"fonts": fonts}), [f"Cặp chữ {fams.get('display')} + {fams.get('text')} không hợp gen {genome.type.pairing}, dùng {display} + {text}"]

  def design_system(self, brief: DnaBrief, decisions: DecisionMap, direction: Direction, genome: VisualGenome | None = None) -> tuple[DesignSystem, list[str]]:
    genome = genome or derive_genome(brief)
    user = self._user(brief, brief=brief.model_dump(), decisions=decisions.model_dump(), direction=direction.model_dump(),
                      genome=genome.model_dump(exclude={"basis"}), chapter_ids=[c.id for c in direction.chapters])
    draft, errs = self._gated(4, user, SystemDraft, self._system_gate(direction))
    ds = self._to_system(draft)
    if errs:
      ds = self._repair_system(ds, direction, genome)
    ds, pair_errs = self._pair_fonts(ds.model_copy(update={"genome": genome}), genome)
    return ds, errs + pair_errs

  # ── bước 6 ──
  def _chapter_user(self, brief: DnaBrief, system: DesignSystem, direction: Direction, plan, extra: str = "") -> str:
    meta = self.lib.sections[plan.section]
    fields = {k: {"tối_đa_ký_tự": f.max_chars, "bắt_buộc": f.required, "phải_gắn_nhãn_mẫu": f.sample_label} for k, f in meta.fields.items()}
    return self._user(brief, brief=brief.model_dump(), direction={"name": direction.name, "idea": direction.idea}, chapter=plan.model_dump(),
                      section=plan.section, variants=meta.variants, fields=fields,
                      example_shape="Ví dụ hình dạng (không chép câu chữ): " + json.dumps(meta.example.get("copy", {}), ensure_ascii=False),
                      cta=system.cta) + extra

  def _to_spec(self, d: ChapterDraft, plan, system: DesignSystem, image_slots: list[str]) -> ChapterSpec:
    meta = self.lib.sections[plan.section]
    copy = {k.key: k.value.strip() for k in d.texts if k.key in meta.fields}
    return ChapterSpec(id=plan.id, section=plan.section, variant=d.variant if d.variant in meta.variants else meta.variants[0], copy=copy,
                       images={s: s for s in meta.slots if s in image_slots}, material=system.materials.get(plan.id, NEUTRAL[0]), motion=system.motion)

  def _repair_chapter(self, spec: ChapterSpec) -> ChapterSpec:
    meta, copy = self.lib.sections[spec.section], dict(spec.copy)
    for k, f in meta.fields.items():
      v = copy.get(k, "")
      if f.required and not v:
        v = "chờ bổ sung"
      if f.sample_label and v and not any(m in v.lower() for m in ("mẫu", "chờ bổ sung", "tạm")):
        v = _cut(v, f.max_chars - 6) + " · mẫu"
      copy[k] = _cut(v, f.max_chars)
    return spec.model_copy(update={"copy": copy})

  def _placeholder_chapter(self, plan, system: DesignSystem, image_slots: list[str]) -> ChapterSpec:
    """Chương chữ tạm khi trợ lý lỗi: tiêu đề lấy từ kế hoạch chương, trường bắt buộc ghi "chờ bổ sung" (không mượn chữ mẫu của thương hiệu khác)."""
    fields = self.lib.sections[plan.section].fields
    copy = {"title": plan.headline} if "title" in fields else {}
    return self._repair_chapter(self._to_spec(ChapterDraft(variant="", texts=[KV(key=k, value=v) for k, v in copy.items()]), plan, system, image_slots))

  def chapter(self, brief: DnaBrief, system: DesignSystem, direction: Direction, plan, image_slots: list[str], extra: str = "") -> tuple[ChapterSpec, list[str]]:
    user = self._chapter_user(brief, system, direction, plan, extra)
    spec, errs = self._gated(6, user, ChapterDraft, lambda d: check_chapters([self._to_spec(d, plan, system, image_slots)], self.lib))
    spec = self._to_spec(spec, plan, system, image_slots)
    if errs:
      spec = self._repair_chapter(spec)
      errs = check_chapters([spec], self.lib) or errs  # còn lỗi (vd. từ cấm) thì báo; đã sửa được thì vẫn báo cảnh báo
    return spec, errs

  def _material(self, name: str) -> str:
    m = self.lib.materials.get(name)
    return (m.label if m and m.label else name)

  def _layer_detail(self, layer: str, spec: ChapterSpec, system: DesignSystem) -> str:
    font = next((f.family for f in system.fonts if f.role == "display"), "")
    meta = self.lib.sections[spec.section]
    return {"layout": meta.label or spec.section, "material": self._material(spec.material), "type": f"{font} · {len(spec.copy)} trường chữ",
            "media": f"{len(meta.slots)} ô ảnh" if meta.slots else "không có ảnh", "motion": {"slow": "nhịp chậm", "calm": "nhịp thong thả", "lively": "nhịp sinh động"}[system.motion]}[layer]

  def build(self, brief: DnaBrief, decisions: DecisionMap, direction: Direction, image_slots: list[str], genome: VisualGenome | None = None) -> Iterator[BuildEvent]:
    t0 = time.monotonic()
    ev = lambda **k: BuildEvent(t=round(time.monotonic() - t0, 2), **k)  # noqa: E731
    yield ev(type="stage", stage=4, status="start", title="Hệ thống thiết kế")
    system, errs = self.design_system(brief, decisions, direction, genome)
    for f in system.fonts:
      yield ev(type="decision", stage=4, status="ok", title=f"Chữ {_FONT_ROLE.get(f.role, f.role)}: {f.family}")
    for c in system.colors:
      yield ev(type="decision", stage=4, status="ok", title=f"Màu {c.name} · {_COLOR_ROLE.get(c.role, c.role)}", detail=f"{c.hex} · {c.share}%")
    for cid, m in system.materials.items():
      yield ev(type="decision", stage=4, status="ok", title=f"Chương {cid}: chất liệu {self._material(m)}")
    yield ev(type="stage", stage=4, status="warn" if errs else "ok", title="Hệ thống thiết kế", detail="; ".join(errs), data={"system": system.model_dump()})

    shell = render_shell(brief, system, {c.section for c in direction.chapters}, set(system.materials.values()), self.lib, build_mode=True)
    yield ev(type="stage", stage=6, status="start", title="Dựng chương", data={"shell": shell})
    specs = []
    # shortcut: gọi tuần tự từng chương để sự kiện ra đúng thứ tự; nếu quá 2 phút thì gọi trước song song rồi phát theo thứ tự
    for plan in direction.chapters:
      yield ev(type="chapter", stage=6, chapter=plan.id, status="start", title=plan.purpose)
      try:
        spec, errs = self.chapter(brief, system, direction, plan, image_slots)
      except Exception as e:  # JSON hỏng, hết quota…: một chương lỗi không được làm dừng cả trang
        spec = self._placeholder_chapter(plan, system, image_slots)
        errs = [f"Trợ lý chưa viết được chương này nên đang dùng chữ tạm, bấm làm lại chương sau ({str(e)[:140]})"]
      html = render_chapter(system, spec, self.lib)
      for layer in LAYERS:
        yield ev(type="layer", stage=6, chapter=plan.id, layer=layer, status="ok", title=layer, detail=self._layer_detail(layer, spec, system))
      specs.append(spec)
      yield ev(type="chapter", stage=6, chapter=plan.id, status="warn" if errs else "ok", title=plan.purpose, detail="; ".join(errs),
               data={"html": html, "spec": spec.model_dump()})
    yield ev(type="done", status="ok", title="Xong", data={"html": assemble(brief, system, specs, self.lib)})

  def regenerate_chapter(self, brief: DnaBrief, system: DesignSystem, direction: Direction, chapter_id: str, issues: list[QaIssue]) -> tuple[ChapterSpec, str]:
    plan = next(c for c in direction.chapters if c.id == chapter_id)
    extra = "\n\nBản trước bị kiểm tra báo lỗi, sửa cho hết:\n- " + "\n- ".join(f"{i.kind}: {i.detail}" for i in issues) if issues else ""
    spec, _ = self.chapter(brief, system, direction, plan, [], extra)
    return spec, render_chapter(system, spec, self.lib)
