// 揪居家｜S95 報名活動＋通知設定（2026/12/17 使用者「照這樣改」示意 S95 v3.3）
// ① 首頁「活動專區」的「活動報名」圖示（原本整張圖點了沒反應）→ 報名活動頁 act95：
//    頁首照全國電子 App「報名活動專區／一起來參加豐富的周邊活動吧！」、搜尋框、五分頁（全部活動｜登記活動｜廚藝教室｜體驗活動｜預見未來）、
//    地點與篩選收成一行（地點＝試點三家門市，預設高雄民族店；篩選＝方案、狀態、日期）。
// ② 活動卡兩種狀態：可報名（揪夜安：夜間防跌體驗、冬季親子活動一日小師傅）；擴展中（揪食光三代安心共煮、揪全家老屋安心講座）
//    照片蓋淺灰＋「擴展中｜搶先看」，可點進去預覽，按「開放時通知我」選管道、時段、人數（store95.js，並寫進「我登記的通知」）。
//    營運階段切到擴展期（JJJPHASE ≥ 1）擴展中活動就變成可報名。
// ③ 門市店員今日行程加「活動報名」卡 → a95s 名單與登記分布。
// ④ 通知設定 nset 改「已開放／陸續開放」兩區（中間虛線）：已開放 7 項滑動開關、陸續開放 2 項（異常通知、每日平安）灰色＋開放時通知我。
// 圖片：卡片一律用無字情境圖（home/act95/）。實用版不載入。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render, go, hdr } = J;
  const ph = () => (window.JJJPHASE ? window.JJJPHASE() : 0);
  const IMG = n => `home/act95/64_活動_${n}_無字_v1.jpg`;
  const ACTS = [
    { id: 'night', tab: '體驗活動', plan: '揪夜安', t: '夜間防跌體驗', s: '走一段暗走道，試感應燈與扶手', img: IMG('夜間防跌體驗'), open: 1, m: [1], we: 1, date: '2027/01/16、01/23',
      intro: '門市布置一段夜間走道，關燈走走看：感應燈什麼時候亮、扶手裝多高最好扶。店員陪著走，長輩和家人一起來。',
      steps: ['暗走道體驗：感應燈亮起的時間與亮度', '扶手、止滑墊實際試用，量出長輩順手的高度', '店員講解揪夜安組合包怎麼裝、多少錢'],
      kv: [['對象', '長輩＋家人，一組最多 4 位'], ['地點', '高雄民族店'], ['時間', '每場約 30 分鐘', 1], ['報名費', '免費'], ['報名好禮', '揪夜安組合包折價券（示範）', 1]] },
    { id: 'kid', tab: '登記活動', plan: '揪夜安', t: '冬季親子活動', s: '一日小師傅：陪孩子幫揪揪的家裝夜燈', img: 'home/kid/62_親子活動_封面_v2.jpg', open: 1, m: [1], we: 1, date: '2027/01/09–01/24', goto: 'kid' },
    { id: 'cook', tab: '廚藝教室', plan: '揪食光', t: '三代安心共煮', s: '長輩用 IH 爐做節氣菜', img: IMG('三代安心共煮'), open: 0, m: [2], we: 1, date: '開放後公布',
      intro: '長輩、子女、孫子一起做一道節氣菜，順便看看廚房怎麼更安全。',
      steps: ['主廚示範：IH 爐、電鍋做節氣菜（不用開瓦斯）', '揪食光示範：忘記關火提醒、瓦斯偵測怎麼通知家人', '帶回調理包試吃組，少開火也吃得好'],
      kv: [['對象', '長輩＋子女，可帶孫子'], ['地點', '高雄民族店'], ['時間', '開放後公布', 1], ['合作', '主廚、調理包品牌（洽談中）'], ['報名好禮', '點數券（開放時公布）', 1]] },
    { id: 'talk', tab: '預見未來', plan: '揪全家', t: '老屋安心講座', s: '無障礙改善與補助怎麼申請', img: IMG('老屋安心講座'), open: 0, m: [2], we: 1, date: '開放後公布',
      intro: '住了幾十年的老屋，怎麼改得更安全？現場有專家一對一問。',
      steps: ['無障礙改善補助：誰能申請、要準備什麼', '老屋格局怎麼改：門檻、浴室、走道', '現場許願：把想改的地方寫成揪心願'],
      kv: [['對象', '家有長輩的子女、長輩本人'], ['地點', '高雄民族店'], ['時間', '開放後公布', 1], ['講師', '社工、建築師、室內設計師、居安規畫師'], ['報名好禮', '點數券（開放時公布）', 1]] }
  ];
  const TABS = ['全部活動', '登記活動', '廚藝教室', '體驗活動', '預見未來'];
  const STORES = [['高雄民族店', '試點主店'], ['高雄澄清店', '試點門市'], ['高雄三民中華店', '試點門市']];
  const PLANS = [['揪夜安', IMG('夜間防跌體驗')], ['揪食光', IMG('三代安心共煮')], ['揪全家', IMG('老屋安心講座')]];
  const DATES = ['不限', '一月', '二月', '週末'];
  const st = { tab: '全部活動', q: '', loc: '高雄民族店', plan: '', stat: '全部', date: '不限', sheet: '', tmp: null, cur: 'night', reg: { sess: '', people: 2 }, w: { ch: ['LINE', 'App'], times: [], size: '' } };
  let D = null;
  const isOpen = a => !!a.open || ph() >= 1;
  const load = async () => { try { D = await api('/act95'); } catch (e) { D = D || { sess: {}, want: {}, mine: [], wants: [] }; } };
  J.LOAD.act95 = load; J.LOAD.act95d = load;
  const want = id => (D && D.want && D.want[id]) || 0;
  const wanted = id => !!(D && (D.wants || []).find(x => x.act === id));
  const myReg = id => D && (D.mine || []).find(x => x.act === id);

  const CSS = `.a95hd{background:#EBEBEB;padding:18px 20px 16px}.a95hd b{font-size:1.32em;color:#555;letter-spacing:.5px}.a95hd i{display:inline-block;width:34%;height:1px;background:#fff;vertical-align:middle;margin-left:12px}.a95hd>span{display:block;color:#9A9A9A;font-size:.9em}
.a95sb{display:flex;align-items:center;gap:8px;margin-top:12px;background:#fff;border-radius:999px;padding:0 14px;box-shadow:0 2px 6px rgba(0,0,0,.06)}.a95sb input{flex:1;border:0;outline:0;background:none;font:inherit;font-size:.92em;padding:9px 0;min-width:0}.a95sb svg{flex:none}
.a95tb{display:flex;gap:18px;padding:0 16px;background:#fff;border-bottom:1px solid #E6E6E6;overflow-x:auto;scrollbar-width:none}.a95tb::-webkit-scrollbar{display:none}.a95tb button{flex:none;background:none;border:0;padding:11px 0 9px;font-size:.95em;color:#9AA0A8;min-height:0;width:auto;margin:0;border-bottom:3px solid transparent;cursor:pointer}.a95tb button[aria-selected="true"]{color:#3F4650;font-weight:700;border-bottom-color:#D6003A}
.a95fr{display:flex;justify-content:space-between;align-items:center;background:#fff;padding:8px 16px;font-size:.92em}.a95fr button{background:none;border:0;display:flex;align-items:center;gap:4px;min-height:36px;width:auto;margin:0;padding:0;cursor:pointer;font:inherit;color:#333}.a95fr .loc{font-weight:600}.a95fr .loc em{font-style:normal;color:#999}.a95fr .n{background:#D6003A;color:#fff;border-radius:999px;font-size:.72em;padding:0 6px;margin-left:2px}
.a95ls{padding:4px 16px 16px}.a95c{display:block;width:100%;text-align:left;background:#fff;border:0;border-radius:14px;overflow:hidden;margin:10px 0;box-shadow:0 1px 4px rgba(0,0,0,.08);padding:0;cursor:pointer;font:inherit;color:inherit}
.a95c .im{position:relative;aspect-ratio:16/9;background:#EEE center/cover no-repeat}.a95c .im.pre::after,.a95hero.pre::after{content:"";position:absolute;inset:0;background:rgba(236,233,230,.55)}
.a95pill{position:absolute;left:10px;bottom:10px;z-index:1;background:#55595F;color:#fff;font-size:.74em;border-radius:999px;padding:2px 10px}
.a95c .bd{padding:10px 12px 12px}.a95c .ct{color:#D6003A;font-size:.8em}.a95c b{display:block;font-size:1em;line-height:1.4;margin:2px 0}.a95c .mt{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.8em;color:#77716D;margin-top:4px}
.a95bt{flex:none;background:#D6003A;color:#fff;border-radius:999px;padding:5px 14px;font-size:.88em;font-weight:600}.a95bt.o{background:#fff;color:#D6003A;border:1.5px solid #D6003A}.a95bt.ok{background:#F1F1F1;color:#666}
.a95none{text-align:center;color:#999;padding:40px 0}
.a95ov{position:absolute;inset:0;background:rgba(0,0,0,.42);z-index:45;display:flex;align-items:flex-end}.a95sh{background:#fff;width:100%;border-radius:18px 18px 0 0;padding:16px 18px calc(18px + env(safe-area-inset-bottom,0px));max-height:86%;overflow:auto}
.a95sh .hh{display:flex;justify-content:space-between;align-items:center}.a95sh .hh b{font-size:1.1em}.a95sh .hh button{background:none;border:0;font-size:1.3em;color:#999;min-height:0;width:auto;margin:0;cursor:pointer}
.a95sh .sh{color:#888;font-size:.84em;font-weight:700;margin:14px 0 6px}
.a95li{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #F0F0F0;padding:8px 0;min-height:0;margin:0;cursor:pointer;font:inherit;color:inherit}.a95li small{display:block;color:#999;font-size:.78em}.a95li .rd{width:18px;height:18px;border-radius:50%;border:1.5px solid #CCC;flex:none;box-sizing:border-box}.a95li[aria-pressed="true"] .rd{border:5px solid #D6003A}
.a95pt{display:flex;gap:8px}.a95pt button{flex:1;border:1.5px solid #EEE;border-radius:10px;overflow:hidden;background:#fff;padding:0 0 4px;font-size:.84em;min-height:0;margin:0;cursor:pointer}.a95pt i{display:block;aspect-ratio:16/9;background:center/cover;margin-bottom:3px}.a95pt button[aria-pressed="true"]{border-color:#D6003A;color:#D6003A;font-weight:700}
.a95sg{display:flex;background:#F1F1F1;border-radius:10px;padding:3px}.a95sg button{flex:1;background:none;border:0;border-radius:8px;padding:6px 0;font-size:.86em;color:#666;min-height:0;margin:0;cursor:pointer}.a95sg button[aria-pressed="true"]{background:#fff;color:#D6003A;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.a95ch{display:flex;gap:6px;flex-wrap:wrap}.a95ch button{border:1px solid #DDD;border-radius:999px;background:#fff;padding:4px 12px;font-size:.86em;min-height:0;width:auto;margin:0;cursor:pointer}.a95ch button[aria-pressed="true"]{border-color:#D6003A;color:#D6003A;background:#FDECF0}
.a95ck{display:block;width:100%;text-align:left;border:1px solid #DDD;border-radius:10px;background:#fff;padding:9px 12px;margin:6px 0;font-size:.92em;min-height:0;cursor:pointer}.a95ck[aria-pressed="true"]{border-color:#D6003A;color:#D6003A}
.a95ft{display:flex;gap:14px;align-items:center;margin-top:16px}.a95ft .lk{background:none;border:0;color:#D6003A;font-weight:700;min-height:0;width:auto;margin:0;cursor:pointer}.a95ft .btn{flex:1;margin:0}
.a95hero{position:relative;aspect-ratio:16/9;margin:0 16px 10px;border-radius:14px;background:#EEE center/cover no-repeat;overflow:hidden}
.a95st{display:flex;gap:8px;margin:6px 0}.a95st i{flex:none;width:20px;height:20px;border-radius:50%;background:#D6003A;color:#fff;font-style:normal;font-size:.72em;display:flex;align-items:center;justify-content:center;margin-top:2px}
.a95kv{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px dashed #EEE}.a95kv span:first-child{color:#888;flex:none}.a95kv span:last-child{text-align:right}.a95kv .r{color:#D6003A;font-weight:700}
.a95ses{display:block;width:100%;text-align:left;border:1.5px solid #E5E5E5;border-radius:10px;background:#fff;padding:9px 12px;margin:6px 0;min-height:0;cursor:pointer;font:inherit;color:inherit}.a95ses small{float:right;color:#777;font-size:.82em}.a95ses[aria-pressed="true"]{border-color:#D6003A}.a95ses[disabled]{opacity:.45}
.a95pp{display:flex;align-items:center;gap:14px}.a95pp button{width:34px;height:34px;min-height:0;border-radius:50%;border:1px solid #DDD;background:#fff;margin:0;font-size:1.1em;cursor:pointer}
.a95note{background:#FFF7F0}
.a95hg{position:absolute;left:76%;top:12%;width:22%;height:82%;border:0;border-radius:10px;padding:0;min-height:0;background:radial-gradient(closest-side,rgba(228,72,112,.30),rgba(228,72,112,.14) 60%,rgba(228,72,112,0));mix-blend-mode:multiply;cursor:pointer}.a95hg .hgdot{right:22%;top:12%}
.a95wrap{position:relative;container-type:inline-size}
.a95s{margin:0 20px 12px}.a95s .row{display:flex;justify-content:space-between;gap:8px}
.n95g{color:#888;font-size:.86em;font-weight:700;margin:14px 20px 6px;display:flex;align-items:center;gap:6px}.n95g .xp{font-size:.78em;background:#55595F;color:#fff;border-radius:999px;padding:1px 9px;font-weight:500}
.n95r{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #F2F2F2;padding:10px 0;min-height:0;margin:0;font:inherit;color:inherit;cursor:pointer}.n95r:last-child{border-bottom:0}.n95r small{display:block;color:#888;font-size:.8em;line-height:1.45}.n95r b{font-weight:600}
.n95sw{width:44px;height:26px;border-radius:999px;background:#D5D5D5;position:relative;flex:none;transition:background .15s}.n95sw i{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:left .15s}.n95sw.on{background:#D6003A}.n95sw.on i{left:21px}
.n95fq{display:inline-flex;gap:6px;margin-top:5px}.n95fq button{font-size:.78em;border:1px solid #DDD;border-radius:999px;background:#fff;padding:1px 10px;min-height:0;width:auto;margin:0;cursor:pointer;color:#777}.n95fq button[aria-pressed="true"]{border-color:#D6003A;color:#D6003A}
.n95lk{display:block;color:#D6003A;font-size:.8em;font-weight:700;margin-top:3px}
.n95dash{border-top:2px dashed #CCC;margin:14px 20px 4px}.n95off{opacity:.78}.n95off b{color:#888}.n95lock{flex:none;font-size:.76em;color:#777;background:#EEE;border-radius:6px;padding:1px 8px}
.n95line{display:flex;justify-content:space-between;align-items:center;gap:10px}.n95line small{display:block;font-size:.8em}.n95line .ok{color:#2E7D4F}.n95line .no{color:#D6003A}
.n95mk{background:#FFF7F0;border-radius:10px;padding:10px 12px;margin:2px 0 10px;font-size:.86em}`;
  if (!document.getElementById('s95Css')) { const e = document.createElement('style'); e.id = 's95Css'; e.textContent = CSS; document.head.appendChild(e); }

  // ---------- 報名活動列表 ----------
  const fCount = () => (st.plan ? 1 : 0) + (st.stat !== '全部' ? 1 : 0) + (st.date !== '不限' ? 1 : 0);
  const match = a => {
    if (st.tab !== '全部活動' && a.tab !== st.tab) return false;
    if (st.loc !== '高雄民族店') return false; // 目前場次都在民族店
    if (st.plan && a.plan !== st.plan) return false;
    if (st.stat === '可報名' && !isOpen(a)) return false;
    if (st.stat === '擴展中' && isOpen(a)) return false;
    if (st.date === '一月' && !a.m.includes(1)) return false;
    if (st.date === '二月' && !a.m.includes(2)) return false;
    if (st.date === '週末' && !a.we) return false;
    const q = st.q.trim(); if (q && !(a.t + a.s + a.plan + a.tab + (a.intro || '')).includes(q)) return false;
    return true;
  };
  const left = a => { const L = (D && D.sess && D.sess[a.id]) || []; return L.reduce((n, s) => n + s.left, 0); };
  function card(a) {
    const op = isOpen(a), reg = myReg(a.id), w = wanted(a.id);
    const meta = op ? (a.id === 'kid' ? a.date : `${a.date}｜剩 ${left(a)} 位`) : `擴展中｜${want(a.id)} 人想參加`;
    const bt = op ? (reg ? '<span class="a95bt ok">已報名</span>' : '<span class="a95bt">立即報名</span>') : `<span class="a95bt ${w ? 'ok' : 'o'}">${w ? '已登記' : '開放時通知我'}</span>`;
    return `<button type="button" class="a95c" data-a95="open|${a.id}" data-a95c="${a.id}"><div class="im ${op ? '' : 'pre'}" style="background-image:url('${a.img}')">${op ? '' : '<span class="a95pill">擴展中｜搶先看</span>'}</div>
      <div class="bd"><div class="ct">＝ ${a.tab}｜${a.plan} ＝</div><b>${a.t}｜${a.s}</b><div class="mt"><span>${meta}</span>${bt}</div></div></button>`;
  }
  function filterSheet() {
    const f = st.tmp, n = ACTS.filter(a => { const o = { ...st }; Object.assign(st, f); const r = match(a); Object.assign(st, o); return r; }).length;
    return `<div class="a95ov" data-a95="close|bg" role="dialog" aria-modal="true" aria-label="篩選活動"><div class="a95sh"><div class="hh"><b>篩選</b><button type="button" data-a95="close|x" aria-label="關閉">✕</button></div>
      <div class="sh">地點</div>${STORES.map(([s, d]) => { const c = s === '高雄民族店' ? ACTS.length : 0; return `<button type="button" class="a95li" data-a95="floc|${s}" aria-pressed="${f.loc === s}"><span class="rd"></span><span><b>${s}</b><small>${d}｜${c ? c + ' 個活動' : '尚無場次'}</small></span></button>`; }).join('')}
      <div class="sh">方案</div><div class="a95pt">${PLANS.map(([p, im]) => `<button type="button" data-a95="fplan|${p}" aria-pressed="${f.plan === p}"><i style="background-image:url('${im}')"></i>${p}</button>`).join('')}</div>
      <div class="sh">狀態</div><div class="a95sg">${['全部', '可報名', '擴展中'].map(x => `<button type="button" data-a95="fstat|${x}" aria-pressed="${f.stat === x}">${x}</button>`).join('')}</div>
      <div class="sh">日期</div><div class="a95sg">${DATES.map(x => `<button type="button" data-a95="fdate|${x}" aria-pressed="${f.date === x}">${x}</button>`).join('')}</div>
      <div class="a95ft"><button type="button" class="lk" data-a95="fclear">清除</button><button type="button" class="btn" data-a95="fapply">看 ${n} 個活動</button></div></div></div>`;
  }
  V.act95 = () => {
    const L = ACTS.filter(a => { const q = st.q; st.q = ''; const r = match(a); st.q = q; return r; }), n = fCount();
    return `${hdr('報名活動')}<div class="scroll" style="padding-top:0;background:#F6F5F4">
      <div class="a95hd"><b>報名活動專區</b><i></i><span>一起來參加豐富的周邊活動吧！</span>
        <label class="a95sb"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#999" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/></svg><input type="search" data-a95q="1" placeholder="搜尋活動，例如：防跌、共煮" value="${esc(st.q)}" aria-label="搜尋活動"></label></div>
      <div class="a95tb" role="tablist">${TABS.map(t => `<button type="button" role="tab" data-a95="tab|${t}" aria-selected="${st.tab === t}">${t}</button>`).join('')}</div>
      <div class="a95fr"><button type="button" class="loc" data-a95="sheet|f" aria-label="選地點"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#D6003A" stroke-width="2" aria-hidden="true"><path d="M12 21s-6-6-6-11a6 6 0 0112 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>${st.loc}<em>⌄</em></button>
        <button type="button" data-a95="sheet|f"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#444" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>篩選${n ? `<span class="n">${n}</span>` : ''}</button></div>
      <div class="a95ls">${L.length ? L.map(a => match(a) ? card(a) : card(a).replace('class="a95c"', 'class="a95c" hidden')).join('') : `<div class="a95none">${st.loc !== '高雄民族店' ? st.loc + '目前尚無場次' : '暫無相關活動'}</div>`}</div></div>${st.sheet === 'f' ? filterSheet() : ''}`;
  };

  // ---------- 活動詳情／擴展中預覽 ----------
  function wantSheet(a) {
    const w = st.w, b = (k, v, arr) => `<button type="button" data-a95="w${k}|${v}" aria-pressed="${arr ? w[k].includes(v) : w[k] === v}">${v}</button>`;
    const bound = !!(window.JJJDL && window.JJJDL.state && (window.JJJDL.state() || {}).bound);
    return `<div class="a95ov" data-a95="close|bg" role="dialog" aria-modal="true" aria-label="開放時怎麼通知你"><div class="a95sh"><div class="hh"><b>開放時怎麼通知你？</b><button type="button" data-a95="close|x" aria-label="關閉">✕</button></div>
      <button type="button" class="a95ck" data-a95="wch|LINE" aria-pressed="${w.ch.includes('LINE')}">${w.ch.includes('LINE') ? '✓ ' : ''}LINE（揪揪｜AI 顧問${bound ? '，已綁定' : '，還沒綁定'}）</button>
      <button type="button" class="a95ck" data-a95="wch|App" aria-pressed="${w.ch.includes('App')}">${w.ch.includes('App') ? '✓ ' : ''}App 通知</button>
      <div class="sh">方便的時段（可複選，幫門市排場次）</div><div class="a95ch">${['週六上午', '週六下午', '週日上午', '週日下午', '平日晚上'].map(x => b('times', x, 1)).join('')}</div>
      <div class="sh">幾位一起來</div><div class="a95ch">${['1–2 位', '3–4 位', '5 位以上'].map(x => b('size', x)).join('')}</div>
      <div class="a95ft"><button type="button" class="btn" data-a95="wsend|${a.id}">確定登記</button></div>
      <div class="muted" style="text-align:center;font-size:.82em;margin-top:8px">可在「會員中心 › 我登記的通知」取消</div></div></div>`;
  }
  V.act95d = () => {
    const a = ACTS.find(x => x.id === st.cur) || ACTS[0], op = isOpen(a), reg = myReg(a.id), w = wanted(a.id);
    const SS = (D && D.sess && D.sess[a.id]) || [];
    const kv = a.kv.map(([k, v, r]) => `<div class="a95kv"><span>${k}</span><span class="${r ? 'r' : ''}">${v}</span></div>`).join('');
    const body = `<div class="a95hero ${op ? '' : 'pre'}" style="background-image:url('${a.img}')">${op ? '' : '<span class="a95pill">擴展中｜搶先看</span>'}</div>
      <div class="card"><b style="font-size:1.08em">${a.t}｜${a.plan}</b><div class="muted" style="font-size:.9em;margin-top:4px">${a.intro}</div></div>
      <div class="card"><div class="muted" style="font-weight:700;font-size:.86em">活動內容${op ? '' : '（預覽）'}</div>${a.steps.map((s, i) => `<div class="a95st"><i>${i + 1}</i><span>${s}</span></div>`).join('')}</div>
      <div class="card">${kv}</div>`;
    let foot;
    if (!op) {
      foot = `<div class="card a95note">目前在擴展期，開放後場次、報名費才會公布；先登記，開放時第一個通知你。</div>
        <div class="s54bar" data-s54bar="1"><div class="s54bl">${want(a.id)} 人想參加</div>${w ? `<button type="button" class="btn ghost" data-a95="wcancel|${a.id}">已登記，開放時通知你（取消）</button>` : `<button type="button" class="btn" data-a95="sheet|w">開放時通知我</button>`}</div>`;
    } else if (reg) {
      const s = SS.find(x => x.id === reg.sess) || {};
      foot = `<div class="card"><div class="a95kv"><span>我的報名</span><span class="r">${esc(s.label || reg.sess)}｜${reg.people} 位</span></div><div class="muted" style="font-size:.84em;margin-top:6px">活動前一天用 LINE 和 App 提醒你；當天到高雄民族店服務台報到。</div></div>
        <div class="s54bar" data-s54bar="1"><div class="s54bl">已報名</div><button type="button" class="btn ghost" data-a95="cancel|${a.id}">取消報名</button></div>`;
    } else {
      foot = `<div class="card"><div class="muted" style="font-weight:700;font-size:.86em">選場次｜高雄民族店</div>${SS.map(s => `<button type="button" class="a95ses" data-a95="sess|${s.id}" aria-pressed="${st.reg.sess === s.id}" ${s.left ? '' : 'disabled'}>${esc(s.label)}<small>${s.left ? '剩 ' + s.left + ' 位' : '已額滿'}</small></button>`).join('')}
        <div class="a95kv" style="border:0;margin-top:6px"><span>人數</span><span class="a95pp"><button type="button" data-a95="pp|-1" aria-label="減少">−</button><b data-a95n="1">${st.reg.people}</b><button type="button" data-a95="pp|1" aria-label="增加">＋</button></span></div></div>
        <div class="s54bar" data-s54bar="1"><div class="s54bl">免費｜送報名好禮</div><button type="button" class="btn" data-a95="reg|${a.id}" ${st.reg.sess ? '' : 'disabled'}>確定報名</button></div>`;
    }
    return `${hdr(op ? '活動詳情' : '活動預覽')}<div class="scroll" style="padding-top:12px">${body}${foot}</div>${st.sheet === 'w' ? wantSheet(a) : ''}`;
  };

  // ---------- 門市店員：活動報名名單 ----------
  let SD = null;
  J.LOAD.a95s = async () => { try { SD = await api('/act95/staff'); } catch (e) { SD = { regs: [], wants: [], sess: {}, want: {} }; } };
  V.a95s = () => {
    const T = { night: '夜間防跌體驗', cook: '三代安心共煮', talk: '老屋安心講座' }, lab = (a, id) => ((SD && SD.sess[a]) || []).find(s => s.id === id);
    const regs = (SD && SD.regs) || [], wants = (SD && SD.wants) || [];
    const dist = a => { const c = {}; wants.filter(w => w.act === a).forEach(w => String(w.times || '').split('、').filter(Boolean).forEach(t => { c[t] = (c[t] || 0) + 1; })); const E = Object.entries(c).sort((x, y) => y[1] - x[1]); return E.length ? E.map(([t, n]) => `${t} ${n}`).join('、') : '還沒有會員選時段'; };
    return `${hdr('活動報名｜高雄民族店')}<div class="scroll" style="padding-top:12px">
      <div class="sec">可報名｜夜間防跌體驗（揪夜安）</div><div class="card">${(SD && SD.sess.night || []).map(s => `<div class="row"><span>${esc(s.label)}</span><b>${s.cap - s.left}／${s.cap} 位</b></div>`).join('')}
        ${regs.filter(r => r.act === 'night').length ? regs.filter(r => r.act === 'night').map(r => `<div class="row" style="font-size:.9em"><span>${esc(r.name || '會員')}｜${esc((lab('night', r.sess) || {}).label || r.sess)}</span><span class="muted">${r.people} 位</span></div>`).join('') : '<div class="muted" style="padding:6px 0">還沒有人報名</div>'}</div>
      <div class="sec">擴展中｜開放時通知我</div>${['cook', 'talk'].map(a => `<div class="card"><div class="row"><b>${T[a]}</b><span class="tag">${(SD && SD.want[a]) || 0} 人想參加</span></div><div class="muted" style="font-size:.86em">會員選的時段：${dist(a)}</div><div class="muted" style="font-size:.8em;margin-top:4px">開放後依登記的時段排場次，系統用 LINE 和 App 通知登記的會員。</div></div>`).join('')}</div>`;
  };

  // ---------- 通知設定：已開放／陸續開放 ----------
  const NS = () => { const n = S.ns || (S.ns = {}); return n; };
  const nsOn = k => NS()[k] !== false;
  const CK = 'jjj_consent', ck = () => { try { return JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { return {}; } };
  const ckSet = (k, v) => { const d = ck(); d[k] = v; try { localStorage.setItem(CK, JSON.stringify(d)); } catch (e) { } };
  let mkOpen = false, mkCk = false;
  const sw = on => `<span class="n95sw ${on ? 'on' : ''}" aria-hidden="true"><i></i></span>`;
  const OPEN = [['svc', '服務進度', '報價送來、門市確認時段、師傅出發、完工'], ['care', '保固與保養提醒', '保固到期前 30、7 天；揪揪保養建議'], ['reply', '門市與社群回覆', '問門市有回覆、社群有人回你'], ['act', '活動與登記通知', '報名結果、報到提醒、擴展中活動開放'], ['monthly', '每月整合摘要', '兩個家的家電、保固與服務紀錄（長輩關懷開放後加入作息）'], ['kid', '孫輩簡化摘要', '孫輩只收到簡化版每月摘要']];
  const CLOSED = [['異常通知', '長輩作息有異狀時立即通知，例如浴室停留太久、早上一直沒有活動'], ['每日平安訊息', '每天早上 9 點告知昨晚與今早狀況']];
  V.nset = () => {
    const bound = !!(window.JJJDL && window.JJJDL.state && (window.JJJDL.state() || {}).bound), mk = !!ck().mkt, cf = NS().cf === 'q' ? 'q' : 'm', care = ph() >= 1;
    const r = S.rules || { bath_min: 30, morning: '10:00' }, rule = `浴室停留超過 ${r.bath_min} 分鐘、早上 ${esc(r.morning)} 前沒有活動`, order = '長輩本人、管理者、第二聯絡人、就近聯絡人；由家人判斷是否撥打 119';
    const row = ([k, t, d]) => `<div class="n95r" data-n95="${k}" role="switch" tabindex="0" aria-checked="${nsOn(k)}"><span><b>${t}</b><small>${d}</small>${k === 'care' ? `<span class="n95fq" role="group" aria-label="保養建議頻率"><button type="button" data-n95cf="m" aria-pressed="${cf === 'm'}">每月</button><button type="button" data-n95cf="q" aria-pressed="${cf === 'q'}">每季</button></span>` : ''}${k === 'act' ? '<span class="n95lk" data-n95go="mynt">我登記的通知 ›</span>' : ''}</span>${sw(nsOn(k))}</div>`;
    // 舊版 nset 的補充（legal4 行銷訊息、s50 提醒頻率、s70care 整區遮罩）都已收進這一頁：放標記讓它們跳過
    return `${hdr('通知設定')}<div class="scroll" style="padding-top:12px"><i data-lgmkt="0" hidden></i><div data-s50k="freq" hidden></div>
      <div class="card n95line"><span><b>LINE 通知</b><small class="${bound ? 'ok' : 'no'}">${bound ? '揪揪｜AI 顧問｜已綁定' : '還沒綁定，收不到 LINE 通知'}</small></span><button type="button" class="btn ${bound ? 'ghost' : ''}" style="width:auto;margin:0;padding:0 14px;min-height:36px" data-go="lineo">${bound ? '管理' : '去綁定'}</button></div>
      <div class="n95g">已開放（${OPEN.length + 1}）</div><div class="card" style="padding:2px 14px">${OPEN.map(row).join('')}
        <button type="button" class="n95r" data-n95mkt="1" role="switch" aria-checked="${mk}"><span><b>行銷訊息（需另外同意）</b><small>優惠、新商品；點數券快到期</small></span>${sw(mk)}</button>
        ${mkOpen && !mk ? `<div class="n95mk"><b>收行銷訊息前請閱讀</b><div style="margin:4px 0">只用你的手機與 LINE 帳號寄送優惠與活動；不影響安全通知與服務進度通知；可以隨時取消。</div><button type="button" class="a95ck" data-n95mkck="1" aria-pressed="${mkCk}">${mkCk ? '✓ ' : ''}我同意收到全國電子與揪居家的行銷訊息</button><button type="button" class="btn" style="margin:6px 0 0" data-n95mkok="1">同意並開啟</button></div>` : ''}</div>
      <div class="n95dash" aria-hidden="true"></div>
      ${care ? `<div class="n95g">長輩關懷（擴展期已開放）</div><div class="card" style="padding:2px 14px">${CLOSED.map(([t, d], i) => i ? `<div class="n95r" data-n95="daily" role="switch" tabindex="0" aria-checked="${NS().daily === true}"><span><b>${t}</b><small>${d}</small></span>${sw(NS().daily === true)}</div>` : `<div class="n95r" style="cursor:default"><span><b>${t}</b><small>${d}</small></span><span class="n95lock" style="background:#FDECF0;color:#D6003A">必要</span></div>`).join('')}
        <div class="muted" style="font-size:.84em;padding:8px 0">判斷規則：${rule}。通知順序：${esc(order)}</div></div>`
      : `<div class="n95g">陸續開放（${CLOSED.length}）<span class="xp">擴展中｜長輩關懷</span></div><div class="card n95off" style="padding:2px 14px">${CLOSED.map(([t, d]) => `<div class="n95r" style="cursor:default"><span><b>${t}</b><small>${d}</small></span><span class="n95lock">擴展中</span></div>`).join('')}
        <div class="muted" style="font-size:.84em;padding:8px 0 4px">判斷規則（${rule}）、通知順序會和長輩關懷一起開放</div>
        <button type="button" class="btn ghost" style="margin:6px 0 10px" data-ntf="x30" data-ntfp="1">${window.JJJNTF && window.JJJNTF.has('x30') ? '已登記，開放時通知你' : '開放時通知我'}</button></div>`}
      <div style="height:20px"></div></div>`;
  };
  const NL0 = J.LOAD.nset; J.LOAD.nset = async () => { if (NL0) await NL0(); if (window.JJJNTF) await window.JJJNTF.load(); };
  const saveNs = async () => { try { const d = await api('/home/prefs', { method: 'PUT', body: { ns: NS() } }); if (S.hh && S.hh.household) S.hh.household.prefs = d.prefs; } catch (e) { } };

  // ---------- 事件 ----------
  document.addEventListener('keydown', e => { const r = e.target.closest && e.target.closest('div[data-n95]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); r.click(); } });
  // 搜尋：不重畫整頁（中文輸入法組字時重畫會打斷），只切換卡片顯示
  document.addEventListener('input', e => {
    const q = e.target.closest && e.target.closest('[data-a95q]'); if (!q) return; st.q = q.value;
    const ls = document.querySelector('.a95ls'); if (!ls) return; let n = 0;
    ls.querySelectorAll('[data-a95c]').forEach(c => { const ok = match(ACTS.find(a => a.id === c.dataset.a95c)); c.hidden = !ok; if (ok) n++; });
    let no = ls.querySelector('.a95none'); if (!n && !no) { ls.insertAdjacentHTML('beforeend', '<div class="a95none">找不到符合的活動</div>'); } else if (n && no) no.remove();
  });
  document.addEventListener('click', async e => {
    const n = e.target.closest('[data-n95],[data-n95cf],[data-n95go],[data-n95mkt],[data-n95mkck],[data-n95mkok]');
    if (n) {
      e.stopPropagation(); const d = n.dataset;
      if (d.n95cf) { NS().cf = d.n95cf; render(); saveNs(); return toast(d.n95cf === 'q' ? '保養建議改成每季最多 1 次' : '保養建議每月最多 1 次'); }
      if (d.n95go) return go(d.n95go);
      if (d.n95mkt) { if (ck().mkt) { ckSet('mkt', null); toast('已取消行銷訊息'); } else mkOpen = !mkOpen; return render(); }
      if (d.n95mkck) { mkCk = !mkCk; return render(); }
      if (d.n95mkok) { if (!mkCk) return toast('請先勾選'); const t = new Date(); ckSet('mkt', `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`); mkOpen = false; mkCk = false; render(); return toast('已開啟行銷訊息'); }
      if (d.n95) { const k = d.n95; NS()[k] = k === 'daily' ? NS().daily !== true : !nsOn(k); render(); saveNs(); return; }
      return;
    }
    const t = e.target.closest('[data-a95]'); if (!t) return;
    const [k, v] = t.dataset.a95.split('|');
    if (k === 'close' && v === 'bg' && e.target !== t) return;
    e.stopPropagation();
    const a = ACTS.find(x => x.id === v);
    if (k === 'tab') { st.tab = v; return render(); }
    if (k === 'open') { if (a.goto) return go(a.goto); st.cur = v; st.reg = { sess: '', people: 2 }; st.sheet = ''; return go('act95d'); }
    if (k === 'sheet') { st.sheet = v; if (v === 'f') st.tmp = { loc: st.loc, plan: st.plan, stat: st.stat, date: st.date }; return render(); }
    if (k === 'close') { st.sheet = ''; return render(); }
    if (k === 'floc') { st.tmp.loc = v; return render(); }
    if (k === 'fplan') { st.tmp.plan = st.tmp.plan === v ? '' : v; return render(); }
    if (k === 'fstat') { st.tmp.stat = v; return render(); }
    if (k === 'fdate') { st.tmp.date = v; return render(); }
    if (k === 'fclear') { st.tmp = { loc: '高雄民族店', plan: '', stat: '全部', date: '不限' }; return render(); }
    if (k === 'fapply') { Object.assign(st, st.tmp); st.sheet = ''; return render(); }
    if (k === 'sess') { st.reg.sess = v; return render(); }
    if (k === 'pp') { st.reg.people = Math.max(1, Math.min(4, st.reg.people + (+v))); return render(); }
    try {
      if (k === 'reg') { D = await api('/act95/reg', { method: 'POST', body: { act: v, sess: st.reg.sess, people: st.reg.people, phase: ph() } }); render(); return toast('報名成功！活動前一天會提醒你'); }
      if (k === 'cancel') { D = await api('/act95/cancel', { method: 'POST', body: { act: v } }); render(); return toast('已取消報名'); }
      if (k === 'wch' || k === 'wtimes') { const key = k === 'wch' ? 'ch' : 'times', L = st.w[key], i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else L.push(v); return render(); }
      if (k === 'wsize') { st.w.size = st.w.size === v ? '' : v; return render(); }
      if (k === 'wsend') { if (!st.w.ch.length) return toast('請至少選一種通知方式'); D = await api('/act95/want', { method: 'POST', body: { act: v, ch: st.w.ch, times: st.w.times, size: st.w.size } }); st.sheet = ''; if (window.JJJNTF) await window.JJJNTF.load(); render(); return toast('已登記，開放時第一時間通知你'); }
      if (k === 'wcancel') { D = await api('/act95/want', { method: 'POST', body: { act: v, on: false } }); if (window.JJJNTF) await window.JJJNTF.load(); render(); return toast('已取消登記'); }
    } catch (er) { toast(er.message); }
  }, true);

  // ---------- 首頁「活動報名」圖示、門市店員活動報名卡 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (!view) return;
    if (v === 'home' && S.me && S.me.role === 'family') {
      const im = view.querySelector('img[src="home/act.png"]');
      if (im && !im.parentElement.classList.contains('a95wrap')) {
        const w = document.createElement('div'); w.className = 'a95wrap'; im.before(w); w.appendChild(im);
        w.insertAdjacentHTML('beforeend', '<button type="button" class="a95hg" data-go="act95" aria-label="活動報名：揪居家活動可報名"><i class="hgdot" aria-hidden="true"></i></button>');
      }
    }
    if (v === 'a1' && S.me && S.me.role === 'advisor') {
      const g = view.querySelector('[data-s93g]'); if (!g || view.querySelector('[data-a95s]')) return;
      g.insertAdjacentHTML('afterend', `<button type="button" class="card a95s" data-a95s="1" data-go="a95s" style="display:block;width:calc(100% - 40px);text-align:left"><div class="row"><b>活動報名｜高雄民族店</b><span class="chev">›</span></div><div class="muted" style="font-size:.86em">夜間防跌體驗報名名單、擴展中活動有多少人想參加</div></button>`);
    }
  });
})();
