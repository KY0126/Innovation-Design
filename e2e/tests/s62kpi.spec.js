// S62（12/14 使用者確認示意 S61 v3 補充、S62）：總部活動成效加「滿意度」「帶動成交」「本季／上一季」、報名組數分正取與候補；門市店員報價頁 b3 組合包
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function as(page, email, url) {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
}
const kpi = async page => Object.fromEntries(await page.locator('[data-kidkpi] .kpi').evaluateAll(L => L.map(k => [k.querySelector('.l').textContent, k.querySelector('.v').textContent])));

test('總部活動成效：滿意度、帶動成交欄位、正取＋候補、本季／上一季篩選', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="kidkpi"]');
  await expect(page.locator('[data-kidkpi] .kpi')).toHaveCount(6);
  const k = await kpi(page);
  expect(k['場次']).toBe('8 場');
  expect(k['報名組數（正取＋候補／名額）']).toMatch(/^\d+＋3／96$/);
  await expect(page.locator('[data-kidrows] thead')).toContainText('滿意度');
  await expect(page.locator('[data-kidrows] thead')).toContainText('帶動成交');
  // 1/16 場：名額 12、正取 12、候補 3，不顯示超過名額的數字
  await expect(page.locator('[data-kidrows] tr', { hasText: '1/16（六）10:00' })).toContainText('12＋3／12');
  await expect(page.locator('[data-kidrows] tr', { hasText: '1/09（六）10:00' }).locator('[data-sv]')).toHaveText(/^[1-5]\.\d／5｜\d+ 則$/);
  await expect(page.locator('#view')).toContainText('報到組數（每位小朋友）× $100');
  await expect(page.locator('#view')).not.toContainText('小安');
  await expect(page.locator('[data-ksn="cur"]')).toHaveAttribute('aria-pressed', 'true');
  // 上一季：2026 Q4 示範 3 場，有滿意度與帶動成交
  await page.click('[data-ksn="prev"]');
  await expect(page.locator('[data-kidkpi] .kpi').first().locator('.v')).toHaveText('3 場');
  await expect(page.locator('[data-ksn="prev"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#view')).toContainText('2026/10/17');
  const deals = await page.locator('[data-kidrows] [data-deal]').allInnerTexts();
  expect(deals.some(t => /^\d+ 組｜\$[\d,]+$/.test(t))).toBe(true);
  expect((await page.locator('[data-kidrows] [data-sv]').allInnerTexts()).every(t => /／5｜\d+ 則/.test(t))).toBe(true);
  // 本季也有帶動成交（種子資料），再切回本季
  await page.click('[data-ksn="cur"]');
  await expect(page.locator('[data-kidkpi] .kpi').first().locator('.v')).toHaveText('8 場');
  expect((await page.locator('[data-kidrows] [data-deal]').allInnerTexts()).some(t => /^\d+ 組｜\$[\d,]+$/.test(t))).toBe(true);
  // 門市篩選與季別一起生效
  await page.click('[data-ksn="prev"]');
  await page.click('[data-kst]:has-text("民族")'); // S124：場次全部在高雄民族店
  await expect(page.locator('[data-kidkpi] .kpi').first().locator('.v')).toHaveText('3 場');
  expect(errs).toEqual([]);
});

test('帶動成交由 coupons 與 plans 即時算：活動券用在 b3 報價，成交組數與金額加上去', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.waitForFunction(() => window.JJJS61);
  const r = await page.evaluate(async () => {
    const k0 = window.JJJS61.kpi(null, 'cur');
    const S = window.JJJSTORE, c = S.one("SELECT id FROM coupons WHERE source='親子活動' AND used_at IS NULL AND reg_id IS NOT NULL LIMIT 1");
    S.run("UPDATE coupons SET used_at=issued_at, status='已使用', used_booking_id='demo:b3' WHERE id=?", [c.id]);
    const k1 = window.JJJS61.kpi(null, 'cur');
    return { n0: k0.deal, n1: k1.deal, a0: k0.deal_amt, a1: k1.deal_amt };
  });
  expect(r.n1).toBe(r.n0 + 1); expect(r.a1).toBe(r.a0 + 6799);
  expect(errs).toEqual([]);
});

