const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 介面總整理第 4 批（12/01「全部照這樣改」）：揪心願第 9 版、擺擺看兩步驟、周邊好禮（原集章，S56 改放最新›當期活動）、折價券第 3 版
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const go = (page, v) => page.evaluate(x => { const A = window.JJJAPP; A.S.stack = ['home']; A.go(x); }, v);

test('為你推薦只有推薦（直接是全部服務、沒有分頁）；揪心願頁分家庭、公益、企業（B14）', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await go(page, 'rec');
  await expect(page.locator('[data-k4rt]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('幫我挑'); // B14：推薦直接是全部服務
  await go(page, 'wall'); // B14：揪心願頁
  await expect(page.locator('#view .top h1')).toHaveText('揪心願');
  await expect(page.locator('[data-s54c^="wsub|"]')).toHaveCount(3);
  await expect(page.locator('.s54cwc').first()).toBeVisible();
  await page.click('[data-s54c="wsub|pub"]');
  await expect(page.locator('#view')).toContainText('全國電子 × 華山基金會');
  await page.click('[data-s54c="wsub|corp"]');
  await expect(page.locator('[data-go="wcorp"]')).toBeVisible();
  expect(errs).toEqual([]);
});

test('第一次許願先「認識你的家」，存好後帶入；必填完成才可下一步', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await go(page, 'wall');
  await page.click('[data-wcreate]');
  await expect(page.locator('.top h1')).toHaveText('認識你的家');
  await expect(page.locator('.k4tp')).toHaveCount(7);
  // 12/02 公版統一：只開放子女家、長輩家；其餘 5 款灰底不能點；編號依排序（A 子女家…F 長輩家）
  await expect(page.locator('button.k4tp')).toHaveCount(2);
  await expect(page.locator('.k4tp.dev[aria-disabled="true"]')).toHaveCount(5);
  await expect(page.locator('[data-k4="tpl|G"]')).toHaveCount(0);
  await expect(page.locator('button.k4tp').first()).toContainText('A｜電梯三房');
  await expect(page.locator('[data-k4h0]')).toBeDisabled();
  await page.click('[data-k4="tpl|A"]'); await page.click('[data-k4="who|長輩夫妻同住"]'); await page.click('[data-k4="age|75–84"]');
  await page.click('[data-k4h0]');
  await expect(page.locator('.top h1')).toHaveText('許一個揪心願');
  await expect(page.locator('.k4carry')).toContainText('公版 F 老公寓・一房一廳');
  expect(await page.evaluate(() => localStorage.getItem('jjj_tpl'))).toBe('A');
  await page.fill('[data-wst="hope"]', '亮度可以調低的夜燈');
  await expect(page.locator('[data-wnext="1"]')).toBeDisabled();
  await page.fill('[data-wst="stuck"]', '夜燈太亮');
  await page.click('[data-k4="freq|每天"]'); await page.click('[data-k4="types|防跌照明"]');
  await expect(page.locator('.k4okc')).toContainText('已可送出');
  await expect(page.locator('[data-wnext="1"]')).toBeEnabled();
  expect(errs).toEqual([]);
});

