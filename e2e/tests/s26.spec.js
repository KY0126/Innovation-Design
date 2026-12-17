// 12/07 S26：全部服務重排（卡片／清單／平面圖）、幫我挑三題與推薦方案、平面圖點房間看方案
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function open(page) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  await page.evaluate(() => window.JJJ.go('x0')); await page.waitForTimeout(500);
  return errs;
}

test('S26 全部服務：卡片、清單、平面圖三種看法，記住上次選擇', async ({ page }) => {
  const errs = await open(page);
  await expect(page.locator('#view')).toContainText('不知道從哪裡改？');
  await expect(page.locator('#view')).toContainText('回答 3 題，推薦 2～3 個方案');
  expect(await page.locator('#view .svc.svp.plc').count()).toBe(5);
  await page.click('[data-svview="list"]'); await page.waitForTimeout(200);
  expect(await page.locator('#view .svrow').count()).toBe(5);
  await expect(page.locator('#view .svrow', { hasText: '揪食光' })).toContainText('陸續開放'); // 12/17 S96：陸續開放不寫價格
  await expect(page.locator('#view .svrow', { hasText: '揪食光' })).not.toContainText('元／月');
  await expect(page.locator('#view .svrow', { hasText: '揪全家' })).not.toContainText('11,499'); // 12/17 S96：陸續開放不寫價格
  expect(await page.evaluate(() => localStorage.getItem('jjj_svview'))).toBe('list');
  await page.click('[data-svview="map"]'); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('點一個房間看方案');
  await page.click('[data-svview="card"]'); await page.waitForTimeout(200);
  expect(await page.locator('#view .svc.svp.plc').count()).toBe(5);
  // 卡片連結：揪食光帶到揪全家頁並預選
  await page.click('.svc.plc[data-svgo="x26|food"]'); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('也可以只加一個場域');
  await expect(page.locator('#view [data-x24="food"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#view')).toContainText('相關情境');
  expect(errs).toEqual([]);
});

test('S26 幫我挑：三題後出 2～3 個排序方案；已有評估就直接出結果', async ({ page }) => {
  const errs = await open(page);
  // 已有評估：跳過三題
  const has = await page.evaluate(() => !!(window.JJJ.S.hh && window.JJJ.S.hh.assessment));
  if (has) {
    await page.click('[data-go="svq"]'); await page.waitForTimeout(300);
    await expect(page.locator('#view')).toContainText('依');
    await expect(page.locator('#view')).toContainText('家的評估');
    await page.click('[data-svqn="manual"]'); await page.waitForTimeout(200);
  } else await page.click('[data-go="svq"]');
  await expect(page.locator('#view')).toContainText('家裡住著誰？');
  await expect(page.locator('#view')).toContainText('1／4');
  await page.click('[data-svqo^="0|長輩獨居"]');
  await page.click('[data-svqn="next"]');
  await expect(page.locator('#view')).toContainText('最擔心家裡哪件事？');
  await expect(page.locator('#view')).toContainText('2／4');
  await page.locator('#view [data-svqo^="1|"]', { hasText: '煮一鍋湯' }).click();
  await page.locator('#view [data-svqo^="1|"]', { hasText: '午後客廳' }).click();
  await page.click('[data-svqn="next"]');
  await expect(page.locator('#view')).toContainText('想先改哪個空間？');
  await page.click('[data-svqo^="2|廚房"]');
  await page.click('[data-svqn="next"]');
  await expect(page.locator('#view')).toContainText('長輩走路需要協助嗎？');
  await expect(page.locator('#view')).toContainText('4／4');
  await page.click('[data-svqo^="3|要用拐杖"]');
  await page.click('[data-svqn="next"]'); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('建議先做這');
  await expect(page.locator('#view [data-s50svr]')).toContainText('揪全家');
  await expect(page.locator('#view [data-s50mob]')).toContainText('1966');
  const rows = page.locator('#view .svrk'); const n = await rows.count();
  expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(3);
  // 擔心 2 分＋空間 1 分，揪食光排序第 1；S58：陸續開放的方案排到「陸續開放」區，開放中的揪夜安列在最前面
  await expect(rows.filter({ hasText: '揪食光' }).first().locator('.svn')).toHaveText('1');
  await expect(rows.first()).toContainText('揪夜安');
  await expect(page.locator('#view [data-go="b4"]')).toContainText('預約門市評估');
  await expect(page.locator('#view')).toContainText('看全部方案');
  expect(errs).toEqual([]);
});

test('S26 平面圖：2D 點客廳出遮罩與底部卡片；3D 與縮放按鈕可用', async ({ page }) => {
  const errs = await open(page);
  await page.click('[data-svview="map"]'); await page.waitForTimeout(300);
  await expect(page.locator('#view svg [data-svroom="liv"]')).toBeVisible();
  await page.locator('#view svg [data-svroom="liv"]').click({ force: true }); await page.waitForTimeout(400);
  await expect(page.locator('.svsheet')).toContainText('揪團聚｜客廳');
  await expect(page.locator('.svsheet')).toContainText('看揪團聚方案');
  expect(await page.locator('#view svg .svfade').count()).toBe(1);
  expect(await page.locator('#view svg .svlift').count()).toBe(1);
  // 點空白處取消
  await page.locator('#view svg [data-svroom=""]').click({ position: { x: 3, y: 3 }, force: true }); await page.waitForTimeout(300);
  expect(await page.locator('.svsheet').count()).toBe(0);
  // 縮放
  const sc = () => page.locator('[data-svz]').getAttribute('data-svscale');
  expect(await sc()).toBe('1');
  await page.click('[aria-label="放大"]');
  expect(Number(await sc())).toBeGreaterThan(1);
  await page.click('[aria-label="縮小"]'); await page.click('[aria-label="縮小"]');
  expect(await sc()).toBe('1');
  // 3D
  await page.click('[data-svmap="3d"]'); await page.waitForTimeout(500);
  await expect(page.locator('#view img[src*="A_plan.jpg"]')).toBeVisible();
  await page.locator('#view svg [data-svroom="kit"]').click({ force: true }); await page.waitForTimeout(400);
  await expect(page.locator('.svsheet')).toContainText('揪食光｜廚房');
  await page.click('.svsheet [data-svgo]'); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('揪全家｜全屋方案');
  expect(errs).toEqual([]);
});
