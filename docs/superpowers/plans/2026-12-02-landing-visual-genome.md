# Landing Visual Genome Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mỗi landing page do trợ lý BrandFlow dựng có chất riêng: một `VisualGenome` suy từ Brand DNA (có dẫn nguồn) điều khiển lưới, hình khối, độ thoáng, chữ, chuyển động, hoạ tiết, vật thể và chi tiết của mọi section.

**Architecture:** Genome là schema Pydantic mới, sinh ở bước 2 cùng lần gọi `DecisionMap`, có cổng kiểm tra và bộ suy diễn mặc định không qua LLM. Assembler đổi genome thành biến CSS `--g-*`, class `g-*` trên `<html>` và `LS_CONFIG.genome`; section và chất liệu đọc các giá trị đó. Thêm chất liệu hoạ tiết sinh theo tham số, 4 kiểu vật thể mới và 3 section mới.

**Tech Stack:** FastAPI, Pydantic, Jinja2, pytest; GSAP 3.12.5, Lenis 1.1.13, three 0.160 trong trang sinh ra; Next.js 16, Playwright Test ở frontend.

**Spec:** `docs/superpowers/specs/2026-12-02-landing-visual-genome-design.md` (đọc kèm `docs/superpowers/specs/2026-12-01-landing-studio-design.md`).

## Global Constraints

- Không để LLM viết HTML/CSS tự do; mọi giá trị genome có kiểu (Literal/số trong khoảng).
- Gemini structured output không nhận dict tự do: không thêm trường `dict` vào schema gửi LLM.
- Không thêm lần gọi Gemini: genome đi chung lần gọi bước 2.
- Cổng cũ giữ nguyên: font có subset vietnamese, tiêu đề cấm Inter/Poppins/Montserrat/Roboto; tương phản chữ thường ≥ 4,5; ký tự tách đệm `.34em`/`.2em`, line-height ≥ 1,0, nhãn nhỏ ≥ 13,5px weight 600, `yPercent: 175`; không ghi biến CSS lên `<html>` mỗi khung hình; ngẫu nhiên dùng hạt cố định; nhãn "mẫu"/"chờ bổ sung" cho thông tin bịa; từ cấm theo `scripts/banned-words.json`.
- Kiểm tra trình duyệt ở 1440×900, 658×682, 390×844: 0 lỗi JS, 0 chữ đè/lẹm (`__lsScan`), không tràn ngang.
- Hoạ tiết vẽ một lần (canvas/SVG), không vẽ lại mỗi khung hình.
- Bếp Nhà Mộc với genome suy ra phải giữ chất hiện tại: `grid=editorial`, `texture.kind=fibers`, `object=vessel/pot`, `motion=slow-caring`.
- Python thụt 2 dấu cách, chú thích tiếng Việt. Không có định danh model trong commit.
- Chạy test frontend với `PW_CHROMIUM=/opt/pw-browsers/chromium` trên máy này.

## Review Focus

1. DNA gần như rỗng (chỉ có tên): `derive_genome` vẫn trả genome hợp lệ qua `check_genome` và trang ráp được. Test ở Task 2 `test_derive_genome_from_empty_brief_passes_gate`.
2. Gemini dẫn câu trích không có trong DNA: cổng từ chối, thử lại 1 lần, sau đó dùng `derive_genome`, sự kiện báo `warn`. Test ở Task 3 `test_brief_falls_back_to_derived_genome_on_invented_quotes`.
3. Tên thương hiệu và từ tiếng Việt dài trong cột hẹp (`grid=split`, `editorial`): không tràn, không lẹm. Test ở Task 11 (brand mẫu có tên 28 ký tự) quét 3 cỡ màn.
4. Hoạ tiết đè lên chữ ở bảng màu tối và sáng: alpha hoạ tiết bị chặn trần nên chữ vẫn đọc được. Test ở Task 5 `test_texture_alpha_is_capped` và quét trình duyệt Task 11.
5. Dự án cũ trong localStorage hoặc client cũ gửi `DesignSystem` không có `genome`: assembler tự suy genome, trang vẫn ráp. Test ở Task 4 `test_shell_without_genome_derives_one`.

---

## Phần A: Genome

### Task 1: Schema `VisualGenome` và cổng `check_genome`

**Files:**
- Modify: `app/agents/landing/schemas.py`, `app/agents/landing/dna.py`, `app/agents/landing/gates.py`
- Modify: `.claude/skills/landing-from-brand-dna/schemas/*.json` (sinh lại bằng `python -m app.agents.landing.export_schemas .claude/skills/landing-from-brand-dna/schemas`)
- Test: `tests/test_landing_genome.py`

