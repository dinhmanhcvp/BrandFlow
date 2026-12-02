"use client";

/* Ký hiệu hình học của một trợ lý, đùn thành khối 3D bằng WebGL2 (không thư viện).
   Giữ đúng visual DNA của phòng họp: mỗi vai trò một hình (thoi, lục giác, bát giác…) và một màu; không avatar người hay robot.
   Trạng thái: idle lắc chậm, thinking lắc nhanh và nhấp nhô, speaking "thở" và sáng viền.
   Không có WebGL2 thì hiện `fallback` (ký hiệu 2D); ngoài màn hình hoặc giảm chuyển động thì không chạy vòng vẽ. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AgentShape } from './roster';

export type AgentState = 'idle' | 'thinking' | 'speaking';

const TAU = Math.PI * 2;
const poly = (k: number, rot: number, r = 1): number[][] => Array.from({ length: k }, (_, i) => [Math.cos(rot + (i * TAU) / k) * r, Math.sin(rot + (i * TAU) / k) * r]);

/** Đường viền 2D theo chiều ngược kim đồng hồ, bao quanh gốc toạ độ (để chia tam giác hình quạt từ tâm). */
export function outline(shape: AgentShape): number[][] {
  switch (shape) {
    case 'diamond': return poly(4, Math.PI / 2);
    case 'hexagon': return poly(6, Math.PI / 2);
    case 'octagon': return poly(8, Math.PI / 8);
    case 'triangle': return poly(3, Math.PI / 2).map(([x, y]) => [x, y - 0.15]);
    case 'pentagon': return poly(5, Math.PI / 2);
    case 'square': return poly(4, Math.PI / 4, 0.95);
    case 'circle': return poly(40, 0, 0.9);
    case 'star': return Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 2 + (i * TAU) / 8, r = i % 2 ? 0.38 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
    case 'semicircle': return Array.from({ length: 21 }, (_, i) => [Math.cos((i * Math.PI) / 20), Math.sin((i * Math.PI) / 20) - 0.42]);
  }
}

/** Khối đùn: mặt trước, mặt sau (quạt từ tâm) và các mặt bên; mỗi đỉnh 6 số (vị trí, pháp tuyến). */
export function extrude(pts: number[][], depth = 0.36): Float32Array {
  const v: number[] = [], z = depth / 2, n = pts.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n];
    v.push(0, 0, z, 0, 0, 1, ax, ay, z, 0, 0, 1, bx, by, z, 0, 0, 1);
    v.push(0, 0, -z, 0, 0, -1, bx, by, -z, 0, 0, -1, ax, ay, -z, 0, 0, -1);
    const l = Math.hypot(by - ay, ax - bx) || 1, nx = (by - ay) / l, ny = (ax - bx) / l;
    v.push(ax, ay, z, nx, ny, 0, ax, ay, -z, nx, ny, 0, bx, by, -z, nx, ny, 0);
    v.push(ax, ay, z, nx, ny, 0, bx, by, -z, nx, ny, 0, bx, by, z, nx, ny, 0);
  }
  return new Float32Array(v);
}

const VS = `#version 300 es
in vec3 p; in vec3 n; uniform mat4 m; uniform mat4 vp; out vec3 vn; out vec3 vw;
void main(){ vec4 w = m * vec4(p, 1.0); vw = w.xyz; vn = mat3(m) * n; gl_Position = vp * w; }`;
const FS = `#version 300 es
precision mediump float; in vec3 vn; in vec3 vw; uniform vec3 c; uniform float glow; out vec4 o;
void main(){
  vec3 N = normalize(vn), L = normalize(vec3(.45, .8, .65)), V = normalize(vec3(0., 0., 3.4) - vw);
  float d = max(dot(N, L), 0.), rim = pow(1. - max(dot(N, V), 0.), 2.), s = pow(max(dot(reflect(-L, N), V), 0.), 28.);
  o = vec4(c * (.3 + .7 * d) + vec3(s * .55) + c * rim * (.5 + glow), 1.);
}`;

