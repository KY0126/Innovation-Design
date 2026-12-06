// 揪居家｜會員中心定稿畫面（12/05 定稿 F_S04_1～6，使用者「照這樣改」）
// 使用說明書查詢（man）、說明書詳情與問說明書（mand）、揪居家｜五子登科 LINE（lineo）、個人資料（prof）、電子發票（einv）、會員點數（mpts）
// 一次只看目前這個家（S.home）：說明書帶入的家電、LINE 通知開關、電子發票都跟著家列切換；個人資料與會員點數算在本人，不放家列。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render } = J;
  const bar = o => (J.homeBar ? J.homeBar(o) : '');
  const hn = () => (J.homeName ? J.homeName() : '長輩家');
  const mine = () => S.home === 'mine';
  const elder = () => (S.hh && S.hh.household && S.hh.household.elder_name) || '長輩';
  const img = n => (window.JJJAPPL && window.JJJAPPL.img ? window.JJJAPPL.img(n) : '');
  const devs = () => ((S.hh && S.hh.devices) || []).filter(d => d.home === (mine() ? 'mine' : 'parents') && d.source !== '到府安裝');
  // 12/05 決定事項 3：價格集中在這裡；揪夜安月費依 R7 基本方案 299（安心 449）、標準安裝包（服務包價格以總部設定為準）、冷氣清洗
  const FEE = window.JJJFEE = window.JJJFEE || { night: 299, std: 2500, acClean: 2500, note: '基本方案（R7）' };
  const $n = n => '$' + Number(n).toLocaleString('en-US');
  const sw = (on, at) => `<button class="mbsw" role="switch" aria-checked="${!!on}" ${at}><i></i></button>`;

  if (!document.getElementById('mbCss')) {
    const s = document.createElement('style'); s.id = 'mbCss'; s.textContent = `
.mnTop{position:relative;height:150px;border-bottom:4px solid #D6003A!important;box-sizing:border-box;background:#D9D6D3 url(home/appl/01.jpg) center/cover;border:0;display:block;padding:0}
.mnTop:before{content:"";position:absolute;inset:0;background:rgba(150,150,150,.55)}
.mnTop .back{position:absolute;left:10px;top:10px;color:#fff;z-index:1}
.mnTop h1{position:absolute;left:0;right:0;top:0;height:56px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:20px;font-weight:500;margin:0;z-index:1}
.mnBd{height:4px;background:#D6003A;margin-top:-60px;position:relative}
.mnCd{position:relative;background:#fff;border-radius:22px 22px 0 0;margin:-50px 12px 0;padding:22px 20px 20px}
.mnCd h2{text-align:center;font-size:19px;font-weight:700;color:#444;margin:0}
.mnDv{margin:22px 0 4px}.mnDv>b{font-size:13px}.mnDv .l{display:flex;gap:6px;margin-top:8px;overflow-x:auto;padding:4px 4px 2px}
.mnDv button{flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;width:66px;font:inherit;font-size:12px;border:0;background:none;padding:0;margin:0;min-height:0;color:#2B2B29}
.mnDv button img{width:52px;height:52px;border-radius:12px;object-fit:cover;background:#F4F2F0;box-shadow:0 0 0 1px #E6E1DD}
.mnDv button[aria-pressed=true]{color:#D6003A;font-weight:700}.mnDv button[aria-pressed=true] img{box-shadow:0 0 0 2px #D6003A}
.mnDv small{display:block;font-size:12px;color:#77716D;margin-top:6px}
.mnL{display:block;font-size:15px;color:#555;margin:14px 0 6px}
.mnS{width:100%;appearance:none;-webkit-appearance:none;border:1.5px solid #E2DEDB;border-radius:22px;padding:11px 16px;font:inherit;font-size:15px;color:#2B2B29;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23D6003A' stroke-width='2'/%3E%3C/svg%3E") right 16px center no-repeat}
.mnQ{display:block;width:100%;background:#D6003A;color:#fff;border:0;border-radius:22px;padding:13px 0;margin-top:22px;font:inherit;font-weight:700;font-size:16px;text-align:center}
.mnSc{text-align:center;margin-top:10px;font-size:13px;color:#77716D}.mnSc button{border:0;background:none;font:inherit;color:#D6003A;font-weight:700;padding:0;margin:0;min-height:0}
.mnMore{margin-top:30px}.mnMore b{font-size:13px}.mnMore div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px;font-size:13px}.mnMore span{background:#FBF3F5;border-radius:10px;padding:8px 10px}
.mdHd{background:#fff;padding:12px 14px;display:flex;gap:12px;align-items:center;border-bottom:1px solid #E6E1DD}.mdHd img{width:64px;height:64px;border-radius:12px;object-fit:cover;background:#F4F2F0}
.mdCh{display:flex;gap:6px;flex-wrap:wrap;padding:12px 12px 4px}.mdCh button{font:inherit;font-size:13px;border:1px solid #E6E1DD;border-radius:16px;padding:5px 11px;background:#fff;margin:0;min-height:0;color:#2B2B29}
.mdCh button[aria-pressed=true]{border-color:#D6003A;color:#D6003A;font-weight:700}
.mdAsk .q{background:#F4F2F0;border-radius:12px;padding:10px 12px;font-size:14px}.mdAsk .a{margin-top:10px;font-size:14px;line-height:1.6}
.mdAsk .bt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}.mdAsk .bt .mnoff{display:block;text-align:center;font-size:13px;border:1px solid #DDD8D4;border-radius:10px;padding:8px 0;color:#2B2B29;text-decoration:none}
.mdAsk .bt button{text-align:center;font:inherit;font-size:13px;border:1px solid #DDD8D4;border-radius:10px;padding:8px 0;background:#fff;color:#2B2B29;margin:0;min-height:0}
.mdAsk .bt button.p{background:#D6003A;border-color:#D6003A;color:#fff;font-weight:700}
.mdAsk .in{display:flex;gap:8px;margin-top:10px}.mdAsk .in .fld{margin:0}.mdAsk .in .btn{width:auto;flex:none;padding:0 16px;margin:0}
.mbr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #F0ECE8;min-width:0}.mbr:last-child{border-bottom:0}
.mbr small{display:block;font-size:12px;color:#77716D}.mbr .v{font-size:13px;color:#77716D;text-align:right;white-space:nowrap;display:flex;align-items:center;gap:6px}
.mbt{font-size:11px;font-weight:700;border-radius:10px;padding:1px 7px;margin-left:6px;background:#FBE6EC;color:#B00030}.mbt.ok{background:#E7F5EC;color:#1E7A44}
.mbsw{width:40px;height:24px;border-radius:12px;background:#D9D3CF;position:relative;border:0;padding:0;margin:0;min-height:0;flex:none;cursor:pointer}
.mbsw i{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}
.mbsw[aria-checked=true]{background:#06C755}.mbsw[aria-checked=true] i{left:19px}
.mbln{display:flex;gap:12px;align-items:center}.mbln .ic{width:52px;height:52px;border-radius:12px;background:#06C755;color:#fff;display:grid;place-items:center;line-height:1;font-weight:900;font-size:14px;flex:none}
.mb2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}.mb2 a,.mb2 button{display:block;text-align:center;border-radius:10px;padding:9px 0;font:inherit;font-size:14px;text-decoration:none;margin:0;min-height:0}
.mb2 .g{background:#06C755;color:#fff;font-weight:700;border:0}.mb2 .o{border:1px solid #DDD8D4;color:#2B2B29;background:#fff}
.mbseg{display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));margin:12px 12px 0;background:#E6E1DD;border-radius:12px;padding:3px}
.mbseg button{text-align:center;border:0;background:none;font:inherit;padding:8px 0;border-radius:10px;color:#77716D;margin:0;min-height:0}.mbseg button[aria-selected=true]{background:#fff;color:#2B2B29;font-weight:700}
.mbinv{display:flex;gap:12px;align-items:center;padding:11px 0;border-bottom:1px solid #F0ECE8}.mbinv:last-child{border-bottom:0}.mbinv img{width:44px;height:44px;border-radius:12px;object-fit:cover;background:#F4F2F0;flex:none}
.mbbar{display:flex;height:8px;border-radius:4px;overflow:hidden;margin-top:12px}
.mbbc{text-align:center;margin-top:8px;white-space:nowrap;overflow:hidden}.mbbc i{display:inline-block;height:44px;background:#2B2B29}
.mbpt{margin:12px;background:#D6003A;border-radius:18px;padding:18px;color:#fff}
.mbpg{display:block;height:6px;background:#F3E3E8;border-radius:3px;margin-top:6px;overflow:hidden}.mbpg i{display:block;height:6px;background:#D6003A}
.mbe{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #F0ECE8}.mbe:last-child{border-bottom:0}.mbe img{width:46px;height:46px;border-radius:12px;object-fit:cover;background:#F4F2F0;flex:none}
.mbe .r{text-align:center;flex:none;width:64px}.mbe .r b{color:#D6003A;display:block;font-size:.9em}.mbe .r button,.mbe .r span{font:inherit;font-size:12px;color:#D6003A;font-weight:700;border:0;background:none;padding:0;margin:0;min-height:0}.mbe .r span{color:#77716D}
.mbhm{display:flex;gap:10px;align-items:center;padding:10px 0;width:100%;border:0;border-bottom:1px solid #F0ECE8;background:none;font:inherit;color:inherit;text-align:left;margin:0;min-height:0}.mbhm:last-child{border-bottom:0}.mbhm img{width:44px;height:44px;border-radius:12px;object-fit:cover;flex:none}`;
    document.head.appendChild(s);
  }

  // ---------- 說明書：型號對照（示範資料；R13 不指名品牌，品牌用甲牌、乙牌示意） ----------
  const CAT = { 電視: ['75 型 4K 電視（示意型號）', '55 型 4K 電視（示意型號）'], 冷氣: ['分離式 3.6 kW（示意型號）', '分離式 4.1 kW（示意型號）'], 冰箱: ['雙門 480 公升（示意型號）'], 洗衣機: ['直立式 11 kg（示意型號）', '滾筒洗脫烘 12 kg（示意型號）'], 除濕機: ['16 公升（示意型號）'] };
  const BR = ['甲牌', '乙牌', '丙牌'];
  const catOf = n => /電視/.test(n) ? '電視' : /冷氣/.test(n) ? '冷氣' : /冰箱/.test(n) ? '冰箱' : /洗/.test(n) ? '洗衣機' : /除濕/.test(n) ? '除濕機' : '電視';
  const CH = { 冷氣: ['清洗濾網', '錯誤代碼', '遙控器設定', '省電模式', '定時開關'], 電視: ['訊號來源', '錯誤代碼', '遙控器設定', '畫面設定', '定時開關'], 冰箱: ['溫度設定', '錯誤代碼', '除霜', '省電模式'], 洗衣機: ['清洗槽', '錯誤代碼', '脫水異音', '洗衣程式'], 除濕機: ['清水箱', '錯誤代碼', '濕度設定', '定時開關'] };
  const Q = { 清洗濾網: '濾網多久要洗一次？', 錯誤代碼: '遙控器顯示 E1 是什麼意思？', 遙控器設定: '遙控器沒反應怎麼辦？', 省電模式: '怎麼開省電模式？', 定時開關: '怎麼設定定時關機？' };
  // 12/05 決定事項 4：不轉存原文，回答只給重點並標說明書頁碼（示範頁碼）
  const KP = { 清洗濾網: ['約兩週清一次', '拔插頭後取下濾網，用清水沖、陰乾再裝回'], 錯誤代碼: ['先關機拔插頭 3 分鐘再開', '同一個代碼一直出現就報修，並告訴門市代碼'], 遙控器設定: ['先換電池', '對準機器接收窗再按，仍沒反應就重新配對'], 省電模式: ['按「節能」或「ECO」鍵', '冷氣設 26–28 度比較省電'], 定時開關: ['按「定時」設定幾小時後關', '再按一次可以取消'], 訊號來源: ['按「輸入」或「訊號源」選 HDMI', '確認線材插在對的孔'], 畫面設定: ['選「標準」或「省電」模式', '亮度不要開到最高'], 溫度設定: ['冷藏 3–5 度、冷凍零下 18 度', '門不要開太久'], 除霜: ['依說明書指示按除霜鍵', '除霜時先把食物移出'], 清洗槽: ['每月跑一次槽洗淨', '洗完把門打開通風'], 脫水異音: ['衣物放均勻再脫水', '仍有聲音就報修'], 洗衣程式: ['一般衣物用「標準」', '厚重衣物用「強力」'], 清水箱: ['水箱滿了會自動停', '每週清洗一次水箱'], 濕度設定: ['室內濕度設 50–60%', '關窗效果比較好'] };
  const PG = k => 8 + (Object.keys(KP).indexOf(k) % 7) * 3;
  function form() {
    const f = S.manF || (S.manF = { cat: '電視', br: BR[0], md: CAT.電視[0] });
    const sel = S.manSel && S.manSel.home === S.home ? devs().find(d => d.id === S.manSel.id) : null;
    if (sel) { const c = catOf(sel.name); if (f.cat !== c) { f.cat = c; f.md = CAT[c][/洗脫烘/.test(sel.name) ? 1 : 0] || CAT[c][0]; } }
    return { f, sel };
  }
  V.man = () => {
    const { f, sel } = form(), D = devs();
    const opt = (L, v) => L.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
    return `<div class="top mnTop"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>使用說明書</h1></div>
      <div class="scroll" style="padding-top:0;margin-top:-50px;background:transparent"><div class="mnCd" style="margin-top:0">${bar({ inCard: true })}
      <h2>請輸入相關條件來查詢</h2>
      <div class="mnDv"><b>${esc(hn())}的家電｜點一下自動帶入</b><div class="l" role="group" aria-label="${esc(hn())}的家電">${D.map(d => `<button data-mnd="${d.id}" aria-pressed="${!!(sel && sel.id === d.id)}"><img src="${img(d.name)}" alt="" onerror="this.removeAttribute('src')">${esc(d.name)}</button>`).join('') || '<span class="muted" style="font-size:12px">這個家還沒有家電</span>'}</div><small>只列目前這個家；切到${mine() ? esc(J.homeInfo ? J.homeInfo('parents').name : '長輩家') : '我家'}就換成${mine() ? '長輩家' : '我家'}的家電</small></div>
      <label class="mnL" for="mnCat">商品類別</label><select class="mnS" id="mnCat" data-mnf="cat">${opt(Object.keys(CAT), f.cat)}</select>
      <label class="mnL" for="mnBr">品牌名稱</label><select class="mnS" id="mnBr" data-mnf="br">${opt(BR, f.br)}</select>
      <label class="mnL" for="mnMd">商品型號</label><select class="mnS" id="mnMd" data-mnf="md">${opt(CAT[f.cat], f.md)}</select>
      <button class="mnQ" data-mnq="1">查詢</button>
      <div class="mnSc"><button data-mnscan="1">掃型號貼紙</button>，不用自己選</div>
      <div class="mnMore"><b>查詢後，揪居家多幫你做</b><div><span>常用章節直接點</span><span>問說明書（AI）</span><span>大字版、念給我聽</span><span>${mine() ? '傳給家人（LINE）' : '傳給' + esc(elder()) + '（LINE）'}</span></div></div>
      <div class="muted" style="font-size:12px;margin-top:12px">品牌與型號為示範資料</div></div></div>`;
  };
  V.mand = () => {
    const { f, sel } = form(), c = f.cat, ch = CH[c] || CH.電視, k = S.manCh || ch[1];
    const name = sel ? sel.name : c, wt = sel ? (sel.warranty || '—') : '—';
    const q = S.manQ || Q[k] || `${k}要怎麼做？`;
    const big = !!S.manBig, toE = !mine();
    return `${J.hdr(esc(name) + '說明書')}${bar()}<div class="scroll" style="padding-top:0">
      <div class="mdHd"><img src="${img(name)}" alt=""><span style="flex:1"><b>${esc(name)}｜${esc(hn())}</b><span class="muted" style="display:block;font-size:.87em">${esc(f.br)} ${esc(f.md)}｜保固：${esc(wt)}</span></span></div>
      <div class="mdCh" role="group" aria-label="常用章節">${ch.map(x => `<button data-mnc="${esc(x)}" aria-pressed="${x === k}">${esc(x)}</button>`).join('')}</div>
      <div class="sec">問說明書</div><div class="card mdAsk" style="${big ? 'font-size:1.2em' : ''}"><div class="q" data-mnqq>${esc(q)}</div>
        <div class="a" data-mnkp><b>重點</b><ul style="margin:4px 0 0;padding-left:20px">${(KP[k] || ['照說明書步驟操作', '做不來就預約保養或報修']).map(x => `<li>${esc(x)}</li>`).join('')}</ul><span class="muted" style="display:block;font-size:12px;margin-top:4px" data-mnpg>說明書第 ${PG(k)} 頁（示範頁碼）</span></div>
        <div class="in"><input class="fld" id="mnAsk" placeholder="想問什麼？例如：濾網怎麼拆" aria-label="問說明書"><button class="btn" data-mnask="1">問</button></div>
        <div class="bt"><a class="mnoff" href="#" data-mnoff="1">官網說明書</a><button ${sel ? `data-s4mt="${esc(sel.name)}"` : 'disabled'}>預約保養</button><button class="p" ${sel ? `data-rbfix="${sel.id}"` : 'disabled'}>我要報修</button></div></div>
      <div class="card" style="padding:2px 14px">
        <div class="mbr"><span>大字版、念給我聽</span><span class="v">${big ? '開' : '關'} ${sw(big, 'data-mnbig="1"')}</span></div>
        <div class="mbr"><span>${toE ? '傳給' + esc(elder()) + '（LINE，大字圖卡）' : '傳給家人（LINE，大字圖卡）'}</span><button class="v" data-mnsend="1" style="border:0;background:none;color:#06C755;font-weight:700;font:inherit;margin:0;padding:0;min-height:0">傳送</button></div>
        <div class="mbr"><span>品牌官網說明書（PDF）<small>連到品牌官網，不轉存原文｜示範連結</small></span><a class="v" href="#" data-mnoff="1" style="color:#D6003A;font-weight:700;text-decoration:none">開啟</a></div></div>
      <p class="muted pad" style="font-size:.8em">回答只整理重點，詳細步驟請看品牌官網說明書；頁碼與型號為示範資料。</p></div>`;
  };

  // ---------- 揪居家｜五子登科 LINE（F_S04_3）：通知開關依目前的家 ----------
  const LN = { parents: [['plan', '方案好了', 1, '門市送出正式報價就通知全家'], ['night', '昨晚還好嗎', 1, '起夜平安就說一聲；長輩沒按「我很好」才通知你'], ['done', '施工完成', 1, '師傅完工、驗收拍照後通知'], ['book', '預約提醒', 0, '到府前一天提醒時間與門市'], ['go', '師傅出發', 0, '出發就通知，看得到到達時間'], ['month', '每月摘要', 0, '每月 1 號，全家一起看'], ['mt', '保養提醒', 0, '家電該保養時，一鍵預約'], ['cpn30', '折價券快到期（30 天前）', 0, '推薦折價券到期前 30 天提醒'], ['cpn7', '折價券快到期（7 天前）', 0, '到期前 7 天再提醒一次']],
    mine: [['book', '預約提醒', 0, '到府前一天提醒時間與門市'], ['go', '師傅出發', 0, '出發就通知，看得到到達時間'], ['mt', '保養提醒', 0, '家電該保養時，一鍵預約'], ['cpn30', '折價券快到期（30 天前）', 0, '推薦折價券到期前 30 天提醒'], ['cpn7', '折價券快到期（7 天前）', 0, '到期前 7 天再提醒一次']] };
  const lnKey = () => 'jjj_line_' + (mine() ? 'mine' : 'parents');
  const lnGet = () => { try { return Object.assign({ mt: false }, JSON.parse(localStorage.getItem(lnKey()) || '{}')); } catch (e) { return { mt: false }; } };
  // 12/07 S21：Demo 綁定自己的 LINE（demoline.js → Edge Function demo-push）；四種通知會真的傳到 LINE
  const REAL = { plan: 'quote', night: 'night', done: 'done' };
  function dlCard() {
    const D = window.JJJDL, v = D && D.state(), lnBtns = '<div class="mb2"><a class="g" href="https://line.me/R/ti/p/@071iyyoa" target="_blank" rel="noopener">打開 LINE 聊天</a>';
    const head = (stTxt, c) => `<div class="mbln"><span class="ic">LINE</span><span style="flex:1"><b>揪居家｜五子登科</b><span class="muted" style="display:block;font-size:.87em">官方帳號 @071iyyoa</span><span style="font-size:.87em;color:${c};font-weight:700">${stTxt}</span></span></div>`;
    if (v && v.bound) return `<div class="card dlc">${head('已綁定這個 Demo', '#1E7A44')}${lnBtns}<button class="o" data-dl="test">傳一則測試訊息</button></div><div style="text-align:right;margin-top:8px"><button data-dl="unbind" style="border:0;background:none;color:#6B6661;font:inherit;font-size:.87em;min-height:32px">解除綁定</button></div></div>`;
    const code = v && v.code ? v.code.slice(0, 3) + ' ' + v.code.slice(3) : '';
    return `<div class="card dlc">${head(S.dlErr ? '綁定服務暫時連不上' : '還沒綁定這個 Demo', '#D6003A')}
      <div style="font-size:.92em;margin-top:12px"><b>1</b>　加官方帳號好友</div>${lnBtns}<button class="o" data-lnqr="1">加好友 QR code</button></div>
      ${S.lnQr ? '<div class="muted" style="font-size:.85em;margin-top:8px">用手機相機掃官方帳號 @071iyyoa 的 QR code 加好友</div>' : ''}
      <div style="font-size:.92em;margin-top:12px"><b>2</b>　在 LINE 聊天傳這 6 碼</div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:6px"><span class="dlcode" style="flex:1;text-align:center;font-size:30px;font-weight:900;letter-spacing:6px;background:#F4F2F0;border-radius:12px;padding:6px 0">${code || '—'}</span><button data-dl="new" style="border:0;background:none;color:#D6003A;font-weight:700;font:inherit;min-height:44px">換一組</button></div>
      <div class="muted" style="font-size:.8em;margin-top:4px">${S.dlErr ? esc(S.dlErr) : '10 分鐘內有效；傳完這裡會自動變成「已綁定」'}</div></div>`;
  }
  J.LOAD.lineo = async () => {
    const D = window.JJJDL; S.dlErr = null; if (!D) return;
    try { let v = D.state(); if (!v || !v.code || (!v.bound && Date.now() - v.at > 9 * 60000)) v = await D.newCode(); else await D.check(); } catch (e) { S.dlErr = '綁定服務暫時連不上，請稍後再試'; }
  };
  setInterval(async () => { // 還沒綁定時每 4 秒問一次，綁好自動更新畫面
    const D = window.JJJDL, v = D && D.state();
    if (!D || !v || v.bound || !v.code || S.stack[S.stack.length - 1] !== 'lineo' || document.hidden) return;
    try { const n = await D.check(); if (n && n.bound) { render(); toast('LINE 綁定好了'); } } catch (e) { /* 下次再問 */ }
  }, 4000);
  V.lineo = () => {
    const st = lnGet(), h = (S.hh && S.hh.household) || {};
    const mem = mine() ? [[S.me.name, '你', 1]] : [[S.me.name, '你', 1]].concat((h.contacts || []).filter(c => !/就近/.test(c.r)).map(c => [c.n, String(c.r).replace(/（.*$/, ''), /第二聯絡人/.test(c.r) ? 1 : 0]));
    return `${J.hdr('揪居家｜五子登科')}${bar()}<div class="scroll">
      ${dlCard()}
      <div class="card" style="padding:2px 14px"><div class="mbr"><span><b>分頁圖文選單</b><small>「揪居家｜五子登科好康」兩個分頁、拼圖按鈕</small></span><span class="v">已上線</span></div>
        <div class="mbr"><span><b>歡迎訊息、12 則自動回覆</b><small>加好友就收到；按選單也會回覆</small></span></div>
        <div class="mbr"><span><b>揪居家小幫手</b><small>在 LINE 直接問常見問題</small></span></div></div>
      <div class="sec">${esc(hn())}：LINE 會通知你</div><div class="card" style="padding:2px 14px" data-lnlist="${mine() ? 'mine' : 'parents'}">${LN[mine() ? 'mine' : 'parents'].map(([k, t, live, d]) => `<div class="mbr"><span style="min-width:0"><b>${t}</b><span class="mbt${REAL[k] ? ' ok' : ''}">${REAL[k] ? '會傳到 LINE' : '示意'}</span><small>${d}</small></span>${sw(st[k] !== false, `data-lns="${k}" aria-label="${t}"`)}</div>`).join('')}</div>
      <div class="sec">${esc(hn())}的成員綁了沒</div><div class="card" style="padding:2px 14px">${mem.map(([n, r, ok]) => `<div class="mbr"><span>${esc(n)}｜${esc(r)}</span>${ok ? '<span class="v" style="color:#1E7A44;font-weight:700">已綁定</span>' : `<button class="v" data-lninv="${esc(n)}" style="border:0;background:none;font:inherit;color:#D6003A;font-weight:700;margin:0;padding:0;min-height:0">傳邀請</button>`}</div>`).join('')}</div>
      <p class="muted pad" style="font-size:.8em">Demo 只傳到你綁定的 LINE，每小時最多 10 則；家裡的資料不會上傳。開關只影響${esc(hn())}，切換家各自設定。</p></div>`;
  };

  // ---------- 個人資料（F_S04_4）：我自己＋我照顧的家（這頁可以同時列兩個家） ----------
  const AVM = { 'chen@example.com': 'chen', 'li@example.com': 'li', 'amb@example.com': 'sis' };
  V.prof = () => {
    const h = (S.hh && S.hh.household) || {}, P = J.homeInfo ? J.homeInfo('parents') : { name: '長輩家', img: 'home/tpl/A_3d.jpg' }, M = J.homeInfo ? J.homeInfo('mine') : { name: '我家', img: 'home/tpl/C_3d.jpg' };
    const kv = (a, b) => `<div class="mbr"><span>${a}</span><span class="v">${b}</span></div>`;
    return `${J.hdr('個人資料')}<div class="scroll">
      <div class="sec">我自己</div><div class="card" style="padding:10px 14px"><div style="display:flex;gap:12px;align-items:center;padding-bottom:8px;border-bottom:1px solid #F0ECE8"><img src="home/av/${AVM[S.me.email] || 'chen'}.png" alt="" style="width:52px;height:52px;border-radius:50%"><span><b style="font-size:1.12em">${esc(S.me.name)}</b><span class="muted" style="display:block;font-size:.87em">會員｜綁定門市：${esc(String(h.store || '').replace('Digital City ', ''))}</span></span></div>
        ${kv('手機', '09xx-xxx-xxx')}${kv('Email', esc(S.me.email))}${kv('生日', '[未填]')}${kv('居住地區', '高雄市三民區（示範）')}</div>
      <div class="sec">我照顧的家</div><div class="card" style="padding:2px 14px">
        <button class="mbhm" data-prfh="parents"><img src="${P.img}" alt="" style="box-shadow:0 0 0 2px #D6003A"><span style="flex:1"><span class="jhtag" style="background:#D6003A">長輩家</span> <b>${esc(P.name)}</b><span class="muted" style="display:block;font-size:.87em">長輩：${esc(elder())}｜到府地址、電話、格局</span></span><span class="chev">›</span></button>
        <button class="mbhm" data-prfh="mine"><img src="${M.img}" alt="" style="box-shadow:0 0 0 2px #0B7480"><span style="flex:1"><span class="jhtag" style="background:#0B7480">自己的家</span> <b>${esc(M.name)}</b><span class="muted" style="display:block;font-size:.87em">地址、格局</span></span><span class="chev">›</span></button></div>
      <p class="muted pad" style="font-size:.8em;line-height:1.6">長輩的地址與電話只給綁定門市與到府師傅使用；改了會通知同一個家的家人。</p></div>`;
  };

  // ---------- 電子發票（F_S04_5）：依目前的家；發票／手機條碼分頁（載具是個人的，不分家） ----------
  const INV = { parents: [['pk/p_nightlight.jpg', '揪夜安標準安裝包', '12/08｜高雄民族店', FEE.std, '未開獎', 'std'], ['pk/p_nightlight.jpg', '揪夜安月費（12 月）', '12/01｜自動扣款', FEE.night, '未開獎', 'mon'], ['ac', '客廳冷氣清洗保養', '11/20｜門市代約', FEE.acClean, '未中獎', 'care']],
    mine: [['ac', '冷氣清洗保養', '11/05｜門市代約', FEE.acClean, '未中獎', 'care']] };
  V.einv = () => {
    const t = S.invT || 'inv', k = mine() ? 'mine' : 'parents', L = INV[k], tot = L.reduce((a, x) => a + x[3], 0), part = c => L.filter(x => x[5] === c).reduce((a, x) => a + x[3], 0);
    const seg = `<div class="mbseg" role="tablist">${[['inv', '發票'], ['bc', '手機條碼']].map(([x, n]) => `<button role="tab" data-invt="${x}" aria-selected="${t === x}">${n}</button>`).join('')}</div>`;
    if (t === 'bc') {
      const W = [2, 1, 3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1, 2, 3, 1], G = [2, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 2, 1, 3, 2, 1, 2, 2, 1, 3, 2, 1, 2, 1, 2, 3, 1, 2, 2];
      return `${J.hdr('電子發票')}${bar()}${seg}<div class="scroll"><div class="card" style="margin-top:12px"><div class="muted" style="font-size:.85em">手機條碼載具是你個人的，不分家</div><div class="mbbc" data-invbc="1">${W.map((w, i) => `<i style="width:${w}px;margin-right:${G[i]}px"></i>`).join('')}</div><div style="text-align:center;font-size:16px;font-weight:700;letter-spacing:3px;margin-top:4px">/[你的條碼]</div></div>
        <p class="muted pad" style="font-size:.8em">結帳時出示給門市店員掃描，發票自動存進載具。</p></div>`;
    }
    return `${J.hdr('電子發票')}${bar()}${seg}<div class="scroll">
      <div style="display:flex;align-items:center;justify-content:space-between;margin:14px 16px 8px"><span class="muted" style="font-size:.87em">上一期</span><b style="font-size:1.12em">115 年 11–12 月</b><span style="font-size:.87em;color:#C9C3BF">下一期</span></div>
      <div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-end"><span><span class="muted" style="font-size:.87em">${esc(hn())}這期花費</span><b style="display:block;font-size:30px;line-height:1.2" data-invtot>${$n(tot)}</b></span><span class="muted" style="text-align:right;font-size:.87em">${L.length} 張發票<span style="display:block">1/25 開獎後自動對獎</span></span></div>
        ${k === 'parents' ? `<div class="mbbar"><span style="flex:${part('std')};background:#D6003A"></span><span style="flex:${Math.max(part('mon'), 150)};background:#F08AA5"></span><span style="flex:${part('care')};background:#F3C9D3"></span></div><div class="muted" style="display:flex;gap:12px;font-size:12px;margin-top:6px"><span>安裝 ${$n(part('std'))}</span><span>月費 ${$n(part('mon'))}</span><span>保養 ${$n(part('care'))}</span></div>` : ''}</div>
      <div class="card" style="padding:2px 14px" data-invlist="${k}">${L.map(([im, n, d, a, r]) => `<div class="mbinv"><img src="${im === 'ac' ? img('冷氣') : im}" alt=""><span style="flex:1;min-width:0"><b>${n}</b><span class="muted" style="display:block;font-size:12px">${d}</span></span><span style="text-align:right"><b>${$n(a)}</b><span class="muted" style="display:block;font-size:11px">${r}</span></span></div>`).join('')}</div>
      ${k === 'parents' ? `<div class="card"><div style="display:flex;align-items:center;gap:12px"><span style="display:flex"><img src="home/av/chen.png" alt="" style="width:32px;height:32px;border-radius:50%;border:2px solid #fff"><img src="home/av/boss.png" alt="" style="width:32px;height:32px;border-radius:50%;border:2px solid #fff;margin-left:-10px"></span><span style="flex:1"><b>兄弟姊妹分攤</b><span class="muted" style="display:block;font-size:12px">這期每人 ${$n(Math.round(tot / 2))}｜陳先生還沒確認</span></span><button data-invsh="1" style="background:#06C755;color:#fff;border:0;border-radius:16px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;margin:0;min-height:0">LINE 傳明細</button></div></div>` : ''}
      <p class="muted pad" style="font-size:.8em">只列${esc(hn())}的發票；${mine() ? '長輩家的發票切到「' + esc(J.homeInfo ? J.homeInfo('parents').name : '長輩家') + '」看' : '我家的發票切到「我家」看'}。揪夜安月費 ${$n(FEE.night)}、標準安裝包 ${$n(FEE.std)}、冷氣清洗 ${$n(FEE.acClean)} 為${FEE.note}。</p></div>`;
  };

  // ---------- 會員點數（F_S04_6；12/05 決定事項 2）：不另做點數制，沿用全國電子會員點數；揪居家只在完成居家評估、完成安裝加碼送點 ----------
  V.mpts = () => {
    const R = (S.ref && S.ref.rules) || { bonus_assess: 50, bonus_install: 100 }, H = S.hh || {};
    const ass = !!H.assessment, ins = /完成|已完工/.test(String((H.install || {}).status || '')) || !!(H.acceptance && (H.acceptance.done || H.acceptance.at || H.acceptance.ok));
    const E = [['home/tpl/A_3d.jpg', '完成居家評估', '先評估｜第一次完成時送', R.bonus_assess, ass, '<button data-go="m2">去評估</button>'], ['pk/p_nightlight.jpg', '完成安裝', '再改善｜長輩驗收完成時送', R.bonus_install, ins, '<button data-go="m2">看進度</button>']];
    const P = S.ptsd;
    return `${J.hdr('會員點數')}<div class="scroll">
      <div class="mbpt" data-mptop="1"><span style="font-size:13px">會員點數</span><b style="display:block;font-size:22px;line-height:1.4">揪居家沿用全國電子會員點數</b><div style="margin-top:8px;font-size:13px;line-height:1.6">1 點折抵 1 元；交易點數自發送日起 1 年內有效。揪居家不另做點數，只在下面兩件事加碼送點。</div></div>
      <div class="sec">揪居家加碼送點</div><div class="card" style="padding:2px 14px" data-mpbonus="1">${E.map(([im, n, s, p, ok, bt]) => `<div class="mbe"><img src="${im}" alt=""><span style="flex:1;min-width:0"><b>${n}</b><span class="muted" style="display:block;font-size:12px">${s}</span></span><span class="r"><b>+${p} 點</b>${ok ? '<span>已加碼</span>' : bt}</span></div>`).join('')}</div>
      <p class="muted pad" style="font-size:.8em;margin-top:-4px">加碼點數為示範值，總部可在企業管理端「推薦碼」改。</p>
      <div class="sec">點數紀錄</div>${!P ? '<div class="card muted">載入中…</div>' : `<div class="glist">${P.items.map(x => `<div class="gi" style="cursor:default"><span><b>${esc(x.reason)}</b><span class="muted" style="display:block;font-size:.85em">${esc(x.title || '')}｜${esc(String(x.created_at).slice(0, 10))}</span></span><span><b>+${x.points}</b> <span class="tag ${x.status === '已入帳' ? 'ok' : ''}">${esc(x.status)}</span></span></div>`).join('') || '<div class="gi muted" style="cursor:default">還沒有點數紀錄</div>'}</div>`}</div>`;
  };
  J.LOAD.mpts = async () => { try { S.ref = await api('/ref/me'); } catch (e) { } try { S.ptsd = await api('/points'); } catch (e) { } };

  // ---------- 事件 ----------
  const view = document.getElementById('view');
  view.addEventListener('click', e => {
    const o = e.target.closest('[data-mnoff]'); if (o) { e.preventDefault(); toast('示範：正式版開啟品牌官網的說明書 PDF'); return; }
    const t = e.target.closest('[data-mnd],[data-mnq],[data-mnscan],[data-mnc],[data-mnask],[data-mnbig],[data-mnsend],[data-lns],[data-lnqr],[data-dl],[data-lninv],[data-prfh],[data-invt],[data-invsh]'); if (!t || t.disabled) return;
    const d = t.dataset; e.stopPropagation();
    if (d.mnd) { const id = +d.mnd; S.manSel = S.manSel && S.manSel.id === id ? null : { home: S.home, id }; return render(); }
    if (d.mnq) { S.manCh = null; S.manQ = null; return J.go('mand'); }
    if (d.mnscan) return toast('示範：用相機掃家電上的型號貼紙，自動帶入型號');
    if (d.mnc) { S.manCh = d.mnc; S.manQ = null; return render(); }
    if (d.mnask) { const v = ((document.getElementById('mnAsk') || {}).value || '').trim(); if (!v) return toast('請輸入想問的事'); S.manQ = v; return render(); }
    if (d.mnbig) { S.manBig = !S.manBig; return render(); }
    if (d.mnsend) return toast(mine() ? '示範：用 LINE 傳大字圖卡給家人' : '示範：用 LINE 傳大字圖卡給' + elder());
    if (d.dl) { const D = window.JJJDL; if (!D) return;
      if (d.dl === 'new') { S.dlErr = null; return D.newCode().then(render).catch(() => { S.dlErr = '綁定服務暫時連不上，請稍後再試'; render(); }); }
      if (d.dl === 'test') return D.push('test').then((r) => toast(r && r.sent ? '已傳一則測試訊息到 LINE' : (r && r.reason) || '這次沒有傳出去')).catch((er) => toast(er.message));
      if (d.dl === 'unbind') return D.unbind().then(() => { render(); toast('已解除綁定'); });
    }
    if (d.lns) { const st = lnGet(); st[d.lns] = !(st[d.lns] !== false); if (window.JJJDL && REAL[d.lns]) { window.JJJDL.setOff(REAL[d.lns], !st[d.lns]); if (d.lns === 'night') window.JJJDL.setOff('noreply', !st[d.lns]); } try { localStorage.setItem(lnKey(), JSON.stringify(st)); } catch (er) { } render(); return toast((st[d.lns] ? '已開啟' : '已關閉') + '「' + t.getAttribute('aria-label') + '」通知｜' + hn()); }
    if (d.lnqr) { S.lnQr = !S.lnQr; return render(); }
    if (d.lninv) return toast('示範：用 LINE 傳邀請給' + d.lninv);
    if (d.prfh) { S.stack = ['home', 'm2']; if (J.homePick) J.homePick(d.prfh); else { S.home = d.prfh; render(); } return; }
    if (d.invt) { S.invT = d.invt; return render(); }
    if (d.invsh) return toast('示範：用 LINE 傳這期明細給兄弟姊妹');
  }, true);
  view.addEventListener('change', e => {
    const t = e.target.closest && e.target.closest('[data-mnf]'); if (!t) return;
    const f = S.manF || (S.manF = {}); f[t.dataset.mnf] = t.value;
    if (t.dataset.mnf === 'cat') f.md = CAT[t.value][0];
    S.manSel = null; render();
  });
})();
