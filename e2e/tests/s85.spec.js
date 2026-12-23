const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const SAT = (() => { const d = new Date(); d.setDate(d.getDate() + (((6 - d.getDay()) + 7) % 7 || 7)); return `${d.getMonth() + 1}/${d.getDate()}`; })(); // S130：建議時段改成下一個星期六，不寫死日期
// S85 揪揪建議卡（App 與企業管理端）：每端看得到卡片，按「採用／修改／不用」才記錄（本機 jjj_ai_sug；雲端函式連不到也不影響畫面）
const recs = page => page.evaluate(() => JSON.parse(localStorage.getItem('jjj_ai_sug') || '[]'));

test('S85／S87 家人：首頁一行提醒，點開抽屜按「先不用」記錄並 30 天不再出現', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(600);
  const row = page.locator('[data-s87="a1"]'); await expect(row).toContainText('客廳冷氣該清洗了');
  await expect(page.locator('[data-s85="a1"]')).toHaveCount(0);
  await row.click();
  const c = page.locator('#s87sh [data-s85="a1"]'); await expect(c).toContainText('上次清洗');
  await c.locator('[data-s85d="reject"]').click();
  await expect(page.locator('#s87sh')).toHaveCount(0);
  const r = await recs(page); expect(r.length).toBe(1); expect(r[0].source).toBe('s85_maint'); expect(r[0].decision).toBe('reject');
  await expect(row).toHaveCount(0);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(400);
  await expect(page.locator('[data-s87="a1"]')).toHaveCount(0);
  // S87b：Demo 的「先不用」只藏到重新登入
  await page.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'logout'; document.getElementById('view').appendChild(b); b.click(); }); await page.waitForTimeout(800);
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(600);
  await expect(page.locator('[data-s87="a1"]')).toContainText('客廳冷氣該清洗了');
  expect(errs).toEqual([]);
});

test('S87 家人：抽屜按「一鍵預約」先記錄採用，再接到原本的預約保養', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(600);
  await page.$eval('[data-s87="a1"]', e => e.click());
  await page.$eval('#s87sh [data-s85d="adopt"]', e => e.click()); await page.waitForTimeout(400);
  await expect(page.locator('#s87sh')).toHaveCount(0);
  const r = await recs(page); expect(r.map(x => x.decision)).toEqual(['adopt']);
  await expect(page.locator('#view')).toContainText('預約師傅到府');
  expect(errs).toEqual([]);
});

test('S92 家人：「預約下週六上午」直接到確認送出，送出後首頁那一行只看進度、不再出現預約鈕', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(600);
  await page.$eval('[data-s87="a1"]', e => e.click());
  await expect(page.locator('#s87sh [data-s85d="adopt"]')).toHaveText(`預約 ${SAT} 上午`);
  await page.$eval('#s87sh [data-s85d="adopt"]', e => e.click()); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText(`${SAT}（六）09:00–11:00`);
  await expect(page.locator('#view [data-bk="submit"]')).toBeVisible();
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(500);
  await expect(page.locator('[data-s87="a1"]')).toContainText('預約還沒送出');
  await page.$eval('[data-s87="a1"]', e => e.click()); await page.$eval('#s87sh [data-s85d="adopt"]', e => e.click()); await page.waitForTimeout(600);
  for (let i = 0; i < 3 && await page.locator('[data-bk="submit"].off').count(); i++) { await page.locator('[data-bkck]:not([aria-pressed="true"]):not([aria-checked="true"])').first().click(); await page.waitForTimeout(250); }
  await page.$eval('[data-bk="submit"]', e => e.click()); await page.waitForTimeout(500);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(500);
  await expect(page.locator('[data-s87="a1"]')).toContainText(`已預約 ${SAT}（六）09:00–11:00｜等門市確認`);
  await page.$eval('[data-s87="a1"]', e => e.click());
  await expect(page.locator('#s87sh [data-s92="done"]')).toContainText('單號');
  await expect(page.locator('#s87sh [data-s85d="adopt"]')).toHaveCount(0);
  await page.$eval('#s87sh [data-s92="svc"]', e => e.click()); await page.waitForTimeout(400);
  await expect(page.locator('#s87sh')).toHaveCount(0);
  const o = await page.evaluate(() => (JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders || []).filter(x => x.from === 's87'));
  expect(o.length).toBe(1);
  expect(errs).toEqual([]);
});

