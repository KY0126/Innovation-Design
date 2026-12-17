// 揪居家｜S56 全國電子年度好物大賞（B12 升級）：三個分頁、四個場域（無進度條）、揪夜安投票頁與折價券、達人評選組
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function login(page, email) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}
const go = (page, v) => page.evaluate(x => window.JJJ.go(x), v).then(() => page.waitForTimeout(400));

test('S56／S88 當期活動好物大賞卡：縮圖、品牌活動標籤、投票期間與目前進度', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await page.click('[data-nav="news"]'); await page.waitForTimeout(400);
  await page.click('[data-s54b="tab|act"]');
  const card = page.locator('#view .s54bvote');
  await expect(card).toContainText('全國電子年度好物大賞 2027');
  await expect(card.locator('.im')).toHaveAttribute('style', /home\/award\/56_好物大賞_卡片縮圖_v1\.jpg/);
  await expect(card.locator('.ct')).toHaveText('＝ 品牌活動 ＝');
  await expect(card).toContainText('投票期間2026/12/15-2027/01/15');
  await expect(card.locator('button[data-go="award"]')).toHaveText('去投票');
  // 縮圖檔真的存在
  const ok = await page.evaluate(() => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); i.src = 'home/award/56_好物大賞_卡片縮圖_v1.jpg'; }));
  expect(ok).toBe(1200);
  await expect(card).toContainText('揪夜安已投 1／3 類');
  await expect(page.locator('#view')).not.toContainText('年度好家電');
  expect(errs).toEqual([]);
});

test('S56 大賞頁：三個分頁、四個場域沒有進度元素、揪全家只是說明', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'award');
  await expect(page.locator('#view .top h1')).toHaveText('年度好物大賞');
  await expect(page.locator('#view [data-s54c^="atab|"]')).toHaveText([/網友票選組/, /達人評選組/, /得獎名單/]);
  await expect(page.locator('#view .s54cah .s54ccr')).toHaveCount(4); // 活動時程圓圈
  await expect(page.locator('#view .bar')).toHaveCount(0); // 沒有紅色進度條
  const zones = page.locator('#view .s54cz');
  await expect(zones).toHaveCount(4);
  await expect(zones.locator('.s54ccr, .bar, .s54cstp')).toHaveCount(0);
  await expect(zones.nth(0)).toContainText('揪夜安');
  await expect(page.locator('#view .s54cz.s54czoff.dv')).toHaveText([/揪團聚/, /揪食光/, /揪清爽/]); // S58 第 5 版：灰階，不再每張寫擴展期開放
  await expect(page.locator('#view .s54czg .sec4')).toHaveText(['已開放（1）', '陸續開放（3）']);
  await expect(page.locator('#view .s54czg .hr4')).toHaveCount(1);
  await expect(page.locator('#view')).not.toContainText('投完送');
  await expect(page.locator('#view')).toContainText('四個場域都投完後整理全屋清單');
  await expect(page.locator('#view')).toContainText('一戶每類一票');
  await expect(page.locator('#view')).toContainText('1/15 前可改票');
  await expect(page.locator('#view')).toContainText('投完一個場域就送 $100 折價券');
  expect(errs).toEqual([]);
});

test('S56 揪夜安場域投票頁：每類單選、投完送折價券、返回回大賞頁', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'award');
  await page.click('[data-s54c="zone2"]');
  await expect(page.locator('#view .top h1')).toHaveText('揪夜安｜臥室到浴室');
  await expect(page.locator('#view [data-s54ccat] > .hd b')).toHaveText(['半夜安心獎', '爸媽好上手獎', '浴室防滑獎']);
  await expect(page.locator('#view')).toContainText('入圍依據');
  await expect(page.locator('#view [data-s54czp] .s54ccr')).toHaveCount(3);
  await expect(page.locator('#view')).toContainText('揪夜安已投 1／3 類');
  await expect(page.locator('#view [data-s54ccoupon]')).toHaveCount(0);
  await expect(page.locator('#view .badge')).toHaveCount(0); // 已投／還沒投用灰字，不用色塊標籤
  await page.click('[data-s54c="opt|easy|callbell"]'); await page.click('[data-s54c="cast|easy"]');
  await page.click('[data-s54c="opt|bath|mat"]'); await page.click('[data-s54c="cast|bath"]');
  await expect(page.locator('#view')).toContainText('揪夜安已投 3／3 類');
  await expect(page.locator('#view [data-s54ccoupon]')).toContainText('$100 折價券');
  await page.click('#view .top .back');
  await page.waitForTimeout(400);
  await expect(page.locator('#view .top h1')).toHaveText('年度好物大賞');
  expect(errs).toEqual([]);
});

test('S56 達人評選組：全店評選、長輩友善評分、師傅獎、十大類別', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'award');
  await page.click('[data-s54c="atab|pro"]');
  await expect(page.locator('#view')).toContainText('全國電子全店評選｜揪居家是入口之一');
  await expect(page.locator('#view')).toContainText('長輩友善');
  await expect(page.locator('#view')).toContainText('操作簡單、字大、安全設計');
  await expect(page.locator('#view')).toContainText('師傅獎｜好安裝、好維修');
  await expect(page.locator('#view')).not.toContainText('師傅好服務獎');
  await expect(page.locator('#view .s54ceg .card')).toHaveCount(10);
  await expect(page.locator('#view .s54ceg .no').first()).toHaveText('01');
  await expect(page.locator('#view .s54ceg .no').last()).toHaveText('10');
  await page.click('[data-s54c="atab|win"]');
  await page.click('[data-s54c="pubdemo"]');
  await expect(page.locator('#view')).toContainText('年度好物');
  expect(errs).toEqual([]);
});
