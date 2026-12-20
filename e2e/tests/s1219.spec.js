// 12/19 使用者「全部照這樣改」：揪揪朗讀（用說的問就自動唸、唸給我聽）、分析工作區揪揪洞察、畫面不用「→」「＝」
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

// 假的 speechSynthesis／SpeechRecognition：記下唸了什麼
const STUB = () => {
  window.__said = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u) { if (u.text.trim()) window.__said.push(u); }, cancel() {}, getVoices: () => [{ lang: 'zh-TW', name: 'tw' }] } });
  window.SpeechRecognition = function () { const r = this; r.start = () => setTimeout(() => { r.onresult && r.onresult({ results: [[{ transcript: '我媽晚上常常起來上廁所，走廊很暗' }]] }); r.onend && r.onend(); }, 50); r.stop = () => {}; };
  navigator.mediaDevices && (navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [] }));
};

test('揪揪朗讀：用說的問就自動唸，打字不自動唸；每則可按唸給我聽、可停；開關與語速', async ({ page }) => {
  const errs = await fresh(page);
  await page.addInitScript(STUB);
  await page.route('**/functions/v1/jjj-pick-chat', r => r.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(600);
  await page.evaluate(() => { const J = window.JJJ; J.S.svq = { step: 0, who: [], worry: [], room: [], mob: [], manual: true }; J.tourGo([J.S.stack[0], 'svq']); });
  await page.click('.pkseg [data-pk="chat"]');
  await expect(page.locator('.vx-bar')).toContainText('揪揪自動唸出回答');
  await expect(page.locator('.vx-bar .vx-sw')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#pkS .vx-spk').first()).toHaveText('🔊 唸給我聽');
  // 打字：不自動唸
  await page.fill('#pkQ', '我爸自己住');
  await page.click('#pkForm button[type=submit]');
  await expect(page.locator('#pkS .aim:not(.me)')).toHaveCount(2, { timeout: 15_000 });
  expect(await page.evaluate(() => window.__said.length)).toBe(0);
  // 用說的：自動唸最新一則
  await page.click('[data-pk="mic"]');
  await expect(page.locator('#pkQ')).toHaveValue(/走廊很暗/);
  await page.click('#pkForm button[type=submit]');
  await expect(page.locator('#pkS .aim:not(.me)')).toHaveCount(3, { timeout: 15_000 });
  await expect.poll(() => page.evaluate(() => window.__said.length)).toBe(1);
  await expect(page.locator('#pkS .vx-spk.on')).toContainText('正在唸');
  const last = await page.locator('#pkS .aim:not(.me)').last().innerText();
  expect(last).toContain((await page.evaluate(() => window.__said[0].text)).slice(0, 6));
  // 按停、再按唸給我聽
  await page.locator('#pkS .vx-spk.on').click();
  await expect(page.locator('#pkS .vx-spk.on')).toHaveCount(0);
  await page.locator('#pkS .vx-spk').first().click();
  await expect.poll(() => page.evaluate(() => window.__said.length)).toBe(2);
  // 語速慢、關掉自動唸
  await page.click('.vx-bar [data-r="0.7"]');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_tts_v1')).rate)).toBe(0.7);
  await page.click('.vx-bar .vx-sw');
  await expect(page.locator('.vx-bar .vx-sw')).toHaveAttribute('aria-checked', 'false');
  expect(errs).toEqual([]);
});

const V = (id, at, title, views, likes) => ({ id, at, title, views, likes, sec: 40, comments: 0 });
const day = n => new Date(Date.parse('2026-12-16T04:00:00Z') - n * 864e5).toISOString();
const SP = { ok: true, peers: [], instagram: { account: {}, posts: [], deep: { hashtags: [] } }, youtube: { channel: { subs: 1 }, periods: [], videos: [
  V('c1', day(1), '浴室防滑怎麼選？ #全國電子 #熱水器', 50000, 900), V('c2', day(10), '熱水器保養 #全國電子 #熱水器', 40000, 800),
  V('c3', day(20), '冷氣清洗 #冷氣', 3000, 60), V('c4', day(30), '冷氣變頻 #冷氣', 2000, 40), V('c5', day(40), '冷氣安裝 #冷氣', 1000, 20),
  V('p1', day(100), '電視開箱 #電視', 1200000, 30000), V('p2', day(120), '冷氣推薦 #冷氣', 9000, 200), V('p3', day(150), '瓦斯爐 #熱水器', 8000, 150)
] } };

test('分析工作區揪揪洞察：近 90 天和前 90 天比、哪一類帶動變化、問揪揪附依據、建議素材轉給行銷、看前 3 支', async ({ page }) => {
  const errs = await fresh(page);
  await page.route('**/functions/v1/social-public**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(SP) }));
  await page.route('**/functions/v1/jjj-insight', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ via: 'rule' }) }));
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.locator('#nav [data-tab]', { hasText: '分析工作區' }).first().click();
  await page.click('[data-s115-src="yt"]');
  const P = page.locator('.s115ins');
  await expect(P).toContainText('揪揪洞察');
  await expect(P.locator('.ik').nth(1)).toContainText('5 支');
  await expect(P.locator('.ik').nth(2)).toContainText('▼'); // 前期有破百萬，平均掉
  await expect(P.locator('.isay img')).toHaveAttribute('src', /揪揪頭像/);
  await expect(P.locator('.isay')).toContainText('破百萬');
  await expect(P.locator('.idv tbody tr').first()).toContainText('視聽娛樂');
  await expect(P).not.toContainText('→'); await expect(P).not.toContainText('＝');
  await page.click('[data-s115-ins="why"]');
  await expect(page.locator('#biAsk')).toBeVisible();
  await expect(page.locator('#biMsgs .a').last()).toContainText('依據：全國電子 YouTube 逐支影片 8 支');
  await expect(page.locator('#biMsgs .biar img').first()).toHaveAttribute('src', /揪揪頭像/);
  await page.click('#biAsk [data-bi-close]');
  await page.click('[data-s115-ins="next"]');
  await expect(page.locator('#biMsgs .a').last()).toContainText('建議下一支素材');
  await expect(page.locator('#biMsgs .a').last()).toContainText('廚房衛浴');
  await page.click('[data-s115-pm]');
  await expect(page.locator('[data-s115-pm]')).toContainText('已轉給');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_pm') || localStorage.getItem(Object.keys(localStorage).find(k => /pm/.test(k)))).tasks[0].name)).toContain('YouTube 素材');
  await page.click('#biAsk [data-bi-close]');
  await page.click('[data-s115-ins="top"]');
  await expect(page.locator('#s115dr')).toContainText('浴室防滑怎麼選');
  expect(errs).toEqual([]);
});

