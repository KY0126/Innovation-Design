const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 服務進度 4 段、預約時間選擇 S28、完工付款第 5 版（12/01 照這樣改）
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const stage = page => page.locator('#view .s4hd .s4bar li');

test('揪夜安服務進度：4 段 11 個時間點，已完成是實心紅底數字，可回看當時畫面，付款用合計', async ({ page }) => {
  const errs = await login(page, '0912000002');
  const has = await page.evaluate(() => { const o = window.JJJ.S.hh && window.JJJ.S.hh.install; if (!o || !o.code) return false; o.status = '已排程'; o.label = '12/4（五）09:00–11:00'; o.completed_at = null; return true; });
  test.skip(!has, '示範家庭沒有安裝工單');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.s4id = 'jy'; A.go('svp'); });
  await expect(page.locator('.top h1')).toHaveText('服務進度');
  await expect(stage(page)).toHaveCount(4);
  await expect(stage(page).nth(0)).toHaveClass(/cu/);
  await expect(page.locator('#view .s4now h4')).toContainText('預約確認');
  // 1-1：中間大格是預約修繕畫面，選時間只換成 S28
  await expect(page.locator('#view .s4pane [data-s28box="rwb"] .s28rec')).toContainText('門市排定');
  await expect(page.locator('#view .s4pane')).not.toContainText('確認預約');
  await page.click('[data-s4="jy|book"]');
  await expect(page.locator('#view .s4now h4')).toContainText('到府前準備');
  await page.click('[data-s4prep="jy|park"]');
  await expect(page.locator('[data-s4prep="jy|park"]')).toHaveText('路邊停車格');
  await page.click('[data-s4="jy|prep"]');
  // 第 2 段：已完成的第 1 段是實心紅底白色數字，不打勾
  await expect(stage(page).nth(0)).toHaveClass(/dn/);
  await expect(stage(page).nth(0).locator('i')).toHaveText('1');
  await expect(page.locator('#view .s4now h4')).toContainText('技師出發');
  await expect(page.locator('#view .s4fam')).toContainText('技師出發');
  for (const n of ['到場報到', '身分核對', '施工進行', '現場追加確認']) { await page.click('[data-s4="jy|adv"]'); await expect(page.locator('#view .s4now h4')).toContainText(n); }
  await expect(page.locator('#view .s4pane')).toContainText('新的合計');
  await page.click('[data-s4="jy|addYes"]');
  await expect(page.locator('#view .s4now h4')).toContainText('完工驗收');
  await page.click('[data-s4="jy|adv"]');
  // 4-2 完工付款：施工費已付、現場追加、合計；明細可展開；發票載具
  const pane = page.locator('#view .s4pane');
  await expect(pane).toContainText('施工費（揪夜安方案）');
  await expect(pane).toContainText('已付');
  await expect(pane.locator('.s4tot')).toContainText('合計');
  await expect(pane.locator('.s4tot span')).toHaveText('$800');
  await expect(pane).toContainText('現場付給技師（現金）');
  await expect(pane).toContainText('LINE 不會跟你收款');
  await page.click('[data-s4="jy|px|add"]');
  await expect(pane.locator('.s4det')).toContainText('多向性扶手');
  await page.click('[data-s4="jy|inv"]');
  await expect(page.locator('.rbSheet')).toContainText('手機條碼');
  await page.click('[data-s4="jy|iv|phone"]'); await page.click('[data-s4="jy|ivok"]');
  await expect(pane).toContainText('手機條碼');
  await page.click('[data-s4="jy|pay"]');
  await expect(page.locator('#view .s4now h4')).toContainText('建檔保固');
  // 回看：點開已完成的段
  await page.locator('#view .s4done .r').filter({ hasText: '到府' }).click();
  await page.locator('#view .s4done .sl button', { hasText: '身分核對' }).click();
  await expect(page.locator('#view .s4back')).toContainText('這是當時的畫面');
  await expect(page.locator('#view .s4pane .rwCode span')).toHaveCount(4);
  await page.click('#view .s4back button');
  await expect(page.locator('#view .s4now h4')).toContainText('建檔保固');
  // 安裝進度頁用同一個版型
  await page.evaluate(() => window.JJJAPP.go('ip'));
  await expect(page.locator('#view .s4hd .s4bar li')).toHaveCount(4);
  expect(errs).toEqual([]);
});

test('家電維修：送出時帶希望檢測時間，服務進度第 1 段是原廠報價確認；改期與月曆', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = true; A.go('rb'); });
  await page.click('[data-rb=fix]');
  await expect(page.locator('[data-s28box="rbfix"]')).toContainText('希望檢測的時間');
  await expect(page.locator('[data-rbfslot="什麼時候都可以"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('[data-s28="rbfix|cal"]');
  await expect(page.locator('.s28cal')).toBeVisible();
  await page.locator('.s28cal button:not([aria-disabled])').nth(2).click();
  await expect(page.locator('.s28cal')).toHaveCount(0);
  await page.click('[data-rb=fixCk] i'); await page.click('[data-rb=fixSubmit]');
  await expect(page.locator('.top h1')).toHaveText('服務進度');
  await page.locator('[data-s4open]').last().click();
  await expect(page.locator('#view .s4now h4')).toContainText('原廠報價確認');
  await expect(page.locator('#view .s4pane')).toContainText('$2,800');
  await page.click('#view .s4hd [data-s4$="|res"]');
  await expect(page.locator('.rbSheet')).toContainText('改到哪一天');
  await page.locator('.rbSheet [data-s4$="|resok"]').click();
  await expect(page.locator('.rbSheet')).toHaveCount(0);
  await page.locator('[data-s4$="|quoteYes"]').click();
  await expect(page.locator('#view .s4now h4')).toContainText('技師出發');
  expect(errs).toEqual([]);
});
