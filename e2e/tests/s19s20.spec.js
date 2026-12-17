// 12/06 S19：示範帳號 App 與企業平台同步、企業平台手機版、王主任功能擴展中
// 12/06 S20：「功能擴展中，敬請期待」模板（J.xpCard），員工家庭福利改成橫幅卡片
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const logout = page => page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });

test('S19 App 示範帳號：林店長、張經理分開，點了開企業平台；王主任功能擴展中不能登入', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await page.click('[data-a="demoSheet"]');
  const sheet = page.locator('.demo-sheet');
  await expect(sheet.locator('[data-demo="store.mgr@example.com"]')).toContainText('企業平台');
  await expect(sheet.locator('[data-demo="manager@example.com"]')).toContainText('張經理');
  await expect(sheet.locator('a[href="admin.html"]')).toHaveCount(0);
  await expect(sheet.locator('.dacc.soon img')).toHaveAttribute('src', 'home/av/biz.png');
  await tapDemo(page, '.demo-sheet .dacc.soon');
  await expect(page.locator('#toast')).toContainText('功能擴展中，敬請期待');
  await tapDemo(page, '[data-demo="store.mgr@example.com"]');
  await page.waitForURL(/admin\.html/); await page.waitForTimeout(2000);
  await expect(page.locator('#gate')).toBeHidden();
  await expect(page.locator('#who')).toContainText('林店長');
  expect(errs).toEqual([]);
});

test('S19 企業平台示範帳號：分組與 App 同步，師傅開 App、家庭開 App 示範帳號', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html'); await page.waitForTimeout(1500);
  const g = page.locator('#gDemo');
  for (const t of ['門市主管、總部', '門市店員與師傅', '家庭', '延伸期', '張經理', '林店長', '王小明', '吳師傅', '功能擴展中，敬請期待']) await expect(g).toContainText(t);
  await expect(g.locator('[data-demo="tech@example.com"]')).toContainText('揪居家 App');
  await tapDemo(page, '#gDemo [data-soon]');
  await expect(page.locator('#gate .gerr')).toContainText('功能擴展中');
  await tapDemo(page, '#gate [data-demo="tech@example.com"]');
  await page.waitForURL(/app\.html/); await page.waitForTimeout(2000);
  await expect(page.locator('#view')).not.toContainText('會員登入');
  await logout(page);
  await page.goto('/jiujujia/admin.html'); await page.waitForTimeout(1500);
  await tapDemo(page, '#gate [data-goapp]');
  await page.waitForURL(/app\.html\?demo=1/); await page.waitForTimeout(1500);
  await expect(page.locator('.demo-sheet')).toHaveClass(/on/);
  expect(errs).toEqual([]);
});

test('S19 企業平台手機版：選單收進「選單」，表格改成卡片，沒有橫向捲動', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html'); await page.waitForTimeout(1500);
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForTimeout(2500);
  const side = page.locator('#side');
  expect((await side.boundingBox()).x).toBeLessThan(0);
  const nb = page.locator('#navBtn'); await expect(nb).toBeVisible();
  expect((await nb.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await nb.click(); await page.waitForTimeout(400);
  expect((await side.boundingBox()).x).toBeGreaterThanOrEqual(0);
  await page.click('#navX'); await page.waitForTimeout(400);
  expect((await side.boundingBox()).x).toBeLessThan(0);
  await page.evaluate(() => window.JJJA.go('acct')); await page.waitForTimeout(1500);
  const t = page.locator('.body table.mcard').first();
  await expect(t).toBeVisible();
  await expect(t.locator('thead')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(300);
  await expect(page.locator('#navBtn')).toBeHidden();
  expect((await side.boundingBox()).x).toBeGreaterThanOrEqual(0);
  expect(errs).toEqual([]);
});

test('S20 功能擴展中模板：員工家庭福利橫幅卡整張蓋遮罩，擴展期自動拿掉', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => window.JJJ.go('wsub')); await page.waitForTimeout(1500);
  const c = page.locator('.xpb');
  await expect(c).toContainText('合作企業的福委會補助員工爸媽家的揪夜安');
  await expect(c.locator('img.xpban')).toHaveAttribute('src', 'pk/p_welfare.jpg');
  await expect(c).toHaveClass(/\bxp\b/);
  await expect(c).toHaveClass(/\bdv\b/); await expect(c.locator('.xpl')).toHaveCount(0); await expect(page.locator('#view .sec4', { hasText: '陸續開放（1）' })).toHaveCount(1);
  await page.evaluate(() => { window.JJJPHASE_SET(1); window.JJJ.render(); }); await page.waitForTimeout(600);
  await expect(page.locator('.xpb')).not.toHaveClass(/\bxp\b/);
  await page.evaluate(() => window.JJJPHASE_SET(0));
  expect(errs).toEqual([]);
});