**Interfaces:**
- Produces trong `schemas.py`:
  - `Gene = Literal["grid","shape","density","type","motion","texture","object","accent","culture"]`
  - `GeneBasis(gene: Gene, source: str, quote: str)` — `source` là tên trường `DnaBrief`.
  - `TypeGene(scale: float [1.2,1.6], display_case: Literal["normal","upper"], display_weight: int [300,900], tracking: float [-0.03,0.12], pairing: Literal["serif+sans","sans+sans","serif+serif","display+sans"])`
  - `TextureGene(kind: Literal["fibers","grain","dots","lines","topo","mesh","halftone","weave","none"], scale: float [0.5,2], density: float [0,1], angle: int [0,180], contrast: float [0,1])`
  - `ObjectGene(kind: Literal["vessel","primitive","extrude","cutout","kinetic-type"], shape: str)`
  - `AccentGene(label: Literal["hairline-row","pill","bracket","index-number"], divider: Literal["rule","dotted","torn","stair","wave"])`
  - `VisualGenome(grid: Literal["editorial","symmetric","modular","split"], shape: Literal["soft","sharp","cut","organic"], density: Literal["airy","balanced","dense"], type: TypeGene, motion: Literal["slow-caring","precise","playful","cinematic"], texture: TextureGene, object: ObjectGene, accent: AccentGene, culture: str = "none", basis: list[GeneBasis])`
  - `DesignSystem` thêm `genome: VisualGenome | None = None`.
  - `DnaBrief` thêm `visual_archetype: str | None = None` (`normalize_dna` lấy từ `visual_brand_dna.visual_archetype`, không ghi đè `archetype`).
  - Hằng `OBJECT_SHAPES = {"vessel": {"pot","jar","cup","vase"}, "primitive": {"sphere","torus","knot","prism","cluster"}, "extrude": {"leaf","drop","bolt","star","grid","chevron","arch","wave"}, "cutout": {"product"}, "kinetic-type": {"wordmark"}}`.
- Produces trong `gates.py`: `check_genome(g: VisualGenome, brief: DnaBrief, library, derived: bool = False) -> list[str]` (`derived=True` chỉ dùng cho genome do `derive_genome` sinh: chấp nhận `quote` rỗng khi brief không có trường nào để trích):
  - đủ 9 gen trong `basis`; `source` là trường của `DnaBrief`; `quote` (bỏ hoa thường, khoảng trắng thừa) là chuỗi con của giá trị trường đó;
  - `object.shape` thuộc `OBJECT_SHAPES[object.kind]`; `culture` là `"none"` hoặc tên chất liệu trong thư viện;
  - cấm tổ hợp `density="dense"` + `grid="editorial"`; cấm `texture.contrast > 0.6` (trần đọc được).

- [ ] **Step 1: Viết test**

```python
def test_genome_round_trips_and_exports(tmp_path): ...  # VisualGenome.model_validate_json(g.model_dump_json()) == g; export() có VisualGenome.json
def test_normalize_dna_keeps_visual_archetype():
  b = normalize_dna(BNM_DNA); assert b.archetype == "Caregiver + Innocent" and b.visual_archetype == "Mộc mạc, hoài niệm"
def test_check_genome_rejects_invented_quote():
  g = BNM_GENOME.model_copy(update={"basis": [*BNM_GENOME.basis[:-1], GeneBasis(gene="culture", source="mood", quote="sang trọng hiện đại")]})
  assert any("trích" in e for e in check_genome(g, BNM_BRIEF, load_library()))
def test_check_genome_rejects_missing_gene_and_bad_combo():
  g = BNM_GENOME.model_copy(update={"density": "dense", "basis": BNM_GENOME.basis[1:]})
  errs = check_genome(g, BNM_BRIEF, load_library()); assert any("thiếu" in e for e in errs) and any("dense" in e for e in errs)
def test_check_genome_rejects_shape_not_matching_kind():
  g = BNM_GENOME.model_copy(update={"object": ObjectGene(kind="primitive", shape="pot")}); assert check_genome(g, BNM_BRIEF, load_library())
```

`BNM_GENOME` đặt trong `app/agents/landing/fixtures.py` (genome Bếp Nhà Mộc viết tay, đúng ràng buộc hồi quy), re-export ở `tests/fixtures/landing_bnm.py`.

