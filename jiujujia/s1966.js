// 揪居家｜長照 1966 只提醒、不轉介（2026/12/19 使用者規則；示意 1966-5、1966-6 v2）
// 門市店員電腦版：案件 › 驗收與售後「長照 1966 說明紀錄」面板（勾選＋選單＋揪揪說明，當場記好），
// 售後與待辦「長照 1966 說明紀錄」整頁（表格可直接打勾、改說明人員；復盤看數據＋揪揪摘要）。
// 資料：POST /api/svc/subsidy {hid,a:'told',asked,items,other,why,by,told,ai,sent,secs}；GET /api/svc/subsidy 回 items（含 data.log）與 staff。
// 揪揪說明先用規則版；追問交 jjj-ask（role advisor，C13 例外）。回 via:'rule'（含 safety）就顯示規則版，不當錯誤。
(function () {
  'use strict';
  const ITEMS = ['居家無障礙改善', '輔具', '照顧服務', '喘息服務', '交通接送', '其他'];
  const WHY = ['長輩跌倒過', '行動變慢', '剛出院回家', '照顧的人忙不過來', '想省改善的錢', '先了解看看'];
  const CAN = { '居家無障礙改善': '扶手、斜坡、止滑等居家改善', '輔具': '便器椅、助行器等輔具', '照顧服務': '居服員到府協助洗澡、備餐等', '喘息服務': '讓照顧的家人休息幾天', '交通接送': '就醫的交通接送' };
  const QUICK = ['多久會來評估？', '已經有外傭可以嗎？'];
  const ASK = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/jjj-ask', KEY = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_';
  const AV = '<img class="j66av" src="home/jiujiu_ai.png" alt="揪揪">';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = document.createElement('style');
  css.textContent = `.j66{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:16px}
.j66 .lb{font-size:13px;color:var(--mu,#666);margin:12px 0 6px}
.j66 .cb{display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer}.j66 .cb input{width:18px;height:18px;accent-color:#D4003C;margin:0}
.j66 select,.j66 .ms{width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:8px;padding:6px 8px;background:#fff;font:inherit;font-size:14px}
.j66 .ms{display:flex;flex-wrap:wrap;gap:6px}.j66 .ms label{display:inline-flex;align-items:center;gap:4px;border:1px solid #ddd;border-radius:999px;padding:2px 10px;font-size:13px;cursor:pointer}
.j66 .ms label.on{background:#FCE8EE;border-color:#F3C9D5;color:#B0003A}.j66 .ms input{display:none}
.j66 .ok{width:100%;margin-top:14px;text-align:center;justify-content:center}
.j66 .ai{background:#FFF7F9;border:1px solid #F3C9D5;border-radius:10px;padding:12px;font-size:13px;line-height:1.7}
.j66 .aih{display:flex;align-items:center;gap:8px;font-weight:700;margin-bottom:6px}
.j66av{width:28px;height:28px;border-radius:50%;object-fit:cover;flex:none;box-shadow:0 0 0 1px #F3C9D5;vertical-align:middle}
.j66 .qk{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.j66 .qk button{border:1px solid #D4003C;color:#D4003C;background:#fff;border-radius:999px;padding:2px 10px;font:inherit;font-size:13px;cursor:pointer;text-align:center}
.j66 .qa{margin-top:6px;display:flex;gap:8px;align-items:flex-start}.j66 .qa .q{color:#555}
.j66 .in{display:flex;gap:6px}.j66 .in input{flex:1;border:1px solid #ddd;border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;min-width:0}
.j66 .tag66{font-size:11px;color:#888;margin-left:4px}
.j66r .kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:12px}.j66r .kp>div,.j66r .ds>div{background:#fff;border:1px solid #eee;border-radius:10px;padding:10px;font-size:13px}
.j66r .kp b{display:block;font-size:22px}.j66r .ds{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.j66r .br{display:flex;align-items:center;gap:6px;margin:3px 0}.j66r .br span:first-child{width:118px}.j66r .br i{height:10px;background:#D4003C;border-radius:3px;display:inline-block}
.j66r .sm{margin-top:10px;background:#FFF7F9;border:1px solid #F3C9D5;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.8;display:flex;gap:10px;align-items:flex-start}
.j66f{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:4px 0 10px;font-size:13px}.j66f select{border:1px solid #ccc;border-radius:8px;padding:4px 8px;background:#fff;font:inherit;font-size:13px}
.j66t td input[type=checkbox]{width:18px;height:18px;accent-color:#D4003C}.j66t select{border:1px solid #ccc;border-radius:6px;padding:2px 6px;background:#fff;font:inherit;font-size:13px}
@media(max-width:900px){.j66{grid-template-columns:1fr}.j66r .kp{grid-template-columns:1fr 1fr}.j66r .ds{grid-template-columns:1fr}}`;
  document.head.appendChild(css);

  const api = (p, o = {}) => (window.JCON ? window.JCON.api(p, o) : fetch('/api' + p, { method: o.method || 'GET', headers: { 'Content-Type': 'application/json' }, body: o.body ? JSON.stringify(o.body) : undefined }).then(r => r.json().then(j => { if (!r.ok) throw new Error(j.error || '失敗'); return j; })));
  const D = { list: null, staff: [], draft: {}, f: { it: '', by: '', days: 30 } };
  const me = () => (window.JCON && window.JCON.ST.me) || window.JJJ_ME || {};
  async function load() { try { const d = await api('/svc/subsidy'); D.list = d.items || []; D.staff = d.staff || []; } catch (e) { D.list = D.list || []; } }
  const staff = () => { const m = me(), L = D.staff.slice(); if (m && m.id && !L.some(s => s.id === m.id)) L.unshift({ id: m.id, name: m.name || '我' }); return L.length ? L : [{ id: 0, name: m.name || '我' }]; };
  const bid = d => (d && d.by && typeof d.by === 'object' ? d.by.id : d && d.by);
  const rec = hid => (D.list || []).find(r => +r.hid === +hid);
  function draft(hid) {
    if (D.draft[hid]) return D.draft[hid];
    const d = (rec(hid) || {}).d || {};
    return (D.draft[hid] = { asked: !!d.asked, items: (d.items || []).slice(), other: d.other || '', why: d.why || '', by: bid(d) || (me().id || ''), told: !!d.told, qa: [], sent: !!d.sent, t0: Date.now() });
  }
  // 揪揪規則版說明（依勾選的項目）；額度依衛福部公告為準，揪揪不判斷資格
  function say(it) {
    const can = it.filter(x => CAN[x]).map(x => CAN[x]);
    const amt = it.some(x => x === '居家無障礙改善' || x === '輔具') ? '輔具＋居家改善合計每 3 年 4 萬元；自付 0～30%，看家裡收入' : '依核定的服務項目與時數給付；自付 0～30%，看家裡收入';
    return [['能補什麼', can.length ? can.join('、') : '先勾家人問了哪些'], ['額度', amt], ['誰決定', '照管專員到府評估，長照需要等級 2～8 級才能用'], ['怎麼申請', '家人撥 1966（免付費），準備長輩身分證、健保卡']];
  }
  const sayText = it => say(it).map(([a, b]) => a + '：' + b).join('；');

  function panel(hid) {
    if (!D.list) { load().then(() => { const el = document.querySelector('[data-j66p="' + hid + '"]'); if (el) el.outerHTML = panel(hid); }); return `<div class="panel" data-j66p="${hid}"><div class="ph">長照 1966 說明紀錄</div><div class="pb mu">載入中…</div></div>`; }
    const s = draft(hid), last = (rec(hid) || {}).d || {};
    const it = s.items.filter(x => x !== '其他').concat(s.items.includes('其他') && s.other ? [s.other] : []);
    return `<div class="panel" data-j66p="${hid}" style="grid-column:1/-1"><div class="ph">長照 1966 說明紀錄 <small>家人問到時，勾一勾、選一選，當場記好</small></div><div class="pb"><div class="j66">
      <div>
        <label class="cb"><input type="checkbox" data-j66="asked" ${s.asked ? 'checked' : ''}><b>家人有問長照補助</b></label>
        <div class="lb">問了哪些（可複選）</div>
        <div class="ms" data-j66ms="1">${ITEMS.map(x => `<label class="${s.items.includes(x) ? 'on' : ''}"><input type="checkbox" data-j66i="${x}" ${s.items.includes(x) ? 'checked' : ''}>${x}</label>`).join('')}</div>
        ${s.items.includes('其他') ? `<input data-j66="other" maxlength="40" value="${esc(s.other)}" placeholder="其他：家人問了什麼" style="margin-top:6px;width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:8px;padding:6px 8px">` : ''}
        <div class="lb">為了什麼</div>
        <select data-j66="why" aria-label="為了什麼"><option value="">選一個</option>${WHY.map(x => `<option ${s.why === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <div class="lb">說明人員</div>
        <select data-j66="by" aria-label="說明人員">${staff().map(p => `<option value="${p.id}" ${String(s.by) === String(p.id) ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
        <div class="mu sm" style="margin-top:4px">預設登入的人；門市有班表後改帶今天值班的人</div>
        <label class="cb" style="margin-top:12px"><input type="checkbox" data-j66="told" ${s.told ? 'checked' : ''}>已說明，提醒家人自己撥 1966</label>
        <button class="b pri ok" data-j66ok="${hid}">完成記錄</button>
        <div class="mu sm" style="margin-top:6px">${last.at ? '上次記錄：' + esc(String(last.at).slice(0, 16)) + '｜' : ''}會記下日期、說明人員、揪揪的說明和追問，之後可以復盤；不轉介、不代辦、不追蹤</div>
      </div>
      <div class="ai" data-j66ai="1">
        <div class="aih">${AV}<span>揪揪幫你說明｜依勾選的項目</span></div>
        ${say(it).map(([a, b]) => `<div><b>${a}</b>：${esc(b)}</div>`).join('')}
        <div style="color:#888;font-size:12px;margin-top:4px">依衛福部公告為準；揪揪不判斷資格</div>
        ${s.qa.map(x => `<div class="qa"><span class="q">問：${esc(x.q)}</span></div><div class="qa">${AV}<span>${esc(x.t)}${x.via === 'gemini' ? '<span class="tag66">AI 回答</span>' : ''}</span></div>`).join('')}
        <div class="qk">${QUICK.map(q => `<button type="button" data-j66q="${q}">${q}</button>`).join('')}<button type="button" data-j66send="${hid}">${s.sent ? '已傳說明給家人' : '傳說明給家人'}</button></div>
        <div class="in"><input data-j66in="1" maxlength="300" placeholder="家人還問了什麼？打字問揪揪"><button class="b" type="button" data-j66ask="${hid}" style="text-align:center">問</button></div>
      </div></div></div></div>`;
  }
  const rerender = hid => { const el = document.querySelector('[data-j66p="' + hid + '"]'); if (el) el.outerHTML = panel(hid); };
  const toast = m => { let t = document.getElementById('xtoast'); if (!t) { t = document.createElement('div'); t.id = 'xtoast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#3D3A40;color:#fff;padding:10px 16px;border-radius:10px;z-index:9999;font-size:14px'; document.body.appendChild(t); } t.textContent = m; t.style.display = 'block'; clearTimeout(t._t); t._t = setTimeout(() => { t.style.display = 'none'; }, 2600); };

  async function ask(hid, q) {
    const s = draft(hid); q = String(q || '').trim(); if (!q) return;
    const it = s.items, rule = sayText(it);
    const entry = { q, t: '揪揪想一下…', via: 'rule' }; s.qa.push(entry); if (s.qa.length > 5) s.qa.shift(); rerender(hid);
    let t = '', via = 'rule';
    try {
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 10000);
      const r = await fetch(ASK, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ sid: (s.sid = s.sid || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()))), q: '長照 1966 補助：' + q, role: 'advisor', input: 'text', demo: true, history: s.qa.slice(0, -1).flatMap(x => [{ role: 'user', t: x.q }, { role: 'jiujiu', t: x.t }]).slice(-6), home: { plan: it.join('、') } }) });
      clearTimeout(tm); const j = await r.json(); if (j && j.via === 'gemini' && j.t) { t = j.t; via = 'gemini'; }
    } catch (e) { }
    if (!t) t = /評估|多久/.test(q) ? '撥 1966 後由照管中心安排照管專員到府評估，時間依各縣市而定。' : /外傭|外籍/.test(q) ? '有聘外籍看護的家庭，部分服務（例如喘息服務）仍可申請；實際以照管專員評估為準。' : '這題要以照管專員評估為準。可以先提醒家人撥 1966 問：' + rule;
    entry.t = t; entry.via = via; rerender(hid);
  }

  async function submit(hid, btn) {
    const s = draft(hid);
    if (!s.asked) { toast('先勾「家人有問長照補助」'); return; }
    if (!s.items.length) { toast('選家人問了哪些'); return; }
    btn.disabled = true;
    const it = s.items.filter(x => x !== '其他').concat(s.items.includes('其他') && s.other ? [s.other] : []);
    const body = { hid: +hid, a: 'told', asked: true, items: s.items, other: s.other, why: s.why, by: +s.by || undefined, told: s.told, sent: s.sent, secs: Math.min(3600, Math.round((Date.now() - s.t0) / 1000)), ai: { say: sayText(it).slice(0, 400), qa: s.qa.map(x => ({ q: x.q, t: x.t, via: x.via })).slice(-5) } };
    try { await api('/svc/subsidy', { method: 'POST', body }); delete D.draft[hid]; await load(); rerender(hid); toast('已記錄'); }
    catch (e) { btn.disabled = false; toast(e.message || '記錄失敗'); }
  }

  document.addEventListener('change', e => {
    const t = e.target, p = t.closest('[data-j66p]'); if (!p) return; const hid = p.dataset.j66p, s = draft(hid);
    if (t.dataset.j66i) { const x = t.dataset.j66i; s.items = t.checked ? s.items.concat(x) : s.items.filter(y => y !== x); if (s.items.length) s.asked = true; rerender(hid); return; }
    if (t.dataset.j66) { const k = t.dataset.j66; s[k] = t.type === 'checkbox' ? t.checked : t.value; if (k === 'why' || k === 'by' || k === 'other') return; rerender(hid); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-j66ok],[data-j66q],[data-j66ask],[data-j66send],[data-j66tk]'); if (!b || b.disabled) return;
    const p = b.closest('[data-j66p]'), hid = p ? p.dataset.j66p : b.dataset.hid;
    if (b.dataset.j66ok) { submit(hid, b); return; }
    if (b.dataset.j66q) { ask(hid, b.dataset.j66q); return; }
    if (b.dataset.j66ask) { const i = p.querySelector('[data-j66in]'); ask(hid, i && i.value); return; }
    if (b.dataset.j66send) { const s = draft(hid); s.sent = true; rerender(hid); toast('示範：說明會在完成記錄時傳到家人 App'); }
  });

  // ---------- 售後與待辦 › 長照 1966 說明紀錄（整頁）----------
  const md = s => String(s || '').slice(5, 10).replace('-', '/');
  function page(pg) {
    if (!D.list) { load().then(() => window.JJJ_ADV_RENDER && window.JJJ_ADV_RENDER()); return pg('長照 1966 說明紀錄', '<div class="mu">載入中…</div>'); }
    const f = D.f, since = Date.now() - f.days * 864e5;
    const L = D.list.filter(r => (r.d.asked || r.d.told) && (!r.at || new Date(String(r.at).replace(' ', 'T')).getTime() >= since) && (!f.it || (r.d.items || []).includes(f.it)) && (!f.by || String(bid(r.d)) === f.by));
    const S = staff(), nm = d => (d.by && d.by.name) || (S.find(p => String(p.id) === String(bid(d))) || {}).name || '—';
    const told = L.filter(r => r.d.told).length, sent = L.filter(r => r.d.sent).length;
    const secs = L.map(r => r.d.secs).filter(n => n > 0), avg = secs.length ? Math.round(secs.reduce((a, b) => a + b, 0) / secs.length) : 0;
    const qa = L.flatMap(r => ((r.d.ai || {}).qa || []).map(x => x.q)), top = k => { const m = {}; k.forEach(x => { m[x] = (m[x] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
    const ti = top(L.flatMap(r => r.d.items || [])), tw = top(L.map(r => r.d.why).filter(Boolean)), tq = top(qa);
    const bars = A => { const mx = A.length ? A[0][1] : 1; return A.slice(0, 5).map(([k, n]) => `<div class="br"><span>${esc(k)}</span><i style="width:${Math.max(6, Math.round(n / mx * 160))}px"></i><span>${n}</span></div>`).join('') || '<div class="mu">還沒有資料</div>'; };
    const sum = [];
    if (ti[0]) sum.push(`問最多的是${ti[0][0]}（${ti[0][1]} 戶）${tw[0] ? `；最常見的原因是「${tw[0][0]}」` : ''}。`);
    if (tq[0]) sum.push(`最常追問「${tq[0][0]}」，說明時可以先講清楚。`);
    if (L.length - sent > 0) sum.push(`${L.length - sent} 戶沒傳說明給家人，建議說明完順手按「傳說明給家人」。`);
    if (L.length - told > 0) sum.push(`${L.length - told} 戶還沒勾「已說明」，可以在表格直接補勾。`);
    const sel = (k, opts, v) => `<select data-j66f="${k}">${opts.map(([a, b]) => `<option value="${a}" ${String(v) === String(a) ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
    return pg('長照 1966 說明紀錄 <small>家人問到時說明，提醒家人自己撥 1966；不轉介、不代辦</small>', `<div class="j66r">
      <div class="j66f"><span>項目</span>${sel('it', [['', '全部']].concat(ITEMS.map(x => [x, x])), f.it)}<span>說明人員</span>${sel('by', [['', '全部']].concat(S.map(p => [String(p.id), p.name])), f.by)}<span>期間</span>${sel('days', [[30, '近 1 月'], [90, '近 3 月'], [365, '近 1 年']], f.days)}<span style="margin-left:auto" class="mu">家人問了 ${L.length} 戶、已說明 ${told} 戶</span></div>
      ${L.length ? `<table class="tbl j66t" style="width:100%"><thead><tr><th>日期</th><th>家庭</th><th>家人問了哪些</th><th>為了什麼</th><th>已說明</th><th>誰說明</th></tr></thead><tbody>${L.map(r => `<tr><td>${esc(md(r.d.at || r.at))}</td><td>${esc(r.household)}</td><td>${esc((r.d.items || []).filter(x => x !== '其他').concat(r.d.other ? [r.d.other] : []).join('、'))}</td><td>${esc(r.d.why || '—')}</td><td><input type="checkbox" data-j66tk="told" data-hid="${r.hid}" aria-label="已說明" ${r.d.told ? 'checked' : ''}></td><td><select data-j66tb="${r.hid}" aria-label="說明人員">${S.map(p => `<option value="${p.id}" ${String(bid(r.d)) === String(p.id) ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}${S.some(p => String(p.id) === String(bid(r.d))) ? '' : `<option selected>${esc(nm(r.d))}</option>`}</select></td></tr>`).join('')}</tbody></table>` : '<div class="mu">這段期間沒有家人問長照補助。</div>'}
      <div class="kp"><div>家人問了<b>${L.length} 戶</b><span class="mu">已說明 ${told} 戶</span></div><div>平均記錄時間<b>${avg ? avg + ' 秒' : '—'}</b></div><div>傳說明給家人<b>${sent} 戶</b><span class="mu">${L.length ? '佔 ' + Math.round(sent / L.length * 100) + '%' : ''}</span></div><div>追問揪揪<b>${qa.length} 次</b><span class="mu">${tq[0] ? '最常問：' + esc(tq[0][0]) : ''}</span></div></div>
      <div class="ds"><div><b>問了哪些</b>${bars(ti)}</div><div><b>為了什麼</b>${bars(tw)}</div></div>
      <div class="sm">${AV}<div><b>揪揪整理的摘要｜${f.days === 30 || f.days === '30' ? '近 1 月' : f.days == 90 ? '近 3 月' : '近 1 年'}</b><br>${sum.length ? sum.map((x, i) => `${i + 1}. ${esc(x)}`).join('<br>') : '還沒有資料可以整理。'}</div></div></div>`);
  }
  async function quick(hid, patch) {
    const r = rec(hid); if (!r) return; const d = r.d;
    const body = Object.assign({ hid: +hid, a: 'told', asked: true, items: d.items || [], other: d.other || '', why: d.why || '', by: bid(d), told: !!d.told, sent: !!d.sent, secs: d.secs || 0, ai: d.ai || { say: '', qa: [] } }, patch);
    try { await api('/svc/subsidy', { method: 'POST', body }); await load(); window.JJJ_ADV_RENDER && window.JJJ_ADV_RENDER(); } catch (e) { toast(e.message || '更新失敗'); }
  }
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.j66f) { D.f[t.dataset.j66f] = t.dataset.j66f === 'days' ? +t.value : t.value; window.JJJ_ADV_RENDER && window.JJJ_ADV_RENDER(); return; }
    if (t.dataset.j66tk) { quick(t.dataset.hid, { told: t.checked }); return; }
    if (t.dataset.j66tb) { quick(t.dataset.j66tb, { by: +t.value || undefined }); }
  });

  window.J66 = { panel, page, load, ITEMS, WHY, say };
})();
