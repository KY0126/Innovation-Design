// S59 揪夜安組合包：三個組合包、商品特色、看商品頁、加購、陸續開放、底欄價格
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function openPlan(page) {
  await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  await page.evaluate(() => { window.JJJ.S.scen = 0; window.JJJ.S.x35k = 1; window.JJJ.S.s59f = { fold_inc: true, fold_care: true }; window.JJJ.S.stack = ['home']; window.JJJ.go('x35d'); });
  await page.waitForSelector('#view [data-s59]'); // S105：組合包在「選組合」子頁，商品清單先展開
}
const tab = (page, k) => page.click(`#view [role=tab][data-x35t="${k}"]`); // S105：加購、陸續開放在「說明」子頁
const BAR = '#view [data-s59bar]';

test('x35d 三個組合包的價格與預設選第三組', async ({ page }) => {
  await openPlan(page);
  const cards = page.locator('#view .s59c[data-s59b]');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText('夜燈組');
  await expect(cards.nth(0)).toContainText('$4,338');
  await expect(cards.nth(0)).toContainText('$3,399');
  await expect(cards.nth(1)).toContainText('$6,467');
  await expect(cards.nth(1)).toContainText('$5,299');
  await expect(cards.nth(2)).toContainText('$7,966');
  await expect(cards.nth(2)).toContainText('$6,799');
  await expect(cards.nth(2)).toHaveClass(/on/);
  await expect(page.locator('#view [data-s59]')).toContainText('一次付清，不收月費');
  await expect(page.locator('#view').getByText('每月 299 元起')).toHaveCount(0);
  await expect(page.locator('#view [data-s54acc] summary b')).toHaveText(['加購（不算在組合包）', '陸續開放（4）', '不包含與加價條件', '服務流程', '常見問題']); // S93-12：加購、陸續開放收進同一張展開列
});

test('明細合計對得上：三組的商品合計、9 折、安裝、組合價', async ({ page }) => {
  await openPlan(page);
  const want = [['3,838', '－$439', null, '3,399'], ['5,967', '－$668', null, '5,299'], ['6,666', '－$667', '＋$800', '6,799']];
  for (let i = 0; i < 3; i++) {
    await page.locator('#view .s59c[data-s59b]').nth(i).click();
    const sum = page.locator('#view [data-s59sum]');
    await expect(sum).toContainText('$' + want[i][0]);
    await expect(sum).toContainText(want[i][1]);
    if (want[i][2]) await expect(sum).toContainText('扶手師傅安裝'); else await expect(sum).not.toContainText('扶手師傅安裝');
    await expect(sum).toContainText('師傅到府設定');
    await expect(sum).toContainText('免收');
    await expect(sum.locator('.sum.t')).toContainText('$' + want[i][3]);
    const nums = await sum.locator('.sum span:last-child').allTextContents();
    const n = t => +t.replace(/[^\d]/g, '') * (/－/.test(t) ? -1 : 1);
    const tot = n(nums[0]) + n(nums[1]) + (want[i][2] ? n(nums[2]) : 0);
    expect(tot).toBe(+want[i][3].replace(',', ''));
  }
  await expect(page.locator('#view [data-s59inc] .s59pr')).toHaveCount(4);
  await page.locator('#view .s59c[data-s59b]').nth(0).click();
  await expect(page.locator('#view [data-s59inc] .s59pr')).toHaveCount(1);
  await expect(page.locator('#view [data-s59care] .s59pr')).toHaveCount(3);
  await expect(page.locator('#view [data-s59care]')).toContainText('沒有 Wi‑Fi 可先不含（組合價減 $1,618）');
});

test('底欄價格：預設「$3,399 起」，選了組合包就跟著變', async ({ page }) => {
  await openPlan(page);
  await expect(page.locator(BAR)).toHaveText('組合價 $3,399 起');
  await expect(page.locator('#view .s54bl')).toContainText('一次付清，不收月費');
  await page.locator('#view .s59c[data-s59b]').nth(1).click();
  await expect(page.locator(BAR)).toHaveText('組合價 $5,299');
  await page.locator('#view .s59c[data-s59b]').nth(2).click();
  await expect(page.locator(BAR)).toHaveText('組合價 $6,799');
  await page.locator('#view .s59c[data-s59b]').nth(0).click();
  await expect(page.locator(BAR)).toHaveText('組合價 $3,399');
});

test('商品特色可展開收合；看商品頁開原型賣場商品頁', async ({ page }) => {
  await openPlan(page);
  const first = page.locator('#view [data-s59inc] .s59pr').first();
  await expect(first.locator('.fx')).toHaveCount(0); // S105：揪夜安頁商品特色預設收合
  await first.locator('[data-s59f]').click();
  await expect(first.locator('.fx')).toContainText('人體感應自動亮燈');
  await first.locator('[data-s59f]').click();
  await expect(first.locator('.fx')).toHaveCount(0);
  await first.locator('[data-s59go]').click();
  await expect.poll(() => page.evaluate(() => { const k = window.JJJ.S.stack; return k[k.length - 1] + '|' + window.JJJ.S.esp; })).toBe('esprod|light');
  await expect(page.locator('#view h2')).toContainText('IRIS LED 造型感應燈（電池式）');
  await expect(page.locator('#view .espr b')).toHaveText('NT$597');
  await expect(page.locator('#view')).toContainText('2165872');
});

