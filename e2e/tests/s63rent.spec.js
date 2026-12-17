// S63 租屋族與以租代買＋S64 方案明細（12/14 使用者「照這樣改」）
// 門市店員 a2～a6：長輩家是自有／租屋、組合包原價與省、看細項、付款方式（一次付清／以租代買 24 期）、鑽孔提醒、長照租賃補助
// 家人 App：門市報價卡、方案頁每月金額、方案明細分時間／費用／售後；揪全家改一次付清 $11,499
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
// 畫面上不能再出現揪全家的舊月費（每月 699／899 元）
const OLD = /(每月|NT\$)\s*\$?\s*[68]99(?![\d,])|[68]99 元|\$[68]99／月/;

async function toA4(page) {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="advisor@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(1200);
  await page.locator('#view .nexttrip [data-a="advCase"]').click();
  return errs;
}
async function quote(page) {
  await page.click('[data-a="advRec"]');
  if (await page.locator('[data-a="advRep"]').count()) await page.click('[data-a="advRep"]');
  await page.click('[data-a="advQuote"]');
}
async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
}
// 門市店員送出方案（試點真實案件，走 API），回傳家庭編號
async function postPlan(page, elder, body) {
  return page.evaluate(async ({ elder, body, H }) => {
    await window.JJJSTORE.start();
    const h = window.JJJSTORE.one('SELECT id FROM households WHERE elder_name=?', [elder]);
    const post = await (await fetch('/api/advisor/plans', { method: 'POST', headers: H, body: JSON.stringify({ household_id: h.id, c2n: '林小弟', sel: { night: 1 }, ...body }) })).json();
    const pl = await (await fetch('/api/advisor/plan/' + h.id)).json();
    const row = window.JJJSTORE.one('SELECT plan_code, pay_mode, months, monthly_rent, home FROM plans WHERE household_id=? ORDER BY id DESC LIMIT 1', [h.id]);
    return { hid: h.id, post, plan: pl.plan || pl, row };
  }, { elder, body, H });
}

