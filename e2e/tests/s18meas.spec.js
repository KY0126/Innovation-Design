// 12/06 S18 量測尺寸（使用者「照這樣改，數字照建議」）：刪除重複入口、手動輸入改用帳號公版平面圖（可切換立體圖）、門檻高度側面圖；預估清單區間與商品尺寸填入建議值
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const login = async page => { await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500); };

test('S18 AR 量測頁只留「先看示範怎麼量」；手動輸入用公版 A 平面圖標 A、B、C，可切換立體圖，門檻高度側面圖兩種都在', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(() => { const J = window.JJJ; J.S.armode = 'ar'; J.S.meas = {}; J.S.stack = ['home', 'ar']; J.render(); }); await page.waitForTimeout(800);
  await expect(page.locator('#arDemo')).toHaveText('先看示範怎麼量');
  await expect(page.locator('#view button', { hasText: '改用手動輸入' })).toHaveCount(0);
  await expect(page.locator('.armode button', { hasText: '手動輸入' })).toHaveCount(1); // 上方切換仍在
  await page.evaluate(() => { const J = window.JJJ; J.S.armode = 'manual'; J.S.msView = null; J.render(); }); await page.waitForTimeout(800);
  await expect(page.locator('.arlink2')).toHaveCount(0); // 「看 AR 示範（模擬）」刪除
  const plan = page.locator('.msplan svg');
  await expect(plan).toHaveAttribute('aria-label', /林媽媽家公版平面圖/);
  await expect(plan.locator('image')).toHaveAttribute('href', 'home/tpl/A_2d.png');
  for (const L of ['A', 'B', 'C']) await expect(plan.locator('text', { hasText: new RegExp('^' + L + '$') })).toHaveCount(1);
  await expect(page.locator('.msside')).toContainText('從走道地面量到門檻最高處');
  await expect(page.locator('[data-msv="plan"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('[data-msv="3d"]'); await page.waitForTimeout(400);
  await expect(page.locator('[data-msv="3d"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.msplan svg')).toHaveAttribute('aria-label', /林媽媽家公版效果圖/);
  await expect(page.locator('.msplan svg image')).toHaveAttribute('href', /home\/s15\/A\d\.jpg$/);
  await expect(page.locator('.msside')).toContainText('從走道地面量到門檻最高處');
  expect(await page.locator('[data-msv="3d"]').evaluate(b => b.offsetHeight)).toBeGreaterThanOrEqual(44); // 版面高度（電腦版外框會縮放，不看螢幕像素）
  // 量測輸入照常
  await expect(page.locator('#m_corridor_cm')).toBeVisible();
  expect(errs).toEqual([]);
});

test('S18 數字照建議：預估清單斜坡墊區間 $200～$600、最多約有數字；擺擺看扶手長 52 公分（12/20 官網壁掛款）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(() => window.JJJ.api('/home/layout/parents', { method: 'PUT', body: { pins: [{ sku: 'rail', x: 2.9, z: 0.6 }, { sku: 'mat', x: 5.0, z: 2.6 }] } }));
  await page.evaluate(() => { const J = window.JJJ; J.S.stack = ['home', 'optA']; J.render(); }); await page.waitForTimeout(800);
  for (const sp of ['hall', 'bath']) {
    await page.click(`[data-v5go="${sp}"]`); await page.waitForTimeout(400); await page.click('[data-v5ok]'); await page.waitForTimeout(400);
    await page.evaluate(() => { const J = window.JJJ; J.S.stack = ['home', 'optA']; J.render(); }); await page.waitForTimeout(300);
  }
  await page.click('[data-v5toC]'); await page.waitForTimeout(1200);
  await expect(page.locator('.v5est')).toContainText('$200～$600');
  await expect(page.locator('.v5est')).not.toContainText('區間待提供');
  await expect(page.locator('.v5bar')).toContainText(/最多約 \$[\d,]+/); // 最多約在底欄合計
  await page.evaluate(() => { const J = window.JJJ; J.S.stack = ['home']; J.S.home = 'parents'; J.openBB(); }); await page.waitForTimeout(2000);
  await page.evaluate(() => { const s = window.JJJ.BB.state(); s.sel = s.pins.find(p => p.k === 'rail').id; document.querySelector('[data-bbn="0"]').click(); }); await page.waitForTimeout(500);
  await expect(page.locator('[data-bb="sheet"]')).toContainText('長 52 公分');
  expect(errs).toEqual([]);
});
