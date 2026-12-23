// S80 手機端：統一頂列、手機返回鍵、✕ 先離開、報價頁四步、師傅結案三樣（2026-12-16 使用者「照這樣改」）
const { test, expect } = require('playwright/test');
const { fresh, tapDemo, seedDiff } = require('./helpers');
const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getMonth() + 1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）`; }; // S130：畫面日期改用今天推算，測試也跟著算
const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
}
async function postPlan(page, elder, body) {
  return page.evaluate(async ({ elder, body, H }) => {
    await window.JJJSTORE.start();
    const h = window.JJJSTORE.one('SELECT id FROM households WHERE elder_name=?', [elder]);
    await fetch('/api/advisor/plans', { method: 'POST', headers: H, body: JSON.stringify({ household_id: h.id, c2n: '林小弟', sel: { night: 1 }, ...body }) });
    return h.id;
  }, { elder, body, H });
}
async function login(page, email) {
  await fresh(page); await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(1500);
}

for (const w of [360, 390]) {
  test.describe(`手機 ${w}`, () => {
    test.use({ viewport: { width: w, height: 800 } });

    test(`頂列：返回、標題、導覽、大字、✕ 同一條中心線（±1px），鈕高 36px（寬 ${w}）`, async ({ page }) => {
      await login(page, 'chen@example.com');
      for (const stack of [['home', 'm2', 'hf'], ['home', 's70a'], ['home', 'b4'], ['home', 'ai']]) {
        await page.evaluate(s => { window.JJJ.S.stack = s; window.JJJ.render(); }, stack);
        await page.waitForTimeout(400);
        const m = await page.evaluate(() => {
          const bar = document.querySelector('#view .tb'); if (!bar) return null;
          const br = bar.getBoundingClientRect();
          const ctl = [...bar.querySelectorAll('.tb-btn')].map(e => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), cy: r.top + r.height / 2 }; });
          const t = bar.querySelector('.tb-t').getBoundingClientRect();
          return { bh: Math.round(br.height), ctl, ty: t.top + t.height / 2, tw: getComputedStyle(bar.querySelector('.tb-t')).whiteSpace };
        });
        expect(m, stack.join('>')).not.toBeNull();
        expect(m.bh).toBe(56);
        expect(m.tw).toBe('nowrap');
        m.ctl.forEach(c => { expect(c.h).toBe(36); expect(Math.abs(c.cy - m.ty)).toBeLessThanOrEqual(1); });
      }
    });

    test('✕ 先離開？：離開回揪居家、繼續評估留在原頁；進度保留', async ({ page }) => {
      await login(page, 'chen@example.com');
      await page.evaluate(() => { window.JJJ.S.stack = ['home', 'm2', 's70a']; window.JJJ.render(); });
      await page.click('#view .tb-x');
      await expect(page.locator('.tbx80 h3')).toHaveText('先離開？');
      await page.click('[data-tbx=stay]');
      await expect(page.locator('.tbx80')).toHaveCount(0);
      expect(await page.evaluate(() => window.JJJ.S.stack.slice(-1)[0])).toBe('s70a');
      await page.click('#view .tb-x');
      await page.click('[data-tbx=go]');
      expect(await page.evaluate(() => window.JJJ.S.stack.join(','))).toBe('home');
    });

    test('手機返回鍵＝「‹ 返回」，流程中不會直接離開 App', async ({ page }) => {
      await login(page, 'chen@example.com');
      await page.evaluate(() => { window.JJJ.go('m2'); });
      await page.waitForTimeout(300);
      await page.evaluate(() => { window.JJJ.go('hf'); });
      await page.waitForTimeout(300);
      const url0 = page.url();
      await page.goBack();
      await page.waitForTimeout(400);
      expect(page.url()).toBe(url0);
      expect(await page.evaluate(() => window.JJJ.S.stack.slice(-1)[0])).toBe('m2');
    });
  });
}

test.describe('報價頁四步', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('門市報價送到：① 選擇方案 ② 安裝時間 ③ 付款方式 ④ 確認送出；三項同意都勾才能送出', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/app.html');
    await page.waitForFunction(() => window.JJJ && window.JJJ.api);
    await page.evaluate(H => fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'advisor@example.com', password: 'demo1234' }) }), H);
    await postPlan(page, '林媽媽', { plan: 'two', pay: 'once', home: '租屋，房東同意鑽孔' });
    await as(page, 'chen@example.com', '/jiujujia/app.html');
    await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me && window.JJJ.S.hh);
    // 登入後 App 開機流程可能晚一步把畫面帶回首頁；沒進到報價四步就再進一次
    await expect(async () => {
      await page.evaluate(() => { if (!document.querySelector('#view.ck80')) window.JJJ.go('pl'); });
      await expect(page.locator('.ckst .cur span')).toHaveText('選擇方案', { timeout: 1500 });
    }).toPass({ timeout: 15000 });
    await expect(page.locator('.ckst .cur span')).toHaveText('選擇方案');
    await expect(page.locator('.ckic')).toHaveCount(4);
    await expect(page.locator('.cfc')).toHaveCount(3);
    await expect(page.locator('.cfc.on .cfn')).toHaveText('夜燈＋防滑組');
    await expect(page.locator('.cftag')).toContainText('推薦');
    await expect(page.locator('.ckbar .amt')).toHaveText('NT$ 5,299');
    await page.click('.cfc[data-i="2"]');
    await expect(page.locator('.cfc.on .cfn')).toHaveText('夜燈＋防滑＋扶手組');
    await expect(page.locator('.ckbar .amt')).toHaveText('NT$ 6,799');
    await page.click('[data-ck80=next]');
    await expect(page.locator('.ckst .cur span')).toHaveText('安裝時間');
    await expect(page.locator('.ckslot')).toHaveCount(3);
    await expect(page.locator('#view')).toContainText(plus(3) + '起');
    await page.fill('#addr', '高雄市三民區民族一路1號'); await page.fill('#tel', '0912345678');
    await page.click('[data-ck80=next]');
    await expect(page.locator('.ckst .cur span')).toHaveText('付款方式');
    await page.click('[data-ck80=next]');
    await expect(page.locator('.ckst .cur span')).toHaveText('確認送出');
    const btn = page.locator('[data-ck80=submit]');
    await expect(btn).toBeDisabled();
    await page.click('[data-ck80=agree][data-i="0"]'); await page.click('[data-ck80=agree][data-i="1"]');
    await expect(btn).toBeDisabled();
    await page.click('[data-ck80=agree][data-i="2"]');
    await expect(btn).toBeEnabled();
    await btn.click();
    await expect(page.locator('#view')).toContainText('已送出同意');
    await expect(page.locator('#view')).toContainText('門市確認');
    expect(errs.filter(e => !/404/.test(e))).toEqual([]);
  });
});

test.describe('店員與師傅手機', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('店員待確認：現場差異「退回」一定要寫原因，「核准」直接處理', async ({ page }) => {
    await fresh(page); await seedDiff(page); // S93：差異卡讀資料庫，先由師傅回報一筆
    await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="advisor@example.com"]');
    await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me); await page.waitForTimeout(800);
    await page.evaluate(() => { window.JJJ.S.stack = ['a1']; window.JJJ.render(); }); await page.waitForTimeout(800);
    const card = page.locator('[data-s50diff]');
    await expect(card).toContainText('現場差異');
    await card.locator('[data-s50$="|no"]').first().click();
    await card.locator('[data-s50$="|sendno"]').first().click();
    await expect(card.locator('#s50why')).toBeVisible();
    await expect(card).not.toContainText('已退回');
    await card.locator('#s50why').fill('加價超過預算');
    await card.locator('[data-s50$="|sendno"]').first().click();
    await expect(page.locator('[data-s50diff]')).toContainText('已退回｜加價超過預算');
  });
  test('師傅：步驟 5 個圈、工單編號靠右不斷行；完工三樣齊了前不能完工', async ({ page }) => {
    await login(page, 'tech@example.com');
    await page.evaluate(() => { window.JJJ.S.stack = ['t1', 'k1']; window.JJJ.render(); });
    await expect(page.locator('.s80stp li')).toHaveText(['1出發', '2到場打卡', '3施工', '4現場異常', '5完工三樣']);
    const wo = page.locator('.zjob .zwo');
    await expect(wo).toHaveText('工單 W-20261216-01');
    expect(await wo.evaluate(e => getComputedStyle(e).whiteSpace)).toBe('nowrap');
    expect(await page.locator('.zjob').evaluate(e => getComputedStyle(e).paddingLeft)).toBe('16px');
    await page.evaluate(() => { window.JJJ.S.stack = ['t1', 't3']; window.JJJ.render(); });
    await expect(page.locator('[data-s50t3]')).toContainText('已傳 0／3');
    await expect(page.locator('[data-a="tDone"]')).toBeDisabled();
  });
});
