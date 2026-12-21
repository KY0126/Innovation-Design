// 12/21 S121-2 店頭商品卡成效（使用者選「照這樣改，真實紀錄存雲端」）
// ① App：掃店頭 QR（src=shelf）記「掃描」，存到我家記「存起來」，加入購物車記「加入購物車」；只送商品、門市、動作、隨機代碼
// ② 後台：店頭商品卡列印頁分「列印／成效」，成效分「模擬上線／真實紀錄」，真實紀錄讀 rpc/shelf_stats（只回彙總）
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('App：掃店頭 QR 後的掃描、存起來、加入購物車都送到 shelf_log，只帶商品、門市、動作與隨機代碼', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  const sent = [];
  await page.route('**/rest/v1/rpc/shelf_log', r => { sent.push(JSON.parse(r.request().postData() || '{}')); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: 'true' }); });
  await page.addInitScript(() => { window.JJJSHELFX_FORCE = 1; });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/jiujujia/app.html#p=light&s=mz&src=shelf'); await page.waitForSelector('#view .c9big');
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({ p_sku: 'light', p_store: 'mz', p_ev: 'scan' });
  expect(sent[0].p_sid).toMatch(/^[a-z0-9]{12,40}$/);
  expect(Object.keys(sent[0]).sort()).toEqual(['p_ev', 'p_sid', 'p_sku', 'p_store']);
  // 沒帶 src=shelf 的一般商品連結不記
  await page.goto('/jiujujia/app.html#p=mat&s=mz'); await page.waitForTimeout(800);
  expect(sent.filter(x => x.p_sku === 'mat')).toEqual([]);
  // 登入後存到我家、加入購物車
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me, null, { timeout: 20_000 });
  const r = await page.evaluate(async () => { const J = window.JJJ, H = J.S.hh || await J.api('/home'); const hid = (H.household || {}).id;
    const a = await J.api('/home/picks', { method: 'POST', body: { sku: 'light', household_id: hid, space: '臥室', qty: 1, src: '小卡' } });
    const b = await J.api('/cart', { method: 'POST', body: { items: [{ sku: 'light', qty: 1, src: '小卡' }] } }); return !!(a && b); });
  expect(r).toBe(true);
  await expect.poll(() => sent.map(x => x.p_ev).join(',')).toBe('scan,save,cart');
  expect(new Set(sent.map(x => x.p_sid)).size).toBe(1);
  expect(errs).toEqual([]);
});

test('後台：店頭商品卡列印頁分「列印／成效」，模擬上線金額用官網價、真實紀錄讀雲端彙總', async ({ page }) => {
  const errs = await fresh(page);
  let asked = 0;
  await page.route('**/rest/v1/rpc/shelf_stats', r => { asked++; r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ days: 30, scans: 7, total: { scan: 5, save: 2, revisit: 1, cart: 1, order: 1 }, store: { mz: { scan: 5, save: 2, order: 1 } }, sku: { light: { scan: 4, save: 2, order: 1 }, mat: { scan: 1 } }, daily: {} }) }); });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.evaluate(() => window.JJJA.go('shelf')); await page.waitForTimeout(600);
  await expect(page.locator('[data-shtab="print"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.shc')).toHaveCount(5);
  await page.click('[data-shtab="perf"]');
  await expect(page.locator('[data-shperf="sim"]')).toContainText('1,284');
  const BY = await page.evaluate(() => window.JJJSHOP.BY), S = await page.evaluate(() => window.JJJSHELF.SIM);
  const money = Object.entries(S.sku).reduce((a, [k, v]) => a + v.order * BY[k].price, 0);
  await expect(page.locator('[data-shperf="sim"]')).toContainText('$' + money.toLocaleString('en-US'));
  await expect(page.locator('.shfr')).toHaveCount(5);
  await expect(page.locator('.shtb').nth(1)).toContainText('最多人存');
  expect(asked).toBe(0); // 模擬上線不打雲端
  await page.click('[data-shperfseg="real"]');
  await expect(page.locator('[data-shperf="real"]')).toContainText('$' + BY.light.price.toLocaleString('en-US'));
  await expect(page.locator('[data-shfn="save"]')).toContainText('2（40%）');
  await expect(page.locator('.shtb').first()).toContainText('高雄民族店');
  expect(asked).toBe(1);
  await page.screenshot({ path: test.info().outputPath('s121perf_admin.png'), fullPage: true });
  expect(errs).toEqual([]);
});
