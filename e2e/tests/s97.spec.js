const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S97（12/17 使用者「實作」）：第二層導覽，點進功能才出現（每個功能每次登入一次）
const flowNow = page => page.evaluate(() => { const s = window.JJJGUIDE && JJJGUIDE.state(); return s && s.mode === 'step' && !s.busy ? s.flow : null; }).catch(() => null);
async function skipHome(page, email) {
  await page.goto('/jiujujia/app.html'); await tapDemo(page, `[data-demo="${email}"]`);
  await expect.poll(() => flowNow(page), { timeout: 30_000 }).toMatch(/Home$/);
  await page.waitForTimeout(400); await page.evaluate(() => JJJGUIDE.stop()); await expect(page.locator('#jgRoot')).toBeHidden();
}
test('陳小姐：首頁介紹看過後，點進家電檔案出「保固與保養」、點社群出「揪居家社群」', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop'); test.setTimeout(120_000);
  const errs = await fresh(page, false); await skipHome(page, 'chen@example.com');
  await page.evaluate(() => JJJ.go('hf'));
  await expect.poll(() => flowNow(page), { timeout: 30_000 }).toBe('warranty');
  await page.waitForTimeout(400); await page.evaluate(() => JJJGUIDE.stop()); await expect(page.locator('#jgRoot')).toBeHidden();
  await page.evaluate(() => { JJJ.S.stack = ['home']; JJJ.go('cm'); });
  await expect.poll(() => flowNow(page), { timeout: 30_000 }).toBe('community');
  expect(errs).toEqual([]);
});
test('門市店員：點首頁「現場差異」出第二層導覽', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop'); test.setTimeout(120_000);
  const errs = await fresh(page, false); await skipHome(page, 'advisor@example.com');
  await page.click('#view [data-s93="diff"]');
  await expect.poll(() => flowNow(page), { timeout: 30_000 }).toBe('advDiff');
  expect(errs).toEqual([]);
});