- [ ] **Step 2: Chạy và xác nhận fail** — `python -m pytest tests/test_landing_genome.py -q` → FAIL (thiếu `VisualGenome`).
- [ ] **Step 3: Viết schema, sửa `normalize_dna`, viết `check_genome`, sinh lại JSON Schema của skill.**
- [ ] **Step 4: Chạy pass** — `python -m pytest tests/test_landing_*.py -q` → pass hết (test cũ vẫn xanh).
- [ ] **Step 5: Commit** `feat(landing): add visual genome schema and gate`

### Task 2: Bộ suy diễn `derive_genome`, hạt và khoảng cách

**Files:**
- Create: `app/agents/landing/genome.py`
- Test: `tests/test_landing_genome.py`

**Interfaces:**
- Produces:
  - `derive_genome(brief: DnaBrief) -> VisualGenome` — không gọi LLM; mọi `basis` trích đúng giá trị có trong brief, kết quả luôn qua `check_genome`.
  - `genome_seed(brand_name: str) -> int` = `zlib.crc32(brand_name.strip().lower().encode()) % 2147483646 + 1`.
  - `genome_distance(a, b) -> int` — số gen khác nhau trong: `grid, shape, density, motion, texture.kind, object.kind, accent.label, type.pairing, culture`.
  - `SAMPLE_BRIEFS: dict[str, DnaBrief]` — 6 brief mẫu: `bnm` (BNM_BRIEF), `saas` (phần mềm kế toán cho SME, Sage/Ruler, mood "chính xác, tin cậy, nhanh"), `fashion` (thời trang thiết kế, Lover/Creator, "táo bạo, biên tập, sang"), `spa` (spa thảo mộc, Caregiver/Innocent, "dịu, thở, tự nhiên"), `edu` (trung tâm tiếng Anh trẻ em, Jester/Explorer, "vui, rực rỡ, tò mò"), `law` (văn phòng luật, tên dài "Công ty Luật Trách nhiệm Hữu hạn Minh Chính", Ruler/Sage, "nghiêm, kín đáo, vững").

**Bảng suy diễn (gen đầu tiên khớp thắng; khớp không phân biệt hoa thường trên archetype, visual_archetype, mood, tone, industry):**

| Từ khoá khớp | grid | shape | density | motion | texture | object | accent | pairing |
|---|---|---|---|---|---|---|---|---|
| mộc mạc, hoài niệm, gia truyền, truyền thống | editorial | cut | airy | slow-caring | fibers | vessel/pot | hairline-row, torn | serif+sans |
| caregiver, chữa lành, dịu, thảo mộc, spa | symmetric | organic | airy | slow-caring | topo | primitive/sphere | pill, wave | serif+sans |
| sage, ruler, luật, tài chính, kế toán, tin cậy | symmetric | sharp | balanced | precise | lines | extrude/arch | index-number, rule | serif+serif |
| công nghệ, phần mềm, saas, nhanh, chính xác | modular | soft | dense | precise | mesh | primitive/cluster | bracket, dotted | sans+sans |
| lover, thời trang, làm đẹp, sang, táo bạo | split | sharp | airy | cinematic | grain | cutout/product | index-number, rule | display+sans |
| jester, explorer, trẻ em, vui, rực rỡ, du lịch | modular | organic | balanced | playful | dots | extrude/star | pill, wave | display+sans |
| (không khớp) | symmetric | soft | balanced | precise | grain | kinetic-type/wordmark | hairline-row, rule | serif+sans |

`culture` = `"paper"` khi khớp hàng đầu, ngược lại `"none"`. `type`: scale 1.5 (airy), 1.33 (balanced), 1.25 (dense); `display_case="upper"` cho modular/dense, còn lại `"normal"`; `display_weight` 500 (serif), 700 (sans); tracking −0.02 (serif) / 0.0 (sans). `texture`: scale 1, density 0.5, angle 26, contrast 0.35. `basis` của mỗi gen trích trường làm khớp; gen mặc định trích `brand_name` (rỗng thì trích `industry`, rỗng nữa thì `source="brand_name", quote=""` và `check_genome` chấp nhận quote rỗng chỉ cho genome do `derive_genome` sinh — truyền cờ `derived=True`).

- [ ] **Step 1: Viết test**

