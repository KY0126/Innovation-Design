const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 揪居家主頁定稿（11/30 15:32 照這樣改）：頂部目前的家、現在這一步、居家地圖（施工平面圖 2D／3D、尺寸輸入）、四格
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
test('評估前：沒有居家地圖卡（S86）、狀態清單、家人與設定、為你推薦', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(300);
  await expect(page.locator('.hst li')).toHaveText(['1先評估', '2再改善', '3後關心']);
  // 12/16 S86：還沒評估不顯示居家地圖卡（公版示意、選房型開始擺），入口只留「先幫長輩家做評估」
  await expect(page.locator('[data-hmapcard]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('先幫長輩家做評估');
  // 12/03 定稿確認版 4：四宮格改狀態清單＋為你推薦橫幅
  await expect(page.locator('.h2r b')).toHaveText(['家電檔案', '長輩關懷', '方案與費用']);
  await expect(page.locator('.htile')).toHaveCount(0);
  await page.click('.h2rec'); await expect(page.locator('#view')).toContainText('不知道從哪裡改？');
  await expect(page.locator('[data-k4rt]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('幫我挑');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  // 12/05 統一家列：右邊家的主人頭像（林媽媽）點了到家人與設定
  await expect(page.locator('[data-hb="own"]')).toContainText('林媽媽');
  await page.click('[data-hb="own"]'); await expect(page.locator('.top h1')).toHaveText('家人與設定');
  expect(errs).toEqual([]);
});
test('S86：新增一個家改走揪揪居家評估；家人與設定有「家的格局」', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(300);
  await page.click('[data-hb="sw"]');
  await expect(page.locator('[data-hb="add"]')).toContainText('先做揪揪居家評估就能建立');
  await page.click('[data-hb="add"]');
  await expect(page.locator('#view')).toContainText('幫爸媽家做安全評估');
  await page.evaluate(() => window.JJJAPP.go('hset')); await page.waitForTimeout(300);
  await expect(page.locator('[data-tplsw="open"]')).toContainText('家的格局');
  expect(errs).toEqual([]);
});
test('量完亮燈（李小姐家）：2D 標燈號，可切 3D', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  await expect(page.locator('.hseg')).toBeVisible();
  await page.click('[data-hview="3d"]'); await page.waitForTimeout(1500);
  await expect(page.locator('[data-h3d] canvas, [data-h3d] .muted')).toHaveCount(1);
  expect(errs.filter(e => !/WebGL/.test(e))).toEqual([]);
});
