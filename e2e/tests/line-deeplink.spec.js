// 12/08 LINE 圖文選單深層連結：?demo=1&to=<頁面>，直接開那一頁，導覽不跳出來蓋掉
// S80（12/15）：LINE 內建瀏覽器每次都沒登入，改成自動用示範帳號陳小姐登入，不停在登入頁
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

const T = { b1: '居家評估', ch: '長輩關懷', svp: '服務進度', wall: '揪心願', b4: '預約門市', shop: '線上購物', lineo: '揪居家｜五子登科', m2: '揪居家' };
for (const [k, t] of Object.entries(T)) {
  test(`LINE 深層連結 to=${k}：不用點登入，自動以陳小姐開到對應頁`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    const errs = await fresh(page);
    await page.goto('/jiujujia/app.html?demo=1&to=' + k);
    await expect(page.locator('#view')).toContainText(t);
    await page.waitForTimeout(1800);
    await expect(page.locator('#view')).toContainText(t);
    if (k !== 'shop') await expect(page.locator('#view .top .back')).toBeVisible();
    expect(page.url()).not.toContain('to=');
    expect(await page.evaluate(() => window.JJJAPP.S.me && window.JJJAPP.S.me.email)).toBe('chen@example.com');
    expect(await page.evaluate('!!(window.JJJGUIDE && JJJGUIDE.isOpen())')).toBe(false);
    expect(errs).toEqual([]);
  });
}

test('LINE 深層連結：不在白名單的 to= 不理會，照常回首頁', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html?demo=1&to=admin');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await expect(page.locator('#view')).toContainText('分享好生活');
  await expect(page.locator('#view .top .back')).toHaveCount(0);
  expect(errs).toEqual([]);
});
