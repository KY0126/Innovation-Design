const { test } = require('playwright/test');
const { expect, fresh } = require('./helpers');
// S98（2026/12/17 使用者「照這樣改」）：導覽只停核心步驟、收成一條自己操作、服務里程碑提示、登入頁歡迎卡
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
const state = page => page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state());
async function stepIs(page, flow, i, timeout = 30_000) {
  await expect.poll(async () => { const s = await state(page).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.flow === flow && s.step === i; }, { timeout }).toBeTruthy();
  await page.waitForTimeout(300);
}
const login = (page, email) => page.evaluate(async e => { const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' }; await fetch('/api/auth/logout', { method: 'POST', headers: H }); await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: e, password: 'demo1234' }) }); }, email);

test.describe('手機', () => {
  test.use(MOBILE);
  test('App 登入頁先出歡迎卡；點陳小姐就登入，接著出首頁介紹 3 個停點', async ({ page }) => {
    const errs = await fresh(page, false);
    await page.goto('/jiujujia/app.html');
    await expect(page.locator('#s98w')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('#s98w')).toContainText('評審您好');
    await expect(page.locator('#s98w [data-w]')).toHaveCount(4); // 陳小姐、王小明、吳師傅、先自己看看
    await page.click('#s98w [data-w="chen@example.com"]');
    await expect(page.locator('#s98w')).toHaveCount(0);
    await stepIs(page, 'chenHome', 0);
    await expect(page.locator('#jgB .jg-h span')).toContainText('首頁介紹　1／3');
    await expect(page.locator('#jgB .jg-act')).toHaveCount(0);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('#jgB .jg-say'), '::before').content)).not.toContain('下一步＝');
    expect(errs).toEqual([]);
  });

  test('「知道了，我來按」收成一條；自己按到下一個停點就接著說明，重新整理也接得上', async ({ page }) => {
    test.setTimeout(120_000);
    const errs = await fresh(page);
    await page.goto('/jiujujia/app.html'); await login(page, 'chen@example.com'); await page.reload(); await page.waitForTimeout(2500);
    await page.evaluate(() => { JJJGUIDE.run('safety'); });
    await stepIs(page, 'safety', 0, 45_000);
    await expect(page.locator('#jgB [data-t="next"]')).toHaveText('幫我按（示範）');
    await page.click('#jgB [data-t="mini"]');
    await expect(page.locator('#jgS')).toBeVisible();
    await expect(page.locator('#jgB')).toHaveCount(0);
    expect((await state(page)).mode).toBe('mini');
    await page.click('#view [data-go="b1"]'); // 自己按「開始 AR 量測」
    await page.locator('#view button', { hasText: '開始評估' }).first().click();
    await stepIs(page, 'safety', 1, 20_000);
    await page.click('#jgB [data-t="mini"]'); await expect(page.locator('#jgS')).toBeVisible();
    await page.reload();
    await expect(page.locator('#jgS')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('#jgS')).toContainText('2／5');
    await page.click('#jgS [data-t="open"]');
    await stepIs(page, 'safety', 1);
    expect(errs).toEqual([]);
  });

  test('里程碑：陳小姐第 7 天在揪居家主頁看到「師傅出發」，切到下一個是「完工」；導覽開著時不出', async ({ page }) => {
    test.setTimeout(120_000);
    const errs = await fresh(page);
    await page.goto('/jiujujia/app.html'); await page.evaluate(() => localStorage.setItem('jjj_demo_day', '7'));
    await login(page, 'chen@example.com'); await page.reload(); await page.waitForTimeout(2500);
    await page.evaluate(() => { JJJ.go('m2'); });
    await expect(page.locator('#s98m')).toBeVisible({ timeout: 10_000 });
    await expect(page.locator('#s98m')).toContainText('吳師傅已經出發');
    await page.click('#s98m [data-m="ff"]');
    await page.waitForFunction(() => localStorage.getItem('jjj_demo_day') === '30');
    await page.waitForTimeout(2500);
    await page.evaluate(() => { JJJ.S.stack = ['home']; JJJ.go('m2'); });
    await expect(page.locator('#s98m')).toContainText('保固從完工日開始算', { timeout: 10_000 });
    await page.click('#s98m [data-m="x"]'); await expect(page.locator('#s98m')).toHaveCount(0);
    // 同一次登入不再出現
    await page.evaluate(() => { JJJ.S.stack = ['home']; JJJ.render(); JJJ.go('m2'); }); await page.waitForTimeout(2500);
    await expect(page.locator('#s98m')).toHaveCount(0);
    expect(errs).toEqual([]);
  });
});

test('管理端登入頁歡迎卡：點張經理就登入並開始總部導覽', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/jiujujia/admin.html'); await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); await page.goto('/jiujujia/admin.html');
  await expect(page.locator('#s98w')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#jgC')).toHaveCount(0);
  await page.click('#s98w [data-w="manager@example.com"]');
  await stepIs(page, 'hq', 0, 45_000);
  await expect(page.locator('#jgB .jg-h span')).toHaveText('營運總覽　1／3');
});
