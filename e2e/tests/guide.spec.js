const { test } = require('playwright/test');
const { expect, fresh, tapDemo, navWatch } = require('./helpers');
// 以另一個角色查詢資料：開第二個分頁（同一個瀏覽器，資料共用），查完把登入換回原本的人
async function peek(page, email, path) {
  const ctx = page.context();
  await ctx.route('**/jiujujia/__peek.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><script src="backend.js"></script>' }));
  const p2 = await ctx.newPage();
  await p2.goto('/jiujujia/__peek.html');
  const j = await p2.evaluate(async ([email, path]) => {
    const K = 'jjj_web_sid_v7', keep = localStorage.getItem(K);
    const h = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
    await fetch('/api/auth/login', { method: 'POST', headers: h, body: JSON.stringify({ email, password: 'demo1234' }) });
    const r = await fetch(path, { headers: h }); const out = await r.json();
    if (keep) localStorage.setItem(K, keep); else localStorage.removeItem(K);
    return out;
  }, [email, path]);
  await p2.close();
  return j;
}
module.exports.peek = peek;

const snap = async page => ({
  adv: await peek(page, 'advisor@example.com', '/api/advisor/home'),
  wo: await peek(page, 'manager@example.com', '/api/admin/workorders'),
  bk: await peek(page, 'manager@example.com', '/api/admin/bookings'),
  ov: await peek(page, 'manager@example.com', '/api/admin/overview'),
});
// S67 起導覽只介紹、不代按：原本「完整版導覽」一路代按的資料串接，改成直接操作同樣的畫面按鈕來驗
const click = async (page, sel, ms = 900) => { await page.locator(sel).first().waitFor({ state: 'attached', timeout: 15_000 }); await page.$eval(sel, e => e.click()); await page.waitForTimeout(ms); };
const logout = page => page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }));
async function asApp(page, email) { await logout(page); await page.goto('/jiujujia/app.html'); await tapDemo(page, `[data-demo="${email}"]`); await page.waitForTimeout(2500); }

test('資料串接（原完整版導覽代按的動作）：家人送出、門市店員報價、師傅回報差異與驗收、李小姐一鍵預約，各端即時看到', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(300_000);
  await navWatch(page, 'guide 資料串接');
  const errs = await fresh(page);
  const S = {}, ui = {};
  await asApp(page, 'chen@example.com');
  S.start = await snap(page);
  // ① 陳小姐：診斷、選走道與浴室的改善方式，請門市店員報價
  await page.evaluate(async () => { await JJJ.tourDiag(); JJJ.tourGo(['home', 'b3', 'optA'], 'parents'); }); await page.waitForTimeout(1200);
  for (const sel of ['[data-v5go="hall"]', '[data-v5opt="hall|h_part"]', '[data-v5ok]', '[data-v5ok]', '[data-v5toC]']) await click(page, sel);
  await page.evaluate(() => { JJJ.tourGo(['home', 'b3', 'optA'], 'parents'); JJJ.go('optC'); }); await page.waitForTimeout(1200);
  await click(page, '[data-v5handoff]', 1200);
  S.handoff = await page.evaluate(async () => (await (await fetch('/api/home/handoffs', { headers: { 'X-JJJ': '1' } })).json()).handoffs || []);
  // ② 王小明（門市電腦版）：今天看到待整合報價，案件報價頁看到家庭交付內容，送出正式版本
  await logout(page); await page.goto('/jiujujia/admin.html?next=consultant.html');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForURL(/consultant\.html/, { timeout: 15_000 }); await page.waitForTimeout(2000);
  await page.evaluate(() => { Object.assign(JCON.ST, { view: 'wb' }); JCON.render(); }); await page.waitForTimeout(800);
  ui.kpiQuote = await page.locator('.kpis > *', { hasText: '待整合報價' }).first().innerText();
  await page.evaluate(() => { Object.assign(JCON.ST, { view: 'case', hid: 3, tab: 5 }); JCON.render(); }); await page.waitForTimeout(1200);
  ui.handoffNote = await page.getByText('家庭交付').count();
  await click(page, '[data-q="send"]', 1500);
  // ③ 吳師傅：今日工單是林媽媽家；回報差異；做完全部項目；林媽媽驗收
  await asApp(page, 'tech@example.com');
  ui.techCard = await page.locator('.card.focus').first().innerText();
  await page.evaluate(() => JJJ.tourDiff()); await page.waitForTimeout(1500);
  S.diff = await snap(page);
  await page.evaluate(() => JJJ.tourFinish()); await page.waitForTimeout(1500);
  await page.evaluate(() => JJJ.tourAccept()); await page.waitForTimeout(2000);
  S.accept = await snap(page);
  // ④ 李小姐：家電檔案一鍵預約維護
  await asApp(page, 'li@example.com');
  await page.evaluate(() => { JJJ.tourGo(['home', 'm2'], 'parents'); JJJ.go('hf'); }); await page.waitForTimeout(1500);
  await click(page, '[data-rbook]', 1500);
  S.book = await snap(page);
  // ---- 資料串接 ----
  // 工單編號含日期（W-年月日-序號），改用家庭＋類型找，避免跨日或時區不同對不到
  const W = s => s.wo.orders.find(o => o.household === '林媽媽家' && o.kind === '到府安裝' && /^W-\d{8}-06$/.test(o.code));
  // ① 消費者端送出 → 門市店員端「待整合報價」收到
  expect(S.handoff.length, '消費者端送出的改善選擇有存下來').toBeGreaterThan(0);
  expect(S.handoff[0].items.map(i => i.space).join('、'), '交付內容含走道與浴室').toMatch(/走道.*浴室|浴室.*走道/);
  expect(ui.kpiQuote, '門市店員端「今天」看得到待整合報價').toMatch(/待整合報價\s*[1-9]/);
  expect(ui.handoffNote, '門市店員端報價頁顯示家庭交付內容').toBeGreaterThan(0);
  // ② 企業管理端派的工單 → 師傅端今日工單
  expect(ui.techCard, '吳師傅今日工單是林媽媽家').toContain('林媽媽');
  // ③ 師傅回報差異 → 門市店員端待審差異 +1、工單多一筆差異
  expect(S.diff.adv.kpi.review - S.start.adv.kpi.review, '門市店員待審差異 +1').toBe(1);
  expect((W(S.diff).diffs || []).length - (W(S.start).diffs || []).length, '工單差異紀錄 +1').toBe(1);
  // ④ 長輩驗收 → 工單完成、企業管理端關懷中家庭 +1
  expect(W(S.start).status).toBe('已指派');
  expect(W(S.accept).status, '驗收後工單變成已完成').toBe('已完成');
  expect(S.accept.ov.kpi.caring - S.start.ov.kpi.caring, '關懷中家庭 +1').toBe(1);
  // ⑤ 李小姐一鍵預約維護 → 企業管理端多一張待確認的維護工單
  const before = new Set(S.accept.wo.orders.map(o => o.code));
  const added = S.book.wo.orders.filter(o => !before.has(o.code));
  expect(added.map(o => `${o.kind}｜${o.status}｜${o.household}`), '企業管理端收到新的維護工單').toEqual([expect.stringMatching(/設備維護｜待確認｜李先生家/)]);
  await info.attach('sync.json', { body: JSON.stringify({ ui, handoff: S.handoff, review: [S.start.adv.kpi.review, S.diff.adv.kpi.review], W06: [W(S.start).status, W(S.accept).status], added }, null, 1), contentType: 'application/json' });
  expect(errs).toEqual([]);
});
