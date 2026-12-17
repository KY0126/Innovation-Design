const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const overflowX = page => page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth);

// S93：App 登入頁不出現導覽，登入後首頁才出第一層（泡泡）
const tourOn = page => expect.poll(async () => { const s = await page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state()).catch(() => null); return !!s && s.mode === 'step' && !s.busy; }, { timeout: 30_000 }).toBeTruthy();
test('電腦版：標準手機框 393×852 等比縮放，導覽泡泡放在手機框裡', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.goto('/consumer.html');
  const shell = page.locator('.shell'); await expect(shell).toBeVisible();
  await tapDemo(page, '[data-demo="chen@example.com"]'); await tourOn(page);
  const s = await shell.boundingBox(), g = await page.locator('#jgB').boundingBox();
  const view = page.viewportSize();
  // 外框含邊框 417×876，比例 0.476；螢幕區 393×852
  expect(Math.abs(s.width / s.height - 417 / 876)).toBeLessThan(0.01);
  expect(s.y + s.height).toBeLessThanOrEqual(view.height);
  expect(g.x, '泡泡在手機框裡').toBeGreaterThanOrEqual(s.x);
  expect(g.x + g.width).toBeLessThanOrEqual(s.x + s.width);
  await expect(page.locator('#ends')).toBeVisible();
  expect(await overflowX(page)).toBeLessThanOrEqual(1);
});

for (const [name, url, demo] of [
  ['揪居家 App｜家庭', '/jiujujia/app.html', '[data-demo="chen@example.com"]'],
  ['揪居家 App｜師傅', '/jiujujia/app.html', '[data-demo="tech@example.com"]'],
  ['揪居家 App｜門市店員', '/jiujujia/app.html', '[data-demo="advisor@example.com"]'],
  ['門市店員（門市電腦）', '/jiujujia/consultant.html', '#gate [data-demo="advisor@example.com"]'],
  ['企業管理端', '/jiujujia/admin.html', '#gate [data-demo="manager@example.com"]'],
]) {
  test(`${name}：登入頁與首頁沒有左右溢出`, async ({ page }) => {
    const errs = await fresh(page);
    await page.goto(url);
    await expect(page.locator(demo)).toBeAttached();
    expect(await overflowX(page), '登入頁').toBeLessThanOrEqual(1);
    await tapDemo(page, demo); await page.waitForTimeout(2500);
    expect(await overflowX(page), '登入後首頁').toBeLessThanOrEqual(1);
    expect(errs).toEqual([]);
  });
}

test('手機版：導覽泡泡不蓋住第 1 個亮處，也不超出畫面', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.goto('/consumer.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await tourOn(page);
  const r = await page.evaluate(() => { const d = document.querySelector('#jgMask path').getAttribute('d'); const m = d.match(/ZM([\d.]+) ([\d.]+)H([\d.]+).*?V([\d.]+)A/); const b = document.getElementById('jgB').getBoundingClientRect(); return { y1: +m[2], y2: +m[4], bt: b.top, bb: b.bottom, bl: b.left, br: b.right }; });
  expect(r.bt >= r.y2 - 2 || r.bb <= r.y1 + 2, '泡泡在亮處的上方或下方').toBe(true);
  expect(r.bl).toBeGreaterThanOrEqual(0); expect(r.br).toBeLessThanOrEqual(page.viewportSize().width);
  expect(r.bb).toBeLessThanOrEqual(page.viewportSize().height);
});

// 導覽入口在頂列（S81）：不可蓋住 App 底部選單
const rect = (page, sel) => page.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; }, sel);
const hit = (a, b) => !!(a && b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b);
for (const [name, url] of [['企業管理端', '/jiujujia/admin.html'], ['消費者端', '/consumer.html']]) {
  test(`${name}：展示版標籤不遮擋導覽按鈕、「開啟導覽」與底部選單`, async ({ page }) => {
    await page.goto('/index.html'); await page.evaluate(() => { localStorage.clear(); sessionStorage.setItem('jjj_s98w', '1'); }); // S98 歡迎卡另外測（s98.spec.js）
    await page.goto(url);
    // 開始一條流程：流程進行中「導覽與展示」藏起來，不蓋住導覽泡泡（S93：消費者端登入後首頁自動出導覽）
    if (url === '/consumer.html') { await tapDemo(page, '[data-demo="chen@example.com"]'); await tourOn(page); }
    else {
      await expect(page.locator('#jgRoot .jg-cd').first()).toBeVisible({ timeout: 10_000 });
      await page.locator('#jgRoot .jg-cd').first().click();
      await tourOn(page);
    }
    expect(await rect(page, '#webDemo'), '流程中「導覽與展示」藏起來').toBeNull();
    await page.click('#jgX'); await page.waitForTimeout(800);
    // S81（12/15）：右下角不再有「導覽與展示」浮動鈕；導覽入口在頂列（App 首頁 .hhelp、後台 #helpBtn、登入頁 .g-help、電腦版外框 #ends）
    expect(await rect(page, '#webDemo .wdm'), '右下角沒有浮動的導覽鈕').toBeNull();
    const help = await rect(page, '.hhelp, #helpBtn, .g-help, #endsGuide, #ends button');
    expect(help, '頂列看得到「導覽」').not.toBeNull();
    const nav = await page.evaluate(() => { const v = document.getElementById('view'); if (!v || !v.closest('#app')) return null; const vb = v.getBoundingClientRect().bottom; const n = [...v.querySelectorAll('nav.nav')].find(x => { const r = x.getBoundingClientRect(); return r.height && Math.abs(r.bottom - vb) < 4; }); if (!n) return null; const r = n.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
    expect(hit(help, nav), '「導覽」與 App 底部選單').toBe(false);
  });
}
