const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S123（12/22 照這樣改）：企業後台在手機上「電腦版可以、手機不行」的修正
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
async function hq(page) {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp', { state: 'attached' });
  return errs;
}
// 登入後側欄可能還沒接好點擊：點了沒換頁就再點一次
const tab = (page, t) => expect(async () => { await page.$eval(`#nav [data-tab="${t}"]`, e => e.click()); await expect(page.locator(`#nav [data-tab="${t}"][aria-current="page"]`)).toHaveCount(1, { timeout: 1500 }); }).toPass({ timeout: 15000 });
test('手機：評價回饋切分頁後回覆佇列不擋內容、資料流輸入框與分鐘同一行、標題不擠成直排', async ({ page }) => {
  const errs = await hq(page);
  const sub = async (t, text) => { const b = page.locator(`#view .subt button[data-tab="${t}"]`); await expect(b).toBeVisible(); await b.tap(); await expect(page.locator(`#view .subt button[data-tab="${t}"][aria-current="page"]`)).toHaveCount(1); };
  await tab(page, 'wl');
  await sub('wl');
  await expect(page.locator('#view [data-s50cm]')).toHaveCount(1);
  await sub('wpick');
  await expect(page.locator('#view')).toContainText('選品評估');
  await expect(page.locator('#view [data-s50cm]')).toHaveCount(0);
  // 系統設定 › 資料流：輸入框不互相蓋住，單位跟輸入框同一行
  await tab(page, 'sys');
  await expect(page.locator('#view .subt button', { hasText: '資料流' }).first()).toBeVisible();
  await page.locator('#view .subt button', { hasText: '資料流' }).first().tap();
  await page.locator('#view label input.jnum').nth(2).waitFor();
  const rows = await page.$$eval('#view label input.jnum', a => a.map(i => { const r = i.getBoundingClientRect(), u = i.nextElementSibling.getBoundingClientRect(), L = i.closest('label').getBoundingClientRect(); return { inBox: r.right <= L.right + 1 && u.right <= L.right + 1, sameLine: Math.abs((r.top + r.bottom) / 2 - (u.top + u.bottom) / 2) < 12 }; }));
  expect(rows.length).toBeGreaterThanOrEqual(3);
  for (const r of rows) { expect(r.inBox).toBe(true); expect(r.sameLine).toBe(true); }
  // 卡片標題旁的「⚙ 調整」不拆成一字一行
  await tab(page, 'after');
  const h = await page.$eval('#view .ph [data-fx="adj"]', b => b.getBoundingClientRect().height);
  expect(h).toBeLessThan(40);
  expect(errs).toEqual([]);
});
