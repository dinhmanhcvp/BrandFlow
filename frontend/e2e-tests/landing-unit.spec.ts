import { expect, test } from '@playwright/test';
import { parseSse } from '../src/lib/landing/api';
import { cropBox, cropForSlot, ratioOf } from '../src/lib/landing/images';

test('parseSse keeps partial line as carry', () => {
  const a = parseSse('data: {"type":"stage","status":"start","title":"x","t":0}\n\ndata: {"ty', '');
  expect(a.events).toHaveLength(1);
  expect(a.carry).toBe('data: {"ty');
  const b = parseSse('pe":"done","status":"ok","title":"y","t":1}\n\n', a.carry);
  expect(b.events.map(e => e.type)).toEqual(['done']);
  expect(b.carry).toBe('');
});

test('cropBox matches python crop_box on gemini sizes', () => {
  expect(cropBox(928, 1152, 0.8)).toEqual([64, 0, 864, 1000]);
  const [x0, , x1] = cropBox(1024, 1024, 1, [0.5, 0.49]);
  expect(x1 - x0).toBe(740);
});

test('cropForSlot handles alpha, small and wrong-orientation images', async ({ page }) => {
  await page.goto('about:blank');
  // nạp đúng mã đã dịch của images.ts vào trang trống (cần canvas thật)
  await page.addScriptTag({ content: `const RATIOS={'4:5':0.8,'16:9':16/9,'1:1':1,'1200x630':1200/630};window.ratioOf=${ratioOf};window.cropBox=${cropBox};window.cropForSlot=${cropForSlot};` });
  const r = await page.evaluate(async () => {
    const w = window as unknown as { cropForSlot: typeof cropForSlot };
    const png = async (W: number, H: number) => { const c = new OffscreenCanvas(W, H); const x = c.getContext('2d')!; x.fillStyle = 'rgba(255,0,0,.5)'; x.fillRect(0, 0, W / 2, H); return c.convertToBlob({ type: 'image/png' }); };
    const info = async (b: Blob) => { const bm = await createImageBitmap(b); const c = new OffscreenCanvas(bm.width, bm.height); const x = c.getContext('2d')!; x.drawImage(bm, 0, 0); const p = x.getImageData(bm.width - 2, 2, 1, 1).data; return { w: bm.width, h: bm.height, type: b.type, corner: [...p] }; };
    const wide = { slot: 'stage-1', ratio: '16:9', min_edge: 1600, description: '', prompt: '' } as const;
    const small = await w.cropForSlot(await png(400, 400), wide);
    const tall = await w.cropForSlot(await png(1000, 1600), wide);
    const heic = await w.cropForSlot(new Blob([new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112])], { type: 'image/heic' }), wide);
    return { small: { warn: small.warn, ...(await info(small.blob)) }, tall: { warn: tall.warn, ...(await info(tall.blob)) }, heic: heic.warn };
  });
  expect(r.small.warn).toBe('small');
  expect(r.small.type).toBe('image/jpeg');
  expect(Math.abs(r.small.w / r.small.h - 16 / 9)).toBeLessThan(0.02);
  expect(r.small.corner.slice(0, 3)).toEqual([255, 255, 255]); // vùng trong suốt được phủ trắng
  expect(Math.abs(r.tall.w / r.tall.h - 16 / 9)).toBeLessThan(0.02); // ảnh dọc cho ô ngang vẫn cắt đúng tỉ lệ
  expect(r.heic).toBe('unsupported');
});
