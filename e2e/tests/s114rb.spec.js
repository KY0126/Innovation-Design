const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S114 專案管理的責任與權限（12/18 K.Y.「照這樣改」v6）：四端欄位、依系統功能分組、整格底色、顏色企業自調、店長只能檢視
async function login(page, em) {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, `#gate [data-demo="${em}"]`); await page.waitForSelector('#nav .grp');
  return errs;
}
async function sys(page, sub) {
  await page.locator('#nav [data-tab]', { hasText: '系統設定' }).first().click();
  await page.locator('#view .subt button', { hasText: new RegExp('^' + sub + '$') }).first().click();
}

test('責任與權限多一個「專案管理」分頁：四端欄位、依系統功能分組、整格上色', async ({ page }) => {
  const errs = await login(page, 'manager@example.com');
  await sys(page, '責任與權限');
  await page.click('[data-a80rb="專案管理"]');
  const v = page.locator('#view');
  for (const t of ['專案清單', '任務表', '任務細節', '工作量', '行銷檔期', 'AI 導入', '決策紀錄', '設定中心']) await expect(v).toContainText(t);
  for (const t of ['子女', '長輩', '門市店員', '門市店長', '總部', '技師']) await expect(v).toContainText(t);
  await expect(v).toContainText('核准'); await expect(v).toContainText('檢視');
  await page.click('[data-a80rb="權限矩陣"]');
  await expect(v).toContainText('33 專案管理');
  expect(errs).toEqual([]);
});

test('總部和門市都可在設定中心換色系，店長只能檢視專案管理', async ({ page }) => {
  let errs = await login(page, 'manager@example.com');
  await sys(page, '設定中心');
  await page.click('#pmColor [data-rbset="藍"]');
  await expect(page.locator('#pmColor')).toContainText('色系改成藍');
  await page.click('#pmColor [data-rbreset]');
  expect(errs).toEqual([]);

  errs = await login(page, 'store.mgr@example.com');
  await page.click('#nav [data-tab="pm"]');
  await expect(page.locator('#pmro')).toContainText('門市店長');
  await expect(page.locator('#view select:not([disabled])')).toHaveCount(0);
  // 12/18 使用者：顏色門市跟總部都可以改
  await sys(page, '設定中心');
  await expect(page.locator('#pmColor [data-rbset="紅"]')).toBeEnabled();
  await page.click('#pmColor [data-rbset="紅"]');
  await expect(page.locator('#pmColor')).toContainText('色系改成紅');
  await page.click('#pmColor [data-rbreset]');
  await page.click('#nav [data-tab="pm"]');
  await page.click('#pmro [data-pmrb]');
  await expect(page.locator('#title')).toHaveText('責任與權限');
  await expect(page.locator('[data-a80rb="專案管理"][aria-selected="true"]')).toHaveCount(1);
  expect(errs).toEqual([]);
});
