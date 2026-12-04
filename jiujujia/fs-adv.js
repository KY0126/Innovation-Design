// 揪居家｜全端串接：門市店員電腦版（stage2-fullstack，2026/12/04）
// 原本「訊息」「報修與保固」是固定示範表格；改成讀家庭在 App 送出的真實資料（store4.js 的 /api/svc/orders），店員在這裡回覆、確認時段、派師傅。
// 「訂閱與方案」下方加「長輩本人確認」：家人送出的方案升級、第二聯絡人，長輩同意了沒，店員看得到。
// 版面沿用原本的 panel、actbl 表格、b／b pri 按鈕與 tag，不新增元件。
(function () {
  const C = window.JCON; if (window.JJJ_LIVE || !C) return;
  const { ST, api, esc, pg, tbl } = C, render = () => C.render(), vNew = C.vNew;
  const F = { d: null, docs: null, busy: false };
  async function load() {
    try { const [a, b] = await Promise.all([api('/svc/orders'), api('/admin/family-docs')]); F.d = a; F.docs = b; }
    catch (e) { F.d = { orders: [], techs: [] }; F.docs = { upgrades: [], consents: [] }; }
  }
  const say = m => { let t = document.getElementById('xtoast'); if (!t) { t = document.createElement('div'); t.id = 'xtoast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#3D3A40;color:#fff;padding:10px 16px;border-radius:10px;z-index:9999;font-size:14px'; document.body.appendChild(t); } t.textContent = m; clearTimeout(t._t); t._t = setTimeout(() => t.remove(), 2600); };
  const tg = s => `<span class="tag ${/已完工|已回覆|已同意/.test(s) ? 'ok' : /待/.test(s) ? 'am' : ''}">${esc(s)}</span>`;
  const wait = t => pg(t, '<div class="mu">載入中…</div>');
  const sel = o => `<select class="fld" data-fstech="${o.hid}|${esc(o.id)}" style="height:32px;border:1px solid var(--line);border-radius:8px;font:inherit">${(F.d.techs || []).map(t => `<option value="${t.id}" ${o.pref === 'last' && t.name === '吳師傅' ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>`;

  function vMsg() {
    if (!F.d) { load().then(render); return wait('訊息'); }
    const L = F.d.orders.filter(o => o.kind === 'ask');
    const act = o => o.reply ? `<span class="mu">${esc(o.status)}</span>` : o.topic === '能不能修'
      ? [['ok', '原廠可以修'], ['ws', '修繕工坊可以處理'], ['no', '不建議修']].map(([r, n]) => `<button class="b${r === 'ok' ? ' pri' : ''}" data-fsa="reply|${o.hid}|${esc(o.id)}|${r}">${n}</button>`).join(' ')
      : `<button class="b pri" data-fsa="reply|${o.hid}|${esc(o.id)}|ans">已回覆</button>`;
    return pg('訊息 <small>家人在揪居家 App 按「問門市」送來的問題；回覆後 App 與 LINE 會通知家人</small>',
      L.length ? tbl(['送出', '家庭', '要問的事', '內容', '狀態', '回覆'], L.map(o => [esc(o.created), esc(o.household), esc(o.topic || '其他'), esc(o.title), tg(o.status), act(o)]))
        : '<div class="mu">目前沒有家人送來的問題。</div>');
  }
  function vRepair() {
    if (!F.d) { load().then(render); return wait('報修與保固'); }
    const L = F.d.orders.filter(o => o.kind !== 'ask');
    const act = o => {
      if (o.done) return '<span class="mu">—</span>';
      if (o.ty === 'fix') return o.step === 0 ? `<button class="b pri" data-fsa="confirm|${o.hid}|${esc(o.id)}">受理報修</button>` : `<button class="b" data-fsa="fixprog|${o.hid}|${esc(o.id)}">更新原廠進度</button>`;
      if (!o.tech) return `${sel(o)} <button class="b pri" data-fsa="assign|${o.hid}|${esc(o.id)}">確認時段並派工</button>`;
      return `<span class="mu">${esc(o.tech)}處理中</span>`;
    };
    const open = L.filter(o => !o.done).length;
    return pg(`報修與保固 <small>家人在揪居家 App 送出的維修、保養、修繕預約；確認時段、安排師傅｜未完成 ${open} 張</small>`,
      L.length ? tbl(['單號', '家庭', '類型', '內容', '希望時間', '進度', '師傅', '處理'], L.map(o => [esc(o.no || o.created), esc(o.household) + (o.address ? `<div class="mu" style="font-size:12px">${esc(o.address)}</div>` : ''), esc(o.type), esc(o.title), esc(o.date || '—'), tg(o.status), esc(o.tech || (o.pref === 'last' ? '指定吳師傅' : '未指派')), act(o)]))
        : '<div class="mu">目前沒有預約或報修。</div>');
  }
  function vElder() {
    if (!F.docs) return '';
    const L = (F.docs.upgrades || []).map(x => [esc(x.household), '方案升級（揪夜安安心方案）', tg(x.status)]).concat((F.docs.consents || []).map(x => [esc(x.household), esc(x.item), tg(x.status)]));
    return pg('長輩本人確認 <small>家人送出的申請，要長輩本人在自己的手機同意才生效</small>', L.length ? tbl(['家庭', '項目', '狀態'], L) : '<div class="mu">目前沒有申請。</div>');
  }
  const v0 = vNew;
  window.JCONV = function (k) {
    if (k === 'msg') return vMsg();
    if (k === 'repair') return vRepair();
    const h = v0(k);
    if (k === 'subs') { if (!F.docs) load().then(render); return h + `<div style="margin-top:14px">${vElder()}</div>`; }
    return h;
  };
  // 進入頁面時重新讀；別的分頁（家人、師傅）改了資料也重新讀
  document.addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (t && ['msg', 'repair', 'subs'].includes(t.dataset.v)) { F.d = null; F.docs = null; } }, true);
  addEventListener('storage', e => { if (e.key === 'jjj_web_db_v7' && ['msg', 'repair', 'subs'].includes(ST.view)) setTimeout(() => load().then(render), 90); });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-fsa]'); if (!b || F.busy) return;
    const [a, hid, id, r] = b.dataset.fsa.split('|'), body = { a, hid: +hid, id, r };
    if (a === 'assign') { const s = document.querySelector(`[data-fstech="${hid}|${CSS.escape(id)}"]`); body.tech = s ? +s.value : 0; }
    F.busy = true; b.disabled = true;
    try { const d = await api('/svc/act', { method: 'POST', body }); say('已更新：' + d.status + '，家人的 App 會收到通知'); await load(); render(); }
    catch (er) { b.disabled = false; say(er.message || '更新失敗'); }
    finally { F.busy = false; }
  });
})();
