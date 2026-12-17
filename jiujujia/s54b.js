// 揪居家｜S54 第二批 B1～B5、B8～B10：最新的四個分頁、揪居家社群（推薦／追蹤／看板）、看板內頁、貼文內頁、個人頁、預設頭貼
// 沿用 s50.js 的發文表單（cmw）與資料（JJJS50.st.posts）；看板、貼文、留言的畫面換成 12/11 定案示意的版型。
// 規則：貼文最多兩行（名字＋一個徽章）；拿掉已認證標籤；只留揪揪一顆圓鈕；揪揪要有人 @揪揪 才回覆。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, go, hdr } = J;
  const S50 = window.JJJS50;
  const KEY = 'jjj_s54b';
  const st = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 本機空間不足時略過 */ } };
  const dflt = (k, v) => { if (st[k] === undefined) st[k] = v; return st[k]; };
  dflt('solved', { p7: 'c1' }); dflt('follow', { night: true, ac: true }); dflt('helped', {}); dflt('cms', {}); dflt('badgeOn', 'night'); dflt('tab', 'share');
  dflt('nc', { share: '全部分類', vid: '全部分類', act: '全部活動' }); dflt('csub', 'rec'); dflt('bsort', 'hot'); dflt('bkind', '全部'); dflt('csort', 'hot');
  dflt('open', {}); dflt('openB', { home: true, ac: true }); dflt('pf', '全部看板');
  const MEMBER_NO = '3825', MY_SLOT_DEFAULT = 5;
  // 貼文內頁有固定留言列、個人頁與看板內頁不放圓鈕（全 App 只留揪揪一顆，不蓋住按鈕）
  ['cmb', 'cmp', 'cmu', 'cmjj'].forEach(v => { if (window.JJJAI && !window.JJJAI.HIDE.includes(v)) window.JJJAI.HIDE.push(v); });
  // 看板：揪居家一個、商品分類一個、服務分類兩個（試點開 4 個）
  const BOARDS = [['night', '居家安全照明'], ['ac', '冷暖空調'], ['ship', '配送與安裝'], ['fix', '維修與清潔']];
  if (S50 && S50.BOARDS) { S50.BOARDS.length = 0; BOARDS.forEach(b => S50.BOARDS.push(b)); }
  const bName = id => (BOARDS.find(b => b[0] === id) || [0, '居家安全照明'])[1];
  const KINDS = ['全部', '案例', '問答', '影音', '評價'];

  // ---------- 預設頭貼：揪揪一家人 5 個角色 × 4 種底色 ＝ 20 款（角色裁自 home/jiu_family.png） ----------
  const CHAR = ['揪阿公', '揪阿嬤', '揪爸', '揪媽', '揪妹'], CX = [85, 240, 405, 565, 865];
  const BG = ['#F6D6D0', '#D3E8F5', '#D8EFD6', '#FBE7A8'];
  const av = (slot, px, attr) => {
    const c = Math.floor(slot / 4) % 5, b = slot % 4, f = px / 230;
    return `<span class="s54bav" ${attr || ''} style="width:${px}px;height:${px}px;background-color:${BG[b]};background-size:${Math.round(945 * f)}px auto;background-position:${Math.round(-(CX[c] - 115) * f)}px ${Math.round(-62 * f)}px" role="img" aria-label="${CHAR[c]}"></span>`;
  };
  const pool = g => g === 'm' ? [0, 2] : g === 'f' ? [1, 3, 4] : [0, 1, 2, 3, 4];
  const slotFor = (no, g) => { const p = pool(g), c = p[Number(no) % p.length]; return c * 4 + (Number(no) >> 1) % 4; };
  const mySlot = () => st.av != null ? st.av : (S.me && S.me.gender ? slotFor(MEMBER_NO, S.me.gender) : MY_SLOT_DEFAULT);
  window.JJJS54B = { av, slotFor, CHAR, BG, pool, openBoard: id => { st.board = id; st.bkind = '全部'; save(); go('cmb'); } };

  // ---------- 人物 ----------
  const myName = () => st.name || '揪友 ' + MEMBER_NO;
  const PEOPLE = {
    me: { get name() { return myName(); }, slot: 0, mine: 1 },
    wang: { name: '王小明', role: '門市店員', img: 'home/av/wang.png', store: '高雄民族店', skills: ['夜間動線照明規劃', '長輩陪同說明', '智慧設備相容性'] },
    wu: { name: '吳師傅', role: '師傅', spec: '室內配線乙級', img: 'home/av/tech.png', store: '高雄民族店' },
    jiu: { name: '揪揪｜AI 顧問', img: 'home/jiujiu_ai.png', ai: 1 },
    off: { name: '官方', img: 'home/jiujiu_ai.png' },
    an: { name: '小安', role: '校園大使', coop: 1, slot: 11 },
    chen: { name: '小陳的女兒', slot: 6 },
    m5071: { name: '揪友 5071', slot: 13 }, m2214: { name: '揪友 2214', slot: 2 }, m6407: { name: '揪友 6407', slot: 17 }, m7712: { name: '揪友 7712', slot: 8 },
  };
  const P = k => PEOPLE[k] || PEOPLE.m5071;
  const slotOf = k => k === 'me' ? mySlot() : (P(k).slot || 0);
  const roleTail = k => { const p = P(k); return p.role ? '｜' + p.role : ''; };
  const whoName = k => { const p = P(k); return esc(p.name) + (k === 'wu' ? '｜' + p.spec : roleTail(k)); };
  const avOf = (k, px) => { const p = P(k); const at = `data-s54b="prof|${k}" `; if (p.img) return `<img class="s54bav img" ${p.ai ? 'data-s54b="jj"' : p.role ? at : ''} src="${p.img}" alt="" style="width:${px}px;height:${px}px">`; return av(slotOf(k), px, `data-s54b="prof|${k}"`); };

  // ---------- 成就徽章（參考 Dcard：各看板分開算、14 天效期、一次顯示一個、可隱藏） ----------
  const BADGES = ['新來報到', '好幫手', '最佳解答', '熱心解惑', '實拍分享'];
  const ACH = () => [{ b: 'night', badge: '新來報到', left: 9 }, { b: 'ac', badge: '好幫手', left: 3 }];
  const myBadgeFor = b => { const a = ACH().find(x => x.b === b); return a && st.badgeOn === b ? a.badge : ''; };

  // ---------- 貼文資料 ----------
  const solvedOf = p => st.solved[p.id] || null;
  const SEED = [
    { id: 'p1', b: 'night', k: '案例', au: 'chen', badge: '實拍分享', age: '2 天', t: '臥室到浴室裝感應夜燈，半夜不用摸黑', body: '媽媽一晚起來兩次，以前要摸牆找開關……', img: 'pk/p_nightlight.jpg', prod: 'yna', help: 13, cm: 4, top: [['wang', '謝謝分享！']], cms: [] },
    { id: 'p2', b: 'ac', k: '影音', au: 'an', age: '5 天', t: '冷氣濾網 60 秒拆洗', body: '', img: 'pk/p_doorsensor.jpg', help: 20, cm: 2, cms: [] },
    { id: 'p7', b: 'night', k: '問答', au: 'me', age: '1 天', t: '走道 5 公尺要裝幾顆感應夜燈？', body: '媽媽家走道不長，但有一個轉角。', help: 8, cm: 14, ai: 1,
      top: [['wang', '每 2～3 公尺一顆，轉角加一顆'], ['jiu', '依揪夜安標準安裝包']],
      cms: [
        { id: 'c0', fl: 'B3', au: 'me', text: '@揪揪 幫我整理大家的建議，我家走道有一個轉角', help: 0, jiu: { text: '依揪夜安標準安裝包：臥室床邊一顆、走道每 2～3 公尺一顆，轉角加一顆。', help: 9 } },
        { id: 'c1', fl: 'B1', au: 'wang', text: '一般每 2～3 公尺一顆，轉角加一顆；到府量測後再定位置。', help: 21, rep: [['me', '轉角那顆要多高？'], ['wang', '離地約 30 公分，不刺眼。'], ['me', '好，謝謝！']] },
        { id: 'c2', fl: 'B2', au: 'wu', text: '先裝床邊和浴室門口，走道看亮度再補。', help: 12, badge: '好幫手' }] },
    { id: 'p8', b: 'night', k: '問答', au: 'm5071', age: '3 天', t: '此問題涉及自行改電線，內容已收合', body: '', fold: 1, top: [['off', '請勿自行改電線，可預約師傅到府評估']], help: 0, cm: 1, cms: [] },
    { id: 'p3', b: 'ac', k: '問答', au: 'me', age: '4 天', t: '冷氣多久要洗一次？', body: '家裡冷氣用了 6 年，開起來有味道。', help: 5, cm: 3, top: [['wu', '有味道多半是散熱片發霉，深層清洗後會改善。']], cms: [{ id: 'c1', fl: 'B1', au: 'wu', text: '有味道多半是散熱片發霉，深層清洗後會改善。', help: 6 }] },
    { id: 'p5', b: 'fix', k: '評價', au: 'm6407', badge: '熱心解惑', age: '6 天', t: '冷氣清洗：準時、會拍清洗前後照片', body: '師傅先鋪防水布，洗完傳了前後對比照，30 天內有問題可以回來找。', prod: 'acw', help: 6, cm: 2, top: [['wang', '謝謝！有任何問題 30 天內直接在「我的服務」報修。']], cms: [] },
    { id: 'p9', b: 'ship', k: '問答', au: 'm7712', age: '1 天', t: '大型家電配送可以指定時段嗎？', body: '想請爸媽在家時再送。', help: 1, cm: 0, cms: [] },
  ];
  const PRODS = { yna: '揪夜安組合包｜組合價 $3,399 起', acw: '冷氣深層清洗　單台示範價' };
  const PGO = { yna: 'x35d', acw: 'rb' };
  const PRN = k => PRODS[k] || ((window.JJJCOMM && window.JJJCOMM.prod(k)) || { n: '商品' }).n;
  // S93：貼文、留言、有幫助改讀資料庫（comm.js 快取 store13.js），別人（含門市店員、師傅）發的也看得到
  const CM = () => window.JJJCOMM;
  const who = (uid, name, role) => { if (!uid) return 'm5071'; const k = 'u' + uid; if (!PEOPLE[k]) PEOPLE[k] = role === '門市店員' ? { name, role, img: 'home/av/wang.png', store: '高雄民族店' } : role === '師傅' ? { name, role, img: 'home/av/tech.png', store: '高雄民族店' } : { name, slot: uid % 18 }; return k; };
  const userPosts = () => ((S50 && S50.uposts && S50.uposts()) || []).map(u => ({ id: u.id, b: BOARDS.some(x => x[0] === u.b) ? u.b : 'fix', k: u.k === '評價' ? '評價' : u.k, au: u.mine ? 'me' : who(u.uid, u.name, u.role), age: CM() ? CM().ago(u.at) : '剛剛', t: u.t, body: u.body, fold: u.fold, prod: u.prod, stars: u.stars, help: 0, cm: 0, top: (u.rep || []).slice(0, 1).map(r => [r[0] === '官方' ? 'off' : 'wang', r[2]]), cms: [] }));
  const allPosts = () => userPosts().concat(SEED);
  window.JJJS54B.posts = allPosts; window.JJJS54B.cmN = p => cmN(p); window.JJJS54B.helpN = p => helpN(p); window.JJJS54B.who = k => whoName(k);
  const postBy = id => allPosts().find(p => p.id === id) || SEED[2];
  const extraCms = id => CM() ? CM().cms(id).map(c => ({ id: c.id, au: c.mine ? 'me' : who(c.uid, c.name, c.role), text: c.text, help: 0, jiu: c.jiu || undefined })) : (st.cms[id] || []);
  const allCms = p => { const b = (p.cms || []).length; return (p.cms || []).concat(extraCms(p.id).map((c, i) => Object.assign({ fl: 'B' + (b + i + 1) }, c))); };
  const HP = k => CM() ? CM().helped(k) : !!st.helped[k], HN = k => CM() ? CM().helpN(k) : (st.helped[k] ? 1 : 0);
  const status = p => {
    if (p.k !== '問答' || p.fold) return '';
    if (solvedOf(p)) return '已解決';
    return allCms(p).filter(c => c.au !== 'me' || c.jiu).length || (p.top && p.top.length) ? '討論中' : '待回答';
  };
  const stTag = p => { const s = status(p); return s ? `<span class="s54bst ${s === '已解決' ? 'ok' : s === '討論中' ? 'mid' : 'wt'}">#${s}</span>` : ''; };
  const badgeOf = p => p.au === 'me' ? myBadgeFor(p.b) : (p.badge || '');
  const prodChip = p => p.prod ? `<div class="s54bprod">附方案：${esc(PRN(p.prod))}</div>` : '';
  const helpN = p => p.help + HN(p.id);
  const cmN = p => Math.max(p.cm || 0, allCms(p).length);

  // 貼文卡（兩行：第一行名字，第二行一個徽章；再下一行灰字：看板．類型．時間）
  const postCard = (p, showBoard) => {
    const bd = badgeOf(p), meta = [showBoard === false ? '' : bName(p.b), p.k, p.age].filter(Boolean).join('．');
    const top = (p.top || []).map(([k, tx]) => `<div class="s54brp"><b>${whoName(k)}</b>${P(k).ai ? ' <span class="tg">直接回答</span>' : ''}　${esc(tx)}</div>`).join('');
    return `<div class="s54bpost" data-s54b="post|${p.id}" role="button" tabindex="0">${avOf(p.au, 36)}
      <div class="s54bpm"><div class="s54bnm"><b>${whoName(p.au)}</b>${P(p.au).coop ? ' <span class="s54bco">合作</span>' : ''}</div>${bd ? `<span class="s54bbd">${esc(bd)}</span>` : ''}
        <div class="s54bmeta">${esc(meta)}${stTag(p) ? ' ' + stTag(p) : ''}</div>
        ${p.fold ? '<div class="s54bt s50fold">此問題涉及自行改電線，內容已收合</div>' : `<div class="s54bt">${esc(p.t)}</div>`}${p.body && !p.fold ? `<div class="s54bbody">${esc(p.body)}</div>` : ''}
        ${p.img && !p.fold ? `<img class="s54bimg" src="${p.img}" alt="">` : ''}${p.prod ? prodChip(p) : ''}${top}
        ${p.fold ? '' : `<div class="s54bact"><span>有幫助 ${helpN(p)}</span><span>留言 ${cmN(p)}</span><span>分享</span></div>`}</div></div>`;
  };

  // ---------- B9 看板分類（看板目錄；上面一張揪心願入口卡） ----------
  const GROUPS = [
    ['sh', '揪居家'],
    ['g', 'home', '居家安全', '照明｜防跌｜長輩照顧', [['night', '居家安全照明', '夜燈、走道、門檻提示']], '陸續開放：防跌與扶手、長輩照顧與補助'],
    ['sh', '商品分類（同官網）'],
    ['g', 'ac', '冷暖空調', '變頻冷氣、空調設備', [['ac', '冷暖空調', '清洗週期、異味、耗電']]],
    ['soon', '大型家電', '冰箱｜洗衣機｜洗乾衣機'], ['soon', '廚房衛浴', '熱水器｜洗碗機｜微波爐'], ['soon', '生活與季節家電', '除濕機｜空氣清淨機｜掃拖機器人'], ['soon', '視聽娛樂', '電視｜影音設備'],
    ['ask', '健康美容、電腦資訊與手機通訊', '暫不開社群，可問門市'],
    ['sh', '服務分類（同官網）'],
    ['b', 'ship', '配送與安裝', '預約、到府、施工'], ['b', 'fix', '維修與清潔', '報修、冷氣清洗、修繕'],
    ['dm', '保固與客服', '牽涉訂單與個資，不開公開看板'],
  ];
  const fbtn = id => `<button type="button" class="${st.follow[id] ? 's54bfb on' : 's54bfb'}" data-s54b="follow|${id}">${st.follow[id] ? '已追蹤' : '追蹤'}</button>`;
  const dirHtml = () => `<button type="button" class="s54bwish" data-s54c="wishgo"><span><b>揪心願</b><small>許願、看大家的心願、前往預購</small></span><span class="s54bgo">進入</span></button>
    <div class="s54bsrch"><input id="s54bQ" type="search" placeholder="搜尋看板，例如：冷氣、扶手" aria-label="搜尋看板"></div><div id="s54bDir">${GROUPS.map(g => {
    if (g[0] === 'sh') return `<div class="s54bsh">${g[1]}</div>`;
    if (g[0] === 'soon') return `<div class="s54bgh" data-q="${g[1]}${g[2]}"><div><b>${g[1]}</b><small>${g[2]}</small></div><span>陸續開放</span></div>`;
    if (g[0] === 'ask') return `<div class="s54bgh" data-q="${g[1]}"><div><b>${g[1]}</b><small>${g[2]}</small></div></div>`;
    if (g[0] === 'dm') return `<div class="s54bgh" data-q="${g[1]}"><div><b>${g[1]}</b><small>${g[2]}</small></div><button type="button" class="s54bfb" data-go="chat">私訊門市</button></div>`;
    if (g[0] === 'b') return `<div class="s54bgh" data-q="${g[2]}${g[3]}"><button type="button" class="s54bgm" data-s54b="board|${g[1]}"><b>${g[2]}</b><small>${g[3]}</small></button>${fbtn(g[1])}</div>`;
    const op = !!st.openB[g[1]];
    return `<div class="s54bgh" data-q="${g[2]}${g[3]}${g[4].map(x => x[1] + x[2]).join('')}"><div><b>${g[2]}</b><small>${g[3]}</small></div><button type="button" class="s54btx" data-s54b="gopen|${g[1]}" aria-expanded="${op}">${op ? '收合' : '展開'}</button></div>`
      + (op ? g[4].map(([id, n, s]) => `<div class="s54bli" data-q="${n}${s}"><button type="button" class="s54bgm" data-s54b="board|${id}"><span class="s54bci">${n.slice(0, 1)}</span><span class="x">${n}<small>${s}</small></span></button>${fbtn(id)}</div>`).join('') + (g[5] ? `<div class="s54bsoon">${g[5]}</div>` : '') : '');
  }).join('')}<div class="s54bnone" id="s54bNone" hidden>找不到符合的看板</div></div>`;

  // ---------- 揪居家社群（推薦／追蹤／看板） ----------
  const ctabs = () => `<div class="s54btabs eq" role="tablist">${[['rec', '推薦'], ['follow', '追蹤'], ['boards', '看板']].map(([k, l]) => `<button type="button" role="tab" data-s54b="csub|${k}" aria-selected="${st.csub === k}">${l}</button>`).join('')}</div>`;
  const askBox = (b) => `<div class="s54bask">${av(mySlot(), 32, 'data-s54b="prof|me"')}<button type="button" class="s54bsay" data-s54b="ask|${b || ''}">${b ? '你想問什麼？' : '爸媽家最近有什麼小困擾？'}</button><button type="button" class="s54bsend" data-s54b="ask|${b || ''}">${b ? '提問' : '發文'}</button></div>`;
  const commBody = () => {
    const sub = st.csub; let body = '';
    if (sub === 'boards') return ctabs() + dirHtml();
    let L = allPosts();
    if (S50 && S50.st.prodF) L = L.filter(p => p.prod === S50.st.prodF);
    if (sub === 'follow') L = L.filter(p => st.follow[p.b]);
    body = L.length ? L.map(p => postCard(p)).join('') : '<div class="s54bnone">還沒有追蹤的看板，到「看板」挑一個吧</div>';
    const pf = S50 && S50.st.prodF ? `<div class="s54bpf"><span>只看「${esc(PRN(S50.st.prodF).split(/　|｜/)[0])}」相關的貼文</span><button type="button" class="s54btx" data-s54b="pfclr">看全部</button></div>` : '';
    return ctabs() + askBox('') + pf + body;
  };

  // ---------- 最新（S60 12/13）：復刻現行 App 一頁往下滑；上方四個分頁置中、固定在頂端，點了平滑捲到該區段；分類列沿用現行 App 名稱 ----------
  const TABS = [['share', '分享好生活'], ['vid', '影音專區'], ['act', '當期活動'], ['comm', '揪居家社群']];
  if (st.nc.vid === '會員實拍') st.nc.vid = '全部分類'; // 會員實拍不是現行 App 的分類，會員影片改放社群
  const NC = {
    share: ['全部分類', '主題指南', '新聞稿', '網紅推薦', '部落客推薦', '家電知識', '重要通知'],
    vid: ['全部分類', '人才招募', '品牌影片', '檔期優惠', '網紅推薦'],
    act: ['全部活動', '登記抽', '空調特輯', '政府活動', '銀行活動', '品牌活動', '門市活動'],
  };
  const SHARE = [
    { c: '主題指南', d: '2026/12/09', t: '長輩開始一個人住，家裡這 3 個地方要先注意', img: 'home/plans/63_揪夜安_情境_無字_v1.jpg', at: 'data-go="x35d"' },
    { c: '家電知識', d: '2026/12/05', t: '扶手要裝多高？三種高度實測', img: 'pk/p_rail.jpg', at: 'data-s54b="toq"' },
    { c: '部落客推薦', d: '2026/12/02', t: '臥室到浴室裝感應夜燈，半夜不用摸黑', img: 'pk/p_nightlight.jpg', at: 'data-s54b="post|p1"' },
  ];
  const VIDS = [
    { c: '品牌影片', d: '2026/12/10', t: '揪夜安是什麼？3 分鐘看懂先評估、再改善、後關心', img: 'home/plans/63_揪團聚_情境_無字_v1.jpg' },
    { c: '人才招募', d: '2026/12/06', t: '揪居家師傅招募：到府安裝也能陪長輩聊聊天', img: 'home/svc/plan.jpg' },
  ];
  const pick = (grp, L) => st.nc[grp] === NC[grp][0] ? L : L.filter(x => x.c === st.nc[grp]);
  const none = '<div class="s60none">暫無相關內容</div>';
  const chipRow = (grp, list) => `<div class="s60ch" role="tablist">${list.map(x => `<button type="button" role="tab" class="${st.nc[grp] === x ? 'on' : ''}" data-s54b="nc|${grp}|${x}" aria-pressed="${st.nc[grp] === x}">${x}</button>`).join('')}</div>`;
  const secHead = (k, n) => `<div class="s60sh"><h2>${n}</h2><button type="button" data-s54b="more|${k}">看更多 <i>▸</i></button></div>`;
  const shareList = L => L.length ? L.map(x => `<button type="button" class="s60li" ${x.at}><img src="${x.img}" alt=""><span class="m"><span class="mt"><span>${x.c}</span><span>${x.d}</span></span><b>${esc(x.t)}</b></span></button>`).join('') : none;
  const vidCards = L => L.length ? `<div class="s60hs">${L.map(x => `<div class="s60cd"><div class="im" style="background-image:url(${x.img})"><span class="pl" aria-hidden="true">▶</span></div><div class="bd"><div class="ct">▶ ${x.c}</div><b>${esc(x.t)}</b><div class="ft">${x.d}<button type="button" class="dt" data-s54b="vdemo">詳情</button></div></div></div>`).join('')}</div>` : none;
  // S88：好物大賞卡改成和親子活動卡一樣的有圖卡（縮圖 home/award/56_好物大賞_卡片縮圖_v1.jpg）
  const awardCard = () => `<div class="s60cd s54bvote"><div class="im" style="background-image:url('home/award/56_好物大賞_卡片縮圖_v1.jpg')" role="img" aria-label="揪揪一家人在頒獎台慶祝年度好物大賞"></div><div class="bd"><div class="ct red">＝ 品牌活動 ＝</div><b>全國電子年度好物大賞 2027</b><div class="s54bvs">網友票選中｜揪夜安已投 ${window.JJJS54C ? window.JJJS54C.voted() : 1}／3 類</div><div class="ft"><span>投票期間<br>2026/12/15-2027/01/15</span><button type="button" class="dt" data-go="award">去投票</button></div></div></div>`;
  const kidCard = () => `<div class="s60cd"><div class="im" style="background-image:url('home/kid/62_親子活動_封面_v2.jpg')"></div><div class="bd"><div class="ct red">＝ 門市活動 ＝</div><b>冬季親子活動｜一日小師傅</b><div class="ft"><span>活動期間<br>2027/01/09-2027/01/24</span><button type="button" class="dt" data-go="kid">詳情</button></div></div></div>`;
  const actCards = () => {
    const c = st.nc.act, L = [];
    if (['全部活動', '登記抽'].includes(c) && J.giftCard) L.push(J.giftCard()); // S56：揪居家周邊好禮活動卡（b4.js）
    if (['全部活動', '門市活動'].includes(c)) L.push(kidCard());
    if (['全部活動', '品牌活動'].includes(c)) L.push(awardCard());
    return L.length ? `<div class="s60hs">${L.join('')}</div>` : none;
  };
  const commPrev = () => askBox('') + allPosts().slice(0, 2).map(p => postCard(p)).join('');
  const newsBody = () => `<img class="s60bn" src="home/banners/j0.jpg" alt="長輩開始一個人住？先做 5 分鐘居家診斷" data-go="b1">
    <section class="s60sec" id="s60-share" data-s60="share">${secHead('share', '分享好生活')}${chipRow('share', NC.share)}${shareList(pick('share', SHARE))}</section>
    <section class="s60sec"><h2 class="s60h2">資訊捷徑</h2><div class="s60sub">會員資訊・長期公告・規則說明</div><button type="button" class="s60bnr" data-go="m1"><span><small>折價券、組合包、師傅到府、隱私與關懷規則</small><b>揪居家會員權益一次看</b></span><img src="home/plans/63_揪食光_情境_無字_v1.jpg" alt=""></button></section>
    <section class="s60sec" id="s60-vid" data-s60="vid">${secHead('vid', '影音專區')}${chipRow('vid', NC.vid)}${vidCards(pick('vid', VIDS))}</section>
    <section class="s60sec" id="s60-act" data-s60="act">${secHead('act', '當期活動')}${chipRow('act', NC.act)}${actCards()}</section>
    <section class="s60sec" id="s60-comm" data-s60="comm">${secHead('comm', '揪居家社群')}${commPrev()}</section>`;
  const tabBar = () => `<div class="s54btabs s60tabs" role="tablist">${TABS.map(([k, l]) => `<button type="button" role="tab" data-s54b="tab|${k}" aria-selected="${st.tab === k}"${k === 'comm' ? ' class="s92c"' : ''}>${l}${k === 'comm' && !st.commSeen ? '<i class="s92d" aria-hidden="true"></i>' : ''}</button>`).join('')}</div>`;
  V.news = () => `${hdr('最新', { back: false, aplus: false })}<div class="scroll" style="padding-top:0">${tabBar()}${newsBody()}<div style="height:24px"></div></div>`;
  // ---------- 首頁（S60 12/13）：精選商品（沿用現行 App 九類）、分享好生活、影音專區、DM型錄 ----------
  const FEAT = [['電腦資訊', 'data-go="eshop"'], ['行動通訊', 'data-go="eshop"'], ['空調冷氣', 'data-escat="ac"'], ['大型家電', 'data-esp="wm_wh10"'], ['視聽娛樂', 'data-esp="tv_he43"'], ['生活家電', 'data-esp="dh_nwt6"'], ['健康美容', 'data-go="eshop"'], ['廚房家電', 'data-go="eshop"'], ['生活百貨', 'data-go="eshop"']];
  // S71（12/15）：限時優惠改成輪播：第 1 張周邊好禮 DM，後面 7 張「揪居家」回家積木（公版 A～G）
  const HB = [['A', '媽媽的老公寓', '住了三十年的老公寓，每個角落都是回憶'], ['B', '我們長大的家', '兄弟姊妹各睡一間，現在只剩爸媽'], ['C', '我們的第一個家', '第一間自己買的房子，從這裡開始'], ['D', '兩個人的退休宅', '換一間小房子，兩個人慢慢過'], ['E', '一個人的小窩', '第一次自己住，小小的也很自在'], ['F', '搬到一樓的那間房', '爬不動樓梯以後，把房間搬到一樓'], ['G', '阿公阿嬤的老透天', '過年回家團圓的老宅，三層集滿一整棟']];
  J.HB = HB; // 活動詳情（b4.js）共用款名與故事；12/16 使用者：DM型錄限時優惠不放積木輪播，只放一張 DM，積木改在活動詳情輪播
  const hbCar = dm => { const L = [`<div class="s60cs"><button type="button" class="s60dm" ${dm.at} aria-label="${dm.t}"><img src="${dm.img}" alt="${dm.t}"></button></div>`].concat(HB.map(([k, n, d]) => `<div class="s60cs"><div class="s60hb"><img src="home/brick/hb_${k}.jpg" alt="回家積木 ${k} ${n}"><div class="bd"><small>「揪居家」回家積木｜公版 ${k}</small><b>${n}</b><p>${d}</p>${k === 'G' ? '<button type="button" class="btn" data-go="gift">看怎麼換</button>' : '<span class="soon">陸續推出</span>'}</div></div></div>`));
    return `<div class="s60cw"><div class="s60car" id="s60car">${L.join('')}</div></div><div class="s60cr"><div class="k4gdots" id="s60dots">${L.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div><span class="s60cn" id="s60cn">1／${L.length}</span></div>`; };
  document.addEventListener('scroll', e => { const c = e.target; if (!c.id || c.id !== 's60car') return; const i = Math.round(c.scrollLeft / (c.clientWidth || 1)), n = c.children.length, el = document.getElementById('s60cn'); if (el) el.textContent = `${Math.min(i, n - 1) + 1}／${n}`; document.querySelectorAll('#s60dots i').forEach((d, k) => d.classList.toggle('on', k === i)); }, true);
  const DMS = { 限時優惠: { img: 'home/dm/61_DM型錄_周邊好禮_v3.jpg', t: '揪居家周邊好禮｜完成任務換揪揪好禮', at: 'data-go="gift"' }, 檔期手冊: { img: 'home/dm/61_DM型錄_揪夜安組合包_v1.jpg', t: '揪夜安組合包｜冬季檔期', at: 'data-go="x35d"' } };
  dflt('hdm', '限時優惠'); // 12/15 使用者選：預設打開限時優惠（回家積木輪播）
  const homeCards = (L, vid) => L.length ? `<div class="s60hs">${L.map(x => `<div class="s60cd"><div class="im" style="background-image:url(${x.img})">${vid ? '<span class="pl" aria-hidden="true">▶</span>' : ''}</div><div class="bd"><div class="ct">${vid ? '▶ ' + x.c : `<span class="s60bar">${x.c}</span>`}</div><b>${esc(x.t)}</b><div class="ft">${x.d}<button type="button" class="dt" ${vid ? 'data-s54b="vdemo"' : x.at}>詳情</button></div></div></div>`).join('')}</div>` : none;
  const homeSecs = () => {
    const dm = DMS[st.hdm];
    return `<section class="s60sec s60gold"><div class="s60sh"><h2><i class="s60ic" aria-hidden="true"></i>精選商品</h2><button type="button" data-go="eshop">看更多 <i>▸</i></button></div>
      <div class="s60ft">${FEAT.map(([n, at], i) => `<button type="button" ${at} aria-label="${n}"><img src="home/feat/feat_${String(i + 1).padStart(2, '0')}_${n}_v1.jpg" alt="${n}"></button>`).join('')}</div></section>
    <section class="s60sec">${secHead('share', '分享好生活')}${chipRow('share', NC.share)}${homeCards(pick('share', SHARE))}</section>
    <section class="s60sec">${secHead('vid', '影音專區')}${chipRow('vid', NC.vid)}${homeCards(pick('vid', VIDS), 1)}</section>
    <section class="s60sec s60gold"><div class="s60sh"><h2><i class="s60ic dm" aria-hidden="true"></i>DM型錄</h2><button type="button" data-s54b="hdm|檔期手冊">看更多 <i>▸</i></button></div>
      <div class="s60ch" role="tablist">${['限時優惠', '檔期手冊', '節慶手冊', '其他期別DM'].map(x => `<button type="button" role="tab" class="${st.hdm === x ? 'on' : ''}" data-s54b="hdm|${x}" aria-pressed="${st.hdm === x}">${x}</button>`).join('')}</div>
      ${dm ? (dm.car ? hbCar(dm) : `<button type="button" class="s60dm" ${dm.at} aria-label="${dm.t}"><img src="${dm.img}" alt="${dm.t}"></button>`) : none}</section>`;
  };
  { const o = V.home; V.home = () => { const h = o(); const re = /<div class="sec">分享好生活<\/div>[\s\S]*?<\/button>/; return re.test(h) ? h.replace(re, homeSecs()) : h; }; }
  // 看更多：單一分類的完整頁（社群直接進社群頁）
  V.newsx = () => { const k = st.more || 'share', n = (TABS.find(t => t[0] === k) || TABS[0])[1];
    const body = k === 'share' ? chipRow('share', NC.share) + `<div class="s60sec" style="margin:0">${shareList(pick('share', SHARE))}</div>` : k === 'vid' ? chipRow('vid', NC.vid) + `<div class="s60sec" style="margin:0">${vidCards(pick('vid', VIDS))}</div>` : chipRow('act', NC.act) + `<div class="s60sec" style="margin:0">${actCards()}</div>`;
    return `${hdr(n)}<div class="scroll" style="padding-top:0">${body}<div style="height:24px"></div></div>`; };
  const s60jump = k => { const sc = document.querySelector('#view .scroll'), sec = document.getElementById('s60-' + k), tb = document.querySelector('#view .s60tabs'); if (!sc || !sec) return;
    st.tab = k; save(); s60mark(k); s60lock = Date.now() + 900; const zk = sc.getBoundingClientRect().height / (sc.offsetHeight || 1) || 1; // 電腦版外框有縮放，換算回實際捲動距離
    sc.scrollTo({ top: sc.scrollTop + (sec.getBoundingClientRect().top - (tb ? tb.getBoundingClientRect().bottom : sc.getBoundingClientRect().top)) / zk, behavior: 'smooth' }); };
  // S92（12/17）：首頁功能選單新增可點的圖示（影音專區、當期活動 → 最新分頁；線上DM → 首頁 DM型錄）
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hgo]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const k = b.dataset.hgo;
    if (k === 'dm') { const h = [...document.querySelectorAll('#view .s60sec h2')].find(x => x.textContent.includes('DM型錄')); if (h) { const sc = h.closest('.scroll'), sec = h.closest('section'); sc.scrollTo({ top: sc.scrollTop + sec.getBoundingClientRect().top - sc.getBoundingClientRect().top, behavior: 'smooth' }); }; return; }
    const n = document.querySelector('[data-nav="news"]'); if (n) n.click(); let c = 0; const w = () => { if (document.getElementById('s60-' + k)) s60jump(k); else if (c++ < 20) setTimeout(w, 50); }; setTimeout(w, 50); }, true);
  const s60y = (sc, el) => sc.scrollTop + el.getBoundingClientRect().top - sc.getBoundingClientRect().top;
  let s60lock = 0; // 點分頁捲動途中不改底線，避免頁尾不夠長時跳到最後一段
  const s60mark = k => document.querySelectorAll('#view .s60tabs [data-s54b^="tab|"]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s54b === 'tab|' + k)));
  document.addEventListener('scroll', e => { const sc = e.target; if (Date.now() < s60lock) return; if (!sc.classList || !sc.classList.contains('scroll') || !sc.querySelector('.s60tabs')) return;
    const tb = sc.querySelector('.s60tabs'), lim = tb.getBoundingClientRect().bottom + 12; let cur = 'share';
    sc.querySelectorAll('[data-s60]').forEach(s => { if (s.getBoundingClientRect().top <= lim) cur = s.dataset.s60; });
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) cur = 'comm';
    s60mark(cur); }, true);
  V.cm = () => { const n = userPosts().length; if (n > (st.seenU || 0)) { st.csub = 'rec'; st.seenU = n; save(); } return cmPage(); }; // 剛發完文回到推薦，看得到自己的貼文
  const cmPage = () => `${hdr('揪居家社群')}<div class="scroll" style="padding-top:10px">${commBody()}<div style="height:24px"></div></div>`;

  // ---------- B4 看板內頁 ----------
  V.cmb = () => {
    const b = st.board || 'night', L = allPosts().filter(p => p.b === b && (st.bkind === '全部' || p.k === st.bkind));
    if (st.bsort === 'new') L.sort((x, y) => parseInt(x.age, 10) - parseInt(y.age, 10)); else L.sort((x, y) => helpN(y) - helpN(x));
    const rules = st.open.rules ? '<div class="s54bnc muted" style="margin:0 0 8px">板規：不要教別人自己改電線；案例與評價限完工或購買過的會員發；合作內容固定標「合作」。</div>' : '';
    return `${hdr(bName(b))}<div class="scroll" style="padding-top:0">
      <div class="s54bhd"><div><b>${bName(b)}</b><div class="muted">管理：門市店員＋總部｜<button type="button" class="s54btx" data-s54b="rules">看板規則</button></div></div>${fbtn(b)}</div>${rules}
      ${askBox(b)}<div class="s54bcap">案例、評價限完工或購買過的會員發</div>
      <div class="s54btabs" role="tablist">${[['hot', '熱門'], ['new', '最新']].map(([k, l]) => `<button type="button" role="tab" data-s54b="bsort|${k}" aria-selected="${st.bsort === k}">${l}</button>`).join('')}</div>
      <div class="s54bchips">${KINDS.map(k => `<button type="button" class="${st.bkind === k ? 'on' : ''}" data-s54b="bkind|${k}" aria-pressed="${st.bkind === k}">${k}</button>`).join('')}</div>
      ${b === 'night' ? `<div class="s54bpin"><div class="s54bpinh"><b>置頂｜板規與常見問題（8）</b><button type="button" class="s54btx" data-s54b="pin" aria-expanded="${!!st.open.pin}">${st.open.pin ? '收合' : '展開'}</button></div><div class="muted">板規：不要教別人自己改電線．常見問題：走道要裝幾顆、夜燈太亮怎麼辦…</div>${st.open.pin ? '<div class="s54bbody">1. 走道要裝幾顆？每 2～3 公尺一顆，轉角加一顆。<br>2. 夜燈太亮怎麼辦？選可調光款，或裝在離地 30 公分內。<br>3. 要鑽孔嗎？標準安裝用背膠，不鑽孔。（示範內容，以門市店員整理為準）</div>' : ''}</div>` : ''}
      ${L.length ? L.map(p => postCard(p, false)).join('') : '<div class="s54bnone">這裡還沒有貼文，來發第一篇吧</div>'}<div style="height:24px"></div></div>`;
  };

  // ---------- B5 貼文內頁 ----------
  const SUM = [['每 2～3 公尺一顆，轉角加一顆', 'wang', 'B1', '另有 5 位家人說照這樣裝夠亮'], ['床邊和浴室門口最需要', 'wu', 'B2', '建議先裝這兩處，走道再補'], ['到府量測後才定位置', 'wang', 'B1', '走道寬度、門檻高度會影響顆數']];
  const sorters = [['hot', '熱門'], ['old', '由舊至新'], ['new', '由新至舊'], ['mine', '我的']];
  const sourceOf = c => (c.au === 'wu' ? '師傅' : '門市店員') + '．' + c.fl;
  V.cmp = () => {
    const p = postBy(st.post || (S50 && S50.st.post) || 'p7'), cms = allCms(p), isAsker = p.au === 'me', sol = solvedOf(p);
    const bd = badgeOf(p), hasAt = cms.some(c => c.jiu);
    let list = cms.slice();
    if (st.csort === 'mine') list = list.filter(c => c.au === 'me');
    else if (st.csort === 'new') list.reverse();
    else if (st.csort === 'hot') list.sort((a, b) => (b.help || 0) - (a.help || 0));
    const pinned = list.filter(c => c.jiu).slice(-1), solC = list.find(c => c.id === sol && !c.jiu);
    const rest = list.filter(c => !c.jiu && c.id !== sol);
    const ordered = pinned.concat(solC ? [solC] : [], rest);
    const ck = c => `<button type="button" class="s54bchk${c.id === sol ? ' on' : ''}" data-s54b="solve|${p.id}|${c.id}" title="${c.id === sol ? '取消解答' : '選為解答'}" aria-label="${c.id === sol ? '取消解答' : '選為解答'}" aria-pressed="${c.id === sol}">✓</button>`;
    const cm = c => {
      if (c.jiu) return `<div class="s54bcm pin" id="s54b-${c.id}">${avOf(c.au, 32)}<div class="s54bcb"><div class="s54bsm">置頂｜@揪揪 的回覆</div><div class="s54bcl"><b>${whoName(c.au)}</b><span class="muted">${c.fl}</span></div><div class="s54btxt"><span class="s54bat">@揪揪</span>${esc(c.text.replace('@揪揪', ''))}</div>
        <div class="s54bjr">${avOf('jiu', 28)}<div><div class="s54bcl"><b>揪揪｜AI 顧問</b><span class="muted">有幫助 ${c.jiu.help}</span></div><span class="tg">直接回答</span><div class="s54btxt">${esc(c.jiu.text)}</div></div></div></div></div>`;
      const isSol = c.id === sol, bdg = isSol ? '最佳解答' : (c.badge || '');
      const reps = c.rep ? `<button type="button" class="s54btx" data-s54b="reps|${p.id}${c.id}" aria-expanded="${!!st.open['r' + p.id + c.id]}">${c.rep.length} 則回覆</button>${st.open['r' + p.id + c.id] ? c.rep.map(([k, tx]) => `<div class="s54brep"><b>${whoName(k)}</b>　${esc(tx)}</div>`).join('') : ''}` : '';
      return `<div class="s54bcm${isSol ? ' sol' : ''}" id="s54b-${c.id}">${avOf(c.au, 32)}<div class="s54bcb">${isSol ? '<div class="s54bsm">發問者選的解答</div>' : ''}<div class="s54bcl"><b>${whoName(c.au)}</b><span class="muted">${c.fl}．有幫助 ${(c.help || 0) + HN(p.id + c.id)}</span>${isAsker && c.au !== 'me' ? ck(c) : ''}${isAsker && c.au !== 'me' ? `<button type="button" class="s54bmore" data-s54b="more|${p.id}${c.id}" aria-label="更多">⋯</button>` : ''}</div>
        ${st.open['m' + p.id + c.id] ? '<div class="s54bmenu"><button type="button" data-s54b="rpt">檢舉</button><button type="button" data-s54b="cpl">複製連結</button></div>' : ''}
        ${bdg ? `<span class="s54bbd">${bdg}</span>` : ''}<div class="s54btxt">${esc(c.text)}</div>${reps}</div></div>`;
    };
    const sum = hasAt && p.ai ? `<div class="s54bsum"><div class="s54bsumh">討論摘要（${cmN(p)} 則留言）</div>${SUM.map(([tx, k, fl, sub]) => `<div class="s54bth"><span>${tx}</span><button type="button" class="s54bsrc" data-s54b="jump|${k === 'wu' ? 'c2' : 'c1'}">${k === 'wu' ? '師傅' : '門市店員'}．${fl}</button><small>${sub}</small></div>`).join('')}<div class="s54bnote">有人留言 @揪揪 才會整理．揪揪整理自本篇留言，AI 產生，可能有誤；已收合或移除的留言不列入</div></div>` : '';
    return `<div class="top"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>${bName(p.b)}</h1><span class="tsp"></span></div><div class="scroll" style="padding-top:0">
      <div class="s54bmain">${avOf(p.au, 36).replace('s54bav', 's54bav abs')}<div class="s54bpm"><div class="s54bnm"><b>${whoName(p.au)}</b>${P(p.au).coop ? ' <span class="s54bco">合作</span>' : ''}</div>${bd ? `<span class="s54bbd">${esc(bd)}</span>` : ''}</div>
        <div class="s54bmeta wide">${esc([p.k, p.age].join('．'))}${stTag(p) ? '<span class="rt">' + stTag(p) + '</span>' : ''}</div><div class="s54bt big${p.fold ? ' s50fold' : ''}">${p.fold ? '此問題涉及自行改電線，內容已收合' : esc(p.t)}</div>
        ${p.fold ? '<div class="s54bbody">這則內容涉及電線改裝，已先收合並轉給官方回覆。</div>' : `<div class="s54bbody full">${esc(p.body)}</div>${p.img ? `<img class="s54bimg" src="${p.img}" alt="">` : ''}`}${p.prod ? prodChip(p) : ''}
        <div class="s54bact"><button type="button" class="s54bhp${HP(p.id) ? ' on' : ''}" data-s54b="help|${p.id}">有幫助 ${helpN(p)}</button><span>留言 ${cmN(p)}</span><span>分享</span></div></div>
      ${sum}<div class="s54bsort">${sorters.map(([k, l]) => `<button type="button" class="${st.csort === k ? 'on' : ''}" data-s54b="csort|${k}" aria-pressed="${st.csort === k}">${l}</button>`).join('')}</div>
      ${ordered.length ? ordered.map(cm).join('') : `<div class="s54bnone">${st.csort === 'mine' ? '你還沒有留言' : (p.top && p.top.length ? p.top.map(([k, tx]) => `<div class="s54brep"><b>${whoName(k)}</b>　${esc(tx)}</div>`).join('') : '還沒有留言，門市店員或官方會在 24 小時內回覆')}</div>`}
      <div style="height:84px"></div></div>
      <form class="s54bbar" data-s54bform="${p.id}" autocomplete="off"><input id="s54bIn" enterkeyhint="send" placeholder="留言，或 @揪揪 請它整理" aria-label="留言"><button type="button" class="s54bres" data-go="${p.b === 'night' ? 'b4' : 'rb'}">我也要預約</button></form>`;
  };

  // ---------- B8 個人頁 ----------
  const pastPosts = k => allPosts().filter(p => p.au === k);
  const PAST_ANS = { wu: [['先裝床邊和浴室門口，走道看亮度再補。', '居家安全照明', '問答'], ['有味道多半是散熱片發霉，深層清洗後會改善。', '冷暖空調', '問答']], wang: [['一般每 2～3 公尺一顆，轉角加一顆；到府量測後再定位置。', '居家安全照明', '問答']] };
  V.cmu = () => {
    const k = st.prof || 'me', pp = P(k), me = k === 'me';
    const pf = st.pf;
    if (me) {
      const posts = pastPosts('me').filter(p => pf === '全部看板' || bName(p.b) === pf);
      return `${hdr('個人頁', { aplus: false })}<div class="scroll" style="padding-top:12px">
        <div class="s54bsec s54bwho">${av(mySlot(), 56)}<div class="grow"><b>${esc(myName())}</b><div class="muted">2026/11 加入．名字 30 天可改一次</div></div><button type="button" class="s54bbtn" data-s54b="rename">改名字</button><button type="button" class="s54bbtn" data-s54b="avs">換頭貼</button></div>
        ${st.open.rename ? `<div class="s54bsec"><label class="muted">新的名字<input id="s54bNm" class="fld" maxlength="12" value="${esc(st.name || '')}" placeholder="例如：小陳的女兒"></label><div class="muted" style="font-size:.85em;margin:4px 0 8px">不可用全名、電話、地址；「門市、官方、師傅、揪揪、全國電子」保留給官方</div><button type="button" class="s54bbtn red" data-s54b="rensave">儲存名字</button></div>` : ''}
        ${st.open.avs ? `<div class="s54bsec"><b>換頭貼</b><div class="s54bavg">${Array.from({ length: 20 }, (_, i) => `<button type="button" class="${mySlot() === i ? 'on' : ''}" data-s54b="avpick|${i}" aria-label="${CHAR[Math.floor(i / 4)]} 第 ${i % 4 + 1} 種底色" aria-pressed="${mySlot() === i}">${av(i, 44)}</button>`).join('')}</div><div class="muted" style="font-size:.85em">20 款都能自己選，不限性別；試點不開放上傳照片</div></div>` : ''}
        <div class="s54bsec"><div class="s54bst3"><span><b>3</b>發文</span><span><b>5</b>回答</span><span><b>26</b>有幫助</span></div></div>
        <div class="s54bsec"><b>我的成就</b>${ACH().map(a => `<div class="s54brow"><span>${bName(a.b)}<div class="muted">${a.badge}．剩 ${a.left} 天</div></span><button type="button" class="s54bbtn${st.badgeOn === a.b ? ' on' : ''}" data-s54b="badge|${a.b}" aria-pressed="${st.badgeOn === a.b}">${st.badgeOn === a.b ? '顯示中' : '已隱藏'}</button></div>`).join('')}<div class="muted" style="font-size:.85em">各看板分開算，一次顯示一個，14 天後沒再達門檻就消失</div></div>
        <div class="s54bsec"><b>過去的發文</b><div class="s54bchips">${['全部看板', '居家安全照明', '冷暖空調'].map(x => `<button type="button" class="${pf === x ? 'on' : ''}" data-s54b="pf|${x}" aria-pressed="${pf === x}">${x}</button>`).join('')}</div>
          ${posts.map(p => `<button type="button" class="s54bit" data-s54b="post|${p.id}">${esc(p.t)}<small>${bName(p.b)}．${p.k}${status(p) === '已解決' ? '．已解決' : ''}</small></button>`).join('') || '<div class="muted">這個看板還沒有發文</div>'}</div></div>`;
    }
    if (pp.role === '師傅' || pp.role === '門市店員') {
      const tech = pp.role === '師傅', ans = PAST_ANS[k] || [];
      const pfx = ans.filter(a => pf === '全部看板' || a[1] === pf);
      return `${hdr('個人頁', { aplus: false })}<div class="scroll" style="padding-top:12px">
        <div class="s54bsec s54bwho"><img class="s54bav img" src="${pp.img}" alt="" style="width:56px;height:56px"><div class="grow"><b>${esc(pp.name)}${tech ? '｜' + pp.spec : '｜門市店員'}</b><div class="muted">${pp.role}．${pp.store}</div></div></div>
        ${tech ? `<div class="s54bsec"><b>證照與訓練</b>${[['室內配線 乙級', '勞動部技術士證'], ['高架作業', '特殊作業'], ['居家安全安裝訓練', '揪居家'], ['居家改善包進階課', '揪居家']].map(([a, b]) => `<div class="s54brow"><span>${a}</span><span class="muted">${b}</span></div>`).join('')}</div>`
          : `<div class="s54bsec"><b>專長</b>${pp.skills.map(a => `<div class="s54brow"><span>${a}</span></div>`).join('')}<div class="muted" style="font-size:.85em;margin-top:6px">已取得居安規劃認證</div></div>`}
        <div class="s54bsec"><div class="s54bst3">${tech ? '<span><b>48</b>回答</span><span><b>9</b>最佳解答</span><span><b>312</b>有幫助</span>' : '<span><b>63</b>回答</span><span><b>15</b>最佳解答</span><span><b>420</b>有幫助</span>'}</div><div class="muted" style="font-size:.85em">示範數字；不做排名</div></div>
        <div class="s54bsec"><b>目前的徽章</b><div style="margin-top:6px"><span class="s54bbd">居家安全照明．好幫手</span></div></div>
        <div class="s54bsec"><b>過去的回答</b><div class="s54bchips">${['全部看板', '居家安全照明', '冷暖空調'].map(x => `<button type="button" class="${pf === x ? 'on' : ''}" data-s54b="pf|${x}" aria-pressed="${pf === x}">${x}</button>`).join('')}</div>${pfx.map(a => `<div class="s54bit">${esc(a[0])}<small>${a[1]}．${a[2]}</small></div>`).join('') || '<div class="muted">這個看板還沒有回答</div>'}</div></div>`;
    }
    const posts = pastPosts(k);
    return `${hdr('個人頁', { aplus: false })}<div class="scroll" style="padding-top:12px">
      <div class="s54bsec s54bwho">${av(slotOf(k), 56)}<div class="grow"><b>${esc(pp.name)}</b><div class="muted">${pp.coop ? '校園大使．' : ''}2026/11 加入</div></div></div>
      <div class="s54bsec"><div class="s54bst3"><span><b>${posts.length}</b>發文</span><span><b>${k === 'chen' ? 2 : 1}</b>回答</span><span><b>${k === 'chen' ? 14 : 3}</b>有幫助</span></div></div>
      <div class="s54bsec"><b>過去的發文</b>${posts.map(p => `<button type="button" class="s54bit" data-s54b="post|${p.id}">${esc(p.t)}<small>${bName(p.b)}．${p.k}</small></button>`).join('') || '<div class="muted">還沒有發文</div>'}</div></div>`;
  };
  V.cmjj = () => `${hdr('揪揪｜AI 顧問', { aplus: false })}<div class="scroll" style="padding-top:12px">
    <div class="s54bsec s54bwho"><img class="s54bav img" src="home/jiujiu_ai.png" alt="" style="width:56px;height:56px"><div class="grow"><b>揪揪｜AI 顧問</b><div class="muted">全國電子 AI 顧問揪揪</div></div></div>
    <div class="s54bsec"><b>它是 AI</b><p class="muted">揪揪不是真人。社群裡有人留言 @揪揪，它才會回覆或整理討論；回答可能有誤。</p></div>
    <div class="s54bsec"><b>回答依據</b><p class="muted">揪夜安方案說明、原廠說明書、門市店員整理的常見問題。沒有依據的事它不亂答。</p></div>
    <div class="s54bsec"><b>什麼情況轉真人</b><p class="muted">涉及改電線、瓦斯或結構、需要報價、需要到府確認時，會請門市店員或師傅回覆。有人跌倒、漏電或聞到瓦斯味，請立刻撥 119。</p></div></div>`;

  // ---------- 點擊與輸入 ----------
  const rr = () => { const sc = document.querySelector('.scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('.scroll'); if (s2) s2.scrollTop = y; };
  const FORB = ['門市', '官方', '師傅', '揪揪', '全國電子'];
  const view = document.getElementById('view');
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-s54b]'); if (!t) return;
    const [a, x, y] = t.dataset.s54b.split('|'); e.stopPropagation(); e.preventDefault();
    if (a === 'tab') { if (x === 'comm' && !st.commSeen) { st.commSeen = 1; save(); document.querySelectorAll('.s92d').forEach(d => d.remove()); } if (document.querySelector('#view .s60tabs')) { s60jump(x); return; } st.tab = x; save(); rr(); return; }
    if (a === 'more') { if (x === 'comm') { go('cm'); return; } st.more = x; save(); go('newsx'); return; }
    if (a === 'hdm') { st.hdm = x; save(); rr(); return; }
    if (a === 'vdemo') { toast('示範內容：影片之後上架'); return; }
    if (a === 'kdemo') { toast('示範內容：親子活動 1/9 開放報名'); return; }
    if (a === 'nc') { st.nc[x] = y; save(); rr(); return; }
    if (a === 'csub') { st.csub = x; save(); rr(); return; }
    if (a === 'toq') { st.board = 'night'; st.bkind = '問答'; save(); go('cmb'); return; }
    if (a === 'board') { st.board = x; st.bkind = '全部'; save(); go('cmb'); return; }
    if (a === 'follow') { st.follow[x] = !st.follow[x]; save(); toast(st.follow[x] ? '已追蹤' : '已取消追蹤'); rr(); return; }
    if (a === 'gopen') { st.openB[x] = !st.openB[x]; save(); rr(); return; }
    if (a === 'ask') { if (S50) { S50.st.wBoard = x ? bName(x) : S50.st.wBoard; S50.save(); } go('cmw'); return; }
    if (a === 'pfclr') { if (S50) { S50.st.prodF = ''; S50.save(); } rr(); return; }
    if (a === 'bsort') { st.bsort = x; save(); rr(); return; }
    if (a === 'bkind') { st.bkind = x; save(); rr(); return; }
    if (a === 'rules') { st.open.rules = !st.open.rules; save(); rr(); return; }
    if (a === 'pin') { st.open.pin = !st.open.pin; save(); rr(); return; }
    if (a === 'post') { st.post = x; if (S50) S50.st.post = x; save(); go('cmp'); return; }
    if (a === 'prof') { st.prof = x; st.pf = '全部看板'; save(); go('cmu'); return; }
    if (a === 'jj') { go('cmjj'); return; }
    if (a === 'csort') { st.csort = x; save(); rr(); return; }
    if (a === 'help') { if (CM()) CM().help(x); else { st.helped[x] = !st.helped[x]; save(); rr(); } return; }
    if (a === 'solve') { const cur = st.solved[x]; st.solved[x] = cur === y ? null : y; save(); toast(st.solved[x] ? '已選為解答，回答者拿到「最佳解答」徽章' : '已取消解答'); rr(); return; }
    if (a === 'more') { st.open['m' + x] = !st.open['m' + x]; save(); rr(); return; }
    if (a === 'reps') { st.open['r' + x] = !st.open['r' + x]; save(); rr(); return; }
    if (a === 'rpt') { toast('已送出檢舉，總部會審核'); return; }
    if (a === 'cpl') { toast('已複製連結（示範）'); return; }
    if (a === 'jump') { const n = document.getElementById('s54b-' + x); if (n) { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); n.classList.add('flash'); setTimeout(() => n.classList.remove('flash'), 1500); } return; }
    if (a === 'rename') { st.open.rename = !st.open.rename; save(); rr(); return; }
    if (a === 'avs') { st.open.avs = !st.open.avs; save(); rr(); return; }
    if (a === 'avpick') { st.av = +x; save(); rr(); return; }
    if (a === 'badge') { st.badgeOn = st.badgeOn === x ? '' : x; save(); rr(); return; }
    if (a === 'pf') { st.pf = x; save(); rr(); return; }
    if (a === 'rensave') {
      const el = document.getElementById('s54bNm'), nm = el ? el.value.trim() : '';
      if (!nm) { toast('請輸入新的名字'); return; }
      if (FORB.some(w => nm.includes(w))) { toast('這個名字保留給官方，請換一個'); return; }
      if (/\d{6,}/.test(nm) || /[路街巷號]/.test(nm)) { toast('名字不能放電話或地址'); return; }
      if (st.nameAt && Date.now() - st.nameAt < 30 * 864e5) { toast('名字 30 天只能改一次'); return; }
      st.name = nm; st.nameAt = Date.now(); st.open.rename = false; save(); toast('已改名字'); rr();
    }
  }, true);
  view.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('.s54bpost[data-s54b]')) e.target.click(); });
  view.addEventListener('input', e => {
    if (e.target.id !== 's54bQ') return;
    const q = e.target.value.trim(); let n = 0;
    document.querySelectorAll('#s54bDir [data-q]').forEach(r => { const hit = !q || r.dataset.q.includes(q); r.hidden = !hit; if (hit) n++; });
    const none = document.getElementById('s54bNone'); if (none) none.hidden = n > 0;
  });
  view.addEventListener('submit', e => {
    const f = e.target.closest('[data-s54bform]'); if (!f) return; e.preventDefault();
    const inp = document.getElementById('s54bIn'), tx = inp ? inp.value.trim() : ''; if (!tx) { toast('請輸入留言'); return; }
    const id = f.dataset.s54bform, p = postBy(id), at = tx.includes('@揪揪');
    const c = { text: tx };
    if (at) { p.ai = 1; c.jiu = { text: /夜|燈|走道|浴室/.test(p.t + p.body) ? '依揪夜安標準安裝包：臥室床邊一顆、走道每 2～3 公尺一顆，轉角加一顆。實際位置以到府量測為準。' : '這題建議由門市店員確認，已通知王小明（示範回覆）。' }; }
    if (!CM()) { toast('社群暫時無法連線'); return; }
    CM().add('cm', c, id).then(() => { toast(at ? '已請揪揪回覆' : '已留言'); render(); }).catch(er => toast(er.message));
  }, true);
  // 「最新」分頁：原 App 只有提示；現在打開最新
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-nav="news"]'); if (!t) return;
    if (!S.me || S.me.role !== 'family') return;
    e.stopImmediatePropagation(); e.preventDefault(); S.stack = ['news']; render();
  }, true);
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, vw) => {
    if (v === 'news') { const nv = vw.querySelector('nav.nav'); if (nv) { nv.querySelectorAll('button').forEach(b => b.removeAttribute('aria-current')); const b = nv.querySelector('[data-nav="news"]'); if (b) b.setAttribute('aria-current', 'page'); } }
  });

  if (!document.getElementById('s54bCss')) {
    const s = document.createElement('style'); s.id = 's54bCss'; s.textContent = `
.s54bav{display:inline-block;flex:none;border-radius:50%;background-image:url(home/jiu_family.png);background-blend-mode:multiply;background-repeat:no-repeat;vertical-align:middle;cursor:pointer}
.s54bav.img{object-fit:cover;background:#EEE;cursor:pointer}.s54bav.abs{position:absolute;left:16px;top:14px}
.s54btabs{display:flex;gap:18px;padding:0 20px;background:var(--card);border-bottom:1px solid var(--line);overflow-x:auto;white-space:nowrap}.s54btabs.eq{gap:0}.s54btabs.eq button{flex:1;text-align:center}
.s54btabs button{padding:12px 0;min-height:44px;font-size:15px;color:var(--muted);border:0;background:none;border-bottom:2px solid transparent;margin-bottom:-1px}.s54btabs button[aria-selected=true]{color:var(--ink);font-weight:600;border-bottom-color:var(--brand)}
.s54bchips{display:flex;flex-wrap:wrap;gap:6px;padding:10px 20px}.s54bchips button{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:4px 11px;min-height:32px;font-size:13px;color:var(--ink)}.s54bchips button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
.s60gold .s60sh h2{color:#8A6D2E;font-weight:500;display:flex;align-items:center;gap:8px}.s60ic{width:20px;height:20px;border:3px solid #B49556;border-radius:4px;display:inline-block}.s60ic.dm{width:18px;height:22px}
.s60ft{display:flex;gap:2px;overflow-x:auto;margin:0 -16px;padding:0 10px 2px;scrollbar-width:none}.s60ft::-webkit-scrollbar{display:none}.s60ft button{flex:none;border:0;padding:0;background:none;width:96px}.s60ft img{display:block;width:96px;height:auto}
.s60bar{border-left:3px solid #D4003C;padding-left:6px;color:var(--ink)}
.s60dm{display:block;width:100%;border:0;padding:0;background:none;margin-top:8px}.s60dm img{display:block;width:100%;border-radius:16px}
.s60cw{position:relative;margin-top:8px}.s60car{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.s60car::-webkit-scrollbar{display:none}.s60cs{flex:0 0 100%;scroll-snap-align:start;box-sizing:border-box}.s60cs .s60dm{margin-top:0}
.s60cr{position:relative}.s60cn{position:absolute;left:0;top:8px;color:var(--muted);font-size:13px}
.s60hb{aspect-ratio:3/4;border-radius:16px;overflow:hidden;background:#F6F4F1;display:flex;flex-direction:column}.s60hb img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover;background:#fff}
.s60hb .bd{padding:14px 16px;display:flex;flex-direction:column;gap:6px;flex:1}.s60hb small{color:var(--muted);font-size:13px}.s60hb b{font-size:20px;color:var(--ink)}.s60hb p{margin:0;font-size:15px;line-height:1.6;color:var(--ink)}.s60hb .btn{margin:auto 0 0;width:auto;align-self:flex-start;padding:0 20px}.s60hb .soon{margin-top:auto;align-self:flex-start;font-size:13px;color:var(--muted);border:1px solid var(--line);border-radius:14px;padding:4px 12px}
.s60tabs{position:sticky;top:0;z-index:5;justify-content:center;overflow-x:visible}
.s60bn{display:block;width:calc(100% - 32px);margin:10px 16px 0;border-radius:12px;aspect-ratio:1080/550;object-fit:cover;cursor:pointer}
.s60tabs .s92c{position:relative}.s60tabs .s92c::before{content:"";position:absolute;inset:4px -6px;border-radius:50%;background:radial-gradient(closest-side,rgba(228,72,112,.28),rgba(228,72,112,.10) 65%,rgba(228,72,112,0));mix-blend-mode:multiply;pointer-events:none}.s60tabs .s92d{position:absolute;top:8px;right:-6px;width:8px;height:8px;border-radius:50%;background:#E0263C;box-shadow:0 0 0 2px #fff}
.s60sec{background:var(--card);margin-top:10px;padding:14px 16px}
.s60sh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}.s60sh h2,.s60h2{margin:0;font-size:18px}.s60sh button{border:0;background:none;font-size:14px;color:var(--ink);min-height:32px}.s60sh i{color:#D4003C;font-style:normal}
.s60sub{font-size:12.5px;color:var(--muted);margin:2px 0 10px}
.s60ch{display:flex;gap:20px;overflow-x:auto;white-space:nowrap;border-bottom:1px solid var(--line);margin:0 -16px 6px;padding:0 16px;scrollbar-width:none;background:var(--card)}.s60ch::-webkit-scrollbar{display:none}
.s60ch button{border:0;background:none;font-size:15px;color:var(--muted);padding:6px 0 8px;min-height:40px;border-bottom:3px solid transparent;margin-bottom:-1px}.s60ch button.on{color:var(--ink);font-weight:700;border-bottom-color:#D4003C}
.s60li{display:flex;gap:12px;width:100%;text-align:left;border:0;border-bottom:1px solid var(--line);background:none;padding:10px 0;font:inherit;color:inherit}.s60li:last-child{border-bottom:0}
.s60li img{width:78px;height:78px;object-fit:cover;border-radius:8px;flex:none}.s60li .m{flex:1;min-width:0}
.s60li .mt{display:flex;justify-content:space-between;font-size:12.5px;color:var(--muted)}.s60li .mt span:first-child{border-left:3px solid #D4003C;padding-left:6px}
.s60li b{display:block;font-size:15px;line-height:1.45;margin-top:4px}
.s60bnr{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;border:1.5px solid #F2D7DE;border-radius:12px;padding:12px 14px;background:#FFF8FA;text-align:left;font:inherit;color:inherit}
.s60bnr small{display:block;color:var(--muted);font-size:12px}.s60bnr b{font-size:16px}.s60bnr img{width:56px;height:44px;object-fit:cover;border-radius:8px}
.s60hs{display:flex;gap:12px;overflow-x:auto;margin:6px -16px 0;padding:0 16px 4px;scroll-snap-type:x mandatory;scroll-padding-left:16px;scrollbar-width:none}.s60hs::-webkit-scrollbar{display:none}
.s60hs>*{flex:none;width:78%;max-width:300px;scroll-snap-align:start;margin:0}
.s60cd{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card)}
.s60cd .im{position:relative;height:150px;background:#ddd center/cover}
.s60cd .pl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:52px;height:38px;border-radius:9px;background:rgba(0,0,0,.55);color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px}
.s60cd .bd{padding:10px 12px}.s60cd .ct{font-size:13px;color:var(--muted);display:flex;align-items:center;gap:8px}.s60cd .ct:after{content:"";flex:1;border-top:1px solid var(--line)}.s60cd .ct.red{color:#D4003C}
.s60cd b{display:block;font-size:15px;margin:8px 0 10px;line-height:1.45}
.s60cd .ft{display:flex;justify-content:space-between;align-items:flex-end;font-size:13px;color:var(--muted)}
.s60cd .dt{border:1px solid #bbb;border-radius:18px;padding:5px 16px;color:var(--ink);font-size:14px;background:none;min-height:34px}
.s60hs>.s54bvote{width:78%;border:1px solid var(--line)}
.s60none{color:var(--muted);text-align:center;padding:18px 0;font-size:14px}
.s60sec .s54bpost{padding-left:0;padding-right:0}
.s54bnc{display:block;width:calc(100% - 40px);margin:8px 20px;background:var(--card);border-radius:14px;padding:14px;text-align:left;font-size:14px;line-height:1.55;box-sizing:border-box}.s54bnc b{display:block}.s54bnc.muted{color:var(--muted)}
.s54bvote{border:1px solid var(--line)}.s54bvote .muted{display:block;margin-top:4px;font-size:13px}.s54bvs{font-size:13px;margin:-4px 0 10px}
.s54blk{display:block;margin-top:8px;padding:6px 0;min-height:40px;border:0;background:none;color:#1F4E86;font-size:13px;text-align:left}
.s54bask{display:flex;align-items:center;gap:10px;background:var(--card);margin:10px 20px;padding:10px 12px;border-radius:12px}.s54bsay{flex:1;text-align:left;border:0;background:none;color:var(--muted);font-size:14px;min-height:40px}.s54bsend{border:0;background:none;color:var(--brand);font-weight:700;font-size:14px;min-height:40px;padding:0 6px}
.s54bcap{margin:0 20px 6px;font-size:12px;color:var(--muted)}
.s54bpost{display:flex;gap:10px;background:var(--card);margin:0 0 8px;padding:12px 16px;cursor:pointer}.s54bpm{flex:1;min-width:0}
.s54bnm{font-size:14px;line-height:1.35}.s54bbd{display:inline-block;margin-top:2px;border:1px solid var(--line);border-radius:10px;padding:0 7px;font-size:11.5px;color:var(--muted)}
.s54bco{background:#FFF0C2;color:#7A5300;border-radius:8px;padding:0 6px;font-size:11.5px}
.s54bmeta{margin-top:4px;font-size:12px;color:var(--muted)}.s54bmeta.wide{margin:8px 0 0;display:flex;justify-content:space-between;align-items:center}
.s54bt{margin-top:2px;font-size:15px;font-weight:600;color:var(--ink);line-height:1.4}.s54bt.big{font-size:18px;margin-top:6px}
.s54bbody{font-size:13.5px;color:#3A3333;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.s54bbody.full{display:block;-webkit-line-clamp:unset;margin-top:4px;font-size:14.5px}
.s54bimg{display:block;width:100%;height:150px;object-fit:cover;border-radius:10px;margin-top:8px;background:#E4DEDC}
.s54bprod{margin-top:8px;border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:12.5px;color:var(--ink)}
.s54brp{margin-top:6px;background:var(--bg);border-radius:8px;padding:6px 10px;font-size:12.5px;line-height:1.45}.s54brp .tg,.s54bcm .tg,.s54bjr .tg{display:inline-block;font-size:11px;color:#1E6B3A;background:#E4F3EA;border-radius:8px;padding:0 6px}
.s54bact{display:flex;gap:18px;margin-top:8px;font-size:12.5px;color:var(--muted)}.s54bact button{border:0;background:none;padding:0;font:inherit;color:var(--muted);min-height:32px}.s54bhp.on{color:var(--brand);font-weight:600}
.s54bst{margin-left:6px;border-radius:8px;padding:0 6px;font-size:11.5px;font-weight:600}.s54bst.ok{background:#E4F3EA;color:#1E6B3A}.s54bst.mid{background:#E5EEF9;color:#1F4E86}.s54bst.wt{background:#EEE8E6;color:#4A4242}
.s54bpf{display:flex;justify-content:space-between;margin:0 20px 8px;background:var(--card);padding:10px 14px;border-radius:12px;font-size:13px}
.s54btx{border:0;background:none;color:var(--brand-ink);font-size:13px;padding:6px 0;min-height:36px}
.s54bhd{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--card);padding:14px 20px}.s54bhd b{font-size:18px}.s54bhd .muted{font-size:12.5px}
.s54bfb{flex:none;min-height:36px;padding:0 14px;border:1px solid var(--brand);background:#fff;color:var(--brand);font-size:13px;font-weight:600;border-radius:6px}.s54bfb.on{border-color:var(--line);color:var(--muted);font-weight:400}
.s54bpin{background:var(--card);margin:0 0 8px;padding:10px 20px;font-size:13px}.s54bpinh{display:flex;justify-content:space-between;align-items:center}
.s54bsh{padding:14px 20px 6px;font-size:13px;color:var(--muted);font-weight:600}
.s54bgh{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;padding:8px 20px;background:var(--card);border-top:1px solid var(--line)}.s54bgh b{display:block;font-size:15px}.s54bgh small,.s54bgm small,.s54bli small{display:block;font-size:12px;color:var(--muted);font-weight:400}.s54bgh>span{font-size:12.5px;color:var(--muted)}
.s54bli{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:56px;padding:6px 20px 6px 32px;background:var(--card)}.s54bgm{flex:1;display:flex;align-items:center;gap:10px;text-align:left;border:0;background:none;min-height:44px;font-size:15px;padding:0}.s54bgm b{display:block}
.s54bci{flex:none;width:34px;height:34px;border-radius:50%;background:var(--brand-soft);color:var(--brand-ink);display:flex;align-items:center;justify-content:center;font-size:14px}
.s54bsoon{padding:6px 20px 10px 32px;background:var(--card);font-size:12.5px;color:var(--muted)}
.s54bsrch{padding:8px 20px}.s54bsrch input{width:100%;box-sizing:border-box;min-height:44px;border:1px solid var(--line);border-radius:10px;padding:0 12px;font-size:14px;background:var(--card)}
.s54bwish{display:flex;justify-content:space-between;align-items:center;width:calc(100% - 40px);margin:12px 20px 0;padding:12px 14px;background:var(--card);border:1px solid var(--line);border-radius:12px;text-align:left}.s54bwish small{display:block;font-size:12.5px;color:var(--muted)}.s54bgo{color:var(--brand);font-weight:600;font-size:13px}
.s54bnone{padding:20px;text-align:center;color:var(--muted);font-size:13.5px}.s54bnone[hidden]{display:none}.s54bgh[hidden],.s54bli[hidden]{display:none}
.s54bmain{position:relative;background:var(--card);padding:14px 16px 12px 62px;margin-bottom:8px}.s54bmain .rt{margin-left:auto}
.s54bsum{margin:0 12px 10px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}.s54bsumh{font-weight:600;font-size:14px;margin-bottom:6px}
.s54bth{padding:8px 0;border-top:1px solid var(--line);font-size:13.5px;display:grid;grid-template-columns:1fr auto;gap:2px 8px}.s54bth small{grid-column:1;color:var(--muted);font-size:12px}.s54bsrc{border:0;background:none;color:#1F4E86;text-decoration:underline;font-size:12px;min-height:32px}
.s54bnote{margin-top:8px;font-size:12px;color:var(--muted);line-height:1.5}
.s54bsort{display:flex;gap:6px;padding:8px 16px;overflow-x:auto}.s54bsort button{white-space:nowrap;border:0;background:var(--line);border-radius:16px;padding:0 12px;min-height:32px;font-size:13px;color:var(--ink)}.s54bsort button.on{background:var(--ink);color:#fff}
.s54bcm{display:flex;gap:10px;background:var(--card);padding:12px 16px;margin-bottom:2px}.s54bcm.sol{background:#FBF5E6}.s54bcm.pin{background:var(--card)}.s54bcm.flash{outline:2px solid var(--brand);outline-offset:-2px}.s54bcb{flex:1;min-width:0}
.s54bcl{display:flex;align-items:center;gap:8px;font-size:13.5px}.s54bcl .muted{margin-left:auto;font-size:12px}.s54bcl .s54bchk~.s54bmore{margin-left:0}
.s54bsm{font-size:12px;color:var(--muted);margin-bottom:2px}.s54btxt{margin-top:4px;font-size:14px;line-height:1.55}.s54bat{color:#1F4E86;margin-right:4px}
.s54bjr{display:flex;gap:8px;background:var(--bg);border-radius:10px;padding:8px 10px;margin-top:8px}.s54brep{background:var(--bg);border-radius:8px;padding:6px 10px;margin-top:6px;font-size:12.5px;line-height:1.5}
.s54bchk{flex:none;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--line);background:#fff;color:var(--muted);font-size:15px;padding:0}.s54bchk.on{background:#1E6B3A;border-color:#1E6B3A;color:#fff}
.s54bmore{flex:none;border:0;background:none;color:var(--muted);font-size:18px;width:36px;height:36px;min-width:36px;display:flex;align-items:center;justify-content:center;padding:0}.s54bmenu{display:flex;gap:12px;margin-top:4px}.s54bmenu button{border:1px solid var(--line);background:#fff;font-size:12.5px;min-height:32px;padding:0 10px;border-radius:6px}
.s54bbar{position:sticky;bottom:0;z-index:6;display:flex;gap:10px;align-items:center;background:var(--card);border-top:1px solid var(--line);padding:10px 16px 14px}.s54bbar input{flex:1;min-width:0;min-height:42px;border:1px solid var(--line);border-radius:21px;padding:0 14px;font-size:14px;background:var(--bg)}.s54bres{flex:none;min-height:42px;padding:0 14px;border:0;border-radius:8px;background:var(--brand);color:#fff;font-weight:600;font-size:14px}
.s54bsec{background:var(--card);margin:0 0 8px;padding:14px 20px}.s54bsec p{margin:6px 0 0;font-size:14px;line-height:1.6}.s54bwho{display:flex;align-items:center;gap:12px}.s54bwho .grow{flex:1;min-width:0}.s54bwho b{font-size:17px}
.s54bbtn{flex:none;min-height:36px;padding:0 12px;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:13px;border-radius:6px}.s54bbtn.red{border-color:var(--brand);color:var(--brand);font-weight:600}.s54bbtn.on{border-color:#1E6B3A;color:#1E6B3A}
.s54bst3{display:flex;justify-content:space-around;text-align:center;font-size:12.5px;color:var(--muted)}.s54bst3 b{display:block;font-size:22px;color:var(--ink)}
.s54brow{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line);font-size:14px}.s54brow .muted{font-size:12.5px}
.s54bit{display:block;width:100%;text-align:left;border:0;background:none;border-top:1px solid var(--line);padding:10px 0;font-size:14px;min-height:48px}.s54bit small{display:block;color:var(--muted);font-size:12px;margin-top:2px}
.s54bavg{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:10px 0}.s54bavg button{border:2px solid transparent;border-radius:50%;padding:0;background:none;width:48px;height:48px;display:flex;align-items:center;justify-content:center}.s54bavg button.on{border-color:var(--brand)}
.s54bsec .s54bchips{padding:8px 0}`;
    document.head.appendChild(s);
  }
})();
