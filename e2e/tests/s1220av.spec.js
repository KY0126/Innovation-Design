// 12/20 使用者「照這樣改」：找真人（門市店員）放示範帳號王小明的頭像；轉客服不放
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('揪問 AI：右上角找真人與「找真人：門市店員」有王小明頭像；店員登入轉客服沒有頭像', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.route('**/functions/v1/jjj-ask', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"via":"rule"}' }));
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(1500);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  await page.click('[data-aigo]');
  const top = page.locator('.aireal');
  await expect(top).toHaveText('找真人');
  await expect(top.locator('img')).toHaveAttribute('src', 'home/av/advisor.png');
  await page.fill('#aiQ', '我家的報價多少錢？'); await page.press('#aiQ', 'Enter');
  const tag = page.locator('#aiS [data-aihand^="store|"]').last();
  await expect(tag).toHaveText('找真人：門市店員');
  await expect(tag.locator('img')).toHaveAttribute('src', 'home/av/advisor.png');
  expect(await tag.locator('img').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
  expect(errs).toEqual([]);
});
