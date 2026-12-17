const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S98（12/17）：只停核心步驟，步數照 guide.js FLOWS
// S67：每個帳號的導覽流程（電腦版畫面）：每一步亮處都找得到、帳號不換、沒有錯誤或對話框
// （手機版與選功能、看完畫面由 flow-tour.spec.js 測）
const meEmail = page => page.evaluate(async () => { const r = await fetch('/api/me', { headers: { 'X-JJJ': '1' } }); const j = await r.json().catch(() => ({})); return j.user && j.user.email; });
for (const [role, email, url, flows] of [
  ['家庭', 'chen@example.com', '/jiujujia/app.html', [['chenHome', 3], ['safety', 5], ['quote', 3], ['warranty', 2], ['repair', 2], ['community', 2], ['points', 2], ['shop', 3]]],
  ['長輩本人', 'elder@example.com', '/jiujujia/app.html', [['elderHome', 2]]],
  ['門市店員', 'advisor@example.com', '/jiujujia/app.html', [['advHome', 2], ['advAsk', 3], ['advDiff', 2], ['advVisit', 2], ['advisor', 4]]],
  ['師傅', 'tech@example.com', '/jiujujia/app.html', [['techHome', 2], ['techGo', 3], ['techWork', 2], ['techDone', 2]]],
  ['總部', 'manager@example.com', '/jiujujia/admin.html', [['hq', 3]]],
]) {
  test(`${role}導覽（電腦版）：每條流程走完，每步亮處都找得到、不換帳號`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    test.setTimeout(360_000);
    const errs = await fresh(page);
    await page.goto(url); await tapDemo(page, `[data-demo="${email}"]`); await page.waitForTimeout(2500);
    await page.goto(url); await page.waitForFunction(() => window.JJJGUIDE);
    const app = url.endsWith('app.html');
    if (!app) await page.evaluate(() => JJJGUIDE.start());
    const log = [];
    for (const [flow, n] of flows) {
      // S93：App 沒有選功能卡，直接開始該流程（第二層先到它的起點畫面）
      if (app) { await page.evaluate(f => { const F = JJJGUIDE.flows[f], h = JJJ.S.stack[0]; JJJ.S.stack = F.on && !F.ctx ? [h, F.on[0]] : [h]; JJJ.render(); }, flow); await page.waitForTimeout(800); await page.evaluate(f => { JJJGUIDE.run(f); }, flow); }
      else await page.click(`#jgRoot [data-flow="${flow}"]`);
      for (let i = 1; i <= n; i++) {
        await expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i - 1; }, { timeout: 45_000 }).toBeTruthy();
        await page.waitForTimeout(300);
        const miss = await page.evaluate(() => JJJGUIDE.missing());
        expect.soft(miss, `${flow} 第 ${i} 步亮處`).toEqual([]);
        expect(await meEmail(page)).toBe(email);
        log.push(`${await page.locator('#jgB .jg-h span').textContent()}｜${new URL(page.url()).pathname.split('/').pop()}`);
        await page.keyboard.press('ArrowRight');
      }
      if (app) await expect(page.locator('#jgRoot')).toBeHidden({ timeout: 20_000 });
      else await expect(page.locator('#jgD')).toBeVisible({ timeout: 20_000 });
    }
    console.log(log.join('\n'));
    if (!app) { await page.click('#jgD .jg-skip'); await expect(page.locator('#jgRoot')).toBeHidden(); }
    expect(errs).toEqual([]);
  });
}