test('擺擺看兩步驟：擺放（復原、全部清除）→ 看效果（開燈／關燈、沿路走一遍）→ 重新擺放；商品加入購物車', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_home0', JSON.stringify({ tpl: 'A', who: ['長輩獨居'], age: '75–84', floor: '' })));
  await page.evaluate(() => window.JJJWISH.startNew());
  await page.waitForSelector('[data-wst="hope"]');
  await page.evaluate(() => { const n = window.JJJAPP.S.wn; Object.assign(n.story, { hope: '夜燈', stuck: '太暗', freq: '每天', types: ['防跌照明'] }); n.step = 1; window.JJJAPP.render(); });
  await expect(page.locator('.k4stp .on')).toContainText('擺放商品');
  await expect(page.locator('[data-k4ph="view"]')).toBeDisabled();
  await expect(page.locator('.wtile.k4tile img').first()).toBeVisible();
  for (const [id, fx, fy] of [['light', .3, .3], ['strip', .5, .5]]) { await page.click(`.wtile[data-wsel="${id}"]`); const b = await page.locator('.wcad svg').boundingBox(); await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy); }
  await expect.poll(() => page.evaluate(() => window.JJJAPP.S.wn.build.length)).toBe(2);
  await page.click('[data-k4clr]');
  await expect.poll(() => page.evaluate(() => window.JJJAPP.S.wn.build.length)).toBe(0);
  await page.click('[data-wundo]');
  await expect.poll(() => page.evaluate(() => window.JJJAPP.S.wn.build.length)).toBe(2);
  await page.evaluate(() => { window.JJJAPP.S.wn.pick = 0; window.JJJAPP.render(); });
  await page.click('[data-k4rot="0|15"]');
  expect(await page.evaluate(() => window.JJJAPP.S.wn.build[0].rot)).toBe(15);
  await expect(page.locator('.k4cart')).toContainText('NT$ 938');
  await page.click('[data-k4ph="view"]');
  await expect(page.locator('.k4stp .on')).toContainText('看效果');
  // 12/03 照片模式：長輩家用定稿照片，不開放 720° 旋轉；夜間圖由照片算出
  await expect(page.locator('.k4ph')).toBeVisible();
  await expect(page.locator('[data-w3d="k4v"]')).toHaveCount(0);
  await expect(page.locator('.k4ph img[data-k4night]')).toHaveAttribute('src', /^data:image\/jpeg/);
  await expect(page.locator('.k4ph .w3tag')).toHaveCount(2);
  { const r = await page.locator('.k4ph').boundingBox(); await page.mouse.click(r.x + r.width * .8, r.y + r.height / 2); }
  await expect.poll(() => page.evaluate(() => Math.round(window.JJJAPP.S.wcmpPos))).toBeGreaterThan(70);
  await page.click('[data-k4walk="go"]');
  await expect(page.locator('.k4walk')).toContainText('第 1 段');
  // 12/03 照片模式走一遍：阿嬤沿路線走（畫在照片上的 canvas），可跳到下一段
  await expect(page.locator('.k4ph canvas[data-k4walkcv]')).toHaveCount(1);
  await page.click('[data-k4walk="next"]');
  await expect(page.locator('.k4walk')).toContainText('第 2 段');
  await expect.poll(() => page.evaluate(() => window.JJJAPP.S.k4walk.el > 1)).toBe(true);
  await page.click('[data-k4walk="stop"]');
  await expect(page.locator('.k4walk')).toHaveCount(0);
  await page.click('[data-k4ph="place"]');
  await expect(page.locator('.k4stp .on')).toContainText('擺放商品');
  await page.click('[data-k4ph="view"]');
  await page.click('[data-k4cart]');
  await expect(page.locator('#view')).toContainText('來自擺擺看');
  expect(errs).toEqual([]);
});

test('許願第 4 步：沒選通知方式不能送出', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_home0', JSON.stringify({ tpl: 'A', who: ['長輩獨居'], age: '75–84', floor: '' })));
  await page.evaluate(() => window.JJJWISH.startNew());
  await page.waitForSelector('[data-wst="hope"]');
  await page.evaluate(() => { const n = window.JJJAPP.S.wn; n.step = 3; n.terms = { rules: true, license: true }; window.JJJAPP.render(); });
  await expect(page.locator('[data-wsend]')).toBeDisabled();
  await page.click('[data-k4="notify|LINE"]');
  await expect(page.locator('[data-wsend]')).toBeEnabled();
  expect(errs).toEqual([]);
});

test('公益表單 21 題、企業表單 17 題：必填完成顯示「已可送出」才可送出', async ({ page }) => {
  const errs = await login(page, '0912000002');
  const n = await page.evaluate(() => { const F = window.JJJB4.FORMS, c = id => F[id].B.flatMap(b => b[1]).filter(q => q[0] !== 'G2' && q[0] !== 'A1t' && q[0] !== 'A3c').length; return [c('wpub'), c('wcorp')]; });
  expect(n).toEqual([21, 17]);
  await go(page, 'wcorp');
  await expect(page.locator('[data-k4send="wcorp"]')).toBeDisabled();
  await page.evaluate(() => { const F = window.JJJB4.FORMS.wcorp, A = window.JJJAPP.S.k4f_wcorp; F.B.flatMap(b => b[1]).filter(q => q[4]).forEach(q => { A[q[0]] = q[2] === 'multi' ? [q[3][0]] : q[2] === 'check' ? true : q[2] === 'one' ? q[3][0] : '示範'; }); window.JJJAPP.render(); });
  await expect(page.locator('.k4okc')).toContainText('已可送出');
  await page.click('[data-k4send="wcorp"]');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_corp_forms')).length)).toBe(1);
  expect(errs).toEqual([]);
});

