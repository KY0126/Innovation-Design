const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 師傅 App 定稿 S23-1（12/04）：路線① 到府服務四步 → 工單四步；路線② 工單紀錄 → 完工摘要；路線③ 帳號 14 頁
async function tech(page) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="tech@example.com"]'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1'); return errs; }
const rw = page => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('jjj_rw') || '{}'))[0] || {});

test('路線①：出發、到了、雷達確認、念 4 碼、開始服務、覆核、照服務包施工、驗收、實際成本', async ({ page }) => {
  const errs = await tech(page);
  await page.click('#view .card.focus');
  await expect(page.locator('#view .stpr li.on')).toContainText('出發');
  await page.click('[data-t3=go]');
  expect((await rw(page)).go).toBeTruthy();
  await page.click('[data-t3=arrive]');
  await expect(page.locator('#view')).toContainText('確認');
  await expect(page.locator('#view .stpr li.on')).toContainText('到場打卡', { timeout: 5000 });
  const code = (await rw(page)).code; expect(code).toMatch(/^\d{4}$/);
  const wrong = code === '1111' ? '2222' : '1111';
  for (const c of wrong) await page.click(`[data-t3k="${c}"]`);
  await page.click('[data-t3=codeok]');
  await expect(page.locator('#toast, .toast').first()).toContainText('號碼不對');
  for (const c of code) await page.click(`[data-t3k="${c}"]`);
  await expect(page.locator('#view .zcode span.zon')).toHaveCount(4);
  await page.click('[data-t3=codeok]');
  expect((await rw(page)).in).toBeTruthy();
  await expect(page.locator('#view .stpr li.on')).toContainText('施工');
  await page.click('[data-t3=startwork]');
  await expect(page.locator('#view h1')).toContainText(await page.evaluate(() => JJJ.S.order.code)); // S130：標題就是這張工單的單號
  await page.click('[data-t3=review]');
  await expect(page.locator('#view')).toContainText('揪夜安｜標準安裝包');
  await expect(page.locator('#view')).not.toContainText('揪一路');
  await expect(page.locator('[data-t3=kitdone]')).toHaveText('完成安裝（還差 2 項）');
  await expect(page.locator('[data-t3=kitdone]')).toBeDisabled();
  await page.click('[data-t3=duty]'); await expect(page.locator('#view')).toContainText('責任'); await page.click('[data-t3=kit]');
  await page.click('[data-t3i="5"]'); await page.click('[data-t3i="6"]');
  await expect(page.locator('[data-t3=kitdone]')).toHaveText('完成安裝，請長輩驗收');
  await page.click('[data-t3=kitdone]');
  await expect(page.locator('[data-a=accOk]')).toBeVisible({ timeout: 15000 });
  const ok = page.locator('#view [data-acc$="|1"]');
  const n = await ok.count(); for (let i = 0; i < n; i++) await ok.nth(i).click();
  await page.click('[data-a=accOk]');
  await expect(page.locator('#view h1')).toContainText('已完工', { timeout: 15000 });
  await page.click('[data-t3=cost]');
  expect((await rw(page)).cost).toBeTruthy();
  await expect(page.locator('#view .stf h1')).toHaveText('今日工單');
  expect(errs).toEqual([]);
});

test('路線③：帳號 14 頁都點得到，確認頁能送出、取消', async ({ page }) => {
  const errs = await tech(page);
  await page.evaluate(() => window.JJJAPP.go('tacct'));
  await expect(page.locator('#view')).toContainText('ABC-1234');
  for (const [go, h] of [['ta1', '名片與工程車'], ['ta2', '證照與資格'], ['ta3', '服務區域與時段'], ['ta4', '請假'], ['ta5', '本月對帳'], ['ta6', '帳號安全'], ['ta7', '定位與個資'], ['ta8', '通知']]) {
    await page.click(`[data-t3go="${go}"]`); await expect(page.locator('#view .stf h1')).toHaveText(h); await page.click('#view [data-a=back]');
  }
  await page.click('[data-t3go=ta2]'); await page.click('[data-t3go=ta2u]'); await page.click('[data-t3go=ta2c]'); await page.click('[data-t3=pop]');
  await expect(page.locator('#view .stf h1')).toHaveText('上傳新的保單'); await page.click('[data-t3go=ta2c]'); await page.click('[data-t3=inssend]');
  await expect(page.locator('#view .stf h1')).toHaveText('證照與資格'); await page.click('#view [data-a=back]');
  await page.click('[data-t3go=ta4]'); await page.click('[data-t3go=ta4c]'); await page.click('[data-t3=leave]');
  await expect(page.locator('#view .stf h1')).toHaveText('帳號');
  await page.click('[data-t3go=ta6]'); await page.click('[data-t3go=ta6c]'); await page.click('[data-t3=kick]');
  await expect(page.locator('#view .stf h1')).toHaveText('帳號安全');
  await page.click('[data-t3go=pw]'); await expect(page.locator('#view h1')).toHaveText('變更密碼');
  await expect(page.locator('#view')).not.toContainText('揪到底');
  expect(errs).toEqual([]);
});
