import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const qaDir = __dirname;

const browser = await chromium.launch();

// --- 1. Hero desktop ---
{
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:3333', { waitUntil: 'networkidle' });
  await page.screenshot({
    path: path.join(qaDir, 'sec_hero.png'),
    clip: { x: 0, y: 0, width: 1440, height: 900 },
  });
  console.log('sec_hero.png saved');
  await page.close();
}

// --- 2. Portfolio / #work section ---
{
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:3333', { waitUntil: 'networkidle' });
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  // Shoot the visible viewport (y=0) after scrolling — clip stays within 900px height
  await page.screenshot({
    path: path.join(qaDir, 'sec_work.png'),
    clip: { x: 0, y: 0, width: 1440, height: 900 },
  });
  console.log('sec_work.png saved');
  await page.close();
}

// --- 3. Pricing top (#pricing-cards first card) ---
{
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:3333', { waitUntil: 'networkidle' });

  // try #pricing-cards first, fall back to #pricing
  const pricingSelector = (await page.locator('#pricing-cards').count()) > 0
    ? '#pricing-cards'
    : '#pricing';
  console.log('pricing selector used:', pricingSelector);

  await page.locator(pricingSelector).scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  // Shoot the visible viewport after scrolling
  await page.screenshot({
    path: path.join(qaDir, 'sec_pricing_top.png'),
    clip: { x: 0, y: 0, width: 1440, height: 900 },
  });
  console.log('sec_pricing_top.png saved');
  await page.close();
}

// --- 4. Mobile hero ---
{
  const page = await browser.newPage();
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('http://127.0.0.1:3333', { waitUntil: 'networkidle' });
  await page.screenshot({
    path: path.join(qaDir, 'sec_hero_mobile.png'),
    clip: { x: 0, y: 0, width: 375, height: 812 },
  });
  console.log('sec_hero_mobile.png saved');
  await page.close();
}

await browser.close();

// Print file sizes
const files = ['sec_hero.png', 'sec_work.png', 'sec_pricing_top.png', 'sec_hero_mobile.png'];
console.log('\nFile sizes:');
for (const f of files) {
  const fp = path.join(qaDir, f);
  const stat = fs.statSync(fp);
  console.log(`  ${f}: ${(stat.size / 1024).toFixed(1)} KB`);
}
