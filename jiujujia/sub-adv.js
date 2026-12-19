// 揪居家｜門市店員電腦版「售後與待辦」加長照 1966 說明紀錄（原「補助轉介」，stage2-referral 2026/12/04）
// 12/19 使用者規則：1966 只提醒、不轉介。這頁改成說明紀錄（表格可直接打勾、選說明人員）＋復盤數據與揪揪摘要；畫面在 s1966.js。
// 資料與案件頁「驗收與售後 › 長照 1966 說明紀錄」同一份（subsidies，POST /api/svc/subsidy a:'told'）。
(function () {
  const C = window.JCON; if (window.JJJ_LIVE || !C || !window.JCONV) return;
  const { pg } = C, render = () => C.render();
  window.JJJ_ADV_RENDER = render;
  const v0 = window.JCONV;
  window.JCONV = function (k) {
    const h = v0(k);
    if (k === 'after' && window.J66) return h + `<div style="margin-top:14px">${window.J66.page(pg)}</div>`;
    return h;
  };
  document.addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (t && t.dataset.v === 'after' && window.J66) window.J66.load().then(render); }, true);
})();
