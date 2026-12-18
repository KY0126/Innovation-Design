/* KPI 卡「比上月」增減標籤（2026/12/18 使用者「照這樣改」）
   漲紅 ▲、跌綠 ▼，跟台股一樣；只看數字方向，不代表好壞。
   格式照示意：「▲2 個百分點　比上月」；件數寫「▼1 件　比上月」（12/19 使用者確認用百分點） */
(function () {
  const css = document.createElement('style');
  css.textContent = '.kpid{display:inline-block;font-size:14px;font-weight:700;line-height:1.5;margin-left:10px;padding:1px 7px;border-radius:6px;vertical-align:middle;white-space:nowrap}'
    + '.kpid.up{color:#D20A3C;background:#fde8ec}.kpid.dn{color:#0a8a4a;background:#e5f5ec}.kpid.eq{color:#666;background:#f1f0f2}'
    + '.kpidp{font-size:12px;font-weight:400;color:#888;margin-left:5px;vertical-align:middle;white-space:nowrap}'
    + '.kpis .kpi .kpid{font-size:12.5px;margin-left:0}';
  document.head.appendChild(css);
  // diff：差多少（已是要顯示的數字）；unit：差值單位（比率留空）；prev：上月的值（含單位的字）
  const h = (diff, unit, prev) => {
    const n = Number(diff), c = n > 0 ? 'up' : n < 0 ? 'dn' : 'eq', a = n > 0 ? '▲' : n < 0 ? '▼' : '－';
    return '<span class="kpid ' + c + '" data-kpid="1">' + a + (n ? Math.abs(n) : 0) + (unit ? ' ' + unit : '') + '</span><span class="kpidp" title="上月 ' + prev + '">比上月</span>';
  };
  const title = () => (document.getElementById('title') || {}).textContent || '';
  const card = lbl => [...document.querySelectorAll('#view .pb.k')].find(k => { const l = k.querySelector('.l'); return l && l.textContent.trim() === lbl; });
  const put = (k, diff, unit, prev, x) => {
    if (!k || k.querySelector('[data-kpid]')) return;
    const v = k.querySelector('.v'); if (!v) return;
    v.insertAdjacentHTML('beforeend', h(diff, unit, prev));
    if (x != null) { const e = k.querySelector('.x'); if (e) e.textContent = x; }
  };
  // 頁面 → 卡片的上月值（只放頁面上本來就有比較基準的卡）
  const apply = () => {
    const t = title();
    if (t === '服務品質') {
      // 一次通過率：上月取自同頁「一次通過率」每月折線（11 月 90%）；其餘為示範值
      put(card('一次通過率'), 2, '個百分點', '90%');
      put(card('準時到場'), 1, '個百分點', '90%');
      put(card('評估抽查合格'), -1, '件', '13／15');
      put(card('客訴'), -2, '件', '3');
    }
    if (t === '營運儀表板') {
      const k = card('本月評估數'); if (k && !k.querySelector('[data-kpid]')) {
        const x = k.querySelector('.x'), m = x && x.textContent.match(/比上月 ▲(\d+)｜?(.*)/);
        const v = k.querySelector('.v'), cur = v ? parseInt(v.textContent.replace(/[^\d]/g, ''), 10) : NaN;
        if (m && !isNaN(cur)) put(k, +m[1], '件', (cur - m[1]) + ' 件', m[2] || '');
      }
    }
    { // 系統設定 › AI 管理
      const k = card('採用＋修改後採用'); if (k && !k.querySelector('[data-kpid]')) {
        const x = k.querySelector('.x'), m = x && x.textContent.match(/比上月 ▲(\d+)/);
        const cur = parseInt(k.querySelector('.v').textContent, 10);
        if (m) put(k, +m[1], '個百分點', (cur - m[1]) + '%', '');
      }
    }
  };
  let q = 0; const mo = new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; try { apply(); } catch (e) { } }); });
  const go = () => { const v = document.getElementById('view'); if (v) { mo.observe(v, { childList: true, subtree: true }); apply(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.JJJKPI = { h, apply };
})();
