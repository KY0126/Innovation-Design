const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 格局公版（12/01；12/02 S19 定稿）：幫我挑（3 題 → 推薦）或自己篩選（房子、長輩動線），只開放 A 長輩家、C 子女家
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }

async function openTpl(page) {
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  await page.click('[data-hmapcard] [data-tpl="open"]');
  await expect(page.locator('.top h1')).toHaveText('選擇格局公版');
}

test('幫我挑：3 題答完才看推薦 → 推薦子女家 C → 用這個公版 → 輸入尺寸；樓層存進認識你的家', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  await expect(page.locator('[data-tplmode="pick"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.tplstep')).toContainText('第 1 步／共 2 步');
  await page.click('[data-tplq="type|elev"]');
  await page.click('[data-tplq="fl|el"]');
  await expect(page.locator('[data-tplrec]')).toBeDisabled();
  await page.click('[data-tplq="dist|near"]');
  await page.click('[data-tplrec]');
  await expect(page.locator('.tplstep')).toContainText('第 2 步／共 2 步');
  await expect(page.locator('.tplrec')).toContainText('A｜電梯大樓・三房兩廳');
  await expect(page.locator('.tplrec')).toContainText('子女家');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_home0')).floor)).toBe('2 樓以上有電梯');
  await page.click('[data-tplgo]');
  await expect(page.locator('#dsheet')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('C');
  expect(errs).toEqual([]);
});

test('幫我挑：最像的未開放（透天厝 1 樓）→ 改推長輩家 A 並說明；可重新回答、可改自己篩選', async ({ page }) => {
  const errs = await login(page, '0912000001');
  await openTpl(page);
  for (const q of ['type|house', 'fl|1', 'dist|far']) await page.click(`[data-tplq="${q}"]`);
  await page.click('[data-tplrec]');
  await expect(page.locator('.tplrec')).toContainText('F｜老公寓・一房一廳');
  await expect(page.locator('.tplrec')).toContainText('還沒開放');
  await page.click('[data-tplredo]');
  await expect(page.locator('.tplstep')).toContainText('第 1 步');
  await page.click('[data-tplrec]');
  await page.click('[data-tplmode="filter"]');
  await expect(page.locator('[data-tplmode="filter"]')).toHaveAttribute('aria-selected', 'true');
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
