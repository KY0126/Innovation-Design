const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// S27-1 存入長輩家：第一次按「存入長輩家」問長輩稱呼與地址（12/01 照這樣改）
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }

test('第一次存入長輩家跳出卡片：稱呼必填、地址可稍後再填；第二次直接存', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'b3']; A.render(); });
  const save = page.locator('#view [data-a="save"]');
  test.skip(await save.count() === 0, '這個示範帳號的分析結果頁沒有存入按鈕');
  await save.click();
  await expect(page.locator('.elSh')).toContainText('存入「長輩家」');
  await page.fill('#elName', '');
  await page.click('.elSh [data-el="ok"]');
  await expect(page.locator('#elErr')).toContainText('請填長輩怎麼稱呼');
  await page.fill('#elName', '王媽媽');
  await page.click('.elSh [data-el="ok"]');
  await expect(page.locator('#elErr')).toContainText('路名');
  await page.selectOption('#elCity', '台南市');
  await expect(page.locator('#elDist option').first()).toHaveText('東區');
  await page.fill('#elAddr', '府前路 1 號');
  await page.click('.elSh [data-el="ok"]');
  await expect(page.locator('.elSh')).toHaveCount(0);
  // 12/05 定稿：結果頁「先存起來」存好後跳出「已存到」面板（不再直接跳到揪居家主頁）
  await expect(page.locator('[data-d5sheet="save"]')).toContainText('已存到「王媽媽家」');
  await page.click('[data-d5sheet="save"] .ok');
  expect(await page.evaluate(() => window.JJJAPP.S.hh.household.address)).toBe('台南市東區府前路 1 號');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'b3']; A.render(); });
  await page.locator('#view [data-a="save"]').click();
  await expect(page.locator('.elSh')).toHaveCount(0);
  expect(errs).toEqual([]);
});
