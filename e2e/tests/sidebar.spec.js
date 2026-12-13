const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// K11、K12（11/30 確認）：門市店員電腦版 5 組 16 項＋帳號區；總部側邊欄下拉收合、三組合成「管理」
test('門市店員電腦版：4 組 16 項（會員查詢改由上方搜尋；S61 加「親子活動報到」）、分組標題、底部帳號區可登出', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/consultant.html');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForSelector('#nav button');
  await expect(page.locator('#nav .grp')).toHaveText(['今日工作', '案件', '售後', '工具']);
  await expect(page.locator('#nav button[data-v]')).toHaveCount(16)
  await expect(page.locator('#nav [data-v="member"]')).toHaveCount(0);
  for (const k of ['visit', 'msg', 'coupon', 'subs', 'care', 'repair', 'wish', 'bbk', 'crew', 'kid', 'act']) {
    await page.click(`#nav [data-v="${k}"]`); await expect(page.locator('#view .panel').first()).toBeVisible();
  }
  await expect(page.locator('#view')).toContainText('擴展期開放');
  await page.click('#nav [data-v="bbk"]'); await page.locator('#view [data-tabgo="2"]').first().click();
  await expect(page.locator('#title')).toHaveText('案件詳細');
  await expect(page.locator('.side #acct, .side .acct')).toHaveCount(0);
  await page.click('#swBtn'); await expect(page.locator('#acct')).toContainText('王小明');
  await page.click('#swPop [data-acc=out]'); await expect(page.locator('#swPop [data-acc=out]')).toHaveText('再按一次確認登出'); await page.click('#swPop [data-acc=out]');
  await expect(page.locator('#gate')).toBeVisible();
  expect(errs).toEqual([]);
});
test('總部：側邊欄只列主頁面、無子項與數字，子頁面走頁內分頁，連結搬到上方「開啟其他端」', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await expect(page.locator('#nav .grp')).toHaveText(['今日工作', '服務家庭', '管理']);
  await expect(page.locator('#nav .nvk')).toHaveCount(0);
  await expect(page.locator('#nav [data-tog]')).toHaveCount(0);
  await expect(page.locator('#nav .n')).toHaveCount(0);
  await expect(page.locator('#nav button[data-tab] > span:first-child')).toHaveText(['即時總覽', '派工與工單', '服務單與同意', '主管核准', '客服轉接', '服務地圖', '家庭', '揪心願', '人員與夥伴', '試點分析', '服務包價格', '推薦碼', '活動成效', '夥伴費率表', '店頭商品卡列印', '設定']);
  await expect(page.locator('.side', { hasText: '連結' }).locator('.grp', { hasText: '連結' })).toHaveCount(0);
  // 子頁面從頁內分頁進入，父項維持高亮
  await page.click('#nav [data-tab="wl"]');
  await page.click('#view .subt [data-tab="wlaunch"]'); await expect(page.locator('#view .subt [data-tab="wlaunch"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#nav [data-tab="wl"]')).toHaveAttribute('aria-current', 'page');
  // 上方工具列：搜尋、通知、開啟其他端
  await expect(page.locator('#gSearch')).toHaveAttribute('placeholder', '搜尋家庭、手機、工單號');
  await page.click('#swBtn'); await expect(page.locator('#swPop a')).toHaveCount(2);
  await page.keyboard.press('Escape'); await expect(page.locator('#swPop')).toBeHidden();
  await page.click('#bellBtn'); await expect(page.locator('#bellPop')).toBeVisible();
  await page.click('#title'); await expect(page.locator('#bellPop')).toBeHidden();
  await page.press('#gSearch', 'Enter'); await expect(page.locator('#gSearchPop')).toBeHidden();
  await expect(page.locator('.side #logoutBtn')).toHaveCount(0); await expect(page.locator('#logoutBtn')).toBeHidden();
  await expect(page.locator('#swBtn')).toContainText('張經理'); await page.click('#swBtn');
  await expect(page.locator('#swPop #logoutBtn')).toBeVisible(); await expect(page.locator('#swPop #pwBtn')).toBeVisible();
  await expect(page.locator('#acName')).toHaveText('張經理'); await expect(page.locator('#swPop a')).toHaveCount(2);
  expect(errs).toEqual([]);
});
test('門市店員電腦版：上方搜尋手機帶出會員查詢、通知與開啟其他端', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/consultant.html');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForSelector('#nav button');
  await expect(page.locator('#gSearch')).toHaveAttribute('placeholder', '輸入手機號碼查會員');
  await page.press('#gSearch', 'Enter'); await expect(page.locator('#mq')).toHaveCount(0);
  await page.fill('#gSearch', '0912000001'); await page.press('#gSearch', 'Enter');
  await expect(page.locator('#title')).toHaveText('會員查詢'); await expect(page.locator('#mq')).toHaveValue('0912000001');
  await page.click('#swBtn'); await expect(page.locator('#swPop a')).toHaveText(['揪居家 App（手機）', '企業管理端（電腦版）']);
  await page.keyboard.press('Escape'); await expect(page.locator('#swPop')).toBeHidden();
  await page.click('#bellBtn'); await expect(page.locator('#bellPop')).toBeVisible();
  expect(errs).toEqual([]);
});
