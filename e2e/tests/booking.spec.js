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
  await page.click('[data-h2t="rep"]'); // D10：修繕安裝併入「維修與安裝」
  await expect(page.locator('#view .h2g', { hasText: '已結案' })).toBeVisible();
  expect(errs).toEqual([]);
});

test('入口：推廣卡不倒數、按關閉才關、今天不再顯示；換到非試點門市時特殊項目反灰', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => window.JJJAPP.go('rb'));
  await expect(page.locator('#rbAd')).toBeVisible();
  await expect(page.locator('#rbAd')).toContainText('交給我們到府裝修');
  await expect(page.locator('#rbAd')).not.toContainText('秒後自動關閉');
  await page.waitForTimeout(6000);
  await expect(page.locator('#rbAd')).toBeVisible(); // 12/21 拿掉倒數：不會自己關
  await page.click('[data-rb=adClose]');
  await expect(page.locator('#rbAd')).toHaveCount(0);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = false; A.render(); });
  await page.click('[data-rb=adToday]');
  expect(await page.evaluate(() => localStorage.getItem('jjj_rb_ad'))).toBeTruthy();
  // 12/03 定稿確認版 4：入口改成 5 步；修繕價目清單（試點門市）仍從居家地圖點房間進入
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rb = null; A.go('rbs'); });
  await expect(page.locator('.rbIt').filter({ hasText: '多向性扶手安裝' })).toContainText('試點開通');
  await page.click('[data-rb=store]');
  await page.click('[data-rbstore="大昌門市"]');
  await expect(page.locator('.rbIt.dis').filter({ hasText: '多向性扶手安裝' })).toContainText('此門市暫不提供');
  await page.click('[data-go=rbprice]');
  await expect(page.locator('#view')).toContainText('2026/12/21 查詢');
  // 12/21 價格對官網：一般服務的空調清洗（原價 $2,500、優惠 $1,899、室外機 $500）與移機各機型級距
  await page.click('[data-rbpt=gen]');
  await expect(page.locator('#view')).toContainText('原價 $2,500');
  await expect(page.locator('.rbPr', { hasText: '分離式室內機清洗' })).toContainText('$1,899／台');
  await expect(page.locator('.rbPr', { hasText: '室外機清洗' })).toContainText('$500／台');
  // 12/21 從家電檔案帶入這台冷氣（一對一分離式 3.6 KW），只列這台的價錢；其他級距收起
  const me = page.locator('.rbAcMe');
  await expect(me).toContainText('客廳冷氣：一對一分離式｜3.6 KW');
  await expect(page.locator('.rbPr', { hasText: '拆＋運＋裝套餐' })).toContainText('$6,000／組');
  await expect(page.locator('.rbPr', { hasText: '拆機費' })).toContainText('$2,000');
  await expect(page.locator('.rbPr', { hasText: '11.7 KW 以上' })).toHaveCount(0);
  await page.click('[data-rbacall]');
  await expect(page.locator('.rbPr', { hasText: '11.7 KW 以上' }).first()).toContainText('$14,000／組');
  await page.click('[data-rbac2=win]');
  await expect(page.locator('[data-rbac2=win]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.rbPr', { hasText: '5.3 KW 以上' }).first()).toContainText('$3,000／台');
  await expect(page.locator('#view')).toContainText('管線 1 米以內');
  // 還沒填機型的冷氣：選機型與 KW，存回家電檔案後只列這台的價錢
  const id = await page.evaluate(async () => { const d = await (await fetch('/api/devices/ac', { headers: { 'X-JJJ': '1' } })).json(); return d.devices.find(x => x.home === 'parents').id; });
  const bad = await page.evaluate(async id => (await fetch(`/api/devices/${id}/ac`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ ac_type: 'x', ac_kw: 3 }) })).status, id);
  expect(bad).toBe(400);
  const ok = await page.evaluate(async id => (await fetch(`/api/devices/${id}/ac`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ ac_type: 's2', ac_kw: 6 }) })).status, id);
  expect(ok).toBe(200);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.acDevs = null; A.S.acAll = false; A.S.rbac2 = null; A.render(); });
  await expect(me).toContainText('一對二分離式｜6 KW');
  await expect(page.locator('.rbPr', { hasText: '拆＋運＋裝套餐' })).toContainText('$10,500／組');
  expect(errs).toEqual([]);
});

