const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S80 企業營運資訊平台（2026/12/16 使用者確認示意 S80 第 3 版）：側欄、登入、待確認、調度板、責任與權限、知識庫、負荷分析、家庭檔案、頂列
const login = async (page, who = 'manager@example.com') => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, `#gate [data-demo="${who}"]`); await page.waitForSelector('#nav .grp'); await page.waitForTimeout(1500); return errs;
};
const go = (page, k) => page.evaluate(t => window.JJJA.go(t), k).then(() => page.waitForTimeout(900));

test('登入頁：試點 4 角色可點、擴展期 4 角色灰色點不了、沒有角色切換、頁尾不蓋住清單', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await fresh(page); await page.goto('/jiujujia/admin.html'); await page.waitForSelector('#gate [data-demo]', { state: 'attached' });
  for (const e of ['manager@example.com', 'store.mgr@example.com', 'advisor@example.com', 'tech@example.com']) await expect(page.locator(`#gate [data-demo="${e}"]`)).toHaveCount(1);
  await expect(page.locator('#gate button.soon')).toHaveCount(5); // 區域主管、調度、財務、老闆＋延伸期王主任
  await expect(page.locator('#gate #gExt')).toHaveText('擴展期');
  for (const n of ['區域主管', '調度', '財務', '老闆']) await expect(page.locator('#gate button.soon', { hasText: n }).first()).toContainText('功能擴展中，敬請期待');
  await expect(page.locator('#gate')).toContainText('總部營運（含系統設定）');
  await expect(page.locator('#gate button[data-demo]', { hasText: '系統角色' })).toHaveCount(0);
  await page.click('#gate button.soon >> nth=0', { force: true }); await expect(page.locator('#gate')).toBeVisible();
  // 頁尾在整頁最下面：捲到底後，頁尾在最後一個示範帳號之下，不重疊
  await page.evaluate(() => { const g = document.getElementById('gate'); g.scrollTop = g.scrollHeight; });
  const o = await page.evaluate(() => { const f = document.querySelector('.g-ft').getBoundingClientRect(), l = [...document.querySelectorAll('#gate .soon')].pop().getBoundingClientRect(); return { fTop: f.top, lBottom: l.bottom }; });
  expect(o.fTop).toBeGreaterThanOrEqual(o.lBottom - 1);
});

test('總部後台：頂列鈕 44px 同一條中心線；登入頁導覽鈕 44px', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await fresh(page); await page.goto('/jiujujia/admin.html'); await page.waitForSelector('#gate [data-demo]', { state: 'attached' });
  const g = await page.evaluate(() => { const h = document.querySelector('.g-help').getBoundingClientRect(), l = document.querySelector('.glogo').getBoundingClientRect(); return [h.height, Math.abs((h.top + h.height / 2) - (l.top + l.height / 2))]; });
  expect(g[0]).toBe(44); expect(g[1]).toBeLessThanOrEqual(1.5);
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp'); await page.waitForTimeout(1200);
  const m = await page.evaluate(() => ['#gSearch', '#helpBtn', '#bellBtn', '#swBtn'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.height, r.top + r.height / 2]; }));
  m.forEach(x => expect(x[0]).toBe(44)); const cs = m.map(x => x[1]); expect(Math.max(...cs) - Math.min(...cs)).toBeLessThanOrEqual(1);
});

test('手機寬度：後台頂列不換行；沒有橫向溢出', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await fresh(page); await page.goto('/jiujujia/admin.html'); await page.waitForSelector('#gate [data-demo]', { state: 'attached' });
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp', { state: 'attached' }); await page.waitForTimeout(1500);
  const t = await page.evaluate(() => { const top = document.querySelector('.top'), bs = [...top.querySelectorAll('button')].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect()); return { h: top.getBoundingClientRect().height, tops: bs.map(b => Math.round(b.top)), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; });
  expect(new Set(t.tops).size).toBe(1); expect(t.h).toBeLessThan(80); expect(t.sw).toBeLessThanOrEqual(t.cw + 1);
});