// ma trận 4×4 cột chính (đúng thứ tự WebGL)
const mul = (a: number[], b: number[]) => Array.from({ length: 16 }, (_, i) => { const r = i % 4, c = (i / 4) | 0; let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; return s; });
const persp = (f: number, asp: number) => { const t = 1 / Math.tan(f / 2), nr = 0.1, fr = 20; return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, (2 * fr * nr) / (nr - fr), 0]; };
const model = (ry: number, rx: number, s: number, y: number) => {
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
  return [cy * s, sx * sy * s, -cx * sy * s, 0, 0, cx * s, sx * s, 0, sy * s, -sx * cy * s, cx * cy * s, 0, 0, y, 0, 1];
};
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

export default function AgentGlyph({ shape, color, state = 'idle', size = 56, fallback, label }: {
  shape: AgentShape; color: string; state?: AgentState; size?: number; fallback?: ReactNode; label?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const [noGL, setNoGL] = useState(false);
  useEffect(() => { stateRef.current = state; }, [state]);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) { setNoGL(true); return; }
    const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setNoGL(true); return; }
    const data = extrude(outline(shape)), buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [['p', 0], ['n', 12]].forEach(([name, off]) => { const loc = gl.getAttribLocation(pr, name as string); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, off as number); });
    gl.useProgram(pr); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    const U = (k: string) => gl.getUniformLocation(pr, k);
    gl.uniform3fv(U('c'), rgb(color));
    const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(size * dpr); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniformMatrix4fv(U('vp'), false, mul(persp(0.62, 1), [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -3.4, 1]));

    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = performance.now(), ph = 0, amp = 0.35, glow = 0, seen = true;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000, s = stateRef.current; last = now;
      // lắc qua lại quanh góc nghiêng 3/4 thay vì quay tròn: khối dẹt quay tròn sẽ có lúc chỉ còn là một vạch
      ph += dt * (s === 'thinking' ? 2.4 : s === 'speaking' ? 1.2 : 0.6);
      amp += ((s === 'thinking' ? 0.55 : s === 'speaking' ? 0.3 : 0.35) - amp) * Math.min(1, dt * 3);
      glow += ((s === 'speaking' ? 0.9 : s === 'thinking' ? 0.5 : 0) - glow) * Math.min(1, dt * 4);
      const breathe = s === 'speaking' ? 1 + 0.05 * Math.sin(t * 2.6) : 1, bob = s === 'thinking' ? 0.06 * Math.sin(t * 5) : 0;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(U('glow'), glow);
      gl.uniformMatrix4fv(U('m'), false, model(0.45 + (still ? 0 : amp * Math.sin(ph)), -0.28 + 0.08 * Math.sin(t * 0.7), breathe, bob));
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
      if (!still && seen) raf = requestAnimationFrame(draw);
    };
    // chỉ vẽ khi đang trên màn hình
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; cancelAnimationFrame(raf); if (seen) { last = performance.now(); raf = requestAnimationFrame(draw); } });
    io.observe(cv); raf = requestAnimationFrame(draw);
    // không loseContext(): StrictMode chạy effect hai lần trên cùng canvas, lần sau sẽ nhận lại một context đã mất
    return () => { io.disconnect(); cancelAnimationFrame(raf); gl.deleteBuffer(buf); gl.deleteVertexArray(vao); gl.deleteProgram(pr); };
  }, [shape, color, size]);

  if (noGL) return <>{fallback ?? <FlatGlyph shape={shape} color={color} size={size} label={label} />}</>;
  return <canvas ref={ref} role="img" aria-label={label} style={{ width: size, height: size }} className="block" />;
}

/** Ký hiệu 2D cùng đường viền với khối 3D: dùng khi máy không có WebGL2. */
export function FlatGlyph({ shape, color, size = 56, label }: { shape: AgentShape; color: string; size?: number; label?: string }) {
  const d = outline(shape).map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 0.78).toFixed(3)} ${(-y * 0.78).toFixed(3)}`).join('') + 'Z';
  return <svg role="img" aria-label={label} width={size} height={size} viewBox="-1 -1 2 2" className="block"><path d={d} fill={color} fillOpacity={0.85} stroke={color} strokeWidth={0.06} strokeLinejoin="round" /></svg>;
}
