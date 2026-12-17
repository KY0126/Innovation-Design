// S70（2026-12-15）：長輩關懷移到擴展期；③ 後關心＝產品售後
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const app = (page, fn) => page.evaluate(f => new Function('A', f)(window.JJJAPP), fn);

test('S70：試點期長輩關懷蓋遮罩、擴展期恢復；主頁 ③ 是報修與保養', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1500);
  await app(page, "A.S.stack=['home'];A.go('m2')");
  await expect(page.locator('#view')).toContainText('功能擴展中，敬請期待');
  await expect(page.locator('#view')).not.toContainText('每週語音電話');
  await app(page, "A.go('ch')");
  await expect(page.locator('.s70cm')).toBeVisible();
  await app(page, "A.go('nset')");
  // S95：不再整區遮罩，改「已開放／陸續開放」兩區；異常通知、每日平安在陸續開放（擴展中）
  await expect(page.locator('.s70co')).toHaveCount(0);
  await expect(page.locator('.n95off')).toContainText('異常通知');
  await expect(page.locator('[data-n95mkt]')).toBeVisible();
  await page.evaluate(() => window.JJJPHASE_SET(1));
  await app(page, "A.go('ch')");
  await expect(page.locator('.s70cm')).toHaveCount(0);
  await app(page, "A.go('nset')");
  await expect(page.locator('#view')).toContainText('長輩關懷（擴展期已開放）');
  expect(errs).toEqual([]);
});

test('S70：後台售後待辦取代關懷異常、關懷紀錄頁蓋遮罩、沒有每週語音電話', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '[data-demo="manager@example.com"]'); await page.waitForTimeout(1500);
  await expect(page.locator('#k-car')).toContainText('售後待辦');
  await expect(page.locator('body')).not.toContainText('關懷異常');
  await expect(page.locator('body')).not.toContainText('語音電話');
  await page.evaluate(() => document.querySelector('[data-tab="care"]').click()); await page.waitForTimeout(800);
  await expect(page.locator('body')).toContainText('長輩關懷將於擴展期與保全合作推出');
  expect(errs).toEqual([]);
});
