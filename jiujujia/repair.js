// 揪居家｜全國修繕工坊接入（示範版）
// ① 工作包帶入修繕工坊預約 ② 師傅卡標示修繕工坊 ③ 雷達打卡上班 ④ 長輩給 4 碼打卡碼 ⑤ 師傅輸入才開工
// ⑥ LINE 通知家人（示意） ⑦ 完工報告主動顯示師傅施工紀錄 ⑧ 家電檔案顯示保固到期、接揪夜安安心會員（擴展期）
// 進門與完工時間只在背景記錄（給門市與總部看工時），不顯示給家人與師傅。資料存在瀏覽器（示範）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, hdr } = J;
  // 導覽規則（全 App 一致）：
  //  一般頁（預約修繕、師傅即時位置、到府紀錄、完工報告）：上方「‹ 返回｜標題｜大字」＋下方 App 主選單
  //  全螢幕任務頁（長輩打卡碼、LINE 通知示意）：只有上方列，不放主選單、不放揪問 AI，畫面只做一件事
  //  師傅：工單清單有下方工作選單；進到單一工單（打卡、施工）只留上方「‹ 返回｜標題」
  ['rwc', 'rwl'].forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  ['trk', 'trd'].forEach(v => { const i = J.NO_NAV ? J.NO_NAV.indexOf(v) : -1; if (i >= 0) J.NO_NAV.splice(i, 1); });
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE) ['rwb', 'rwc', 'rwl'].forEach(v => { if (!AI.HIDE.includes(v)) AI.HIDE.push(v); }); };
  aiHide(); window.addEventListener('DOMContentLoaded', aiHide); window.addEventListener('load', aiHide);
  const KEY = 'jjj_rw';
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const sv = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  const kOf = o => (o && o.code) || 'demo';
  const get = k => ld()[k] || {};
  const put = (k, patch) => { const d = ld(); d[k] = Object.assign({}, d[k] || {}, patch); sv(d); return d[k]; };
  const hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const md = t => { const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate(); };
  const ins = () => (S.hh && S.hh.install) || {};
  const techOf = o => { const a = (o && o.assignee) || '吳師傅'; return /師傅$/.test(a) ? a : a + '師傅'; };
  const jobItems = () => { const p = S.hh && S.hh.plan, sel = (p && p.sel) || {}; return sel.night ? ['床邊感應夜燈 ×1', '走道感應夜燈 ×1', '浴室門口門檻燈條 ×1'] : ['起身感應與呼叫鈴安裝']; };
  const msg = (k, text, btn) => { const r = get(k), L = (r.msgs || []).concat([{ t: Date.now(), text, btn: btn || '' }]); put(k, { msgs: L }); };
  // 門市排定時段「12/4（五）09:00–11:00」轉成時間選擇的推薦值
  const labelSlot = l => { const m = String(l || '').match(/(\d{1,2})\/(\d{1,2})[^\d]*(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/); if (!m) return null; const n = new Date(), y = (+m[1] < n.getMonth() + 1 - 6) ? n.getFullYear() + 1 : n.getFullYear();
    return { d: y + '-' + String(m[1]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0'), t: m[3].padStart(5, '0') + '–' + m[4].padStart(5, '0') }; };
  const guideOn = () => { const g = document.getElementById('jg'); return !!(g && !g.hidden); };

  if (!document.getElementById('rwCss')) { const s = document.createElement('style'); s.id = 'rwCss'; s.textContent = `
.rwTag{display:inline-block;font-size:.8em;padding:2px 8px;border-radius:10px;background:#FBEAF0;color:#993556;margin-right:4px}
.rwTag.ok{background:#EAF3DE;color:#3B6D11}.rwTag.am{background:#FAEEDA;color:#854F0B}
.rwWhite{background:#fff;min-height:100%}
.rwRadar{position:relative;width:240px;height:240px;margin:28px auto 10px}
.rwRadar i{position:absolute;inset:0;border-radius:50%;border:2px solid #F4C0D1}.rwRadar i+i{inset:36px}
.rwRadar button{position:absolute;inset:66px;margin:0;padding:0;width:auto;border-radius:50%;border:0;background:#C42D5A;color:#fff;font-size:1.15em;font-weight:500;cursor:pointer;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.rwRadar button:disabled{background:#D4CFD3;cursor:not-allowed}
.rwCode{display:flex;justify-content:center;gap:10px;margin:14px 0}
.rwCode span{width:60px;height:78px;border:3px solid #C42D5A;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:2.4em;font-weight:500;color:#C42D5A;background:#fff}
.rwIn{display:block;margin:14px auto;width:220px;text-align:center;font-size:2.2em;letter-spacing:.45em;padding:8px 0 8px .45em;border:3px solid #C42D5A;border-radius:12px}
.rwL{display:flex;flex-direction:column;height:100%;min-height:0}
.rwLtop{display:flex;align-items:center;gap:8px;background:#242A36;color:#fff;padding:10px 12px;flex:none}.rwLtop .tt{flex:1;display:flex;flex-direction:column;line-height:1.25;font-size:1.02em;font-weight:500;text-align:left}.rwLtop small{color:#C8CDD8;font-size:.76em;font-weight:400}
.rwLtop .back{background:none;border:0;color:#fff;font:inherit;font-size:1.5em;cursor:pointer;padding:0 6px;line-height:1}
.rwL button:focus-visible,.rwMenu button:focus-visible{outline:3px solid #E8A33D;outline-offset:-3px}
.rwLine{background:#8CABD9;flex:1;min-height:0;overflow-y:auto;padding:12px 10px;-webkit-overflow-scrolling:touch}
.rwB{display:flex;gap:7px;margin-bottom:12px;align-items:flex-start}.rwB.me{justify-content:flex-end;align-items:flex-end}.rwB img{flex:none;border-radius:50%}
.rwB .col{display:flex;flex-direction:column;gap:3px;max-width:78%;min-width:0}.rwB .nm{font-size:.76em;color:#2C3A55}
.rwB .wrap{display:flex;gap:5px;align-items:flex-end}.rwB.me .wrap{flex-direction:row-reverse}
.rwB .bb{background:#fff;border-radius:4px 16px 16px 16px;padding:9px 12px;line-height:1.5;color:#222;overflow-wrap:anywhere}
.rwB.me .bb{background:#8DE055;border-radius:16px 4px 16px 16px}
.rwB .tm{font-size:.7em;color:#2C3A55;flex:none;white-space:nowrap}
.rwFx{background:#fff;border-radius:14px;overflow:hidden;width:250px;max-width:100%;color:#222}
/* 12/16 S91：版型跟 LINE 真的推播一樣（白底、粗體標題、紅色主按鈕、灰色次按鈕、底部「揪居家｜五子登科」），不再用彩色標頭 */
.rwFx .hd{padding:14px 16px 0;font-size:1em;font-weight:700;color:#222;background:#fff}
.rwFx .bd{padding:8px 16px 12px}.rwFx .ti{font-weight:500;margin-bottom:6px}
.rwFx .kv{display:flex;justify-content:space-between;gap:10px;padding:2px 0;font-size:.9em}.rwFx .kv span:first-child{color:#777;flex:none}.rwFx .kv span:last-child{text-align:right}
.rwFx .ft{padding:0 16px 12px;display:flex;flex-direction:column;gap:6px}
.rwFx .fb{border:0;border-radius:8px;padding:9px 6px;font:inherit;font-size:.92em;cursor:pointer;background:#D6003A;color:#fff}
#app .rwFx .ft,body .rwFx .ft{padding:0 16px 12px!important}.rwFx .ft .fb{margin:0!important;min-height:0!important;display:flex;align-items:center;justify-content:center}.rwFx .ft::after{content:'揪居家｜五子登科';font-size:.72em;color:#8C959F;margin-top:2px}
.rwFx .fb.sec{background:#E9EAEF;color:#222;border:0}
.rwMenuBar{flex:none;display:flex;align-items:center;justify-content:center;gap:4px;width:100%;border:0;border-top:1px solid #D7D2CD;background:#F4F4F4;color:#555;font:inherit;font-size:.82em;padding:6px;cursor:pointer}
.rwMenu{flex:none;position:relative;background:#fff;line-height:0}.rwMenu img{width:100%;height:auto;display:block}
.rwMenu button{position:absolute;margin:0;padding:0;border:0;background:transparent;cursor:pointer}
.rwNote{flex:none;font-size:.75em;color:#777;text-align:center;padding:6px 10px;background:#fff;border-top:1px solid #EEE}
.rwBt{display:flex;gap:8px;margin-top:10px}.rwBt .btn{flex:1;margin:0}
.rwSlot{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.rwSlot button{border:1px solid #D7D2CD;background:#fff;border-radius:18px;padding:6px 12px;font:inherit;cursor:pointer}
.rwSlot button[aria-pressed="true"]{background:#C42D5A;border-color:#C42D5A;color:#fff}
.rwPics{display:flex;gap:8px;margin-top:8px}.rwPics figure{flex:1;margin:0;position:relative}.rwPics img{width:100%;border-radius:8px;display:block}
.rwPics figcaption{position:absolute;left:6px;top:6px;font-size:.75em;color:#fff;background:#2C2C2A;border-radius:8px;padding:1px 6px}.rwPics figure+figure figcaption{background:#C42D5A}
.rwStar{display:flex;gap:4px}.rwStar button{border:0;background:none;font-size:1.6em;color:#D4CFD3;cursor:pointer;padding:0}.rwStar button.on{color:#EF9F27}
.rwTL{position:relative;margin-top:6px}.rwTL>div{display:flex;gap:10px;padding:6px 0}.rwTL i{width:10px;height:10px;border-radius:5px;background:#D4CFD3;flex:none;margin-top:6px}.rwTL .on i{background:#3B6D11}`; document.head.appendChild(s); }

  // ---------- ① 家庭：預約修繕（工作包帶入） ----------
  V.rwb = () => {
    const H = S.hh || {}, o = ins(), m = (H.assessment && H.assessment.measures) || {}, p = H.plan, r = get(kOf(o));
    const rows = [['走道寬', m.corridor_cm ? m.corridor_cm + ' cm' : '—'], ['浴室門檻', m.threshold_cm != null ? m.threshold_cm + ' cm' : '—']]
      .concat(jobItems().map(x => { const [n, q] = x.split(' ×'); return [n, q ? '×' + q : '']; }))
      .concat([['施工方式', '背膠、不鑽孔'], ['長輩同意', p && p.version ? 'v' + p.version + '｜已確認' : '已確認']]);
    const fx = labelSlot(o.label);
    const pickCard = J.s28reg ? (r.booked ? `<div class="card"><b>到府時段</b><div style="margin-top:6px">${esc(r.slotText || o.label || '門市排定的時段')}</div><div class="rs" style="margin-top:6px">師傅出發前可以在「服務進度」改期，免費。</div></div>`
      : J.s28reg({ key: 'rwb', title: '選到府時段', recLab: '門市排定', recSub: '與送裝合併到府', fixed: fx, warn: p => esc((S.ctx && S.ctx.elder) || '長輩') + '在家時段：上午都在；' + (p && p.t < '12' ? '這個時段 ✓ 長輩在家' : '這個時段 ⚠ 請確認有人在家'), note: '與送裝合併到府；AR 判斷不了的地方，才另派師傅場勘。' })) : '';
    return `${hdr('預約修繕')}<div class="scroll" style="padding-top:12px">
    <div class="card"><span class="rwTag ok">由揪居家帶入</span><span class="rwTag">門市店員已審核</span><b style="display:block;margin-top:6px">${esc((H.household && H.household.name) || '長輩家')}｜揪夜安</b><div class="muted" style="font-size:.88em">師傅施工｜施工保固 1 年</div></div>
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">工作包（不必重新丈量）</div>${rows.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    ${pickCard}
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">到府前準備</div>
      <div class="row"><span>停車</span><span>大樓地下室（示範）</span></div><div class="row"><span>電梯</span><span>有</span></div><div class="row"><span>長輩在家</span><span>上午都在</span></div></div>
    <div class="pad">${r.booked ? '<div class="card" style="text-align:center"><b>已交給師傅</b></div>' : S.s4emb ? '' : '<button class="btn" data-a="rwBook">確認預約</button>'}
    <div class="rs" style="margin-top:8px">施工由師傅排定；師傅出發、到府、完工都會用 LINE 通知你。</div></div></div>`;
  };

  // ---------- ④ 長輩／家人：打卡碼 ----------
  V.rwc = () => {
    const o = ins(), r = get(kOf(o)), n = techOf(o);
    if (!r.code || r.in) return `${hdr('師傅到了')}<div class="scroll"><div class="card" style="margin-top:12px">${r.in ? '<b>✓ 師傅已進門，確認是本人</b>' : '師傅還沒到，到樓下時這裡會出現打卡碼。'}</div></div>`;
    return `${hdr('師傅到了')}<div class="scroll rwWhite" style="padding-top:12px">
    <div class="card trkTech" style="display:flex;gap:12px;align-items:center"><img src="map/real/icons/av_go.png" alt="" style="width:52px;height:62px">
      <div style="flex:1"><b>全國電子 ${esc(n)}</b><div class="muted" style="font-size:.88em">已到樓下，正在等您開門</div><div class="muted" style="font-size:.85em">師傅｜開門前對照照片</div><span class="rwTag ok" style="margin-top:4px">已通知家人</span></div></div>
    <div style="text-align:center;margin-top:18px"><b style="color:#C42D5A;font-size:1.15em">開門後，把這組號碼告訴師傅</b>
      <div class="rwCode" aria-label="打卡碼 ${r.code.split('').join(' ')}">${r.code.split('').map(c => `<span>${c}</span>`).join('')}</div>
      <div class="muted" style="font-size:.88em">5 分鐘內有效，只能用一次<br>家裡電話也會念兩次這組號碼</div></div>
    <div class="card" style="margin-top:14px"><b>師傅今天會做</b>${jobItems().map(x => `<div class="row"><span>${esc(x)}</span></div>`).join('')}</div>
    <div class="pad"><div class="rwBt"><button class="btn" data-a="trkCall">撥打師傅（轉接）</button><button class="btn ghost" data-a="trkCall">不是他？撥客服</button></div></div></div>`;
  };

  // ---------- ⑥ LINE 通知家人（示意） ----------
  const RWL_TABS = [
    { img: 'home/line/tab_jjj.jpg', alt: '揪居家選單：居家診斷、長輩關懷、安裝進度、揪心願、預約門市、揪問 AI', cells: ['居家診斷', '長輩關懷', '安裝進度', '揪心願', '預約門市', '揪問 AI'] },
    { img: 'home/line/tab_deals.jpg', alt: '五子登科好康選單：門市型錄、查詢門市、線上購物、折價券、App 下載、會員綁定', cells: ['門市型錄', '查詢門市', '線上購物', '折價券', 'App 下載', '會員綁定'] }];
  // 每個格子：優先找題庫哪一題（q 含此字）、找不到時的回答
  const RWL_ANS = {
    '居家診斷': ['居家診斷要怎麼做', '先做免費居家診斷：回答幾題，再用手機掃一遍臥室到浴室，就能看到哪裡要先改善。'],
    '長輩關懷': ['', '長輩關懷會在夜間感應到異常時通知你；進浴室超過 30 分鐘沒回應，會先問長輩，再通知你與就近聯絡人。'],
    '安裝進度': ['誰會來家裡安裝', '到 App 的「安裝進度」可以看師傅是否出發、到府與施工完成。'],
    '揪心願': ['揪心願怎麼玩', '揪心願可以讓全家一起許願、投票，決定下一步想為爸媽的家改善什麼。'],
    '預約門市': ['怎麼預約門市諮詢', '到 App 的「預約門市」選門市與時段，店員會先確認需求再回覆你。'],
    '揪問 AI': ['', '我是揪揪，可以回答方案、費用、安裝與關懷的問題。直接輸入你想問的事就可以。'],
    '門市型錄': ['', '門市型錄可以在 App 的商品頁查看；實際品項與價格以門市店員報價為準。'],
    '查詢門市': ['哪裡有試辦門市', '試辦門市會依你的所在地推薦，可到 App 的「預約門市」查看。'],
    '線上購物': ['', '線上購物的連結會在正式版開通；目前請先預約門市，由店員為你評估。'],
    '折價券': ['', '折價券會在正式版放進會員中心，到時可以在這裡查看與使用。'],
    'App 下載': ['要下載', '用手機瀏覽器開啟揪居家網頁，就能加入主畫面當 App 使用。'],
    '會員綁定': ['', '綁定方法：到 App 的會員中心，產生 6 碼綁定碼，再把這 6 碼傳到這個官方帳號，就完成 LINE 綁定。']
  };
  const rwlAnswer = w => {
    const [qk, fb] = RWL_ANS[w] || ['', ''], KB = (window.JJJKB || []).filter(x => x.ch !== 'app');
    if (w === '會員綁定') return fb;
    const hit = (qk && KB.find(x => x.q.includes(qk))) || KB.find(x => x.q.includes(w) || String(x.k || '').split('、').some(t => t.trim() === w));
    return hit ? hit.a : (fb || '這題我先幫你記下來，也可以到 App 的「預約門市」問店員。');
  };
  const rwlS = () => S.rwl || (S.rwl = { open: true, tab: 0, chat: [] });
  const RWL_CARDS = [
    { c: '', h: '方案好了｜林媽媽家', kv: [['組合價', 'NT$3,399'], ['每月', '不收月費']], b: [['看報價', ''], ['問門市', '']] },
    { c: 'bl', h: '昨晚還好嗎', kv: [['林媽媽', '02:14 進浴室'], ['已確認', '我很好']], b: [['看關懷紀錄', '']] },
    { c: 'rd', h: '請關心一下', kv: [['林媽媽', '02:14 進浴室'], ['狀況', '超過 30 分鐘未回應']], b: [['打給林媽媽', ''], ['請王阿姨去看看', '']] },
    { c: 'am', h: '施工完成', kv: [['項目', '揪夜安標準安裝包'], ['施工保固', '到 2027/12/09']], b: [['看完工報告', 'rwr'], ['評價這次服務', '']] }];
  V.rwl = () => {
    const r = get(kOf(ins())), L = r.msgs || [], st = rwlS(), T = RWL_TABS[st.tab] || RWL_TABS[0], t0 = new Date(); t0.setHours(9, 30, 0, 0);
    const av = window.JJJP.role('lineoa', 30), tm = t => `<span class="tm">${hm(t)}</span>`;
    const go = b => /位置/.test(b) ? 'trk' : /完工/.test(b) ? 'rwr' : '';
    const oa = (inner, t) => `<div class="rwB">${av}<div class="col"><div class="wrap">${inner}${tm(t)}</div></div></div>`;
    const cards = RWL_CARDS.map((c, i) => oa(`<div class="rwFx"><div class="hd ${c.c}">${esc(c.h)}</div><div class="bd">${c.kv.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</div><div class="ft">${c.b.map(([n, g], j) => `<button class="fb${j ? ' sec' : ''}" data-a="rwlBtn" ${g ? `data-go="${g}"` : ''}>${esc(n)}</button>`).join('')}</div></div>`, t0.getTime() + (i + 1) * 60000)).join('');
    const chat = st.chat.map(m => m.me ? `<div class="rwB me"><div class="col"><div class="wrap"><div class="bb">${esc(m.text)}</div>${tm(m.t)}</div></div></div>`
      : `<div class="rwB">${window.JJJP.role('jiujiu', 30)}<div class="col"><div class="nm">${esc(window.JJJP.roles.jiujiu.n)}</div><div class="wrap"><div class="bb">${esc(m.text)}</div>${tm(m.t)}</div></div></div>`).join('');
    const real = L.map(m => oa(`<div class="bb">${esc(m.text)}${m.btn ? `<button class="fb" style="display:block;width:100%;margin-top:8px" data-a="rwlBtn" ${go(m.btn) ? `data-go="${go(m.btn)}"` : ''}>${esc(m.btn)}</button>` : ''}</div>`, m.t)).join('');
    const cell = (n, i) => `<button type="button" data-a="rwlCell" data-w="${esc(n)}" aria-label="${esc(n)}" style="left:${(i % 3) * 33.333}%;top:${13.69 + Math.floor(i / 3) * 43.155}%;width:33.333%;height:43.155%"></button>`;
    return `<div class="rwL"><div class="rwLtop"><button class="back" data-a="back" aria-label="返回上一頁">‹</button>${window.JJJP.role('lineoa', 32)}<span class="tt"><span>揪居家｜五子登科</span><small>${esc(window.JJJP.roles.lineoa.id)}</small></span></div>
    <div class="rwLine" id="rwLine" role="log" aria-label="LINE 對話">
    ${oa(`<div class="bb">綁定好了！之後林媽媽家的重要通知會傳到這裡。</div>`, t0.getTime())}${cards}${real}${chat}</div>
    <button type="button" class="rwMenuBar" data-a="rwlMenu" aria-expanded="${st.open}" aria-controls="rwMenu">選單 ${st.open ? '▾' : '▴'}</button>
    ${st.open ? `<div class="rwMenu" id="rwMenu"><img src="${T.img}" alt="${esc(T.alt)}" width="1250" height="862"><button type="button" data-a="rwlTab" data-i="0" aria-label="切換到揪居家選單" style="left:0;top:0;width:50%;height:13.69%"></button><button type="button" data-a="rwlTab" data-i="1" aria-label="切換到五子登科好康選單" style="left:50%;top:0;width:50%;height:13.69%"></button>${T.cells.map(cell).join('')}</div>` : ''}
    <div class="rwNote">Demo 示範訊息，不會真的傳送；要收到 LINE 通知請到會員中心用 6 碼綁定。</div></div>`;
  };
  const rwlBottom = () => requestAnimationFrame(() => { const el = document.getElementById('rwLine'); if (el) el.scrollTop = el.scrollHeight; });
  const _rwl = V.rwl; V.rwl = () => { const h = _rwl(); rwlBottom(); return h; };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a="rwlTab"],[data-a="rwlCell"],[data-a="rwlMenu"],[data-a="rwlBtn"]'); if (!b) return;
    const a = b.dataset.a, st = rwlS();
    if (a === 'rwlBtn') { if (!b.dataset.go) toast('Demo 示範按鈕'); return; }
    if (a === 'rwlTab') { st.tab = +b.dataset.i; return J.render(); }
    if (a === 'rwlMenu') { st.open = !st.open; return J.render(); }
    const w = b.dataset.w, now = Date.now();
    st.chat.push({ me: true, text: w, t: now }, { text: rwlAnswer(w), t: now + 1000 });
    J.render();
  });

  // ---------- ⑦ 完工報告 ----------
  V.rwr = () => {
    const o = ins(), r = get(kOf(o)), done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setFullYear(until.getFullYear() + 1);
    const remind = new Date(until.getTime() - 14 * 864e5), st = r.star || 0;
    return `${hdr('完工報告')}<div class="scroll" style="padding-top:12px">
    <div class="card"><b>擺擺看模擬 vs 完工照片</b><div class="rwPics"><figure><img src="repair/before.jpg" alt="改善前：夜間走道很暗"><figcaption>改善前</figcaption></figure><figure><img src="repair/after.jpg" alt="改善後：夜燈與門檻燈條亮起"><figcaption>完工</figcaption></figure></div>
      <div class="rs" style="margin-top:6px">照片為示意（AI 生成）；正式版為師傅完工實拍。</div><div style="color:#3B6D11;margin-top:4px"><b>長輩實際走一次：一次通過</b></div></div>
    <div class="card" style="padding:4px 14px"><div style="margin:8px 0 2px"><span class="rwTag ok">師傅施工紀錄</span><span class="rwTag am">原本要開口才看得到</span></div>
      <div class="row"><span>師傅</span><span>${esc(techOf(o))}｜T-0318</span></div><div class="row"><span>施工日期</span><span>${md(done)}</span></div>
      ${jobItems().map(x => `<div class="row"><span>${esc(x.split(' ×')[0])}</span><span>×${esc(x.split(' ×')[1] || '1')}</span></div>`).join('')}
      <div class="row"><span>更換配件</span><span style="text-align:right">${esc(o.diff ? '依現場回報：' + o.diff : '無')}</span></div></div>
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">保固</div><div class="row"><span>施工保固</span><span>1 年｜到 ${until.getFullYear()}/${md(until)}</span></div><div class="row"><span>商品保固</span><span>已寫進家電檔案</span></div>
      <div class="rs" style="margin:4px 0 8px;color:#C42D5A">${md(remind)} 提醒：保固到期前，可由揪夜安安心會員（擴展期）接手</div></div>
    <div class="card"><b>給${esc(techOf(o))}評分</b><div class="rwStar" role="group" aria-label="評分">${[1, 2, 3, 4, 5].map(i => `<button data-a="rwStar" data-i="${i}" class="${i <= st ? 'on' : ''}" aria-label="${i} 顆星" aria-pressed="${i <= st}">★</button>`).join('')}</div></div>
    <div class="pad"><button class="btn" data-a="rwShare">分享給家人（LINE）</button></div></div>`;
  };

  // ---------- ③⑤ 師傅：打卡上班才看得到施工步驟 ----------
  const tc0 = V.tc;
  V.tc = () => {
    const o = S.order; if (!o || guideOn() || o.status === '待驗收' || o.status === '已完成') return tc0();
    const k = kOf(o), r = get(k); if (r.in) return tc0();
    const top = J.stf(r.radar ? '輸入打卡碼' : '打卡上班');
    if (!r.radar) return `${top}<div class="scroll rwWhite"><div class="card" style="margin-top:12px"><b>${esc(o.household)}</b><div class="muted" style="font-size:.9em">${esc(o.label || '')}</div><div style="color:#3B6D11;margin-top:4px">雷達：距離 18 公尺 ✓ 在範圍內（示範）</div></div>
      <div class="rwRadar"><i></i><i></i><button data-a="rwRadar">打卡上班</button></div>
      <div style="text-align:center"><b>到了，按一下</b><div class="muted" style="font-size:.9em">在長輩家 100 公尺內才按得下去</div></div></div>`;
    return `${top}<div class="scroll rwWhite"><div style="text-align:center;padding-top:20px"><b style="color:#3B6D11">✓ 已打卡上班</b>
      <div style="font-size:1.2em;margin-top:18px"><b>請長輩開門後<br>告訴你 4 碼打卡碼</b></div>
      <input class="rwIn" id="rwIn" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="輸入打卡碼">
      <div class="muted" style="font-size:.88em">${esc(o.household)}｜輸入後才看得到今天的施工步驟</div>
      <div id="rwErr" role="alert" style="color:var(--brand-ink,#993556);min-height:1.4em;margin-top:6px"></div>
      <div class="pad"><button class="btn" data-a="rwCode">確認</button><button class="btn ghost" data-a="rwFill" style="margin-top:8px">示範：帶入長輩手機上的號碼</button>
      <div class="rs" style="margin-top:8px">完工送出＋長輩逐區驗收＝打卡下班</div></div></div></div>`;
  };

  // ---------- 掛在既有畫面上的卡片 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    const sc = view.querySelector('.scroll'); if (!sc) return;
    if (v === 'trk' || v === 'trd') return;
    if (S.me && S.me.role !== 'family') return;
    const o = ins(); if (!o || !o.code) return; const k = kOf(o), r = get(k);
    const add = (html, after) => { const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild; (after || sc.firstElementChild) ? (after || sc.firstElementChild).after(el) : sc.prepend(el); return el; };
    if (v === 'ip' || v === 'm2') {
      if (r.code && !r.in) add(`<button class="card" data-go="rwc" style="display:block;width:calc(100% - 40px);text-align:left;border:2px solid #C42D5A"><b style="color:#C42D5A">師傅到了：打卡碼 ${esc(r.code)}</b><div class="muted" style="font-size:.88em">開門後把號碼告訴師傅｜點這裡看大字</div></button>`);
    }
    if (v === 'ip') {
      add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>師傅</b><div class="muted" style="font-size:.88em">${r.booked ? '已交給師傅｜工作包已帶入' : '工作包已帶入，不必重新丈量'}</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwb">${r.booked ? '查看' : '預約'}</button></div>`);
      if ((r.msgs || []).length) add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>LINE 通知家人</b><div class="muted" style="font-size:.88em">${esc(r.msgs[r.msgs.length - 1].text.slice(0, 22))}…</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwl">看訊息</button></div>`);
      if (o.status === '已完成') {
        const done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setFullYear(until.getFullYear() + 1);
        add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><span class="rwTag ok">師傅施工紀錄</span><div style="margin-top:4px"><b>${esc(techOf(o))}｜${md(done)} 完工</b></div><div class="muted" style="font-size:.88em">施工保固 1 年｜到 ${until.getFullYear()}/${md(until)}</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwr">完工報告</button></div>`);
      }
    }
    if (v === 'hf' && o.status === '已完成') {
      const done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setFullYear(until.getFullYear() + 1);
      const H = S.hh || {}, p = H.plan, m = (H.assessment && H.assessment.measures) || {};
      const tl = [[md(done), '師傅施工｜' + techOf(o), jobItems().map(x => x.split(' ×')[0]).join('、'), 'rwr'],
        ['', '門市店員審核報價', p && p.version ? 'v' + p.version + '｜長輩已同意' : '長輩已同意', ''],
        ['', '擺擺看', '改善前後已存', ''],
        ['', 'AR 量測', (m.corridor_cm ? '走道 ' + m.corridor_cm + ' cm' : '') + (m.threshold_cm != null ? '、門檻 ' + m.threshold_cm + ' cm' : ''), '']];
      const first = document.createElement('div'); sc.prepend(first);
      const el = add(`<div class="card"><div class="muted" style="font-size:.88em">下一件事</div><b>施工保固 ${until.getFullYear()}/${md(until)} 到期</b><div class="muted" style="font-size:.88em">接手方案：揪夜安安心會員（擴展期）</div></div>`, first); first.remove();
      add(`<div class="card"><b>服務紀錄</b><div class="rwTL">${tl.map(([d, t, sub, g], i) => `<div class="${i === 0 ? 'on' : ''}"><i></i><div style="flex:1">${d ? `<div class="muted" style="font-size:.8em">${d}</div>` : ''}<b style="font-size:.95em">${esc(t)}</b><div class="muted" style="font-size:.85em">${esc(sub || '')}</div></div>${g ? `<button class="btn ghost" style="margin:0;width:auto;align-self:center" data-go="${g}">查看</button>` : ''}</div>`).join('')}</div></div>`, el);
    }
  });

  // ---------- 完工＝打卡下班（背景記錄） ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v) => {
    const o = (S.me && S.me.role === 'family') ? ins() : S.order; if (!o || !o.code) return;
    const k = kOf(o), r = get(k);
    if (r.in && !r.out && (o.status === '待驗收' || o.status === '已完成')) {
      put(k, { out: Date.now() }); msg(k, '施工完成：' + jobItems().join('、') + '已裝好；請長輩逐區驗收確認', '看完工報告與施工紀錄');
    }
  });

  // ---------- 按鈕 ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a="rwBook"],[data-a="rwRadar"],[data-a="rwCode"],[data-a="rwFill"],[data-a="rwStar"],[data-a="rwShare"]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'rwStar') { put(kOf(ins()), { star: +b.dataset.i }); toast('謝謝評分，會給門市排班參考'); return J.render(); }
    if (a === 'rwShare') return toast('示範：正式版會把完工報告用 LINE 傳給長輩指定的家人');
    if (a === 'rwBook') { const k = kOf(ins()), txt = (J.s28val && J.s28val('rwb')) || ins().label || ''; put(k, { booked: Date.now(), slotText: txt }); msg(k, '已預約師傅到府：' + txt + '；工作包已帶入，師傅出發時會再通知你'); toast('已交給全國修繕工坊'); return J.render(); }
    const o = S.order; if (!o) return; const k = kOf(o);
    if (a === 'rwRadar') {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      if (!(get(k).msgs || []).some(m => /出發/.test(m.text))) msg(k, techOf(o) + '出發了，約 20 分鐘到', '查看師傅位置');
      put(k, { radar: Date.now(), code, codeAt: Date.now() });
      msg(k, techOf(o) + '已到樓下，打卡碼已傳給長輩（家裡電話也會念）');
      toast('已打卡上班；打卡碼已傳給長輩'); return J.render();
    }
    const r = get(k), inp = document.getElementById('rwIn'), err = document.getElementById('rwErr');
    if (a === 'rwFill') { if (inp) { inp.value = r.code || ''; inp.focus(); } return; }
    const val = (inp && inp.value || '').trim();
    if (!/^\d{4}$/.test(val)) { if (err) err.textContent = '請輸入 4 位數字'; return; }
    if (r.codeAt && Date.now() - r.codeAt > 5 * 60000) { put(k, { code: String(Math.floor(1000 + Math.random() * 9000)), codeAt: Date.now() }); if (err) err.textContent = '號碼已過期，已重新傳一組給長輩'; return; }
    if (val !== r.code) {
      const bad = (r.bad || 0) + 1; put(k, { bad });
      if (bad >= 3) msg(k, '有人連續 3 次輸入錯誤的打卡碼，請確認長輩家狀況');
      if (err) err.textContent = bad >= 3 ? '錯誤 3 次，已通知家人與門市' : '號碼不對，請再跟長輩確認一次'; return;
    }
    put(k, { in: Date.now(), bad: 0 });
    msg(k, '✓ 師傅已到，確認是本人：長輩開門後給了打卡碼，' + techOf(o) + '開始施工');
    toast('打卡完成，開始施工'); J.render();
  });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rwIn') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); const er = document.getElementById('rwErr'); if (er) er.textContent = ''; } });
})();
