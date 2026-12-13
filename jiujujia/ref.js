// 揪居家｜會員中心「我的推薦碼」「保固補貼紀錄」（stage2-referral，2026/12/04）
// 原本兩項都是 data-orig（按下只 toast「維持全國電子 App 原功能」）；資料與規則在 store5.js。
// 版型：推薦碼用註冊綁定禮同一款票券（.tkw／.tk），其他沿用 card、sec、glist、row、tag，不新增元件。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render } = J;
  const css = document.createElement('style');
  css.textContent = `.rfw{margin:12px 20px 0}.rfw .tkw{margin-top:0}.rfw .tn{letter-spacing:3px}
.rfcd{display:flex;gap:6px}.rfcd span{width:34px;height:42px;box-sizing:border-box;border:2px solid #D6003A;border-radius:6px;display:grid;place-items:center;font-size:22px;font-weight:900;color:#2B2B29;line-height:1}
.rfn{width:22px;height:22px;border-radius:50%;background:#D6003A;color:#fff;font-size:13px;font-weight:700;display:inline-grid;place-items:center;line-height:1;vertical-align:middle;margin-left:6px}
.rftb{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));background:var(--card);border-bottom:1px solid #E5E5E5}
.rftb button{border:0;background:none;font:inherit;font-size:1.05em;color:#AAA;padding:12px 0 10px;border-bottom:3px solid transparent;margin:0 auto;min-width:38px}
.rftb button[aria-selected=true]{color:#444;font-weight:700;border-bottom-color:#D6003A}
.rfcpw{padding:4px 12px 14px}
.rfcp{position:relative;background:#fff;border-radius:10px;border-left:8px solid #D6003A;box-shadow:0 1px 4px rgba(0,0,0,.08);margin-top:14px}
.rfcp.used{border-left-color:#C9C3BF}.rfcp.used .m b{color:#8A8480}
.rfcp .h{padding:12px 14px 0;height:22px}.rfcp .pill{background:#D6003A;color:#fff;font-weight:700;font-size:12px;border-radius:14px;padding:3px 12px}
.rfcp .m{padding:8px 14px 12px}.rfcp .m b{display:block;font-size:22px;font-weight:900;color:#2B2B29}.rfcp .m small{font-size:13px;color:#555}
.rfcp .f{border-top:1.5px dashed #DDD8D4;font-size:12px;color:#888;padding:8px 14px 10px}
.rfstp{position:absolute;right:10px;top:-10px;transform:rotate(-12deg);mix-blend-mode:multiply;opacity:.92}
.rfexp.soon{color:#B00030;font-weight:700}
.rfcp .h{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#6B6560;font-weight:700}.rfcp .h .wh{font-weight:400}
.rfcp .m{display:flex;justify-content:space-between;align-items:center;gap:10px}.rfcp .m small{display:block}.rfcp .m small.nt{color:#777;font-size:12.5px;margin-top:2px}
.rfcp .ub{flex:none;border:1.5px solid #222;background:#fff;border-radius:20px;padding:6px 16px;font:inherit;font-size:14px;font-weight:700;color:#222;cursor:pointer}
.rfq{flex:none;font-size:12.5px;color:#6B6560;text-align:right;line-height:1.4}
.rfsec{padding:18px 4px 0}.rfsec b{display:block;font-size:15px}.rfsec small{display:block;font-size:12.5px;color:#777;margin-top:2px}
.rfnote{font-size:12px;color:#888;text-align:center;margin-top:14px}
.rfbt{display:flex;gap:8px;padding:0 14px 12px}.rfbt button{flex:1;border-radius:22px;padding:9px 8px;font-weight:700;font-size:.86em;border:1.5px solid var(--brand);color:var(--brand);background:#fff}.rfbt button.ln{background:#06C755;border-color:#06C755;color:#fff}
.rfst{display:flex;gap:10px;align-items:flex-start;padding:7px 0}.rfst i{flex:none;width:22px;height:22px;border-radius:50%;background:var(--brand);color:#fff;font-style:normal;font-size:.78em;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px}
.rfpg{display:flex;gap:6px;font-size:.78em;color:#B5AEA9;margin-top:3px}.rfpg b{color:var(--brand)}
.rfin{display:flex;gap:8px;margin-top:8px}.rfin .fld{margin-top:0;text-transform:uppercase;letter-spacing:1px}.rfin .btn{width:auto;flex:none;padding:0 18px}
.sbimg{display:flex;gap:12px;align-items:center}.sbimg img{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:none;background:#F4F2F0}
.sbdv{display:flex;gap:12px;align-items:center}.sbdv img{width:52px;height:52px;border-radius:10px;object-fit:cover;flex:none;background:#F4F2F0}
.sbrg{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:18px}
.sbrg:before{content:"";position:absolute;left:12.5%;right:12.5%;top:14px;height:2px;background:#D9D3CF}
.sbrg i{position:absolute;left:12.5%;top:14px;height:2px;background:#D6003A}
.sbrg span{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px}
.sbrg b{width:30px;height:30px;box-sizing:border-box;border-radius:50%;display:grid;place-items:center;line-height:1;font-size:14px;background:#fff;color:#77716D;border:2px solid #B5AEA9}
.sbrg small{font-size:12px;text-align:center;line-height:1.3;color:#77716D}
.sbrg .dn b{background:#D6003A;color:#fff;border-color:#D6003A}.sbrg .dn small{color:#D6003A;font-weight:700}
.sbrg .cu b{color:#D6003A;border-color:#D6003A}.sbrg .cu small{color:#D6003A;font-weight:700}
.sbrg .no b{background:#77716D;color:#fff;border-color:#77716D}
.sbpg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:10px}.sbpg span{font-size:.74em;text-align:center;color:#B5AEA9;border-top:4px solid #EEE9E5;padding-top:5px;line-height:1.3}.sbpg span.on{color:var(--ok);border-color:var(--ok);font-weight:700}.sbpg span.no{color:var(--brand);border-color:var(--brand);font-weight:700}`;
  document.head.appendChild(css);
  const $ = n => '$' + Number(n || 0).toLocaleString();
  const ST = ['已輸入推薦碼', '已預約', '已評估', '已發券'];
  const pgs = s => { const i = ST.indexOf(s); return `<div class="rfpg">${ST.slice(1).map((t, k) => k + 1 <= i ? `<b>${t}</b>` : `<span>${t}</span>`).join('<span>・</span>')}</div>`; };

  // ---------- 我的推薦碼（12/05 定稿 F_S01_1：推薦碼逐字紅框、拿掉「已得 N 張」、折價券列加張數圓圈） ----------
  const nUse = C => (C || []).filter(c => c.status === '可使用').length;
  const dot = n => `<span class="rfn" data-cpn-n>${n}</span>`;
  V.ref = () => {
    const D = S.ref; if (!D) return `${J.hdr('我的推薦碼')}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    const R = D.rules, rec = D.records, C = D.coupons;
    const inSub = D.entered ? `已輸入${esc(D.entered.by)}的推薦碼 ${esc(D.entered.code)}` : D.canEnter ? '第一次居家評估前輸入，家人碼或校園大使碼都可以' : esc(D.why || '已無法輸入推薦碼');
    const enter = D.entered
      ? `<div class="card"><b>已輸入${esc(D.entered.by)}的推薦碼 ${esc(D.entered.code)}</b><div class="muted" style="font-size:.86em;margin-top:4px">${D.entered.stage === '已發券' ? '折價券已放進「我的折價券」' : '完成第一次居家評估後，你會得到一張 ' + $(R.amount) + ' 折價券'}</div>${pgs(D.entered.stage)}</div>`
      : D.canEnter
        ? `<div class="card"><b>好友給你推薦碼？</b><div class="muted" style="font-size:.86em;margin-top:2px">家人或校園大使的推薦碼都可以，第一次居家評估前輸入</div>
          <div class="rfin"><input class="fld" id="rfCode" maxlength="10" placeholder="例如 JJ1234" autocomplete="off" aria-label="推薦碼" value="${esc(S.refCodeVal || '')}"><button class="btn" data-ref="enter">送出</button></div></div>`
        : '';
    const TG = { 已發券: 'ok' };
    return `${J.hdr('我的推薦碼')}<div class="scroll">
      <div class="rfw"><div class="tkw"><div class="tk"><div class="tt"><span class="pill">推薦好友</span><span class="wh">揪夜安加裝包適用</span></div>
        <div class="tm"><div><div class="rfcd" data-refcode="${esc(D.code)}" aria-label="推薦碼 ${esc(D.code)}">${String(D.code || '').split('').map(c => `<span>${esc(c)}</span>`).join('')}</div><div class="ts">好友完成居家評估，你和好友各得 ${$(R.amount)}</div></div></div>
        <div class="rfbt"><button data-ref="copy">複製推薦碼</button><button class="ln" data-ref="line">用 LINE 傳給好友</button></div>
        <div class="td"></div><div class="tf">每人最多 ${R.cap} 位好友得券｜折價券折抵揪夜安加裝包，門市報價時使用</div></div></div></div>
      <div class="sec">怎麼拿到</div><div class="card" style="padding:8px 14px">
        <div class="rfst"><i>1</i><span>把推薦碼傳給想顧好爸媽家的朋友</span></div>
        <div class="rfst"><i>2</i><span>朋友輸入推薦碼，再預約居家評估</span></div>
        <div class="rfst"><i>3</i><span>朋友完成第一次居家評估，你們各得一張 ${$(R.amount)} 折價券</span></div></div>
      <div class="glist"><button class="gi" data-go="cpn"><span><b>我的折價券</b>${dot(S.cpns ? S.cpns.usable : nUse(C))}<span class="muted" style="display:block;font-size:.85em">在會員中心「折價券」也看得到</span></span><span class="chev">›</span></button>
        <button class="gi" data-ref="in" aria-expanded="${!!S.refIn}"><span><b>我有推薦碼</b><span class="muted" style="display:block;font-size:.85em">${inSub}</span></span><span class="chev">${S.refIn ? '⌃' : '›'}</span></button></div>
      ${S.refIn ? enter : ''}
      <div class="sec">推薦紀錄｜${rec.length} 位</div><div class="glist">${rec.length ? rec.map(r => `<div class="gi rfrec" style="cursor:default"><span><b>${esc(r.name)}</b><span class="muted" style="display:block;font-size:.85em">${esc(r.at)} 輸入${r.capped ? '｜已達上限，這位只發給好友' : ''}</span></span><span class="tag ${TG[r.stage] || ''}">${esc(r.stage)}</span></div>`).join('') : '<div class="gi muted" style="cursor:default">還沒有好友輸入你的推薦碼</div>'}</div>
      <p class="muted pad" style="font-size:.8em">同一個家庭的家人不能互相推薦；推薦碼只能輸入一次。</p></div>`;
  };

  // ---------- 我的折價券（S57 C 案，12/13 使用者確認）：一頁、可使用／票券紀錄；可使用依用法分三段，不用點篩選 ----------
  // 資料：/api/home/coupons（store12.js）；推薦好友券、周邊好禮、會員券、親子活動券都在同一張表
  let inkN = 0;
  const stamp = t => { const id = 'rfInk' + (++inkN); return `<svg class="rfstp" role="img" aria-label="${t}印章" width="96" height="62" viewBox="0 0 96 62"><defs><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${inkN}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter></defs><g filter="url(#${id})"><rect x="3" y="3" width="90" height="56" rx="5" fill="none" stroke="#B3261E" stroke-width="4"/><rect x="9" y="9" width="78" height="44" rx="2" fill="none" stroke="#B3261E" stroke-width="1.4"/><text x="48" y="39" text-anchor="middle" font-family="'Noto Serif TC',serif" font-weight="900" font-size="22" letter-spacing="2" fill="#B3261E">${t}</text></g></svg>`; };
  const SEC = [['store', '到門市出示', '結帳時打開這張券，店員掃碼'], ['auto', 'App 預約時自動套用', '預約修繕、訂揪夜安時，系統幫你選最划算的一張'], ['quote', '門市報價時折抵', '店員送報價時直接扣掉，你不用做什麼']];
  const goOf = c => c.scope === '施工費' ? 'rb' : 'b4';
  const act = c => c.kind === 'store' ? `<button class="ub" data-k4cx="${esc(c.code)}">出示</button>` : c.kind === 'auto' ? `<button class="ub" data-go="${goOf(c)}">去預約</button>` : '<span class="rfq">報價時<br>店員折抵</span>';
  const cpCard = (c, rec) => `<div class="rfcp${rec ? ' used' : ''}" data-cpn="${rec ? 'rec' : 'use'}" data-cpcode="${esc(c.code)}"><div class="h"><span class="tg">${esc(c.tag)}</span><span class="wh">${esc(c.where)}</span></div>
      <div class="m"><span><b>${esc(c.face)}</b><small>${esc(c.title)}</small>${c.note ? `<small class="nt">${esc(c.note)}</small>` : ''}</span>${rec ? '' : act(c)}</div>
      <div class="f">${rec ? esc(c.used_note || (c.status === '已過期' ? '有效期限：' + c.expires + '止｜已過期' : c.source)) : `<span data-cpnexp>有效期限：${esc(c.expires)}止${c.left != null && (c.kind === 'quote' || c.left <= 30) ? `<span class="rfexp${c.left <= 30 ? ' soon' : ''}">｜還剩 ${c.left} 天</span>` : ''}</span>`}</div>${rec ? stamp(c.status) : ''}</div>`;
  V.cpn = () => {
    const D = S.cpns, tab = S.cpnT || 'use';
    const U = D ? D.coupons.filter(c => c.status === '可使用') : [];
    const tabs = `<div class="rftb" role="tablist">${[['use', '可使用' + (D ? ' ' + U.length : '')], ['rec', '票券紀錄']].map(([k, n]) => `<button role="tab" data-cpnt="${k}" aria-selected="${tab === k}">${n}</button>`).join('')}</div>`;
    if (!D) return `${J.hdr('我的折價券')}${tabs}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    const O = D.coupons.filter(c => c.status !== '可使用').reverse();
    const body = tab === 'use'
      ? SEC.map(([k, t, sub]) => { const L = U.filter(c => c.kind === k); return L.length ? `<div class="rfsec" data-cpsec="${k}"><b>${t}</b><small>${sub}</small></div>${L.map(c => cpCard(c)).join('')}` : ''; }).join('') || '<div class="card muted" style="margin:14px 0 0">還沒有可使用的折價券；推薦好友完成居家評估就會得到</div>'
      : O.length ? O.map(c => cpCard(c, true)).join('') : '<div class="card muted" style="margin:14px 0 0">還沒有用過或過期的折價券</div>';
    const note = tab === 'use' ? `推薦好友折價券效期發券起 ${D.ref_days || 180} 天，到期前 30 天、7 天用 LINE 提醒。結帳或門市報價時用；同一類每筆最多用一張；用掉或過期的移到「票券紀錄」` : '用掉、領取或過期的折價券留在這裡';
    return `${J.hdr('我的折價券')}${tabs}<div class="scroll"><div class="rfcpw">${body}<div class="rfnote">${note}</div></div></div>`;
  };
  J.LOAD.cpn = async () => { try { S.ref = await api('/ref/me'); } catch (e) { } S.cpns = await api('/home/coupons'); }; // /ref/me 先結算推薦券（store5.js settle）
  J.LOAD.zcp = J.LOAD.cpn;
  // 會員中心「折價券」圖示、我的推薦碼「我的折價券」接可使用張數（全部折價券）
  const LM1 = J.LOAD.m1;
  J.LOAD.m1 = async () => { if (LM1) await LM1(); try { S.ref = await api('/ref/me'); S.cpns = await api('/home/coupons'); } catch (e) { } };
  J.cpnCount = () => (S.cpns ? S.cpns.usable : null);
  J.cpnAuto = scopes => { const L = S.cpns ? S.cpns.coupons : []; return L.filter(c => c.kind === 'auto' && c.status === '可使用' && (!scopes || scopes.includes(c.scope))).sort((a, b) => b.amount - a.amount || a.id - b.id)[0] || null; };
  J.cpnGet = code => (S.cpns ? S.cpns.coupons.find(c => c.code === code) : null);
  J.LOAD.ref = async () => { S.ref = await api('/ref/me'); S.cpns = await api('/home/coupons'); };

  // ---------- 保固補貼紀錄 ----------
  const SUBST = ['家人申請', '門市轉介 1966', '照管專員評估', '核定結果'];
  function subStep(d) {
    if (d.ok === '已核准' || d.ok === '不符資格') return 4;
    if (d.ref) return 3; if (d.req || (d.has && d.has !== '未確認')) return 1; return 0;
  }
  // 12/05 定稿 F_S02_1：跟著目前的家（家列）、保固列有商品圖、補貼進度圈（完成紅實心、正在做空心紅、還沒做灰）
  const pimg = n => (window.JJJAPPL && window.JJJAPPL.img ? window.JJJAPPL.img(n) : '');
  function ring(n, no) {
    const done = n >= 4 ? 4 : n === 3 ? 2 : n ? 1 : 0;
    return `<div class="sbrg" data-sbrg="${done}"><i style="width:${Math.min(done, 3) * 25}%"></i>${SUBST.map((t, i) => { const c = i < done ? (i === 3 && no ? 'no' : 'dn') : i === done ? 'cu' : ''; return `<span class="${c}" data-sbst="${c || 'todo'}"><b>${i + 1}</b><small>${t}</small></span>`; }).join('')}</div>`;
  }
  V.wsub = () => {
    const bar = J.homeBar ? J.homeBar() : '';
    const W = S.wsub; if (!W) return `${J.hdr('保固補貼紀錄')}${bar}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    const w = W.w, d = W.sub || {}, n = subStep(d), on = w.care.length > 0, mn = S.home === 'mine';
    const pk = (window.JJJPK && window.JJJPK.warranty) || '設備保固 5 年、施工保固 1 年';
    const all = mn ? w.mine : w.parents, dev = all.slice(0, 4), hn = (J.homeName && J.homeName()) || (mn ? '我家' : '長輩家');
    const row = x => `<div class="gi sbdv" style="cursor:default"><img src="${pimg(x.name)}" alt="${esc(x.name)}"><span style="flex:1"><b>${esc(x.name)}</b><span class="muted" style="display:block;font-size:.85em">保固：${esc(x.warranty || '—')}</span></span>${x.repairing ? '<span class="tag">報修中</span>' : x.expired || /過保/.test(x.warranty || '') ? '<span class="tag" style="background:var(--bg);color:var(--muted)">已過保</span>' : '<span class="tag ok">保固中</span>'}</div>`;
    const res = d.ok === '已核准' ? '已核准，依核定項目到特約單位施作，只付差額' : d.ok === '不符資格' ? '這次不符資格；門市店員會說明其他做法' : n === 3 ? '已轉介 1966，等照管專員到府評估' : n === 1 ? '門市店員已收到，會先打電話跟你確認' : '';
    const care = mn ? '' : `<div class="card sbimg"><img src="pk/p_nightlight.jpg" alt="揪夜安感應夜燈"><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>揪夜安設備與施工</b>${on ? '<span class="tag ok">保固中</span>' : '<span class="tag" style="background:var(--bg);color:var(--muted)">安裝後開始</span>'}</div>
        <div class="muted" style="font-size:.86em;margin-top:4px">${esc(pk)}｜由綁定門市負責${on ? '，有問題從「報修與預約到府」找門市店員' : ''}</div></div></div>`;
    const sub = mn ? `<div class="card muted" style="font-size:.88em">長照居家無障礙改善補助是給長輩家的；切到「${esc(((J.homeInfo && J.homeInfo('parents').name) || '長輩家'))}」看申請進度。</div>`
      : `<div class="card"><div class="sbimg" style="margin:0;padding:0"><img src="pk/p_rail.jpg" alt="床邊扶手"><div style="flex:1"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>長照居家無障礙改善補助</b>${n === 4 ? `<span class="tag ${d.ok === '已核准' ? 'ok' : ''}">${esc(d.ok)}</span>` : n ? '<span class="tag">申請中</span>' : ''}</div>
        <div class="muted" style="font-size:.86em;margin-top:4px">扶手、斜坡、止滑等改善；長輩符合長照需要等級（2～8 級）可申請，由 1966 長照專線受理</div></div></div>
        ${n ? `${ring(n, d.ok === '不符資格')}<div style="font-size:.92em;margin-top:12px">${esc(res)}</div>` : '<button class="btn" data-sub="req" style="margin-top:10px">請門市協助轉介 1966</button>'}
        <div class="muted" style="font-size:.8em;margin-top:8px">門市店員協助轉介，不代辦、不保證核准；進度由門市店員更新。</div>
        <div class="muted" style="font-size:.8em;margin-top:4px" data-sub1966="1">擴展期：全國電子成為特約單位後只付差額（規劃洽談）</div></div>`;
    return `${J.hdr('保固補貼紀錄')}${bar}<div class="scroll">
      <div class="sec">保固</div>${care}
      <div class="glist">${dev.length ? dev.map(row).join('') : '<div class="gi muted" style="cursor:default">家電檔案還沒有資料</div>'}<button class="gi" data-go="wty"><span><b>看全部保固與線上報修</b><span class="muted" style="display:block;font-size:.85em">只列${esc(hn)}的家電，共 ${all.length} 項</span></span><span class="chev">›</span></button></div>
      <div class="sec">補貼</div>${sub}
      ${mn ? '' : J.xpCard({ ban: 'pk/p_welfare.jpg', title: '員工家庭福利補助', desc: '合作企業的福委會補助員工爸媽家的揪夜安', need: 1 })}</div>`;
  };
  J.LOAD.wsub = async () => { const [w, s] = await Promise.all([api('/home/warranty'), api('/home/subsidy')]); S.wsub = { w, sub: s.data || {} }; };

  // 資料載入完成重畫時保留已輸入的推薦碼（展開狀態記在 S.refIn）
  document.getElementById('view').addEventListener('input', e => { if (e.target && e.target.id === 'rfCode') S.refCodeVal = e.target.value; });
  document.getElementById('view').addEventListener('click', async e => {
    const t = e.target.closest('[data-ref],[data-sub],[data-cpnt]'); if (!t || t.disabled) return; e.stopPropagation();
    if (t.dataset.ref === 'copy') { const c = S.ref && S.ref.code; try { await navigator.clipboard.writeText(c); } catch (er) { } toast('已複製推薦碼 ' + c); return; }
    if (t.dataset.ref === 'line') { toast('示範：用 LINE 傳送推薦碼'); return; }
    if (t.dataset.ref === 'in') { S.refIn = !S.refIn; render(); return; }
    if (t.dataset.cpnt) { S.cpnT = t.dataset.cpnt; render(); return; }
    if (t.dataset.ref === 'enter') {
      const v = ((document.getElementById('rfCode') || {}).value || '').trim(); if (!v) { toast('請輸入推薦碼'); return; }
      t.disabled = true;
      try { const d = await api('/ref/enter', { method: 'POST', body: { code: v } }); S.refCodeVal = ''; await J.LOAD.ref(); render(); toast('已輸入' + d.by + '的推薦碼，完成居家評估後送你 $' + d.amount + ' 折價券'); }
      catch (er) { t.disabled = false; toast(er.message); }
      return;
    }
    if (t.dataset.sub === 'req') {
      t.disabled = true;
      try { await api('/home/subsidy', { method: 'POST' }); await J.LOAD.wsub(); render(); toast('已送給綁定門市，門市店員會打電話跟你確認'); }
      catch (er) { t.disabled = false; toast(er.message); }
    }
  }, true);

  // ---------- 校園大使：推薦碼接上（原本寫「家人完成居家評估時輸入」，家人端沒有輸入欄位） ----------
  const u0 = V.u0;
  if (u0) {
    V.u0 = () => {
      const h = u0(), A = S.ambRef;
      return h.replace(/(<div class="muted" style="font-size:\.88em">)家人完成居家評估時輸入[^<]*/, `$1家人在 App 會員中心「我的推薦碼」輸入，完成居家評估後家人得 ${$((S.ref && S.ref.rules && S.ref.rules.amount) || (window.JJJREF ? window.JJJREF.rules().amount : 300))} 折價券｜已有 ${A ? A.records.length : 0} 位輸入、${A ? A.done : 0} 位完成評估`);
    };
    const L0 = J.LOAD.u0;
    J.LOAD.u0 = async () => { await L0(); try { S.ambRef = await api('/ref/amb'); } catch (e) { S.ambRef = null; } };
  }
})();
