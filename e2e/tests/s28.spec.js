// 12/07 S28 A20：手機畫面左右留白 20px（卡片、按鈕不貼螢幕邊）
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test.use({ viewport: { width: 390, height: 844 } });

// 整幅圖、橫幅、地圖本來就要滿版；頂欄與底欄本身不檢查
const SKIP = '.top *, .stf *, .nav *, .snav *, .sheet-bg *, .xrov *, .armw *, .ribbon *';

async function login(page) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}

async function edges(page) {
  return page.evaluate((skip) => {
    const W = document.documentElement.clientWidth, out = [];
    document.querySelectorAll('#view .card, #view .btn, #view button.item').forEach(e => {
      if (e.matches(skip)) return;
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || !e.offsetParent) return;
      if (e.closest('[data-bleed]')) return;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden') return;
      const sh = e.closest('.shell') || document.body, sr = sh.getBoundingClientRect();
      const L = r.left - sr.left, R = sr.right - r.right;
      if (L < 19.5 || R < 19.5) out.push((e.className || e.tagName) + ' L' + Math.round(L) + ' R' + Math.round(R) + ' ' + (e.textContent || '').trim().slice(0, 12));
    });
    return out;
  }, SKIP);
}

for (const v of ['home', 'b4', 'x0', 'pl', 'x24', 'x25', 'x26', 'u3', 'm1', 'm2', 'ords', 'inbox', 'prof', 'wsub', 'cpn']) {
  test(`S28 手機 390 寬：${v} 的卡片與按鈕離左右邊至少 20px`, async ({ page }) => {
    const errs = await login(page);
    await page.evaluate(k => window.JJJ.go(k), v); await page.waitForTimeout(700);
    expect(await edges(page)).toEqual([]);
    expect(errs).toEqual([]);
  });
}

// 12/07 門市示範新案件：只在店員端顯示，不寫進預約，不影響家人 App
const J = (page, path) => page.evaluate(async p => { const r = await fetch('/api' + p, { headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' } }); return Object.assign({ _s: r.status }, await r.json()); }, path);
async function loginAs(page, email) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(1200);
  return errs;
}

test.describe('S28 A21 門市示範新案件（林媽媽家｜揪夜安 夜間動線）', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('店員 a1 第一筆是林媽媽家，a2 到 a6 走得完，方案傳送給陳小姐', async ({ page }) => {
    const errs = await loginAs(page, 'advisor@example.com');
    const nx = page.locator('#view .nexttrip');
    await expect(nx).toContainText('林媽媽家｜揪夜安 夜間動線');
    await expect(nx).toContainText('今天 10:30');
    await expect(page.locator('#view [data-a="advCase"]').nth(1)).toContainText('待指派店員');
    await nx.locator('[data-a="advCase"]').click();
    await expect(page.locator('#view')).toContainText('這次最想解決什麼');
    await page.click('[data-a="advRec"]');
    if (await page.locator('[data-a="advRep"]').count()) await page.click('[data-a="advRep"]');
    await page.click('[data-a="advQuote"]');
    await page.fill('#c2n', '陳先生');
    await page.fill('#c2p', '0912-345-678');
    await page.click('[data-a="advConfirm"]');
    for (const i of [0, 1, 2]) await page.click(`[data-cons="${i}"]`);
    await page.click('[data-a="advDone"]');
    await expect(page.locator('#view')).toContainText('方案已傳送到陳小姐的 App');
    await expect(page.locator('#view')).toContainText('已包含');
    await expect(page.locator('#view')).toContainText('長輩本人在門市確認');
    expect(errs).toEqual([]);
  });

  test('陳小姐的家人 App：預約、首頁都不受示範案件影響', async ({ page }) => {
    const errs = await loginAs(page, 'chen@example.com');
    const h = await J(page, '/home');
    expect(JSON.stringify(h)).not.toContain('廚房用火用電');
    expect(JSON.stringify(h)).not.toContain('"門市諮詢"');
    await expect(page.locator('#view')).not.toContainText('待排程 門市諮詢');
    await expect(page.locator('#view')).not.toContainText('已預約');
    expect(errs).toEqual([]);
  });
});
