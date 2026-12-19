// 12/05 S13 定稿：3D 場景 → 商品小卡 → AR；小卡價格與線上購物同一份；加入我家；門市 QR／LINE 固定連結
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const logout = page => page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });

test('S13 商品小卡頁（12/06 舊的長輩家 3D 看看已刪除）：價格與線上購物同一份；更換空間後加入我家，存進資料庫；3D 看看開擺擺看與 AR', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  expect(await page.evaluate(() => typeof window.JJJ.V.s3d)).toBe('undefined');
  // 12/19：page.evaluate 不再等 App 裡的非同步載入（CI 上等到一半會遇到「Execution context was destroyed」）；
  // 只負責觸發，再用畫面上的商品卡確認載入完成（真的整頁重新載入時，下面的檢查一樣會失敗）
  const openCard = async sku => {
    await page.evaluate(sku => { const J = window.JJJ; const c = J.S.c9 || (J.S.c9 = {}); c.sku = sku; c.store = null; c.space = null; J.S.stack = ['home', 'pc']; J.LOAD.pc().then(() => J.render()); }, sku);
    await expect.poll(() => page.evaluate(sku => { const J = window.JJJ; return J.S.stack[J.S.stack.length - 1] === 'pc' && !!document.querySelector('#view .c9box') && (J.S.c9 || {}).sku === sku; }, sku), { timeout: 10_000 }).toBe(true);
  };
  await openCard('mat'); await page.waitForTimeout(800);
  const price = await page.evaluate(() => window.JJJSHOP.BY.mat.price);
  await expect(page.locator('#view')).toContainText('$' + price.toLocaleString());
  await openCard('light'); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('$597');
  // 12/16 S89：空間改在「存到我家」抽屜裡選
  await page.click('#view [data-c9="save"]'); await page.waitForTimeout(500);
  await page.click('#s89sheet [data-s89s="臥室"]'); await page.click('#s89sheet [data-s89="ok"]'); await page.waitForTimeout(800);
  await expect(page.locator('#view [data-c9="save"]')).toContainText('已存到我家');
  const picks = await page.evaluate(async () => (await window.JJJ.api('/home/picks')).picks);
  expect(picks.some(p => p.sku === 'light' && p.space === '臥室')).toBe(true);
  // 12/08 S40：獨立 3D 商品頁刪除；尺寸併到小卡規格，「3D 看看」改開擺擺看，商品先放在林媽媽家
  await expect(page.locator('#view .c9box')).toContainText('17 × 8.6 × 3.2 公分');
  expect(await page.evaluate(() => typeof window.JJJ.V.p3d)).toBe('undefined');
  await page.click('#view [data-c9go="bb3d"] >> nth=0'); await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.JJJ.S.stack[window.JJJ.S.stack.length - 1])).toBe('bb');
  await expect(page.locator('#view .top h1')).toContainText('林媽媽家');
  expect(await page.evaluate(() => (window.JJJ.S.bb.pins || []).some(p => p.k === 'light'))).toBe(true);
  await page.evaluate(() => { window.JJJ.S.stack.pop(); window.JJJ.render(); }); await page.waitForTimeout(500);
  // 電腦上按 AR 走鏡頭版（iPhone 快速查看、Android 實境檢視要實機測）
  await page.click('#view .c9big [data-c9="arnative"]'); await page.waitForTimeout(600);
  await expect(page.locator('.c9ar .tb-t')).toHaveText('照比例示意');
  await expect(page.locator('[data-c9="arsave"]')).toBeDisabled();
  const box = await page.locator('#c9ar').boundingBox(); await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.55); await page.waitForTimeout(300);
  await expect(page.locator('#c9obj')).toBeVisible();
  await expect(page.locator('[data-c9="arsave"]')).toBeEnabled();
  expect(errs).toEqual([]);
});

test('S13 門市 QR／LINE 固定連結：未登入先登入，登入後回到同一張小卡；線上購物商品頁五格的「放進我家」開擺擺看', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html#p=light&s=mz'); await page.waitForTimeout(1200);
  // 12/14：未登入直接看小卡；要帳號的動作先問登入，登入後回到同一張
  await expect(page.locator('#view')).toContainText('你在高雄民族店');
  await page.click('[data-c9="save"]'); await page.click('#gsheet [data-g="login"]'); await page.waitForTimeout(500);
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(3000);
  await expect(page.locator('#view')).toContainText('你在高雄民族店');
  await expect(page.locator('#view')).toContainText('$597');
  await expect(page.locator('[data-c9line="light|mz"]')).toHaveText('用 LINE 傳送');
  await page.evaluate(() => { const J = window.JJJ; J.S.esp = 'light'; J.S.stack = ['home', 'esprod']; J.render(); }); await page.waitForTimeout(800);
  // 12/18 S105：商品頁改用五格，「放進我家」就是擺擺看（原本的「在長輩家擺擺看」入口拿掉）
  await expect(page.locator('.c9ent')).toHaveCount(0);
  await expect(page.locator('#view .prow.hero .pg button')).toHaveText(['3D 看看', 'AR 放現場', '放進我家', '比較同類', '分享給家人']);
  await page.click('#view .prow [data-prowbb="light"]'); await page.waitForTimeout(1200);
  await expect(page.locator('#bb15')).toBeVisible();
  // 不是家庭帳號不能存到長輩家
  await logout(page);
  const r = await page.evaluate(async () => { const res = await fetch('/api/home/picks', { method: 'POST', headers: { 'X-JJJ': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ sku: 'light', household_id: 1, space: '走道' }) }); return res.status; });
  expect(r).toBe(401);
  expect(errs).toEqual([]);
});
