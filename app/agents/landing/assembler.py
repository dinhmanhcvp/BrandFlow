"""Ráp trang HTML độc lập từ thư viện: khung trang + runtime + CSS/JS của section và chất liệu được dùng."""
import json
import math
import re
from base64 import b64encode
from html import escape
from pathlib import Path
from urllib.parse import quote

from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape
from markupsafe import Markup

from app.agents.landing.gates import contrast_ratio
from app.agents.landing.genome import derive_genome, genome_seed, texture_alpha
from app.agents.landing.library import LIB_ROOT, Library
from app.agents.landing.schemas import ChapterSpec, DesignSystem, DnaBrief, VisualGenome

MAIN_EMPTY = '<main id="chapters"></main>'
# màu thiếu vai trò thì lấy vai trò gần nhất, để template không bao giờ gặp biến rỗng
ROLE_FALLBACK = {"accent": "ink", "secondary": "accent", "highlight": "background"}
DEFAULT_CTA = {"primary": "Giữ cho tôi một chỗ", "nav": "Giữ chỗ", "submit": "Gửi thông tin", "form_label": "Phiếu giữ chỗ", "form_title": "Để chúng tôi dành cho bạn một chỗ."}
TIMES = ["Sáng 9:00", "Trưa 11:30", "Chiều 14:00", "Tối 18:00", "Tối 19:30"]
RESTAURANT_HINTS = ("f&b", "nhà hàng", "ẩm thực", "quán", "cafe", "cà phê", "restaurant", "food")


def _placeholder(slot: str, ratio: str) -> str:
  w, h = {"4:5": (800, 1000), "16:9": (1600, 900), "1:1": (900, 900), "1200x630": (1200, 630)}.get(ratio, (800, 1000))
  svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><rect width="100%" height="100%" fill="#8c8c8c" fill-opacity=".25"/>'
         f'<text x="{w - w // 40}" y="{h - w // 40}" text-anchor="end" font-family="sans-serif" font-size="{w // 48}" fill="#555" fill-opacity=".7">ảnh tạm · {slot}</text></svg>')
  return "data:image/svg+xml;base64," + b64encode(svg.encode("utf-8")).decode()


def _slot(name: str, ratio: str = "4:5", alt: str = "", cls: str = "", **attrs) -> Markup:
  attrs = {"class": cls, **{k.replace("_", "-"): v for k, v in attrs.items()}}
  extra = "".join(f' {k}="{Markup.escape(v)}"' for k, v in attrs.items() if v)
  return Markup(f'<img data-slot="{Markup.escape(name)}" data-ratio="{ratio}" src="{_placeholder(name, ratio)}" alt="{Markup.escape(alt)}"{extra} loading="lazy" decoding="async">')


_env = Environment(loader=FileSystemLoader(str(LIB_ROOT)), autoescape=select_autoescape(["html", "j2"]), undefined=StrictUndefined, trim_blocks=True, lstrip_blocks=True)
_env.globals.update(slot=_slot, cos=math.cos, sin=math.sin)


def _read(p: Path) -> str:
  return p.read_text(encoding="utf-8") if p.exists() else ""


def _colors(system: DesignSystem) -> dict[str, str]:
  c = {r.role: r.hex for r in system.colors}
  for role, fb in ROLE_FALLBACK.items():
    c.setdefault(role, c.get(fb, "#1E160E"))
  # chương tối cần cặp sáng/tối không phụ thuộc bảng màu là nền sáng hay nền tối
  bg, ink = c.setdefault("background", "#F2EADC"), c.setdefault("ink", "#1E160E")
  light_bg = contrast_ratio(bg, "#000000") > contrast_ratio(ink, "#000000")
  c["dark"], c["light"] = (ink, bg) if light_bg else (bg, ink)
  return c


def _fonts(system: DesignSystem, lib: Library) -> tuple[str, dict[str, str]]:
  fams, stacks = [], {}
  for f in system.fonts:
    meta = lib.font(f.family) or {}
    axes = meta.get("axes", "")
    fams.append("family=" + quote(f.family).replace("%20", "+") + (f":{axes}" if axes else ""))
    # tên phông có thể đến từ mô hình: chỉ giữ chữ, số, khoảng trắng, gạch nối rồi mới in thẳng vào <style>
    safe = re.sub(r"[^\w \-]", "", f.family)
    stacks[f.role] = Markup(f"'{safe}',{meta.get('fallback', 'serif')}")
  stacks.setdefault("text", stacks.get("display", "serif"))
  stacks.setdefault("display", stacks["text"])
  # css2 phục vụ mọi subset theo unicode-range; subset=vietnamese giữ cho rõ ý và cho bộ kiểm tra
  return "https://fonts.googleapis.com/css2?" + "&".join(fams) + "&display=swap&subset=vietnamese", stacks


def _jsonld(brief: DnaBrief) -> Markup:
  restaurant = any(h in (brief.industry or "").lower() for h in RESTAURANT_HINTS)
  data = {"@context": "https://schema.org", "@type": "Restaurant" if restaurant else "LocalBusiness", "name": brief.brand_name or "Thương hiệu"}
  if brief.positioning:
    data["description"] = brief.positioning
  if restaurant:
    data["acceptsReservations"] = True
  return Markup(json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))


def _ctx(system: DesignSystem) -> dict:
  c = _colors(system)
  # u: màu đã mã hoá cho SVG trong data URI (CSS var không vào được bên trong ảnh)
  return {"colors": c, "u": {k: v.replace("#", "%23") for k, v in c.items()}, "motion": system.motion}


