import { expect, test } from '@playwright/test';
import { BNM, gotoBuildWithMockedStream, gotoLanding, sse } from './helpers/landing';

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
