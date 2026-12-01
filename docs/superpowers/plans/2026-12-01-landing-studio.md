# Landing Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dựng landing page từ Brand DNA theo hai tầng dùng chung một quy trình 7 bước. Tầng 1 là skill cho Claude Code. Tầng 2 là tab "Landing page" trong BrandFlow: Gemini đưa ra quyết định, trang được ráp từ thư viện section đã kiểm chứng.

**Architecture:**
- **Một nguồn sự thật:** `references/process.md` + `lessons.md` trong skill, cùng schema Pydantic ở `app/agents/landing/schemas.py` (xuất JSON Schema sang skill).
- **Backend:**
  - Pipeline Gemini phát `BuildEvent` qua SSE.
  - Assembler Jinja2 ráp HTML độc lập từ `library/` (section, chất liệu, runtime).
  - Không lưu gì trên máy chủ.
- **Frontend:**
  - Giữ trạng thái dự án bằng zustand + localStorage; ảnh lưu trong IndexedDB.
  - Màn Build đọc sự kiện và điều khiển iframe ở chế độ build.
  - Kiểm tra chất lượng chạy ngay trong trình duyệt.

**Tech Stack:**
- Backend: FastAPI, Pydantic, langchain-google-genai (Gemini), Jinja2, pytest.
- Frontend: Next.js 16, React 19, Tailwind v4, zustand, Playwright Test.
- Trang sinh ra: three 0.160, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13.

**Spec:** `docs/superpowers/specs/2026-12-01-landing-studio-design.md`. Đọc kèm mockup `docs/superpowers/specs/assets/landing-studio/build-screen.html`.

**Trang mẫu gốc:** `.superpowers/brainstorm/1303-1796098688/content/landing-v3.html` (1247 dòng, chưa vào git). Task 2 chép trang này vào skill; mọi task tách section đọc từ bản đã chép.

## Global Constraints

**Nền tảng và cách viết code**
- Next.js 16 có thay đổi phá vỡ: đọc `frontend/node_modules/next/dist/docs/` trước khi viết code frontend (`frontend/AGENTS.md`).
- Python trong repo thụt lề 2 dấu cách, chú thích bằng tiếng Việt. Route đăng ký trong `main.py`, xác thực bằng `Depends(get_current_user)`.

**Trang sinh ra**
- CDN cố định: three 0.160, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13.
- Font phải có subset `vietnamese`. Cấm làm tiêu đề: Inter, Poppins, Montserrat, Roboto.
- Tương phản chữ thường ≥ 4,5:1.
- Dấu tiếng Việt:
  - Ký tự tách có đệm `.34em` trên và `.2em` dưới.
  - Line-height ≥ 1,0.
  - Nhãn nhỏ ≥ 13,5px, độ đậm 600.
  - Ký tự ẩn dịch `yPercent: 175`.
  - Tách theo từ bằng `white-space: nowrap`.
- Hiệu năng:
  - Không ghi biến CSS lên `<html>` mỗi khung hình.
  - Không chạy liên tục `filter: blur` hay `mix-blend-mode` trên lớp lớn.
  - Ngẫu nhiên dùng hạt cố định.
- Bịa số liệu, đánh giá, thực đơn, giá hay địa chỉ đều phải có nhãn "mẫu" hoặc "chờ bổ sung".
- Mọi câu chữ phải qua danh sách từ cấm của `scripts/banned-words.json`.

**Kiểm tra chất lượng**
- 3 cỡ màn: 1440×900, 658×682, 390×844.
- Cuộn trung bình ≥ 55 khung/giây, p95 ≤ 20ms.
- 0 lỗi JS, không tràn ngang.

**Ảnh**
- Cắt đúng tỉ lệ 4:5, 16:9, 1:1 hoặc 1200×630.
- Né logo Gemini: `WM = 152` px tính từ mép phải và mép dưới với ảnh khoảng 1MP.
- JPEG chất lượng 84.
- Máy chủ không nhận ảnh; ảnh lưu ở IndexedDB phía client.

**Màn Build**
- Token:
  - Nền `#0B1120`.
  - Bề mặt `#0F172A` / `#121B2E` / `#172238`.
  - Viền `#1E293B` / `#2A3850`.
  - Chữ `#E2E8F0` / `#94A3B8` / `#64748B`.
  - Đang chạy `#22D3EE` / `#06B6D4`.
  - Nút chính gradient `#2563EB → #06B6D4`.
  - Xong `#34D399`, thiếu `#FBBF24`.
- Font: tiêu đề Space Grotesk, chữ thường Inter, nhãn 10,5px in hoa giãn 0,09em.
- Bo góc 12px cho khung, 6–8px cho chip.
- Easing `cubic-bezier(.22,1,.36,1)`.
- Không có log chữ đơn cách, không hiện toạ độ pixel. Mỗi lúc chỉ một chú thích.
- Giao diện module dùng chữ "trợ lý", không dùng "agent", vì "agent" nằm trong danh sách từ cấm.

**Chi phí và quy trình làm việc**
- Tổng thời gian gọi Gemini cho một lần dựng dưới khoảng 2 phút.
- Làm trên nhánh `feat/landing-studio`. Chỉ gộp vào `main` và push ở Task 18.

## Review Focus

1. **DNA thiếu hoặc lệch kiểu:** không có `core_usps`, màu không phải mã hex, thiếu tên, trường là chuỗi thay vì danh sách. Brief phải đánh dấu thiếu và chạy tiếp, không lỗi 500. Test nằm ở Task 3 `test_normalize_dna_tolerates_missing_and_malformed`.
2. **Gemini trả câu chữ tiếng Việt dài quá giới hạn của trường.** Cổng phải phát hiện, và pipeline thử lại với gợi ý rút gọn rồi mới chịu dùng. Test ở Task 4 `test_check_chapters_flags_over_limit_copy` và Task 10 `test_build_retries_over_limit_chapter_once`.
3. **Gemini lỗi hoặc hết giờ giữa luồng SSE.** Luồng phải phát sự kiện `error` có `title` dễ hiểu rồi đóng sạch; client hiện nút "Thử lại". Test ở Task 11 `test_build_stream_emits_error_event_on_llm_failure` và Task 14 `landing flow shows retry on stream error`.
4. **Ảnh tải lên khác thường:** PNG có nền trong suốt, ảnh nhỏ 400px, ảnh dọc cho ô ngang, HEIC. Ảnh vẫn được cắt đúng; ảnh nhỏ có cảnh báo; định dạng không đọc được thì báo rõ. Test ở Task 12 `cropForSlot handles alpha, small and wrong-orientation images`.
5. **Bảng màu DNA toàn màu nhạt** (tương phản thấp). Cổng hệ thống thiết kế phải chặn, và pipeline thêm màu mực đậm. Test ở Task 3 `test_check_design_system_rejects_low_contrast`.

---

## Phần A: Tầng 1, skill `landing-from-brand-dna`

### Task 1: Công cụ kiểm tra và nhập ảnh trong skill

**Files:**
- Create:
  - `.claude/skills/landing-from-brand-dna/scripts/scan.js`
  - `.claude/skills/landing-from-brand-dna/scripts/scanrun.js`
  - `.claude/skills/landing-from-brand-dna/scripts/shoot.js`
  - `.claude/skills/landing-from-brand-dna/scripts/perf.js`
  - `.claude/skills/landing-from-brand-dna/scripts/serve.py`
  - `.claude/skills/landing-from-brand-dna/scripts/import_images.py`
  - `.claude/skills/landing-from-brand-dna/scripts/compare.py`
  - `.claude/skills/landing-from-brand-dna/scripts/README.md`
- Test: `tests/test_landing_skill_scripts.py`
- Nguồn: các script cùng tên trong thư mục tạm của phiên trước. Chép theo nội dung đã chạy ở phiên đó:
  - `scan.js`, `scan2.js` (danh sách loại trừ có `.deco`)
  - `scanrun.js`, `shoot.js`, `perf.js`, `serve.py`
  - `.superpowers/brainstorm/1303-1796098688/import_ai_images.py`

**Interfaces:**
- Produces:
  - `import_images.crop_box(w: int, h: int, ratio: float, focus: tuple[float, float] | None, wm: int = 152) -> tuple[int, int, int, int]`
  - `import_images.import_dir(src: Path, out: Path, spec: dict[str, tuple[float, int]], focus: dict[str, tuple[float, float]]) -> list[str]`
  - `import_images.spec_from_imageplan(path: Path) -> tuple[dict, dict]`: đọc `ImagePlan` JSON (Task 3). Tỉ lệ `"4:5"` thành 0.8, `"1200x630"` thành 1200/630.
  - `serve.py <root> <port>`: `/` trả `landing.html` (hoặc `--index <file>`), `/files/x` trả `<root>/x`.
  - Các script Node nhận `--chrome <path>` (mặc định đọc biến `CHROME_PATH`) và `--playwright <path>` (mặc định là `frontend/node_modules/playwright`). Không còn đường dẫn cứng tới thư mục tạm.

- [ ] **Step 1: Viết test cho `crop_box` và `spec_from_imageplan`**

```python
def test_crop_box_avoids_gemini_star_928x1152_4x5():
  x0, y0, x1, y1 = crop_box(928, 1152, 4/5, None)
  assert (x1 - x0, y1 - y0) == (800, 1000)
  assert x1 <= 928 - 152 + 1 or y1 <= 1152 - 152 + 1

def test_crop_box_dish_keeps_focus_centered():
  x0, y0, x1, y1 = crop_box(1024, 1024, 1.0, (0.5, 0.49))
  assert x1 - x0 == y1 - y0 == 740
  assert abs((x0 + x1) / 2 - 512) <= 1

def test_crop_box_wide_share_image():
  x0, y0, x1, y1 = crop_box(1424, 752, 1200/630, None)
  assert x1 <= 1424 - 152 + 1 and round((x1 - x0) / (y1 - y0), 2) == round(1200/630, 2)

def test_spec_from_imageplan_reads_ratios(tmp_path):
  p = tmp_path / "plan.json"
  p.write_text('{"style_block":"x","guide":"g","slots":[{"slot":"house-1","ratio":"4:5","min_edge":1600,"description":"d","prompt":"p"},{"slot":"share","ratio":"1200x630","min_edge":1200,"description":"d","prompt":"p"}]}', encoding="utf-8")
  spec, focus = spec_from_imageplan(p)
  assert spec["house-1"] == (0.8, 1600) and round(spec["share"][0], 3) == round(1200/630, 3)
```

