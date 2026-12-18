const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 12/04 同業做法補齊：場域服務包（Best Buy／Urban Company／特力屋）、保養到期清單（ServiceTitan／Housecall Pro）、主管核准（Shopify POS）
async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
}
const fam = async page => { await as(page, 'chen@example.com', '/jiujujia/app.html'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); };

test('場域服務包：家人看得到包含／不包含／你要準備，陸續開放場域有遮罩；師傅看得到可以接的服務包；店員看得到同一份', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page);
  await page.evaluate(() => window.JJJAPP.go('x35'));
  await page.click('[data-spkgo]');
  await expect(page.locator('#view .zpc')).toHaveCount(3);
  await page.click('[data-pkx=std]');
  for (const t of ['包含', '不包含', '你要準備', '設備保固 5 年、施工保固 1 年']) await expect(page.locator('#view [data-pk=std]')).toContainText(t);
  await page.click('[data-pks="1"]');
  await expect(page.locator('#view .xp.dv')).toHaveCount(1); await expect(page.locator('#view .xp .xpl')).toHaveCount(0);
  await as(page, 'tech@example.com', '/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1');
  await page.evaluate(() => window.JJJAPP.go('tacct'));
  await page.click('[data-t3go=tpk]');
  await expect(page.locator('#view h1')).toHaveText('可以接的場域');
  await page.click('[data-tpkp=std]');
  await expect(page.locator('#view h1')).toHaveText('揪夜安｜標準安裝包');
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="prod"]');
  await expect(page.locator('#view')).toContainText('居家改善包');
  expect(errs).toEqual([]);
});

test('保養到期：店員看到該保養的家電，傳提醒或電話確認後代約，代約的單出現在報修與保固', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="after"]');
  await expect(page.locator('#view')).toContainText('保養到期');
  const rows = page.locator('#view tr', { hasText: '待聯絡' });
  const n0 = await rows.count(); expect(n0).toBeGreaterThan(1);
  await rows.first().locator('[data-fscare^="remind"]').click();
  await expect(page.locator('#view tr', { hasText: '已提醒家人' })).toHaveCount(1);
  await page.locator('#view tr', { hasText: '待聯絡' }).first().locator('[data-fscare^="book"]').click();
  await expect(page.locator('#view tr', { hasText: '已預約' })).toHaveCount(1);
  await page.click('#nav [data-v="repair"]');
  await expect(page.locator('#view tr', { hasText: '保養清洗' })).toContainText('待門市確認');
  expect(errs).toEqual([]);
});

test('主管核准：折讓超過門檻送主管，核准後家人看得到；門檻內店員直接折讓；退回要寫原因；門市主管可改規則', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page);
  await page.evaluate(() => localStorage.setItem('jjj_rb', JSON.stringify({ orders: [{ id: 'S1', no: 'S-1', kind: 'svc', ty: 'ins', title: '扶手｜安裝新的', p: 0, created: '2026/12/04' }, { id: 'S2', no: 'S-2', kind: 'svc', ty: 'ins', title: '夜燈｜安裝新的', p: 0, created: '2026/12/04' }] })));
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="repair"]');
  const r1 = () => page.locator('#view tr', { hasText: '扶手' }), r2 = () => page.locator('#view tr', { hasText: '夜燈' });
  await r1().locator('[data-fsamt]').fill('800'); await r1().locator('[data-fsa^="discount"]').click();
  await expect(r1()).toContainText('待主管核准');
  await r2().locator('[data-fsamt]').fill('300'); await r2().locator('[data-fsa^="discount"]').click();
  await expect(r2()).toContainText('折讓 $300');
  await r2().locator('[data-fsa^="assign"]').click();
  await r2().locator('[data-fsa^="cancel"]').click();
  await expect(r2()).toContainText('待主管核准');
  await as(page, 'store.mgr@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="appr"]');
  await expect(page.locator('#view')).toContainText('待核准｜2 件');
  const a1 = page.locator('#view tr', { hasText: '折讓 $800' });
  await a1.locator('[data-apr$="|ok"]').click();
  const a2 = page.locator('#view tr', { hasText: '取消預約' }).first();
  await a2.locator('[data-apr$="|no"]').click();
  await expect(page.locator('#toast')).toContainText('退回要寫原因');
  await page.locator('#view tr', { hasText: '取消預約' }).first().locator('[data-aprn]').fill('師傅已出發，改期就好');
  await page.locator('#view tr', { hasText: '取消預約' }).first().locator('[data-apr$="|no"]').click();
  await expect(page.locator('#view')).toContainText('待核准｜0 件');
  await page.fill('[data-aprr=discount]', '1000'); await page.click('[data-aprsave]');
  await expect(page.locator('[data-aprr=discount]')).toHaveValue('1,000'); // S106 千分位
  await fam(page);
  const O = JSON.parse(await page.evaluate(() => localStorage.getItem('jjj_rb'))).orders;
  expect(O.find(o => o.id === 'S1').discount.amount).toBe(800);
  expect(O.find(o => o.id === 'S2').cancel).toBeFalsy();
  expect(O.find(o => o.id === 'S2').pending).toBeFalsy();
  expect(errs).toEqual([]);
});

