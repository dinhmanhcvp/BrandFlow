const toDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(b); });

/** Một file HTML độc lập: ảnh người dùng tải lên được nhúng thẳng vào thẻ img của ô đó; ô chưa có ảnh giữ ảnh tạm có nhãn. */
export async function exportHtml(html: string, slots: string[], getBlob: (slot: string) => Promise<Blob | undefined>): Promise<Blob> {
  let out = html;
  for (const slot of slots) {
    const b = await getBlob(slot);
    if (!b) continue;
    const url = await toDataUrl(b), esc = slot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp(`(<img[^>]*data-slot="${esc}"[^>]*\\ssrc=")[^"]*(")`, 'g'), `$1${url}$2`);
    if (slot === 'og-image') out = out.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${url}$2`);
  }
  return new Blob([out], { type: 'text/html;charset=utf-8' });
}
