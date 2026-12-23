const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S131（2026/12/23 使用者「照這樣改」）：AI 模擬五種角色測試找到的問題
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const top = page => page.evaluate(() => JJJ.S.stack[JJJ.S.stack.length - 1]);
const enter = async (page, email) => { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await tapDemo(page, `[data-demo="${email}"]`); await expect.poll(() => page.evaluate(() => !!(window.JJJ && JJJ.S.me && !JJJ.S.stack.includes('login'))), { timeout: 20_000 }).toBeTruthy(); return errs; };
const btn = (page, name) => page.locator('#view').getByRole('button', { name });

test('店員：清單上的林媽媽家打得開，按「開始問診」進到問診', async ({ page }) => {
  const errs = await enter(page, 'advisor@example.com');
  await page.evaluate(() => JJJ.go('acases'));
  await page.locator('[data-acase]', { hasText: '林媽媽家' }).first().click();
  await expect(page.locator('#view')).toContainText('待問診');
  await btn(page, /^開始問診$/).click();
  await expect.poll(() => top(page)).toBe('a2');
  await expect(page.locator('#view')).toContainText('林媽媽家');
  expect(errs).toEqual([]);
});

test('店員：現場差異空白時可載入一筆示範並核准', async ({ page }) => {
  await enter(page, 'advisor@example.com');
  const card = page.locator('[data-s50diff]');
  await card.getByRole('button', { name: '載入一筆示範差異' }).click();
  await expect(card).toContainText('待處理 1');
  await expect(card).toContainText('夾式支架');
  await card.getByRole('button', { name: '核准' }).click();
  await expect(card).toContainText('待處理 0');
  await expect(card).toContainText('已核准');
});

test('使用者：首頁「揪居家」沒有被別的按鈕蓋住，點了進揪居家', async ({ page }) => {
  await enter(page, 'chen@example.com');
  const b = page.locator('#view .hg1');
  await expect.poll(() => b.evaluate(e => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!h && e.contains(h); })).toBe(true); // 開場畫面淡出前會蓋住一下
  await b.click();
  await expect.poll(() => page.evaluate(() => JJJ.S.stack.join())).toBe('home,m2');
});

test('使用者：換新比較選甲款，購物車就是甲款的價錢', async ({ page }) => {
  await enter(page, 'chen@example.com');
  await page.evaluate(() => JJJ.go('cmpfix'));
  await btn(page, /^換這台/).first().click();
  await btn(page, /^加入購物車/).first().click();
  await expect(page.locator('#view')).toContainText('甲款');
  await expect(page.locator('#view')).toContainText('NT$18,900');
  await expect(page.locator('#view')).not.toContainText('26,900');
});

test('使用者：預約完成頁可以回揪居家首頁；約今天不寫已經過的期限', async ({ page }) => {
  await enter(page, 'chen@example.com');
  await page.evaluate(() => JJJ.go('b4'));
  await expect(btn(page, '確認預約')).toBeEnabled({ timeout: 15_000 });
  await btn(page, '確認預約').click();
  await expect(btn(page, '回揪居家首頁')).toBeVisible();
  const today = await page.evaluate(() => { const d = new Date(); return `${d.getMonth() + 1}/${d.getDate()}（`; });
  if ((await page.locator('#view .gr .big').innerText()).startsWith(today)) await expect(page.locator('#view')).toContainText('到店前都能填');
  await btn(page, '回揪居家首頁').click();
  await expect.poll(() => top(page)).toBe('m2');
});

test('使用者：安裝已排好時，預約頁說明原因並給進度和門市電話；各頁報價金額一致', async ({ page }) => {
  await enter(page, 'chen@example.com');
  await page.evaluate(() => JJJDEMO.set('7'));
  await expect.poll(() => page.evaluate(() => window.JJJ && JJJ.S.ph).catch(() => 0), { timeout: 30_000 }).toBeGreaterThanOrEqual(3);
  await page.evaluate(() => JJJ.go('b4'));
  await expect(page.locator('#view')).toContainText('已經排好到府安裝');
  await expect(page.locator('#view a[href="tel:073477997"]')).toBeVisible();
  await expect(btn(page, '確認預約')).toHaveCount(0);
  await page.evaluate(() => JJJ.go('pl'));
  await expect(page.locator('#view')).toContainText('一次費用 NT$ 3,399');
  await expect(page.locator('#view')).not.toContainText('9,399');
});

test('長輩：師傅即時位置頁下方是「回首頁」，按了回到長輩首頁', async ({ page }) => {
  const errs = await enter(page, 'elder@example.com');
  await page.evaluate(() => JJJ.go('trk'));
  await expect(page.locator('#view nav.nav')).toHaveCount(0);
  await btn(page, /^回首頁$/).click();
  await expect.poll(() => top(page)).toBe('eldh');
  expect(errs).toEqual([]);
});

