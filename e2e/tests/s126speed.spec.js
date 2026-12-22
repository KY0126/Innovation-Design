const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// S126（12/22 照這樣改）：App 開啟速度：開場畫面、首頁一次顯示、離線快取
test('開場畫面：載入時先顯示全國電子與進度，首頁好了就拿掉', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html', { waitUntil: 'commit' });
  await expect(page.locator('#jjjSp .wm')).toHaveText('全國電子');
  await expect(page.locator('#jjjSp')).toHaveCount(0, { timeout: 15000 });
  await expect(page.locator('#view')).not.toBeEmpty();
  expect(errs).toEqual([]);
});
test('離線快取：版號不同就換新、同一支檔只留最新版號，App 頁先抓網路', async ({ page }) => {
  const errs = await fresh(page);
  await page.evaluate(() => localStorage.setItem('jjj_sw_test', '1'));
  await page.goto('/jiujujia/app.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); await expect(page.locator('#jjjSp')).toHaveCount(0, { timeout: 15000 });
  const r = await page.evaluate(async () => {
    const ctl = !!navigator.serviceWorker.controller;
    await fetch('g20.js?v=s126old'); await new Promise(r => setTimeout(r, 300)); await fetch('g20.js?v=s126new');
    await new Promise(r => setTimeout(r, 300));
    const keys = (await Promise.all((await caches.keys()).filter(k => k.startsWith('jjj-app-')).map(async k => (await (await caches.open(k)).keys()).map(q => q.url)))).flat();
    return { ctl, g20: keys.filter(u => /\/g20\.js/.test(u)).map(u => u.split('?')[1]), app: keys.some(u => /\/app\.html$/.test(u)), names: (await caches.keys()).filter(k => k.startsWith('jjj-app-')).length };
  });
  expect(r).toEqual({ ctl: true, g20: ['v=s126new'], app: true, names: 1 });
  // App 頁是先抓網路：拿到的就是伺服器上最新的 app.html（有開場畫面這一版）
  const html = await page.evaluate(async () => (await fetch('app.html', { cache: 'no-store' })).text());
  expect(html).toContain('id="jjjSp"');
  await page.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); localStorage.removeItem('jjj_sw_test'); });
  expect(errs).toEqual([]);
});
