const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 12/05 定稿 S05 診斷結果頁：家列＋步驟列、四分頁、完整方案、之後還可以加（加入詢問）、先存起來（門市店員看不到）、送門市店員報價（看得到並進預約）
async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
}
async function b3(page) {
  await as(page, 'li@example.com', '/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home');
  await page.evaluate(() => { localStorage.setItem('jjj_elder_saved', '1'); const A = window.JJJAPP; A.S.home = 'parents'; A.S.stack = ['home']; window.JJJ.go('b3'); });
  await expect(page.locator('.d5tb')).toBeVisible();
}
const staffSees = async page => {
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="after"]');
  const box = page.locator('[data-diagadv]'); await expect(box).toBeVisible();
  return box;
};

test('結果頁：家列＋步驟列、四分頁各一屏；完整方案；之後還可以加的加入詢問計數', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await b3(page);
  await expect(page.locator('#view [data-homebar="parents"]')).toBeVisible();
  // 家的主人：李先生家沒有對應的示範頭像，用文字頭像與資料裡的稱呼
  await expect(page.locator('#view [data-hb="own"] .jhtx')).toHaveText('李');
  await expect(page.locator('#view [data-hb="own"]')).toContainText('李先生');
  await expect(page.locator('#view .stpr li')).toHaveCount(5);
  await expect(page.locator('#view .stpr li.on')).toContainText('結果');
  await expect(page.locator('.d5tb [data-b3t]')).toHaveText(['結論', '風險', '設備', '尺寸']);
  await expect(page.locator('.d5tb [data-b3t="sum"]')).toHaveCSS('box-shadow', /214, 0, 58/);
  // 結論：推薦卡、先處理 3 件事、之後還可以加、裝好之後的樣子；同心圓與下一步卡拿掉
  await expect(page.locator('[data-d5rec]')).toContainText('夜間動線照明');
  await expect(page.locator('[data-d5rec]')).toContainText('紅 1');
  await expect(page.locator('#view')).toContainText('先處理這 3 件事');
  await expect(page.locator('#view')).not.toContainText('下一步：交給門市');
  await expect(page.locator('svg title', { hasText: '同心圓' })).toHaveCount(0);
  await expect(page.locator('#view')).not.toContainText('分析成果要存在哪裡');
  await expect(page.locator('.d5th img')).toHaveCSS('height', '150px');
  await page.click('[data-d5="big"]'); await expect(page.locator('.d5big #cmp_b3')).toBeVisible();
  await page.click('[data-d5="big0"]'); await expect(page.locator('.d5big')).toHaveCount(0);
  await expect(page.locator('.d5bar')).toContainText('送出才會交給門市店員；先存起來只有你和家人看得到');
  // 風險、設備、尺寸
  await page.click('.d5tb [data-b3t="risk"]'); await expect(page.locator('#view .lights .row')).toHaveCount(6);
  await page.click('.d5tb [data-b3t="dev"]');
  await expect(page.locator('[data-d5dev] .d5r')).toHaveCount(4);
  await expect(page.locator('[data-d5dev] img').nth(2)).toHaveAttribute('src', 'pk/p_gateway.jpg');
  await expect(page.locator('[data-d5dev]')).toContainText('預設不含鏡頭');
  await expect(page.locator('#view [data-go="optA"]')).toHaveText('去比較');
  await page.click('.d5tb [data-b3t="size"]');
  await expect(page.locator('[data-d5size] .d5r')).toHaveCount(4);
  await expect(page.locator('#view')).toContainText('重新量測');
  await expect(page.locator('#view [data-a="redo"]')).toHaveText('重做一次評估');
  // 完整方案
  await page.click('.d5tb [data-b3t="sum"]'); await page.click('[data-go="b3full"]');
  await expect(page.locator('.top h1')).toHaveText('揪夜安完整方案');
  await expect(page.locator('#view [data-homebar]')).toBeVisible();
  await expect(page.locator('[data-d5how] .d5how i')).toHaveText(['1', '2', '3']);
  // 12/05 決定事項 3、8：月費 $299（R7 基本方案）、設備與安裝照服務包一次付、設備保固 5 年
  await expect(page.locator('#view')).toContainText('照服務包一次付，門市店員報價');
  await expect(page.locator('#view')).toContainText('完工起 1 年');
  await page.click('[data-a="back"]');
  // 之後還可以加：加入詢問切換，送門市面板跟著計數
  await page.click('#view [data-go="b3more"]');
  await expect(page.locator('.top h1')).toHaveText('揪夜安之後還可以加');
  await expect(page.locator('[data-d5ak]')).toHaveCount(3);
  await expect(page.locator('#view [data-homebar]')).toBeVisible();
  await expect(page.locator('[data-d5ak="appl"]')).toContainText('客廳冷氣');
  await expect(page.locator('.d5bar p')).toHaveText('送出才會交給門市店員；勾選的項目會跟揪夜安一起詢問');
  // 家電卡依目前的家：切到我家就不列長輩家的家電
  await page.click('#view [data-hb="sw"]'); await page.click('.jhbg [data-hbk="mine"]');
  await expect(page.locator('[data-d5ak="appl"]')).not.toContainText('客廳冷氣');
  await page.click('#view [data-hb="sw"]'); await page.click('.jhbg [data-hbk="parents"]');
  await page.click('[data-b3ask="morning"]'); await page.click('[data-b3ask="appl"]');
  await expect(page.locator('[data-b3ask="morning"]')).toHaveText('已加入詢問');
  await page.click('[data-b3ask="appl"]'); await expect(page.locator('[data-b3ask="appl"]')).toHaveText('加入詢問');
  await page.click('[data-d5="send"]');
  await expect(page.locator('[data-d5askn]')).toHaveText('1 項');
  await expect(page.locator('[data-d5arn]')).toHaveText('4 筆');
  await page.click('[data-d5sheet="send"] .o'); await expect(page.locator('.d5bg')).toHaveCount(0);
  await page.click('[data-d5="back"]'); await expect(page.locator('.d5more')).toContainText('已加入詢問 1 項');
  expect(errs).toEqual([]);
});

test('先存起來：只有家人看得到，門市店員端看不到；送門市店員報價後店員看得到並進預約', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await b3(page);
  await page.click('.d5bar [data-a="save"]');
  const sv = page.locator('[data-d5sheet="save"]');
  await expect(sv).toContainText('已存到「李先生家」'); await expect(sv).toContainText('門市店員看不到');
  await expect(sv).toContainText('保存六個月');
  await expect(sv.locator('.ln')).toHaveText('傳給家人一起看');
  await sv.locator('.ok').click(); await expect(page.locator('.d5bg')).toHaveCount(0);
  expect(await page.evaluate(() => globalThis.__DBW.prepare("SELECT status FROM diag_sends").all())).toEqual([{ status: '未送出' }]);
  let box = await staffSees(page);
  await expect(box).toContainText('目前沒有家人送來的居家評估');

  await b3(page);
  await page.click('[data-go="b3more"]'); await page.click('[data-b3ask="power"]');
  await page.click('[data-d5="send"]');
  await expect(page.locator('[data-d5sheet="send"]')).toContainText('揪夜安｜夜間動線照明');
  await page.click('[data-d5="sendGo"]');
  await expect(page.locator('.top h1')).toHaveText('預約門市諮詢');
  box = await staffSees(page);
  const row = box.locator('tr', { hasText: '李先生家' });
  await expect(row).toContainText('揪夜安｜夜間動線照明');
  await expect(row).toContainText('4 筆');
  await expect(row).toContainText('用電異常提醒');
  expect(errs).toEqual([]);
});