test('今日總覽：3 張卡（待確認、今日工單、售後待辦）可點進清單，保留待回覆揪心願；最近動態第一筆是林媽媽家', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  await expect(page.locator('.today3 .kpi')).toHaveText([/待確認/, /今日工單/, /售後待辦/]);
  await expect(page.locator('#k-wsh')).toContainText('待回覆揪心願');
  await expect(page.locator('#k-appr .n')).toHaveText('3');
  await expect(page.locator('.log2 > div').first()).toContainText('林媽媽家');
  await page.click('#k-appr'); await expect(page.locator('#title')).toHaveText('待確認清單');
  await go(page, 'live'); await page.click('#k-wo'); await expect(page.locator('#view')).toContainText('已篩選：今日工單');
  await go(page, 'live'); await page.click('#k-car'); await expect(page.locator('#title')).toHaveText('售後待辦');
  await go(page, 'live'); await page.click('#k-wsh'); await expect(page.locator('#nav [data-tab="wl"]')).toHaveAttribute('aria-current', 'page');
  expect(errs).toEqual([]);
});

test('側欄：標題兩行不斷行；32 項全部看得到（不收合）；原有分頁都還進得去', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  const lg = await page.evaluate(() => { const l = document.querySelector('.side .logo span'); const r = l.getBoundingClientRect(); const lines = l.innerText.split('\n'); return { lines, w: r.width, sw: document.querySelector('.side').clientWidth }; });
  expect(lg.lines).toEqual(['揪居家', '企業營運資訊平台']); expect(lg.w).toBeLessThan(lg.sw);
  const vis = await page.$$eval('#nav button[data-tab]', bs => bs.every(b => b.getClientRects().length > 0 && getComputedStyle(b).display !== 'none'));
  expect(vis).toBe(true);
  // 原本的分頁都還進得去（12/18 ④ 標題拿掉括號舊名：訂單、路線、評價回饋、師傅與外包廠商、活動與文案）
  for (const [k, t] of [['svc', '訂單'], ['ops', '路線'], ['wl', '評價回饋'], ['partner', '師傅與外包廠商'], ['pkp', '方案與報價'], ['ref', '推薦碼'], ['kidkpi', '活動與文案'], ['ptier', '夥伴費率表'], ['shelf', '店頭商品卡列印']]) {
    await go(page, k); await expect(page.locator('#title')).toContainText(t);
  }
  expect(errs).toEqual([]);
});

test('待確認清單：林媽媽家第一筆；退回要填原因；核准規則與處理紀錄保留', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'store.mgr@example.com'); await go(page, 'appr');
  await expect(page.locator('.apl tbody tr').first()).toContainText('林媽媽家');
  await expect(page.locator('.apl')).toContainText('+NT$300');
  await expect(page.locator('#view')).toContainText('核准規則'); await expect(page.locator('#view [data-aprsave]')).toBeVisible(); await expect(page.locator('#view')).toContainText('處理紀錄');
  await page.click('[data-a80d="D1|no"]'); await expect(page.locator('#toast')).toContainText('退回原因');
  await page.fill('#a80n', '先和陳小姐確認改期時間'); await page.click('[data-a80d="D1|no"]');
  await expect(page.locator('.apl tbody tr').first()).not.toContainText('林媽媽家');
  await expect(page.locator('#view')).toContainText('先和陳小姐確認改期時間');
  expect(errs).toEqual([]);
});

