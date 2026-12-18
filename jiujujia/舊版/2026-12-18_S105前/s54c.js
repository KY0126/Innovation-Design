// 揪居家｜S54 第二批 B6、B7、B3／B11、B12、B13：依空間逛與賣場評價、品牌頁標籤、揪心願頁、全國電子年度好物大賞、揪感心循環經濟計畫
// B14：揪心願只留社群看板一個入口，公益、企業分頁版型同家庭分頁。
// 用新檔掛在既有畫面上（JJJHOOKS）：線上購物首頁（shop.js）、情境方案頁（scen.js）、揪心願（wall）、家電檔案詳情（appl.js 的 hc）。
// 分數、則數、日期、得獎名單都是示範數字（R6）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, go, hdr } = J;
  const KEY = 'jjj_s54c';
  const st = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 本機空間不足時略過 */ } };
  const dflt = (k, v) => { if (st[k] === undefined) st[k] = v; return st[k]; };
  dflt('tw', 'cat'); dflt('brand', 'Panasonic'); dflt('rtopic', '全部'); dflt('rfil', '全部'); dflt('rsort', '最相關'); dflt('star', 0); dflt('pt', {});
  dflt('wsub', 'fam'); dflt('wline', 'own'); dflt('rl', {}); dflt('pc', { pub: 'all', corp: 'all' }); dflt('wf', 'all'); dflt('rule', false);
  dflt('votes', { night: 'dim' }); dflt('atab', 'vote'); dflt('pub', false); dflt('pick', {});
  const rr = () => { const sc = document.querySelector('.scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('.scroll'); if (s2) s2.scrollTop = y; };
  const IC_OK = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="#1E6B3A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const IC_WARN = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="#7A5300" stroke-width="1.6"/><path d="M8 4.8v3.6M8 11.2v0.1" fill="none" stroke="#7A5300" stroke-width="1.8" stroke-linecap="round"/></svg>';

  // ---------- 賣場評價（揪夜安方案頁；分數與則數是示範數字） ----------
  const DIST0 = { 5: 19, 4: 4, 3: 2, 2: 0, 1: 1 };
  const REVS = [
    { id: 'rv1', m: 'J*****27', s: 5, d: '12/08', ph: ['repair/svc/light_after.jpg'], h: 13, p: [['商品', '半夜不刺眼'], ['師傅施工', '背膠固定，沒有鑽孔'], ['門市服務', '評估很仔細…']] },
    { id: 'rv2', m: 'K*****05', s: 3, d: '12/05', ph: [], h: 4, p: [['師傅施工', '晚到 40 分鐘，但做得好…']], reply: '抱歉讓您久等，已調整排程提醒' },
    { id: 'rv3', m: 'M*****12', s: 5, d: '12/03', ph: ['repair/svc/after.jpg'], h: 6, p: [['商品', '感應靈敏，不用自己接線']] },
    { id: 'rv4', m: 'P*****41', s: 4, d: '11/29', ph: [], h: 3, p: [['價格', '月付划算，希望一次付清有折扣']] },
    { id: 'rv5', m: 'T*****63', s: 5, d: '11/26', ph: ['repair/svc/rail_hall.jpg'], h: 2, p: [['商品', '夜燈亮度夠'], ['門市服務', '到府評估仔細、報價清楚']] },
    { id: 'rv6', m: 'L*****09', s: 1, d: '11/20', ph: [], h: 1, p: [['師傅施工', '預約改期兩次']], reply: '很抱歉，已請店長聯絡您說明並補償排程' },
  ];
  const PHOTOS = ['repair/svc/light_after.jpg', 'repair/svc/after.jpg', 'repair/svc/rail_hall.jpg', 'repair/svc/before.jpg', 'repair/svc/rail_toilet.jpg', 'repair/svc/ceiling_light.jpg', 'repair/svc/light_after.jpg', 'repair/svc/after.jpg', 'repair/svc/rail_hall.jpg', 'repair/svc/before.jpg', 'repair/svc/rail_toilet.jpg'];
  const TOPICS = [
    ['商品', [['亮度剛好，不刺眼', 'rv1', 'J*****27', 1, 14, '半夜不刺眼'], ['感應靈敏', 'rv3', 'M*****12', 1, 9, '感應靈敏，不用自己接線']]],
    ['師傅施工', [['不用鑽孔、會拍前後照片', 'rv1', 'J*****27', 1, 12, '背膠固定，沒有鑽孔'], ['師傅準時', 'rv2', 'K*****05', 0, 8, '晚到 40 分鐘，但做得好…', '有幾則提到晚到']]],
    ['門市服務', [['到府評估仔細、報價清楚', 'rv1', 'J*****27', 1, 11, '評估很仔細…']]],
    ['價格', [['月付划算', 'rv4', 'P*****41', 0, 7, '月付划算，希望一次付清有折扣', '有人希望一次付清有折扣']]],
  ];
  // S93：家人在社群發的「服務評價」（附揪夜安、選星等）存資料庫，算進賣場評價；門市店員在社群回覆會顯示成店家回覆
  const mask = n => { const s = String(n || '揪友'); return s.length <= 1 ? s + '*' : s[0] + '*'.repeat(Math.min(5, s.length - 1)); };
  const dbRevs = () => { const C = window.JJJCOMM; if (!C) return []; return C.posts().filter(p => p.k === '評價' && p.prod === 'yna' && p.stars).map(p => { const rp = C.cms(p.id).filter(c => c.staff)[0];
    return { id: p.id, m: mask(p.name), s: p.stars, d: String(p.at || '').slice(5, 10).replace('-', '/'), ph: [], h: C.helpN(p.id), p: [['評價', p.t + '：' + p.body]], reply: rp && rp.text, rby: rp && (rp.name + '｜' + rp.role), db: 1 }; }); };
  let DIST = DIST0, total = 26, avg = 4.5, ALL = REVS;
  const calc = () => { const D = dbRevs(); DIST = Object.assign({}, DIST0); D.forEach(r => { DIST[r.s]++; }); ALL = D.concat(REVS); total = Object.values(DIST).reduce((a, b) => a + b, 0); avg = Object.entries(DIST).reduce((a, [k, n]) => a + k * n, 0) / total; };
  calc();
  const stars = n => '★'.repeat(n) + '<span class="g">' + '★'.repeat(5 - n) + '</span>';
  // 少於 5 則只列評價，不顯示平均
  const ratingHead = (tot, link) => `<div class="s54chd">${tot >= 5 ? `<b class="n">${avg.toFixed(1)}</b><span class="st">★</span>` : ''}<span class="t">賣場評價（${tot}）</span>${link ? `<button type="button" class="s54clnk" data-s54c="${link}">查看全部</button>` : ''}</div>`;
  const distRows = (act) => [5, 4, 3, 2, 1].map(k => `<button type="button" class="s54cdist${st.star === k ? ' on' : ''}" ${act ? `data-s54c="star|${k}"` : 'tabindex="-1"'} aria-label="${k} 星 ${DIST[k]} 則"><span>${k} 星</span><span class="trk"><span style="width:${Math.round(DIST[k] / Math.max(...Object.values(DIST)) * 100)}%"></span></span><span>${DIST[k]}</span></button>`).join('');
  const ratingBlock = (act, link) => (calc(), '') + `<div class="s54crate">${ratingHead(total, link)}<div>${distRows(act)}</div></div>`;
  let rAll = 0; // 不存本機：每次進頁先看 2 則
  const reviewsBlock = () => {
    const tp = st.rtopic, sh = TOPICS.filter(g => tp === '全部' || g[0] === tp);
    calc(); let L = ALL.filter(r => (st.rfil === '全部' || (st.rfil === '有照片' ? r.ph.length : r.s <= 3)) && (!st.star || r.s === st.star));
    if (st.rsort === '最新') L = L.slice().sort((a, b) => b.d.localeCompare(a.d)); else if (st.rsort === '最多有幫助') L = L.slice().sort((a, b) => b.h - a.h); else if (st.rsort === '星等由低到高') L = L.slice().sort((a, b) => a.s - b.s);
    // S93-12：沒篩選時先列 2 則，按「查看全部」才列全部
    const cut = !rAll && st.rfil === '全部' && !st.star && L.length > 2, L2 = cut ? L.slice(0, 2) : L;
    return `<div class="s54cwrap" data-s54crev="1">${ratingBlock(true, 'all')}
      <div class="s54ctop"><b>大家常提到</b><div class="s54cchips">${['全部', '商品', '師傅施工', '門市服務', '價格'].map(x => `<button type="button" class="${tp === x ? 'on' : ''}" data-s54c="topic|${x}" aria-pressed="${tp === x}">${x}</button>`).join('')}</div>
        <p class="s54csum">多數家人說亮度剛好、不用鑽孔；有幾則提到師傅晚到。</p>
        ${sh.map(([g, items]) => `<div class="s54cgh">${g}</div>${items.map(([tx, id, mk, ok, n, quote, sub]) => `<div class="s54cth"><button type="button" class="s54ctt" data-s54c="pt|${id}${tx}" aria-expanded="${!!st.pt[id + tx]}">${ok ? IC_OK : IC_WARN}<span>${tx}</span></button><button type="button" class="s54cfl" data-s54c="jump|${id}">${mk}</button>${sub ? `<small>${sub}</small>` : ''}${st.pt[id + tx] ? `<div class="s54cdt">共 ${n} 則提到：「${esc(quote)}」</div>` : ''}</div>`).join('')}`).join('')}
        <div class="s54cleg"><span>${IC_OK}多數好評</span><span>${IC_WARN}有人提到待改進</span></div>
        <div class="s54cnote">揪揪整理自 ${total} 則評價，AI 產生，可能有誤；點一項看原文與則數</div></div>
      <div class="s54cph"><div class="s54cpt">完工照片（${PHOTOS.length}）</div><div class="s54cpr">${PHOTOS.slice(0, 3).map((u, i) => `<button type="button" data-s54c="pv|${i}" aria-label="看第 ${i + 1} 張完工照片"><img src="${u}" alt=""></button>`).join('')}<button type="button" class="more" data-s54c="pv|3">+${PHOTOS.length - 3}</button></div></div>
      <div class="s54cfil"><div class="s54cchips">${['全部', '有照片', '3 星以下'].map(x => `<button type="button" class="${st.rfil === x ? 'on' : ''}" data-s54c="rfil|${x}" aria-pressed="${st.rfil === x}">${x}</button>`).join('')}</div>
        <select class="s54csel" data-s54c-sel="rsort" aria-label="排序">${['最相關', '最新', '最多有幫助', '星等由低到高'].map(x => `<option ${st.rsort === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      ${st.star ? `<div class="s54cnote" style="padding:0 16px 6px">只看 ${st.star} 星的評價　<button type="button" class="s54clnk" data-s54c="star|0">看全部</button></div>` : ''}
      ${L2.map(r => `<div class="s54crv" id="s54c-${r.id}"><div class="s54crh"><span class="s54cgray" aria-hidden="true"></span><b>${r.m}</b><span class="h">有幫助（${r.h}）</span></div><div class="s54cst">${stars(r.s)}</div>${r.p.map(([k, v]) => `<div class="s54cln"><span class="k">${k}：</span>${esc(v)}</div>`).join('')}${r.ph.length ? `<div class="s54cthumb">${r.ph.map(u => `<img src="${u}" alt="">`).join('')}</div>` : ''}${r.reply ? `<div class="s54crp"><b>${esc(r.rby || '王小明｜門市店員')}</b>　${esc(r.reply)}</div>` : ''}</div>`).join('') || '<div class="s54cnote" style="padding:14px 16px">沒有符合的評價</div>'}
      ${cut ? `<button type="button" class="s54cmore" data-s54c="rall">查看全部 ${total} 則評價</button>` : ''}
      <div class="s54cwrite">完工驗收後才能寫評價</div></div>`;
  };
  const pvSheet = () => st.pvi == null ? '' : `<div class="s54cpv" data-s54cpv="1"><div class="s54cpvh"><span>完工照片 ${st.pvi + 1}／${PHOTOS.length}</span><button type="button" data-s54c="pvx">關閉</button></div><div class="s54cpvs" id="s54cPvs">${PHOTOS.map(u => `<img src="${u}" alt="師傅拍的施工前後照">`).join('')}</div><div class="s54cpvn">左右滑動看所有評價的照片（師傅拍的施工前後照）</div></div>`;

  // ---------- 線上購物：商品分類｜品牌購物｜依空間逛 ----------
  const BRANDS = ['dyson', 'HITACHI', 'LG 樂金', 'Panasonic', 'SAMSUNG'];
  const pubOn = () => !!st.pub;
  const BR_ITEMS = [{ n: 'LED 感應燈', img: 'home/appl/07.jpg', jj: 1 }, { n: '變頻冷氣', img: 'home/appl/02.jpg', win: 1 }, { n: '浴室暖風機', img: 'home/appl/12.jpg' }, { n: '吸頂燈', img: 'repair/svc/ceiling_light.jpg' }];
  const tagOf = it => it.win && pubOn() ? '年度好物' : it.jj ? '揪居家適用' : '';
  const brandPage = () => `<div class="s54cbc">${BRANDS.map(b => `<button type="button" class="${st.brand === b ? 'on' : ''}" data-s54c="brand|${b}" aria-pressed="${st.brand === b}">${b}</button>`).join('')}</div>
    ${st.brand === 'Panasonic' ? `<div class="s54cgrid">${BR_ITEMS.map(it => { const t = tagOf(it); return `<div class="s54cpc"><img src="${it.img}" alt="">${t ? `<button type="button" class="s54ctag" data-s54c="${t === '年度好物' ? 'award' : 'zone'}">${t}</button>` : '<span class="s54ctag no"></span>'}<b>${it.n}</b><span class="pr">$ 依原 App 售價</span></div>`; }).join('')}</div>` : `<div class="s54cnote" style="padding:16px 20px">${esc(st.brand)} 品牌館依原 App 商品；示範先展開 Panasonic。</div>`}`;
  // S93-11：依空間逛改成格局公版「自己挑」的版型（已開放／陸續開放兩段、虛線），用揪字頭方案名；三種檢視：空間卡片｜長輩困擾｜家的平面圖
  const SP = [['yna', '揪夜安', '臥室到浴室', '半夜起床一路有光、不滑倒', 'j0', 1, '半夜起床怕跌倒', [35, 44]], ['food', '揪食光', '廚房', '爐火、瓦斯、用電有人看著', 'j1', 0, '煮飯忘了關火', [24, 68]], ['tog', '揪團聚', '客廳', '視訊、室溫、每週一通電話', 'j2', 0, '想常看到爸媽', [70, 66]], ['fresh', '揪清爽', '陽台洗衣', '洗好一次收、不用爬高', 'j3', 0, '爬高曬衣服', null], ['all', '揪全家', '全屋', '臥室、廚房、客廳、陽台一次規劃', 'j4', 0, '想一次顧好整個家', null]];
  const spImg = p => `<span class="ph" style="background-image:url(home/plans/63_${p[1]}_情境_無字_v1.jpg)"></span>`;
  const spCard = p => p[5] ? `<button type="button" class="tplc" data-s54c="plan"><span class="ph" style="background-image:url(home/plans/63_${p[1]}_情境_無字_v1.jpg)"></span><span class="tt"><b>${p[1]}</b><span class="tplrole">${p[2]}</span></span><span class="muted">${p[3]}</span><span class="muted">組合價 $3,399 起｜${avg.toFixed(1)}★</span></button>`
    : `<div class="tplc dev" aria-disabled="true">${spImg(p)}<span class="tt"><b>${p[1]}</b><span class="tplrole">${p[2]}</span></span><span class="muted">${p[3]}</span></div>`;
  const spRow = (p, t, s2) => p[5] ? `<button type="button" class="row" data-s54c="plan">${spImg(p)}<span class="m"><b>${t}</b><small>${s2}</small></span><em>已開放</em></button>` : `<div class="row dev" aria-disabled="true">${spImg(p)}<span class="m"><b>${t}</b><small>${s2}</small></span><em>陸續開放</em></div>`;
  const spacePage = () => {
    const v = st.spv || 'c', O = SP.filter(p => p[5]), D = SP.filter(p => !p[5]);
    const seg = `<div class="seg" role="tablist">${[['c', '空間卡片'], ['p', '長輩困擾'], ['m', '家的平面圖']].map(([k, l]) => `<button type="button" role="tab" class="${v === k ? 'on' : ''}" aria-selected="${v === k}" data-s54c="spv|${k}">${l}</button>`).join('')}</div>`;
    const body = v === 'c' ? `<p class="lead">點進去看要裝什麼、評價和價格。</p><div class="sec">已開放（${O.length}）</div><div class="tplg">${O.map(spCard).join('')}</div><div class="tplhr"></div><div class="sec">陸續開放（${D.length}）</div><div class="tplg">${D.map(spCard).join('')}</div>`
      : v === 'p' ? `<p class="lead">從爸媽最常遇到的困擾找方案。</p><div class="sec">已開放（${O.length}）</div>${O.map(p => spRow(p, p[6], `${p[1]}｜${p[2]}`)).join('')}<div class="tplhr" style="margin-bottom:4px"></div><div class="sec">陸續開放（${D.length}）</div>${D.map(p => spRow(p, p[6], `${p[1]}｜${p[2]}`)).join('')}`
      : `<p class="lead">在林媽媽家的平面圖上看，每個空間有哪個方案；紅色＝已開放。</p><div class="map"><img src="home/tpl/A_2d.png" alt="林媽媽家平面圖">${SP.filter(p => p[7]).map(p => p[5] ? `<button type="button" class="pin on" data-s54c="plan" style="left:${p[7][0]}%;top:${p[7][1]}%">${p[1]}<small>${p[2]}</small></button>` : `<span class="pin" style="left:${p[7][0]}%;top:${p[7][1]}%">${p[1]}<small>${p[2]}</small></span>`).join('')}</div><div class="sec" style="padding-top:14px">這個格局沒有的空間</div>${SP.filter(p => !p[7]).map(p => spRow(p, `${p[1]}｜${p[2]}`, p[3])).join('')}`;
    return `<div class="s54csp sp4" data-s54csp="1">${seg}${body}</div>`;
  };
  const shopTabs = () => `<div class="s54ctabs" data-s54ctw="1">${[['cat', '商品分類'], ['brand', '品牌購物'], ['space', '依空間逛']].map(([k, l]) => `<button type="button" role="tab" data-s54c="tw|${k}" aria-selected="${st.tw === k}">${l}</button>`).join('')}</div>`;

  // ---------- 揪心願頁（B3／B11）：沿用原型的心願資料（wall 的 S.topics、wl2d 的做法卡）與 stage2 的標籤、進度條 ----------
  const WMETA = { dim: ['臥室到浴室'], switch: ['臥室'], voice: ['全屋'], mat: ['浴室'] };
  const WORK = { dim: 1, switch: 2, voice: 3, mat: 4 };
  const stOf = t => t.st === 'pre' ? '預購中' : t.c >= t.th ? '季審中' : '集共鳴';
  const wishCard = t => {
    const s = stOf(t), S2 = window.JJJS2, tags = ['居家安全照明'].concat(WMETA[t.id] || []);
    const need = Math.max(0, t.th - t.c);
    const msg = s === '預購中' ? `${t.c} 個家庭也需要｜已通過每季審查，開放預購` : s === '季審中' ? `${t.c} 個家庭也需要｜已達 100 戶，進入每季審查` : `${t.c} 個家庭也需要｜再 ${need} 戶進每季審查`;
    const mk = [20, 50, 100].map(n => `<span class="tk" style="left:${n}%"></span>`).join('');
    const ms = [20, 50, 100].map(n => `<span style="left:${n}%;transform:translateX(${n === 100 ? '-100%' : '-50%'})">${n}${n === 100 ? ' 戶' : ''}</span>`).join('');
    const w = (S.wl2d && S.wl2d.works || []).find(x => x.id === WORK[t.id]);
    const top = `<div class="hd"><b>${esc(t.n)}</b><span class="badge ${s === '預購中' ? 'ok' : s === '季審中' ? 'rv' : 'ye'}">${s}</span></div><div class="muted">${esc(t.d)}</div>`;
    return `<div class="card s54cwc">${w ? `<button type="button" class="s54cwk" data-wk="${w.id}" aria-label="看心願詳細：${esc(t.n)}">${top}</button>` : top}
      <div class="hts">${tags.map(x => `<button type="button" class="ht" data-s54c="htag|${x}">#${x}</button>`).join('')}</div>
      <div class="bar"><i style="width:${Math.min(100, t.c)}%"></i>${mk}</div><div class="ms">${ms}</div><div class="muted" style="font-size:.88em">${msg}</div>
      ${S2 && S2.topicExtra ? S2.topicExtra(t) : ''}
      ${t.st === 'pre' ? `<button class="btn" data-go="pre" style="margin-top:10px">前往預購：可調光感應夜燈組</button>` : `<button class="btn ghost s54cred" data-me="${t.id}" aria-pressed="${!!t.me}">${t.me ? '已表示需要' : '我也需要'}</button>`}</div>`;
  };
  // 公益、企業分頁（B14）：全國電子做過的真實合作（新聞報導），版型與家庭分頁相同
  const PUBS = [
    { t: '一點心意，電亮溫暖｜社區送暖', by: '全國電子 × 華山基金會（2025 年實際合作）', d: '10/1～11/15 民眾把民生用品、全新小家電送到全國電子門市，由華山志工送到需要的長輩家。全國電子多年來已關懷超過 1,000 位長輩。', tags: ['社區送暖', '獨居長輩'], bd: '已完成', k: '已完成', src: '蕃薯藤新聞（2025/10/03）' },
    { t: '花蓮光復鄉｜災區長輩加碼送暖', by: '全國電子 × 華山基金會光復站（2025 年實際合作）', d: '花蓮光復鄉受災後，花蓮區門市另外募集生活用品與營養食品，統一交給華山光復站，由志工送到災區長輩家。', tags: ['災後送暖', '長輩'], bd: '已完成', k: '已完成' },
    { t: '全國傳愛馨，舊換新做公益', by: '全國電子 × 恆隆行（Dyson）× 勵馨基金會（2025 年實際合作）', d: '活動期間每賣出一台 Dyson 新主機，全國電子和恆隆行一起捐 200 元給勵馨，支持婦幼關懷；同時鼓勵舊機回收。', tags: ['舊換新', '循環經濟'], bd: '已完成', k: '已完成' },
  ];
  const CORPS = [
    { t: '行動電源換然一新', by: '全國電子 × PHILIPS（2026 年 8/17～9/30）', d: '帶任何品牌的舊行動電源購買證明或照片到門市，店員確認後，可以用 7 折換購新款；全台 300 多家門市都能辦。', tags: ['汰舊換新', '用電安全'], bd: '已完成', gy: 1, k: '汰舊換新' },
    { t: '家具 × 3C 複合通路', by: '全國電子 × 寶元智造（2026 年）', d: '家具品牌和全國電子合作，把家具和 3C 家電放在一起賣，開出新的通路型態。', tags: ['新品引進', '居家空間'], bd: '已推出', k: '新品引進' },
    { t: '聯名概念店與保健品引進', by: '全國電子 × 三麗鷗、正官庄', d: '全國電子和三麗鷗打造首間 3C 家電聯名概念店，並引進保健品牌，擴大門市的生活品項。', tags: ['新品引進', '異業結盟'], bd: '已推出', k: '新品引進' },
  ];
  const projCard = (kind, i, p, btn) => `<div class="card s54cwc"><div class="hd"><b>${esc(p.t)}</b><span class="badge ${p.bd === '已推出' ? 'ok' : 'gy'}">${p.bd}</span></div><div class="muted" style="font-size:.88em">${esc(p.by)}</div><div class="muted" style="margin-top:4px">${esc(p.d)}</div>
      <div class="hts">${p.tags.map(x => `<span class="ht">#${x}</span>`).join('')}</div><button class="btn ghost s54cred" data-s54c="det|${kind}|${i}">${btn}</button></div>`;
  const ruleRow = (key, txt, more) => `<div class="s54crule">${txt}<button type="button" class="s54clnk" data-s54c="rl|${key}" aria-expanded="${!!st.rl[key]}">規則｜${st.rl[key] ? '收合' : '展開'}</button>${st.rl[key] ? `<div class="muted" style="font-size:.88em;margin-top:6px">${more}</div>` : ''}</div>`;
  const chipRow = (key, items) => `<div class="s54cchips2">${items.map(([k, l, n]) => `<button type="button" class="${st.pc[key] === k ? 'on' : ''}" data-s54c="pc|${key}|${k}" aria-pressed="${st.pc[key] === k}">${l} ${n}</button>`).join('')}</div>`;
  const detSheet = () => {
    if (!S.s54det) return '';
    const [kind, i] = S.s54det.split('|'), p = (kind === 'pub' ? PUBS : CORPS)[+i]; if (!p) return '';
    return `<div class="sheet-bg" data-s54c="dxbg"><div class="sheet" role="dialog" aria-label="${kind === 'pub' ? '活動成果' : '合作內容'}"><div class="hd" style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><b>${esc(p.t)}</b><span class="badge ${p.bd === '已推出' ? 'ok' : 'gy'}">${p.bd}</span></div><div class="muted" style="font-size:.88em;margin-top:2px">${esc(p.by)}</div><p style="margin:10px 0 6px;line-height:1.6">${esc(p.d)}</p><div class="hts">${p.tags.map(x => `<span class="ht">#${x}</span>`).join('')}</div><div class="muted" style="font-size:.85em;margin:10px 0">資料來源：${esc(p.src || '新聞報導')}</div><button type="button" class="btn" data-s54c="dx">關閉</button></div></div>`;
  };
  V.wall = () => {
    const T = S.topics;
    if (!T) return `${hdr('揪心願')}<div class="ld">載入中…</div>`;
    if (!S.wl2d && J.LOAD.wl2) J.LOAD.wl2().then(() => { if (S.stack[S.stack.length - 1] === 'wall') render(); }).catch(() => { });
    const sub = S.wsub || st.wsub, tabs = `<div class="s54ctabs eq" role="tablist">${[['fam', '家庭'], ['pub', '公益'], ['corp', '企業']].map(([k, l]) => `<button type="button" role="tab" data-s54c="wsub|${k}" aria-selected="${sub === k}">${l}<small>　</small></button>`).join('')}</div>`;
    let body = '', cta = '<button class="btn" data-wcreate="1">許一個揪心願</button>';
    if (sub === 'pub') {
      const f = st.pc.pub, L = PUBS.filter(p => f === 'all' || p.k === f);
      cta = '<button class="btn" data-go="wpub">機構發起公益專案</button><div class="muted" style="font-size:.78em;text-align:center;margin-top:4px">陸續開放，點按鈕看說明</div>';
      body = `<div class="s54cpad"><div class="muted s54cone">基金會、社福團體、社區據點發起的專案</div>${ruleRow('pub', '受益戶由立案單位轉介，不公開個人資料。', '公益專案由立案單位發起，全國電子門市協助收件與轉送；受益戶的姓名、住址都不會公開。以下是全國電子過去實際做過的合作。')}
        ${chipRow('pub', [['all', '全部', PUBS.length], ['募集中', '募集中', 0], ['施工中', '施工中', 0], ['已完成', '已完成', PUBS.filter(p => p.k === '已完成').length]])}</div>
        ${L.map((p, i) => projCard('pub', PUBS.indexOf(p), p, '看活動成果')).join('') || '<div class="card muted">這個分類還沒有專案</div>'}
        <div class="pad muted" style="font-size:.85em">以上是全國電子做過的公益合作</div>`;
    } else if (sub === 'corp') {
      const f = st.pc.corp, L = CORPS.filter(p => f === 'all' || p.k === f), n = k => CORPS.filter(p => p.k === k).length;
      cta = '<button class="btn" data-go="wcorp">企業合作提案</button><div class="muted" style="font-size:.78em;text-align:center;margin-top:4px">陸續開放，點按鈕看說明</div>';
      body = `<div class="s54cpad"><div class="muted s54cone">企業、品牌和全國電子一起做的合作專案</div>${ruleRow('corp', '家人可以許願想要的合作，企業也可以提案。', '家人在家庭分頁許下的心願，總部會整理後邀請合適的企業；企業想一起做，按下方「企業合作提案」，由全國電子總部評估。')}
        ${chipRow('corp', [['all', '全部', CORPS.length], ['汰舊換新', '汰舊換新', n('汰舊換新')], ['新品引進', '新品引進', n('新品引進')]])}</div>
        ${L.map(p => projCard('corp', CORPS.indexOf(p), p, '看合作內容')).join('') || '<div class="card muted">這個分類還沒有專案</div>'}`;
    } else {
      const L = T.topics, cnt = k => L.filter(t => k === 'all' || stOf(t) === k).length, f = st.wf;
      const line = st.wline, S2 = window.JJJS2, H = S.hh, W = (H && H.wishes) || [];
      const mine = `<div class="card s54cmine"><b>我家許過的願</b>${W.length ? W.map(w => `<div class="row" style="align-items:flex-start"><span>${esc(w.text)}${w.reply ? `<span class="muted" style="display:block;font-size:.85em">門市回覆：${esc(w.reply)}</span>` : ''}</span><span class="badge ${w.status === '已回覆' ? 'ok' : 'ye'}">${w.status === '已回覆' ? '門市已回覆' : '已送出'}</span></div>`).join('') : '<div class="muted" style="font-size:.88em;margin-top:4px">還沒許過願</div>'}</div>`;
      body = `<div class="s54cpad"><div class="seg" role="group" aria-label="心願路線"><button data-s54c="wline|own" aria-pressed="${line === 'own'}">我家出題</button><button data-s54c="wline|hq" aria-pressed="${line === 'hq'}">全國電子</button></div>
        <div class="muted s54cone">${line === 'own' ? '從自己家遇到的問題出發' : '全國電子出題，揪全國的家庭一起想'}</div></div>${line === 'own' ? mine : ''}
        <div class="s54cpad" style="padding-top:0">${line === 'own' ? `<div class="s54crule">30 天 20 戶、90 天 50 戶、100 戶進每季審查，通過才開放預購。<button type="button" class="s54clnk" data-s54c="rule" aria-expanded="${st.rule}">規則｜${st.rule ? '收合' : '展開'}</button>${st.rule ? '<div class="muted" style="font-size:.88em;margin-top:6px">只顯示整理過的主題，不公開任何家庭的內容。訂閱同場域方案的家庭可按「我也需要」：30 天內 20 戶、90 天內 50 戶、最終 100 戶進入每季審查（市場性、長輩安全、成本），通過才開放預購；逾期封存，相似心願可合併重來。</div>' : ''}</div>
          <div class="s54cchips2">${[['all', '全部'], ['預購中', '預購中'], ['季審中', '季審中'], ['集共鳴', '集共鳴']].map(([k, l]) => `<button type="button" class="${f === k ? 'on' : ''}" data-s54c="wf|${k}" aria-pressed="${f === k}">${l} ${cnt(k)}</button>`).join('')}</div>` : ''}</div>
        ${line === 'own' ? (L.filter(t => f === 'all' || stOf(t) === f).map(wishCard).join('') || '<div class="card muted">這個分類還沒有心願</div>') + (S2 && S2.wallTail ? S2.wallTail() : '') : (S2 && S2.themes ? S2.themes() : '')}`;
    }
    return `${hdr('揪心願')}<div class="scroll" style="padding-top:0">${tabs}${body}<div style="height:8px"></div><div class="s54ccta">${cta}</div></div>${detSheet()}`;
  };

  // ---------- B12 全國電子年度好物大賞（原「揪感心年度好家電／好服務」） ----------
  const CATS = [
    ['night', '半夜安心獎', '讓長輩半夜起床更安全', [['dim', '可調光感應夜燈組', 'home/appl/07.jpg', '4.8 分｜26 則評價'], ['callbell', 'KINYO 床邊呼叫鈴', 'pk/elife/x35d_呼叫鈴_DB-371_v1.jpg', '4.6 分｜18 則評價'], ['heat', '浴室暖風機', 'home/appl/12.jpg', '4.5 分｜15 則評價']]],
    ['easy', '爸媽好上手獎', '長輩不用學就會用', [['callbell', 'KINYO 床邊呼叫鈴', 'pk/elife/x35d_呼叫鈴_DB-371_v1.jpg', '4.6 分｜18 則評價'], ['spk', '語音報平安音箱', 'home/appl/12.jpg', '4.4 分｜12 則評價'], ['rail', '起身扶手', 'home/shop/rail.jpg', '4.7 分｜22 則評價']]],
    ['bath', '浴室防滑獎', '浴室濕滑也站得穩', [['mat', '防滑地墊', 'home/shop/mat.jpg', '4.5 分｜14 則評價'], ['brail', '浴室安全扶手', 'repair/svc/rail_toilet.jpg', '4.7 分｜19 則評價'], ['hot', '浴室暖風機', 'home/appl/12.jpg', '4.5 分｜15 則評價']]],
  ];
  const STAGES = [['入圍提名', '12/1～12/14'], ['網友票選', '12/15～1/15'], ['達人評選', '1/16～1/19'], ['公布', '1/20']];
  const circ = (n, state) => `<span class="s54ccr ${state}">${n}</span>`;
  const circRow = (items, cur, cls) => `<div class="s54cstp ${cls || ''}">${items.map(([t, sub], i) => { const n = i + 1, s = n < cur ? 'dn' : n === cur ? 'cu' : 'td'; return `<div class="c">${circ(n, s)}<div class="t ${s}">${t}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`; }).join('')}</div>`;
  const nVoted = () => CATS.filter(c => st.votes[c[0]]).length;
  window.JJJS54C = { voted: () => nVoted(), tab: (x) => { st.tw = x; save(); } }; // S93-10：導覽切換線上購物分頁
  const catCard = c => {
    const [id, name, desc, ops] = c, v = st.votes[id], sel = st.pick[id] || v;
    return `<div class="card s54cac" data-s54ccat="${id}"><div class="hd"><b>${name}</b><span class="muted">${v ? '已投' : '還沒投'}</span></div><div class="muted">${desc}｜單選</div>
      ${ops.map(([k, n, img, r]) => `<button type="button" class="op" data-s54c="opt|${id}|${k}" role="radio" aria-checked="${sel === k}"><span class="rd${sel === k ? ' on' : ''}"></span><img src="${img}" alt=""><span>${n}<small style="display:block;color:var(--muted);font-size:12px">入圍依據：${r}</small></span></button>`).join('')}
      ${v ? '<div class="muted" style="margin-top:6px">1/15 前可改票</div>' : `<button class="btn" data-s54c="cast|${id}" ${sel ? '' : 'disabled'}>投這一項</button>`}</div>`;
  };
  const awardHead = () => `<div class="card s54cah"><div class="muted">2027 全國電子年度好物大賞｜示範</div><b style="font-size:1.15em">家的溫度，由你票選</b>${circRow(STAGES, 2, 'tm')}</div>`;
  const awardTabs = tab => `<div class="s54ctabs eq" role="tablist">${[['vote', '網友票選組', '四個生活場域'], ['pro', '達人評選組', '十大類別'], ['win', '得獎名單', '1/20 公布']].map(([k, l, s]) => `<button type="button" role="tab" data-s54c="atab|${k}" aria-selected="${tab === k}">${l}<small>${s}</small></button>`).join('')}</div>`;
  const ZONES = [['揪夜安', '臥室到浴室', 'home/plans/63_揪夜安_情境_無字_v1.jpg', 1], ['揪團聚', '客廳', 'home/plans/63_揪團聚_情境_無字_v1.jpg', 0], ['揪食光', '廚房', 'home/plans/63_揪食光_情境_無字_v1.jpg', 0], ['揪清爽', '洗衣陽台', 'home/plans/63_揪清爽_情境_無字_v1.jpg', 0]];
  const EXPERT = [['電腦資訊', '學習與遠距辦公'], ['手機通訊', '長輩好用手機'], ['大型家電', '冰箱、洗衣機'], ['視聽娛樂', '電視、音響'], ['冷暖空調', '省電省荷包'], ['廚房衛浴', '好清潔、防滑'], ['季節家電', '除濕、暖器'], ['生活家電', '夜燈、吸塵'], ['健康美容', '血壓計、按摩'], ['生活百貨', '收納、旅行']];
  V.award = () => {
    const tab = st.atab;
    let body = '';
    if (tab === 'vote') {
      const zOn = ZONES.filter(z => z[3]), zOff = ZONES.filter(z => !z[3]);
      // 12/14 S58 第 5 版：已開放在上、虛線、「陸續開放（N）」、陸續開放灰階 45%
      body = `<div class="s54czg"><div class="sec4 t4">已開放（${zOn.length}）</div>${zOn.map(([n, sp, img]) => `<button type="button" class="card s54cz" data-s54c="zone2"><img src="${img}" alt=""><b>${n}</b><span class="muted">${sp}</span></button>`).join('')}
        <div class="hr4"></div><div class="sec4">陸續開放（${zOff.length}）</div>${zOff.map(([n, sp, img]) => `<div class="card s54cz s54czoff dv"><img src="${img}" alt=""><b>${n}</b><span class="muted">${sp}</span></div>`).join('')}</div>
        <div class="card" style="margin:12px 20px"><b>揪全家｜全屋方案</b><div class="muted" style="font-size:13px;margin-top:2px">四個場域都投完後整理全屋清單</div></div>
        <div class="card" style="margin:0 20px 12px"><b>投票規則</b><div class="muted" style="font-size:13px;line-height:1.6;margin-top:2px">已認證購買的家庭才能投，一戶每類一票，1/15 前可改票。投完一個場域就送 $100 折價券（示範；實際面額由全國電子決定），參加就送，與投給誰無關。1/20 公布後，得獎商品另有優惠。</div></div>`;
    } else if (tab === 'pro') {
      body = `<div class="card" style="margin-top:12px"><b>全國電子全店評選｜揪居家是入口之一</b><div class="muted" style="font-size:13px;margin-top:2px">金牌店長、外部專家與師傅每類選一項，附一句評語（名單由全國電子決定）。與網友票分開計、分開公布。</div><div style="font-size:13px;margin-top:6px">評分加一項「長輩友善」：操作簡單、字大、安全設計</div></div>
        <div class="card" style="margin:12px 20px"><b>師傅獎｜好安裝、好維修</b><div class="muted" style="font-size:13px;margin-top:2px">到府的師傅評分：安裝快不快、要不要鑽孔、零件好不好換</div></div>
        <div class="s54ceg">${EXPERT.map(([n, sub], i) => `<div class="card"><span class="no">${String(i + 1).padStart(2, '0')}</span><span><b>${n}</b><span class="muted">${sub}</span></span></div>`).join('')}</div>
        <div class="card" style="margin:0 20px 12px"><b>到門市看實機</b><div class="muted" style="font-size:13px;margin-top:2px">1/20 公布後，得獎商品放門市體驗區，掃碼看評語並享優惠</div></div>`;
    } else {
      body = st.pub ? `<div class="card" style="margin-top:12px"><b>得獎名單（示範）</b>${CATS.map(c => `<div class="s54cpro"><b>${c[1]}</b><span>${c[3][0][1]}</span></div>`).join('')}<div class="muted" style="font-size:.85em;margin-top:8px">得獎商品進門市體驗區，品牌頁加「年度好物」標籤；得獎服務加在方案頁。</div></div>`
        : `<div class="card" style="margin-top:12px"><b>1/20 公布</b><div class="muted" style="font-size:.88em;margin:2px 0 8px">網友票選與達人評選分開計、分開公布。結果公布前，品牌頁不會出現「年度好物」標籤。</div><button class="btn ghost" data-s54c="pubdemo">示範：模擬公布結果</button></div>`;
    }
    return `${hdr('年度好物大賞')}<div class="scroll" style="padding-top:12px">${awardHead()}${awardTabs(tab)}${body}<div class="s54cnote" style="padding:6px 20px 16px">網友票選與達人評選分開計、分開公布；按讚不算票。日期、入圍名單都是示範。</div></div>`;
  };
  V.awardz = () => {
    const n = nVoted(), done = n === CATS.length;
    return `${hdr('揪夜安｜臥室到浴室')}<div class="scroll" style="padding-top:12px"><div class="card" data-s54czp="1"><div class="muted" style="font-size:13px">全國電子年度好物大賞｜網友票選組</div><b>揪夜安已投 ${n}／3 類</b>${`<div class="s54cstp zp">${CATS.map((c, i) => `<div class="c">${circ(i + 1, st.votes[c[0]] ? 'dn' : 'td')}<div class="t ${st.votes[c[0]] ? 'dn' : 'td'}">${c[1]}</div></div>`).join('')}</div>`}</div>
      ${done ? `<div class="card" data-s54ccoupon="1"><b>揪夜安投完了，送你 $100 折價券</b><div class="muted" style="font-size:13px;margin-top:2px">示範；實際面額由全國電子決定。參加就送，與投給誰無關，已放進你的折價券。</div></div>`
        : `<div class="card"><b>再投 ${CATS.length - n} 類，揪夜安就投完了</b><div class="muted" style="font-size:13px;margin-top:2px">投完送 $100 折價券（參加就送，與投給誰無關）；1/20 公布後，得獎商品另有優惠</div></div>`}
      ${CATS.map(catCard).join('')}<div style="height:12px"></div></div>`;
  };

  // ---------- B13 揪感心循環經濟計畫（家電檔案詳情） ----------
  const STEPS = [['保養延壽', n => `已清洗 ${n} 次`], ['維修', () => '2025 換過電容，保固內免費'], ['要修還是換', () => ''], ['換新，舊機免費回收', () => '買新冷氣時，業者依法免費回收同品項舊機'], ['還堪用就捐出', () => '經公益專案轉給立案機構的長輩家']];
  const kindOf = nm => /冷氣/.test(nm) ? '冷氣' : /洗衣/.test(nm) ? '洗衣機' : /冰箱/.test(nm) ? '冰箱' : /電視/.test(nm) ? '電視' : nm.replace(/^(客廳|臥室|廚房|浴室|陽台)/, '');
  const circular = (nm, years, bad) => {
    const k = kindOf(nm), cur = bad || years >= 8 ? 3 : 1, n = /冷氣/.test(nm) ? 3 : 2;
    const desc = i => i === 2 ? (cur === 3 ? `已用 ${years || '多'} 年${bad ? '、狀況不佳' : '、耗電偏高'}，揪揪建議比較換新` : '壞了先查保固，修理不划算才建議換新') : STEPS[i][1](n);
    const steps = STEPS.map(([t], i) => { const c = i + 1 < cur ? 'dn' : i + 1 === cur ? 'cu' : 'td'; return `<div class="st ${c}"><span class="n">${i + 1}</span><div>${i + 1 === cur ? `<b>${t === '要修還是換' ? '要修還是換？' : t}</b>` : `<span class="tt">${t}</span>`}<small>${desc(i)}</small></div></div>`; }).join('');
    return `<div class="card s54ccir" data-s54ccir="1"><div class="hd"><b>揪感心｜這台${k}的一生</b><button type="button" class="s54clnk" data-s54c="cirx">說明</button></div>
      ${st.cirx ? '<div class="muted" style="font-size:.88em;margin-bottom:6px">把保養、維修、延保、換新含舊機回收、公益捐出串成一條線；順序是先保養延壽、再建議換新。</div>' : ''}${steps}
      <div class="s54cbt"><button type="button" class="btn ghost" data-s4mt="${esc(nm)}">預約保養</button>${cur === 3 && /冷氣|洗衣/.test(nm) ? `<button type="button" class="btn ghost" data-go="cmp3" data-k="${/冷氣/.test(nm) ? 'ac' : 'washer'}">比較換新</button>` : `<button type="button" class="btn ghost" data-go="x28">比較換新</button>`}</div></div>
      <div class="card s54ccir"><b>我家的揪感心紀錄</b><div class="s54ckv"><span><b>5</b>次保養延壽</span><span><b>1</b>台舊機回收</span><span><b>1</b>個公益專案</span></div><div class="muted" style="font-size:.85em">每一筆都換會員點數；公益專案在社群看板的揪心願</div></div>`;
  };
  const LEGAL = '<div class="s54cleg2">本店配合環境部資源循環署廢四機回收服務<br>廢四機回收專線 0800-085717</div>';

  // ---------- 掛到既有畫面 ----------
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    if (S.stack[0] === 'news' && S.me && S.me.role === 'family') { const nv = view.querySelector('nav.nav'); if (nv) { nv.querySelectorAll('button').forEach(b => b.removeAttribute('aria-current')); const b = nv.querySelector('[data-nav="news"]'); if (b) b.setAttribute('aria-current', 'page'); } }
    if (v === 'eshop') {
      const sc = view.querySelector('.scroll'); if (!sc || sc.querySelector('[data-s54ctw]')) return;
      sc.insertAdjacentHTML('afterbegin', shopTabs());
      if (st.tw !== 'cat') { [...sc.children].forEach(n => { if (!n.hasAttribute('data-s54ctw')) n.style.display = 'none'; }); sc.insertAdjacentHTML('beforeend', `<div data-s54cp="1">${st.tw === 'brand' ? brandPage() : spacePage()}</div>`); }
    }
    if (v === 'x35d') {
      const row = view.querySelector('[data-s54ask] [data-s50="prodf|yna"]'); if (!row) return;
      const card = row.closest('[data-s54ask]'); row.remove();
      card.insertAdjacentHTML('beforebegin', reviewsBlock());
      const tb = view.querySelector('[data-x35t="3"]'); if (tb) tb.textContent = `評價 ${avg.toFixed(1)}★`; // 家人新寫的評價算進平均
      if (st.pvi != null) view.insertAdjacentHTML('beforeend', pvSheet());
    }
    if (v === 'wall') { const sc = view.querySelector('.scroll'), bar = view.querySelector('.s54ccta'), fab = view.querySelector('.aifab'); if (sc) sc.style.paddingBottom = '0'; if (bar && fab) { const vb = view.getBoundingClientRect(), bb = bar.getBoundingClientRect(); fab.style.bottom = Math.max(8, Math.round(vb.bottom - bb.bottom + (bb.height - 62) / 2)) + 'px'; } }
    if (v === 'hc') {
      const hd = view.querySelector('.apHd'); if (!hd || view.querySelector('[data-s54ccir]') || /揪夜安設備（門市負責）/.test(hd.textContent)) return;
      const nm = (hd.querySelector('.nm') || {}).textContent || '', yr = (hd.textContent.match(/使用\s*(\d+)\s*年/) || [])[1];
      hd.insertAdjacentHTML('afterend', circular(nm, +yr || 0, /建議換新/.test(hd.textContent)));
      const sc = view.querySelector('.scroll'); if (sc) sc.insertAdjacentHTML('beforeend', LEGAL);
    }
  });

  const view = document.getElementById('view');
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-s54c]'); if (!t) return;
    const [a, x, y] = t.dataset.s54c.split('|'); e.stopPropagation(); e.preventDefault();
    if (a === 'tw') { st.tw = x; save(); rr(); return; }
    if (a === 'spv') { st.spv = x; save(); rr(); return; }
    if (a === 'brand') { st.brand = x; save(); rr(); return; }
    if (a === 'plan') { S.scen = 0; go('x35d'); return; }
    if (a === 'zone') { S.scen = 0; go('x35d'); return; }
    if (a === 'award') { go('award'); return; }
    if (a === 'star') { st.star = +x === st.star ? 0 : +x; save(); rr(); return; }
    if (a === 'rall') { rAll = 1; const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; rr(); const n = document.querySelector('#view .scroll'); if (n) n.scrollTop = y; return; }
    if (a === 'all') { rAll = 1; st.star = 0; st.rfil = '全部'; st.rtopic = '全部'; save(); rr(); return; }
    if (a === 'topic') { st.rtopic = x; save(); rr(); return; }
    if (a === 'pt') { st.pt[x] = !st.pt[x]; save(); rr(); return; }
    if (a === 'jump') { if (!rAll && !document.getElementById('s54c-' + x)) { rAll = 1; const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; rr(); const m = document.querySelector('#view .scroll'); if (m) m.scrollTop = y; } const n = document.getElementById('s54c-' + x); if (n) { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.classList.add('flash'); setTimeout(() => n.classList.remove('flash'), 1500); } return; }
    if (a === 'rfil') { st.rfil = x; save(); rr(); return; }
    if (a === 'pv') { st.pvi = +x; rr(); const s = document.getElementById('s54cPvs'); if (s) s.scrollLeft = s.clientWidth * (+x); return; }
    if (a === 'pvx') { st.pvi = null; rr(); return; }
    if (a === 'wsub') { S.wsub = x; st.wsub = x; save(); render(); return; }
    if (a === 'wline') { st.wline = x; save(); render(); return; }
    if (a === 'wf') { st.wf = x; save(); render(); return; }
    if (a === 'wishgo') { S.wsub = 'fam'; st.wsub = 'fam'; st.wline = 'own'; save(); go('wall'); return; }
    if (a === 'rl') { st.rl[x] = !st.rl[x]; save(); render(); return; }
    if (a === 'pc') { st.pc[x] = y; save(); render(); return; }
    if (a === 'det') { S.s54det = x + '|' + y; render(); return; }
    if (a === 'dx' || (a === 'dxbg' && e.target === t)) { S.s54det = ''; render(); return; }
    if (a === 'dxbg') return;
    if (a === 'rule') { st.rule = !st.rule; save(); render(); return; }
    if (a === 'htag') { if (window.JJJS54B && window.JJJS54B.openBoard) window.JJJS54B.openBoard('night'); return; }
    if (a === 'atab') { st.atab = x; save(); render(); return; }
    if (a === 'zone2') { go('awardz'); return; }
    if (a === 'opt') { if (st.votes[x]) { st.votes[x] = y; save(); toast('已改票'); } else st.pick[x] = y; save(); render(); return; }
    if (a === 'cast') { const p = st.pick[x]; if (!p) return; st.votes[x] = p; delete st.pick[x]; save(); toast(nVoted() === CATS.length ? '揪夜安投完了，$100 折價券已放進「我的折價券」' : '已投票'); render(); return; }
    if (a === 'pubdemo') { st.pub = true; save(); toast('示範：已模擬公布結果'); render(); return; }
    if (a === 'cirx') { st.cirx = !st.cirx; save(); rr(); return; }
  }, true);
  view.addEventListener('change', e => { const s = e.target.closest('[data-s54c-sel]'); if (!s) return; st[s.dataset.s54cSel] = s.value; save(); rr(); });

  if (!document.getElementById('s54cCss')) {
    const s = document.createElement('style'); s.id = 's54cCss'; s.textContent = `
.s54ctabs{display:flex;gap:18px;padding:0 20px;background:var(--card);border-bottom:1px solid var(--line);overflow-x:auto;white-space:nowrap}.s54ctabs.eq{gap:0;padding:0}.s54ctabs.eq button{flex:1;text-align:center}
.s54ctabs button{padding:10px 0;min-height:44px;font-size:15px;color:var(--muted);border:0;background:none;border-bottom:2px solid transparent;margin-bottom:-1px}.s54ctabs button small{display:block;font-size:11px;color:var(--muted);font-weight:400}.s54ctabs button[aria-selected=true]{color:var(--ink);font-weight:600;border-bottom-color:var(--brand)}
.s54csp{padding:0 0 16px}.sp4 .lead{font-size:13px;color:var(--muted);padding:10px 20px 0;margin:0}
.sp4 .seg{display:flex;gap:8px;padding:12px 20px 0}.sp4 .seg button{flex:1;min-height:0;padding:9px 0;border-radius:22px;border:1.5px solid #E8E4E0;background:#fff;font-size:13.5px;color:#555;font-weight:600;margin:0;width:auto}.sp4 .seg button.on{border-color:#D4003C;background:#FFF6F8;color:#D4003C}
.sp4 .tplc .ph{width:100%;aspect-ratio:16/9;border-radius:8px;display:block;background-repeat:no-repeat;background-size:cover;background-position:center}.sp4 .tplc.dev{filter:grayscale(1);opacity:.5;cursor:default}
.sp4 .row{display:flex;gap:12px;align-items:center;background:#fff;border:1.5px solid #E8E4E0;border-radius:14px;padding:8px;margin:0 20px 10px;width:calc(100% - 40px);box-sizing:border-box;text-align:left;font:inherit;color:inherit}.sp4 .row.dev{filter:grayscale(1);opacity:.5}
.sp4 .row .ph{width:96px;height:54px;border-radius:8px;flex:none;background-repeat:no-repeat;background-size:cover;background-position:center}.sp4 .row .m{flex:1;min-width:0}
.sp4 .row b{display:block;font-size:15px}.sp4 .row small{font-size:12px;color:var(--muted)}.sp4 .row em{margin-left:auto;font-style:normal;font-size:11px;border-radius:8px;padding:2px 7px;background:#FDE7EC;color:#D4003C;white-space:nowrap}.sp4 .row.dev em{background:#eee;color:#888}
.sp4 .map{position:relative;margin:4px 20px 0;background:#fff;border:1.5px solid #E8E4E0;border-radius:14px;padding:8px}.sp4 .map img{width:100%;display:block}
.sp4 .pin{position:absolute;transform:translate(-50%,-50%);background:#fff;border:1.5px solid #bbb;color:#888;border-radius:14px;font-size:12px;padding:3px 9px;font-weight:700;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.15);min-height:0;margin:0;width:auto}.sp4 .pin.on{background:#D4003C;border-color:#D4003C;color:#fff}.sp4 .pin small{font-weight:400;opacity:.85;margin-left:3px}
.s54csp .s54crate{background:var(--card);padding:4px 14px 8px;border-radius:0 0 14px 14px}.s54cbtn{display:block;width:100%;box-sizing:border-box;min-height:46px;border:1.5px solid var(--brand);border-radius:6px;background:#fff;color:var(--brand);font-weight:700;font-size:15px;margin:0}.s54csp{background:none}.s54csp>.s54cspc,.s54csp>.s54crate{display:block}
.s54crate{background:var(--card)}.s54chd{display:flex;align-items:baseline;gap:6px;padding:10px 0 4px}.s54chd .n{font-size:26px;font-weight:700;line-height:1}.s54chd .st{color:#F5B400;font-size:15px}.s54chd .t{font-weight:600;font-size:14px}.s54clnk{border:0;background:none;color:var(--brand-ink);font-size:13px;padding:4px 0;min-height:32px;margin-left:auto}.s54crule .s54clnk,.s54cnote .s54clnk{margin-left:6px}
.s54cdist{display:grid;grid-template-columns:34px 1fr 24px;gap:8px;align-items:center;width:100%;border:0;background:none;padding:2px 0;font-size:12.5px;color:var(--muted);min-height:24px;text-align:left}.s54cdist span:last-child{text-align:right}.s54cdist .trk{display:block;height:8px;border-radius:4px;background:#EEE8E6;overflow:hidden}.s54cdist .trk span{display:block;height:100%;background:#F5B400}.s54cdist.on{color:var(--ink);font-weight:600}
.s54cwrap{margin:0 0 8px}.s54cwrap>.s54crate{padding:6px 16px 10px;margin-bottom:8px}
.s54ctop{background:var(--card);padding:12px 16px;margin-bottom:8px}.s54cchips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.s54cchips button{border:1px solid var(--line);background:#fff;border-radius:16px;min-height:32px;padding:0 11px;font-size:12.5px}.s54cchips button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.s54csum{margin:6px 0;font-size:13.5px;line-height:1.55}.s54cgh{margin-top:12px;font-size:12.5px;color:var(--muted);border-bottom:1px solid var(--line);padding-bottom:3px}
.s54cth{display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 8px;border-bottom:1px solid var(--line);padding:2px 0}.s54ctt{display:flex;gap:8px;align-items:center;border:0;background:none;text-align:left;min-height:40px;font-size:14px;padding:0}.s54cfl{border:0;background:none;color:#1F4E86;text-decoration:underline;font-size:12px;min-height:32px}.s54cth small{grid-column:1/3;margin:-4px 0 6px 22px;color:var(--muted);font-size:12px}.s54cdt{grid-column:1/3;background:var(--bg);border-radius:8px;padding:6px 10px;margin:2px 0 8px 22px;font-size:12.5px}
.s54cleg{display:flex;gap:14px;margin-top:12px;font-size:12px;color:var(--muted)}.s54cleg span{display:flex;gap:4px;align-items:center}.s54cnote{font-size:12px;color:var(--muted);line-height:1.5;margin-top:6px}
.s54cph{background:var(--card);padding:12px 16px;margin-bottom:8px}.s54cpt{font-size:13px;color:var(--muted);margin-bottom:8px}.s54cpr{display:flex;gap:8px}.s54cpr button{width:64px;height:64px;border:0;border-radius:8px;padding:0;overflow:hidden;background:#EEE8E6;font-size:14px;color:var(--muted)}.s54cpr img{width:100%;height:100%;object-fit:cover;display:block}
.s54cfil{display:flex;justify-content:space-between;align-items:center;background:var(--card);padding:6px 16px;border-bottom:1px solid var(--line)}.s54cfil .s54cchips{margin:4px 0}.s54csel{min-height:34px;border:1px solid var(--line);border-radius:16px;background:#fff;font-size:12.5px;padding:0 8px}
.s54crv{background:var(--card);padding:12px 16px;border-bottom:1px solid var(--line)}.s54crv.flash{outline:2px solid var(--brand);outline-offset:-2px}.s54crh{display:flex;align-items:center;gap:8px;font-size:14px}.s54crh .h{margin-left:auto;font-size:12.5px;color:var(--muted)}.s54cgray{width:28px;height:28px;border-radius:50%;background:#E4DEDC;flex:none}
.s54cst{color:#F5B400;font-size:14px;margin:4px 0;letter-spacing:1px}.s54cst .g{color:#D9D2CF}.s54cln{font-size:13.5px;line-height:1.6}.s54cln .k{color:var(--muted)}.s54cthumb{display:flex;gap:6px;margin-top:8px}.s54cthumb img{width:56px;height:56px;object-fit:cover;border-radius:6px}.s54crp{margin-top:8px;background:var(--bg);border-radius:8px;padding:8px 10px;font-size:12.5px}
.s54cmore{display:block;width:calc(100% - 32px);margin:10px 16px 0;min-height:44px;border:1.5px solid var(--brand);border-radius:8px;background:#fff;color:var(--brand);font-weight:700;font-size:14.5px}
.s54cwrite{margin:12px 16px;border:1px solid var(--line);border-radius:8px;background:var(--card);padding:12px;text-align:center;font-size:13.5px;color:var(--muted)}
.s54cpv{position:absolute;inset:0;z-index:40;background:rgba(20,16,16,.92);display:flex;flex-direction:column;color:#fff}.s54cpvh{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;font-size:14px}.s54cpvh button{border:1px solid #fff;background:none;color:#fff;border-radius:6px;min-height:36px;padding:0 14px}.s54cpvs{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.s54cpvs img{flex:none;width:100%;object-fit:contain;scroll-snap-align:center}.s54cpvn{padding:12px 16px 24px;font-size:12.5px;color:#D9D2CF;text-align:center}
.s54cbc{display:flex;flex-wrap:wrap;gap:6px;padding:12px 16px 4px}.s54cbc button{border:1px solid var(--line);background:#fff;border-radius:16px;min-height:34px;padding:0 12px;font-size:13px}.s54cbc button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.s54cgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 16px}.s54cpc{background:var(--card);border-radius:12px;padding:10px;font-size:14px}.s54cpc img{width:100%;height:104px;object-fit:cover;border-radius:8px;display:block}.s54cpc b{display:block;font-weight:600;margin-top:2px}.s54cpc .pr{font-size:12.5px;color:var(--muted)}
.s54ctag{display:inline-block;margin-top:8px;min-height:24px;border:1px solid var(--brand);border-radius:4px;background:#fff;color:var(--brand);font-size:11.5px;padding:0 7px}.s54ctag.no{border-color:transparent;height:24px}
.s54cpad{padding:12px 20px 0}.s54cone{font-size:13px;margin:6px 0 8px}.s54crule{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:8px 12px;font-size:13px;line-height:1.5}
.s54cchips2{display:flex;gap:6px;margin:10px 0 8px;overflow-x:auto}.s54cchips2 button{flex:1;white-space:nowrap;border:1.5px solid var(--line);background:#fff;border-radius:10px;min-height:38px;font-size:13px;padding:0 6px}.s54cchips2 button.on{background:var(--brand-soft);border-color:var(--brand);color:var(--brand-ink);font-weight:600}
.s54cwk{display:block;width:100%;text-align:left;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}.s54cwk .muted{display:block}.s54cwc .hd,.s54cac .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.s54cwc .hts{margin-top:6px}.s54cwc .ht{border:0;font:inherit;font-size:12px;padding:2px 9px;border-radius:12px;background:var(--brand-soft);color:var(--brand-ink);margin-right:6px;min-height:28px}
.s54cwc .bar{position:relative;height:8px;border-radius:4px;background:#EEE8E6;margin:12px 0 4px}.s54cwc .bar i{display:block;height:100%;background:var(--brand);border-radius:4px}.s54cwc .tk{position:absolute;top:-3px;width:2px;height:14px;background:#3D3A40;opacity:.35}.s54cwc .ms{position:relative;height:1.3em;font-size:.75em;color:var(--muted)}.s54cwc .ms span{position:absolute;white-space:nowrap}.s54cwc .ms span:first-child{left:0}
.badge{font-size:12px;padding:2px 9px;border-radius:12px;white-space:nowrap}.badge.ok{background:#E4F3EA;color:#1E6B3A}.badge.ye{background:#FFF0C2;color:#7A5300}.badge.rv{background:#E5EEF9;color:#1F4E86}.badge.gy{background:#ECE8E6;color:#5C5656}
.s54cred{background:#fff!important;color:var(--brand)!important;border:1.5px solid var(--brand)!important}
.s54ccta{position:sticky;bottom:0;z-index:5;background:var(--bg);padding:10px 84px 12px 20px}.s54ccta .btn{margin:0}
.s54cah .s54car{display:flex;justify-content:space-between;margin-top:8px;font-size:13px}.s54cac .op{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;border-top:1px solid var(--line);padding:8px 0;min-height:52px;font-size:14.5px;text-align:left}.s54cac .op img{width:36px;height:36px;border-radius:6px;object-fit:cover}.s54cac .rd{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #CFC7C4;background:#fff}.s54cac .rd.on{border-color:var(--brand);background:radial-gradient(var(--brand) 45%,#fff 50%)}
.s54cstp{display:flex;position:relative;margin:10px 0 2px}.s54cstp:before{content:"";position:absolute;left:12.5%;right:12.5%;top:13px;height:1.5px;background:#D9D2CF}.s54cstp.zp:before{left:16.7%;right:16.7%}.s54cstp .c{flex:1;text-align:center;position:relative}.s54ccr{display:inline-flex;width:26px;height:26px;border-radius:50%;border:1.5px solid #D9D2CF;box-sizing:border-box;align-items:center;justify-content:center;font-size:13px;background:#fff;color:#B9B2B2;position:relative;z-index:1}.s54ccr.dn{background:var(--brand);border-color:var(--brand);color:#fff}.s54ccr.cu{border-color:var(--brand);color:var(--brand);box-shadow:0 0 0 3px #FDE7EC}.s54cstp .t{font-size:12.5px;margin-top:4px;line-height:1.3;color:#B9B2B2}.s54cstp .t.dn{color:#3A3333}.s54cstp .t.cu{color:var(--ink);font-weight:700}.s54cstp .sub{font-size:11px;color:var(--muted)}
.s54czg{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px 20px 0}.s54cz{margin:0;padding:10px;text-align:left;border:0;font:inherit;color:inherit;display:block;width:100%;box-sizing:border-box}.s54cz img{width:100%;aspect-ratio:16/9;height:auto;object-fit:cover;border-radius:8px;display:block}.s54cz b{display:block;margin-top:6px}.s54cz .muted{font-size:12px;display:block}.s54cz.s54czoff{color:#8E8787}.s54cz.s54czoff>.xpl{top:38px}.s54cz.s54czoff img{filter:grayscale(1);opacity:.55}.s54cz .ex{display:block;font-size:12px;margin-top:8px;color:#8E8787}
.s54ceg{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 20px 12px}.s54ceg .card{margin:0;padding:10px 12px;display:flex;gap:10px;align-items:center}.s54ceg .no{color:var(--muted);font-size:13px;width:20px}.s54ceg b{display:block;font-size:14.5px}.s54ceg .muted{font-size:12px;display:block}
.s54cmore{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13.5px}.s54cpro{display:flex;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding:8px 0;font-size:13.5px}.s54cpro .muted{text-align:right;font-size:12.5px}
.s54ccir .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.s54ccir .st{display:flex;gap:10px;align-items:flex-start;padding:6px 0;position:relative}.s54ccir .st small{display:block;font-size:12.5px;color:var(--muted)}.s54ccir .st .tt{display:block}
.s54ccir .n{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:14px;border:1.5px solid #D9D2CF;color:#B9B2B2;background:#fff;box-sizing:border-box}.s54ccir .dn .n{background:var(--brand);border-color:var(--brand);color:#fff}.s54ccir .dn .tt{color:#3A3333}.s54ccir .cu .n{border-color:var(--brand);color:var(--brand);box-shadow:0 0 0 3px #FDE7EC}.s54ccir .td .tt,.s54ccir .td small{color:#B9B2B2}
.s54cbt{display:flex;gap:10px;margin-top:10px}.s54cbt .btn{margin:0;flex:1}.s54ckv{display:flex;justify-content:space-around;text-align:center;margin:10px 0;font-size:12.5px;color:var(--muted)}.s54ckv b{display:block;font-size:24px;color:var(--ink)}
.s54cleg2{margin:4px 20px 24px;font-size:16px;line-height:1.6;color:var(--muted)}`;
    document.head.appendChild(s);
  }
})();