test('預約師傅到府 5 步：兩種入口（維修與安裝、保養清洗）；清單裡沒有這台→問門市→店員回覆→繼續預約從第 4 步', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.rbAdSeen = true; A.S.home = 'parents'; A.go('rb'); });
  await expect(page.locator('.top h1')).toHaveText('預約師傅到府');
  await expect(page.locator('.pcb')).toHaveCount(2);
  // 家電維修（全國電子購買）：第 3 步紅底白字直接通過
  await page.click('[data-bkgo=rep]');
  await expect(page.locator('.bk .stp div')).toHaveText([/選對象/, /怎麼了/, /確認/, /到府時間/, /送出/]);
  await expect(page.locator('[data-bk=next]')).toHaveAttribute('aria-disabled', 'true');
  await page.locator('[data-bkdev]').filter({ hasText: '洗衣機' }).click();
  await page.click('[data-bk=next]'); await page.click('[data-bksym="異音"]'); await page.click('[data-bk=next]');
  await expect(page.locator('#view')).toContainText('到府檢測後先報價，你同意才維修');
  await page.click('[data-bk=next]'); await page.locator('[data-s28box=bk5] .s28sl button:not([disabled])').first().click(); await page.click('[data-bk=next]');
  await expect(page.locator('[data-consent] li')).toHaveCount(3);
  await page.click('[data-bkck=terms]'); await page.click('[data-bkck=elder]'); await page.click('[data-bk=submit]');
  await expect(page.locator('.bk .big')).toHaveText('報修已送出');
  await expect(page.locator('#view')).toContainText(/F-\d{8}-\d{2}｜已受理/);
  // 清單裡沒有這台 → 送給店員確認 → 等待頁
  await page.evaluate(() => window.JJJAPP.go('rb'));
  await page.click('[data-bkgo=rep]'); await page.click('[data-bk=oth]');
  await page.click('[data-bkoth="cat|洗衣機"]'); await page.click('[data-bkoth="brand|丁品牌"]');
  await expect(page.locator('[data-bk=next]')).toHaveAttribute('aria-disabled', 'true');
  await page.click('[data-bkck=ack]'); await page.click('[data-bk=next]');
  await page.click('[data-bksym="異音"]'); await page.click('[data-bk=next]');
  await expect(page.locator('#view')).toContainText('會送給店員的資料');
  await page.click('[data-bk=ask]');
  await expect(page.locator('#view')).toContainText('這還不是報修單');
  await page.click('[data-bkreply$="|ok"]');
  await expect(page.locator('.top h1')).toHaveText('我的服務');
  await page.click('[data-bkres]');
  await expect(page.locator('.bk .stp div.on')).toHaveCount(4);
  await expect(page.locator('#view')).toContainText('希望到府的時間');
  // 維修與安裝：冷氣移機要場勘，確認頁寫場勘，按鈕變成選場勘時間
  await page.evaluate(() => window.JJJAPP.go('rb'));
  await page.click('[data-bkgo=rep]'); await page.locator('[data-bkdev]').filter({ hasText: '冷氣' }).first().click(); await page.click('[data-bk=next]');
  await page.click('[data-bksym="移機"]'); await page.click('[data-bk=next]');
  await expect(page.locator('#view')).toContainText('移機要先場勘');
  await expect(page.locator('[data-bk=next]')).toContainText('選場勘時間');
  // 保養清洗：費用照價目表
  await page.evaluate(() => window.JJJAPP.go('rb'));
  await page.click('[data-bkgo=care]'); await page.locator('[data-bkdev]').filter({ hasText: '冷氣' }).first().click();
  await page.click('[data-bk=next]'); await page.click('[data-bksym="冷氣清洗"]'); await page.click('[data-bk=next]');
  await expect(page.locator('#view')).toContainText('照價目表｜可直接預約');
  expect(errs).toEqual([]);
});
