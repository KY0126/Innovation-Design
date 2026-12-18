// S111 × S113：home_dims 在瀏覽器資料庫裡，跟著整份快照同步。A 台存尺寸，B 台 GET /api/home/dims 看得到。
// 雲端 rpc 用 page.route 模擬（同 s113-sync.spec.js），不連真的 Supabase。
const { test } = require('playwright/test');
const { expect } = require('./helpers');

const RPC = /\/rest\/v1\/rpc\/(demo_[a-z_]+)$/;
function cloud() {
  const S = { boxes: {}, devs: {}, codes: {} };
  const uid = () => Math.random().toString(16).slice(2) + Date.now().toString(16);
  const auth = a => { const d = S.devs[a.p_device]; if (!d || d.sid !== a.p_sandbox || d.sec !== a.p_secret) throw 'auth'; return S.boxes[a.p_sandbox]; };
  const fn = {
    demo_sandbox_create(a) { const sid = uid(), did = uid(), sec = uid(); S.boxes[sid] = { ver: 1, snap: a.p_snapshot }; S.devs[did] = { sid, sec }; return { sandbox_id: sid, device_id: did, secret: sec, ver: 1 }; },
    demo_snapshot_put(a) { const b = auth(a); if (b.ver !== a.p_base_ver) return { ok: false, ver: b.ver, snapshot: b.snap }; b.ver++; b.snap = a.p_snapshot; return { ok: true, ver: b.ver }; },
    demo_snapshot_get(a) { const b = auth(a); return { ver: b.ver, snapshot: b.ver === a.p_have_ver ? null : b.snap, note: null }; },
    demo_pair_create(a) { auth(a); const code = String(100000 + Math.floor(Math.random() * 900000)); S.codes[code] = a.p_sandbox; return { code, expires_at: '' }; },
    demo_pair_join(a) { const sid = S.codes[a.p_code]; if (!sid) return { error: 'code' }; delete S.codes[a.p_code]; const did = uid(), sec = uid(); S.devs[did] = { sid, sec }; return { sandbox_id: sid, device_id: did, secret: sec, ver: S.boxes[sid].ver }; },
  };
  S.route = async route => {
    const name = RPC.exec(route.request().url())[1];
    try { await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fn[name](JSON.parse(route.request().postData() || '{}'))) }); }
    catch (e) { await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: String(e) }) }); }
  };
  return S;
}
async function device(browser, S) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => { window.JJJSYNC_CFG = { force: true, realtime: false, poll: 400, debounce: 150 }; try { localStorage.setItem('jjj_g_off', '1'); } catch (e) {} });
  await ctx.route(RPC, S.route);
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.dismiss());
  await page.goto('/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJSYNC && window.JJJSYNC.status === 'synced', null, { timeout: 20000 });
  return { ctx, page, errs };
}
const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
const hidOf = page => page.evaluate(() => globalThis.__DBW.prepare("SELECT h.id AS id FROM households h JOIN users u ON u.id = h.owner_id WHERE u.email = 'chen@example.com' ORDER BY h.id LIMIT 1").get().id);
const login = (page, email) => page.evaluate(async ([e, H]) => { const r = await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: e, password: 'demo1234' }) }); if (!r.ok) throw new Error('login ' + r.status); }, [email, H]);
const getDim = (page, hid, key) => page.evaluate(async ([hid, key]) => { const d = (await (await fetch('/api/home/dims/' + hid)).json()).dims || []; return d.find(x => x.key === key) || null; }, [hid, key]);

test('家的尺寸跟著快照同步：A 台存 AR 量的走道寬，B 台查得到同一筆', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  const S = cloud();
  const A = await device(browser, S), B = await device(browser, S);
  const { code } = await A.page.evaluate(() => window.JJJSYNC.pairCreate());
  await B.page.evaluate(c => window.JJJSYNC.pairJoin(c), code);
  await login(A.page, 'chen@example.com'); await login(B.page, 'chen@example.com');
  const hid = await hidOf(A.page);
  const st = await A.page.evaluate(async ([hid, H]) => (await fetch('/api/home/dims/' + hid, { method: 'POST', headers: H, body: JSON.stringify({ items: [{ key: 'corridor_cm', value: 87, src: 'ar' }] }) })).status, [hid, H]);
  expect(st).toBe(200);
  await expect.poll(async () => { const d = await getDim(B.page, hid, 'corridor_cm'); return d && d.value + '|' + d.src; }, { timeout: 10000 }).toBe('87|ar');
  expect(A.errs.concat(B.errs)).toEqual([]);
  await A.ctx.close(); await B.ctx.close();
});
