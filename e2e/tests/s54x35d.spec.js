// x35d 包含項目：官網商品圖＋型號編號；揪問 AI 圓鈕放在底欄下方、不蓋內容
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

const ROWS = [
  ['Panasonic 30 型浴室暖風機', 'FV-30BD1R｜商品編號 2161111'],
  ['舞光 30W 雲朵吸頂燈（臥室換裝）', 'D-CEN30WR2｜商品編號 2155346'],
  ['手易坊抗菌防滑超荷重扶手 52cm', '5132-93｜商品編號 2162587'],
  ['KEYTOSS 環保止滑墊', 'P5600｜商品編號 2117310'],
  ['PHILIPS WiZ 延伸燈帶（門檻提示）', 'PW002｜商品編號 2121308'],
];

test('x35d 包含項目 5 列商品圖與型號，揪問 AI 在底欄下方', async ({ page }) => {
  await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.JJJ.S.scen = 0; window.JJJ.S.stack = ['home']; window.JJJ.go('x35d'); });
  await page.waitForTimeout(600);
  const acc = page.locator('#view [data-s54acc]').first();
  await page.evaluate(() => document.querySelectorAll('#view details').forEach(d => { if (/包含項目/.test(d.textContent.slice(0, 20))) d.open = true; }));
  const rows = page.locator('#view .rw.s54pi');
  await expect(rows).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    const r = rows.nth(i);
    await expect(r.locator('.s54pn')).toContainText(ROWS[i][0]);
    await expect(r.locator('small')).toHaveText(ROWS[i][1]);
    await expect(r.locator('img')).toHaveAttribute('alt', ROWS[i][0]);
    await r.locator('img').scrollIntoViewIfNeeded();
    await expect.poll(() => r.locator('img').evaluate(e => e.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('#view').getByText('每月 299 元起')).toHaveCount(1);
  await expect(page.locator('#view .s54pr')).toHaveCount(0);
  const dg = page.locator('#view .s54dg');
  await expect(dg).toContainText('還沒評估過爸媽家？先做免費居家診斷');
  await expect(dg).toBeVisible();
  const g = await page.evaluate(() => {
    const f = document.querySelector('#view .aifab').getBoundingClientRect(), bb = Math.max(...[...document.querySelectorAll('#view .s54bar .btn, #view .s54bar .s54bl')].map(e => e.getBoundingClientRect().bottom)); // 底欄文字與按鈕的下緣（底欄下方的內距是空白）
    return { ft: f.top, bb };
  });
  expect(g.ft).toBeGreaterThanOrEqual(g.bb);
  await dg.locator('button').click();
  await expect.poll(() => page.evaluate(() => { const k = window.JJJ.S.stack; return k[k.length - 1]; })).toBe('b1');
});
