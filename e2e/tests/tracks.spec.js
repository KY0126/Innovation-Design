const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S67：每個帳號的導覽流程（電腦版畫面）：每一步亮處都找得到、帳號不換、沒有錯誤或對話框
// （手機版與選功能、看完畫面由 flow-tour.spec.js 測）
const meEmail = page => page.evaluate(async () => { const r = await fetch('/api/me', { headers: { 'X-JJJ': '1' } }); const j = await r.json().catch(() => ({})); return j.user && j.user.email; });
for (const [role, email, url, flows] of [
  ['家庭', 'chen@example.com', '/jiujujia/app.html', [['safety', 6], ['care', 6], ['shop', 5]]],
  ['門市店員', 'advisor@example.com', '/jiujujia/app.html', [['advisor', 5]]],
  ['師傅', 'tech@example.com', '/jiujujia/app.html', [['tech', 4]]],
  ['總部', 'manager@example.com', '/jiujujia/admin.html', [['hq', 4]]],
]) {
  test(`${role}導覽（電腦版）：每條流程走完，每步亮處都找得到、不換帳號`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    test.setTimeout(360_000);
    const errs = await fresh(page);
    await page.goto(url); await tapDemo(page, `[data-demo="${email}"]`); await page.waitForTimeout(2500);
    await page.goto(url); await page.waitForFunction(() => window.JJJGUIDE);
    await page.evaluate(() => JJJGUIDE.start());
    const log = [];
    for (const [flow, n] of flows) {
      await page.click(`#jgRoot [data-flow="${flow}"]`);
      for (let i = 1; i <= n; i++) {
        await expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i - 1; }, { timeout: 45_000 }).toBeTruthy();
        await page.waitForTimeout(300);
        const miss = await page.evaluate(() => JJJGUIDE.missing());
        expect.soft(miss, `${flow} 第 ${i} 步亮處`).toEqual([]);
        expect(await meEmail(page)).toBe(email);
        log.push(`${await page.locator('#jgB .jg-h span').textContent()}｜${new URL(page.url()).pathname.split('/').pop()}`);
        await page.keyboard.press('ArrowRight');
      }
      await expect(page.locator('#jgD')).toBeVisible({ timeout: 20_000 });
    }
    console.log(log.join('\n'));
    await page.click('#jgD .jg-skip');
    await expect(page.locator('#jgRoot')).toBeHidden();
    expect(errs).toEqual([]);
  });
}
