const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const AxeBuilder = require('@axe-core/playwright').default;
// S67 選功能導覽：先選一個功能，只走那一條；遮罩挖洞＋泡泡；看完再選下一個；流程中不換帳號
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const state = page => page.evaluate(() => window.JJJGUIDE && JJJGUIDE.state());
const head = page => page.locator('#jgB .jg-h span');
// 等這一步畫好（不在換畫面中），回傳泡泡上方的文字
async function at(page, txt, timeout = 30_000) {
  await expect.poll(async () => { const s = await state(page).catch(() => null); if (!s || s.mode !== 'step' || s.busy) return ''; return (await head(page).textContent().catch(() => '')) || ''; }, { timeout }).toContain(txt);
  await page.waitForTimeout(300);
}
const meEmail = page => page.evaluate(async () => { const r = await fetch('/api/me', { headers: { 'X-JJJ': '1' } }); const j = await r.json().catch(() => ({})); return j.user && j.user.email; });
async function loginAndOpen(page, email, url = '/jiujujia/app.html') {
  const errs = await fresh(page);
  await page.goto(url); await tapDemo(page, `[data-demo="${email}"]`); await page.waitForTimeout(2500);
  if (url !== '/jiujujia/app.html') await page.goto(url);
  await page.waitForFunction(() => window.JJJGUIDE); await page.evaluate(() => JJJGUIDE.start());
  await expect(page.locator('#jgC')).toBeVisible({ timeout: 10_000 });
  return errs;
}
// 走完一條流程：每一步都檢查亮處找得到、帳號沒換；回傳每一步的泡泡標頭與網址
async function walk(page, flow, email, n) {
  const log = [];
  await page.click(`#jgRoot [data-flow="${flow}"]`);
  for (let i = 1; i <= n; i++) {
    await at(page, `${i}／${n}`, 45_000);
    const miss = await page.evaluate(() => JJJGUIDE.missing());
    expect.soft(miss, `${flow} 第 ${i} 步亮處要找得到`).toEqual([]);
    expect(await meEmail(page), `${flow} 第 ${i} 步仍是同一個帳號`).toBe(email);
    log.push({ h: await head(page).textContent(), url: new URL(page.url()).pathname.split('/').pop() });
    await page.locator('#jgTap').click({ position: { x: 5, y: 300 } });
  }
  await expect(page.locator('#jgD')).toBeVisible({ timeout: 20_000 });
  return log;
}

