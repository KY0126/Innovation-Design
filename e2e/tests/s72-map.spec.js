// S72-3 居家安全地圖：可換角度、縮放；商品圖為主、地墊平鋪
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const AxeBuilder = (() => { try { return require('@axe-core/playwright').default || require('@axe-core/playwright').AxeBuilder; } catch (e) { return null; } })();
const OUT = process.env.S72_SHOTS || '';
const open = async page => {
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(async () => { if (!(window.JJJ.S.hh && window.JJJ.S.hh.assessment)) await window.JJJ.tourDiag(); window.JJJ.tourGo(['home', 'b3', 'optA'], 'parents'); });
  await page.waitForSelector('.cmp .cmpm'); await page.waitForTimeout(800);
};
// 截圖時把比較軸先拉到 12%，裝好以後的商品才看得到（平常預設 50%）
const shot = async (page, n) => { if (!OUT) return; const inp = page.locator('.cmp input[data-cmpr]'); await inp.fill('12'); await page.waitForTimeout(150); await page.locator('.cmp').first().screenshot({ path: OUT + '/' + n + '.png' }); await inp.fill('50'); };
const scale = page => page.evaluate(() => { const m = (getComputedStyle(document.querySelector('.cmp .cmpa svg')).transform || '').match(/matrix\(([^,]+)/); return m ? +m[1] : 1; });

test('S72 居家安全地圖：換角度、縮放、地墊平鋪、商品縮圖列、無圈圈', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await fresh(page); await open(page);
  const cmp = page.locator('.cmp').first();
  // 商品圖為主：沒有數字圈圈、地圖上沒有商品名稱標籤；地墊是平鋪的群組，不是斜放的照片
  const info1 = await page.evaluate(() => {
    const svg = document.querySelector('.cmp .cmpa svg');
    return { digits: [...svg.querySelectorAll('text')].filter(t => /^\d+$/.test(t.textContent.trim())).length,
      names: [...svg.querySelectorAll('text')].filter(t => /夜燈|燈條|地墊/.test(t.textContent)).length,
      matG: svg.querySelectorAll('g[data-mat]').length, matImg: [...svg.querySelectorAll('image')].filter(i => /cut_mat/.test(i.getAttribute('href'))).length,
      lights: [...svg.querySelectorAll('image')].filter(i => /cut_(light|strip)/.test(i.getAttribute('href'))).length,
      matBeforeLights: (() => { const g = [...svg.querySelectorAll('g[data-pin]')]; const mi = g.findIndex(x => x.querySelector('[data-mat]')), li = g.findIndex(x => x.querySelector('image')); return mi >= 0 && mi < li; })() };
  });
  expect(info1.digits).toBe(0); expect(info1.names).toBe(0); expect(info1.matG).toBe(1); expect(info1.matImg).toBe(0); expect(info1.lights).toBeGreaterThan(1); expect(info1.matBeforeLights).toBe(true);
  // 底下一行：商品縮圖＋名稱
  await expect(cmp.locator('.cmpleg')).toContainText('感應夜燈'); await expect(cmp.locator('.cmpleg')).toContainText('感應燈條'); await expect(cmp.locator('.cmpleg')).toContainText('止滑地墊');
  await expect(cmp.locator('.cmpleg img')).toHaveCount(3);
  await expect(cmp.locator('.cmpbb')).toHaveText('到擺擺看調整位置'); await expect(cmp.locator('.cmphint')).toHaveText('點商品圖看商品；位置要改，請到擺擺看');
  // 滑桿預設 50%
  expect(await cmp.locator('.cmpw').evaluate(e => e.style.getPropertyValue('--p'))).toBe('50%');
  await shot(page, 'angle1_night');
  // 按鈕大小與名稱
  for (const n of ['放大', '縮小', '換角度']) { const b = cmp.locator(`button[aria-label^="${n}"]`); await expect(b).toHaveCount(1); const bb = await b.boundingBox(); expect(bb.width).toBeGreaterThanOrEqual(44); expect(bb.height).toBeGreaterThanOrEqual(44); }
  // 換角度：圖換了、商品還在
  const img0 = await cmp.locator('.cmpw > img').getAttribute('src');
  await cmp.locator('button[aria-label^="換角度"]').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(600);
  const img1 = await page.locator('.cmp .cmpw > img').getAttribute('src'); expect(img1).not.toBe(img0);
  await expect(page.locator('.cmp .cmpa g[data-pin]')).toHaveCount(4); await expect(page.locator('.cmp .cmprot')).toContainText('○●○○');
  expect(await page.locator('.cmp .cmpw').evaluate(e => e.style.getPropertyValue('--p'))).toBe('50%');
  await shot(page, 'angle2_night');
  // 放大：縮放倍率變大，再縮小回 1
  const s0 = await scale(page); await page.locator('.cmp button[aria-label="放大"]').click(); await page.locator('.cmp button[aria-label="放大"]').click();
  const s1 = await scale(page); expect(s1).toBeGreaterThan(s0 * 1.5); await shot(page, 'zoomed_night');
  await page.locator('.cmp button[aria-label="縮小"]').click(); await page.locator('.cmp button[aria-label="縮小"]').click(); await page.locator('.cmp button[aria-label="縮小"]').click(); expect(await scale(page)).toBeCloseTo(1, 2);
  // 滾輪縮放
  const box = await page.locator('.cmp .cmpw').boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.wheel(0, -300); await page.waitForTimeout(200); expect(await scale(page)).toBeGreaterThan(1);
  await page.locator('.cmp button[aria-label="縮小"]').click({ clickCount: 1 }); for (let i = 0; i < 6; i++) await page.locator('.cmp button[aria-label="縮小"]').click();
  // 白天
  await page.locator('.cmp [data-cmpn$="|0"]').click(); await page.waitForTimeout(500); await shot(page, 'angle2_day');
  await expect(page.locator('.cmp .cmpa g[data-pin]')).toHaveCount(4);
  await page.locator('.cmp button[aria-label^="換角度"]').click(); await page.locator('.cmp button[aria-label^="換角度"]').click(); await page.locator('.cmp button[aria-label^="換角度"]').click(); await page.waitForTimeout(400);
  await expect(page.locator('.cmp .cmprot')).toContainText('●○○○'); await shot(page, 'angle1_day');
  // 點商品圖：開商品小卡
  await page.locator('.cmp .cmpleg [data-cmpsku="light"]').click(); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJ.S.stack[window.JJJ.S.stack.length - 1])).toBe('pc');
  expect(errs.filter(e => !/favicon|net::|Failed to load resource/.test(e))).toEqual([]);
});

