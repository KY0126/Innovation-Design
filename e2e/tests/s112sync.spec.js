const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S112 已同步提示與「加到另一台裝置」（12/18 K.Y.「照這樣改」；手機小標改放內容最上面一行，不蓋字）
// 自動化測試時 sync.js 不連雲端，這裡用 JJJ_S112_FORCE 顯示畫面、用假的 pairCreate／pairJoin
test.use({ viewport: { width: 390, height: 844 } }); // 手機畫面（企業平台那項另外設寬度）
const sy = (page, d) => page.evaluate(d => dispatchEvent(new CustomEvent('jjj-sync', { detail: d })), d);
async function app(page, force) {
  const errs = await fresh(page);
  if (force) await page.addInitScript(() => { window.JJJ_S112_FORCE = true; });
  await page.goto('/jiujujia/app.html'); await page.locator('[data-a="demoSheet"]').first().waitFor({ state: 'attached' });
  await page.evaluate(async () => { const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' }; await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'chen@example.com', password: 'demo1234' }) }); });
  await page.goto('/jiujujia/app.html'); await page.waitForSelector('.hban');
  await page.evaluate(() => { JJJ.S.stack.push('hset'); JJJ.render(); });
  await expect(page.locator('.top h1')).toHaveText('家人與設定');
  return errs;
}

test('沒啟用同步（測試、實用版）時不顯示任何同步畫面', async ({ page }) => {
  const errs = await app(page, false);
  await expect(page.locator('.sybar, .pairc')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('已同步小標三種狀態、不壓頁首；別台更新跳提示；顯示 6 碼配對碼', async ({ page }) => {
  const errs = await app(page, true);
  await sy(page, { state: 'ok', ver: 3 });
  const b = page.locator('.sybar [data-syb]');
  await expect(b).toHaveText('已同步');
  const top = await page.locator('.top:visible').last().boundingBox(), bb = await b.boundingBox();
  expect(bb.y).toBeGreaterThanOrEqual(top.y + top.height); // 在頁首下面，不壓頁首
  await sy(page, { state: 'ing', ver: 3 }); await expect(b).toHaveText('同步中');
  await sy(page, { state: 'ng', ver: 3 }); await expect(b).toHaveText('沒同步・重試');
  await sy(page, { state: 'ok', ver: 4, who: '店員王小明', dev: '電腦', what: ['/api/quote/1'], mine: false });
  await expect(page.locator('.sytoast')).toContainText('店員王小明（電腦）剛更新了報價');
  await page.evaluate(() => { JJJSYNC.pairCreate = async () => ({ code: '482915' }); });
  await page.click('[data-sypair="new"]');
  await expect(page.locator('.pcode')).toHaveText('482 915');
  expect(errs).toEqual([]);
});

test('登入頁展示用：輸入配對碼，錯碼有提示', async ({ page }) => {
  const errs = await fresh(page); await page.addInitScript(() => { window.JJJ_S112_FORCE = true; });
  await page.goto('/jiujujia/app.html');
  await page.locator('[data-a="demoSheet"]').first().click();
  const c = page.locator('#pairJoin'); await expect(c).toBeVisible();
  await page.evaluate(() => { JJJSYNC.pairJoin = async code => { if (code !== '482915') { const e = new Error('code'); e.code = 'code'; throw e; } return { ver: 3 }; }; });
  await c.locator('input').fill('12'); await c.locator('[data-sypair="join"]').click();
  await expect(c.locator('.err')).toHaveText('請輸入 6 位數字');
  await c.locator('input').fill('111111'); await c.locator('[data-sypair="join"]').click();
  await expect(c.locator('.err')).toContainText('配對碼不對');
  await c.locator('input').fill('482 915'); await c.locator('[data-sypair="join"]').click();
  await expect(c).toContainText('已接上同一份示範資料');
  expect(errs).toEqual([]);
});

test('企業平台：標題旁「即時資料」換成「已同步」', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errs = await fresh(page); await page.addInitScript(() => { window.JJJ_S112_FORCE = true; });
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await sy(page, { state: 'ok', ver: 3 });
  await expect(page.locator('#syAdm [data-syb]')).toHaveText('已同步');
  await expect(page.locator('#pv')).toBeHidden();
  expect(errs).toEqual([]);
});