test('調度板：左欄 3 個分頁、與右欄同高；有長輩同意／地區／施工條件／揪揪建議；王女士家不在待指派；採用記到 AI 成效', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'store.mgr@example.com'); await go(page, 'bk');
  await expect(page.locator('#view .subt button')).toHaveText([/預約與派工/, '工單', '派工排程（模擬）']);
  await expect(page.locator('.lp .lpt button')).toHaveText([/待指派/, /派工前確認/, /門市諮詢預約/]);
  const h = await page.evaluate(() => { const a = document.querySelector('.lp').getBoundingClientRect(), b = document.querySelector('.rcol').getBoundingClientRect(); return [a.top, a.bottom, b.top, b.bottom]; });
  expect(Math.abs(h[0] - h[2])).toBeLessThanOrEqual(2); expect(Math.abs(h[1] - h[3])).toBeLessThanOrEqual(2);
  const L = page.locator('.lp .lpb'); await expect(L.locator('.ar').first()).toContainText('林媽媽家'); await expect(L).toContainText('長輩同意'); await expect(L).toContainText('地區'); await expect(L).toContainText('施工條件'); await expect(L).toContainText('揪揪建議'); await expect(L).not.toContainText('王女士家');
  await expect(page.locator('.ar .id').first()).toHaveCSS('white-space', 'nowrap');
  await page.click('.lpt [data-a80dt="派工前確認"]'); await expect(page.locator('.lp')).toContainText('長輩已知悉並同意');
  await page.click('.lpt [data-a80dt="門市諮詢預約"]'); await expect(page.locator('.lp')).toContainText('門市諮詢預約');
  await page.click('[data-a80dp="adopt"]'); await expect(page.locator('#view')).toContainText('已採用');
  await go(page, 'aieff'); await expect(page.locator('#view')).toContainText('dispatch'); await expect(page.locator('#view')).toContainText('W-20261216-01');
  await go(page, 'wo'); await expect(page.locator('#view')).toContainText('到府工單');
  expect(errs).toEqual([]);
});

test('責任與權限：系統設定原 5 個分頁都在，第 6 個是責任與權限，5 個內頁、家人不寫家屬', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page); await go(page, 'sys');
  await expect(page.locator('#view .subt button')).toHaveText(['資料流與系統狀態', '設定中心', '自動化', 'AI 管理', '整合', '常見問題', '情境模板與規則', '營運階段', '關於系統（說明）', '責任與權限']); // 12/18 加 4 個，原 6 個都在
  await page.click('#view .subt [data-tab="rbac"]');
  await expect(page.locator('[data-a80rb]')).toHaveText(['角色定義', 'RACI 責任矩陣', '權限矩陣', '專案管理', '通用規則與待確認']); // S114 加「專案管理」
  await expect(page.locator('#view tbody tr')).toHaveCount(10);
  await page.click('[data-a80rb="RACI 責任矩陣"]'); await expect(page.locator('#view')).toContainText('在家 AR 量測、拍照'); await expect(page.locator('#view')).toContainText('長照 1966 說明（家人問到才說）');
  expect(await page.locator('#view tbody tr:not(.grph)').count()).toBe(21);
  await expect(page.locator('#view thead')).toContainText('家人'); await expect(page.locator('#view .v5a').first()).toBeVisible();
  await page.click('[data-a80rb="權限矩陣"]'); expect(await page.locator('#view tbody tr:not(.grph)').count()).toBe(33); // S114 加 33 專案管理
  await page.click('[data-a80rb="通用規則與待確認"]'); await expect(page.locator('#view')).toContainText('揪揪 AI 沒有核准和送出的權限'); await expect(page.locator('#view')).toContainText('調度中心是全國電子自有，還是外包');
  await expect(page.locator('#view')).not.toContainText('家屬');
  expect(errs).toEqual([]);
});

test('知識庫：種類篩選、新欄位、用到的地方；待補的 AI 草稿可採用，記到 ai_suggestions', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page); await go(page, 'faq');
  await expect(page.locator('.kmsu')).toContainText('家人 App 揪揪'); await expect(page.locator('.kmsu')).toContainText('師傅手機');
  await page.click('[data-fqtab="all"]'); await page.click('[data-fqcat="評估與到府安裝"]');
  await expect(page.locator('#fqT th')).toContainText(['問題', '種類', '可看角色', '版本', '出處', '負責人', '用到', '有幫助', '狀態']);
  await expect(page.locator('.kmsk button')).toHaveText([/全部/, /常見問題/, /安裝手冊/, /話術/, /規則/, /相容性/]);
  await page.click('[data-a80kk="話術"]'); await expect(page.locator('#fqT tr[data-fqc="評估與到府安裝"]:not(.kh):not([hidden])')).toHaveCount(1);
  await page.click('[data-fqtab="gap"]'); await page.click('[data-a80kd] >> nth=0'); await expect(page.locator('#view')).toContainText('72%'); await expect(page.locator('#view')).toContainText('AI 不能發布');
  await page.click('[data-a80kdec="modify"]'); await expect(page.locator('#toast')).toContainText('先改內容');
  await page.click('[data-a80kdec="adopt"]'); await expect(page.locator('#toast')).toContainText('採用');
  const r = await page.evaluate(async () => (await (await fetch('/api/admin/ai-suggestions?source=kms_draft')).json()));
  expect(r.items.length).toBe(1); expect(r.items[0].decision).toBe('adopt'); expect(r.items[0].source).toBe('kms_draft');
  expect(errs).toEqual([]);
});

