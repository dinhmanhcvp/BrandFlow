import { expect, test } from '@playwright/test';
import { BNM, gotoLanding } from './helpers/landing';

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
