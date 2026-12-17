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
    try { F.comm = (await api('/comm')).items || []; } catch (e) { F.comm = []; } // S93：社群貼文、留言（store13.js）
  }
  const say = m => { let t = document.getElementById('xtoast'); if (!t) { t = document.createElement('div'); t.id = 'xtoast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#3D3A40;color:#fff;padding:10px 16px;border-radius:10px;z-index:9999;font-size:14px'; document.body.appendChild(t); } t.textContent = m; clearTimeout(t._t); t._t = setTimeout(() => t.remove(), 2600); };
  const tg = s => `<span class="tag ${/已完工|已回覆|已同意/.test(s) ? 'ok' : /待/.test(s) ? 'am' : ''}">${esc(s)}</span>`;
  const wait = t => pg(t, '<div class="mu">載入中…</div>');
  const sel = o => `<select class="fld" data-fstech="${o.hid}|${esc(o.id)}" style="height:32px;border:1px solid var(--line);border-radius:8px;font:inherit">${(F.d.techs || []).map(t => `<option value="${t.id}" ${o.pref === 'last' && t.name === '吳師傅' ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>`;

  function vMsg() {
    if (!F.d) { load().then(render); return wait('訊息'); }
    const L = F.d.orders.filter(o => o.kind === 'ask');
    const act = o => o.reply ? `<span class="mu">${esc(o.status)}</span>` : o.topic === '能不能修'
      ? [['ok', '可以修'], ['no', '不建議修']].map(([r, n]) => `<button class="b${r === 'ok' ? ' pri' : ''}" data-fsa="reply|${o.hid}|${esc(o.id)}|${r}">${n}</button>`).join(' ')
      : `<div style="display:flex;gap:6px;align-items:center"><input data-fsatx="${o.hid}|${esc(o.id)}" placeholder="輸入回覆，例如：可以，老公寓用背膠夜燈" aria-label="回覆內容" style="min-width:200px;flex:1;height:30px;border:1px solid var(--line);border-radius:8px;padding:0 8px;font:inherit"><button class="b pri" data-fsa="reply|${o.hid}|${esc(o.id)}|ans">回覆</button></div>`;
    return pg('訊息 <small>家人在揪居家 App 按「問門市」送來的問題；回覆後 App 與 LINE 會通知家人</small>',
      L.length ? tbl(['送出', '家庭', '要問的事', '內容', '狀態', '回覆'], L.map(o => [esc(o.created), esc(o.household), esc(o.topic || '其他'), esc(o.desc || o.title) + (o.reply && o.replyText ? `<div class="mu" style="font-size:12px">回覆：${esc(o.replyText)}${o.replyBy ? '｜' + esc(o.replyBy) : ''}</div>` : ''), tg(o.status), act(o)]))
        : '<div class="mu">目前沒有家人送來的問題。</div>') + `<div style="margin-top:14px">${vComm()}</div>`;
  }
  // S93：社群待回覆（家人在 App 揪居家社群、商品頁「問大家」發的貼文與評價；回覆會顯示成「門市店員」留言）
  function vComm() {
    const I = F.comm || [], P = I.filter(i => i.kind === 'post' && !i.staff).reverse(), rep = id => I.filter(i => i.kind === 'cm' && i.post === id && i.staff);
    const PN = { yna: '揪夜安組合包', acw: '冷氣深層清洗' };
    const act = p => { const r = rep(p.id); return (r.length ? `<div class="mu" style="font-size:12px;margin-bottom:4px">${r.map(c => esc(c.name) + '：' + esc(c.data.text)).join('<br>')}</div>` : '') + `<div style="display:flex;gap:6px;align-items:center"><input data-fsctx="${esc(p.id)}" placeholder="${r.length ? '再補充' : '輸入回覆'}" aria-label="社群回覆" style="min-width:180px;flex:1;height:30px;border:1px solid var(--line);border-radius:8px;padding:0 8px;font:inherit"><button class="b${r.length ? '' : ' pri'}" data-fsc="${esc(p.id)}">回覆</button></div>`; };
    const L = P.filter(p => !rep(p.id).length).concat(P.filter(p => rep(p.id).length));
    return pg('社群待回覆 <small>家人在揪居家社群、商品頁「問大家」發的問題與評價；回覆會用你的名字顯示在 App</small>',
      L.length ? tbl(['發文', '家人', '類型', '內容', '狀態', '回覆'], L.map(p => [esc(String(p.at).slice(5, 16)), esc(p.name), esc(p.data.k) + (p.data.stars ? `<div class="mu" style="font-size:12px">${'★'.repeat(p.data.stars)}</div>` : '') + (p.data.prod ? `<div class="mu" style="font-size:12px">${esc(PN[p.data.prod] || p.data.prod.replace(/^sku:/, '商品 '))}</div>` : ''), '<b>' + esc(p.data.t) + '</b><div class="mu" style="font-size:12px">' + esc(p.data.body) + '</div>', tg(rep(p.id).length ? '已回覆' : '待回覆'), act(p)]))
        : '<div class="mu">目前沒有家人發的社群貼文。</div>');
  }
  function vRepair() {
    if (!F.d) { load().then(render); return wait('報修與保固'); }
    const L = F.d.orders.filter(o => o.kind !== 'ask');
    const act = o => {
      if (o.done) return '<span class="mu">—</span>';
      if (o.track) return `<span class="mu">${esc(o.ty === 'fix' ? '王小明在民族店受理，代為送修（或約師傅到府）' : o.tech || '')}</span>`; // 12/08 S40 售後示範單
      if (o.ty === 'fix') return o.step === 0 ? `<button class="b pri" data-fsa="confirm|${o.hid}|${esc(o.id)}">受理報修</button>` : `<button class="b" data-fsa="fixprog|${o.hid}|${esc(o.id)}">更新維修進度</button>`;
      if (!o.tech) return `${sel(o)} <button class="b pri" data-fsa="assign|${o.hid}|${esc(o.id)}">確認時段並派工</button>`;
      return `<span class="mu">${esc(o.tech)}處理中</span>`;
    };
    const more = o => o.done || o.pending ? '' : `<div style="display:flex;gap:6px;align-items:center;margin-top:6px"><input data-fsamt="${o.hid}|${esc(o.id)}" inputmode="numeric" placeholder="折讓金額" aria-label="折讓金額" style="width:96px;height:30px;border:1px solid var(--line);border-radius:8px;padding:0 8px;font:inherit"><button class="b" data-fsa="discount|${o.hid}|${esc(o.id)}">折讓</button><button class="b" data-fsa="cancel|${o.hid}|${esc(o.id)}">取消預約</button></div>`;
    const act2 = o => o.track ? act(o) : o.pending ? '<span class="mu">等門市主管核准</span>' : act(o) + more(o);
    const open = L.filter(o => !o.done).length;
    return pg(`報修與保固 <small>家人在揪居家 App 送出的維修、保養、修繕預約；確認時段、安排師傅｜未完成 ${open} 張</small>`,
      L.length ? tbl(['單號', '家庭', '類型', '內容', '希望時間', '進度', '師傅', '處理'], L.map(o => [esc(o.no || o.created), esc(o.household) + (o.address ? `<div class="mu" style="font-size:12px">${esc(o.address)}</div>` : ''), esc(o.type) + (o.from === 's87' ? '<div class="mu" style="font-size:12px">揪揪提醒帶來</div>' : ''), esc(o.title) + (o.note && o.track ? `<div class="mu" style="font-size:12px">${esc(o.note)}</div>` : '') + (o.discount ? `<div class="mu" style="font-size:12px">折讓 $${o.discount.amount.toLocaleString()}｜${esc(o.discount.by)}</div>` : ''), esc(o.date || '—'), tg(o.status), esc(o.tech || (o.pref === 'last' ? '指定吳師傅' : '未指派')), act2(o)]))
        : '<div class="mu">目前沒有預約或報修。</div>');
  }
  function vElder() {
    if (!F.docs) return '';
    const L = (F.docs.upgrades || []).map(x => [esc(x.household), '方案升級（揪夜安安心方案）', tg(x.status)]).concat((F.docs.consents || []).map(x => [esc(x.household), esc(x.item), tg(x.status)]));
    return pg('長輩本人確認 <small>家人送出的申請，要長輩本人在自己的手機同意才生效</small>', L.length ? tbl(['家庭', '項目', '狀態'], L) : '<div class="mu">目前沒有申請。</div>');
  }
  function vCare() {
    if (!F.care) return pg('保養到期', '<div class="mu">載入中…</div>');
    const L = F.care.items;
    const act = x => x.state === '已預約' ? '<span class="mu">已預約</span>' : `<button class="b" data-fscare="remind|${x.id}">傳提醒給家人</button> <button class="b" data-fscare="book|${x.id}">電話確認後代約</button>`;
    return pg(`保養到期 <small>家電檔案裡該保養或建議換新的家電；還沒聯絡的排最上面｜共 ${L.length} 台</small>`,
      L.length ? tbl(['家庭', '家電', '使用年數', '狀態', '聯絡', '最近一次', '處理'], L.map(x => [esc(x.household) + `<div class="mu" style="font-size:12px">${esc(x.owner || '')}</div>`, esc(x.name), x.years + ' 年', tg(x.need === '建議換新' ? '建議換新' : '待保養'), tg(x.state === '還沒聯絡' ? '待聯絡' : x.state), esc(x.last || '—'), act(x)]))
        : '<div class="mu">這個月沒有到期的家電。</div>');
  }
  const v0 = vNew;
  window.JCONV = function (k) {
    if (k === 'msg') return vMsg();
    if (k === 'repair') return vRepair();
    const h = v0(k);
    if (k === 'subs') { if (!F.docs) load().then(render); return h + `<div style="margin-top:14px">${vElder()}</div>`; }
    if (k === 'prod' && window.JJJPK && C.vProd) { const P = window.JJJPK; return (h || C.vProd()) + `<div style="margin-top:14px">${pg('揪夜安服務包 <small>跟家人 App、師傅 App 同一份內容；' + esc(P.warranty) + '</small>', tbl(['服務包', '怎麼做', '價格', '工時', '包含', '不包含'], P.packs.map(p => { const R = window.JJJFS ? window.JJJFS.pkPrices() : {}; return ['<b>' + esc(p.n) + '</b>', esc(p.how), (p.pr || []).map(([n, k, u]) => esc(n) + ' ' + (R[k] ? '$' + R[k].toLocaleString() + (u === '次' ? '' : '／' + u) : k === 'fix_visit' ? '免費' : '現場報價')).join('<br>'), esc(p.time), esc(p.inc.join('、')), esc(p.exc.join('、'))]; })))}</div>`; }
    if (k === 'after') { if (!F.care) api('/svc/care-due').then(d => { F.care = d; render(); }).catch(() => { F.care = { items: [] }; render(); }); return vCare() + `<div style="margin-top:14px">${h}</div>`; }
    return h;
  };
  // 進入頁面時重新讀；別的分頁（家人、師傅）改了資料也重新讀
  document.addEventListener('click', e => { const t = e.target.closest('[data-v]'); if (t && ['msg', 'repair', 'subs', 'after'].includes(t.dataset.v)) { F.d = null; F.docs = null; F.care = null; } }, true);
  addEventListener('storage', e => { if (e.key === 'jjj_web_db_v7' && ['msg', 'repair', 'subs', 'after'].includes(ST.view)) { F.care = null; setTimeout(() => load().then(render), 90); } });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-fsa]'); if (!b || F.busy) return;
    const [a, hid, id, r] = b.dataset.fsa.split('|'), body = { a, hid: +hid, id, r };
    if (a === 'assign') { const s = document.querySelector(`[data-fstech="${hid}|${CSS.escape(id)}"]`); body.tech = s ? +s.value : 0; }
    if (a === 'reply') { const s = document.querySelector(`[data-fsatx="${hid}|${CSS.escape(id)}"]`); if (s && s.value.trim()) body.text = s.value.trim(); }
    if (a === 'discount') { const s = document.querySelector(`[data-fsamt="${hid}|${CSS.escape(id)}"]`); body.amount = s ? s.value.trim() : ''; }
    F.busy = true; b.disabled = true;
    try { const d = await api('/svc/act', { method: 'POST', body }); say(d.queued ? '已送門市主管核准，核准後會通知家人' : '已更新：' + d.status + '，家人的 App 會收到通知'); await load(); render(); }
    catch (er) { b.disabled = false; say(er.message || '更新失敗'); }
    finally { F.busy = false; }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-fsc]'); if (!b || F.busy) return;
    const id = b.dataset.fsc, s = document.querySelector(`[data-fsctx="${CSS.escape(id)}"]`), text = s ? s.value.trim() : ''; if (!text) return say('請輸入回覆');
    F.busy = true; b.disabled = true;
    try { await api('/comm', { method: 'POST', body: { kind: 'cm', post_id: id, data: { text } } }); say('已回覆，家人在 App 社群看得到'); await load(); render(); }
    catch (er) { b.disabled = false; say(er.message || '回覆失敗'); }
    finally { F.busy = false; }
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-fscare]'); if (!b || F.busy) return;
    const [a, id] = b.dataset.fscare.split('|'); F.busy = true; b.disabled = true;
    try { await api('/svc/care-act', { method: 'POST', body: { a, device_id: +id } }); say(a === 'remind' ? '已傳提醒，家人在 App 和 LINE 會收到' : '已建立保養預約，到「報修與保固」排時段與師傅'); F.care = await api('/svc/care-due'); render(); }
    catch (er) { b.disabled = false; say(er.message || '操作失敗'); }
    finally { F.busy = false; }
  });
})();
