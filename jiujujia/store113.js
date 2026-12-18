// 揪居家｜S113 後台層級設定搬進瀏覽器資料庫（admin_docs），跟著整份快照同步到別台裝置
// 寫法同 store4.js（household_docs）：頁面照舊用 localStorage.getItem／setItem，這裡在背後改存資料庫；adm-*.js 不用改。
// 跟 household_docs 分開：這些是全店／總部共用的設定，不分家庭；之後要逐表上雲也好拆。
// 載入順序：store*.js 之後、sync.js 之前。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { one, run, persist } = S;
  const W = () => globalThis.__DBW;
  const KEYS = ['jjj_pm', 'jjj_fx', 'jjj_bi', 'jjj_ps', 'jjj_store_busy', 'jjj_visit_v1', 'jjj_faq_v1', 'jjj_color'];   // jjj_color：S114 總部設的顏色，門市也要看到
  const SQL = `CREATE TABLE IF NOT EXISTS admin_docs (
  k TEXT PRIMARY KEY, data TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);`;
  const SP = Storage.prototype, g0 = SP.getItem, s0 = SP.setItem, r0 = SP.removeItem;
  const ok = () => { try { const w = W(); if (!w) return false; if (!w.prepare("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name='admin_docs'").get()) w.exec(SQL); return true; } catch (e) { return false; } };
  const get = k => { const r = one('SELECT data FROM admin_docs WHERE k=?', [k]); return r ? r.data : null; };
  const put = (k, v) => run("INSERT INTO admin_docs(k,data,updated_at) VALUES(?,?,datetime('now','localtime')) ON CONFLICT(k) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at", [k, String(v)]);
  // 資料庫還沒好之前存在瀏覽器的值：資料庫沒有才搬進去，搬完刪掉瀏覽器那份
  function adopt(k) { const v = g0.call(localStorage, k); if (v == null) return; if (get(k) == null) put(k, v); r0.call(localStorage, k); persist(); }

  SP.getItem = function (k) {
    if (this === localStorage && KEYS.includes(k) && ok()) { adopt(k); return get(k); }
    return g0.call(this, k);
  };
  SP.setItem = function (k, v) {
    if (this === localStorage && KEYS.includes(k) && ok()) { put(k, v); r0.call(localStorage, k); persist(); return; }
    return s0.call(this, k, v);
  };
  SP.removeItem = function (k) {
    if (this === localStorage && KEYS.includes(k) && ok()) { run('DELETE FROM admin_docs WHERE k=?', [k]); persist(); }
    return r0.call(this, k);
  };
  S.add('admin_docs', SQL, [], () => { for (const k of KEYS) adopt(k); });
  if (S.start) S.start().then(() => { if (ok()) for (const k of KEYS) adopt(k); });
})();
