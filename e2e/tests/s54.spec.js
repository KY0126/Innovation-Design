// S54 方案頁正式版型（示意總表 2 的 A1～A10）：大圖與灰字、展開區塊、固定底欄、揪問分級標籤、門市電腦佇列
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function login(page, email, path = '/jiujujia/app.html') {
  const errs = await fresh(page);
  await page.goto(path);
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}
const go = (page, v) => page.evaluate(x => { window.JJJ.S.stack = ['home']; window.JJJ.go(x); }, v).then(() => page.waitForTimeout(500));

test('S54 optA／opt／optC：灰字說明、展開區塊順序、固定底欄、價格與規格表', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'optA');
  await expect(page.locator('#view .top h1')).toHaveText('居家安全檢核');
  await expect(page.locator('#view')).toContainText('示意圖，位置與效果以師傅到府覆核為準');
  await expect(page.locator('#view [data-s54acc] summary b')).toHaveText(['各區狀況', '服務流程', '常見問題']);
  await expect(page.locator('#view [data-s54spec]')).toHaveCount(0); // 檢視頁不放規格表
  await expect(page.locator('#view .v5dot')).toHaveCount(0); // 彩色圓點改成文字
  await go(page, 'opt');
  await expect(page.locator('#view [data-s54acc] summary b')).toHaveText(['這個方式包含', '不包含與加價條件', '服務流程', '常見問題']);
  await expect(page.locator('#view .v5bar')).toContainText('改善後：');
  await go(page, 'optC');
  await expect(page.locator('#view [data-s54spec]')).toContainText('保固');
  await expect(page.locator('#view [data-s54acc] summary b')).toHaveText(['包含項目', '不包含與加價條件', '服務流程', '常見問題', '售後合計']);
  await expect(page.locator('#view .v5bar')).not.toContainText('○');
  await expect(page.locator('#view .s54pr')).toHaveCount(0); // 價格只留底欄一處（12/13 使用者同意）
  await expect(page.locator('#view .v5bar')).toContainText('預估合計');
  await expect(page.locator('#view .v5top')).toHaveCount(0); // 合計只在底欄一處
  await expect(page.locator('#view .v5tb')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('S54 bb／esar／par：頁首、灰字說明、底欄', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'bb');
  await expect(page.locator('#view .bbsum')).toContainText('目前試算：需處理');
  await expect(page.locator('#view [data-s54acc] summary b')).toHaveText(['已放進去的商品', '服務流程', '常見問題']);
  await expect(page.locator('#view [data-s54bar] [data-bbx="cmp"]')).toHaveText('下一步：看效果'); // 12/16 S89 三步驟
  await expect(page.locator('#view [data-s54bar]')).toContainText('已擺');
  await go(page, 'esar');
  await expect(page.locator('#view .back')).toHaveText('‹ 返回');
  await expect(page.locator('#view .aplus')).toHaveText('大字');
  await expect(page.locator('#view [data-es3d]')).toHaveCount(1);
  await expect(page.locator('#view .esdemo')).toHaveCount(0);
  await expect(page.locator('#view .eapick .tg')).toHaveCount(0); // 紅色小標籤改成文字
  await go(page, 'par');
  await expect(page.locator('#view .c9ar .back, #view .c9ar .top button').first()).toContainText('返回');
  await expect(page.locator('#view .c9ar .cap54')).toContainText('以師傅到府覆核為準');
  expect(errs).toEqual([]);
});

test('S54 揪問分級標籤三色與名字不重複；門市電腦佇列', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  await page.click('[data-aigo]');
  for (const q of ['預估施工時間', '插座可以自己換成 220 嗎', '我家報價可以算便宜嗎']) { await page.fill('#aiQ', q); await page.press('#aiQ', 'Enter'); await page.waitForTimeout(500); }
  await expect(page.locator('.aim .ain', { hasText: '揪揪｜AI 顧問｜AI 顧問' })).toHaveCount(0);
  await expect(page.locator('.aim .aitr')).toHaveText(['直接回答', '請找真人', '需店員確認']);
  await expect(page.locator('.aim .aitr-g')).toHaveCount(1);
  await expect(page.locator('.aim .aitr-r')).toHaveCount(1);
  await expect(page.locator('.aim .aitr-y')).toHaveCount(1);
  expect(errs).toEqual([]);
});
