const { test } = require('playwright/test');
const { fresh, tapDemo, expect } = require('./helpers');
// S130（12/23）：用到才載入（lazy.js、lazy-map.js）。首頁只載需要的、其他頁點了才載、背景預載；隨便亂點也不能壞
const APP = '/jiujujia/app.html', ADM = '/jiujujia/admin.html';
const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
const early = p => { p.jjjEarly = true; }; // 不等背景預載（helpers 的 goto 預設會等）
async function login(page, email) {
  await page.goto(APP); await expect(page.locator('#view .lgbrand')).toBeVisible({ timeout: 15000 });
  await page.evaluate(async ([H, email]) => { const r = await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email, password: 'demo1234' }) }); if (!r.ok) throw new Error('登入失敗'); }, [H, email]);
  await page.waitForTimeout(300);
}
const top = page => page.evaluate(() => { const s = window.JJJ.S.stack; return s[s.length - 1]; });
// 讓延後載入的程式慢慢來，模擬手機慢速網路
const slow = (page, ms) => page.route(/jiujujia\/(?!lazy|store|backend|xp\.|ai\.|s50\.|s54b\.|guide\.|s95\.|tb80\.)[\w-]+\.js/, async r => { await new Promise(k => setTimeout(k, ms)); await r.continue().catch(() => { }); });

