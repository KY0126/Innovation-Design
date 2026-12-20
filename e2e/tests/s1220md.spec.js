// 12/20 使用者「修」：揪問 AI 的醫療問題固定回紅燈（規則回覆，不呼叫 jjj-ask）；問產品適不適合照常見問題
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('揪問 AI：醫療問題固定回「請找真人」紅燈、請問醫師、可能有危險撥 119；不送 AI', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  const bodies = [];
  await page.route('**/functions/v1/jjj-ask', r => { bodies.push(1); r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"via":"rule"}' }); });
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(1500);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  await page.click('[data-aigo]');
  for (const q of ['我媽血壓高，晚上吃藥會頭暈怎麼辦？', '爸爸中風後要看哪個醫生？']) {
    await page.fill('#aiQ', q); await page.press('#aiQ', 'Enter');
    const last = page.locator('#aiS .aim:not(.me)').last();
    await expect(last).toContainText('揪居家不做醫療判斷');
    await expect(last).toContainText('請問醫師或藥師');
    await expect(last).toContainText('119');
    await expect(last.locator('.aitr-r')).toHaveText('請找真人');
    await expect(last.locator('[data-go="b1"]')).toContainText('開始居家評估');
  }
  expect(bodies.length).toBe(0);
  // 問產品適不適合：不被醫療規則擋，照常見問題回答
  await page.fill('#aiQ', '長輩有失智或行動不便可以用嗎？'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('#aiS .aim:not(.me)').last()).not.toContainText('揪居家不做醫療判斷');
  expect(errs).toEqual([]);
});
