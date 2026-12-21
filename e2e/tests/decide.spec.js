const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 12/05 使用者「根據建議的實作」9 題決定事項（stage2-decide）
async function as(page, email, url = '/jiujujia/app.html') {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
  if (url.includes('app.html')) await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0]);
}
const go = (page, v, base = 'm1') => page.evaluate(([v, b]) => { const A = window.JJJAPP; A.S.stack = [b]; window.JJJ.go(v); }, [v, base]);
const sql = (page, q) => page.evaluate(s => globalThis.__DBW.prepare(s).all(), q);
const sw = async (page, k) => { await page.click('#view [data-hb="sw"]'); await page.click(`.jhbg [data-hbk="${k}"]`); };

test('1 折價券效期 180 天：到期日與還剩幾天、過期進票券紀錄蓋已過期；LINE 通知有折價券快到期兩則', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'chen@example.com');
  const uid = (await sql(page, "SELECT id FROM users WHERE email='chen@example.com'"))[0].id;
  await page.evaluate(u => {
    const d = n => { const x = new Date(Date.now() - n * 864e5), p = v => String(v).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())} 10:00:00`; };
    globalThis.__DBW.prepare("INSERT INTO coupons(user_id,title,amount,source,at) VALUES(?,?,?,?,?)").run(u, '揪夜安加裝包折價券', 300, '推薦好友 林○○', d(160));
    globalThis.__DBW.prepare("INSERT INTO coupons(user_id,title,amount,source,at) VALUES(?,?,?,?,?)").run(u, '揪夜安加裝包折價券', 300, '推薦好友 張○○', d(200));
  }, uid);
  await go(page, 'cpn');
  await expect(page.locator('.rfcp[data-cpn="use"]')).toHaveCount(6); // S57：含示範券 3 張
  await expect(page.locator('.rfcp[data-cpn="use"]', { hasText: '林○○' }).locator('[data-cpnexp]')).toContainText(/還剩 (19|20|21) 天/);
  await expect(page.locator('.rfcp[data-cpn="use"]', { hasText: '周○○' }).locator('[data-cpnexp]')).toContainText(/還剩 1[78][0-9] 天/);
  await expect(page.locator('#view')).toContainText('效期發券起 180 天，到期前 30 天、7 天用 LINE 提醒');
  await page.click('[data-cpnt="rec"]');
  const ex = page.locator('.rfcp.used', { hasText: '張○○' });
  await expect(ex.locator('svg[aria-label="已過期印章"]')).toHaveCount(1);
  await go(page, 'lineo');
  await expect(page.locator('[data-lnlist]')).toContainText('折價券快到期（30 天前）');
  await expect(page.locator('[data-lnlist]')).toContainText('折價券快到期（7 天前）');
  await go(page, 'm1', 'm1'); await page.evaluate(() => { window.JJJAPP.S.stack = []; window.JJJ.go('m1'); });
  await expect(page.locator('#view .qi[data-go="cpn"] .rfn')).toHaveText('6');
  expect(errs).toEqual([]);
});

test('2 會員點數沿用全國電子點數，揪居家加碼送點；總部改加碼點數家人 App 同步', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'chen@example.com');
  await go(page, 'mpts');
  await expect(page.locator('[data-mptop]')).toContainText('揪居家沿用全國電子會員點數');
  await expect(page.locator('[data-mpbonus] .mbe')).toHaveCount(2);
  await expect(page.locator('[data-mpbonus]')).toContainText('+50 點'); await expect(page.locator('[data-mpbonus]')).toContainText('+100 點');
  await expect(page.locator('#view')).toContainText('示範值，總部可');
  await expect(page.locator('#view')).not.toContainText('[待你決定]');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.evaluate(() => window.JJJA.go('ref')); await page.waitForTimeout(600);
  await page.fill('[data-refr=bonus_assess]', '80'); await page.fill('[data-refr=days]', '90'); await page.click('[data-refsave]');
  await expect(page.locator('[data-refr=bonus_assess]')).toHaveValue('80');
  await as(page, 'chen@example.com'); await go(page, 'mpts');
  await expect(page.locator('[data-mpbonus]')).toContainText('+80 點');
  await go(page, 'cpn'); await expect(page.locator('#view')).toContainText('效期發券起 90 天');
  expect(errs).toEqual([]);
});

test('3／8 月費 $299（R7 基本方案）集中一個常數：電子發票、完整方案頁；完整方案頁有設備保固 5 年；全站沒有 [月費]／[金額] 佔位', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'li@example.com');
  expect(await page.evaluate(() => window.JJJFEE.night)).toBe(3399); // S59：組合包一次付清（夜燈組 $3,399），不收月費
  await go(page, 'einv');
  await expect(page.locator('[data-invlist]')).toContainText('$3,399');
  await expect(page.locator('[data-invlist]')).toContainText('$1,899');
  await expect(page.locator('[data-invtot]')).toHaveText('$5,298');
  await expect(page.locator('#view')).not.toContainText('[金額]');
  await page.evaluate(() => { window.JJJAPP.S.home = 'parents'; window.JJJAPP.S.stack = ['home', 'b3']; window.JJJ.go('b3full'); });
  const fee = page.locator('[data-d5fee]');
  await expect(fee).toContainText('$3,399 起'); await expect(fee).toContainText('不收月費');
  await expect(fee.locator('.d5r', { hasText: '設備保固' })).toContainText('5 年');
  await expect(fee.locator('.d5r', { hasText: '施工保固' })).toContainText('完工起 1 年');
  expect(errs).toEqual([]);
});

test('5 我家的預約：共用同一條預約，帶入我家的家電、地址與聯絡人，送出後留在我家', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'chen@example.com');
  await go(page, 'm2', 'home'); await sw(page, 'mine');
  await page.click('[data-minetop] [data-s4mt="冷氣"]');
  await expect(page.locator('.top h1')).toBeVisible();
  await expect(page.locator('#view .sel')).toContainText('我家');
  await expect(page.locator('#view')).not.toContainText('林媽媽家');
  for (let i = 0; i < 2; i++) await page.click('[data-bk="next"]');
  await page.locator('[data-s28box=bk5] .s28sl button:not([disabled])').first().click(); await page.click('[data-bk="next"]');
  await expect(page.locator('#view .sm', { hasText: '聯絡與地址' })).toContainText('陳小姐（你）');
  await expect(page.locator('#view .sm', { hasText: '聯絡與地址' })).toContainText('民族一路');
  await expect(page.locator('[data-bkck="elder"]')).toHaveCount(0);
  await page.click('[data-bkck="terms"]'); await page.click('[data-bk="submit"]');
  expect(await page.evaluate(() => window.JJJAPP.S.home)).toBe('mine');
  await go(page, 'mysvc', 'home'); await page.click('[data-h2t="care"]');
  await expect(page.locator('#view [data-homebar="mine"]')).toBeVisible();
  await expect(page.locator('#view .apSv')).toHaveCount(1);
  await expect(page.locator('#view .apSv b')).toHaveText('冷氣：冷氣清洗');
  await sw(page, 'parents');
  await expect(page.locator('#view .apSv b', { hasText: /^冷氣：冷氣清洗$/ })).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('6 居家評估紀錄：家的首頁一張卡，未送出可直接開送出面板；送出後狀態變已送出；我家沒有紀錄', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'li@example.com');
  await page.evaluate(() => { localStorage.setItem('jjj_elder_saved', '1'); window.JJJAPP.S.booked = null; window.JJJAPP.S.home = 'parents'; window.JJJAPP.S.stack = ['home']; window.JJJ.go('b3'); });
  await page.click('.d5bar [data-a="save"]');
  await expect(page.locator('[data-d5sheet="save"]')).toContainText('首頁的「居家評估紀錄」找得到');
  await page.click('[data-d5sheet="save"] .ok');
  await page.evaluate(() => { window.JJJAPP.S.stack = ['home']; window.JJJ.go('m2'); });
  const card = page.locator('[data-d5reccard="parents"]');
  await expect(card).toContainText('揪夜安｜夜間動線照明');
  await expect(card.locator('[data-d5recst]')).toHaveText('未送出');
  await card.locator('[data-d5r="send"]').click();
  await expect(page.locator('[data-d5sheet="send"]')).toBeVisible();
  await page.click('[data-d5="sendGo"]');
  await expect(page.locator('.top h1')).toHaveText('預約門市｜選時間');
  await page.evaluate(() => { window.JJJAPP.S.stack = ['home']; window.JJJ.go('m2'); });
  await expect(page.locator('[data-d5reccard="parents"] [data-d5recst]')).toHaveText('已送出');
  await expect(page.locator('[data-d5reccard="parents"] [data-d5r="send"]')).toHaveCount(0);
  await sw(page, 'mine');
  await expect(page.locator('[data-d5reccard="mine"]')).toContainText('還沒有居家評估紀錄');
  expect(errs).toEqual([]);
});

test('4 說明書：回答只給重點並標說明書頁碼，品牌官網說明書連結，沒有原文佔位', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'chen@example.com');
  await go(page, 'man'); await page.click('[data-mnq]');
  await expect(page.locator('[data-mnkp] li')).not.toHaveCount(0);
  await expect(page.locator('[data-mnpg]')).toContainText(/說明書第 \d+ 頁（示範頁碼）/);
  await expect(page.locator('#view')).toContainText('品牌官網說明書（PDF）');
  await expect(page.locator('#view')).not.toContainText('[說明書原文');
  await expect(page.locator('#view')).not.toContainText('[頁碼]');
  expect(errs).toEqual([]);
});
