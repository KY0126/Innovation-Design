// 揪居家｜會員中心「我的推薦碼」「保固補貼紀錄」（stage2-referral，2026/12/04 使用者「根據建議實作」）
// 推薦碼（同業做法整理後的方案 1）：好友輸入推薦碼並完成第一次居家評估，雙方各得一張「揪夜安加裝包折價券」；
//   金額與每人上限由總部在企業管理端「推薦碼」修改（預設 $300、20 人，示範值），做法同服務包價格。
//   好友可以輸入家人的推薦碼，也可以輸入校園大使的推薦碼（WZU-0000）；校園大使不拿券，只記在成果裡。
// 補貼：門市店員電腦版的「長照 1966 說明紀錄」（subsidies 資料），門市只提醒、不轉介；家人只看門市說明過什麼（2026/12/19 1966 v2）。
// 載入順序：store4.js 之後。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, myHousehold, J, ERR, parse } = S;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const SQL = `CREATE TABLE IF NOT EXISTS ref_codes (user_id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS referrals (
  id INTEGER PRIMARY KEY, code TEXT NOT NULL, referrer_id INTEGER NOT NULL, referee_id INTEGER UNIQUE, referee_name TEXT,
  demo_stage TEXT, to_referrer INTEGER NOT NULL DEFAULT 0, issued_at TEXT, at TEXT NOT NULL
);
`;
  // coupons 建表只寫在這裡一份；store12.js 讀 S.COUPONS_SQL 再補欄位（12/20 收成一份）
  const COUPONS_SQL = `CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, title TEXT NOT NULL, amount INTEGER NOT NULL, source TEXT, ref_id INTEGER,
  status TEXT NOT NULL DEFAULT '可使用', at TEXT NOT NULL
);`;
  S.COUPONS_SQL = COUPONS_SQL;
  // 示範值，總部可改；12/05 決定事項：折價券效期發券起 180 天（到期前 30、7 天 LINE 提醒）；揪居家加碼送點（全國電子會員點數）完成居家評估 50、完成安裝 100
  const RULE0 = { amount: 300, cap: 20, days: 180, bonus_assess: 50, bonus_install: 100 };
  const rules = () => Object.assign({}, RULE0, parse((one("SELECT value FROM config WHERE key='ref_rules'") || {}).value || '{}') || {});
  const TITLE = '揪夜安加裝包折價券';
  const mask = n => { n = String(n || '').trim(); return n ? n[0] + '○○' : '好友'; };

  // 推薦碼：家人 JJ＋4 碼；校園大使沿用 WZU-0000（store2.js /api/amb/summary）
  function codeOf(u) {
    if (u.role === 'ambassador') return 'WZU-' + String(u.id).padStart(4, '0');
    const r = one('SELECT code FROM ref_codes WHERE user_id=?', [u.id]); if (r) return r.code;
    let n = (u.id * 7919) % 9000 + 1000, c;
    do { c = 'JJ' + n; n = n >= 9999 ? 1000 : n + 1; } while (one('SELECT 1 AS x FROM ref_codes WHERE code=?', [c]));
    run('INSERT INTO ref_codes(user_id,code) VALUES(?,?)', [u.id, c]); return c;
  }
  function ownerOf(code) {
    code = String(code || '').trim().toUpperCase().replace(/\s/g, '');
    const a = /^WZU-?(\d{1,6})$/.exec(code);
    if (a) { const u = one("SELECT id,name,role FROM users WHERE id=? AND role='ambassador'", [+a[1]]); return u ? { u, code: 'WZU-' + a[1].padStart(4, '0') } : null; }
    const r = one('SELECT c.code, u.id, u.name, u.role FROM ref_codes c JOIN users u ON u.id=c.user_id WHERE c.code=?', [code]);
    return r ? { u: { id: r.id, name: r.name, role: r.role }, code: r.code } : null;
  }
  const hhOf = uid => (one('SELECT household_id AS h FROM members WHERE user_id=? ORDER BY household_id LIMIT 1', [uid]) || one('SELECT id AS h FROM households WHERE owner_id=? ORDER BY id LIMIT 1', [uid]) || {}).h || null;
  const assessed = uid => { const h = hhOf(uid); return !!(h && one('SELECT 1 AS x FROM assessments WHERE household_id=? LIMIT 1', [h])); };
  const booked = uid => { const h = hhOf(uid); return !!(h && (one('SELECT 1 AS x FROM bookings WHERE household_id=? LIMIT 1', [h]) || (one('SELECT phase FROM households WHERE id=?', [h]) || {}).phase >= 1)); };
  function stage(r) {
    if (r.issued_at) return '已發券';
    if (!r.referee_id) return r.demo_stage || '已輸入推薦碼';
    if (assessed(r.referee_id)) return '已評估';
    if (booked(r.referee_id)) return '已預約';
    return '已輸入推薦碼';
  }
  const note = (uid, title, body) => { const h = hhOf(uid); if (!h) return; try { run('INSERT INTO notifications(household_id,audience,channel,kind,title,body,link,created_at) VALUES(?,?,?,?,?,?,?,?)', [h, 'owner', 'App', 'ref', title, body || '', 'ref', now()]); } catch (e) { } };
  // 好友完成第一次居家評估就發券（同業：有消費或完成指定動作才發，避免灌人頭）
  function settle() {
    const R = rules(); let changed = false;
    for (const r of all('SELECT r.*, u.role AS rrole, u.name AS rname FROM referrals r JOIN users u ON u.id=r.referrer_id WHERE r.issued_at IS NULL AND r.referee_id IS NOT NULL')) {
      if (!assessed(r.referee_id)) continue;
      const t = now(), give = r.rrole === 'family' && (one('SELECT COUNT(*) AS n FROM referrals WHERE referrer_id=? AND to_referrer=1', [r.referrer_id]).n < R.cap);
      run('INSERT INTO coupons(user_id,title,amount,source,ref_id,at) VALUES(?,?,?,?,?,?)', [r.referee_id, TITLE, R.amount, '輸入' + mask(r.rname) + '的推薦碼', r.id, t]);
      note(r.referee_id, '你得到一張 $' + R.amount + ' ' + TITLE, '完成居家評估，折價券已放進「我的折價券」');
      if (give) { run('INSERT INTO coupons(user_id,title,amount,source,ref_id,at) VALUES(?,?,?,?,?,?)', [r.referrer_id, TITLE, R.amount, '推薦好友 ' + mask(r.referee_name), r.id, t]); note(r.referrer_id, '好友完成居家評估，你得到一張 $' + R.amount + ' 折價券', ''); }
      run('UPDATE referrals SET issued_at=?, to_referrer=? WHERE id=?', [t, give ? 1 : 0, r.id]); changed = true;
    }
    if (changed) persist();
  }
  const rec = r => ({ id: r.id, name: mask(r.referee_name), at: String(r.at).slice(0, 10).replace(/-/g, '/'), stage: stage(r), mine: !!r.to_referrer, capped: !!r.issued_at && !r.to_referrer });

  // 補貼：長照 1966 說明紀錄（told、asked、items、why、by、ai、sent、secs、log；舊的 req／ref／ok 欄位保留不刪）
  const subOf = h => parse((one('SELECT data FROM subsidies WHERE household_id=?', [h]) || {}).data || '{}') || {};
  const subSet = (h, d, by) => run("INSERT OR REPLACE INTO subsidies(household_id,data,updated_by,updated_at) VALUES(?,?,?,datetime('now','localtime'))", [h, JSON.stringify(d), by]);

  S.add('referrals', SQL + '\n' + COUPONS_SQL, [
    ['GET', /^\/api\/ref\/me$/, ['family'], (u) => {
      settle();
      const R = rules(), mine = all('SELECT * FROM referrals WHERE referrer_id=? ORDER BY id DESC', [u.id]).map(rec);
      const e = one('SELECT r.*, u.name AS rname, u.role AS rrole FROM referrals r JOIN users u ON u.id=r.referrer_id WHERE r.referee_id=?', [u.id]);
      const can = !e && !assessed(u.id);
      const DAY = 864e5, t0 = Date.now(), ymd = d => `${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())}`;
      const C = all('SELECT id,title,amount,source,status,at FROM coupons WHERE user_id=? ORDER BY id DESC', [u.id]).map(c => {
        const ex = new Date(new Date(String(c.at).replace(' ', 'T')).getTime() + R.days * DAY), left = Math.ceil((ex.getTime() - t0) / DAY);
        return { ...c, expires: ymd(ex), left, status: c.status === '可使用' && left < 0 ? '已過期' : c.status };
      });
      persist();
      return J({ code: codeOf(u), rules: R, records: mine, got: mine.filter(x => x.mine).length, coupons: C,
        entered: e ? { code: e.code, by: e.rrole === 'ambassador' ? '校園大使' + e.rname : mask(e.rname), stage: stage(e) } : null,
        canEnter: can, why: e ? '' : can ? '' : '推薦碼要在第一次居家評估前輸入' });
    }],
    ['POST', /^\/api\/ref\/enter$/, ['family'], (u, m, b) => {
      if (one('SELECT 1 AS x FROM referrals WHERE referee_id=?', [u.id])) return ERR('你已經輸入過推薦碼', 409);
      if (assessed(u.id)) return ERR('推薦碼要在第一次居家評估前輸入', 400);
      const o = ownerOf(b.code); if (!o) return ERR('找不到這個推薦碼，請再確認一次', 404);
      if (o.u.id === u.id) return ERR('不能輸入自己的推薦碼', 400);
      const h = hhOf(u.id); if (h && one('SELECT 1 AS x FROM members WHERE household_id=? AND user_id=?', [h, o.u.id])) return ERR('同一個家庭的家人不能互相推薦', 400);
      run('INSERT INTO referrals(code,referrer_id,referee_id,referee_name,at) VALUES(?,?,?,?,?)', [o.code, o.u.id, u.id, u.name, now()]); persist();
      return J({ ok: true, by: o.u.role === 'ambassador' ? '校園大使' + o.u.name : mask(o.u.name), amount: rules().amount });
    }],
    ['GET', /^\/api\/ref\/amb$/, ['ambassador'], (u) => { settle(); const L = all('SELECT * FROM referrals WHERE referrer_id=? ORDER BY id DESC', [u.id]).map(rec); return J({ code: codeOf(u), records: L, done: L.filter(x => x.stage === '已發券').length }); }],
    ['GET', /^\/api\/admin\/ref$/, ['hq'], (u) => {
      settle();
      const L = all('SELECT r.*, a.name AS referrer, a.role AS rrole FROM referrals r JOIN users a ON a.id=r.referrer_id ORDER BY r.id DESC').map(r => { const h = hhOf(r.referee_id || r.referrer_id), st = h ? (one('SELECT store FROM households WHERE id=?', [h]) || {}).store : null; return { ...rec(r), code: r.code, referrer: r.rrole === 'ambassador' ? '校園大使 ' + r.referrer : r.referrer, store: st || '' }; }).filter(x => !u.store || x.store === u.store);
      const n = one('SELECT COUNT(*) AS n, COALESCE(SUM(amount),0) AS s FROM coupons WHERE ref_id IS NOT NULL'); // S57：coupons 也存其他折價券，這裡只算推薦好友券
      return J({ rules: rules(), defaults: RULE0, items: L, coupons: n.n, total: n.s, edit: !u.store });
    }],
    ['PUT', /^\/api\/admin\/ref-rules$/, ['hq'], (u, m, b) => {
      if (u.store) return ERR('推薦碼規則由總部設定', 403);
      const P = rules();
      for (const [k, lo, hi, msg] of [['amount', 0, 5000, '折價券金額要是 0 到 5,000 的整數'], ['cap', 1, 200, '每人上限要是 1 到 200 的整數'], ['days', 30, 730, '折價券效期要是 30 到 730 天'], ['bonus_assess', 0, 1000, '加碼點數要是 0 到 1,000 的整數'], ['bonus_install', 0, 1000, '加碼點數要是 0 到 1,000 的整數']]) {
        if (b[k] === undefined || b[k] === '') continue; const n = Number(b[k]); if (!Number.isInteger(n) || n < lo || n > hi) return ERR(msg, 400); P[k] = n;
      }
      run("INSERT INTO config(key,value,updated_at) VALUES('ref_rules',?,datetime('now','localtime')) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at", [JSON.stringify(P)]); persist();
      return J({ ok: true, rules: P });
    }],
    // 保固補貼紀錄：補貼的部分（1966 v2，2026/12/19 使用者「照這樣改」：門市只提醒、不轉介；家人只看門市說明過什麼）
    ['GET', /^\/api\/home\/subsidy$/, ['family'], async (u) => {
      const h = await myHousehold(u), d = h ? subOf(h) : {};
      return J({ data: d.told ? { told: true, at: d.at, items: d.items || [], other: d.other || '', sent: !!d.sent } : {} });
    }],
    // 門市店員電腦版：長照 1966 說明紀錄（勾選、選單、揪揪說明快照，留 log 給 1966-6 復盤）
    ['GET', /^\/api\/svc\/subsidy$/, ['advisor', 'hq'], (u) => {
      const L = all('SELECT s.household_id AS hid, s.data, s.updated_at, h.elder_name, h.store, o.name AS owner FROM subsidies s JOIN households h ON h.id=s.household_id LEFT JOIN users o ON o.id=h.owner_id ORDER BY s.updated_at DESC')
        .filter(r => !u.store || r.store === u.store).map(r => ({ hid: r.hid, household: r.elder_name + '家', owner: r.owner, store: r.store, d: parse(r.data) || {}, at: r.updated_at })).filter(r => r.d.told || (r.d.log && r.d.log.length));
      // 12/19 1966-5：說明人員選單用同門市的門市店員（門市有班表後改帶值班的人）
      const staff = all("SELECT id, name FROM users WHERE role='advisor' AND (? IS NULL OR store=?) ORDER BY id", [u.store || null, u.store || null]);
      return J({ items: L, staff });
    }],
    ['POST', /^\/api\/svc\/subsidy$/, ['advisor', 'hq'], (u, m, b) => {
      const h = +b.hid, r = one('SELECT store FROM households WHERE id=?', [h]); if (!r) return ERR('找不到家庭', 404);
      if (u.store && r.store !== u.store) return ERR('沒有權限', 403);
      if (b.a !== 'told') return ERR('不支援的動作', 400);
      const s = (v, n) => typeof v === 'string' ? v.replace(/09\d{2}[- ]?\d{3}[- ]?\d{3}/g, '［電話］').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '［Email］').replace(/[A-Z][12]\d{8}/g, '［身分證］').trim().slice(0, n) : '';
      const ITEMS = ['居家無障礙改善', '輔具', '照顧服務', '喘息服務', '交通接送', '其他'];
      const WHY = ['長輩跌倒過', '行動變慢', '剛出院回家', '照顧的人忙不過來', '想省改善的錢', '先了解看看'];
      const items = (Array.isArray(b.items) ? b.items : []).filter(x => ITEMS.includes(x)).filter((x, i, a) => a.indexOf(x) === i);
      // 說明人員：要是同店的門市店員，沒傳或不符就用登入者
      const p = b.by != null && one("SELECT id,name,store,role FROM users WHERE id=? AND role IN ('advisor','hq')", [+b.by]);
      const by = p && (!r.store || !p.store || p.store === r.store) ? { id: p.id, name: p.name } : { id: u.id, name: u.name };
      const ai = b.ai && typeof b.ai === 'object' ? { say: s(b.ai.say, 400), qa: (Array.isArray(b.ai.qa) ? b.ai.qa : []).slice(0, 5).map(x => ({ q: s(x && x.q, 300), t: s(x && x.t, 300), via: x && x.via === 'gemini' ? 'gemini' : 'rule' })).filter(x => x.q) } : null;
      const rec = {
        told: b.told !== false, asked: !!b.asked, items, other: items.includes('其他') ? s(b.other, 40) : '',
        why: WHY.includes(b.why) ? b.why : '', by, ai, sent: !!b.sent,
        secs: Math.max(0, Math.min(3600, Math.round(+b.secs || 0))), at: now().slice(0, 16), rec_by: { id: u.id, name: u.name },
      };
      const d = subOf(h), log = (Array.isArray(d.log) ? d.log : []).concat([rec]).slice(-20);
      const out = Object.assign(d, rec, { log }); subSet(h, out, u.id); persist();
      return J({ ok: true, data: out });
    }],
  ], () => {
    // 示範資料：陳小姐（chen）推薦過 2 位已完成居家評估的好友與 1 位剛預約的好友；李小姐（li）有推薦碼，給陳小姐輸入試走
    const c = one("SELECT id,name,role FROM users WHERE email='chen@example.com'"), li = one("SELECT id,name,role FROM users WHERE email='li@example.com'");
    if (li) codeOf(li);
    if (!c) return; const code = codeOf(c);
    for (const [em, at] of [['huang@example.com', '2026-11-18 10:20:00'], ['zhou@example.com', '2026-11-26 15:40:00']]) {
      const f = one('SELECT id,name FROM users WHERE email=?', [em]); if (f) run('INSERT OR IGNORE INTO referrals(code,referrer_id,referee_id,referee_name,at) VALUES(?,?,?,?,?)', [code, c.id, f.id, f.name, at]);
    }
    run("INSERT INTO referrals(code,referrer_id,referee_id,referee_name,demo_stage,at) VALUES(?,?,NULL,'王小姐','已預約','2026-12-02 19:05:00')", [code, c.id]);
  });

  window.JJJREF = { rules: () => { try { return rules(); } catch (e) { return Object.assign({}, RULE0); } } };
})();
