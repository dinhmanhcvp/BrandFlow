import { expect, test } from '@playwright/test';
import { BNM, THREE_DIRECTIONS, gotoBuildWithMockedStream, gotoLanding, gotoPreviewWithFixture, putTestImage, readDownload, setTheme, sse, withOverflow } from './helpers/landing';

test.use({ baseURL: process.env.LANDING_BASE_URL ?? 'http://localhost:3000' });

test('landing tab opens brief then directions', async ({ page }) => {
  await gotoLanding(page);
  await expect(page.getByText('Chờ bạn bổ sung')).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('heading', { name: 'Bếp Nhà Mộc' })).toBeVisible();
  await page.getByRole('button', { name: /Xem hướng/ }).click();
  await expect(page.getByTestId('direction-card')).toHaveCount(3);
  await page.getByTestId('direction-card').first().click();
  await expect(page.getByTestId('image-slot').first()).toBeVisible();
  await expect(page.getByTestId('image-slot')).toHaveCount(BNM.image_plan.slots.length);
  await expect(page.getByRole('button', { name: /Duyệt & dựng/ })).toBeEnabled();
});

test('brief shows visual genome with sources', async ({ page }) => {
  let sent: unknown = null;
  await gotoLanding(page, { directions: r => { sent = r.request().postDataJSON().genome; return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ directions: THREE_DIRECTIONS }) }); } });
  const card = page.getByTestId('genome-card');
  await expect(card).toBeVisible({ timeout: 20000 });
  await expect(card.getByTestId('genome-row')).toHaveCount(9);
  await expect(card).not.toContainText('“Ánh sáng cửa sổ buổi sáng”'); // căn cứ ẩn mặc định cho đỡ chữ
  await card.getByRole('button', { name: 'Xem căn cứ từ DNA' }).click();
  await expect(card).toContainText('“Ánh sáng cửa sổ buổi sáng”');
  await expect(card).toContainText('biên tập lệch');
  await page.getByRole('button', { name: /Xem hướng/ }).click();
  await expect(page.getByTestId('direction-card')).toHaveCount(3);
  expect(sent).toEqual(BNM.genome);
});

test('brief without brand name points to onboarding', async ({ page }) => {
  await gotoLanding(page, { brief: r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ brief: { ...BNM.brief, brand_name: '' }, decisions: BNM.decisions }) }) });
  await expect(page.getByRole('link', { name: /khởi tạo/ })).toHaveAttribute('href', '/onboarding', { timeout: 20000 });
});

test('brief shows a retry button when the assistant fails', async ({ page }) => {
  let calls = 0;
  await gotoLanding(page, { brief: r => (++calls === 1 ? r.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ detail: 'Trợ lý chưa trả lời được lúc này' }) }) : r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ brief: BNM.brief, decisions: BNM.decisions }) })) });
  await expect(page.getByText('Trợ lý chưa trả lời được lúc này')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page.getByText('Chờ bạn bổ sung')).toBeVisible();
});

test.describe('build screen', () => {
  test('build screen reveals layers and fills chapter strip', async ({ page }) => {
    await gotoBuildWithMockedStream(page);
    await expect(page.getByTestId('step-6')).toHaveAttribute('data-state', 'run', { timeout: 20000 });
    await expect(page.getByTestId('chapter-frame').nth(0)).toHaveAttribute('data-state', 'done', { timeout: 20000 });
    await expect(page.locator('[data-testid="callout"]:visible')).toHaveCount(1);
    await expect(page.frameLocator('iframe[title="Bản xem trước"]').locator('[data-chapter="01"]')).toBeVisible();
    await expect(page.getByTestId('chapter-frame').nth(1)).not.toHaveAttribute('data-state', 'wait');
    await expect(page.getByTestId('genome-summary')).toContainText('biên tập lệch');
  });

  test('landing flow shows retry on stream error', async ({ page }) => {
    const head = BNM.events.slice(0, 12);
    const err = { type: 'error', status: 'fail', title: 'Trợ lý chưa dựng xong chương này', detail: 'hết giờ', t: 9 };
    let calls = 0;
    await gotoBuildWithMockedStream(page, { build: r => { calls++; return r.fulfill({ status: 200, contentType: 'text/event-stream', body: sse([...head, err]) }); } });
    await expect(page.getByRole('alert').filter({ hasText: 'Trợ lý chưa dựng xong chương này' })).toBeVisible({ timeout: 20000 });
    const before = calls; // dev chạy StrictMode nên lúc vào màn có thể đã gọi 2 lần
    await page.getByRole('button', { name: 'Thử lại' }).click();
    await expect.poll(() => calls).toBe(before + 1);
  });

  test('build screen has no monospace log', async ({ page }) => {
    await gotoBuildWithMockedStream(page);
    await expect(page.getByTestId('step-6')).toHaveAttribute('data-state', 'run', { timeout: 20000 });
    const mono = await page.evaluate(() => [...document.querySelectorAll('[data-testid="build-screen"] *')].filter(e => getComputedStyle(e).fontFamily.match(/mono|courier/i)).length);
    expect(mono).toBe(0);
  });
});

