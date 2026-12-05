// 揪居家｜S14 校園大使：5 段拍攝模板送審、開團（方案 A：大使開團、全國電子收款出貨）（12/05 使用者定稿）
// 規則：大使不經手貨款，結帳、發票、出貨都在全國電子；獎勵用點數（固定點數，不抽成）；團購頁標「合作」與賣家統一編號。
// 試點只開揪夜安商品（R12）。成團人數、折扣、天數、點數都存 config，企業管理端可改（數字待使用者定案）。
// 載入順序：store7.js 之後；實用版不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const p2 = n => String(n).padStart(2, '0');
  const fmt = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
  const now = () => fmt(new Date());
  const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  // 試點可開團的揪夜安商品（價格與線上購物 store3.js SHOP 同一份）
  const GB_SKU = { light: ['感應夜燈', 390, 'pk/p_nightlight.jpg'], strip: ['門檻提示燈條', 590, 'pk/p_lightstrip.jpg'], mat: ['止滑地墊', 350, 'pk/p_antislip.jpg'], rail: ['起身扶手（含師傅安裝）', 2800, 'pk/p_rail.jpg'] };
  const DEF = { min: 10, disc: 90, days: 7, pt_visit: 50, pt_video: 100, pt_group: 200, keyword: '夜燈' };
  const cfg = () => ({ ...DEF, ...(parse((one("SELECT value FROM config WHERE key='gb_cfg'") || {}).value) || {}) });
  // 送審前自動檢查（前端 amb8.js 用同一套規則顯示）
  const BAN = ['保證', '絕對不會', '一定不會', '百分之百', '100%', '治療', '根治'];
  const clipCheck = (segs, subs, checks) => {
    const L = (subs || []).map(s => String(s || '').trim());
    const r = [];
    r.push({ k: 'segs', t: '5 段結構齊全', ok: (segs || []).filter(Boolean).length === 5 });
    const long = L.map((s, i) => [i, s.replace(/[\s，。、！？「」]/g, '').length]).filter(([, n]) => n > 14);
    r.push({ k: 'len', t: '字幕每句簡短（14 字以內）', ok: !long.length, m: long.length ? `第 ${long[0][0] + 1} 段字幕太長，請拆成兩句` : '' });
    r.push({ k: 'coop', t: '標示「合作」', ok: !!(checks || {}).e });
    const bad = L.map((s, i) => [i, BAN.find(w => s.includes(w))]).filter(([, w]) => w);
    r.push({ k: 'ban', t: '沒有保證效果的字眼', ok: !bad.length, m: bad.length ? `第 ${bad[0][0] + 1} 段有「${bad[0][1]}」，請改成「晚上走得比較安心」這類說法` : '' });
    r.push({ k: 'face', t: '看不到長輩的臉', ok: !!(checks || {}).b });
    return r;
  };
  S.clipCheck = clipCheck;
  const gbRow = g => {
    const n = (one("SELECT COUNT(*) AS n FROM group_orders WHERE gb_id=? AND status<>'已取消'", [g.id]) || {}).n || 0;
    const items = (parse(g.skus) || []).filter(k => GB_SKU[k]).map(k => ({ sku: k, n: GB_SKU[k][0], price: GB_SKU[k][1], img: GB_SKU[k][2] }));
    const list = items.reduce((a, b) => a + b.price, 0);
    return { ...g, skus: items.map(i => i.sku), items, joined: n, list, price: Math.round(list * g.disc / 100) };
  };
  // 到期結算：滿人數 → 已成團（大使加點）；沒滿 → 未成團（不扣款、不出貨）
  const settle = () => {
    const t = now();
    all("SELECT * FROM group_buys WHERE status='進行中' AND ends<?", [t]).forEach(g => {
      const r = gbRow(g);
      if (r.joined >= g.min_n) run("UPDATE group_buys SET status='已成團', points=? WHERE id=?", [cfg().pt_group, g.id]);
      else { run("UPDATE group_buys SET status='未成團' WHERE id=?", [g.id]); run("UPDATE group_orders SET status='未成團，不扣款' WHERE gb_id=? AND status='已參團'", [g.id]); }
    });
  };
  const SQL = `CREATE TABLE IF NOT EXISTS group_buys (
  id INTEGER PRIMARY KEY, amb_id INTEGER NOT NULL, title TEXT NOT NULL, skus TEXT NOT NULL, keyword TEXT,
  min_n INTEGER NOT NULL, disc INTEGER NOT NULL, starts TEXT NOT NULL, ends TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '進行中', points INTEGER NOT NULL DEFAULT 0, views INTEGER NOT NULL DEFAULT 0, comments INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS group_orders (
  id INTEGER PRIMARY KEY, gb_id INTEGER NOT NULL, user_id INTEGER NOT NULL, amount INTEGER NOT NULL,
  pickup TEXT, status TEXT NOT NULL DEFAULT '已參團', created_at TEXT NOT NULL, UNIQUE(gb_id, user_id)
);
CREATE TABLE IF NOT EXISTS amb_clips (
  video_id INTEGER PRIMARY KEY, segs TEXT NOT NULL, subs TEXT NOT NULL, auto TEXT NOT NULL, file TEXT
);`;
  // 示範資料：小安一團進行中（7／10），讓畫面一打開就有東西
  const seed = () => {
    const a = one("SELECT id FROM users WHERE email='amb@example.com'"); if (!a) return;
    const d = new Date(), e = new Date(d.getTime() + 3 * 864e5), s = new Date(d.getTime() - 4 * 864e5);
    run("INSERT INTO group_buys(amb_id,title,skus,keyword,min_n,disc,starts,ends,status,views,comments,created_at) VALUES(?,?,?,?,?,?,?,?,'進行中',1920,64,?)",
      [a.id, '揪夜安夜燈組', JSON.stringify(['light', 'strip']), DEF.keyword, DEF.min, DEF.disc, fmt(s), fmt(e), fmt(s)]);
    const gid = (one('SELECT MAX(id) AS id FROM group_buys') || {}).id;
    // 7 位示範參團者（不對應真實帳號，user_id 用負數，不會和登入帳號衝突）
    for (let i = 1; i <= 7; i++) run("INSERT INTO group_orders(gb_id,user_id,amount,pickup,status,created_at) VALUES(?,?,?,?,'已參團',?)", [gid, -i, Math.round(980 * DEF.disc / 100), i % 2 ? '宅配' : '民族店取貨', fmt(s)]);
  };
  S.add('group_buys', SQL, [
    ['GET', /^\/api\/gb\/cfg$/, null, () => J({ cfg: cfg(), skus: Object.entries(GB_SKU).map(([k, v]) => ({ sku: k, n: v[0], price: v[1], img: v[2] })) })],
    ['PUT', /^\/api\/gb\/cfg$/, ['hq'], (u, m, b) => {
      const c = cfg(), n = (k, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+b[k] || c[k])));
      const v = { min: n('min', 2, 100), disc: n('disc', 50, 99), days: n('days', 1, 30), pt_visit: n('pt_visit', 0, 1000), pt_video: n('pt_video', 0, 1000), pt_group: n('pt_group', 0, 2000), keyword: String(b.keyword || c.keyword).slice(0, 8) };
      run("INSERT OR REPLACE INTO config(key,value) VALUES('gb_cfg',?)", [JSON.stringify(v)]); persist(); return J({ cfg: v });
    }],
    // 大使：送審（5 段＋7 項確認＋自動檢查），不通過的自動檢查直接擋下
    ['POST', /^\/api\/amb\/clips$/, ['ambassador'], (u, m, b) => {
      const ck = b.checks || {}; if (!['a', 'b', 'c', 'd', 'e', 'f', 'g'].every(k => ck[k])) return ERR('拍攝前確認 7 項都要勾選', 400);
      const segs = (b.segs || []).slice(0, 5).map(Boolean), subs = (b.subs || []).slice(0, 5).map(s => String(s || '').slice(0, 40));
      const auto = clipCheck(segs, subs, ck); const bad = auto.find(x => !x.ok); if (bad) return ERR(bad.m || ('自動檢查沒通過：' + bad.t), 400);
      run('INSERT INTO video_tasks(user_id,household_id,topic,checks,created_at) VALUES(?,?,?,?,?)', [u.id, null, String(b.topic || '').slice(0, 40), JSON.stringify(ck), now()]);
      const id = (one('SELECT MAX(id) AS id FROM video_tasks') || {}).id;
      run('INSERT OR REPLACE INTO amb_clips(video_id,segs,subs,auto,file) VALUES(?,?,?,?,?)', [id, JSON.stringify(segs), JSON.stringify(subs), JSON.stringify(auto), String(b.file || '').slice(0, 80)]);
      persist(); return J({ id, auto });
    }],
    ['POST', /^\/api\/amb\/clip-check$/, ['ambassador'], (u, m, b) => J({ auto: clipCheck(b.segs, b.subs, b.checks) })],
    // 大使：首頁與成果（點數＝已確認觀察＋已上架影片＋已成團）
    ['GET', /^\/api\/amb\/home$/, ['ambassador'], (u) => {
      settle(); const c = cfg();
      const V = all('SELECT v.*, c.subs, c.file FROM video_tasks v LEFT JOIN amb_clips c ON c.video_id=v.id WHERE v.user_id=? ORDER BY v.id DESC', [u.id]);
      const O = all('SELECT * FROM amb_visits WHERE user_id=? ORDER BY id DESC', [u.id]);
      const G = all('SELECT * FROM group_buys WHERE amb_id=? ORDER BY id DESC', [u.id]).map(gbRow);
      const log = [];
      O.filter(v => v.status === '已確認').forEach(v => log.push({ d: v.reviewed_at || v.created_at, t: '陪同居家觀察｜' + v.family, p: v.points || c.pt_visit, s: '已入帳' }));
      V.filter(v => v.status === '已上架').forEach(v => log.push({ d: v.reviewed_at || v.created_at, t: '短影音上架｜' + v.topic, p: c.pt_video, s: '已入帳' }));
      G.forEach(g => log.push({ d: g.ends, t: '團購成團｜' + g.title, p: g.status === '已成團' ? g.points : c.pt_group, s: g.status === '已成團' ? '已入帳' : g.status === '進行中' ? '成團後入帳' : '未成團，不入帳' }));
      log.sort((a, b) => String(b.d).localeCompare(String(a.d)));
      const pts = log.filter(x => x.s === '已入帳').reduce((a, b) => a + b.p, 0);
      return J({ code: 'WZU-' + String(u.id).padStart(4, '0'), school: '文藻外語大學', cfg: c, videos: V.map(v => ({ ...v, subs: parse(v.subs) || [] })), visits: O, groups: G, log, points: pts });
    }],
    ['POST', /^\/api\/gb$/, ['ambassador'], (u, m, b) => {
      const c = cfg(), skus = (b.skus || []).filter(k => GB_SKU[k]); if (!skus.length) return ERR('至少選一件揪夜安商品', 400);
      if (one("SELECT 1 AS x FROM group_buys WHERE amb_id=? AND status='進行中'", [u.id])) return ERR('同時只能開一團；等這團結束再開下一團', 400);
      const d = new Date(), e = new Date(d.getTime() + c.days * 864e5);
      const title = skus.length > 1 ? '揪夜安夜燈組' : GB_SKU[skus[0]][0];
      run("INSERT INTO group_buys(amb_id,title,skus,keyword,min_n,disc,starts,ends,status,created_at) VALUES(?,?,?,?,?,?,?,?,'進行中',?)", [u.id, title, JSON.stringify(skus), c.keyword, c.min, c.disc, fmt(d), fmt(e), now()]);
      const id = (one('SELECT MAX(id) AS id FROM group_buys') || {}).id; persist(); return J({ id });
    }],
    // 團購頁：家人從 LINE 打開（不用登入也能看；參團要登入）
    ['GET', /^\/api\/gb\/(\d+)$/, 'any', (u, m) => {
      settle(); const g = one('SELECT g.*, a.name AS amb FROM group_buys g JOIN users a ON a.id=g.amb_id WHERE g.id=?', [+m[1]]); if (!g) return ERR('找不到這個團購', 404);
      const mine = u ? one('SELECT status, pickup FROM group_orders WHERE gb_id=? AND user_id=?', [g.id, u.id]) : null;
      return J({ gb: { ...gbRow(g), amb: g.amb }, mine, seller: { name: '全國電子股份有限公司', note: '結帳、發票與出貨由全國電子線上購物處理' } });
    }],
    ['POST', /^\/api\/gb\/(\d+)\/join$/, ['family'], (u, m, b) => {
      settle(); const g = one('SELECT * FROM group_buys WHERE id=?', [+m[1]]); if (!g) return ERR('找不到這個團購', 404);
      if (g.status !== '進行中') return ERR('這團已經' + g.status, 400);
      if (one('SELECT 1 AS x FROM group_orders WHERE gb_id=? AND user_id=?', [g.id, u.id])) return ERR('你已經參加這一團', 400);
      const r = gbRow(g);
      run("INSERT INTO group_orders(gb_id,user_id,amount,pickup,status,created_at) VALUES(?,?,?,?,'已參團',?)", [g.id, u.id, r.price, b.pickup === '宅配' ? '宅配' : '民族店取貨', now()]);
      if (r.joined + 1 >= g.min_n) { run("UPDATE group_buys SET status='已成團', points=? WHERE id=?", [cfg().pt_group, g.id]); run("UPDATE group_orders SET status='已成團，待結帳' WHERE gb_id=? AND status='已參團'", [g.id]); }
      persist(); return J({ ok: true, joined: r.joined + 1, formed: r.joined + 1 >= g.min_n });
    }],
    ['POST', /^\/api\/gb\/(\d+)\/leave$/, ['family'], (u, m) => {
      const o = one('SELECT status FROM group_orders WHERE gb_id=? AND user_id=?', [+m[1], u.id]); if (!o) return ERR('你沒有參加這一團', 400);
      if (o.status !== '已參團') return ERR('已成團，請到線上購物的訂單取消', 400);
      run('DELETE FROM group_orders WHERE gb_id=? AND user_id=?', [+m[1], u.id]); persist(); return J({ ok: true });
    }],
    ['GET', /^\/api\/admin\/gb$/, ['hq', 'advisor'], () => { settle(); return J({ cfg: cfg(), groups: all('SELECT g.*, a.name AS amb FROM group_buys g JOIN users a ON a.id=g.amb_id ORDER BY g.id DESC').map(gbRow) }); }],
  ], seed);
})();
