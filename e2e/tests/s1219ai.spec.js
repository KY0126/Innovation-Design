// 12/19 使用者對揪揪 AI 示意回「照這樣改」：規則答不了才問 jjj-ask（Gemini）、AI 回答標示、長回答收起、唸給我聽、自動唸、麥克風、送出失敗可重送、要做事的出揪揪建議卡
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

const STUB = () => {
  window.__said = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u) { if (u.text.trim()) window.__said.push(u); }, cancel() {}, getVoices: () => [{ lang: 'zh-TW', name: 'tw' }] } });
  window.SpeechRecognition = function () { const r = this; r.start = () => setTimeout(() => { r.onresult && r.onresult({ results: [[{ transcript: '貓咪會不會怕夜燈' }]] }); r.onend && r.onend(); }, 50); r.stop = () => {}; };
  navigator.mediaDevices && (navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [] }));
};
const LONG = '冷氣建議每 12 個月清洗一次，家裡有長輩或過敏體質的話可以縮短到半年。清洗包含濾網、蒸發器與排水盤，約 40 分鐘。保固期內由門市安排師傅到府，費用依機型而定，可以先預約師傅到府看現場。';

test('揪問 AI：規則答不了才問 Gemini；AI 回答標示、長回答收起、唸給我聽、建議卡、斷線重送', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.addInitScript(STUB);
  const bodies = []; let mode = 'ok';
  await page.route('**/functions/v1/jjj-ask', async r => {
    if (mode === 'down') return r.abort();
    bodies.push(JSON.parse(r.request().postData()));
    await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ via: 'gemini', tier: 2, t: LONG, f: { q: '冷氣多久清洗一次？', src: '揪居家服務說明', url: '' }, grade: 'g', hand: null, actions: [['預約師傅', 'rb']], model: 'test' }) });
  });
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(1500);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  await page.click('[data-aigo]');
  await expect(page.locator('.vx-bar')).toContainText('揪揪自動唸出回答');
  // 規則答得了：不呼叫 AI
  await page.fill('#aiQ', '揪全家多少錢？'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('.aim').last()).toContainText('11,499');
  expect(bodies.length).toBe(0);
  // 規則答不了：用說的問 → 呼叫 jjj-ask（帶 sid、input voice、history、home）
  await page.click('[data-aivx="mic"]');
  await expect(page.locator('#aiQ')).toHaveValue(/貓咪會不會怕/);
  await page.press('#aiQ', 'Enter');
  const last = page.locator('#aiS .aim').last();
  await expect(last.locator('.aitr-ai')).toHaveText('AI 回答');
  expect(bodies[0].input).toBe('voice'); expect(bodies[0].role).toBe('family'); expect(bodies[0].demo).toBe(true);
  expect(bodies[0].sid).toMatch(/^[0-9a-f-]{36}$/); expect(bodies[0].history.length).toBeGreaterThan(0); expect(bodies[0].home.elder).toBeTruthy();
  // 用說的問 → 自動唸
  await expect.poll(() => page.evaluate(() => window.__said.length)).toBe(1);
  // 長回答收起，按看全部展開
  await expect(last.locator('[data-aiopen]')).toHaveText('看全部 ▾');
  await last.locator('[data-aiopen]').click();
  await expect(page.locator('#aiS .aim').last()).toContainText('可以先預約師傅到府看現場');
  // 依據與建議卡（要做事的不直接帶過去）
  await expect(page.locator('#aiS .aim').last().locator('.aisrc')).toContainText('冷氣多久清洗一次');
  const card = page.locator('#aiS .aim').last().locator('.s85');
  await expect(card).toContainText('揪揪建議');
  await expect(card).toContainText('預約師傅到府');
  // 正在唸 → 按停；再按唸給我聽
  const spk = () => page.locator('#aiS .aim').last().locator('[data-aispk]');
  await expect(spk()).toContainText('正在唸');
  await spk().click();
  await expect(spk()).toHaveText('🔊 唸給我聽');
  await spk().click();
  await expect.poll(() => page.evaluate(() => window.__said.length)).toBe(2);
  // 打字問 → 不自動唸
  await page.fill('#aiQ', '養魚要注意什麼'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('#aiS .aitr-ai')).toHaveCount(2);
  expect(bodies[1].input).toBe('text');
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__said.length)).toBe(2);
  // 不用：記錄進採用紀錄（本機）
  await page.locator('#aiS .aim').last().locator('[data-s85d="reject"]').click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_ai_sug') || '[]').filter(r => r.source === 's85_ask').length)).toBe(1);
  // 斷線：問題留著、可以重送
  mode = 'down';
  await page.fill('#aiQ', '陽台盆栽怎麼放'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('.aifail')).toContainText('沒送出');
  mode = 'ok';
  await page.click('[data-airetry]');
  await expect(page.locator('.aifail')).toHaveCount(0);
  await expect(page.locator('#aiS .aitr-ai')).toHaveCount(3);
  expect(bodies[bodies.length - 1].q).toBe('陽台盆栽怎麼放');
  // 採用：帶到預約師傅頁
  await page.locator('#aiS .aim').last().locator('[data-s85d="adopt"]').click();
  await expect.poll(() => page.evaluate(() => window.JJJAPP.S.stack.slice(-1)[0])).toBe('rb');
  expect(errs).toEqual([]);
});

test('企業後台：AI 管理與 AI 成效讀 jjj-ai-usage 真實彙總；採用紀錄有揪問 AI 建議卡', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  const rows = [{ day, feature: 'ask', route: 'ai', tier: 2, replies: 9, by_rule: 1, tokens_in: 100, tokens_out: 10, cost_est: 0.003, avg_latency_ms: 1400, handed: 1, refused: 0, channel: 'app', input: 'voice' },
    { day, feature: 'insight', route: 'ai', tier: 2, replies: 1, by_rule: 0, tokens_in: 10, tokens_out: 1, cost_est: 0.0002, avg_latency_ms: 900, handed: 0, refused: 0, channel: 'admin', input: 'text' }];
  await page.route('**/functions/v1/jjj-ai-usage*', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ days: 30, rows, total: {} }) }));
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp'); await page.waitForTimeout(1500);
  await page.evaluate(() => window.JJJA.go('aiadm')); await page.waitForTimeout(900);
  const log = page.locator('[data-aiu-log]');
  await expect(log).toContainText('揪揪對話紀錄');
  await expect(log.locator('tr', { hasText: '揪問 AI' })).toContainText('9');
  await expect(log).toContainText('LINE 官方帳號');
  await expect(page.locator('[data-aiu-kpi="0"]')).toContainText('10 則');
  await expect(page.locator('[data-aiu-row]')).toContainText('揪問 AI（家人 App）');
  await expect(page.locator('[data-aiu-split]')).toContainText('Gemini Flash-Lite');
  // 語音／打字篩選（ai_usage_daily 的 input 欄）
  await page.click('[data-aiuin="voice"]');
  await expect(log.locator('tr', { hasText: '合計' })).toContainText('9');
  await expect(log.locator('tr', { hasText: '揪揪洞察' })).toContainText('0');
  await page.click('[data-aiuin="all"]');
  await page.click('[data-aiu="企業後台"]');
  await expect(log.locator('tbody tr')).toHaveCount(2); // 揪揪洞察＋合計
  await page.evaluate(() => window.JJJA.go('aieff')); await page.waitForTimeout(900);
  await expect(page.locator('[data-aiu-eff]')).toContainText('每天誰答的');
  await expect(page.locator('[data-aiu-eff]')).toContainText('平均回覆時間');
  expect(errs).toEqual([]);
});
