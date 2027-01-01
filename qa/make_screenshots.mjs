import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env.TAVRI_BASE_URL || 'http://127.0.0.1:3333';
const outDir = path.resolve('qa/browser-output');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const failures = [];
const pass = (message) => console.log('[PASS] ' + message);
const fail = (message) => failures.push(message);

async function inspectPage(page, label) {
  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    h1: document.querySelectorAll('h1').length,
    missingImages: [...document.images]
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src),
    clippedText: [...document.querySelectorAll('.mp-tab b, .case-copy h3, .format-step h3, .format-step p, .service h3, .service-term strong, .service-more summary')]
      .filter((el) => {
        const cs = getComputedStyle(el);
        const clipsX = cs.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 2;
        const clipsY = cs.overflowY !== 'visible' && el.scrollHeight > el.clientHeight + 2;
        return clipsX || clipsY;
      })
      .map((el) => { const cs = getComputedStyle(el); return { text: el.textContent.trim().slice(0, 60), client: [el.clientWidth, el.clientHeight], scroll: [el.scrollWidth, el.scrollHeight], overflow: [cs.overflowX, cs.overflowY] }; }),
    smallText: [...document.querySelectorAll('body *')]
      .filter((el) => {
        if (el.children.length || !el.textContent.trim()) return false;
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && cs.visibility === 'visible' && Number(cs.opacity) > 0 && parseFloat(cs.fontSize) < 9;
      })
      .map((el) => ({ text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 48), font: getComputedStyle(el).fontSize, className: String(el.className || '').slice(0, 50) }))
      .slice(0, 35)
  }));

  if (metrics.document > metrics.viewport + 1 || metrics.body > metrics.viewport + 1) {
    fail(label + ': horizontal overflow ' + JSON.stringify(metrics));
  } else pass(label + ': no horizontal overflow');
  if (metrics.h1 !== 1) fail(label + ': expected one H1, found ' + metrics.h1);
  if (metrics.missingImages.length) fail(label + ': broken images ' + metrics.missingImages.join(', '));
  else pass(label + ': all images loaded');
  if (metrics.clippedText.length) fail(label + ': clipped text ' + JSON.stringify(metrics.clippedText));
  else pass(label + ': portfolio headings and captions fit');
  if (metrics.smallText.length) console.log('[SMALL_TEXT] ' + label + ' ' + JSON.stringify(metrics.smallText));
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  desktop.on('pageerror', (error) => fail('desktop JS error: ' + error.message));
  desktop.on('response', (response) => {
    if (response.status() >= 400 && new URL(response.url()).hostname === '127.0.0.1') {
      fail('local resource HTTP ' + response.status() + ': ' + response.url());
    }
  });

  const response = await desktop.goto(base, { waitUntil: 'networkidle' });
  if (!response || !response.ok()) fail('desktop page HTTP ' + (response?.status() ?? 'no response'));
  await desktop.evaluate(() => document.fonts.ready.then(() => true));
  await desktop.evaluate(() => { const target = document.querySelector('#work'); window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 96, behavior: 'instant' }); });
  await desktop.evaluate(async () => {
    const images = [...document.images];
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map((img) => img.decode().catch(() => null)));
  });
  await inspectPage(desktop, 'desktop');
  await desktop.screenshot({ path: path.join(outDir, 'portfolio-desktop.png'), fullPage: false });
  pass('desktop portfolio screenshot captured');

  for (const item of [
    { label: 'Косметика', src: 'concept-serum.webp' },
    { label: 'Аудиотехника', src: 'concept-audio.webp' },
    { label: 'Рюкзак', src: 'concept-backpack.webp' }
  ]) {
    const tab = desktop.locator('.mp-tab').filter({ hasText: item.label });
    await tab.click();
    await desktop.waitForTimeout(300);
    const selected = await tab.getAttribute('aria-selected');
    const src = await desktop.locator('#mp-slide').getAttribute('src');
    if (selected !== 'true' || !src?.includes(item.src)) fail('wrong slide for tab ' + item.label + ': ' + src);
    else pass('product tab works: ' + item.label);
  }

  const before = await desktop.locator('#mp-slide').getAttribute('src');
  await desktop.locator('.mp-nav--next').click();
  await desktop.waitForTimeout(300);
  const after = await desktop.locator('#mp-slide').getAttribute('src');
  if (before === after) fail('next arrow did not change slide');
  else pass('product slider arrows work');

  for (const item of [
    { label: 'NEXUS ORBIT', src: 'case-identity-1.jpg' },
    { label: 'ХЛЕБ', src: 'case-identity-2.jpg' },
    { label: 'КВАДРАТ', src: 'case-identity-3.jpg' }
  ]) {
    const tab = desktop.locator('.identity-tab').filter({ hasText: item.label });
    await tab.click();
    await desktop.waitForTimeout(250);
    const selected = await tab.getAttribute('aria-selected');
    const src = await desktop.locator('#identity-slide').getAttribute('src');
    if (selected !== 'true' || !src?.includes(item.src)) fail('wrong identity slide for ' + item.label + ': ' + src);
    else pass('identity tab works: ' + item.label);
  }
  await desktop.evaluate(() => {
    const target = document.querySelector('.case-identity');
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 96, behavior: 'instant' });
  });
  await desktop.waitForTimeout(200);
  await desktop.screenshot({ path: path.join(outDir, 'identity-desktop.png'), fullPage: false });
  pass('desktop identity screenshot captured');
  const priceCardCount = await desktop.locator('.price-card').count();
  if (priceCardCount !== 8) fail('expected 8 price cards, found ' + priceCardCount);
  else pass('pricing contains 8 defined service packages');
  await desktop.evaluate(() => {
    const target = document.querySelector('#pricing');
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 96, behavior: 'instant' });
  });
  await desktop.waitForTimeout(200);
  if (await desktop.locator('.sticky-cta').isVisible()) fail('sticky CTA overlaps desktop pricing cards');
  else pass('sticky CTA stays out of desktop pricing section');
  await desktop.screenshot({ path: path.join(outDir, 'pricing-desktop.png'), fullPage: false });
  pass('desktop pricing screenshot captured');

  await desktop.locator('#services').scrollIntoViewIfNeeded();
  await desktop.waitForTimeout(150);
  await desktop.screenshot({ path: path.join(outDir, 'services-desktop.png'), fullPage: false });
  pass('desktop service hierarchy screenshot captured');

  const mobile = await browser.newPage({
    viewport: { width: 375, height: 812 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true
  });
  mobile.on('pageerror', (error) => fail('mobile JS error: ' + error.message));
  await mobile.goto(base, { waitUntil: 'networkidle' });
  await mobile.evaluate(() => document.fonts.ready.then(() => true));
  await mobile.evaluate(() => { const target = document.querySelector('#work'); window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 84, behavior: 'instant' }); });
  await mobile.evaluate(async () => {
    const images = [...document.images];
    for (const img of images) img.loading = 'eager';
    await Promise.all(images.map((img) => img.decode().catch(() => null)));
  });
  await inspectPage(mobile, 'mobile-375');
  const priorityCount = await mobile.locator('.service-grid--priority .service').count();
  if (priorityCount !== 3) throw new Error('Expected 3 priority services on mobile, found ' + priorityCount);
  await mobile.locator('.service-more summary').click();
  if (!(await mobile.locator('.service-more').evaluate(el => el.open))) throw new Error('Под запрос disclosure did not open');
  await mobile.waitForTimeout(150);
  if (await mobile.locator('.sticky-cta').isVisible()) throw new Error('Sticky CTA overlaps the services section');
  const ctaHref = await mobile.locator('[data-brief-cta]').first().getAttribute('href');
  if (!ctaHref?.startsWith('https://t.me/sadnelegal69?text=')) throw new Error('Telegram CTA template missing');
  await mobile.screenshot({ path: path.join(outDir, 'portfolio-mobile.png'), fullPage: false });
  pass('mobile portfolio screenshot captured');

  const menu = mobile.locator('.menu');
  if (await menu.count()) {
    await menu.click();
    const opened = await menu.getAttribute('aria-expanded');
    await mobile.keyboard.press('Escape');
    const closed = await menu.getAttribute('aria-expanded');
    if (opened !== 'true' || closed !== 'false') fail('mobile menu open/close failed');
    else pass('mobile menu opens and closes with Escape');
    await menu.evaluate((el) => el.blur());
  } else fail('mobile menu button missing');

  await mobile.evaluate(() => {
    const target = document.querySelector('.case-identity');
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 82, behavior: 'instant' });
  });
  await mobile.waitForTimeout(200);
  await mobile.screenshot({ path: path.join(outDir, 'identity-mobile.png'), fullPage: false });
  pass('mobile identity screenshot captured');
  await mobile.evaluate(() => {
    const target = document.querySelector('#pricing');
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 82, behavior: 'instant' });
  });
  await mobile.waitForTimeout(200);
  if (await mobile.locator('.sticky-cta').isVisible()) fail('sticky CTA overlaps mobile pricing cards');
  else pass('sticky CTA stays out of mobile pricing section');
  await mobile.screenshot({ path: path.join(outDir, 'pricing-mobile.png'), fullPage: false });
  pass('mobile pricing screenshot captured');

  // Run the same responsive checks on every secondary public page.
  for (const route of ['cards-wb.html', 'infografika-ozon.html', 'privacy.html', '404.html']) {
    for (const [label, viewport] of [
      ['desktop', { width: 1440, height: 900 }],
      ['mobile', { width: 390, height: 844 }]
    ]) {
      const page = await browser.newPage({ viewport, deviceScaleFactor: 1, isMobile: label === 'mobile', hasTouch: label === 'mobile' });
      page.on('pageerror', (error) => fail(route + ' ' + label + ' JS error: ' + error.message));
      page.on('response', (response) => {
        if (response.status() >= 400 && new URL(response.url()).hostname === '127.0.0.1') {
          fail(route + ' ' + label + ' local resource HTTP ' + response.status() + ': ' + response.url());
        }
      });
      const routeResponse = await page.goto(base.replace(/\/$/, '') + '/' + route, { waitUntil: 'networkidle' });
      if (!routeResponse || !routeResponse.ok()) fail(route + ' ' + label + ' HTTP ' + (routeResponse?.status() ?? 'no response'));
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.evaluate(async () => {
        const images = [...document.images];
        for (const img of images) img.loading = 'eager';
        await Promise.all(images.map((img) => img.decode().catch(() => null)));
      });
      await inspectPage(page, route + ' ' + label);
      await page.close();
    }
  }

  console.log('BROWSER_QA ' + JSON.stringify({ failures }));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
