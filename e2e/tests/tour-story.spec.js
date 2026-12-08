const { test } = require('playwright/test');
const { expect } = require('./helpers');
const fs = require('fs');
// 新導覽「林媽媽家的一週」：一個故事跨揪居家 App 與企業管理端走完
// 每一步：編號框都找得到且看得見、導覽面板不蓋住編號框、示範時間是這一章要的那一天；每章第一步存截圖
const SHOTS = process.env.TOUR_SHOTS || '/tmp/pwtour/shots';
async function panel(page) {
  return page.evaluate(() => {
    const g = document.getElementById('jg'); if (!g || g.hidden) return null;
    const h = g.querySelector('h2'), n = g.querySelector('.hd b'), i = +localStorage.getItem('jjj_g_step'), s = window.JJJGUIDE && JJJGUIDE.steps[i];
    const gr = g.getBoundingClientRect();
    const boxes = [...document.querySelectorAll('.jgb')].filter(x => x.style.display === 'block').map(x => x.getBoundingClientRect());
    const cover = boxes.filter(r => r.left < gr.right && gr.left < r.right && r.top < gr.bottom && gr.top < r.bottom).length;
    return {
      busy: [...g.querySelectorAll('.ft button')].some(b => b.disabled), n: n && n.textContent, h: h && h.textContent,
      btns: [...g.querySelectorAll('.ft button')].map(b => b.dataset.t), next: (g.querySelector('.ft [data-t="next"]') || {}).textContent,
      miss: [...g.querySelectorAll('.li')].filter(l => l.classList.contains('miss')).map(l => l.textContent.trim()),
      items: g.querySelectorAll('.li').length, boxes: boxes.length, cover, i, ch: s && s.ch, day: s && s.day, t: s && s.t,
      demoDay: localStorage.getItem('jjj_demo_day') || '1', ready: !!(s && h && h.textContent === s.t),
    };
  });
}
for (const [VER, LO, HI] of [['快版', 14, 14], ['完整故事', 18, 18]]) test(`林媽媽家的一週（${VER}）：導覽一個故事走完，每步編號框都看得見、不被面板蓋住，每章先切示範時間`, async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  test.setTimeout(480_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await page.goto('/consumer.html');
  await page.evaluate(v => { localStorage.clear(); localStorage.setItem('jjj_g_wk', '1'); if (v === '完整故事') localStorage.setItem('jjj_g_story', 'long'); }, VER);
  await page.goto('/consumer.html');
  await expect(page.locator('#jg')).toBeVisible({ timeout: 10_000 });
  const total = await page.evaluate(() => JJJGUIDE.steps.length);
  expect(total, `${VER} ${LO} 步`).toBeGreaterThanOrEqual(LO);
  expect(total).toBeLessThanOrEqual(HI);
  const seen = new Set(), log = [], shot = new Set();
  for (let guard = 0; guard < 120; guard++) {
    let st;
    for (let k = 0; k < 24; k++) { await page.waitForTimeout(500); st = await panel(page).catch(() => null); if (st && st.n && !st.busy && (!st.ready || st.miss.length === 0)) break; }
    // 換帳號或切示範時間會重新整理頁面：最多等 20 秒面板回來
    for (let k = 0; !st && k < 40; k++) { await page.waitForTimeout(500); st = await panel(page).catch(() => null); }
    if (!st) break;
    if (!st.n) continue;
    if (st.btns.includes('goend')) { await Promise.all([page.waitForNavigation(), page.click('#jg [data-t="goend"]')]); await expect(page.locator('#jg')).toBeVisible({ timeout: 15_000 }); continue; }
    if (st.btns.includes('login')) { await page.click('#jg [data-t="login"]'); await expect.poll(async () => { const p = await panel(page).catch(() => null); return !!p && !p.busy && !p.btns.includes('login'); }, { timeout: 30_000 }).toBeTruthy(); continue; }
    if (!st.ready) continue; // 切換示範時間中（畫面會重新整理）
    log.push(`${st.n}｜${st.h}｜示範時間 ${st.demoDay}｜框 ${st.boxes}／${st.items}${st.miss.length ? '｜找不到：' + st.miss.join('／') : ''}`);
    expect.soft(st.miss, `${st.n} ${st.h} 的編號項目要找得到`).toEqual([]);
    expect.soft(st.boxes, `${st.n} ${st.h} 每個編號框都看得見`).toBe(st.items);
    expect.soft(st.cover, `${st.n} ${st.h} 導覽面板不蓋住編號框`).toBe(0);
    expect.soft(st.demoDay, `${st.n} ${st.h} 示範時間`).toBe(st.day);
    if (!shot.has(st.ch)) { shot.add(st.ch); await page.waitForTimeout(600); await page.screenshot({ path: `${SHOTS}/${VER}_ch${st.ch}_${String(st.i + 1).padStart(2, '0')}.png` }); }
    if (process.env.TOUR_ALL) await page.screenshot({ path: `${SHOTS}/all_${String(st.i + 1).padStart(2, '0')}.png` });
    seen.add(st.i);
    if (st.btns.includes('act')) {
      await page.click('#jg [data-t="act"]');
      await expect.poll(async () => { const s = await panel(page).catch(() => null); return !s || (!s.busy && (s.h !== st.h || !s.btns.includes('act'))); }, { timeout: 30_000 }).toBeTruthy();
      const s2 = await panel(page).catch(() => null); if (!s2 || s2.h !== st.h) continue;
    }
    const last = /完成/.test(st.next || '');
    await page.click('#jg [data-t="next"]');
    if (last) break;
  }
  await info.attach('walk.txt', { body: log.join('\n'), contentType: 'text/plain' });
  console.log(log.join('\n'));
  expect(seen.size, '每一步都有走到').toBe(total);
  expect(shot.size, '8 章都有截圖').toBe(8);
  await expect(page.locator('#jg')).toBeHidden();
  expect(errs).toEqual([]);
});
test('目錄可以改看完整版導覽，再切回「林媽媽家的一週」', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/consumer.html');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('jjj_g_wk', '1'); });
  await page.goto('/consumer.html');
  await expect(page.locator('#jg h2')).toHaveText('揪居家 App登入', { timeout: 10_000 });
  await expect(page.locator('#jg .hd')).toContainText('開場｜第 1 天');
  await page.click('#jg [data-t="login"]');
  await expect(page.locator('#jg h2')).toHaveText('林媽媽家的一週', { timeout: 15_000 });
  await page.click('#jg .toc summary');
  await expect(page.locator('#jg .toc summary')).toContainText('林媽媽家的一週（快版），14 步');
  await expect(page.locator('#jg [data-t="slen"]')).toHaveText('改看完整故事（18 步）');
  await Promise.all([page.waitForNavigation(), page.click('#jg [data-t="tour"]')]);
  await expect(page.locator('#jg h2')).toHaveText('首頁就有揪居家入口', { timeout: 15_000 });
  expect(await page.evaluate(() => localStorage.getItem('jjj_g_tour'))).toBe('full');
  await page.click('#jg .toc summary');
  await expect(page.locator('#jg [data-t="tour"]')).toHaveText('回到「林媽媽家的一週」');
  await Promise.all([page.waitForNavigation(), page.click('#jg [data-t="tour"]')]);
  await expect(page.locator('#jg h2')).toHaveText('林媽媽家的一週', { timeout: 15_000 });
  expect(await page.evaluate(() => localStorage.getItem('jjj_g_tour'))).toBeNull();
});
test('目錄可以在快版與完整故事之間切換，預設是快版', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/consumer.html');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('jjj_g_wk', '1'); });
  await page.goto('/consumer.html');
  await page.click('#jg [data-t="login"]');
  await expect(page.locator('#jg h2')).toHaveText('林媽媽家的一週', { timeout: 15_000 });
  expect(await page.evaluate(() => JJJGUIDE.steps.length)).toBe(14);
  await page.click('#jg .toc summary');
  await Promise.all([page.waitForNavigation(), page.click('#jg [data-t="slen"]')]);
  await expect(page.locator('#jg h2')).toHaveText('林媽媽家的一週', { timeout: 15_000 });
  expect(await page.evaluate(() => JJJGUIDE.steps.length)).toBe(18);
  await page.click('#jg .toc summary');
  await expect(page.locator('#jg .toc summary')).toContainText('（完整故事），18 步');
  await Promise.all([page.waitForNavigation(), page.click('#jg [data-t="slen"]')]);
  await expect(page.locator('#jg h2')).toHaveText('林媽媽家的一週', { timeout: 15_000 });
  expect(await page.evaluate(() => localStorage.getItem('jjj_g_story'))).toBeNull();
});
test('合併版預設是完整版導覽，「林媽媽家的一週」藏起來', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/consumer.html');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/consumer.html');
  await expect(page.locator('#jg')).toBeVisible({ timeout: 10_000 });
  await page.click('#jg [data-t="login"]').catch(() => {});
  await expect(page.locator('#jg h2')).toHaveText('首頁就有揪居家入口', { timeout: 15_000 });
  await page.click('#jg .toc summary');
  await expect(page.locator('#jg [data-t="tour"]')).toHaveCount(0);
});
