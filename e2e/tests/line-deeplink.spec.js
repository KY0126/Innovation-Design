// 12/08 LINE 圖文選單深層連結：?demo=1&to=<頁面>，選陳小姐登入後直接開那一頁，導覽不跳出來蓋掉
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

const T = { b1: '居家評估', ch: '長輩關懷', svp: '服務進度', wall: '大家的心願', b4: '預約門市', shop: '線上購物', lineo: '揪居家｜五子登科', m2: '揪居家' };
for (const [k, t] of Object.entries(T)) {
  test(`LINE 深層連結 to=${k}：登入陳小姐後停在對應頁`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    const errs = await fresh(page);
    await page.goto('/jiujujia/app.html?demo=1&to=' + k);
    await tapDemo(page, '[data-demo="chen@example.com"]');
    await expect(page.locator('#view')).toContainText(t);
    await page.waitForTimeout(1800);
    await expect(page.locator('#view')).toContainText(t);
    if (k !== 'shop') await expect(page.locator('#view .top .back')).toBeVisible();
    expect(page.url()).not.toContain('to=');
    expect(await page.evaluate('!!(window.JJJGUIDE && JJJGUIDE.isOpen())')).toBe(false);
    expect(errs).toEqual([]);
  });
}

test('LINE 深層連結：不在白名單的 to= 不理會，照常回首頁', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html?demo=1&to=admin');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await expect(page.locator('#view')).toContainText('居家知識');
  await expect(page.locator('#view .top .back')).toHaveCount(0);
  expect(errs).toEqual([]);
});
