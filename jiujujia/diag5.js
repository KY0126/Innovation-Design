// 揪居家｜診斷結果頁定稿（12/05 F_S05_1～8，使用者「照這樣改」）
// 標題下方：家列（JJJ.homeBar）＋步驟列；四個分頁「結論｜風險｜設備｜尺寸」各一屏；底部固定「先存起來」「送門市店員報價」。
// 完整方案頁（b3full）、之後還可以加頁（b3more，勾「加入詢問」送門市時一起帶上）。
// 先存起來＝未送出，只有家人看得到；送門市店員報價＝已送出，門市店員電腦版才看得到（store6.js、diag-adv.js）。
// 舊結果頁的同心圓、下一步說明卡拿掉；「順便看看家電」移到之後還可以加頁的家電卡；「分析成果要存在哪裡」併進先存起來面板。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render } = J;
  if (J.NO_NAV) J.NO_NAV.push('b3full', 'b3more'); // 底部固定按鈕，不放主選單
  const FSTEP = ['AR 量測', '五題', '結果', '預約', '完成'];
  const LCOL = { r: '#D93025', y: '#F2A900', g: '#2FA36B' };
  const PIMG = n => /夜燈/.test(n) ? 'pk/p_nightlight.jpg' : /門窗/.test(n) ? 'pk/p_doorsensor.jpg' : /作息|插座/.test(n) ? 'pk/p_gateway.jpg' : /燈條/.test(n) ? 'pk/p_lightstrip.jpg' : 'pk/p_nightlight.jpg';
  const aimg = n => (window.JJJAPPL && window.JJJAPPL.img ? window.JJJAPPL.img(n) : '');
  const ASK = [['morning', '早上', '晨起平安確認', '早上該起床卻沒動靜，LINE 通知家人。', 'WiZ 動作感應器 1', 'pk/p_doorsensor.jpg'],
    ['power', '用電', '用電異常提醒', '電器長時間沒關或用電突然變多時提醒。', '智慧插座 3、溫度感測 1', 'pk/p_gateway.jpg'],
    ['appl', '家電', '家電保養、換新', '不在組合包內，需要時單次預約。下面是這次順便看到的：', '依家電檔案判斷', '']];
  const asks = () => S.b3Ask || (S.b3Ask = {});
  const askN = () => Object.keys(asks()).filter(k => asks()[k]).length;
  const EN = () => esc((S.ctx && S.ctx.elder) || (S.hh && S.hh.household && S.hh.household.elder_name) || '長輩');
  const hn = () => (J.homeName ? J.homeName() : '長輩家');
  const arN = m => ['corridor_cm', 'threshold_cm', 'bed_bath_m', 'outlets'].filter(k => m && m[k] != null).length;

  if (!document.getElementById('d5Css')) {
    const s = document.createElement('style'); s.id = 'd5Css'; s.textContent = `
.d5st{background:var(--card);padding:6px 10px 4px}.d5st .stpr{margin:0}
.d5tb{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));background:var(--card);border-top:1px solid #EEE9E5;border-bottom:1px solid #E6E1DD}
.d5tb button{border:0;background:none;font:inherit;font-size:15px;color:#77716D;padding:12px 0 11px;margin:0;min-height:0;text-align:center;cursor:pointer}
.d5tb button[aria-selected=true]{font-weight:700;color:#2B2B29;box-shadow:inset 0 -3px 0 #D6003A}
.d5rc{background:#fff;margin:12px;border-radius:16px;padding:14px 16px}
.d5rc .t{display:flex;justify-content:space-between;gap:10px}.d5rc small{font-size:12px;color:#77716D}.d5rc .n{display:block;font-size:23px;font-weight:700;margin-top:2px}
.d5dots{display:flex;gap:10px;font-size:13px;margin-top:4px}.d5dots span{display:flex;align-items:center;gap:4px}
.d5d{width:10px;height:10px;border-radius:50%;display:inline-block;flex:none}
.d5full{display:flex;flex-direction:column;align-items:center;gap:3px;flex:none;align-self:center;border:0;background:none;font:inherit;padding:0;margin:0 4px 0 0;min-height:0;cursor:pointer}
.d5full img{width:46px;height:46px;border-radius:12px;object-fit:cover;border:1.5px solid #D6003A}.d5full span{font-size:11px;color:#D6003A;font-weight:700}
.d5why{font-size:14px;color:#555;margin-top:8px;line-height:1.6}
.d5h{display:flex;justify-content:space-between;align-items:baseline;padding:14px 16px 8px}.d5h b{font-size:14px;color:#77716D}.d5h small{font-size:12px;color:#77716D}
.d5h button{border:0;background:none;font:inherit;font-size:12px;color:#77716D;padding:0;margin:0;min-height:0}
.d5l{background:#fff;border-radius:14px;margin:0 20px 12px;padding:2px 14px}
.d5r{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #F0ECE8}.d5r:last-child{border-bottom:0}
.d5r .l{display:flex;gap:10px;align-items:center;min-width:0}.d5r small{display:block;font-size:12px;color:#77716D}.d5r .a{color:#D6003A;font-size:13px;font-weight:700;flex:none;text-align:right}
.d5r img{width:44px;height:44px;border-radius:10px;object-fit:cover;flex:none;background:#F4F2F0}
.d5more{display:flex;align-items:center;gap:10px;width:calc(100% - 40px);margin:0 20px 12px;background:#FFF4F6;border:0;border-radius:14px;padding:12px 14px;font:inherit;color:inherit;text-align:left;cursor:pointer}
.d5more .im{display:flex;flex:none}.d5more .im img{width:34px;height:34px;border-radius:9px;object-fit:cover;border:2px solid #fff;margin-left:-10px;background:#fff}.d5more .im img:first-child{margin-left:0}
.d5more small{display:block;font-size:12px;color:#77716D;margin-top:2px}.d5more .go{color:#D6003A;font-weight:700;font-size:13px;flex:none}
.d5vw{background:#fff;border-radius:14px;margin:0 20px 12px;padding:12px 14px}
.d5seg{display:flex;background:#F1EEEB;border-radius:14px;padding:2px;font-size:12px}.d5seg button{border:0;background:none;font:inherit;font-size:12px;padding:3px 10px;border-radius:12px;color:#77716D;margin:0;min-height:0}
.d5seg button[aria-pressed=true]{background:#fff;font-weight:700;color:#2B2B29}
.d5th{display:block;width:100%;border:0;padding:0;margin:8px 0 0;background:none;cursor:zoom-in}.d5th img{width:100%;height:150px;object-fit:cover;border-radius:10px;display:block}
.d5bar{background:#fff;box-shadow:0 -2px 10px rgba(0,0,0,.08);padding:10px 18px 14px;flex:none}
.d5bar p{font-size:12px;color:#77716D;text-align:center;margin:0 0 8px}.d5bar .b{display:flex;gap:8px}
.d5bar button{flex:1;border-radius:12px;padding:11px 0;font:inherit;font-weight:700;font-size:15px;text-align:center;margin:0;min-height:0;cursor:pointer}
.d5bar .o{border:1.5px solid #2B2B29;color:#2B2B29;background:#fff}.d5bar .p{flex:1.4;background:#D6003A;color:#fff;border:0}
.d5bg{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:45;display:flex;align-items:flex-end}
.d5sh{background:#fff;border-radius:22px 22px 0 0;width:100%;padding:10px 18px 20px;box-sizing:border-box}
.d5sh .g{width:40px;height:4px;border-radius:2px;background:#DDD8D4;margin:0 auto 14px}.d5sh h3{font-size:19px;margin:0}
.d5sh .tp{display:flex;gap:12px;align-items:center}.d5sh .tp img{width:52px;height:52px;border-radius:12px;object-fit:cover;flex:none}
.d5sh p{font-size:14px;color:#555;line-height:1.6;margin:10px 0 0}
.d5sh .kv{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F0ECE8;font-size:14px}.d5sh .kv:last-of-type{border-bottom:0}
.d5sh .bt{display:flex;gap:8px;margin-top:16px}.d5sh .bt button{flex:1;border-radius:12px;padding:11px 0;font:inherit;font-weight:700;text-align:center;margin:0;min-height:0}
.d5sh .ln{border:1.5px solid #06C755;color:#06C755;background:#fff}.d5sh .ok{background:#2B2B29;color:#fff;border:0}.d5sh .p{background:#D6003A;color:#fff;border:0;flex:2.2;white-space:nowrap;font-size:14px}.d5sh .o{border:1.5px solid #2B2B29;color:#2B2B29;background:#fff}
.d5big{position:absolute;inset:0;background:rgba(0,0,0,.6);z-index:45;display:flex;flex-direction:column;justify-content:center;padding:12px}
.d5big .card{margin:0}.d5big .x{align-self:flex-end;border:0;background:#fff;border-radius:16px;padding:6px 14px;font:inherit;font-weight:700;margin:0 0 8px;min-height:0}
.d5hero{width:100%;height:210px;object-fit:cover;display:block}
.d5how{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px solid #F0ECE8}.d5how:last-child{border-bottom:0}
.d5how i{flex:none;width:28px;height:28px;box-sizing:border-box;border-radius:50%;border:2px solid #D6003A;color:#D6003A;font-style:normal;font-weight:700;display:grid;place-items:center;line-height:1}
.d5how small{display:block;font-size:13px;color:#77716D}
.d5ak{background:#fff;border-radius:14px;margin:0 20px 12px;padding:14px}
.d5ak .hd{display:flex;gap:12px;align-items:flex-start}.d5ak .hd>img{width:64px;height:64px;border-radius:12px;object-fit:cover;flex:none;background:#F4F2F0}
.d5ak .k{font-size:12px;color:#77716D}.d5ak p{font-size:14px;color:#555;margin:4px 0 0;line-height:1.5}.d5ak .sp{font-size:12px;color:#77716D;margin-top:4px}
.d5ak .dv{display:flex;gap:10px;align-items:center;font-size:13px;margin-top:8px}.d5ak .dv img{width:36px;height:36px;border-radius:8px;object-fit:cover;flex:none;background:#F4F2F0}
.d5ak .ab{display:block;margin:12px 0 0 auto;border:1.5px solid #D6003A;color:#D6003A;background:#fff;border-radius:18px;padding:6px 14px;font:inherit;font-size:13px;font-weight:700;min-height:0}
.d5ak .ab[aria-pressed=true]{background:#D6003A;color:#fff}
body:has(.d5bar) #jgOpen{bottom:150px!important;top:auto}body:has(.d5bg) #jgOpen,body:has(.d5big) #jgOpen,body:has(.d5bg) #webDemo,body:has(.d5big) #webDemo{display:none!important}body:has(.d5bar) #webDemo{bottom:150px!important;top:auto}`;
    document.head.appendChild(s);
  }

  // ---------- 共用：家列＋步驟列、底部按鈕、面板 ----------
  const head = t => `${J.hdr(t, { aplus: true })}${J.homeBar ? J.homeBar() : ''}<div class="d5st">${J.stepper(FSTEP, 2)}</div>`;
  const bar = (back) => `<div class="d5bar" data-d5bar="1"><p>送出才會交給門市店員；${back ? '勾選的項目會跟揪夜安一起詢問' : '先存起來只有你和家人看得到'}</p><div class="b">${back ? '<button class="o" data-d5="back">回到結果</button>' : `<button class="o" data-a="${S.home === 'mine' ? 'saveMine' : 'save'}">先存起來</button>`}<button class="p" data-d5="send">送門市店員報價</button></div></div>`;
  function sheet(as) {
    if (S.b3Sheet === 'save') {
      const sent = S.b3Diag && S.b3Diag.status === '已送出';
      return `<div class="d5bg" data-d5="bg" role="dialog" aria-modal="true" aria-label="已存起來"><div class="d5sh" data-d5sheet="save"><div class="g"></div>
        <div class="tp"><img src="${(J.homeInfo && J.homeInfo().img) || 'home/tpl/A_3d.jpg'}" alt=""><span><h3>已存到「${esc(hn())}」</h3><span class="muted" style="font-size:.88em">${sent ? '先前已送給門市店員報價' : '門市店員看不到，想好了再送出'}</span></span></div>
        <p>之後在「${esc(hn())}」首頁的「居家評估紀錄」找得到。原始影像分析完已清除；存下的成果與截圖保存六個月。</p>
        <div class="bt"><button class="ln" data-d5="share">傳給家人一起看</button><button class="ok" data-d5="bg">好</button></div></div></div>`;
    }
    if (S.b3Sheet === 'send') {
      const r = as.rec;
      return `<div class="d5bg" data-d5="bg" role="dialog" aria-modal="true" aria-label="送門市店員報價"><div class="d5sh" data-d5sheet="send"><div class="g"></div><h3>要送給門市店員報價嗎？</h3>
        <p style="margin-bottom:6px">送出後，門市店員會看到下面這些，到店不用再講一次：</p>
        <div class="kv"><span>診斷結果</span><b>${esc(r.scene)}｜${esc(r.n)}</b></div><div class="kv"><span>AR 量到的尺寸</span><b data-d5arn>${arN(as.measures)} 筆</b></div><div class="kv"><span>加入詢問的項目</span><b data-d5askn>${askN()} 項</b></div>
        <div class="bt"><button class="p" data-d5="sendGo">送出，下一步選門市與時間</button><button class="o" data-d5="bg">再想想</button></div></div></div>`;
    }
    if (S.b3Big) return `<div class="d5big" role="dialog" aria-modal="true" aria-label="裝好之後的樣子"><button class="x" data-d5="big0">關閉</button>${S.b3View === 'hall' && window.cmpHall ? window.cmpHall('b3h') : J.cmpPlan('b3', { L: as.lights, pins: J.DPINS(as.rec.id === 'morning' ? { morning: 1 } : { night: 1 }, (as.measures || {}).threshold_cm), path: as.rec.path })}</div>`;
    return '';
  }
  const moreCard = () => `<button class="d5more" data-go="b3more"><span class="im"><img src="pk/p_doorsensor.jpg" alt=""><img src="pk/p_gateway.jpg" alt=""><img src="${aimg('冰箱')}" alt=""></span><span style="flex:1"><b>揪夜安之後還可以加 3 項</b><small>${askN() ? '已加入詢問 ' + askN() + ' 項｜' : ''}晨起平安確認、用電異常提醒、家電保養換新</small></span><span class="go">看看 ›</span></button>`;
  const devRows = r => `<div class="d5l" data-d5dev="1">${r.items.map(([a, b]) => `<div class="d5r"><span class="l"><img src="${PIMG(b)}" alt=""><span><small>${esc(a)}</small><b>${esc(b)}</b></span></span></div>`).join('')}<div style="padding:8px 0 12px"><span class="tag ok">預設不含鏡頭</span></div></div>`;

  // ---------- 結果頁 ----------
  const ACT = { 走道: '走道夜燈', 浴室: '門檻提示燈條', 臥室: '床邊感應燈' };
  V.b3 = () => {
    const as = S.hh && S.hh.assessment; if (!as) return V.b1();
    const r = as.rec, m = as.measures || {}, L = as.lights || [], tab = S.b3T || 'sum';
    const red = L.filter(x => x[1] === 'r').length, yel = L.filter(x => x[1] === 'y').length;
    const tabs = `<div class="d5tb" role="tablist">${[['sum', '結論'], ['risk', '風險'], ['dev', '設備'], ['size', '尺寸']].map(([k, n]) => `<button role="tab" data-b3t="${k}" aria-selected="${tab === k}">${n}</button>`).join('')}</div>`;
    let body = '';
    if (tab === 'sum') {
      const top = L.filter(x => x[1] === 'r').concat(L.filter(x => x[1] === 'y')).slice(0, 3);
      const v = S.b3View || 'plan';
      body = `<div class="d5rc" data-d5rec="1"><div class="t"><span><small>${as.filled_by === 'self' ? '為您推薦' : '為' + EN() + '推薦'}｜${esc(r.scene)}</small><span class="n">${esc(r.n)}</span><span class="d5dots"><span><i class="d5d" style="background:${LCOL.r}"></i>紅 ${red}</span><span><i class="d5d" style="background:${LCOL.y}"></i>黃 ${yel}</span></span></span>
          <button class="d5full" data-go="b3full" aria-label="看揪夜安完整方案"><img src="pk/p_nightlight.jpg" alt=""><span>完整方案</span></button></div>
          <div class="d5why">${esc(r.why)}</div></div>
        ${top.length ? `<div class="d5h"><b>先處理這 ${top.length} 件事</b><button data-b3t="risk">看「風險」分頁</button></div><div class="d5l">${top.map(([n, c, t]) => `<div class="d5r"><span class="l"><i class="d5d" style="background:${LCOL[c]}"></i><span><b>${esc(n === '浴室' ? '浴室門口' : n)}</b><small>${esc(String(t).split('，')[0])}</small></span></span><span class="a">${esc(ACT[n] || '感應小夜燈')}</span></div>`).join('')}</div>` : ''}
        ${moreCard()}
        <div class="d5vw"><div style="display:flex;justify-content:space-between;align-items:center"><b>裝好之後的樣子</b><span class="d5seg" role="group" aria-label="3D 俯視或實景"><button data-b3v="plan" aria-pressed="${v === 'plan'}">3D 俯視</button><button data-b3v="hall" aria-pressed="${v === 'hall'}">實景</button></span></div>
          <button class="d5th" data-d5="big" aria-label="點圖放大"><img src="${v === 'hall' ? 'ar/ar_plain.jpg' : 'home/tpl/A_plan.jpg'}" alt="${v === 'hall' ? '走道實景' : '3D 俯視安裝前後'}"></button><div class="muted" style="font-size:12px;margin-top:6px">點圖放大，可左右拖比對</div></div>`;
    } else if (tab === 'risk') {
      body = `<div class="d5h"><b>哪裡危險</b><small>${L.length} 個空間</small></div>${J.lightsCard(L)}`;
    } else if (tab === 'dev') {
      body = `<div class="d5h"><b>建議裝這些設備</b><small>門市報價時可再調整</small></div>${devRows(r)}
        <div class="d5h"><b>之後可以加</b></div>${moreCard()}
        <div class="d5l"><div class="d5r"><span><b>想比較其他做法？</b><small>選改善方式（四類做法）</small></span><button class="a" data-go="optA" style="border:0;background:none;font:inherit;font-weight:700;color:#D6003A;padding:0;margin:0;min-height:0">去比較</button></div></div>`;
    } else {
      // S111（12/18）：每個數字下面標「怎麼量的｜誰｜哪天」；沒量的用公版推估（灰字），資料讀 home_dims（dims.js）
      const DM = J.DIMS, R = DM ? DM.rows(m, S.measSrc, { rerender: () => render(), defSrc: 'ar' }) : [], miss = R.filter(r => r.est).length;
      body = `<div class="d5h"><b>量到的尺寸</b><small>${esc(String(as.created_at || '').slice(0, 10).replace(/-/g, '/'))} 評估</small></div>
        <div class="d5l" data-d5size="1">${R.length ? R.map(r => `<div class="d5r dimrow" data-dimk="${r.k}"><span>${r.l}</span><span style="display:flex;flex-direction:column;align-items:flex-end;gap:2px"><b${r.est ? ' style="color:#6B6262"' : ''}>${esc(r.shown)} ${r.u}</b>${r.tag}</span></div>`).join('') : '<div class="d5r"><span class="muted">這次沒有 AR 量測，可以重新量測</span></div>'}</div>
        ${miss ? `<div class="pad dimnote" style="padding-top:8px"><div style="background:#F6F3F1;border-radius:12px;padding:8px 12px;font-size:.9em;line-height:1.6;color:#4A4242">灰字是照公版先估的，燈號和夜燈數量先照這個算；量了更準。</div></div>` : ''}
        <p class="muted pad" style="font-size:.85em">送門市店員報價時一起帶給門市店員；到府時師傅會再覆核。</p>
        <div class="pad">${miss ? `<button class="btn" data-d5="ar">去量還沒量的 ${miss} 項</button>` : ''}<button class="btn ghost" data-d5="ar">重新量測</button><button class="btn ghost" data-a="redo">重做一次評估</button></div>`;
    }
    return `${head('診斷結果')}${tabs}<div class="scroll" style="padding-top:0">${body}<div style="height:12px"></div></div>${bar()}${sheet(as)}`;
  };

  // ---------- 完整方案（F_S05_5） ----------
  V.b3full = () => {
    const as = S.hh && S.hh.assessment; if (!as) return V.b1(); const r = as.rec;
    return `${J.hdr('揪夜安方案')}${J.homeBar ? J.homeBar() : ''}<div class="scroll" style="padding-top:0"><img class="d5hero" src="pk/p_nightlight.jpg" alt="揪夜安感應小夜燈">
      <div class="d5rc" style="margin-top:12px"><small>揪夜安｜試點方案</small><span class="n">${esc(r.n)}</span><div class="d5why">長輩半夜從臥室走到浴室，一路有燈；沒回到床上，家人會收到通知。</div></div>
      <div class="d5h"><b>怎麼運作</b></div><div class="d5l" data-d5how="1">${[['起身就亮', '床邊感應燈先亮，走道夜燈接著亮'], ['沒回床就通知', '超過設定時間沒回到臥室，LINE 通知家人'], ['每週一份報告', '夜間起身次數變多時提醒你留意']].map(([a, b], i) => `<div class="d5how"><i>${i + 1}</i><span><b>${a}</b><small>${b}</small></span></div>`).join('')}</div>
      <div class="d5h"><b>包含設備</b><small>依你家量到的尺寸</small></div>${devRows(r)}
      <div class="d5h"><b>費用與保固</b></div><div class="d5l" data-d5fee="1"><div class="d5r"><span>組合包</span><b>$3,399 起<small style="display:inline;font-weight:400">（一次付清，不收月費）</small></b></div><div class="d5r"><span>設備與安裝</span><b style="font-size:.92em">照組合包一次付，門市店員報價</b></div><div class="d5r"><span>設備保固</span><b>5 年</b></div><div class="d5r"><span>施工保固</span><b>完工起 1 年</b></div></div><div style="height:12px"></div></div>${bar()}${sheet(as)}`;
  };

  // ---------- 之後還可以加（F_S05_6） ----------
  V.b3more = () => {
    const as = S.hh && S.hh.assessment; if (!as) return V.b1();
    const dv = ((S.hh && S.hh.devices) || []).filter(d => d.home === (S.home === 'mine' ? 'mine' : 'parents') && d.warn && d.source === '購買紀錄');
    return `${J.hdr('之後可以加')}${J.homeBar ? J.homeBar() : ''}<div class="scroll" style="padding-top:0"><p class="pad" style="font-size:.92em;color:#555;line-height:1.6">先把晚上顧好，之後想加再加。勾「加入詢問」的項目，送門市店員報價時會一起問；不會自動加錢。</p>
      ${ASK.map(([k, t, n, d, sp, im]) => `<div class="d5ak" data-d5ak="${k}"><div class="k">${t}</div><div class="hd"><img src="${im || aimg('冰箱')}" alt=""><span style="flex:1"><b>${n}</b><p>${d}</p>${k === 'appl' ? '' : `<div class="sp">${sp}</div>`}</span></div>
        ${k === 'appl' ? `${dv.length ? dv.map(x => `<div class="dv"><img src="${aimg(x.name)}" alt=""><span>${esc(x.name)}：${esc(x.status)}${x.years ? '（使用 ' + x.years + ' 年）' : ''}</span></div>`).join('') : '<div class="sp">這次沒看到需要處理的家電</div>'}<div class="sp">${sp}</div>` : ''}
        <button class="ab" data-b3ask="${k}" aria-pressed="${!!asks()[k]}">${asks()[k] ? '已加入詢問' : '加入詢問'}</button></div>`).join('')}
      <div style="height:12px"></div></div>${bar(true)}${sheet(as)}`;
  };

  // ---------- 事件 ----------
  async function loadDiag() { try { S.b3Diag = (await api('/diag/me')).data; } catch (e) { S.b3Diag = null; } }
  J.LOAD.b3 = loadDiag;
  J.b3Save = async home => {
    try { const d = await api('/diag/save', { method: 'POST', body: { home } }); S.b3Diag = d.data; } catch (e) { toast(e.message); return; }
    if (S.home !== home && J.homePick) { S.home = home; }
    S.b3Sheet = 'save'; render();
  };
  const view = document.getElementById('view');
  view.addEventListener('click', async e => {
    const t = e.target.closest('[data-b3t],[data-b3v],[data-b3ask],[data-d5]'); if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.d5 === 'bg' && t.classList.contains('d5bg') && e.target !== t) return;
    e.stopPropagation();
    if (d.b3t) { S.b3T = d.b3t; return render(); }
    if (d.b3v) { S.b3View = d.b3v; return render(); }
    if (d.b3ask) { asks()[d.b3ask] = !asks()[d.b3ask]; render(); return toast(asks()[d.b3ask] ? '已加入詢問，送門市店員報價時一起問' : '已取消加入詢問'); }
    const a = d.d5;
    if (a === 'bg') { S.b3Sheet = null; return render(); }
    if (a === 'big') { S.b3Big = true; return render(); }
    if (a === 'big0') { S.b3Big = false; return render(); }
    if (a === 'back') { S.stack.pop(); if (S.stack[S.stack.length - 1] !== 'b3') S.stack.push('b3'); return render(); }
    if (a === 'send') { S.b3Big = false; S.b3Sheet = 'send'; return render(); }
    if (a === 'share') { S.b3Sheet = null; return J.go('share'); }
    if (a === 'ar') { const as = S.hh && S.hh.assessment; S.armode = 'ar'; S.arT = 0; S.meas = as ? { ...(as.measures || {}) } : {}; S.ans = as ? { ...(as.answers || {}) } : {}; S.qi = 0; S.d0 = Date.now(); return J.go('ar'); }
    if (a === 'sendGo') {
      const as = S.hh && S.hh.assessment; if (!as) return; t.disabled = true;
      try {
        const r = await api('/diag/send', { method: 'POST', body: { title: as.rec.scene + '｜' + as.rec.n, ar_n: arN(as.measures), asks: Object.keys(asks()).filter(k => asks()[k]) } });
        S.b3Diag = r.data; S.b3Sheet = null; toast('已送給門市店員；接著選門市與時間'); J.go('b4');
      } catch (er) { t.disabled = false; toast(er.message); }
    }
  }, true);
  // ---------- 居家評估紀錄（12/05 決定事項 6）：每個家的首頁一張卡，依目前的家列日期、診斷名稱、狀態 ----------
  function recCard() {
    const as = S.hh && S.hh.assessment, D = S.b3Diag, k = S.home === 'mine' ? 'mine' : 'parents';
    const own = as && (D ? (D.home || 'parents') === k : k === 'parents');
    const st = !own ? '' : D && D.status === '已送出' ? '已送出' : !D && S.booked ? '已送出' : '未送出';
    const row = own ? `<div class="d5r"><span class="l"><span><b>${esc(as.rec.scene)}｜${esc(as.rec.n)}</b><small>${esc(String((D && D.saved_at) || as.created_at || '').slice(0, 10).replace(/-/g, '/'))}｜<span class="tag ${st === '已送出' ? 'ok' : ''}" style="font-size:11px" data-d5recst>${st}</span></small></span></span>
        <span style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;flex:none"><button class="a" data-d5r="view" style="border:0;background:none;font:inherit;font-weight:700;color:#D6003A;padding:0;margin:0;min-height:0">看結果</button>${st === '未送出' ? '<button data-d5r="send" style="border:1.5px solid #D6003A;color:#D6003A;background:#fff;border-radius:16px;padding:4px 10px;font:inherit;font-size:12px;font-weight:700;margin:0;min-height:0">送門市店員報價</button>' : ''}</span></div>`
      : '<div class="d5r"><span class="muted" style="font-size:.9em">還沒有居家評估紀錄；做完評估按「先存起來」就會出現在這裡</span></div>';
    return `<section class="d5l" data-d5reccard="${k}" style="padding:10px 14px 4px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>居家評估紀錄</b><small class="muted" style="font-size:12px">${esc(hn())}</small></div>${row}</section>`;
  }
  J.recCard = recCard;
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, el) => {
    if (v !== 'm2' || !S.hh || !S.me || S.me.role !== 'family') return;
    if (S.b3DiagU !== S.me.id) { S.b3DiagU = S.me.id; S.b3Diag = undefined; loadDiag().then(() => { if (S.stack[S.stack.length - 1] === 'm2') render(); }); return; }
    const sc = el.querySelector('.scroll'); if (!sc || sc.querySelector('[data-d5reccard]')) return;
    const at = sc.querySelector('[data-minetop]') || sc.querySelector('.h2l') || sc.querySelector('[data-homebar]');
    if (at) at.insertAdjacentHTML('afterend', recCard()); else sc.insertAdjacentHTML('afterbegin', recCard());
  });
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-d5r]'); if (!t) return; e.stopPropagation();
    if (t.dataset.d5r === 'send') S.b3Sheet = 'send';
    J.go('b3');
  }, true);

  // 離開結果頁就收起面板與放大圖
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(v => { if (!/^b3/.test(v)) { S.b3Sheet = null; S.b3Big = false; } });
})();