test('S87 家人：有綁 Demo LINE 時推一次保養提醒，並讀回在 LINE 按的決定', async ({ page }) => {
  const errs = await fresh(page);
  const pushes = [];
  await page.route('**/functions/v1/demo-push', async (rt) => { pushes.push(JSON.parse(rt.request().postData() || '{}')); await rt.fulfill({ status: 200, contentType: 'application/json', body: '{"sent":true}' }); });
  await page.route('**/functions/v1/jjj-ai-decide?action=last*', rt => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, last: { d: 'modify', slot: '12/21（日）上午', at: new Date().toISOString() } }) }));
  await page.goto('/jiujujia/app.html');
  await page.evaluate(() => localStorage.setItem('jjj_demo_line', JSON.stringify({ code: '123456', bound: true, at: Date.now(), off: {} })));
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(800);
  await expect(page.locator('[data-s87="a1"]')).toContainText('在 LINE 已改約 12/21（日）上午');
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(400);
  expect(pushes.filter(p => p.kind === 'maint').length).toBe(1);
  expect(errs).toEqual([]);
});

test('S85 師傅：今日工單排順序、出發前簡報都有卡片，按「照這個順序」記錄採用', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="tech@example.com"]');
  const c0 = page.locator('[data-s85="c0"]'); await expect(c0).toContainText('24 公里', { timeout: 10000 });
  await c0.locator('[data-s85d="adopt"]').click();
  await expect(c0.locator('[data-s85d="adopt"]')).toHaveAttribute('aria-pressed', 'true');
  expect((await recs(page))[0]).toMatchObject({ source: 's85_route', decision: 'adopt' });
  await page.click('#view .card.focus');
  await expect(page.locator('[data-s85="c1"]')).toContainText('出發前看一下');
  expect(errs).toEqual([]);
});

test('S85 店員：今日案件有到店前簡報；總部：派工建議有理由、即時總覽有 AI 採用紀錄', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html'); await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
  const b1 = page.locator('[data-s85="b1"]'); await expect(b1).toContainText('到店前簡報', { timeout: 15000 });
  await b1.locator('[data-s85d="modify"]').click();
  expect((await recs(page))[0]).toMatchObject({ source: 's85_brief', decision: 'modify' });
  await page.$eval('[data-acc="out"]', b => b.click()); await page.$eval('[data-acc="out"]', b => b.click());
  await page.waitForURL(/admin\.html/); await tapDemo(page, '#gate [data-demo="manager@example.com"]');
  const d1 = page.locator('[data-s85="d1"]'); await expect(d1).toContainText('揪揪 AI 採用紀錄', { timeout: 15000 });
  await expect(d1).toContainText('其中 1 筆是這台裝置剛按的');
  expect(errs).toEqual([]);
});

