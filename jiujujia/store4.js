// 揪居家｜全端串接層（stage2-fullstack，2026/12/04 使用者「照這個順序」）
// 問題：11/30 之後的新功能（預約 5 步、報修、修繕工坊打卡、同意紀錄、升級報價、長輩地址、格局公版、購物車、揪心願提案表單）
//       只存在消費者自己的瀏覽器，門市店員、師傅、門市主管、總部都看不到。
// 做法（改動最小）：這幾個 key 的讀寫改存進同一個資料庫（sql.js 模擬後端）的 household_docs，依「目前登入者的家庭」分開存；
//       頁面程式照舊用 localStorage.getItem／setItem，不用逐支改寫。店員、師傅、主管、總部透過 /api/svc/…、/api/admin/… 讀寫同一份資料。
// 身分：家庭（陳小姐）＝自己的家；長輩本人（林媽媽）＝綁定的家；店員、師傅、總部＝最近操作的家庭（示範在同一台電腦切換各角色）。
// 載入順序：store3.js 之後。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR, parse } = S;
  const W = () => globalThis.__DBW;

  // ---------- 要搬進資料庫的 key（業務資料；介面偏好、導覽進度不搬） ----------
  const BIZ = ['jjj_rb', 'jjj_rw', 'jjj_consent', 'jjj_up', 'jjj_elder_saved', 'jjj_home0', 'jjj_tpl', 'jjj_ecart', 'jjj_es_home', 'jjj_stamp', 'jjj_pub_forms', 'jjj_corp_forms', 'jjj_pub_sup'];
  const SQL = `CREATE TABLE IF NOT EXISTS household_docs (
  household_id INTEGER NOT NULL, k TEXT NOT NULL, data TEXT NOT NULL,
  updated_by INTEGER, updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  PRIMARY KEY (household_id, k)
);
CREATE TABLE IF NOT EXISTS elder_links (user_id INTEGER PRIMARY KEY, household_id INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS approvals (
  id INTEGER PRIMARY KEY, household_id INTEGER, order_id TEXT, kind TEXT, amount INTEGER, note TEXT, status TEXT NOT NULL DEFAULT '待主管核准',
  requested_by INTEGER, decided_by INTEGER, decide_note TEXT, at TEXT NOT NULL DEFAULT (datetime('now','localtime')), decided_at TEXT
);
CREATE TABLE IF NOT EXISTS care_followups (id INTEGER PRIMARY KEY, household_id INTEGER, device_id INTEGER, action TEXT, by_id INTEGER, at TEXT NOT NULL DEFAULT (datetime('now','localtime')));
CREATE TABLE IF NOT EXISTS svc_events (
  id INTEGER PRIMARY KEY, household_id INTEGER, order_id TEXT, actor_id INTEGER, role TEXT, action TEXT, note TEXT,
  at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);`;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const has = t => { try { return !!W().prepare("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name=?").get(t); } catch (e) { return false; } };
  function ensureT() { if (!W()) return false; if (!has('household_docs')) { W().exec(SQL); seed(); } else if (!has('approvals')) W().exec(SQL); return true; }

  // 示範帳號：長輩本人（林媽媽，綁定陳小姐的家）、門市主管（林店長，只看高雄民族店）
  function seed() {
    const pw = (one("SELECT pw_hash FROM users WHERE email='advisor@example.com'") || {}).pw_hash; if (!pw) return;
    run("INSERT OR IGNORE INTO users(email,name,role,store,pw_hash) VALUES('elder@example.com','林媽媽','family',NULL,?)", [pw]);
    run("INSERT OR IGNORE INTO users(email,name,role,store,pw_hash) VALUES('store.mgr@example.com','林店長','hq','Digital City 高雄民族店',?)", [pw]);
    const el = one("SELECT id FROM users WHERE email='elder@example.com'"), ch = one("SELECT h.id FROM households h JOIN users u ON u.id=h.owner_id WHERE u.email='chen@example.com' ORDER BY h.id LIMIT 1");
    if (el && ch) run('INSERT OR IGNORE INTO elder_links(user_id,household_id) VALUES(?,?)', [el.id, ch.id]);
  }

  // ---------- 目前登入者 ----------
  let CUR = null; // { id, role, store, email }
  const setUser = u => { CUR = u && u.id ? { id: u.id, role: u.role, store: u.store || null, email: u.email || '' } : null; };
  const isElder = u => !!(u && u.role === 'family' && one('SELECT household_id AS h FROM elder_links WHERE user_id=?', [u.id]));
  const isMgr = u => !!(u && u.role === 'hq' && u.store);
  function hidOf(u) {
    if (!u || !ensureT()) return null;
    if (u.role === 'family') {
      const e = one('SELECT household_id AS h FROM elder_links WHERE user_id=?', [u.id]); if (e) return e.h;
      const h = one('SELECT id FROM households WHERE owner_id=? ORDER BY id LIMIT 1', [u.id]); return h ? h.id : null;
    }
    const f = one("SELECT value FROM config WHERE key='doc_focus'"); if (f) return +f.value;
    const h = one('SELECT id FROM households ORDER BY id LIMIT 1'); return h ? h.id : null;
  }
  const hid = () => { try { return hidOf(CUR); } catch (e) { return null; } };

  // ---------- 文件讀寫（同步；頁面照舊用 localStorage） ----------
  const SP = Storage.prototype, g0 = SP.getItem, s0 = SP.setItem, r0 = SP.removeItem;
  const raw = { get: k => g0.call(localStorage, k), set: (k, v) => s0.call(localStorage, k, v), del: k => r0.call(localStorage, k) };
  function docGet(h, k) { const r = one('SELECT data FROM household_docs WHERE household_id=? AND k=?', [h, k]); return r ? r.data : null; }
  function docSet(h, k, v, by) {
    run("INSERT INTO household_docs(household_id,k,data,updated_by,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(household_id,k) DO UPDATE SET data=excluded.data,updated_by=excluded.updated_by,updated_at=excluded.updated_at", [h, k, String(v), by || null, now()]);
  }
  function focus(h) { run("INSERT INTO config(key,value,updated_at) VALUES('doc_focus',?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at", [String(h)]); }
  // 登入前（訪客）存在瀏覽器的值，登入後搬進這個家
  function adopt(h, k) { const v = raw.get(k); if (v == null) return; docSet(h, k, v, CUR && CUR.id); raw.del(k); persist(); }
  SP.getItem = function (k) {
    if (this === localStorage && BIZ.includes(k)) { const h = hid(); if (h != null) { adopt(h, k); return docGet(h, k); } }
    return g0.call(this, k);
  };
  SP.setItem = function (k, v) {
    if (this === localStorage && BIZ.includes(k)) { const h = hid(); if (h != null) { docSet(h, k, v, CUR && CUR.id); if (CUR && CUR.role === 'family') focus(h); persist(); return; } }
    return s0.call(this, k, v);
  };
  SP.removeItem = function (k) {
    if (this === localStorage && BIZ.includes(k)) { const h = hid(); if (h != null) { run('DELETE FROM household_docs WHERE household_id=? AND k=?', [h, k]); persist(); } }
    return r0.call(this, k);
  };

  // ---------- 記住登入者（登入、登出、/me 的回應） ----------
  const f0 = window.fetch;
  window.fetch = async (u, o = {}) => {
    const url = typeof u === 'string' ? u : (u && u.url) || '';
    const r = await f0(u, o);
    if (/\/api\/(me|auth\/login|auth\/logout|auth\/register)(\?|$)/.test(url)) {
      try {
        if (/logout/.test(url)) setUser(null);
        else { const d = await r.clone().json(); if (d && d.user) setUser(d.user); else if (/\/me/.test(url)) setUser(null); }
        await S.start(); ensureT();
      } catch (e) { }
    }
    return r;
  };

  // ---------- 服務單（預約 5 步、報修、保養、修繕、問門市）共用規則 ----------
  const FLAT_STD = ['預約確認', '到府前準備', '師傅出發', '到場報到', '身分核對', '施工進行', '現場追加確認', '完工驗收', '完工付款', '建檔保固'];
  const FLAT_FIX = ['報修受理', '維修報價確認', '師傅出發', '到場報到', '維修進行', '完工付款', '建檔保固'];
  const OLDLEN = { svc: 7, fix: 4, ac: 5 };
  const flat = o => o.kind === 'fix' ? FLAT_FIX : FLAT_STD;
  function pos(o) { // 與 svc4.js 的 pos() 相同算法
    const N = flat(o).length; let d = 0;
    if (o.p == null) { if (o.done) d = N; else if (o.kind === 'fix') d = Math.min(1, o.st || 0); else d = Math.round((o.st || 0) / ((OLDLEN[o.kind] || 7) - 1) * (N - 1)); }
    return Math.min(N, Math.max(d, o.s4 || 0, o.p || 0));
  }
  const TYN = { fix: '家電維修', care: '保養清洗', ins: '修繕安裝' };
  function status(o) {
    if (o.cancel) return '已取消';
    if (o.pending) return '待主管核准';
    if (o.track) return o.track[Math.min(o.tk | 0, o.track.length - 1)]; // 12/08 S40 售後示範單：自己的進度（例：已受理／送修／維修中／已完成）
    if (o.kind === 'ask') return o.reply ? '店員已回覆' : '待店員回覆';
    const p = pos(o), F = flat(o); if (p >= F.length) return '已完工';
    if (p === 0) return o.kind === 'fix' ? '待受理' : '待門市確認';
    return F[p];
  }
  function cards() {
    return all("SELECT d.household_id AS hid, d.data, h.elder_name, h.store, h.address, u.name AS owner FROM household_docs d JOIN households h ON h.id=d.household_id LEFT JOIN users u ON u.id=h.owner_id WHERE d.k='jjj_rb'");
  }
  function list(scope) {
    const out = [];
    for (const r of cards()) {
      if (scope && scope.store && r.store !== scope.store) continue;
      const D = parse(r.data) || {}, el = parse(docGet(r.hid, 'jjj_elder_saved') || 'null');
      for (const o of D.orders || []) {
        const p = pos(o), F = flat(o);
        out.push({ hid: r.hid, household: (el && el.name ? el.name : r.elder_name) + '家', elder: el && el.name ? el.name : r.elder_name, owner: r.owner, store: r.store,
          address: (el && el.addr) || r.address || '', id: o.id, no: o.no || '', kind: o.kind, ty: o.ty || (o.kind === 'fix' ? 'fix' : o.kind === 'ac' ? 'care' : 'ins'), type: o.kind === 'ask' ? '問門市' : TYN[o.ty] || '服務',
          title: o.title || o.q || '', topic: o.topic || '', date: o.date || '', created: o.created || '', reply: o.reply || null, replyText: o.replyText || '', replyBy: o.replyBy || '', desc: o.desc || '', prod: o.prod || '', tech: o.tech || null, techId: o.techId || null, pref: o.pref || 'any',
          step: o.kind === 'ask' ? null : Math.min(p, F.length), steps: o.kind === 'ask' ? null : F.length, now: o.kind === 'ask' ? null : (F[p] || '全部完成'), status: status(o), done: !!o.cancel || (o.kind !== 'ask' && p >= F.length), pending: o.pending || null, discount: o.discount || null, canceled: !!o.cancel, track: o.track || null, note: o.desc || '', warranty: o.warranty || '', from: o.from || null });
      }
    }
    return out.sort((a, b) => String(b.id).localeCompare(String(a.id)));
  }
  function patch(h, id, fn) {
    const D = parse(docGet(h, 'jjj_rb') || '{}') || {}; const o = (D.orders || []).find(x => x.id === id); if (!o) return null;
    fn(o); docSet(h, 'jjj_rb', JSON.stringify(D)); return o;
  }
  const log = (h, id, u, a, note) => run('INSERT INTO svc_events(household_id,order_id,actor_id,role,action,note,at) VALUES(?,?,?,?,?,?,?)', [h, id, u ? u.id : null, u ? (isMgr(u) ? 'manager' : u.role) : null, a, note || null, now()]);
  const notify = (h, title, body) => { try { run('INSERT INTO notifications(household_id,audience,channel,kind,title,body,link,created_at) VALUES(?,?,?,?,?,?,?,?)', [h, 'owner', 'App', 'svc', title, body || '', 'mysvc', now()]); } catch (e) { } };
  const scopeOf = u => u.role === 'hq' && !u.store ? null : { store: u.store };
  const canSee = (u, h) => { const s = scopeOf(u); if (!s) return true; const r = one('SELECT store FROM households WHERE id=?', [h]); return !!r && r.store === s.store; };
  // 12/08 S43：每案服務貢獻（示範估算，試點後以實測取代）。到府安裝以半天計（每位師傅 4 小時，含出勤）
  const FIN_DEMO = { labor: 450, margin: 20, stop: 1000 }, FIN_HALF = 4;
  const FIN_SCN = { c: { lab: 1, dev: 0.8, store: 600, care: 50 }, o: { lab: 2 / 3, dev: 0.6, store: 450, care: 30 } };
  function finInstalls(u) {
    return all("SELECT b.id, b.code, b.household_id AS hid, b.slot_start, b.completed_at, h.elder_name || '家' AS household FROM bookings b JOIN households h ON h.id=b.household_id WHERE b.kind='到府安裝' AND b.status='已完成' ORDER BY b.id").filter(b => canSee(u, b.hid)).map(b => {
      const q = one('SELECT total FROM quotes WHERE household_id=? ORDER BY ver DESC LIMIT 1', [b.hid]) || {}, p = one("SELECT monthly FROM plans WHERE household_id=? ORDER BY id DESC LIMIT 1", [b.hid]) || {};
      const techs = (one('SELECT COUNT(DISTINCT COALESCE(assignee_id, team)) AS n FROM work_packages WHERE booking_id=?', [b.id]) || {}).n || 1;
      return { no: b.code, household: b.household, techs, once: q.total || 0, monthly: p.monthly || 0 };
    });
  }
  function finCalc(r, P, k) {
    const c = FIN_SCN[k], rev = r.once + r.monthly * 12, dev = Math.round(r.once * c.dev * (1 - P.margin / 100)), lab = Math.round(r.techs * FIN_HALF * P.labor * c.lab);
    const care = c.care * 12, cost = dev + lab + c.store + care;
    return { rev, dev, lab, store: c.store, care, cost, contrib: rev - cost };
  }
  const RULES0 = { cancel: 'approve', discount: 500 }; // 示範值：取消已派工的預約要主管核准；折讓超過 500 元要主管核准（門市主管可在企業管理端改）
  const rules = () => Object.assign({}, RULES0, parse((one("SELECT value FROM config WHERE key='approval_rules'") || {}).value || '{}') || {});
  const needApprove = (u, kind, amt, o) => { if (isMgr(u) || (u.role === 'hq' && !u.store)) return false; const R = rules(); if (kind === 'cancel') return R.cancel === 'approve' && !!(o && (o.tech || pos(o) >= 1)); if (kind === 'discount') return amt > R.discount; return false; };
  function applyApproved(h, id, kind, amt, by) { return patch(h, id, o => { o.pending = null; if (kind === 'cancel') o.cancel = { at: now(), by }; if (kind === 'discount') o.discount = { amount: amt, by, at: now() }; }); }
  // 服務包價格：預設為同業參考的示範價（12/04 使用者同意「先寫再讓管理端改」），總部在企業管理端「服務包價格」修改
  const PK0 = { std: 2500, add_light: 300, add_strip: 250, add_btn: 300, add_door: 300, fix_visit: 0, fix_rail: 800, fix_ramp: 600, fix_floor: 0, base: 750 };
  // S100 損益試算：參數由總部改、店長只能看；每次儲存留修改紀錄（config pf、pf_log）
  const PF0 = { price: 5029, list: 5628, margin: 25, wage: 945, capital: 130, care: 1200, f_staff: 29700, f_plat: 10000, f_event: 8000, f_dep: 1700, hq_dev: 140, hq_sec: 25, hq_res: 25, stores: 3, sets: 100, stop3: 20, stop6: 38, expand: 53 };
  const PFN = { price: '組合包售價', list: '商品原價合計', margin: '設備毛利率', wage: '師傅工資', capital: '資金成本（以租代買）', care: '加購保養毛利', f_staff: '門市店員（0.5 人）', f_plat: '平台維運分攤', f_event: '集客活動', f_dep: '情境角折舊', hq_dev: '系統開發', hq_sec: '資安與個資', hq_res: '預備金', stores: '推廣店數', sets: '每店每月預估組數', stop3: '第 3 月停損組數', stop6: '第 6 月停損組數', expand: '擴大推廣組數' };
  const pfGet = () => Object.assign({}, PF0, parse((one("SELECT value FROM config WHERE key='pf'") || {}).value || '{}') || {});
  const pfLog = () => parse((one("SELECT value FROM config WHERE key='pf_log'") || {}).value || '[]') || [];
  const pkPrices = () => Object.assign({}, PK0, parse((one("SELECT value FROM config WHERE key='pk_prices'") || {}).value || '{}') || {});
  const REPLY = { ok: '可以修', ws: '可以修', no: '不建議修，建議比較換新', ans: '已回覆' };

  // ---------- 長輩本人：待確認清單（由家人送出的申請算出來） ----------
  function pending(h) {
    const L = [], up = parse(docGet(h, 'jjj_up') || '{}') || {}, cs = parse(docGet(h, 'jjj_consent') || '{}') || {};
    if (up.sent && !up.agreed) L.push({ k: 'up', t: '方案升級申請', s: '揪夜安夜燈組升級成夜燈＋防滑組', go: 'upel' });
    if (cs.c2p) L.push({ k: 'c2', t: '第二聯絡人設定', s: '新增：' + (cs.c2p.w || '大樓物業管家'), go: 'c2el' });
    return L;
  }

  S.add('household_docs', SQL, [
    // 長輩本人
    ['GET', /^\/api\/elder\/home$/, 'any', (u) => {
      if (!isElder(u)) return ERR('不是長輩帳號', 403);
      const h = hidOf(u), hh = one('SELECT h.id,h.elder_name,h.store,u.name AS owner FROM households h LEFT JOIN users u ON u.id=h.owner_id WHERE h.id=?', [h]);
      const svc = list().filter(o => o.hid === h && o.kind !== 'ask' && !o.done);
      return J({ household: hh, pending: pending(h), services: svc });
    }],
    // 門市店員、門市主管、總部：服務單與問門市
    ['GET', /^\/api\/svc\/orders$/, ['advisor', 'hq'], (u) => {
      const L = list(scopeOf(u)), techs = all("SELECT id,name,store FROM users WHERE role='tech' AND disabled=0 ORDER BY id").filter(t => !scopeOf(u) || t.store === u.store);
      return J({ orders: L, techs, me: { role: isMgr(u) ? 'manager' : u.role, store: u.store } });
    }],
    ['POST', /^\/api\/svc\/act$/, ['advisor', 'hq'], (u, m, b) => {
      const h = +b.hid, a = String(b.a || ''); if (!canSee(u, h)) return ERR('沒有權限', 403);
      let msg = '', o;
      try { o = patch(h, String(b.id || ''), o => {
        if (o.cancel) throw new Error('這張單已經取消');
        if (o.pending) throw new Error('這張單正在等主管核准');
        if (a === 'reply') { if (o.kind !== 'ask') throw new Error('這張不是問門市'); const r = REPLY[b.r] ? b.r : 'ans'; o.reply = r; o.replyText = String(b.text || REPLY[r]).slice(0, 120); o.replyBy = u.name; o.replyAt = now(); msg = u.name + '回覆了：' + o.replyText; }
        else if (a === 'confirm') { if (o.kind === 'ask') throw new Error('問門市不用確認時段'); o.p = Math.max(pos(o), 1); o.confirmed = now(); msg = '門市已確認' + (o.kind === 'fix' ? '報修，師傅會聯繫到府時間' : '到府時間：' + (o.date || '')); }
        else if (a === 'assign') { const t = one("SELECT id,name FROM users WHERE id=? AND role='tech'", [+b.tech]); if (!t) throw new Error('找不到這位師傅'); o.tech = t.name; o.techId = t.id; o.p = Math.max(pos(o), 1); o.confirmed = o.confirmed || now(); msg = '已安排' + t.name + '到府'; }
        else if (a === 'cancel' || a === 'discount') {
          const amt = a === 'discount' ? Math.round(Number(b.amount)) : null;
          if (a === 'discount' && (!isFinite(amt) || amt <= 0 || amt > 100000)) throw new Error('折讓金額要是 1 到 100,000 的整數');
          if (needApprove(u, a, amt, o)) { o.pending = a; b.__queue = { kind: a, amount: amt, note: String(b.note || '').slice(0, 60) }; msg = (a === 'cancel' ? '取消預約' : '折讓 $' + amt) + '已送門市主管核准'; }
          else { if (a === 'cancel') o.cancel = { at: now(), by: u.name }; else o.discount = { amount: amt, by: u.name, at: now() }; msg = a === 'cancel' ? '門市已取消這次預約' : '門市給你折讓 $' + amt; }
        }
        else if (a === 'fixprog') { if (o.kind !== 'fix') throw new Error('只有報修單由門市更新進度'); const N = FLAT_FIX.length; o.p = Math.min(N, pos(o) + 1); if (o.p >= N) o.done = true; msg = '維修進度：' + (FLAT_FIX[o.p] || '已完工'); }
        else throw new Error('不支援的動作');
      }); } catch (e) { return ERR(e.message, 400); }
      if (!o) return ERR('找不到這張單', 404);
      if (b.__queue) { run('INSERT INTO approvals(household_id,order_id,kind,amount,note,requested_by,at) VALUES(?,?,?,?,?,?,?)', [h, o.id, b.__queue.kind, b.__queue.amount, b.__queue.note, u.id, now()]); log(h, o.id, u, a + '_req', msg); persist(); return J({ ok: true, status: status(o), queued: true }); }
      log(h, o.id, u, a, msg); notify(h, msg, o.title || ''); persist();
      return J({ ok: true, status: status(o) });
    }],
    // 保養到期：家電檔案裡「需保養」「建議換新」的家電（同業做法：未排程清單，逾期在最上面，可從列上直接排）
    ['GET', /^\/api\/svc\/care-due$/, ['advisor', 'hq'], (u) => {
      const sc = scopeOf(u), D = all("SELECT d.id, d.household_id AS hid, d.name, d.years, d.status, d.warn, h.elder_name, h.store, u.name AS owner FROM devices d JOIN households h ON h.id=d.household_id LEFT JOIN users u ON u.id=h.owner_id WHERE d.warn=1").filter(r => !sc || r.store === sc.store);
      const F = all('SELECT f.*, u.name AS by_name FROM care_followups f LEFT JOIN users u ON u.id=f.by_id ORDER BY f.id');
      const L = D.map(d => { const fu = F.filter(f => f.device_id === d.id), last = fu[fu.length - 1], renew = /異音|故障|不運轉/.test(d.status || '') || d.years >= 12;
        const docs = parse(docGet(d.hid, 'jjj_rb') || '{}') || {}, booked = (docs.orders || []).some(o => !o.cancel && o.kind === 'ac' && pos(o) < FLAT_STD.length && String(o.title || '').indexOf(d.name) === 0);
        return { id: d.id, hid: d.hid, household: d.elder_name + '家', owner: d.owner, store: d.store, name: d.name, years: d.years, need: renew ? '建議換新' : '需保養', state: booked ? '已預約' : last ? (last.action === 'remind' ? '已提醒家人' : '已代約') : '還沒聯絡', last: last ? last.at + '｜' + (last.by_name || '') : '' }; })
        .sort((a, b) => (a.state === '還沒聯絡' ? 0 : a.state === '已提醒家人' ? 1 : 2) - (b.state === '還沒聯絡' ? 0 : b.state === '已提醒家人' ? 1 : 2) || (a.need === '建議換新' ? -1 : 1));
      return J({ items: L, remind_days: 30 });
    }],
    ['POST', /^\/api\/svc\/care-act$/, ['advisor', 'hq'], (u, m, b) => {
      const d = one('SELECT d.*, h.store FROM devices d JOIN households h ON h.id=d.household_id WHERE d.id=?', [+b.device_id]); if (!d) return ERR('找不到這台家電', 404);
      if (!canSee(u, d.household_id)) return ERR('沒有權限', 403);
      if (b.a === 'remind') { notify(d.household_id, d.name + '該保養了', '門市店員提醒：在揪居家 App 按「預約保養」，選你方便的時間'); }
      else if (b.a === 'book') {
        const D = parse(docGet(d.household_id, 'jjj_rb') || '{}') || {}; D.orders = D.orders || []; const t = new Date(), id = 'C' + t.getTime();
        D.orders.push({ id, no: 'C-' + now().slice(0, 10).replace(/-/g, '') + '-S' + String(D.orders.length + 1).padStart(2, '0'), kind: 'ac', ty: 'care', title: d.name + '｜保養清洗', st: 0, p: 0, created: now().slice(0, 10).replace(/-/g, '/'), date: '門市已電話確認，時段待排', by: '門市代約｜' + u.name, pref: 'any' });
        docSet(d.household_id, 'jjj_rb', JSON.stringify(D)); notify(d.household_id, '門市幫你約了' + d.name + '保養', '時間確定後會再通知你');
      } else return ERR('不支援的動作', 400);
      run('INSERT INTO care_followups(household_id,device_id,action,by_id,at) VALUES(?,?,?,?,?)', [d.household_id, d.id, b.a, u.id, now()]); persist();
      return J({ ok: true });
    }],
    ['GET', /^\/api\/admin\/pf$/, ['hq'], (u) => J({ pf: pfGet(), defaults: PF0, names: PFN, log: pfLog(), can_edit: !u.store })],
    ['PUT', /^\/api\/admin\/pf$/, ['hq'], (u, m, b) => {
      if (u.store) return ERR('損益試算的數字由總部設定，店長只能看', 403);
      const P = pfGet(), ch = [];
      for (const k of Object.keys(PF0)) {
        if (b[k] === undefined || b[k] === '') continue; const n = Number(b[k]);
        if (!Number.isFinite(n) || n < 0 || n > 10000000) return ERR(PFN[k] + '要是 0 以上的數字', 400);
        if (k === 'margin' && n > 90) return ERR('設備毛利率要在 0～90% 之間', 400);
        if (['stores', 'sets', 'stop3', 'stop6', 'expand'].includes(k) && !Number.isInteger(n)) return ERR(PFN[k] + '要是整數', 400);
        if (n !== P[k]) { ch.push(PFN[k] + ' 由 ' + P[k] + ' 改為 ' + n); P[k] = n; }
      }
      const who = (one('SELECT name FROM users WHERE id=?', [u.id]) || {}).name || '總部';
      const note = b.preset === 'plan' ? '套用計畫書基準' : b.preset === 'safe' ? '套用保守（毛利 20%）' : '';
      if (!ch.length && !note) return J({ ok: true, pf: P, log: pfLog(), changed: 0 });
      const L = pfLog(); L.unshift({ at: now().slice(0, 16), by: who, what: [note].concat(ch).filter(Boolean).join('；') }); L.length = Math.min(L.length, 30);
      const up = "INSERT INTO config(key,value,updated_at) VALUES(?,?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at";
      run(up, ['pf', JSON.stringify(P)]); run(up, ['pf_log', JSON.stringify(L)]); persist();
      return J({ ok: true, pf: P, log: L, changed: ch.length });
    }],
    ['GET', /^\/api\/pk-prices$/, 'any', () => J({ prices: pkPrices(), defaults: PK0 })],
    ['PUT', /^\/api\/admin\/pk-prices$/, ['hq'], (u, m, b) => {
      if (u.store) return ERR('服務包價格由總部設定', 403);
      const P = parse((one("SELECT value FROM config WHERE key='pk_prices'") || {}).value || '{}') || {};
      for (const k of Object.keys(PK0)) { if (b[k] === undefined || b[k] === '') continue; const n = Number(b[k]); if (!Number.isInteger(n) || n < 0 || n > 200000) return ERR('價格要是 0 到 200,000 的整數', 400); P[k] = n; }
      run("INSERT INTO config(key,value,updated_at) VALUES('pk_prices',?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at", [JSON.stringify(P)]); persist();
      return J({ ok: true, prices: pkPrices() });
    }],
    // 主管核准（同業做法：每個動作可設「店員可直接做／要主管核准」，折讓設金額門檻）
    ['GET', /^\/api\/admin\/approvals$/, ['hq'], (u) => {
      const sc = scopeOf(u), A = all('SELECT a.*, r.name AS req_name, d.name AS dec_name, h.elder_name, h.store FROM approvals a LEFT JOIN users r ON r.id=a.requested_by LEFT JOIN users d ON d.id=a.decided_by LEFT JOIN households h ON h.id=a.household_id ORDER BY a.id DESC').filter(x => !sc || x.store === sc.store);
      const T = {}; for (const o of list(sc)) T[o.hid + '|' + o.id] = o;
      return J({ rules: rules(), items: A.map(x => ({ ...x, household: x.elder_name + '家', order: T[x.household_id + '|' + x.order_id] || null })) });
    }],
    ['POST', /^\/api\/admin\/approvals\/(\d+)$/, ['hq'], (u, m, b) => {
      const x = one('SELECT * FROM approvals WHERE id=?', [+m[1]]); if (!x) return ERR('找不到這筆申請', 404);
      if (!canSee(u, x.household_id)) return ERR('沒有權限', 403);
      if (x.status !== '待主管核准') return ERR('這筆已經處理過', 409);
      const ok = b.decision === 'ok', note = String(b.note || '').slice(0, 60);
      if (!ok && !note) return ERR('退回要寫原因，店員才知道怎麼跟家人說', 400);
      run('UPDATE approvals SET status=?, decided_by=?, decide_note=?, decided_at=? WHERE id=?', [ok ? '已核准' : '已退回', u.id, note || null, now(), x.id]);
      if (ok) { applyApproved(x.household_id, x.order_id, x.kind, x.amount, u.name); notify(x.household_id, x.kind === 'cancel' ? '門市已取消這次預約' : '門市給你折讓 $' + x.amount, ''); }
      else patch(x.household_id, x.order_id, o => { o.pending = null; });
      log(x.household_id, x.order_id, u, ok ? 'approve' : 'reject', (ok ? '核准' : '退回') + (x.kind === 'cancel' ? '取消預約' : '折讓 $' + x.amount) + (note ? '：' + note : '')); persist();
      return J({ ok: true });
    }],
    ['PUT', /^\/api\/admin\/approval-rules$/, ['hq'], (u, m, b) => {
      const R = {}; if (b.cancel != null) { if (!['approve', 'allow'].includes(b.cancel)) return ERR('取消規則只能是 approve 或 allow', 400); R.cancel = b.cancel; }
      if (b.discount != null && b.discount !== '') { const n = Number(b.discount); if (!Number.isInteger(n) || n < 0 || n > 100000) return ERR('折讓門檻要是 0 到 100,000 的整數', 400); R.discount = n; }
      run("INSERT INTO config(key,value,updated_at) VALUES('approval_rules',?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at", [JSON.stringify(Object.assign(rules(), R))]); persist();
      return J({ ok: true, rules: rules() });
    }],
    // 師傅：指派給我的服務單
    ['GET', /^\/api\/tech\/svc$/, 'tech', (u) => J({ orders: list().filter(o => o.techId === u.id) })],
    ['POST', /^\/api\/tech\/svc\/act$/, 'tech', (u, m, b) => {
      const h = +b.hid, a = String(b.a || ''); let msg = '';
      const T = { go: [2, '師傅出發'], arrive: [4, '師傅已到場'], start: [5, '開始施工'], done: [null, '完工，等長輩驗收'] };
      if (!T[a]) return ERR('不支援的動作', 400);
      let o; try { o = patch(h, String(b.id || ''), o => {
        if (o.techId !== u.id) throw new Error('這張單沒有指派給你');
        if (o.cancel) throw new Error('這張單已經取消');
        const fix = o.kind === 'fix', to = a === 'done' ? (fix ? 5 : 7) : a === 'start' && fix ? 4 : T[a][0];
        o.p = Math.max(pos(o), to); msg = u.name + T[a][1];
      }); } catch (e) { return ERR(e.message, 400); }
      if (!o) return ERR('找不到這張單', 404);
      log(h, o.id, u, a, msg); notify(h, msg, o.title || ''); persist();
      return J({ ok: true, status: status(o) });
    }],
    // 總部、門市主管：家庭端送出的其他資料
    ['GET', /^\/api\/admin\/family-docs$/, ['hq', 'advisor'], (u) => {
      const s = scopeOf(u), R = all("SELECT d.household_id AS hid, d.k, d.data, d.updated_at, h.elder_name, h.store FROM household_docs d JOIN households h ON h.id=d.household_id WHERE d.k IN ('jjj_up','jjj_consent','jjj_pub_forms','jjj_corp_forms','jjj_elder_saved')").filter(r => !s || r.store === s.store);
      const up = [], cs = [], forms = [], elders = [];
      for (const r of R) {
        const v = parse(r.data); if (v == null) continue;
        if (r.k === 'jjj_up' && v.sent) up.push({ hid: r.hid, household: r.elder_name + '家', store: r.store, status: v.agreed ? '長輩已同意' : '等長輩本人確認', at: v.at || r.updated_at });
        if (r.k === 'jjj_consent') { if (v.c2p) cs.push({ hid: r.hid, household: r.elder_name + '家', item: '第二聯絡人', status: '等長輩本人確認' }); if (v.c2) cs.push({ hid: r.hid, household: r.elder_name + '家', item: '第二聯絡人：' + (v.c2.w || ''), status: '已同意 ' + (v.c2.at || '') }); if (v.inv) cs.push({ hid: r.hid, household: r.elder_name + '家', item: '家人加入', status: '已同意 ' + (v.inv.at || '') }); if (v.mkt) cs.push({ hid: r.hid, household: r.elder_name + '家', item: '行銷訊息', status: '已同意 ' + v.mkt }); }
        if ((r.k === 'jjj_pub_forms' || r.k === 'jjj_corp_forms') && Array.isArray(v)) v.forEach((f, i) => forms.push({ hid: r.hid, kind: r.k === 'jjj_pub_forms' ? '機構公益專案' : '企業合作提案', n: i + 1, fields: f, at: r.updated_at }));
        if (r.k === 'jjj_elder_saved' && v.name) elders.push({ hid: r.hid, name: v.name, addr: v.addr || '' });
      }
      const ev = all('SELECT e.*, u.name FROM svc_events e LEFT JOIN users u ON u.id=e.actor_id ORDER BY e.id DESC LIMIT 30').filter(e => !s || canSee(u, e.household_id));
      return J({ upgrades: up, consents: cs, forms, elders, events: ev });
    }],
    // 每案服務貢獻與停損門檻：先做留空架構（12/04 使用者：財務數字之後自己填）
    ['GET', /^\/api\/admin\/fin$/, ['hq'], (u) => {
      const P = parse((one("SELECT value FROM config WHERE key='fin_params'") || {}).value || '{}') || {};
      const ev = all("SELECT household_id AS hid, order_id AS id, action, at FROM svc_events WHERE action IN ('arrive','done') ORDER BY id");
      const hrs = {}; for (const e of ev) { const k = e.hid + '|' + e.id; hrs[k] = hrs[k] || {}; hrs[k][e.action] = e.at; }
      const L = list(scopeOf(u)).filter(o => o.kind !== 'ask').map(o => { const t = hrs[o.hid + '|' + o.id] || {}, h = t.arrive && t.done ? Math.max(0, (new Date(t.done.replace(' ', 'T')) - new Date(t.arrive.replace(' ', 'T'))) / 36e5) : null; return { no: o.no || o.created, household: o.household, store: o.store, type: o.type, title: o.title, hours: h == null ? null : Math.round(h * 10) / 10, done: o.done || o.step >= 7 }; });
      // 12/08 S43：沒填過參數時先帶示範值（使用者 12/08 同意：工時單價 450、設備毛利率 20%、停損 1,000）
      const demo = !Object.keys(P).length; if (demo) Object.assign(P, FIN_DEMO, { margin: pfGet().margin }); // S106：設備毛利率預設讀損益試算
      return J({ params: P, demo, orders: L, installs: finInstalls(u) });
    }],
    // 12/08 S44：試點指標「回應評審的 5 個指標」、師傅別成本、AI 陪練（店員成交）
    ['GET', /^\/api\/admin\/pilot5$/, ['hq'], (u) => {
      const P = Object.assign({}, FIN_DEMO, { margin: pfGet().margin }, parse((one("SELECT value FROM config WHERE key='fin_params'") || {}).value || '{}') || {});
      const ins = finInstalls(u).filter(r => r.once > 0), con = ins.map(r => finCalc(r, P, 'c'));
      const ar = [];
      for (const h of all("SELECT a.household_id AS hid, a.measures FROM assessments a WHERE a.id IN (SELECT MAX(id) FROM assessments GROUP BY household_id)")) {
        if (!canSee(u, h.hid)) continue;
        const d = one("SELECT data FROM household_docs WHERE household_id=? AND k='recheck'", [h.hid]); if (!d) continue;
        const m = parse(h.measures) || {}, r = parse(d.data) || {};
        if (m.corridor_cm == null || r.corridor_cm == null) continue;
        ar.push({ hid: h.hid, err: Math.abs(+m.corridor_cm - +r.corridor_cm), os: r.os || '' });
      }
      const crews = {};
      for (const w of all("SELECT w.team, w.name, w.status, w.booking_id, u2.name AS tech FROM work_packages w JOIN bookings b ON b.id=w.booking_id LEFT JOIN users u2 ON u2.id=w.assignee_id WHERE b.kind='到府安裝'")) {
        const k = w.tech || w.team; const c = crews[k] || (crews[k] = { tech: k, job: w.name, n: 0, done: 0, pass: 0 });
        c.n++; if (w.status === '已完成') { c.done++; const ok = one("SELECT result FROM acceptances WHERE booking_id=? ORDER BY id LIMIT 1", [w.booking_id]); if (ok && ok.result === '通過') c.pass++; }
      }
      const coach = all("SELECT u2.name AS name, COUNT(p.id) AS n, SUM(CASE WHEN p.status='已確認' THEN 1 ELSE 0 END) AS ok FROM plans p JOIN users u2 ON u2.id=p.advisor_id GROUP BY p.advisor_id");
      return J({ params: P, contrib: { n: con.length, v: con.length ? Math.round(con.reduce((a, b) => a + b.contrib, 0) / con.length) : null },
        ar: { n: ar.length, ok: ar.filter(x => x.err <= 3).length, rows: ar },
        crews: Object.values(crews).map(c => Object.assign(c, { hours: FIN_HALF, cost: Math.round(FIN_HALF * P.labor) })), coach });
    }],
    ['PUT', /^\/api\/admin\/fin$/, ['hq'], (u, m, b) => {
      if (u.store) return ERR('門市主管不能改財務參數', 403);
      const P = {}; for (const k of ['labor', 'margin', 'stop']) { const v = b[k]; if (v === '' || v == null) continue; const n = Number(v); if (!isFinite(n) || n < 0) return ERR('請輸入大於或等於 0 的數字', 400); P[k] = n; }
      run("INSERT INTO config(key,value,updated_at) VALUES('fin_params',?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at", [JSON.stringify(P)]); persist();
      return J({ ok: true, params: P });
    }],
  ], seed);
  ensureT();

  window.JJJFS = { pf: () => { try { ensureT(); return pfGet(); } catch (e) { return Object.assign({}, PF0); } }, pfDefaults: () => Object.assign({}, PF0), pkPrices: () => { try { ensureT(); return pkPrices(); } catch (e) { return Object.assign({}, PK0); } }, BIZ, hid, user: () => CUR, isElder: () => isElder(CUR), isMgr: () => isMgr(CUR), pending: () => { const h = hid(); return h == null ? [] : pending(h); }, raw };
})();