test.describe('門市店員 a2～a6（手機）', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('a2：長輩家是自有／租屋三選一，存進 S.adv.home；預算改「一次付清組合包」', async ({ page }) => {
    const errs = await toA4(page);
    const box = page.locator('#view [data-s63home]');
    await expect(box.locator('h3')).toHaveText('長輩家是');
    await expect(box.locator('[data-advhome]')).toHaveText(['自有', '租屋，房東同意鑽孔', '租屋，不能鑽孔']);
    await expect(box).toContainText('租屋會優先推薦免鑽孔、搬家可帶走的組合');
    await box.locator('[data-advhome="租屋，不能鑽孔"]').click();
    await expect(page.locator('#view [data-advhome="租屋，不能鑽孔"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => window.JJJ.S.adv.home)).toBe('租屋，不能鑽孔');
    await page.locator('#view [data-advhome="自有"]').click();
    expect(await page.evaluate(() => window.JJJ.S.adv.home)).toBe('自有');
    await expect(page.locator('#view [data-budget]')).toHaveText(['先免費試用', '單次服務', '一次付清組合包']);
    await expect(page.locator('#view')).not.toContainText('可接受月付');
    await expect(page.locator('#view [data-budget="一次付清組合包"]')).toHaveAttribute('aria-pressed', 'true');
    // 了解需求的「長輩家是」在預算前面
    const order = await page.evaluate(() => [...document.querySelectorAll('#view .ly h3')].map(h => h.textContent));
    expect(order.indexOf('長輩家是')).toBe(order.indexOf('預算與承諾程度') - 1);
    expect(errs).toEqual([]);
  });

  test('a3：調整方案的項目與組合包一致（不再出現 NT$ 3,900、門窗感測、NT$ 2,400）', async ({ page }) => {
    const errs = await toA4(page);
    await page.click('[data-a="advRec"]');
    const v = page.locator('#view');
    await expect(v.locator('[data-item="night"]')).toContainText('夜燈組｜NT$ 3,399');
    await expect(v.locator('[data-item="strip"]')).toContainText('WiZ 燈帶 2 米＋浴室止滑墊');
    await expect(v.locator('[data-item="morning"]')).toContainText('WiZ 動作感應器 1');
    for (const t of ['NT$ 3,900', '門窗感測', 'NT$ 2,400', '人體感測']) await expect(v).not.toContainText(t);
    expect(errs).toEqual([]);
  });

  test('a4：原價／省／每月三行、看細項展開、以租代買底欄每月 NT$ 229、扶手組鑽孔提醒、揪全家 $11,499、長照租賃補助', async ({ page }) => {
    const errs = await toA4(page); await quote(page);
    const v = page.locator('#view');
    const want = [['basic', '4,338', '939', 149, 4], ['two', '6,467', '1,168', 229, 6], ['b3', '7,966', '1,167', 289, 7]];
    for (const [k, o, sv, m, n] of want) {
      const pk = v.locator(`[data-s63pk="${k}"]`);
      await expect(pk.locator('[data-s63l2] s')).toHaveText(`原價 $${o}`);
      await expect(pk.locator('[data-s63l2] em')).toHaveText(`省 $${sv}`);
      await expect(pk.locator('[data-s63l2]')).toContainText(`或每月 $${m} × 24 期`);
      await expect(pk.locator('[data-s63dt]')).toContainText('看細項 ▾');
      await expect(pk.locator('[data-s63dt]')).toContainText(`${n} 項商品＋師傅到府`);
      await expect(pk.locator('[data-s63detail]')).toHaveCount(0);
    }
    // 省 用品牌紅
    expect(await v.locator('[data-s63pk="two"] [data-s63l2] em').evaluate(e => getComputedStyle(e).color)).toBe('rgb(212, 0, 60)');
    // 鑽孔提醒：前兩組免鑽孔（綠），扶手組要鑽孔（黃），只提醒、仍可選
    await expect(v.locator('[data-s63pk="basic"] [data-s63drill="ok"]')).toHaveText('免鑽孔，租屋可裝、搬家帶走');
    await expect(v.locator('[data-s63pk="two"] [data-s63drill="ok"]')).toHaveText('免鑽孔，租屋可裝、搬家帶走');
    await expect(v.locator('[data-s63pk="b3"] [data-s63drill="no"]')).toHaveText('扶手要鑽孔，租屋需房東同意');
    expect(await v.locator('[data-s63drill="ok"]').first().evaluate(e => getComputedStyle(e).color)).toBe('rgb(14, 122, 58)');
    expect(await v.locator('[data-s63drill="no"]').evaluate(e => getComputedStyle(e).color)).toBe('rgb(154, 106, 0)');
    await v.locator('[data-plan="b3"]').click();
    await expect(v.locator('[data-plan="b3"]')).toHaveAttribute('aria-pressed', 'true');
    await v.locator('[data-plan="two"]').click();
    // 看細項：與家人 App 方案頁同一份細項（共用函式）
    await v.locator('[data-s63dt="two"]').click();
    const dt = v.locator('[data-s63pk="two"] [data-s63detail]');
    await expect(v.locator('[data-s63dt="two"]')).toContainText('收起細項 ▴');
    await expect(dt.locator('[data-s59inc]')).toContainText('這一組包含（夜燈＋防滑組）');
    await expect(dt.locator('[data-s59inc] .s59pr')).toHaveCount(3);
    await expect(dt.locator('[data-s59care] .s59pr')).toHaveCount(3);
    await expect(dt.locator('[data-s59sum]')).toContainText('$5,967');
    await expect(dt.locator('[data-s59sum]')).toContainText('－$668');
    await expect(dt.locator('[data-s59sum]')).toContainText('免收');
    await expect(dt.locator('[data-s59sum] .sum.t')).toContainText('$5,299');
    await expect(dt.locator('[data-s59go]').first()).toContainText('看商品頁');
    const first = dt.locator('[data-s59inc] .s59pr').first();
    await first.locator('[data-s59f]').click();
    await expect(v.locator('[data-s63pk="two"] [data-s59inc] .s59pr').first().locator('.fx')).toHaveCount(0);
    await v.locator('[data-s63dt="two"]').click();
    await expect(v.locator('[data-s63detail]')).toHaveCount(0);
    // 付款方式：一次付清／以租代買
    const pay = v.locator('[data-s63pay]');
    await expect(pay.locator('h3')).toHaveText('付款方式');
    await expect(pay.locator('[data-pay="once"]')).toHaveText('一次付清');
    await expect(pay.locator('[data-pay="rent"]')).toContainText('以租代買');
    await expect(pay.locator('[data-pay="rent"]')).toContainText('24 期 0 利率，期滿歸你');
    await expect(pay.locator('[data-pay="once"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(v.locator('[data-s63bar]')).toContainText('一次性 NT$ 5,299');
    await pay.locator('[data-pay="rent"]').click();
    expect(await page.evaluate(() => window.JJJ.S.adv.pay)).toBe('rent');
    await expect(v.locator('[data-pay="rent"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(v.locator('[data-s63rent]')).toHaveText('每月 NT$ 229 × 24 期，共 NT$ 5,496；免押金，期滿設備歸你');
    await expect(v.locator('[data-s63bar]')).toContainText('以租代買 每月 NT$ 229');
    await expect(v.locator('[data-s63bar]')).toContainText('× 24 期，無月費');
    expect((await v.locator('.sum').innerText()).match(/無月費/g).length).toBe(1);
    await v.locator('[data-plan="b3"]').click();
    await expect(v.locator('[data-s63bar]')).toContainText('以租代買 每月 NT$ 289');
    await expect(v.locator('[data-s63rent]')).toContainText('共 NT$ 6,936');
    await v.locator('[data-plan="two"]').click();
    // 三列：付款、誰付款、成交
    await expect(v.locator('[data-a4kv] > div')).toHaveCount(3);
    await expect(v.locator('[data-a4kv] > div').nth(0)).toContainText('一次付清，或 24 期 0 利率以租代買；不收月費；師傅到府設定費免收');
    // 陸續開放（1）＝揪全家（灰階、不能選），拿掉家電換新灰卡
    await expect(v.locator('[data-a4off]')).toHaveText('陸續開放（1）');
    const adv = v.locator('[data-plan="adv"]');
    await expect(adv).toBeDisabled();
    await expect(adv).toContainText('一次付清 NT$ 11,499');
    await expect(adv).toContainText('原價 $12,799');
    await expect(adv).toContainText('省 $1,300');
    await expect(adv).toContainText('全部場域一起顧，含首年 2 次到府健檢；或每月 $479 × 24 期〔金額示範〕');
    await expect(v.locator('.s62x')).toHaveCount(0);
    await expect(v).not.toContainText('家電換新、以租代買');
    expect(await v.innerText()).not.toMatch(OLD);
    // 長照補助可以租，連到 1966 說明頁
    const ltc = v.locator('[data-s63ltc]');
    await expect(ltc.locator('b')).toHaveText('長照補助可以租');
    await expect(ltc).toContainText('長照 3.0 智慧科技輔具租賃補助（每 3 年最高 6 萬元）');
    await expect(ltc.locator('[data-go="ltc"]')).toHaveText('看 1966 申請方式 ›');
    expect(errs).toEqual([]);
  });

  test('a5、a6：同意事項與方案已傳送都顯示組合包與付款方式', async ({ page }) => {
    const errs = await toA4(page); await quote(page);
    await page.click('[data-plan="two"]'); await page.click('[data-pay="rent"]');
    await page.fill('#c2n', '林小弟');
    await page.click('[data-a="advConfirm"]');
    const pm = page.locator('#view [data-s63pm]');
    await expect(pm.locator('.row').nth(0)).toContainText('揪夜安組合包｜夜燈＋防滑組');
    await expect(pm.locator('.row').nth(0)).toContainText('NT$ 5,299');
    await expect(pm.locator('.row').nth(1)).toContainText('付款方式');
    await expect(pm.locator('.row').nth(1)).toContainText('以租代買 每月 $229 × 24 期');
    await expect(page.locator('#view')).toContainText('24 期 0 利率、免押金，期滿設備歸長輩家；提前付清不另收費');
    await expect(page.locator('#view [data-s63bar]')).toContainText('以租代買 每月 NT$ 229');
    for (const i of [0, 1, 2]) await page.click(`[data-cons="${i}"]`);
    await page.click('[data-a="advDone"]');
    await expect(page.locator('#view h1')).toHaveText('方案已傳送');
    const pm6 = page.locator('#view [data-s63pm]');
    await expect(pm6).toContainText('揪夜安組合包｜夜燈＋防滑組');
    await expect(pm6).toContainText('NT$ 5,299');
    await expect(pm6).toContainText('以租代買 每月 $229 × 24 期');
    expect(errs).toEqual([]);
  });

  test('a5：選一次付清時付款方式寫「一次付清」，不出現以租代買小字', async ({ page }) => {
    const errs = await toA4(page); await quote(page);
    await page.click('[data-plan="basic"]');
    await page.fill('#c2n', '林小弟');
    await page.click('[data-a="advConfirm"]');
    await expect(page.locator('#view [data-s63pm] .row').nth(0)).toContainText('NT$ 3,399');
    await expect(page.locator('#view [data-s63pm] .row').nth(1)).toContainText('一次付清');
    await expect(page.locator('#view')).not.toContainText('提前付清不另收費');
    await expect(page.locator('#view [data-s63bar]')).toContainText('一次性 NT$ 3,399');
    expect(errs).toEqual([]);
  });
});

test('方案存檔：pay_mode rent、months 24、monthly_rent 229、長輩家是租屋；一次付清存 once；門市電腦版顯示付款方式', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJ && window.JJJ.api);
  await page.evaluate(H => fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'advisor@example.com', password: 'demo1234' }) }), H);
  const r = await postPlan(page, '黃先生', { plan: 'two', pay: 'rent', home: '租屋，不能鑽孔' });
  expect(r.post.error, JSON.stringify(r.post)).toBeUndefined();
  expect(r.row).toMatchObject({ plan_code: 'two', pay_mode: 'rent', months: 24, monthly_rent: 229, home: '租屋，不能鑽孔' });
  expect(r.post.totals).toMatchObject({ one: 5299, m: 0, pay_mode: 'rent', months: 24, monthly_rent: 229 });
  expect(r.plan).toMatchObject({ plan: 'two', one_time: 5299, monthly: 0, pay_mode: 'rent', months: 24, monthly_rent: 229 });
  await page.goto(`/jiujujia/consultant.html?view=case&hid=${r.hid}&tab=0`);
  await expect(page.locator('body')).toContainText('夜燈＋防滑組　一次付清 NT$5,299｜付款方式：以租代買 每月 NT$229 × 24 期');
  await page.goto('/jiujujia/app.html'); await page.waitForFunction(() => window.JJJ && window.JJJ.api);
  const r2 = await postPlan(page, '黃先生', { plan: 'b3', pay: 'once', home: '自有' });
  expect(r2.row).toMatchObject({ plan_code: 'b3', pay_mode: 'once', months: 0, monthly_rent: 0, home: '自有' });
  expect(r2.plan).toMatchObject({ plan: 'b3', one_time: 6799, pay_mode: 'once' });
  await page.goto(`/jiujujia/consultant.html?view=case&hid=${r2.hid}&tab=0`);
  await expect(page.locator('body')).toContainText('夜燈＋防滑＋扶手組　一次付清 NT$6,799｜付款方式：一次付清');
  expect(errs).toEqual([]);
});

