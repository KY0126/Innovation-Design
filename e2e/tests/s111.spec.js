// S111 家的尺寸收成一份（2026/12/18 使用者「照這樣改」；示意 S111 第 1～4 版）
// ① /api/home/dims：一個數字一列、記來源；目前值＝店員丈量 > AR > 拍照 > 手動，再看最新；師傅只讀、家人不能冒充店員丈量
// ② 量測結果每列標來源；沒量的用公版推估（灰字）
// ③ AR 放現場：同一個家量過，先顯示「上次量的」尺寸卡（含商品寬高深）；不在現場可直接看放不放得下
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function login(page, email) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me && window.JJJ.S.hh && window.JJJ.S.hh.household);
  await page.waitForTimeout(500);
  return errs;
}
const post = (page, items) => page.evaluate(async it => {
  const hid = window.JJJ.S.hh.household.id;
  const r = await fetch('/api/home/dims/' + hid, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ items: it }) });
  return { status: r.status, body: await r.json() };
}, items);
const cur = (page, key) => page.evaluate(async k => {
  const r = await fetch('/api/home/dims/' + window.JJJ.S.hh.household.id); const d = (await r.json()).dims || [];
  return d.find(x => x.key === k && !x.room && !x.sku) || null;
}, key);

test('S111 ① 家的尺寸：來源等級、範圍檢查、家人不能存店員丈量', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  expect((await post(page, [{ key: 'corridor_cm', value: 95, src: 'manual' }])).status).toBe(200);
  expect(await cur(page, 'corridor_cm')).toMatchObject({ value: 95, src: 'manual', by_role: '家人' });
  await post(page, [{ key: 'corridor_cm', value: 92, src: 'ar' }]);
  await post(page, [{ key: 'corridor_cm', value: 100, src: 'manual' }]); // 手動比 AR 低一級，不會蓋過 AR
  expect(await cur(page, 'corridor_cm')).toMatchObject({ value: 92, src: 'ar' });
  expect((await post(page, [{ key: 'corridor_cm', value: 90, src: 'staff' }])).status).toBe(403);
  expect((await post(page, [{ key: 'nope', value: 1, src: 'manual' }])).status).toBe(400);
  expect((await post(page, [{ key: 'threshold_cm', value: 99, src: 'manual' }])).status).toBe(400);
  // 床到浴室一律存公分（使用者 12/18 選）
  expect((await post(page, [{ key: 'bed_bath_cm', value: 450, src: 'ar' }])).status).toBe(200);
  expect(errs).toEqual([]);
});

test('S111 ② 量測結果標來源；沒量的用公版推估', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await post(page, [{ key: 'corridor_cm', value: 92, src: 'ar' }]);
  await page.evaluate(() => { window.JJJ.DIMS.clear(window.JJJ.S.hh.household.id); window.JJJ.DIMS.load(window.JJJ.S.hh.household.id); });
  await page.waitForFunction(() => window.JJJ.DIMS.cache[window.JJJ.S.hh.household.id]);
  const R = await page.evaluate(() => window.JJJ.DIMS.rows({}, {}).map(r => ({ k: r.k, shown: r.shown, src: r.src, est: r.est, tag: r.tag.replace(/<[^>]+>/g, '') })));
  expect(R.map(r => r.k)).toEqual(['corridor_cm', 'threshold_cm', 'bed_bath_cm']);
  expect(R[0]).toMatchObject({ shown: '約 92', src: 'ar', est: false });
  expect(R[0].tag).toMatch(/^AR 量｜家人｜\d+\/\d+$/);
  expect(R[1]).toMatchObject({ src: 'tpl', est: true, tag: '公版推估｜還沒量' });
  expect(R[2].shown).toMatch(/^約 \d(\.\d)?$/); // 存公分、畫面顯示公尺
  const L = await page.evaluate(() => window.JJJ.DIMS.listHTML({}, {}));
  expect(L.miss).toBe(2);
  expect(L.note).toContain('灰字是照公版先估的');
  expect(errs).toEqual([]);
});

