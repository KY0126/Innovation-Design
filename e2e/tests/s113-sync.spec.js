// S113 Demo 整份快照同步（sync.js）：兩台裝置（兩個瀏覽器）經雲端 sandbox 互相看到更新
// 雲端 rpc 用 page.route 模擬（介面同 /mnt/project-files/backend/Demo轉接層_介面_v1.md），不連真的 Supabase。
const { test } = require('playwright/test');
const { expect } = require('./helpers');

const RPC = /\/rest\/v1\/rpc\/(demo_[a-z_]+)$/;
function cloud() {
  const S = { boxes: {}, devs: {}, codes: {}, calls: [] };
  const uid = () => Math.random().toString(16).slice(2) + Date.now().toString(16);
  const auth = a => { const d = S.devs[a.p_device]; if (!d || d.sid !== a.p_sandbox || d.sec !== a.p_secret) throw 'auth'; return S.boxes[a.p_sandbox]; };
  const fn = {
    demo_sandbox_create(a) { const sid = uid(), did = uid(), sec = uid(); S.boxes[sid] = { ver: 1, snap: a.p_snapshot }; S.devs[did] = { sid, sec }; return { sandbox_id: sid, device_id: did, secret: sec, ver: 1 }; },
    demo_snapshot_put(a) { const b = auth(a); if (b.ver !== a.p_base_ver) return { ok: false, ver: b.ver, snapshot: b.snap, note: b.note || null }; /* 同雲端 v1.1：衝突回傳也帶 note */ b.ver++; b.snap = a.p_snapshot; b.note = a.p_note; return { ok: true, ver: b.ver }; },
    demo_snapshot_get(a) { const b = auth(a); return { ver: b.ver, snapshot: b.ver === a.p_have_ver ? null : b.snap, note: b.note || null }; },
    demo_pair_create(a) { auth(a); const code = String(100000 + Math.floor(Math.random() * 900000)); S.codes[code] = a.p_sandbox; return { code, expires_at: '' }; },
    demo_pair_join(a) { const sid = S.codes[a.p_code]; if (!sid) return { error: 'code' }; delete S.codes[a.p_code]; const did = uid(), sec = uid(); S.devs[did] = { sid, sec }; return { sandbox_id: sid, device_id: did, secret: sec, ver: S.boxes[sid].ver }; },
  };
  S.route = async route => {
    const name = RPC.exec(route.request().url())[1]; S.calls.push(name);
    try { await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fn[name](JSON.parse(route.request().postData() || '{}'))) }); }
    catch (e) { await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: String(e) }) }); }
  };
  return S;
}

async function device(browser, S, path = '/jiujujia/app.html') {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => { window.JJJSYNC_CFG = { force: true, realtime: false, poll: 400, debounce: 150 }; try { localStorage.setItem('jjj_g_off', '1'); } catch (e) {} });
  await ctx.route(RPC, S.route);
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.dismiss());
  await page.goto(path);
  await page.waitForFunction(() => window.JJJSYNC && window.JJJSYNC.status === 'synced', null, { timeout: 20000 });
  return { ctx, page, errs };
}
const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
const diff = (page, text) => page.evaluate(async ([t, H]) => {
  await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'tech@example.com', password: 'demo1234' }) });
  const o = await (await fetch('/api/tech/orders', { headers: H })).json();
  const id = (o.orders || []).find(x => x.status !== '已完成').id;
  const r = await fetch(`/api/tech/orders/${id}/diffs`, { method: 'POST', headers: H, body: JSON.stringify({ pkg: 'A', level: '暫停', text: t, photo: false }) });
  if (!r.ok) throw new Error('回報差異失敗 ' + r.status);
}, [text, H]);
const has = (page, text) => page.evaluate(t => !!globalThis.__DBW.prepare("SELECT 1 AS x FROM site_diffs WHERE text = ?").get(t), text);

