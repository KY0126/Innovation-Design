const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const fs = require('fs'), path = require('path');
// S107：後台看 LINE 官方帳號狀況（12/18 K.Y. 選真資料、Demo /admin）。測試用 12/18 讀到的真實彙總當假回應，不打外網
const body = fs.readFileSync(path.join(__dirname, 'fixtures/line-insight.json'), 'utf8');
async function open(page, route) {
  await page.route('**/functions/v1/line-insight', route);
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.click('#nav [data-tab="push"]'); await page.click('#view .subt button:has-text("LINE 官方帳號狀況")');
  return errs;
}
test('推播規則多一個分頁，顯示 LINE 官方統計與我們的紀錄；不出現 LINE user ID', async ({ page }) => {
  const errs = await open(page, r => r.fulfill({ status: 200, contentType: 'application/json', body }));
  const v = page.locator('#view');
  await expect(v).toContainText('@071iyyoa');
  await expect(page.locator('[data-lineoa-kpi]')).toContainText('好友數');
  await expect(page.locator('[data-lineoa-kpi]')).toContainText('方案上限 200 則');
  await expect(page.locator('[data-lineoa-kpi]')).toContainText('3／309 組');
  await expect(v).toContainText('好友問了什麼'); await expect(v).toContainText('安裝進度');
  await expect(v).not.toContainText(/U[0-9a-f]{32}/);
  await expect(page.locator('#view .subt button')).toHaveText(['推播規則', 'LINE 官方帳號狀況']);
  expect(errs).toEqual([]);
});
test('連不上時顯示說明與重新整理，不壞頁', async ({ page }) => {
  await open(page, r => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' }));
  await expect(page.locator('#view')).toContainText('連不上 LINE 統計');
  await expect(page.locator('#view [data-lineoa="reload"]')).toBeVisible();
});
