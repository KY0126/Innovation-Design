const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S118 留言輿情只算頂層留言（12/20 使用者「只記錄使用者第一次留言，後續回復訊息不納入計算」）
const CM = { ok: true, total: 45722, top_level: 45722, replies: 19814, all: 65536, summary: { by_sentiment: { 正面: 9000, 中立: 30000, 負面: 3000, 未分類: 3722 }, by_topic: { 價格: 1200, 服務: 800 } } };
test('留言輿情只算頂層留言，加註記並列出回覆數', async ({ page }) => {
  const errs = await fresh(page);
  await page.route('**/functions/v1/social-public**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(r.request().url().includes('comments=1') ? CM : { ok: true }) }));
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.locator('#nav [data-tab]', { hasText: '分析工作區' }).first().click();
  await page.click('[data-s115-src="cm"]');
  const pn = page.locator('.panel', { hasText: '留言輿情' }).last();
  await expect(pn).toContainText('已抓 45,722 則留言');
  await expect(pn).toContainText('只記錄使用者第一次留言，後續回覆訊息不納入計算（另有 19,814 則回覆）');
  if (process.env.SHOT) await pn.screenshot({ path: process.env.SHOT });
  expect(errs).toEqual([]);
});
// S119 問揪揪（12/20 使用者「照這樣改」示意 S119 v1）：點常用問題、打字按 Enter、AI 回答附代表留言、429 顯示稍後再問
test('留言輿情問揪揪：常用問題、打字送出、代表留言、問太多次', async ({ page }) => {
  const errs = await fresh(page);
  const asked = [];
  let n = 0;
  await page.route('**/functions/v1/social-public**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(r.request().url().includes('comments=1') ? CM : { ok: true }) }));
  await page.route('**/functions/v1/jjj-comment-ask**', r => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    asked.push(JSON.parse(r.request().postData()));
    if (++n === 3) return r.fulfill({ status: 429, headers: { 'access-control-allow-origin': '*' }, body: '{}' });
    r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ answer: '最多人提到送貨安裝等太久。', quotes: [{ text: '冷氣等兩週還沒裝', sentiment: '負面', video_title: '冷氣破盤' }], stats: { n_sampled: 200, by_sentiment: { 負面: 80 } }, via: n === 1 ? 'ai' : 'rule' }) });
  });
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.locator('#nav [data-tab]', { hasText: '分析工作區' }).first().click();
  await page.click('[data-s115-src="cm"]');
  const box = page.locator('.cmask');
  await box.locator('[data-s115-askp="負面留言多在哪支影片？"]').click();
  await expect(box).toContainText('揪揪：最多人提到送貨安裝等太久。');
  await expect(box.locator('.aitag')).toHaveCount(1);
  await expect(box.locator('.cmq')).toContainText('冷氣等兩週還沒裝');
  await expect(box).toContainText('這次讀了 200 則抽樣留言');
  if (process.env.SHOT2) await page.locator('.panel', { hasText: '留言輿情' }).last().screenshot({ path: process.env.SHOT2 });
  await box.locator('[data-s115-askq]').fill('門市服務評價如何？');
  await box.locator('[data-s115-askq]').press('Enter');
  await expect(box.locator('.aitag')).toHaveCount(0);
  await expect(box.locator('[data-s115-askq]')).toHaveValue('門市服務評價如何？');
  await box.locator('[data-s115-askgo]').click();
  await expect(box).toContainText('這個小時問太多次了');
  expect(asked.map(x => x.q)).toEqual(['負面留言多在哪支影片？', '門市服務評價如何？', '門市服務評價如何？']);
  expect(asked.every(x => x.acct === 'elife')).toBe(true);
  expect(errs).toEqual([]);
});
