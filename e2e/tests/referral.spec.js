const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 12/04 會員中心「我的推薦碼」「保固補貼紀錄」（stage2-referral）：原本是原 App 功能的佔位，改成接上資料庫
async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
}
const fam = async (page, email = 'chen@example.com') => { await as(page, email, '/jiujujia/app.html'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); };
const m1 = async (page, name) => { await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['m1']; A.render(); }); await page.locator('#view button.row', { hasText: name }).click(); };
const sql = (page, q) => page.evaluate(s => globalThis.__DBW.prepare(s).all(), q);

test('我的推薦碼：票券、推薦紀錄、折價券；輸入好友推薦碼，完成居家評估後雙方各得一張', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page);
  await m1(page, '我的推薦碼');
  await expect(page.locator('#view h1')).toHaveText('我的推薦碼');
  // 12/05 定稿：推薦碼每個字各一個紅框
  const code = await page.locator('[data-refcode]').getAttribute('data-refcode');
  await expect(page.locator('[data-refcode] span')).toHaveCount(6);
  expect(code).toMatch(/^JJ\d{4}$/);
  await expect(page.locator('#view .tk')).toContainText('好友完成居家評估，你和好友各得 $300');
  await expect(page.locator('#view .tk .tf')).toContainText('每人最多 20 位好友得券');
  // 示範資料：黃○○、周○○ 已完成居家評估（已發券），王○○ 已預約
  await expect(page.locator('#view')).toContainText('推薦紀錄｜3 位');
  await expect(page.locator('#view .gi.rfrec', { hasText: '黃○○' })).toContainText('已發券');
  await expect(page.locator('#view .gi.rfrec', { hasText: '王○○' })).toContainText('已預約');
  // 12/05 定稿：拿掉「已得 N 張」，我的折價券列標題後面紅底白字圓圈
  // S57：圓圈算全部可使用的折價券（推薦好友 2 張＋示範券 3 張）
  await expect(page.locator('#view [data-cpn-n]')).toHaveText('5');
  await expect(page.locator('#view .tk .tb')).toHaveCount(0);
  await page.click('[data-ref=in]');

  // 資料載入完成重畫時，已輸入的推薦碼與展開狀態要留著
  await page.fill('#rfCode', 'JJ0000');
  await page.evaluate(async () => { await window.JJJ.LOAD.ref(); window.JJJ.render(); });
  await expect(page.locator('#rfCode')).toHaveValue('JJ0000');
  // 錯的碼、自己的碼都擋下
  await page.fill('#rfCode', 'JJ0000'); await page.click('[data-ref=enter]');
  await expect(page.locator('#toast, .toast').first()).toContainText('找不到這個推薦碼');
  await page.fill('#rfCode', code); await page.click('[data-ref=enter]');
  await expect(page.locator('#toast, .toast').first()).toContainText('不能輸入自己的推薦碼');

  // 輸入李小姐的推薦碼
  const li = (await sql(page, "SELECT c.code FROM ref_codes c JOIN users u ON u.id=c.user_id WHERE u.email='li@example.com'"))[0].code;
  await page.fill('#rfCode', li.toLowerCase()); await page.click('[data-ref=enter]');
  await expect(page.locator('#view')).toContainText('已輸入李○○的推薦碼 ' + li);
  await expect(page.locator('#view')).toContainText('完成第一次居家評估後，你會得到一張 $300 折價券');
  await expect(page.locator('#rfCode')).toHaveCount(0);

  // 完成居家評估（示範：直接寫一筆評估）→ 雙方各得一張
  await page.evaluate(() => { globalThis.__DBW.prepare("INSERT INTO assessments(household_id,user_id,answers,measures,lights,rec) VALUES(1,6,'{}','{}','[]','{}')").run(); });
  await page.evaluate(async () => { await window.JJJ.LOAD.ref(); window.JJJ.render(); });
  await expect(page.locator('#view [data-cpn-n]')).toHaveText('6');
  await page.click('[data-go=cpn]');
  await expect(page.locator('#view .rfcp', { hasText: '輸入李○○的推薦碼' })).toContainText('$300');
  await fam(page, 'li@example.com'); await m1(page, '我的推薦碼');
  await expect(page.locator('#view .gi.rfrec', { hasText: '陳○○' })).toContainText('已發券');
  await expect(page.locator('#view [data-cpn-n]')).toHaveText('1');
  // 李小姐已做過居家評估，不能再輸入推薦碼
  await expect(page.locator('#view')).toContainText('推薦碼要在第一次居家評估前輸入');
  expect(errs).toEqual([]);
});

