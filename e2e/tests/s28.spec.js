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
