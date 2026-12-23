// 12/08 S40 林媽媽家補齊＋售後＋#113（示意總表 4 S40，使用者 12/07 23:36「照這樣改」）
const { test } = require('playwright/test');
const { fresh, expect, tapDemo, act } = require('./helpers');
const J = (page, p) => page.evaluate(async p => (await fetch('/api' + p)).json(), p);
const as = (page, email) => page.evaluate(async e => {
  const h = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
  await fetch('/api/auth/logout', { method: 'POST', headers: h });
  await fetch('/api/auth/login', { method: 'POST', headers: h, body: JSON.stringify({ email: e, password: 'demo1234' }) });
}, email);
const hq = async page => {
  await page.goto('/jiujujia/admin.html?tour=week');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForTimeout(2500);
};

// S128（12/23）：三端的示範時間按鈕拿掉，改由後台、門市端首頁的「快轉示範時間」提示切換（自動化測試要設 jjj_s98ff 才跳）
const ffOn = page => page.evaluate(() => localStorage.setItem('jjj_s98ff', '1'));
const ffNext = async page => { await page.locator('#s98m [data-m="ff"]').click(); await page.waitForLoadState('load'); await page.waitForTimeout(2500); };

test('示範時間：後台首頁的快轉提示四段切換，林媽媽家在家人、師傅、總部一起換階段；預設第 1 天', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await ffOn(page); await hq(page);
  const m = page.locator('#s98m');
  await expect(m).toContainText('林媽媽家（示範第 1 天）', { timeout: 8000 });
  await expect(m.locator('[data-m="ff"]')).toContainText('切到下一個：第 7 天｜施工');
  expect(await page.locator('[data-dday]').count()).toBe(0); // 按鈕都拿掉了
  await as(page, 'chen@example.com');
  expect((await J(page, '/home')).household.phase).toBe(0);
  await as(page, 'manager@example.com');
  // 第 7 天：再改善（施工中），師傅有林媽媽家的到府工單
  await ffNext(page);
  expect(await page.evaluate(() => localStorage.getItem('jjj_demo_day'))).toBe('7');
  await expect(m).toContainText('林媽媽家（示範第 7 天）', { timeout: 8000 });
  await as(page, 'chen@example.com');
  const h7 = await J(page, '/home');
  expect(h7.household.phase).toBe(3); expect(h7.install.status).toBe('已指派');
  await as(page, 'tech@example.com');
  const o = (await J(page, '/tech/orders')).orders.find(x => x.household === '林媽媽家' && x.kind === '到府安裝');
  expect(o && o.status).toBe('已指派');
  // 第 30 天：後關心（關懷中），總部關懷紀錄有林媽媽家兩筆
  await as(page, 'manager@example.com');
  await ffNext(page);
  await expect(m).toContainText('林媽媽家（示範第 30 天）', { timeout: 8000 });
  const hh = (await J(page, '/admin/households')).households.find(h => h.name === '林媽媽家');
  expect(hh.phase).toBe(9);
  const care = (await J(page, '/admin/care')).events.filter(e => e.household === '林媽媽家').map(e => e.title);
  expect(care).toEqual(['夜間浴室停留較久', '浴室門感測器離線']);
  // 「看關懷紀錄」帶到關懷紀錄
  await m.locator('[data-m="go"]').click(); await page.waitForTimeout(1000);
  expect(await page.evaluate(() => location.hash)).toBe('#care');
  // 半年後 → 回到第 1 天：資料還原，不留殘列
  await page.evaluate(() => window.JJJA.go('live')); await page.waitForTimeout(500);
  await page.evaluate(() => sessionStorage.removeItem('jjj_s98f')); await page.reload(); await page.waitForTimeout(2500);
  await ffNext(page);
  await expect(m).toContainText('林媽媽家（示範半年後）', { timeout: 8000 });
  await expect(m.locator('[data-m="ff"]')).toContainText('回到第 1 天');
  await ffNext(page);
  expect(await page.evaluate(() => localStorage.getItem('jjj_demo_day'))).toBe('1');
  expect((await J(page, '/admin/care')).events.some(e => e.household === '林媽媽家')).toBe(false);
  expect((await J(page, '/admin/households')).households.find(h => h.name === '林媽媽家').phase).toBe(0);
  expect(errs).toEqual([]);
});

test('門市店員電腦版：今日案件跳快轉提示，「看案件」帶到案件列表；App 與後台手機選單沒有示範時間按鈕', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await ffOn(page);
  await page.goto('/jiujujia/consultant.html');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
  await page.waitForURL(/consultant\.html/); await page.waitForTimeout(3000);
  const m = page.locator('#s98m');
  await expect(m).toContainText('林媽媽家的報價已送出', { timeout: 8000 });
  await m.locator('[data-m="go"]').click(); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JCON.ST.view)).toBe('cases');
  // 手機寬度：App 頂列「導覽」選單不再有示範時間
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/jiujujia/app.html?tour=week'); await page.waitForTimeout(2500);
  await page.click('.hhelp');
  await expect(page.locator('#webDemo')).toBeVisible();
  expect(await page.locator('#webDemo .ddayM, #ends .dday, [data-dday]').count()).toBe(0);
  expect(errs).toEqual([]);
});

test('總部「家庭」只有一列林媽媽家，名字下方標示範時間', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await hq(page);
  await page.evaluate(() => window.JJJA.go('hh')); await page.waitForTimeout(1200);
  const rows = page.locator('table tr', { hasText: '林媽媽家' }).filter({ hasText: '74 歲' });
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('示範時間：第 1 天');
  await expect(rows.first()).toContainText('陳小姐');
  expect(errs).toEqual([]);
});

