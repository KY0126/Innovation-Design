const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// K10（11/30 確認）：手機註冊 4 步、忘記密碼 3 步、先逛逛、快速登入
const STRONG = 'Jiu2026home!';

test('登入頁：保留 LINE／Facebook／Google，最下方有「先逛逛」，忘記密碼開三步頁', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await expect(page.locator('[data-a=lgSso]')).toHaveCount(3);
  await expect(page.locator('[data-a=guest]')).toHaveText('先逛逛');
  await page.click('#view [data-go=fgpw]');
  await expect(page.locator('.rstp li')).toHaveCount(3);
  await page.fill('#fgPhone', '0912000001'); await page.click('[data-a=fgNext0]');
  await page.fill('#fgOtp', '123456'); await page.click('[data-a=fgNext1]');
  await page.fill('#fgPw', 'abc'); await expect(page.locator('#pwr .ok')).toHaveCount(1);
  await page.fill('#fgPw', STRONG); await expect(page.locator('#pwr .ok')).toHaveCount(5);
  await page.click('[data-a=fgDone]'); await expect(page.locator('#loginForm')).toBeVisible();
  expect(errs).toEqual([]);
});

test('手機註冊四步：驗證 → 密碼（五條規則、防詐卡）→ 基本資料 → 綁定 LINE → 建立家庭', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.click('#view [data-go=register]');
  await expect(page.locator('.rstp li')).toHaveText(['1身份驗證', '2設定密碼', '3基本資料', '4綁定 LINE']);
  await page.fill('#rgPhone', '0987654321'); await page.click('[data-a=rgSend]');
  await page.fill('#rgOtp', '123456'); await page.click('[data-a=rgNext0]');
  await expect(page.locator('.rstp li.on')).toContainText('設定密碼');
  await expect(page.locator('.fraud img')).toBeVisible();
  await page.fill('#rgPw', 'Jiu2026home');
  await expect(page.locator('#pwr span')).toHaveCount(5); await expect(page.locator('#pwr .ok')).toHaveCount(4);
  await expect(page.locator('#rgPwHint')).toContainText('特殊符號');
  await page.fill('#rgPw', STRONG); await page.check('#rgAgree');
  await page.click('[data-a=rgNext1]');
  await expect(page.locator('.rstp li.on')).toContainText('基本資料');
  await page.fill('#rgName', '測試小姐'); await page.click('[data-a=rgSrc][data-v=門市]');
  await page.click('[data-a=rgCreate]');
  await expect(page.locator('.tk .tn')).toContainText('LINE 綁定禮');
  await page.click('[data-a=rgSkip]');
  await page.fill('#rgElder', '測試媽媽'); await page.click('[data-a=rgElder]');
  await expect(page.locator('#view')).not.toContainText('註冊會員');
  // 用手機號碼與新密碼重新登入
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  expect(errs).toEqual([]);
});

test('已是會員的手機號碼：不重建帳號，設定密碼後直接到第 4 步', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.click('#view [data-go=register]');
  await page.fill('#rgPhone', '0912000001'); await page.click('[data-a=rgSend]');
  await page.fill('#rgOtp', '123456'); await page.click('[data-a=rgNext0]');
  await expect(page.locator('.rgmem .tag')).toHaveText('已是會員');
  await page.click('[data-a=rgMemberGo]');
  await page.fill('#rgPw', STRONG); await page.check('#rgAgree'); await page.click('[data-a=rgNext1]');
  await expect(page.locator('.rstp li.on')).toContainText('綁定 LINE');
  expect(errs).toEqual([]);
});

test('先逛逛：免登入看首頁，點會員中心跳出登入卡，可繼續逛逛', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.click('[data-a=guest]');
  await expect(page.locator('#loginForm')).toHaveCount(0);
  await page.click('#view [data-nav=m1]');
  await expect(page.locator('#gsheet')).toBeVisible();
  await page.click('#gsheet [data-g=close]');
  await expect(page.locator('#gsheet')).toHaveCount(0);
  expect(errs).toEqual([]);
});