test('第一次開 Demo 用本機資料建 sandbox；配對碼加入另一台；一台寫入、另一台自動看到', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  const S = cloud();
  const A = await device(browser, S);
  expect(S.calls[0]).toBe('demo_sandbox_create');
  const B = await device(browser, S);
  const { code } = await A.page.evaluate(() => window.JJJSYNC.pairCreate());
  await B.page.evaluate(c => window.JJJSYNC.pairJoin(c), code);
  expect(await B.page.evaluate(() => window.JJJSYNC.ver)).toBe(await A.page.evaluate(() => window.JJJSYNC.ver));

  await B.page.evaluate(() => { window.__ev = []; addEventListener('jjj-sync', e => window.__ev.push(e.detail)); });
  await diff(A.page, '同步測試：A 寫入');
  await expect.poll(() => has(B.page, '同步測試：A 寫入'), { timeout: 10000 }).toBe(true);
  // B 收到「誰改了什麼」：A 的裝置、寫入的 /api 路徑
  // S127：字型不擋畫面後 B 台開得更快，套用 A 的版本後可能還有一次上傳中（ing）；等最後一筆變成同步完成（ok）再檢查
  await expect.poll(() => B.page.evaluate(() => { const e = window.__ev.filter(d => d.what.length && !d.mine).pop(); return e && e.state; }), { timeout: 10000 }).toBe('ok');
  const ev = await B.page.evaluate(() => window.__ev.filter(d => d.what.length && !d.mine).pop());
  expect(ev.state).toBe('ok'); expect(ev.dev).toMatch(/電腦/); expect(ev.who).not.toBe('');   // 用 /api/auth/login 登入（不經 App 畫面）也要有名字 expect(ev.what.join()).toMatch(/POST \/api\/tech\/orders\/\d+\/diffs/);
  expect(await B.page.evaluate(() => window.JJJSYNC.pairJoin('000000').then(() => 'ok', e => e.code))).toBe('code');
  expect(A.errs.concat(B.errs)).toEqual([]);
  await A.ctx.close(); await B.ctx.close();
});

test('兩台同時寫入：衝突時在新版上重播，兩筆都留下、版本一致', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  const S = cloud();
  const A = await device(browser, S), B = await device(browser, S);
  const { code } = await A.page.evaluate(() => window.JJJSYNC.pairCreate());
  await B.page.evaluate(c => window.JJJSYNC.pairJoin(c), code);
  await Promise.all([diff(A.page, '衝突測試 A'), diff(B.page, '衝突測試 B')]);
  for (const d of [A, B]) for (const t of ['衝突測試 A', '衝突測試 B'])
    await expect.poll(() => has(d.page, t), { timeout: 15000 }).toBe(true);
  await expect.poll(async () => (await A.page.evaluate(() => window.JJJSYNC.ver)) === (await B.page.evaluate(() => window.JJJSYNC.ver)), { timeout: 10000 }).toBe(true);
  await A.ctx.close(); await B.ctx.close();
});

test('後台設定（admin_docs）：A 台改了，B 台看得到；瀏覽器不再留這些 key', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  const S = cloud();
  const A = await device(browser, S, '/jiujujia/admin.html'), B = await device(browser, S, '/jiujujia/admin.html');
  const { code } = await A.page.evaluate(() => window.JJJSYNC.pairCreate());
  await B.page.evaluate(c => window.JJJSYNC.pairJoin(c), code);
  const v = JSON.stringify({ s113: Date.now() });
  await A.page.evaluate(v => { localStorage.setItem('jjj_fx', v); localStorage.setItem('jjj_pm', v); }, v);
  for (const k of ['jjj_fx', 'jjj_pm'])
    await expect.poll(() => B.page.evaluate(k => localStorage.getItem(k), k), { timeout: 10000 }).toBe(v);
  // 值存在資料庫的 admin_docs，不在瀏覽器 localStorage 本身
  expect(await A.page.evaluate(() => Object.keys(localStorage).filter(k => ['jjj_fx', 'jjj_pm'].includes(k)))).toEqual([]);
  expect(await B.page.evaluate(() => globalThis.__DBW.prepare("SELECT count(*) AS n FROM admin_docs WHERE k IN ('jjj_fx','jjj_pm')").get().n)).toBe(2);
  expect(A.errs.concat(B.errs)).toEqual([]);
  await A.ctx.close(); await B.ctx.close();
});

test('一般自動化測試預設不連雲端（不建 sandbox）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  let hit = 0; await page.route(RPC, r => { hit++; r.abort(); });
  await page.goto('/jiujujia/app.html'); await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.JJJSYNC.status)).toBe('off');
  expect(hit).toBe(0);
});
