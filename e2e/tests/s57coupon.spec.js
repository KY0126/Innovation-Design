const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// S57（12/13 使用者確認 C 案）：會員中心一頁「我的折價券」，依用法分三段；用語一律「折價券」；門市報價折抵、總部看使用張數
test.use({ viewport: { width: 390, height: 844 } });
async function as(page, email, url = '/jiujujia/app.html') {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
  if (url.includes('app.html')) await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0]);
}
const go = (page, v) => page.evaluate(v => { window.JJJAPP.S.stack = ['m1']; window.JJJ.go(v); }, v);

test('我的折價券：可使用分三段（到門市出示、App 預約時自動套用、門市報價時折抵），只用「折價券」', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'chen@example.com');
  await page.evaluate(() => { window.JJJAPP.S.stack = []; window.JJJ.go('m1'); });
  await expect(page.locator('#view .qi[data-go="cpn"]')).toContainText('折價券');
  await page.click('#view .qi[data-go="cpn"]');
  await expect(page.locator('#view .top h1')).toHaveText('我的折價券');
  await expect(page.locator('[data-cpsec]')).toHaveCount(3);
  await expect(page.locator('[data-cpsec] b')).toHaveText(['到門市出示', 'App 預約時自動套用', '門市報價時折抵']);
  await expect(page.locator('[data-cpsec="store"]')).toContainText('結帳時打開這張券，店員掃碼');
  await expect(page.locator('[data-cpsec="quote"]')).toContainText('店員送報價時直接扣掉，你不用做什麼');
  await expect(page.locator('.rfcp[data-cpcode="c4"]')).toContainText('去預約');
  await expect(page.locator('.rfcp', { hasText: '推薦好友' }).first()).toContainText('報價時');
  await expect(page.locator('.k4tabs, [data-k4cf]')).toHaveCount(0); // 不用點篩選
  await expect(page.locator('#view')).not.toContainText('優惠券');
  // 票券紀錄：已使用、已過期蓋印章
  await page.click('[data-cpnt="rec"]');
  await expect(page.locator('.rfcp[data-cpcode="c5"] svg[aria-label="已使用印章"]')).toHaveCount(1);
  await expect(page.locator('.rfcp[data-cpcode="c1"] svg[aria-label="已過期印章"]')).toHaveCount(1);
  await expect(page.locator('#view')).not.toContainText('優惠券');
  // 推薦碼頁也用「折價券」
  await go(page, 'ref');
  await expect(page.locator('#view')).toContainText('我的折價券');
  await expect(page.locator('#view')).not.toContainText('優惠券');
  expect(errs).toEqual([]);
});

test('預約頁有可用的 App 自動套用折價券時顯示一行「已自動套用」', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'chen@example.com');
  await go(page, 'b4');
  await expect(page.locator('[data-cpauto]')).toHaveText(/已自動套用：揪夜安組合包折 \$100\s*−\$100/);
  expect(errs).toEqual([]);
});

test('門市報價時折抵：店員報價套用推薦好友券，合計扣掉；送出後券變已使用，總部看得到使用張數', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'chen@example.com'); await go(page, 'cpn'); await expect(page.locator('[data-cpsec="quote"]')).toBeVisible(); // 先結算推薦券
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html?view=case&hid=3&tab=5');
  const row = page.locator('[data-cpq-row]');
  await expect(row).toContainText('折價券｜揪夜安加裝包折價券');
  await expect(row).toContainText('−NT$300');
  const sub = await page.locator('tr', { hasText: '已確認小計' }).locator('td').last().innerText();
  const n = s => +s.replace(/[^\d]/g, '');
  await expect(page.locator('[data-qtotal]')).toHaveText('NT$' + (n(sub) - 300).toLocaleString());
  await page.click('[data-q="send"]');
  await expect(page.locator('.ver').first()).toContainText('NT$' + (n(sub) - 300).toLocaleString());
  await expect(page.locator('.ver').first()).toContainText('折價券｜揪夜安加裝包折價券 −NT$300');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.evaluate(() => window.JJJA.go('ref')); await page.waitForTimeout(600);
  await expect(page.locator('[data-cpusage]')).toContainText('門市報價時折抵');
  await expect(page.locator('[data-cpusage] tr', { hasText: '門市報價時折抵' })).toContainText('1 張');
  await as(page, 'chen@example.com'); await go(page, 'cpn');
  await page.click('[data-cpnt="rec"]');
  await expect(page.locator('.rfcp.used', { hasText: '報價折抵' })).toHaveCount(1);
  expect(errs).toEqual([]);
});