test.describe('門市店員報價頁 b3 按鈕', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('a4 有第三個組合包 b3，選了之後價格是 $6,799，存到 API 是 b3，家人 App 與門市電腦版都顯示', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/app.html');
    await tapDemo(page, '[data-demo="advisor@example.com"]');
    await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
    await page.waitForTimeout(1200);
    await page.locator('#view .nexttrip [data-a="advCase"]').click();
    await page.click('[data-a="advRec"]');
    if (await page.locator('[data-a="advRep"]').count()) await page.click('[data-a="advRep"]');
    await page.click('[data-a="advQuote"]');
    const b3 = page.locator('#view [data-plan="b3"]');
    await expect(page.locator('#view [data-plan]').nth(2)).toHaveAttribute('data-plan', 'b3');
    await expect(b3).toContainText('揪夜安組合包');
    await expect(b3).toContainText('夜燈＋防滑＋扶手組');
    await expect(b3).toContainText('一次付清 NT$ 6,799');
    await expect(b3).toContainText('夜燈＋防滑組＋床邊起身扶手（師傅鑽孔安裝）');
    await expect(page.locator('#view [data-plan="two"]')).toContainText('（主推）');
    await expect(page.locator('#view [data-a4kv] > div')).toHaveCount(3);
    await expect(page.locator('#view [data-a4kv]')).toContainText('師傅到府設定費免收');
    await expect(page.locator('#view')).not.toContainText('家電換新與以租代買於擴展期開放');
    // 試點期：揪全家陸續開放；S63 拿掉「家電換新、以租代買」灰卡（以租代買改成每組都能選），剩「陸續開放（1）」
    await expect(page.locator('#view [data-a4off]')).toContainText('陸續開放（1）');
    await expect(page.locator('#view [data-plan="adv"]')).toBeDisabled();
    await expect(page.locator('#view [data-plan="adv"]')).not.toContainText('擴展期');
    await expect(page.locator('#view')).not.toContainText('舊家電汰換與月租方案');
    await expect(page.locator('#view [data-pay="m"], #view [data-pay="y"]')).toHaveCount(0); // 組合包沒有月付／年繳，只有一次付清與以租代買
    await expect(page.locator('#view [data-pay]')).toHaveCount(2);
    await b3.click();
    await expect(page.locator('#view [data-plan="b3"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#view [data-plan="two"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#view')).toContainText('揪夜安組合包｜夜燈＋防滑＋扶手組');
    await expect(page.locator('#view')).toContainText(/一次性\s*NT\$ 6,799/);
    // 送出到後端（試點真實案件）
    const r = await page.evaluate(async () => {
      const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
      const cs = await (await fetch('/api/advisor/households')).json().catch(() => ({}));
      const h = (cs.households || []).find(x => x.elder_name === '黃先生') || { id: 2 };
      const post = await (await fetch('/api/advisor/plans', { method: 'POST', headers: H, body: JSON.stringify({ household_id: h.id, sel: { night: 1 }, plan: window.JJJ.S.adv.plan, pay: 'm', c2n: '黃大哥' }) })).json();
      const pl = await (await fetch('/api/advisor/plan/' + h.id)).json();
      return { hid: h.id, plan: window.JJJ.S.adv.plan, one: post.totals && post.totals.one, saved: (pl.plan || pl).plan, saved1: (pl.plan || pl).one_time };
    });
    expect(r).toMatchObject({ plan: 'b3', one: 6799, saved: 'b3', saved1: 6799 });
    await page.goto(`/jiujujia/consultant.html?view=case&hid=${r.hid}&tab=0`);
    await expect(page.locator('#view, body').first()).toContainText('夜燈＋防滑＋扶手組　一次付清 NT$6,799');
    expect(errs).toEqual([]);
  });
});
