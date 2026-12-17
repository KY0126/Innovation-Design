// S95（2026-12-17）：報名活動（首頁入口、搜尋、篩選、可報名／擴展中預覽、開放時通知我）、門市名單、通知設定兩區
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const app = (page, fn) => page.evaluate(f => new Function('A', f)(window.JJJAPP), fn);
const shown = page => page.$$eval('[data-a95c]', L => L.filter(x => !x.hidden).map(x => x.dataset.a95c));

test('S95 報名活動：首頁入口、搜尋篩選、報名與開放時通知我存資料庫，門市看得到', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector('.a95hg').click()); await page.waitForTimeout(800);
  await expect(page.locator('.a95hd')).toContainText('報名活動專區');
  await expect(page.locator('.top h1')).toHaveText('報名活動');
  expect(await shown(page)).toEqual(['night', 'kid', 'cook', 'talk']);
  // 擴展中卡片不能被通用的陸續開放遮罩（xp.js）重新分組
  await expect(page.locator('#view .sec4')).toHaveCount(0);
  await page.fill('[data-a95q]', '講座'); expect(await shown(page)).toEqual(['talk']);
  await page.fill('[data-a95q]', '');
  await page.click('[data-a95="tab|廚藝教室"]'); expect(await shown(page)).toEqual(['cook']);
  await page.click('[data-a95="tab|全部活動"]');
  await page.locator('[data-a95="sheet|f"]').nth(1).click();
  await page.click('[data-a95="floc|高雄澄清店"]'); await expect(page.locator('[data-a95="fapply"]')).toContainText('看 0 個活動');
  await page.click('[data-a95="floc|高雄民族店"]'); await page.click('[data-a95="fstat|擴展中"]'); await page.click('[data-a95="fapply"]');
  expect(await shown(page)).toEqual(['cook', 'talk']);
  await page.locator('[data-a95="sheet|f"]').nth(1).click(); await page.click('[data-a95="fclear"]'); await page.click('[data-a95="fapply"]');
  // 擴展中：預覽＋開放時通知我（寫進我登記的通知）
  await page.click('[data-a95c="talk"]');
  await expect(page.locator('#view')).toContainText('社工、建築師、室內設計師、居安規畫師');
  await page.click('[data-a95="sheet|w"]'); await page.click('[data-a95="wtimes|平日晚上"]'); await page.click('[data-a95="wsend|talk"]');
  await expect(page.locator('.s54bar')).toContainText('已登記');
  await app(page, "A.go('mynt')"); await expect(page.locator('#view')).toContainText('老屋安心講座');
  // 可報名：夜間防跌體驗
  await app(page, "A.S.stack=['act95'];A.render()"); await page.click('[data-a95c="night"]');
  await page.click('[data-a95="sess|n2"]'); await page.click('[data-a95="pp|1"]'); await page.click('[data-a95="reg|night"]');
  await expect(page.locator('#view')).toContainText('我的報名');
  // 門市店員：活動報名名單＋登記時段
  await page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="advisor@example.com"]'); await page.waitForTimeout(1500);
  await page.click('[data-a95s]'); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText('3／8 位');
  await expect(page.locator('#view')).toContainText('平日晚上 1');
  expect(errs).toEqual([]);
});

test('S95 通知設定：已開放 7 項可切換並存起來、陸續開放 2 項', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1500);
  await app(page, "A.S.stack=['home','m2'];A.go('nset')"); await page.waitForTimeout(500);
  await expect(page.locator('#view')).toContainText('已開放（7）');
  await expect(page.locator('#view')).toContainText('陸續開放（2）');
  await expect(page.locator('.n95off')).toContainText('長輩作息有異狀時立即通知');
  await page.click('[data-n95="svc"]'); await expect(page.locator('[data-n95="svc"]')).toHaveAttribute('aria-checked', 'false');
  await page.waitForTimeout(300);
  const ns = await page.evaluate(() => fetch('/api/home', { headers: { 'X-JJJ': '1' } }).then(r => r.json()).then(d => (d.household.prefs || {}).ns));
  expect(ns.svc).toBe(false);
  expect(errs).toEqual([]);
});
