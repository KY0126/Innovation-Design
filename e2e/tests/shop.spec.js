const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 線上購物重做（12/02 定稿「示意_線上購物重做_定稿」）：首頁、分類坪數篩選、商品頁 3D／AR／放進我家看看、AR 擺完、
// 揪夜安方案專區（預設收合、長輩家公版情境、組合優惠 2 件 95 折／3～4 件 9 折／5 件 85 折）、訪客購物車、安裝時段、新的下單 API
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const J = (page, p) => page.evaluate(async (u) => (await fetch('/api' + u, { headers: { 'X-JJJ': '1' } })).json(), p);

test('組合優惠計算：2 件 95 折、3～4 件 9 折、5 件 85 折；後端用同一支重算', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  const r = await page.evaluate(() => { const S = window.JJJSHOP; return [
    S.quote([{ sku: 'light', qty: 3 }]).combo.off,
    S.quote([{ sku: 'light', qty: 3 }, { sku: 'callbell', qty: 1 }]).combo.off,
    S.quote([{ sku: 'light', qty: 3 }, { sku: 'callbell', qty: 1 }, { sku: 'strip', qty: 1 }, { sku: 'mat', qty: 1 }]),
    S.quote([{ sku: 'light', qty: 3 }, { sku: 'callbell', qty: 1 }, { sku: 'strip', qty: 1 }, { sku: 'mat', qty: 1 }, { sku: 'rail', qty: 1 }]).combo.off,
    S.quote([{ sku: 'ac_hi28', qty: 1 }]).inst]; });
  expect(r[0]).toBe(0);
  expect(r[1]).toBe(102); // (1791+249)×5%（12/17 床邊大按鍵開關改 KINYO 床邊呼叫鈴 $249）
  expect(r[2].combo.off).toBe(417); expect(r[2].total).toBe(3752); // 12/13 官網價（夜燈 597、WiZ 燈帶 1,990）
  expect(r[3]).toBe(850);
  expect(r[4]).toBe(true);
  expect(errs).toEqual([]);
});

test('訪客也能逛線上購物、放購物車；去結帳才要登入', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.click('[data-a=guest]');
  await page.click('nav.nav [data-nav="cart"]');
  await expect(page.locator('.esbn')).toContainText('年終家電回饋');
  // 12/18 S105：橫幅開揪夜安頁的「選組合」；商品清單先收合，點開才看商品頁
  await page.click('.esyb');
  await expect(page.locator('#view [data-x35t="1"]')).toHaveClass(/on/);
  await page.click('#view [data-s59f="fold_inc"]');
  await page.locator('#view [data-s59go="light"]').first().click();
  await expect(page.locator('.espt')).toHaveText('揪夜安方案商品');
  await expect(page.locator('#view .esgo')).toContainText('這件在揪夜安組合裡');
  await expect(page.locator('#esZone')).toHaveCount(0);
  await page.click('.esab [data-esadd="light"]');
  await page.click('[data-es="cart"]');
  await expect(page.locator('.esgst')).toContainText('還沒登入也可以先放購物車');
  await page.click('[data-esnext="1"]');
  await expect(page.locator('#gsheet')).toContainText('登入後就能結帳');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_ecart')).length)).toBe(1);
  expect(errs).toEqual([]);
});

test('冷氣：分類坪數篩選 → 商品頁適配判斷「偏大一級」→ AR 放現場、存到我家', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.click('nav.nav [data-nav="cart"]');
  await page.click('[data-escat="ac"] >> nth=0');
  await expect(page.locator('[data-esf="size|4～5 坪"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.esgc')).toHaveCount(4);
  await page.click('[data-esf="size|5～6 坪"]');
  await expect(page.locator('.esgc')).toHaveCount(3);
  await page.click('.esgc[data-esp="ac_hi36"]');
  await expect(page.locator('.espr b')).toHaveText('NT$31,017');
  await page.click('[data-es="fit"]');
  await expect(page.locator('#esFit')).toContainText('偏大一級');
  await expect(page.locator('#esFit')).toContainText('便宜 NT$1,327');
  await page.click('.prow [data-es="ar"]');
  // 12/02 AR 放現場真實版：先選方式（開相機 AR／拍照擺放／手動輸入），詳細流程見 shopar.spec.js
  await expect(page.locator('.s54sec')).toContainText('機身 82×30×24 cm');
  await page.click('[data-ea="man"]');
  await page.fill('[data-eam="wall"]', '320'); await page.fill('[data-eam="ceil"]', '260');
  await page.click('[data-ea="res"]');
  await page.click('[data-ea="save"]');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_es_home')))).toEqual(['ac_hi36']);
  expect(errs).toEqual([]);
});

