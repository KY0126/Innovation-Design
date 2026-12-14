const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S67：「林媽媽家的一週」與完整版導覽封存（舊版/2026-12-14_S67前/guide.js）；示範時間改由「安裝進度與售後服務」每一步切換
test('網址加 ?tour=week 也只出現選功能，不再有舊的故事導覽', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.goto('/jiujujia/app.html?tour=week');
  await expect(page.locator('#jgC')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('#jg')).toHaveCount(0);
  expect(await page.evaluate(() => JJJGUIDE.steps)).toBeUndefined();
});
test('安裝進度與售後服務：每一步先切到要的示範時間（第 7、30 天、半年後）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(240_000);
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => JJJGUIDE.start()); await page.click('#jgRoot [data-flow="care"]');
  const days = [];
  for (let i = 0; i < 6; i++) {
    await expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i; }, { timeout: 45_000 }).toBeTruthy();
    days.push(await page.evaluate(() => localStorage.getItem('jjj_demo_day')));
    await page.waitForTimeout(300); await page.keyboard.press('ArrowRight');
  }
  expect(days).toEqual(['7', '7', '30', '180', '180', '180']);
  // 再看「爸媽家安全評估」：切回第 1 天
  await expect(page.locator('#jgD')).toBeVisible({ timeout: 20_000 });
  await page.click('#jgD [data-flow="safety"]');
  await expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy; }, { timeout: 45_000 }).toBeTruthy();
  expect(await page.evaluate(() => localStorage.getItem('jjj_demo_day'))).toBe('1');
  expect(errs).toEqual([]);
});
