"use client";

import React, { useState } from "react";
import { IS_TEA } from '@/lib/siteVariant';
import { useMounted } from "@/hooks/useMounted";
import { motion } from "framer-motion";

export default function AmbientParticles() {
 // hạt sinh một lần khi khởi tạo; chỉ vẽ sau khi gắn lên trình duyệt nên số ngẫu nhiên ở máy chủ không lệch giao diện
 const [particles] = useState(() => Array.from({ length: 40 }, (_, i) => ({
  id: i,
  top: Math.random() * 100,
  left: Math.random() * 100,
  size: Math.random() * 3 + 1, // 1px to 4px
  duration: Math.random() * 20 + 20, // 20s to 40s
  delay: Math.random() * 10,
  isCyan: Math.random() > 0.5,
  dx: Math.random() * 50 - 25,
 })));
 const mounted = useMounted();

 if (!mounted) {
  return <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none" />;
 }

 if (IS_TEA) return null; // bản chè Thái Nguyên: không hạt sáng bay kiểu high-tech
 return (
  <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
   {particles.map((p) => (
    <motion.div
     key={p.id}
     className={`absolute rounded-full ${p.isCyan ? "bg-cyan-400" : "bg-blue-400"}`}
     style={{
      top: `${p.top}%`,
      left: `${p.left}%`,
      width: p.size,
      height: p.size,
      opacity: 0.15,
      boxShadow: p.isCyan ? "0 0 8px 2px rgba(6,182,212,0.3)" : "0 0 8px 2px rgba(59,130,246,0.3)"
     }}
     animate={{
      y: [0, -100, 0],
      x: [0, p.dx, 0],
      opacity: [0.05, 0.3, 0.05],
     }}
     transition={{
      duration: p.duration,
      delay: p.delay,
      repeat: Infinity,
      ease: "linear",
     }}
    />
   ))}
  </div>
 );
}
