const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S115 分析工作區加社群資料（12/18 使用者「照這樣改完，開 PR 後自動合併」）：資料切換、往下鑽／回上一層、點格子看影片、補抓後顯示
const V = (id, at, title, views, likes) => ({ id, at, title, views, likes, sec: 40, comments: 0 });
const SP = {
  ok: true, peers: [{ key: 'tk3c', brand: '燦坤', group: 'store', youtube: { channel: { subs: 3020 }, periods: [{ months: 12, videos: 5, views: 5000, ad: { views: 0 }, organic: { avg: 1000 } }] }, instagram: { account: { followers: 4000 }, posts: [{ at: new Date().toISOString(), type: 'REELS', likes: 20, comments: 2 }], periods: [] } }],
  youtube: { channel: { subs: 10200 }, periods: [{ months: 12, videos: 3, views: 3000, ad: { views: 0 }, organic: { avg: 900 } }], videos: [
    V('a1', '2025-03-02T04:00:00Z', '冷氣破盤 #開學優惠 #全國電子', 900, 30), V('a2', '2026-05-02T04:00:00Z', '除濕機怎麼選 #家電知識', 1200, 40), V('a3', '2026-07-02T04:00:00Z', '#開學季 筆電推薦', 800, 20)] },
  instagram: { account: { username: 'elife_mall', followers: 7525 }, posts: [{ at: new Date().toISOString(), type: 'REELS', likes: 10, comments: 1 }], deep: { hashtags: [{ tag: '#全國電子', posts: 50, per_post: 8.7 }, { tag: '#開學優惠', posts: 5, per_post: 4 }] } },
};
test('分析工作區切到 YouTube hashtag：往下鑽、回上一層、點格子看影片；內文顯示補抓後', async ({ page }) => {
  const errs = await fresh(page);
  await page.route('**/functions/v1/social-public**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(SP) }));
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.locator('#nav [data-tab]', { hasText: '分析工作區' }).first().click();
  await expect(page.locator('#biWs')).toBeVisible();
  await page.click('[data-s115-src="yt"]');
  await expect(page.locator('.s115 .mx')).toBeVisible();
  await expect(page.locator('[data-s115-dn="促銷檔期"]')).toBeVisible();
  await page.click('[data-s115-dn="促銷檔期"]');
  await expect(page.locator('.s115 .bc')).toContainText('促銷檔期');
  await expect(page.locator('[data-s115-dn]')).toHaveCount(0); // hashtag 已是最細
  await expect(page.locator('.s115 .mx')).toContainText('#開學優惠');
  await page.click('[data-s115-up]');
  await page.locator('[data-s115-cell="知識教學|"]').click();
  await expect(page.locator('#view')).toContainText('除濕機怎麼選');
  await page.click('[data-s115-src="text"]');
  await expect(page.locator('.s115 .empty')).toContainText('還沒有資料');
  await page.click('[data-s115-src="peeryt"]');
  await expect(page.locator('.s115 .mx')).toContainText('燦坤');
  await page.click('[data-s115-src="store"]');
  await expect(page.locator('#biWs')).toBeVisible();
  expect(errs).toEqual([]);
});
