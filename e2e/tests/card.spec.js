// 12/05 S13 定稿：3D 場景 → 商品小卡 → AR；小卡價格與線上購物同一份；加入我家；門市 QR／LINE 固定連結
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const logout = page => page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });

test('S13 商品小卡頁（12/06 舊的長輩家 3D 看看已刪除）：價格與線上購物同一份；更換空間後加入我家，存進資料庫；3D 商品頁與 AR', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  expect(await page.evaluate(() => typeof window.JJJ.V.s3d)).toBe('undefined');
  const openCard = sku => page.evaluate(async sku => { const J = window.JJJ; const c = J.S.c9 || (J.S.c9 = {}); c.sku = sku; c.store = null; c.space = null; J.S.stack = ['home', 'pc']; await J.LOAD.pc(); J.render(); }, sku);
  await openCard('mat'); await page.waitForTimeout(800);
  const price = await page.evaluate(() => window.JJJSHOP.BY.mat.price);
  await expect(page.locator('#view')).toContainText('$' + price.toLocaleString());
  await openCard('light'); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('$339');
  await page.click('[data-c9="pick"]'); await page.click('[data-c9s="臥室"]');
  await expect(page.locator('.c9to')).toContainText('臥室');
  await page.click('#view [data-c9="save"]'); await page.waitForTimeout(800);
  await expect(page.locator('#view [data-c9="save"]')).toHaveText('已加入我家');
  const picks = await page.evaluate(async () => (await window.JJJ.api('/home/picks')).picks);
  expect(picks.some(p => p.sku === 'light' && p.space === '臥室')).toBe(true);
  // 3D 商品頁與 AR
  await page.click('#view [data-c9go="p3d"] >> nth=0'); await page.waitForSelector('[data-c93d][data-ready="1"]', { timeout: 15000 });
  // 12/07 S21：3D 換成 GLB 模型；電腦上按 AR 走鏡頭版（iPhone 快速查看、Android 實境檢視要實機測）
  await expect(page.locator('[data-c93d][data-glb="1"]')).toHaveCount(1, { timeout: 15000 });
  await expect(page.locator('.c9nt').last()).toContainText('鏡頭版');
  await page.click('[data-c9="arnative"]'); await page.waitForTimeout(600);
  await expect(page.locator('.c9ar .pill')).toHaveText('照比例示意');
  await expect(page.locator('[data-c9="arsave"]')).toBeDisabled();
  const box = await page.locator('#c9ar').boundingBox(); await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.55); await page.waitForTimeout(300);
  await expect(page.locator('#c9obj')).toBeVisible();
  await expect(page.locator('[data-c9="arsave"]')).toBeEnabled();
  expect(errs).toEqual([]);
});

test('S13 門市 QR／LINE 固定連結：未登入先登入，登入後回到同一張小卡；線上購物商品頁有「在長輩家擺擺看」入口', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html#p=light&s=mz'); await page.waitForTimeout(1200);
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(3000);
  await expect(page.locator('#view')).toContainText('你在高雄民族店');
  await expect(page.locator('#view')).toContainText('$339');
  await expect(page.locator('[data-c9line="light|mz"]')).toHaveText('用 LINE 傳送');
  await page.evaluate(() => { const J = window.JJJ; J.S.esp = 'light'; J.S.stack = ['home', 'esprod']; J.render(); }); await page.waitForTimeout(800);
  // 12/06 S15：三顆入口收成「在長輩家擺擺看」
  await expect(page.locator('.c9ent button')).toHaveText(['在長輩家擺擺看']);
  await page.click('[data-c9e="bb"]'); await page.waitForTimeout(1200);
  await expect(page.locator('#bb15')).toBeVisible();
  // 不是家庭帳號不能存到長輩家
  await logout(page);
  const r = await page.evaluate(async () => { const res = await fetch('/api/home/picks', { method: 'POST', headers: { 'X-JJJ': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ sku: 'light', household_id: 1, space: '走道' }) }); return res.status; });
  expect(r).toBe(401);
  expect(errs).toEqual([]);
});
