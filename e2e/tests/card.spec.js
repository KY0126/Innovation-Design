// 12/05 S13 定稿：3D 場景 → 商品小卡 → AR；小卡價格與線上購物同一份；加入我家；門市 QR／LINE 固定連結
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const logout = page => page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });

test('S13 長輩家 3D：點紅點開小卡，價格與線上購物同一份；更換空間後加入我家，存進資料庫', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(async () => { const J = window.JJJ; J.S.stack = ['home', 's3d']; await J.LOAD.s3d(); J.render(); }); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText('3D 看看');
  expect(await page.locator('.c9pin').count()).toBe(5);
  await page.click('[data-c9t="浴室"]'); await page.click('.c9pin:not(.dim)[data-c9open="mat"]'); await page.waitForTimeout(800);
  const price = await page.evaluate(() => window.JJJSHOP.BY.mat.price);
  await expect(page.locator('.c9sheet')).toContainText('$' + price.toLocaleString());
  await page.locator('.c9bg').dispatchEvent('click');
  await page.click('[data-c9t="走道"]'); await page.click('.c9pin:not(.dim)[data-c9open="light"]'); await page.waitForTimeout(800);
  await expect(page.locator('.c9sheet')).toContainText('$390');
  await expect(page.locator('.c9sheet')).toContainText('建議 3 顆');
  await page.click('[data-c9="pick"]'); await page.click('[data-c9s="臥室"]');
  await expect(page.locator('.c9to')).toContainText('臥室');
  await page.click('.c9sheet [data-c9="save"]'); await page.waitForTimeout(800);
  await expect(page.locator('.c9sheet [data-c9="save"]')).toHaveText('已加入我家');
  const picks = await page.evaluate(async () => (await window.JJJ.api('/home/picks')).picks);
  expect(picks.some(p => p.sku === 'light' && p.space === '臥室')).toBe(true);
  // 3D 商品頁與 AR
  await page.click('.c9sheet [data-c9go="p3d"]'); await page.waitForSelector('[data-c93d][data-ready="1"]', { timeout: 15000 });
  await page.click('[data-c9go="par"]'); await page.waitForTimeout(600);
  await expect(page.locator('[data-c9="arsave"]')).toBeDisabled();
  const box = await page.locator('#c9ar').boundingBox(); await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.55); await page.waitForTimeout(300);
  await expect(page.locator('#c9obj')).toBeVisible();
  await expect(page.locator('[data-c9="arsave"]')).toBeEnabled();
  expect(errs).toEqual([]);
});

test('S13 門市 QR／LINE 固定連結：未登入先登入，登入後回到同一張小卡；線上購物商品頁有 3D 與 AR 入口', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html#p=light&s=mz'); await page.waitForTimeout(1200);
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(3000);
  await expect(page.locator('#view')).toContainText('你在高雄民族店');
  await expect(page.locator('#view')).toContainText('$390');
  await expect(page.locator('[data-c9line="light|mz"]')).toHaveText('用 LINE 傳送');
  await page.evaluate(() => { const J = window.JJJ; J.S.esp = 'light'; J.S.stack = ['home', 'esprod']; J.render(); }); await page.waitForTimeout(800);
  await expect(page.locator('.c9ent button')).toHaveText(['3D 看看', '在我家看看（AR）', '放在長輩家 3D']);
  await page.click('[data-c9e="s3d"]'); await page.waitForTimeout(1000);
  await expect(page.locator('.c9sheet')).toContainText('感應夜燈');
  // 不是家庭帳號不能存到長輩家
  await logout(page);
  const r = await page.evaluate(async () => { const res = await fetch('/api/home/picks', { method: 'POST', headers: { 'X-JJJ': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ sku: 'light', household_id: 1, space: '走道' }) }); return res.status; });
  expect(r).toBe(401);
  expect(errs).toEqual([]);
});
