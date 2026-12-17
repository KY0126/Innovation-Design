// 12/05 S10、S11 與活動階段（使用者 16:59「照這樣改」）
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function loginApp(page, email) {
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
}

test('S11 預設試點期：全部服務是照片卡，陸續開放的保留照片和文字、蓋半透明遮罩；評審預覽打開後全部開放', async ({ page }) => {
  const errs = await fresh(page);
  await loginApp(page, 'chen@example.com');
  expect(await page.evaluate(() => window.JJJPHASE())).toBe(0);
  await page.evaluate(() => window.JJJ.go('x0')); await page.waitForTimeout(800);
  const cards = page.locator('#view .svc.svp');
  // 12/07 S26：五個場域方案（乾淨照片、不蓋遮罩）＋加值功能 2＋家電 3＋寵物 1＋新婚與新家 3
  expect(await cards.count()).toBe(14);
  expect(await page.locator('#view .svc.svp .im').count()).toBe(14);
  expect(await page.locator('#view .svc.svp.plc').count()).toBe(5);
  expect(await page.locator('#view .svc.svp.plc.xp').count()).toBe(0);
  await expect(page.locator('#view .svc.svp.plc', { hasText: '揪夜安' })).toContainText('試點開放');
  const all = page.locator('#view .svc.svp.plc', { hasText: '揪全家' });
  await expect(all).not.toHaveClass(/xp/); await expect(all).toHaveClass(/dv/); await expect(all).not.toContainText('擴展期'); // S58：揪全家也放在陸續開放，不再寫擴展期標籤
  // 延伸期功能照舊蓋同一套遮罩
  await expect(page.locator('#view .svc.svp', { hasText: '寵物模式' })).toHaveClass(/xp/);
  await expect(page.locator('#view .svc.svp', { hasText: '育兒模式' })).toHaveClass(/xp/);
  await expect(all.locator('.xpl')).toHaveCount(0);
  await expect(page.locator('#view .svc.svp', { hasText: '校園大使短影音' })).not.toHaveClass(/xp/);
  // S58 第 5 版：不蓋遮罩，改成灰階 45%
  const dv = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.svc.svp:not(.plc).xp.dv')); return [c.filter, c.opacity]; });
  expect(dv).toEqual(['grayscale(1)', '0.45']);
  await expect(page.locator('#view .sec4').filter({ hasText: /^陸續開放（\d+）$/ }).first()).toBeVisible();
  await expect(page.locator('#view')).not.toContainText('功能擴展中');
  await page.locator('[data-xprev]').click(); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJPHASE())).toBe(2);
  expect(await page.locator('#view .xp').count()).toBe(0);
  await page.locator('[data-xprev]').click(); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJPHASE())).toBe(0);
  expect(errs).toEqual([]);
});

test('S11 登記優先通知：服務頁首是照片＋標籤，登記後出現在會員中心「我登記的通知」，可取消', async ({ page }) => {
  const errs = await fresh(page);
  await loginApp(page, 'chen@example.com');
  await page.evaluate(() => window.JJJ.go('x26')); await page.waitForTimeout(800);
  await expect(page.locator('.s2hd.dv')).toHaveCount(1); await expect(page.locator('.s2hd .s2pill')).toHaveCount(0); await expect(page.locator('#view .sec4', { hasText: '陸續開放' })).toBeVisible();
  await expect(page.locator('#view')).not.toContainText('和分開訂購比較'); // 12/17 S96：陸續開放不寫價格
  await expect(page.locator('#view')).toContainText('揪全家｜陸續開放');
  await page.locator('[data-ntf="x26"]').click(); await page.waitForTimeout(500);
  await expect(page.locator('[data-ntf="x26"]')).toHaveText('已登記，開放時通知你');
  await page.evaluate(() => window.JJJ.go('mynt')); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('揪全家');
  await page.locator('[data-ntoff="x26"]').click(); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText('目前沒有登記');
  expect(errs).toEqual([]);
});

test('S10 示範帳號：小安（家人成員＋校園大使）取代林同學；門市主管、總部一列連到企業管理端', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await page.waitForTimeout(1200);
  const sheet = page.locator('.demo-sheet');
  await expect(sheet).toContainText('小安');
  await expect(sheet).not.toContainText('林同學');
  // 12/06 S19：林店長、張經理拆成兩列，點了開企業平台
  await expect(sheet.locator('[data-demo="store.mgr@example.com"]')).toContainText('企業平台');
  await expect(sheet.locator('[data-demo="manager@example.com"]')).toContainText('企業平台');
  await tapDemo(page, '[data-demo="amb@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.stack && window.JJJ.S.stack[0] === 'm0');
  await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('你是林媽媽家的家人成員');
  await expect(page.locator('#view')).toContainText('請找管理者陳小姐');
  await page.locator('[data-mamb]').first().click(); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('小安｜校園大使');
  await page.evaluate(() => window.JJJ.go('uacct')); await page.waitForTimeout(500);
  await page.locator('[data-mfam]').click(); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('你是林媽媽家的家人成員');
  expect(errs).toEqual([]);
});

test('S10-3 企業管理端登入（第 5 版）：左邊三種情境輪播、可暫停；右邊表單與有頭像的示範帳號', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html'); await page.waitForTimeout(1200);
  expect(await page.locator('#gHero .g-sl').count()).toBe(3);
  await page.locator('[data-gs="2"]').click();
  await expect(page.locator('#gCapD')).toContainText('關懷追蹤');
  await page.locator('#gPause').click();
  await expect(page.locator('#gPause')).toHaveText('繼續輪播');
  const rows = page.locator('.g-demo .lst button[data-demo]');
  expect(await rows.count()).toBe(4); // 12/06 S19：與 App 同步，加吳師傅；家庭一列、王主任一列另計
  expect(await page.locator('.g-demo .lst button[data-demo] img').count()).toBe(4);
  await expect(page.locator('.g-demo')).toContainText('林店長');
  expect(errs).toEqual([]);
});

test('活動階段：校園大使短影音試點開放，試點只有夜間動線兩個主題', async ({ page }) => {
  const errs = await fresh(page);
  await loginApp(page, 'amb@example.com');
  await page.evaluate(() => window.JJJ.go('u3')); await page.waitForTimeout(800);
  // 12/05 S14 定稿：大使進拍攝模板（amb8.js），試點只有兩個夜間動線主題
  await expect(page.locator('#view')).toContainText('試點主題');
  expect(await page.locator('[data-a8top]').count()).toBe(2);
  await expect(page.locator('#view')).not.toContainText('節氣共煮花絮');
  expect(errs).toEqual([]);
});