```python
@pytest.mark.parametrize("key", sorted(SAMPLE_BRIEFS))
def test_derived_genome_passes_gate(key): assert not check_genome(derive_genome(SAMPLE_BRIEFS[key]), SAMPLE_BRIEFS[key], load_library(), derived=True)
def test_bnm_regression():
  g = derive_genome(BNM_BRIEF); assert (g.grid, g.texture.kind, g.object.kind, g.object.shape, g.motion) == ("editorial","fibers","vessel","pot","slow-caring")
def test_different_industries_are_far_apart():
  gs = {k: derive_genome(b) for k, b in SAMPLE_BRIEFS.items()}
  assert all(genome_distance(gs[a], gs[b]) >= 4 for a in gs for b in gs if a < b)
def test_derive_genome_from_empty_brief_passes_gate():
  b = DnaBrief(brand_name="An"); assert not check_genome(derive_genome(b), b, load_library(), derived=True)
def test_seed_is_stable_and_brand_specific(): assert genome_seed("Bếp Nhà Mộc") == genome_seed(" bếp nhà mộc ") != genome_seed("Bếp Nhà Gỗ")
```

- [ ] **Step 2: Fail** — `python -m pytest tests/test_landing_genome.py -q`.
- [ ] **Step 3: Viết `genome.py`** (bảng trên là dữ liệu, không phải chuỗi if).
- [ ] **Step 4: Pass.**
- [ ] **Step 5: Commit** `feat(landing): derive a visual genome from brand DNA without the LLM`

### Task 3: Pipeline bước 2 và 4 mang genome

**Files:**
- Modify: `app/agents/landing/pipeline.py`, `app/agents/landing/prompts.py`, `app/agents/landing/fixtures.py`, `app/agents/landing/library/fonts.json`, `app/api/landing_routes.py`
- Modify: `.claude/skills/landing-from-brand-dna/references/process.md` (Bước 2 thêm "gen thị giác", bảng 9 gen và yêu cầu dẫn nguồn)
- Test: `tests/test_landing_pipeline.py`, `tests/test_landing_api.py`

**Interfaces:**
- Consumes: `VisualGenome`, `check_genome`, `derive_genome` (Task 1–2).
- Produces:
  - `BriefDraft(decisions: list[Decision], genome: VisualGenome)` — schema gửi LLM ở bước 2.
  - `LandingPipeline.brief(dna) -> tuple[DnaBrief, DecisionMap, VisualGenome]`: cổng = `check_decisions` + `check_genome`; thử lại 1 lần; vẫn sai genome thì dùng `derive_genome(brief)` (decisions vẫn lấy bản LLM nếu đạt).
  - `LandingPipeline.build(brief, decisions, direction, image_slots, genome: VisualGenome | None = None)`; `design_system(...)` gán `system.genome = genome or derive_genome(brief)`; prompt bước 4 nhận genome; font: nếu font trợ lý chọn không hợp `type.pairing` thì chọn lại theo bảng `PAIRING_FONTS = {"serif+sans": ("Brygada 1918","Be Vietnam Pro"), "sans+sans": ("Space Grotesk","Be Vietnam Pro"), "serif+serif": ("Playfair Display","Lora"), "display+sans": ("Fraunces","Be Vietnam Pro")}` và báo `warn`.
  - `fonts.json` thêm `Space Grotesk` (`wght@400..700`, roles display, verified true).
  - Prompt bước 2 kèm `derive_genome(brief)` làm gợi ý và yêu cầu: "mỗi gen một dòng basis, trích nguyên văn từ brief".
  - `/brief` trả thêm `genome`; `/build` nhận thêm `genome` (tùy chọn); `/directions` nhận thêm `genome` (tùy chọn, đưa vào prompt).
  - `fixtures.py`: `BNM_SYSTEM.genome = BNM_GENOME`; `write_fixture` thêm khoá `genome`; sinh lại `frontend/e2e-tests/fixtures/landing-bnm.json`.

- [ ] **Step 1: Viết test**

```python
def test_brief_returns_genome_with_basis(): ... # FakeLLM({BriefDraft: [BRIEF_OK]}); genome.basis đủ 9 gen
def test_brief_falls_back_to_derived_genome_on_invented_quotes():
  fake = FakeLLM({BriefDraft: [BRIEF_BAD_QUOTES]})
  _, _, g = LandingPipeline(fake, LIB).brief(BNM_DNA)
  assert fake.calls[BriefDraft] == 2 and g == derive_genome(normalize_dna(BNM_DNA))
def test_build_system_carries_genome_and_pairing_fonts(): ... # stage 4 data.system.genome.grid == "editorial"; display font thuộc PAIRING_FONTS["serif+sans"]
def test_api_brief_returns_genome(client): assert "genome" in client.post("/api/v1/landing/brief", json={"dna": BNM_DNA}).json()
```

