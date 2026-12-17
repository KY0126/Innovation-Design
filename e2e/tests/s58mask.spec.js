// 12/14 S58 陸續開放功能遮罩第 5 版（選擇格局公版）：已開放在上、虛線、「陸續開放（N）」、灰階 45%、不重複寫擴展期開放
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function loginApp(page, email) {
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
}
const go = async (page, v) => { await page.evaluate(x => window.JJJ.go(x), v); await page.waitForTimeout(900); };

test('S58 全部服務：已開放在上、虛線、陸續開放（N）灰階 45%，項目內不再寫擴展期開放', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await loginApp(page, 'chen@example.com');
  await go(page, 'x0');
  const dv = page.locator('#view .dv');
  expect(await dv.count()).toBeGreaterThan(3);
  const st = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('#view .dv')); return [c.filter, c.opacity]; });
  expect(st).toEqual(['grayscale(1)', '0.45']);
  await expect(page.locator('#view .sec4').filter({ hasText: /^陸續開放（\d+）$/ }).first()).toBeVisible();
  expect(await page.locator('#view .hr4').count()).toBeGreaterThan(0);
  await expect(dv.locator('.xpl')).toHaveCount(0);
  const txt = await dv.allInnerTexts();
  for (const t of txt) { expect(t).not.toContain('擴展期開放'); expect(t).not.toContain('功能擴展中'); }
  // 不用刪除線
  expect(await page.evaluate(() => [...document.querySelectorAll('#view .dv, #view .dv *')].some(e => getComputedStyle(e).textDecorationLine.includes('line-through')))).toBe(false);
  expect(errs).toEqual([]);
});

test('S58 加購揪食光（x25）：單張卡片列放在陸續開放（1），點開有「開放時通知我」', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await loginApp(page, 'chen@example.com');
  await go(page, 'x25');
  await expect(page.locator('#view .sec4', { hasText: '陸續開放（1）' })).toBeVisible();
  const card = page.locator('#view .card.dv', { hasText: '加購揪食光' });
  await expect(card).toHaveCount(1);
  await expect(page.locator('#view .btn.nm')).toHaveCount(0);
  await card.click();
  const sheet = page.locator('#xpSheet');
  await expect(sheet).toContainText('陸續開放');
  await expect(sheet.getByRole('button', { name: '開放時通知我' })).toBeVisible();
  await sheet.getByRole('button', { name: '知道了' }).click();
  await expect(sheet).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('S58 本月對帳（ta5）：清單列右側狀態、本月結算金額在陸續開放（1）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await page.evaluate(() => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: 'tech@example.com', password: 'demo1234' }) }));
  await page.goto('/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1');
  await page.evaluate(() => window.JJJAPP.go('ta5')); await page.waitForTimeout(900);
  const v = page.locator('#view');
  await expect(v).toContainText('每一件');
  await expect(v).toContainText('其他 8 件');
  await expect(v.locator('.sec4', { hasText: '陸續開放（1）' })).toBeVisible();
  await expect(v.locator('.dv', { hasText: '本月結算金額' })).toContainText('NT$');
  await expect(v.getByText('已核對').first()).toBeVisible();
  expect(errs).toEqual([]);
});

test('S58 年度好物大賞：場域卡已開放在上，陸續開放（3）灰階且不寫擴展期開放', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await loginApp(page, 'chen@example.com');
  await go(page, 'award');
  await expect(page.locator('#view .s54czg .sec4')).toHaveText(['已開放（1）', '陸續開放（3）']);
  await expect(page.locator('#view .s54czoff.dv')).toHaveCount(3);
  expect((await page.locator('#view .s54czoff').allInnerTexts()).join('')).not.toContain('擴展期開放');
  expect(errs).toEqual([]);
});
