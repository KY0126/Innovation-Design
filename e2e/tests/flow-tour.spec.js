const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const AxeBuilder = require('@axe-core/playwright').default;
// S93（2026/12/17 使用者「照這樣改」）：App 導覽改兩層
// 第一層：登入後進首頁就出現（每次登入一次），介紹首頁主要功能；第二層：點進功能才出現，照真正的點擊順序教。
// 泡泡有「上一步／下一步」，點遮罩不會往下走；關掉時提示右上角「導覽」鈕；登入頁不出現導覽。
// （企業管理端、門市電腦版仍是選功能＋看完畫面，見 follow.spec.js、tracks.spec.js 的總部）
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const state = page => page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state());
const head = page => page.locator('#jgB .jg-h span');
async function stepIs(page, flow, i, timeout = 30_000) {
  await expect.poll(async () => { const s = await state(page).catch(() => null); return !!s && s.mode === 'step' && !s.busy && s.flow === flow && s.step === i; }, { timeout }).toBeTruthy();
  await page.waitForTimeout(300);
}
const meEmail = page => page.evaluate(async () => { const r = await fetch('/api/me', { headers: { 'X-JJJ': '1' } }); const j = await r.json().catch(() => ({})); return j.user && j.user.email; });
// 不關自動導覽：登入後應該自己出現
async function login(page, email) {
  const errs = await fresh(page, false);
  await page.goto('/jiujujia/app.html'); await page.waitForTimeout(1200);
  await expect(page.locator('#jgRoot:not([hidden]) #jgB, #jgRoot:not([hidden]) #jgC'), '登入頁不出現導覽').toHaveCount(0);
  await tapDemo(page, `[data-demo="${email}"]`);
  return errs;
}

test.describe('手機', () => {
  test.use(MOBILE);
  test('陳小姐：登入後首頁自動出第一層 3 站；下一步、上一步、亮處都找得到；點遮罩不會往下走', async ({ page }) => {
    const errs = await login(page, 'chen@example.com');
    await stepIs(page, 'chenHome', 0);
    await expect(head(page)).toContainText('首頁介紹　1／3');
    await expect(page.locator('#jgB [data-t="prev"]')).toBeVisible();
    await expect(page.locator('#jgB [data-t="next"]')).toHaveText('下一步');
    for (let i = 0; i < 3; i++) {
      await stepIs(page, 'chenHome', i);
      expect.soft(await page.evaluate(() => JJJGUIDE.missing()), `第 ${i + 1} 站亮處`).toEqual([]);
      if (i === 1) { // 點遮罩（亮處以外）不會往下走
        await page.mouse.click(8, 420); await page.waitForTimeout(500);
        expect((await state(page)).step).toBe(1);
        await page.click('#jgB [data-t="prev"]'); await stepIs(page, 'chenHome', 0);
        await page.click('#jgB [data-t="next"]'); await stepIs(page, 'chenHome', 1);
      }
      if (i === 2) await expect(page.locator('#jgB [data-t="next"]')).toHaveText('完成');
      await page.click('#jgB [data-t="next"]');
    }
    await expect(page.locator('#jgRoot')).toBeHidden({ timeout: 10_000 });
    expect(await meEmail(page)).toBe('chen@example.com');
    expect(errs).toEqual([]);
  });

  test('關掉導覽：提示右上角「導覽」鈕，按「導覽」再打開同一頁的導覽；同一次登入不會再自動跳', async ({ page }) => {
    const errs = await login(page, 'chen@example.com');
    await stepIs(page, 'chenHome', 0);
    await page.keyboard.press('Escape');
    await expect(page.locator('#jgRoot')).toBeHidden();
    await expect(page.locator('#jgHint .bb')).toBeVisible();
    await expect(page.locator('#jgHint .bb')).toContainText('導覽');
    await expect(page.locator('#jgHint .rg')).toBeVisible(); // 紅框圈住右上角「導覽」
    expect(await page.evaluate(() => localStorage.getItem('jjj_g_off'))).toBeNull(); // App 不再永久關掉
    await page.evaluate(() => { JJJ.go('mem'); }); await page.waitForTimeout(400); await page.evaluate(() => { JJJ.S.stack = ['home']; JJJ.render(); }); await page.waitForTimeout(1500);
    await expect(page.locator('#jgRoot:not([hidden]) #jgB')).toHaveCount(0);
    await page.evaluate(() => JJJGUIDE.start());
    await stepIs(page, 'chenHome', 0);
    expect(errs).toEqual([]);
  });

  test('第二層：首頁點「揪居家」不自動跳，按「導覽」才出現安全評估，5 個核心停點照點擊順序、亮處都找得到、不換帳號', async ({ page }) => {
    test.setTimeout(180_000);
    const errs = await login(page, 'chen@example.com');
    await stepIs(page, 'chenHome', 0);
    // 第一站亮處就是「揪居家」：直接點亮處＝關掉第一層、進功能
    const b = await page.locator('#view .hg1').first().boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await expect.poll(() => page.evaluate(() => JJJ.S.stack.join())).toBe('home,m2');
    await page.waitForTimeout(1500); await expect(page.locator('#jgRoot')).toBeHidden(); // S131：點進功能不自動跳導覽
    await page.click('#view [onclick*="JJJHELP"]:visible');
    await page.getByRole('button', { name: '開啟導覽' }).click();
    await stepIs(page, 'safety', 0, 20_000);
    await expect(head(page)).toContainText('1／5');
    for (let i = 0; i < 5; i++) {
      await stepIs(page, 'safety', i, 45_000);
      if (i < 4) await expect(page.locator('#jgB [data-t="next"]')).toHaveText('幫我按（示範）');
      expect.soft(await page.evaluate(() => JJJGUIDE.missing()), `安全評估第 ${i + 1} 步亮處`).toEqual([]);
      expect(await meEmail(page)).toBe('chen@example.com');
      await page.click('#jgB [data-t="next"]');
    }
    await expect(page.locator('#jgRoot')).toBeHidden({ timeout: 20_000 });
    expect(errs).toEqual([]);
  });

  test('林媽媽：登入就大字，首頁導覽 2 步', async ({ page }) => {
    const errs = await login(page, 'elder@example.com');
    await stepIs(page, 'elderHome', 0);
    await expect(head(page)).toContainText('1／2');
    expect.soft(await page.evaluate(() => JJJGUIDE.missing())).toEqual([]);
    await page.click('#jgB [data-t="next"]'); await stepIs(page, 'elderHome', 1);
    expect.soft(await page.evaluate(() => JJJGUIDE.missing())).toEqual([]);
    await page.click('#jgB [data-t="next"]');
    await expect(page.locator('#jgRoot')).toBeHidden();
    expect(errs).toEqual([]);
  });

  for (const [who, email, flow] of [['門市店員', 'advisor@example.com', 'advHome'], ['師傅', 'tech@example.com', 'techHome']]) {
    test(`${who}：登入後首頁導覽 2 步，亮處都找得到`, async ({ page }) => {
      const errs = await login(page, email);
      for (let i = 0; i < 2; i++) {
        await stepIs(page, flow, i);
        expect.soft(await page.evaluate(() => JJJGUIDE.missing()), `第 ${i + 1} 步`).toEqual([]);
        await page.click('#jgB [data-t="next"]');
      }
      await expect(page.locator('#jgRoot')).toBeHidden();
      expect(await meEmail(page)).toBe(email);
      expect(errs).toEqual([]);
    });
  }

  test('其他帳號（李小姐）：不自動出導覽；按導覽只提示這個帳號沒有導覽', async ({ page }) => {
    const errs = await fresh(page, false);
    await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="li@example.com"]'); await page.waitForTimeout(2500);
    await expect(page.locator('#jgRoot:not([hidden]) #jgB')).toHaveCount(0);
    await page.evaluate(() => JJJGUIDE.start());
    await expect(page.locator('#jgC .jg-say')).toContainText('這個帳號沒有導覽');
    await page.click('#jgC .jg-skip');
    await expect(page.locator('#jgRoot')).toBeHidden();
    expect(errs).toEqual([]);
  });
});