test.describe('preview screen', () => {
  test('preview exports single html with images inlined', async ({ page }) => {
    test.setTimeout(120000);
    await gotoPreviewWithFixture(page);
    await expect(page.getByTestId('preview-screen')).toBeVisible({ timeout: 20000 });
    await putTestImage(page, 'space-1');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tải HTML' }).click()]);
    const text = await readDownload(dl);
    expect(text).toMatch(/data-slot="space-1"[^>]*src="data:image\/jpeg;base64,/);
    expect(text).toMatch(/data-slot="space-2"[^>]*src="data:image\/svg/); // ô chưa có ảnh giữ ảnh tạm
    expect(dl.suggestedFilename()).toBe('bep-nha-moc-landing.html');
  });

  test('qa auto-retries twice then offers regenerate', async ({ page }) => {
    test.setTimeout(240000);
    const bad = withOverflow(BNM.html, '02');
    let chapterCalls = 0;
    await gotoPreviewWithFixture(page, {
      chapter: r => { const id = JSON.parse(r.request().postData() || '{}').chapter_id; if (id === '02') chapterCalls++; return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ spec: BNM.chapters.find((c: { id: string }) => c.id === id), html: '' }) }); },
      assemble: r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ html: bad }) }),
    }, bad);
    const row = page.locator('[data-testid="qa-chapter"][data-chapter="02"]');
    await expect(row.getByRole('button', { name: 'Làm lại chương này' })).toBeVisible({ timeout: 220000 });
    expect(chapterCalls).toBe(2); // chỉ đếm chương 02: QA đôi khi bắt vệt chữ đang trồi lên ở chương khác
  });
});

test('full flow brief → directions → build → preview with mocked API', async ({ page }) => {
  test.setTimeout(150000);
  await gotoLanding(page);
  await page.getByRole('button', { name: /Xem hướng/ }).click({ timeout: 20000 });
  await page.getByTestId('direction-card').first().click();
  await page.getByRole('button', { name: /Duyệt & dựng/ }).click();
  await expect(page.getByTestId('build-screen')).toBeVisible();
  await expect(page.getByTestId('preview-screen')).toBeVisible({ timeout: 90000 });
  await expect(page.getByTestId('chapter-frame')).toHaveCount(0); // đã rời màn Build
});

test('build screen readable in light theme', async ({ page }) => {
  await setTheme(page, 'light');
  await gotoBuildWithMockedStream(page);
  const screen = page.getByTestId('build-screen');
  await expect(screen).toBeVisible({ timeout: 20000 });
  const [bg, ink] = await screen.evaluate(e => [getComputedStyle(document.body).backgroundColor, getComputedStyle(e.querySelector('h2')!).color]);
  expect(bg).not.toBe('rgb(11, 17, 32)');
  // chữ tiêu đề phải tối trên nền sáng
  const lum = (c: string) => { const [r, g, b] = c.match(/\d+/g)!.map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  expect(lum(bg) - lum(ink)).toBeGreaterThan(120);
});

test('admin demo account replays the assistant build for Bếp Nhà Mộc without calling the backend', async ({ page }) => {
  test.setTimeout(240000);
  let calls = 0;
  await page.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('brandflow-landing', JSON.stringify({ state: { screen: 'preview', brief: { brand_name: 'Phiên cũ' } }, version: 0 })); } localStorage.setItem('brandflow_token', 'mock_admin_token'); localStorage.setItem('brandflow_email', 'admin@brandflow.ai'); localStorage.setItem('brandflow-lang', 'vi'); });
  await page.route('**/api/v1/landing/**', r => { calls++; return r.fulfill({ status: 500, body: '{}' }); });
  await page.goto('/design-studio?tab=landing');
  // phiên cũ bị xoá: bắt đầu lại từ bước đọc Brand DNA, có ghi chú phát lại
  await expect(page.getByTestId('demo-replay-note')).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: /hướng/i }).last().click({ timeout: 60000 });
  await expect(page.getByTestId('direction-card')).toHaveCount(3, { timeout: 30000 });
  await page.getByTestId('direction-card').first().click();
  await page.getByTestId('image-slot').first().waitFor({ timeout: 30000 });
  await page.locator('button:not([disabled])', { hasText: /→/ }).last().click();
  await expect(page.getByTestId('build-screen')).toBeVisible({ timeout: 30000 });
  await expect(page.getByTestId('preview-screen')).toBeVisible({ timeout: 150000 });
  await expect(page.frameLocator('iframe[title="Bản xem trước"]').locator('body')).toContainText('Đặt cơm qua Zalo', { timeout: 30000 });
  expect(calls).toBe(0);
});
