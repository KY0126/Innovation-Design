const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 格局公版（12/01）：家庭依自己家的房型挑公版，再輸入尺寸
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }

test('先評估：選房型開始擺 → 篩選 → 選公版 B → 看 3D／夜間 → 用這個公版 → 輸入尺寸；主頁顯示目前公版', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  await page.click('[data-hmapcard] [data-tpl="open"]');
  await expect(page.locator('.top h1')).toHaveText('選擇格局公版');
  await expect(page.locator('.tplc')).toHaveCount(7);
  await page.click('[data-tplf="type|apt"]');
  await expect(page.locator('.tplc')).toHaveCount(2);
  await page.click('[data-tplf="rooms|3"]');
  await expect(page.locator('.tplc')).toHaveCount(1);
  await expect(page.locator('[data-tplgo]')).toBeDisabled();
  await page.click('[data-tplpick="B"]');
  await expect(page.locator('.tplbig')).toContainText('老公寓・三房兩廳（長型）');
  await page.click('[data-tplv="3d"]');
  await expect(page.locator('.tplimg')).toHaveAttribute('src', 'home/tpl/B_3d.jpg');
  await page.click('[data-tplv="night"]');
  await expect(page.locator('.tplbig')).toContainText('三盞感應小夜燈');
  const ok = await page.locator('.tplimg').evaluate(i => i.complete && i.naturalWidth > 0);
  expect(ok).toBe(true);
  await page.click('[data-tplgo]');
  await expect(page.locator('#dsheet')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('B');
  await page.click('#dsheet [data-dclose]');
  await expect(page.locator('[data-hmapcard]')).toContainText('公版：老公寓・三房兩廳（長型）（示意）');
  await expect(page.locator('[data-hmapcard] [data-tpl="open"]')).toContainText('換房型');
  await expect(page.locator('[data-hmapcard] img[src="home/tpl/B_2d.png"]')).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('公版 G 三層透天厝：透天厝篩出 F、G 兩個；G 只有 2D／3D，標示夜間圖製作中', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  await page.click('[data-hmapcard] [data-tpl="open"]');
  await page.click('[data-tplf="type|house"]');
  await expect(page.locator('.tplc')).toHaveCount(2);
  await page.click('[data-tplpick="G"]');
  await expect(page.locator('.tplbig')).toContainText('透天厝・三層（長輩臥室在二樓）');
  await expect(page.locator('.tplbig')).toContainText('夜間圖製作中');
  await expect(page.locator('[data-tplv="night"]')).toHaveCount(0);
  await page.click('[data-tplv="3d"]');
  await expect(page.locator('.tplimg')).toHaveAttribute('src', 'home/tpl/G_3d.jpg');
  for (const f of ['G_2d.png', 'G_3d.jpg', 'G_1F.jpg', 'G_2F.jpg', 'G_3F.jpg']) expect((await page.request.get('/jiujujia/home/tpl/' + f)).status(), f).toBe(200);
  expect(errs).toEqual([]);
});

test('六個公版的 2D、3D、夜間圖都載得到', async ({ page }) => {
  await fresh(page); await page.goto('/jiujujia/app.html');
  for (const id of 'ABCDEF') for (const k of ['2d', '3d', 'night']) {
    const r = await page.request.get(`/jiujujia/home/tpl/${id}_${k}.${k === '2d' ? 'png' : 'jpg'}`);
    expect(r.status(), `${id}_${k}`).toBe(200);
  }
});
