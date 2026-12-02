/* genome-texture: hoạ tiết riêng của thương hiệu theo gen texture (kiểu, cỡ, mật độ, góc) và hạt của brand.
   Vẽ một lần lên canvas 512×512 lặp ô liền mạch: mọi tần số và khoảng cách đều chia hết cho 512, phần tử sát mép vẽ thêm ở phía đối diện. */
LS.material('genome-texture', (layer, ctx) => {
  const cfg = ctx.cfg, tex = (ctx.genome || {}).texture || { kind: 'grain', scale: 1, density: .5, angle: 26 };
  if (tex.kind === 'none') return;
  if (!window.__lsTexture) {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'), rnd = ctx.seededRandom(), A = cfg.texture_alpha || .1, d = tex.density;
    const css = getComputedStyle(document.documentElement), rgb = v => { const h = (css.getPropertyValue(v).trim() || '#808080').replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(','); };
    const ink = rgb('--c-ink'), hi = rgb('--c-highlight'), acc = rgb('--c-accent');
    const col = (c3, a) => `rgba(${c3},${a.toFixed(3)})`;
    // vẽ thêm bản sao ở mép đối diện khi phần tử chạm mép, để ô lặp liền mạch
    const wrap = (px, py, m, f) => { const n = px < m || px > S - m || py < m || py > S - m; for (const ox of n ? [-S, 0, S] : [0]) for (const oy of n ? [-S, 0, S] : [0]) f(px + ox, py + oy); };
    const step = n => S / Math.max(4, Math.round(S / n)); // khoảng cách gần n nhất mà chia hết 512
    const snap = Math.round((tex.angle % 180) / 45) % 4; // 0°, 45°, 90°, 135°
    const kinds = {
      fibers() { // xơ ngắn sáng hơn nền, vài sợi tối
        x.lineCap = 'round';
        for (let i = 0; i < 500 + 1500 * d; i++) {
          const px = rnd() * S, py = rnd() * S, a = rnd() * Math.PI * 2, l = 3 + rnd() * 14, lt = rnd() < .75;
          x.strokeStyle = col(lt ? hi : ink, A * (lt ? 1.6 : .7) * (.5 + rnd() * .5)); x.lineWidth = .4 + rnd() * .5;
          wrap(px, py, 18, (X, Y) => { x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * l / 2 + (rnd() - .5) * 3, Y + Math.sin(a) * l / 2, X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); });
        }
      },
      grain() { for (let i = 0; i < 3000 + 9000 * d; i++) { const r = .4 + rnd() * .9; x.fillStyle = col(rnd() < .6 ? ink : hi, A * (.4 + rnd() * .8)); x.fillRect(rnd() * S, rnd() * S, r, r); } },
      dots() { // lưới chấm, hàng so le
        const s = step(10 + 26 * (1 - d)); x.fillStyle = col(ink, A * 1.4);
        for (let j = 0; j * s < S; j++) for (let i = 0; i * s < S; i++) { const px = i * s + (j % 2) * s / 2, py = j * s; wrap(px, py, 3, (X, Y) => { x.beginPath(); x.arc(X, Y, 1 + d, 0, 7); x.fill(); }); }
      },
      lines() { // nét song song theo góc đã làm tròn
        const s = step(6 + 22 * (1 - d)); x.strokeStyle = col(ink, A * 1.3); x.lineWidth = 1;
        for (let k = -S; k <= 2 * S; k += s) {
          x.beginPath();
          if (snap === 0) { x.moveTo(0, k); x.lineTo(S, k); } else if (snap === 2) { x.moveTo(k, 0); x.lineTo(k, S); }
          else if (snap === 1) { x.moveTo(k, 0); x.lineTo(k - S, S); } else { x.moveTo(k - S, 0); x.lineTo(k, S); }
          x.stroke();
        }
      },
      topo() { // đường đồng mức của một hàm sóng tuần hoàn (tần số nguyên nên lặp ô liền mạch)
        const W = [...Array(4)].map(() => [1 + (rnd() * 3 | 0), (rnd() * 3 | 0) - 1, rnd() * 6.28, .5 + rnd()]);
        const img = x.createImageData(S, S), [r, g, b] = ink.split(',').map(Number), levels = 6 + 10 * d, th = .06;
        for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
          let v = 0; for (const [k, m, ph, a] of W) v += a * Math.sin(2 * Math.PI * (k * px + m * py) / S + ph) * Math.cos(2 * Math.PI * (m * px - k * py) / S);
          const f = ((v * levels) % 1 + 1) % 1;
          if (f < th) { const o = (py * S + px) * 4; img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255 * A * 1.5 * (1 - f / th); }
        }
        x.putImageData(img, 0, 0);
      },
      mesh() { // lưới mảnh có nút lệch nhẹ
        const n = Math.round(6 + 10 * d), s = S / n, P = [...Array(n)].map((_, j) => [...Array(n)].map((_, i) => [i * s + (rnd() - .5) * s * .35, j * s + (rnd() - .5) * s * .35]));
        x.strokeStyle = col(ink, A); x.lineWidth = .8; x.fillStyle = col(acc, A * 2);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const [px, py] = P[j][i], R = P[j][(i + 1) % n], D = P[(j + 1) % n][i];
          const rx = R[0] + (i + 1 === n ? S : 0), dy = D[1] + (j + 1 === n ? S : 0);
          wrap(px, py, s * 1.4, (X, Y) => { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + rx - px, Y + R[1] - py); x.moveTo(X, Y); x.lineTo(X + D[0] - px, Y + dy - py); x.stroke(); x.beginPath(); x.arc(X, Y, 1.6, 0, 7); x.fill(); });
        }
      },
      halftone() { // chấm to nhỏ theo dải sóng
        const s = step(9 + 14 * (1 - d)), k = 1 + (rnd() * 2 | 0); x.fillStyle = col(ink, A * .55); // phủ rộng nên nhạt hơn kiểu nét mảnh
        for (let py = 0; py < S; py += s) for (let px = 0; px < S; px += s) {
          const r = s * .3 * (.5 + .5 * Math.sin(2 * Math.PI * k * (px + py) / S));
          if (r > .4) wrap(px, py, s, (X, Y) => { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); });
        }
      },
      weave() { // sợi đan ngang dọc như vải
        const s = step(10 + 14 * (1 - d));
        for (let j = 0; j * s < S; j++) for (let i = 0; i * s < S; i++) {
          const h = (i + j) % 2 === 0; x.fillStyle = col(h ? ink : hi, A * (h ? .45 : .6)); // phủ kín nền nên nhạt hơn
          h ? x.fillRect(i * s, j * s + s * .3, s, s * .4) : x.fillRect(i * s + s * .3, j * s, s * .4, s);
        }
      },
    };
    (kinds[tex.kind] || kinds.grain)();
    window.__lsTexture = `url(${c.toDataURL()})`;
  }
  layer.style.backgroundImage = window.__lsTexture;
  layer.style.backgroundSize = `${Math.round(512 * (tex.scale || 1))}px`;
});
