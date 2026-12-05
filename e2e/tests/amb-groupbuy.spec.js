// 12/05 S14 校園大使全端（使用者「S13、S14 團購的部分可以定稿」）：拍攝模板、送審自動檢查、開團、家人參團、總部團購設定
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const logout = page => page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });

async function ambLogin(page) {
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="amb@example.com"]'); await page.waitForTimeout(1500);
  await page.click('[data-mamb]'); await page.waitForTimeout(800);
}

test('S14 校園大使：任務首頁 → 拍攝模板 → 自動檢查擋下保證字眼 → 改好送審 → 成果看到審核中', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await ambLogin(page);
  await expect(page.locator('nav.snav button')).toHaveText(['任務', '團購', '成果', '帳號']);
  await expect(page.locator('#view')).toContainText('7/10');
  await page.evaluate(() => window.JJJ.go('u3')); await page.waitForTimeout(800);
  await page.locator('[data-a8top]').first().click();
  for (let i = 0; i < 5; i++) { const s = page.locator(`[data-a8seg="${i}"]`); if ((await s.textContent()).trim() !== '已拍') await s.click(); }
  // 第 3 段寫「保證」：自動檢查要擋下
  await page.fill('[data-a8sub="2"]', '保證不會跌倒，免鑽孔');
  for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) { const c = page.locator(`[data-a8ck="${k}"]`); if (await c.count() && !(await c.isChecked().catch(() => false))) await c.click(); }
  await page.evaluate(() => window.JJJ.go('u3c')); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('要修改');
  await expect(page.locator('[data-a8send]')).toHaveCount(0);
  await page.evaluate(() => window.JJJ.go('u3')); await page.waitForTimeout(600);
  await page.fill('[data-a8sub="2"]', '人一經過就亮，免鑽孔');
  await page.evaluate(() => window.JJJ.go('u3c')); await page.waitForTimeout(800);
  await page.click('[data-a8send]'); await page.waitForTimeout(1200);
  // 送審後畫面維持送出的內容，不會又出現「要修改」
  await expect(page.locator('#view')).not.toContainText('要修改');
  await expect(page.locator('#view')).toContainText('已送審');
  await page.evaluate(async () => { const J = window.JJJ; J.S.stack = ['u1']; await J.LOAD.u1(); J.render(); }); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('審核中');
  expect(errs).toEqual([]);
});

test('S14 團購：一位大使同時只能開一團；家人用 LINE 連結登入後直接到團購頁，參團與取消、湊滿 10 人變已成團', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await ambLogin(page);
  const dup = await page.evaluate(async () => { try { await window.JJJ.api('/gb', { method: 'POST', body: { skus: ['light'] } }); return 'ok'; } catch (e) { return e.message; } });
  expect(dup).not.toBe('ok');
  await logout(page); await page.goto('about:blank');
  // LINE 打開分享連結：未登入先到登入頁，登入後回到這一團
  await page.goto('/jiujujia/app.html#gb=1'); await page.waitForTimeout(1200);
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await expect(page.locator('#view')).toContainText('揪夜安夜燈組');
  await expect(page.locator('#view')).toContainText('7／10 人');
  await page.click('[data-gbjoin]'); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('8／10 人');
  await page.click('[data-gbleave]'); await page.waitForTimeout(800);
  await expect(page.locator('#view')).toContainText('7／10 人');
  // 再湊 3 個家庭（chen、li、新註冊）→ 已成團
  await page.click('[data-gbjoin]'); await page.waitForTimeout(600);
  const r = await page.evaluate(async () => {
    const A = window.JJJ.api, out = [];
    await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } });
    await A('/auth/login', { method: 'POST', body: { email: 'li@example.com', password: 'demo1234' }, noAuthRedirect: true });
    out.push((await A('/gb/1/join', { method: 'POST', body: { pickup: '宅配' } })).joined);
    await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } });
    await A('/auth/register', { method: 'POST', body: { name: '測試家', email: 'gbtest@example.com', password: 'demo1234', elder_name: '待設定', elder_note: '', store: '高雄民族店' }, noAuthRedirect: true });
    await A('/gb/1/join', { method: 'POST', body: { pickup: '宅配' } });
    return (await A('/gb/1')).gb.status;
  });
  expect(r).toBe('已成團');
  expect(errs).toEqual([]);
});

test('S14 企業管理端：總部看到團購清單並修改團購設定', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => window.JJJA.go('amb')); await page.waitForTimeout(1000);
  await expect(page.locator('body')).toContainText('感應夜燈＋門檻提示燈條');
  await page.fill('#gbMin', '12'); await page.click('[data-la="gbSave"]'); await page.waitForTimeout(800);
  const c = await page.evaluate(async () => (await (await fetch('/api/gb/cfg', { headers: { 'X-JJJ': '1' } })).json()).cfg);
  expect(c.min).toBe(12);
  expect(errs).toEqual([]);
});
