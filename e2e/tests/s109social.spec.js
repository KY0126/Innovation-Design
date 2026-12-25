const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S109：活動與文案 › 社群公開數據（全國電子與競品 YouTube／IG 公開數字）。用合成資料當假回應，不打外網
const body = JSON.stringify(require('./fixtures/social-public.js')());
async function open(page, route) {
  await page.route('**/functions/v1/social-public*', route);
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.click('#nav [data-tab="kidkpi"]'); await page.click('#view .subt button:has-text("社群公開數據")');
  return errs;
}
const ok = r => r.fulfill({ status: 200, contentType: 'application/json', body });

test('社群公開數據：重點卡、熱圖、Top 10 標題連到影片（≤3 分開 Shorts）、標題有跳脫', async ({ page }) => {
  const errs = await open(page, ok);
  const v = page.locator('#view');
  await expect(v).toContainText('YouTube 訂閱'); await expect(v).toContainText('120,600');
  await expect(v).toContainText('什麼時候發'); await expect(v).toContainText('自然內容 Top 10'); await expect(v).toContainText('IG 互動 Top 10');
  const a = v.locator('a[href^="https://www.youtube.com/"]');
  expect(await a.count()).toBeGreaterThan(5);
  for (const el of await a.all()) { const h = await el.getAttribute('href'); expect(h).toMatch(/\/(shorts\/|watch\?v=)/); expect(await el.getAttribute('target')).toBe('_blank'); expect(await el.getAttribute('rel')).toContain('noopener'); }
  expect(await v.locator('a[href*="/shorts/"]').count()).toBeGreaterThan(0);
  expect(await v.locator('a[href*="watch?v="]').count()).toBeGreaterThan(0);
  expect(await v.locator('a[href^="https://www.instagram.com/"]').count()).toBeGreaterThan(0);
  await expect(v.locator('b:has-text("粗體")')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('調門檻後廣告支數跟著變，存在本機；期間切換會改標題', async ({ page }) => {
  await open(page, ok);
  const v = page.locator('#view');
  await page.click('[data-spf="per"][data-spv="1"]'); await expect(v).toContainText('近 1 月影片');
  await page.click('[data-spf="per"][data-spv="12"]');
  const before = await v.locator('.spbar').first().innerText();
  await page.click('[data-sp="cfg"]'); await page.fill('[data-spc="minViews"]', '999999999'); await page.click('[data-sp="cfgsave"]');
  await expect(v.locator('.spbar').first()).not.toHaveText(before);
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('jjj_sp'))).minViews).toBe(999999999);
});

test('競品對照：分實體通路／品牌與電商兩組，類別篩選與隱藏競品', async ({ page }) => {
  await open(page, ok);
  await page.click('[data-spf="view"][data-spv="peer"]');
  const p = page.locator('[data-sp-peer]');
  await expect(p).toContainText('實體通路'); await expect(p).toContainText('品牌與電商'); await expect(p).toContainText('燦坤');
  await page.click('[data-spf="cat"][data-spv="手機通訊"]');
  await expect(p).toContainText('神腦'); await expect(p).not.toContainText('燦坤'); await expect(p).toContainText('全國電子');
  await page.click('[data-spf="cat"][data-spv="all"]');
  await page.click('[data-sp="peercfg"]'); await page.uncheck('[data-sphide="tk3c"]');
  await expect(p.locator('table').first()).not.toContainText('燦坤'); await expect(p.locator('table').first()).toContainText('神腦');
});

test('連不上時顯示說明與重新整理，不壞頁', async ({ page }) => {
  await open(page, r => r.fulfill({ status: 500, contentType: 'application/json', body: '{"error":"x"}' }));
  await expect(page.locator('#view')).toContainText('連不上社群數據');
  await expect(page.locator('#view [data-sp="reload"]')).toBeVisible();
});

test('競品每列標上次抓到 IG 數字的時間；沿用舊數字的停在原本那次', async ({ page }) => {
  const d = require('./fixtures/social-public.js')();
  d.fetched_at = '2026-12-24T16:03:00.000Z';
  d.peers.find(p => p.key === 'senao').instagram.stale = '2026-12-23T16:05:00.000Z';
  await open(page, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }));
  await page.click('[data-spf="view"][data-spv="peer"]');
  await expect(page.locator('[data-sp-peer] tr', { hasText: '神腦' })).toContainText('IG 12/24 00:05');
  await expect(page.locator('[data-sp-peer] tr', { hasText: '燦坤' })).toContainText('IG 12/25 00:03');
  await expect(page.locator('[data-sp-peer]')).not.toContainText('沿用');
});
