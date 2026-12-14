"use client";

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

// Clip quay thật (Pexels) phát im lặng, lặp lại; chỉ chạy khi nằm trong khung nhìn, đứng yên ở ảnh poster nếu người dùng bật giảm chuyển động.
export default function Footage({ name, className = '', eager = false, paused = false }: { name: string; className?: string; eager?: boolean; paused?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const seen = useRef(false);
  const reduce = useReducedMotion();
  const sync = (v: HTMLVideoElement) => { if (seen.current && !paused && !reduce) v.play().catch(() => {}); else v.pause(); };
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; sync(v); }, { threshold: 0.15 });
    io.observe(v);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ref.current) sync(ref.current); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reduce]);
  return (
    <video ref={ref} className={className} poster={`/tea/media/${name}.jpg`} muted loop playsInline preload={eager ? 'auto' : 'none'} autoPlay={eager && !reduce} aria-hidden="true" tabIndex={-1}>
      <source src={`/tea/media/${name}.mp4`} type="video/mp4" />
    </video>
  );
}