test('長輩：自己做評估時問「您家」，可以打電話請店員陪做；子女看到的不變', async ({ page }) => {
  await enter(page, 'elder@example.com');
  await page.evaluate(() => { JJJ.S.self = true; JJJ.go('s70b'); });
  await expect(page.locator('.s70say')).toContainText('您家');
  await expect(page.locator('[data-s70self] a')).toHaveAttribute('href', 'tel:073477997');
  await expect(page.locator('.s70chiprow')).toBeHidden();
  await page.evaluate(() => { JJJ.S.self = false; JJJ.go('s70b'); });
  await expect(page.locator('.s70say')).toContainText('爸媽家');
  await expect(page.locator('[data-s70self]')).toHaveCount(0);
  await expect(page.locator('.s70chiprow')).toBeVisible();
});

test('店員：報價頁只展開選中的組合包，付款、分工、長照說明收起來，點開才看', async ({ page }) => {
  await enter(page, 'advisor@example.com');
  await page.locator('#view .nexttrip [data-a="advCase"]').click();
  await page.click('[data-a="advRec"]');
  await page.click('[data-a="advQuote"]');
  const pk = page.locator('#view [data-s63pk]'); await expect(pk).toHaveCount(3);
  for (const id of ['two', 'basic']) {
    await page.click(`#view [data-plan="${id}"]`);
    await expect(page.locator('#view [data-s63pk].on')).toHaveAttribute('data-s63pk', id);
    await expect(page.locator('#view [data-s63l2]:visible')).toHaveCount(1);
    await expect(page.locator('#view [data-s63dt]:visible')).toHaveCount(1);
  }
  const more = page.locator('#view .a4more');
  await expect(more.locator('[data-a4kv]')).toBeHidden();
  await more.locator('summary').click();
  await expect(more.locator('[data-a4kv]')).toBeVisible();
  await expect(more).toContainText('師傅｜夜燈、門檻提示燈條');
  await expect(more.locator('[data-go="ltc"]')).toBeVisible();
});

test('師傅：出發前能看施工圖但還是要出發；到場後 4 碼一直看得到', async ({ page }) => {
  test.setTimeout(90_000);
  await enter(page, 'tech@example.com');
  await page.locator('[data-a="tOpen"]').first().click();
  await page.locator('[data-t3="peek"]').click();
  await expect(page.locator('#view')).toContainText('核對 4 碼後才能開始安裝');
  await expect(page.locator('#view')).toContainText('施工圖');
  await page.locator('[data-t3="unpeek"]').click();
  await btn(page, /^出發$/).click();
  await btn(page, /^我到了/).click({ timeout: 20_000 });
  const code = page.locator('[data-t3code] b');
  await expect(code).toHaveText(/^\d{4}$/, { timeout: 15_000 });
  await page.waitForTimeout(4000); // 提示訊息約 2 秒就收掉，4 碼要還在
  await expect(code).toBeVisible();
});

test.describe('企業後台', () => {
  test.use({ viewport: { width: 1366, height: 800 }, isMobile: false, hasTouch: false });
  const admin = async (page, who) => { await fresh(page); await page.goto('/jiujujia/admin.html'); await page.getByRole('button', { name: who }).first().click(); await expect(page.locator('#nav [data-tab="pkp"]')).toBeVisible({ timeout: 20_000 }); };
  const tab = (page, k) => page.locator(`#nav [data-tab="${k}"]`).click();
  test('店長：從「方案與報價」點林媽媽家，直接看到那一家的報價；看不到推播規則、不能改規則', async ({ page }) => {
    await admin(page, /林店長/);
    await expect(page.locator('#nav [data-tab="push"]')).toHaveCount(0);
    await tab(page, 'hh');
    await expect(page.locator('#view tr', { hasText: '林媽媽家' }).first()).toContainText('待到府安裝'); // 和預約、工單清單同一個進度
    await tab(page, 'pkp');
    await page.locator('[data-s130q="林媽媽家"]').click();
    await expect(page.locator('#view')).toContainText('NT$3,399');
    await tab(page, 'sys');
    await expect(page.locator('#view')).toContainText('規則由總部調整');
    await expect(page.locator('#view').getByRole('button', { name: '儲存規則' })).toHaveCount(0);
  });
  test('總部：還是看得到推播規則、可以儲存規則；路線按「採用」有回應', async ({ page }) => {
    await admin(page, /張經理/);
    await expect(page.locator('#nav [data-tab="push"]')).toHaveCount(1);
    await tab(page, 'sys');
    await expect(page.locator('#view').getByRole('button', { name: '儲存規則' })).toHaveCount(1);
    await tab(page, 'route');
    await page.locator('[data-s130r]').first().click();
    await expect(page.locator('[data-s130m]').first()).toContainText('已採用');
  });
});