Nạp module bằng `importlib.util.spec_from_file_location` từ `.claude/skills/landing-from-brand-dna/scripts/import_images.py`, vì thư mục có dấu chấm nên không import thường được.

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_skill_scripts.py -v`
Expected: FAIL, không tìm thấy file script.

- [ ] **Step 3: Chép script và tham số hoá**
  - `import_images.py` giữ thuật toán `crop_box` như bản đã chạy (hai vùng: bỏ dải phải hoặc bỏ dải dưới, chọn khung lớn hơn, giữ `assert` né góc). Thêm `spec_from_imageplan`. `FOCUS` mặc định `{"dish-": (0.5, 0.49)}`.
  - Script Node bỏ đường dẫn cứng, nhận tham số như ở mục Produces.
  - `scan.js` dùng danh sách loại trừ `#loader,#stairs,script,style,.marq,.cur,.deco,.odo,.nav,.bk,[hidden],.mbar,.skip`.
  - `README.md` ghi một dòng cho mỗi script: dùng khi nào, lệnh chạy, ngưỡng đạt.

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_skill_scripts.py -v`
Expected: 4 passed

- [ ] **Step 5: Commit**

```bash
git add .claude/skills/landing-from-brand-dna/scripts tests/test_landing_skill_scripts.py
git commit -m "feat(landing-skill): add QA, capture and image import scripts"
```

### Task 2: Hướng dẫn skill, quy trình, bài học, trang mẫu

**Files:**
- Create:
  - `.claude/skills/landing-from-brand-dna/SKILL.md`
  - `.claude/skills/landing-from-brand-dna/references/process.md`
  - `.claude/skills/landing-from-brand-dna/references/lessons.md`
  - `.claude/skills/landing-from-brand-dna/references/typography.md`
  - `.claude/skills/landing-from-brand-dna/references/materials.md`
  - `.claude/skills/landing-from-brand-dna/references/motion.md`
  - `.claude/skills/landing-from-brand-dna/references/image-prompts.md`
  - `.claude/skills/landing-from-brand-dna/references/conversion.md`
  - `.claude/skills/landing-from-brand-dna/templates/bep-nha-moc/landing.html`, chép nguyên từ trang mẫu gốc.
- Test: `tests/test_landing_skill_docs.py`

**Interfaces:**
- Produces:
  - `references/process.md` có đúng 7 tiêu đề `## Bước 1. …` đến `## Bước 7. …`, mỗi bước có các mục `**Vào**`, `**Ra**`, `**Cổng**`. Task 9 đọc file này làm phần hệ thống của prompt.
  - `references/lessons.md` có danh sách gạch đầu dòng. Task 9 nhúng nguyên vào prompt bước 4 và bước 6.
  - `references/typography.md` có bảng font: `family | vai trò | đã kiểm dấu | ghi chú`.

- [ ] **Step 1: Viết test cấu trúc tài liệu**

