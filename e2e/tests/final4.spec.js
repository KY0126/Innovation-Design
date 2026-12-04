const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 12/03 定稿確認版 4：評價、方案區域圖與升級、法律權益與同意紀錄、師傅工單對齊
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const go = (page, st) => page.evaluate(s => { const A = window.JJJAPP; A.S.home = 'parents'; A.S.stack = s; A.render(); }, st);

test('已結案可以評價（師傅看不到是誰評的）；方案區域圖點一區浮起來，升級報價單交給長輩本人同意', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_rb', JSON.stringify({ orders: [{ id: 'S0', kind: 'svc', ty: 'care', title: '浴室門感測器｜換電池', st: 6, p: 9, done: true, created: '2026/11/20' }] })));
  await go(page, ['home', 'mysvc']); await page.click('[data-h2t=care]');
  await page.click('[data-rate="S0"]');
  await expect(page.locator('.top h1')).toHaveText('評價這次服務');
  await expect(page.locator('.stars button')).toHaveCount(5);
  await expect(page.locator('#view')).toContainText('師傅看不到是誰評的');
  const sb = await page.locator('.stars button').first().evaluate(e => getComputedStyle(e).justifyContent);
  expect(sb).toBe('center');
  await page.click('[data-rt="s|5"]'); await page.click('[data-rt="good|準時"]'); await page.click('[data-rt=send]');
  await expect(page.locator('#view .apSv', { hasText: '浴室門感測器' }).locator('[data-s4open]')).toHaveText('看紀錄');
  await go(page, ['home', 'pl']);
  // 同心圓改成方案內容清單
  await expect(page.locator('svg[role=img] title', { hasText: '同心圓' })).toHaveCount(0);
  await expect(page.locator('.planInc')).toContainText('已包含');
  // 家電保養、家電換新原型已有：列在「單次使用」並連到預約與換新比較，不蓋遮罩
  await expect(page.locator('.planOne')).toHaveCount(2);
  await expect(page.locator('.planOne [data-bkgo=care]')).toHaveText('預約保養清洗');
  await expect(page.locator('.planOne.xp')).toHaveCount(0);
  await expect(page.locator('.zn')).toHaveCount(6);
  await expect(page.locator('.zn.own')).toHaveCount(3);
  await page.click('[data-zone=廚房]');
  await expect(page.locator('.zn.up')).toHaveText('廚房');
  await expect(page.locator('.zmap.dim')).toHaveCount(1);
  await expect(page.locator('.pad3')).toContainText('揪食光');
  // 還在開發中的功能統一半遮罩＋「功能擴展中，敬請期待」
  await expect(page.locator('.pad3.xp .xpl')).toHaveText('功能擴展中，敬請期待');
  await page.click('[data-zone=浴室]');
  await expect(page.locator('.pad3 .oldn')).toHaveText('$299');
  await page.click('[data-go=upq]');
  await expect(page.locator('.qt')).toContainText('$449');
  await expect(page.locator('[data-up=send]')).toHaveAttribute('aria-disabled', 'true');
  await page.click('[data-up=ck]'); await page.click('[data-up=send]');
  await page.click('[data-zonemap] [data-go=upel]');
  await expect(page.locator('.eld .big')).toHaveText('方案升級申請');
  await page.click('[data-up=yes]');
  await expect(page.locator('[data-zonemap]')).toContainText('下期起每月 $449');
  expect(errs).toEqual([]);
});

