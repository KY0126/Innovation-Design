// 揪居家｜門市店員端：預約與來客、預約前準備、常見問題、到店報到（D9 第 12～15 步，2026/12/12）
// 讀 App 存在同一個瀏覽器的預約資料（localStorage jjj_visit_v1）；Demo 資料，不連雲端。
(function () {
  const C = window.JCON; if (window.JJJ_LIVE || !C || !window.JCONV) return;
  const { ST, esc, pg, tbl } = C, KEY = 'jjj_visit_v1', FAQ = 'jjj_faq_v1', BUSY = 'jjj_store_busy', WK = '日一二三四五六';
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const NAMES = { 'chen@example.com': '陳小姐（林媽媽家）', 'li@example.com': '李小姐（李先生家）' };
  const PD = { light: ['IRIS LED 造型感應燈（電池式）', '$597', '展示區 2'], mat: ['KEYTOSS 專利環保止滑墊', '$139', '倉庫，要調貨'], strip: ['PHILIPS WiZ 全彩燈帶 2 米', '$1,990', '展示區 1'], btn: ['KINYO 床邊呼叫鈴', '$249', '展示區 3'] };
  const recs = () => { const a = ld(KEY, {}); return Object.keys(a).filter(k => a[k].visit).map(k => Object.assign({ email: k, name: NAMES[k] || k }, a[k])); };
  const save = (email, patch) => { const a = ld(KEY, {}); a[email] = Object.assign({}, a[email] || {}, patch); localStorage.setItem(KEY, JSON.stringify(a)); };
  const first = () => recs().find(r => r.visit.status !== '已取消') || recs()[0] || null;
  const hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const now = new Date(), isoNow = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const sub = () => ST.vsub || 'list';
  const bt = (a, t, cls) => `<button class="b ${cls || ''}" data-vst="${a}">${t}</button>`;
  const tagS = (t, c) => `<span class="tag ${c || ''}">${t}</span>`;
  function status(r) { const v = r.visit; if (v.status === '已取消') return tagS('已取消', 'gray'); if (v.checkedIn) return tagS('已報到 ' + esc(v.checkedIn), 'ok'); const n = ((r.prep && r.items) || r.items || []).length, y = (r.asks && r.asks.y || []).length; return tagS(`${v.willCome === false ? '未回覆' : '會到'}｜看 ${(r.items || []).length} 項${y ? '｜' + y + ' 題待答' : ''}`, 'ok'); }
  function list() {
    const R = recs(), busy = localStorage.getItem(BUSY) === '1', f = ST.vsf || 'all';
    const rows = R.map(r => ({ k: 'b', time: r.visit.d === isoNow ? r.visit.t : r.visit.d.slice(5).replace('-', '/') + ' ' + r.visit.t, ty: '預約', who: esc(r.name), st: status(r), go: 1 }))
      .concat([{ k: 'b', time: '16:30', ty: '預約', who: '吳先生家', st: tagS('已取消', 'gray') }, { k: 'w', time: '現場', ty: '現場購買', who: '走進來的顧客', st: tagS('可開擺擺看', 'gray') }]);
    const nB = rows.filter(x => x.k === 'b').length, nW = rows.length - nB, show = rows.filter(x => f === 'all' || (f === 'b') === (x.k === 'b'));
    const chk = ST.vsc ? checkin() : '';
    const d = new Date();
    return `<div class="panel"><div class="ph">預約與來客 <small>今天 ${d.getMonth() + 1}/${d.getDate()}（${WK[d.getDay()]}）</small></div><div class="pb">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap"><span class="mu">現在人潮（監視器 1F ${busy ? 32 : 18} 人）${tagS(busy ? '人多' : '人少', busy ? '' : 'ok')}</span>${bt('busy', busy ? '現在很忙（已開啟）' : '現在很忙', busy ? 'pri' : '')}</div>
      <div style="display:flex;gap:8px;margin-bottom:10px">${[['all', '全部', rows.length], ['b', '預約', nB], ['w', '現場', nW]].map(([k, t, n]) => `<button class="b ${f === k ? 'pri' : ''}" data-vst="f|${k}" aria-pressed="${f === k}">${t} ${n}</button>`).join('')}</div>
      <table class="actbl"><thead><tr><th>時間</th><th>類型</th><th>顧客</th><th>狀態</th></tr></thead><tbody>${show.map(x => `<tr ${x.go ? 'data-vst="prep" style="cursor:pointer"' : ''}><td>${x.time}</td><td>${x.ty}</td><td>${x.who}</td><td>${x.st}</td></tr>`).join('')}</tbody></table>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${bt('scan', '掃 QR', 'pri')}${bt('walk', '登記現場來客')}${bt('faq', '常見問題')}</div></div></div>${chk}`;
  }
  function checkin() {
    const r = first(), v = r && r.visit, done = v && v.checkedIn;
    const it = r ? (r.items || []) : [], ready = r && r.visit.ready ? Object.keys(r.visit.ready).filter(k => r.visit.ready[k]).length : 0;
    return `<div class="panel" style="margin-top:12px"><div class="ph">到店報到 <small>在「預約與來客」按「掃 QR」，跟掃家電名片同一顆</small></div><div class="pb">
      <div style="display:flex;gap:8px;margin-bottom:10px;align-items:center">${bt('scanok', '掃 QR', 'pri')}<input id="vsPh" class="fld" placeholder="輸入手機後 3 碼" maxlength="3" inputmode="numeric" style="width:160px;height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px">${bt('code', '確認')}</div>
      ${ST.vsmsg ? `<div class="mu" style="color:#A3122A;margin-bottom:8px">${esc(ST.vsmsg)}</div>` : ''}
      ${done ? `<div style="background:#E3F1E8;border-radius:10px;padding:12px;line-height:1.8"><b style="color:#1E6B3A">已報到 ${esc(v.checkedIn)}</b>｜${esc(r.name.replace(/（.*/, ''))}、${esc((r.name.match(/（(.*)家）/) || [0, '林媽媽'])[1])}<br>預約 ${esc(v.t)}｜到店想看 ${it.length} 項，${ready} 項已備好${it.includes('light') ? '（展示區 2）' : ''}<br>${it.includes('mat') && !(v.ready || {}).mat ? '止滑墊在倉庫，調貨約 10 分鐘' : ''}</div><button class="b pri" style="margin-top:10px;width:100%" data-vst="prep">開始接待，打開預約前準備</button>` : ''}</div></div>`;
  }
  function prep() {
    const r = first(); if (!r) return `<div class="panel"><div class="ph">預約前準備</div><div class="pb mu">目前沒有預約。請先在 App 預約門市。${bt('list', '回預約與來客')}</div></div>`;
    const v = r.visit, p = Object.assign({ who: ['78 歲', '扶牆走'], path: ['臥室到浴室'], when: ['半夜', '起床 2 次'], bad: ['太暗', '地滑'], home: ['床邊插座 1 個', '自有房子'] }, r.prep || {}), it = r.items || [], y = (r.asks && r.asks.y) || [], g = (r.asks && r.asks.g) || [];
    const at = r.prepAt ? new Date(r.prepAt) : null;
    return `<div class="panel"><div class="ph">${esc(r.name.replace(/（.*/, ''))}｜${esc(v.t)} 預約前準備 ${at ? `<small style="background:#FBF0D9;color:#7A5300;border-radius:4px;padding:2px 8px">問題已更新 ${at.getMonth() + 1}/${at.getDate()} ${hm(at)}</small>` : '<small>還沒填到店準備</small>'}</div><div class="pb">
      <div class="mu" style="margin-bottom:8px">${esc((r.name.match(/（(.*)）/) || [0, ''])[1])}｜長輩一起到店</div>
      <div style="background:#F6F4F3;border-radius:10px;padding:10px 12px;margin-bottom:12px"><b>情境：</b>${esc(p.who.join('、'))}｜${esc(p.path.join('、'))}約 5 公尺｜${esc(p.when.join(''))}｜${esc(p.bad.join('、'))}｜${esc(p.home.join('、'))}</div>
      <b>到店想看（逐項勾已備好）</b>${it.length ? it.map(k => `<label style="display:flex;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid #EEE8E6"><input type="checkbox" data-vst="rd|${k}" ${(v.ready || {})[k] ? 'checked' : ''} style="width:20px;height:20px"><span style="flex:1">${esc(PD[k][0])} ${PD[k][1]}</span><span class="mu">${esc(PD[k][2])}</span></label>`).join('') : '<div class="mu" style="padding:8px 0">客人沒有選到店想看的商品</div>'}
      ${y.length ? `<div style="background:#FBF0D9;border-radius:10px;padding:10px 12px;margin-top:14px"><b>到店要回答（揪揪答不了）</b>${y.map(q => `<div style="margin-top:6px">${esc(q)}</div>`).join('')}<div class="mu" style="margin-top:6px">回答後可以把答案加進常見問題（店長審核）</div></div>` : ''}
      ${g.length ? `<div style="margin-top:14px"><b>揪揪已回答（不用再解釋）</b>${g.map(q => `<div class="mu" style="margin-top:4px">${esc(q)}</div>`).join('')}</div>` : ''}
      <div style="margin-top:14px"><b>列入揪心願</b><div class="mu" style="margin-top:4px">WiZ 動作感應器</div></div>
      <div style="display:flex;gap:8px;margin-top:14px">${bt('ready', '商品都備好了', 'pri')}${bt('list', '回預約與來客')}</div></div></div>`;
  }
  function faq() {
    const n = ld(FAQ, {}), base = [['床邊插座不夠怎麼辦？', 23, 41, 12], ['感應夜燈要裝幾顆？', 18, 30, 9], ['租屋可以裝扶手嗎？', 12, 15, 3]];
    const ys = []; recs().forEach(r => ((r.asks && r.asks.y) || []).forEach(q => { if (!ys.includes(q) && !base.some(b => b[0] === q)) ys.push(q); }));
    const rows = base.map(([q, a, b, c]) => `<tr><td>${esc(q)}</td><td>${a + (n[q] || 0)}</td><td>${b}</td><td>${c}</td><td><button class="b" data-vst="plus|${esc(q)}" title="現場被問時按一下">＋1</button><small class="mu" style="display:block;font-size:11px;margin-top:2px;white-space:nowrap">現場被問時按一下</small></td></tr>`).concat(ys.map(q => `<tr><td>${esc(q)}</td><td>${4 + (n[q] || 0)}</td><td>—</td><td>—</td><td>${tagS('客人問過，待補答案', 'y')}</td></tr>`));
    if (!ys.length) rows.push(`<tr><td>夜燈可以插在延長線上嗎？</td><td>4</td><td>—</td><td>—</td><td>${tagS('客人問過，待補答案', 'y')}</td></tr>`);
    return `<div class="panel"><div class="ph">常見問題 <small>客人問過的題目</small></div><div class="pb"><table class="actbl"><thead><tr><th>題目</th><th>被問</th><th>點開</th><th>點開後仍預約</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table>
      <div class="mu" style="margin-top:10px">被問＝線上次數（系統自動算）＋門市現場按「＋1」記錄的次數；被問次數決定 App「其他人也問」的順序；揪揪答不了的題自動進來，補好答案、店長審核後上架；數字是示範值</div><div style="margin-top:10px">${bt('list', '回預約與來客')}</div></div></div>`;
  }
  const v0 = window.JCONV;
  window.JCONV = function (k) {
    if (k !== 'visit') return v0(k);
    return sub() === 'prep' ? prep() : sub() === 'faq' ? faq() : list();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-vst]'); if (!t || t.tagName === 'INPUT') return;
    const [a, x] = t.dataset.vst.split('|'), r = first();
    if (a === 'f') { ST.vsf = x; return C.render(); }
    if (a === 'busy') { localStorage.setItem(BUSY, localStorage.getItem(BUSY) === '1' ? '0' : '1'); return C.render(); }
    if (a === 'scan') { ST.vsc = true; ST.vsmsg = ''; return C.render(); }
    if (a === 'walk') return;
    if (a === 'faq' || a === 'prep' || a === 'list') { ST.vsub = a === 'list' ? 'list' : a; return C.render(); }
    if (a === 'plus') { const n = ld(FAQ, {}); n[x] = (n[x] || 0) + 1; localStorage.setItem(FAQ, JSON.stringify(n)); return C.render(); }
    if (a === 'ready' && r) { const rd = {}; (r.items || []).forEach(k => { rd[k] = true; }); save(r.email, { visit: Object.assign({}, r.visit, { ready: rd }) }); return C.render(); }
    if ((a === 'scanok' || a === 'code') && r) {
      const v = r.visit, today = v.d === isoNow || r.demoToday;
      if (v.status === '已取消') { ST.vsmsg = '這筆預約已取消'; return C.render(); }
      if (!today) { ST.vsmsg = '預約當天才能報到（示範：在 App 預約紀錄按「切到到店當天」）'; return C.render(); }
      if (a === 'code') { const val = (document.getElementById('vsPh') || {}).value; if (val !== (v.code || '168')) { ST.vsmsg = '手機後 3 碼對不起來，請再確認'; return C.render(); } }
      ST.vsmsg = ''; save(r.email, { visit: Object.assign({}, v, { checkedIn: hm(new Date()) }) }); return C.render();
    }
    if (a === 'scanok' || a === 'code') { ST.vsmsg = '目前沒有預約可以報到'; return C.render(); }
  });
  document.addEventListener('change', e => { const t = e.target.closest && e.target.closest('input[data-vst^="rd|"]'); if (!t) return; const r = first(); if (!r) return; const k = t.dataset.vst.split('|')[1], rd = Object.assign({}, r.visit.ready || {}, { [k]: t.checked }); save(r.email, { visit: Object.assign({}, r.visit, { ready: rd }) }); });
})();
