"use client";

import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { streamBuild } from '@/lib/landing/api';
import type { BuildEvent, Layer } from '@/lib/landing/types';
import { useLandingStore } from '@/store/useLandingStore';
import type { PreviewHandle } from './PreviewFrame';

export const REVEAL_MS = 900;
type Cmd = { kind: 'append'; chapter: string; html: string } | { kind: 'reveal'; chapter: string; layer: Layer; detail: string };

export interface Shown { chapter: string; layer: Layer; detail: string }

/** Đọc luồng sự kiện dựng trang và cho khung xem trước hiện từng lớp, mỗi lớp cách nhau ít nhất 900ms (không bỏ lớp nào). */
export function useBuildRun(frame: RefObject<PreviewHandle | null>, onChapterShown?: (chapter: string) => void) {
  const store = useLandingStore;
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<BuildEvent | null>(null);
  const [shell, setShell] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [shown, setShown] = useState<Record<string, Shown[]>>({}); // lớp đã hiện theo chương
  const [current, setCurrent] = useState<Shown | null>(null);
  const [drained, setDrained] = useState(true);
  const counts = useRef<Record<string, number>>({}), done = useRef(onChapterShown);
  done.current = onChapterShown;
  const queue = useRef<Cmd[]>([]), pending = useRef<Record<string, Cmd[]>>({}), last = useRef(0), abort = useRef<AbortController | null>(null);

  const start = useCallback(async () => {
    const s = store.getState();
    const direction = s.directions.find(d => d.id === s.chosen);
    if (!s.brief || !s.decisions || !direction) return;
    abort.current?.abort();
    const ac = new AbortController(); abort.current = ac;
    queue.current = []; pending.current = {}; counts.current = {};
    s.set({ events: [], chapters: [], html: null, system: null, qa: [] });
    setShown({}); setCurrent(null); setError(null); setShell(null); setRunning(true); setDrained(false);
    try {
      const slots = s.imagePlan?.slots.map(x => x.slot) ?? [];
      // shortcut: lỗi giữa chừng thì dựng lại từ đầu (API chưa nhận "chạy tiếp từ chương X"); thêm tham số đó nếu lần dựng quá lâu
      for await (const e of streamBuild({ brief: s.brief, decisions: s.decisions, genome: s.genome, direction, image_slots: slots }, ac.signal)) {
        store.getState().pushEvent(e);
        if (e.type === 'stage' && typeof e.data?.shell === 'string') setShell(e.data.shell);
        if (e.type === 'layer' && e.chapter && e.layer) (pending.current[e.chapter] ??= []).push({ kind: 'reveal', chapter: e.chapter, layer: e.layer, detail: e.detail ?? '' });
        // lớp của một chương đến trước HTML của chương đó: giữ lại, có HTML thì gắn chương rồi mới hiện lớp
        if (e.type === 'chapter' && e.status !== 'start' && e.chapter && typeof e.data?.html === 'string') {
          queue.current.push({ kind: 'append', chapter: e.chapter, html: e.data.html }, ...(pending.current[e.chapter] ?? []));
          delete pending.current[e.chapter];
        }
        if (e.type === 'error') { setError(e); break; }
      }
    } catch (err) {
      if (!ac.signal.aborted) setError({ type: 'error', status: 'fail', title: (err as Error).message, t: 0 });
    } finally {
      if (abort.current === ac) setRunning(false);
    }
  }, [store]);

  const cancel = useCallback(() => { abort.current?.abort(); setRunning(false); }, []);

  // nhịp hiện lớp
  useEffect(() => {
    const id = setInterval(() => {
      const f = frame.current;
      if (paused || !f?.ready) return;
      const cmd = queue.current[0];
      if (!cmd) { if (!running) setDrained(true); return; }
      if (cmd.kind === 'append') { queue.current.shift(); f.append(cmd.html); return; }
      if (performance.now() - last.current < REVEAL_MS) return;
      queue.current.shift(); last.current = performance.now();
      f.reveal(cmd.chapter, cmd.layer);
      const s: Shown = { chapter: cmd.chapter, layer: cmd.layer, detail: cmd.detail };
      setCurrent(s);
      setShown(m => ({ ...m, [cmd.chapter]: [...(m[cmd.chapter] ?? []), s] }));
      if ((counts.current[cmd.chapter] = (counts.current[cmd.chapter] ?? 0) + 1) === 5) done.current?.(cmd.chapter);
    }, 120);
    return () => clearInterval(id);
  }, [frame, paused, running]);

  return { start, cancel, running, error, shell, paused, setPaused, shown, current, drained };
}