test('畫面不用「→」「＝」：後台流程改編號膠囊、前後改用劃掉與粗體', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await expect.poll(() => page.evaluate(() => !!window.G20)).toBe(true);
  const h = await page.evaluate(() => G20.st('A｜B｜C') + G20.cmp(1, 2));
  expect(h).toContain('g20st'); expect(h).toContain('g20old'); expect(h).not.toContain('→');
  expect(await page.locator('#view').innerText()).not.toMatch(/[→＝]/);
  expect(errs).toEqual([]);
});

test('揪揪洞察 S115g：jjj-insight 回 Gemini 版就換掉說明並標「AI 撰寫」，依據那行保留；送出的只有彙總數字', async ({ page }) => {
  const errs = await fresh(page);
  const sent = [];
  await page.route('**/functions/v1/social-public**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(SP) }));
  await page.route('**/functions/v1/jjj-insight', r => { const b = JSON.parse(r.request().postData() || '{}'); sent.push(b);
    const out = b.kind === 'line' ? { via: 'gemini', summary: '這期影片變多，但每支平均變少。' } : b.kind === 'why' ? { via: 'gemini', summary: '前期有爆款，這期沒有。', reasons: ['視聽娛樂少了破百萬那支'] } : { via: 'gemini', summary: '廚房衛浴值得多拍。', idea: { topic: '廚房衛浴', title: '熱水器怎麼選？', tags: ['#熱水器'], shoot: '門市店員示範', when: '週三' } };
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(out) }); });
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.locator('#nav [data-tab]', { hasText: '分析工作區' }).first().click();
  await page.click('[data-s115-src="yt"]');
  await expect(page.locator('.s115ins .isay')).toContainText('這期影片變多，但每支平均變少。');
  await expect(page.locator('.s115ins .isay .aitag')).toHaveText('AI 撰寫');
  expect(sent[0].kind).toBe('line'); expect(sent[0].facts.cur.n).toBe(5); expect(JSON.stringify(sent[0])).not.toMatch(/comment|留言者/);
  await page.click('[data-s115-ins="why"]');
  await expect(page.locator('#biMsgs .a').last()).toContainText('視聽娛樂少了破百萬那支');
  await expect(page.locator('#biMsgs .a').last()).toContainText('依據：全國電子 YouTube 逐支影片 8 支');
  await page.click('#biAsk [data-bi-close]');
  await page.click('[data-s115-ins="next"]');
  await expect(page.locator('#biMsgs .a').last()).toContainText('熱水器怎麼選？');
  await expect(page.locator('#biMsgs [data-s115-pm]')).toBeVisible();
  expect(errs).toEqual([]);
});
