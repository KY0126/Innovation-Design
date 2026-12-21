// 揪居家｜修或換新比較、服務評價、方案區域圖、升級報價單與長輩確認（12/03 定稿確認版 4，使用者「照這樣改」）
// 數字為示範與估算：維修報價、新機價格、電費、壽命、升級補差額，以門市與原廠正式報價為準。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, V, esc, toast } = J;
  const render = () => J.render(), go = v => J.go(v);
  const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };
  const EN = () => esc((S.ctx && S.ctx.elder) || '長輩');
  const $n = n => '$' + Number(n).toLocaleString('en-US');
  const ld = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { return {}; } };
  const sv = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); } catch (e) { } };
  const ORD = () => ld('jjj_rb').orders || [];
  const updOrd = (id, p) => { const d = ld('jjj_rb'); (d.orders || []).forEach(o => { if (o.id === id) Object.assign(o, p); }); sv('jjj_rb', d); };
  const UP = () => ld('jjj_up');
  ['cmpfix', 'rate', 'upq', 'upel'].forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE) ['cmpfix', 'rate', 'upq', 'upel'].forEach(v => { if (!AI.HIDE.includes(v)) AI.HIDE.push(v); }); };
  aiHide(); window.addEventListener('load', aiHide);

  if (!document.getElementById('p3Css')) {
    const s = document.createElement('style'); s.id = 'p3Css'; s.textContent = `
.cmpT{display:grid;grid-template-columns:70px 1fr 1fr 1fr;background:var(--card);margin:10px 20px;border-radius:14px;overflow:hidden;font-size:.82em}
.cmpT>div{padding:8px 5px;border-top:1px solid #F0ECE8;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
.cmpT .k{text-align:left;align-items:flex-start;color:#777;background:#FAF8F6}.cmpT .hd{border-top:0;font-weight:800}
.cmpT img{width:52px;height:52px;object-fit:contain}.cmpT .lo{background:#FFF5F7;color:var(--brand);font-weight:800}
.cmpT .btn{margin:0;padding:8px 4px;font-size:.95em}
.zmap{position:relative;margin:10px 20px;background:var(--card);border-radius:16px;padding:10px}
.zmap img{width:100%;display:block;transition:opacity .2s}
.zn{position:absolute;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-direction:column;font-weight:800;font-size:.9em;color:#333;background:rgba(255,255,255,.55);border:2px solid rgba(29,36,51,.25);transition:.25s;padding:0;font-family:inherit}
.zn small{display:block;font-weight:600;font-size:.75em;color:var(--brand)}
.zn.own{background:rgba(212,0,60,.10);border-color:rgba(212,0,60,.55)}
.zn.up{background-image:url(home/tpl/A_2d.png);border:0;border-radius:4px;transform:translate(-4px,-12px) scale(1.06);box-shadow:0 18px 28px rgba(0,0,0,.30),0 0 0 2px var(--brand);z-index:3;justify-content:flex-start}
.zn.up>span{margin-top:-28px;background:var(--brand);color:#fff;border-radius:999px;padding:3px 12px;font-size:.9em}.zn.up small{display:none}
.zmap.dim img{opacity:.35}.zmap.dim .zn:not(.up){opacity:.35}
.pad3{margin:10px 20px;background:var(--card);border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.pad3 img{width:100%;display:block;aspect-ratio:16/9;object-fit:cover}.pad3 .tx{padding:10px 14px 14px}.pad3 .tx b{font-size:1.08em}.pad3 .tx small{display:block;color:#777;font-size:.85em;margin-top:2px;line-height:1.5}
.pad3 .r2{display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px}.pad3 .r2 span{font-weight:900}.pad3 .r2 .btn{margin:0;width:auto;padding:8px 14px}.pad3 .r2 .btn[data-zp]{flex:1}.pad3 .r2 span:empty{display:none}
.pad3 .r2 .tot{color:var(--brand);font-weight:900}
.pad3 .tg{font-size:.75em;border:1px solid #D8D2CC;border-radius:6px;padding:1px 6px;color:#666;margin-left:6px;font-weight:600}
.planH{font-size:.85em;color:#777;font-weight:700;padding:6px 0 2px}
.planOne{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:1px solid #F0ECE8}.planOne>span{flex:1;min-width:0}.planOne b{display:block;font-weight:600}.planOne small{display:block;color:#777;font-size:.85em;line-height:1.5}
.planOne button{flex:none;border:1.5px solid var(--brand);color:var(--brand);background:#fff;border-radius:999px;padding:6px 12px;font:inherit;font-weight:700;font-size:.85em}
.qt{background:var(--card);margin:10px 20px;border-radius:14px;padding:6px 14px}.qt .r{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #F0ECE8;font-size:.95em}.qt .r:first-child{border-top:0}.qt .r span:first-child{color:#777;flex:none}.qt .r b{text-align:right}
.qt .tot{font-size:1.15em;font-weight:900;color:var(--brand)}.oldn{text-decoration:line-through;color:#aaa;margin-right:6px}
.eld{font-size:1.18em}.eld .big{font-size:1.6em;font-weight:900;line-height:1.35}.bkNx.eld .btn{font-size:1.15em;padding:16px}
.stars{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:6px 0 4px}.stars button{border:1.5px solid #D8D2CC;background:#fff;border-radius:12px;padding:10px 0;white-space:nowrap;font:inherit;font-size:.85em;display:flex;align-items:center;justify-content:center;text-align:center;width:100%;min-width:0}.stars button[aria-pressed=true]{border-color:var(--brand);background:#FFF5F7;color:var(--brand);font-weight:800}
`; document.head.appendChild(s);
  }

  // ---------- 修或換新比較（商品小卡比較表） ----------
  V.cmpfix = () => {
    const o = ORD().find(x => x.id === S.cmpId) || ORD().find(x => x.kind === 'fix' && !x.done) || {};
    const q = 2800, C = [['修這台', 'home/appl/01.jpg', q, 2, 1260, '修好 3 個月', '—'], ['換新甲款', 'home/appl/01.jpg', 18900, 12, 870, '新機 3 年', '免費回收'], ['換新乙款', 'home/appl/01.jpg', 16900, 12, 900, '新機 3 年', '免費回收']];
    const avg = c => Math.round(c[2] / c[3] + c[4]), lo = Math.min(...C.map(avg));
    const row = (k, f) => `<div class="k">${k}</div>${C.map(c => `<div class="${avg(c) === lo ? 'lo' : ''}">${f(c)}</div>`).join('')}`;
    return `${J.hdr('修或換新比較')}<div class="scroll bk" style="padding-top:0"><div class="fh">維修報價 ${$n(q)}，要修還是換？<small>數字為估算，實際依師傅與門市報價</small></div>
      <div class="cmpT"><div class="k hd"></div>${C.map(c => `<div class="hd ${avg(c) === lo ? 'lo' : ''}">${c[0]}</div>`).join('')}<div class="k"></div>${C.map(c => `<div class="${avg(c) === lo ? 'lo' : ''}"><img src="${c[1]}" alt=""></div>`).join('')}
      ${row('一次費用', c => $n(c[2]))}${row('還能用', c => '約 ' + c[3] + ' 年')}${row('每年電費', c => $n(c[4]))}${row('保固', c => c[5])}${row('舊機', c => c[6])}${row('平均每年', c => `<b>${$n(avg(c))}</b>`)}
      <div class="k"></div><div><button class="btn ghost" data-cmpgo="fix|${esc(o.id || '')}">修這台</button></div><div class="${avg(C[1]) === lo ? 'lo' : ''}"><button class="btn" data-go="eprod" data-k="washer|甲">換這台</button></div><div class="${avg(C[2]) === lo ? 'lo' : ''}"><button class="btn ghost" data-go="eprod" data-k="washer|乙">換這台</button></div></div>
      <div class="hint o">平均每年：一次費用÷還能用年數＋每年電費；紅底是平均每年最省的選項。</div>
      <div class="pad"><button class="btn ghost" data-cmpgo="ask">還是拿不定主意？問店員</button><button class="btn ghost" data-go="x28">以租代買試算</button></div></div>`;
  };

  // ---------- 評價這次服務（師傅看不到是誰評的） ----------
  V.rate = () => {
    const o = ORD().find(x => x.id === S.rateId) || {}, r = S.rateF || (S.rateF = { s: 0, good: [], next: '都可以' });
    return `${J.hdr('評價這次服務')}<div class="scroll bk" style="padding-top:0"><div class="fh">這次到府服務還好嗎？<small>吳師傅｜${esc(o.title || '')}</small></div><div class="fm">
      <div class="lb">整體</div><div class="stars">${['很不好', '不好', '普通', '好', '很好'].map((t, i) => `<button data-rt="s|${i + 1}" aria-pressed="${r.s === i + 1}">${t}</button>`).join('')}</div>
      <div class="lb">做得好的地方<small>可複選</small></div><div class="ch">${['準時', '說明清楚', '有收拾乾淨', '對長輩有耐心', '有穿鞋套'].map(t => `<button data-rt="good|${t}" aria-pressed="${r.good.includes(t)}">${t}</button>`).join('')}</div>
      <div class="lb">想說的話<small>選填</small></div><textarea class="fld" id="rateTx" rows="2" placeholder="例：很有禮貌，長輩很放心"></textarea>
      <div class="lb">下次</div><div class="ch">${['指定這位師傅', '換一位', '都可以'].map(t => `<button data-rt="next|${t}" aria-pressed="${r.next === t}">${t}</button>`).join('')}</div></div>
      <div class="hint o">師傅看不到是誰評的；${EN()}也可以在自己的手機用大字評分。評分只給門市排班與服務品質參考。</div></div>
      <div class="bkNx"><button class="btn ${r.s ? '' : 'off'}" data-rt="send" ${r.s ? '' : 'aria-disabled="true"'}>送出評價</button></div>`;
  };

  // ---------- 方案：公版區域圖，點一區浮起來並顯示方案 ----------
  const ZN = [['臥室', 6.7, 5.8, 37.5, 34, 1], ['浴室', 45, 5.8, 21.5, 34, 1], ['洗衣', 66.7, 5.8, 27.5, 34, 0], ['走道', 6.7, 40, 86.7, 10.6, 1], ['廚房', 6.7, 50.8, 35.8, 32.5, 0], ['客廳', 43.3, 50.8, 50, 32.5, 0]];
  const isBasic = () => { const p = S.hh && S.hh.plan; return p && (p.plan || 'basic') === 'basic' && !UP().agreed; };
  function zmap() {
    const up = S.zoneUp;
    const z = ZN.map(([n, l, t, w, h, own]) => { const bg = n === up ? `background-size:${(100 * 100 / w).toFixed(2)}% ${(100 * 100 / h).toFixed(2)}%;background-position:${(l / (100 - w) * 100).toFixed(2)}% ${(t / (100 - h) * 100).toFixed(2)}%;` : '';
      return `<button class="zn${own ? ' own' : ''}${n === up ? ' up' : ''}" data-zone="${n}" aria-pressed="${n === up}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;${bg}"><span>${n}</span>${own ? '<small>揪夜安｜已訂</small>' : ''}</button>`; }).join('');
    const own = up && ZN.find(x => x[0] === up)[5];
    const kit = `<div class="pad3"><img src="home/plans/63_揪食光_情境_無字_v1.jpg" alt=""><div class="tx"><b>揪食光｜廚房安心方案</b><span class="tg">陸續開放</span><small>爐火自動斷電、瓦斯偵測、用電異常提醒，有人幫忙看著</small><div class="r2"><span></span><button class="btn ghost" data-zp="notify">開放時通知我</button></div></div></div>`;
    const upc = isBasic() ? `<div class="pad3"><img src="home/plans/63_揪夜安_情境_無字_v1.jpg" alt=""><div class="tx"><b>升級夜燈＋防滑組</b><small>加 WiZ 燈帶 2 米、浴室止滑墊，補差額一次付清</small><div class="r2"><span><span class="oldn">$3,399</span><span class="tot">$5,299</span></span><button class="btn" data-go="upq">看升級報價</button></div></div></div>` : '';
    const liv = `<div class="pad3"><img src="home/plans/63_揪團聚_情境_無字_v1.jpg" alt=""><div class="tx"><b>揪團聚｜客廳陪伴方案</b><span class="tg">陸續開放</span><small>客廳視訊、用藥與作息提醒，家人遠端陪伴</small><div class="r2"><span></span><button class="btn ghost" data-zp="notify">開放時通知我</button></div></div></div>`;
    const cards = !up ? '' : own ? upc || `<div class="card muted">${up}已經在揪夜安方案裡。</div>` : up === '廚房' ? kit : up === '客廳' ? liv : `<div class="card muted">${up}的方案在擴展期開放，可以按「開放時通知我」。<button class="btn ghost" data-zp="notify">開放時通知我</button></div>`;
    const ug = UP().agreed ? `<div class="okbox" style="margin:0 20px 10px">夜燈＋防滑組｜${EN()} ${esc(UP().at)} 已同意，補差額 $1,900</div>` : UP().sent ? `<div class="card" style="margin:0 20px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span>升級夜燈＋防滑組<span class="muted" style="display:block;font-size:.85em">等待${EN()}確認</span></span><button class="tag" data-go="upel">查看</button></div>` : '';
    return `<div data-zonemap="1"><div class="sec">空間與方案<span class="muted" style="font-weight:400;font-size:.85em">　點選區域，查看可加購的方案</span></div>${ug}<div class="zmap${up ? ' dim' : ''}"><div style="position:relative"><img src="home/tpl/A_2d.png" alt="公版區域圖">${z}</div></div>${cards}</div>`;
  }
  // 同心圓看不懂：換成「方案內容」清單（已包含／之後可加）
  const DESC = { 家電檔案: '保固、電量提醒自動登錄', 夜間動線照明: '感應夜燈 3、WiZ 動作感應器 1、WiZ 全彩球泡 1', 晨起平安確認: 'WiZ 動作感應器 1', 用電異常提醒: '智慧插座 3、溫度感測 1', 門檻提示燈條: '浴室門口，夜間自動亮起', 異常時依序通知家人: '先問長輩，再通知家人與第二聯絡人', '影像確認（選配）': '走廊或門口攝影機，平常不上傳', 家電保養: '擴展期開放', 家電換新: '擴展期開放' };
  function planList(view) {
    const svg = [...view.querySelectorAll('svg[role=img]')].find(x => /同心圓/.test((x.querySelector('title') || {}).textContent || '')); if (!svg) return;
    const wrap = svg.parentElement, col = svg.nextElementSibling; if (!col) return;
    const inc = [], later = [];
    [...col.children].forEach(x => { const t = x.textContent.trim(); if (/^○/.test(t)) later.push(t.replace(/^○\s*/, '').replace('（之後評估）', '')); else if (t) inc.push(t); });
    if (!inc.includes('家電檔案')) inc.unshift('家電檔案');
    ['家電保養', '家電換新'].forEach(n => { if (!inc.includes(n) && !later.includes(n)) later.push(n); });
    // 參考 ServiceTitan、Housecall Pro 的會員方案：分「方案已包含」與「加購／單次服務」，單次服務直接連到預約
    const ONE = { 家電保養: ['不在組合包內，可以單次預約', '冷氣清洗 $1,899（原價 $2,500）、家電健檢；安心會員每季一次免費（陸續開放）', '預約保養清洗', 'data-bkgo="care"'], 家電換新: ['不在組合包內，需要時再用', '修或換新比較、以舊換新折抵、以租代買', '看換新建議', 'data-go="cmp3" data-k="washer"'] };
    const row = (n, on) => on ? `<div class="row" style="align-items:flex-start"><span>${esc(n)}<span class="muted" style="display:block;font-size:.85em">${esc(DESC[n] || '')}</span></span><span class="tag ok" style="flex:none">已包含</span></div>` : '';
    const one = n => { const o = ONE[n]; return o ? `<div class="planOne"><span><b>${esc(n)}</b><small>${esc(o[1])}</small></span><button ${o[3]}>${esc(o[2])}</button></div>` : ''; };
    const L2 = later.filter(n => ONE[n]), L3 = later.filter(n => !ONE[n]);
    wrap.outerHTML = `<div class="planInc" style="margin-top:8px"><div class="planH">方案已包含</div>${inc.map(n => row(n, 1)).join('')}${L3.map(n => `<div class="row"><span>${esc(n)}</span><span class="rtag">擴展期開放</span></div>`).join('')}${L2.length ? `<div class="planH" style="margin-top:12px">單次使用（不在組合包內）</div>${L2.map(one).join('')}` : ''}</div>`;
  }
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (v !== 'pl') return; planList(view); const p = S.hh && S.hh.plan; if (!p || p.status === '待確認') return;
    const first = view.querySelector('.scroll > .card'); if (!first || view.querySelector('[data-zonemap]')) return;
    first.insertAdjacentHTML('afterend', zmap());
  });

  // ---------- 升級報價單 → 長輩手機確認 ----------
  const diff = () => { const d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 0), days = end.getDate() - d.getDate(); return { days, amt: 5299 - 3399, from: `${d.getMonth() + 1}/${d.getDate() + 1}`, to: `${end.getMonth() + 1}/${end.getDate()}` }; };
  V.upq = () => {
    const f = diff(), ok = !!S.upCk;
    return `${J.hdr('升級報價單')}<div class="scroll bk" style="padding-top:0"><div class="fh">揪夜安組合包｜夜燈組 改為 夜燈＋防滑組<small>送出後由${EN()}本人確認</small></div>
      <div class="qt"><div class="r"><span>現在的方案</span><b>揪夜安組合包｜夜燈組 $3,399</b></div><div class="r"><span>升級後</span><b>揪夜安組合包｜夜燈＋防滑組 $5,299</b></div><div class="r"><span>多了什麼</span><b>WiZ 燈帶 2 米、浴室止滑墊</b></div><div class="r"><span>要補差額</span><b>$${$n(f.amt)}（一次付清）</b></div><div class="r"><span>月費</span><b>不收月費</b></div><div class="r"><span>生效日</span><b>${EN()}同意的那天</b></div></div>
      ${J.consent ? J.consent('升級前請閱讀', ['一次付清，不收月費', '設備歸你所有；退訂後家電檔案仍免費使用', `升級要${EN()}本人在自己的手機按同意才生效`], [`<button class="ckr" role="checkbox" aria-checked="${ok}" data-up="ck"><i></i><span>我已閱讀方案說明與費用</span></button>`], '看完整條款') : ''}</div>
      <div class="bkNx"><button class="btn ${ok ? '' : 'off'}" data-up="send" ${ok ? '' : 'aria-disabled="true"'}>送給${EN()}確認</button></div>`;
  };
  V.upel = () => `${J.hdr('待確認')}<div class="scroll bk eld" style="padding-top:12px"><div style="padding:14px"><div class="big">方案升級申請</div><div style="color:#666;margin-top:6px">申請人：${esc((window.JJJFS && window.JJJFS.isElder() && S.ctx && S.ctx.owner) || (S.me && S.me.name) || '家人')}<br>揪夜安組合包｜夜燈組 改為 夜燈＋防滑組</div></div>
    <div class="qt"><div class="r"><span>會多</span><b>WiZ 燈帶 2 米、浴室止滑墊</b></div><div class="r"><span>補差額</span><b>$3,399 變 $5,299（補 $1,900）</b></div><div class="r"><span>每月</span><b>不收月費</b></div></div>
    <div class="hint o" style="font-size:.85em">不同意的話，原本的方案照常使用。</div></div>
    <div class="bkNx eld"><button class="btn" data-up="yes">同意</button><button class="btn ghost" data-up="no">不同意</button></div>`;

  // ---------- 我的服務卡片：等你確認→比較；已結案→評價 ----------
  const wrap = () => {
    const P = window.JJJAPPL; if (!P || P.services.p3) return; const s0 = P.services;
    P.services = function () {
      const L = s0(), O = ORD();
      L.forEach(x => { const o = O.find(y => y.id === x.id); if (!o) return;
        if (o.kind === 'fix' && x.st[0] === '等你確認') { x.fv = '<b>可以修</b>，維修報價 $2,800<small style="display:block;color:#888;font-weight:400">比較修與換新後再決定</small>'; x.btn = `<button data-cmpfix="${o.id}">比較修與換新</button>`; }
        if (x.done && o.kind !== 'ask') x.btn = o.rating ? `<button data-s4open="${o.id}">看紀錄</button>` : `<button data-rate="${o.id}">評價這次服務</button>`;
      });
      return L;
    }; P.services.p3 = 1;
  };
  wrap(); window.addEventListener('load', wrap);

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cmpfix],[data-cmpgo],[data-rate],[data-rt],[data-zone],[data-zp],[data-up]'); if (!t) return;
    const d = t.dataset;
    if (d.cmpfix) { S.cmpId = d.cmpfix; return go('cmpfix'); }
    if (d.cmpgo) { const [a, id] = d.cmpgo.split('|'); if (a === 'ask') return J.askStore ? J.askStore('換新') : null; S.s4id = id || (ORD().find(x => x.kind === 'fix' && !x.done) || {}).id; return go('svp'); }
    if (d.rate) { S.rateId = d.rate; S.rateF = null; return go('rate'); }
    if (d.rt) { const [k, v] = d.rt.split('|'), r = S.rateF;
      if (k === 's') r.s = +v; else if (k === 'good') { const i = r.good.indexOf(v); i >= 0 ? r.good.splice(i, 1) : r.good.push(v); } else if (k === 'next') r.next = v;
      else if (k === 'send') { if (!r.s) return toast('請先選整體評分'); const ta = document.getElementById('rateTx'); updOrd(S.rateId, { rating: Object.assign({}, r, { text: ta ? ta.value : '', at: new Date().toISOString() }) }); S.rateF = null; S.stack.pop(); render(); return toast('謝謝你的評價'); }
      return keep(); }
    if (d.zone) { S.zoneUp = S.zoneUp === d.zone ? null : d.zone; return keep(); }
    if (d.zp) return toast('已登記：開放時第一個通知你');
    if (d.up) {
      if (d.up === 'ck') { S.upCk = !S.upCk; return keep(); }
      if (d.up === 'send') { if (!S.upCk) return toast('請先勾選'); sv('jjj_up', { sent: true }); S.upCk = false; S.stack.pop(); render(); return toast('已送給' + ((S.ctx && S.ctx.elder) || '長輩') + '：LINE 和 App 通知他在自己的手機確認'); }
      if (d.up === 'yes') { const n = new Date(); sv('jjj_up', { sent: true, agreed: true, at: `${n.getMonth() + 1}/${n.getDate()}` }); S.stack.pop(); render(); return toast('已同意升級，下一期起生效'); }
      if (d.up === 'no') { sv('jjj_up', {}); S.stack.pop(); render(); return toast('已回覆不升級，原本方案照常'); }
    }
  });
})();
