import type { Page, Route } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Bếp Nhà Mộc dựng từ thư viện, sinh bằng: python -m app.agents.landing.fixtures frontend/e2e-tests/fixtures/landing-bnm.json frontend/public/demo/landing-bnm.json
export const BNM = JSON.parse(readFileSync(path.join(__dirname, '..', 'fixtures', 'landing-bnm.json'), 'utf-8'));

// fixture chỉ có hướng A: dựng thêm B, C khác trình tự chương để màn Chọn hướng có đủ 3 thẻ
export const THREE_DIRECTIONS = ['A', 'B', 'C'].map((id, i) => ({
  ...BNM.directions[0], id, name: `${BNM.directions[0].name} ${id}`,
  chapters: i === 0 ? BNM.directions[0].chapters : [BNM.directions[0].chapters[0], ...BNM.directions[0].chapters.slice(1 + i)],
}));

/** Đăng nhập giả (token demo) để vào được trang trong app. */
export async function seedSession(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('brandflow_token', 'mock_e2e');
    localStorage.setItem('brandflow_user_id', 'e2e');
    localStorage.setItem('brandflow-lang', 'vi');
  });
}

type Overrides = Partial<Record<'brief' | 'directions' | 'image-plan' | 'build' | 'chapter' | 'assemble', (route: Route) => Promise<void> | void>>;

/** Trả dữ liệu fixture cho mọi lệnh gọi /api/v1/landing/*; từng route có thể thay bằng overrides. */
export async function mockLandingApi(page: Page, over: Overrides = {}) {
  await page.route('**/api/v1/landing/**', async route => {
    const name = route.request().url().split('/api/v1/landing/')[1].split('?')[0] as keyof Overrides;
    if (over[name]) return over[name]!(route);
    const json = (body: unknown) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    switch (name) {
      case 'brief': return json({ brief: BNM.brief, decisions: BNM.decisions, genome: BNM.genome });
      case 'directions': return json({ directions: THREE_DIRECTIONS });
      case 'image-plan': return json(BNM.image_plan);
      case 'assemble': return json({ html: BNM.html });
      case 'build': return route.fulfill({ status: 200, contentType: 'text/event-stream', body: BNM.events.map((e: unknown) => `data: ${JSON.stringify(e)}\n\n`).join('') });
      default: return route.fulfill({ status: 404, body: '{}' });
    }
  });
}

export async function gotoLanding(page: Page, over: Overrides = {}) {
  await seedSession(page);
  await mockLandingApi(page, over);
  await page.goto('/design-studio?tab=landing');
}

/** Store landing đã qua bước Chọn hướng, đứng ở màn `screen`. */
export async function seedLandingStore(page: Page, screen: 'build' | 'preview', extra: Record<string, unknown> = {}) {
  const state = { screen, brief: BNM.brief, decisions: BNM.decisions, genome: BNM.genome, directions: THREE_DIRECTIONS, chosen: 'A', imagePlan: BNM.image_plan, ...extra };
  await page.addInitScript(s => localStorage.setItem('brandflow-landing', JSON.stringify({ state: s, version: 0 })), state);
}

export const sse = (events: unknown[]) => events.map(e => `data: ${JSON.stringify(e)}\n\n`).join('');

export async function gotoBuildWithMockedStream(page: Page, over: Overrides = {}) {
  await seedSession(page);
  await seedLandingStore(page, 'build');
  await mockLandingApi(page, over);
  await page.goto('/design-studio?tab=landing');
}

export async function gotoPreviewWithFixture(page: Page, over: Overrides = {}, html: string = BNM.html) {
  await seedSession(page);
  await seedLandingStore(page, 'preview', { html, chapters: BNM.chapters, system: BNM.system });
  await mockLandingApi(page, over);
  await page.goto('/design-studio?tab=landing');
}

/** Ghi một ảnh JPEG thật vào IndexedDB của module như khi người dùng tải lên. */
export async function putTestImage(page: Page, slot: string) {
  await page.evaluate(async s => {
    const c = new OffscreenCanvas(400, 500); const x = c.getContext('2d')!; x.fillStyle = '#8B4513'; x.fillRect(0, 0, 400, 500);
    const blob = await c.convertToBlob({ type: 'image/jpeg', quality: 0.84 });
    await new Promise<void>((res, rej) => { const r = indexedDB.open('brandflow-landing', 1); r.onupgradeneeded = () => r.result.createObjectStore('images');
      r.onsuccess = () => { const t = r.result.transaction('images', 'readwrite'); t.objectStore('images').put(blob, s); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }; r.onerror = () => rej(r.error); });
  }, slot);
}

export async function readDownload(dl: import('@playwright/test').Download): Promise<string> {
  return readFileSync((await dl.path())!, 'utf-8');
}

/** Chèn một dòng chữ tràn ngang vào khung ghim của chương `id` để cổng kiểm tra luôn bắt lỗi ở chương đó. */
export function withOverflow(html: string, id: string): string {
  const at = html.indexOf(`data-chapter="${id}"`), pin = html.indexOf('<div class="pin"', at), end = html.indexOf('>', pin) + 1;
  return html.slice(0, end) + `<p style="white-space:nowrap;width:4000px;font-size:30px">${'TRÀN NGANG CỐ Ý ĐỂ KIỂM TRA '.repeat(4)}</p>` + html.slice(end);
}

export async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
}
