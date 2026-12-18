// 揪居家｜S111 家的尺寸收成一份（2026/12/18 使用者「照這樣改」；示意 S111：https://claude.ai/artifact/QVVGbfjij9ZEDjHD5VA5RU）
// 原本同一個家的尺寸散在 assessments.measures、記憶體 S.measSrc、localStorage jjj_es_meas、home_picks.meas。
// 這裡建一張 home_dims：每個數字一列，記「怎麼量的、誰、哪天」。長度一律存公分（bed_bath_cm，使用者 12/18 選）。
// 目前值＝同一個家、同一個 key（＋房間、商品）裡，來源等級最高、再看最新：店員丈量 > AR > 拍照 > 手動（公版推估不存，畫面自己算）。
// 舊資料不刪：被蓋過的標 superseded=1（和雲端草案 jjj.home_dims 同一套欄位，見 /mnt/project-files/3dar/家的尺寸統一格式_草稿_v1.md）。
// 權限：這個家的成員、負責門市的店員與總部可讀寫；師傅只讀。實用版（JJJ_LIVE）不載入，等雲端 jjj.home_dims 建好再接。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const KEYS = { corridor_cm: [30, 300], threshold_cm: [0, 30], bed_bath_cm: [50, 3000], outlets: [0, 10], wall_w_cm: [50, 2000], ceil_cm: [150, 500], top_gap_cm: [0, 300], floor_gap_cm: [0, 400], corner_cm: [0, 2000] };
  const SRC = ['staff', 'ar', 'photo', 'manual'];
  const RANK = { staff: 4, ar: 3, photo: 2, manual: 1 };
  const ROLE = { family: '家人', advisor: '門市', hq: '總部', tech: '師傅' };
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  // 能不能看、能不能改這個家
  const access = (u, hid) => {
    const h = one('SELECT id, owner_id, store FROM households WHERE id=?', [hid]); if (!h || !u) return null;
    if (u.role === 'hq') return 'rw';
    if (u.role === 'advisor') return h.store === u.store ? 'rw' : null;
    if (u.role === 'tech') return 'r';
    if (u.role === 'family') return h.owner_id === u.id || one('SELECT 1 AS x FROM members WHERE household_id=? AND user_id=?', [hid, u.id]) ? 'rw' : null;
    return null;
  };
  // 每個 key（＋房間、商品）只留目前值
  const current = hid => {
    const rows = all(`SELECT d.*, us.name AS by_name FROM home_dims d LEFT JOIN users us ON us.id=d.by_user WHERE d.household_id=? AND d.superseded=0`, [hid]);
    const best = {};
    for (const r of rows) {
      const id = [r.key, r.room || '', r.sku || ''].join('|'), o = best[id];
      if (!o || RANK[r.src] > RANK[o.src] || (RANK[r.src] === RANK[o.src] && r.at >= o.at)) best[id] = r;
    }
    return Object.values(best).map(r => ({ key: r.key, value: r.value, room: r.room || null, sku: r.sku || null, src: r.src, by_role: r.by_role, by_name: r.by_name || null, at: r.at }));
  };
  S.add('home_dims', `CREATE TABLE IF NOT EXISTS home_dims (
      id INTEGER PRIMARY KEY AUTOINCREMENT, household_id INTEGER NOT NULL, key TEXT NOT NULL, value REAL NOT NULL,
      room TEXT, sku TEXT, src TEXT NOT NULL, by_role TEXT, by_user INTEGER, at TEXT, superseded INTEGER DEFAULT 0)`, [
    ['GET', /^\/api\/home\/dims\/(\d+)$/, 'auth', (u, m) => {
      const hid = +m[1]; if (!access(u, hid)) return ERR('沒有權限', 403);
      return J({ dims: current(hid) });
    }],
    // body：{ key, value, room?, sku?, src } 或 { items: [同上…] }（一次存好幾個）
    ['POST', /^\/api\/home\/dims\/(\d+)$/, 'auth', (u, m, b) => {
      const hid = +m[1], a = access(u, hid); if (!a) return ERR('沒有權限', 403); if (a !== 'rw') return ERR('師傅只能看，不能改尺寸', 403);
      const items = Array.isArray(b.items) ? b.items : [b]; if (!items.length || items.length > 20) return ERR('一次最多存 20 個數字', 400);
      for (const it of items) {
        const lim = KEYS[it.key], v = Number(it.value);
        if (!lim) return ERR('不認得這個尺寸：' + it.key, 400);
        if (!(v >= lim[0] && v <= lim[1])) return ERR('數字超出合理範圍：' + it.key, 400);
        if (!SRC.includes(it.src)) return ERR('來源只能是店員丈量、AR、拍照或手動', 400);
        if (it.src === 'staff' && !(u.role === 'advisor' || u.role === 'hq')) return ERR('只有門市店員能存「店員丈量」', 403);
      }
      const at = now();
      for (const it of items) {
        const room = it.room ? String(it.room).slice(0, 8) : null, sku = it.sku ? String(it.sku).slice(0, 24) : null;
        run('UPDATE home_dims SET superseded=1 WHERE household_id=? AND key=? AND IFNULL(room,\'\')=? AND IFNULL(sku,\'\')=? AND src=? AND superseded=0', [hid, it.key, room || '', sku || '', it.src]);
        run('INSERT INTO home_dims(household_id,key,value,room,sku,src,by_role,by_user,at) VALUES(?,?,?,?,?,?,?,?,?)', [hid, it.key, Math.round(Number(it.value) * 10) / 10, room, sku, it.src, ROLE[u.role] || '', u.id, at]);
      }
      persist(); return J({ ok: true, dims: current(hid) });
    }],
  ]);
})();
