const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 揪居家主頁定稿（11/30 15:32 照這樣改）：頂部目前的家、現在這一步、居家地圖（施工平面圖 2D／3D、尺寸輸入）、四格
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
test('評估前：公版地圖、狀態清單、家人與設定、為你推薦', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(300);
  await expect(page.locator('.hst li')).toHaveText(['1先評估', '2再改善', '3後關心']);
  await expect(page.locator('[data-hmapcard] svg.cad')).toBeVisible();
  await expect(page.locator('.hmap.tpl')).toContainText('從公版開始');
  // 12/03 定稿確認版 4：四宮格改狀態清單＋為你推薦橫幅
  await expect(page.locator('.h2r b')).toHaveText(['家電檔案', '長輩關懷', '方案與費用']);
  await expect(page.locator('.htile')).toHaveCount(0);
  await page.click('.h2rec'); await expect(page.locator('#view')).toContainText('揪居家，讓家更有電');
  await expect(page.locator('[data-k4rt]')).toHaveCount(3);
  await page.click('[data-k4rt="wish"]'); await expect(page.locator('[data-wcreate]')).toBeVisible();
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  // 12/05 統一家列：右邊家的主人頭像（林媽媽）點了到家人與設定
  await expect(page.locator('[data-hb="own"]')).toContainText('林媽媽');
  await page.click('[data-hb="own"]'); await expect(page.locator('.top h1')).toHaveText('家人與設定');
  expect(errs).toEqual([]);
});
test('輸入尺寸：公版變成自己家，2D 面積跟著變、來源標手動量，可切 3D', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(300);
  const before = await page.locator('[data-hmapcard] svg.cad').innerHTML();
  // 12/01 起：先選格局公版（A＝範本格局），選好自動打開輸入尺寸
  await page.click('[data-hmapcard] [data-tpl="open"]'); await page.click('[data-tplmode="filter"]'); await page.click('[data-tplpick="A"]'); await page.click('[data-tplgo]');
  await expect(page.locator('#dsheet')).toBeVisible();
  await page.fill('#dm_bed', '320'); await page.fill('#dm_hall', '85'); await page.click('[data-dsave]');
  await expect(page.locator('#dsheet')).toHaveCount(0);
  const after = await page.locator('[data-hmapcard] svg.cad').innerHTML();
  expect(after).not.toEqual(before);
  await expect(page.locator('.hmh span').first()).toContainText('已填 2／4 項');
  await page.click('[data-a=dimOpen]'); await page.fill('#dm_hall', '10'); await page.click('[data-dsave]');
  await expect(page.locator('#dsheet .err')).toContainText('走道寬要在');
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