test('S111 ③ AR 放現場：上次量的尺寸卡、商品寬高深、不開相機看放不放得下', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await page.evaluate(() => { window.JJJ.S.stack = ['home']; window.JJJ.go('esar'); });
  await expect(page.locator('#view [data-eareuse]')).toHaveCount(0); // 沒量過：照舊三種方式
  await expect(page.locator('#view .eapick [data-ea="man"]')).toBeVisible();
  await post(page, [{ key: 'wall_w_cm', value: 280, src: 'manual', room: '臥室' }, { key: 'ceil_cm', value: 260, src: 'ar', room: '臥室' }, { key: 'top_gap_cm', value: 15, src: 'ar', room: '臥室', sku: 'ac_hi36' }]);
  await page.evaluate(() => { window.JJJ.DIMS.clear(window.JJJ.S.hh.household.id); window.JJJ.S.ea = null; window.JJJ.S.esp = 'ac_hi36'; window.JJJ.render(); });
  const card = page.locator('#view [data-eareuse]');
  await expect(card).toBeVisible();
  await expect(card).toContainText('上次量的');
  await expect(card).toContainText('280 cm');
  await expect(card).toContainText('260 cm');
  await expect(card).toContainText('82 × 30 × 24 cm');
  await expect(card).toContainText('✓ 放得下');
  await expect(page.locator('#view [data-ea="xrre"]')).toContainText('開相機 AR 放放看');
  await expect(page.locator('#view .eapick [data-ea="man"]')).toBeHidden();
  await page.click('#view [data-ea="look"]');
  await expect(page.locator('#view .eares')).toContainText('牆寬 280 cm、天花板 260 cm');
  await page.click('#view [data-ea="back"]'); await page.click('#view [data-ea="back"]');
  await page.click('#view [data-ea="reno"]');
  await expect(page.locator('#view [data-eareuse]')).toHaveCount(0);
  await expect(page.locator('#view .eapick [data-ea="man"]')).toBeVisible();
  expect(errs).toEqual([]);
});

// S111-6（12/18 使用者「好」）：量過不只一個房間，上次量的卡可換房間；存到我家選的空間就是尺寸存的房間
test('S111-6 選房間：上次量的卡換房間；尺寸存到「存到我家」選的空間', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await post(page, [{ key: 'wall_w_cm', value: 280, src: 'manual', room: '臥室' }, { key: 'ceil_cm', value: 260, src: 'ar', room: '臥室' }, { key: 'wall_w_cm', value: 360, src: 'manual', room: '客廳' }, { key: 'ceil_cm', value: 280, src: 'manual', room: '客廳' }]);
  await page.evaluate(() => { window.JJJ.DIMS.clear(window.JJJ.S.hh.household.id); window.JJJ.S.ea = null; window.JJJ.S.esp = 'ac_hi36'; window.JJJ.S.stack = ['home']; window.JJJ.go('esar'); });
  const card = page.locator('#view [data-eareuse]');
  await expect(card).toContainText('臥室　上次量的');
  await expect(page.locator('#view [data-earoom]')).toHaveCount(2);
  await page.click('#view [data-earoom="客廳"]');
  await expect(card).toContainText('客廳　上次量的');
  await expect(card).toContainText('360 cm');
  await page.click('#view [data-ea="look"]');
  await expect(page.locator('#view .eares')).toContainText('牆寬 360 cm');
  await page.click('#view [data-ea="save"]');
  await expect(page.locator('#s89sheet .s89ms')).toContainText('「林媽媽家・客廳」');
  await page.click('#s89sheet [data-s89s="浴室"]');
  await expect(page.locator('#s89sheet .s89ms')).toContainText('・浴室」');
  await page.click('#s89sheet [data-s89="ok"]');
  await expect.poll(() => page.evaluate(async () => { const d = (await (await fetch('/api/home/dims/' + window.JJJ.S.hh.household.id)).json()).dims || []; const w = d.find(x => x.key === 'wall_w_cm' && x.room === '浴室'); return w ? w.value : null; })).toBe(360);
  expect(errs).toEqual([]);
});

// S111：Demo 讀床到浴室先看 home_dims（公分），沒有才用舊的公尺
test('S111 床到浴室：夜燈數量與公版判斷先讀 home_dims 的公分', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  expect(await page.evaluate(() => window.JJJ.DIMS.bedBathM({ bed_bath_m: 5 }, 999999))).toBe(5);
  await post(page, [{ key: 'bed_bath_cm', value: 620, src: 'manual' }]);
  await page.evaluate(() => window.JJJ.DIMS.clear(window.JJJ.S.hh.household.id));
  await expect.poll(() => page.evaluate(() => window.JJJ.DIMS.bedBathM({ bed_bath_m: 5 }))).toBe(6.2);
  expect(errs).toEqual([]);
});

// S111-5（12/18 使用者「好」）：門市店員端量測標來源；到府量了可填店員丈量，App 改用店員量的
test('S111-5 門市店員端：量測與問卷標來源；填店員丈量後排第一', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/consultant.html?view=case&hid=3&tab=1');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
  const P = page.locator('.panel', { hasText: '量測與問卷' }).first();
  await expect(P.locator('.ph')).toHaveText('量測與問卷');
  await expect(P.locator('tr[data-dimk] .dimtag')).toHaveCount(4);
  await page.click('[data-dimed="3"]');
  await page.fill('[data-dimin="corridor_cm"]', '88');
  await page.click('[data-dimsave="3"]');
  await expect(P.locator('tr[data-dimk="corridor_cm"]')).toContainText('88 cm');
  await expect(P.locator('tr[data-dimk="corridor_cm"] .dimtag')).toContainText('店員丈量');
  const d = await page.evaluate(async () => (await (await fetch('/api/home/dims/3')).json()).dims.find(x => x.key === 'corridor_cm'));
  expect(d.src).toBe('staff'); expect(d.value).toBe(88);
  expect(errs).toEqual([]);
});
