import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../dist/', import.meta.url));
const SHOTS = fileURLToPath(new URL('./screenshots/', import.meta.url));
mkdirSync(SHOTS, { recursive: true });

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const relative = normalize(pathname === '/' ? 'index.html' : pathname.slice(1));
  const file = join(ROOT, relative);
  if (!file.startsWith(ROOT) || !existsSync(file)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});

const errors = [];
const checks = [];
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
  checks.push(message);
};

let browser;
await new Promise(resolve => server.listen(4173, resolve));
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 1000 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    assert(dimensions.document <= dimensions.viewport + 1, `No horizontal overflow at ${width}px (document ${dimensions.document})`);
    const path = join(SHOTS, `tavri-${width}.png`);
    await page.screenshot({ path, fullPage: true, animations: 'disabled' });
  }

  await page.setViewportSize({ width: 360, height: 800 });
  const menu = page.locator('.nav-toggle');
  await menu.click();
  assert(await menu.getAttribute('aria-expanded') === 'true', 'Mobile navigation opens by keyboard-accessible button');
  assert(await page.locator('#main-nav').evaluate(el => getComputedStyle(el).display !== 'none'), 'Mobile navigation becomes visible');
  await page.keyboard.press('Escape');
  assert(await menu.getAttribute('aria-expanded') === 'false', 'Escape closes mobile navigation');

  const firstCase = page.locator('.showcase').first();
  await firstCase.locator('[data-view="feed"]').click();
  assert(await firstCase.locator('.case-preview').getAttribute('data-mode') === 'feed', 'Marketplace feed preview toggles');
  await firstCase.locator('[data-view="safe"]').click();
  assert(await firstCase.locator('.case-preview').getAttribute('data-mode') === 'safe', 'Safe-zone preview toggles');

  await page.locator('[data-order="landing"]').click();
  assert(await page.locator('#builder-service').inputValue() === 'landing', 'Service links preselect the order builder');
  assert((await page.locator('#estimate-price').innerText()).replace(/\\D/g, '') === '18000', 'Landing estimate updates to 18,000 ₽');

  await page.locator('#builder-service').selectOption('series');
  await page.locator('#extra-motion').check();
  assert((await page.locator('#estimate-price').innerText()).replace(/\\D/g, '') === '9500', 'Motion add-on updates series estimate to 9,500 ₽');
  await page.locator('#builder-service').selectOption('motion');
  assert(await page.locator('#extra-motion').isDisabled(), 'Motion add-on is disabled when motion is the base service');
  assert(!(await page.locator('#extra-motion').isChecked()), 'Motion add-on does not double-count the base motion service');

  await page.locator('#copy-brief').click();
  await page.waitForTimeout(150);
  const status = await page.locator('#builder-status').innerText();
  assert(/скопирован|Выделил текст/i.test(status), 'Copy brief provides success or manual-copy fallback feedback');

  assert(errors.length === 0, 'No browser console or page errors: ' + errors.join(' | '));
  console.log('Browser smoke test passed:', checks.length, 'checks');
  checks.forEach(item => console.log('  ✓', item));
  console.log('Responsive screenshots saved:', SHOTS);
} finally {
  if (browser) await browser.close();
  server.close();
}