def render_chapter(system: DesignSystem, spec: ChapterSpec, lib: Library) -> str:
  meta = lib.sections[spec.section]
  inner = _env.get_template(f"sections/{spec.section}/section.html.j2").render(
    c={k: spec.copy.get(k, "") for k in meta.fields} | spec.copy, variant=spec.variant, id=spec.id, images=spec.images,
    material=spec.material, motion=spec.motion, meta=meta, pose=meta.object_pose, colors=_colors(system), system_motion=system.motion, genome=system.genome,
  )
  pose = f' data-pose="{escape(json.dumps(meta.object_pose))}"' if meta.object_pose else ""
  return (f'<section id="c{spec.id}" class="s-{spec.section}" data-chapter="{spec.id}" data-section="{spec.section}" '
          f'data-variant="{escape(spec.variant)}" data-material="{escape(spec.material)}"{pose}>\n{inner}\n</section>')


RADIUS = {"soft": "22px", "sharp": "0", "cut": "0", "organic": "40px"}
GAP = {"airy": "1.35", "balanced": "1", "dense": ".72"}
MOTION = {"slow-caring": ("cubic-bezier(.22,1,.36,1)", "1.2s"), "precise": ("cubic-bezier(.4,0,.2,1)", ".6s"),
          "playful": ("cubic-bezier(.34,1.56,.64,1)", ".8s"), "cinematic": ("cubic-bezier(.7,0,.2,1)", "1.4s")}


def genome_css_vars(g: VisualGenome) -> dict[str, str]:
  ease, dur = MOTION[g.motion]
  return {"--g-radius": RADIUS[g.shape], "--g-cut": "14px" if g.shape == "cut" else "0px", "--g-gap": GAP[g.density],
          "--g-scale": f"{g.type.scale:g}", "--g-track": f"{g.type.tracking:g}em", "--g-weight": str(g.type.display_weight),
          "--g-case": "uppercase" if g.type.display_case == "upper" else "none", "--g-ease": ease, "--g-dur": dur}


def genome_classes(g: VisualGenome) -> str:
  return " ".join(f"g-{k}-{v}" for k, v in [("grid", g.grid), ("shape", g.shape), ("density", g.density), ("motion", g.motion),
                                             ("label", g.accent.label), ("divider", g.accent.divider)])


def render_shell(brief: DnaBrief, system: DesignSystem, used_sections: set[str], used_materials: set[str], lib: Library, build_mode: bool) -> str:
  rt = LIB_ROOT / "runtime"
  css = [_read(rt / "runtime.css")]
  scripts = []
  for s in sorted(used_sections):
    d = LIB_ROOT / "sections" / s
    css.append(_read(d / "section.css"))
    # file .js phụ (vd. vessel.js) đứng trước section.js trong cùng một script
    js_files = [LIB_ROOT / "sections" / f for f in lib.sections[s].js_from] + sorted(p for p in d.glob("*.js") if p.name != "section.js") + [d / "section.js"]
    if (code := "\n".join(x for x in map(_read, js_files) if x)):
      scripts.append({"code": Markup(code), "module": "import " in code})
  for m in sorted(used_materials):
    d = LIB_ROOT / "materials" / m
    if (d / "material.css.j2").exists():
      css.append(_env.get_template(f"materials/{m}/material.css.j2").render(**_ctx(system)))
    if (code := _read(d / "material.js")):
      scripts.append({"code": Markup(code), "module": False})
  if build_mode:
    scripts.append({"code": Markup(_read(rt / "build-mode.js")), "module": False})
  # bộ quét luôn có mặt (hai hàm, không tự chạy) để trình duyệt người dùng kiểm được bản hoàn chỉnh
  scripts.append({"code": Markup(_read(rt / "qa-probe.js")), "module": False})
  fonts_href, font_vars = _fonts(system, lib)
  genome = system.genome or derive_genome(brief)  # client cũ không gửi genome: suy từ DNA
  seed = genome_seed(brief.brand_name)
  brand = brief.brand_name or "Thương hiệu"
  tagline = system.cta.get("tagline") or (brief.usps[0] if brief.usps else "")
  desc = ". ".join(x for x in [brief.positioning, *brief.usps[:2]] if x) or brand
  return _env.get_template("page.html.j2").render(
    title=f"{brand} — {tagline}" if tagline else brand, description=desc, brand=brand, jsonld=_jsonld(brief),
    fonts_href=fonts_href, font_vars=font_vars, colors=_colors(system), css=Markup("\n".join(x for x in css if x)),
    cta=DEFAULT_CTA | system.cta, times=TIMES, needs_three=any("from 'three'" in x["code"] for x in scripts),
    config=Markup(json.dumps({"build": build_mode, "motion": system.motion, "genome": genome.model_dump(exclude={"basis"}), "seed": seed, "texture_alpha": texture_alpha(genome.texture.contrast)}, ensure_ascii=False).replace("</", "<\\/")),
    genome_vars=genome_css_vars(genome), genome_classes=genome_classes(genome), seed=seed,
    runtime_js=Markup(_read(rt / "runtime.js")), scripts=scripts,
  )


def assemble(brief: DnaBrief, system: DesignSystem, chapters: list[ChapterSpec], lib: Library, build_mode: bool = False) -> str:
  shell = render_shell(brief, system, {c.section for c in chapters}, {c.material for c in chapters}, lib, build_mode)
  body = "\n".join(render_chapter(system, c, lib) for c in chapters)
  return shell.replace(MAIN_EMPTY, f'<main id="chapters">\n{body}\n</main>', 1)
