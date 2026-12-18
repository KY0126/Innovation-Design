// 揪居家｜後台圖表連貫三點修正（使用者 2026-12-18 22:40「開 PR 並且合併」；示意 /mnt/project-files/admin-filter/修正後_01～10）
// ① 每個圖表小標題標出時間範圍，同一頁統一；② 重複的指標改成連到主要來源那一頁（›）；③ 加連動：服務品質點師傅看驗收明細、活動成效 ↔ 社群公開數據。
// 做法：各頁照舊產生，畫完後只換小標題的字、加連結，不動數字與圖表（C6 改動最小；避開今晚其他討論串也在改的 adm-*.js）。
(function () {
  // [頁（子分頁名稱，沒有子分頁就用頁首標題）, 區塊標題開頭, 新小字, 連到哪（側欄, 子分頁）]
  const P = [
    ['營運儀表板', '服務漏斗', '跟著上方期間｜與「九大流程」第 3～7 步同一份 ›', ['九大流程成效', '九大流程總覽']],
    ['營運儀表板', '門市比較', '跟著上方期間（9～12 月）｜點一家，整頁連動'],
    ['營運儀表板', '停損與打平', '組數尺｜打平線以「試點成效」為準 ›', ['成本與試點成效', '試點成效']],
    ['營運儀表板', '報價跟進', '現在（即時）｜送出 3 天沒回覆的報價'],
    ['試點成效', '每月成交組數與打平線', '試點開始至今，每月一點｜3 店合計；打平線以這裡為準'],
    ['試點成效', '試點門市比較', '試點開始至今｜門市比較以「營運儀表板」為準，點一家整頁連動 ›', ['營運儀表板']],
    ['試點成效', '搜尋關鍵字趨勢', '近 30 天（Google 趨勢只給近期）'],
    ['業績與分潤', '每月業績', '試點開始至今，每月一點｜3 店合計；打平線與「試點成效」同一份 ›', ['成本與試點成效', '試點成效']],
    ['服務品質', '一次通過率', '近 90 天｜每月一點'],
    ['服務品質', '各師傅準時率', '近 90 天｜點師傅看他的驗收明細 ›', 'tech'],
    ['服務品質', '評估抽查', '近 90 天｜店長每月抽 15 件；不合格退回補拍'],
    ['服務品質', '服務品質', '近 90 天｜由師傅 App 驗收紀錄計算；點師傅看明細 ›', 'tech'],
    ['服務單與同意', '訂單卡在哪一關', '現在（即時）｜目前 14 張'],
    ['服務單與同意', '揪揪 AI 採用紀錄', '近 14 天｜示範數字｜AI 只出建議，採用與否由各角色決定'],
    ['活動成效', '成效分析', '近 90 天中位數｜示範資料｜貼文內容表現看「社群公開數據」›', ['活動與文案', '社群公開數據']],
    ['活動成效', '揪揪分析', '近 90 天｜每週一自動產生'],
    ['活動成效', '預估和實際差多少', '近 90 天內 8 檔回測｜誤差 ±1.6 個百分點'],
    ['活動成效', '各場次', '近 90 天｜即時'],
    ['社群公開數據', '自然內容 Top 10', 'YouTube｜依觀看排序；點標題開影片｜這段期間的活動成效看「活動成效」›', ['活動與文案', '活動成效']],
    ['LINE 官方帳號狀況', '好友數與封鎖', '11/19 起，每週一點｜LINE 官方統計'],
    ['LINE 官方帳號狀況', '近 7 天每天送出幾則', '近 7 天，每天一點｜依送法；LINE 官方統計'],
    ['LINE 官方帳號狀況', '好友問了什麼', '11/19 起累計｜Webhook 紀錄'],
    ['九大流程總覽', '同期群留存', '依加入月份｜同期群以這裡為準（家庭分群連過來）'],
    ['家庭分群', '同期群留存', '與「九大流程總覽」同一份資料 ›', ['九大流程成效', '九大流程總覽']]
  ];
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const page = () => {
    const s = document.querySelector('#view .subt [aria-current="page"]');
    return [s && s.textContent.trim(), (document.getElementById('title') || {}).textContent];
  };

  function apply() {
    const v = document.getElementById('view'); if (!v) return;
    const pg = page();
    const heads = [...v.querySelectorAll('.ph')];
    P.forEach(([p, t, txt, go], i) => {
      if (!pg.includes(p)) return;
      const ph = heads.find(h => h.textContent.trim().startsWith(t) && h.dataset.fx3 !== String(i)); if (!ph || ph.dataset.fx3) return;
      ph.dataset.fx3 = String(i);
      let sm = ph.querySelector('small');
      if (!sm) { sm = document.createElement('small'); const tn = [...ph.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); (tn || ph.firstChild).after(sm); sm.before(' '); }
      if (go) { const k = txt.lastIndexOf('›'), m = txt.lastIndexOf('｜', k) + 1; sm.innerHTML = E(txt.slice(0, m)) + `<a data-fx3="${i}" style="color:var(--brand,#D20A3C);cursor:pointer;text-decoration:none">${E(txt.slice(m))}</a>`; }
      else sm.textContent = txt;
      if (go === 'tech') techRows(ph.closest('.panel'));
    });
  }

  // ③ 服務品質：點師傅看他的驗收明細（讀 /admin/workorders，跟派工同一份）
  function techRows(panel) {
    if (!panel) return;
    panel.querySelectorAll('.hb').forEach(r => { const n = r.querySelector('span'); if (!n) return; r.style.cursor = 'pointer'; r.dataset.fx3tech = n.textContent.trim(); r.title = '看' + n.textContent.trim() + '的驗收明細'; });
  }
  async function techDetail(name, anchor) {
    const old = document.getElementById('fx3tech'); if (old) { const same = old.dataset.n === name; old.remove(); if (same) return; }
    const box = document.createElement('div'); box.className = 'panel'; box.id = 'fx3tech'; box.dataset.n = name; box.style.marginTop = '12px';
    box.innerHTML = `<div class="ph">${E(name)}的驗收明細 <small>近 90 天｜由師傅 App 驗收紀錄計算；再點一次收起</small></div><div class="pb c-mu">載入中…</div>`;
    anchor.after(box);
    let W = [];
    try { const r = await fetch('/api/admin/workorders', { headers: { 'X-JJJ': '1' } }); W = ((await r.json()) || {}).orders || []; } catch (e) { }
    const mine = W.filter(w => w.assignee === name || (w.packages || []).some(p => p.assignee === name));
    const back = w => (w.log || []).some(l => /退回/.test(l.action || ''));
    box.querySelector('.pb').outerHTML = mine.length
      ? `<div class="pb"><table class="t"><thead><tr><th>工單</th><th>家庭</th><th>類型</th><th>狀態</th><th>完工</th><th>驗收</th></tr></thead><tbody>${mine.map(w => `<tr><td>${E(w.code)}</td><td>${E(w.household)}</td><td>${E(w.kind)}</td><td>${E(w.status)}</td><td>${E((w.completed_at || '').slice(0, 10) || '—')}</td><td>${w.status === '已完成' ? (back(w) ? '<span class="badge c-rd">退回後通過</span>' : '<span class="badge c-ok">一次通過</span>') : '—'}</td></tr>`).join('')}</tbody></table></div>`
      : `<div class="pb c-mu">${E(name)}近 90 天沒有驗收紀錄（示範資料只有部分師傅有工單）。</div>`;
  }

  function goTo(nav, sub) {
    const n = [...document.querySelectorAll('#nav [data-tab]')].find(e => e.textContent.trim().startsWith(nav)); if (!n) return;
    n.click(); if (!sub) return;
    let k = 0; const t = setInterval(() => {
      const b = [...document.querySelectorAll('#view .subt button')].find(e => e.textContent.trim().startsWith(sub));
      if (b || ++k > 40) { clearInterval(t); if (b && b.getAttribute('aria-current') !== 'page') b.click(); }
    }, 50);
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-fx3]'); if (a) { const g = P[+a.dataset.fx3][3]; if (Array.isArray(g)) { e.preventDefault(); goTo(g[0], g[1]); }
      else if (g === 'tech') { const t = [...document.querySelectorAll('#view .ph')].find(h => h.textContent.trim().startsWith('各師傅準時率')); if (t) { t.closest('.panel').scrollIntoView({ behavior: 'smooth', block: 'center' }); const r = t.closest('.panel').querySelector('[data-fx3tech]'); if (r) r.focus && r.focus(); } }
      return; }
    const r = e.target.closest('[data-fx3tech]'); if (r) { const pan = r.closest('.panel'), v = document.getElementById('view'); let at = pan; while (at && at.parentElement && at.parentElement !== v) at = at.parentElement; techDetail(r.dataset.fx3tech, at || pan); }
  });

  let raf = 0;
  new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; apply(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  window.JJJFX3 = { P, apply };
})();
