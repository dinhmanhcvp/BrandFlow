"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { getImageUrl, listSlots } from '@/lib/landing/images';
import type { Layer } from '@/lib/landing/types';

export interface PreviewHandle {
  ready: boolean;
  append(html: string): void;
  reveal(chapter: string, layer: Layer): void;
  setSlots(map: Record<string, string>): void;
  window(): Window | null;
}

const SIZE = { desktop: [1440, 900], mobile: [390, 844] } as const;

/** Trang được dựng trong iframe ở kích thước thật rồi thu nhỏ cho vừa khung, để bố cục máy tính không rơi về bố cục điện thoại. */
const PreviewFrame = forwardRef<PreviewHandle, { shell: string; device: 'desktop' | 'mobile'; title: string; onReady?: () => void; onError?: (m: string) => void }>(
  function PreviewFrame({ shell, device, title, onReady, onError }, ref) {
    const iframe = useRef<HTMLIFrameElement>(null), box = useRef<HTMLDivElement>(null);
    const ready = useRef(false);
    const [scale, setScale] = useState(0.5);
    const [w, h] = SIZE[device];
    const post = (m: unknown) => iframe.current?.contentWindow?.postMessage(m, '*');
    const lsWin = () => iframe.current?.contentWindow as (Window & { LS?: { setSlot(s: string, u: string): void } }) | null | undefined;

    useImperativeHandle(ref, () => ({
      get ready() { return ready.current; },
      append: html => post({ type: 'ls:append', html, scroll: true }),
      reveal: (chapter, layer) => post({ type: 'ls:reveal', chapter, layer }),
      setSlots: map => Object.entries(map).forEach(([slot, url]) => lsWin()?.LS?.setSlot(slot, url)),
      window: () => iframe.current?.contentWindow ?? null,
    }));

    useEffect(() => {
      ready.current = false;
      const onMsg = (e: MessageEvent) => { if (e.source === iframe.current?.contentWindow && e.data?.type === 'ls:error') onError?.(String(e.data.message)); };
      addEventListener('message', onMsg);
      return () => removeEventListener('message', onMsg);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shell]);

    // bản hoàn chỉnh không có build-mode.js để báo ls:ready: coi khung sẵn sàng khi iframe nạp xong
    const onLoad = async () => {
      ready.current = true;
      // ảnh người dùng đã tải lên (IndexedDB) thay ảnh tạm
      for (const s of await listSlots().catch(() => [])) { const u = await getImageUrl(s); if (u) lsWin()?.LS?.setSlot(s, u); }
      onReady?.();
    };

    useEffect(() => {
      const el = box.current; if (!el) return;
      const ro = new ResizeObserver(([e]) => setScale(Math.min(e.contentRect.width / w, e.contentRect.height / h)));
      ro.observe(el); return () => ro.disconnect();
    }, [w, h]);

    return (
      <div ref={box} className="relative w-full h-full grid place-items-center overflow-hidden">
        <div style={{ width: w * scale, height: h * scale }} className="relative rounded-md overflow-hidden shadow-[0_0_0_1px_rgba(148,163,184,.25),0_24px_60px_-24px_rgba(0,0,0,.7)]">
          <iframe ref={iframe} title={title} srcDoc={shell} sandbox="allow-scripts allow-same-origin" onLoad={onLoad}
            style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0, display: 'block' }} />
        </div>
      </div>
    );
  });

export default PreviewFrame;
