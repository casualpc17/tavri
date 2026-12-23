import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });

await page.goto('http://127.0.0.1:3333', { waitUntil: 'networkidle' });

// 1. Scroll to #work, screenshot
await page.evaluate(() => {
  const el = document.querySelector('#work');
  if (el) el.scrollIntoView({ behavior: 'instant' });
});
await page.waitForTimeout(400);
await page.screenshot({ path: 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/qa/new_work1.png' });
console.log('new_work1.png saved');

// 2. Scroll down 900px more
await page.evaluate(() => window.scrollBy({ top: 900, behavior: 'instant' }));
await page.waitForTimeout(400);
await page.screenshot({ path: 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/qa/new_work2.png' });
console.log('new_work2.png saved');

// 3. Scroll to #pricing-cards
await page.evaluate(() => {
  const el = document.querySelector('#pricing-cards');
  if (el) el.scrollIntoView({ behavior: 'instant' });
});
await page.waitForTimeout(400);
await page.screenshot({ path: 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/qa/new_pricing.png' });
console.log('new_pricing.png saved');

await browser.close();
console.log('Done.');