test('推薦規則：總部改金額與上限，家人 App 同步；門市主管只能看；校園大使推薦碼也收', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.evaluate(() => window.JJJA.go('ref')); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText('推薦規則');
  await expect(page.locator('#view')).toContainText('黃○○');
  await page.fill('[data-refr=amount]', '500'); await page.fill('[data-refr=cap]', '10');
  await page.click('[data-refsave]');
  await expect(page.locator('[data-refr=amount]')).toHaveValue('500');
  await as(page, 'store.mgr@example.com', '/jiujujia/admin.html');
  await page.evaluate(() => window.JJJA.go('ref')); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText('由總部設定；門市主管只能查看');
  await expect(page.locator('[data-refr]')).toHaveCount(0);

  await fam(page); await m1(page, '我的推薦碼');
  await expect(page.locator('#view .tk')).toContainText('各得 $500');
  await expect(page.locator('#view .tk .tf')).toContainText('每人最多 10 位好友得券');
  await page.click('[data-ref=in]');
  // 12/05 小安是林媽媽家（陳小姐家）的家人成員：同一個家庭不能互相推薦，大使碼也一樣
  await page.fill('#rfCode', 'wzu-0012'); await page.click('[data-ref=enter]');
  await expect(page.locator('#toast')).toContainText('同一個家庭的家人不能互相推薦');

  await as(page, 'amb@example.com', '/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'm0');
  await page.click('[data-mamb]');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'u0');
  await expect(page.locator('#view')).toContainText('家人在 App 會員中心「我的推薦碼」輸入');
  await expect(page.locator('#view')).toContainText('已有 0 位輸入、0 位完成評估');
  expect(errs).toEqual([]);
});

test('保固補貼紀錄：保固一起看、施工保固 1 年；1966 只提醒、不轉介，店員在案件頁當場記說明，家人看到說明過什麼', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page);
  await m1(page, '保固補貼紀錄');
  await expect(page.locator('#view h1')).toHaveText('保固補貼紀錄');
  await expect(page.locator('#view')).toContainText('設備保固 5 年、施工保固 1 年');
  await expect(page.locator('#view .xpb.dv')).toContainText('合作企業的福委會補助員工爸媽家的揪夜安'); await expect(page.locator('#view .xpb .xpl')).toHaveCount(0); await expect(page.locator('#view .sec4', { hasText: '陸續開放（1）' })).toHaveCount(1); // 12/06 S20 模板；S58 第 5 版
  // 12/05 定稿：跟著目前的家，保固列有商品圖，只列林媽媽家的家電
  await expect(page.locator('#view [data-homebar="parents"]')).toContainText('林媽媽家');
  await expect(page.locator('#view .sbdv img')).toHaveCount(4);
  await expect(page.locator('#view')).toContainText('只列林媽媽家的家電');
  // 12/19：沒有「請門市協助轉介」，改成家人自己準備 1966 申請
  await expect(page.locator('[data-sub=req]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('由家人自己撥 1966');
  await expect(page.locator('#view')).toContainText('揪居家不轉介、不代辦、不保證核准');
  expect((await page.evaluate(() => fetch('/api/home/subsidy', { method: 'POST' }).then(r => r.status)))).not.toBe(200);

  // 店員：案件 › 驗收與售後，勾選＋選單＋揪揪說明，當場記好
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.route('**/functions/v1/jjj-ask', r => r.fulfill({ json: { via: 'rule', why: 'kb' } }));
  await page.evaluate(() => { const S = window.JCON.ST; S.view = 'case'; S.hid = 1; S.tab = 8; window.JCON.render(); });
  const pn = page.locator('[data-j66p="1"]');
  await expect(pn).toContainText('長照 1966 說明紀錄');
  await expect(pn.locator('.j66av').first()).toBeVisible(); // 揪揪文字前有頭貼
  await pn.locator('[data-j66="asked"]').check();
  await pn.locator('[data-j66ms] label', { hasText: '居家無障礙改善' }).click();
  await pn.locator('[data-j66ms] label', { hasText: '輔具' }).click();
  await pn.locator('[data-j66="why"]').selectOption('想省改善的錢');
  await pn.locator('[data-j66="told"]').check();
  await expect(pn.locator('[data-j66ai]')).toContainText('每 3 年 4 萬元');
  await pn.locator('[data-j66q="多久會來評估？"]').click();
  await expect(pn.locator('[data-j66ai]')).toContainText('照管中心安排');
  await pn.locator('[data-j66ok]').click();
  await expect(page.locator('#xtoast')).toContainText('已記錄');
  const L = (await page.evaluate(() => fetch('/api/svc/subsidy').then(r => r.json()))).items;
  const r = L.find(x => x.hid === 1);
  expect(r.d.told).toBe(true); expect(r.d.items).toEqual(['居家無障礙改善', '輔具']); expect(r.d.why).toBe('想省改善的錢'); expect(r.d.ai.qa.length).toBe(1);

  // 售後與待辦：表格可打勾、說明人員選單；復盤看數據＋揪揪摘要
  await page.click('#nav [data-v="after"]');
  await expect(page.locator('#view .j66t tr', { hasText: '林媽媽家' })).toContainText('想省改善的錢');
  await expect(page.locator('#view .j66t [data-j66tk="told"]').first()).toBeChecked();
  await expect(page.locator('#view .j66r .sm')).toContainText('揪揪整理的摘要');
  await expect(page.locator('#view .j66r .sm .j66av')).toBeVisible();

  await fam(page); await m1(page, '保固補貼紀錄');
  await expect(page.locator('#view [data-sub1966told]')).toContainText('門市店員說明過：居家無障礙改善、輔具');
  expect(errs).toEqual([]);
});
