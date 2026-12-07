// 揪居家｜S15 擺擺看：商品擺在平面圖上的位置（12/06 使用者定稿 S15）
// 長輩家（公版 A）存在家庭上，同一個長輩家的成員看到同一份；我家（公版 C）存在自己的帳號上。
// 只存揪夜安四件（感應夜燈、門檻提示燈條、起身扶手、止滑地墊）的位置，單位公尺；價格一律讀線上購物 JJJSHOP.BY。
// 載入順序：store9.js 之後；實用版不載入（實用版另接 Supabase，見 C13）。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, run, persist, J, ERR } = S;
  const SKUS = ['light', 'strip', 'rail', 'mat'];
  const TPL = { parents: 'A', mine: 'C' };
  const MAXN = 30;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  // 長輩家：自己建立的，或被加為成員的（成員「家人」只能看，不能改，見 R：成員權限）
  const parentsOf = u => all(`SELECT h.id, 1 AS rw FROM households h WHERE h.owner_id=?
    UNION SELECT h.id, CASE WHEN m.relation='家人' THEN 0 ELSE 1 END FROM households h JOIN members m ON m.household_id=h.id WHERE m.user_id=? ORDER BY id`, [u.id, u.id])[0] || null;
  const keyOf = (u, home) => {
    if (home === 'mine') return { k: 'u' + u.id, rw: 1 };
    const h = parentsOf(u); return h ? { k: 'h' + h.id, rw: h.rw } : null;
  };

  S.add('home_layout', `CREATE TABLE IF NOT EXISTS home_layout (
      id INTEGER PRIMARY KEY AUTOINCREMENT, owner_key TEXT NOT NULL, tpl TEXT NOT NULL, sku TEXT NOT NULL,
      x REAL NOT NULL, z REAL NOT NULL, by_id INTEGER, updated_at TEXT)`, [
    ['GET', /^\/api\/home\/layout\/(parents|mine)$/, 'family', (u, m) => {
      const o = keyOf(u, m[1]); if (!o) return ERR('還沒有長輩家', 404);
      const pins = all('SELECT sku, x, z, updated_at FROM home_layout WHERE owner_key=? AND tpl=? ORDER BY id', [o.k, TPL[m[1]]]);
      return J({ tpl: TPL[m[1]], rw: !!o.rw, pins });
    }],
    ['PUT', /^\/api\/home\/layout\/(parents|mine)$/, 'family', (u, m, b) => {
      const o = keyOf(u, m[1]); if (!o) return ERR('還沒有長輩家', 404);
      if (!o.rw) return ERR('家人成員只能看，請長輩家的建立者調整', 403);
      const L = Array.isArray(b && b.pins) ? b.pins : null; if (!L) return ERR('格式不對', 400);
      if (L.length > MAXN) return ERR(`一個家最多放 ${MAXN} 件`, 400);
      const ok = L.every(p => p && SKUS.includes(p.sku) && Number.isFinite(+p.x) && Number.isFinite(+p.z) && +p.x >= 0 && +p.x <= 12 && +p.z >= 0 && +p.z <= 12);
      if (!ok) return ERR('只能放揪夜安四件商品，位置要在家裡', 400);
      const tpl = TPL[m[1]], t = now();
      run('DELETE FROM home_layout WHERE owner_key=? AND tpl=?', [o.k, tpl]);
      L.forEach(p => run('INSERT INTO home_layout(owner_key,tpl,sku,x,z,by_id,updated_at) VALUES(?,?,?,?,?,?,?)', [o.k, tpl, p.sku, Math.round(+p.x * 100) / 100, Math.round(+p.z * 100) / 100, u.id, t]));
      persist(); return J({ ok: true, n: L.length, updated_at: t });
    }],
  ]);

  // 12/07 S28 A21：門市店員手機示範的「新案件」改成林媽媽家的第二個場域（廚房用火用電）。
  // 林媽媽家已是關懷中，所以另開一筆門市諮詢，note 寫案件主題；黃先生家的預約照舊保留在清單後面。
  S.add('demo_case', `CREATE TABLE IF NOT EXISTS demo_case (id INTEGER PRIMARY KEY AUTOINCREMENT, k TEXT)`, [], () => {
    const h = S.one("SELECT id, store FROM households WHERE elder_name='林媽媽'"); if (!h) return;
    const d = new Date(), ymd = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    run("INSERT INTO bookings (code,household_id,kind,store,slot_start,status,progress,steps,note,created_at) VALUES (?,?,?,?,?,?,0,'{}',?,?)",
      ['B-' + ymd.replace(/-/g, '') + '-91', h.id, '門市諮詢', h.store, ymd + ' 10:30', '待指派', '廚房用火用電', ymd + ' 08:00']);
    run("INSERT INTO demo_case(k) VALUES('food')");
  });
})();
