const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S101～S104（12/17 照這樣改）：數據分析 7 項；營運儀表板連動、編輯版面、問揪揪；公式套用；趨勢；分析工作區；熱區地圖下鑽
async function hq(page) {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  return errs;
}
test('數據分析：營運儀表板連動、自選模組、問揪揪只存草稿', async ({ page }) => {
  const errs = await hq(page);
  await page.click('#nav [data-tab="dash"]');
  await expect(page.locator('#biDash')).toContainText('評估與成交趨勢');
  await expect(page.locator('#biDash')).toContainText('完成診斷'); // 原有服務漏斗保留
  await expect(page.locator('#biDash .k .v').first()).toHaveText(/312/);
  await page.click('#biDash [data-bi-set="store|澄清店"]');
  await expect(page.locator('#biDash .link')).toContainText('連動中：澄清店');
  await expect(page.locator('#biDash .k .v').first()).toHaveText(/96/);
  await page.click('#biDash .link button');
  await expect(page.locator('#biDash .link')).toHaveCount(0);
  await page.click('#biDash [data-bi-edit="1"]');
  await page.check('#biEdit [data-bi-mod="f5"]');
  await expect(page.locator('#biDash')).toContainText('應收帳齡');
  await page.click('#biDash [data-bi-ask]');
  await expect(page.locator('#biAsk')).toBeVisible();
  await page.fill('#biIn', '如果多辦一場活動呢？'); await page.press('#biIn', 'Enter');
  await expect(page.locator('#biAsk .a').last()).toContainText('公式 v3');
  await page.locator('#biAsk [data-bi-keep]').last().click();
  await expect(page.locator('#biAsk [data-bi-keep]').last()).toHaveText('已存草稿');
  expect(errs).toEqual([]);
});
test('數據分析：公式與預測要總部確認才套用，儀表板跟著換版本', async ({ page }) => {
  const errs = await hq(page);
  await page.click('#nav [data-tab="formula"]');
  await expect(page.locator('#biFormula')).toContainText('回測');
  await page.click('#biFormula [data-bi-fx="v3"]');
  await expect(page.locator('#biFormula')).toContainText('目前使用 v3');
  await page.click('#nav [data-tab="dash"]');
  await expect(page.locator('#biDash')).toContainText('公式 v3');
  expect(errs).toEqual([]);
});
test('數據分析：趨勢探索加減詞、分析工作區問資料與交叉篩選、熱區地圖下鑽', async ({ page }) => {
  const errs = await hq(page);
  await page.click('#nav [data-tab="trend"]');
  await page.click('#biTrend [data-bt="冷氣換機"]');
  await expect(page.locator('#biTrend [data-bt="冷氣換機"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#nav [data-tab="ws"]');
  await page.fill('#wsQi', '每月成交'); await page.press('#wsQi', 'Enter');
  await expect(page.locator('#biWs h4').first()).toContainText('成交數，依月份');
  await page.click('#biWs [data-ws-dim="門市"]'); await page.click('#biWs [data-ws-vis="bar"]');
  await page.click('#biWs .bars [data-ws-sel="澄清店"]');
  await expect(page.locator('#biWs')).toContainText('交叉篩選：澄清店');
  await expect(page.locator('#biWs [data-ws-dim]').filter({ hasText: '門牌' })).toHaveCount(0);
  await expect(page.locator('#biWs .fld2[disabled]')).toHaveCount(3);
  await page.click('#nav [data-tab="heat"]');
  await expect(page.locator('#biHeat')).toContainText('三民區 86 里');
  await page.click('#biHeat [data-bh-sel="十全里"]');
  await expect(page.locator('#bhInfo')).toContainText('十全里');
  await page.click('#biHeat .bitb [data-bh-lv="county"]');
  await expect(page.locator('#biHeat svg.svgmap path')).toHaveCount(20);
  await page.click('#biHeat [data-bh-go="高雄市"]');
  await expect(page.locator('#biHeat')).toContainText('高雄市各區');
  await page.click('#biHeat [data-bh-go="三民區"]');
  await expect(page.locator('#bhMap')).toBeVisible();
  await page.click('#biHeat [data-bh-pv]');
  await expect(page.locator('#biHeat .bipv th').first()).toHaveText('月份＼門市');
  expect(errs).toEqual([]);
});
