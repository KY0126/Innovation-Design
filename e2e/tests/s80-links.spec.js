const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S80 串接盤點：首頁輪播 banner 和「切換要照顧的家」都用 data-hb，家切換列的點擊攔截不能吃掉 banner 的跳轉
test('S80 首頁輪播：點揪夜安 banner 進居家診斷，點擴展期 banner 進方案頁；切換家面板照常打開', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1500);
  const stack = () => page.evaluate(() => window.JJJAPP.S.stack.join('>'));
  await page.$eval('[data-hb="0"]', (e) => e.click()); await page.waitForTimeout(400);
  expect(await stack()).toBe('home>b1');
  await page.evaluate(() => { window.JJJAPP.S.stack.splice(1); window.JJJAPP.go('home'); }); await page.waitForTimeout(400);
  await page.$eval('[data-hb="1"]', (e) => e.click()); await page.waitForTimeout(400);
  expect(await stack()).toMatch(/>x24$/);
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  const sw = page.locator('[data-hb="sw"]');
  if (await sw.count()) { await sw.first().click(); await expect(page.locator('.jhbg')).toBeVisible(); }
  expect(errs).toEqual([]);
});
