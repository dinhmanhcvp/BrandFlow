// Dùng chung cho các script Node: đọc tham số --khoá giá_trị, tìm Playwright và Chrome.
// Playwright: --playwright <đường dẫn> | biến PLAYWRIGHT_PATH | mặc định frontend/node_modules/playwright của repo.
// Chrome:     --chrome <đường dẫn>     | biến CHROME_PATH     | mặc định Chromium đi kèm Playwright.
const path = require('path');

function arg(key, fallback) {
  const i = process.argv.indexOf('--' + key);
  return i > 0 ? process.argv[i + 1] : fallback;
}

function flag(key) {
  return process.argv.includes('--' + key);
}

// tham số vị trí, bỏ qua các cặp --khoá giá_trị và cờ đơn đã biết
function positional(flags = []) {
  const out = [];
  for (let i = 2; i < process.argv.length; i++) {
    const a = process.argv[i];
    if (a.startsWith('--')) { if (!flags.includes(a.slice(2))) i++; continue; }
    out.push(a);
  }
  return out;
}

function playwright() {
  return require(arg('playwright', process.env.PLAYWRIGHT_PATH || path.resolve(__dirname, '../../../../frontend/node_modules/playwright')));
}

// Chrome cài sẵn trên máy (dùng khi Playwright chưa tải Chromium riêng)
const SYSTEM_CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'];

async function launch(extraArgs = []) {
  const fs = require('fs');
  const exe = arg('chrome', process.env.CHROME_PATH) || SYSTEM_CHROME.find(p => fs.existsSync(p));
  return playwright().chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: extraArgs });
}

module.exports = { arg, flag, positional, launch };
