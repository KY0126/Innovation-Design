const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// 導覽進行中遮罩擋住頁面（不會點到頁面按鈕）；關掉後再打開；重新整理後接續同一步
const st = page => page.evaluate(() => JJJGUIDE.state());
async function step(page, i) { await expect.poll(async () => { const s = await st(page).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i; }, { timeout: 30_000 }).toBeTruthy(); await page.waitForTimeout(300); }
// S93（12/17）：App 改兩層導覽、泡泡「上一步／下一步」；點遮罩不再往下走，按「下一步」＝代按紅框裡的按鈕
const openShop = async page => {
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => { JJJ.S.stack = ['home', 'eshop']; JJJ.render(); }); await page.waitForTimeout(600);
  await page.evaluate(() => { JJJGUIDE.run('shop'); }); // 不等 run 的結果：切示範時間會重新整理頁面，由下面輪詢確認
};
test('點遮罩上的按鈕位置不會往下走、頁面也不換畫面；按「下一步」才前進', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await openShop(page);
  await step(page, 0);
  const r = await page.locator('#view [data-nav="m1"]').boundingBox();
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); // 底部「會員中心」的位置（不在亮處）
  await page.waitForTimeout(600);
  expect((await st(page)).step, '點遮罩不前進').toBe(0);
  expect(await page.evaluate(() => JJJ.S.stack.join('>')), '頁面沒有跳到會員中心').not.toContain('m1');
  await page.click('#jgB [data-t="next"]'); await step(page, 1);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('線上購物　2／4');
  expect(errs).toEqual([]);
});
test('關掉後在同一頁按導覽，回到這個功能的導覽第 1 步；重新整理會接續同一步', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await fresh(page);
  await openShop(page);
  await step(page, 0); await page.click('#jgB [data-t="next"]'); await step(page, 1);
  await page.reload(); await step(page, 1);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('線上購物　2／4');
  await page.click('#jgX');
  await expect(page.locator('#jgRoot')).toBeHidden();
  await page.evaluate(() => { JJJ.S.stack = ['home', 'eshop']; JJJ.render(); }); await page.waitForTimeout(600);
  await page.evaluate(() => JJJGUIDE.start());
  await step(page, 0);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('線上購物　1／4');
});
test('企業管理端：沒登入時選「營運總覽」，先用總部示範帳號登入再開始', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/jiujujia/admin.html'); await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('jjj_s98w', '1'); }); await page.goto('/jiujujia/admin.html'); // S98：歡迎卡另外測
  await expect(page.locator('#jgC .jg-cd')).toHaveCount(5, { timeout: 15_000 }); // 12/19 補回經理導覽：營運總覽、預約與派工、揪心願與選品、試點成效、營運階段與權限
  await page.click('#jgRoot [data-flow="hq"]');
  await step(page, 0);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('營運總覽　1／3');
});