test.describe('手機', () => {
  test.use(MOBILE);
  test('陳小姐：選功能依序 3 張卡片，第 1 張標「推薦」，按鈕點擊範圍夠大', async ({ page }) => {
    const errs = await loginAndOpen(page, 'chen@example.com');
    await expect(page.locator('#jgC')).toHaveAttribute('role', 'dialog');
    await expect(page.locator('#jgC .jg-say')).toContainText('想先了解哪個功能？');
    await expect(page.locator('#jgC .jg-say small')).toHaveText('看完一個，可以再選下一個');
    const names = await page.locator('#jgC .jg-cd .jg-nm').evaluateAll(a => a.map(x => x.firstChild.textContent));
    expect(names).toEqual(['爸媽家安全評估', '安裝進度與售後服務', '購物與會員優惠']);
    await expect(page.locator('#jgC .jg-cd .jg-tag')).toHaveCount(1);
    await expect(page.locator('#jgC .jg-cd').first().locator('.jg-tag')).toHaveText('推薦');
    await expect(page.locator('#jgC .jg-cd img')).toHaveCount(3);
    await expect(page.locator('#jgC .jg-skip')).toHaveText('先不用，我自己逛');
    for (const sel of ['#jgX', '#jgC .jg-skip']) { const b = await page.locator(sel).boundingBox(); expect(b.width, sel).toBeGreaterThanOrEqual(44); expect(b.height, sel).toBeGreaterThanOrEqual(44); }
    await expect(page.locator('#webDemo')).toBeHidden();
    expect(errs).toEqual([]);
  });

  test('沒登入時選第 1 張：先用陳小姐一鍵登入，再從 1／6 開始；進度圈、點畫面、左右鍵、略過', async ({ page }) => {
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
    await page.goto('/jiujujia/app.html');
    await expect(page.locator('#jgC .jg-cd')).toHaveCount(3, { timeout: 15_000 });
    await page.click('#jgRoot [data-flow="safety"]');
    await at(page, '爸媽家安全評估　1／6');
    expect(await meEmail(page)).toBe('chen@example.com');
    const cls = () => page.locator('#jgB .jg-c').evaluateAll(a => a.map(x => x.className.replace('jg-c jg-', '')));
    expect(await cls()).toEqual(['a', 'w', 'w', 'w', 'w', 'w']);
    await expect(page.locator('#jgB .jg-c.jg-a')).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('#jgB .jg-say')).toHaveText('從首頁的揪居家進來，先做5 分鐘居家診斷。');
    await expect(page.locator('#jgB .jg-say b')).toHaveText(['揪居家', '5 分鐘居家診斷']);
    await expect(page.locator('#jgB .jg-f')).toHaveText('點畫面任一處繼續');
    await expect(page.locator('#jgB')).toHaveAttribute('role', 'dialog');
    expect(await page.evaluate(() => document.activeElement && document.activeElement.id)).toBe('jgB');
    expect(await page.locator('#jgRoot').innerText()).not.toMatch(/→/);
    const sk = await page.locator('#jgB [data-t="skip"]').boundingBox(); expect(sk.width).toBeGreaterThanOrEqual(44); expect(sk.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('#webDemo')).toBeHidden();
    // 點畫面任一處：下一步；進度圈 已完成＝紅底、進行中＝紅框
    await page.locator('#jgTap').click({ position: { x: 5, y: 300 } });
    await at(page, '2／6');
    expect(await cls()).toEqual(['d', 'a', 'w', 'w', 'w', 'w']);
    await expect(page.locator('#jgLive')).toContainText('爸媽家安全評估 2／6');
    await page.keyboard.press('ArrowRight'); await at(page, '3／6');
    await page.keyboard.press('ArrowLeft'); await at(page, '2／6');
    // 略過：回到選功能
    await page.click('#jgB [data-t="skip"]');
    await expect(page.locator('#jgC .jg-cd')).toHaveCount(3);
    expect(await page.evaluate(() => localStorage.getItem('jjj_g_flow'))).toBeNull();
    expect(errs).toEqual([]);
  });

  test('看完一條：列出全部功能（固定順序 1、2、3），看過的標「已看完」；Escape 整個關掉', async ({ page }) => {
    const errs = await loginAndOpen(page, 'chen@example.com');
    const log = await walk(page, 'shop', 'chen@example.com', 5);
    expect(log.map(x => x.h)).toEqual([1, 2, 3, 4, 5].map(i => `購物與會員優惠　${i}／5`));
    await expect(page.locator('#jgD .jg-g').first()).toHaveText('購物與會員優惠　5／5');
    await expect(page.locator('#jgD h3')).toHaveText('「購物與會員優惠」介紹完畢');
    await expect(page.locator('#jgD')).toContainText('還想了解哪個功能？');
    const rows = await page.locator('#jgD .jg-mini').evaluateAll(a => a.map(x => [x.querySelector('.jg-n').textContent, x.querySelector('.jg-nm').firstChild.textContent, (x.querySelector('.jg-s') || {}).textContent || '']));
    expect(rows).toEqual([['1', '爸媽家安全評估', ''], ['2', '安裝進度與售後服務', ''], ['3', '購物與會員優惠', '已看完']]);
    await expect(page.locator('#jgD .jg-mini.jg-done')).toHaveCount(1);
    await expect(page.locator('#jgD .jg-skip')).toHaveText('先不用，我自己逛');
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem('jjj_g_seen')))).toEqual(['shop']);
    // 從清單選第 1 個，直接開始
    await page.click('#jgD [data-flow="safety"]');
    await at(page, '爸媽家安全評估　1／6');
    await page.keyboard.press('Escape');
    await expect(page.locator('#jgRoot')).toBeHidden();
    expect(await page.evaluate(() => [JJJGUIDE.isOpen(), localStorage.getItem('jjj_g_off'), localStorage.getItem('jjj_g_flow')])).toEqual([false, '1', null]);
    await expect(page.locator('#jgOpen')).toBeAttached();
    expect(errs).toEqual([]);
  });

  test('安裝進度與售後服務：6 步都找得到，泡泡標示示範時間', async ({ page }) => {
    test.setTimeout(240_000);
    const errs = await loginAndOpen(page, 'chen@example.com');
    const log = await walk(page, 'care', 'chen@example.com', 6);
    expect(log.map(x => x.h.split('｜')[1])).toEqual(['第 1 天', '第 7 天', '第 30 天', '半年後', '半年後', '半年後']);
    expect(errs).toEqual([]);
  });

  test('爸媽家安全評估：6 步都找得到、泡泡不蓋住第一個亮處', async ({ page }) => {
    test.setTimeout(180_000);
    const errs = await loginAndOpen(page, 'chen@example.com');
    await page.click('#jgRoot [data-flow="safety"]');
    for (let i = 1; i <= 6; i++) {
      await at(page, `${i}／6`);
      expect.soft(await page.evaluate(() => JJJGUIDE.missing()), `第 ${i} 步`).toEqual([]);
      const cover = await page.evaluate(() => { const d = document.querySelector('#jgMask path').getAttribute('d'); const m = d.match(/ZM([\d.]+) ([\d.]+)H([\d.]+).*?V([\d.]+)A/); if (!m) return null; const b = document.getElementById('jgB').getBoundingClientRect(); const y1 = +m[2], y2 = +m[4]; return b.top < y2 - 2 && b.bottom > y1 + 2; });
      expect.soft(cover, `第 ${i} 步泡泡不蓋住第一個亮處`).toBe(false);
      await page.keyboard.press('ArrowRight');
    }
    await expect(page.locator('#jgD')).toBeVisible({ timeout: 20_000 });
    expect(errs).toEqual([]);
  });

  for (const [who, email, flow, name, n, url] of [
    ['門市店員', 'advisor@example.com', 'advisor', '案件與報價', 6, '/jiujujia/app.html'],
    ['師傅', 'tech@example.com', 'tech', '工單與驗收', 5, '/jiujujia/app.html'],
    ['總部', 'manager@example.com', 'hq', '營運總覽', 4, '/jiujujia/admin.html'],
  ]) {
    test(`${who}：只有一張「${name}」，走完 ${n} 步都不換帳號`, async ({ page }) => {
      test.setTimeout(240_000);
      const errs = await loginAndOpen(page, email, url);
      await expect(page.locator('#jgC .jg-cd')).toHaveCount(1);
      await expect(page.locator('#jgC .jg-cd .jg-nm')).toContainText(name);
      await expect(page.locator('#jgC .jg-say')).toHaveText('這是你今天會用到的功能');
      await expect(page.locator('#jgC .jg-tag')).toHaveCount(0);
      const rw = await page.evaluate(() => localStorage.getItem('jjj_rw'));
      const log = await walk(page, flow, email, n);
      if (flow === 'advisor') expect(log.map(x => x.url)).toEqual(['app.html', 'consultant.html', 'consultant.html', 'app.html', 'consultant.html', 'app.html']);
      // 師傅流程為了看施工圖先打卡：看完要還原
      if (flow === 'tech') expect(await page.evaluate(() => localStorage.getItem('jjj_rw'))).toBe(rw);
      await expect(page.locator('#jgD .jg-mini')).toHaveCount(1);
      await expect(page.locator('#jgD .jg-mini .jg-s')).toHaveText('已看完');
      expect(errs).toEqual([]);
    });
  }

  test('其他帳號（李小姐）：不給流程，只提示改用陳小姐的示範帳號', async ({ page }) => {
    const errs = await loginAndOpen(page, 'li@example.com');
    await expect(page.locator('#jgC .jg-cd')).toHaveCount(0);
    await expect(page.locator('#jgC .jg-say')).toContainText('這個帳號沒有導覽');
    await page.click('#jgC .jg-skip');
    await expect(page.locator('#jgRoot')).toBeHidden();
    expect(errs).toEqual([]);
  });
});

