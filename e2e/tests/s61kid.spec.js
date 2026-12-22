const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// S61（12/13 使用者確認示意 v3）：冬季親子活動「一日小師傅」家人報名、示範抽籤、門市店員報到發 $399 折價券、總部活動成效、夥伴費率表
async function as(page, email, url = '/jiujujia/app.html') {
  await page.evaluate(() => fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }).catch(() => {}));
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto(url);
  if (url.includes('app.html')) { await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0]); await page.waitForTimeout(800); } // 12/15：登入後首頁還會重畫一次，等它畫完再切頁（偶發失敗）
}
const go = (page, v, base = 'home') => page.evaluate(([v, b]) => { window.JJJAPP.S.stack = [b]; window.JJJ.go(v); }, [v, base]);
const kpi = async page => Object.fromEntries(await page.locator('[data-kidkpi] .kpi').evaluateAll(L => L.map(k => [k.querySelector('.l').textContent, k.querySelector('.v').textContent])));

test('家人報名、示範抽籤、我的活動有報到 QR；店員報到後折價券進「App 預約時自動套用」、預約頁已自動套用；總部活動成效加一；夥伴費率表三層', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="kidkpi"]');
  await expect(page.locator('[data-kidkpi] .kpi')).toHaveCount(6);
  const k0 = await kpi(page);
  expect(k0['場次']).toBe('8 場');
  expect(k0['捐出公益金額']).toMatch(/^\$[\d,]+$/);
  await expect(page.locator('#view')).toContainText('不顯示小朋友個資');

  await page.setViewportSize({ width: 390, height: 844 });
  await as(page, 'chen@example.com');
  // 最新 › 當期活動 › 門市活動卡：封面圖，詳情打開活動頁
  await page.evaluate(() => window.JJJ.go('news')); await page.waitForTimeout(500);
  const card = page.locator('#view .s60cd', { hasText: '一日小師傅' });
  await expect(card.locator('.im')).toHaveAttribute('style', /62_親子活動_封面_v2\.jpg/);
  await card.locator('[data-go="kid"]').click();
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
  for (const t of ['3 歲以上學齡前，身高約 120 公分以內', '全程約 40 分鐘，每站 8 分鐘內', '插電、加熱、按鍵由大人做', '$399（含證書、收藏模型）', '每位提撥 $100 捐社區送暖', '名額多時抽籤，1/05 公布；沒抽中不收費', '完成算周邊好禮第 10 項任務']) await expect(page.locator('#view')).toContainText(t);
  await expect(page.locator('.kds', { hasText: '1/09（六）10:00' })).toContainText('剩 3 組');
  await expect(page.locator('.kds', { hasText: '1/16（六）10:00' })).toContainText('已額滿，可候補');
  await expect(page.locator('[data-kd="next"]')).toBeDisabled();
  await page.click('[data-kd="role|小小防滑檢查員"]');
  await page.click('.kds[data-kdsid="1"]');
  await page.click('[data-kd="next"]');
  // 填資料：進度圈第 3 步
  await expect(page.locator('#view .top h1')).toHaveText('報名資料');
  await expect(page.locator('.stpr li.on .sl')).toHaveText('填資料');
  await page.click('[data-kd="send"]');
  await expect(page.locator('#toast, .toast').first()).toContainText('請填小朋友小名');
  await page.fill('#kdNick', '小安'); await page.selectOption('#kdAge', '4'); await page.fill('#kdHt', '105'); await page.fill('#kdAl', '無');
  await expect(page.locator('#view')).toContainText('$399 折價券（揪夜安組合包）');
  await page.click('[data-kd="send"]');
  // 我的活動：已報名，示範抽籤後出現 QR 與報到碼
  await expect(page.locator('#view .top h1')).toHaveText('我的活動');
  await expect(page.locator('[data-kdst]')).toHaveAttribute('data-kdst', '報名');
  await page.click('[data-kd="draw"]');
  await expect(page.locator('[data-kdst]')).toHaveAttribute('data-kdst', '抽中');
  await expect(page.locator('#view')).toContainText('已抽中｜已付款');
  await expect(page.locator('#view svg[aria-label^="報到 QR Code"]')).toBeVisible();
  const code = (await page.locator('[data-kdcode]').innerText()).replace('報到碼 ', '').trim();
  expect(code).toMatch(/^A\d{2}$/);
  await expect(page.locator('#view')).toContainText('1/07 前取消全額退費');
  await expect(page.locator('[data-kdcert="pre"]')).toContainText('小小防滑檢查員 結業證書');
  await expect(page.locator('[data-kdcert="pre"]')).toContainText('小安｜2027/01/09｜高雄民族店');
  // 會員中心「活動紀錄」接我的活動
  await page.evaluate(() => { window.JJJAPP.S.stack = []; window.JJJ.go('m1'); });
  await expect(page.locator('#view .qi[data-go="kidmy"]')).toContainText('活動紀錄');

  // 門市店員報到（輸入報到碼）
  await page.setViewportSize({ width: 1280, height: 900 });
  await as(page, 'advisor@example.com', '/jiujujia/consultant.html');
  await page.click('#nav [data-v="kid"]');
  await expect(page.locator('#title')).toHaveText('親子活動報到');
  await page.click('[data-kdc="ses|1"]');
  await page.fill('#kdCode', 'Z99'); await page.click('[data-kdc="code"]');
  await expect(page.locator('[data-kdmsg]')).toContainText('沒有報到碼 Z99');
  await page.fill('#kdCode', code.toLowerCase()); await page.click('[data-kdc="code"]');
  await expect(page.locator('[data-kdok]')).toContainText(`報到碼 ${code} 已報到｜小安｜$399 折價券已發到家人 App`);
  await page.fill('#kdCode', code); await page.click('[data-kdc="code"]');
  await expect(page.locator('[data-kdmsg]')).toContainText('已經報到過了');

  // 家人：折價券在「App 預約時自動套用」、預約頁已自動套用 $399、證書開放、周邊好禮任務完成
  await page.setViewportSize({ width: 390, height: 844 });
  await as(page, 'chen@example.com');
  await go(page, 'cpn', 'm1');
  const kc = page.locator('[data-cpsec="auto"] ~ .rfcp', { hasText: '$399' });
  await expect(kc).toHaveCount(1);
  await expect(kc).toContainText('揪夜安組合包折價券');
  await expect(kc).toContainText('親子活動');
  await go(page, 'b4');
  await expect(page.locator('[data-cpauto]')).toHaveText(/已自動套用：揪夜安組合包折價券\s*−\$399/);
  await go(page, 'kidmy', 'm1');
  await expect(page.locator('[data-kdst]')).toHaveAttribute('data-kdst', '已報到');
  await expect(page.locator('[data-kdcert="on"]')).toContainText('電子證書');
  await go(page, 'gift');
  await page.click('[data-k4g="all"]');
  await expect(page.locator('.k4gfull .k4gk', { hasText: '參加門市活動' })).toContainText('已完成');
  await expect(page.locator('.k4big b')).toHaveText('5');

  // 總部：報名、報到、公益金額各加一
  await page.setViewportSize({ width: 1280, height: 900 });
  await as(page, 'manager@example.com', '/jiujujia/admin.html');
  await page.click('#nav [data-tab="kidkpi"]');
  await expect(page.locator('[data-kidkpi] .kpi')).toHaveCount(6);
  const k1 = await kpi(page), num = s => +(String(s).replace(/,/g, '').match(/^\D*(\d+)/) || [0, 0])[1];
  expect(num(k1['報名組數（正取＋候補／名額）'])).toBe(num(k0['報名組數（正取＋候補／名額）']) + 1);
  expect(num(k1['捐出公益金額'])).toBe(num(k0['捐出公益金額']) + 100);
  await expect(page.locator('[data-kidrows] tr', { hasText: '1/09（六）10:00' })).toContainText('6／10');
  // 夥伴費率表：三層、金額待議定
  await page.evaluate(() => window.JJJA.go('ptier')); await page.waitForTimeout(600);
  await expect(page.locator('[data-ptier] [data-tier]')).toHaveCount(3);
  await expect(page.locator('[data-ptier]')).toContainText('① 聯盟夥伴');
  await expect(page.locator('[data-ptier]')).toContainText('③ 單季活動贊助');
  await expect(page.locator('#view')).toContainText('〔待議定〕');
  await expect(page.locator('#view')).toContainText('付費買不到');
  await page.evaluate(() => window.JJJA.go('kidkpi')); await expect(page.locator('#view .subt')).toContainText('店頭商品卡列印'); // 12/14 使用者同意加入，原本此處斷言「還沒有」
  expect(errs).toEqual([]);
});

