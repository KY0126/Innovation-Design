const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 後台圖表連貫三點修正（12/18 使用者「照這樣改完，開 PR 後自動合併」）：標時間範圍、重複指標改連結、加連動
async function go(page, nav, sub) {
  await page.locator('#nav [data-tab]', { hasText: nav }).first().click();
  if (sub) await page.locator('#view .subt button', { hasText: sub }).first().click();
}
test('小標題標出時間範圍、重複指標連到主要來源、服務品質點師傅看驗收明細', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await go(page, '營運儀表板');
  await expect(page.locator('#view')).toContainText('現在（即時）｜送出 3 天沒回覆的報價');
  await page.locator('#view a[data-fx3]', { hasText: '九大流程' }).first().click();
  await expect(page.locator('#view .subt [aria-current="page"]')).toHaveText(/九大流程總覽/);
  await expect(page.locator('#view')).toContainText('同期群以這裡為準');
  await go(page, '服務品質');
  await expect(page.locator('#view')).toContainText('近 90 天｜每月一點');
  await page.click('[data-fx3tech="吳師傅"]');
  await expect(page.locator('#fx3tech')).toContainText('吳師傅的驗收明細');
  await page.click('[data-fx3tech="吳師傅"]');
  await expect(page.locator('#fx3tech')).toHaveCount(0);
  await go(page, '活動與文案', '活動成效');
  await expect(page.locator('#view')).toContainText('近 90 天內 8 檔回測');
  await page.locator('#view a[data-fx3]', { hasText: '社群公開數據' }).first().click();
  await expect(page.locator('#view .subt [aria-current="page"]')).toHaveText(/社群公開數據/);
  expect(errs).toEqual([]);
});
