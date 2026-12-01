const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 全國修繕工坊接入：技師雷達打卡上班 → 輸入長輩打卡碼才看得到施工步驟；家庭看得到打卡碼、修繕工坊卡片與 LINE 通知
test('技師：沒打卡看不到施工步驟；打卡碼錯誤有提示，正確才開工', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="tech@example.com"]'); await page.waitForTimeout(2500);
  await page.click('#view .card.focus'); await page.waitForTimeout(800);
  await expect(page.locator('#view [data-a="rwRadar"]')).toBeVisible();
  await expect(page.locator('#view .tnow')).toHaveCount(0);
  await page.locator('#view').screenshot({ path: 'test-results/repair-1-radar.png' });
  await page.click('#view [data-a="rwRadar"]'); await page.waitForTimeout(500);
  await page.locator('#view').screenshot({ path: 'test-results/repair-2-code.png' });
  await expect(page.locator('#rwIn')).toBeVisible();
  await page.fill('#rwIn', '12'); await page.click('#view [data-a="rwCode"]');
  await expect(page.locator('#rwErr')).toHaveText('請輸入 4 位數字');
  const code = await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('jjj_rw')); return Object.values(d)[0].code; });
  const wrong = code === '1111' ? '2222' : '1111';
  await page.fill('#rwIn', wrong); await page.click('#view [data-a="rwCode"]');
  await expect(page.locator('#rwErr')).toContainText('號碼不對');
  await page.click('#view [data-a="rwFill"]'); await page.click('#view [data-a="rwCode"]'); await page.waitForTimeout(800);
  await expect(page.locator('#view .tnow')).toBeVisible();
  const st = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('jjj_rw')))[0]);
  expect(st.in).toBeTruthy();
  expect(st.msgs.map(m => m.text).join('|')).toContain('確認是本人');
  await expect(page.locator('#view')).not.toContainText('開始計時');
  expect(errs).toEqual([]);
});

test('家庭：安裝進度看得到修繕工坊、打卡碼大字、施工紀錄與 LINE 通知（示意）', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(2500);
  const code = await page.evaluate(() => (window.JJJ.S.hh && window.JJJ.S.hh.install && window.JJJ.S.hh.install.code) || null);
  test.skip(!code, '示範家庭尚未排定安裝');
  await page.evaluate(c => localStorage.setItem('jjj_rw', JSON.stringify({ [c]: { radar: Date.now(), code: '4827', codeAt: Date.now(), msgs: [{ t: Date.now(), text: '吳技師已到樓下，打卡碼已傳給長輩' }] } })), code);
  await page.evaluate(() => window.JJJ.go('ip')); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('全國修繕工坊');
  await expect(page.locator('#view')).toContainText('打卡碼 4827');
  const done = await page.evaluate(() => window.JJJ.S.hh.install.status === '已完成');
  if (done) { await expect(page.locator('#view')).toContainText('修繕工坊施工紀錄'); await expect(page.locator('#view')).toContainText('施工保固'); }
  await page.click('#view [data-go="rwc"]'); await page.waitForTimeout(500);
  await expect(page.locator('#view .rwCode span')).toHaveCount(4);
  await page.locator('#view').screenshot({ path: 'test-results/repair-3-elder.png' });
  await expect(page.locator('#view')).toContainText('開門後，把這組號碼告訴技師');
  await page.evaluate(() => window.JJJ.go('rwl')); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('打卡碼已傳給長輩');
  await page.locator('#view').screenshot({ path: 'test-results/repair-4-line.png' });
  await expect(page.locator('#view')).not.toContainText('全國電子揪居家');
  await page.evaluate(() => window.JJJ.go('rwb')); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('不必重新丈量');
  // 導覽一致：一般頁有上方列＋下方主選單；長輩打卡碼、LINE 示意是全螢幕任務頁，不放主選單與揪問 AI
  await expect(page.locator('#view .top h1')).toHaveText('預約修繕');
  await expect(page.locator('#view nav.nav')).toHaveCount(1);
  await expect(page.locator('#view .aifab')).toHaveCount(0);
  const rwbBooked = await page.locator('#view [data-s28box="rwb"]').count() === 0;
  if (!rwbBooked) { const b2 = page.locator('#view [data-s28box="rwb"] .s28sl button:not([disabled])').nth(1); await b2.click(); await expect(page.locator('#view [data-s28box="rwb"] .s28sl button:not([disabled])').nth(1)).toHaveAttribute('aria-pressed', 'true'); }
  await page.evaluate(() => window.JJJ.go('rwc')); await page.waitForTimeout(400);
  await expect(page.locator('#view nav.nav')).toHaveCount(0); await expect(page.locator('#view .aifab')).toHaveCount(0);
  await page.evaluate(() => window.JJJ.go('rwl')); await page.waitForTimeout(400);
  await expect(page.locator('#view nav.nav')).toHaveCount(0);
  await page.evaluate(() => window.JJJ.go('trk')); await page.waitForTimeout(600);
  await expect(page.locator('#view nav.nav')).toHaveCount(1);
  await expect(page.locator('#view')).toContainText('全國修繕工坊');
  // 完工報告：施工紀錄、保固、評分
  await page.evaluate(() => { const o = window.JJJ.S.hh.install; o.status = '已完成'; o.completed_at = new Date().toISOString(); window.JJJ.go('rwr'); }); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('修繕工坊施工紀錄');
  await expect(page.locator('#view')).toContainText('施工保固');
  await page.click('#view [data-a="rwStar"][data-i="5"]'); await expect(page.locator('#view [data-a="rwStar"].on')).toHaveCount(5);
  await page.evaluate(() => window.JJJ.go('hf')); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('服務紀錄');
  expect(errs).toEqual([]);
});