test('門市店員電腦版：林媽媽家案件詳情打得開，九個分頁都有內容；黃先生家保留', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/consultant.html?view=case&hid=1&tab=0');
  await expect(page.locator('#gate')).toBeVisible();
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
  await page.waitForURL(/consultant\.html/); await page.waitForTimeout(3000);
  const v = page.locator('#view');
  await expect(v.locator('h2')).toHaveText('林媽媽家');
  await expect(v).toContainText('新進案件｜待查看 揪揪評估');
  await expect(v).toContainText('林媽媽家（74 歲，剛開始一個人住）');
  await expect(v).toContainText('揪夜安｜臥室到浴室夜間動線');
  await expect(v).toContainText('王小明｜Digital City 高雄民族店');
  await page.click('[data-tab="1"]'); await expect(v).toContainText('92 cm');
  for (let t = 2; t <= 8; t++) { await page.click(`[data-tab="${t}"]`); await page.waitForTimeout(250); await expect(v).not.toContainText('找不到案件'); }
  await page.click('#nav [data-v="cases"]'); await page.waitForTimeout(1500);
  await expect(page.locator('.actbl tbody tr', { hasText: '林媽媽家' })).toHaveCount(1);
  await expect(page.locator('.actbl tbody')).toContainText('黃先生家');
  expect(errs).toEqual([]);
});

test('揪心願「床邊大按鍵開關」設計者是陳小姐（林媽媽家）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await hq(page);
  await page.evaluate(() => window.JJJA.go('wl')); await page.waitForTimeout(1500);
  const row = page.locator('tr', { hasText: '床邊大按鍵開關' }).first();
  await expect(row).toContainText('陳小姐（林媽媽家）');
  await expect(page.locator('tr', { hasText: '睡前語音報平安' }).first()).toContainText('周小姐（周先生家）');
  expect(errs).toEqual([]);
});

test('除濕機報修走「不記得在哪裡買」：拍序號查到原廠保固；半年後我的服務與門市報修看得到', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => { window.JJJ.S.msT2 = 'fix'; window.JJJ.go('mysvc'); }); await page.waitForTimeout(800);
  await page.click('.h2cta [data-rb]'); await page.waitForTimeout(800);
  await page.click('[data-bk="oth"]');
  await page.click('[data-bkoth="where|unk"]');
  await expect(page.locator('[data-bkoth="where|unk"]')).toHaveText('不記得在哪裡買');
  await page.click('[data-bkoth="cat|除濕機"]');
  await expect(page.locator('.bkNx [data-bk="next"]')).toHaveAttribute('aria-disabled', 'true');
  await page.click('[data-bkoth="sn|拍序號貼紙"]');
  await expect(page.locator('#view')).toContainText('依序號查到原廠保固：保固到 2027-08，保固內');
  await expect(page.locator('#view')).toContainText('示範流程｜實際以門市規定為準');
  // 半年後：林媽媽家的售後紀錄
  await page.evaluate(() => window.JJJDEMO.set('180')); await page.waitForLoadState('load'); await page.waitForTimeout(2500);
  await page.evaluate(() => { window.JJJ.S.msT2 = 'fix'; window.JJJ.go('mysvc'); }); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('除濕機｜不除濕');
  await expect(page.locator('#view')).toContainText('維修中');
  await page.click('[data-h2t="care"]'); await expect(page.locator('#view')).toContainText('客廳冷氣｜年度清洗保養');
  await page.click('[data-h2t="rep"]'); await expect(page.locator('#view')).toContainText('揪夜安感應夜燈｜半年健檢');
  await as(page, 'advisor@example.com');
  const L = (await J(page, '/svc/orders')).orders.filter(o => o.household === '林媽媽家').map(o => o.title + '｜' + o.status);
  expect(L).toEqual(expect.arrayContaining(['除濕機｜不除濕｜維修中', '客廳冷氣｜年度清洗保養｜已預約', '揪夜安感應夜燈｜半年健檢｜已完成']));
  await as(page, 'manager@example.com');
  const R = (await J(page, '/admin/reminders')).reminders.filter(r => r.household === '林媽媽家').map(r => r.device);
  expect(R.sort()).toEqual(['客廳冷氣', '揪夜安感應夜燈']);
  expect(errs).toEqual([]);
});

test('#112 商品小卡「3D 看看」開擺擺看（#115），尺寸在小卡規格', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await act(page, async () => { const J = window.JJJ; const c = J.S.c9 || (J.S.c9 = {}); c.sku = 'light'; c.store = null; J.S.stack = ['home', 'pc']; await J.LOAD.pc(); J.render(); });
  await page.waitForTimeout(800);
  await expect(page.locator('#view .c9box')).toContainText('17 × 8.6 × 3.2 公分');
  await page.click('#view .c9big [data-c9go="bb3d"]'); await page.waitForTimeout(1500);
  await expect(page.locator('#bb15')).toHaveAttribute('data-tpl', 'A');
  await expect(page.locator('#view .top h1')).toContainText('林媽媽家');
  const r = await page.evaluate(async () => (await window.JJJ.api('/home/layout/parents')).pins);
  expect(r.filter(p => p.sku === 'light').length).toBe(1);
  expect(errs).toEqual([]);
});

test('App 上方列沒有示範時間按鈕（S128 拿掉，加 ?tour=week 也不出現）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await fresh(page);
  await page.goto('/jiujujia/app.html'); await page.waitForTimeout(2500);
  await expect(page.locator('#ends')).toBeVisible();
  await expect(page.locator('#ends .dday')).toHaveCount(0);
  await page.goto('/jiujujia/app.html?tour=week'); await page.waitForTimeout(2500);
  await expect(page.locator('#ends .dday')).toHaveCount(0);
});