test('周邊好禮：完成 3 項二選一兌換聯名、已完成項數不減少、我的收藏仍是 0 層；折價券 IKEA 模式三頁', async ({ page }) => {
  const errs = await login(page, '0912000001'); // S57：示範折價券存在資料庫，發給陳小姐
  await go(page, 'gift');
  await expect(page.locator('.k4big b')).toHaveText('4');
  await page.click('.k4gs[data-k4gid="charm"] [data-k4red="3"]');
  await expect(page.locator('.k4ch .c')).toHaveCount(2);
  await page.click('[data-k4pick="merch"]');
  await page.click('[data-k4redgo]');
  await expect(page.locator('#view svg[aria-label="會員卡號 QR Code"]')).toBeVisible();
  await page.click('[data-k4st="民族店"]');
  await page.click('[data-k4cxgo]');
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
  await expect(page.locator('.k4big b')).toHaveText('4'); // 兌換後完成項數不減少
  await expect(page.locator('.k4gs[data-k4gid="charm"]')).toContainText('已兌換');
  await go(page, 'zcol');
  await expect(page.locator('#view')).toContainText('已蓋 0 層');
  // S57（12/13）：舊入口 zcp 轉到同一頁「我的折價券」，依用法分三段、不用點篩選；到門市出示的券按「出示」給店員掃
  await go(page, 'zcp');
  await expect(page.locator('#view .top h1')).toHaveText('我的折價券');
  await expect(page.locator('[data-cpsec="store"] ~ .rfcp [data-k4cx]')).toHaveCount(2);
  await page.click('[data-k4cx="c3"]');
  await expect(page.locator('#view')).toContainText('居家安全商品 95 折');
  await expect(page.locator('[data-k4st]')).toHaveCount(4);
  await page.click('[data-k4cxgo]');
  await expect(page.locator('.rfcp[data-cpcode="c3"]')).toHaveCount(0);
  for (const f of ['brick/1F.jpg', 'brick/2F.jpg', 'brick/3F.jpg', 'brick/prog_0.jpg', 'brick/prog_3.jpg', 'brick/m_charm.jpg', 'brick/m_warm.jpg', 'brick/m_blanket.jpg', 'brick/m_cape.jpg', 'shop/rail.jpg', 'shop/mat.jpg']) expect((await page.request.get('/jiujujia/home/' + f)).status(), f).toBe(200);
  expect(errs).toEqual([]);
});

test('12/03 擺擺看跟著公版走：認識你的家選子女家 C，2D 與看效果照片都換成子女家；離開擺擺看換回長輩家', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_home0', JSON.stringify({ tpl: 'C', who: ['長輩夫妻同住'], age: '75–84', floor: '' })));
  await page.evaluate(() => window.JJJWISH.startNew());
  await page.waitForSelector('[data-wst="hope"]');
  expect(await page.evaluate(() => window.JJJCAD.tplNow())).toBe('C');
  await page.evaluate(() => { const n = window.JJJAPP.S.wn; Object.assign(n.story, { hope: '夜燈', stuck: '太暗', freq: '每天', types: ['防跌照明'] }); n.step = 1; window.JJJAPP.render(); });
  await expect(page.locator('.wcad svg')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(window.JJJCAD.ROOMS).length)).toBe(Object.keys(await page.evaluate(() => window.JJJTPLCAD.C.ROOMS)).length);
  await page.click('.wtile[data-wsel="light"]'); const b = await page.locator('.wcad svg').boundingBox(); await page.mouse.click(b.x + b.width * .5, b.y + b.height * .5);
  await expect.poll(() => page.evaluate(() => window.JJJAPP.S.wn.build.length)).toBe(1);
  await page.click('[data-k4ph="view"]');
  await expect(page.locator('.k4ph > img')).toHaveAttribute('src', 'home/tpl/C_3d.jpg');
  await expect(page.locator('.k4ph img[data-k4night]')).toHaveAttribute('src', /^data:image\/jpeg/);
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.JJJCAD.tplNow())).toBe('');
  expect(await page.evaluate(() => !!window.JJJCAD.ROOMS.hall)).toBe(true);
  expect(errs).toEqual([]);
});

test('12/03 走一遍（照片模式）：走道沒放燈時，走道段標成沒有燈，文字卡提示要補燈', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_home0', JSON.stringify({ tpl: 'A', who: ['長輩獨居'], age: '75–84', floor: '' })));
  await page.evaluate(() => window.JJJWISH.startNew());
  await page.waitForSelector('[data-wst="hope"]');
  await page.evaluate(() => { const n = window.JJJAPP.S.wn; Object.assign(n.story, { hope: '夜燈', stuck: '太暗', freq: '每天', types: ['防跌照明'] }); n.step = 1; window.JJJAPP.render(); n.build = [0, 2].map(i => window.JJJTPLNL.A[i]).map(([x, y], i) => ({ slot: i, part: 'light', x, y })); n.ph = 'view'; window.JJJAPP.render(); });
  await page.click('[data-k4walk="go"]');
  expect(await page.evaluate(() => window.JJJAPP.S.k4phw.segs.map(s => !!s.lit))).toEqual([true, false, true]);
  await page.click('[data-k4walk="next"]');
  await expect(page.locator('.k4walk')).toContainText('這一段沒有燈');
  expect(errs).toEqual([]);
});