test.describe('家人 App（手機）', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('專屬居家方案：最上方「門市報價」卡兩種付款都列，店員選以租代買時標「店員已選」；方案明細分時間／費用／售後', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/app.html');
    await page.waitForFunction(() => window.JJJ && window.JJJ.api);
    await page.evaluate(H => fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'advisor@example.com', password: 'demo1234' }) }), H);
    const r = await postPlan(page, '林媽媽', { plan: 'two', pay: 'rent', home: '租屋，房東同意鑽孔' });
    expect(r.row.pay_mode).toBe('rent');
    await as(page, 'chen@example.com', '/jiujujia/app.html');
    await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me && window.JJJ.S.hh);
    // 登入後 App 開機流程可能晚一步把畫面帶回首頁；沒進到報價四步就再進一次
    await expect(async () => {
      await page.evaluate(() => { if (!document.querySelector('#view.ck80')) window.JJJ.go('pl'); });
      await expect(page.locator('.ckst .cur span')).toHaveText('選擇方案', { timeout: 1500 });
    }).toPass({ timeout: 15000 });
    // S80：收到門市報價改成四步（① 選擇方案 ② 安裝時間 ③ 付款方式 ④ 確認送出）；原本最上方的「門市報價」卡拆進各步
    await expect(page.locator('.ckst .cur span')).toHaveText('選擇方案');
    await expect(page.locator('.cfc.on .cfn')).toHaveText('夜燈＋防滑組');
    const card = page.locator('.cfc.on');
    await expect(card).toContainText('一次付清');
    await expect(card).toContainText('NT$ 5,299');
    await expect(card).toContainText('每月 $229 × 24 期');
    // 方案明細：時間／費用／售後三組，跟著選中的卡片換（沿用 S64 的內容）
    const pc = page.locator('#view .cfsec');
    await expect(pc.locator('.cfst2')).toHaveText(['時間', '費用', '售後']);
    await expect(pc.nth(0)).toContainText('12/16（三）起');
    await expect(pc.nth(2)).toContainText('廢四機一對一免費回收（買一台收一台同類）');
    await expect(pc.nth(2)).toContainText('安裝、回收、延保 3 項');
    // 步驟 3：店員選以租代買，預設就停在以租代買；兩種都可以改
    await page.click('[data-ck80=next]'); await page.click('[data-ck80=next]');
    await expect(page.locator('.ckst .cur span')).toHaveText('付款方式');
    await expect(page.locator('[data-ck80=pay][data-p=rent]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('[data-ck80=pay][data-p=rent]')).toContainText('每月 NT$ 229');
    await expect(page.locator('#view')).toContainText('兩種都可以改，長輩本人同意後才成交');
    expect(errs).toEqual([]);
  });

  test('方案頁 x35d：每組也寫「或每月 $m × 24 期」', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/app.html');
    await tapDemo(page, '[data-demo="chen@example.com"]');
    await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
    await page.waitForTimeout(800);
    await page.evaluate(() => { window.JJJ.S.scen = 0; window.JJJ.S.stack = ['home']; window.JJJ.go('x35d'); });
    const cards = page.locator('#view .s59c[data-s59b]');
    await expect(cards).toHaveCount(3);
    for (const [i, o, m] of [[0, '4,338', 149], [1, '6,467', 229], [2, '7,966', 289]]) {
      await expect(cards.nth(i).locator('s')).toHaveText('$' + o);
      await expect(cards.nth(i).locator('[data-s63m]')).toHaveText(`或每月 $${m} × 24 期`);
    }
    expect(errs).toEqual([]);
  });

  test('揪全家：全部服務清單、揪全家頁、揪問 AI 都是一次付清 $11,499，畫面上沒有每月 699／899 元', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/app.html');
    await tapDemo(page, '[data-demo="chen@example.com"]');
    await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
    await page.waitForTimeout(800);
    await page.evaluate(() => window.JJJ.go('x0')); await page.waitForTimeout(400);
    await page.click('[data-svview="list"]');
    await expect(page.locator('#view .svrow', { hasText: '揪全家' })).toContainText('一次付清 $11,499');
    await expect(page.locator('#view .svrow', { hasText: '揪全家' })).toContainText('或每月 $479 × 24 期');
    expect(await page.locator('#view').innerText()).not.toMatch(OLD);
    await page.evaluate(() => window.JJJ.go('x26')); await page.waitForTimeout(400);
    await expect(page.locator('#view')).toContainText('揪全家　一次付清 NT$ 11,499');
    await expect(page.locator('#view')).toContainText('原價 $12,799');
    await expect(page.locator('#view')).toContainText('每月 $479 × 24 期');
    await expect(page.locator('#view')).toContainText('含首年 2 次到府健檢');
    expect(await page.locator('#view').innerText()).not.toMatch(OLD);
    await page.evaluate(() => window.JJJ.go('x0')); await page.waitForTimeout(300);
    expect(await page.locator('#view').innerText()).not.toMatch(OLD);
    // 目錄與型錄資料
    const cat = await page.evaluate(async () => (await (await fetch('/api/catalog')).json()).items.find(x => x.id === 'all'));
    expect(cat).toMatchObject({ one: 11499, monthly: 0, rent: 479, months: 24 });
    const cfg = await page.evaluate(() => window.JJJ.S.cfg.plans.adv);
    expect(cfg).toMatchObject({ one: 11499, m: 0 });
    // 揪問 AI
    await page.evaluate(() => { window.JJJ.S.stack = ['home', 'm2']; window.JJJ.render(); });
    await page.click('[data-aigo]');
    await page.fill('#aiQ', '揪全家多少錢？'); await page.press('#aiQ', 'Enter');
    await expect(page.locator('.aim').last()).toContainText('11,499');
    await expect(page.locator('.aim').last()).not.toContainText('699');
    await page.fill('#aiQ', '以租代買怎麼算？'); await page.press('#aiQ', 'Enter');
    await expect(page.locator('.aim').last()).toContainText('24 期 0 利率');
    await expect(page.locator('.aim').last()).toContainText('$229');
    await page.fill('#aiQ', '租屋可以裝嗎？'); await page.press('#aiQ', 'Enter');
    await expect(page.locator('.aim').last()).toContainText('免鑽孔');
    await expect(page.locator('.aim').last()).toContainText('房東同意');
    expect(errs).toEqual([]);
  });
});

