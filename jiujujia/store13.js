// 揪居家｜S93 社群、留言、有幫助、商品評價接進資料庫（2026/12/17 使用者「照這樣改」＋選「先做同一瀏覽器串接」）
// 原本社群貼文（s50 st.posts）、留言（s54b st.cms）、有幫助（st.helped）只存在本機 localStorage，門市看不到也回不了。
// 這裡建一張 comm_items 表：家人發文、留言、按有幫助、寫評價都寫進資料庫；門市店員、師傅在 App 或電腦版讀同一份並回覆。
// kind：post（貼文，含問答／案例／評價，data 放 s50 貼文欄位）、cm（留言，post_id＝貼文 id）、help（有幫助，post_id＝貼文或留言 key）。
// 權限：登入就能讀；誰寫的由伺服器（這裡是瀏覽器內資料庫）依登入帳號填，不能冒名。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR, parse } = S;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const SQL = `CREATE TABLE IF NOT EXISTS comm_items (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, post_id TEXT, user_id INTEGER NOT NULL, name TEXT, role TEXT, store TEXT,
  data TEXT NOT NULL DEFAULT '{}', at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS comm_items_post ON comm_items(post_id);`;
  const ROLE = { advisor: '門市店員', tech: '師傅', hq: '總部', family: '', elder: '' };
  const shape = (r, u) => ({ id: r.id, kind: r.kind, post: r.post_id, uid: r.user_id, mine: !!u && r.user_id === u.id, name: r.name, role: ROLE[r.role] != null ? ROLE[r.role] : '', staff: /advisor|tech|hq/.test(r.role || ''), store: r.store || '', at: r.at, data: parse(r.data || '{}') || {} });
  const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  S.add('comm_items', SQL, [
    ['GET', /^\/api\/comm$/, 'any', (u) => {
      if (!u) return ERR('請先登入', 401);
      return J({ items: all('SELECT * FROM comm_items ORDER BY at, id').map(r => shape(r, u)), me: u.id });
    }],
    ['POST', /^\/api\/comm$/, 'any', (u, m, b) => {
      if (!u) return ERR('請先登入', 401);
      const kind = String(b.kind || '');
      if (!['post', 'cm'].includes(kind)) return ERR('不支援的類型', 400);
      const d = b.data || {};
      let data;
      if (kind === 'post') {
        const t = clean(d.t, 60), body = clean(d.body, 600); if (!t || !body) return ERR('請填標題與內容', 400);
        const k = ['問答', '案例', '評價'].includes(d.k) ? d.k : '問答', st = Math.max(0, Math.min(5, Math.round(+d.stars || 0)));
        if (k === '評價' && !st) return ERR('評價要選星等', 400);
        data = { b: clean(d.b, 12) || 'night', k, t, body, fold: d.fold ? 1 : 0, prod: (['yna', 'acw'].includes(d.prod) || /^sku:[\w-]{1,40}$/.test(d.prod || '')) ? d.prod : '', stars: k === '評價' ? st : 0, rep: Array.isArray(d.rep) ? d.rep.slice(0, 2) : [] };
      } else {
        const text = clean(d.text, 400); if (!text) return ERR('請輸入留言', 400);
        if (!b.post_id) return ERR('缺少貼文', 400);
        data = { text, jiu: d.jiu && d.jiu.text ? { text: clean(d.jiu.text, 300) } : null };
      }
      const id = (kind === 'post' ? 'u' : 'c') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      run('INSERT INTO comm_items(id,kind,post_id,user_id,name,role,store,data,at) VALUES(?,?,?,?,?,?,?,?,?)', [id, kind, kind === 'cm' ? clean(b.post_id, 40) : null, u.id, u.name, u.role, u.store || '', JSON.stringify(data), now()]);
      persist();
      return J({ ok: true, item: shape(one('SELECT * FROM comm_items WHERE id=?', [id]), u) });
    }],
    // 有幫助：同一人同一則按第二次是取消
    ['POST', /^\/api\/comm\/help$/, 'any', (u, m, b) => {
      if (!u) return ERR('請先登入', 401);
      const key = clean(b.key, 60); if (!key) return ERR('缺少對象', 400);
      const id = 'h' + u.id + ':' + key, had = one('SELECT id FROM comm_items WHERE id=?', [id]);
      if (had) run('DELETE FROM comm_items WHERE id=?', [id]);
      else run('INSERT INTO comm_items(id,kind,post_id,user_id,name,role,store,data,at) VALUES(?,?,?,?,?,?,?,?,?)', [id, 'help', key, u.id, u.name, u.role, u.store || '', '{}', now()]);
      persist();
      return J({ ok: true, on: !had });
    }],
  ]);
})();
