// 揪居家｜門市店員電腦版「售後與待辦」加「家人送來的居家評估」（12/05 定稿 F_S05）
// 家人在 App 診斷結果按「送門市店員報價」才會出現在這裡；按「先存起來」的（未送出）門市店員看不到。資料在 store6.js（diag_sends）。
(function () {
  const C = window.JCON; if (window.JJJ_LIVE || !C || !window.JCONV) return;
  const { api, esc, pg, tbl } = C, render = () => C.render();
  let L = null;
  function vDiag() {
    if (!L) { api('/svc/diag').then(d => { L = d.items; render(); }).catch(() => { L = []; render(); }); return pg('家人送來的居家評估', '<div class="mu">載入中…</div>'); }
    return `<div data-diagadv="1">${pg('家人送來的居家評估 <small>家人在 App 診斷結果按「送門市店員報價」才會出現；先存起來的看不到</small>',
      L.length ? tbl(['送出', '家庭', '聯絡人', '診斷結果', 'AR 尺寸', '加入詢問', '下一步'], L.map(r => [esc(String(r.sent_at || '').slice(0, 16)), esc(r.household), esc(r.owner || ''), esc(r.title || ''), (r.ar_n || 0) + ' 筆', r.ask_names.length ? esc(r.ask_names.join('、')) : '<span class="mu">無</span>', r.booked ? '<span class="tag ok">已預約門市諮詢</span>' : '<span class="tag am">等家人選門市與時間</span>']))
        : '<div class="mu">目前沒有家人送來的居家評估。</div>')}</div>`;
  }
  const v0 = window.JCONV;
  window.JCONV = function (k) { const h = v0(k); return k === 'after' ? h + `<div style="margin-top:14px">${vDiag()}</div>` : h; };
  document.addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (t && t.dataset.v === 'after') L = null; }, true);
  addEventListener('storage', e => { if (e.key === 'jjj_web_db_v7') L = null; });
})();
