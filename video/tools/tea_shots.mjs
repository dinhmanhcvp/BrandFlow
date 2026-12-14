// Chụp giao diện bản Thái Nguyên làm footage tạm cho bản draft. Chạy: node tools/tea_shots.mjs [tên ...]
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const BASE = process.env.BASE || 'http://localhost:3000';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve(process.env.OUT || 'public/tea/ui');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const btn = (t) => `::-p-xpath(//button[contains(normalize-space(.), "${t}")])`;

const SHOTS = {
  home: { url: '/', wait: 6000, login: false },
  login: { url: '/login', wait: 4000, login: false },
  workspace: { url: '/workspace', wait: 7000 },
  onboarding: { url: '/onboarding', wait: 7000 },
  dashboard: { url: '/dashboard', wait: 7000 },
  plan: { url: '/planning/a0-overview', wait: 22000 },
  content: { url: '/daily-content', wait: 7000 },
  packaging: { url: '/design-studio?tab=packaging', wait: 9000 },
  studio: { url: '/design-studio?tab=landing', wait: 8000 },
  landing: { url: '/demo/_cdn-J.html', wait: 7000, login: false, scrollTo: 0 },
  landing2: { url: '/demo/_cdn-J.html', wait: 7000, login: false, journey: 0.45 },
  datahub: { url: '/data-hub', wait: 6000, act: async (p) => { await p.click(btn('Số hóa tự động bộ mẫu')).catch(() => {}); await sleep(12000); } },
  trends: { url: '/trends', wait: 7000 },
};

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SHOTS);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, defaultViewport: { width: 1920, height: 1080 }, args: ['--hide-scrollbars', '--force-color-profile=srgb'] });
for (const name of names) {
  const s = SHOTS[name];
  const page = await browser.newPage();
  await page.evaluateOnNewDocument((login) => {
    localStorage.setItem('brandflow_language', 'vi');
    localStorage.setItem('theme', 'light');
    if (login) {
      localStorage.setItem('brandflow_token', 'mock_chedoinang_token');
      localStorage.setItem('brandflow_user_id', 'chedoinang_001');
      localStorage.setItem('brandflow_email', 'chuho@chedoinang.vn');
      localStorage.setItem('brandflow_is_admin', 'false');
    }
    document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'nextjs-portal{display:none!important}'; document.head.appendChild(st); });
  }, s.login !== false);
  await page.goto(BASE + s.url, { waitUntil: 'networkidle2', timeout: 120000 }).catch(() => {});
  await sleep(s.wait);
  if (s.act) await s.act(page);
  if (s.journey !== undefined) { await page.evaluate((f) => { const e = document.querySelector('[class*="heritage"], [data-section="heritage-journey"], #heritage-journey'); const y = e ? e.getBoundingClientRect().top + scrollY + f * e.offsetHeight : 3000; window.scrollTo(0, y); }, s.journey); await sleep(5000); }
  if (s.scrollTo) { await page.evaluate((y) => window.scrollTo(0, y), s.scrollTo); await sleep(3500); }
  await page.screenshot({ path: path.join(OUT, name + '.jpg'), quality: 88 });
  console.log('✓', name);
  await page.close();
}
await browser.close();