test('首頁不先下載其他頁的程式；顯示完才在背景預載，最後全部到齊', async ({ page }) => {
  const errs = await fresh(page); await login(page, 'chen@example.com'); early(page);
  const got = []; page.on('request', r => { const m = /jiujujia\/([\w-]+\.js)/.exec(r.url()); if (m) got.push(m[1]); });
  let atHome = null; await page.exposeFunction('__home', () => { atHome = atHome || got.slice(); });
  await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { const f = JJJLAZY.preload; JJJLAZY.preload = () => { window.__home(); f(); }; }));
  await page.goto(APP); await page.waitForFunction(() => window.JJJLAZY && JJJLAZY.done, null, { timeout: 30000 });
  expect(await top(page)).toBe('home');
  for (const f of ['booking.js', 'tech3.js', 'shopar.js', 'bb15.js', 's70.js', 'legal4.js', 'ar.js']) { expect(atHome, f + ' 首頁還沒好就下載了').not.toContain(f); expect(got).toContain(f); }
  expect(errs).toEqual([]);
});
test('程式還沒到就點：顯示「載入中」，到齊才打開；連點只開一次', async ({ page }) => {
  const errs = await fresh(page); await login(page, 'chen@example.com'); early(page); await slow(page, 700);
  await page.goto(APP); await expect(page.locator('#view .hg2')).toBeVisible({ timeout: 15000 });
  await page.evaluate(() => { const b = document.querySelector('#view .hg2'); for (let i = 0; i < 8; i++) b.click(); });
  await expect(page.locator('#jjjLz')).toHaveText('載入中');
  await expect.poll(() => top(page), { timeout: 20000 }).toBe('rb');
  await expect(page.locator('#jjjLz')).toHaveCount(0);
  expect(await page.evaluate(() => JJJ.S.stack.join('/'))).toBe('home/rb');
  await expect(page.locator('#view .top, #view .tb').first()).toBeVisible();
  expect(errs).toEqual([]);
});
test('下載失敗：顯示「網路不穩，請再點一次」，網路回來再點就會開', async ({ page }) => {
  const errs = await fresh(page); await login(page, 'chen@example.com'); early(page);
  let cut = true; await page.route(/jiujujia\/(booking|book5)\.js/, r => cut ? r.abort() : r.continue());
  await page.goto(APP); await expect(page.locator('#view .hg2')).toBeVisible({ timeout: 15000 });
  await page.$eval('#view .hg2', b => b.click());
  await expect(page.locator('#toast')).toContainText('網路不穩，請再點一次', { timeout: 15000 });
  expect(await top(page)).toBe('home'); await expect(page.locator('#jjjLz')).toHaveCount(0);
  cut = false; await page.$eval('#view .hg2', b => b.click());
  await expect.poll(() => top(page), { timeout: 20000 }).toBe('rb');
  expect(errs).toEqual([]);
});
test('載入順序跟原本一樣：補畫、樣式、每頁的畫面程式都一致', async ({ page }) => {
  await fresh(page); await login(page, 'chen@example.com');
  const sum = async () => { await page.waitForFunction(() => window.JJJLAZY && JJJLAZY.done); await page.waitForTimeout(600);
    return page.evaluate(() => { const f = o => Object.keys(o).sort().map(k => { const t = Array.isArray(o[k]) ? JSON.stringify(o[k].map(String).sort()) : String(o[k]); return k + ':' + t.length + t.slice(0, 200); }); return { hooks: JJJHOOKS.map(String), pre: JJJPRE.map(String), V: f(JJJ.V), LOAD: f(JJJ.LOAD), J: f(JJJ).filter(x => !/^S:|^V:|^LOAD:/.test(x)), css: [...document.head.querySelectorAll('style')].map(s => s.id || s.textContent.slice(0, 80)) }; }); };
  await page.goto(APP); const a = await sum();
  await page.goto(APP + '?nolazy=1'); expect(await page.evaluate(() => JJJLAZY.eager)).toBe(true); const b = await sum();
  for (const k in b) expect(a[k], k).toEqual(b[k]);
});
// 亂點：一打開就開始隨機點、連點、返回、切分頁；不能有錯誤、每一步都要有畫面
const AWAY = '#webDemo,#ends,[data-a="logout"],[href],[data-goapp],[data-svreset],input[type=file],#jgS';
// 點到導覽時，換示範時間會重新整理頁面（store11.js，原本就這樣）：等開好接著點完剩下的次數
async function monkey(page, root, steps, seed) {
  const all = { empty: [], log: [] }; let left = steps;
  for (let k = 0; left > 0 && k < 6; k++) {
    const from = left; let r = null;
    try { r = await round(page, root, left, seed + k); } catch (e) { if (!/context was destroyed|navigation/.test(e.message)) throw e; await page.waitForLoadState('load'); await page.waitForFunction(app => app ? window.JJJ && !['boot', 'login'].includes(JJJ.S.stack[0]) : document.querySelector('#nav button'), root === '#app', { timeout: 30000 }); }
    if (r) { all.empty.push(...r.empty); all.log.push(...r.log); left = 0; } else { left = from - await page.evaluate(() => +sessionStorage.getItem('mk') || 0); all.log.push('（重新整理）'); }
  }
  expect(left, '重新整理太多次，沒點完').toBeLessThanOrEqual(0);
  return all;
}
async function round(page, root, steps, seed) {
  return page.evaluate(async ([root, steps, seed, AWAY]) => {
    let s = seed; const rnd = n => { s = (s * 16807) % 2147483647; return s % n; }; const log = [];
    const seen = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.disabled; };
    const empty = [];
    for (let i = 0; i < steps; i++) {
      sessionStorage.setItem('mk', i + 1);
      const L = [...document.querySelectorAll(root.split(',').map(r => r + ' button,' + r + ' [data-go],' + r + ' [data-tab]').join(','))].filter(e => seen(e) && !e.closest(AWAY));
      if (L.length) { const e = L[rnd(L.length)], k = rnd(10) === 0 ? 5 : 1; log.push((e.dataset.go || e.dataset.a || e.dataset.tab || e.className || e.textContent || '').slice(0, 24) + (k > 1 ? '×' + k : '')); window.__last = log.slice(-6).join(' › '); for (let j = 0; j < k; j++) if (e.isConnected) e.click(); }
      if (window.JJJ && rnd(12) === 0) { const b = document.querySelector('#view .back,#view .tb-back'); if (b) b.click(); }
      await new Promise(r => setTimeout(r, rnd(4) ? 15 : 90));
      const v = document.querySelector('#view'), m = document.querySelector('#mapView'); if (v && !v.innerHTML.trim() && !(m && !m.hidden)) empty.push((window.JJJ ? JJJ.S.stack.join('/') : '') + '｜' + log[log.length - 1]);
    }
    return { empty, log };
  }, [root, steps, seed, AWAY]);
}
for (const [who, email, seed] of [['子女', 'chen@example.com', 11], ['門市店員', 'advisor@example.com', 23], ['師傅', 'tech@example.com', 37]]) {
  test('亂點測試 App｜' + who + '：一打開就隨機點 300 下', async ({ page }) => {
    test.setTimeout(120_000);
    const errs = await fresh(page); await login(page, email); early(page); await slow(page, 60);
    await page.goto(APP); await page.waitForFunction(() => window.JJJ && !['boot', 'login'].includes(JJJ.S.stack[0]), null, { timeout: 15000 });
    const r = await monkey(page, '#app', 300, seed);
    await page.waitForFunction(() => JJJLAZY.done, null, { timeout: 30000 }); await page.waitForTimeout(400);
    expect(errs.filter(e => !/^dialog/.test(e)), r.log.slice(-25).join(' › ')).toEqual([]);
    expect(r.empty).toEqual([]); await expect(page.locator('#view')).not.toBeEmpty(); await expect(page.locator('#jjjLz')).toHaveCount(0);
  });
}
test('亂點測試 企業後台：登入頁一出來就登入，隨機切頁 250 下', async ({ page }) => {
  test.setTimeout(120_000);
  const errs = await fresh(page); early(page); await slow(page, 60);
  await page.goto(ADM); await page.locator('#gate button[data-demo="manager@example.com"]').waitFor({ state: 'attached' });
  await page.$eval('#gate button[data-demo="manager@example.com"]', b => b.click());
  await expect(page.locator('#gate')).toBeHidden({ timeout: 30000 });
  const r = await monkey(page, '#nav,#view', 250, 7);
  await page.waitForTimeout(500);
  expect(errs.filter(e => !/^dialog/.test(e)), r.log.slice(-25).join(' › ')).toEqual([]);
  expect(r.empty).toEqual([]);
});
test('企業後台：程式下載失敗時留在登入頁並提示，網路回來再登入就進得去', async ({ page }) => {
  const errs = await fresh(page); early(page); let cut = true;
  await page.route(/jiujujia\/adm-bi\.js/, r => cut ? r.abort() : r.continue());
  await page.goto(ADM); const b = '#gate button[data-demo="manager@example.com"]'; await page.locator(b).waitFor({ state: 'attached' });
  await page.$eval(b, e => e.click()); await expect(page.locator('#gate .gerr')).toHaveText('網路不穩，請再點一次', { timeout: 15000 });
  cut = false; await page.$eval(b, e => e.click()); await expect(page.locator('#gate')).toBeHidden({ timeout: 30000 });
  await expect(page.locator('#view')).not.toBeEmpty(); expect(errs).toEqual([]);
});
// 第一次開啟：示範資料庫在背景執行緒建（seed.js、seed-worker.js），內容要跟在頁面裡建的一樣；沒有 Worker 也開得起來
test('第一次開啟：背景建的示範資料庫跟頁面自己建的一樣', async ({ page }) => {
  const errs = await fresh(page);
  const sum = async () => { await page.goto(APP); await expect(page.locator('#view .lgbrand')).toBeVisible({ timeout: 15000 });
    return page.evaluate(() => { const o = {}; for (const t of JJJSTORE.all("SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name")) o[t.name] = [t.sql, JJJSTORE.one('SELECT COUNT(*) n FROM "' + t.name + '"').n]; return { o, bg: performance.getEntriesByType('resource').some(e => /seed-worker/.test(e.name)) || !!window.__wk }; }); };
  await page.addInitScript(() => { const W = window.Worker; window.Worker = function (u) { window.__wk = /seed-worker/.test(u); return new W(u); }; });
  const a = await sum(); expect(a.bg).toBe(true);
  await page.goto('/index.html'); await page.evaluate(() => localStorage.clear());
  await page.addInitScript(() => { delete window.Worker; });
  const b = await sum(); expect(b.bg).toBe(false);
  expect(Object.keys(a.o).length).toBeGreaterThan(50); expect(a.o).toEqual(b.o); expect(errs).toEqual([]);
});

test('企業後台：快速換頁時，上一頁的資料晚到不會重畫現在這頁', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.evaluate(() => { // 讓上一頁的資料晚 1.5 秒到
    const f = window.fetch; window.SLOW = 1; window.LEFT = 0;
    window.fetch = (...a) => { if (!window.SLOW) return f(...a); window.LEFT++; return new Promise(r => setTimeout(r, 1500)).then(() => f(...a)).finally(() => { window.LEFT--; }); };
  });
  const nav = t => page.locator('#nav [data-tab]', { hasText: t }).first().click();
  await nav('營運儀表板'); expect(await page.evaluate(() => window.LEFT)).toBeGreaterThan(0);
  await page.evaluate(() => { window.SLOW = 0; });
  await nav('服務品質'); await page.waitForTimeout(500);
  await page.click('[data-fx3tech="吳師傅"]'); await expect(page.locator('#fx3tech')).toContainText('吳師傅的驗收明細');
  await expect.poll(() => page.evaluate(() => window.LEFT), { timeout: 15_000 }).toBe(0); await page.waitForTimeout(500);
  await expect(page.locator('#fx3tech')).toHaveCount(1);
  expect(errs).toEqual([]);
});
