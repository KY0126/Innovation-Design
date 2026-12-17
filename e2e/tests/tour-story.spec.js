const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S67：「林媽媽家的一週」與完整版導覽封存（舊版/2026-12-14_S67前/guide.js）；示範時間改由「安裝進度與售後服務」每一步切換
test('網址加 ?tour=week 不再有舊的故事導覽；S93 起登入頁也不出現導覽', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.goto('/jiujujia/app.html?tour=week'); await page.waitForTimeout(2000);
  await expect(page.locator('#jgRoot:not([hidden]) #jgC, #jgRoot:not([hidden]) #jgB')).toHaveCount(0);
  await expect(page.locator('#jg')).toHaveCount(0);
  expect(await page.evaluate(() => JJJGUIDE.steps)).toBeUndefined();
});
test('S97 第二層：報價與安裝進度切到第 7 天、保固與保養切到半年後', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(240_000);
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  const days = [];
  for (const [f, n] of [['quote', 5], ['warranty', 4]]) {
    await page.evaluate(f => { JJJGUIDE.run(f); }, f);
    for (let i = 0; i < n; i++) {
      await expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i; }, { timeout: 45_000 }).toBeTruthy();
      days.push(await page.evaluate(() => localStorage.getItem('jjj_demo_day')));
      await page.waitForTimeout(300); await page.keyboard.press('ArrowRight');
    }
    await expect(page.locator('#jgRoot')).toBeHidden({ timeout: 20_000 });
  }
  expect(days).toEqual(['7', '7', '7', '7', '7', '180', '180', '180', '180']);
  // 再看「爸媽家安全評估」：切回第 1 天
  await page.evaluate(() => { JJJGUIDE.run('safety'); }); // 不等 run 的結果：切示範時間會重新整理頁面，由下面輪詢確認
  await expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy; }, { timeout: 45_000 }).toBeTruthy();
  expect(await page.evaluate(() => localStorage.getItem('jjj_demo_day'))).toBe('1');
  expect(errs).toEqual([]);
});
