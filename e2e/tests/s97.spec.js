const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S97（12/17 使用者「實作」）：第二層導覽；S131（12/23 使用者「其他照做」）：點進功能不自動跳，按「導覽」才出現
const flowNow = page => page.evaluate(() => { const s = window.JJJGUIDE && JJJGUIDE.state(); return s && s.mode === 'step' && !s.busy ? s.flow : null; }).catch(() => null);
// 進功能後不自動跳；按右上角「導覽」才出這個功能的導覽
async function askTour(page, id) {
  await page.waitForTimeout(1500); await expect(page.locator('#jgRoot')).toBeHidden();
  await page.locator('#view [onclick*="JJJHELP"]:visible').first().click();
  await expect.poll(() => flowNow(page), { timeout: 30_000 }).toBe(id);
}
async function skipHome(page, email) {
  await page.goto('/jiujujia/app.html'); await tapDemo(page, `[data-demo="${email}"]`);
  await expect.poll(() => flowNow(page), { timeout: 30_000 }).toMatch(/Home$/);
  await page.waitForTimeout(400); await page.evaluate(() => JJJGUIDE.stop()); await expect(page.locator('#jgRoot')).toBeHidden();
}
test('陳小姐：首頁介紹看過後，點進功能不自動跳；按「導覽」家電檔案出「保固與保養」、社群出「揪居家社群」', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop'); test.setTimeout(120_000);
  const errs = await fresh(page, false); await skipHome(page, 'chen@example.com');
  await page.evaluate(() => JJJ.go('hf'));
  await askTour(page, 'warranty');
  await page.waitForTimeout(400); await page.evaluate(() => JJJGUIDE.stop()); await expect(page.locator('#jgRoot')).toBeHidden();
  await page.evaluate(() => { JJJ.S.stack = ['home']; JJJ.go('cm'); });
  await askTour(page, 'community');
  expect(errs).toEqual([]);
});
test('門市店員：點首頁「現場差異」後按「導覽」，出現場差異的導覽', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop'); test.setTimeout(120_000);
  const errs = await fresh(page, false); await skipHome(page, 'advisor@example.com');
  await page.click('#view [data-s93="diff"]');
  await askTour(page, 'advDiff');
  expect(errs).toEqual([]);
});
