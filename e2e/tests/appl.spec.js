const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 家電檔案相關頁面（12/01 照這樣改：家電檔案 12 頁第 2 版、家電詳情第 2 版、我的服務第 2 版、補齊第 25 版 C、D、E）
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const go = (page, st) => page.evaluate(s => { const A = window.JJJAPP; A.S.stack = s; A.render(); }, st);

test('家電檔案依分類分組、有圖；家電詳情摘要卡＋收合段落；換新比較＋商品小卡連到線上購物', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => { window.JJJAPP.S.home = 'parents'; });
  await go(page, ['home', 'hf']);
  await expect(page.locator('#view .apG').first()).toContainText('大型家電');
  await expect(page.locator('#view .apG', { hasText: '揪夜安設備' })).toHaveCount(1);
  await expect(page.locator('#view .apR img').first()).toHaveAttribute('src', /home\/appl\//);
  await page.click('[data-hff="need"]');
  await expect(page.locator('#view .apR')).toHaveCount(2);
  await page.locator('#view .apR', { hasText: '客廳冷氣' }).click();
  await expect(page.locator('.top h1')).toHaveText('家電詳情');
  await expect(page.locator('#view .apHd img')).toBeVisible();
  await expect(page.locator('#view .apSec .kv')).toHaveCount(0);
  await page.locator('[data-hco$="|wty"]').click();
  await expect(page.locator('#view .apSec').first()).toContainText('延長保固');
  await expect(page.locator('#view .apSec').first()).toContainText('加購');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.hc = A.S.hh.devices.find(d => d.name === '洗衣機').id; A.render(); });
  await expect(page.locator('#view')).toContainText('你現在這台');
  await expect(page.locator('#view .apP')).toHaveCount(3);
  await page.locator('[data-apcard="washer|甲"]').click();
  await expect(page.locator('.rbSheet')).toContainText('到全國電子線上購物看這款');
  await page.locator('.rbSheet [data-go="eprod"]').click();
  await expect(page.locator('#view')).toContainText('線上購物');
  await page.evaluate(() => window.JJJAPP.go('cmp3'));
  await expect(page.locator('.top h1')).toHaveText('比較 3 款');
  const n1 = await page.locator('.apTb tbody tr').count();
  await page.click('[data-cmpd]');
  expect(await page.locator('.apTb tbody tr').count()).toBeGreaterThanOrEqual(n1);
  expect(errs).toEqual([]);
});

test('我的服務合併 3 份清單、用 4 個數字圈；會員中心兩行；要處理的事一列一顆按鈕先顯示 3 項', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_rb', JSON.stringify({ orders: [{ id: 'F1', kind: 'fix', title: '洗衣機｜脫水異音', st: 1, p: 1, created: '2026/12/01' }, { id: 'S1', kind: 'svc', title: '浴室扶手 ×1', store: '建工二門市', date: '12/4（五）09:00–11:00', st: 0, p: 2, total: 800, created: '2026/12/01' }] })));
  await go(page, ['m1']);
  await page.click('#view [data-go="mysvc"]');
  await expect(page.locator('.top h1')).toHaveText('我的服務');
  await expect(page.locator('#view .apSv').first().locator('.s4bar li')).toHaveCount(4);
  await expect(page.locator('#view .apSv', { hasText: '等你確認' })).toContainText('確認報價');
  await page.locator('#view .apSv', { hasText: '等你確認' }).locator('[data-s4open]').click();
  await expect(page.locator('#view .s4now h4')).toContainText('原廠報價確認');
  await go(page, ['home', 'm2']); await page.waitForTimeout(400);
  const box = page.locator('.sec', { hasText: '要處理的事' }).locator('xpath=following-sibling::*[1]');
  await expect(box.locator('.apTd').first()).toContainText('預約｜等你確認');
  await expect(box.locator('.apTd:visible')).toHaveCount(3);
  await box.locator('[data-tdall]').click();
  expect(await page.locator('.sec', { hasText: '要處理的事' }).locator('xpath=following-sibling::*[1]').locator('.apTd:visible').count()).toBeGreaterThan(3);
  await go(page, ['home', 'rb']);
  await expect(page.locator('#view [data-go="mysvc"]')).toContainText('我的服務');
  expect(errs).toEqual([]);
});
