const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S85 揪揪建議卡（App 與企業管理端）：每端看得到卡片，按「採用／修改／不用」才記錄（本機 jjj_ai_sug；雲端函式連不到也不影響畫面）
const recs = page => page.evaluate(() => JSON.parse(localStorage.getItem('jjj_ai_sug') || '[]'));

test('S85 家人：揪居家主頁有保養到期建議，按「先不用」記錄並 30 天不再出現', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(1200);
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(600);
  const c = page.locator('[data-s85="a1"]'); await expect(c).toContainText('揪揪建議');
  await c.locator('[data-s85d="reject"]').click();
  await expect(c.locator('[data-s85r]')).toContainText('已記錄：不用');
  const r = await recs(page); expect(r.length).toBe(1); expect(r[0].source).toBe('s85_maint'); expect(r[0].decision).toBe('reject');
  await page.evaluate(() => window.JJJ.go('m2')); await page.waitForTimeout(400);
  await expect(page.locator('[data-s85="a1"]')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('S85 師傅：今日工單排順序、出發前簡報都有卡片，按「照這個順序」記錄採用', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="tech@example.com"]');
  const c0 = page.locator('[data-s85="c0"]'); await expect(c0).toContainText('24 公里', { timeout: 10000 });
  await c0.locator('[data-s85d="adopt"]').click();
  await expect(c0.locator('[data-s85d="adopt"]')).toHaveAttribute('aria-pressed', 'true');
  expect((await recs(page))[0]).toMatchObject({ source: 's85_route', decision: 'adopt' });
  await page.click('#view .card.focus');
  await expect(page.locator('[data-s85="c1"]')).toContainText('出發前看一下');
  expect(errs).toEqual([]);
});

test('S85 店員：今日案件有到店前簡報；總部：派工建議有理由、即時總覽有 AI 採用紀錄', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html'); await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
  const b1 = page.locator('[data-s85="b1"]'); await expect(b1).toContainText('到店前簡報', { timeout: 15000 });
  await b1.locator('[data-s85d="modify"]').click();
  expect((await recs(page))[0]).toMatchObject({ source: 's85_brief', decision: 'modify' });
  await page.$eval('[data-acc="out"]', b => b.click()); await page.$eval('[data-acc="out"]', b => b.click());
  await page.waitForURL(/admin\.html/); await tapDemo(page, '#gate [data-demo="manager@example.com"]');
  const d1 = page.locator('[data-s85="d1"]'); await expect(d1).toContainText('揪揪 AI 採用紀錄', { timeout: 15000 });
  await expect(d1).toContainText('其中 1 筆是這台裝置剛按的');
  expect(errs).toEqual([]);
});
