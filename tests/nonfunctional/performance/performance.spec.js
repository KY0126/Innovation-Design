// L8 效能：本機與 CI 的粗略預算（正式數字用 Lighthouse 手機版另測，見測試規範 L8）
const { test, expect, fresh, login, app } = require('../../_pw.cjs');

test('App 開啟到出現登入按鈕 ≦ 4 秒', async ({ page }) => {
  await fresh(page);
  const t0 = Date.now(); await page.goto('/jiujujia/app.html');
  await page.locator('#lgBtn').waitFor();
  const ms = Date.now() - t0; console.log('App 首屏', ms, 'ms');
  expect(ms).toBeLessThan(4000);
});

test('拼出來看效果，照片模式夜間圖第一次算好 ≦ 6 秒', async ({ page }) => {
  await fresh(page); await login(page, 'li@example.com');
  await app(page, "A=>{localStorage.setItem('jjj_home0',JSON.stringify({tpl:'A',who:['長輩獨居'],age:'75–84'}));A.S.stack=['home','m2','rec'];A.S.recT='wish';A.render()}");
  await page.click('[data-wcreate]'); await page.fill('[data-wst="hope"]', '效能測試'); await app(page, "A=>{Object.assign(A.S.wn.story,{stuck:'晚上看不清楚',freq:'每天',types:['防跌照明']});A.render()}"); await page.click('[data-wnext="1"]');
  await app(page, "A=>{A.S.wn.build=[{slot:0,part:'light',x:1200,y:1500}];A.render()}");
  const t0 = Date.now(); await page.click('[data-k4ph="view"]');
  await page.locator('.k4ph img[data-k4night][src^="data:image"]').waitFor();
  const ms = Date.now() - t0; console.log('照片模式夜間圖首次算好', ms, 'ms');
  expect(ms).toBeLessThan(6000);
});