```python
def test_skill_frontmatter_has_name_and_description():
  head = read("SKILL.md").split("---")[1]
  assert "name: landing-from-brand-dna" in head and "description:" in head

def test_process_has_seven_steps_with_gates():
  text = read("references/process.md")
  assert [f"## Bước {i}." in text for i in range(1, 8)] == [True] * 7
  assert text.count("**Cổng**") == 7

def test_every_path_named_in_skill_md_exists():
  for rel in re.findall(r"`((?:references|scripts|templates|schemas)/[^`]+)`", read("SKILL.md")):
    assert (SKILL / rel).exists(), rel

def test_golden_template_is_full_page():
  html = read("templates/bep-nha-moc/landing.html")
  assert html.count("<section id=") == 9 and "lenis@1.1.13" in html
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_skill_docs.py -v`
Expected: FAIL

- [ ] **Step 3: Viết tài liệu**
  - `process.md`: chép mục 5 của spec, đủ Vào, Ra, Cổng cho từng bước.
  - `lessons.md`: chép mục "Bài học bắt buộc" của spec.
  - `typography.md`: liệt kê 8 font khởi đầu ở mục 8 spec cùng cách kiểm dấu (chuỗi thử `Ắ Ặ Ẫ Ở Ợ Ữ ộ ễ ỹ Đ` ở 13,5px và 120px).
  - `materials.md` và `motion.md`: mỗi mục ghi tên, khi nào dùng, và đoạn mã trong trang mẫu theo số dòng.
    - CSS chất liệu ở dòng 453–536; JS chất liệu ở 1114–1245.
    - Tách chữ ở 768, bậc thang ở 775, bộ đếm ở 971, vật thể 3D ở 789–969.
  - `image-prompts.md`: khối phong cách và prompt mẫu, lấy từ `anh-ai-bep-nha-moc/PROMPTS.md`, kèm quy trình tạo ảnh 1 trước.
  - `conversion.md`: phiếu giữ chỗ, thanh nút trên điện thoại, SEO/OG/JSON-LD, nhãn mẫu.
  - `SKILL.md` gồm 6 phần:
    - Khi nào dùng.
    - Cách làm với người dùng: đề xuất, duyệt, dựng, vòng góp ý; mỗi vòng chụp trước/sau bằng `scripts/compare.py`.
    - 7 bước, mỗi bước trỏ tới `references/process.md`.
    - Các cổng và lệnh kiểm tra trong `scripts/`.
    - Thư mục kết quả `landings/<slug>/`.
    - Bước thu hoạch: section mới theo định dạng ở `app/agents/landing/library/`, mở PR riêng.

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_skill_docs.py -v`
Expected: 4 passed

- [ ] **Step 5: Commit**

```bash
git add .claude/skills/landing-from-brand-dna tests/test_landing_skill_docs.py
git commit -m "feat(landing-skill): add skill guide, process, lessons and golden template"
```

---

## Phần B: Lõi backend, gồm schema, cổng, thư viện, assembler

### Task 3: Schema, cổng kiểm tra, từ cấm dùng chung

**Files:**
- Create:
  - `app/agents/landing/__init__.py`
  - `app/agents/landing/schemas.py`
  - `app/agents/landing/gates.py`
  - `app/agents/landing/dna.py`
  - `app/agents/landing/export_schemas.py`
  - `scripts/banned-words.json`
  - `.claude/skills/landing-from-brand-dna/schemas/*.json` (sinh ra bằng script)
- Modify: `scripts/check-lang.js`: đọc danh sách từ `scripts/banned-words.json` thay vì mảng viết cứng, giữ nguyên thông báo.
- Test:
  - `tests/test_landing_schemas.py`
  - `tests/test_landing_gates.py`
  - `tests/fixtures/landing_common.py`: chứa `BNM_DNA` (dict DNA mẫu Bếp Nhà Mộc). Task 4 bổ sung thêm hằng số vào file này.

**Interfaces:**
- Produces trong `schemas.py`:
  - **Kiểu chung:**
    - `SectionType = Literal["hero-object","timeline-stages","split-stats","manifesto","space-gallery","offer-list","interactive-picker","testimonials","cta-footer"]`
    - `Layer = Literal["layout","material","type","media","motion"]`
  - **Bước 1:** `DnaBrief(brand_name: str, industry: str, audience: str|None, usps: list[str], tone: str|None, positioning: str|None, archetype: str|None, colors: list[str], type_hint: str|None, mood: list[str], rules: list[str], missing: list[Literal["logo","real_photos","products_prices","address","hours","phone","reviews"]])`
  - **Bước 2:**
    - `Decision(source: str, quote: str, decision: str, applies_to: Literal["type","color","motion","object","interaction","material","copy"])`
    - `DecisionMap(decisions: list[Decision])`
  - **Bước 3:**
    - `ChapterPlan(id: str, section: SectionType, purpose: str, headline: str)`
    - `Direction(id: Literal["A","B","C"], name: str, idea: str, chapters: list[ChapterPlan], signature_object: str, signature_interaction: str, material: str)`
    - `DirectionSet(directions: list[Direction])`: vỏ bọc để gọi LLM có cấu trúc (Task 9).
  - **Bước 4:**
    - `ColorRole(name: str, hex: str, role: Literal["background","ink","accent","secondary","highlight"], share: int)`
    - `FontPick(role: Literal["display","text","hand"], family: str)`
    - `DesignSystem(fonts: list[FontPick], colors: list[ColorRole], motion: Literal["slow","calm","lively"], cta: dict[str, str], materials: dict[str, str])`. Khoá của `materials` là id chương.
  - **Bước 5:**
    - `ImageSlot(slot: str, ratio: Literal["4:5","16:9","1:1","1200x630"], min_edge: int, description: str, prompt: str)`
    - `ImagePlan(style_block: str, guide: str, slots: list[ImageSlot])`
  - **Bước 6:** `ChapterSpec(id: str, section: SectionType, variant: str, copy: dict[str, str], images: dict[str, str], material: str, motion: str)`
  - **Bước 7:**
    - `QaIssue(chapter: str|None, kind: Literal["overlap","clip","overflow","js_error","fps"], detail: str)`
    - `QaReport(size: str, issues: list[QaIssue], fps: float|None, p95_ms: float|None)`
  - **Sự kiện:** `BuildEvent(type: Literal["stage","chapter","layer","decision","qa","done","error"], stage: int|None = None, chapter: str|None = None, layer: Layer|None = None, status: Literal["start","ok","warn","fail"], title: str, detail: str = "", data: dict = {}, t: float)`
- Produces trong `dna.py`: `normalize_dna(dna: dict) -> DnaBrief`. Gộp theo thứ tự ưu tiên `brandDNA > intakeAnalysis > wizardAnswers > extractedAnswers`, giống `masterDNA` ở `frontend/src/app/design-studio/page.tsx:56-75`. Màu chỉ giữ mã `#RRGGBB` hợp lệ. Trường thiếu không được bịa.
- Produces trong `gates.py`:
  - `contrast_ratio(a: str, b: str) -> float`
  - `check_copy(text: str) -> list[str]`: dò từ cấm.
  - `check_decisions(dm: DecisionMap) -> list[str]`: tối thiểu 5 quyết định, mỗi cái có `source`.
  - `check_directions(ds: list[Direction]) -> list[str]`:
    - Có 2–3 hướng, mỗi hướng 6–9 chương.
    - Chương đầu là `hero-object`, chương cuối là `cta-footer`.
    - Hai hướng bất kỳ không được có cùng dãy `section`.
  - `check_design_system(ds: DesignSystem, verified_fonts: set[str]) -> list[str]`:
    - Màu `ink` trên `background` có tương phản ≥ 4.5.
    - Font nằm trong danh mục, không phải font cấm.
    - Không có hai chương liền nhau dùng cùng chất liệu.
  - `check_chapters(specs: list[ChapterSpec], library: "Library") -> list[str]`:
    - Đủ trường bắt buộc, không vượt `max_chars`.
    - Trường có `sample_label` phải mang nhãn mẫu.
    - Câu chữ qua `check_copy`.
- Produces trong `export_schemas.py`: `export(out_dir: Path) -> list[Path]`, ghi JSON Schema của mọi model ra thư mục.

- [ ] **Step 1: Viết test schema và DNA**

```python
def test_normalize_dna_bep_nha_moc_example():
  b = normalize_dna(BNM_DNA)  # từ tests/fixtures/landing_common.py: 3 màu #4A5D23 #8B4513 #F5DEB3, archetype "Caregiver + Innocent"
  assert b.brand_name == "Bếp Nhà Mộc" and b.colors == ["#4A5D23", "#8B4513", "#F5DEB3"]
  assert "logo" in b.missing and "address" in b.missing

def test_normalize_dna_tolerates_missing_and_malformed():
  b = normalize_dna({"intakeAnalysis": {"core_usps": "một chuỗi", "visual_brand_dna": {"primary_colors": ["xanh", "#12345G", "#0E7490"]}}})
  assert b.brand_name == "" and b.usps == ["một chuỗi"] and b.colors == ["#0E7490"]

def test_build_event_round_trips_json():
  e = BuildEvent(type="layer", stage=6, chapter="05", layer="type", status="ok", title="Chữ", t=12.4)
  assert BuildEvent.model_validate_json(e.model_dump_json()) == e

def test_exported_schemas_match_models(tmp_path):
  paths = export(tmp_path)
  committed = SKILL / "schemas"
  assert {p.name for p in paths} == {p.name for p in committed.glob("*.json")}
  for p in paths: assert p.read_text("utf-8") == (committed / p.name).read_text("utf-8")
```

- [ ] **Step 2: Viết test cổng**

```python
def test_contrast_ratio_known_pair():
  assert round(contrast_ratio("#1E160E", "#F2EADC"), 1) >= 13.0

def test_check_design_system_rejects_low_contrast():
  ds = make_ds(colors=[("#F5DEB3", "background"), ("#E8D9BC", "ink")])
  assert any("tương phản" in e for e in check_design_system(ds, {"Brygada 1918"}))

def test_check_design_system_rejects_banned_display_font():
  assert any("Poppins" in e for e in check_design_system(make_ds(display="Poppins"), {"Poppins"}))

def test_check_directions_requires_distinct_sequences():
  a = make_dir("A", ["hero-object", "split-stats", "space-gallery", "offer-list", "testimonials", "cta-footer"])
  assert check_directions([a, a.model_copy(update={"id": "B"})])

def test_check_copy_flags_banned_words():
  assert check_copy("Giải pháp đột phá hàng đầu") and not check_copy("Về nhà ăn cơm")
```

`test_check_chapters_flags_over_limit_copy` nằm ở Task 4, vì cần `Library`.

- [ ] **Step 3: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_schemas.py tests/test_landing_gates.py -v`
Expected: FAIL, không có module `app.agents.landing`.

- [ ] **Step 4: Viết `schemas.py`, `dna.py`, `gates.py`, `export_schemas.py`, `banned-words.json` và sửa `check-lang.js`**
  - `banned-words.json` có dạng `[{"pattern": "\\bđột phá\\b", "reason": "Từ khoa trương bị cấm"}, …]`, gồm đủ 8 mục đang có trong `check-lang.js`.
  - Chạy `python -m app.agents.landing.export_schemas .claude/skills/landing-from-brand-dna/schemas` để sinh file JSON Schema.

- [ ] **Step 5: Chạy test và xác nhận pass**

Run:
- `python -m pytest tests/test_landing_schemas.py tests/test_landing_gates.py -v`
- `node scripts/check-lang.js`

Expected: tất cả pass; `check-lang` in ra báo cáo như cũ.

- [ ] **Step 6: Commit**

```bash
git add app/agents/landing scripts/banned-words.json scripts/check-lang.js .claude/skills/landing-from-brand-dna/schemas tests/test_landing_schemas.py tests/test_landing_gates.py
git commit -m "feat(landing): add shared schemas, DNA normalizer and quality gates"
```

### Task 4: Thư viện, runtime, khung trang, assembler

**Files:**
- Create:
  - `app/agents/landing/library.py`
  - `app/agents/landing/assembler.py`
  - `app/agents/landing/library/fonts.json`
  - `app/agents/landing/library/page.html.j2`
  - `app/agents/landing/library/runtime/runtime.css`
  - `app/agents/landing/library/runtime/runtime.js`
  - `app/agents/landing/library/runtime/build-mode.js`
  - `app/agents/landing/library/runtime/qa-probe.js`
- Modify: `requirements.txt`, thêm dòng `jinja2`.
- Modify: `tests/fixtures/landing_common.py`, thêm `BRIEF` (= `normalize_dna(BNM_DNA)`), `DS_BNM` (alias `DS`; 5 màu 60/20/10/6/4 như mockup, font Brygada 1918 / Phudu / Dancing Script) và `DS_COOL` (bảng màu lạnh tối, font Fraunces / Be Vietnam Pro).
- Test: `tests/test_landing_assembler.py`

**Interfaces:**
- Consumes: các model của Task 3.
- Produces:
  - `FieldSpec(max_chars: int, required: bool = True, sample_label: bool = False)`
  - `SectionMeta(type: SectionType, variants: list[str], fields: dict[str, FieldSpec], slots: dict[str, str], layers: list[Layer], industries: list[str], archetypes: list[str], perf_cost: Literal["low","mid","high"], object_pose: dict, example: dict)`
  - `MaterialMeta(name: str, industries: list[str], perf_cost: str, example_colors: dict)`
  - `Library(sections: dict[str, SectionMeta], materials: dict[str, MaterialMeta], fonts: list[dict])`
  - `load_library(root: Path = LIB_ROOT) -> Library`: kết quả được cache.
  - `render_chapter(system: DesignSystem, spec: ChapterSpec, lib: Library) -> str`: trả `<section id="c{spec.id}" data-chapter="{spec.id}" data-section="{type}">…</section>`.
  - `render_shell(brief: DnaBrief, system: DesignSystem, used_sections: set[str], used_materials: set[str], lib: Library, build_mode: bool) -> str`:
    - Tạo trang đầy đủ với `<main id="chapters"></main>` trống.
    - CSS biến màu viết dạng `--c-<role>`.
    - Link Google Fonts có `&subset=vietnamese`.
    - Chỉ nạp CSS/JS của các section và chất liệu được dùng.
  - `assemble(brief, system, chapters: list[ChapterSpec], lib, build_mode=False) -> str`: shell cộng toàn bộ chương.
  - Ảnh trong template viết là `<img data-slot="{slot}" src="{placeholder}">`. Ảnh tạm là SVG data URI có nhãn "ảnh tạm · {slot}".
  - **Runtime JS** (`window.LS`):
    - `LS.mount(el: HTMLElement): void` khởi tạo một chương: Lenis, ScrollTrigger, tách chữ, hiệu ứng chương.
    - `LS.setSlot(slot: string, url: string): void`
    - `LS.booking.open(): void`
  - **`build-mode.js`** nhận `postMessage`:
    - `{type:"ls:append", html}` gắn chương mới và gọi `LS.mount`.
    - `{type:"ls:reveal", chapter, layer}` hiện lớp `[data-layer=layer]` của chương đó, các lớp sau vẫn ẩn.
    - `{type:"ls:build", on:boolean}` bật hoặc tắt chế độ build. Khi bật, phần tử có `data-box` được vẽ viền nét đứt kèm nhãn.
    - Báo về trang cha `{type:"ls:ready"}` và `{type:"ls:error", message}`.
  - **`qa-probe.js`:**
    - `window.__lsScan(): string[]`, cùng thuật toán với `scan.js` ở Task 1.
    - `window.__lsPerf({steps:number}): Promise<{fps:number, p95:number, jank:number}>` tự cuộn hết trang và đo bằng `requestAnimationFrame`.

- [ ] **Step 1: Viết test assembler (chưa có section nào)**

```python
def test_shell_has_fonts_with_vietnamese_subset_and_color_vars():
  html = render_shell(BRIEF, DS, set(), set(), load_library(), build_mode=False)
  assert "subset=vietnamese" in html and "--c-ink:#1E160E" in html.replace(" ", "")
  assert 'id="chapters"' in html and "lenis@1.1.13" in html and "gsap/3.12.5" in html

def test_shell_includes_build_mode_only_when_asked():
  lib = load_library()
  assert "ls:reveal" in render_shell(BRIEF, DS, set(), set(), lib, True)
  assert "ls:reveal" not in render_shell(BRIEF, DS, set(), set(), lib, False)

def test_shell_seo_has_jsonld_and_og_from_brief():
  html = render_shell(BRIEF, DS, set(), set(), load_library(), False)
  assert '"@type"' in html and f'content="{BRIEF.brand_name}' in html

def test_check_chapters_flags_over_limit_copy():
  lib = load_library()
  spec = ChapterSpec(id="01", section="hero-object", variant="vessel", copy={"wordmark": "X" * 999}, images={}, material="paper", motion="slow")
  assert any("vượt" in e for e in check_chapters([spec], lib))
```

Test cuối dùng `fixtures/section-stub` (xem Step 3) cho tới khi Task 5 có section thật.

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_assembler.py -v`
Expected: FAIL

- [ ] **Step 3: Viết `library.py`, `assembler.py`, `page.html.j2`, runtime và `fonts.json`**
  - **Runtime** tách từ trang mẫu, gồm:
    - Lenis + ScrollTrigger (dòng 759–766).
    - Tách chữ có mặt nạ (768–770).
    - Mép giấy rách (772) và bậc thang (775).
    - Phiếu giữ chỗ (1044–1060, 1082–1087).
    - Đổi ảnh: thay cơ chế `data-ai` bằng `data-slot` và `LS.setSlot`.
    - Màn chờ và chuyển cảnh bậc thang (1093–1112).
    - Bỏ dòng ghi `--vs` và `--vb` đã gỡ ở vòng hiệu năng.
  - **`fonts.json`:** 8 font khởi đầu, mỗi font có trường `verified` (bool). Chỉ font `verified: true` mới được dùng.
  - **Section tạm cho test:** thêm `library/sections/hero-object/meta.json` tạm với `wordmark.max_chars = 12`. Task 5 thay bằng bản thật.

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_assembler.py -v`
Expected: 4 passed

- [ ] **Step 5: Commit**

```bash
git add app/agents/landing requirements.txt tests/test_landing_assembler.py
git commit -m "feat(landing): add library loader, page shell, runtime and assembler"
```

### Task 5: Section nhóm 1: `hero-object`, `timeline-stages`, `split-stats`

**Files:**
- Create: `app/agents/landing/library/sections/{hero-object,timeline-stages,split-stats}/{section.html.j2,meta.json,section.css,section.js}`
- Create: `app/agents/landing/library/sections/hero-object/vessel.js`
- Test: `tests/test_landing_sections.py`

**Interfaces:**
- Consumes: `render_chapter`, `SectionMeta` (Task 4).
- Produces:
  - **`hero-object`:**
    - Biến thể `vessel` (3D) và `image` (ảnh sản phẩm trên nền trơn).
    - Trường: `wordmark_left`, `wordmark_right`, `eyebrow_left`, `eyebrow_right`, `foot_left`, `foot_right`, `greeting`, `cue`, `lede`.
    - `vessel.js` export `createVessel({canvas, profile: "pot"|"jar"|"cup"|"vase", glaze: {body, rim, inside}, seal: string, poses})`.
    - Tư thế vật thể của từng chương lấy từ `meta.json` (`object_pose`) của chương đó.
    - Khi `prefers-reduced-motion` bật, hoặc máy có `navigator.hardwareConcurrency <= 4` và màn hẹp hơn 820px, dùng ảnh tĩnh (`data-slot="object-still"`).
  - **`timeline-stages`:** 3 giai đoạn. Trường `title_a`, `title_b`, `stages[].label`, `stages[].caption`, `note`. Ô ảnh `stage-1..3` tỉ lệ 16:9.
  - **`split-stats`:** trường `title_a`, `title_b`, `body`, `big_number`, `big_caption`, `stat_*`, `marquee[]`. Biến thể `plain` và `botanical`.
- Mọi phần tử trong section mang đúng `data-layer`. Khung chính có `data-box` mô tả bằng chữ, ví dụ `"Tiêu đề H2"`, `"Ảnh 16:9"`.

- [ ] **Step 1: Viết test render cho mọi section có trong thư viện**

```python
@pytest.mark.parametrize("stype", sorted(load_library().sections))
@pytest.mark.parametrize("ds", [DS_BNM, DS_COOL], ids=["bnm", "cool"])
def test_every_section_renders_clean(stype, ds):
  lib = load_library(); meta = lib.sections[stype]
  html = render_chapter(ds, ChapterSpec(id="03", section=stype, variant=meta.variants[0], copy=meta.example["copy"], images={}, material="paper", motion="calm"), lib)
  assert "{{" not in html and "{%" not in html and 'data-chapter="03"' in html
  for layer in meta.layers: assert f'data-layer="{layer}"' in html
  assert "data-box=" in html

def test_example_copy_respects_limits():
  lib = load_library()
  for meta in lib.sections.values():
    for k, f in meta.fields.items():
      v = meta.example["copy"].get(k, "")
      assert len(v) <= f.max_chars, (meta.type, k)
```

`DS_COOL` là bảng màu lạnh và tối, chọn khác hẳn Bếp Nhà Mộc để bắt lỗi màu viết cứng.

- [ ] **Step 2: Chạy test và xác nhận 3 section mới đang fail**

Run: `python -m pytest tests/test_landing_sections.py -v`
Expected: FAIL

- [ ] **Step 3: Tách 3 section từ trang mẫu**

| Section | HTML | CSS | JS |
|---|---|---|---|
| hero-object | 605–616 | 93–107, 285–314 | 3D 789–969, chào theo giờ 1022 |
| timeline-stages | 618–635 | 108–132, 322–327 | 971–979 |
| split-stats | 637–648 | 133–161 | 980–990; thảo mộc 1185–1207; phiến lá 1208–1221 |

  - Thay màu viết cứng bằng `var(--c-*)`.
  - Thay chữ viết cứng bằng biến Jinja.
  - Ghi giới hạn ký tự đo theo bản mẫu vào `meta.json`. Ví dụ `wordmark` ≤ 12; tiêu đề chương ≤ 28 ký tự mỗi dòng.

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_sections.py -v`
Expected: pass cho 3 section × 2 bảng màu.

- [ ] **Step 5: Commit**

```bash
git add app/agents/landing/library/sections tests/test_landing_sections.py
git commit -m "feat(landing): extract hero, timeline and split-stats sections"
```

### Task 6: Section nhóm 2: `manifesto`, `space-gallery`, `offer-list`

**Files:**
- Create: `app/agents/landing/library/sections/{manifesto,space-gallery,offer-list}/…` (cùng 4 file như Task 5)
- Test: `tests/test_landing_sections.py`. Test tham số hoá ở Task 5 tự phủ thêm 3 section mới.

**Interfaces:**
- Produces:
  - **`manifesto`:** trường `line_a`, `line_b`, `em`, `stats[3]`, `breath_on`, `breath_off`, `breath_note`. Lớp "thở" có biến thể `rings` và `orb`.
  - **`space-gallery`:** 4 ô ảnh `space-1..4` tỉ lệ 4:5. Trường `title`, `title_em`, `body`, `rooms[4].name`, `rooms[4].note`, `need_note`.
  - **`offer-list`:**
    - Trường `title`, `title_em`, `tabs[2]`, `items[5..8].name/desc/price`, `foot_note`.
    - `price` mặc định có `sample_label: true` và hiện "giá —" cho tới khi có giá thật.
    - Ô ảnh món `dish-*` tỉ lệ 1:1, hiện theo con trỏ.

- [ ] **Step 1: Thêm `example` cho 3 section, chạy test và xác nhận chúng đang fail**

Run: `python -m pytest tests/test_landing_sections.py -v`
Expected: FAIL ở `manifesto`, `space-gallery`, `offer-list`.

- [ ] **Step 2: Tách 3 section từ trang mẫu**

| Section | HTML | CSS | JS |
|---|---|---|---|
| manifesto | 650–663 | 162–176, 315–321, vân gỗ 488–493 | 991–997, thở 1025–1027, vân gỗ 1222–1229 |
| space-gallery | 665–682 | 384–398, mái ngói và vách 494–504 | 1061–1068; mái ngói 1230–1244 |
| offer-list | 684–697 | 399–420, 505–511 | 1069–1081 |

Viết lại theo biến Jinja và `var(--c-*)`.

- [ ] **Step 3: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_sections.py -v`
Expected: pass

- [ ] **Step 4: Commit**

```bash
git add app/agents/landing/library/sections
git commit -m "feat(landing): extract manifesto, space gallery and offer list sections"
```

### Task 7: Section nhóm 3: `interactive-picker`, `testimonials`, `cta-footer`

**Files:**
- Create: `app/agents/landing/library/sections/{interactive-picker,testimonials,cta-footer}/…`
- Test: `tests/test_landing_sections.py`

**Interfaces:**
- Produces:
  - **`interactive-picker`:**
    - Trường `title`, `title_em`, `status_empty`, `status_more`, `status_full`, `cta`.
    - Danh sách `options[4..8].name` + ô ảnh `pick-*` tỉ lệ 1:1.
    - Món đã chọn được đưa vào phiếu giữ chỗ qua `LS.booking.setPicked(names: string[])`.
  - **`testimonials`:**
    - Danh sách `notes[3..4].quote/who`.
    - Trường `sample_note` bắt buộc, có `sample_label: true`. Mặc định là "Lời khách mẫu · thay bằng đánh giá thật trước khi đăng".
  - **`cta-footer`:** trường `title_a`, `title_em`, `title_b`, `cta`, `invite`, `signature`, `footer_cols[4]` (thiếu thì hiện "chờ bổ sung"), `wordmark`.

- [ ] **Step 1: Viết thêm test nhãn mẫu**

```python
def test_testimonials_always_render_sample_note():
  lib = load_library(); meta = lib.sections["testimonials"]
  copy = dict(meta.example["copy"]); copy.pop("sample_note", None)
  errs = check_chapters([ChapterSpec(id="08", section="testimonials", variant=meta.variants[0], copy=copy, images={}, material="limewash", motion="calm")], lib)
  assert any("sample_note" in e for e in errs)
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_sections.py -v`
Expected: FAIL

- [ ] **Step 3: Tách 3 section từ trang mẫu**

| Section | HTML | CSS | JS |
|---|---|---|---|
| interactive-picker | 699–709 | 177–200, 253–255, chiếu cói 512–518 | 1005–1016 |
| testimonials | 711–723 | 421–431, 519–527 | không có |
| cta-footer | 725–746 | 201–211, 256–284, 528–536 | chân trang, đom đóm và lá ở 1170–1181 |

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_sections.py -v`
Expected: pass cho đủ 9 section × 2 bảng màu.

- [ ] **Step 5: Commit**

```bash
git add app/agents/landing/library/sections tests/test_landing_sections.py
git commit -m "feat(landing): extract picker, testimonials and CTA footer sections"
```

### Task 8: Thư viện chất liệu và ráp lại Bếp Nhà Mộc

**Files:**
- Create: `app/agents/landing/library/materials/<name>/{material.css.j2,material.js,meta.json}` cho 14 chất liệu:
  - `paper`, `leaf-shadow`, `film-rails`, `botanical`, `banana-panel`, `wood-rings`
  - `roof-eave`, `wood-wall`, `linen`, `straw-mat`, `limewash`, `dusk-leaves`
  - `plain-grain`, `soft-light` (hai nền trung tính)
- Create: `tests/fixtures/landing_bnm.py`, chứa `BNM_BRIEF`, `BNM_DECISIONS`, `BNM_DIRECTION`, `BNM_SYSTEM`, `BNM_CHAPTERS` dựng đúng trang mẫu.
- Create: `app/agents/landing/fixtures.py` với `write_fixture(path: Path) -> None`, xuất JSON gồm brief, decisions, directions, image plan, sự kiện build và HTML đã ráp. Task 16 dùng file này.
- Test: `tests/test_landing_materials.py`

**Interfaces:**
- Consumes: `assemble` (Task 4), 9 section.
- Produces:
  - Mỗi chất liệu nhận màu qua `var(--c-*)`.
  - Mọi ngẫu nhiên dùng `seededRandom(seed: number)` trong `runtime.js`.
  - `materials/<name>/meta.json` có `perf_cost` và `industries`.

- [ ] **Step 1: Viết test**

```python
@pytest.mark.parametrize("name", sorted(load_library().materials))
def test_material_renders_with_cool_palette(name):
  html = assemble(BNM_BRIEF, DS_COOL.model_copy(update={"materials": {"01": name}}), [BNM_CHAPTERS[0].model_copy(update={"material": name})], load_library())
  assert "{{" not in html and f'data-material="{name}"' in html

def test_bep_nha_moc_reassembles_from_library():
  html = assemble(BNM_BRIEF, BNM_SYSTEM, BNM_CHAPTERS, load_library())
  assert html.count("data-chapter=") == 9 and "Bếp Nhà Mộc" in html
  assert not check_chapters(BNM_CHAPTERS, load_library())

def test_no_root_style_writes_per_frame_in_runtime():
  js = (LIB_ROOT / "runtime" / "runtime.js").read_text("utf-8")
  assert "documentElement.style.setProperty" not in js
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_materials.py -v`
Expected: FAIL

- [ ] **Step 3: Tách 14 chất liệu từ trang mẫu**
  - Nguồn: CSS ở dòng 453–536, JS ở dòng 1114–1245.
  - Vân giấy dó theo bản đã sửa: xơ sáng, ngắn, đan dày, cộng bột giấy loang.
  - Bóng lá theo bản đã sửa: nhiều vết rách, mờ 2,5–3,5px.

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_materials.py -v`
Expected: pass

- [ ] **Step 5: Kiểm tra cổng chất lượng trên trang ráp lại**

Run:
- `python -c "from tests.fixtures.landing_bnm import *; from app.agents.landing.assembler import assemble; from app.agents.landing.library import load_library; open('landings/bnm/landing.html','w',encoding='utf-8').write(assemble(BNM_BRIEF,BNM_SYSTEM,BNM_CHAPTERS,load_library()))"`
- Chạy `serve.py` (Task 1) ở chế độ nền: `python .claude/skills/landing-from-brand-dna/scripts/serve.py landings/bnm 8765`
- `node .claude/skills/landing-from-brand-dna/scripts/scanrun.js 1440 900`, rồi lặp lại với 658 682 và 390 844.
- `node .claude/skills/landing-from-brand-dna/scripts/perf.js base`

Expected:
- Lần quét chỉ còn hai loại báo cáo đã biết: ký tự đang ẩn chờ trồi lên, và thẻ lời khách ló ra trên điện thoại.
- `perf` cho `fps` ≥ 55 và `p95` ≤ 20.
- Không có lỗi trang.

- [ ] **Step 6: Commit**

```bash
git add app/agents/landing/library/materials app/agents/landing/fixtures.py tests/fixtures/landing_bnm.py tests/test_landing_materials.py
git commit -m "feat(landing): add material library and rebuild Bep Nha Moc from the library"
```

---

## Phần C: Pipeline Gemini và API

### Task 9: Bộ gọi Gemini có cấu trúc và các bước 1–3, 5

**Files:**
- Create:
  - `app/agents/landing/llm.py`
  - `app/agents/landing/prompts.py`
  - `app/agents/landing/pipeline.py`
- Test: `tests/test_landing_pipeline.py`

**Interfaces:**
- Consumes: schema và cổng (Task 3), `load_library` (Task 4), `references/process.md` và `lessons.md` (Task 2).
- Produces:
  - `class StructuredLLM(Protocol): def call(self, system: str, user: str, schema: type[T]) -> T`
  - `class GeminiStructured(StructuredLLM)`:
    - Dùng `ChatGoogleGenerativeAI(model, temperature=0.4, timeout=60).with_structured_output(schema)`.
    - Import langchain bên trong `__init__`, để chạy test không cần tới thư viện này.
  - `class FakeLLM(StructuredLLM)`: dùng trong test. Hàm khởi tạo nhận `dict[type, list[BaseModel | Exception]]` và trả lần lượt từng phần tử; gặp `Exception` thì ném ra. `calls: dict[type, int]` đếm số lần gọi.
  - `prompts.system_for(step: int) -> str`: gộp tiêu đề vai trò, mục `Bước {step}` của `process.md`, `lessons.md` (với bước 4 và 6), và danh mục section/chất liệu rút từ `Library` (với bước 3, 4, 6).
  - `class LandingPipeline(llm: StructuredLLM, lib: Library)` với các phương thức:
    - `brief(dna: dict) -> tuple[DnaBrief, DecisionMap]`: `normalize_dna` chạy không qua LLM; `DecisionMap` gọi LLM, kiểm bằng `check_decisions`, thử lại 1 lần kèm danh sách lỗi.
    - `directions(brief, decisions) -> list[Direction]`: gọi LLM một lần với schema `list[Direction]` bọc trong `DirectionSet(directions: list[Direction])`, kiểm bằng `check_directions`, thử lại 1 lần.
    - `image_plan(brief, direction) -> ImagePlan`: ô ảnh lấy từ `slots` của từng section trong hướng đã chọn. LLM viết mô tả, prompt và `style_block`; prompt nào cũng phải chứa "no text, no letters, no logos, no watermark".

- [ ] **Step 1: Viết test với `FakeLLM`**

```python
def test_brief_marks_missing_without_llm_invention():
  p = LandingPipeline(FakeLLM({DecisionMap: [DM_OK]}), load_library())
  brief, dm = p.brief(BNM_DNA)
  assert "logo" in brief.missing and len(dm.decisions) >= 5

def test_brief_retries_once_when_decisions_fail_gate():
  fake = FakeLLM({DecisionMap: [DecisionMap(decisions=[]), DM_OK]})
  LandingPipeline(fake, load_library()).brief(BNM_DNA)
  assert fake.calls[DecisionMap] == 2

def test_directions_gate_rejects_identical_sequences_then_accepts():
  fake = FakeLLM({DirectionSet: [DIRS_SAME, DIRS_OK]})
  dirs = LandingPipeline(fake, load_library()).directions(BNM_BRIEF, DM_OK)
  assert len({tuple(c.section for c in d.chapters) for d in dirs}) == len(dirs)

def test_image_plan_slots_follow_chosen_direction():
  plan = LandingPipeline(FakeLLM({ImagePlan: [PLAN_OK]}), load_library()).image_plan(BNM_BRIEF, BNM_DIRECTION)
  assert {s.slot for s in plan.slots} >= {"space-1", "space-2", "space-3", "space-4"}
  assert all("no watermark" in s.prompt for s in plan.slots)

def test_system_prompt_embeds_process_step():
  assert "Bước 2." in system_for(2) and "Cổng" in system_for(2)
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_pipeline.py -v`
Expected: FAIL

- [ ] **Step 3: Viết `llm.py`, `prompts.py` và phần bước 1–3, 5 của `pipeline.py`**

Prompt người dùng (user prompt) gồm DNA hoặc brief dạng JSON, kèm câu "Viết tiếng Việt có dấu, câu ngắn, theo giọng: {brief.tone}".

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_pipeline.py -v`
Expected: 5 passed

- [ ] **Step 5: Commit**

```bash
git add app/agents/landing/llm.py app/agents/landing/prompts.py app/agents/landing/pipeline.py tests/test_landing_pipeline.py
git commit -m "feat(landing): add Gemini structured caller and brief, directions, image plan steps"
```

### Task 10: Luồng build: hệ thống thiết kế, chương, sự kiện, làm lại chương

**Files:**
- Modify: `app/agents/landing/pipeline.py`
- Test: `tests/test_landing_build.py`

**Interfaces:**
- Consumes: `render_shell`, `render_chapter`, `assemble` (Task 4), `check_design_system`, `check_chapters` (Task 3).
- Produces:
  - `LandingPipeline.build(brief: DnaBrief, decisions: DecisionMap, direction: Direction, image_slots: list[str]) -> Iterator[BuildEvent]`, phát sự kiện theo thứ tự sau:
    1. `stage 4 start`.
    2. Một `decision` cho mỗi lựa chọn chữ, màu và chất liệu.
    3. `stage 4 ok`, `data={"system": DesignSystem}`. Cổng không đạt thì thử lại 1 lần, sau đó tự thêm màu `ink` `#1E160E` và báo `warn`.
    4. `stage 6 start`, `data={"shell": render_shell(..., build_mode=True)}`.
    5. Với mỗi chương:
       - `chapter start`.
       - 5 sự kiện `layer` theo thứ tự `layout, material, type, media, motion`, mỗi lớp `ok`, `detail` là câu chú thích ngắn (ví dụ "Brygada 1918 · 500 · 88px").
       - `chapter ok`, `data={"html": fragment, "spec": ChapterSpec}`.
    6. `done`, `data={"html": assemble(...)}`.
  - Mỗi chương gọi LLM riêng với schema `ChapterSpec`. Nếu `check_chapters` lỗi thì thử lại 1 lần kèm lỗi; vẫn lỗi thì cắt câu ở ranh giới từ và phát `warn`.
  - Trường `t` là số giây kể từ lúc bắt đầu, tính bằng `time.monotonic`.
  - `LandingPipeline.regenerate_chapter(brief, system: DesignSystem, direction, chapter_id: str, issues: list[QaIssue]) -> tuple[ChapterSpec, str]`

- [ ] **Step 1: Viết test**

```python
def test_build_event_order_for_two_chapters():
  ev = list(pipe_with(SYS_OK, [CH1, CH2]).build(BNM_BRIEF, DM_OK, DIR_TWO, []))
  kinds = [(e.type, e.layer or e.status) for e in ev if e.type in ("chapter", "layer")]
  assert kinds[:7] == [("chapter","start"),("layer","layout"),("layer","material"),("layer","type"),("layer","media"),("layer","motion"),("chapter","ok")]
  assert ev[-1].type == "done" and "data-chapter=" in ev[-1].data["html"]

def test_build_shell_sent_before_first_chapter():
  ev = list(pipe_with(SYS_OK, [CH1]).build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  i_shell = next(i for i, e in enumerate(ev) if e.stage == 6 and "shell" in e.data)
  i_ch = next(i for i, e in enumerate(ev) if e.type == "chapter")
  assert i_shell < i_ch and "ls:reveal" in ev[i_shell].data["shell"]

def test_build_retries_over_limit_chapter_once():
  fake = fake_with(SYS_OK, [CH1_TOO_LONG, CH1])
  list(LandingPipeline(fake, load_library()).build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  assert fake.calls[ChapterSpec] == 2

def test_build_forces_ink_after_failed_contrast_twice():
  ev = list(pipe_with_systems([SYS_LOW, SYS_LOW], [CH1]).build(BNM_BRIEF, DM_OK, DIR_ONE, []))
  st = next(e for e in ev if e.stage == 4 and e.status in ("ok", "warn"))
  assert st.status == "warn" and any(c["role"] == "ink" and c["hex"] == "#1E160E" for c in st.data["system"]["colors"])
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_build.py -v`
Expected: FAIL

- [ ] **Step 3: Viết `build` và `regenerate_chapter`**

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `python -m pytest tests/test_landing_build.py tests/test_landing_pipeline.py -v`
Expected: pass

- [ ] **Step 5: Commit**

```bash
git add app/agents/landing/pipeline.py tests/test_landing_build.py
git commit -m "feat(landing): stream build events with design system, chapters and retries"
```

### Task 11: API `/api/v1/landing` và luồng SSE

**Files:**
- Create: `app/api/landing_routes.py`
- Modify: `main.py`
  - Thêm dòng import `from app.api.landing_routes import router as landing_router`.
  - Thêm `app.include_router(landing_router)` sau `design_router`.
- Create: `frontend/e2e-tests/fixtures/landing-bnm.json`, sinh bằng `python -c "from app.agents.landing.fixtures import write_fixture; write_fixture(...)"`.
- Test: `tests/test_landing_api.py`

**Interfaces:**
- Consumes: `LandingPipeline` (Task 9–10).
- Produces (prefix `/api/v1/landing`, mọi route yêu cầu `Depends(get_current_user)`):
  - `POST /brief`: nhận `{dna: dict}`, trả `{brief: DnaBrief, decisions: DecisionMap}`.
  - `POST /directions`: nhận `{brief, decisions}`, trả `{directions: list[Direction]}`.
  - `POST /image-plan`: nhận `{brief, direction}`, trả `ImagePlan`.
  - `POST /build`: nhận `{brief, decisions, direction, image_slots: list[str]}`.
    - Trả `text/event-stream`, mỗi sự kiện ghi dạng `data: <BuildEvent JSON>\n\n`.
    - Header `Cache-Control: no-cache` và `X-Accel-Buffering: no`.
    - Nếu pipeline ném lỗi giữa chừng: phát `{"type":"error","status":"fail","title":"Trợ lý chưa dựng xong chương này","detail":<lý do ngắn>}` rồi đóng luồng.
  - `POST /chapter`: nhận `{brief, system, direction, chapter_id, issues}`, trả `{spec: ChapterSpec, html: str}`.
  - `POST /assemble`: nhận `{brief, system, chapters}`, trả `{html: str}`.
  - `get_pipeline() -> LandingPipeline` là dependency, để test thay bằng `FakeLLM`.
- Spec (mục 7.3) gộp ImagePlan vào `/directions`. Kế hoạch tách thành `/image-plan`, vì ô ảnh phụ thuộc hướng người dùng chọn. Đây là lựa chọn của người lập kế hoạch.

- [ ] **Step 1: Viết test**

```python
def test_brief_requires_auth(client_no_auth):
  assert client_no_auth.post("/api/v1/landing/brief", json={"dna": {}}).status_code in (401, 403)

def test_build_stream_parses_into_events(client):
  r = client.post("/api/v1/landing/build", json=BUILD_BODY)
  assert r.headers["content-type"].startswith("text/event-stream")
  events = [json.loads(l[6:]) for l in r.text.split("\n") if l.startswith("data: ")]
  assert events[0]["type"] == "stage" and events[-1]["type"] == "done"

def test_build_stream_emits_error_event_on_llm_failure(client_failing_llm):
  r = client_failing_llm.post("/api/v1/landing/build", json=BUILD_BODY)
  last = json.loads([l for l in r.text.split("\n") if l.startswith("data: ")][-1][6:])
  assert last["type"] == "error" and last["title"]

def test_assemble_returns_html(client):
  r = client.post("/api/v1/landing/assemble", json=ASSEMBLE_BODY)
  assert r.status_code == 200 and "<html" in r.json()["html"]
```

Fixture `client` đặt `app.dependency_overrides[get_current_user] = lambda: "u1"` và `app.dependency_overrides[get_pipeline]` bằng pipeline dùng `FakeLLM`, theo cách `tests/test_digitization.py:240-248` đang làm.

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `python -m pytest tests/test_landing_api.py -v`
Expected: FAIL

- [ ] **Step 3: Viết route, đăng ký router và sinh fixture frontend**

- [ ] **Step 4: Chạy test và xác nhận pass, toàn bộ test backend vẫn xanh**

Run: `python -m pytest tests/test_landing_api.py -v && python -m pytest -q`
Expected: test landing pass; số test fail của bộ cũ không tăng so với trước khi bắt đầu. Ghi lại con số này ngay từ Task 1.

- [ ] **Step 5: Commit**

```bash
git add app/api/landing_routes.py main.py frontend/e2e-tests/fixtures/landing-bnm.json tests/test_landing_api.py
git commit -m "feat(landing): expose landing API with server-sent build events"
```

---

## Phần D: Giao diện trong BrandFlow

### Task 12: Kiểu dữ liệu, bộ gọi API, store, ảnh trong IndexedDB

**Files:**
- Create:
  - `frontend/src/lib/landing/types.ts`
  - `frontend/src/lib/landing/api.ts`
  - `frontend/src/lib/landing/images.ts`
  - `frontend/src/store/useLandingStore.ts`
- Test: `frontend/e2e-tests/landing-unit.spec.ts`. Đây là test logic thuần chạy bằng Playwright Test, không mở trang.

**Interfaces:**
- Consumes: hợp đồng JSON của Task 3 và Task 11.
- Produces:
  - **`types.ts`:** các kiểu TS trùng tên trường với schema Pydantic (`DnaBrief`, `DecisionMap`, `Direction`, `DesignSystem`, `ImagePlan`, `ImageSlot`, `ChapterSpec`, `QaReport`, `BuildEvent`).
  - **`api.ts`:**
    - `apiBase(): string` lấy `process.env.NEXT_PUBLIC_API_URL` hoặc `'https://brandflow-jfha.onrender.com'`.
    - `authHeaders(): HeadersInit` lấy `localStorage.brandflow_token`.
    - `postBrief(dna: object): Promise<{brief: DnaBrief; decisions: DecisionMap}>`
    - `postDirections(brief, decisions): Promise<Direction[]>`
    - `postImagePlan(brief, direction): Promise<ImagePlan>`
    - `streamBuild(body, signal?: AbortSignal): AsyncGenerator<BuildEvent>`: đọc `fetch` + `ReadableStream` rồi tách dòng `data: `.
    - `parseSse(chunk: string, carry: string): {events: BuildEvent[]; carry: string}`: phần thuần, có test riêng.
    - `postChapter(...)`, `postAssemble(...)`.
  - **`images.ts`:**
    - `cropBox(w: number, h: number, ratio: number, focus?: [number, number], wm = 152): [number, number, number, number]`, cùng thuật toán với `crop_box` ở Task 1.
    - `ratioOf(r: ImageSlot['ratio']): number`
    - `cropForSlot(file: Blob, slot: ImageSlot): Promise<{blob: Blob; warn?: 'small' | 'unsupported'}>`: dùng canvas, xuất JPEG chất lượng 0.84; cạnh dài nhỏ hơn `min_edge` thì cảnh báo `small`.
    - `putImage(slot: string, blob: Blob)`, `getImageUrl(slot): Promise<string | null>`, `listSlots(): Promise<string[]>`, dùng IndexedDB `brandflow-landing` / store `images`.
  - **`useLandingStore`** (zustand + `persist` sang localStorage, khoá `brandflow-landing`):
    - Trạng thái: `screen: 'brief'|'directions'|'build'|'preview'`, `brief`, `decisions`, `directions`, `chosen: 'A'|'B'|'C'|null`, `imagePlan`, `system`, `chapters: ChapterSpec[]`, `events: BuildEvent[]`, `html: string|null`, `qa: QaReport[]`.
    - Hàm: `reset()`, `setScreen()`, `pushEvent(e)`.
    - Không lưu ảnh trong store.

- [ ] **Step 1: Viết test logic**

```ts
test('parseSse keeps partial line as carry', () => {
  const a = parseSse('data: {"type":"stage","status":"start","title":"x","t":0}\n\ndata: {"ty', '');
  expect(a.events).toHaveLength(1); expect(a.carry).toBe('data: {"ty');
});
test('cropBox matches python crop_box on gemini sizes', () => {
  expect(cropBox(928, 1152, 0.8)).toEqual([64, 0, 864, 1000]);
  const [x0, , x1] = cropBox(1024, 1024, 1, [0.5, 0.49]); expect(x1 - x0).toBe(740);
});
test('cropForSlot handles alpha, small and wrong-orientation images', async ({ page }) => {
  // chạy trong trang trống để có canvas: PNG 400×400 có alpha cho ô 16:9 → blob JPEG đúng tỉ lệ, warn 'small'
});
```

Ở test thứ ba, dựng ảnh bằng `OffscreenCanvas` trong `page.evaluate` rồi gọi bản `cropForSlot` được inject. Kiểm 3 trường hợp:
- PNG có nền trong suốt: được phủ nền trắng.
- Ảnh 400px: trả `warn: 'small'`.
- Blob `image/heic` không đọc được: trả `warn: 'unsupported'`.

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `cd frontend && npx playwright test e2e-tests/landing-unit.spec.ts --project=chromium`
Expected: FAIL

- [ ] **Step 3: Viết `types.ts`, `api.ts`, `images.ts` và `useLandingStore.ts`**

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: `cd frontend && npx playwright test e2e-tests/landing-unit.spec.ts --project=chromium`
Expected: 3 passed

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib/landing frontend/src/store/useLandingStore.ts frontend/e2e-tests/landing-unit.spec.ts
git commit -m "feat(landing-ui): add landing types, SSE client, store and image import"
```

### Task 13: Tab "Landing page", màn Tóm tắt DNA, màn Chọn hướng và ô ảnh

**Files:**
- Create:
  - `frontend/src/components/landing-studio/LandingStudio.tsx`
  - `frontend/src/components/landing-studio/BriefScreen.tsx`
  - `frontend/src/components/landing-studio/DirectionsScreen.tsx`
  - `frontend/src/components/landing-studio/ImageSlots.tsx`
  - `frontend/src/components/landing-studio/ui.tsx` (thành phần nhỏ dùng chung: `Panel`, `Label`, `Chip`, `PrimaryButton` theo token màn Build)
- Modify:
  - `frontend/src/app/design-studio/page.tsx`
    - Mở rộng `activeTab` thành `'visuals' | 'case-study' | 'deck-builder' | 'landing'`.
    - Thêm nút tab thứ 4 cạnh dòng 723.
    - Đọc `?tab=landing` bằng `useSearchParams` để mở thẳng.
    - Khi tab là `landing` thì render `<LandingStudio dna={masterDNA} />` thay vùng nội dung.
  - `frontend/src/i18n/translations.ts`: thêm nhóm `landing_studio` (vi và en) cho mọi chữ trên 4 màn.
- Create: `frontend/e2e-tests/helpers/landing.ts`: `seedStoreWithBnmDna`, `mockLandingApi(page, fixture)`, `gotoBuildWithMockedStream`, `gotoPreviewWithFixture`, `putTestImage`, `readDownload`, `setTheme`. Các task 14–16 bổ sung thêm khi cần.
- Test: `frontend/e2e-tests/landing-flow.spec.ts` (phần 1)

**Interfaces:**
- Consumes: store và API (Task 12).
- Produces:
  - `LandingStudio({ dna }: { dna: Record<string, unknown> })` chọn màn theo `useLandingStore.screen`.
  - **BriefScreen:**
    - Gọi `postBrief` khi vào màn.
    - Hiện thẻ tóm tắt và chip "Chờ bạn bổ sung".
    - Nếu `brief.brand_name` rỗng thì hiện hộp dẫn tới `/onboarding`.
  - **DirectionsScreen:**
    - Có 2–3 thẻ hướng: tên, câu ý tưởng, dải chương, vật thể và tương tác đặc trưng.
    - Chọn một thẻ thì gọi `postImagePlan`.
    - Nút "Duyệt & dựng" chuyển sang màn build.
  - **ImageSlots:** mỗi ô có mô tả, prompt kèm nút sao chép một chạm, chỗ tải ảnh lên (đi qua `cropForSlot` rồi `putImage`), ảnh thu nhỏ và cảnh báo nếu có.
  - `data-testid`: `direction-card` (thẻ hướng), `image-slot` (ô ảnh).

- [ ] **Step 1: Viết test e2e cho phần 1**

Dùng `page.route('**/api/v1/landing/**')` trả dữ liệu từ `fixtures/landing-bnm.json`, và `test.use({ baseURL: process.env.LANDING_BASE_URL ?? 'http://localhost:3000' })`.

```ts
test('landing tab opens brief then directions', async ({ page }) => {
  await seedStoreWithBnmDna(page);           // ghi useFormStore.brandDNA mẫu vào localStorage trước khi vào trang
  await page.goto('/design-studio?tab=landing');
  await expect(page.getByText('Chờ bạn bổ sung')).toBeVisible();
  await page.getByRole('button', { name: /Xem hướng/ }).click();
  await expect(page.getByTestId('direction-card')).toHaveCount(3);
  await page.getByTestId('direction-card').first().click();
  await expect(page.getByTestId('image-slot').first()).toBeVisible();
});
test('brief without brand name points to onboarding', async ({ page }) => { /* store rỗng → link /onboarding hiện */ });
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `cd frontend && npm run dev`, chạy ở terminal khác hoặc ở chế độ nền. Sau đó `npx playwright test e2e-tests/landing-flow.spec.ts --project=chromium -g "landing tab|onboarding"`
Expected: FAIL

- [ ] **Step 3: Viết các component và sửa trang Thiết kế**

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: lệnh như Step 2.
Expected: 2 passed

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/landing-studio frontend/src/app/design-studio/page.tsx frontend/src/i18n/translations.ts frontend/e2e-tests/landing-flow.spec.ts
git commit -m "feat(landing-ui): add Landing page tab with brief, directions and image slots"
```

### Task 14: Màn Build theo mockup

**Files:**
- Create: các file trong `frontend/src/components/landing-studio/`
  - `BuildScreen.tsx`
  - `StepsPanel.tsx`
  - `PreviewFrame.tsx`
  - `ChapterStrip.tsx`
  - `ApplyingPanel.tsx`
  - `SystemPanel.tsx`
  - `QaPanel.tsx`
  - `useBuildRun.ts`
- Test: `frontend/e2e-tests/landing-flow.spec.ts` (phần 2)

**Interfaces:**
- Consumes: `streamBuild` (Task 12), giao thức `postMessage` của `build-mode.js` (Task 4).
- Produces:
  - `useBuildRun(): { start(): void; cancel(): void; running: boolean; error: BuildEvent | null }`
    - Đọc `streamBuild` và đẩy từng sự kiện vào store.
    - **Nhịp hiển thị lớp:** mỗi `layer` đợi tối thiểu 900ms trước khi gửi `ls:reveal`. Sự kiện đến nhanh hơn thì xếp hàng; không bỏ lớp nào.
  - `PreviewFrame({ shell, onReady, device: 'desktop'|'mobile' })`:
    - iframe `srcdoc={shell}` với `sandbox="allow-scripts allow-same-origin"`.
    - Lộ ra `append(html)`, `reveal(chapter, layer)`, `setSlots(map: Record<string, string>)` qua `ref`.
    - Khung giữ tỉ lệ 16:10 bằng container query (`width: min(100cqw, 160cqh)`), như mockup.
  - **Bố cục ba cột 292px / 1fr / 300px** và dải 9 chương, đúng mockup `docs/superpowers/specs/assets/landing-studio/build-screen.html`.
    - Mỗi lúc chỉ một chú thích, lấy từ `detail` của sự kiện `layer`.
    - Có nút "Tạm dừng" (dừng xếp hàng reveal) và "Xem bản nháp".
  - Khi có sự kiện `error`: hiện hộp lỗi với `title` và nút "Thử lại", gọi lại `start()` từ chương lỗi.
  - `data-testid`:
    - `build-screen` (gốc màn).
    - `step-1`…`step-7`, có `data-state` là `done`, `run` hoặc `wait`.
    - `chapter-frame`, có `data-state` là `done`, `run` hoặc `wait`.
    - `callout` (chú thích đang hiện).
  - iframe có `title="Bản xem trước"`.

- [ ] **Step 1: Viết test e2e cho phần 2**

```ts
test('build screen reveals layers and fills chapter strip', async ({ page }) => {
  await gotoBuildWithMockedStream(page, 'landing-bnm.json');   // route /build trả SSE từ fixture
  await expect(page.getByTestId('step-6')).toHaveAttribute('data-state', 'run');
  await expect(page.getByTestId('chapter-frame').nth(0)).toHaveAttribute('data-state', 'done', { timeout: 20000 });
  await expect(page.locator('[data-testid="callout"]:visible')).toHaveCount(1);
  await expect(page.frameLocator('iframe[title="Bản xem trước"]').locator('[data-chapter="01"]')).toBeVisible();
});
test('landing flow shows retry on stream error', async ({ page }) => { /* SSE trả 'error' → nút "Thử lại" hiện */ });
test('build screen has no monospace log', async ({ page }) => {
  await gotoBuildWithMockedStream(page, 'landing-bnm.json');
  const mono = await page.evaluate(() => [...document.querySelectorAll('[data-testid="build-screen"] *')].filter(e => getComputedStyle(e).fontFamily.match(/mono|courier/i)).length);
  expect(mono).toBe(0);
});
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `cd frontend && npx playwright test e2e-tests/landing-flow.spec.ts --project=chromium -g "build screen|retry"`
Expected: FAIL

- [ ] **Step 3: Viết các component, đối chiếu từng cột với mockup ở 1440×900 và 1280×800**

- [ ] **Step 4: Chạy test và xác nhận pass, rồi chụp so với mockup**

Run: lệnh như Step 2, và `node .claude/skills/landing-from-brand-dna/scripts/shoot.js` trên `/design-studio?tab=landing` ở 1440×900.
Expected: 3 passed. Ảnh chụp có cùng bố cục, màu và chữ với mockup.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/landing-studio frontend/e2e-tests/landing-flow.spec.ts
git commit -m "feat(landing-ui): add build screen driven by build events"
```

### Task 15: Màn Xem trước, xuất file, kiểm tra trong trình duyệt, làm lại chương

**Files:**
- Create:
  - `frontend/src/components/landing-studio/PreviewScreen.tsx`
  - `frontend/src/lib/landing/qa.ts`
  - `frontend/src/lib/landing/export.ts`
- Test: `frontend/e2e-tests/landing-flow.spec.ts` (phần 3)

**Interfaces:**
- Consumes: `qa-probe.js` (Task 4), `postChapter` và `postAssemble` (Task 12).
- Produces:
  - `runQa(html: string): Promise<QaReport[]>`:
    - Lần lượt tạo iframe ẩn ở 1440×900, 658×682, 390×844.
    - Gọi `__lsScan()`, `__lsPerf({steps: 240})` và thu lỗi JS.
    - Gán chương cho từng lỗi theo `closest('[data-chapter]')`.
  - `exportHtml(html: string, slots: string[]): Promise<Blob>`: thay `data-slot` bằng data URI từ IndexedDB; ô chưa có ảnh giữ ảnh tạm.
  - **PreviewScreen:**
    - Khung trình duyệt chuyển được giữa máy tính và điện thoại.
    - Nút "Tải HTML".
    - Danh sách việc cần bổ sung, lấy từ `brief.missing` và các ô ảnh còn thiếu.
    - Bảng kiểm tra theo từng chương, chương lỗi có nút "Làm lại chương này" (gọi `postChapter` với `issues`, rồi `postAssemble`).
    - Có nhãn "Bản xem trước · chưa đăng".
    - Cổng bước 7: sau `runQa`, chương có lỗi được **tự làm lại tối đa 2 vòng** (`postChapter` kèm `issues`, rồi chạy `runQa` lại). Sau 2 vòng vẫn lỗi thì mới hiện nút "Làm lại chương này" và báo cho người dùng.
    - `data-testid`: `preview-screen`.

- [ ] **Step 1: Viết test e2e cho phần 3**

```ts
test('preview exports single html with images inlined', async ({ page }) => {
  await gotoPreviewWithFixture(page); await putTestImage(page, 'space-1');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tải HTML' }).click()]);
  const text = await readDownload(dl);
  expect(text).toContain('data:image/jpeg;base64'); expect(text).not.toContain('data-slot="space-1" src="data:image/svg');
});
test('qa auto-retries twice then offers regenerate', async ({ page }) => { /* fixture có chương gây tràn ngang, /chapter trả lại chương vẫn lỗi → đúng 2 lần gọi /chapter, rồi nút "Làm lại chương này" hiện ở chương đó */ });
```

- [ ] **Step 2: Chạy test và xác nhận đang fail**

Run: `cd frontend && npx playwright test e2e-tests/landing-flow.spec.ts --project=chromium -g "preview|qa"`
Expected: FAIL

- [ ] **Step 3: Viết `qa.ts`, `export.ts` và `PreviewScreen.tsx`**

- [ ] **Step 4: Chạy test và xác nhận pass**

Run: lệnh như Step 2.
Expected: 2 passed

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/landing-studio/PreviewScreen.tsx frontend/src/lib/landing/qa.ts frontend/src/lib/landing/export.ts frontend/e2e-tests/landing-flow.spec.ts
git commit -m "feat(landing-ui): add preview, export, in-browser QA and chapter regenerate"
```

### Task 16: Chạy trọn luồng, chế độ sáng, lint

**Files:**
- Modify: `frontend/e2e-tests/landing-flow.spec.ts` (thêm test chạy trọn luồng)
- Modify (nếu cần): các component trong `landing-studio/` để chế độ sáng ánh xạ đúng token `:root` của `globals.css`.

**Interfaces:**
- Consumes: Task 12–15.

- [ ] **Step 1: Viết test trọn luồng và test chế độ sáng**

```ts
test('full flow brief → directions → build → preview with mocked API', async ({ page }) => {
  await seedStoreWithBnmDna(page); await mockLandingApi(page, 'landing-bnm.json');
  await page.goto('/design-studio?tab=landing');
  await page.getByRole('button', { name: /Xem hướng/ }).click();
  await page.getByTestId('direction-card').first().click();
  await page.getByRole('button', { name: /Duyệt & dựng/ }).click();
  await expect(page.getByTestId('preview-screen')).toBeVisible({ timeout: 60000 });
});
test('build screen readable in light theme', async ({ page }) => {
  await setTheme(page, 'light'); await gotoBuildWithMockedStream(page, 'landing-bnm.json');
  const bg = await page.getByTestId('build-screen').evaluate(e => getComputedStyle(e).backgroundColor);
  expect(bg).not.toBe('rgb(11, 17, 32)');
});
```

- [ ] **Step 2: Chạy test, sửa đến khi pass, và chạy lint**

Run:
- `cd frontend && npx playwright test e2e-tests/landing-flow.spec.ts e2e-tests/landing-unit.spec.ts --project=chromium`
- `npm run lint`
- `npm run build`

Expected: mọi test landing pass, lint không có lỗi mới, build thành công.

- [ ] **Step 3: Commit**

```bash
git add frontend
git commit -m "test(landing-ui): cover full landing flow and light theme"
```

---

## Phần E: Thử thương hiệu thứ hai và phát hành

### Task 17: Thử với thương hiệu thứ hai bằng Gemini thật

**Files:**
- Create: `tests/fixtures/dna_second_brand.json`, DNA của một xưởng gốm hư cấu ở Bát Tràng, khác ngành F&B. Có 2 màu men, archetype "Creator", giọng mộc mạc tỉ mỉ, thiếu ảnh và giá.
- Create: `scripts/landing_trial.py`:
  - Chạy `LandingPipeline(GeminiStructured(...))` qua các bước brief → directions (chọn A) → image plan → build.
  - Ghi `landings/<slug>/landing.html` và `events.jsonl`.
  - In thời gian gọi LLM.
- Modify: nhân tiện thêm `landings/` vào `.gitignore` (thư mục kết quả của khách, theo spec).

**Interfaces:**
- Consumes: toàn bộ Phần B–C. Cần `GEMINI_API_KEY` trong `.env`.

- [ ] **Step 1: Chạy thử thật**

Run: `python scripts/landing_trial.py tests/fixtures/dna_second_brand.json`
Expected: có `landings/<slug>/landing.html`, thời gian gọi LLM dưới khoảng 120 giây.

- [ ] **Step 2: Kiểm cổng bằng script của skill**

Run: chạy `serve.py`, `scanrun.js` ở 3 cỡ, `perf.js base`, và `shoot.js` 9 chương.
Expected:
- Đạt mọi ngưỡng ở mục Global Constraints.
- Xem ảnh chụp: trang **không** trông như Bếp Nhà Mộc đổi màu (khác hướng, khác chất liệu, khác trình tự chương).
- Nếu không đạt: ghi lỗi vào `landings/<slug>/qa.json`, sửa prompt hoặc thư viện, rồi chạy lại. Mỗi lần sửa là một commit riêng.

- [ ] **Step 3: Commit**

```bash
git add tests/fixtures/dna_second_brand.json scripts/landing_trial.py .gitignore
git commit -m "test(landing): add second-brand trial run with real Gemini"
```

### Task 18: Kiểm tra toàn bộ, gộp vào main, push

**Files:** không có file mới.

- [ ] **Step 1: Cập nhật nhánh**

Run: `git fetch origin && git rebase origin/main`
Expected: rebase sạch. Nếu xung đột, giải quyết theo cả hai phía, chạy lại toàn bộ test, rồi `git rebase --continue`.

- [ ] **Step 2: Chạy toàn bộ kiểm tra**

Run:
- `python -m pytest -q`
- `node scripts/check-lang.js`
- `cd frontend && npm run lint && npm run build`
- `npx playwright test e2e-tests/landing-unit.spec.ts e2e-tests/landing-flow.spec.ts --project=chromium`
- `python -c "import main"`

Expected:
- Test landing pass, số test fail của bộ cũ không tăng.
- Lint không có lỗi mới, build thành công.
- Backend import được.

- [ ] **Step 3: Gộp vào main và push**

Người dùng đã yêu cầu "sau khi hoàn thiện tất cả push main".

Run:
- `git switch main && git pull --ff-only origin main && git merge --ff-only feat/landing-studio`
- `git status --short`: không có file của `.superpowers/`, `.claude/settings*`, `landings/`, `anh-ai-bep-nha-moc/` hay `Hanovation_HoSo/` được thêm vào.
- `git push origin main`

Expected: push thành công; Vercel và Render bắt đầu deploy.

- [ ] **Step 4: Theo dõi deploy**
  - Mở `https://brand-flow-hust.vercel.app/design-studio?tab=landing` và `https://brandflow-jfha.onrender.com/docs`.
  - Expected: tab Landing page hiện ra; `/api/v1/landing/*` có trong trang docs.
