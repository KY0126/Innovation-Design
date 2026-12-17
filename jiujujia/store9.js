// 揪居家｜S13 商品小卡：「加入我家」存到長輩家的哪個空間（12/05 使用者定稿 S13）
// 價格只有一份：線上購物 shop.js 的 JJJSHOP.BY（小卡、門市 QR、線上購物商品頁都讀它）；這裡只存「加入我家」。
// 載入順序：store8.js 之後；實用版不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const SPACES = ['臥室', '走道', '浴室', '客廳', '還沒想好'];   // 試點揪夜安（臥室到浴室）＋S89 客廳、還沒想好
  // S89：我家清單多記數量、AR 量測、店員帶進報價（舊資料表補欄位）
  let colsOK = false;
  const cols = () => { if (colsOK) return; colsOK = true; const have = new Set(all('PRAGMA table_info(home_picks)').map(c => c.name));
    for (const c of ['qty INTEGER DEFAULT 1', 'meas TEXT', 'quoted INTEGER DEFAULT 0']) if (!have.has(c.split(' ')[0])) { try { run('ALTER TABLE home_picks ADD COLUMN ' + c); } catch (e) { } } };
  const row = r => ({ ...r, qty: r.qty || 1, meas: r.meas ? (() => { try { return JSON.parse(r.meas); } catch (e) { return null; } })() : null, p: prod(r.sku) });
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
      const H = u && u.role === 'family' ? homes(u) : []; cols();
      const saved = H.length ? all(`SELECT id, household_id, space, qty FROM home_picks WHERE sku=? AND household_id IN (${H.map(() => '?').join(',')})`, [p.sku, ...H.map(h => h.id)]) : [];
      return J({ p, homes: H, saved });
    }],
    ['GET', /^\/api\/home\/picks$/, 'family', u => {
      const H = homes(u); if (!H.length) return J({ picks: [], homes: [] }); cols();
      return J({ homes: H, picks: all(`SELECT * FROM home_picks WHERE household_id IN (${H.map(() => '?').join(',')}) ORDER BY id DESC`, H.map(h => h.id)).map(row) });
    }],
    ['POST', /^\/api\/home\/picks$/, 'family', (u, m, b) => {
      const p = prod(String(b.sku || '')); if (!p) return ERR('找不到這個商品', 404);
      const h = homes(u).find(x => x.id === +b.household_id); if (!h) return ERR('只能存到自己的長輩家', 403);
      if (!SPACES.includes(b.space)) return ERR('請選臥室、走道、浴室、客廳或還沒想好', 400);
      cols(); const qty = Math.max(1, Math.min(9, +b.qty || 1)), meas = b.meas ? JSON.stringify(b.meas).slice(0, 400) : null, src = String(b.src || '小卡').slice(0, 12);
      const old = one('SELECT id FROM home_picks WHERE household_id=? AND sku=? AND space=?', [h.id, p.sku, b.space]);
      if (old) run('UPDATE home_picks SET qty=?, src=?, meas=COALESCE(?,meas), by_id=?, created_at=? WHERE id=?', [qty, src, meas, u.id, now(), old.id]);
      else run('INSERT INTO home_picks(household_id,sku,space,src,by_id,created_at,qty,meas) VALUES(?,?,?,?,?,?,?,?)', [h.id, p.sku, b.space, src, u.id, now(), qty, meas]);
      const id = old ? old.id : one('SELECT id FROM home_picks WHERE household_id=? AND sku=? AND space=?', [h.id, p.sku, b.space]).id;
      persist(); return J({ ok: true, id, home: h.name, hid: h.id, space: b.space, qty });
    }],
    // S89：修改空間與數量（同一個家同商品同空間已有一筆就合併）
    ['PATCH', /^\/api\/home\/picks\/(\d+)$/, 'family', (u, m, b) => {
      cols(); const r = one('SELECT * FROM home_picks WHERE id=?', [+m[1]]); if (!r || !homes(u).some(h => h.id === r.household_id)) return ERR('找不到這筆', 404);
      const space = b.space || r.space; if (!SPACES.includes(space)) return ERR('請選臥室、走道、浴室、客廳或還沒想好', 400);
      const qty = Math.max(1, Math.min(9, +b.qty || r.qty || 1));
      const dup = one('SELECT id FROM home_picks WHERE household_id=? AND sku=? AND space=? AND id<>?', [r.household_id, r.sku, space, r.id]);
      if (dup) run('DELETE FROM home_picks WHERE id=?', [dup.id]);
      run('UPDATE home_picks SET space=?, qty=? WHERE id=?', [space, qty, r.id]); persist(); return J({ ok: true, space, qty });
    }],
    // S89：後台家庭檔案「家人存的商品」：店員只能看、帶進報價
    ['GET', /^\/api\/admin\/home-picks$/, 'staff', (u, m, b, q) => {
      cols(); const hid = +(q && q.get('hid')); if (!hid) return ERR('缺少家庭', 400);
      return J({ picks: all(`SELECT k.*, us.name AS by_name FROM home_picks k LEFT JOIN users us ON us.id=k.by_id WHERE k.household_id=? ORDER BY k.id DESC`, [hid]).map(row) });
    }],
    ['POST', /^\/api\/admin\/home-picks\/(\d+)\/quote$/, 'staff', (u, m) => {
      cols(); const r = one('SELECT id FROM home_picks WHERE id=?', [+m[1]]); if (!r) return ERR('找不到這筆', 404);
      run('UPDATE home_picks SET quoted=1 WHERE id=?', [r.id]); persist(); return J({ ok: true });
    }],
    ['DELETE', /^\/api\/home\/picks\/(\d+)$/, 'family', (u, m) => {
      const r = one('SELECT household_id FROM home_picks WHERE id=?', [+m[1]]); if (!r || !homes(u).some(h => h.id === r.household_id)) return ERR('找不到這筆', 404);
      run('DELETE FROM home_picks WHERE id=?', [+m[1]]); persist(); return J({ ok: true });
    }],
    ['GET', /^\/api\/home\/spaces$/, 'any', () => J({ spaces: SPACES })],
  ]);
})();
