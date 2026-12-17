const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 格局公版（12/01；12/02 S19 定稿；12/16 S86 拿掉獨立入口）：從揪揪居家評估確認頁「格局不像？換一個」或家人與設定「家的格局」打開換格局抽屜；揪揪幫我挑（沿用 S70）或自己篩選（房子、長輩動線），只開放 A 長輩家、C 子女家
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }

async function toConfirm(page, text) {
  await page.evaluate(() => window.JJJAPP.go('s70b')); await page.waitForTimeout(300);
  await page.fill('#s70txt', text); await page.dispatchEvent('#s70txt', 'input');
  await page.evaluate(() => window.JJJAPP.go('s70e')); await page.waitForTimeout(300);
}
// 自己篩選：確認頁 → 換格局抽屜 → 自己篩選
async function openTpl(page) {
  await toConfirm(page, '媽媽一個人住老公寓 4 樓，沒電梯，晚上會起來上廁所');
  await page.click('[data-tplsw="open"]');
  await expect(page.locator('.tplsws')).toBeVisible();
  await page.click('[data-tplsw="filter"]');
  await expect(page.locator('.top h1')).toHaveText('自己挑');
}

// 12/16 S86：選擇格局公版不再有獨立入口（首頁居家地圖卡、換房型、新增一個家都拿掉），改成確認頁的換格局抽屜
test('S86 換格局抽屜：揪揪幫我挑直接列評估結果（電梯大樓 → 子女家 C），選好回確認頁、地圖換圖，家人與設定顯示家的格局', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(300);
  await expect(page.locator('[data-hmapcard]')).toHaveCount(0);
  await expect(page.locator('[data-tpl="open"]')).toHaveCount(0);
  await toConfirm(page, '爸媽住電梯大樓 8 樓，主臥有自己的浴室，幾步就到');
  await expect(page.locator('.s70judge').first()).toContainText('揪揪判斷：最像');
  await expect(page.locator('.s70judge').first()).toContainText('A｜電梯大樓・三房兩廳');
  await expect(page.locator('.s70pm img')).toHaveAttribute('src', 'home/tpl/C_2d.png');
  await page.click('[data-tplsw="open"]');
  await expect(page.locator('.tplsw-h')).toHaveText('換林媽媽家的格局');
  await expect(page.locator('.tplsw-tabs button')).toHaveText(['揪揪幫我挑', '自己篩選']);
  await expect(page.locator('.tplsw-best')).toContainText('揪揪覺得最像');
  await expect(page.locator('.tplsw-best')).toContainText('A｜電梯大樓・三房兩廳');
  await expect(page.locator('.tplsws .btn')).toHaveText('用 A 這個格局');
  // 點抽屜裡面不會關；點外面關
  await page.click('.tplsw-sub'); await expect(page.locator('.tplsws')).toBeVisible();
  await page.click('.tplswbg', { position: { x: 10, y: 10 } }); await expect(page.locator('.tplsws')).toHaveCount(0);
  await page.click('[data-tplsw="open"]');
  await page.click('.tplsws .btn');
  await expect(page.locator('.tplsws')).toHaveCount(0);
  await expect(page.locator('.top h1')).toHaveText('揪揪居家評估');
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('C');
  await expect(page.locator('.s70judge').first()).toContainText('你選的格局');
  await page.evaluate(() => window.JJJAPP.go('hset')); await page.waitForTimeout(300);
  await expect(page.locator('[data-tplsw="open"]')).toContainText('家的格局');
  await expect(page.locator('[data-tplsw="open"]')).toContainText('電梯大樓・三房兩廳');
  await page.click('[data-tplsw="open"]');
  await expect(page.locator('.tplsws')).toBeVisible();
  expect(errs).toEqual([]);
});

test('S86 老公寓（F）：抽屜換成另一款再換回；換成非 A 公版時地圖不畫 A 的燈號點；自己篩選選好回確認頁', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await toConfirm(page, '媽媽一個人住老公寓 4 樓，沒電梯，晚上會起來上廁所');
  await expect(page.locator('.s70judge').first()).toContainText('F｜老公寓・一房一廳');
  await expect(page.locator('.s70pm .s70mp')).not.toHaveCount(0);
  await page.click('[data-tplsw="open"]');
  await expect(page.locator('.tplsw-best')).toContainText('公寓（沒電梯）');
  await page.click('.tplsw-alt[data-tplsw="sel|C"]');
  await expect(page.locator('.tplsws .btn')).toHaveText('用 A 這個格局');
  await page.click('.tplsws .btn');
  await expect(page.locator('.s70pm img')).toHaveAttribute('src', 'home/tpl/C_2d.png');
  await expect(page.locator('.s70pm .s70mp')).toHaveCount(0);
  await expect(page.locator('.s70note2').first()).toContainText('換成「電梯大樓・三房兩廳」');
  await page.click('[data-tplsw="open"]');
  await page.click('[data-tplsw="filter"]');
  await expect(page.locator('.top h1')).toHaveText('自己挑');
  await page.click('[data-tplpick="A"]'); await page.click('[data-tplgo]');
  await expect(page.locator('.top h1')).toHaveText('揪揪居家評估');
  await expect(page.locator('.s70judge').first()).toContainText('F｜老公寓・一房一廳');
  await expect(page.locator('.s70pm img')).toHaveAttribute('src', 'home/tpl/A_2d.png');
  expect(errs).toEqual([]);
});

