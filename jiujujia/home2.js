// 揪居家｜首頁與入口改版（12/03 定稿確認版 4，使用者「照這樣改」）
// ① 全國電子首頁「分享好生活」補照片 ② 揪居家主頁：四宮格改狀態清單（紅圈數字）＋為你推薦橫幅，拿掉「要處理的事」
// ③ 家電檔案：最上面「需處理 N 項」（商品照、期限、一顆按鈕） ④ 會員中心：保固補貼＆線上報修 3 列＋原 App 雙色圖示
// ⑤ 我的服務：家電維修／保養清洗／修繕安裝三頁同版型；狀態按鈕＋圈圈數字；搜尋與進階篩選；固定「預約○○」按鈕
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, V, esc } = J;
  const A = () => window.JJJAPPL;
  const render = () => J.render();

  if (!document.getElementById('h2Css')) {
    const s = document.createElement('style'); s.id = 'h2Css'; s.textContent = `
.h2l{margin:0 12px 12px;background:var(--card);border-radius:16px;padding:2px 16px}
.h2r{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;border:0;background:none;font:inherit;text-align:left;padding:15px 0;min-height:60px;border-bottom:1px solid var(--line,#EEE)}
.h2r:last-child{border-bottom:0}.h2r b{font-size:1.05em}
.h2r .r{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:.92em;text-align:right}
.h2n{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:var(--brand);color:#fff;font-style:normal;font-weight:800;font-size:.85em;flex:none}
.h2n.g{background:#8A8480}
.h2rec{display:block;width:calc(100% - 24px);margin:22px 12px 12px;border:0;padding:0;background:none;text-align:left;font:inherit}
.h2rec .h{display:flex;justify-content:space-between;align-items:center;margin:0 4px 8px}.h2rec .h b{color:#555}.h2rec .h span{color:var(--brand);font-size:.9em}
.h2rec img{width:100%;display:block;border-radius:14px}
.h2td{background:var(--card);border-radius:16px;margin:12px 12px;padding:4px 14px 6px}
.h2td .hd{display:flex;justify-content:space-between;align-items:center;padding:10px 0 4px}.h2td .hd b{font-size:1.08em}.h2td .hd small{color:var(--muted);font-size:.82em}
.h2i{display:flex;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--line,#F0ECE8)}
.h2i:first-of-type{border-top:0}
.h2i img{width:52px;height:52px;border-radius:12px;background:#F6F4F1;object-fit:contain;flex:none}
.h2i .n{flex:1;min-width:0}.h2i .n b{display:block}.h2i .n small{display:block;color:var(--muted);font-size:.82em;line-height:1.4;margin-top:2px}
.h2i .n i{font-style:normal;display:inline-block;font-size:.75em;font-weight:700;border-radius:6px;padding:1px 6px;margin-bottom:3px;background:#F3EFEB;color:#5C5650}
.h2i .bt{display:flex;flex-direction:column;gap:6px;flex:none}
.h2i .bt button{border-radius:999px;padding:7px 12px;font-weight:700;font-size:.85em;border:1.5px solid var(--brand);color:var(--brand);background:#fff;font-family:inherit;min-height:0;margin:0}
.h2i .bt button.p{background:var(--brand);color:#fff}
.ric{width:30px;height:30px;flex:none;margin-right:12px}
.h2tt{display:grid;grid-template-columns:1fr 1fr 1fr;background:var(--card);border-bottom:1px solid var(--line,#E6E1DC)}
.h2tt button{border:0;background:none;padding:12px 4px 10px;font:inherit;color:var(--muted);border-bottom:3px solid transparent;display:flex;align-items:center;justify-content:center;gap:6px}
.h2tt button[aria-pressed=true]{color:var(--brand);font-weight:800;border-bottom-color:var(--brand)}
.h2st{display:grid;grid-template-columns:repeat(4,auto);gap:6px;padding:10px 12px 4px}
.h2st button{display:inline-flex;align-items:center;justify-content:center;gap:4px;border:1.5px solid #D8D2CC;background:var(--card);border-radius:999px;padding:7px 6px;font:inherit;font-size:.92em;color:#444;white-space:nowrap}
.h2st button[aria-pressed=true]{border-color:var(--brand);color:var(--brand);font-weight:700;background:#FFF5F7}
.h2sr{display:flex;gap:8px;align-items:center;padding:8px 12px 6px}
.h2sr input{flex:1;border:1.5px solid #D8D2CC;border-radius:999px;padding:10px 16px;font:inherit;font-size:.95em;background:var(--card);min-width:0}
.h2fb{width:46px;height:46px;border-radius:50%;background:var(--card) url(home/m1/filter.png) center/46px no-repeat;border:0;flex:none;position:relative}
.h2fb i{position:absolute;top:-2px;right:-2px;min-width:18px;height:18px;border-radius:9px;background:var(--brand);color:#fff;font-style:normal;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center}
.h2af{display:flex;gap:8px;padding:2px 12px 6px;flex-wrap:wrap}.h2af button{background:#FFF5F7;border:1.5px solid var(--brand);color:var(--brand);border-radius:999px;padding:4px 10px;font:inherit;font-size:.85em;font-weight:700}
.h2g{display:flex;align-items:center;gap:6px;padding:14px 16px 4px;color:#666;font-size:.88em;font-weight:700}
.h2c{display:flex;flex-wrap:wrap;gap:10px;background:var(--card);margin:8px 12px;border-radius:14px;padding:12px}
.h2c>img{width:48px;height:48px;object-fit:contain;background:#F6F4F1;border-radius:10px;flex:none}
.h2c .bd{flex:1;min-width:0}.h2c .bd b{display:block}.h2c .bd small{display:block;color:var(--muted);font-size:.82em}
.h2c .s4bar{width:100%}
.h2c .fx{width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid #EAE5E0;font-size:.92em}
.h2c .fx .k{color:#777;flex:none;font-weight:600;padding-right:10px;border-right:1px solid #E6E1DC}
.h2c .fx .v{flex:1;font-weight:600}.h2c .fx .v b{color:var(--brand)}
.h2c .fx button{flex:none;background:var(--brand);color:#fff;border:0;border-radius:999px;padding:6px 12px;font:inherit;font-weight:700;font-size:.88em;min-height:0;margin:0}
.h2cta{flex:none;padding:10px 12px;background:#F4F2F0;border-top:1px solid #E6E1DC}.h2cta .btn{margin:0}.h2cta small{display:block;text-align:center;color:#888;font-size:.78em;margin-top:6px}
.h2emp{text-align:center;padding:48px 24px 20px}.h2emp b{display:block;font-size:1.1em}.h2emp p{color:#777;font-size:.92em;line-height:1.7;margin-top:8px}
.h2bg{position:absolute;inset:0;background:rgba(0,0,0,.42);z-index:40;display:flex;align-items:flex-end}
.h2sh{background:#fff;border-radius:20px 20px 0 0;width:100%;padding:10px 16px 16px}
.h2sh .grab{width:40px;height:5px;border-radius:3px;background:#DDD;margin:0 auto 10px}
.h2sh h3{font-size:1.1em;display:flex;justify-content:space-between;align-items:center}.h2sh h3 button{border:0;background:none;color:var(--brand);font:inherit;font-weight:700}
.h2sh .lb{font-size:.9em;color:#555;margin:14px 0 8px;font-weight:700}
.h2sh .ch{display:flex;flex-wrap:wrap;gap:8px}.h2sh .ch button{border:1.5px solid #D8D2CC;background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:.92em}
.h2sh .ch button[aria-pressed=true]{border-color:var(--brand);color:var(--brand);background:#FFF5F7;font-weight:700}
.h2sh .bt{display:grid;grid-template-columns:1fr 2fr;gap:8px;margin-top:18px}.h2sh .bt .btn{margin:0}
`; document.head.appendChild(s);
  }

  const num = (n, g) => n ? `<i class="h2n${g ? ' g' : ''}">${n}</i>` : '';

  // ---------- ② 揪居家主頁 ----------
  function m2(view) {
    const tiles = view.querySelector('.htiles'); if (!tiles) return;
    const sub = {}; tiles.querySelectorAll('.htile').forEach(t => { const s = t.querySelector('small'); sub[t.dataset.go] = s ? s.textContent : ''; });
    const sec = [...view.querySelectorAll('.sec')].find(x => /^要處理的事/.test(x.textContent.trim()));
    let devN = 0;
    if (sec) {
      const box = sec.nextElementSibling;
      if (box) { box.remove(); }
      sec.remove();
    }
    devN = needItems().length;
    const ins = S.hh && S.hh.install;
    const planN = (S.ph === 2 || (ins && ins.status === '待驗收')) ? 1 : 0;
    const hfSub = String(sub.hf || '').split('｜')[0];
    const html = `<div class="h2l" data-h2list="1">
      <button class="h2r" data-go="hf" ${devN ? 'data-h2need="1"' : ''}><b>家電檔案</b><span class="r">${esc(hfSub)}${num(devN)}<span class="chev">›</span></span></button>
      <button class="h2r" data-go="ch"><b>長輩關懷</b><span class="r">${esc(sub.ch || '')}<span class="chev">›</span></span></button>
      <button class="h2r" data-go="pl"><b>方案與費用</b><span class="r">${esc(sub.pl || '')}${num(planN)}<span class="chev">›</span></span></button></div>
      <button class="h2rec" data-go="rec"><div class="h"><b>為你推薦</b><span>看全部 ›</span></div><img src="home/banners/j1.jpg" alt="揪食光｜廚房安心方案"></button>`;
    tiles.insertAdjacentHTML('afterend', html); tiles.remove();
  }

  // ---------- ③ 家電檔案：需處理（主頁紅圈與這裡同一份清單） ----------
  const RST = { '家人已預約': '門市確認時段中', '已建立工單': '門市已建立工單' };
  function needItems() {
    const H = S.hh; if (!H) return [];
    const p = S.home === 'parents', items = [];
    (p ? (H.reminders || []) : []).filter(r => !/已完成|略過/.test(r.status)).forEach(r => {
      const bt = r.status === '待處理' ? `<button class="p" data-rbook="${r.id}">一鍵預約</button><button data-rskip="${r.id}">先略過</button>` : `<button disabled>${esc(RST[r.status] || r.status)}</button>`;
      items.push({ due: r.due || '9999', html: `<div class="h2i"><img src="${A() ? A().img(r.device) : ''}" alt=""><span class="n"><i>${r.due ? esc(r.due.slice(5).replace('-', '/')) + ' 前' : '提醒'}</i><b>${esc(r.device)}｜${esc(r.kind)}</b><small>${esc(r.reason || '')}</small></span><span class="bt">${bt}</span></div>` });
    });
    H.devices.filter(d => d.home === (p ? 'parents' : 'mine') && d.warn).forEach(d => {
      const nm = String(d.name).split('｜')[0], ac = /冷氣/.test(nm);
      items.push({ due: '9998', html: `<div class="h2i"><img src="${A() ? A().img(d.name) : ''}" alt=""><span class="n"><i>${ac ? '要健檢' : '需處理'}</i><b>${esc(nm)}</b><small>${esc(d.status || '')}${d.years != null ? '｜使用 ' + d.years + ' 年' : ''}</small></span><span class="bt">${ac ? '<button data-rb="ac">預約保養</button>' : `<button data-rbfix="${d.id}">預約檢修</button>`}</span></div>` });
    });
    return items.sort((a, b) => String(a.due).localeCompare(String(b.due)));
  }
  function hf(view) {
    const sc = view.querySelector('.scroll'); if (!sc || sc.querySelector('.h2td')) return;
    const items = needItems(); if (!items.length) return;
    (S.home === 'parents' ? (S.hh.reminders || []) : []).filter(r => !/已完成|略過/.test(r.status)).forEach(r => {
      const row = [...view.querySelectorAll('.apR')].find(x => (x.querySelector('b') || {}).textContent && x.querySelector('b').textContent.startsWith(String(r.device).split('｜')[0])); if (!row) return;
      const tg = row.querySelector('.apT,.apS'); const t = /電池/.test(r.kind + r.reason) ? '換電池' : '要健檢';
      if (tg) { tg.className = 'apT'; tg.textContent = t; }
    });
    sc.insertAdjacentHTML('afterbegin', `<div class="h2td" data-h2td="1"><div class="hd"><b>需處理 ${items.length} 項</b><small>依期限排序</small></div>${items.map(x => x.html).join('')}</div>`);
  }

  // ---------- ④ 會員中心 ----------
  function m1(view) {
    const s = [...view.querySelectorAll('.sec')].find(e => e.textContent.trim() === '我的服務'); if (s) s.textContent = '揪居家';
    const rows = [...view.querySelectorAll('.row')];
    const rb = rows.find(r => r.textContent.trim().startsWith('報修與預約到府')); if (rb) rb.remove();
    [['家電檔案', 'wty'], ['我的服務', 'fix'], ['保固補貼紀錄', 'sub']].forEach(([t, ic]) => {
      const r = [...view.querySelectorAll('.row')].find(x => x.textContent.trim().startsWith(t) && !x.querySelector('.ric'));
      if (!r) return; const sp = r.querySelector('span'); r.style.display = 'flex'; r.style.alignItems = 'center';
      sp.insertAdjacentHTML('beforebegin', `<img class="ric" src="home/m1/${ic}.png" alt="">`); sp.style.flex = '1';
      if (t === '我的服務') { const m = r.querySelector('.muted'); if (m) m.textContent = '家電維修、保養清洗、修繕安裝的進度與紀錄；從這裡預約'; }
    });
  }

  // ---------- ① 全國電子首頁 ----------
  function home(view) {
    const d = view.querySelector('.card[data-go="m2"] > div'); if (!d || d.dataset.h2) return;
    d.dataset.h2 = 1; d.style.background = 'url(home/banners/j0_hall.jpg) center 60%/cover'; d.style.height = '120px';
  }

  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (S.me && S.me.role && S.me.role !== 'family') return;
    if (v === 'm2') m2(view);
    if (v === 'hf') hf(view);
    if (v === 'm1') m1(view);
    if (v === 'home') home(view);
  });

  // ---------- ⑤ 我的服務 ----------
  const TYPES = [['fix', '家電維修', '冰箱、冷氣、洗衣機、電視壞了'], ['care', '保養清洗', '冷氣清洗、家電健檢、揪夜安設備換電池'], ['ins', '修繕安裝', '水電、扶手、燈具、空調移機']];
  const CTA = { fix: ['fix', '預約家電維修'], care: ['ac', '預約保養清洗'], ins: ['svc', '預約修繕安裝'] };
  const FIELD = { fix: '能不能修', care: '下一步', ins: '下一步' };
  const typeOf = x => x.ty || (/家電維修/.test(x.k) ? 'fix' : /保養|設備問題/.test(x.k) ? 'care' : /空調/.test(x.k) ? (/清洗/.test(x.t) ? 'care' : 'ins') : 'ins');
  const stOf = x => x.done ? 'end' : /進行中|等你確認/.test(x.st[0]) ? 'doing' : 'acc';
  const ST = [['all', '全部'], ['acc', '已受理'], ['doing', '處理中'], ['end', '已結案']];
  const GRP = [['doing', '處理中'], ['acc', '已受理'], ['end', '已結案']];
  const F = () => S.msF || (S.msF = { home: 'all', time: 'all' });
  const fN = () => (F().home !== 'all' ? 1 : 0) + (F().time !== 'all' ? 1 : 0);
  function svcCard(x) {
    const t = typeOf(x), img = A() ? A().img(x.t) : '';
    const v = x.fv || (t === 'fix' && x.st[0] === '等你確認' ? `<b>可以修</b>，${esc(x.nx)}` : esc(x.nx || ''));
    const bt = x.btn != null && x.btn !== '' ? x.btn : x.lk ? `<button data-s4open="${x.lk[1]}">${esc(x.lk[0])}</button>` : '';
    return `<div class="h2c apSv" data-h2svc="${t}"><img src="${img}" alt=""><div class="bd"><b>${esc(x.t)}</b><small>${x.in}</small></div>${x.bar || ''}<div class="fx"><span class="k">${x.fk || FIELD[t]}</span><span class="v">${v}<span style="display:none">${esc(x.st[0])}</span></span>${bt}</div></div>`;
  }
  V.mysvc = () => {
    const all = A() ? A().services() : [];
    const tt = S.msT2 || 'fix', sf = S.msS || 'all', q = (S.msQ || '').trim();
    const byT = k => all.filter(x => typeOf(x) === k);
    const L0 = byT(tt).filter(x => !q || (x.t + x.k + (x.id || '')).includes(q)).filter(x => F().home === 'all' || F().home === 'parents');
    const cnt = k => L0.filter(x => k === 'all' || stOf(x) === k).length;
    const L = L0.filter(x => sf === 'all' || stOf(x) === sf);
    const tabs = `<div class="h2tt" role="tablist">${TYPES.map(([k, n]) => `<button role="tab" data-h2t="${k}" aria-pressed="${tt === k}">${n}${num(byT(k).filter(x => !x.done).length)}</button>`).join('')}</div>`;
    const chips = `<div class="h2st" role="group" aria-label="狀態">${ST.map(([k, n]) => `<button data-h2s="${k}" aria-pressed="${sf === k}">${n}${num(cnt(k), k === 'end')}</button>`).join('')}</div>`;
    const sr = all.length ? `<div class="h2sr"><input data-h2q="1" value="${esc(q)}" placeholder="搜尋家電名稱、單號" aria-label="搜尋家電名稱、單號" enterkeyhint="search"><button class="h2fb" data-h2f="1" aria-label="進階篩選">${fN() ? `<i>${fN()}</i>` : ''}</button></div>` : '';
    const af = fN() ? `<div class="h2af">${F().home !== 'all' ? `<button data-h2fx="home">長輩家 ✕</button>` : ''}${F().time !== 'all' ? `<button data-h2fx="time">${{ m3: '近 3 個月', y: '今年' }[F().time]} ✕</button>` : ''}</div>` : '';
    const body = L.length ? GRP.filter(([k]) => sf === 'all' || sf === k).map(([k, n]) => { const G = L.filter(x => stOf(x) === k); return G.length ? `<div class="h2g">${n}${num(G.length, k === 'end')}</div>${G.map(svcCard).join('')}` : ''; }).join('')
      : `<div class="h2emp"><b>${q || fN() ? '找不到符合的紀錄' : '還沒有' + TYPES.find(x => x[0] === tt)[1]}</b><p>${q || fN() ? '換個關鍵字，或清除篩選條件。' : `需要時按下方「${CTA[tt][1]}」；送出後進度會出現在這裡。`}</p></div>`;
    const sheet = S.msSheet ? `<div class="h2bg" data-h2fc="bg"><div class="h2sh" role="dialog" aria-modal="true" aria-label="進階篩選"><div class="grab"></div><h3>進階篩選<button data-h2fr="1">全部清除</button></h3>
      <div class="lb">哪一個家</div><div class="ch">${[['all', '兩個家'], ['mine', '我家'], ['parents', '長輩家']].map(([k, n]) => `<button data-h2fh="${k}" aria-pressed="${S.msSheet.home === k}">${n}</button>`).join('')}</div>
      <div class="lb">時間</div><div class="ch">${[['m3', '近 3 個月'], ['y', '今年'], ['all', '全部']].map(([k, n]) => `<button data-h2fm="${k}" aria-pressed="${S.msSheet.time === k}">${n}</button>`).join('')}</div>
      <div class="bt"><button class="btn ghost" data-h2fc="x">取消</button><button class="btn" data-h2fa="1">看結果</button></div></div></div>` : '';
    return `${J.hdr('我的服務')}${tabs}<div class="scroll" style="padding-top:0">${chips}${sr}${af}${body}</div><div class="h2cta"><button class="btn" data-rb="${CTA[tt][0]}">${CTA[tt][1]}</button><small>${TYPES.find(x => x[0] === tt)[2]}；其他服務在上方切換</small></div>${sheet}`;
  };

  // ---------- 事件 ----------
  document.addEventListener('click', e => {
    const n = e.target.closest('[data-h2need]'); if (n) S.hfF = 'need';
  }, true);
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-h2t],[data-h2s],[data-h2f],[data-h2fx],[data-h2fc],[data-h2fr],[data-h2fh],[data-h2fm],[data-h2fa]'); if (!t) return;
    const d = t.dataset;
    if (d.h2t) { S.msT2 = d.h2t; S.msS = 'all'; return render(); }
    if (d.h2s) { S.msS = d.h2s; return render(); }
    if (d.h2f) { S.msSheet = Object.assign({}, F()); return render(); }
    if (d.h2fx) { F()[d.h2fx] = 'all'; return render(); }
    if (d.h2fc) { if (d.h2fc === 'bg' && e.target !== t) return; S.msSheet = null; return render(); }
    if (d.h2fr) { S.msSheet = { home: 'all', time: 'all' }; return render(); }
    if (d.h2fh) { S.msSheet.home = d.h2fh; return render(); }
    if (d.h2fm) { S.msSheet.time = d.h2fm; return render(); }
    if (d.h2fa) { S.msF = Object.assign({}, S.msSheet); S.msSheet = null; return render(); }
  });
  document.addEventListener('keydown', e => { const t = e.target.closest && e.target.closest('[data-h2q]'); if (t && e.key === 'Enter') { S.msQ = t.value; render(); } });
  document.addEventListener('change', e => { const t = e.target.closest && e.target.closest('[data-h2q]'); if (t) { S.msQ = t.value; render(); } });
})();
