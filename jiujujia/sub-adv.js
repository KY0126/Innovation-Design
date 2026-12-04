// 揪居家｜門市店員電腦版「售後與待辦」加「補助轉介」（stage2-referral，2026/12/04）
// 家人在 App 會員中心「保固補貼紀錄」按「請門市協助轉介 1966」，這裡列出來，店員更新進度，家人 App 同步顯示。
// 資料與案件頁「驗收與售後 › 補助轉介」同一份（subsidies）；版面沿用 pg、tbl、b／b pri、tag。
(function () {
  const C = window.JCON; if (window.JJJ_LIVE || !C || !window.JCONV) return;
  const { api, esc, pg, tbl } = C, render = () => C.render();
  let L = null, busy = false;
  const say = m => { let t = document.getElementById('xtoast'); if (!t) { t = document.createElement('div'); t.id = 'xtoast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#3D3A40;color:#fff;padding:10px 16px;border-radius:10px;z-index:9999;font-size:14px'; document.body.appendChild(t); } t.textContent = m; t.style.display = 'block'; clearTimeout(t._t); t._t = setTimeout(() => { t.style.display = 'none'; }, 2600); };
  const v0 = window.JCONV;
  const st = d => d.ok === '已核准' ? '<span class="tag ok">已核准</span>' : d.ok === '不符資格' ? '<span class="tag">不符資格</span>' : d.ref ? '<span class="tag am">等照管專員評估</span>' : '<span class="tag am">待門市聯絡</span>';
  const act = r => r.d.ok === '已核准' || r.d.ok === '不符資格' ? '<span class="mu">已結案</span>'
    : r.d.ref ? `<button class="b pri" data-sbadv="ok|${r.hid}">已核准</button> <button class="b" data-sbadv="no|${r.hid}">不符資格</button>`
      : `<button class="b pri" data-sbadv="ref|${r.hid}">已協助轉介 1966</button>`;
  function vSub() {
    if (!L) { api('/svc/subsidy').then(d => { L = d.items; render(); }).catch(() => { L = []; render(); }); return pg('補助轉介', '<div class="mu">載入中…</div>'); }
    return pg('補助轉介 <small>家人在 App「保固補貼紀錄」申請；門市店員協助轉介，不代辦、不保證核准</small>',
      L.length ? tbl(['申請', '家庭', '聯絡人', '補助', '進度', '處理'], L.map(r => [esc(r.d.req ? r.d.req.at : String(r.at).slice(0, 16)), esc(r.household), esc(r.owner || ''), '長照居家無障礙改善（1966）', st(r.d), act(r)]))
        : '<div class="mu">目前沒有家人申請補助轉介。</div>');
  }
  window.JCONV = function (k) {
    const h = v0(k);
    if (k === 'after') return h + `<div style="margin-top:14px">${vSub()}</div>`;
    return h;
  };
  document.addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (t && t.dataset.v === 'after') L = null; }, true);
  addEventListener('storage', e => { if (e.key === 'jjj_web_db_v7') L = null; });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-sbadv]'); if (!b || busy) return;
    const [a, hid] = b.dataset.sbadv.split('|'); busy = true; b.disabled = true;
    try { await api('/svc/subsidy', { method: 'POST', body: { a, hid: +hid } }); L = (await api('/svc/subsidy')).items; render(); say('已更新，家人的 App 會收到通知'); }
    catch (er) { b.disabled = false; say(er.message || '更新失敗'); }
    finally { busy = false; }
  });
})();