test('企業管理端：揪全家改一次付清 $11,499，不再寫 699 元', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.waitForTimeout(1500);
  const html = await page.content();
  expect(html).toContain('揪全家一次付清 $11,499');
  expect(html).not.toMatch(/揪全家 699|<td>699 元/);
  expect(errs).toEqual([]);
});

test('大門的 D2 改名「WiZ 動作感應器｜大門」：已存的方案圖面也補正；材質提示改「動作感應器改用背膠」', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJ && window.JJJ.api && window.JJJSTORE);
  const r = await page.evaluate(async () => {
    const S = window.JJJSTORE; await S.start();
    const v = S.one("SELECT id, pins FROM plan_versions WHERE pins LIKE '%\"D2\"%' LIMIT 1");
    if (!v) return { none: true };
    const P = JSON.parse(v.pins).map(x => x.id === 'D2' ? { ...x, label: '門窗感測器｜大門' } : x);
    S.run('UPDATE plan_versions SET pins=? WHERE id=?', [JSON.stringify(P), v.id]);
    await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } });
    const after = JSON.parse(S.one('SELECT pins FROM plan_versions WHERE id=?', [v.id]).pins).find(x => x.id === 'D2');
    return { label: after.label, left: S.one("SELECT COUNT(*) AS n FROM plan_versions WHERE pins LIKE '%門窗感測器%'").n };
  });
  if (!r.none) expect(r).toEqual({ label: 'WiZ 動作感應器｜大門', left: 0 });
  const src = await page.evaluate(() => fetch('/jiujujia/app.html').then(x => x.text()));
  expect(src).toContain("add('D2','A','door','WiZ 動作感應器｜大門'");
  expect(src).toContain('動作感應器改用<b>背膠</b>，不鑽孔');
  expect(src).not.toContain('門窗感測器');
  expect(errs).toEqual([]);
});
