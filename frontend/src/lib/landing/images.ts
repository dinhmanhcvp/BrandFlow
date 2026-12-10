import type { ImageSlot } from './types';

const RATIOS: Record<ImageSlot['ratio'], number> = { '4:5': 4 / 5, '16:9': 16 / 9, '1:1': 1, '1200x630': 1200 / 630 };
export const ratioOf = (r: ImageSlot['ratio']): number => RATIOS[r];

/** Khung lớn nhất đúng tỉ lệ, né dải phải hoặc dải dưới chứa logo Gemini. Cùng thuật toán với crop_box trong import_images.py. */
export function cropBox(w: number, h: number, ratio: number, focus?: [number, number], wm = 152): [number, number, number, number] {
  let best: [number, number, number, number] | null = null;
  for (const [rw, rh] of [[w - wm, h], [w, h - wm]]) {
    let cw: number, ch: number, x0: number, y0: number;
    if (focus) {
      const fx = focus[0] * w, fy = focus[1] * h, hw = Math.min(fx, rw - fx, Math.min(fy, rh - fy) * ratio);
      cw = 2 * hw; ch = cw / ratio; x0 = fx - hw; y0 = fy - ch / 2;
    } else {
      cw = Math.min(rw, rh * ratio); ch = cw / ratio; x0 = (rw - cw) / 2; y0 = (rh - ch) / 2;
    }
    if (cw > 0 && (!best || cw > best[2] - best[0])) best = [x0, y0, x0 + cw, y0 + ch].map(Math.round) as [number, number, number, number];
  }
  // ảnh quá nhỏ để né logo: lấy khung giữa cả ảnh
  if (!best) { const cw = Math.min(w, h * ratio), ch = cw / ratio; best = [(w - cw) / 2, (h - ch) / 2, (w + cw) / 2, (h + ch) / 2].map(Math.round) as [number, number, number, number]; }
  return best;
}

/** Cắt đúng tỉ lệ ô, phủ nền trắng (PNG trong suốt), xuất JPEG 0.84. Ảnh không đọc được thì báo 'unsupported'. */
export async function cropForSlot(file: Blob, slot: ImageSlot): Promise<{ blob: Blob; warn?: 'small' | 'unsupported' }> {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); } catch { return { blob: file, warn: 'unsupported' }; }
  // ảnh nhỏ thì không cần né logo (logo Gemini chỉ có ở ảnh khoảng 1MP trở lên)
  const wm = Math.max(bmp.width, bmp.height) >= 900 ? 152 : 0;
  const [x0, y0, x1, y1] = cropBox(bmp.width, bmp.height, ratioOf(slot.ratio), undefined, wm);
  const cw = x1 - x0, ch = y1 - y0, scale = Math.min(1, 2400 / Math.max(cw, ch));
  const canvas = new OffscreenCanvas(Math.round(cw * scale), Math.round(ch * scale)), ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, x0, y0, cw, ch, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.84 });
  return Math.max(cw, ch) < slot.min_edge ? { blob, warn: 'small' } : { blob };
}

// ── IndexedDB: ảnh chỉ nằm trên máy người dùng, máy chủ không nhận ảnh ──
const DB = 'brandflow-landing', STORE = 'images';
const open = () => new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async <T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => {
  const db = await open();
  return new Promise<T>((res, rej) => { const q = fn(db.transaction(STORE, mode).objectStore(STORE)); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
};

export const putImage = (slot: string, blob: Blob) => tx('readwrite', s => s.put(blob, slot)).then(() => undefined);
export const listSlots = () => tx('readonly', s => s.getAllKeys()).then(k => k.map(String));
export const getImageBlob = (slot: string) => tx<Blob | undefined>('readonly', s => s.get(slot));
export async function getImageUrl(slot: string): Promise<string | null> {
  const b = await getImageBlob(slot);
  return b ? URL.createObjectURL(b) : null;
}

/** Bản demo: ô nào còn trống mà có ảnh mẫu thì tải về, cắt đúng tỉ lệ rồi lưu như ảnh người dùng. Trả về các ô vừa điền. */
export async function seedSamples(slots: ImageSlot[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {}, have = new Set(await listSlots().catch(() => [] as string[]));
  await Promise.all(slots.filter(s => s.sample && !have.has(s.slot)).map(async s => {
    const r = await fetch(s.sample!).then(x => (x.ok ? x.blob() : null)).catch(() => null);
    if (!r) return;
    const { blob } = await cropForSlot(r, s);
    await putImage(s.slot, blob);
    out[s.slot] = URL.createObjectURL(blob);
  }));
  return out;
}