test('自己篩選：依成交占比排序、已開放／陸續開放標題帶款數、查看更多、兩大類篩選圓圈數字與一行已選條件', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await expect(page.locator('[data-tplst]')).toHaveCount(0);
  await expect(page.locator('[data-tplsec="open"]')).toHaveText('已開放（2）');
  await expect(page.locator('[data-tplsec="dev"]')).toHaveText('陸續開放（5）');
  await expect(page.locator('[data-tplsh="house"]')).toHaveText('房子');
  await expect(page.locator('.tplsort')).toContainText('三民區 2026 成交占比');
  await expect(page.locator('[data-tplpick]')).toHaveCount(2);
  expect(await page.locator('[data-tplpick]').evaluateAll(a => a.map(x => x.dataset.tplpick))).toEqual(['C', 'A']);
  await expect(page.locator('.tplc.dev')).toHaveCount(2);
  await expect(page.locator('.tplc.dev').first()).not.toContainText('待開發');
  await page.click('[data-tplmore]');
  await expect(page.locator('.tplc.dev')).toHaveCount(5);
  // 房子 → 住宅類型：公寓（2 款）
  await page.click('[data-tplsh="house"]');
  await expect(page.locator('[data-tplf="type|apt"]')).toContainText('（2）');
  await page.click('[data-tplf="type|apt"]');
  await expect(page.locator('[data-tplf="ping|s"]')).toBeDisabled();
  await page.click('.tplsheet [data-tplsh="close"]');
  await expect(page.locator('[data-tplsh="house"]')).toHaveText('房子1');
  await expect(page.locator('.tplaps button')).toHaveText(['公寓（沒電梯） ×']);
  await expect(page.locator('.tplap .clr')).toHaveText('清除全部');
  await expect(page.locator('[data-tplsec="open"]')).toHaveText('已開放（1）');
  await expect(page.locator('.tplc')).toHaveCount(2);
  // 長輩動線 → 3～5 公尺
  await page.click('[data-tplsh="flow"]');
  await page.click('[data-tplf="dist|mid"]');
  await page.click('.tplsheet [data-tplsh="close"]');
  await expect(page.locator('[data-tplsh="flow"]')).toHaveText('長輩動線1');
  await page.click('[data-tplpick="A"]');
  await expect(page.locator('.tplbig')).toContainText('老公寓・一房一廳');
  // 12/03 S21：公版大卡只留 2D｜3D；3D 可轉，中間軸左右拖看開燈、關燈
  await expect(page.locator('[data-tplv="night"]')).toHaveCount(0);
  await page.click('[data-tplv="3d"]');
  await expect(page.locator('.tplbig [data-tpl3d] canvas')).toHaveCount(1);
  await expect(page.locator('.tplbig .wcmp-l')).toHaveText('開燈');
  await expect(page.locator('.tplbig')).toContainText('只剩揪夜安三盞夜燈');
  await page.click('[data-tplx="all"]');
  await expect(page.locator('.tplap')).toHaveCount(0);
  await page.click('[data-tplgo]');
  await expect(page.locator('.top h1')).toHaveText('揪揪居家評估');
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('A');
  expect(errs).toEqual([]);
});

test('陸續開放公版不能點選（透天三層 G 只能先看）；G 三層透天的圖檔都還在', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await page.click('[data-tplmore]');
  await expect(page.locator('.tplc.dev [data-tplpick]')).toHaveCount(0);
  // 12/03 S21：透天三層 G 可以點開先看（data-tplpeek），其餘 4 款仍灰底不能點
  await expect(page.locator('.tplc.dev[aria-disabled="true"]')).toHaveCount(4);
  await expect(page.locator('.tplc.dev[data-tplpeek="G"]')).toHaveCount(1);
  for (const f of ['G_2d.png', 'G_3d.jpg', 'G_1F.jpg', 'G_2F.jpg', 'G_3F.jpg', 'G_night.jpg']) expect((await page.request.get('/jiujujia/home/tpl/' + f)).status(), f).toBe(200);
  expect(errs).toEqual([]);
});

test('六個公版的 2D、3D、夜間圖都載得到', async ({ page }) => {
  await fresh(page); await page.goto('/jiujujia/app.html');
  for (const id of 'ABCDEF') for (const k of ['2d', '3d', 'night']) {
    const r = await page.request.get(`/jiujujia/home/tpl/${id}_${k}.${k === '2d' ? 'png' : 'jpg'}`);
    expect(r.status(), `${id}_${k}`).toBe(200);
  }
});

test('S21 公版大卡：子女家 3D 用自己的格局；透天三層陸續開放但可以先看，樓層切換、只有 2F 有開燈關燈軸', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await page.click('[data-tplpick="C"]');
  await page.click('[data-tplv="3d"]');
  await expect(page.locator('.tplbig [data-tpl3d] canvas')).toHaveCount(1);
  expect(await page.evaluate(() => !!(window.JJJTPLCAD && window.JJJTPLCAD.C && window.JJJTPLCAD.G2))).toBe(true);
  if (await page.locator('[data-tplmore]').count()) await page.click('[data-tplmore]');
  await expect(page.locator('[data-tplpeek="G"] img')).toHaveAttribute('src', 'home/tpl/G_2d.png');
  await page.click('[data-tplpeek="G"]');
  await expect(page.locator('.tplbig')).toContainText('這款還沒開放');
  await expect(page.locator('[data-tplgo]')).toBeDisabled();
  await expect(page.locator('[data-tplgo]')).toHaveText('陸續開放，暫時不能選');
  await page.click('[data-tplv="3d"]');
  await expect(page.locator('[data-tplfl="G2"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.tplbig .wcmp-l')).toHaveText('開燈');
  await page.click('[data-tplfl="G1"]');
  await expect(page.locator('.tplbig .wcmp-l')).toHaveCount(0);
  await expect(page.locator('.tplbig')).toContainText('這一層沒有裝揪夜安');
  await page.click('[data-tplpick="C"]');
  await expect(page.locator('[data-tplgo]')).toBeEnabled();
  expect(errs).toEqual([]);
});
