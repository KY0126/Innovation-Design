const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S54（12/12）：預約門市完整流程 D9、共用預約日曆 D1、維修與安裝合併 D10、會員中心 C1
test.use({ viewport: { width: 390, height: 844 } });

async function login(page, who = 'chen@example.com') {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${who}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}
const go = (page, v) => page.evaluate(v => { window.JJJAPP.S.stack = ['home']; window.JJJAPP.go(v); }, v).then(() => page.waitForTimeout(500));

test('D1 到店日曆：14 天都有時段；換日期不自動選、要自己點；換日期清掉原時段', async ({ page }) => {
  const errs = await login(page);
  await go(page, 'b4');
  const box = page.locator('[data-s28box="b4"]');
  await expect(box.locator('.s28d')).toHaveCount(14);
  await expect(box.locator('.s28rec')).toContainText('已選');
  await expect(page.locator('[data-vs="book"]')).toBeEnabled();
  // 第 5 天以後也有時段（以前後端只給 8 個，之後全顯示額滿／休息）
  const days = box.locator('.s28d:not([aria-disabled])');
  await days.nth(5).click();
  await expect(box.locator('.s28rec')).toContainText('請選');
  await expect(box.locator('.s28sl button[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('[data-vs="book"]')).toBeDisabled();
  await expect(box.locator('.s28sl button:not([disabled])').first()).toBeVisible();
  await box.locator('.s28sl button:not([disabled])').first().click();
  await expect(box.locator('.s28rec')).toContainText('已選');
  await expect(page.locator('[data-vs="book"]')).toBeEnabled();
  // 換到別天：原本選的時段清掉，不偷偷沿用同一時間
  await box.locator('.s28d:not([aria-disabled])').nth(2).click();
  await expect(box.locator('.s28sl button[aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('[data-vs="book"]')).toBeDisabled();
  // 月曆選第 14 天以後的日子，日期列跟著拉長並顯示選到的那天
  await box.locator('[data-s28="b4|cal"]').click();
  await page.locator('.s28cal button:not(.x):not([aria-disabled])').last().click();
  await expect(box.locator('.s28d[aria-pressed="true"]')).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('D1 到府日曆：換日期後可選時段；換日期清掉原時段，下一步要重選', async ({ page }) => {
  const errs = await login(page);
  await page.evaluate(() => { window.JJJAPP.S.rbAdSeen = true; window.JJJAPP.S.stack = ['home']; window.JJJAPP.go('rb'); });
  await page.click('[data-bkgo="rep"]');
  await page.locator('[data-bkdev]').nth(1).click(); await page.click('[data-bk="next"]');
  await page.click('[data-bksym="漏水"]'); await page.click('[data-bk="next"]'); await page.click('[data-bk="next"]');
  const box = page.locator('[data-s28box="bk5"]');
  await expect(box).toBeVisible();
  await expect(box.locator('.s28rec')).toContainText('已選');
  await expect(page.locator('[data-bk="next"]')).not.toHaveAttribute('aria-disabled', 'true');
  await box.locator('.s28d:not([aria-disabled])').nth(2).click();
  await expect(box.locator('.s28rec')).toContainText('請選');
  await expect(page.locator('[data-bk="next"]')).toHaveAttribute('aria-disabled', 'true');
  await box.locator('.s28sl button:not([disabled])').first().click();
  await expect(box.locator('.s28rec')).toContainText('已選');
  await expect(page.locator('[data-bk="next"]')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(box.locator('.s28d em').first()).toHaveText(/休|較空|普通|較忙|額滿/);
  expect(errs).toEqual([]);
});


// 預約當天不能線上改時段或取消（只出現到店報到）：時鐘固定在台北今天 21:30，最早可約的時段一定是明天以後
const lateTonight = () => new Date(new Date().toLocaleDateString('sv', { timeZone: 'Asia/Taipei' }) + 'T21:30:00+08:00');
test('D9 預約門市：到店準備→回答與推薦→商品小卡回原位→選時間→預約完成→預約紀錄→店員端報到', async ({ page, context }) => {
  await context.clock.install({ time: lateTonight() });
  const errs = await login(page);
  await go(page, 'vp');
  await expect(page.locator('#view')).toContainText('照順序點選');
  await expect(page.locator('.blk')).toHaveCount(6);
  // 每格都有「其他」，按了才出現輸入框
  await expect(page.locator('[data-vsin]')).toHaveCount(0);
  await page.click('[data-vs="oth|qs"]');
  await expect(page.locator('[data-vsin="qs"]')).toBeVisible();
  await page.click('[data-vs="chip|qs|可以申請長照補助嗎？"]');
  await page.fill('[data-vsin="qs"]', '夜燈可以插在延長線上嗎？');
  await page.click('[data-vs="send"]');
  // 揪揪答得了就答（綠）、答不了自動記給店員（黃），沒有留言與回撥按鈕
  await expect(page.locator('[data-vsa="g"]')).toContainText('1966');
  await expect(page.locator('[data-vsa="y"]')).toContainText('已記在你的預約裡，不用另外留言');
  await expect(page.locator('#view')).not.toContainText('留言給門市');
  await expect(page.locator('#view')).not.toContainText('請門市回撥');
  await expect(page.locator('.oth .r')).toHaveCount(3);
  await page.click('.oth [data-vs^="exp|"] >> nth=0');
  await expect(page.locator('.oth .r p')).toHaveCount(1);
  await expect(page.locator('[data-vsp]')).toHaveCount(2);
  // 商品小卡：點進去、再回原位
  await page.evaluate(() => { document.querySelector('#view .scroll').scrollTop = 200; });
  await page.click('[data-vs="open|mat"]');
  await expect(page.locator('.top h1')).toHaveText('商品小卡');
  await expect(page.locator('.top .back')).toContainText('返回');
  await page.click('.top .back');
  await expect(page.locator('.top h1')).toHaveText('預約門市｜回答與推薦');
  expect(await page.evaluate(() => document.querySelector('#view .scroll').scrollTop)).toBeGreaterThan(100);
  // 比較同類
  await page.click('[data-vs="cmp"]');
  await expect(page.locator('.rbSheet')).toContainText('比較同類｜夜間照明');
  await page.click('.rbSheet [data-vs="shx"] >> nth=-1');
  await page.click('[data-vs="time"]');
  await expect(page.locator('.top h1')).toHaveText('預約門市｜選時間');
  await expect(page.locator('#view')).toContainText('到店要看 2 項');
  await expect(page.locator('#view')).toContainText('要本人到店確認方案');
  await page.click('[data-vs="book"]');
  await expect(page.locator('.top h1')).toHaveText('預約門市｜預約完成');
  await expect(page.locator('#view')).toContainText('到店要看 2 項');
  await page.click('[data-vs="go|vrec"]');
  await expect(page.locator('.top h1')).toHaveText('預約紀錄');
  await expect(page.locator('#view')).toContainText('到店準備：問 2 題、看 2 項');
  await expect(page.locator('[data-vs="chg"]')).toBeVisible();
  await expect(page.locator('[data-vs="cancelq"]')).toBeVisible();
  // LINE 提醒只是預覽
  await page.click('[data-go="vline"]');
  await expect(page.locator('#view')).toContainText('這裡不會真的發送');
  await expect(page.locator('#view')).not.toContainText('全國電子');
  await page.click('.top .back');
  // 換時段：同一個日曆畫面，只有標題和按鈕不同
  await page.click('[data-vs="chg"]');
  await expect(page.locator('.top h1')).toHaveText('預約紀錄｜換時段');
  await expect(page.locator('[data-vs="book"]')).toHaveText('改到這個時間');
  await page.click('.top .back');
  // 當天：到店報到條碼與手機後 3 碼
  await page.click('[data-vs="demoToday"]');
  await expect(page.locator('#view')).toContainText('給店員掃這個條碼');
  await expect(page.locator('#view')).toContainText('168');
  // 店員端：預約與來客 → 掃 QR 報到 → 預約前準備
  const staff = await context.newPage(); await staff.setViewportSize({ width: 1200, height: 800 });
  await staff.goto('/jiujujia/consultant.html');
  await tapDemo(staff, '#gate [data-demo="advisor@example.com"]'); await staff.waitForSelector('#nav button');
  await staff.click('#nav [data-v="visit"]');
  await expect(staff.locator('#view')).toContainText('現在人潮');
  await expect(staff.locator('#view')).toContainText('1 題待答');
  await staff.click('[data-vst="scan"]'); await staff.click('[data-vst="scanok"]');
  await expect(staff.locator('#view')).toContainText('已報到');
  await staff.click('[data-vst="prep"] >> nth=-1');
  await expect(staff.locator('#view')).toContainText('到店要回答（揪揪答不了）');
  await expect(staff.locator('#view')).toContainText('夜燈可以插在延長線上嗎？');
  await expect(staff.locator('#view')).toContainText('揪揪已回答');
  await staff.click('[data-vst="ready"]');
  await staff.click('[data-vst="list"] >> nth=0'); await staff.click('[data-vst="faq"]');
  await expect(staff.locator('#view')).toContainText('客人問過，待補答案');
  await staff.close();
  // 不用到店了
  await page.reload(); await page.waitForTimeout(800);
  expect(errs).toEqual([]);
});

test('D9 不用到店了：確認後取消預約，時段讓給別人', async ({ page, context }) => {
  await context.clock.install({ time: lateTonight() });
  const errs = await login(page);
  await go(page, 'b4');
  await page.click('[data-vs="book"]'); await expect(page.locator('.top h1')).toHaveText('預約門市｜預約完成');
  await page.click('[data-vs="go|vrec"]'); await page.click('[data-vs="cancelq"]');
  await expect(page.locator('.rbSheet')).toContainText('確定不用到店了嗎？');
  await page.click('.rbSheet [data-vs="cancel"]');
  await expect(page.locator('#view')).toContainText('已取消');
  expect(await page.evaluate(() => window.JJJAPP.S.booked)).toBeNull();
  expect(errs).toEqual([]);
});

test('D10 預約師傅到府：入口兩張卡；第 1 步依空間／依家電切換；第 2 步分壞了要修、要裝或改；確認頁不寫原廠、修繕工坊', async ({ page }) => {
  const errs = await login(page);
  await page.evaluate(() => { window.JJJAPP.S.rbAdSeen = true; window.JJJAPP.S.stack = ['home']; window.JJJAPP.go('rb'); });
  await expect(page.locator('[data-bkgo]')).toHaveText([/維修與安裝/, /保養清洗/]);
  await expect(page.locator('#view')).toContainText('直接說哪裡怎麼了，揪揪幫你選');
  await page.click('[data-bkgo="rep"]');
  await expect(page.locator('.top h1')).toHaveText('維修與安裝');
  await expect(page.locator('.stp div')).toHaveText(['1選對象', '2怎麼了', '3確認', '4到府時間', '5送出']);
  await expect(page.locator('#view')).toContainText('要處理什麼？');
  await expect(page.locator('[data-bkq]')).toBeVisible();
  await expect(page.locator('[data-bkview="dev"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-bkdev]').first()).toBeVisible();
  await page.click('[data-bkview="room"]');
  await expect(page.locator('#view')).toContainText('夜燈');
  await expect(page.locator('.rmh').first()).toHaveText('臥室');
  await page.click('[data-bk="adv"]');
  await expect(page.locator('.top h1')).toHaveText('進階搜尋');
  await expect(page.locator('#view')).toContainText('每一組都可以多選');
  await page.click('[data-bk="advBack"]');
  await page.click('[data-bkview="dev"]');
  // 搜尋
  await page.fill('[data-bkq]', '冰箱');
  await expect(page.locator('[data-bkdev]')).toHaveCount(1);
  await page.fill('[data-bkq]', '');
  await page.locator('[data-bkdev]').first().click(); await page.click('[data-bk="next"]');
  await expect(page.locator('#view')).toContainText('壞了要修'); await expect(page.locator('#view')).toContainText('要裝或改');
  await page.click('[data-bksym="移機"]'); await page.click('[data-bk="next"]');
  await expect(page.locator('#view')).toContainText('移機要先場勘');
  await expect(page.locator('#view')).toContainText('施工保固 1 年');
  await expect(page.locator('#view')).not.toContainText('原廠');
  await expect(page.locator('#view')).not.toContainText('修繕工坊');
  expect(errs).toEqual([]);
});

test('D10 我的服務兩個分頁；C1 會員中心照最新版', async ({ page }) => {
  const errs = await login(page);
  await go(page, 'mysvc');
  await expect(page.locator('[data-h2t]')).toHaveText([/維修與安裝/, /保養清洗/]);
  await go(page, 'm1');
  await expect(page.locator('#view')).toContainText('保固補貼&線上報修');
  await expect(page.locator('#view .row', { hasText: '家電檔案' })).toContainText('保固到期、家電名片');
  await expect(page.locator('#view .row', { hasText: '我的服務' })).toContainText('進度與預約紀錄（含預約門市）');
  await expect(page.locator('#view')).not.toContainText('會員折價券');
  await expect(page.locator('#view')).not.toContainText('揪居家社群');
  expect(errs).toEqual([]);
});
