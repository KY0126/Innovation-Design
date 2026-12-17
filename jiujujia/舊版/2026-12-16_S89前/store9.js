// 揪居家｜S13 商品小卡：「加入我家」存到長輩家的哪個空間（12/05 使用者定稿 S13）
// 價格只有一份：線上購物 shop.js 的 JJJSHOP.BY（小卡、門市 QR、線上購物商品頁都讀它）；這裡只存「加入我家」。
// 載入順序：store8.js 之後；實用版不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const SPACES = ['臥室', '走道', '浴室'];   // 試點只做揪夜安（臥室到浴室）
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  // 這個帳號能存的長輩家：自己建立的，或被加為成員的（成員「家人」不能存，見 R：成員看不到方案）
  const homes = u => all(`SELECT h.id, h.elder_name FROM households h WHERE h.owner_id=?
    UNION SELECT h.id, h.elder_name FROM households h JOIN members m ON m.household_id=h.id WHERE m.user_id=? AND m.relation<>'家人' ORDER BY id`, [u.id, u.id])
    .map(h => ({ id: h.id, name: (h.elder_name || '長輩') .replace(/家$/, '') + '家', spaces: SPACES }));
  const prod = sku => { const P = window.JJJSHOP && window.JJJSHOP.BY[sku]; return P ? { sku, n: P.n, price: P.price, was: P.was || null, img: P.img } : null; };

  S.add('home_picks', `CREATE TABLE IF NOT EXISTS home_picks (
      id INTEGER PRIMARY KEY AUTOINCREMENT, household_id INTEGER NOT NULL, sku TEXT NOT NULL, space TEXT NOT NULL,
      src TEXT, by_id INTEGER, created_at TEXT, UNIQUE(household_id, sku, space))`, [
    // 商品小卡：任何人都能看（門市掃 QR、LINE 連結）；登入的家庭帳號多帶可存的家與已存紀錄
    ['GET', /^\/api\/card\/([a-z0-9_]+)$/, 'any', (u, m) => {
      const p = prod(m[1]); if (!p) return ERR('找不到這個商品', 404);
      const H = u && u.role === 'family' ? homes(u) : [];
      const saved = H.length ? all(`SELECT household_id, space FROM home_picks WHERE sku=? AND household_id IN (${H.map(() => '?').join(',')})`, [p.sku, ...H.map(h => h.id)]) : [];
      return J({ p, homes: H, saved });
    }],
    ['GET', /^\/api\/home\/picks$/, 'family', u => {
      const H = homes(u); if (!H.length) return J({ picks: [] });
      return J({ picks: all(`SELECT * FROM home_picks WHERE household_id IN (${H.map(() => '?').join(',')}) ORDER BY id DESC`, H.map(h => h.id)).map(r => ({ ...r, p: prod(r.sku) })) });
    }],
    ['POST', /^\/api\/home\/picks$/, 'family', (u, m, b) => {
      const p = prod(String(b.sku || '')); if (!p) return ERR('找不到這個商品', 404);
      const h = homes(u).find(x => x.id === +b.household_id); if (!h) return ERR('只能存到自己的長輩家', 403);
      if (!SPACES.includes(b.space)) return ERR('試點只開放臥室、走道、浴室', 400);
      run('INSERT OR IGNORE INTO home_picks(household_id,sku,space,src,by_id,created_at) VALUES(?,?,?,?,?,?)', [h.id, p.sku, b.space, String(b.src || '小卡').slice(0, 12), u.id, now()]);
      persist(); return J({ ok: true, home: h.name, space: b.space });
    }],
    ['DELETE', /^\/api\/home\/picks\/(\d+)$/, 'family', (u, m) => {
      const r = one('SELECT household_id FROM home_picks WHERE id=?', [+m[1]]); if (!r || !homes(u).some(h => h.id === r.household_id)) return ERR('找不到這筆', 404);
      run('DELETE FROM home_picks WHERE id=?', [+m[1]]); persist(); return J({ ok: true });
    }],
  ]);
})();
