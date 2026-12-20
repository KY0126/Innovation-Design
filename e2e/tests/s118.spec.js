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
