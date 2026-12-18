// 揪居家｜S89 存到我家（12/16 使用者定稿 S89-6）
// 1. 共用「存到我家」抽屜：商品小卡、門市 QR、線上購物 AR、擺擺看都用同一個（選家、空間、數量；已存可修改或移除）
// 2. 存好提示條：底欄上方 4 秒，附「查看清單」
// 3. 我家清單頁（mylist）：依家分頁、依空間分組，標來源與 AR 量到的尺寸；底欄「請店員報價／全部加入購物車」
// 4. 揪居家主頁「我家清單」卡（縮圖、件數、合計）
// 用語只用兩個：「存到我家」（商品進清單）、「擺放位置」（擺擺看裡的位置）
// 資料：home_picks（store9.js）；實用版不載入
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, render, api } = J;
  const $ = n => '$' + Number(n || 0).toLocaleString();
  const SPACES = ['臥室', '走道', '浴室', '客廳', '還沒想好'];
  const BBSKU = ['light', 'strip', 'rail', 'mat'];   // 擺擺看商品盤有的
  const PINSP = { light: '走道', strip: '浴室', mat: '浴室', rail: '臥室', btn: '臥室' };
  const unit = sku => sku === 'light' ? '顆' : /^ac/.test(sku) ? '台' : '件';
  const lenM = () => { const a = S.hh && S.hh.assessment && S.hh.assessment.measures; const v = (J.DIMS && J.DIMS.bedBathM(a)) || (a && +(a.bed_bath_m || a.corridor_m)); return v > 0 ? v : 4.2; }; // S111：先讀 home_dims（公分）
  const sug = sku => sku === 'light' ? Math.max(1, Math.ceil(lenM() / 1.5)) : 1;
  const app = () => document.getElementById('app') || document.body;
  const toast = m => (J.toast ? J.toast(m) : window.toast && window.toast(m));
  const go = v => { if (J.go) J.go(v); else { S.stack.push(v); (J.LOAD[v] ? J.LOAD[v]() : Promise.resolve()).then(render); } };
  const measTxt = m => {
    if (!m) return '';
    const a = [];
    if (m.wall) a.push('牆寬 ' + m.wall + ' cm'); if (m.top != null) a.push('上方留空 ' + m.top + ' cm'); if (m.ceil) a.push('天花板 ' + m.ceil + ' cm');
    if (m.txt) a.push(m.txt);
    return a.join('、') + (m.fit ? '｜' + m.fit : '');
  };

  // ---------- 提示條 ----------
  function snack(msg, act) {
    const old = document.getElementById('s89snack'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 's89snack'; d.className = 's89snack'; d.setAttribute('role', 'status');
    d.innerHTML = `<span>${esc(msg)}</span>${act === false ? '' : '<button type="button" data-s89sn="list">查看清單</button>'}`;
    d.addEventListener('click', e => { if (e.target.closest('[data-s89sn]')) { d.remove(); openList(); } });
    app().appendChild(d); clearTimeout(snack.t); snack.t = setTimeout(() => d.remove(), 4000);
  }

  // ---------- 共用抽屜 ----------
  // o = { sku, src, space, qty, meas, hid, id（修改）, title, done(r) }
  const SH = { o: null, d: null };
  function close() { const b = document.getElementById('s89bg'); if (b) b.remove(); const s = document.getElementById('s89sheet'); if (s) s.remove(); SH.o = null; }
  function drawSheet() {
    const o = SH.o, d = SH.d; if (!o) return;
    const p = d.p, H = d.homes || [], edit = !!o.id, u = unit(o.sku);
    const tip = !edit && o.sku === 'light' ? `<span class="s89tip">建議 ${sug('light')} 顆（走道 ${lenM()} 公尺）</span>` : '';
    const mt = measTxt(o.meas);
    let s = document.getElementById('s89sheet');
    if (!s) {
      const bg = document.createElement('div'); bg.id = 's89bg'; bg.className = 's89bg'; bg.addEventListener('click', close); app().appendChild(bg);
      s = document.createElement('div'); s.id = 's89sheet'; s.className = 's89sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.addEventListener('click', onSheet); app().appendChild(s);
    }
    s.setAttribute('aria-label', edit ? '修改我家清單' : '存到我家');
    s.innerHTML = `<div class="grab"></div>
      <div class="s89hd">${p && p.img ? `<img src="${p.img}" alt="">` : ''}<span><b>${edit ? '修改我家清單' : '存到我家'}</b><small>${p ? esc(p.n) : ''}</small></span><button type="button" class="x" data-s89="x" aria-label="關閉">✕</button></div>
      <p class="s89sub">存好後在「我家清單」看得到，門市店員報價時也看得到</p>
      ${H.length > 1 || !edit ? `<div class="s89lb">存到哪個家</div><div class="s89ch">${H.map(h => `<button type="button" class="${h.id === o.hid ? 'on' : ''}" data-s89h="${h.id}" ${edit ? 'disabled' : ''}>${esc(h.name)}</button>`).join('')}</div>` : ''}
      <div class="s89lb">放在哪個空間</div><div class="s89ch">${SPACES.map(x => `<button type="button" class="${x === o.space ? 'on' : ''}" data-s89s="${x}">${x}</button>`).join('')}</div>
      <div class="s89lb">數量</div><div class="s89qt"><span class="s89st" role="group" aria-label="數量（${u}）"><button type="button" data-s89="m" aria-label="減少" ${o.qty <= 1 ? 'disabled' : ''}>－</button><b data-s89q aria-live="polite">${o.qty}</b><button type="button" data-s89="p" aria-label="增加" ${o.qty >= 9 ? 'disabled' : ''}>＋</button></span>${tip}</div>
      ${mt ? `<div class="s89ms">量到的尺寸一起存到<b>「${esc(((H.find(h => h.id === o.hid) || {}).name || '') + '・' + o.space)}」</b>：${esc(mt)}${o.dims ? '<br><span style="color:#6B6262">換空間，尺寸就跟著存到那個空間；下次開 AR 放現場會帶出來</span>' : ''}</div>` : ''}
      <button type="button" class="s89go" data-s89="ok">${edit ? '更新' : '存起來'}</button>
      ${edit ? '<button type="button" class="s89rm" data-s89="rm">從我家清單移除</button>' : ''}`;
  }
  async function onSheet(e) {
    const t = e.target.closest('[data-s89],[data-s89h],[data-s89s]'); if (!t || t.disabled) return;
    const o = SH.o, dd = t.dataset; if (!o) return;
    if (dd.s89h) { o.hid = +dd.s89h; return drawSheet(); }
    if (dd.s89s) { o.space = dd.s89s; return drawSheet(); }
    const a = dd.s89;
    if (a === 'x') return close();
    if (a === 'm') { o.qty = Math.max(1, o.qty - 1); return drawSheet(); }
    if (a === 'p') { o.qty = Math.min(9, o.qty + 1); return drawSheet(); }
    t.disabled = true;
    try {
      const H = SH.d.homes || [], hm = H.find(h => h.id === o.hid) || {}, u = unit(o.sku);
      let r;
      if (a === 'rm') { await api('/home/picks/' + o.id, { method: 'DELETE' }); r = { removed: 1 }; snack('已從我家清單移除', false); }
      else if (o.id) { r = await api('/home/picks/' + o.id, { method: 'PATCH', body: { space: o.space, qty: o.qty } }); snack(`已更新 ${hm.name || ''}・${o.space}（${o.qty} ${u}）`); }
      else { r = await api('/home/picks', { method: 'POST', body: { sku: o.sku, household_id: o.hid, space: o.space, qty: o.qty, src: o.src || '小卡', meas: o.meas || null } }); snack(`已存到 ${r.home}・${r.space}（${r.qty} ${u}）`); }
      const done = o.done, oo = Object.assign({}, o); close(); if (done) await done(r, oo); else render();
    } catch (er) { t.disabled = false; toast(er.message || '存不進去，請再試一次'); }
  }
  // 開抽屜：沒登入家庭帳號就提示
  async function open(o) {
    if (!S.me || S.me.role !== 'family') { toast('先用家庭帳號登入，才能存到長輩家'); return false; }
    let d; try { d = await api('/card/' + o.sku); } catch (e) { toast(e.message); return false; }
    if (!d.homes || !d.homes.length) { toast('先建立長輩家，才能存到我家'); return false; }
    const x = Object.assign({}, o);
    if (!x.hid || !d.homes.some(h => h.id === x.hid)) x.hid = (S.hh && S.hh.household && d.homes.some(h => h.id === S.hh.household.id)) ? S.hh.household.id : d.homes[0].id;
    // 已存過同一個家：改成修改那一筆（不重複一筆）
    if (!x.id && x.edit) { const sv = (d.saved || []).find(s => s.household_id === x.hid && (!x.space || s.space === x.space)) || (d.saved || []).find(s => s.household_id === x.hid); if (sv) { x.id = sv.id; x.space = sv.space; x.qty = sv.qty || 1; } }
    if (!x.space || !SPACES.includes(x.space)) x.space = PINSP[x.sku] || '走道';
    if (!x.qty) x.qty = sug(x.sku);
    SH.o = x; SH.d = d; SH.v = S.stack[S.stack.length - 1]; drawSheet(); return true;
  }
  // 這個商品存在哪（給小卡、AR 判斷「✓ 已存到我家」）
  const savedIn = (d, hid) => !!(d && d.saved && d.saved.some(s => s.household_id === hid));

  // ---------- 我家清單頁 ----------
  const L = () => S.s89 || (S.s89 = { tab: null, d: null });
  async function loadList() { const c = L(); try { c.d = await api('/home/picks'); } catch (e) { c.d = { picks: [], homes: [] }; } const H = c.d.homes || []; if (!H.some(h => h.id === c.tab)) c.tab = (S.hh && S.hh.household && H.some(h => h.id === S.hh.household.id)) ? S.hh.household.id : (H[0] || {}).id; }
  function openList() { if (S.stack[S.stack.length - 1] === 'mylist') { loadList().then(render); return; } go('mylist'); }
  const total = P => P.reduce((a, r) => a + (r.p ? r.p.price * (r.qty || 1) : 0), 0);
  const md = s => s ? s.slice(5, 10).replace('-', '/') : '';
  const SRCN = { '小卡': '商品小卡', 'AR': 'AR 放現場' };
  V.mylist = () => {
    const c = L(), d = c.d; if (!d) return `${J.hdr('我家清單')}<div class="scroll"><div class="card muted">載入中…</div></div>`;
    const H = d.homes || [], P = (d.picks || []).filter(r => r.p), mine = P.filter(r => r.household_id === c.tab);
    const tabs = H.length ? `<div class="s89tb" role="tablist">${H.map(h => `<button type="button" role="tab" aria-selected="${h.id === c.tab}" data-s89t="${h.id}">${esc(h.name)} ${P.filter(r => r.household_id === h.id).length} 件</button>`).join('')}</div>` : '';
    if (!mine.length) return `${J.hdr('我家清單')}<div class="scroll s89l">${tabs}<div class="s89emp"><b>還沒存任何商品</b><p>在商品頁、AR 放現場、擺擺看按「存到我家」，就會出現在這裡</p><button type="button" class="s89go" data-s89l="bb">去擺擺看</button><button type="button" class="s89lk" data-s89l="shop">或逛揪夜安推薦商品 ›</button></div></div>`;
    const grp = SPACES.filter(sp => mine.some(r => r.space === sp)).map(sp => {
      const R = mine.filter(r => r.space === sp);
      return `<div class="s89gp"><b>${sp}</b><span>${R.length} 項</span></div>` + R.map(r => `<div class="s89it" data-s89id="${r.id}"><div class="pr"><img src="${r.p.img}" alt=""><div class="tx"><b>${esc(r.p.n)}${r.qty > 1 ? ' × ' + r.qty : ''}</b><div><span class="src">${esc(SRCN[r.src || '小卡'] || r.src)}</span><span class="src">${md(r.created_at)}</span>${r.quoted ? '<span class="src q">店員已帶進報價</span>' : ''}</div></div><b class="pz">${$(r.p.price * (r.qty || 1))}</b></div>
        ${r.meas ? `<div class="s89ms">AR 量到：${esc(measTxt(r.meas))}</div>` : ''}
        <div class="ac">${BBSKU.includes(r.sku) ? `<button type="button" data-s89l="bbsku" data-sku="${r.sku}">在擺擺看看</button>` : ''}<button type="button" data-s89l="edit" data-id="${r.id}">修改</button></div></div>`).join('');
    }).join('');
    const n = mine.reduce((a, r) => a + (r.qty || 1), 0);
    return `${J.hdr('我家清單')}<div class="scroll s89l">${tabs}${grp}
      <div class="s89bar"><div class="sum"><span>合計 ${n} 件</span><b>${$(total(mine))}</b></div><div class="two"><button type="button" class="g" data-s89l="quote">請店員報價</button><button type="button" class="p" data-s89l="cart">全部加入購物車</button></div></div></div>`;
  };
  J.LOAD.mylist = loadList;

  const view = document.getElementById('view');
  view.addEventListener('click', async e => {
    const t = e.target.closest('[data-s89t],[data-s89l],[data-s89card]'); if (!t) return;
    e.stopPropagation(); const c = L(), dd = t.dataset;
    if (dd.s89card) { openList(); return; }
    if (dd.s89t) { c.tab = +dd.s89t; render(); return; }
    const a = dd.s89l, mine = ((c.d && c.d.picks) || []).filter(r => r.p && r.household_id === c.tab);
    if (a === 'bb') { if (J.openBB) J.openBB({}); }
    else if (a === 'bbsku') { if (J.openBB) J.openBB({ sku: dd.sku, home: c.tab }); }
    else if (a === 'shop') { go('eshop'); }
    else if (a === 'edit') { const r = mine.find(x => x.id === +dd.id); if (r) open({ sku: r.sku, id: r.id, hid: r.household_id, space: r.space, qty: r.qty || 1, meas: r.meas, done: async () => { await loadList(); render(); } }); }
    else if (a === 'cart') { if (window.JJJCART && mine.length) { window.JJJCART.addCart(mine.map(r => ({ sku: r.sku, qty: r.qty || 1 })), '我家清單'); } else toast('清單是空的'); }
    else if (a === 'quote') { go('optC'); }
  }, true);

  // 換頁就收起抽屜與提示條（抽屜掛在 App 外框上，不會跟著畫面重畫）
  (window.JJJHOOKS = window.JJJHOOKS || []).push(v => { if (SH.o && v !== SH.v) close(); });
  // ---------- 主頁「我家清單」卡 ----------
  let cardReq = 0;
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => {
    if (v !== 'm2' || S.home !== 'parents' || !S.me || S.me.role !== 'family' || el.querySelector('.s89card')) return;
    const n = ++cardReq;
    api('/home/picks').then(d => {
      if (n !== cardReq || !el.isConnected || el.querySelector('.s89card')) return;
      const hid = S.hh && S.hh.household && S.hh.household.id, P = (d.picks || []).filter(r => r.p && (!hid || r.household_id === hid));
      const cnt = P.reduce((a, r) => a + (r.qty || 1), 0), th = P.slice(0, 3).map(r => `<img src="${r.p.img}" alt="">`).join('') + (P.length > 3 ? `<span class="more">＋${P.length - 3}</span>` : '');
      const html = `<section class="sx s89card" data-sx="s89"><div class="sxh"><b>我家清單</b><button class="sxm" data-s89card="1">看全部 <span class="chev">›</span></button></div>
        ${P.length ? `<button type="button" class="s89cb" data-s89card="1"><span class="th">${th}</span><span class="muted">已存 ${cnt} 件，合計 ${$(total(P))}｜門市店員看得到</span></button>`
        : `<button type="button" class="s89cb" data-s89card="1"><span class="muted">還沒存任何商品。在商品頁、AR 放現場、擺擺看按「存到我家」，就會出現在這裡</span></button>`}</section>`;
      const sc = el.querySelector('.scroll') || el, first = sc.querySelector('section.sx');
      if (first) first.insertAdjacentHTML('beforebegin', html); else sc.insertAdjacentHTML('beforeend', html);
    }).catch(() => { });
  });

  J.S89 = { open, close, snack, savedIn, openList, loadList, measTxt, SPACES, unit };

  if (!document.getElementById('s89Css')) {
    const s = document.createElement('style'); s.id = 's89Css'; s.textContent = `
.s89bg{position:absolute;inset:0;background:rgba(0,0,0,.35);z-index:60}
.s89sheet{position:absolute;left:0;right:0;bottom:0;max-height:86%;overflow:auto;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -4px 16px rgba(0,0,0,.12);padding:10px 16px 20px;z-index:61;color:#1D2433}
.s89sheet .grab{width:40px;height:4px;border-radius:2px;background:#d9d4cf;margin:0 auto 12px}
.s89hd{display:flex;gap:12px;align-items:center}.s89hd img{width:52px;height:52px;border-radius:10px;object-fit:cover;background:#F4F2F0;flex:none}.s89hd span{flex:1;min-width:0}.s89hd b{display:block;font-size:17px}.s89hd small{display:block;color:#7A736D;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.s89hd .x{flex:none;width:36px;height:36px;display:flex;align-items:center;justify-content:center;padding:0;border:0;border-radius:50%;background:#F4F2F0;color:#2B2A2E;font:inherit;font-size:16px;cursor:pointer}
.s89sub{margin:8px 0 4px;color:#7A736D;font-size:13px;line-height:1.5}
.s89lb{margin:12px 0 6px;color:#7A736D;font-size:13px}
.s89ch{display:flex;flex-wrap:wrap;gap:6px}.s89ch button{min-height:40px;padding:0 14px;border-radius:20px;border:1px solid #e6e1dc;background:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.s89ch button.on{border-color:#D4003C;color:#D4003C;background:#FFF5F8}.s89ch button:disabled:not(.on){opacity:.45}
.s89qt{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.s89st{display:inline-flex;align-items:center;border:1.5px solid #e4dfe1;border-radius:8px;flex:none}
.s89st button{width:44px;height:44px;display:flex;align-items:center;justify-content:center;padding:0;border:0;background:none;font:inherit;font-size:17px;color:#4a4347;cursor:pointer}.s89st button:disabled{opacity:.35}
.s89st b{min-width:44px;text-align:center;font-size:16px}.s89tip{color:#7A736D;font-size:13px}
.s89ms{margin-top:10px;background:#F4F2F0;border-radius:10px;padding:8px 10px;font-size:13px;color:#4A4242;line-height:1.5}
.s89go{display:flex;align-items:center;justify-content:center;box-sizing:border-box;text-align:center;width:100%;min-height:48px;margin-top:16px;border:0;border-radius:24px;background:#D4003C;color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}.s89go:disabled{opacity:.6}
.s89rm,.s89lk{display:block;text-align:center;width:100%;min-height:40px;margin-top:6px;border:0;background:none;color:#D4003C;font:inherit;font-size:14px;font-weight:700;cursor:pointer}.s89lk{color:#7A736D;font-weight:600}
.s89snack{position:absolute;left:12px;right:12px;bottom:96px;z-index:59;background:#1F1A1A;color:#fff;border-radius:14px;padding:10px 14px;display:flex;align-items:center;gap:10px;font-size:14px;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.s89snack span{flex:1;min-width:0}.s89snack button{flex:none;border:0;background:none;color:#FFB3C6;font:inherit;font-weight:800;cursor:pointer;min-height:36px}
.s89l{background:#F4F2F0;padding-bottom:0}.s89tb{display:flex;gap:6px;margin:0 16px 8px;background:#fff;border-radius:12px;padding:4px}.s89tb button{flex:1;text-align:center;min-height:40px;border:0;border-radius:9px;background:none;font:inherit;font-weight:700;color:#6B6560;cursor:pointer}.s89tb button[aria-selected="true"]{background:#1F1A1A;color:#fff}
.s89gp{display:flex;justify-content:space-between;align-items:baseline;margin:14px 20px 6px}.s89gp b{font-size:15px}.s89gp span{color:#7A736D;font-size:13px}
.s89it{margin:0 16px 8px;background:#fff;border-radius:16px;padding:12px 16px}.s89it .pr{display:flex;gap:12px;align-items:center}.s89it img{width:52px;height:52px;border-radius:10px;object-fit:cover;background:#F4F2F0;flex:none}
.s89it .tx{flex:1;min-width:0}.s89it .tx>b{display:block;font-size:14.5px;line-height:1.35}.s89it .pz{flex:none;font-size:15px}
.s89it .src{display:inline-block;margin:4px 4px 0 0;font-size:11.5px;color:#6B6560;background:#F4F2F0;border-radius:6px;padding:1px 7px}.s89it .src.q{background:#E8F4EC;color:#2E7D4F}
.s89it .ac{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}.s89it .ac button{min-height:36px;padding:0 14px;border:1px solid #e6e1dc;border-radius:18px;background:#fff;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.s89emp{margin:20px 16px;background:#fff;border-radius:16px;padding:28px 16px 16px;text-align:center}.s89emp b{font-size:16px}.s89emp p{color:#7A736D;font-size:13.5px;line-height:1.6;margin:6px 0 4px}
.s89bar{position:sticky;bottom:0;margin-top:14px;background:#fff;border-top:1px solid #EEE8E6;padding:10px 16px 16px;z-index:5}
.s89bar .sum{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}.s89bar .sum span{color:#7A736D;font-size:13.5px}.s89bar .sum b{font-size:18px;color:#D4003C}
.s89bar .two{display:grid;grid-template-columns:1fr 1.2fr;gap:8px}.s89bar .two button{display:flex;align-items:center;justify-content:center;box-sizing:border-box;text-align:center;padding:0 6px;min-height:48px;border-radius:24px;font:inherit;font-weight:800;cursor:pointer}.s89bar .g{border:1px solid #D4003C;background:#fff;color:#D4003C}.s89bar .p{border:0;background:#D4003C;color:#fff}
.s89card .s89cb{display:block;width:100%;text-align:left;border:0;background:none;padding:4px 0 2px;font:inherit;cursor:pointer}.s89card .th{display:flex;gap:6px;align-items:center;margin-bottom:6px}.s89card .th img{width:44px;height:44px;border-radius:8px;object-fit:cover;background:#F4F2F0}
.s89card .more{display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:30px;border:1px solid #e6e1dc;border-radius:15px;font-size:12.5px;padding:0 8px}.s89card .muted{display:block;font-size:13px;line-height:1.5}
`; document.head.appendChild(s);
  }
})();