test('成本與試點成效：分頁列、排班表（週六少 1 位師傅）、ADKAR、業績與分潤；原分頁保留', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page); await go(page, 'kpi');
  await expect(page.locator('#view .subt button')).toHaveText(['試點成效', '負荷分析', 'ADKAR 導入', '改善選項統計', '損益試算（原投資效益）', '供應商端（示意）']); // 12/18 ⑦ 業績與分潤、夥伴費率表搬到「業績歸屬與拆帳」
  await page.click('#view .subt [data-tab="load"]');
  await expect(page.locator('#sched tbody tr')).toHaveCount(9); await expect(page.locator('#sched')).toContainText('週六少 1 位師傅'); await expect(page.locator('#sched .lack')).toHaveCSS('color', 'rgb(212, 0, 60)'); await expect(page.locator('#sched thead th')).toHaveCount(9);
  await expect(page.locator('#view')).toContainText('78%～111%'); // S100：負荷改由損益試算的打平組數算（53～76 組）
  await page.click('#view .subt [data-tab="adkar"]'); await expect(page.locator('#view .pc.dn').first()).toBeVisible(); await expect(page.locator('#view .pc.on').first()).toBeVisible();
  await go(page, 'split'); await expect(page.locator('#view')).toContainText('業績跟著家庭走'); await expect(page.locator('#view .subt')).toContainText('夥伴費率表');
  expect(errs).toEqual([]);
});

test('家庭檔案：家庭總覽進度圈保留、點林媽媽家進檔案；聯絡人遮罩；同意紀錄寫家人；關懷紀錄分頁保留', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'store.mgr@example.com'); await go(page, 'hh');
  await expect(page.locator('#view .jh3').first()).toBeVisible(); await expect(page.locator('#view .subt button')).toHaveText(['家庭檔案', '關懷紀錄']);
  await expect(page.locator('[data-a80hh]').first()).toContainText('林媽媽家');
  await page.click('[data-a80hh] >> nth=0');
  await expect(page.locator('#view')).toContainText('陳小姐'); await expect(page.locator('#view')).toContainText('第一聯絡人'); await expect(page.locator('#view')).toContainText('0912-***-678'); await expect(page.locator('#view')).toContainText('只顯示到路段');
  await page.click('[data-a80ht="設備與保固"]'); await expect(page.locator('#view')).toContainText('家電檔案｜主動提醒');
  await page.click('[data-a80ht="同意紀錄"]'); await expect(page.locator('#view')).toContainText('家人（第一聯絡人）'); await expect(page.locator('#view')).not.toContainText('家屬');
  await page.click('[data-a80ht="存取紀錄"]'); await expect(page.locator('#view')).toContainText('只增不改');
  expect(errs).toEqual([]);
});

test('總部各頁在 1440 與 390 寬度都不橫向溢出', async ({ page }, info) => {
  const errs = await login(page);
  for (const k of ['live', 'appr', 'bk', 'hh', 'sys', 'rbac', 'faq', 'kpi', 'load', 'adkar', 'split']) {
    await go(page, k);
    const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(o, k).toBeLessThanOrEqual(1);
  }
  expect(errs).toEqual([]);
});

test('consultant.html：頂列導覽鈕 44px', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await fresh(page); await page.goto('/jiujujia/consultant.html'); await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForSelector('#nav button'); await page.waitForTimeout(800);
  const h = await page.evaluate(() => document.getElementById('guideBtn').getBoundingClientRect().height); expect(h).toBe(44);
});
