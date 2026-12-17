// 揪居家｜S93 三角色首頁（2026/12/17 使用者「照這樣改」示意 S93-3～S93-5）
// 林媽媽（eldh）：揪揪問候卡＋四顆大圖示、登出改灰字；門市店員（a1）、師傅（t1）：問候卡＋今日數字＋八格快捷（樣式照陳小姐首頁宮格 .hg1）。
// 數字都讀現有資料（/api 的案件、差異、工單、長輩待確認），不另存；格子只連到現有功能。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, esc } = J;
  const P = '<svg viewBox="0 0 32 32" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const G = '#9A9A9A', R = '#C8102E', g = d => `<path d="${d}" stroke="${G}"/>`, r = d => `<path d="${d}" stroke="${R}"/>`;
  const IC = {
    doc: g('M11 6h10v4H11z') + g('M8 8h16v19H8z') + r('M12 16h8M12 20h5'),
    warn: g('M16 5l12 21H4z') + r('M16 13v6M16 22.5v.5'),
    cal: `<rect x="5" y="7" width="22" height="20" rx="2" stroke="${G}"/>` + g('M5 13h22M11 4v5M21 4v5') + r('M12 19l3 3 6-6'),
    case: g('M5 9h22v17H5z') + g('M12 9V6h8v3') + r('M11 17h10'),
    add: `<circle cx="13" cy="11" r="5" stroke="${G}"/>` + g('M4 27c0-5 4-8 9-8') + r('M23 17v10M18 22h10'),
    qr: g('M5 5h8v8H5zM19 5h8v8h-8zM5 19h8v8H5z') + r('M19 19h3v3h-3zM24 24h3v3h-3z'),
    phone: `<rect x="9" y="3" width="14" height="26" rx="3" stroke="${G}"/>` + g('M13 8h6') + r('M13 22h6'),
    ai: g('M5 6h22v15H12l-7 6z') + r('M11 13.5h.5M16 13.5h.5M21 13.5h.5'),
    pin: g('M16 28s-9-8-9-14a9 9 0 0118 0c0 6-9 14-9 14z') + `<circle cx="16" cy="14" r="3" stroke="${R}"/>`,
    radar: `<circle cx="16" cy="16" r="11" stroke="${G}"/><circle cx="16" cy="16" r="5" stroke="${G}"/>` + r('M16 16l7-6'),
    tool: g('M19 6l7 7-13 13H6v-7z') + r('M17 8l7 7'),
    cam: g('M4 10h5l2-4h10l2 4h5v16H4z') + `<circle cx="16" cy="17" r="5" stroke="${R}"/>`,
    route: `<circle cx="8" cy="24" r="3" stroke="${G}"/><circle cx="24" cy="8" r="3" stroke="${R}"/>` + g('M11 24h8a4 4 0 000-8h-6a4 4 0 010-8h8'),
    list: g('M5 6h22v20H5z') + g('M10 12h12M10 17h12') + r('M10 22h7'),
    check: `<rect x="5" y="5" width="22" height="22" rx="3" stroke="${G}"/>` + r('M10 16l4 4 8-8'),
    home: g('M4 15L16 5l12 10') + g('M7.5 13v13.5h17V13') + `<path d="M16 23.5s-5-3-5-6.3a2.7 2.7 0 015-1.5 2.7 2.7 0 015 1.5c0 3.3-5 6.3-5 6.3z" stroke="${R}" fill="${R}" fill-opacity=".12"/>`,
    person: `<circle cx="16" cy="10" r="5" stroke="${G}"/>` + g('M6 28c0-6 4.5-9 10-9s10 3 10 9') + r('M22 6l3-3'),
    call: g('M8 4h5l2 6-3 2a14 14 0 008 8l2-3 6 2v5a2 2 0 01-2 2C14 26 6 18 6 6a2 2 0 012-2z') + r('M20 5a8 8 0 017 7'),
  };
  const svg = k => P + IC[k] + '</svg>';
  const CSS = `.s93h{display:flex;gap:12px;align-items:center;background:#fff;padding:14px 16px;margin:0 0 10px}
.s93h img{width:52px;height:52px;border-radius:50%;object-fit:cover;flex:none;border:2px solid #f3d3db;background:#fbf3e4}
.s93h .n{font-weight:700;font-size:1.06em}.s93h .m{font-size:.82em;color:#77716D}
.s93k{display:flex;gap:8px;margin-top:8px}.s93k div{flex:1;background:#F6F4F5;border-radius:10px;padding:5px 8px;font-size:.76em;color:#77716D;line-height:1.3}.s93k b{display:block;font-size:1.45em;color:#333}.s93k b.r{color:#C8102E}
.s93g{background:#F9F9F9;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:12px 0 6px;margin:0 0 10px;container-type:inline-size}
.s93g button{position:relative;background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:1.6cqw;padding:2cqw 0 3cqw;color:#555;font-size:3.5cqw;font-weight:600;min-height:0;width:auto;margin:0;border-radius:8px;cursor:pointer}
.s93g button:not(:nth-child(4n))::after{content:"";position:absolute;right:0;top:16%;height:52%;border-right:1.5px solid #DDD}
.s93g svg{width:10.4cqw;height:10.4cqw}
.s93g button.gl{background:radial-gradient(closest-side,rgba(228,72,112,.30),rgba(228,72,112,.14) 60%,rgba(228,72,112,0))}
.s93g i{position:absolute;top:1.6cqw;right:6cqw;width:2cqw;height:2cqw;border-radius:50%;background:#E0263C;box-shadow:0 0 0 .5cqw #fff}
.s93e{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 16px;margin-bottom:14px}
.s93e button{background:#fff;border:0;border-radius:16px;padding:16px 6px 14px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:1.25em;font-weight:700;color:#333;min-height:0;width:auto;margin:0;box-shadow:0 1px 3px rgba(0,0,0,.06);cursor:pointer}
.s93e button.red{color:#C8102E;box-shadow:0 0 0 2px #C8102E inset}
.s93e svg{width:52px;height:52px}.s93e small{font-size:.7em;color:#77716D;font-weight:400}
.s93lo{display:block;margin:4px auto 0;background:none!important;border:0!important;color:#77716D!important;font-size:15px!important;min-height:44px;text-decoration:underline;width:auto!important}`;
  if (!document.getElementById('s93Css')) { const st = document.createElement('style'); st.id = 's93Css'; st.textContent = CSS; document.head.appendChild(st); }
  const hello = () => { const h = new Date().getHours(); return h < 11 ? '早安' : h < 18 ? '午安' : '晚安'; };
  const today = () => { const d = new Date(); return `${d.getMonth() + 1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）`; };
  const grid = (L) => `<div class="s93g" data-s93g="1">${L.map(([k, l, act, gl, dot]) => `<button type="button" class="${gl ? 'gl' : ''}" data-s93="${act}" aria-label="${l}${dot ? '（有待處理）' : ''}">${dot ? '<i aria-hidden="true"></i>' : ''}${svg(k)}<span>${l}</span></button>`).join('')}</div>`;
  const hero = (av, name, sub, K) => `<div class="s93h" data-s93h="1"><img src="home/av/${av}.png" alt=""><div style="flex:1;min-width:0"><div class="n">${esc(name)}，${hello()}</div><div class="m">${esc(sub)}</div><div class="s93k">${K.map(([t, v, red]) => `<div>${t}<b class="${red ? 'r' : ''}" data-s93k="${t}">${v}</b></div>`).join('')}</div></div></div>`;

  // ---------- 門市店員：今日行程 ----------
  function advisor(view) {
    const sc = view.querySelector('.scroll'); if (!sc || sc.querySelector('[data-s93h]')) return;
    const H = S.ahome, L = S.cases, K = H && H.kpi, diffs = H ? H.diffs.filter(d => d.status === '待審核').length : 0;
    const k = [['行程', L ? L.length : '—'], ['待核准', H ? diffs : '—', diffs > 0], ['待派工', K ? K.dispatch : '—']];
    const html = hero('advisor', S.me.name || '門市店員', `${S.me.store || '全部門市'}｜${(H && H.today) || today()}`, k) + grid([
      ['doc', '開始問診', 'case', 1, 0], ['warn', '現場差異', 'diff', 1, diffs > 0], ['cal', '今日到府', 'visit', 0, 0], ['case', '案件', 'go|acases', 0, 0],
      ['add', '代客建檔', 'go|acr', 0, 0], ['qr', '掃 QR 核銷', 'go|astamp', 0, 0], ['phone', '給長輩確認', 'elder', 0, 0], ['ai', '家人提問', 'go|s93ask', 0, askN() > 0]]);
    askLoad();
    const st = sc.querySelector(':scope > .step'); if (st) st.remove();
    sc.insertAdjacentHTML('afterbegin', html);
  }
  // ---------- 師傅：今日工單 ----------
  function tech(view) {
    const sc = view.querySelector('.scroll'); if (!sc || sc.querySelector('[data-s93h]')) return;
    const T = S.orders ? S.orders.filter(o => o.status !== '已完成' && view.querySelector(`[data-a="tOpen"][data-id="${o.id}"]`)) : null;
    const nx = T && T[0], tm = nx && (String(nx.label || '').match(/\d{1,2}:\d{2}/) || [])[0];
    const k = [['今日工單', T ? T.length : '—'], ['揪揪排的車程', T && T.length ? '24 公里' : '—'], ['下一站', tm || '—', !!tm]];
    const html = hero('tech', S.me.name || '師傅', `${S.me.store || ''}｜${today()}`, k) + grid([
      ['pin', '出發導航', 'o|tc', 1, !!nx], ['radar', '到府打卡', 'o|tc', 1, 0], ['tool', '施工步驟', 'o|t3', 0, 0], ['cam', '完工拍照', 'o|t3', 0, 0],
      ['warn', '回報差異', 'o|tdf', 0, 0], ['route', '揪揪排路線', 'route', 0, 0], ['list', '工單紀錄', 'go|thist', 0, 0], ['ai', '揪問 AI', 'ai', 0, 0]]);
    const st = sc.querySelector(':scope > .step'); if (st) st.remove();
    sc.insertAdjacentHTML('afterbegin', html);
  }
  // ---------- 林媽媽：長輩本人首頁 ----------
  function elder(view) {
    const sc = view.querySelector('.scroll.eld'); if (!sc || sc.querySelector('[data-s93h]') || !S.eld) return;
    const Pn = (S.eld.pending || []).length, own = (S.ctx && S.ctx.owner) || '家人';
    const pad = sc.querySelector(':scope > .pad'); if (!pad) return;
    const msg = Pn ? `<b style="color:#C8102E">有 ${Pn} 件要您確認</b>` : '今天沒有要確認的事，<br>揪揪幫您看著家裡';
    pad.outerHTML = `<div class="s93h" data-s93h="1" style="padding:18px 16px"><img src="home/av/grandma.png" alt="" style="width:68px;height:68px"><div><div class="n" style="font-size:1.45em">${esc(S.me.name)}您好</div><div class="m" style="font-size:1em;color:#5f5a57">${msg}</div></div></div>
      <div class="s93e" data-s93g="1"><button type="button" class="${Pn ? 'red' : ''}" data-s93="pend">${svg('check')}待確認<small>${Pn} 件</small></button><button type="button" data-s93="svc">${svg('home')}家裡的服務<small>保固、保養</small></button><button type="button" data-s93="who">${svg('person')}今天誰會來<small>師傅到哪了</small></button><button type="button" data-s93="call">${svg('call')}打給${esc(own === '陳小姐' ? '女兒' : own)}<small>${esc(own)}</small></button></div>`;
    const lo = sc.querySelector('[data-a="logout"]'); if (lo) { lo.className = 's93lo'; lo.closest('.pad') && (lo.closest('.pad').style.textAlign = 'center'); }
  }
  // ---------- 門市店員：家人提問（家人在 App 問門市、商品頁私訊；同一份 /api/svc/orders，電腦版「訊息」也看得到） ----------
  const Q = { L: null, t: 0, busy: 0 };
  const askN = () => Q.L ? Q.L.filter(o => !o.reply).length : 0;
  function askLoad(force) {
    if (Q.busy || (!force && Date.now() - Q.t < 4000)) return;
    Q.busy = 1; J.api('/svc/orders').then(d => { const n0 = askN(), had = !!Q.L; Q.L = (d.orders || []).filter(o => o.kind === 'ask'); Q.t = Date.now(); Q.busy = 0;
      const top = S.stack[S.stack.length - 1]; if (top === 's93ask' || (top === 'a1' && (!had || askN() !== n0))) J.render(); }).catch(() => { Q.busy = 0; Q.L = Q.L || []; Q.t = Date.now(); });
  }
  J.V.s93ask = () => {
    askLoad();
    const L = Q.L, row = o => `<div class="card" data-s93q="${esc(o.id)}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(o.household)}</b><span class="muted" style="font-size:.82em">${esc(o.created)}</span></div>
      <div class="muted" style="font-size:.82em;margin:2px 0 6px">${esc(o.topic || '其他')}</div><div>${esc(o.desc || o.title)}</div>
      ${o.reply ? `<div style="margin-top:8px;background:#F6F4F5;border-radius:10px;padding:8px 10px;font-size:.92em"><span class="muted">${esc(o.replyBy || '門市')}回覆：</span>${esc(o.replyText || '已回覆')}</div>`
        : `<div style="display:flex;gap:8px;margin-top:10px"><input class="fld" data-s93qt="${esc(o.id)}" placeholder="輸入回覆" style="margin:0;flex:1"><button type="button" class="btn" data-s93="qrep|${o.hid}|${esc(o.id)}" style="width:auto;margin:0;padding:0 16px">回覆</button></div>`}</div>`;
    return `${J.hdr('家人提問')}<div class="scroll" style="padding-top:12px">
      <div class="muted" style="font-size:.85em;margin:0 20px 10px">家人在 App 按「問門市」送來的問題；回覆後 App 與 LINE 會通知家人。電腦版「訊息」是同一份</div>
      ${!L ? '<div class="card muted">載入中…</div>' : L.length ? L.filter(o => !o.reply).concat(L.filter(o => o.reply)).map(row).join('') : '<div class="card muted">目前沒有家人送來的問題。</div>'}
      ${window.JJJS93C ? window.JJJS93C.staffHtml() : ''}<div style="height:24px"></div></div>`;
  };
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    if (!S.me) return;
    if (v === 'a1' && S.me.role === 'advisor') advisor(view);
    else if (v === 't1' && S.me.role === 'tech') tech(view);
    else if (v === 'eldh') elder(view);
  });
  const scrollTo = el => { if (!el) return false; const sc = document.querySelector('#view .scroll'); if (sc) sc.scrollTop = el.offsetTop - 8; el.classList.add('s93flash'); setTimeout(() => el.classList.remove('s93flash'), 1400); return true; };
  const secOf = txt => [...document.querySelectorAll('#view .sec')].find(e => e.textContent.trim().startsWith(txt));
  document.addEventListener('click', e => {
    const t = e.target.closest('#view [data-s93]'); if (!t) return;
    e.stopPropagation(); e.preventDefault();
    const [a, x] = t.dataset.s93.split('|'), q = s => document.querySelector('#view ' + s), click = s => { const el = q(s); if (el) { el.click(); return true; } return false; };
    if (a === 'qrep') { const id = t.dataset.s93.split('|')[2], inp = q(`[data-s93qt="${window.CSS.escape(id)}"]`), tx = inp ? inp.value.trim() : ''; if (!tx) return J.toast('請輸入回覆');
      return J.api('/svc/act', { method: 'POST', body: { a: 'reply', hid: +x, id, r: 'ans', text: tx } }).then(() => { J.toast('已回覆，家人的 App 會收到通知'); askLoad(1); }).catch(er => J.toast(er.message)); }
    if (a === 'go') return J.go(x);
    if (a === 'ai') return click('.aib') || J.go('ai');
    if (a === 'case') return click('[data-a="advCase"]') || J.go('acases');
    if (a === 'elder') return click('[data-a="aHandElder"]') || J.toast('今天沒有要長輩確認的行程');
    const G = window.JJJGUIDE; if ((a === 'diff' || a === 'visit') && G && G.sub) G.sub(a === 'diff' ? 'advDiff' : 'advVisit');
    if (a === 'diff') return scrollTo(q('[data-s50diff]') || q('#advD')) || J.toast('目前沒有待審的現場差異');
    if (a === 'visit') return scrollTo(secOf('今日到府') || q('.nexttrip') || secOf('今天與近期行程'));
    if (a === 'route') return scrollTo([...document.querySelectorAll('#view .card')].find(c => /照這個順序|排好順序|路線/.test(c.textContent)));
    if (a === 'o') { // 師傅：先打開今天第一張工單，再到要的畫面
      const c = q('.card.focus[data-a="tOpen"]') || q('[data-a="tOpen"]'); if (!c) return J.toast('今天沒有工單');
      c.click(); if (x === 'tc') return;
      setTimeout(() => { if (x === 'tdf') { const b = q('[data-a="tDiffNow"]'); if (b) { b.click(); return; } } J.go(x); }, 60); return;
    }
    if (a === 'pend') { const p = q('[data-eldgo]'); return p ? p.click() : (J.toast('目前沒有要您確認的事'), scrollTo(secOf('待確認'))); }
    if (a === 'svc') return scrollTo(secOf('進行中的服務'));
    if (a === 'who') return J.go('trk');
    if (a === 'call') return J.toast(`示範版：撥電話給${(S.ctx && S.ctx.owner) || '家人'}（不會真的撥出）`);
  }, true);
  const fl = document.createElement('style'); fl.textContent = '.s93flash{outline:3px solid #C8102E;outline-offset:2px;transition:outline-color .3s}'; document.head.appendChild(fl);
  window.JJJS93 = { svg, grid, hero };
})();
