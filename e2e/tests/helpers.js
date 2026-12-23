const { expect } = require('playwright/test');
// S130：其他頁的程式在背景預載；測試常直接呼叫內部函式，所以換頁後先等全部到齊（要測「還沒到齊」的情況就設 page.jjjEarly）
function lazyWait(page) {
  if (page.jjjLz) return; page.jjjLz = true;
  for (const k of ['goto', 'reload', 'goBack']) { const f = page[k].bind(page); page[k] = async (...a) => { const r = await f(...a); if (!page.jjjEarly && !(a[1] && a[1].waitUntil)) await page.waitForFunction(() => !window.JJJLAZY || JJJLAZY.done, null, { timeout: 30_000 }).catch(() => { }); return r; }; }
}
// 每個測試前：清空示範資料、關閉自動導覽，收集頁面錯誤與對話框
async function fresh(page, guideOff = true) {
  const errs = []; lazyWait(page);
  try { await navWatch(page, require('playwright/test').test.info().title.slice(0, 40), true); } catch (e) { }
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  // 12/19：揪問 AI 規則答不了才呼叫 jjj-ask（Gemini）；測試預設回「規則版」，要測 AI 回答的測試自己再 route
  await page.route('**/functions/v1/jjj-ask', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"via":"rule","why":"test"}' }));
  // 12/21：揪揪建議卡的採用紀錄（jjj-ai-decide POST）不寫進正式的 jjj.ai_suggestions，免得後台「採用紀錄」混到測試資料；GET（讀回、統計）照常
  await page.route('**/functions/v1/jjj-ai-decide', r => r.request().method() === 'POST' ? r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"ok":true}' }) : r.fallback());
  // 12/21 S121-2：店頭商品卡成效的掃描紀錄（rpc/shelf_log）不寫進正式的 jjj.shelf_events；App 在自動化測試本來就不送，這裡再擋一次
  await page.route('**/rest/v1/rpc/shelf_log', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: 'true' }));
  page.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await page.goto('/index.html');
  await page.evaluate(off => { localStorage.clear(); if (off) localStorage.setItem('jjj_g_off', '1'); }, guideOff);
  return errs;
}
// 示範帳號收在「展示用」抽屜裡（S11）：測試直接觸發按鈕，不必先展開
async function tapDemo(page, sel) {
  await page.locator(sel).first().waitFor({ state: 'attached' });
  await page.$eval(sel, (e) => e.click());
}
// 全國修繕工坊接入後：師傅要先雷達打卡、輸入長輩打卡碼才看得到施工步驟（示範用帶入號碼）
// 師傅 App 定稿（12/04）：到府服務四步與覆核由 tech3.spec.js 測；其他測試直接標成已到府、已覆核，進原型的施工圖與步驟
async function clockIn(page) {
  await page.evaluate(() => { const T = window.JJJT3, S = window.JJJAPP.S; if (!T || !S.order) return; T.put({ go: Date.now(), arrived: Date.now(), in: Date.now(), k4: Date.now(), rv: Date.now() }); S.t3real = true; window.JJJ.render(); });
  await page.waitForTimeout(300);
}
// S93：門市手機「現場差異」改讀資料庫：先用師傅帳號真的回報一筆（同一個瀏覽器資料庫），再換店員看
async function seedDiff(page, text = '浴室門是推拉門，感應器改用夾式固定') {
  await page.goto('/jiujujia/app.html');
  await page.evaluate(async t => {
    const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
    await fetch('/api/auth/logout', { method: 'POST', headers: H });
    await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'tech@example.com', password: 'demo1234' }) });
    const o = await (await fetch('/api/tech/orders', { headers: H })).json();
    const id = (o.orders || []).find(x => x.status !== '已完成').id;
    const r = await fetch(`/api/tech/orders/${id}/diffs`, { method: 'POST', headers: H, body: JSON.stringify({ pkg: 'A', level: '暫停', text: t, photo: false }) });
    if (!r.ok) throw new Error('回報差異失敗 ' + r.status + ' ' + await r.text());
    await fetch('/api/auth/logout', { method: 'POST', headers: H });
  }, text);
}
// 12/18 診斷：CI 上 card.spec／guide.spec 出現「Execution context was destroyed」（頁面中途換頁），本機重現不出來。
// 記下每一次換頁的網址與觸發它的程式位置（呼叫堆疊），印在 CI 紀錄裡，找出是哪支程式換頁；找到根因後移除。
// quiet＝true：先記在記憶體，只有測試失敗時才印出（fresh() 對每個測試都會開，抓偶發的「Execution context was destroyed」）
async function navWatch(page, tag, quiet) {
  const t0 = Date.now(), buf = [];
  const out = (...a) => { const l = ['[跳頁記錄]', tag, (Date.now() - t0) + 'ms', ...a]; if (quiet) buf.push(l.join(' ')); else console.log(...l); };
  if (quiet) {
    let info = null; try { info = require('playwright/test').test.info(); } catch (e) { }
    page.on('close', () => { if (info && info.status !== info.expectedStatus) for (const l of buf) console.log(l); });
  }
  page.on('framenavigated', f => { if (f === page.mainFrame()) out('換頁到', f.url()); });
  page.on('console', m => { if (/^\[nav\]/.test(m.text())) out('頁面', m.text()); });
  try {
    const c = await page.context().newCDPSession(page);
    await c.send('Page.enable'); await c.send('Network.enable');
    c.on('Page.frameRequestedNavigation', e => out('要求換頁', e.reason, e.disposition, e.url));
    c.on('Network.requestWillBeSent', e => {
      if (e.type !== 'Document') return;
      const st = (e.initiator && e.initiator.stack && e.initiator.stack.callFrames || []).slice(0, 6).map(x => `${(x.url || '').split('/').pop()}:${x.lineNumber + 1} ${x.functionName || '(匿名)'}`).join(' ← ');
      out('文件請求', e.request.url, '來源', e.initiator && e.initiator.type, st);
    });
  } catch (e) { out('CDP 無法使用', e.message); }
  await page.addInitScript(() => {
    addEventListener('beforeunload', () => console.log('[nav] beforeunload ' + location.href + ' ' + (new Error().stack || '').split('\n').slice(1, 6).join(' | ')));
    addEventListener('hashchange', e => console.log('[nav] hashchange ' + e.newURL));
    addEventListener('pagehide', e => console.log('[nav] pagehide persisted=' + e.persisted + ' ' + location.href));
  });
}
// 12/21：CI 偶發「Execution context was destroyed」都發生在 page.evaluate 裡改 S.stack 再 render 的時候：
// 畫面進第二層時 tb80.js 會 history.pushState（手機返回鍵），CI 的瀏覽器偶爾把這次同頁換址當成換頁，正在等的 evaluate 就斷掉。
// act()：把動作排進頁面自己的計時器裡跑（evaluate 立刻回來），再等頁面標記「做完了」，中途換址也不會讓測試斷掉；動作出錯仍會進 pageerror。
async function act(page, fn, arg) {
  await page.evaluate(([src, a]) => { window.__jjjAct = 0; setTimeout(async () => { try { await (0, eval)('(' + src + ')')(a); } finally { window.__jjjAct = 1; } }, 0); }, [fn.toString(), arg]);
  await expect.poll(() => page.evaluate(() => window.__jjjAct).catch(() => 0), { timeout: 15_000 }).toBe(1);
}
module.exports = { fresh, expect, tapDemo, clockIn, seedDiff, navWatch, act, lazyWait };
