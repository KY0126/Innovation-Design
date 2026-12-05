// 揪居家｜診斷結果「先存起來／送門市店員報價」（12/05 定稿 F_S05，使用者「照這樣改」）
// 家人看完結果可以先存起來（未送出：只有家人看得到，門市店員端看不到），想好了再送門市店員報價（已送出：門市店員電腦版「售後與待辦 › 家人送來的居家評估」看得到）。
// 送出時一起帶上：診斷結果、AR 尺寸筆數、「之後還可以加」勾了加入詢問的項目。載入順序：store5.js 之後；實用版不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, myHousehold, J, ERR, parse } = S;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const SQL = `CREATE TABLE IF NOT EXISTS diag_sends (
  household_id INTEGER PRIMARY KEY, status TEXT NOT NULL DEFAULT '未送出', home TEXT, title TEXT, ar_n INTEGER, asks TEXT,
  saved_at TEXT, sent_at TEXT, by_user INTEGER
);`;
  const ASKN = { morning: '晨起平安確認', power: '用電異常提醒', appl: '家電保養、換新' };
  const out = r => r ? { status: r.status, home: r.home, title: r.title, ar_n: r.ar_n, asks: parse(r.asks) || [], saved_at: r.saved_at, sent_at: r.sent_at } : null;
  S.add('diag_sends', SQL, [
    ['GET', /^\/api\/diag\/me$/, ['family'], async (u) => { const h = await myHousehold(u); return J({ data: h ? out(one('SELECT * FROM diag_sends WHERE household_id=?', [h])) : null }); }],
    // 先存起來：未送出（已送出的不會退回未送出）
    ['POST', /^\/api\/diag\/save$/, ['family'], async (u, m, b) => {
      const h = await myHousehold(u); if (!h) return ERR('找不到家庭', 404);
      const home = b.home === 'mine' ? 'mine' : 'parents', r = one('SELECT status FROM diag_sends WHERE household_id=?', [h]);
      if (r) run('UPDATE diag_sends SET home=?,saved_at=?,by_user=? WHERE household_id=?', [home, now(), u.id, h]);
      else run("INSERT INTO diag_sends(household_id,status,home,saved_at,by_user) VALUES(?,'未送出',?,?,?)", [h, home, now(), u.id]);
      persist(); return J({ ok: true, data: out(one('SELECT * FROM diag_sends WHERE household_id=?', [h])) });
    }],
    // 送門市店員報價：已送出，門市店員端才看得到
    ['POST', /^\/api\/diag\/send$/, ['family'], async (u, m, b) => {
      const h = await myHousehold(u); if (!h) return ERR('找不到家庭', 404);
      const asks = (Array.isArray(b.asks) ? b.asks : []).filter(k => ASKN[k]);
      const ar = Math.max(0, Math.min(20, +b.ar_n || 0)), title = String(b.title || '').slice(0, 60);
      if (one('SELECT 1 AS x FROM diag_sends WHERE household_id=?', [h])) run("UPDATE diag_sends SET status='已送出',title=?,ar_n=?,asks=?,sent_at=?,by_user=? WHERE household_id=?", [title, ar, JSON.stringify(asks), now(), u.id, h]);
      else run("INSERT INTO diag_sends(household_id,status,home,title,ar_n,asks,saved_at,sent_at,by_user) VALUES(?,'已送出','parents',?,?,?,?,?,?)", [h, title, ar, JSON.stringify(asks), now(), now(), u.id]);
      persist(); return J({ ok: true, data: out(one('SELECT * FROM diag_sends WHERE household_id=?', [h])) });
    }],
    // 門市店員電腦版：只列已送出的；門市店員只看自己門市
    ['GET', /^\/api\/svc\/diag$/, ['advisor', 'hq'], (u) => {
      const L = all("SELECT d.*, h.elder_name, h.store, o.name AS owner FROM diag_sends d JOIN households h ON h.id=d.household_id LEFT JOIN users o ON o.id=h.owner_id WHERE d.status='已送出' ORDER BY d.sent_at DESC")
        .filter(r => !u.store || r.store === u.store)
        .map(r => ({ hid: r.household_id, household: r.elder_name + '家', owner: r.owner, store: r.store, ...out(r), ask_names: (parse(r.asks) || []).map(k => ASKN[k]), booked: !!one("SELECT 1 AS x FROM bookings WHERE household_id=? AND kind='門市諮詢' AND status!='已取消'", [r.household_id]) }));
      return J({ items: L });
    }],
  ]);
})();