test('權限：家人看不到別人的報名；門市店員只能幫自己門市報到', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/app.html');
  await as(page, 'li@example.com');
  const r = await page.evaluate(async () => { const f = (u, o) => fetch('/api' + u, Object.assign({ headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' } }, o)).then(async x => ({ s: x.status, d: await x.json() }));
    const mine = await f('/kid'); const draw = await f('/kid/regs/1/draw', { method: 'POST' }); const adv = await f('/advisor/kid'); return { n: mine.d.regs.length, draw: draw.s, adv: adv.s }; });
  expect(r).toEqual({ n: 0, draw: 404, adv: 403 });
  await as(page, 'advisor2@example.com', '/jiujujia/consultant.html'); await page.waitForSelector('#nav [data-v="kid"]');
  const a = await page.evaluate(async () => { const f = (u, o) => fetch('/api' + u, Object.assign({ headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' } }, o)).then(async x => ({ s: x.status, d: await x.json() }));
    const L = await f('/advisor/kid'); const x = await f('/advisor/kid/checkin', { method: 'POST', body: JSON.stringify({ session_id: 1, code: 'A01' }) }); return { stores: [...new Set(L.d.sessions.map(s => s.store_short))], x: x.s }; });
  expect(a).toEqual({ stores: [], x: 403 }); // S124：一日小師傅場次全部在高雄民族店，澄清店店員看不到場次
  expect(errs).toEqual([]);
});