test('無障礙（axe）：選功能與泡泡沒有 serious／critical 問題', async ({ browser }) => {
  test.setTimeout(120_000);
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
  await loginAndOpen(page, 'chen@example.com');
  const scan = async () => (await new AxeBuilder({ page }).include('#jgRoot').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => `${v.id}：${v.nodes.map(x => x.target.join(' ')).join('、')}`);
  expect(await scan(), '選功能').toEqual([]);
  await page.click('#jgRoot [data-flow="safety"]'); await at(page, '1／6');
  expect(await scan(), '泡泡').toEqual([]);
  await page.keyboard.press('ArrowRight'); await at(page, '2／6'); await page.keyboard.press('ArrowRight'); await at(page, '3／6'); await page.keyboard.press('ArrowRight'); await at(page, '4／6'); await page.keyboard.press('ArrowRight'); await at(page, '5／6'); await page.keyboard.press('ArrowRight'); await at(page, '6／6'); await page.keyboard.press('ArrowRight');
  await expect(page.locator('#jgD')).toBeVisible({ timeout: 20_000 });
  expect(await scan(), '看完').toEqual([]);
  await ctx.close();
});

test('電腦版：選功能放在手機框內；舊的右側導覽面板與「林媽媽家的一週」已拿掉', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.goto('/consumer.html?tour=week');
  await expect(page.locator('#jgC')).toBeVisible({ timeout: 15_000 });
  const shell = await page.locator('#view').boundingBox(), col = await page.locator('#jgCol').boundingBox();
  expect(col.x).toBeGreaterThanOrEqual(shell.x - 1); expect(col.x + col.width).toBeLessThanOrEqual(shell.x + shell.width + 1);
  await expect(page.locator('#jg, .jgb')).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(JJJGUIDE.flows))).toEqual(['safety', 'care', 'shop', 'advisor', 'tech', 'hq']);
  await expect(page.locator('#jgC .jg-cd')).toHaveCount(3);
});
