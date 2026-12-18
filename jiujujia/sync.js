// 揪居家｜Demo 整份快照同步（使用者 2026-12-18 選 A；介面見 /mnt/project-files/backend/Demo轉接層_介面_v1.md）
// 每位訪客一份雲端副本（sandbox）。瀏覽器內的資料庫（backend.js＋sql.js，存在 localStorage jjj_web_db_v7）照舊運作；
// 這支只做三件事：寫入後背景上傳整份快照、別台裝置改了就拉新版、兩台同時改時在新版上重播本機的寫入。
// 套用新版靠現有的 storage 事件：backend.js 會換掉資料庫，phase.js、v5.js 等 7 個監聽點自動重畫，畫面不用改。
// 實用版（?mode=live）與 ?nosync=1 不啟用。載入順序：放在所有 store*.js 之後。
(function () {
  const DBK = 'jjj_web_db_v7', SIDK = 'jjj_web_sid_v7', CK = 'jjj_sbx';
  const CFG0 = window.JJJSYNC_CFG || {};
  // 自動化測試（navigator.webdriver）預設不連雲端，免得每次測試都建 sandbox；測試要驗同步時設 JJJSYNC_CFG.force
  const OFF = window.JJJ_LIVE || /(^|[?&])nosync=1(&|$)/.test(location.search.slice(1)) || !window.JJJWEB || (navigator.webdriver && !CFG0.force);
  const CFG = Object.assign({
    url: 'https://mmownoqzrhvgguxpukgl.supabase.co',
    key: 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_',
    debounce: 800, poll: 30000, max: 4194304, realtime: true
  }, CFG0);

  const SP = Storage.prototype, g0 = SP.getItem, s0 = SP.setItem;
  const api = { status: OFF ? 'off' : 'init', ver: 0, pairCreate, pairJoin, reset, flush: () => push(true), pull: () => pull(true) };
  window.JJJSYNC = api;
  if (OFF) return;

  let C = load(), applying = false, last = null, timer = null, busy = null, queue = [], chan = null;
  function load() { try { return JSON.parse(g0.call(localStorage, CK) || 'null'); } catch (e) { return null; } }
  function save() { s0.call(localStorage, CK, JSON.stringify(C)); }
  function set(st, note) {
    const v = C ? C.ver : 0; if (api.status === st && api.ver === v && !note) return; api.status = st; api.ver = v;
    if (note) api.last = note;
    dispatchEvent(new CustomEvent('jjj:sync', { detail: { status: st, ver: v, note: note || null } }));
    // 前端串（S112 示意）用的事件：state＝ok 已同步｜ing 同步中｜ng 沒同步；who／dev／what＝最近一次是誰在哪台改了什麼（what 是 /api 路徑，畫面自己對照成文字）
    const state = st === 'synced' ? 'ok' : (st === 'pushing' || st === 'init') ? 'ing' : 'ng';
    const n = note || api.last || {};
    dispatchEvent(new CustomEvent('jjj-sync', { detail: { state, status: st, ver: v, who: n.who || '', dev: n.dev || '', what: n.what || [], mine: !!n.mine } }));
  }
  // 誰改的：向 Demo 資料庫問目前登入者（/api/me），App、門市、師傅、總部頁都拿得到；問不到才用 App 畫面上的登入資訊
  async function me() {
    try { const S = window.JJJSTORE; const u = S && S.me && await S.me(); if (u && u.name) return u.name; } catch (e) {}
    try { const m = window.JJJAPP && window.JJJAPP.S && window.JJJAPP.S.me; return (m && m.name) || ''; } catch (e) { return ''; }
  }

  // ---------- 雲端 rpc ----------
  async function rpc(fn, args) {
    const r = await fetch0(CFG.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Profile': 'jjj', 'Content-Type': 'application/json' },
      body: JSON.stringify(args)
    });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) {}
    if (!r.ok) { const m = (j && (j.message || j.error)) || t || String(r.status); const e = new Error(m); e.code = /auth|too_big|rate|code/.exec(m) ? RegExp.lastMatch : 'http'; throw e; }
    return j;
  }

  // ---------- 壓縮：資料庫 base64 → gzip → base64 ----------
  const b2u = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  const u2b = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  async function pipe(u, T) { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T('gzip'))).arrayBuffer()); }
  async function pack(db64) { return typeof CompressionStream === 'function' ? 'z:' + u2b(await pipe(b2u(db64), CompressionStream)) : 'b:' + db64; }
  async function unpack(s) { return s.startsWith('z:') ? u2b(await pipe(b2u(s.slice(2)), DecompressionStream)) : s.startsWith('b:') ? s.slice(2) : s; }

  // ---------- 套用雲端版本：寫回 localStorage，並發 storage 事件讓 backend.js 換資料庫、各頁重畫 ----------
  async function apply(snap, ver, note) {
    const db64 = await unpack(snap);
    applying = true;
    try {
      s0.call(localStorage, DBK, db64); last = db64;
      dispatchEvent(new StorageEvent('storage', { key: DBK, newValue: db64, storageArea: localStorage }));
    } finally { applying = false; }
    C.ver = ver; save();
    if (note) set(api.status, note);
  }

  // ---------- 重播：兩台同時改時，把本機這段時間的寫入在新版上再做一次 ----------
  async function replay(items) {
    applying = true;
    try { await replay1(items); } finally { applying = false; }
    if (items.length) schedule();
  }
  async function replay1(items) {
    for (const it of items) {
      try {
        if (it.t === 'ls') localStorage.setItem(it.k, it.v);
        else await fetchApp(it.u, { method: it.m, headers: it.h, body: it.b });
      } catch (e) {}
    }
  }

  // ---------- 上傳 ----------
  function schedule() { if (C && !C.dirty) { C.dirty = 1; save(); } clearTimeout(timer); timer = setTimeout(() => push(), CFG.debounce); }
  function push(force) {
    if (busy) { busy.then(() => (queue.length || force) && schedule()); return busy; }
    busy = (async () => {
      if (!C) return;
      const db64 = g0.call(localStorage, DBK); if (!db64) return;
      if (db64 === last && !queue.length) { if (C.dirty) { C.dirty = 0; save(); } set('synced'); return; }   // 內容沒變（例如套用別台版本後各頁重存）就不傳，避免兩台互相觸發
      const sent = queue.length; set('pushing');
      try {
        const snap = await pack(db64);
        if (snap.length > CFG.max) { set('too_big'); return; }
        const what = [...new Set(queue.slice(0, sent).map(x => x.t === 'api' ? x.m + ' ' + String(x.u).replace(/^https?:\/\/[^/]+/, '').replace(/\?.*$/, '') : 'SET ' + x.k))].slice(-5);
        const note = { who: await me(), dev: label(), what };
        const r = await rpc('demo_snapshot_put', { p_sandbox: C.sid, p_device: C.did, p_secret: C.sec, p_base_ver: C.ver, p_snapshot: snap, p_note: note });
        if (r && r.ok) { C.ver = r.ver; last = db64; C.dirty = queue.length > sent ? 1 : 0; save(); queue.splice(0, sent); set(queue.length ? 'pushing' : 'synced', Object.assign({ mine: true }, note)); if (queue.length) schedule(); return; }
        // 衝突：別台先改了 → 換成新版，再把本機還沒上傳的寫入重播一次，然後再傳
        const mine = queue.splice(0);
        await apply(r.snapshot, r.ver, r.note);
        await replay(mine);
        queue.push(...mine.filter(x => !queue.includes(x)));
        schedule();
      } catch (e) { fail(e); }
    })().finally(() => { busy = null; });
    return busy;
  }

  // ---------- 拉新版 ----------
  async function pull() {
    if (!C || busy) return;
    if (queue.length || C.dirty) return push();   // 本機有未上傳的改動（含上次關頁前沒傳完）：走上傳，衝突時自動合併
    try {
      const r = await rpc('demo_snapshot_get', { p_sandbox: C.sid, p_device: C.did, p_secret: C.sec, p_have_ver: C.ver });
      if (r && r.snapshot && r.ver !== C.ver && !queue.length) await apply(r.snapshot, r.ver, r.note);
      else if (last === null) last = g0.call(localStorage, DBK);
      set('synced');
    } catch (e) { fail(e); }
  }

  function fail(e) {
    if (e && e.code === 'auth') { C = null; g0 && localStorage.removeItem(CK); boot(); return; }
    set(navigator.onLine === false || (e && e.name === 'TypeError') ? 'offline' : 'error');
  }

  // ---------- 配對：把同一份資料接到另一台裝置 ----------
  async function pairCreate() { if (!C) await boot(); return rpc('demo_pair_create', { p_sandbox: C.sid, p_device: C.did, p_secret: C.sec }); }
  async function pairJoin(code) {
    const r = await rpc('demo_pair_join', { p_code: String(code || '').replace(/\D/g, ''), p_label: label() });
    if (r && r.error) { const e = new Error(r.error); e.code = r.error; throw e; }   // 碼錯回 200＋{error:'code'}（資料庫串：失敗紀錄不能被 rollback，才擋得了猜碼）
    C = { sid: r.sandbox_id, did: r.device_id, sec: r.secret, ver: 0 }; save(); queue = [];
    const g = await rpc('demo_snapshot_get', { p_sandbox: C.sid, p_device: C.did, p_secret: C.sec, p_have_ver: 0 });
    await apply(g.snapshot, g.ver); listen(); set('synced');
    return { ver: g.ver };
  }
  function reset() { C = null; localStorage.removeItem(CK); queue = []; set('init'); }
  const label = () => (/Mobi|Android|iPhone/.test(navigator.userAgent) ? '手機' : '電腦') + '｜' + new Date().toISOString().slice(0, 10);

  // ---------- Realtime：只訂自己 sandbox 的公開頻道，訊息只有版本號 ----------
  function listen() {
    if (!CFG.realtime || !C) return;
    const go = () => {
      try {
        const sb = window.__jjjSyncSB || (window.__jjjSyncSB = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false } }));
        if (chan) sb.removeChannel(chan);
        chan = sb.channel('demo:' + C.sid).on('broadcast', { event: 'snap' }, m => { const p = m && m.payload || {}; if (p.by !== C.did && p.ver > C.ver) pull(); }).subscribe();
      } catch (e) {}
    };
    if (window.supabase) return go();
    const s = document.createElement('script'); s.src = 'vendor/supabase-2.119.2.js'; s.onload = go; document.head.appendChild(s);
  }

  // ---------- 攔截：資料庫被寫入 → 排程上傳；記下寫入請求供衝突時重播 ----------
  SP.setItem = function (k, v) {
    s0.call(this, k, v);
    if (this !== localStorage || applying) return;
    if (k === DBK) { if (C) schedule(); }
    else if (/^jjj_/.test(k) && k !== SIDK && k !== CK && C) queue.push({ t: 'ls', k, v: String(v) });
  };
  const fetch0 = window.fetch.bind(window);           // 這支載入前的 fetch：含 backend.js 與各 store*.js 的路由
  const fetchApp = fetch0;
  window.fetch = async function (input, init) {
    const u = typeof input === 'string' ? input : input && input.url;
    const m = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    const res = await fetch0(input, init);
    if (C && !applying && m !== 'GET' && /\/(api|demo)\//.test(u || '') && u.indexOf(CFG.url) !== 0 && res.ok)
      queue.push({ t: 'api', u, m, h: init && init.headers, b: init && typeof init.body === 'string' ? init.body : undefined });
    return res;
  };

  // ---------- 開始 ----------
  async function boot() {
    try {
      await window.JJJWEB.start();
      if (!C) {
        // 第一次：拿瀏覽器裡現有的資料庫當第一份快照（不重新 seed）
        const db64 = g0.call(localStorage, DBK); if (!db64) return set('error');
        const snap = await pack(db64);
        if (snap.length > CFG.max) return set('too_big');
        const r = await rpc('demo_sandbox_create', { p_snapshot: snap, p_label: label() });
        C = { sid: r.sandbox_id, did: r.device_id, sec: r.secret, ver: r.ver }; last = db64; save(); set('synced');
      } else await pull();
      listen();
    } catch (e) { fail(e); }
  }
  addEventListener('online', () => (queue.length ? push() : pull()));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
  setInterval(() => { if (document.visibilityState !== 'hidden') pull(); }, CFG.poll);
  boot();
})();
