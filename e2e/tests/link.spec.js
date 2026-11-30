const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 第 24 版串接（12/01 照這樣改，MD 清單 M28、M29）：
// 斷點 1 首頁線上報修可點＋紅點；2 揪夜安工作包與預約同一張單；3 門市待辦、技師今日工單看得到同一張單；
// 4 家電詳情維修紀錄、預約保養；5 會員中心線上報修清單＝服務進度；6 後關心一鍵報修
const app = (page, js, arg) => page.evaluate(js, arg);
async function as(page, who) {
  await page.evaluate(() => window.JJJ && window.JJJ.api('/auth/logout', { method: 'POST', noAuthRedirect: true }).catch(() => {}));
  await page.goto('/jiujujia/app.html'); await tapDemo(page, `[data-demo="${who}"]`); await page.waitForTimeout(1800);
}
const ORDERS = page => page.evaluate(() => (JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders || []));

test('家庭：首頁線上報修可點、會員中心只剩線上報修清單、後關心一鍵報修、家電詳情預約保養寫回紀錄', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(1800);
  // 斷點 1：線上報修格子可點，進入口並跳推廣卡；沒有新進度不亮紅點
  await expect(page.locator('#view .hg8')).toHaveCount(1);
  await expect(page.locator('#view .hg8 .hgdot')).toHaveCount(0);
  await page.click('#view .hg8'); await page.waitForTimeout(400);
  await expect(page.locator('#view .top h1')).toHaveText('報修與預約到府');
  await expect(page.locator('#rbAd')).toBeVisible();
  await page.click('#rbAd [data-rb="adClose"]');
  // 斷點 5：會員中心刪兩列，線上報修清單開服務進度
  await app(page, () => window.JJJ.go('m1')); await page.waitForTimeout(400);
  await expect(page.locator('#view [data-go="rb"]')).toHaveCount(0);
  await expect(page.locator('#view [data-go="reqs"]')).toHaveCount(0);
  await page.locator('#view [data-go="rbprog"]', { hasText: '線上報修清單' }).click(); await page.waitForTimeout(400);
  await expect(page.locator('#view .top h1')).toHaveText('服務進度');
  // 斷點 2：揪夜安安裝包在同一張服務進度裡，完工報告只有一份
  await expect(page.locator('#view')).toContainText('揪夜安安裝包');
  await page.locator('#view [data-rb="done"][data-id="PKG"]').click(); await page.waitForTimeout(400);
  await expect(page.locator('#view .top h1')).toHaveText('完工報告');
  await expect(page.locator('#view')).toContainText('全國修繕工坊');
  // 斷點 6：後關心「要處理的事」一鍵報修，直接帶入那台家電
  await app(page, () => { window.JJJ.S.home = 'parents'; window.JJJ.S.stack = ['home', 'm2']; window.JJJ.render(); }); await page.waitForTimeout(500);
  await page.locator('#view [data-rbfix]', { hasText: '一鍵報修' }).first().click(); await page.waitForTimeout(400);
  await expect(page.locator('#view .top h1')).toHaveText('家電維修');
  await expect(page.locator('#view .rbSto[aria-pressed="true"]')).toHaveCount(1);
  // 斷點 4：家電詳情有我要報修、預約保養、移機或回收舊機、維修與服務紀錄、換新提醒
  const wm = await app(page, () => window.JJJ.S.hh.devices.find(d => d.home === 'parents' && /洗衣機/.test(d.name)).id);
  await app(page, id => { window.JJJ.S.hc = id; window.JJJ.S.hcSeg = 0; window.JJJ.go('hc'); }, wm); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('維修與服務紀錄');
  await expect(page.locator('#view')).toContainText('該考慮換新了');
  await expect(page.locator('#view [data-rb="move"]')).toHaveCount(1);
  await page.locator('#view [data-sym="定期保養"]').first().click(); await page.waitForTimeout(400);
  await expect(page.locator('#view [data-rbsym="定期保養"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('#view [data-rb="fixCk"]'); await page.click('#view [data-rb="fixSubmit"]'); await page.waitForTimeout(400);
  await expect(page.locator('#view')).toContainText('洗衣機｜定期保養');
  const O = await ORDERS(page);
  expect(O[0].code).toMatch(/^RB-\d{8}-\d{3}$/);
  expect(O[0].dev).toBe(wm);
  await app(page, id => { window.JJJ.S.hc = id; window.JJJ.S.hcSeg = 0; window.JJJ.go('hc'); }, wm); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('定期保養');
  await expect(page.locator('#view')).not.toContainText('還沒有維修與服務紀錄');
  expect(errs).toEqual([]);
});

test('同一張單：家庭預約 → 門市待辦派工 → 技師出發 → 家庭首頁線上報修亮紅點，看過服務進度就消失', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(1800);
  // 家庭送出一張修繕與安裝（從地圖點浴室預約）
  await app(page, () => window.JJJ.go('m2')); await page.waitForTimeout(400);
  await page.locator('[data-hroom="bath"]').dispatchEvent('click');
  await page.click('#view .rbPop [data-rb="room"]'); await page.waitForTimeout(300);
  await page.click('#view [data-rb="next"]');
  await page.fill('#rbDesc', '浴室門口裝一支扶手');
  await page.locator('#view [data-rbdate]').first().click(); await page.locator('#view [data-rbslot]').first().click();
  await page.click('#view [data-rb="next"]');
  for (const k of ['terms', 'fee', 'priv', 'elder']) await page.click(`#view [data-rbck="${k}"] i`);
  await page.click('#view [data-rb="submit"]'); await page.waitForTimeout(400);
  const code = (await ORDERS(page))[0].code;
  await app(page, () => window.JJJ.go('home')); await page.waitForTimeout(300);
  await expect(page.locator('#view .hg8 .hgdot')).toHaveCount(0);
  // 斷點 3：門市店員的門市待辦看得到同一張單（同一個單號），派工給協力技師
  await as(page, 'advisor@example.com');
  await app(page, () => window.JJJ.go('d3')); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('報修與預約');
  await expect(page.locator('#view')).toContainText(code);
  await expect(page.locator('#view')).toContainText('李先生家');
  await page.locator(`#view [data-rbdisp]`).first().click(); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('已派工');
  // 協力技師的今日工單看得到同一張單，按出發會用 LINE 通知家人
  await as(page, 'tech@example.com');
  await app(page, () => window.JJJ.go('t1')); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('全國修繕工坊預約');
  await expect(page.locator('#view')).toContainText(code);
  await page.locator('#view [data-rbgo]').first().click(); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('已出發');
  // M29：家庭首頁線上報修亮紅點；看過服務進度就消失
  await as(page, 'li@example.com');
  await expect(page.locator('#view .hg8 .hgdot')).toHaveCount(1);
  await page.click('#view .hg8'); await page.waitForTimeout(300); await page.click('#rbAd [data-rb="adClose"]');
  await page.click('#view [data-rb="prog"]'); await page.waitForTimeout(400);
  await expect(page.locator('#view')).toContainText('出發了');
  await app(page, () => window.JJJ.go('home')); await page.waitForTimeout(300);
  await expect(page.locator('#view .hg8 .hgdot')).toHaveCount(0);
  expect(errs).toEqual([]);
});