- [ ] **Step 2: Fail.**
- [ ] **Step 3: Viết thay đổi; cập nhật test cũ dùng `DecisionMap` ở bước 2 sang `BriefDraft`.**
- [ ] **Step 4: Pass** — `python -m pytest tests -q` → toàn bộ backend xanh.
- [ ] **Step 5: Commit** `feat(landing): generate the visual genome with step-2 decisions`

## Phần B: Thư viện đọc genome

### Task 4: Assembler và runtime theo genome

**Files:**
- Modify: `app/agents/landing/assembler.py`, `app/agents/landing/library/page.html.j2`, `app/agents/landing/library/runtime/runtime.css`, `app/agents/landing/library/runtime/runtime.js`
- Test: `tests/test_landing_assembler.py`

**Interfaces:**
- Produces:
  - `genome_css_vars(g: VisualGenome) -> dict[str, str]` trong `assembler.py`: `--g-radius` (soft 22px, sharp 0, cut 0, organic 40px), `--g-cut` (cut 14px, khác 0px), `--g-gap` (airy 1.35, balanced 1, dense .72), `--g-scale` (`type.scale`), `--g-track` (`type.tracking`em), `--g-weight` (`type.display_weight`), `--g-case` (`uppercase`/`none`), `--g-ease` và `--g-dur` theo motion: slow-caring `cubic-bezier(.22,1,.36,1)`/1.2s, precise `cubic-bezier(.4,0,.2,1)`/.6s, playful `cubic-bezier(.34,1.56,.64,1)`/.8s, cinematic `cubic-bezier(.7,0,.2,1)`/1.4s.
  - `<html class="g-grid-{grid} g-shape-{shape} g-density-{density} g-motion-{motion} g-label-{accent.label} g-divider-{accent.divider}" data-seed="{genome_seed}">`.
  - `LS_CONFIG.genome` = genome dạng JSON; `LS_CONFIG.seed`.
  - `render_shell`: `system.genome or derive_genome(brief)`.
  - `runtime.css`: class nhãn (`.lab-row` theo `g-label-*`), đường chia `.ls-divider` theo `g-divider-*`, `.btn`/`.ncta` dùng `--g-radius`/`--g-cut` (clip-path cắt góc chỉ khi `g-shape-cut`).
  - `runtime.js`: `ctx.genome`, `ctx.ease`, `ctx.dur` (section dùng thay cho số viết cứng); `ctx.seededRandom` mặc định theo `cfg.seed`.

- [ ] **Step 1: Test**

```python
def test_shell_has_genome_classes_and_vars():
  html = render_shell(BRIEF, DS.model_copy(update={"genome": BNM_GENOME}), set(), set(), load_library(), False)
  assert 'g-grid-editorial' in html and '--g-radius:' in html.replace(" ", "") and 'data-seed="' in html
def test_shell_without_genome_derives_one():
  assert 'g-grid-' in render_shell(BRIEF, DS.model_copy(update={"genome": None}), set(), set(), load_library(), False)
def test_motion_vars_follow_genome():
  g = BNM_GENOME.model_copy(update={"motion": "playful"}); assert "1.56" in render_shell(BRIEF, DS.model_copy(update={"genome": g}), set(), set(), load_library(), False)
```

- [ ] **Step 2: Fail. Step 3: Viết. Step 4: Pass** (`tests/test_landing_*.py`). **Step 5: Commit** `feat(landing): turn the genome into page classes, CSS variables and runtime config`

### Task 5: Chất liệu `genome-texture`

**Files:**
- Create: `app/agents/landing/library/materials/genome-texture/{meta.json,material.css.j2,material.js}`
- Test: `tests/test_landing_materials.py`

**Interfaces:**
- Produces: `LS.material('genome-texture', fn)` vẽ một canvas 512×512 lặp, theo `ctx.genome.texture` và `ctx.seededRandom(cfg.seed)`, màu từ `--c-ink`/`--c-accent`/`--c-highlight` (đọc một lần), alpha tối đa `0.04 + 0.22 * contrast` (trần 0.17 khi contrast = 0.6). 8 kiểu: fibers (xơ ngắn sáng), grain (hạt), dots (chấm lưới lệch theo angle), lines (nét song song theo angle), topo (đường đồng mức từ nhiễu), mesh (lưới mảnh có nút), halftone (chấm to nhỏ theo dải), weave (sợi đan ngang dọc). `none` → không vẽ.
- Dùng khi `system.materials[id] == "genome-texture"`; bộ suy diễn chọn chất liệu mặc định cho chương là `genome-texture`, xen kẽ với `culture` nếu có, để không trùng chương liền kề.
- `TEXTURE_ALPHA_CAP = 0.17` xuất trong `genome.py` để test đọc.

