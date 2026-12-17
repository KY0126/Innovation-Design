const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 12/02 公版統一（S20）：用到房子圖的頁面都改用長輩家公版（內部 id A）；陸續開放的公版不再出現在可選處
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const show = (page, stack) => page.evaluate(st => { const A = window.JJJAPP; A.S.stack = st; A.render(); }, stack);

test('安裝前後對比、方案圖面、全家場域方案都用長輩家公版圖（12/06 起對比圖改用擺擺看公版 A 效果圖），舊陳家圖不再出現', async ({ page }) => {
  const errs = await login(page, '0912000002');
  for (const st of [['home', 'b3'], ['home', 'optA'], ['home', 'optA', 'optC'], ['home', 'pl']]) {
    await show(page, st); await page.waitForTimeout(300);
    await expect(page.locator('#view img[src="home/tpl/A_plan.jpg"], #view img[src^="home/s15/A"]').first()).toBeAttached();
    for (const s of await page.locator('#view .cmpw > img').evaluateAll(a => a.map(i => i.getAttribute('src')))) expect(s).toMatch(/^home\/s15\/A\d\.jpg$|^ar\//);
    await expect(page.locator('#view img[src="home/plan.jpg"]')).toHaveCount(0);
  }
  await page.evaluate(() => window.JJJ.go('x24')); await page.waitForTimeout(300);
  await expect(page.locator('.zmap img[src="home/tpl/A_plan.jpg"]')).toHaveCount(1);
  const ok = await page.locator('img[src="home/tpl/A_plan.jpg"]').first().evaluate(i => i.complete && i.naturalWidth === 960);
  expect(ok).toBe(true);
  expect(errs).toEqual([]);
});

test('投影：公版座標落在長輩家公版圖的範圍內，臥室在浴室左邊、走道在兩者下方', async ({ page }) => {
  await login(page, '0912000002');
  const r = await page.evaluate(() => { const J = window.JJJ, V = J.HPV, f = J.HPJ.FT, bed = J.hpp(2, f, 1.75), bath = J.hpp(5.1, f, 1.75), hall = J.hpp(4.5, f, 4.05);
    const inV = p => p[0] > V[0] && p[0] < V[0] + V[2] && p[1] > V[1] && p[1] < V[1] + V[3];
    return { V, ok: [bed, bath, hall].every(inV), bedLeft: bed[0] < bath[0], hallBelow: hall[1] > bed[1] && hall[1] > bath[1] }; });
  expect(r.V).toEqual([120, 40, 960, 800]);
  expect(r.ok && r.bedLeft && r.hallBelow).toBe(true);
});

test('我的收藏「其他公版系列」只列陸續開放的 5 款，編號依排序', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await show(page, ['home', 'zcol']); await page.waitForTimeout(300);
  expect(await page.locator('.k4oth img').evaluateAll(a => a.map(i => i.alt))).toEqual(['公版 B', '公版 C', '公版 D', '公版 E', '公版 G']);
  expect(errs).toEqual([]);
});

test('AR 放現場「怎麼量」用長輩家公版臥室', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.click('nav.nav [data-nav="cart"]');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.esp = 'ac_hi36'; A.S.stack.push('esprod'); A.render(); });
  await page.click('.prow [data-es="ar"]'); await page.click('[data-ea="man"]');
  await page.click('[data-ea="how"][data-k="room"]');
  await expect(page.locator('#eaHow .gi img')).toHaveAttribute('src', 'home/tpl/A_bed.jpg');
  expect(errs).toEqual([]);
});

test('門市店員電腦版：空間與成果用長輩家公版 2D 圖、改善方案標記圖用 3D 圖', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/consultant.html?view=case&hid=3&tab=2');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForTimeout(2000);
  await expect(page.locator('img[src="home/tpl/A_2d.png"]')).toHaveCount(1);
  await page.goto('/jiujujia/consultant.html?view=case&hid=3&tab=3'); await page.waitForTimeout(1500);
  await expect(page.locator('img[src="home/tpl/A_plan.jpg"]')).toHaveCount(1);
  expect(errs).toEqual([]);
});