test('法律權益：第二聯絡人與邀請家人由長輩確認、行銷另外同意、AI 與 AR 第一次說明、同意紀錄可撤回', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await go(page, ['m1']);
  await expect(page.locator('#view [data-go=consents]')).toHaveCount(1);
  await go(page, ['home', 'm2', 'hset']);
  await page.click('[data-go=c2edit]');
  await expect(page.locator('[data-consent] li')).toHaveCount(3);
  await page.click('[data-lgck=c2]'); await page.click('[data-lg=c2send]');
  await expect(page.locator('.top h1')).toHaveText('待確認'); await expect(page.locator('.eld .big')).toHaveText('第二聯絡人設定');
  await page.click('[data-lg=c2yes]');
  await page.click('[data-a=invite]');
  // 邀請中的家人列在成員清單，點「管理」看邀請碼與長輩確認畫面（不用綠底卡片）
  await expect(page.locator('.lgInvRow')).toContainText('邀請中的家人');
  await expect(page.locator('.lgInvRow .av')).toHaveText('');
  await expect(page.locator('.lgMem img').first()).toHaveAttribute('src', /home\/av\//);
  await expect(page.locator('#view .okbox', { hasText: '邀請碼' })).toHaveCount(0);
  await page.click('[data-lginv]'); await expect(page.locator('.lgCode')).toBeVisible();
  await page.click('[data-lginva=elder]');
  await expect(page.locator('[data-lgsee]')).toHaveCount(4);
  await page.click('[data-lgsee=addr]'); await page.click('[data-lg=invYes]');
  await go(page, ['home', 'm2', 'nset']);
  await page.click('[data-lgmkt]');
  await expect(page.locator('[data-lg=mktOk]')).toHaveClass(/off/);
  await page.click('[data-lgck=mkt]'); await page.click('[data-lg=mktOk]');
  await expect(page.locator('[data-lgmkt]')).toHaveAttribute('aria-checked', 'true');
  await go(page, ['home', 'ai']);
  await expect(page.locator('.lgAi')).toContainText('90 天');
  await page.click('[data-lg=aiOk]'); await expect(page.locator('.lgAi')).toHaveCount(0);
  await page.evaluate(() => { const A = window.JJJAPP; A.S.armode = 'ar'; A.S.stack = ['home', 'm2', 'b1', 'ar']; A.render(); });
  await page.click('#arBtn');
  await expect(page.locator('.lgOv')).toContainText('不拍人');
  await page.click('[data-lgck=ar]'); await page.click('[data-lg=arOk]');
  await expect(page.locator('.lgOv')).toHaveCount(0);
  // 打卡碼頁：浴室裡面要長輩同意才拍
  await page.evaluate(() => { const A = window.JJJAPP, ins = A.S.hh.install || {}, k = ins.code || 'demo'; const d = JSON.parse(localStorage.getItem('jjj_rw') || '{}'); d[k] = Object.assign({}, d[k], { code: '4827', in: false }); localStorage.setItem('jjj_rw', JSON.stringify(d)); });
  await go(page, ['home', 'rwc']);
  await expect(page.locator('[data-lgbath]')).toContainText('不拍人');
  await page.click('[data-lgck=bath]');
  await expect(page.locator('[data-lgck=bath]')).toHaveAttribute('aria-checked', 'true');
  await go(page, ['m1', 'consents']);
  await expect(page.locator('[data-lgrec=c2]')).toContainText('撤回');
  await expect(page.locator('[data-lgrec=inv]')).toHaveCount(1);
  await page.click('[data-lgrec=c2]');
  await expect(page.locator('[data-lgrec=c2]')).toHaveCount(0);
  await page.click('[data-lgrec=mktOff]');
  await expect(page.locator('[data-lgrec=mktOn]')).toContainText('同意');
  expect(errs).toEqual([]);
});

test('師傅今日工單：狀態欄同寬靠右，不加勾勾', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.fill('#lgEmail', 'tech@example.com'); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1');
  const pks = page.locator('.pks'); await expect(pks.first()).toBeVisible();
  for (const t of await pks.allTextContents()) expect(t).not.toContain('✓');
  const w = await pks.evaluateAll(L => L.map(x => Math.round(x.getBoundingClientRect().width)));
  expect(new Set(w).size).toBe(1);
  expect(errs).toEqual([]);
});

test('師傅已指派：門市依距離、時段、資格派工，可看師傅資料；預約第 4 步可指定上次的師傅', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await page.evaluate(() => localStorage.setItem('jjj_rb', JSON.stringify({ orders: [{ id: 'C1', kind: 'svc', ty: 'care', title: '浴室門感測器｜換電池', st: 0, p: 2, created: '2026/12/02' }] })));
  await go(page, ['home', 'm2']);
  await page.click('.svHero2 [data-go=techas]');
  await expect(page.locator('.top h1')).toHaveText('師傅資料');
  await expect(page.locator('#view')).toContainText('由門市安排的原因');
  await expect(page.locator('#view')).toContainText('手機號碼不公開');
  await go(page, ['home', 'rb']); await page.click('[data-bkgo=care]');
  await page.locator('[data-bkdev]').first().click(); await page.click('[data-bk=next]');
  await page.locator('[data-bksym]').first().click(); await page.click('[data-bk=next]'); await page.click('[data-bk=next]');
  await page.click('[data-bktech=last]'); await page.locator('[data-bkslot]').first().click(); await page.click('[data-bk=next]');
  await expect(page.locator('#view')).toContainText('指定吳師傅');
  expect(errs).toEqual([]);
});

test('師傅到府：打卡範圍圖＋打卡後會發生什麼；打卡碼 4 格輸入；頁首標題置中', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await page.fill('#lgEmail', 'tech@example.com'); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 't1');
  const off = await page.evaluate(() => { const h = document.querySelector('#view .stf h1'), v = document.querySelector('#view').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(h); const t = r.getBoundingClientRect(); return Math.abs(t.left + t.width / 2 - (v.left + v.width / 2)); });
  expect(off).toBeLessThan(4);
  await page.click('button.card[data-a=tOpen]');
  await page.evaluate(() => { const g = document.getElementById('jg'); if (g) g.hidden = true; window.JJJAPP.go('tc'); });
  await expect(page.locator('.t2 .geo')).toContainText('在打卡範圍內');
  await expect(page.locator('.t2 .nx .it')).toHaveCount(3);
  await page.click('[data-a=rwRadar]');
  await expect(page.locator('.t2 .otp .bx span')).toHaveCount(4);
  await page.click('[data-a=rwFill]');
  await expect(page.locator('.t2 .otp .bx span').nth(3)).not.toHaveText('');
  await page.click('[data-a=rwCode]');
  await expect(page.locator('.t2 .otp')).toHaveCount(0);
  expect(errs).toEqual([]);
});