- [ ] **Step 1: Test**

```python
@pytest.mark.parametrize("kind", ["fibers","grain","dots","lines","topo","mesh","halftone","weave"])
def test_texture_kind_renders(kind): ...  # assemble với genome.texture.kind=kind, material genome-texture → html chứa 'data-material="genome-texture"' và kind trong LS_CONFIG
def test_texture_alpha_is_capped(): assert 0.04 + 0.22 * 0.6 <= TEXTURE_ALPHA_CAP + 1e-9
```

- [ ] **Step 2–4:** fail → viết → pass; chạy trình duyệt: ráp 1 chương × 8 kiểu với `DS_BNM` và `DS_COOL`, chụp ảnh lưới 8×2 vào scratchpad và tự soát (không vệt sọc bất thường, không lấn chữ).
- [ ] **Step 5: Commit** `feat(landing): add a parametric texture material seeded per brand`

### Task 6: Vật thể đặc trưng theo `object.kind`

**Files:**
- Modify: `app/agents/landing/library/sections/hero-object/{section.js,section.html.j2,meta.json,section.css}`
- Create: `app/agents/landing/library/sections/hero-object/{primitive.js,extrude.js}` (ghép trước `section.js` như `vessel.js`)
- Test: `tests/test_landing_sections.py`

**Interfaces:**
- Produces:
  - `createPrimitive({shape, glaze, rnd})` → `{group, top, height}` (cùng hình dạng trả về như `createVessel`): sphere, torus, knot (TorusKnot), prism (lăng trụ 6 cạnh), cluster (7 cầu nhỏ theo hạt); vật liệu `MeshPhysicalMaterial` màu `--c-accent`/`--c-secondary`.
  - `createExtrude({shape, glaze})` → cùng hình dạng trả về; 8 đường SVG cố định trong `extrude.js` (`EXTRUDE_PATHS`), `ExtrudeGeometry` depth 0.35, bevel nhỏ.
  - `cutout`: dùng ô ảnh `object-still` (đã có), thêm bóng đổ và xoay nhẹ theo cuộn; `kinetic-type`: không WebGL, chữ thương hiệu tách ký tự, trồi và giãn tracking theo cuộn (dùng `ctx.ease/ctx.dur`).
  - `section.js` chọn bộ dựng theo `ctx.genome.object.kind`; phần lặp lại (khói, tàn lửa) chỉ bật cho `vessel`; nắp chỉ có ở `vessel` pot/jar. `object_pose` của các section khác giữ nguyên giao diện.
  - Ô chữ của hero thay `oslot` bằng khoảng trống theo kind (kinetic-type không có ô).

- [ ] **Step 1: Test**

```python
@pytest.mark.parametrize("kind,shape", [("vessel","pot"),("primitive","torus"),("extrude","leaf"),("cutout","product"),("kinetic-type","wordmark")])
def test_hero_renders_each_object_kind(kind, shape): ...  # assemble hero với genome.object → không '{{', có 'data-object="{kind}"'
```

- [ ] **Step 2–4:** fail → viết → pass; trình duyệt: hero 5 kind × 1440×900 và 390×844, 0 lỗi JS, `__lsScan` sạch ở tiến độ 0 và 0,45, chụp ảnh và soát.
- [ ] **Step 5: Commit** `feat(landing): add primitive, extruded, cutout and kinetic-type hero objects`

### Task 7: 5 section đầu đọc lưới và hình khối

**Files:**
- Modify: `app/agents/landing/library/sections/{hero-object,timeline-stages,split-stats,manifesto,space-gallery}/section.css` (+ `section.html.j2` khi cần thêm phần tử)
- Test: `tests/test_landing_sections.py`

