// 揪居家｜S10、S11 資料（12/05 使用者「照這樣改」）
// 1 小安就是林同學：amb@example.com 改名小安，同時是林媽媽家的家人成員（管理者是陳小姐），也是校園大使。
// 2 登記優先通知：還沒開放的功能可以先登記，開放時通知；會員中心「我登記的通知」可取消。
// 載入順序：store6.js 之後；實用版不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const SQL = `CREATE TABLE IF NOT EXISTS notify_regs (
  user_id INTEGER NOT NULL, feature TEXT NOT NULL, title TEXT, phase INTEGER, created_at TEXT,
  PRIMARY KEY (user_id, feature)
);`;
  const seed = () => {
    const a = one("SELECT id FROM users WHERE email='amb@example.com'");
    if (!a) return;
    run("UPDATE users SET name='小安' WHERE id=? AND name='林同學'", [a.id]);
    const h = one("SELECT h.id FROM households h JOIN users u ON u.id=h.owner_id WHERE u.email='chen@example.com' ORDER BY h.id LIMIT 1");
    if (h) {
      run("INSERT OR IGNORE INTO members(household_id,user_id,relation) VALUES(?,?,'女兒（大學生）')", [h.id, a.id]);
      // 12/07 S22：小安原本同時是成員（App 帳號）與聯絡人，合併成一列成員
      run("UPDATE members SET relation='女兒（大學生）' WHERE household_id=? AND user_id=? AND relation='家人'", [h.id, a.id]);
      const c = one('SELECT contacts FROM households WHERE id=?', [h.id]);
      try { const L = JSON.parse((c && c.contacts) || '[]'); const L2 = L.filter(x => x.n !== '小安'); if (L2.length !== L.length) run('UPDATE households SET contacts=? WHERE id=?', [JSON.stringify(L2), h.id]); } catch (e) { }
    }
  };
  S.add('notify_regs', SQL, [
    ['GET', /^\/api\/notify$/, 'any', (u) => J({ items: all('SELECT feature,title,phase,created_at FROM notify_regs WHERE user_id=? ORDER BY created_at DESC', [u.id]) })],
    ['POST', /^\/api\/notify$/, 'any', (u, m, b) => {
      const f = String(b.feature || '').slice(0, 20); if (!/^[a-z0-9]+$/i.test(f)) return ERR('功能代碼不正確', 400);
      if (b.on === false) run('DELETE FROM notify_regs WHERE user_id=? AND feature=?', [u.id, f]);
      else run('INSERT OR REPLACE INTO notify_regs(user_id,feature,title,phase,created_at) VALUES(?,?,?,?,?)', [u.id, f, String(b.title || '').slice(0, 30), Math.max(1, Math.min(2, b.phase | 0)), now()]);
      persist(); return J({ ok: true, on: b.on !== false });
    }],
    // 家人成員主頁（小安）：只回看得到的資料；設定、預約、付款都找管理者
    ['GET', /^\/api\/member\/home$/, ['ambassador', 'family'], (u) => {
      const r = one("SELECT h.id, h.elder_name, h.store, o.name AS manager, m.relation FROM members m JOIN households h ON h.id=m.household_id LEFT JOIN users o ON o.id=h.owner_id WHERE m.user_id=? AND h.owner_id<>? ORDER BY h.id LIMIT 1", [u.id, u.id]);
      return J({ home: r || null, amb: u.role === 'ambassador' ? { code: 'WZU-' + String(u.id).padStart(4, '0'), school: '文藻外語大學' } : null });
    }],
  ], seed);
})();
