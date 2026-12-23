// 揪居家｜S80 家人 App 報價頁（V3-10-6、V3-10-5；2026-12-16 使用者「照這樣改」）
// 門市報價送到、方案還在「待確認」時，「專屬居家方案」改成四步：① 選擇方案 ② 安裝時間 ③ 付款方式 ④ 確認送出，送出後是完成頁。
// 原本頁面上的每一塊（門市報價、方案明細、方案內容、圖面與空間、不含鏡頭說明、到府地址、同意、相關情境、問門市）都保留，只是分到各步。
// 做法：app.html 照舊畫出「專屬居家方案」，這裡在畫完後把各塊搬到對應步驟；步驟與選擇存在 S.ck80。
(function () {
  const J = window.JJJ; if (!J || !J.BP) return;
  const S = J.S, esc = J.esc;
  const KEYS = ['basic', 'two', 'b3'];
  const NAME = ['夜燈組', '夜燈＋防滑組', '夜燈＋防滑＋扶手組'];
  const SUB = ['感應夜燈 ×3＋起身感應與呼叫鈴', '夜燈組，再加 WiZ 燈帶 2 米、浴室止滑墊', '夜燈＋防滑組，再加浴室扶手（含師傅安裝）'];
  const DUR = ['約 2 小時', '約 2.5 小時〔假設〕', '約 3 小時〔假設〕'];
  const OK = [1, 1, 0];
  const STEPS = ['選擇方案', '安裝時間', '付款方式', '確認送出'];
  const L3 = ['已向長輩說明設備會記錄活動、不拍攝影像，並取得本人同意', '已說明本服務為生活關懷，非醫療照護；緊急請撥 119', '付款人（家人或長輩本人）同意服務條款與資料使用說明'];
  const WD = '日一二三四五六';
  const fm = n => Number(n).toLocaleString('en-US');
  const num = s => +String(s).replace(/[^0-9]/g, '');
  const wd = (m, d) => WD[new Date(2026, m - 1, d).getDay()];
  const md = (m, d) => `${m}/${d}（${wd(m, d)}）`;

  const CSS = `
body.ck80on .aifab{display:none!important}
.ck80 .nav{display:none!important}
.ckhd{background:var(--card);padding:8px 16px 10px;border-bottom:1px solid var(--line)}
.ckst{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;margin:0 0 10px}
.ckst i{font-style:normal;display:inline-flex;width:26px;height:26px;border-radius:50%;align-items:center;justify-content:center;font-size:13px;font-weight:700;border:1.5px solid #C9C2C6;color:#8C848A;font-variant-numeric:tabular-nums}
.ckst .done i{background:var(--brand);border-color:var(--brand);color:#fff}.ckst .cur i{border:2px solid var(--brand);color:var(--brand)}
.ckst span{display:block;font-size:12px;color:var(--muted);margin-top:3px}.ckst .cur span{color:var(--ink);font-weight:700}
.cksum{border:1px solid var(--line);border-radius:10px;padding:9px 12px;display:flex;align-items:center;gap:8px;font-size:13.5px;min-height:44px;width:100%;background:none;font-family:inherit;color:inherit;cursor:pointer;box-sizing:border-box;text-align:left}
.cksum .lb{color:var(--muted)}.cksum .tx{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cksum b{font-size:14.5px}.cksum .cv{color:var(--muted)}
.cksx{border:1px solid var(--line);border-top:0;border-radius:0 0 10px 10px;margin-top:-6px;padding:10px 12px 6px;font-size:13px}
.cksx .l{display:flex;justify-content:space-between;gap:8px;padding:3px 0}.cksx .l span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap;text-align:right}
.cksx .t{border-top:1px solid var(--line);margin-top:4px;padding-top:6px;font-weight:700}
.ckbar{display:flex;align-items:center;gap:12px;background:var(--card);border-top:1px solid var(--line);padding:10px 16px 14px;z-index:3;flex:none}
.ckbar .lb{font-size:12px;color:var(--muted)}.ckbar b{font-size:18px}
.ckbar .btn{flex:1;margin:0!important;min-height:48px;padding:12px 8px}.ckbar .btn:disabled{opacity:.4}
.ckhint{font-size:12.5px;color:var(--muted);text-align:center;background:var(--card);padding:8px 16px 0;border-top:1px solid var(--line);flex:none}
.amt{font-variant-numeric:tabular-nums;white-space:nowrap}
.ckh{font-weight:700;margin:0 0 6px}.cklb{color:var(--muted);font-size:13px}
.ckpr{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}.ckpr:first-of-type{border-top:0}
.ckpr img{width:48px;height:48px;border-radius:8px;object-fit:cover;border:1px solid var(--line);flex:none}
.ckpr .m{flex:1;min-width:0}.ckpr .nm{font-size:14px;line-height:1.35}.ckpr .md{font-size:12px;color:var(--muted)}
.ckpr .pp{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.ckpr .pp small{display:block;color:var(--muted);font-size:12px}
.ckmed{display:flex;align-items:flex-start;gap:10px;overflow-x:auto;padding:0 20px 4px;scrollbar-width:none}.ckmed::-webkit-scrollbar{display:none}
.ckmed>.tile{flex:0 0 300px;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}
.ckmed>.tile>*{margin:0!important;box-shadow:none!important;border-radius:0!important}
.ckmh{display:flex;justify-content:space-between;margin:0 20px 6px;align-items:baseline}.ckmh span{font-size:12.5px;color:var(--muted)}
.cknote{margin:0 20px 12px;font-size:13px;color:var(--muted)}
.ckslot{display:flex;align-items:center;gap:10px;border:1.5px solid var(--line);border-radius:12px;padding:11px 12px;margin-top:8px;min-height:48px;width:100%;background:var(--card);font-family:inherit;color:inherit;text-align:left;cursor:pointer;box-sizing:border-box}
.ckslot .rd{width:18px;height:18px;border-radius:50%;border:1.5px solid #B9B1B5;flex:none;position:relative}
.ckslot.on{border:2px solid var(--brand)}.ckslot.on .rd{border:2px solid var(--brand)}.ckslot.on .rd::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--brand)}
.ckslot.on .tx b{color:var(--brand)}.ckslot .tx{flex:1}.ckslot small{display:block;color:var(--muted);font-size:12px}
.ckkv{display:grid;grid-template-columns:92px 1fr;gap:6px 10px;font-size:13.5px}.ckkv>span:nth-child(odd){color:var(--muted)}
.ckst2{color:var(--brand);font-weight:700}
.ckpay .ckslot .tx b{font-size:15px}.ckpay .ckslot .pv{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.ckpay .ckslot.on .pv{color:var(--brand);font-weight:700}
table.cktb{width:100%;border-collapse:collapse;font-size:13px}table.cktb th{text-align:left;font-weight:400;color:var(--muted);padding:6px 4px;border-bottom:1px solid var(--line);white-space:nowrap;vertical-align:top}
table.cktb td{padding:6px 4px;border-bottom:1px solid var(--line);vertical-align:top}table.cktb td.r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ckrv{display:flex;gap:10px;padding:10px 0;border-top:1px solid var(--line)}.ckrv:first-of-type{border-top:0}.ckrv .k{width:40px;color:var(--muted);font-size:13px;flex:none;padding-top:1px}.ckrv .v{flex:1;font-size:14px}.ckrv .v small{display:block;color:var(--muted);font-size:12.5px}
.ckrv button{color:var(--brand);font-size:13px;background:none;border:0;flex:none;min-height:44px;padding:0 4px;cursor:pointer;font-family:inherit}
.ckdone{text-align:center;padding:18px 20px 8px}.ckdone h2{margin:0 0 4px;font-size:20px}.ckdone .no{white-space:nowrap;font-variant-numeric:tabular-nums}
.cknext{display:flex;flex-direction:column;gap:0}.cknext .s{display:flex;gap:12px;padding:8px 0}.cknext .s .ckc{flex:none}
.ckc{font-style:normal;display:inline-flex;width:26px;height:26px;border-radius:50%;align-items:center;justify-content:center;font-size:13px;font-weight:700;border:1.5px solid #C9C2C6;color:#8C848A}
.ckc.cur{border:2px solid var(--brand);color:var(--brand)}
.cknext .s b{display:block}.cknext .s small{color:var(--muted);font-size:12.5px}
.ckbtns{display:flex;gap:10px;margin:4px 20px 16px}.ckbtns .btn{flex:1;margin:0!important}
.cki{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 20px 6px}
.ckic{border:1px solid var(--line);border-radius:8px;background:var(--card);padding:12px 16px;min-height:44px}
.ckic>span{display:block;font-size:12px;color:var(--muted)}.ckic>b{display:flex;align-items:center;gap:6px;font-weight:400;font-size:14.5px;margin-top:2px;white-space:nowrap}.ckic b small{font-size:12px;color:var(--muted)}
.ckic .avt{font-style:normal;width:22px;height:22px;font-size:12px;flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:#fff}
.cfhd{display:flex;justify-content:space-between;align-items:baseline;margin:14px 20px 0}.cfhd span{font-size:12.5px;color:var(--muted)}
.cfst{position:relative;overflow:hidden;perspective:1000px;touch-action:pan-y}
.cfc{position:absolute;top:18px;left:50%;box-sizing:border-box;background:var(--card);border-radius:14px;padding:30px 16px 16px;transform-origin:50% 55%;transition:transform .35s ease,opacity .35s ease;user-select:none;-webkit-user-select:none}
.cfst.drag .cfc{transition:none}
.cftag{position:absolute;top:0;left:16px;font-size:12px;color:var(--brand);background:var(--card);border:1px solid var(--brand);border-top:0;border-radius:0 0 6px 6px;padding:2px 8px 3px}
.cfsel{position:absolute;top:10px;right:16px;font-size:12.5px;color:var(--brand);font-weight:700;display:none;align-items:center;gap:5px}.cfc.on .cfsel{display:flex}
.cfsel i{width:14px;height:14px;border-radius:50%;border:2px solid var(--brand);box-sizing:border-box;position:relative}.cfsel i::after{content:"";position:absolute;inset:2px;border-radius:50%;background:var(--brand)}
.cflb{font-size:12px;color:var(--muted)}.cfn{display:block;font-size:17px;margin:1px 0 10px}
.cfth{display:flex;gap:4px;margin-bottom:10px}.cfth img{width:32px;height:32px;border-radius:6px;border:1px solid var(--line);object-fit:cover}
.cfkv{display:grid;grid-template-columns:58px 1fr;gap:4px 8px;font-size:13px;line-height:1.45}.cfkv>span:nth-child(odd){color:var(--muted)}
.cfc .s63dr{margin:10px 0 0;font-size:12.5px}
.cfpr{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;align-items:baseline;border-top:1px solid var(--line);margin-top:12px;padding-top:10px;font-size:13px}
.cfpr>span:nth-child(odd){color:var(--muted)}.cfpr>b,.cfpr>span:nth-child(even){text-align:right}.cfpr b{font-size:21px}
.cfsv s{color:#9A938D}.cfsv em{font-style:normal;color:var(--brand);font-weight:700;margin-left:6px}
.cfdots{display:flex;justify-content:center;gap:8px;margin:2px 0 4px}.cfdots i{width:8px;height:8px;border-radius:50%;background:#D8D1D5}.cfdots i.on{background:var(--brand)}
.cfhint{text-align:center;font-size:12.5px;color:var(--muted);margin:0 20px 12px}
.cfsec{border-top:1px solid var(--line);padding:10px 0}.cfsec:first-of-type{border-top:0;padding-top:2px}.cfst2{font-size:13px;font-weight:700;margin-bottom:6px}
.cftg{margin-top:4px}`;
  if (!document.getElementById('ck80Css')) { const s = document.createElement('style'); s.id = 'ck80Css'; s.textContent = CSS; document.head.appendChild(s); }

  const st = () => (S.ck80 = S.ck80 || {});
  const items = i => {
    const d = document.createElement('div'); d.innerHTML = J.bundleDetail(i);
    return [...d.querySelectorAll('.s59pr')].map(e => ({ img: e.querySelector('img').getAttribute('src'), nm: e.querySelector('.nm').textContent, md: e.querySelector('.md').textContent, pp: e.querySelector('.pp').childNodes[0].textContent, q: (e.querySelector('.pp small') || {}).textContent || '×1' }));
  };
  const wifi = i => { const d = document.createElement('div'); d.innerHTML = J.bundleDetail(i); const e = d.querySelector('.s59box[data-s59care] .rs'); return e ? e.textContent : ''; };

  function go2(step) { const y = scroller() ? scroller().scrollTop : 0; st().step = step; J.render(); requestAnimationFrame(() => { const s = scroller(); if (s) s.scrollTop = step === st().keep ? y : 0; }); }
  function again() { const y = scroller() ? scroller().scrollTop : 0; J.render(); requestAnimationFrame(() => { const s = scroller(); if (s) s.scrollTop = y; }); }
  const scroller = () => document.querySelector('#view .scroll');

  function build(view, p) {
    const c = st();
    const rec = Math.max(0, KEYS.indexOf(p.plan));
    if (c.sel == null) c.sel = rec;
    if (!c.step) c.step = 1;
    if (c.pay == null) c.pay = p.pay_mode === 'rent' ? 'rent' : 'once';
    if (c.slot == null) c.slot = 0;
    if (!c.agree) c.agree = [false, false, false];
    const sc = view.querySelector('.scroll'), top = view.querySelector('.top');
    const K = [...sc.children];
    const by = f => K.find(f);
    const q63 = by(e => e.matches('[data-s63q]')), zm = by(e => e.matches('[data-zonemap]')), planIn = sc.querySelector('[data-s50plan]'), plan = planIn ? by(e => e === planIn || e.contains(planIn)) && planIn : null, planBox = planIn ? by(e => e === planIn || e.contains(planIn)) : null;
    const c2 = by(e => e.querySelector && e.querySelector('.planInc')), ok = by(e => e.classList.contains('okbox'));
    const pv = by(e => e.classList.contains('card') && /^方案圖面/.test(e.textContent.trim()) && !e.classList.contains('cmp'));
    const cmp = by(e => e.classList.contains('cmp')), adv = by(e => e.querySelector && e.querySelector('[data-a="lineAdv"]'));
    const addr = by(e => e.querySelector && e.querySelector('#addr')), pad = by(e => e.classList.contains('pad'));
    const claimed = new Set([q63, zm, planBox, c2, ok, pv, cmp, adv, addr, pad]);
    // 到府安裝資料前的「到府安裝資料」小標
    const addrSec = addr && addr.previousElementSibling && addr.previousElementSibling.classList.contains('sec') ? addr.previousElementSibling : null; if (addrSec) claimed.add(addrSec);
    const rest = K.filter(e => !claimed.has(e) && e !== q63);
    // 方案明細三組的資料（來自 s50.js 的方案明細，不重寫一份）
    const rows = g => { const out = []; if (!plan) return out; let on = false; [...plan.children].forEach(ch => { if (ch.classList.contains('s64g')) { on = ch.dataset.s64g === g; return; } if (on && ch.classList.contains('s64r')) out.push([ch.querySelector('.s64k').textContent, ch.querySelector('.s64v').textContent]); }); return out; };
    // 第一次讀到就存起來；之後重畫時方案明細已被搬走，沿用存好的三組（避免「最快可預約日」變空白）
    if (plan && rows('時間').length) c.rows = { T: rows('時間'), F: rows('費用'), A: rows('售後') };
    const R = c.rows || { T: [['最快可預約日', ((d) => { d.setDate(d.getDate() + 3); return `${d.getMonth() + 1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）起`; })(new Date())]], F: [], A: [] };
    const T = R.T, F = R.F, A = R.A;
    const sumT = plan && plan.querySelector('.s50sum b') ? plan.querySelector('.s50sum b').textContent : '安裝、回收、延保 3 項';
    const sel = c.sel, key = KEYS[sel], price = J.BP[key], orig = J.BO[key], rent = J.BR[key];
    const its = items(sel), sumItems = its.reduce((a, it) => a + num(it.pp) * num(it.q), 0), disc = Math.max(0, sumItems - price);
    const cnt = its.length;
    const H = S.hh || {}, hh = H.household || {};
    const created = (p.created_at || '').slice(5, 10).split('-').map(Number);
    const qm = created[0] || 12, qd = created[1] || 7;
    const vd = new Date(2026, qm - 1, qd + 14);
    const first = (T[0] && /(\d+)\/(\d+)/.exec(T[0][1])) || [0, 12, 16];
    const fm1 = +first[1], fd1 = +first[2];
    const nx = new Date(2026, fm1 - 1, fd1 + 1);
    const SLOTS = [[md(fm1, fd1), '09:30–12:00', '上午｜最快'], [md(fm1, fd1), '14:00–16:30', '下午'], [md(nx.getMonth() + 1, nx.getDate()), '09:30–12:00', '上午']];
    const slot = SLOTS[c.slot] || SLOTS[0];
    const done = !!c.done, step = done ? 5 : c.step;
    const adv0 = p.advisor || '王小明';
    const ver = S.quote && S.quote.v ? 'v' + S.quote.v : 'v1';

    sc.dataset.ck80 = '1'; view.classList.add('ck80'); document.body.classList.add('ck80on');
    top.querySelector('.tb-t, h1').textContent = done ? '報價已同意' : '確認報價';
    const bk = top.querySelector('.tb-back'); if (bk) { bk.dataset.ckback = '1'; if (done) bk.style.visibility = 'hidden'; }
    // 頂列下方：步驟圈、訂單摘要
    const hd = document.createElement('div'); hd.className = 'ckhd';
    const sumLines = its.map(it => `<div class="l"><span>${esc(it.nm)} ${esc(it.q)}</span><span>$${fm(num(it.pp) * num(it.q))}</span></div>`).join('') + `<div class="l"><span>師傅到府設定</span><span><s style="color:#9A938D">$500</s> 免收</span></div>${disc ? `<div class="l"><span>組合價折抵</span><span>－$${fm(disc)}</span></div>` : ''}<div class="l t"><span>合計　<s style="color:#9A938D;font-weight:400">原價 $${fm(orig)}</s> <em style="font-style:normal;color:var(--brand)">省 $${fm(orig - price)}</em></span><span>NT$ ${fm(price)}</span></div>`;
    hd.innerHTML = `<div class="ckst">${STEPS.map((n, i) => `<div class="${i + 1 < step ? 'done' : i + 1 === step ? 'cur' : ''}"><i>${i + 1}</i><span>${n}</span></div>`).join('')}</div>` + (done ? '' : `<button type="button" class="cksum" data-ck80="sum" aria-expanded="${!!c.sum}"><span class="lb">訂單摘要</span><span class="tx">${esc(NAME[sel])}｜${cnt} 項商品＋師傅到府</span><b class="amt">NT$ ${fm(price)}</b><span class="cv">${c.sum ? '⌃' : '⌄'}</span></button>${c.sum ? `<div class="cksx">${sumLines}</div>` : ''}`);
    top.after(hd);

    const keep = new Set();
    [...sc.children].forEach(e => { if (!keep.has(e)) e.remove(); });
    const card = (h, cls) => { const d = document.createElement('div'); d.className = 'card' + (cls ? ' ' + cls : ''); d.innerHTML = h; sc.appendChild(d); return d; };
    const tag = html => sc.insertAdjacentHTML('beforeend', html);
    const bar = (btn, dis, act) => { const d = document.createElement('div'); d.innerHTML = (dis ? '<div class="ckhint" data-ck80="hint">勾選 3 項同意事項後才能送出</div>' : '') + `<div class="ckbar"><div><div class="lb">小計</div><b class="amt">NT$ ${fm(price)}</b></div><button type="button" class="btn" data-ck80="${act}"${dis ? ' disabled' : ''}>${btn}</button></div>`; [...d.children].forEach(e => sc.after(e)); };
    // 因為 sc.after 會倒著插入，先把順序理好
    const barFix = (btn, dis, act) => { const d = document.createElement('div'); d.className = 'ckbarw'; d.style.cssText = 'flex:none'; d.innerHTML = (dis ? `<div class="ckhint" data-ck80="hint">${c.agree.every(Boolean) ? '三項都勾選了，可以送出' : '勾選 3 項同意事項後才能送出'}</div>` : '') + `<div class="ckbar"><div><div class="lb">小計</div><b class="amt">NT$ ${fm(price)}</b></div><button type="button" class="btn" data-ck80="${act}"${dis ? ' disabled' : ''}>${btn}</button></div>`; sc.after(d); };

    if (step === 1) {
      const qlab = `${String(qm).padStart(2, '0') === '' ? '' : qm + '/' + qd}（${wd(qm, qd)}）送出`;
      tag(`<div class="cki"><div class="ckic"><span>門市</span><b>${esc(hh.store || '高雄民族店')}</b></div><div class="ckic"><span>店員</span><b class="ckwho"><i class="avt" style="background:var(--brand)">${esc(adv0.slice(0, 1))}</i>${esc(adv0)}</b></div><div class="ckic"><span>報價版本</span><b>${ver}<small>${qlab}</small></b></div><div class="ckic"><span>有效期限</span><b>${md(vd.getMonth() + 1, vd.getDate())}</b></div></div>`);
      tag(`<div class="cfhd"><b>選一個組合</b><span>${esc(J.EN ? '' : '')}林媽媽家｜臥室到浴室</span></div>`);
      const cards = KEYS.map((k, i) => {
        const im = items(i), n = im.length, pr = J.BP[k], og = J.BO[k];
        return `<div class="cfc" data-i="${i}" data-ck80="pick" role="button" aria-label="${NAME[i]}">${i === rec ? '<span class="cftag">' + esc(adv0) + '推薦</span>' : ''}<span class="cfsel"><i></i>已選</span>
   <div class="cflb">揪夜安組合包</div><b class="cfn">${NAME[i]}</b>
   <div class="cfth">${im.map(x => `<img src="${x.img}" alt="">`).join('')}</div>
   <div class="cfkv"><span>含哪些</span><span>${SUB[i]}｜${n} 項商品</span><span>施工時間</span><span>${DUR[i]}</span><span>保固</span><span>設備 5 年、施工 1 年</span></div>
   <div class="s63dr ${OK[i] ? 'ok' : 'no'}">${OK[i] ? '免鑽孔，租屋可裝、搬家帶走' : '扶手要鑽孔，租屋需房東同意'}</div>
   <div class="cfpr"><span>一次付清</span><b class="amt">NT$ ${fm(pr)}</b><span></span><span class="cfsv"><s>原價 $${fm(og)}</s><em>省 $${fm(og - pr)}</em></span><span>以租代買</span><span class="amt">每月 $${J.BR[k]} × 24 期</span></div></div>`;
      }).join('');
      tag(`<div class="cfst">${cards}</div><div class="cfdots">${KEYS.map(() => '<i></i>').join('')}</div><div class="cfhint">左右滑動比較；轉到中間的就是選中的方案</div>`);
      initCarousel(sc, sel);
      const kvs = a => a.map(x => `<span>${x[0]}</span><span>${x[1]}</span>`).join('');
      const T2 = [[T[0] ? T[0][0] : '最快可預約日', T[0] ? T[0][1] : ''], ['預計施工時間', DUR[sel]]];
      const F2 = [['一次性費用', `<span class="amt">NT$ ${fm(price)}</span><br><span class="cklb">試點定價，實際依門市盤點</span>`], ...F, ['鑽孔', OK[sel] ? '免鑽孔，租屋可裝、搬家帶走' : '扶手要鑽孔，租屋需房東同意']];
      card(`<div class="ckh">方案明細<span class="cklb" style="font-weight:400">｜${NAME[sel]}</span></div>
   <div class="cfsec"><div class="cfst2">時間</div><div class="ckkv">${kvs(T2)}</div></div>
   <div class="cfsec"><div class="cfst2">費用</div><div class="ckkv">${kvs(F2)}</div></div>
   <div class="cfsec"><div class="cfst2">售後</div><div class="ckkv">${kvs(A)}<span>本單附加服務</span><span>${sumT}</span></div></div>
   <button type="button" class="s63tg cftg" data-ck80="more" aria-expanded="${!!c.more}"><span>${c.more ? '收起細項 ▴' : '看細項 ▾'}</span><span class="muted">${cnt} 項商品＋師傅到府</span></button>
   ${c.more ? `<div style="margin-top:6px">${its.map(it => `<div class="ckpr"><img src="${it.img}" alt=""><div class="m"><div class="nm">${esc(it.nm)}</div><div class="md">${esc(it.md)}</div></div><div class="pp"><span class="amt">$${fm(num(it.pp) * num(it.q))}</span><small>${it.q === '×1' ? '1 個' : it.q.replace('×', '') + ' 個 × ' + it.pp}</small></div></div>`).join('')}<div class="ckpr"><div class="m"><div class="nm">師傅到府設定</div><div class="md">${esc(p.assignee || '吳師傅')}｜安裝、設定、教長輩使用</div></div><div class="pp"><s style="color:#9A938D">$500</s><small>免收</small></div></div><div class="rs" style="padding:2px 0 0">${esc(wifi(sel))}</div></div>` : ''}
   <div class="cklb" style="margin-top:8px">方案價格以門市店員報價為準</div>`);
      if (c2) { [...c2.children].slice(0, 3).forEach(e => e.remove()); const pi = c2.querySelector('.planInc'); if (pi) pi.style.marginTop = '0'; sc.appendChild(c2); }
      const media = [cmp, pv, zm].filter(Boolean);
      if (media.length) {
        tag(`<div class="ckmh"><b>方案圖面與空間</b><span>左右滑動｜${media.length} 張</span></div>`);
        const med = document.createElement('div'); med.className = 'ckmed';
        media.forEach(n => { const t = document.createElement('div'); t.className = 'tile'; if (n === zm) n.style.zoom = .78; t.appendChild(n); med.appendChild(t); }); sc.appendChild(med);
      }
      tag('<div style="height:12px"></div>');
      if (ok) { ok.className = 'cknote'; ok.style.margin = '0 20px 16px'; ok.textContent = '註：' + ok.textContent; sc.appendChild(ok); }
      barFix('下一步：安裝時間', false, 'next');
    }
    if (step === 2) {
      card(`<div class="ckh">選安裝時間</div><div class="ckkv"><span>最快可預約日</span><span>${esc(T[0] ? T[0][1] : '')}</span><span>預計施工時間</span><span>${DUR[sel]}</span></div>
  ${SLOTS.map((s, i) => `<button type="button" class="ckslot${i === c.slot ? ' on' : ''}" data-ck80="slot" data-i="${i}" role="radio" aria-checked="${i === c.slot}"><span class="rd"></span><span class="tx"><b>${s[0]} ${s[1]}</b><small>${s[2]}</small></span></button>`).join('')}
  <div class="rs" style="padding-top:8px">時段先保留 24 小時；門市確認後才算排定</div>`);
      const tn = esc(p.assignee || '吳師傅');
      card(`<div style="display:flex;gap:10px;align-items:center"><div class="avt" style="background:#6F6670;width:40px;height:40px;font-size:1em;flex:none">${tn.slice(0, 1)}</div><div style="flex:1"><b>${tn}</b><div class="cklb">${esc(hh.store || '高雄民族店')}合作師傅｜到府安裝與設定</div></div></div>`);
      card(`<div class="ckh">施工條件</div><div class="s63dr ${OK[sel] ? 'ok' : 'no'}" style="margin:0 0 8px">${OK[sel] ? '免鑽孔，租屋可裝、搬家帶走' : '扶手要鑽孔，租屋需房東同意'}</div><div class="ckkv">${F.map(f => `<span>${f[0]}</span><span>${f[1]}</span>`).join('')}</div>`);
      card(`<div class="ckkv"><span>長輩本人同意</span><span><span class="ckst2">待確認</span>｜${esc(p.assignee || '吳師傅')}出發前，由${esc(adv0)}打電話向林媽媽說明並取得同意；林媽媽也可以到門市親自確認</span></div>`);
      if (addrSec) sc.appendChild(addrSec);
      if (addr) sc.appendChild(addr);
      barFix('下一步：付款方式', false, 'next');
    }
    if (step === 3) {
      const pay = card(`<div class="ckh">付款方式</div>
  <button type="button" class="ckslot${c.pay === 'once' ? ' on' : ''}" data-ck80="pay" data-p="once" role="radio" aria-checked="${c.pay === 'once'}"><span class="rd"></span><span class="tx"><b>一次付清</b><small>門市或 App 行動支付</small></span><span class="pv">NT$ ${fm(price)}</span></button>
  <button type="button" class="ckslot${c.pay === 'rent' ? ' on' : ''}" data-ck80="pay" data-p="rent" role="radio" aria-checked="${c.pay === 'rent'}"><span class="rd"></span><span class="tx"><b>以租代買</b><small>24 期 0 利率、免押金，期滿設備歸你</small></span><span class="pv">每月 NT$ ${rent}<br><small>× 24 期</small></span></button>
  <div class="rs" style="padding-top:8px">兩種都可以改，長輩本人同意後才成交</div>`, 'ckpay');
      card(`<div class="s63ltc" style="margin:0"><b>長照補助可以租</b><div class="rs" style="margin-top:2px">長輩失能等級符合時，可申請長照 3.0 智慧科技輔具租賃補助（每 3 年最高 6 萬元）</div><button type="button" class="s63lk" data-s63lk="1">看 1966 申請方式 ›</button></div>`);
      card(`<div class="ckh">費用與售後</div><table class="cktb"><tbody><tr><th>一次性費用</th><td>試點定價，實際依門市盤點</td><td class="r">NT$ ${fm(price)}</td></tr>${A.map(a => `<tr><th>${a[0]}</th><td colspan="2">${a[1]}</td></tr>`).join('')}<tr><th>本單附加服務</th><td colspan="2">${sumT}</td></tr></tbody></table>`);
      barFix('下一步：確認送出', false, 'next');
    }
    if (step === 4) {
      const payTx = c.pay === 'rent' ? `以租代買 <span class="amt">每月 NT$ ${rent} × 24 期</span>` : `一次付清 <span class="amt">NT$ ${fm(price)}</span>`;
      card(`<div class="ckh">確認以下內容</div>
  <div class="ckrv"><span class="k">內容</span><span class="v">${NAME[sel]}｜${cnt} 項商品＋師傅到府<small>林媽媽家，臥室到浴室</small></span><button type="button" data-ck80="edit" data-s="1">修改</button></div>
  <div class="ckrv"><span class="k">時間</span><span class="v">${slot[0]} ${slot[1]}<small>${esc(p.assignee || '吳師傅')}到府，${DUR[sel].replace('〔假設〕', '')}</small></span><button type="button" data-ck80="edit" data-s="2">修改</button></div>
  <div class="ckrv"><span class="k">付款</span><span class="v">${payTx}<small>${c.pay === 'rent' ? '24 期 0 利率、免押金' : '門市或 App 行動支付'}</small></span><button type="button" data-ck80="edit" data-s="3">修改</button></div>`);
      card(`<b>同意事項</b><div class="muted" style="font-size:.85em;margin:2px 0 4px">三項都勾選後，才能按「同意報價」</div>${L3.map((l, i) => `<button type="button" class="it${c.agree[i] ? ' on' : ''}" data-ck80="agree" data-i="${i}" role="checkbox" aria-checked="${c.agree[i]}"><span class="ck${c.agree[i] ? ' on' : ''}">${c.agree[i] ? '✓' : ''}</span><span style="flex:1;text-align:left;font-size:14px">${l}</span></button>`).join('')}`);
      if (adv) sc.appendChild(adv);
      rest.forEach(e => sc.appendChild(e));
      barFix(`同意報價 NT$ ${fm(price)}`, true, 'submit');
      const sb = document.querySelector('.ckbar [data-ck80="submit"]'); if (sb && c.agree.every(Boolean)) sb.disabled = false;
    }
    if (step === 5) {
      const no = 'Q-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-07';
      const payTx = c.pay === 'rent' ? `以租代買 <span class="amt">每月 NT$ ${rent} × 24 期</span>` : `一次付清 <span class="amt">NT$ ${fm(price)}</span>`;
      card(`<div class="ckdone" style="padding:6px 0 4px"><h2>已送出同意</h2><div class="cklb">訂單編號</div><b class="no">${no}〔示範〕</b></div>
  <div class="ckkv" style="border-top:1px solid var(--line);padding-top:10px;margin-top:8px"><span>方案</span><span>林媽媽家｜${NAME[sel]}</span><span>安裝時間</span><span>${slot[0]} ${slot[1]}</span><span>付款</span><span>${payTx}</span></div>`);
      card(`<div class="ckh">接下來</div><div class="cknext">
  <div class="s"><i class="ckc cur">1</i><span><b>門市確認</b><small>${esc(adv0)}確認時段，並打電話向林媽媽取得本人同意</small></span></div>
  <div class="s"><i class="ckc">2</i><span><b>${esc(p.assignee || '吳師傅')}到府</b><small>${slot[0]} ${slot[1]}，夜間照明與起身感應與呼叫鈴同一天完成</small></span></div>
  <div class="s"><i class="ckc">3</i><span><b>售後關心</b><small>保固、保養提醒與報修都在揪居家</small></span></div></div>`);
      tag('<div class="ckbtns"><button type="button" class="btn" data-ck80="prog">看進度</button><button type="button" class="btn ghost" data-ck80="home">回揪居家</button></div>');
    }
    const nav = view.querySelector('nav.nav'); if (nav) nav.remove();
  }

  // ===== 卡牌輪播（左右滑、點旁邊的卡、放開吸附） =====
  function initCarousel(sc, sel) {
    const stg = sc.querySelector('.cfst'); if (!stg) return;
    const cs = [...stg.querySelectorAll('.cfc')];
    const W = (document.getElementById('view') || {}).clientWidth || 390, CW = Math.min(300, W - 90), OFF = Math.round(CW * 0.94 + 8);
    cs.forEach(c => { c.style.width = CW + 'px'; c.style.marginLeft = (-CW / 2) + 'px'; });
    const Hh = Math.max(...cs.map(c => c.offsetHeight)); cs.forEach(c => { c.style.height = Hh + 'px'; }); stg.style.height = (Hh + 50) + 'px';
    const setPos = pos => {
      cs.forEach((c, i) => {
        const d = i - pos, a = Math.min(Math.abs(d), 1), sg = Math.sign(d);
        c.style.transform = `translateX(${d * OFF}px) translateY(${-8 * (1 - a)}px) rotateY(${-10 * sg * a}deg) scale(${1 - 0.12 * a})`;
        c.style.opacity = 1 - 0.45 * a; c.style.zIndex = 10 - Math.round(Math.abs(d) * 2);
        const on = Math.round(pos) === i && Math.abs(d) < 0.01; c.classList.toggle('on', on);
        c.style.boxShadow = `0 0 0 ${on ? 2 : 1}px ${on ? 'var(--brand)' : 'var(--line)'}, 0 ${(4 + 10 * (1 - a)).toFixed(1)}px ${(8 + 20 * (1 - a)).toFixed(1)}px rgba(60,20,40,${(0.05 + 0.11 * (1 - a)).toFixed(2)})`;
      });
      sc.querySelectorAll('.cfdots i').forEach((d, i) => d.classList.toggle('on', Math.round(pos) === i));
    };
    setPos(sel);
    let x0 = null, p0 = sel, pos = sel, moved = false;
    const clamp = v => Math.max(0, Math.min(cs.length - 1, v));
    const snap = i => { i = clamp(i); stg.classList.remove('drag'); setPos(i); if (i !== st().sel) { setTimeout(() => { st().sel = i; st().more = false; again(); }, 360); } };
    stg.addEventListener('pointerdown', e => { x0 = e.clientX; p0 = pos = clamp(Math.round(st().sel)); moved = false; });
    stg.addEventListener('pointermove', e => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) { moved = true; stg.classList.add('drag'); } if (moved) { pos = clamp(p0 - dx / OFF); setPos(pos); } });
    const end = () => { if (x0 == null) return; x0 = null; if (moved) { stg._moved = true; setTimeout(() => { stg._moved = false; }, 50); snap(Math.round(pos)); } };
    stg.addEventListener('pointerup', end); stg.addEventListener('pointercancel', end); stg.addEventListener('pointerleave', end);
    stg.addEventListener('click', e => { if (stg._moved) return; const c = e.target.closest('.cfc'); if (c) { e.stopPropagation(); snap(+c.dataset.i); } }, true);
    stg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') snap(st().sel - 1); if (e.key === 'ArrowRight') snap(st().sel + 1); });
    stg.tabIndex = 0;
  }

  // ===== 操作 =====
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-ck80]'); if (!t || t.dataset.ck80 === 'pick') return;
    e.preventDefault(); e.stopPropagation();
    const c = st(), k = t.dataset.ck80;
    if (k === 'sum') { c.sum = !c.sum; again(); }
    else if (k === 'more') { c.more = !c.more; again(); }
    else if (k === 'slot') { c.slot = +t.dataset.i; again(); }
    else if (k === 'pay') { c.pay = t.dataset.p; again(); }
    else if (k === 'agree') { c.agree[+t.dataset.i] = !c.agree[+t.dataset.i]; again(); }
    else if (k === 'next') { keepAddr(); go2(c.step + 1); }
    else if (k === 'edit') { go2(+t.dataset.s); }
    else if (k === 'prog') { c.done = false; S.stack = ['home', 'm2', 'ip']; J.render(); }
    else if (k === 'home') { c.done = false; S.stack = ['home', 'm2']; J.render(); }
    else if (k === 'submit') {
      if (!c.agree.every(Boolean)) return;
      const h = ((S.hh || {}).household) || {};
      const ad = (c.addr != null ? c.addr : h.address || '').trim(), tel = (c.tel != null ? c.tel : h.phone || '').trim();
      if (!ad || !tel) { J.toast('請先填寫到府地址與聯絡電話'); go2(2); return; }
      t.disabled = true;
      try { J.applyHome(await J.api('/plan/confirm', { method: 'POST', body: { address: ad, phone: tel } })); c.done = true; J.render(); }
      catch (er) { t.disabled = false; J.toast(er.message); }
    }
  }, true);
  document.addEventListener('input', e => { const t = e.target; if (t.id === 'addr') st().addr = t.value; if (t.id === 'tel') st().tel = t.value; });
  function keepAddr() { const a = document.getElementById('addr'), b = document.getElementById('tel'); if (a) st().addr = a.value; if (b) st().tel = b.value; }

  // 頂列「‹ 返回」：步驟 2～4 回上一步，步驟 1 才離開這頁
  document.addEventListener('click', e => {
    const b = e.target.closest('.top [data-ckback]'); if (!b) return;
    const c = st(); if (!document.querySelector('#view.ck80') || c.done) return;
    if (c.step > 1) { e.preventDefault(); e.stopPropagation(); keepAddr(); go2(c.step - 1); }
  }, true);

  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    if (v !== 'pl') { view.classList.remove('ck80'); document.body.classList.remove('ck80on'); if (S.ck80 && !S.ck80.done) S.ck80 = null; return; }
    const p = S.hh && S.hh.plan;
    if (!p || !J.BP[p.plan]) { view.classList.remove('ck80'); document.body.classList.remove('ck80on'); return; }
    if (p.status !== '待確認' && !(S.ck80 && S.ck80.done)) { view.classList.remove('ck80'); document.body.classList.remove('ck80on'); return; }
    build(view, p);
  });
})();
