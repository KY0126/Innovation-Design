// S30 揪問 AI 頁：頂端找真人、無底部選單、建議問題一列、免責一行、送出仍有回答
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('S30 揪問 AI：版面四塊與送出回答', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(1500);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  await page.click('[data-aigo]');
  await expect(page.locator('.top h1')).toHaveText('揪問 AI');
  await expect(page.locator('.top .aireal')).toHaveText('找真人');
  await expect(page.locator('nav.nav')).toHaveCount(0);
  await expect(page.locator('.aifab')).toHaveCount(0);
  await expect(page.locator('.ainote')).toContainText('對話保存 90 天；不要輸入密碼和卡號');
  await expect(page.locator('.lgAi')).toHaveCount(0);
  await expect(page.locator('.aim').first()).toContainText('我是揪揪，可以查');
  await expect(page.locator('.aidis')).toHaveText('回答依你的資料整理並標出處；不構成醫療判斷');
  const vis = await page.evaluate(() => { const r = document.querySelector('.aichips').getBoundingClientRect(); return [...document.querySelectorAll('.aichip')].filter(c => { const b = c.getBoundingClientRect(); return b.left >= r.left - 1 && b.right <= r.right + 1; }).length; });
  expect(vis).toBeLessThanOrEqual(3);
  expect(vis).toBeGreaterThan(0);
  await page.fill('#aiQ', '揪全家多少錢？'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('.aim').last()).toContainText('待重算'); // 12/14：擴展期揪全家價格待重算，問答不寫月費金額
  await page.click('.aireal');
  await expect(page.locator('.aim').last()).toContainText('0800-021-921');
  expect(errs).toEqual([]);
});