// 12/21 模擬上線（使用者對示意 v2 回「照這樣改」）：模擬上線分頁讀雲端模擬紀錄、表格下方每週採用率；真實紀錄分頁只算真實操作
test('S85 模擬上線：分頁、示範標示、30 天數字與每週採用率，切到真實紀錄', async ({ page }) => {
  const errs = await fresh(page);
  const sim = { total: 1005, by: { s85_maint: { total: 360, adopt: 223, modify: 36, reject: 101 }, s85_ask: { total: 240, adopt: 132, modify: 36, reject: 72 } }, weeks: [{ n: 221, am: 163 }, { n: 261, am: 199 }, { n: 258, am: 211 }, { n: 265, am: 223 }] };
  await page.route('**/functions/v1/jjj-ai-decide?action=stats*', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, total: 2, by: { s85_maint: { total: 2, adopt: 1, modify: 0, reject: 1 } }, sim }) }));
  await page.goto('/jiujujia/admin.html'); await tapDemo(page, '#gate [data-demo="manager@example.com"]');
  const d1 = page.locator('[data-s85="d1"]');
  await expect(d1).toContainText('模擬上線（示範資料）：假設 1 家門市、120 戶家庭使用 30 天，共 1,005 筆建議', { timeout: 15000 });
  await expect(d1).toContainText('近 30 天');
  await expect(d1.locator('tr', { hasText: '保養到期建議' })).toContainText('360');
  await expect(d1.locator('tr', { hasText: '保養到期建議' })).toContainText('72%');
  await expect(d1.locator('.s85trend svg')).toHaveAttribute('aria-label', '每週採用率 74、76、82、84%');
  await d1.locator('[data-s85tab="real"]').click();
  await expect(d1.locator('[data-s85tab="real"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(d1).toContainText('真實紀錄：你和試用家庭實際按的採用／修改／不用，共 2 筆');
  await expect(d1.locator('tr', { hasText: '保養到期建議' })).toContainText('50%');
  await expect(d1.locator('.s85trend')).toHaveCount(0);
  expect(errs).toEqual([]);
});

// 12/21 成效圖表（使用者對示意 v2 回「照這樣改」）：模擬上線分頁下方 5 張圖，數字由雲端彙總；真實紀錄分頁不顯示
test('S85 成效圖表：原因、省時、建議變成行動、各角色、時段', async ({ page }) => {
  const errs = await fresh(page);
  const hr = new Array(24).fill(0); hr[21] = 188; hr[20] = 96;
  const sim = { total: 1005, by: { s85_maint: { total: 360, adopt: 223, modify: 36, reject: 101 }, s85_ask: { total: 240, adopt: 132, modify: 36, reject: 72 } }, weeks: [{ n: 221, am: 163 }, { n: 265, am: 223 }],
    rej: [['長輩說還不用', 34], ['這台準備換新', 30]], mod: [['換一個時段', 19]],
    funnel: { s85_maint: { n: 360, am: 259, booked: 227, done: 199, amt: 377901 }, s85_ask: { n: 240, am: 168, booked: 124, done: 111, amt: 526189 } },
    role: { family: { n: 600, am: 427, lat: 157, line: 58 }, advisor: { n: 180, am: 166, lat: 27.5, line: 0 } }, hr: { family: hr } };
  await page.route('**/functions/v1/jjj-ai-decide?action=stats*', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, total: 0, by: {}, sim }) }));
  await page.goto('/jiujujia/admin.html'); await tapDemo(page, '#gate [data-demo="manager@example.com"]');
  const d1 = page.locator('[data-s85="d1"]');
  await expect(d1.locator('[data-s85chart]')).toHaveCount(5, { timeout: 15000 });
  await expect(d1.locator('[data-s85chart="why"]')).toContainText('長輩說還不用');
  // 省時：保養 (223+36)×5 分＋揪問 (132+36)×5 分 = 2,135 分 ≈ 21.6＋14.0 小時
  await expect(d1.locator('[data-s85chart="save"] .s85big b')).toHaveText('35.6');
  await expect(d1.locator('[data-s85chart="funnel"]')).toContainText('NT$377,901');
  await expect(d1.locator('[data-s85chart="funnel"]')).toContainText('227（88%）');
  await expect(d1.locator('[data-s85chart="role"]')).toContainText('處理 2.6 小時｜LINE 處理 58%');
  await expect(d1.locator('[data-s85chart="role"]')).toContainText('處理 28 分鐘');
  await expect(d1.locator('[data-s85chart="hours"] .s85hm')).toHaveAttribute('aria-label', '各角色每小時處理次數：家人最多在 21 點');
  await d1.locator('[data-s85tab="real"]').click();
  await expect(d1.locator('[data-s85chart]')).toHaveCount(0);
  expect(errs).toEqual([]);
});
