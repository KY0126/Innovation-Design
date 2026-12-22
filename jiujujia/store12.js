// 揪居家｜S57 折價券統一＋S61 冬季親子活動「一日小師傅」（2026/12/13 使用者確認示意 S57 C 案、S61 v3）
// 1 折價券：store5.js 推薦好友券原本就存在 coupons；這裡補欄位（kind、scope、效期、使用紀錄…），
//   把原本寫死在 b4.js 的示範券搬進資料庫，家人 App「我的折價券」、門市店員報價、總部後台讀同一份。
//   kind：store＝到門市出示、auto＝App 預約時自動套用、quote＝門市報價時折抵（推薦好友券預設 quote）。
// 2 親子活動：activity_sessions（場次）、activity_regs（報名）。家人報名、示範抽籤；門市店員輸入報到碼報到，
//   報到後發 $399 折價券（auto，限揪夜安組合包，90 天）；總部「活動成效」即時計算。不發 LINE（C13 只有四個動作）。
// 權限：家庭只看自己（自己建立或被加入的家）；門市店員只看自己門市；總部全部（有門市的總部帳號只看該門市）。
// 載入順序：store5.js、store11.js 之後。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const W = () => globalThis.__DBW;
  const p2 = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const now = () => { const d = new Date(); return `${ymd(d)} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const addD = (s, n) => { const d = new Date(String(s).slice(0, 10) + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const DAY = 864e5;
  const has = t => !!one("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name=?", [t]);
  const short = s => String(s || '').replace(/^Digital City\s*/, '');
  const KID = { fee: 399, gift: 399, days: 90, donate: 100, scope: '揪夜安組合包', cancel: '2027-01-07', draw: '2027-01-05' };

  // ---------- coupons 補欄位（建表語法只在 store5.js 一份：S.COUPONS_SQL） ----------
  const BASE = S.COUPONS_SQL;
  const COLS = [['household_id', 'INTEGER'], ['code', 'TEXT'], ['kind', "TEXT NOT NULL DEFAULT 'quote'"], ['scope', "TEXT DEFAULT '揪夜安加裝包'"],
    ['issued_at', 'TEXT'], ['expires_at', 'TEXT'], ['used_at', 'TEXT'], ['used_booking_id', 'TEXT'],
    ['tag', 'TEXT'], ['face', 'TEXT'], ['where_txt', 'TEXT'], ['note', 'TEXT'], ['used_note', 'TEXT'], ['reg_id', 'INTEGER']];
  let prepped = null;
  function prep() {
    const w = W(); if (!w || prepped === w) return;
    w.exec(BASE);
    const have = new Set(all('PRAGMA table_info(coupons)').map(c => c.name));
    for (const [c, t] of COLS) if (!have.has(c)) w.exec(`ALTER TABLE coupons ADD COLUMN ${c} ${t}`);
    if (!has('activity_sessions')) w.exec(SQL);
    if (!one('SELECT 1 AS x FROM activity_sessions LIMIT 1')) seedKid();
    migrateKpi();
    // S124（12/22 使用者「都以高雄民族店為主」）：一日小師傅場次全部在高雄民族店；舊示範資料裡的澄清店場次一併改過來
    run('UPDATE activity_sessions SET store=? WHERE store=? AND title=?', [MZ, CQ, TITLE]);
    if (!one("SELECT 1 AS x FROM config WHERE key='s57_cpn_seed'")) seedCpn();
    // S59：試點不收月費，舊示範資料的「揪夜安月費首月免費」改成組合包折價券
    run("UPDATE coupons SET scope='揪夜安組合包', tag='揪夜安新客', where_txt='App 預約適用', face='$100', title='揪夜安組合包折 $100', amount=100 WHERE code='c4' AND scope='揪夜安月費'");
    prepped = w;
  }

  // ---------- 示範折價券（原 b4.js COUP 五張；陳小姐） ----------
  // 日期照原本示範資料；c1 原本 2026/12/06 到期，已過期的會自動移到「票券紀錄」
  const DEMO = [
    { code: 'c1', kind: 'auto', scope: '施工費', tag: '揪居家會員', where_txt: 'App 預約適用', face: '$200', title: '施工費折 $200', note: '施工費滿 $800 可用', amount: 200, issued_at: '2026-12-01', expires_at: '2026-12-06' },
    { code: 'c2', kind: 'store', scope: '周邊好禮', tag: '周邊好禮', where_txt: '高雄三家試點門市領取', face: '1F 積木', title: '周邊好禮領取券｜揪揪一家人積木 1F', note: '完成 3 項任務兌換', amount: 0, issued_at: '2026-12-01', expires_at: '2027-06-30', source: '周邊好禮' },
    { code: 'c3', kind: 'store', scope: '居家安全商品', tag: '揪居家會員', where_txt: '門市、線上適用', face: '95 折', title: '居家安全商品 95 折', note: '夜燈、扶手、止滑；最多折 $300', amount: 300, issued_at: '2026-12-01', expires_at: '2026-12-31' },
    { code: 'c4', kind: 'auto', scope: '揪夜安組合包', tag: '揪夜安新客', where_txt: 'App 預約適用', face: '$100', title: '揪夜安組合包折 $100', note: '綁定門市發放', amount: 100, issued_at: '2026-12-01', expires_at: '2027-01-31' },
    { code: 'c5', kind: 'store', scope: '施工費', tag: '揪居家會員', where_txt: '門市適用', face: '9 折', title: '冷氣清洗 9 折', note: '冷氣清洗', amount: 0, issued_at: '2026-11-01', expires_at: '2026-11-30', used_at: '2026-11-20 15:10:00', used_note: '高雄民族店｜11/20 使用' }];
  function seedCpn() {
    // 陳小姐有兩個示範帳號（chen、zhang＝第 1 天門市端的林媽媽家，見 store11.js），兩個都放示範券
    for (const em of ['chen@example.com', 'zhang@example.com']) {
    const c = one("SELECT u.id, h.id AS hid FROM users u LEFT JOIN households h ON h.owner_id=u.id WHERE u.email=? ORDER BY h.id LIMIT 1", [em]);
    if (c) for (const d of DEMO) {
      if (one('SELECT 1 AS x FROM coupons WHERE user_id=? AND code=?', [c.id, d.code])) continue;
      run(`INSERT INTO coupons(user_id,household_id,code,kind,scope,tag,where_txt,face,title,note,amount,source,issued_at,expires_at,used_at,used_note,status,at)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [c.id, c.hid, d.code, d.kind, d.scope, d.tag, d.where_txt, d.face, d.title, d.note, d.amount, d.source || '揪居家會員',
        d.issued_at + ' 00:00:00', d.expires_at, d.used_at || null, d.used_note || null, d.used_at ? '已使用' : '可使用', d.issued_at + ' 00:00:00']);
    }
    }
    run("INSERT OR REPLACE INTO config(key,value,updated_at) VALUES('s57_cpn_seed','1',datetime('now','localtime'))");
  }

  // ---------- 折價券狀態與畫面用欄位 ----------
  const refDays = () => { try { return (window.JJJREF && window.JJJREF.rules().days) || 180; } catch (e) { return 180; } };
  const fmtD = s => String(s || '').slice(0, 10).replace(/-/g, '/');
  function view(c, today = ymd(new Date())) {
    const issued = c.issued_at || c.at, ref = c.ref_id != null || (!c.code && c.kind === 'quote');
    const exp = c.expires_at || (ref ? addD(issued, refDays()) : null);
    const left = exp ? Math.ceil((new Date(exp + 'T23:59:59').getTime() - Date.now()) / DAY) : null;
    const status = c.used_at || c.status === '已使用' ? '已使用' : c.status === '已領取' ? '已領取' : exp && exp < today ? '已過期' : '可使用';
    return {
      id: c.id, code: c.code || ('r' + c.id), kind: c.kind || 'quote', scope: c.scope || '揪夜安加裝包', amount: c.amount, title: c.title,
      tag: c.tag || (ref ? '推薦好友' : '揪居家會員'), where: c.where_txt || (ref ? '揪夜安加裝包適用' : ''), face: c.face || ('$' + Number(c.amount || 0).toLocaleString()),
      note: c.note || (ref ? `${c.source || ''}｜${fmtD(issued)} 領取` : ''), source: c.source || '', at: issued, issued: fmtD(issued),
      expires: exp ? fmtD(exp) : '', left, status, used_at: c.used_at || null, used_note: c.used_note || '', used_booking_id: c.used_booking_id || null, household_id: c.household_id || null };
  }
  // 這個帳號看得到的券：自己的，或發給自己家（自己建立或被加入）的
  const myHids = u => all('SELECT id FROM households WHERE owner_id=? UNION SELECT household_id AS id FROM members WHERE user_id=?', [u.id, u.id]).map(r => r.id);
  function couponsOf(u) {
    const H = myHids(u);
    const L = all(`SELECT * FROM coupons WHERE user_id=?${H.length ? ` OR household_id IN (${H.map(() => '?').join(',')})` : ''} ORDER BY id`, [u.id, ...H]);
    return L.map(c => view(c));
  }
  // 門市報價：這個家的付費者與家人的券。示範：第 1 天門市端的林媽媽家案件是 zhang 帳號那一家（store11.js），券在陳小姐帳號
  function famUsers(hid) {
    const U = all('SELECT owner_id AS id FROM households WHERE id=? UNION SELECT user_id AS id FROM members WHERE household_id=?', [hid, hid]).map(r => r.id);
    const z = one("SELECT h.id FROM households h JOIN users u ON u.id=h.owner_id WHERE u.email='zhang@example.com' ORDER BY h.id LIMIT 1");
    if (z && z.id === hid) { const c = one("SELECT id FROM users WHERE email='chen@example.com'"); if (c) U.push(c.id); }
    return [...new Set(U)];
  }
  const storeOk = (u, store) => u.role === 'hq' ? (!u.store || u.store === store) : u.store === store;
  // 「已自動套用」：同一類挑最划算的一張（scope 清單內、可使用、金額最高）
  const best = (L, scopes) => L.filter(c => c.kind === 'auto' && c.status === '可使用' && (!scopes || scopes.includes(c.scope))).sort((a, b) => b.amount - a.amount || a.id - b.id)[0] || null;

  // ---------- 親子活動 ----------
  const SQL = `CREATE TABLE IF NOT EXISTS activity_sessions (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, store TEXT NOT NULL, starts_at TEXT NOT NULL, ends_at TEXT NOT NULL, capacity INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS activity_regs (
  id INTEGER PRIMARY KEY, session_id INTEGER NOT NULL, household_id INTEGER, user_id INTEGER, role TEXT NOT NULL,
  child_nick TEXT, child_age INTEGER, child_height INTEGER, allergy TEXT, status TEXT NOT NULL DEFAULT '報名',
  checkin_code TEXT, created_at TEXT NOT NULL, checked_in_at TEXT, paid_at TEXT, diag_at TEXT, demo INTEGER NOT NULL DEFAULT 0, survey INTEGER
);`;
  const TITLE = '冬季親子活動｜一日小師傅';
  const ROLES = ['小小點燈師', '小小防滑檢查員'];
  const MZ = 'Digital City 高雄民族店', CQ = 'Digital City 高雄澄清店'; // CQ 只用來把舊示範資料的澄清店場次改成民族店（S124）
  // 8 場、每場 12 組（共 96 組）；示範報名數讓「剩 N 組」「已額滿，可候補」與總部活動成效都有數字（示範資料）
  const SES = [[MZ, '2027-01-09 10:00', 9, 5], [MZ, '2027-01-09 14:00', 7, 4], [MZ, '2027-01-10 10:00', 10, 6], [MZ, '2027-01-16 10:00', 15, 0],
    [MZ, '2027-01-17 10:00', 8, 0], [MZ, '2027-01-23 10:00', 6, 0], [MZ, '2027-01-23 14:00', 5, 0], [MZ, '2027-01-24 10:00', 4, 0]];
  const LET = 'ABCDEFGHIJK';
  const SEASON0 = '2027-01-01'; // 本季＝2027 Q1 起的場次；之前的場次是上季（2026 Q4）
  // 上季（2026 Q4）示範場次：id 9～11，讓總部「上一季」有資料；家人報名與門市報到只看本季場次
  const PREV = [[MZ, '2026-10-17 10:00', 11, 10], [MZ, '2026-11-14 10:00', 10, 9], [MZ, '2026-12-05 14:00', 12, 11]];
  const SURV = [5, 5, 4, 5, 5, 4, 5, 3, 5, 5];
  const BUNDLES = ['basic', 'two', 'b3'], BP = { basic: 3399, two: 5299, b3: 6799 };
  function seedKid() { seedList(SES, 0); }
  function seedList(L, off) {
    L.forEach(([st, at, n, ck], i0) => {
      const i = i0 + off;
      const end = at.slice(0, 11) + p2(+at.slice(11, 13)) + ':40';
      run('INSERT INTO activity_sessions(id,title,store,starts_at,ends_at,capacity) VALUES(?,?,?,?,?,?)', [i + 1, TITLE, st, at, end, 12]);
      for (let k = 0; k < n; k++) {
        const status = k >= 12 ? '候補' : k < ck ? '已報到' : '抽中', code = LET[i] + p2(k + 1);
        const cin = status === '已報到' ? at.slice(0, 10) + ' ' + at.slice(11, 13) + ':0' + (k % 9) + ':00' : null;
        run('INSERT INTO activity_regs(session_id,role,status,checkin_code,created_at,checked_in_at,paid_at,diag_at,demo) VALUES(?,?,?,?,?,?,?,?,1)',
          [i + 1, ROLES[k % 2], status, code, (off ? addD(at, -14) : '2026-12-1' + (k % 5)) + ' 20:00:00', cin, status === '候補' ? null : (off ? addD(at, -7) : '2027-01-05') + ' 12:00:00', cin && k % 3 === 0 ? addD(at, 6 + k) : null]);
        if (cin) {
          const rid = one('SELECT last_insert_rowid() AS id').id, used = k % 4 === 1 || (off && k % 3 === 2);
          run('UPDATE activity_regs SET survey=? WHERE id=?', [(rid % 7 === 0) ? null : SURV[rid % 10], rid]);
          run(`INSERT INTO coupons(user_id,household_id,code,kind,scope,tag,where_txt,face,title,note,amount,source,issued_at,expires_at,used_at,status,at,reg_id)
            VALUES(0,NULL,?,'auto',?,'親子活動','App 預約時自動套用','$399','揪夜安組合包折價券','示範資料',?,'親子活動',?,?,?,?,?,?)`,
            ['k' + rid, KID.scope, KID.gift, cin, addD(cin, KID.days), used ? addD(cin, 12) + ' 15:00:00' : null, used ? '已使用' : '可使用', cin, rid]);
          if (used) run('UPDATE coupons SET used_booking_id=? WHERE reg_id=?', ['demo:' + BUNDLES[rid % 3], rid]);
        }
      }
    });
  }
  // 舊示範資料補欄位與資料：滿意度（活動後問卷 1～5 星）、已用券的成交方案、上季場次（只補一次）
  function migrateKpi() {
    const w = W();
    if (!all('PRAGMA table_info(activity_regs)').some(c => c.name === 'survey')) w.exec('ALTER TABLE activity_regs ADD COLUMN survey INTEGER');
    if (!one("SELECT 1 AS x FROM config WHERE key='s62_kpi_seed'")) {
      for (const r of all("SELECT id FROM activity_regs WHERE demo=1 AND status='已報到' AND survey IS NULL")) if (r.id % 7) run('UPDATE activity_regs SET survey=? WHERE id=?', [SURV[r.id % 10], r.id]);
      for (const c of all("SELECT id, reg_id FROM coupons WHERE source='親子活動' AND user_id=0 AND used_at IS NOT NULL AND used_booking_id IS NULL")) run('UPDATE coupons SET used_booking_id=? WHERE id=?', ['demo:' + BUNDLES[c.reg_id % 3], c.id]);
      if (!one('SELECT 1 AS x FROM activity_sessions WHERE starts_at<?', [SEASON0])) {
        const m = one('SELECT MAX(id) AS m FROM activity_sessions').m || 0;
        if (m === 8) seedList(PREV, 8);
      }
      run("INSERT OR REPLACE INTO config(key,value,updated_at) VALUES('s62_kpi_seed','1',datetime('now','localtime'))");
      persist();
    }
  }
  const ACTIVE = "('報名','抽中','已報到')";
  const used = sid => one(`SELECT COUNT(*) AS n FROM activity_regs WHERE session_id=? AND status IN ${ACTIVE}`, [sid]).n;
  const WK = '日一二三四五六';
  const sesView = s => { const d = new Date(s.starts_at.replace(' ', 'T')), n = used(s.id); return { id: s.id, title: s.title, store: s.store, store_short: short(s.store), starts_at: s.starts_at, ends_at: s.ends_at, capacity: s.capacity, taken: n, left: Math.max(0, s.capacity - n), full: n >= s.capacity, label: `${d.getMonth() + 1}/${p2(d.getDate())}（${WK[d.getDay()]}）${s.starts_at.slice(11, 16)}`, time: `${s.starts_at.slice(11, 16)}～${s.ends_at.slice(11, 16)}` }; };
  const regView = (r, s) => ({ id: r.id, session_id: r.session_id, role: r.role, child_nick: r.child_nick, child_age: r.child_age, child_height: r.child_height, allergy: r.allergy, status: r.status, checkin_code: r.checkin_code, created_at: r.created_at, checked_in_at: r.checked_in_at, paid_at: r.paid_at, session: s ? sesView(s) : null });
  const hidOf = u => (one('SELECT id FROM households WHERE owner_id=? ORDER BY id LIMIT 1', [u.id]) || one('SELECT household_id AS id FROM members WHERE user_id=? ORDER BY household_id LIMIT 1', [u.id]) || {}).id || null;
  const mineReg = (u, id) => { const r = one('SELECT * FROM activity_regs WHERE id=?', [id]); if (!r) return null; const H = myHids(u); return r.user_id === u.id || (r.household_id && H.includes(r.household_id)) ? r : null; };
  const nextCode = sid => { const n = one('SELECT COUNT(*) AS n FROM activity_regs WHERE session_id=?', [sid]).n; return LET[(sid - 1) % LET.length] + p2(n + 1); };

  // 總部活動成效：場次、報名組數（正取＋候補／名額）、報到率、30 天內居家診斷、活動折價券使用、公益金額（報到組數 × 100）
  // season：cur＝本季（2027 Q1）、prev＝上一季（2026 Q4）。滿意度＝活動後問卷 1～5 星平均；帶動成交＝活動券 90 天內用在揪夜安組合包報價的組數與金額（由 coupons、plans 即時算）
  const planCode = c => {
    const b = String(c.used_booking_id || ''), m = b.match(/^demo:(\w+)$/); if (m) return m[1];
    const q = b.match(/^(?:quote|plan):(\d+)/); if (!q) return null;
    const pl = one('SELECT plan_code FROM plans WHERE household_id=? ORDER BY id DESC LIMIT 1', [+q[1]]); return pl ? pl.plan_code : null;
  };
  function kpi(store, season) {
    const prev = season === 'prev';
    const SS = all('SELECT * FROM activity_sessions ORDER BY starts_at').filter(s => (!store || s.store === store) && (prev ? s.starts_at < SEASON0 : s.starts_at >= SEASON0));
    const rows = SS.map(s => {
      const R = all('SELECT * FROM activity_regs WHERE session_id=?', [s.id]);
      const act = R.filter(r => r.status !== '已取消' && r.status !== '未抽中' && r.status !== '候補'), wait = R.filter(r => r.status === '候補'), ck = R.filter(r => r.status === '已報到');
      const diag = ck.filter(r => {
        if (r.diag_at) return r.diag_at <= addD(r.checked_in_at, 30);
        if (!r.household_id) return false;
        return !!one('SELECT 1 AS x FROM assessments WHERE household_id=? AND created_at>=? AND created_at<=? LIMIT 1', [r.household_id, r.checked_in_at, addD(r.checked_in_at, 30) + ' 23:59:59']);
      }).length;
      const CR = ck.length ? all(`SELECT * FROM coupons WHERE reg_id IN (${ck.map(() => '?').join(',')})`, ck.map(r => r.id)) : [];
      const C = CR.map(c => view(c));
      const deal = CR.filter(c => c.used_at && String(c.used_at).slice(0, 10) <= addD(c.issued_at || c.at, KID.days)).map(planCode).filter(x => BP[x]);
      const sv = ck.map(r => r.survey).filter(x => x >= 1 && x <= 5);
      const v = sesView(s);
      return { id: s.id, label: v.label, store: v.store_short, regs: act.length, wait: wait.length, capacity: s.capacity, lit: act.filter(r => r.role === ROLES[0]).length, chk: act.filter(r => r.role === ROLES[1]).length,
        picked: R.filter(r => r.status === '抽中' || r.status === '已報到').length, checked: ck.length, diag, cp_issued: C.length, cp_used: C.filter(c => c.status === '已使用').length,
        sv_n: sv.length, sv_sum: sv.reduce((a, b) => a + b, 0), sv_avg: sv.length ? Math.round(sv.reduce((a, b) => a + b, 0) / sv.length * 10) / 10 : null,
        deal: deal.length, deal_amt: deal.reduce((a, c) => a + BP[c], 0) };
    });
    const sum = k => rows.reduce((a, r) => a + r[k], 0), pk = sum('picked'), ck = sum('checked'), ci = sum('cp_issued'), sn = sum('sv_n');
    return { title: TITLE, season: prev ? 'prev' : 'cur', period: prev ? '2026/10/17～12/05' : '2027/01/09～01/24', sessions: rows.length, regs: sum('regs'), wait: sum('wait'), capacity: sum('capacity'), checked: ck, picked: pk,
      rate: pk ? Math.round(ck / pk * 100) : 0, diag: sum('diag'), diag_rate: ck ? Math.round(sum('diag') / ck * 100) : 0,
      cp_used: sum('cp_used'), cp_issued: ci, cp_rate: ci ? Math.round(sum('cp_used') / ci * 100) : 0, donate: ck * KID.donate,
      sv_n: sn, sv_avg: sn ? Math.round(sum('sv_sum') / sn * 10) / 10 : null, deal: sum('deal'), deal_amt: sum('deal_amt'), rows };
  }

  // ---------- 路由 ----------
  const F = (fn) => (...a) => { prep(); return fn(...a); };
  const R = [
    // 家人：我的折價券（三段：到門市出示、App 預約時自動套用、門市報價時折抵）
    ['GET', /^\/api\/home\/coupons$/, ['family'], F((u, m, b, q) => {
      const L = couponsOf(u), scopes = q && q.get('scopes') ? q.get('scopes').split(',') : null;
      return J({ coupons: L, usable: L.filter(c => c.status === '可使用').length, auto: best(L, scopes), ref_days: refDays() });
    })],
    // 家人：到門市出示後，門市店員掃碼（示範按鈕）
    ['POST', /^\/api\/home\/coupons\/([a-z0-9]+)\/use$/, ['family'], F((u, m) => {
      const c = couponsOf(u).find(x => x.code === m[1]); if (!c) return ERR('找不到這張折價券', 404);
      if (c.status !== '可使用') return ERR('這張折價券已經' + c.status.replace('已', ''), 409);
      if (c.kind !== 'store') return ERR('這張折價券在 App 預約或門市報價時自動折抵', 400);
      run("UPDATE coupons SET used_at=?, status=?, used_note=? WHERE id=?", [now(), c.scope === '周邊好禮' ? '已領取' : '已使用', '門市店員掃碼｜' + fmtD(now()) + (c.scope === '周邊好禮' ? ' 領取' : ' 使用'), c.id]); persist();
      return J({ ok: true });
    })],
    // 門市店員：這個家可在報價時折抵的券
    ['GET', /^\/api\/advisor\/coupons\/(\d+)$/, ['advisor', 'hq'], F((u, m) => {
      const h = one('SELECT id,store FROM households WHERE id=?', [+m[1]]); if (!h) return ERR('找不到家庭', 404);
      if (!storeOk(u, h.store)) return ERR('沒有權限', 403);
      const U = famUsers(h.id); if (!U.length) return J({ coupons: [] });
      const L = all(`SELECT * FROM coupons WHERE (household_id=? OR user_id IN (${U.map(() => '?').join(',')})) ORDER BY id`, [h.id, ...U]).map(c => view(c));
      return J({ coupons: L.filter(c => c.kind === 'quote') });
    })],
    // 門市店員：送出報價時折抵（記使用時間與報價版本）
    ['POST', /^\/api\/advisor\/coupons\/(\d+)\/use$/, ['advisor', 'hq'], F((u, m, b) => {
      const c = one('SELECT * FROM coupons WHERE id=?', [+m[1]]); if (!c) return ERR('找不到這張折價券', 404);
      const hid = +b.hid, h = one('SELECT id,store FROM households WHERE id=?', [hid]); if (!h) return ERR('找不到家庭', 404);
      if (!storeOk(u, h.store)) return ERR('沒有權限', 403);
      if (!(c.household_id === hid || famUsers(hid).includes(c.user_id))) return ERR('這張折價券不是這個家的', 403);
      const v = view(c); if (v.kind !== 'quote') return ERR('這張折價券不是門市報價時折抵', 400);
      if (v.status !== '可使用') return ERR('這張折價券已經' + v.status.replace('已', ''), 409);
      run('UPDATE coupons SET used_at=?, status=?, used_booking_id=?, used_note=? WHERE id=?', [now(), '已使用', 'quote:' + hid + ':v' + (b.ver || ''), short(h.store) + '報價折抵｜' + fmtD(now()), c.id]); persist();
      return J({ ok: true });
    })],
    // 總部：折價券使用張數（依三種用法）
    ['GET', /^\/api\/admin\/coupons$/, ['hq'], F(() => {
      const L = all('SELECT * FROM coupons').map(c => view(c)), by = k => L.filter(c => c.kind === k);
      const n = A => ({ issued: A.length, used: A.filter(c => c.status === '已使用' || c.status === '已領取').length });
      return J({ all: n(L), store: n(by('store')), auto: n(by('auto')), quote: n(by('quote')) });
    })],

    // 家人：活動場次與自己的報名
    ['GET', /^\/api\/kid$/, ['family'], F((u) => {
      const SS = all('SELECT * FROM activity_sessions ORDER BY starts_at').filter(s => s.starts_at >= SEASON0);
      const H = myHids(u), M = all(`SELECT * FROM activity_regs WHERE user_id=?${H.length ? ` OR household_id IN (${H.map(() => '?').join(',')})` : ''} ORDER BY id DESC`, [u.id, ...H]);
      const sid = id => SS.find(s => s.id === id);
      const C = couponsOf(u).filter(c => c.source === '親子活動');
      return J({ title: TITLE, fee: KID.fee, gift: KID.gift, days: KID.days, donate: KID.donate, draw: KID.draw, cancel: KID.cancel, roles: ROLES,
        sessions: SS.map(sesView), regs: M.map(r => Object.assign(regView(r, sid(r.session_id)), { coupon: C.find(c => c.code === 'k' + r.id) || null })),
        me: { name: u.name, phone: u.phone || '' } });
    })],
    ['POST', /^\/api\/kid\/regs$/, ['family'], F((u, m, b) => {
      const s = one('SELECT * FROM activity_sessions WHERE id=?', [+b.session_id]); if (!s) return ERR('請選場次', 400);
      if (!ROLES.includes(b.role)) return ERR('請選一個角色', 400);
      const nick = String(b.child_nick || '').trim().slice(0, 8); if (!nick) return ERR('請填小朋友小名（印在證書上）', 400);
      const age = +b.child_age, ht = +b.child_height;
      if (!Number.isInteger(age) || age < 3 || age > 6) return ERR('對象是 3 歲以上學齡前（3～6 歲）', 400);
      if (!Number.isInteger(ht) || ht < 70 || ht > 160) return ERR('請填身高（公分）', 400);
      const hid = hidOf(u), H = myHids(u);
      if (one(`SELECT 1 AS x FROM activity_regs WHERE (user_id=?${H.length ? ` OR household_id IN (${H.map(() => '?').join(',')})` : ''}) AND status IN ('報名','候補','抽中')`, [u.id, ...H])) return ERR('你已經報名了，可以在「我的活動」查看', 409);
      const status = used(s.id) >= s.capacity ? '候補' : '報名';
      run('INSERT INTO activity_regs(session_id,household_id,user_id,role,child_nick,child_age,child_height,allergy,status,checkin_code,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
        [s.id, hid, u.id, b.role, nick, age, ht, String(b.allergy || '無').trim().slice(0, 30) || '無', status, nextCode(s.id), now()]);
      const id = one('SELECT last_insert_rowid() AS id').id; persist();
      return J({ ok: true, id, status });
    })],
    // 示範：1/05 公布抽籤結果並付款（報名＝抽中；候補維持候補）
    ['POST', /^\/api\/kid\/regs\/(\d+)\/draw$/, ['family'], F((u, m) => {
      const r = mineReg(u, +m[1]); if (!r) return ERR('找不到這筆報名', 404);
      if (r.status === '報名') { run("UPDATE activity_regs SET status='抽中', paid_at=? WHERE id=?", [now(), r.id]); persist(); }
      return J({ ok: true, status: r.status === '報名' ? '抽中' : r.status });
    })],
    ['POST', /^\/api\/kid\/regs\/(\d+)\/cancel$/, ['family'], F((u, m) => {
      const r = mineReg(u, +m[1]); if (!r) return ERR('找不到這筆報名', 404);
      if (!['報名', '候補', '抽中'].includes(r.status)) return ERR('這筆報名不能取消', 409);
      run("UPDATE activity_regs SET status='已取消' WHERE id=?", [r.id]); persist();
      return J({ ok: true });
    })],
    // 門市店員：本門市場次與報名（只顯示報到需要的欄位）
    ['GET', /^\/api\/advisor\/kid$/, ['advisor', 'hq'], F((u) => {
      const SS = all('SELECT * FROM activity_sessions ORDER BY starts_at').filter(s => storeOk(u, s.store) && s.starts_at >= SEASON0);
      const regs = SS.length ? all(`SELECT r.*, u.name AS adult FROM activity_regs r LEFT JOIN users u ON u.id=r.user_id WHERE r.session_id IN (${SS.map(() => '?').join(',')}) AND r.status IN ('抽中','已報到') ORDER BY r.session_id, r.checkin_code`, SS.map(s => s.id)) : [];
      return J({ sessions: SS.map(sesView), regs: regs.map(r => ({ id: r.id, session_id: r.session_id, code: r.checkin_code, role: r.role, child_nick: r.demo ? '示範' : r.child_nick, adult: r.demo ? '示範家庭' : (r.adult || ''), allergy: r.demo ? '' : r.allergy, status: r.status, checked_in_at: r.checked_in_at, demo: !!r.demo })) });
    })],
    // 門市店員：輸入報到碼報到；發 $399 折價券給這個家（限揪夜安組合包、90 天），電子證書開放
    ['POST', /^\/api\/advisor\/kid\/checkin$/, ['advisor', 'hq'], F((u, m, b) => {
      const s = one('SELECT * FROM activity_sessions WHERE id=?', [+b.session_id]); if (!s) return ERR('請選場次', 400);
      if (!storeOk(u, s.store)) return ERR('只能幫自己門市的場次報到', 403);
      const code = String(b.code || '').trim().toUpperCase(); if (!code) return ERR('請輸入報到碼', 400);
      const r = one('SELECT * FROM activity_regs WHERE session_id=? AND checkin_code=?', [s.id, code]);
      if (!r) return ERR('這個場次沒有報到碼 ' + code, 404);
      if (r.status === '已報到') return ERR('報到碼 ' + code + ' 已經報到過了', 409);
      if (r.status !== '抽中') return ERR('報到碼 ' + code + ' 目前是「' + r.status + '」，抽中的家庭才能報到', 409);
      const t = now();
      run("UPDATE activity_regs SET status='已報到', checked_in_at=? WHERE id=?", [t, r.id]);
      if (r.user_id && !one('SELECT 1 AS x FROM coupons WHERE reg_id=?', [r.id])) {
        const v = sesView(s);
        run(`INSERT INTO coupons(user_id,household_id,code,kind,scope,tag,where_txt,face,title,note,amount,source,issued_at,expires_at,status,at,reg_id)
          VALUES(?,?,?,'auto',?,'親子活動','App 預約時自動套用',?,?,?,?,'親子活動',?,?,'可使用',?,?)`,
          [r.user_id, r.household_id, 'k' + r.id, KID.scope, '$' + KID.gift, KID.scope + '折價券', `冬季親子活動｜${v.store_short} ${v.label.replace(/（.*/, '')} 報到`, KID.gift, t, addD(t, KID.days), t, r.id]);
      }
      persist();
      return J({ ok: true, code, child_nick: r.demo ? '示範' : r.child_nick, coupon: r.user_id ? KID.gift : 0 });
    })],
    // 總部：活動成效（即時計算，不含小朋友個資）
    ['GET', /^\/api\/admin\/kid-kpi$/, ['hq'], F((u, m, b, q) => {
      const want = q && q.get('store') ? q.get('store') : null, st = u.store || want;
      return J(Object.assign(kpi(st, q && q.get('season')), { stores: [...new Set(all('SELECT store FROM activity_sessions').map(r => r.store))].map(s => ({ store: s, short: short(s) })), store: st }));
    })],
  ];
  S.add('activity_sessions', SQL, R, () => { prepped = null; prep(); });
  const ready = S.start().then(() => { try { prep(); persist(); } catch (e) { console.warn('S57/S61', e); } });
  window.JJJS61 = { ready, KID, view, kpi, best, short };
})();
