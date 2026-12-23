// 揪居家｜S40 示範時間＋林媽媽家補齊（12/07 使用者「照這樣改」，示意總表 4 S40）
// 1 示範時間：第 1 天｜評估、第 7 天｜施工、第 30 天｜關懷、半年後｜報修。切換後林媽媽家（陳小姐的家）在家人 App、門市店員、師傅、總部一起換到那個階段。
//   選擇存在 localStorage jjj_demo_day（預設第 1 天）；資料庫記住目前套用到哪一天與改了哪些列（config demo_day、demo_day_log），換天前先全部還原，不留殘列。
// 2 家庭清單兩列林媽媽家併成一列：原本 zhang 帳號的林媽媽家（施工中）不再列在家庭清單，它的工單、方案、差異回報變成林媽媽家第 7 天的資料。
// 4 關懷紀錄（第 30 天起）、6 後關心＝售後（半年後：除濕機報修、客廳冷氣年度清洗、揪夜安夜燈半年健檢）。
// 載入順序：store4.js 之後（各頁最後一支 store）；實用版不載入、不顯示（C13）。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, parse } = S;
  const KEY = 'jjj_demo_day', DAYS = ['1', '7', '30', '180'];
  const LABEL = { 1: '第 1 天', 7: '第 7 天', 30: '第 30 天', 180: '半年後' };
  const STEP = { 1: '評估', 7: '施工', 30: '關懷', 180: '報修' };
  // 12/08 使用者：main 先不上線「示範時間」切換（和新導覽一樣，網址加 ?tour=week 才出現）；示範資料的邏輯照舊
  const SHOW = (() => { try { if (/[?&]tour=week\b/.test(location.search)) localStorage.setItem('jjj_g_wk', '1'); return localStorage.getItem('jjj_g_wk') === '1'; } catch (e) { return false; } })();
  const day = () => { try { const v = localStorage.getItem(KEY); return DAYS.includes(v) ? v : '1'; } catch (e) { return '1'; } };
  const p2 = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const now = () => { const d = new Date(); return `${ymd(d)} ${p2(d.getHours())}:${p2(d.getMinutes())}:00`; };
  const addD = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
  const hidOf = email => { const r = one('SELECT h.id FROM households h JOIN users u ON u.id=h.owner_id WHERE u.email=? ORDER BY h.id LIMIT 1', [email]); return r ? r.id : null; };
  const cfg = k => { const r = one('SELECT value FROM config WHERE key=?', [k]); return r ? r.value : null; };
  const setCfg = (k, v) => run("INSERT INTO config(key,value,updated_at) VALUES(?,?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at", [k, v]);
  const has = t => !!one("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name=?", [t]);
  const ids = { L: null, Z: null };

  // ---------- 改資料：每一筆都記在 log，換天前照相反順序還原 ----------
  let LOG = [];
  const upd = (t, id, col, v) => { const r = one(`SELECT ${col} AS v FROM ${t} WHERE id=?`, [id]); if (!r) return; LOG.push({ u: [t, id, col, r.v] }); run(`UPDATE ${t} SET ${col}=? WHERE id=?`, [v, id]); };
  const ins = (t, cols, vals) => { run(`INSERT INTO ${t}(${cols.join(',')}) VALUES(${cols.map(() => '?').join(',')})`, vals); const id = one('SELECT last_insert_rowid() AS id').id; LOG.push({ i: [t, id] }); return id; };
  const doc = (hid, k, fn) => { if (!has('household_docs')) return; const r = one('SELECT data FROM household_docs WHERE household_id=? AND k=?', [hid, k]); LOG.push({ d: [hid, k, r ? r.data : null] }); const v = fn(r ? (parse(r.data) || {}) : {}); run("INSERT OR REPLACE INTO household_docs(household_id,k,data,updated_at) VALUES(?,?,?,datetime('now','localtime'))", [hid, k, JSON.stringify(v)]); };
  function revert() {
    const L = parse(cfg('demo_day_log') || '[]') || [];
    for (const op of L.slice().reverse()) {
      try {
        if (op.u) run(`UPDATE ${op.u[0]} SET ${op.u[2]}=? WHERE id=?`, [op.u[3], op.u[1]]);
        else if (op.i) run(`DELETE FROM ${op.i[0]} WHERE id=?`, [op.i[1]]);
        else if (op.d) { if (op.d[2] == null) run('DELETE FROM household_docs WHERE household_id=? AND k=?', [op.d[0], op.d[1]]); else run('UPDATE household_docs SET data=? WHERE household_id=? AND k=?', [op.d[2], op.d[0], op.d[1]]); }
      } catch (e) { }
    }
    setCfg('demo_day_log', '[]'); setCfg('demo_day', '1');
  }
  // 第 7 天：林媽媽家進到再改善（施工中）。原本 zhang 帳號那一家的評估、預約、方案、圖面版本、工作包、差異回報、需求都搬過來
  const MOVE = ['assessments', 'bookings', 'plans', 'plan_versions', 'work_packages', 'site_diffs', 'requests', 'acceptances', 'quotes', 'family_handoffs'];
  function d7() {
    const { L, Z } = ids;
    for (const t of MOVE) { if (!has(t)) continue; for (const r of all(`SELECT id FROM ${t} WHERE household_id=?`, [Z])) upd(t, r.id, 'household_id', L); }
    const z = one('SELECT address, phone FROM households WHERE id=?', [Z]) || {}, l = one('SELECT address, phone FROM households WHERE id=?', [L]) || {};
    if (!l.address && z.address) upd('households', L, 'address', z.address);
    if (!l.phone && z.phone) upd('households', L, 'phone', z.phone);
    // 施工前報價已送出、長輩確認（S59：組合包一次付清、不收月費、設定費免收）（和「確認與同意」12/01 20:00 一致）；搬過來沒有報價才補 v1
    if (has('quotes') && !one('SELECT id FROM quotes WHERE household_id=?', [L]))
      ins('quotes', ['household_id', 'ver', 'total', 'pending', 'items', 'status', 'created_at'], [L, 1, 3399, 0, JSON.stringify(['揪夜安組合包｜夜燈組（設定費免收）NT$3,399']) /* S130：和已確認的方案、後台報價同一個金額 */, '長輩已確認', '2026-12-01 19:30']);
    // 12/08 S44：師傅到府複量（手機 AR 量 92 cm，師傅捲尺複量 93 cm），給試點指標「AR 與複量誤差」用
    doc(L, 'recheck', () => ({ corridor_cm: 93, threshold_cm: 2, bed_bath_m: 5, os: 'iPhone', by: '陳師傅', at: addD(-1).slice(0, 10) }));
    upd('households', L, 'phase', 3); upd('households', L, 'updated_at', now());
  }
  // 第 30 天：施工完成、長輩驗收通過，進到後關心（關懷中）；關懷事件兩筆、揪夜安設備寫進家電檔案
  function d30() {
    const { L } = ids;
    upd('households', L, 'phase', 9);
    const b = one("SELECT id, slot_start FROM bookings WHERE household_id=? AND kind='到府安裝' ORDER BY id DESC LIMIT 1", [L]);
    if (b) {
      const done = String(b.slot_start || addD(-23)).slice(0, 10) + ' 11:40:00';
      upd('bookings', b.id, 'status', '已完成'); upd('bookings', b.id, 'progress', 6);
      upd('bookings', b.id, 'steps', JSON.stringify(Object.fromEntries(['m', 'ph0', 'g', 's', 'b', 'scan', 'fine', 'test', 'ph1', 'rc', 'teach'].map(k => [k, true]))));
      upd('bookings', b.id, 'completed_at', done);
      for (const w of all('SELECT id FROM work_packages WHERE booking_id=?', [b.id])) { upd('work_packages', w.id, 'status', '已完成'); upd('work_packages', w.id, 'done_at', done); upd('work_packages', w.id, 'steps', JSON.stringify({ 0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true })); }
      if (has('acceptances')) ins('acceptances', ['booking_id', 'household_id', 'result', 'by_role', 'by_name', 'items', 'note', 'created_at'], [b.id, L, '通過', '長輩', '林媽媽', JSON.stringify(['臥室', '走道', '浴室', '玄關', '收尾']), '床尾夜燈照得到腳邊，亮度剛好', done]);
    }
    const li = hidOf('li@example.com');
    if (li) for (const d of all("SELECT home,name,years,grade,status,warn,kwh,warranty,old,source,qty FROM devices WHERE household_id=? AND source='到府安裝'", [li]))
      ins('devices', ['household_id', 'home', 'name', 'years', 'grade', 'status', 'warn', 'kwh', 'warranty', 'old', 'source', 'qty'], [L, d.home, d.name, d.years, d.grade, d.status, d.warn, d.kwh, d.warranty, d.old, d.source, d.qty]);
    const ev = (at, kind, title, outcome, tl, fu) => ins('care_events', ['household_id', 'occurred_at', 'kind', 'title', 'outcome', 'timeline', 'source', 'followed_up'], [L, at, kind, title, outcome, JSON.stringify(tl), 'integration', fu]);
    ev('2026-12-07 02:14:00', 'act', '夜間浴室停留較久', '長輩確認', [['02:14', '進入浴室'], ['02:44', '停留超過 30 分鐘，燈光詢問'], ['02:45', '林媽媽按「我很好」，流程結束']], 0);
    ev('2026-12-03 21:05:00', 'dev', '浴室門感測器離線', '設備處理', [['21:05', '感測器最後一次回傳'], ['21:35', '離線 30 分鐘，通知陳小姐與民族店'], ['隔天', '吳師傅到府更換電池']], 1);
    upd('households', L, 'updated_at', now());
  }
  // 半年後：後關心＝售後。除濕機走「不記得在哪裡買」報修（依序號查原廠保固、民族店代為送修）；冷氣年度清洗（系統主動提醒）；夜燈半年健檢（遠端檢查）
  const SVC = [
    { id: 'D180-fix', no: 'F-20270606-01', home: 'parents', kind: 'fix', ty: 'fix', title: '除濕機｜不除濕', st: 1, p: 4, created: '2027/06/06', date: '2027/06/08 上午', store: '高雄民族店', where: 'unk', serial: '序號查詢', warranty: '原廠保固到 2027-08，保固內',
      track: ['已受理', '送修', '維修中', '已完成'], tk: 2, tech: '王小明（代為送修）', pref: 'any', demo: 1,
      desc: '陳小姐不記得在哪裡買；拍機身序號貼紙，依序號查到原廠保固到 2027-08，保固內', consent: { at: '2027-06-06T20:10:00', terms: '2026/11/30', elder: true } },
    { id: 'D180-ac', no: 'C-20270610-01', home: 'parents', kind: 'ac', ty: 'care', title: '客廳冷氣｜年度清洗保養', st: 0, p: 1, created: '2027/06/02', date: '2027/06/20 09:00', store: '建工二門市', tech: '師傅', pref: 'any', demo: 1,
      track: ['已預約', '到府清洗', '已完成'], tk: 0, desc: '系統依使用 11 年主動提醒，陳小姐一鍵預約', consent: { at: '2027-06-02T21:00:00', terms: '2026/11/30', elder: true } },
    { id: 'D180-chk', no: 'S-20270601-01', home: 'parents', kind: 'svc', ty: 'ins', title: '揪夜安感應夜燈｜半年健檢', st: 6, p: 10, done: true, created: '2027/06/01', date: '2027/06/01 遠端', store: '高雄民族店', tech: '遠端檢查', pref: 'any', demo: 1,
      track: ['排定健檢', '遠端檢查', '已完成'], tk: 2, desc: '遠端檢查電量與靈敏度正常；異常才派師傅', consent: { at: '2027-06-01T09:00:00', terms: '2026/11/30', elder: true } },
  ];
  function d180() {
    const { L } = ids;
    doc(L, 'jjj_rb', D => { D.orders = (D.orders || []).filter(o => !/^D180-/.test(o.id)).concat(SVC.map(o => Object.assign({}, o))); return D; });
    if (has('reminders')) {
      ins('reminders', ['household_id', 'device', 'kind', 'reason', 'due', 'status', 'created_at'], [L, '客廳冷氣', '年度清洗保養', '使用 11 年，系統主動提醒；已預約師傅到府', '2027-06-20', '已預約', now()]);
      ins('reminders', ['household_id', 'device', 'kind', 'reason', 'due', 'status', 'created_at'], [L, '揪夜安感應夜燈', '半年健檢', '遠端檢查電量與靈敏度正常；異常才派師傅', '2027-06-01', '已完成', now()]);
    }
    upd('households', L, 'updated_at', now());
  }
  function apply(d) {
    ids.L = hidOf('chen@example.com'); ids.Z = hidOf('zhang@example.com');
    revert(); if (!ids.L || !ids.Z || d === '1') { persist(); return; }
    LOG = [];
    try { d7(); if (+d >= 30) d30(); if (+d >= 180) d180(); } catch (e) { console.warn('示範時間', e); }
    setCfg('demo_day_log', JSON.stringify(LOG)); setCfg('demo_day', d); LOG = []; persist();
  }
  // 舊瀏覽器資料：揪心願「床邊大按鍵開關」設計者改陳小姐（林媽媽家）（S40-5；新資料由 store3.js 種子直接建立）
  function fixWish() {
    if (!has('wish_works')) return;
    const h = one("SELECT id FROM users WHERE email='huang@example.com'"), c = one("SELECT id FROM users WHERE email='chen@example.com'");
    if (!h || !c) return;
    const w = one("SELECT id FROM wish_works WHERE title='床邊大按鍵開關' AND user_id=?", [h.id]);
    if (w) { run('UPDATE wish_works SET user_id=?, household_id=? WHERE id=?', [c.id, hidOf('chen@example.com'), w.id]); persist(); }
  }
  function sync() { ids.L = hidOf('chen@example.com'); ids.Z = hidOf('zhang@example.com'); fixWish(); if ((cfg('demo_day') || '1') !== day()) apply(day()); }
  const ready = S.start().then(() => { try { sync(); } catch (e) { console.warn(e); } });

  function demoCase() {
    const h = one('SELECT elder_note, store FROM households WHERE id=?', [ids.L]) || {}, js = (v, d) => { try { return JSON.parse(v) || d; } catch (e) { return d; } };
    const a = one('SELECT answers,measures,lights,rec,created_at FROM assessments WHERE household_id=? ORDER BY id DESC LIMIT 1', [ids.L]);
    return { hid: ids.L, household: '林媽媽家', elder_note: h.elder_note || '', owner: '陳小姐', store: h.store || '', stage: '待問診', next: '門市諮詢 今天 10:30（示範）', care: 0, req: 0, demo: 1, booking_id: null, plan: null, quote: null, install: null,
      assessment: a ? { answers: js(a.answers, {}), measures: js(a.measures, {}), lights: js(a.lights, []), rec: js(a.rec, null), at: a.created_at } : null, care_events: [], requests: [] };
  }

  // ---------- 清單：林媽媽家只列一列（zhang 帳號那一家不列），名字下方註明示範時間 ----------
  const f0 = window.fetch;
  const patch = async (r, fn) => { try { const d = await r.clone().json(); fn(d); return new Response(JSON.stringify(d), { status: r.status, headers: { 'Content-Type': 'application/json' } }); } catch (e) { return r; } };
  window.fetch = async (u, o = {}) => {
    const url = typeof u === 'string' ? u : (u && u.url) || '';
    if (/\/api\//.test(url)) await ready;
    const demoDiff = /\/api\/advisor\/diffs\/demo$/.test(url), r = demoDiff ? null : await f0(u, o);
    // S130：單獨看門市端時沒有師傅回報，「載入一筆示範差異」讓店員試核准（只在本機示範資料）
    if (demoDiff) {
      const b = one("SELECT id, household_id FROM bookings WHERE kind='到府安裝' AND household_id IN (?,?) ORDER BY id DESC LIMIT 1", [ids.L, ids.Z]);
      if (!b) return new Response(JSON.stringify({ error: '目前沒有到府安裝的工單' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
      if (!one("SELECT id FROM site_diffs WHERE booking_id=? AND status='待審核'", [b.id])) { ins('site_diffs', ['booking_id', 'household_id', 'pkg', 'level', 'text', 'status', 'by_name'], [b.id, b.household_id, 'A', '輕微', '浴室門是推拉門，感應器改用夾式支架固定，加價 $300（示範）', '待審核', '吳師傅']); persist(); }
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    // S130：第 1 天林媽媽家是清單上的示範案件（還沒有預約單），點進去要跟清單一致，不能回「找不到案件」
    const cd = /\/api\/advisor\/cases\/(\d+)(\?|$)/.exec(url);
    if (cd && +cd[1] === ids.L && r.status === 404 && (o.method || 'GET').toUpperCase() === 'GET') return new Response(JSON.stringify({ case: demoCase(), lifecycle: null }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    if ((o.method || 'GET').toUpperCase() !== 'GET' || !r.ok || !ids.Z) return r;
    const note = SHOW ? '示範時間：' + LABEL[day()] : '';
    if (/\/api\/admin\/households(\?|$)/.test(url)) return patch(r, d => { if (!Array.isArray(d.households)) return; const z = d.households.find(h => h.id === ids.Z); /* S130：後台的預約、工單讀的是這一戶，服務階段的顯示也跟它一致（ops） */ d.households = d.households.filter(h => h.id !== ids.Z); const i = d.households.findIndex(h => h.id === ids.L); if (i >= 0) { const [h] = d.households.splice(i, 1); h.demo_note = note; if (z && !(h.phase > 0)) h.ops = { phase: z.phase, label: z.phase_label }; /* 示範時間照舊是第 1 天（phase 不動），只有後台畫面顯示用 */ d.households.unshift(h); } });
    if (/\/api\/advisor\/cases(\?|$)/.test(url)) return patch(r, d => {
      if (!Array.isArray(d.cases)) return; d.cases = d.cases.filter(c => c.hid !== ids.Z);
      // 第 1 天：林媽媽家還沒建立預約，門市端照 S28 示範新案件（今天 10:30 門市諮詢）列出，不寫進家人資料
      const qs0 = new URL(url, location.href).searchParams, includeArchived = qs0.get('include_archived') === '1', archivedL = one("SELECT archived FROM case_lifecycle WHERE household_id=? AND archived=1", [ids.L]);
      if (!includeArchived && archivedL) d.cases = d.cases.filter(c => c.hid !== ids.L);
      if (!archivedL && !d.cases.some(c => c.hid === ids.L)) { const h = one('SELECT elder_note, store FROM households WHERE id=?', [ids.L]) || {}; d.cases.unshift({ hid: ids.L, household: '林媽媽家', elder_note: h.elder_note || '', owner: '陳小姐', store: h.store || '', stage: '待問診', next: '門市諮詢 今天 10:30（示範）', care: 0, req: 0, assessed: true, demo: 1 }); }
      d.cases.forEach(c => { if (c.hid === ids.L) c.demo_note = note; });
      if (d.meta) {
        const qs = new URL(url, location.href).searchParams;
        const text = String(qs.get('q') || '').trim().toLowerCase(), status = String(qs.get('status') || qs.get('stage') || '').trim();
        d.cases = d.cases.filter(c => (!status || c.stage === status) && (!text || [c.household, c.owner, c.elder_note, c.next, c.store].some(v => String(v || '').toLowerCase().includes(text))));
        const size = Math.max(1, Number.parseInt(d.meta.page_size, 10) || d.cases.length || 1), page = Math.max(1, Number.parseInt(d.meta.page, 10) || 1);
        d.meta.total = d.cases.length; d.meta.total_pages = Math.max(1, Math.ceil(d.meta.total / size));
        d.cases = d.cases.slice((Math.min(page, d.meta.total_pages) - 1) * size, Math.min(page, d.meta.total_pages) * size);
      }
    });
    if (/\/api\/svc\/care-due(\?|$)/.test(url)) return patch(r, d => { if (Array.isArray(d.items)) d.items = d.items.filter(x => x.hid !== ids.Z); });
    return r;
  };
  try { const r0 = window.JJJWEB && window.JJJWEB.reset; if (r0) window.JJJWEB.reset = function () { try { localStorage.removeItem(KEY); } catch (e) { } return r0.apply(this, arguments); }; } catch (e) { }

  // ---------- 切換：導覽與快轉提示呼叫 set()，換天後重新整理 ----------
  async function set(d) {
    if (!DAYS.includes(String(d))) return; d = String(d);
    try { localStorage.setItem(KEY, d); } catch (e) { }
    await ready; apply(d); location.reload();
  }
  // S128（12/23 K.Y.「照這樣改」）：App、企業後台、門市端的示範時間按鈕都拿掉，改由導覽與「快轉示範時間」提示（s98.js）切換；原按鈕程式封存在 舊版/2026-12-23_示範時間按鈕前/

  window.JJJDEMO = { day, set, ready, label: d => LABEL[d || day()], ids, apply };
})();
