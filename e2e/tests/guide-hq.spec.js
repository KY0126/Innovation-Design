const { test } = require('playwright/test');
const { expect } = require('./helpers');
// 12/19 使用者「照這樣改」：補回經理（5 條）與店長（2 條）導覽；電腦版選功能卡橫排滿版、圖文 1.618:1；手機版維持直的
const st = page => page.evaluate(() => JJJGUIDE.state());
async function step(page, i) { await expect.poll(async () => { const s = await st(page).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.step === i; }, { timeout: 30_000 }).toBeTruthy(); await page.waitForTimeout(400); }
for (const [email, ids] of [['manager@example.com', ['hq', 'hqOps', 'hqWish', 'hqKpi', 'hqSys']], ['store.mgr@example.com', ['smAppr', 'smStore']]]) {
  test(`${email} 選功能卡橫排，每一條每一步的紅框都找得到`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop');
    test.setTimeout(180_000);
    await page.goto('/jiujujia/admin.html'); await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('jjj_s98w', '1'); }); await page.goto('/jiujujia/admin.html');
    await page.locator(`#gate [data-demo="${email}"]`).first().click({ force: true });
    await expect(page.locator('#jgC .jg-cd')).toHaveCount(ids.length, { timeout: 15_000 });
    await expect(page.locator('#jgCol.jg-wide')).toHaveCount(1);
    const ys = await page.locator('#jgC .jg-cd').evaluateAll(L => L.map(e => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(ys).size, '一列排完').toBe(1);
    const r = await page.locator('#jgC .jg-cd').first().evaluate(c => { const a = c.children[0].getBoundingClientRect().height, b = c.children[1].getBoundingClientRect().height; return a / b; });
    expect(r).toBeGreaterThan(1.5); expect(r).toBeLessThan(1.75);
    for (const id of ids) {
      await page.evaluate(id => JJJGUIDE.run(id), id);
      const n = await page.evaluate(id => JJJGUIDE.flows[id].steps.length, id);
      for (let i = 0; i < n; i++) {
        await step(page, i);
        expect(await page.evaluate(() => JJJGUIDE.missing()), `${id} 第 ${i + 1} 步`).toEqual([]);
        if (i < n - 1) await page.click('#jgB [data-t="next"]');
      }
      await page.evaluate(() => JJJGUIDE.stop());
    }
  });
}
test('手機寬度：門市店員的選功能卡維持直的', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  // S127：consultant.html 沒登入會自己轉去 admin.html；字型不擋畫面後轉得更快，先在不會轉頁的首頁清資料，避免 evaluate 撞上轉頁
  await page.goto('/index.html'); await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('jjj_s98w', '1'); }); await page.goto('/jiujujia/consultant.html');
  await page.locator('#gate [data-demo="advisor@example.com"]').first().click({ force: true });
  await expect(page.locator('#jgC .jg-cd')).toHaveCount(4, { timeout: 15_000 });
  await expect(page.locator('#jgCol.jg-wide')).toHaveCount(0);
});
