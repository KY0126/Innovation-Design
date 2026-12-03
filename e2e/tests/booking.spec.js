const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 報修與預約到府（11/30 21:38 照這樣改，MD 清單 M1–M27）
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const bathLight = page => page.evaluate(() => { const L = window.JJJRB.adj(window.JJJAPP.S.hh.assessment.lights); const b = L.find(x => /浴/.test(x[0])); return b && b[1]; });

test('主線：地圖點浴室 → 選項目 → 加購比較 → 地點與需求 → 勾選同意送出 → 完工驗收後浴室轉綠', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => window.JJJAPP.go('m2')); await page.waitForTimeout(400);
  expect(['y', 'r']).toContain(await bathLight(page));
  await page.locator('[data-hroom="bath"]').dispatchEvent('click');
  await expect(page.locator('.rbPop')).toContainText('浴室');
  await page.click('.rbPop [data-rb=room]');
  await expect(page.locator('.top h1')).toHaveText('修繕與安裝');
  await expect(page.locator('.rbHint')).toContainText('浴室');
  await expect(page.locator('.stpr li.on .sn')).toHaveText('1');
  await expect(page.locator('#view')).toContainText('門檻提示燈條');
  // 材料加購 → 商品小卡 → 同價位比較 → 看另一款 → 選這款加回預約
  await page.click('[data-rbmat="rail|buy"]');
  await expect(page.locator('.rbSheet')).toContainText('不鏽鋼一字型扶手');
  await page.click('.rbSheet [data-rb=cmp]');
  await expect(page.locator('.rbAlt')).toHaveCount(2);
  await page.locator('.rbAlt .am').first().click();
  await expect(page.locator('.rbSh b')).toHaveText('鋁合金一字型扶手');
  await expect(page.locator('[data-rb=cardBack]')).toBeVisible();
  await page.click('[data-rbpick]');
  await expect(page.locator('.rbSheet')).toHaveCount(0);
  await expect(page.locator('.rbMp')).toContainText('鋁合金一字型扶手');
  // 第 2 步：必填檢查
  await page.click('[data-rb=next]');
  await expect(page.locator('.stpr li.done .sn')).toHaveText('1');
  await page.click('[data-rb=next]');
  await expect(page.locator('#rbErr')).toContainText('請描述需求');
  await page.fill('#rbDesc', '浴室門口裝一支扶手');
  // 預約時間選擇（S28）：推薦卡預設已選；也可以換日期、換時段
  await expect(page.locator('[data-s28box="rbs"] .s28rec')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-s28box="rbs"] .s28d:not([aria-disabled])').nth(1).click();
  await page.locator('[data-s28box="rbs"] .s28sl button:not([disabled])').first().click();
  await expect(page.locator('[data-s28box="rbs"] .s28sl button[aria-pressed="true"]')).toHaveCount(1);
  await page.locator('[data-rbslot]').nth(2).click();
  await page.click('[data-rb=next]');
  // 第 3 步：欄位一列一項、勾選預設不打勾、必填全勾才能送出
  await expect(page.locator('.rbKV').filter({ hasText: '到府聯絡電話' })).toHaveCount(1);
  await expect(page.locator('[data-rb=submit]')).toHaveAttribute('aria-disabled', 'true');
  await page.click('[data-rbck=fee] u');
  await expect(page.locator('.rbSheet')).toContainText('7 天解除權');
  await page.click('[data-rb=feeOk]');
  for (const k of ['terms', 'priv', 'elder']) await page.click(`[data-rbck=${k}] i`);
  await expect(page.locator('[data-rb=submit]')).not.toHaveAttribute('aria-disabled', 'true');
  await page.click('[data-rb=submit]');
  await expect(page.locator('.top h1')).toHaveText('服務進度');
  await expect(page.locator('#view')).toContainText('扶手');
  await expect(page.locator('#view .s4bar').first().locator('li')).toHaveCount(4);
  // 完工＋驗收 → 完工報告 → 浴室轉綠
  await page.locator('[data-rbfin]').first().click();
  await expect(page.locator('.top h1')).toHaveText('完工報告');
  await expect(page.locator('#view')).toContainText('保固到期日');
  expect(await bathLight(page)).toBe('g');
  await page.click('[data-rb=home]');
  // 12/03 定稿確認版 4：預約紀錄改到「我的服務 › 修繕安裝」
  await page.evaluate(() => window.JJJAPP.go('mysvc'));
  await page.click('[data-h2t="ins"]');
  await expect(page.locator('#view .h2g', { hasText: '已結案' })).toBeVisible();
  expect(errs).toEqual([]);
});

test('入口：推廣卡 5 秒自動關閉、今天不再顯示；換到非試點門市時特殊項目反灰', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => window.JJJAPP.go('rb'));
  await expect(page.locator('#rbAd')).toBeVisible();
  await expect(page.locator('#rbAd')).toContainText('交給我們到府裝修');
  await expect(page.locator('#rbAd')).toHaveCount(0, { timeout: 8000 });
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = false; A.render(); });
  await page.click('[data-rb=adToday]');
  expect(await page.evaluate(() => localStorage.getItem('jjj_rb_ad'))).toBeTruthy();
  await page.click('[data-rb=svc]');
  await expect(page.locator('.rbIt').filter({ hasText: '多向性扶手安裝' })).toContainText('試點開通');
  await page.click('[data-rb=store]');
  await page.click('[data-rbstore="大昌門市"]');
  await expect(page.locator('.rbIt.dis').filter({ hasText: '多向性扶手安裝' })).toContainText('此門市暫不提供');
  await page.click('[data-go=rbprice]');
  await expect(page.locator('#view')).toContainText('2026/11/30 查詢');
  expect(errs).toEqual([]);
});

test('家電維修與空調：勾選個資才能送出，進度依類型篩選', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = true; A.go('rb'); });
  await page.click('[data-rb=fix]');
  await expect(page.locator('#view')).toContainText('發票號碼');
  await page.click('[data-rb=fixSubmit]');
  await expect(page.locator('.top h1')).toHaveText('家電維修');
  await page.click('[data-rb=fixCk] i'); await page.click('[data-rb=fixSubmit]');
  await expect(page.locator('.top h1')).toHaveText('服務進度');
  await page.click('[data-rb=entry]'); await page.click('[data-rb=ac]');
  await page.click('[data-rb=acCk] i'); await page.click('[data-rb=acSubmit]');
  await page.click('[data-rbpf=fix]');
  await expect(page.locator('#view .card').filter({ hasText: '原廠' })).toHaveCount(1);
  await expect(page.locator('#view')).not.toContainText('拆運裝套餐');
  expect(errs).toEqual([]);
});
