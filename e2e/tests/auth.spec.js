const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const PW = 'demo1234';
async function appLogin(page, email) {
  await page.goto('/jiujujia/app.html');
  await page.fill('#lgEmail', email); await page.fill('#lgPw', PW); await page.click('#lgBtn');
}
// 2. 一個 App 依身分分流；帳號放錯入口會被擋下並提示正確入口
test.describe('放錯入口會被擋下', () => {
  test('揪居家 App 拒絕總部帳號，提示改用企業管理端（電腦版）', async ({ page }) => {
    await fresh(page); await appLogin(page, 'manager@example.com');
    await expect(page.locator('#loginForm .err')).toContainText('企業管理端（電腦版）');
    await expect(page.locator('#loginForm')).toBeVisible();
  });
  test('企業管理端拒絕家庭帳號，提示改用揪居家 App', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/admin.html');
    await page.fill('#gEmail', 'chen@example.com'); await page.fill('#gPw', PW); await page.click('#gBtn');
    await expect(page.locator('#gate .gerr')).toContainText('揪居家 App');
    await expect(page.locator('#gate')).toBeVisible();
  });
  test('企業管理端拒絕師傅帳號，提示改用揪居家 App', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/admin.html');
    await page.fill('#gEmail', 'tech@example.com'); await page.fill('#gPw', PW); await page.click('#gBtn');
    await expect(page.locator('#gate .gerr')).toContainText('揪居家 App');
  });
  test('門市店員（門市電腦）未登入：導到總部登入頁並帶回 next', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/consultant.html?view=case&hid=3&tab=2');
    await expect(page.locator('#gate')).toBeVisible();
    await expect(page).toHaveURL(/admin\.html\?next=consultant\.html/);
    await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
    await expect(page).toHaveURL(/consultant\.html\?view=case&hid=3&tab=2/);
    await expect(page.locator('#who')).toHaveText('王小明');
  });
  test('登入頁的 next 只接受同資料夾的 consultant.html', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/admin.html?next=' + encodeURIComponent('https://example.com/x'));
    await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
    await expect(page).toHaveURL(/\/jiujujia\/consultant\.html$/);
  });
  test('總部帳號從門市店員電腦版進來：不沿用，回到登入頁', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/admin.html');
    await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
    await page.goto('/jiujujia/consultant.html');
    await expect(page).toHaveURL(/admin\.html\?next=consultant\.html/);
    await expect(page.locator('#gate')).toBeVisible();
  });
  test('密碼錯誤顯示錯誤訊息', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/app.html');
    await page.fill('#lgEmail', 'chen@example.com'); await page.fill('#lgPw', 'wrong'); await page.click('#lgBtn');
    await expect(page.locator('#loginForm .err')).not.toBeEmpty();
  });
});
// 3. 一鍵登入：同一個 App 依身分進到各自首頁；電腦版兩個入口
test.describe('一鍵示範登入', () => {
  for (const [who, email, text] of [['家庭｜陳小姐', 'chen@example.com', '分享好生活'], ['門市店員｜王小明（手機）', 'advisor@example.com', '今日行程'], ['師傅｜吳師傅', 'tech@example.com', '今日工單']]) {
    test(`揪居家 App：${who}`, async ({ page }) => {
      const errs = await fresh(page); await page.goto('/jiujujia/app.html');
      await tapDemo(page, `[data-demo="${email}"]`);
      await expect(page.locator('#view')).toContainText(text);
      expect(errs).toEqual([]);
    });
  }
  test('揪居家 App 登入頁：示範帳號收在「展示用」，員工登入頁指向企業管理端', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/app.html');
    await expect(page.locator('.demo-sheet')).toBeHidden();
    await page.click('.demo-strip');
    for (const e of ['chen@example.com', 'advisor@example.com', 'tech@example.com']) await expect(page.locator(`[data-demo="${e}"]`)).toBeVisible();
    await expect(page.locator('[data-demo="li@example.com"]'), '12/16 李小姐從一鍵登入拿掉，資料留在背景').toBeHidden();
    await expect(page.locator('[data-demo="amb@example.com"]'), '12/16 小安也從一鍵登入拿掉，資料留在背景').toBeHidden();
    await page.click('.demo-sheet [data-a="demoSheet"]');
    await page.click('[data-go="staffLogin"]');
    await expect(page.locator('#view')).toContainText('企業管理端（電腦版）');
  });
  test('企業管理端：總部／門市主管｜張經理', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
    await tapDemo(page, '#gate [data-demo="manager@example.com"]');
    await expect(page.locator('#gate')).toBeHidden();
    await expect(page.locator('#title')).toHaveText('今日總覽');
    expect(errs).toEqual([]);
  });
  test('企業管理端：門市店員（門市電腦）｜王小明 → 門市店員電腦版', async ({ page }) => {
    const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
    await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
    await expect(page).toHaveURL(/consultant\.html/);
    await expect(page.locator('.panel', { hasText: '目前案件' })).toBeVisible();
    await expect(page.locator('#who')).toHaveText('王小明');
    expect(errs).toEqual([]);
  });
  test('門市店員電腦版直接登入｜王小明', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/consultant.html');
    await expect(page.locator('#gate')).toBeVisible();
    await tapDemo(page, '#gate [data-demo="advisor@example.com"]');
    await page.waitForURL(/consultant\.html/);
    await expect(page.locator('#who')).toHaveText('王小明');
  });
  test('家庭登入 App 後打開企業管理端，不會沿用家庭登入', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/app.html');
    await tapDemo(page, '[data-demo="chen@example.com"]');
    await expect(page.locator('#view .hg1')).toContainText('揪居家');
    await page.goto('/jiujujia/admin.html');
    await expect(page.locator('#gate')).toBeVisible();
    await expect(page.locator('#gate .gerr')).toContainText('揪居家 App');
  });
});
// 4. 門市店員分工：手機＝面對面、電腦＝後台，報價以電腦版為正式版本
test.describe('門市店員：手機版與電腦版分工', () => {
  const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
  test('師傅回報差異 → 手機「今天」顯示待審差異，提示到電腦版核准（手機上不能核准）', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/app.html');
    await page.evaluate(async H => {
      await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'tech@example.com', password: 'demo1234' }) });
      const o = (await (await fetch('/api/tech/orders', { headers: H })).json()).orders.find(x => x.household === '林媽媽家');
      await fetch(`/api/tech/orders/${o.id}/diffs`, { method: 'POST', headers: H, body: JSON.stringify({ pin_id: 'D1', level: '輕微', text: '浴室門是推拉門，門窗感測器改用側裝支架', photo: true }) });
      await fetch('/api/auth/logout', { method: 'POST', headers: H });
    }, H);
    await page.reload();
    await tapDemo(page, '[data-demo="advisor@example.com"]');
    // S130：同一筆差異只留一張可以直接核准的卡（原本另有一張請店員到電腦版核准，前後矛盾）
    const card = page.locator('[data-s50diff]');
    await expect(card).toContainText('待處理 1');
    await expect(card.getByRole('button', { name: '核准' })).toBeVisible();
    await expect(page.locator('#advD')).toHaveCount(0);
    await expect(page.locator('#view [data-dfok]')).toHaveCount(0);
  });
  test('把手機轉給長輩：顯示電腦版整合好的正式版本，按「同意這一版」', async ({ page }) => {
    await fresh(page); await page.goto('/jiujujia/app.html');
    await tapDemo(page, '[data-demo="advisor@example.com"]');
    await expect(page.locator('#view')).toContainText('今日行程');
    // 正式報價存在資料庫（quotes 表），由電腦版送出；這裡用 API 先送兩個版本
    await page.evaluate(async () => {
      const post = b => fetch('/api/advisor/quotes/3', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify(b) });
      await post({ at: '10/26', total: 9100, items: ['示範'] }); await post({ at: '10/27', total: 9900, items: ['示範'] });
    });
    await page.locator('#view [data-board="3"]').first().click();
    await page.waitForTimeout(1500);
    await page.evaluate(() => JJJ.go('aec'));
    await expect(page.locator('#view')).toContainText('報價版本 v2（正式）');
    await expect(page.locator('#view [data-a="elderOk"]')).toContainText('同意這一版');
  });
});
