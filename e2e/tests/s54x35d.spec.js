// x35d 組合包商品：官網商品圖＋型號編號；S93-12：標題、頁內分頁、底欄一列、揪問 AI 在底欄上方靠右、評價先 2 則
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

const ROWS = [
  ['IRIS LED 造型感應燈（電池式）', 'BSL-SMSP｜商品編號 2165872'],
  ['PHILIPS WiZ 全彩燈帶 2 米', 'PW001｜商品編號 2121313'],
  ['KEYTOSS 專利環保止滑墊', 'P5600｜商品編號 2117310'],
  ['手易坊 抗菌防滑超荷重扶手 52cm', '5132-93｜商品編號 2162587'],
  ['PHILIPS WiZ 動作感應器', 'PW007｜商品編號 2121312'],
  ['飛利浦照明 WiZ 全彩球泡', 'PW004｜商品編號 2121357'],
  ['KINYO 直流式遠距離無線門鈴（床邊呼叫鈴）', 'DB-371｜商品編號 2107531'],
  ['Panasonic 30 型浴室暖風機', 'FV-30BD1R｜商品編號 2161111'],
  ['舞光 30W 雲朵吸頂燈', 'D-CEN30WR2｜商品編號 2155346'],
];

test('x35d 組合包 9 列商品圖與型號，揪問 AI 在底欄上方靠右', async ({ page }) => {
  await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  // S105：商品清單在「選組合」子頁先收合，這裡先展開；加購在「說明」子頁
  await page.evaluate(() => { window.JJJ.S.scen = 0; window.JJJ.S.x35k = 1; window.JJJ.S.s59f = { fold_inc: true, fold_care: true }; window.JJJ.S.stack = ['home']; window.JJJ.go('x35d'); });
  await page.waitForTimeout(600);
  const rows = page.locator('#view .s59pr');
  await expect(rows).toHaveCount(9);
  for (let i = 0; i < 9; i++) {
    if (i === 7) { await page.click('#view [data-x35t="2"]'); await page.click('#view details[data-s54k="x_add"] summary'); }
    const r = rows.nth(i);
    await expect(r.locator('.nm')).toContainText(ROWS[i][0]);
    await expect(r.locator('.md')).toContainText(ROWS[i][1]);
    await r.locator('img').scrollIntoViewIfNeeded();
    await expect.poll(() => r.locator('img').evaluate(e => e.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('#view [data-s59bar]')).toHaveText('組合價 $3,399 起');
  await expect(page.locator('#view .s54pr')).toHaveCount(0);
  await expect(page.locator('#view .s54dg')).toHaveCount(0);
  await expect(page.locator('#view .top h1')).toHaveText('揪夜安');
  const g = await page.evaluate(() => {
    const f = document.querySelector('#view .aifab').getBoundingClientRect(), bar = document.querySelector('#view .x35bar').getBoundingClientRect(), nv = document.querySelector('#view nav.nav').getBoundingClientRect(), v = document.querySelector('#view').getBoundingClientRect();
    return { fb: f.bottom, bt: bar.top, bb: bar.bottom, nt: nv.top, fr: f.right, vr: v.right };
  });
  expect(g.fb).toBeLessThanOrEqual(g.bt + 1); // 揪問 AI 在底欄上方
  expect(g.vr - g.fr).toBeLessThan(40); // 靠右
  expect(Math.abs(g.bb - g.nt)).toBeLessThan(2); // 底欄貼齊導覽列
  await page.click('#view .x35bar [data-x35diag]');
  await expect.poll(() => page.evaluate(() => { const k = window.JJJ.S.stack; return k[k.length - 1]; })).toBe('b1');
});

test('S93-12：頁內分頁跳段、評價先 2 則再看全部', async ({ page }) => {
  await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.JJJ.S.scen = 0; window.JJJ.S.stack = ['home']; window.JJJ.go('x35d'); });
  // S105：分頁切換成子頁，只顯示那一段；分頁只寫「評價」；最後有上一段／下一段
  await expect(page.locator('#view [role=tab][data-x35t]')).toHaveText(['介紹', '選組合', '說明', '評價']);
  await expect(page.locator('#view [data-s59]')).toBeHidden();
  await page.click('#view [data-x35nx]');
  await expect(page.locator('#view [data-x35t="1"]')).toHaveClass(/on/);
  await expect(page.locator('#view [data-s59]')).toBeVisible();
  await expect(page.locator('#view [data-x35sec]')).toBeHidden();
  await expect(page.locator('#view [data-x35pg]')).toContainText('上一段‹ 介紹');
  await page.click('#view [data-x35t="3"]');
  await expect(page.locator('#view [data-x35t="3"]')).toHaveClass(/on/);
  await expect(page.locator('#view [data-s54crev]')).toBeInViewport();
  await expect(page.locator('#view [data-s59]')).toBeHidden();
  await expect(page.locator('#view [data-x35nx]')).toHaveCount(0);
  await expect(page.locator('#view .s54crv')).toHaveCount(2);
  await page.click('#view .s54cmore');
  await expect(page.locator('#view .s54crv')).toHaveCount(6);
  await expect(page.locator('#view .s54cmore')).toHaveCount(0);
  await page.click('#view [data-x35t="2"]');
  await expect(page.locator('#view [data-s54acc]')).toBeInViewport();
});
