/* interactive-picker: bấm lựa chọn, ảnh bay theo đường cong vào mâm, danh sách đi vào phiếu giữ chỗ */
LS.register('interactive-picker', (el, ctx) => {
  const $ = s => el.querySelector(s), mam = $('.mam'), dishes = [...el.querySelectorAll('.dish')], st = $('.t-status'), num = $('.t-num'), btn = $('.t-btn span'), cta = btn.textContent, picked = [];
  const box = el.dataset.variant === 'giftbox', cols = Math.ceil(Math.sqrt(dishes.length)), rows = Math.ceil(dishes.length / cols);
  // hộp quà: ngăn xếp lưới trong lòng hộp; mâm: vòng tròn
  const slots = dishes.map((_, i) => { const s = document.createElement('div'), a = -Math.PI / 2 + i * Math.PI * 2 / dishes.length; s.className = 'slot';
    if (box) { const cw = 72 / cols; s.style.width = (cw * .86) + '%'; s.style.left = (14 + (i % cols + .5) * cw) + '%'; s.style.top = (14 + (Math.floor(i / cols) + .5) * (72 / rows)) + '%'; }
    else { s.style.left = (50 + 28 * Math.cos(a)) + '%'; s.style.top = (50 + 28 * Math.sin(a)) + '%'; }
    mam.appendChild(s); return s; });
  dishes.forEach(b => b.addEventListener('click', () => {
    const slot = slots[picked.length]; if (!slot) return;
    picked.push(b.dataset.name); b.classList.add('used'); LS.booking.setPicked(picked);
    const im = b.querySelector('img'), src = im.src, n = picked.length;
    const land = () => { const x = document.createElement('img'); x.src = src; x.alt = b.dataset.name; slot.appendChild(x); window.gsap && gsap.fromTo(x, { scale: 1.25 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); };
    if (window.gsap && !ctx.reduce) {
      const A = im.getBoundingClientRect(), B = slot.getBoundingClientRect(), f = document.createElement('img'), o = { t: 0 };
      f.className = 't-fly'; f.src = src; document.body.appendChild(f);
      gsap.to(o, { t: 1, duration: .85, ease: 'power2.inOut', onUpdate() { const t = o.t, w = A.width + (B.width - A.width) * t; f.style.cssText = `left:${A.left + (B.left - A.left) * t}px;top:${A.top + (B.top - A.top) * t - Math.sin(Math.PI * t) * 160}px;width:${w}px;height:${w}px;transform:rotate(${t * 240}deg)`; }, onComplete() { f.remove(); land(); } });
      gsap.fromTo(num, { yPercent: -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'back.out(2)' });
    } else land();
    num.textContent = String(n).padStart(2, '0');
    st.textContent = `${picked.join(' · ')}. ` + (n < dishes.length ? st.dataset.more : st.dataset.full);
    btn.textContent = `${cta} · ${n}`;
  }));
  if (!window.gsap) return;
  const ring = $('.ring');
  ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: s => ring.classList.toggle('off', !s.isActive) });
  gsap.from(ctx.chars(el, '.t-h'), { yPercent: 175, stagger: .025, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: $('.t-h'), start: 'top 82%' } });
  gsap.from(mam, { scale: .6, rotate: box ? -20 : -90, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: $('.t-stage'), start: 'top 85%' } });
  gsap.from(el.querySelectorAll('.chop'), { x: 120, y: -60, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: $('.t-stage'), start: 'top 70%' } });
});