test('加購：暖風機 110V／220V 同價、吸頂燈兩列明細', async ({ page }) => {
  await openPlan(page);
  await tab(page, 2);
  await page.click('#view details[data-s54k="x_add"] summary'); // S93-12：加購收成展開列
  const add = page.locator('#view [data-s59add]');
  await expect(add).toContainText('$11,650');
  await expect(add).toContainText('110V FV-30BD1R｜商品編號 2161111');
  await add.locator('[data-s59v="1"]').click();
  await expect(add).toContainText('220V FV-30BD1W｜商品編號 2161110');
  await expect(add).toContainText('$11,650');
  await add.locator('[data-s59f="heater"]').click();
  await expect(add.locator('.fx').first()).toContainText('乾燥烘衣');
  const bk = add.locator('[data-s59bk]');
  await expect(add.locator('.s59lamp .pp')).toContainText('$1,910');
  await expect(add.locator('.s59lamp .pp')).toContainText('含安裝');
  await expect(bk.locator('div')).toHaveCount(2);
  await expect(bk.locator('div').nth(0)).toContainText('吸頂燈');
  await expect(bk.locator('div').nth(0)).toContainText('$1,110');
  await expect(bk.locator('div').nth(1)).toContainText('師傅安裝');
  await expect(bk.locator('div').nth(1)).toContainText('$800');
  await expect(bk).toContainText('第二盞起安裝 $600');
  await add.locator('[data-s59go="heater"]').click();
  await expect(page.locator('#view .esvolt button[aria-pressed="true"]')).toHaveText('220V');
  await expect(page.locator('#view .espr b')).toHaveText('NT$11,650');
});

test('陸續開放 4 張卡片灰階（收在展開列）', async ({ page }) => {
  await openPlan(page);
  const dev = page.locator('#view .s59dev');
  await expect(dev).toHaveCount(4);
  for (const t of ['揪夜安安心會員', '保全加購', '居家安全規劃', '選配：門口影像']) await expect(page.locator('#view [data-s59soon]')).toContainText(t);
  expect(await dev.first().evaluate(e => getComputedStyle(e).filter)).toContain('grayscale(1)');
  expect(await dev.first().evaluate(e => +getComputedStyle(e).opacity)).toBeCloseTo(0.45, 2);
});

test('截圖：x35d 手機版', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPlan(page);
  const sc = page.locator('#view .scroll');
  await page.screenshot({ path: test.info().outputPath('s59impl_x35d_top.png') });
  await page.locator('#view [data-s59]').scrollIntoViewIfNeeded();
  await page.evaluate(() => { const b = document.querySelector('#view [data-s59]'); document.querySelector('#view .scroll').scrollTop = b.offsetTop - 60; });
  await page.screenshot({ path: test.info().outputPath('s59impl_x35d_bundle.png') });
  await tab(page, 2);
  await page.click('#view details[data-s54k="x_add"] summary');
  await page.evaluate(() => { const b = document.querySelector('#view [data-s59add]'); document.querySelector('#view .scroll').scrollTop = b.offsetTop - 60; });
  await page.screenshot({ path: test.info().outputPath('s59impl_x35d_addon.png') });
  await sc.evaluate(e => { e.scrollTop = e.scrollHeight; });
  await page.screenshot({ path: test.info().outputPath('s59impl_x35d_bar.png') });
  await page.evaluate(() => { window.JJJ.S.esp = 'light'; window.JJJ.go('esprod'); });
  await page.waitForSelector('#view .espd');
  await page.screenshot({ path: test.info().outputPath('s59impl_shop_light.png') });
});

test('第三款組合包 b3（夜燈＋防滑＋扶手組 $6,799）：門市店員建立方案後存成 b3，家庭 App 與門市電腦版都顯示扶手組；adv 仍是揪全家', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJ && window.JJJ.api);
  const r = await page.evaluate(async () => {
    const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
    await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'advisor@example.com', password: 'demo1234' }) });
    const cs = await (await fetch('/api/advisor/households')).json().catch(() => ({}));
    const hid = ((cs.households || []).find(h => h.elder_name === '黃先生') || {}).id || 2;
    const post = await (await fetch('/api/advisor/plans', { method: 'POST', headers: H, body: JSON.stringify({ household_id: hid, sel: { night: 1 }, plan: 'b3', pay: 'm', c2n: '黃大哥' }) })).json();
    const plan = await (await fetch('/api/advisor/plan/' + hid)).json();
    return { hid, post, plan, name: window.JJJ.planName('b3'), adv: window.JJJ.planName('adv') };
  });
  expect(r.post.error, JSON.stringify(r.post)).toBeUndefined();
  expect(r.post.totals.one).toBe(6799);
  expect(r.post.totals.m).toBe(0);
  const pl = r.plan.plan || r.plan;
  expect(pl.plan).toBe('b3'); expect(pl.one_time).toBe(6799); expect(pl.monthly).toBe(0);
  expect(r.name).toBe('揪夜安組合包｜夜燈＋防滑＋扶手組');
  expect(r.adv).toBe('揪全家｜全屋套餐');
  await page.goto(`/jiujujia/consultant.html?view=case&hid=${r.hid}&tab=0`);
  await expect(page.locator('#view, body').first()).toContainText('夜燈＋防滑＋扶手組　一次付清 NT$6,799');
  expect(errs).toEqual([]);
});