test('S72 點地圖上的商品圖開小卡；到擺擺看調整位置；axe 無嚴重問題', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await fresh(page); await open(page);
  await page.locator('.cmp input[data-cmpr]').fill('3'); // 把比較軸拉到最左，右邊整張都是裝好以後
  const g = page.locator('.cmp .cmpa g[data-pin][data-sku="light"]').first(); const b = await g.boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJ.S.stack[window.JJJ.S.stack.length - 1])).toBe('pc');
  await page.evaluate(() => { const J = window.JJJ; J.S.stack.pop(); J.render(); }); await page.waitForTimeout(500);
  if (AxeBuilder) { const r = await new AxeBuilder({ page }).include('.cmp').analyze(); expect(r.violations.filter(v => v.impact === 'critical')).toEqual([]); }
  await page.locator('.cmp .cmpbb').click(); await page.waitForTimeout(1500);
  await expect(page.locator('#bb15')).toBeVisible();
  // 擺擺看：地墊也是平鋪的，可以拖
  await page.click('[data-bbadd="mat"]'); await page.waitForTimeout(500);
  expect(await page.locator('#bb15 g[data-mat]').count()).toBeGreaterThan(0); expect(await page.locator('#bb15 [data-pin] image[href*="cut_mat"]').count()).toBe(0);
  if (OUT) { await page.click('[data-bbs="done"]'); await page.waitForTimeout(3000); await page.locator('#bb15 [data-bb="map"]').screenshot({ path: OUT + '/bb_flat_mat.png' }); }
  expect(errs.filter(e => !/favicon|net::|Failed to load resource/.test(e))).toEqual([]);
});