test('服務包價格：預設示範價各端一致，總部改了家人 App 跟著變，門市主管只能看', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page);
  await page.evaluate(() => { window.JJJAPP.S.stack.push('spk'); window.JJJ.render(); });
  await expect(page.locator('#view [data-pk=std]')).toContainText('$2,500');
  await page.click('[data-pkx=add]');
  await expect(page.locator('#view [data-pk=add]')).toContainText('$250／公尺');
  await expect(page.locator('#view [data-pk=add]')).toContainText('基本出工費 $750');
  await as(page, 'store.mgr@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="pkp"]');
  await expect(page.locator('#view')).toContainText('門市主管只能查看');
  await expect(page.locator('[data-pkp]')).toHaveCount(0);
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="pkp"]');
  await page.fill('[data-pkp=std]', '2800'); await page.click('[data-pkpsave]');
  await expect(page.locator('[data-pkp=std]')).toHaveValue('2,800'); // S106 千分位
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="prod"]');
  await expect(page.locator('#view')).toContainText('安裝與設定 $2,800');
  await fam(page);
  await page.evaluate(() => { window.JJJAPP.S.stack.push('spk'); window.JJJ.render(); });
  await expect(page.locator('#view [data-pk=std]')).toContainText('$2,800');
  expect(errs).toEqual([]);
});

test('擴展期場域服務包：揪食光、揪團聚、揪清爽各自顯示診斷與三種服務包；揪全家保留整包入口', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page);
  await page.evaluate(() => window.JJJAPP.go('spk'));
  for (const [scene, title, text] of [['1', '廚房用火用電診斷', '瓦斯偵測器'], ['2', '客廳舒適與聯絡診斷', '視訊未接三次'], ['3', '洗衣陽台與熱水器診斷', '一氧化碳與天然氣偵測']]) {
    await page.click(`[data-pks="${scene}"]`); await expect(page.locator('#view .zdiag')).toContainText(title); await expect(page.locator('#view .zdiag')).toContainText(text); await expect(page.locator('#view .zpc:not(.zdiag)')).toHaveCount(3); await expect(page.locator('#view')).toContainText('標準安裝包'); await expect(page.locator('#view')).toContainText('加裝包'); await expect(page.locator('#view')).toContainText('居家改善包');
  }
  await page.click('[data-pks="4"]'); await expect(page.locator('#view .xp.dv')).toHaveCount(1); await expect(page.locator('#view .xp .xpl')).toHaveCount(0); expect(errs).toEqual([]);
});

test('師傅端場域階段：揪夜安可進入服務包，其他場域保留各自名稱與擴展期遮罩', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await as(page, 'tech@example.com', '/jiujujia/app.html'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1'); await page.evaluate(() => window.JJJAPP.go('tacct')); await page.click('[data-t3go=tpk]'); await expect(page.locator('#view')).toContainText('揪食光'); await expect(page.locator('#view')).toContainText('揪團聚'); await expect(page.locator('#view')).toContainText('揪清爽'); await expect(page.locator('#view .xp.dv')).toHaveCount(4); await expect(page.locator('#view')).toContainText('陸續開放（4）'); await page.click('[data-tpkp=std][data-tpkscene="0"]'); await expect(page.locator('#view h1')).toHaveText('揪夜安｜標準安裝包'); await expect(page.locator('#view')).toContainText('感應夜燈'); expect(errs).toEqual([]);
});

