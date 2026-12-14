const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S67：導覽進行中遮罩擋住頁面（點畫面任一處＝下一步，不會點到頁面按鈕）；關掉後從「導覽與展示」再打開；換畫面、重新整理後接續同一步
// （取代舊版「跟著畫面走」：舊版不加遮罩、使用者可邊導覽邊操作，S67 改成點畫面就前進）
const st = page => page.evaluate(() => JJJGUIDE.state());
async function step(page, i) { await expect.poll(async () => { const s = await st(page).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i; }, { timeout: 30_000 }).toBeTruthy(); await page.waitForTimeout(300); }
test('點畫面上的按鈕位置只會到下一步，頁面本身不會換畫面', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => JJJGUIDE.start()); await page.click('#jgRoot [data-flow="shop"]');
  await step(page, 0);
  const stack0 = await page.evaluate(() => JJJ.S.stack.join('>'));
  const r = await page.locator('#view [data-nav="m1"]').boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); // 底部「會員中心」的位置
  await step(page, 1);
  expect(await page.evaluate(() => JJJ.S.stack.join('>')), '頁面沒有跳到會員中心').not.toContain('m1');
  expect(stack0).toBe('home>news');
  expect(errs).toEqual([]);
});
test('關掉後從「導覽與展示」的「開啟導覽」再打開，回到選功能；重新整理會接續同一步', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => JJJGUIDE.start()); await page.click('#jgRoot [data-flow="shop"]');
  await step(page, 0); await page.keyboard.press('ArrowRight'); await step(page, 1);
  await page.reload(); await step(page, 1);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('購物與會員優惠　2／5');
  await page.click('#jgX');
  await expect(page.locator('#jgRoot')).toBeHidden();
  if (!(await page.locator('#jgOpen').isVisible()) && await page.locator('#webDemo .wdm').isVisible()) await page.click('#webDemo .wdm');
  if (await page.locator('#jgOpen').isVisible()) await page.click('#jgOpen'); else await page.click('#endsGuide');
  await expect(page.locator('#jgC .jg-cd')).toHaveCount(3);
});
test('企業管理端：沒登入時選「營運總覽」，先用總部示範帳號登入再開始', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/jiujujia/admin.html'); await page.evaluate(() => localStorage.clear()); await page.goto('/jiujujia/admin.html');
  await expect(page.locator('#jgC .jg-cd')).toHaveCount(1, { timeout: 15_000 });
  await page.click('#jgRoot [data-flow="hq"]');
  await step(page, 0);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('營運總覽　1／4');
});