**Interfaces:**
- Mỗi section có luật CSS cho `html.g-grid-{editorial,symmetric,modular,split}` (bố cục) và `html.g-shape-{soft,sharp,cut,organic}` (khung ảnh, thẻ: `border-radius: var(--g-radius)`; cut dùng `clip-path` theo `--g-cut`; organic dùng `border-radius` không đều 4 góc). Khoảng cách nhân `var(--g-gap)`; cỡ tiêu đề nhân `var(--g-scale)` so với giá trị hiện tại chia 1.5 (để Bếp Nhà Mộc với scale 1.5 giữ nguyên); `text-transform: var(--g-case)`; `letter-spacing: var(--g-track)`.
- Bố cục mặc định hiện tại là bố cục `editorial` (Bếp Nhà Mộc giữ nguyên). `symmetric` canh giữa cột chữ; `modular` dùng lưới ô 12 cột, thẻ có nền `--c-paper2`; `split` chia 50/50 toàn chiều cao.
- Mobile (≤ 820px) mọi lưới về một cột như hiện tại.

- [ ] **Step 1: Test**

```python
@pytest.mark.parametrize("stype", ["hero-object","timeline-stages","split-stats","manifesto","space-gallery"])
def test_section_css_covers_every_grid_and_shape(stype):
  css = (LIB_ROOT / "sections" / stype / "section.css").read_text("utf-8")
  for v in ["editorial","symmetric","modular","split"]: assert f"g-grid-{v}" in css or v == "editorial"
  assert "var(--g-radius)" in css or "var(--g-cut)" in css
```

- [ ] **Step 2–4:** fail → viết → pass; trình duyệt: mỗi section × 4 grid × 4 shape (`DS_COOL` và `DS_BNM`) ở 3 cỡ màn bằng `check.js` của scratchpad (hoặc spec Playwright tạm), 0 lỗi; chụp lưới ảnh cho 1440×900 và soát.
- [ ] **Step 5: Commit** `feat(landing): lay out hero, timeline, split, manifesto and gallery by genome`

### Task 8: 4 section còn lại đọc lưới và hình khối

Như Task 7 cho `offer-list, interactive-picker, testimonials, cta-footer`. Test tham số hoá như Task 7 với danh sách này. Commit `feat(landing): lay out offer, picker, testimonials and footer by genome`.

### Task 9: 3 section mới

**Files:**
- Create: `app/agents/landing/library/sections/{product-showcase,feature-grid,editorial-collection}/{section.html.j2,meta.json,section.css,section.js}`
- Modify: `SectionType` trong `schemas.py` và `frontend/src/lib/landing/types.ts`; sinh lại JSON Schema của skill.
- Test: `tests/test_landing_sections.py` (test tham số hoá sẵn có tự phủ), `tests/test_landing_pipeline.py`

**Interfaces:**
- `product-showcase`: trường `label` ≤24, `title` ≤22, `title_em` ≤22, `body` ≤140, `point_{1..4}_title` ≤24 (1–3 bắt buộc), `point_{1..4}_body` ≤90, `cta` ≤28; ô `product` 4:5; `object_pose` mời vật thể ghé (x .7, y .55, h .4); chuyển động: các điểm nổi bật hiện lần lượt theo cuộn, ghim 220vh.
- `feature-grid`: `label`, `title`, `title_em`, `cell_{1..6}_title` ≤24 (1–4 bắt buộc), `cell_{1..6}_body` ≤80, `cell_{1..6}_stat` ≤6 (tùy chọn, `sample_label` false — số chỉ hiện khi có); ô `cell-1..6` 1:1 tùy chọn; lưới bento theo `g-grid-*`.
- `editorial-collection`: `label`, `title`, `title_em`, `item_{1..6}_name` ≤22 (1–4 bắt buộc), `item_{1..6}_note` ≤40, `item_{1..6}_price` ≤14 (`sample_label` true), `need_note` ≤60 (`sample_label` true); ô `look-1..6` 4:5; lưới tạp chí lệch, ảnh trượt ngang theo cuộn trên máy tính, vuốt ngang trên điện thoại (`data-scroll-x`).
- `industries`/`archetypes` trong meta đặt theo nhóm ngành ở bảng Task 2 để trợ lý chọn.
- `check_directions` không đổi luật (vẫn hero đầu, cta cuối).

- [ ] **Step 1: Test** — thêm `test_twelve_sections_in_library: assert len(LIB.sections) == 12`; test cũ `test_nine_sections_in_library` đổi thành 12.
- [ ] **Step 2–4:** fail → viết (cả CSS theo 4 grid × 4 shape như Task 7) → pass; trình duyệt 3 section × 3 cỡ màn × `DS_COOL`/`DS_BNM`.
- [ ] **Step 5: Commit** `feat(landing): add product showcase, feature grid and editorial collection sections`