test('無障礙（axe）：導覽泡泡與關掉提示沒有 serious／critical 問題', async ({ browser }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
  await login(page, 'chen@example.com');
  await stepIs(page, 'chenHome', 0);
  const scan = async inc => (await new AxeBuilder({ page }).include(inc).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}：${v.nodes.map(x => x.target.join(' ')).join('、')}`);
  expect(await scan('#jgRoot'), '泡泡').toEqual([]);
  await page.click('#jgB [data-t="next"]'); await stepIs(page, 'chenHome', 1);
  expect(await scan('#jgRoot'), '第 2 站').toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#jgHint .bb')).toBeVisible();
  expect(await scan('#jgHint'), '關掉提示').toEqual([]);
  await ctx.close();
});

test('電腦版（消費者端外框）：登入頁沒有導覽；登入後導覽泡泡在手機框內', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.goto('/consumer.html?tour=week'); await page.waitForTimeout(1500);
  await expect(page.locator('#jgRoot:not([hidden]) #jgC, #jgRoot:not([hidden]) #jgB')).toHaveCount(0);
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await stepIs(page, 'chenHome', 0);
  const shell = await page.locator('#view').boundingBox(), bb = await page.locator('#jgB').boundingBox();
  expect(bb.x).toBeGreaterThanOrEqual(shell.x - 1); expect(bb.x + bb.width).toBeLessThanOrEqual(shell.x + shell.width + 1);
  await expect(page.locator('#jg, .jgb')).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(JJJGUIDE.flows))).toEqual(['chenHome', 'elderHome', 'advHome', 'techHome', 'safety', 'quote', 'warranty', 'repair', 'community', 'points', 'shop', 'advAsk', 'advDiff', 'advVisit', 'advisor', 'techGo', 'techWork', 'techDone', 'hq', 'hqOps', 'hqWish', 'hqKpi', 'hqSys', 'smAppr', 'smStore']);
});
