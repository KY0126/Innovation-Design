// 揪居家｜全端串接：揪居家 App 這一端（stage2-fullstack，2026/12/04）
// ① 長輩本人（林媽媽）登入：大字「待確認」清單，家人送出的方案升級、第二聯絡人在這裡由長輩本人同意；也看得到進行中的服務
// ② 師傅：今日工單下方列出門市指派的「揪居家 App 預約」，出發、到了、開始施工、完工都寫回同一張服務單（家人在我的服務看得到）
// 畫面沿用既有元件（card、tag、btn、.eld 大字），資料走 store4.js 的 /api/elder/…、/api/tech/svc…
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE || !window.JJJFS) return;
  const { S, V, esc, toast, api } = J;
  const render = () => J.render();
  if (J.NO_NAV && !J.NO_NAV.includes('eldh')) J.NO_NAV.push('eldh');
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE && !AI.HIDE.includes('eldh')) AI.HIDE.push('eldh'); };
  aiHide(); window.addEventListener('load', aiHide);

  // ---------- ① 長輩本人 ----------
  const ELD = () => S.eld || null;
  async function loadEld() { try { S.eld = await api('/elder/home'); } catch (e) { S.eld = { pending: [], services: [], household: null }; } }
  (window.JJJPRE || (window.JJJPRE = [])).push(v => {
    if (!window.JJJFS.isElder() || !S.me) return;
    const h = ELD() && ELD().household; S.big = true;
    S.ctx = { elder: (h && h.elder_name) || '長輩', owner: (h && h.owner) || '家人', contacts: [] };
  });
  V.eldh = () => {
    const d = ELD(); if (!d) { loadEld().then(render); return `<div class="top"><h1>揪居家</h1></div><div class="scroll"><div class="card muted">載入中…</div></div>`; }
    const P = d.pending || [], L = d.services || [];
    return `<div class="top"><span class="tsp"></span><h1>揪居家</h1><span class="tsp"></span></div><div class="scroll eld" style="padding-top:12px">
      <div class="pad"><div class="big" style="font-size:1.5em;font-weight:900">${esc(S.me.name)}您好</div><div class="muted" style="margin-top:4px">家人送來要您確認的事，都在這裡</div></div>
      <div class="sec">待確認</div>
      ${P.length ? P.map(x => `<button class="card" data-eldgo="${x.go}" style="display:block;width:calc(100% - 40px);text-align:left"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:1.1em">${esc(x.t)}</b><span class="tag">待確認</span></div><div class="muted">${esc(x.s)}｜申請人：${esc(S.ctx.owner)}</div></button>`).join('')
        : '<div class="card muted">目前沒有要確認的事</div>'}
      <div class="sec">進行中的服務</div>
      ${L.length ? L.map(o => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(o.type)}</b><span class="tag">${esc(o.status)}</span></div><div class="muted">${esc(o.title)}${o.date ? '｜' + esc(o.date) : ''}${o.tech ? '｜' + esc(o.tech) : ''}</div></div>`).join('')
        : '<div class="card muted">目前沒有進行中的服務</div>'}
      <div class="pad"><button class="btn ghost" data-a="logout">登出</button></div></div>`;
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-eldgo]'); if (!t) return;
    S.stack.push(t.dataset.eldgo); render();
  });
  // S130：長輩帳號只有「待確認」這一個首頁；下方分頁列是家人用的（按了會出錯），換成一顆「回首頁」
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-eldhome]')) return;
    S.stack = ['eldh']; render();
  });
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (!window.JJJFS.isElder() || v === 'eldh') return;
    const n = (view || document).querySelector('nav.nav'); if (!n) return;
    n.outerHTML = '<div class="pad" style="flex:none;padding-top:10px;padding-bottom:14px"><button class="btn" data-eldhome="1" style="margin:0">回首頁</button></div>';
  });
  // 長輩按完同意或不同意會回到清單，重新讀一次
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(v => { if (v === 'eldh' && window.JJJFS.isElder() && ELD() && !S.eldFresh) { S.eldFresh = true; loadEld().then(() => { render(); S.eldFresh = false; }); } });

  // ---------- ② 師傅：揪居家 App 預約 ----------
  const TA = { 到府前準備: ['go', '出發'], 預約確認: ['go', '出發'], 維修報價確認: ['go', '出發'], 師傅出發: ['arrive', '我到了'], 到場報到: ['arrive', '我到了'], 身分核對: ['start', '開始施工'], 施工進行: ['done', '完工，請長輩驗收'], 現場追加確認: ['done', '完工，請長輩驗收'], 維修進行: ['done', '完工'] };
  async function loadTs() { try { S.tsvc = (await api('/tech/svc')).orders; } catch (e) { S.tsvc = []; } }
  const tcard = o => { const a = TA[o.now]; return `<div class="card" data-tsvc="${esc(o.id)}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(o.type)}　${esc(o.household)}</b><span class="tag ${o.done ? 'ok' : ''}">${esc(o.done ? '已完工' : o.now)}</span></div>
    <div class="muted">${esc(o.title)}${o.date ? '｜' + esc(o.date) : ''}｜${esc(o.address || '地址出發當天顯示')}</div>
    ${a && !o.done ? `<button class="btn" style="margin-top:8px" data-tsa="${o.hid}|${esc(o.id)}|${a[0]}">${a[1]}</button>` : ''}</div>`; };
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (v !== 't1' || !S.me || S.me.role !== 'tech') return;
    if (!S.tsvc) { loadTs().then(() => { if (S.stack[S.stack.length - 1] === 't1') render(); }); return; }
    const sc = view.querySelector('.scroll'); if (!sc || sc.querySelector('[data-tsvcsec]')) return;
    const L = S.tsvc.filter(o => !o.done);
    const html = `<div data-tsvcsec="1"><div class="sec">揪居家 App 預約（門市指派）</div>${L.length ? L.map(tcard).join('') : '<div class="card muted">目前沒有門市指派的預約。</div>'}</div>`;
    const tail = sc.querySelector('p.muted.pad'); if (tail) tail.insertAdjacentHTML('beforebegin', html); else sc.insertAdjacentHTML('beforeend', html);
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-tsa]'); if (!t) return;
    const [hid, id, a] = t.dataset.tsa.split('|'); t.disabled = true;
    try { const r = await api('/tech/svc/act', { method: 'POST', body: { hid: +hid, id, a } }); toast('已更新：' + r.status + '，家人和門市都看得到'); await loadTs(); render(); }
    catch (er) { t.disabled = false; toast(er.message); }
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-a="reload"]') && S.me && S.me.role === 'tech') S.tsvc = null; }, true);
  // 別的分頁（門市、家人）改了資料，回到畫面時重新讀
  window.addEventListener('storage', e => {
    if (e.key !== 'jjj_web_db_v7' || !S.me) return;
    const v = S.stack[S.stack.length - 1];
    if (S.me.role === 'tech' && v === 't1') loadTs().then(render);
    else if (window.JJJFS.isElder() && v === 'eldh') loadEld().then(render);
    else if (S.me.role === 'family' && ['mysvc', 'svp', 'm2', 'home', 'bkwait'].includes(v)) setTimeout(render, 60);
  });
  J.loadEld = loadEld;
})();
