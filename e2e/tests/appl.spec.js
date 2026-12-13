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

test('我的服務分三頁（維修／保養／修繕）＋狀態圈圈＋搜尋篩選＋固定預約鈕；會員中心 3 列；需處理在家電檔案', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_rb', JSON.stringify({ orders: [{ id: 'F1', kind: 'fix', title: '洗衣機｜脫水異音', st: 1, p: 1, created: '2026/12/01' }, { id: 'S1', kind: 'svc', title: '浴室扶手 ×1', store: '建工二門市', date: '12/4（五）09:00–11:00', st: 0, p: 2, total: 800, created: '2026/12/01' }] })));
  await go(page, ['m1']);
  await expect(page.locator('#view .sec', { hasText: '保固補貼&線上報修' })).toHaveCount(1); // C1：區名改這個，不再另放「揪居家」區名
  await expect(page.locator('#view .ric')).toHaveCount(3);
  await expect(page.locator('#view .row', { hasText: '報修與預約到府' })).toHaveCount(0);
  await page.click('#view [data-go="mysvc"]');
  await expect(page.locator('.top h1')).toHaveText('我的服務');
  await expect(page.locator('[data-h2t]')).toHaveText([/維修與安裝/, /保養清洗/]); // D10：三個分頁合成兩個
  await expect(page.locator('[data-h2s]')).toHaveText([/全部/, /已受理/, /處理中/, /已結案/]);
  await expect(page.locator('.h2cta [data-rb="fix"]')).toHaveText('預約維修與安裝');
  const card = page.locator('#view .apSv', { hasText: '洗衣機' });
  await expect(card.locator('.s4bar li')).toHaveCount(4);
  await expect(card.locator('.fx .k')).toHaveText('能不能修');
  // 等你確認：先比較修與換新，再選「修這台」進原廠報價確認
  await expect(card.locator('.fx .v')).toContainText('原廠報價 $2,800');
  await card.locator('[data-cmpfix]').click();
  await expect(page.locator('.top h1')).toHaveText('修或換新比較');
  await expect(page.locator('.cmpT .hd')).toHaveText(['', '修這台', '換新甲款', '換新乙款']);
  await page.click('[data-cmpgo^="fix|"]');
  await expect(page.locator('#view .s4now h4')).toContainText('原廠報價確認');
  await go(page, ['home', 'mysvc']);
  await expect(page.locator('.h2cta [data-rb="fix"]')).toHaveText('預約維修與安裝');
  await expect(page.locator('#view .apSv', { hasText: '浴室扶手' })).toBeVisible();
  await page.fill('[data-h2q]', '找不到的東西'); await page.press('[data-h2q]', 'Enter');
  await expect(page.locator('.h2emp')).toContainText('找不到符合的紀錄');
  await page.fill('[data-h2q]', ''); await page.press('[data-h2q]', 'Enter');
  // 12/05：進階篩選不再有「哪一個家（兩個家）」；改由上方家列切換，一次只看一個家
  await page.click('[data-h2f]'); await expect(page.locator('[data-h2fh]')).toHaveCount(0);
  await page.click('[data-h2fm="y"]'); await page.click('[data-h2fa]');
  await expect(page.locator('.h2fb i')).toHaveText('1');
  await expect(page.locator('.h2af button')).toHaveText('今年 ✕');
  await page.click('[data-h2fx="time"]');
  await expect(page.locator('#view [data-homebar="parents"]')).toBeVisible();
  await page.click('[data-hb="sw"]'); await page.click('[data-hbk="mine"]');
  await expect(page.locator('#view .apSv')).toHaveCount(0);
  await page.click('[data-hb="sw"]'); await page.click('.jhbg [data-hbk="parents"]');
  await expect(page.locator('#view .apSv', { hasText: '浴室扶手' })).toBeVisible();
  // 揪居家主頁不再有「要處理的事」；紅圈數字＝家電檔案「需處理」項數
  await page.evaluate(() => { window.JJJAPP.S.home = 'parents'; });
  await go(page, ['home', 'm2']); await page.waitForTimeout(300);
  await expect(page.locator('.sec', { hasText: '要處理的事' })).toHaveCount(0);
  const n = await page.locator('.h2r[data-go="hf"] .h2n').textContent();
  await page.click('.h2r[data-go="hf"]');
  await expect(page.locator('.h2td .h2i')).toHaveCount(Number(n));
  await expect(page.locator('.h2td [data-rbook]')).toHaveCount(1);
  await go(page, ['home', 'rb']);
  await expect(page.locator('#view [data-go="mysvc"]')).toContainText('我的服務');
  expect(errs).toEqual([]);
});
