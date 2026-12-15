const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 格局公版（12/01；12/02 S19 定稿；12/15 S73 入口改兩張卡片）：揪揪幫我挑（沿用 S70）或自己挑（房子、長輩動線），只開放 A 長輩家、C 子女家
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }

async function openTpl(page) {
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  await page.click('[data-hmapcard] [data-tpl="open"]');
  await expect(page.locator('.top h1')).toHaveText('選擇格局公版');
}

// 12/15 S73 第 5 版：入口兩張卡片；揪揪幫我挑沿用 S70 居家評估（不再有 3 題問卷），自己挑＝原篩選
test('S73 入口：兩張卡片；沒做過評估就進 S70 說說看，說完從確認頁回來，挑出子女家 C', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await expect(page.locator('.tple-cd')).toHaveCount(2);
  await expect(page.locator('.tple-cd').nth(0)).toContainText('揪揪幫我挑');
  await expect(page.locator('.tple-cd').nth(1)).toContainText('自己挑');
  await expect(page.locator('.tple-res')).toHaveCount(0);
  await expect(page.locator('[data-tplq]')).toHaveCount(0);
  await page.click('[data-tplmode="pick"]');
  await expect(page.locator('.s70chip').first()).toHaveText('住什麼房子、幾樓');
  await page.fill('#s70txt', '爸媽住電梯大樓 8 樓，主臥有自己的浴室，幾步就到');
  await page.dispatchEvent('#s70txt', 'input');
  await page.evaluate(() => window.JJJAPP.go('s70e')); await page.waitForTimeout(300);
  await expect(page.locator('.s70judge').first()).toContainText('A｜電梯大樓・三房兩廳');
  await page.click('[data-s70="tplback"]');
  await expect(page.locator('.top h1')).toHaveText('揪揪幫我挑');
  await expect(page.locator('.tplrecn')).toContainText('A｜電梯大樓・三房兩廳');
  await expect(page.locator('.tplrecn')).toContainText('子女家');
  await page.click('[data-tplgo]');
  await expect(page.locator('#dsheet')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('C');
  expect(errs).toEqual([]);
});

test('S73 做過評估：入口直接露出結果（老公寓 F）；結果頁可改成自己挑；S70 確認頁的「不像，換一個」打開自己挑', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await page.evaluate(() => window.JJJAPP.go('s70b')); await page.waitForTimeout(300);
  await page.fill('#s70txt', '媽媽一個人住老公寓 4 樓，沒電梯，晚上會起來上廁所');
  await page.dispatchEvent('#s70txt', 'input');
  await page.evaluate(() => window.JJJAPP.go('s70e')); await page.waitForTimeout(300);
  await expect(page.locator('.s70judge').first()).toContainText('F｜老公寓・一房一廳');
  await page.click('[data-s70="shape"]');
  await expect(page.locator('.top h1')).toHaveText('自己挑');
  await openTpl(page);
  await expect(page.locator('.tple-res')).toContainText('F｜老公寓・一房一廳');
  await page.click('[data-tplmode="pick"]');
  await expect(page.locator('.top h1')).toHaveText('揪揪幫我挑');
  await expect(page.locator('.tplkv').first()).toContainText('公寓（沒電梯）');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_home0')).floor)).toBe('2 樓以上沒電梯');
  await page.click('.tpllinks [data-tplmode="filter"]');
  await expect(page.locator('.top h1')).toHaveText('自己挑');
  await expect(page.locator('.tplmode')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('自己篩選：依成交占比排序、已開放／未開放標題帶款數、查看更多、兩大類篩選圓圈數字與一行已選條件', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await page.click('[data-tplmode="filter"]');
  await expect(page.locator('[data-tplst]')).toHaveCount(0);
  await expect(page.locator('[data-tplsec="open"]')).toHaveText('已開放（2）');
  await expect(page.locator('[data-tplsec="dev"]')).toHaveText('未開放（5）');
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
  await expect(page.locator('[data-tplgo]')).toBeDisabled();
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
  await expect(page.locator('#dsheet')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('A');
  await page.click('#dsheet [data-dclose]');
  await expect(page.locator('[data-hmapcard]')).toContainText('公版：老公寓・一房一廳（示意）');
  expect(errs).toEqual([]);
});

test('未開放公版不能點選（透天三層 G 只能先看）；G 三層透天的圖檔都還在', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await page.click('[data-tplmode="filter"]');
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

test('S21 公版大卡：子女家 3D 用自己的格局；透天三層未開放但可以先看，樓層切換、只有 2F 有開燈關燈軸', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await page.click('[data-tplmode="filter"]');
  await page.click('[data-tplpick="C"]');
  await page.click('[data-tplv="3d"]');
  await expect(page.locator('.tplbig [data-tpl3d] canvas')).toHaveCount(1);
  expect(await page.evaluate(() => !!(window.JJJTPLCAD && window.JJJTPLCAD.C && window.JJJTPLCAD.G2))).toBe(true);
  if (await page.locator('[data-tplmore]').count()) await page.click('[data-tplmore]');
  await expect(page.locator('[data-tplpeek="G"] img')).toHaveAttribute('src', 'home/tpl/G_2d.png');
  await page.click('[data-tplpeek="G"]');
  await expect(page.locator('.tplbig')).toContainText('這款還沒開放');
  await expect(page.locator('[data-tplgo]')).toBeDisabled();
  await expect(page.locator('[data-tplgo]')).toHaveText('未開放，暫時不能選');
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
