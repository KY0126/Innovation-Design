const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// K11、K12（11/30 確認）：門市店員電腦版 5 組 16 項＋帳號區；總部側邊欄下拉收合、三組合成「管理」
test('門市店員電腦版：5 組 16 項、分組標題、底部帳號區可登出', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/consultant.html');
  await page.click('#cLogin [data-demo]'); await page.waitForSelector('#nav button');
  await expect(page.locator('#nav .grp')).toHaveText(['今日工作', '案件', '顧客', '售後', '工具']);
  await expect(page.locator('#nav button[data-v]')).toHaveCount(16);
  for (const k of ['visit', 'msg', 'member', 'coupon', 'subs', 'care', 'repair', 'wish', 'bbk', 'crew', 'act']) {
    await page.click(`#nav [data-v="${k}"]`); await expect(page.locator('#view .panel').first()).toBeVisible();
  }
  await expect(page.locator('#view')).toContainText('擴展期開放');
  await page.click('#nav [data-v="bbk"]'); await page.locator('#view [data-tabgo="2"]').first().click();
  await expect(page.locator('#title')).toHaveText('案件詳細');
  await expect(page.locator('#acct')).toContainText('王小明');
  await page.click('#acct [data-acc=out]'); await page.click('#acct [data-acc=out]');
  await expect(page.locator('#cGate')).toBeVisible();
  expect(errs).toEqual([]);
});
test('總部：分組改成今日工作／服務家庭／管理，可展開收合，登出在左下', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await expect(page.locator('#nav .grp')).toHaveText(['今日工作', '服務家庭', '管理']);
  await expect(page.locator('#nav .nvk')).toHaveCount(0);
  await page.click('#nav [data-tog="wl"]');
  await expect(page.locator('#nav .nvk button > span:first-child')).toHaveText(['作品審查', '選品與出題', '點數與留言', '上市追蹤', '數據彙整', '舊心願回覆']);
  await page.click('#nav .nvk [data-tab="wlaunch"]'); await expect(page.locator('#title')).not.toHaveText('即時總覽');
  await page.click('#nav [data-tog="partner"]'); await expect(page.locator('#nav .nvk')).toHaveCount(2);
  await expect(page.locator('.side #logoutBtn')).toBeVisible(); await expect(page.locator('.top #logoutBtn')).toHaveCount(0);
  await expect(page.locator('#acName')).toHaveText('張經理');
  expect(errs).toEqual([]);
});
