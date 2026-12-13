const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 全端串接（stage2-fullstack，12/04）：同一筆資料從家庭 App 走到門市店員、師傅、長輩本人、門市主管、總部
// 示範只有同一台電腦：換身分＝登出再登入，資料存在同一個資料庫（sql.js 模擬後端）
async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }).then(r => r.status), email);
  await page.goto(url);
}
async function family(page) { await as(page, 'chen@example.com', '/jiujujia/app.html'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); }
const order = (page, id) => page.evaluate(i => (JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders || []).find(o => o.id === i), id);

test('預約修繕：家人送出 → 店員確認派工 → 師傅出發到完工 → 家人看到進度 → 門市主管與總部看得到', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await family(page);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = true; A.S.home = 'parents'; A.go('rb'); });
  await page.click('[data-bkgo=rep]'); await page.click('[data-bkview=room]'); await page.click('[data-bkspace=hr]'); await page.click('[data-bk=next]');
  await page.click('[data-bksym="安裝新的"]'); await page.click('[data-bk=next]'); await page.click('[data-bk=next]');
  await page.locator('[data-s28box=bk5] .s28sl button:not([disabled])').first().click(); await page.click('[data-bk=next]');
  await page.click('[data-bkck=terms]'); await page.click('[data-bkck=elder]'); await page.click('[data-bk=submit]');
  await expect(page.locator('.bk .big')).toHaveText('預約已送出');
  const id = await page.evaluate(() => window.JJJAPP.S.bkDone);
  // 資料在資料庫，不在瀏覽器
  expect(await page.evaluate(() => window.JJJFS.raw.get('jjj_rb'))).toBeNull();
  expect(await page.evaluate(() => globalThis.__DBW.prepare("SELECT COUNT(*) AS n FROM household_docs WHERE k='jjj_rb'").get().n)).toBe(1);

  // 門市店員：報修與保固 → 確認時段並派工
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="repair"]');
  const row = page.locator('#view tr', { hasText: '走道扶手' });
  await expect(row).toContainText('待門市確認');
  await row.locator('select').selectOption({ label: '吳師傅' });
  await row.locator('[data-fsa^="assign"]').click();
  await expect(page.locator('#view tr', { hasText: '走道扶手' })).toContainText('吳師傅處理中');

  // 師傅：今日工單下方的門市指派預約
  await as(page, 'tech@example.com', '/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1');
  const card = page.locator('[data-tsvc]', { hasText: '走道扶手' });
  const steps = ['出發', '我到了', '開始施工', '完工，請長輩驗收'];
  for (let i = 0; i < steps.length; i++) { await card.getByRole('button', { name: steps[i], exact: true }).click(); if (steps[i + 1]) await expect(card.getByRole('button', { name: steps[i + 1], exact: true })).toBeVisible(); }
  await expect(card).toContainText('完工驗收'); await expect(card.locator('button')).toHaveCount(0);

  // 家人：服務進度停在「完工驗收」，App 有通知
  await family(page);
  expect((await order(page, id)).p).toBe(7);
  expect(await page.evaluate(i => window.JJJS4 && window.JJJS4.pos ? window.JJJS4.pos(i) : -1, id)).toBe(7);
  const n = await page.evaluate(() => fetch('/api/home/notifications').then(r => r.json()));
  expect(n.notifications.map(x => x.title).join('｜')).toContain('吳師傅完工');

  // 門市主管：只看自己的門市；總部：全部門市＋機構與企業提案
  await as(page, 'store.mgr@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="svc"]');
  await expect(page.locator('#who')).toContainText('門市主管');
  await expect(page.locator('#view')).toContainText('走道扶手');
  await expect(page.locator('#view')).toContainText('只顯示高雄民族店');
  await expect(page.locator('#view')).not.toContainText('機構與企業提案');
  await expect(page.locator('#nav [data-tab="acct"]')).toHaveCount(0);
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="svc"]');
  await expect(page.locator('#who')).toContainText('總部');
  await expect(page.locator('#view')).toContainText('機構與企業提案');
  await expect(page.locator('#view')).toContainText('吳師傅完工');
  // 每案服務貢獻：財務參數留空時顯示「待填」；總部填工時單價後算出施工成本
  await expect(page.locator('#view')).toContainText('每案服務貢獻與停損門檻');
  await expect(page.locator('#view tr', { hasText: '修繕安裝' }).last()).toContainText('待填');
  await page.fill('[data-fin=labor]', '600'); await page.click('[data-finsave]');
  await expect(page.locator('[data-fin=labor]')).toHaveValue('600');
  await expect(page.locator('#view')).toContainText('$0');
  expect(errs).toEqual([]);
});

test('問門市：家人問能不能修 → 店員在「訊息」回覆 → 家人在我的服務按「繼續預約」', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await family(page);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = true; A.S.home = 'parents'; A.go('rb'); });
  await page.click('[data-bkgo=rep]'); await page.click('[data-bk=oth]');
  await page.click('[data-bkoth="cat|洗衣機"]'); await page.click('[data-bkck=ack]'); await page.click('[data-bk=next]');
  await page.click('[data-bksym="異音"]'); await page.click('[data-bk=next]'); await page.click('[data-bk=ask]');
  await expect(page.locator('#view')).toContainText('店員確認中');

  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="msg"]');
  const row = page.locator('#view tr', { hasText: '能不能修' });
  await expect(row).toContainText('待店員回覆');
  await row.getByRole('button', { name: '原廠可以修' }).click();
  await expect(page.locator('#view tr', { hasText: '能不能修' })).toContainText('店員已回覆');

  await family(page);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.msT2 = 'fix'; A.S.msS = 'all'; A.go('mysvc'); });
  await expect(page.locator('[data-bkres]')).toHaveCount(1);
  await page.click('[data-bkres]');
  await expect(page.locator('#view')).toContainText('希望到府的時間');
  expect(errs).toEqual([]);
});

test('長輩本人：家人送出方案升級 → 林媽媽用自己的帳號同意 → 家人與店員都看到已同意', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await family(page);
  await page.evaluate(() => window.JJJAPP.go('upq'));
  await page.click('[data-up=ck]'); await page.click('[data-up=send]');
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('jjj_up'))).agreed).toBeFalsy();

  await as(page, 'elder@example.com', '/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'eldh');
  await expect(page.locator('#view')).toContainText('林媽媽您好');
  await page.click('[data-eldgo="upel"]');
  await expect(page.locator('#view')).toContainText('申請人：陳小姐');
  await page.click('[data-up=yes]');
  await expect(page.locator('#view')).toContainText('目前沒有要確認的事');

  await family(page);
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('jjj_up'))).agreed).toBe(true);
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="subs"]');
  await expect(page.locator('#view')).toContainText('長輩本人確認');
  await expect(page.locator('#view tr', { hasText: '方案升級' })).toContainText('長輩已同意');
  expect(errs).toEqual([]);
});

test('不同家庭的資料分開存：李小姐看不到陳小姐家的預約', async ({ page }) => {
  await fresh(page); await page.goto('/jiujujia/app.html'); await family(page);
  await page.evaluate(() => localStorage.setItem('jjj_rb', JSON.stringify({ orders: [{ id: 'S9', kind: 'svc', ty: 'ins', title: '測試單', p: 0 }] })));
  await as(page, 'li@example.com', '/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home');
  expect(await page.evaluate(() => localStorage.getItem('jjj_rb'))).toBeNull();
  await family(page);
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('jjj_rb'))).orders[0].id).toBe('S9');
});