test('揪夜安進階影像版：選配服務包完整展示，四項同意未完成前不能送長輩確認', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await fam(page); await page.evaluate(() => window.JJJPHASE_SET(2)); await page.waitForTimeout(300); await page.evaluate(() => window.JJJAPP.go('x31'));
  for (const text of ['擴展期選配', '情境與風險', '設備方向', '標準安裝包', '加裝包', '居家改善包', 'NT$ 2,490', 'NT$ 100／月', '本機錄影不上傳', '異常且長輩未回應才傳截圖', '隨時暫停或刪除']) await expect(page.locator('#view')).toContainText(text);
  await expect(page.locator('[data-x31]')).toHaveCount(4); await expect(page.getByRole('button', { name: '四項都確認後才能送出' })).toBeDisabled(); for (const k of ['a', 'b', 'c', 'd']) await page.click(`[data-x31="${k}"]`); await expect(page.locator('[data-go="x31e"]')).toBeEnabled(); await page.click('[data-go="x31e"]'); await expect(page.locator('#view')).toContainText('要在門口裝一台攝影機嗎？'); await expect(page.locator('#view')).toContainText('臥室和浴室不裝'); await expect(page.locator('#view')).toContainText('影像只存在家裡，不上傳'); expect(errs).toEqual([]);
});

test('Demo 案件 API：支援搜尋、狀態、排序方向與分頁契約', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html?v=20261209u'); await as(page, 'advisor@example.com', '/jiujujia/app.html?v=20261209u'); const result = await page.evaluate(async () => { const r = await fetch('/api/advisor/cases?q=家&status=售後&sort_by=household&sort_order=desc&page=1&page_size=1', { headers: { 'X-JJJ': '1' } }); return { status: r.status, body: await r.json() }; }); expect(result.status).toBe(200); expect(result.body.meta).toMatchObject({ q: '家', status: '售後', sort_by: 'household', sort_order: 'desc', page: 1, page_size: 1 }); expect(result.body.meta.total).toBeGreaterThanOrEqual(1); expect(result.body.cases.length).toBeLessThanOrEqual(1); expect(errs).toEqual([]);
});

test('案件生命週期：封存隱藏、歷程保留並可重新開啟售後', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html?v=20261209u'); await as(page, 'advisor@example.com', '/jiujujia/app.html?v=20261209u'); const before = await page.evaluate(async () => { const r = await fetch('/api/advisor/cases?include_archived=1&page_size=50', { headers: { 'X-JJJ': '1' } }); return (await r.json()).cases.find(c => c.quote || c.plan); }); expect(before).toBeTruthy(); const hid = before.hid;
  const action = async body => page.evaluate(async ({ hid, body }) => { const r = await fetch(`/api/advisor/cases/${hid}/lifecycle`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; }, { hid, body });
  const archived = await action({ action: 'archive', reason: 'E2E 測試封存' }); expect(archived.status).toBe(200); expect(archived.body.lifecycle).toMatchObject({ household_id: hid, archived: 1, status: '已封存' }); const hidden = await page.evaluate(async hid => { const r = await fetch('/api/advisor/cases?page_size=50', { headers: { 'X-JJJ': '1' } }); return (await r.json()).cases.some(c => c.hid === hid); }, hid); expect(hidden).toBeFalsy(); const visible = await page.evaluate(async hid => { const r = await fetch('/api/advisor/cases?include_archived=1&page_size=50', { headers: { 'X-JJJ': '1' } }); return (await r.json()).cases.some(c => c.hid === hid); }, hid); expect(visible).toBeTruthy(); const reopened = await action({ action: 'reopen_aftercare', reason: 'E2E 測試重新開啟' }); expect(reopened.status).toBe(200); expect(reopened.body.lifecycle).toMatchObject({ household_id: hid, archived: 0, status: '售後' }); expect(errs).toEqual([]);
});