## Phần C: Giao diện, mẫu và kiểm chứng

### Task 10: Gen thị giác trên giao diện

**Files:**
- Modify: `frontend/src/lib/landing/types.ts`, `frontend/src/store/useLandingStore.ts`, `frontend/src/lib/landing/api.ts`, `frontend/src/components/landing-studio/{BriefScreen,BuildScreen}.tsx`, `frontend/src/i18n/translations.ts`, `frontend/e2e-tests/landing-flow.spec.ts`
- Test: `frontend/e2e-tests/landing-flow.spec.ts`

**Interfaces:**
- TS: `VisualGenome`, `GeneBasis` … trùng tên trường Task 1; store có `genome: VisualGenome | null`; `postBrief` trả `{brief, decisions, genome}`; `streamBuild` body thêm `genome`; `postDirections` gửi `genome`.
- BriefScreen: thẻ "Gen thị giác" (`data-testid="genome-card"`): 9 dòng, mỗi dòng tên gen tiếng Việt, giá trị đọc được (vd. "Lưới · biên tập lệch"), và căn cứ "“{quote}” · {source}".
- BuildScreen: panel Hệ thống thiết kế thêm một dòng tóm tắt genome (lưới · hình khối · chuyển động · hoạ tiết · vật thể).
- Nhãn vi/en cho 9 gen và mọi giá trị đặt trong nhóm `landing_studio`.

- [ ] **Step 1: Test e2e** — `test('brief shows visual genome with sources')`: `genome-card` có 9 dòng và chứa “Mộc mạc, hoài niệm”.
- [ ] **Step 2–4:** fail → viết → pass; chạy cả `landing-flow.spec.ts` và `landing-unit.spec.ts`; `npx eslint` các file sửa 0 lỗi; `npx tsc --noEmit` sạch.
- [ ] **Step 5: Commit** `feat(landing-ui): show the visual genome and its DNA sources`

### Task 11: 6 thương hiệu mẫu, kiểm chứng khác biệt, tài liệu skill

**Files:**
- Modify: `app/agents/landing/fixtures.py` (thêm `sample_page(key) -> str` ráp trang mẫu cho từng brand trong `SAMPLE_BRIEFS` với genome suy ra, hướng mặc định theo nhóm ngành: F&B dùng 9 chương hiện tại; saas dùng `hero-object, product-showcase, feature-grid, split-stats, testimonials, cta-footer`; fashion dùng `hero-object, editorial-collection, manifesto, space-gallery, testimonials, cta-footer`; spa dùng `hero-object, manifesto, offer-list, space-gallery, testimonials, cta-footer`; edu dùng `hero-object, feature-grid, timeline-stages, interactive-picker, testimonials, cta-footer`; law dùng `hero-object, split-stats, feature-grid, timeline-stages, testimonials, cta-footer`; câu chữ lấy `example` của section, `sample_label` giữ nguyên)
- Modify: `.claude/skills/landing-from-brand-dna/references/{process.md,lessons.md,materials.md}`, `.claude/skills/landing-from-brand-dna/SKILL.md` (nhắc genome ở bước 2 và 4)
- Test: `tests/test_landing_samples.py`

**Interfaces:**
- `sample_page(key: str) -> str` trong `fixtures.py`.

- [ ] **Step 1: Test**

```python
@pytest.mark.parametrize("key", sorted(SAMPLE_BRIEFS))
def test_sample_page_assembles_clean(key):
  html = sample_page(key); assert "{{" not in html and "g-grid-" in html
def test_bnm_sample_keeps_its_character():
  html = sample_page("bnm"); assert "g-grid-editorial" in html and 'data-object="vessel"' in html
```

- [ ] **Step 2–4:** fail → viết → pass. Rồi kiểm trình duyệt: ráp 6 trang vào `landings/samples/<key>.html`, quét 3 cỡ màn bằng `check.js` (mọi chương tại 0 và 0,6): 0 lỗi JS, 0 chữ đè/lẹm, không tràn. Chụp hero + 2 chương mỗi brand ở 1440×900, ghép một tấm so sánh 6 cột; tự soát và gửi tấm ghép cho người dùng.
- [ ] **Step 5: Cập nhật tài liệu skill** (bước 2 có genome và bảng gen; bài học mới rút ra khi soát ảnh); `python -m pytest tests -q` toàn bộ xanh; `cd frontend && npm run build` thành công.
- [ ] **Step 6: Commit** `feat(landing): sample brands across industries and genome-aware skill docs`
