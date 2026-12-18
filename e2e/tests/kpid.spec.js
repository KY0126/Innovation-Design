const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// KPI 卡比上月增減：漲紅 ▲、跌綠 ▼，格式「▲2 個百分點　比上月」（12/18 使用者「照這樣改」）
test('KPI 卡顯示比上月增減與上月值，漲紅跌綠', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.locator('#nav [data-tab]', { hasText: '服務品質' }).first().click();
  const up = page.locator('#view .kpid.up').first();
  await expect(up).toHaveText('▲2 個百分點');
  await expect(page.locator('#view .kpidp').first()).toHaveText('比上月');
  expect(await up.evaluate(e => getComputedStyle(e).color)).toBe('rgb(210, 10, 60)');
  expect(await page.locator('#view .kpid.dn').first().evaluate(e => getComputedStyle(e).color)).toBe('rgb(10, 138, 74)');
  await page.locator('#nav [data-tab]', { hasText: '營運儀表板' }).first().click();
  await expect(page.locator('#view .kpid')).toHaveCount(1);
  await expect(page.locator('#view .kpidp')).toContainText('比上月');
  expect(errs).toEqual([]);
});
