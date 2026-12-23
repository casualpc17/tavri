import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();

// 1. Desktop hero
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto('file:///C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/index.html');
await page.waitForLoadState('networkidle');
await page.screenshot({
  path: 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/qa/after_hero_desktop.png',
  clip: { x: 0, y: 0, width: 1440, height: 900 }
});
console.log('1/3 desktop done');

// 2. Mobile hero
await page.setViewportSize({ width: 375, height: 812 });
await page.goto('file:///C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/index.html');
await page.waitForLoadState('networkidle');
await page.screenshot({
  path: 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/qa/after_hero_mobile.png',
  clip: { x: 0, y: 0, width: 375, height: 812 }
});
console.log('2/3 mobile done');

// 3. Pricing section
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto('file:///C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/index.html');
await page.waitForLoadState('networkidle');
const pricing = await page.$('#pricing');
if (pricing) {
  await pricing.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
} else {
  console.warn('WARNING: #pricing element not found!');
}
await page.screenshot({
  path: 'C:/Users/nastya64rus_ekb/Desktop/tavri_v37_work/qa/after_pricing.png'
});
console.log('3/3 pricing done');

await browser.close();
console.log('All screenshots saved.');