test('揪夜安頁選組合：林媽媽家平面圖（原方案專區）與評估建議；購物車 4 件 9 折 → 提示再加扶手 85 折 → 下單、折扣與家電檔案', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.click('nav.nav [data-nav="cart"]');
  await expect(page.locator('.esyb')).toContainText('揪夜安｜臥室到浴室');
  expect(await page.locator('.esyb img').getAttribute('src')).toBe('home/tpl/A_3d.jpg');
  await page.click('.esyb');
  await expect(page.locator('#view .s59plan .espin')).toHaveCount(3);
  await expect(page.locator('#view .s59plan .cap')).toContainText('長輩家公版｜臥室出門經走道約 4～5 公尺');
  expect(await page.locator('#view .s59plan .scn img').getAttribute('src')).toBe('home/tpl/A_plan.jpg');
  await expect(page.locator('#view .s59c.on .s59tag')).toHaveText('評估建議');
  // 原方案專區的 4 件（感應夜燈 ×3、呼叫鈴、燈帶、止滑墊）改從購物車放入，組合優惠一樣在購物車算
  await page.evaluate(() => { localStorage.setItem('jjj_ecart', JSON.stringify([{ sku: 'light', qty: 3 }, { sku: 'callbell', qty: 1 }, { sku: 'strip', qty: 1 }, { sku: 'mat', qty: 1 }].map(x => Object.assign(x, { src: '線上購物' })))); const J = window.JJJAPP; J.S.esc = { step: 0 }; J.S.stack = ['home', 'eshop', 'escart']; J.render(); });
  await page.waitForTimeout(500);
  // 加一台冷氣（要安裝時段）
  await expect(page.locator('#esCombo')).toContainText('4 件 9 折');
  await expect(page.locator('#esCombo .up')).toContainText('再省 $433');
  await expect(page.locator('.essum .dc')).toContainText('－NT$417');
  await page.evaluate(() => { const L = JSON.parse(localStorage.getItem('jjj_ecart')); L.push({ sku: 'ac_hi28', qty: 1 }); localStorage.setItem('jjj_ecart', JSON.stringify(L)); window.JJJAPP.render(); });
  await expect(page.locator('.esslot')).toBeVisible();
  await expect(page.locator('.essum .tt')).toContainText('NT$33,442');
  await page.click('[data-esnext="1"]');
  await page.fill('[data-esfm="name"]', '陳小姐'); await page.fill('[data-esfm="phone"]', '0912000002'); await page.fill('[data-esfm="address"]', '高雄市三民區建工路 1 號');
  await page.click('[data-esnext="2"]');
  await page.locator('[data-espay]').first().click();
  // 12/03 定稿確認版 4：結帳前勾選退貨與 7 天猶豫期說明
  await expect(page.locator('[data-lgshop] li')).toHaveCount(3);
  await page.click('[data-lgck="shop7"]');
  await page.click('[data-esnext="3"]');
  await expect(page.locator('#view')).toContainText('訂單已成立');
  await expect(page.locator('#view')).toContainText('已折 NT$417');
  const O = (await J(page, '/home/orders')).orders[0];
  expect(O.one_time).toBe(33442);
  expect(O.items.some(i => i.id === 'night_combo' && i.one === -417)).toBe(true);
  expect(JSON.parse(O.note).slot).toBeTruthy();
  const hh = await J(page, '/home');
  expect(hh.devices.some(d => d.name.includes('RAC-28VP'))).toBe(true);
  expect(errs).toEqual([]);
});
