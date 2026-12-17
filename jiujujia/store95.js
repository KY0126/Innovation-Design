// 揪居家｜S95 報名活動：報名與「開放時通知我」存進資料庫（2026/12/17 使用者「照這樣改」）
// act95_regs：可報名的活動（揪夜安夜間防跌體驗）報名紀錄；門市店員在 App 看同一份名單。
// act95_wants：擴展中活動（揪食光三代安心共煮、揪全家老屋安心講座）登記「開放時通知我」，多存通知管道、方便時段、人數，
//   同時寫進既有 notify_regs（store7），會員中心「我登記的通知」一起列出、一起取消。
// 地點只開試點三家門市；目前場次都在高雄民族店。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const SQL = `CREATE TABLE IF NOT EXISTS act95_regs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, act TEXT NOT NULL, sess TEXT NOT NULL,
  people INTEGER NOT NULL DEFAULT 1, name TEXT, status TEXT NOT NULL DEFAULT '已報名', at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS act95_wants (
  user_id INTEGER NOT NULL, act TEXT NOT NULL, ch TEXT, times TEXT, size TEXT, at TEXT NOT NULL,
  PRIMARY KEY (user_id, act)
);`;
  // 場次與名額（示範）；擴展中活動的場次在營運階段切到擴展期才開放
  const SESS = {
    night: [['n1', '01/16（六）10:00', 8], ['n2', '01/16（六）14:00', 8], ['n3', '01/23（六）10:00', 8]],
    cook: [['c1', '02/20（六）10:00', 10], ['c2', '02/21（日）14:00', 10]],
    talk: [['t1', '02/27（六）14:00', 20]]
  };
  const TITLE = { cook: '三代安心共煮｜揪食光', talk: '老屋安心講座｜揪全家' };
  const BASE = { cook: 85, talk: 51 }; // 示範：其他會員已登記的人數
  const STAFF = ['advisor', 'hq'];
  const taken = (act, sid) => (one("SELECT COALESCE(SUM(people),0) AS n FROM act95_regs WHERE act=? AND sess=? AND status<>'已取消'", [act, sid]) || {}).n || 0;
  const summary = (u) => {
    const sess = {}; Object.entries(SESS).forEach(([a, L]) => { sess[a] = L.map(([id, label, cap]) => { const t = taken(a, id); return { id, label, cap, left: Math.max(0, cap - t) }; }); });
    const want = {}; Object.keys(BASE).forEach(a => { want[a] = BASE[a] + ((one('SELECT COUNT(*) AS n FROM act95_wants WHERE act=?', [a]) || {}).n || 0); });
    const mine = u ? all("SELECT id,act,sess,people,status,at FROM act95_regs WHERE user_id=? AND status<>'已取消' ORDER BY id DESC", [u.id]) : [];
    const wants = u ? all('SELECT act,ch,times,size,at FROM act95_wants WHERE user_id=?', [u.id]) : [];
    return { sess, want, mine, wants };
  };
  S.add('act95', SQL, [
    ['GET', /^\/api\/act95$/, 'any', (u) => {
      if (!u) return ERR('請先登入', 401);
      // 在「我登記的通知」取消的，這裡也一起拿掉
      try { run("DELETE FROM act95_wants WHERE user_id=? AND NOT EXISTS (SELECT 1 FROM notify_regs n WHERE n.user_id=act95_wants.user_id AND n.feature='a95'||act95_wants.act)", [u.id]); } catch (e) { }
      return J(summary(u));
    }],
    ['POST', /^\/api\/act95\/reg$/, 'any', (u, m, b) => {
      if (!u) return ERR('請先登入', 401);
      const act = String(b.act || ''), L = SESS[act]; if (!L) return ERR('找不到活動', 404);
      const ph = Math.max(0, +b.phase || 0); if (act !== 'night' && ph < 1) return ERR('這個活動還在擴展中，開放後才能報名', 400);
      const s = L.find(x => x[0] === b.sess); if (!s) return ERR('請選場次', 400);
      const people = Math.max(1, Math.min(4, b.people | 0 || 1));
      if (one("SELECT id FROM act95_regs WHERE user_id=? AND act=? AND status<>'已取消'", [u.id, act])) return ERR('你已經報名這個活動了', 400);
      if (taken(act, s[0]) + people > s[2]) return ERR('這個場次名額不夠了，請換一場', 400);
      run('INSERT INTO act95_regs(user_id,act,sess,people,name,status,at) VALUES(?,?,?,?,?,?,?)', [u.id, act, s[0], people, String(u.name || '').slice(0, 20), '已報名', now()]);
      persist(); return J({ ok: true, ...summary(u) });
    }],
    ['POST', /^\/api\/act95\/cancel$/, 'any', (u, m, b) => {
      if (!u) return ERR('請先登入', 401);
      run("UPDATE act95_regs SET status='已取消' WHERE user_id=? AND act=? AND status<>'已取消'", [u.id, String(b.act || '')]);
      persist(); return J({ ok: true, ...summary(u) });
    }],
    ['POST', /^\/api\/act95\/want$/, 'any', (u, m, b) => {
      if (!u) return ERR('請先登入', 401);
      const act = String(b.act || ''); if (!TITLE[act]) return ERR('找不到活動', 404);
      const f = 'a95' + act;
      if (b.on === false) { run('DELETE FROM act95_wants WHERE user_id=? AND act=?', [u.id, act]); try { run('DELETE FROM notify_regs WHERE user_id=? AND feature=?', [u.id, f]); } catch (e) { } persist(); return J({ ok: true, ...summary(u) }); }
      const pick = (v, ok) => (Array.isArray(v) ? v : []).filter(x => ok.includes(x)).join('、');
      const ch = pick(b.ch, ['LINE', 'App']) || 'App', times = pick(b.times, ['週六上午', '週六下午', '週日上午', '週日下午', '平日晚上']), size = ['1–2 位', '3–4 位', '5 位以上'].includes(b.size) ? b.size : '';
      run('INSERT OR REPLACE INTO act95_wants(user_id,act,ch,times,size,at) VALUES(?,?,?,?,?,?)', [u.id, act, ch, times, size, now()]);
      try { run('INSERT OR REPLACE INTO notify_regs(user_id,feature,title,phase,created_at) VALUES(?,?,?,?,?)', [u.id, f, TITLE[act], 1, now()]); } catch (e) { }
      persist(); return J({ ok: true, ...summary(u) });
    }],
    // 門市店員、總部：報名名單與擴展中活動的登記分布（時段、人數），排場次用
    ['GET', /^\/api\/act95\/staff$/, STAFF, () => {
      const regs = all("SELECT r.act,r.sess,r.people,r.status,r.at,u.name FROM act95_regs r LEFT JOIN users u ON u.id=r.user_id WHERE r.status<>'已取消' ORDER BY r.id DESC");
      const wants = all('SELECT w.act,w.ch,w.times,w.size,w.at,u.name FROM act95_wants w LEFT JOIN users u ON u.id=w.user_id ORDER BY w.at DESC');
      return J({ ...summary(null), regs, wants });
    }]
  ]);
})();
