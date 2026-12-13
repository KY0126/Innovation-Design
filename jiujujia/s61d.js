// 揪居家｜S61 門市店員電腦版「親子活動報到」（2026/12/13 使用者確認示意 S61 v3）
// 選場次、掃 QR 或輸入報到碼；報到後 store12.js 發 $399 折價券（App 預約時自動套用，限揪夜安組合包、90 天）給這個家，電子證書開放。
// 只列本門市場次；示範報名的小朋友個資不顯示。
(function () {
  const C = window.JCON; if (window.JJJ_LIVE || !C || !window.JCONV) return;
  const { ST, esc, pg, tbl, api } = C;
  const K = { d: null, sid: null, msg: '', ok: '' };
  const load = async () => { try { K.d = await api('/advisor/kid'); } catch (e) { K.d = { sessions: [], regs: [] }; } if (!K.sid || !K.d.sessions.some(s => s.id === K.sid)) K.sid = (K.d.sessions[0] || {}).id || null; };
  function view() {
    if (!K.d) { load().then(C.render); return pg('親子活動報到', '<div class="mu">載入中…</div>'); }
    const D = K.d, s = D.sessions.find(x => x.id === K.sid);
    if (!s) return pg('親子活動報到 <small>冬季親子活動｜一日小師傅</small>', '<div class="mu">本門市沒有親子活動場次。</div>');
    const R = D.regs.filter(r => r.session_id === s.id), done = R.filter(r => r.status === '已報到').length;
    return pg(`親子活動報到 <small>冬季親子活動｜一日小師傅｜${esc(s.store_short)}</small>`, `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${D.sessions.map(x => `<button class="b" data-kdc="ses|${x.id}" aria-pressed="${x.id === s.id}">${esc(x.label)}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><button class="b pri" data-kdc="scan">掃 QR</button><input id="kdCode" placeholder="輸入報到碼，例如 A07" maxlength="4" autocomplete="off" style="width:200px;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:inherit;text-transform:uppercase"><button class="b" data-kdc="code">報到</button>
        <span class="mu">已報到 ${done}／${R.length} 組｜名額 ${s.capacity} 組</span></div>
      ${K.msg ? `<div class="mu" style="color:#A3122A;margin-bottom:8px" data-kdmsg>${esc(K.msg)}</div>` : ''}
      ${K.ok ? `<div style="background:#E3F1E8;border-radius:10px;padding:10px 12px;margin-bottom:10px;line-height:1.7" data-kdok><b style="color:#1E6B3A">${esc(K.ok)}</b></div>` : ''}
      ${tbl(['報到碼', '陪同大人', '小朋友', '角色', '過敏食物', '狀態'], R.map(r => [esc(r.code), esc(r.adult), esc(r.child_nick || ''), esc(r.role), esc(r.allergy || '—'), r.status === '已報到' ? '已報到 ' + esc(String(r.checked_in_at || '').slice(11, 16)) : '<span class="mu">還沒到</span>']))}
      <div class="mu" style="margin-top:10px;font-size:13px">報到後，系統自動發 $399 折價券到家人 App（限揪夜安組合包、90 天內），電子證書同時開放；周邊好禮「參加門市活動」自動完成。示範報名不顯示小朋友資料。</div>`);
  }
  const v0 = window.JCONV;
  window.JCONV = k => k === 'kid' ? view() : v0(k);
  async function checkin(code) {
    K.msg = ''; K.ok = '';
    if (!code) { K.msg = '請輸入報到碼'; return C.render(); }
    try { const r = await api('/advisor/kid/checkin', { method: 'POST', body: { session_id: K.sid, code } }); K.ok = `報到碼 ${r.code} 已報到｜${r.child_nick}${r.coupon ? `｜$${r.coupon} 折價券已發到家人 App` : ''}`; }
    catch (e) { K.msg = e.message; }
    await load(); C.render();
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-v="kid"]')) { K.d = null; K.msg = ''; K.ok = ''; } }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-kdc]'); if (!b) return;
    const [a, x] = b.dataset.kdc.split('|');
    if (a === 'ses') { K.sid = +x; K.msg = ''; K.ok = ''; return C.render(); }
    if (a === 'code') return checkin(((document.getElementById('kdCode') || {}).value || '').trim().toUpperCase());
    // 示範：掃 QR 帶出這個場次第一個還沒報到的抽中家庭（家人在同一台電腦報名的優先）
    if (a === 'scan') { const R = K.d.regs.filter(r => r.session_id === K.sid && r.status === '抽中'); const r = R.find(z => !z.demo) || R[0]; if (!r) { K.msg = '這個場次沒有待報到的家庭'; K.ok = ''; return C.render(); } return checkin(r.code); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'kdCode') checkin(e.target.value.trim().toUpperCase()); });
  addEventListener('storage', e => { if (e.key === 'jjj_web_db_v7' && ST.view === 'kid') setTimeout(() => load().then(C.render), 90); });
})();
