const { test } = require('playwright/test');
const { expect, fresh, tapDemo } = require('./helpers');
// S132（2026/12/23 使用者「照這樣改（3 張都做）」）：師傅一次一步、今日總覽一件一行、後台搜尋找得到功能
const path = require('path'), fs = require('fs');
const IMG = f => ({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: fs.readFileSync(path.join(__dirname, '../../jiujujia/home/s70/70_林媽媽家_' + f)) }), VID = n => path.join(__dirname, `fixtures/${n}s.webm`);
const UP = { 5: 'sn', 7: 'vid', 8: 'near' };
const toStep = async (page, n) => { await page.locator('#view [data-a="tOpen"]').first().click(); await page.evaluate(n => { const k = ['m', 'ph0', 'g', 's', 'b', 'scan', 'fine', 'test'].slice(0, n - 1); JJJ.go('t3'); k.forEach(x => document.querySelector(`#view [data-ts="${x}"]`).click()); }, n); await expect(page.locator('#view .s52cur .ck')).toHaveText(String(n)); };
const tech = async page => { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="tech@example.com"]'); await expect.poll(() => page.evaluate(() => !!(window.JJJ && JJJ.S.me && !JJJ.S.stack.includes('login'))), { timeout: 20_000 }).toBeTruthy(); await page.waitForTimeout(1200); return errs; };
test.describe('師傅手機', () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  test('施工步驟一次只看一步；要拍的在那一步拍；全部做完、三樣傳齊才能完工', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="tech@example.com"]');
    await expect.poll(() => page.evaluate(() => !!(window.JJJ && JJJ.S.me && !JJJ.S.stack.includes('login'))), { timeout: 20_000 }).toBeTruthy(); await page.waitForTimeout(1200);
    await page.locator('#view [data-a="tOpen"]').first().click(); await page.evaluate(() => JJJ.go('t3'));
    const step = page.locator('#view [data-ts]:visible'), up = page.locator('#view .s52at:visible'), done = page.locator('#view [data-a="tDone"]');
    await expect(step).toHaveCount(1); await expect(up).toHaveCount(0); await expect(page.locator('#view [data-td]').first()).toBeHidden();
    // 展開看全部，再收回來
    await page.click('[data-s132="all"]'); await expect(step).toHaveCount(11); await page.click('[data-s132="all"]'); await expect(step).toHaveCount(1);
    // 現場狀況點開才看得到
    await page.click('.s132ex summary'); await expect(page.locator('#view [data-a="tDiffGo"]')).toBeVisible();
    for (let i = 0; i < 11; i++) {
      await expect(page.locator('#view .s52cur .ck')).toHaveText(String(i + 1));
      if (UP[i]) { await expect(up).toHaveCount(1); await expect(page.locator('[data-s132="done"]')).toBeDisabled(); await expect(done).toBeDisabled(); await page.click(`[data-s50="t3|${UP[i]}"]`); }
      if (i === 8) { await expect(up).toContainText('AI 稽核 示範結果'); await expect(up.locator('[data-s85="c2"]')).toContainText('走道的 2 盞夜燈還沒拍到'); }
      await page.click('[data-s132="done"]');
    }
    await expect(page.locator('[data-s50t3]')).toContainText('已傳 3／3'); await expect(done).toBeEnabled();
    expect(errs).toEqual([]);
  });
  test('第 6 步：拍條碼讀序號、手動輸入、重複會擋、沒有序號改拍照', async ({ page }) => {
    await page.addInitScript(() => { window.BarcodeDetector = class { async detect() { return window.__code ? [{ rawValue: window.__code }] : []; } }; });
    const errs = await tech(page); await toStep(page, 6); const up = page.locator('#view .s52at:visible'), N = await page.evaluate(() => +document.querySelector('.s132p b').textContent.match(/／(\d+)/)[1]);
    expect(N).toBeGreaterThan(1); await expect(page.locator('[data-s132="done"]')).toHaveText(`還差 ${N} 件序號`);
    // 讀不到條碼 → 改手動輸入
    await up.locator('[data-t3f^="code"]').setInputFiles(IMG('床邊_改善前_v1.jpg')); await expect(up).toContainText('讀不到條碼');
    // 讀到條碼 → 先帶入，師傅確認才存
    await page.evaluate(() => { window.__code = 'sn-a001'; }); await up.locator('[data-t3f^="code"]').setInputFiles(IMG('床邊_改善前_v1.jpg'));
    await expect(page.locator('#s132sn')).toHaveValue('sn-a001'); await page.click('[data-s50^="snok"]'); await expect(up).toContainText('SN-A001'); await expect(up).toContainText(`1／${N}`);
    // 同一個序號不能填兩次
    await page.click('[data-s50^="snin"]'); await page.fill('#s132sn', 'SN-A001'); await page.click('[data-s50^="snok"]'); await expect(up.locator('[role=alert]')).toContainText('已經填過'); await expect(up).toContainText(`1／${N}`);
    await page.fill('#s132sn', 'SN-A002'); await page.click('[data-s50^="snok"]'); await expect(up).toContainText(`2／${N}`);
    await up.locator('[data-t3f^="none"]').setInputFiles(IMG('走廊_改善前_v1.jpg')); await expect(up).toContainText('沒有序號，已拍照'); await expect(up).toContainText(`3／${N}`);
    await page.click('[data-s50="snre|0"]'); await expect(up).toContainText(`2／${N}`);
    expect(errs).toEqual([]);
  });
  test('第 8、9 步：影片不到 5 秒要重拍；照片太暗、模糊、重複會提醒，可請店長覆核；都不送出手機', async ({ page }) => {
    const errs = await tech(page); await toStep(page, 8); const up = page.locator('#view .s52at:visible'), next = page.locator('[data-s132="done"]');
    const sent = []; page.on('request', r => { if (r.method() === 'POST' && !/^(blob|data):/.test(r.url()) && (r.postData() || '').length > 5000) sent.push(r.url()); });
    await up.locator('[data-t3f="vid"]').first().setInputFiles(VID(3)); await expect(up).toContainText('請重拍，至少 5 秒'); await expect(next).toBeDisabled();
    await up.locator('[data-t3f="vid"]').first().setInputFiles(VID(6)); await expect(up).toContainText('長度夠'); await next.click();
    const mk = async filter => Buffer.from(await page.evaluate(async f => { const i = new Image(); i.src = 'home/s70/70_林媽媽家_浴室門口_改善後_v1.jpg'; await i.decode(); const c = document.createElement('canvas'); c.width = 800; c.height = 600; const g = c.getContext('2d'); g.filter = f; g.drawImage(i, 0, 0, 800, 600); return c.toDataURL('image/jpeg', .9).split(',')[1]; }, filter), 'base64');
    const put = async buffer => up.locator('[data-t3f="near"]').first().setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer });
    await put(await mk('brightness(.15)')); await expect(up).toContainText('照片太暗'); await expect(next).toBeDisabled();
    await put(await mk('blur(14px)')); await expect(up).toContainText('照片模糊');
    await page.click('[data-s50="nearmgr"]'); await expect(up).toContainText('已請店長覆核'); await expect(next).toBeEnabled();
    await put(await mk('none')); await expect(up).toContainText('夠亮、清楚、沒有重複'); await expect(up).toContainText('你的照片不會送給 AI');
    expect(sent).toEqual([]); expect(errs).toEqual([]);
  });
});
test.describe('企業後台', () => {
  test.use({ viewport: { width: 1366, height: 768 } });
  for (const who of ['manager@example.com', 'store.mgr@example.com']) test(`${who}：今日總覽一件一行，按了直接打開那一件；搜尋找得到功能；左邊選單照樣全部展開`, async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/admin.html'); await tapDemo(page, `[data-demo="${who}"]`); await page.waitForSelector('#nav button');
    await expect(page.locator('.today3 .s132r').first()).toContainText('今天');
    await page.click('[data-s132ap="D2"]');
    await expect(page.locator('#title')).toHaveText('待確認清單'); await expect(page.locator('.apl tr.sel')).toContainText('黃先生家');
    await page.locator('#gSearch').pressSequentially('報價');
    await page.locator('#gSearchPop .row', { hasText: '方案與報價' }).getByRole('button').click();
    await expect(page.locator('#title')).toHaveText('方案與報價'); await expect(page.locator('#gSearchPop')).toBeHidden();
    await page.fill('#gSearch', '沒有這個'); await expect(page.locator('#gSearchPop')).toContainText('找不到');
    await page.fill('#gSearch', ''); await expect(page.locator('#gSearchPop')).toBeHidden();
    expect(await page.locator('#nav button[data-tab]').count()).toBeGreaterThan(35);
    expect(errs).toEqual([]);
  });
});
