// S60 首頁：精選商品沿用現行 App 九類、分享好生活、影音專區、DM型錄
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
test('首頁：精選商品 9 格、分享好生活與影音專區分類沿用現行 App、DM型錄切換', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.evaluate(() => window.JJJ.go('home')); await page.waitForTimeout(600);
  await expect(page.locator('#view .s60ft button')).toHaveCount(9);
  await expect(page.locator('#view .s60ft img').first()).toHaveAttribute('alt', '電腦資訊');
  await expect(page.locator('#view .s60sec h2')).toHaveText(['精選商品', '分享好生活', '影音專區', 'DM型錄']);
  await expect(page.locator('#view [data-s54b^="nc|share|"]')).toHaveText(['全部分類', '主題指南', '新聞稿', '網紅推薦', '部落客推薦', '家電知識', '重要通知']);
  // 12/15 使用者選：DM型錄預設打開「限時優惠」（回家積木輪播）
  await expect(page.locator('#view [data-s54b="hdm|限時優惠"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#view .s60dm img')).toHaveAttribute('src', 'home/dm/61_DM型錄_周邊好禮_v3.jpg');
  await page.click('[data-s54b="hdm|檔期手冊"]');
  await expect(page.locator('#view .s60dm img')).toHaveAttribute('src', 'home/dm/61_DM型錄_揪夜安組合包_v1.jpg');
  await page.click('[data-s54b="hdm|限時優惠"]');
  await expect(page.locator('#view .s60dm img')).toHaveAttribute('src', 'home/dm/61_DM型錄_周邊好禮_v3.jpg');
  // S71：限時優惠是輪播，第 1 張 DM，後面 7 張回家積木（公版 A～G），只有 G 能換
  await expect(page.locator('#view #s60car .s60cs')).toHaveCount(8);
  await expect(page.locator('#view #s60car .s60hb b')).toHaveText(['媽媽的老公寓', '我們長大的家', '我們的第一個家', '兩個人的退休宅', '一個人的小窩', '搬到一樓的那間房', '阿公阿嬤的老透天']);
  await expect(page.locator('#view #s60car .s60hb [data-go="gift"]')).toHaveCount(1);
  await expect(page.locator('#view #s60dots i')).toHaveCount(8);
  await page.click('[data-s54b="hdm|節慶手冊"]');
  await expect(page.locator('#view')).toContainText('暫無相關內容');
  await page.click('[data-s54b="hdm|限時優惠"]'); await page.click('#view .s60dm');
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
  expect(errs).toEqual([]);
});
