// 揪居家｜格局公版（7 種；G 三層透天厝 12/01 新增）：家庭依自己家的房型挑一個最像的，再輸入尺寸。
// 公版 A 就是原型地圖用的林媽媽家（cad.js）；B～F 先用 2D／3D／夜間示意圖，門市店員到府或 AR 量測後再確認格局。
// 選擇存在瀏覽器（jjj_tpl），不寫資料庫；尺寸與面積為常見房型推估的示意值。
// 12/02 S19 定稿：分「幫我挑」（3 題 → 推薦 1 款）與「自己篩選」（房子、長輩動線 2 大類＋開放狀態分段控制）。
// 12/15 S73 第 5 版：入口改兩張卡片；① 揪揪幫我挑沿用 S70 居家評估（3 題問卷不再顯示，pickView 保留不用）② 自己挑＝原篩選（V.tplf）。
(function () {
  const J = window.JJJ; if (!J) return;
  const { V, S, esc, toast } = J;
  const go = v => J.go(v), render = () => J.render();
  const KEY = 'jjj_tpl';
  const TPL = [
    { id: 'A', name: '老公寓・一房一廳', type: 'apt', rooms: 1, area: '81 m²（約 24.5 坪）', fit: '4～5 樓老公寓、一個人住', route: '臥室出門經走道約 4～5 公尺', fl: 'no', dist: 'mid', ping: 24.5, open: true, role: '長輩家', note: '目前居家地圖使用的範本格局' },
    { id: 'B', name: '老公寓・三房兩廳（長型）', type: 'apt', rooms: 3, area: '104 m²（約 31 坪）', fit: '4～5 樓無電梯老公寓、前後陽台', route: '主臥經中段走道約 5 公尺', fl: 'no', dist: 'mid', ping: 31 },
    { id: 'C', name: '電梯大樓・三房兩廳', type: 'elev', rooms: 3, area: '99 m²（約 30 坪）', fit: '電梯大樓、主臥附衛浴', route: '主臥進自己的衛浴約 2 公尺', fl: 'el', dist: 'near', ping: 30, open: true, role: '子女家' },
    { id: 'D', name: '電梯大樓・兩房（退休小宅）', type: 'elev', rooms: 2, area: '64 m²（約 19 坪）', fit: '退休夫妻、子女已搬出', route: '經客廳旁小走道約 3 公尺', fl: 'el', dist: 'mid', ping: 19 },
    { id: 'E', name: '一房一廳小宅／社宅', type: 'small', rooms: 1, area: '39 m²（約 12 坪）', fit: '換住社宅、小坪數一個人住', route: '臥室門口旁就是浴室約 2 公尺', fl: 'el', dist: 'near', ping: 12 },
    { id: 'F', name: '透天厝一樓（長輩臥室在一樓）', type: 'house', rooms: 1, area: '80 m²（一樓）', fit: '中南部老透天、爬樓梯吃力', route: '臥室經樓梯口、廚房到浴室約 7 公尺', fl: '1', dist: 'far', ping: 24.2 },
    { id: 'G', name: '透天厝・三層（長輩臥室在二樓）', type: 'house', rooms: 3, area: '約 240 m²（三層）', fit: '中南部老透天、長輩還住二樓、每天爬樓梯', route: '2F 臥室到浴室約 4 公尺；夜裡下樓經樓梯 1 段', fl: 'no', dist: 'mid', ping: 72.6 }
  ];
  // 12/02 S19 定稿：只開放 A（長輩家）、C（子女家）；其餘灰底「陸續開放」。
  // 排序依三民區 2026 成交占比（實價登錄：大樓 70%、透天 17%、公寓 13%）：大樓→透天→公寓；同類型內先後為假設。
  const RANK = ['C', 'D', 'E', 'G', 'F', 'A', 'B'];
  TPL.sort((x, y) => RANK.indexOf(x.id) - RANK.indexOf(y.id));
  // 12/02 畫面上的編號依排序重編（A 子女家…F 長輩家…G）；內部 id、圖檔名、存檔仍用原字母
  TPL.forEach((t, i) => { t.no = 'ABCDEFG'[i]; });
  // 篩選條件：房子（住宅類型、房間數、室內坪數）、長輩動線（臥室在幾樓、臥室走到浴室）
  const GROUPS = {
    house: { name: '房子', subs: [
      ['type', '住宅類型', [['apt', '公寓（沒電梯）'], ['elev', '電梯大樓'], ['house', '透天厝'], ['small', '小坪數／社宅']], t => t.type],
      ['rooms', '房間數', [['1', '1 房'], ['2', '2 房'], ['3', '3 房以上']], t => String(Math.min(3, t.rooms))],
      ['ping', '室內坪數', [['s', '20 坪以下'], ['m', '20～30 坪'], ['l', '30 坪以上']], t => (t.ping < 20 ? 's' : t.ping <= 30 ? 'm' : 'l')]] },
    flow: { name: '長輩動線', subs: [
      ['fl', '長輩臥室在幾樓', [['1', '1 樓'], ['el', '2 樓以上有電梯'], ['no', '2 樓以上沒電梯']], t => t.fl],
      ['dist', '臥室走到浴室', [['near', '2 公尺內'], ['mid', '3～5 公尺'], ['far', '5 公尺以上']], t => t.dist]] }
  };
  const SUBS = Object.values(GROUPS).flatMap(g => g.subs.map(x => ({ key: x[0], label: x[1], opts: x[2], val: x[3], gname: g.name })));
  const SUB = k => SUBS.find(x => x.key === k);
  // 幫我挑：3 題（第 2 題沿用「認識你的家」的「長輩主要住幾樓」）
  const QS = [['type', '長輩住的房子是哪一種？', [['apt', '公寓（沒電梯）'], ['elev', '電梯大樓'], ['house', '透天厝'], ['small', '小坪數／社宅']]],
    ['fl', '長輩主要住幾樓？', [['1', '1 樓'], ['el', '2 樓以上有電梯'], ['no', '2 樓以上沒電梯']]],
    ['dist', '從臥室走到浴室大概多遠？', [['near', '幾步就到（2 公尺內）'], ['mid', '要走一段（3～5 公尺）'], ['far', '很遠（5 公尺以上）']]]];
  const FLN = { 1: '1 樓', el: '2 樓以上有電梯', no: '2 樓以上沒電梯' };
  function recommend(a) {
    const score = t => (t.type === a.type ? 3 : 0) + (t.fl === a.fl ? 2 : 0) + (t.dist === a.dist ? 1 : 0);
    const best = TPL.slice().sort((x, y) => score(y) - score(x) || RANK.indexOf(x.id) - RANK.indexOf(y.id))[0];
    if (best.open) return { pick: best.id };
    return { pick: (a.type === 'elev' || a.type === 'small') ? 'C' : 'A', near: best.id };
  }
  // 12/15 S73 揪揪幫我挑：不另做問卷，從 S70 揪揪居家評估的描述、照片、AR 量測推出 3 個格局條件，再用 recommend() 從公版庫挑（Demo 用關鍵字規則，C13）
  const QN = { type: Object.fromEntries(QS[0][2]), fl: Object.fromEntries(QS[1][2]), dist: { near: '臥室到浴室 2 公尺內', mid: '臥室到浴室 3～5 公尺', far: '臥室到浴室 5 公尺以上' } };
  const bbM = m => (J.DIMS ? J.DIMS.bedBathM(m) : (m && +m.bed_bath_m > 0 ? +m.bed_bath_m : null)); // S111：先讀 home_dims（公分）
  function infer(text, m) {
    const t = text || '', q = { type: 'apt', fl: 'no', dist: 'mid' };
    if (/透天/.test(t)) q.type = 'house'; else if (/社宅|套房|小宅|小坪/.test(t)) q.type = 'small'; else if (/大樓/.test(t)) q.type = 'elev';
    if (/一樓|1\s*樓/.test(t) && !/[2-9]\s*樓|十/.test(t)) q.fl = '1'; else if (/有電梯|電梯大樓/.test(t) || (q.type === 'elev' && !/沒電梯/.test(t))) q.fl = 'el'; else q.fl = q.type === 'house' && /一樓|樓下/.test(t) ? '1' : 'no';
    const d = bbM(m);
    if (d) q.dist = d <= 2 ? 'near' : d <= 5 ? 'mid' : 'far'; else if (/幾步|很近|旁邊/.test(t)) q.dist = 'near'; else if (/很遠|樓下|樓上/.test(t)) q.dist = 'far'; else q.distGuess = true; // 沒量也沒說：距離只是預設值，不算「像在」
    return q;
  }
  const s70done = () => { const s = S.s70; return !!(s && ((s.text || '').trim() || Object.keys(s.photos || {}).length || Object.keys(s.ans || {}).length)); };
  function fromS70(force) {
    if (!force && !s70done()) return null;
    const s = S.s70 || {}, m = S.meas || null, q = infer(s.text, m), r = recommend(q), P = get(r.pick);
    const like = [], diff = [];
    [['type', P.type], ['fl', P.fl]].concat(q.distGuess ? [] : [['dist', P.dist]]).forEach(([k, v]) => (q[k] === v ? like : diff).push(QN[k][q[k]]));
    if (bbM(m)) diff.push(`你家床到浴室 ${bbM(m).toFixed(1)} 公尺（AR 實測），公版${P.route}；到府量測後修正`);
    else if (!diff.length) diff.push('尺寸還沒量，到府量測後修正');
    return { q, P, near: r.near && get(r.near), like, diff };
  }
  const PEEK = ['G']; // 陸續開放但可以先看的公版
  const IMG = (id, k) => `home/tpl/${id}_${k}.${k === '2d' ? 'png' : 'jpg'}`;
  const get = id => TPL.find(t => t.id === id);
  const load = () => { try { return localStorage.getItem(KEY) || null; } catch (e) { return null; } };
  const save = id => { try { localStorage.setItem(KEY, id); } catch (e) { } };
  S.tpl = S.tpl || load();
  const UKEY = 'jjj_tpl_user';
  const userSet = () => { try { return localStorage.getItem(UKEY) === '1' && !!S.tpl; } catch (e) { return false; } };
  const chosen = () => { if (userSet() && get(S.tpl)) return S.tpl; const R = fromS70(true); return (R && R.P && R.P.id) || 'A'; };
  window.JJJTPL = { TPL, get, no: id => (get(id) || {}).no || id, current: () => S.tpl, fromS70, infer,
    // S73：從 S70 確認頁回到選公版；疊到 tpl 為止再進「揪揪幫我挑」
    back: () => { const i = S.stack.lastIndexOf('tpl'); if (i < 0) return go('tplp'); S.stack = S.stack.slice(0, i + 1); S.tplRet = 0; go('tplp'); },
    // S86：選擇格局公版不再有獨立入口，改從確認頁「格局不像？換一個」與家人與設定「家的格局」打開換格局抽屜
    userSet, chosen, row: () => { const P = get(chosen()) || TPL[0]; return `<button class="row" data-tplsw="open" style="width:100%"><span>家的格局</span><span class="muted">${esc(P.no || P.id)}｜${esc(P.name)} <span class="chev">›</span></span></button>`; } };

  const match = (t, f, skip) => SUBS.every(x => x.key === skip || !f[x.key] || x.val(t) === f[x.key]);
  const card = (t, pick) => t.open
    ? `<button class="tplc${pick === t.id ? ' on' : ''}" data-tplpick="${t.id}" aria-pressed="${pick === t.id}"><img src="${IMG(t.id, '2d')}" alt="${esc(t.name)}的平面示意圖" loading="lazy">
      <span class="tt"><b>${esc(t.name)}</b>${t.role ? `<span class="tplrole">${t.role}</span>` : ''}${S.tpl === t.id ? '<span class="tag ok">目前使用</span>' : ''}</span>
      <span class="muted">${esc(t.area)}</span><span class="muted">${esc(t.fit)}</span></button>`
    : PEEK.includes(t.id) // 12/03 S21：做好格局資料的陸續開放公版可以點開先看，仍不能選
      ? `<button class="tplc dev peek${S.tplPeek === t.id ? ' on' : ''}" data-tplpeek="${t.id}" aria-pressed="${S.tplPeek === t.id}"><img src="${IMG(t.id, '2d')}" alt="${esc(t.name)}（陸續開放）的平面示意圖" loading="lazy">
      <span class="tt"><b>${esc(t.name)}</b></span><span class="muted">陸續開放・點開可以先看</span><span class="muted">${esc(t.area)}</span></button>`
      : `<div class="tplc dev" aria-disabled="true"><img src="${IMG(t.id, '2d')}" alt="${esc(t.name)}（陸續開放）" loading="lazy">
      <span class="tt"><b>${esc(t.name)}</b></span><span class="muted">${esc(t.area)}</span><span class="muted">${esc(t.fit)}</span></div>`;
  // 12/03 S21：公版大卡只留「2D｜3D」；3D 可轉、可縮放，中間軸左右拖：左邊開燈、右邊關燈（只剩揪夜安三盞夜燈）
  const FLOORS = { G: [['G1', '1F'], ['G2', '2F'], ['G3', '3F']] };
  const model = P => { const fl = FLOORS[P.id]; if (fl) { const k = S.tplFl && fl.some(x => x[0] === S.tplFl) ? S.tplFl : 'G2'; return k; } return P.id === 'A' ? 'A' : P.id; };
  function bigCard(P, view) {
    const has3d = P.id === 'A' || !!(window.JJJTPLCAD && window.JJJTPLCAD[model(P)]), v = view === '3d' && has3d ? '3d' : (view === '3d' ? '3d' : '2d');
    const mk = model(P), nl = (window.JJJTPLNL || {})[mk] || [];
    S.tpl3dcfg = has3d ? { tpl: mk === 'A' ? '' : mk, field: '全屋', zoom: FLOORS[P.id] ? .62 : 1, night: nl.length > 0, compare: nl.length > 0, dn: true, pos: S.tplPos == null ? 50 : S.tplPos, onPos: p => { S.tplPos = p; }, items: nl.map(([x, y]) => ({ tag: '', part: 'light', x, y })) } : null;
    const fl = FLOORS[P.id] ? `<div class="tplfl" role="group" aria-label="切換樓層">${FLOORS[P.id].map(([k, n]) => `<button data-tplfl="${k}" aria-pressed="${mk === k}" class="${mk === k ? 'on' : ''}">${n}</button>`).join('')}</div>` : '';
    const body = v === '3d' && has3d
      ? `${fl}<div class="w3d tpl3d" data-tpl3d="1" role="img" aria-label="${esc(P.name)} 3D，可旋轉縮放"><div class="muted" style="padding:12px">3D 載入中…</div></div>
      <div class="muted" style="margin-top:6px;font-size:.85em">單指旋轉｜兩指縮放${nl.length ? '｜中間的軸左右拖：左邊開燈、右邊關燈，只剩揪夜安三盞夜燈（床邊、走道、浴室門口）' : '｜這一層沒有裝揪夜安'}</div>`
      : `<img class="tplimg" src="${IMG(P.id, v === '3d' ? '3d' : '2d')}" alt="${esc(P.name)}${v === '2d' ? '平面圖' : '3D 示意'}">`;
    return `<div class="card tplbig"><div class="tpltop"><b>${esc(P.name)}</b><span class="hseg" role="group" aria-label="切換示意圖">${[['2d', '2D'], ['3d', '3D']].map(([k, n]) => `<button data-tplv="${k}" aria-pressed="${v === k}" class="${v === k ? 'on' : ''}">${n}</button>`).join('')}</span></div>
      ${body}
      <div class="row"><span class="muted">室內約</span><span>${esc(P.area)}</span></div>
      <div class="row"><span class="muted">適合</span><span>${esc(P.fit)}</span></div>
      <div class="row"><span class="muted">臥室到浴室</span><span>${esc(P.route)}</span></div>
      ${P.open ? '' : '<div class="tplnote" style="margin-top:8px">這款還沒開放：可以先看格局，門市店員到府或 AR 量測後再確認。</div>'}
      ${P.note ? `<div class="muted" style="margin-top:6px">${esc(P.note)}</div>` : ''}</div>`;
  }
  function filterView() {
    const f = S.tplF || (S.tplF = {});
    const L = TPL.filter(t => match(t, f)), O = L.filter(t => t.open), D = L.filter(t => !t.open);
    const pick = (S.tplPick && get(S.tplPick) && get(S.tplPick).open) ? S.tplPick : null, peek = !pick && S.tplPeek && get(S.tplPeek), P = (pick && get(pick)) || peek, view = S.tplView || '2d';
    const nOn = g => GROUPS[g].subs.filter(x => f[x[0]]).length;
    // 12/02 第3版：篩選鈕不加箭頭，選了條件用紅底白字圓圈數字
    const bar = `<div class="tplbar">${Object.keys(GROUPS).map(g => `<button data-tplsh="${g}" class="${nOn(g) ? 'on' : ''}" aria-label="${GROUPS[g].name}${nOn(g) ? '，已選 ' + nOn(g) + ' 個' : ''}">${GROUPS[g].name}${nOn(g) ? `<i class="n">${nOn(g)}</i>` : ''}</button>`).join('')}</div>`;
    const set = SUBS.filter(x => f[x.key]);
    // 已選條件排成一行（放不下可左右滑），只寫條件本身；「清除全部」靠右
    const chips = set.length ? `<div class="tplap"><div class="tplaps">${set.map(x => { const v = esc(x.opts.find(o => o[0] === f[x.key])[1]); return `<button data-tplx="${x.key}" aria-label="移除${x.label}：${v}">${v} ×</button>`; }).join('')}</div><button class="clr" data-tplx="all">清除全部</button></div>` : '';
    const note = '<div class="tplsort">依三民區 2026 成交占比排序：'+G20.st('大樓｜透天｜公寓')+'</div>';
    const grid = A => A.length ? `<div class="tplg">${A.map(t => card(t, pick)).join('')}</div>` : '<div class="card muted">沒有符合的公版，請放寬條件。</div>';
    // 12/02 第3版：拿掉分段控制，改由分區標題帶款數（已開放（2）／陸續開放（5））
    const more = !S.tplMore && D.length > 2;
    const body = `<div class="sec" data-tplsec="open">已開放（${O.length}）</div>${grid(O)}${D.length ? `<div class="tplhr"></div><div class="sec" data-tplsec="dev">陸續開放（${D.length}）</div>${grid(more ? D.slice(0, 2) : D)}${more ? `<button class="tplmore" data-tplmore="1">查看更多（${D.length - 2}）▾</button>` : ''}` : ''}`;
    let sheet = '';
    if (S.tplSheet) {
      const G = GROUPS[S.tplSheet];
      sheet = `<div class="tplsbg" data-tplsh="close"></div><div class="tplsheet" role="dialog" aria-label="${G.name}"><div class="grab"></div><b>${G.name}</b>
        ${G.subs.map(([k, lab, opts]) => `<div class="tplsg">${lab}</div><div class="tplops">${opts.map(([v, n]) => { const c = TPL.filter(t => match(t, f, k) && SUB(k).val(t) === v).length; return `<button data-tplf="${k}|${v}" aria-pressed="${f[k] === v}" class="${f[k] === v ? 'on' : ''}" ${c || f[k] === v ? '' : 'disabled'}>${n}<em>（${c}）</em></button>`; }).join('')}</div>`).join('')}
        <div class="tplsbtn"><button class="btn ghost" data-tplsclr="${S.tplSheet}">清除</button><button class="btn" data-tplsh="close">看 ${L.length} 款結果</button></div></div>`;
    }
    return `${bar}${chips}${note}${body}${P ? bigCard(P, view) : ''}
      <div class="pad" style="padding-bottom:24px"><button class="btn" data-tplgo="1" ${pick ? '' : 'disabled'}>${pick ? '用這個公版，下一步輸入尺寸' : peek ? '陸續開放，暫時不能選' : '先點一個公版'}</button></div>${sheet}`;
  }
  // 12/15 S73 第 5 版：入口改成兩張上下卡片（同導覽首頁）：① 揪揪幫我挑（沿用 S70 結果，沒做過就進 S70 說說看）② 自己挑（原篩選）
  V.tpl = () => {
    const R = fromS70(), el = esc((S.ctx && S.ctx.elder) || '長輩');
    return `${J.hdr('選擇格局公版')}<div class="scroll" style="padding-top:4px">
      <div class="tple-hero"><img src="home/tour/67_導覽_揪揪頭像_v1.jpg" alt="揪揪"><div class="tple-say">想怎麼找${el}家的格局？<small>${R ? '揪揪已經幫你挑好一款，也可以自己挑' : '兩種都可以，之後隨時能換'}</small></div></div>
      <div class="tple-cards">
        <button type="button" class="tple-cd" data-tplmode="pick"><img src="home/tour/67_導覽_安全評估_v1.jpg" alt=""><span class="tple-t"><i class="tple-n">1</i><span class="tple-nm">揪揪幫我挑<span class="tple-tag">推薦</span><small>${R ? '用你做過的揪揪居家評估挑好了' : `說說看、拍 3 張照片，揪揪從 ${TPL.length} 款公版挑最像的（約 3 分鐘）`}</small></span></span>
          ${R ? `<span class="tple-res"><img src="${IMG(R.P.id, '3d')}" alt=""><span><b>${R.P.no}｜${esc(R.P.name)}</b><small>點開看像在哪</small></span></span>` : ''}</button>
        <button type="button" class="tple-cd" data-tplmode="filter"><img src="home/tpl/73_選公版_自己挑_v1.jpg" alt=""><span class="tple-t"><i class="tple-n">2</i><span class="tple-nm">自己挑<small>知道房型的人：照房子、長輩動線篩選全部 ${TPL.length} 款</small></span></span></button>
      </div></div>`;
  };
  V.tplp = () => {
    const R = fromS70(true), P = R.P;
    return `${J.hdr('揪揪幫我挑')}<div class="scroll s70sc" style="padding-top:12px">
      <div class="s70card"><div class="s70jj"><img src="home/jiujiu_ai.png" alt="揪揪"><div class="s70say">${s70done() ? '從你做的揪揪居家評估，最像的是這一款：' : '先用示範資料挑，最像的是這一款：'}</div></div>
        <div class="tplsrc">來源：揪揪居家評估的描述${Object.keys((S.s70 || {}).photos || {}).length ? '、照片' : ''}${bbM(S.meas) ? '、AR 量測' : ''}</div>
        <div class="tplrecn" style="margin-top:12px">${P.no}｜${esc(P.name)} ${P.role ? `<span class="tplrole">${P.role}</span>` : ''}</div>
        ${R.near ? `<div class="tplnote" style="margin:8px 0">你家最像「${esc(R.near.name)}」，這款還沒開放，先用最接近的「${esc(P.name)}」；門市店員到府會再確認。</div>` : ''}
        <img class="tplimg" src="${IMG(P.id, '3d')}" alt="${esc(P.name)} 3D 示意" style="margin-top:8px">
        <div class="tplkv"><span class="k">像在</span><span class="v">${R.like.length ? R.like.map(esc).join('、') : '—'}</span></div>
        <div class="tplkv"><span class="k">不一樣</span><span class="v">${R.diff.map(esc).join('；')}</span></div></div>
      <div class="pad muted" style="font-size:.85em">答案會存進「認識你的家」，之後許願、擺擺看不用再填。</div>
      <div class="pad" style="padding-bottom:24px"><button class="btn" data-tplgo="1" data-tplid="${P.id}">用這個公版，下一步輸入尺寸</button>
        <div class="tpllinks"><button data-tplredo="1">‹ 重新評估</button><button data-tplmode="filter">不像？改成自己挑 ›</button></div></div>
    </div>`;
  };
  V.tplf = () => `${J.hdr('自己挑')}<div class="scroll" style="padding-top:12px">${filterView()}</div>`;

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tplf],[data-tplpick],[data-tplv],[data-tplgo],[data-tpl],[data-tplmode],[data-tplq],[data-tplrec],[data-tplredo],[data-tplsh],[data-tplsclr],[data-tplx],[data-tplmore],[data-tplpeek],[data-tplfl]'); if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.tpl === 'open') { S.tplPick = S.tpl || null; S.tplView = '2d'; S.tplStep = 1; S.tplSheet = null; return go('tpl'); }
    if (d.tplmode) {
      S.tplSheet = null;
      if (d.tplmode === 'filter') return go('tplf');
      if (fromS70()) { try { const h = JSON.parse(localStorage.getItem('jjj_home0') || 'null') || { tpl: '', who: [], age: '', floor: '' }; h.floor = FLN[fromS70().q.fl]; localStorage.setItem('jjj_home0', JSON.stringify(h)); } catch (e1) { } return go('tplp'); }
      S.tplRet = 1; return go('s70b');
    }
    if (d.tplq) { const [k, v] = d.tplq.split('|'); S.tplQ[k] = v; return render(); }
    if (d.tplrec) {
      S.tplStep = 2;
      try { const h = JSON.parse(localStorage.getItem('jjj_home0') || 'null') || { tpl: '', who: [], age: '', floor: '' }; h.floor = FLN[S.tplQ.fl]; localStorage.setItem('jjj_home0', JSON.stringify(h)); } catch (e2) { }
      render(); const v = document.querySelector('#view .scroll'); if (v) v.scrollTop = 0; return;
    }
    if (d.tplredo) { S.tplRet = 1; return go('s70b'); }
    if (d.tplsh) { S.tplSheet = d.tplsh === 'close' ? null : d.tplsh; return render(); }
    if (d.tplsclr) { GROUPS[d.tplsclr].subs.forEach(x => { delete S.tplF[x[0]]; }); return render(); }
    if (d.tplf) { const [g, v] = d.tplf.split('|'); if (S.tplF[g] === v) delete S.tplF[g]; else S.tplF[g] = v; return render(); }
    if (d.tplx) { if (d.tplx === 'all') S.tplF = {}; else delete S.tplF[d.tplx]; return render(); }
    if (d.tplmore) { S.tplMore = true; return render(); }
    if (d.tplpick) { S.tplPeek = null; S.tplPick = d.tplpick; S.tplView = '2d'; render(); const b = document.querySelector('.tplbig'); if (b) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (d.tplv) { S.tplView = d.tplv; return render(); }
    if (d.tplpeek) { S.tplPeek = d.tplpeek; S.tplPick = null; S.tplView = '2d'; render(); const b = document.querySelector('.tplbig'); if (b) b.scrollIntoView({ block: 'nearest' }); return; }
    if (d.tplfl) { S.tplFl = d.tplfl; return render(); }
    if (d.tplgo) {
      const id = d.tplid || S.tplPick; if (!id || !get(id) || !get(id).open) return;
      S.tpl = id; save(id); const n = get(id).name;
      try { const h = JSON.parse(localStorage.getItem('jjj_home0') || 'null'); if (h) { h.tpl = id; localStorage.setItem('jjj_home0', JSON.stringify(h)); } } catch (e3) { }
      if (S.tplFrom) { useTpl(id); return; }
      const i = S.stack.lastIndexOf('tpl'); S.stack = S.stack.slice(0, Math.max(1, i)); if (S.stack[S.stack.length - 1] !== 'm2') S.stack.push('m2');
      render(); toast('已選「' + n + '」，接著輸入尺寸');
      setTimeout(() => { const v = document.getElementById('view'); if (!v) return; const x = document.createElement('button'); x.dataset.a = 'dimOpen'; x.hidden = true; v.appendChild(x); x.click(); x.remove(); }, 250);
    }
  });

  // ---------- S86：換格局抽屜（幫我挑＝直接用揪揪居家評估的結果；自己篩選＝原篩選頁） ----------
  const cur = () => S.stack[S.stack.length - 1];
  function useTpl(id) {
    const P = get(id); if (!P || !P.open) return;
    S.tpl = id; save(id); try { localStorage.setItem(UKEY, '1'); const h = JSON.parse(localStorage.getItem('jjj_home0') || 'null'); if (h) { h.tpl = id; localStorage.setItem('jjj_home0', JSON.stringify(h)); } } catch (e) { }
    const from = S.tplFrom; S.tplFrom = null; S.tplsw = false; S.tplSel = null;
    if (from) { const i = S.stack.lastIndexOf(from); if (i >= 0) S.stack = S.stack.slice(0, i + 1); }
    render(); toast('已換成「' + P.name + '」');
  }
  function swHTML() {
    const R = fromS70(true), P = R.P, el = esc((S.ctx && S.ctx.elder) || '長輩'), sel = S.tplSel || chosen();
    const alts = [R.near, ...TPL.filter(t => t.open && t.id !== P.id)].filter(Boolean).filter((t, i, a) => a.indexOf(t) === i).slice(0, 2);
    const best = `<button type="button" class="tplsw-best${sel === P.id ? ' on' : ''}" data-tplsw="sel|${P.id}" aria-pressed="${sel === P.id}"><img src="${IMG(P.id, '2d')}" alt="${esc(P.name)}的平面圖">
      <span><small>揪揪覺得最像</small><b>${esc(P.no || P.id)}｜${esc(P.name)}</b><span class="tplsw-ch">${R.like.map(x => `<i class="ok">${esc(x)}</i>`).join('')}${R.q.distGuess ? '<i>臥室到浴室：還不確定</i>' : ''}</span>
      <small>依你在說說看講的${Object.keys((S.s70 || {}).photos || {}).length ? '與照片' : ''}${bbM(S.meas) ? '、AR 量測' : ''}</small></span></button>`;
    const alt = t => t.open
      ? `<button type="button" class="tplsw-alt${sel === t.id ? ' on' : ''}" data-tplsw="sel|${t.id}" aria-pressed="${sel === t.id}"><span>${esc(t.no || t.id)}｜${esc(t.name)}</span><b>${sel === t.id ? '已選' : '選這個'}</b></button>`
      : `<div class="tplsw-alt dev"><span>${esc(t.no || t.id)}｜${esc(t.name)}</span><small>陸續開放</small></div>`;
    const S0 = get(sel) || P;
    return `<div class="tplswbg" data-tplsw="close"><div class="tplsws" role="dialog" aria-modal="true" aria-label="換${el}家的格局" data-tplswin="1"><div class="grab"></div>
      <b class="tplsw-h">換${el}家的格局</b><div class="tplsw-sub">選好後地圖和燈號位置一起換；量過的尺寸照用</div>
      <div class="s70tabs tplsw-tabs" role="group" aria-label="怎麼找格局"><button type="button" aria-pressed="true">揪揪幫我挑</button><button type="button" aria-pressed="false" data-tplsw="filter">自己篩選</button></div>
      ${best}${alts.map(alt).join('')}
      <button type="button" class="btn" data-tplsw="use|${S0.id}">用 ${esc(S0.no || S0.id)} 這個格局</button></div></div>`;
  }
  const paintSw = () => { const v = document.getElementById('view'); if (!v) return; const o = v.querySelector('.tplswbg'); if (o) o.remove(); if (S.tplsw) v.insertAdjacentHTML('beforeend', swHTML()); };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tplsw]'); if (!t) return;
    const [a, x] = t.dataset.tplsw.split('|');
    if (a === 'close' && e.target.closest('[data-tplswin]')) return; // 點抽屜裡面不關
    e.preventDefault(); e.stopPropagation();
    if (a === 'open') { S.tplsw = true; S.tplFrom = cur(); S.tplSel = null; return paintSw(); }
    if (a === 'close') { S.tplsw = false; return paintSw(); }
    if (a === 'sel') { S.tplSel = x; return paintSw(); }
    if (a === 'use') return useTpl(x);
    if (a === 'filter') { S.tplsw = false; paintSw(); S.tplPick = chosen(); S.tplView = '2d'; S.tplSheet = null; return go('tplf'); }
  }, true);
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(() => { if (S.tplsw) { if (S.tplFrom && cur() !== S.tplFrom) { S.tplsw = false; return; } paintSw(); } });

  // 12/03 公版大卡 3D：用 cad3d.js（長輩家讀 cad.js，其他公版讀 tplcad.js）
  let m3d = null;
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, el) => {
    const h = el && el.querySelector('[data-tpl3d]'); if (!h || !S.tpl3dcfg) return; const cfg = S.tpl3dcfg;
    (m3d = m3d || import('./cad3d.js?v=20261203c')).then(M => { if (h.isConnected) M.mount(h, cfg); }).catch(er => { h.innerHTML = '<div class="muted" style="padding:12px">這台裝置無法顯示 3D：' + esc(er.message) + '</div>'; });
  });
  // 揪居家主頁的居家地圖：顯示選了哪個公版；「選房型開始擺」改成先選公版
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, el) => {
    if (v !== 'm2' || !el) return;
    const card = el.querySelector('[data-hmapcard]'); if (!card) return;
    const T = S.tpl && get(S.tpl);
    const pre = card.querySelector('.hmap.tpl');
    if (pre) {
      const lab = pre.querySelector('.ov .muted'); if (lab && T) lab.textContent = '公版：' + T.name + '（示意）';
      if (T && T.id !== 'A') { const w = pre.querySelector('.cadw'); if (w) w.innerHTML = `<img src="${IMG(T.id, '2d')}" alt="${esc(T.name)}平面示意圖" style="display:block;width:100%">`; }
    }
    const b = card.querySelector('.hbtn2[data-a="dimOpen"]');
    if (b && !T) { b.removeAttribute('data-a'); b.dataset.tpl = 'open'; }
    if (b && T) b.textContent = '輸入尺寸 ›';
    if (!pre && T && T.id !== 'A' && !card.querySelector('.tplnote')) {
      const h = card.querySelector('.hmh'); if (h) h.insertAdjacentHTML('afterend', `<div class="tplnote">公版「${esc(T.name)}」已選；燈號先畫在範本格局上，門市店員確認尺寸後改成${esc((S.ctx && S.ctx.elder) || '長輩')}家的格局。</div>`);
    }
  });

  const st = document.createElement('style');
  st.textContent = `.tplswbg{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:46;display:flex;align-items:flex-end}
.tplsws{background:#fff;border-radius:22px 22px 0 0;width:100%;padding:10px 16px 20px;box-sizing:border-box;color:#2B2B29;max-height:88%;overflow:auto}
.tplsws .grab{width:40px;height:4px;border-radius:2px;background:#D8D3CF;margin:0 auto 12px}.tplsw-h{display:block;font-size:18px}.tplsw-sub{font-size:13px;color:#6f676c;margin:2px 0 12px}
.tplsw-tabs{margin:0 0 14px}.tplsw-best{display:flex;gap:10px;width:100%;text-align:left;font:inherit;color:inherit;background:#fff;border:1.5px solid #E6E1DD;border-radius:14px;padding:10px;cursor:pointer}
.tplsw-best.on{border-color:#D0003B;background:#FFF6F8}.tplsw-best img{width:92px;height:92px;object-fit:contain;background:#fff;border-radius:8px;flex:none}.tplsw-best>span{display:flex;flex-direction:column;gap:3px}
.tplsw-best small{font-size:12px;color:#6f676c}.tplsw-best b{font-size:15px}.tplsw-ch i{display:inline-block;font-style:normal;font-size:12px;border-radius:10px;padding:1px 8px;margin:2px 4px 0 0;background:#F3F0EE;color:#6d6660}.tplsw-ch i.ok{background:#E6F4EC;color:#1F6B42}
.tplsw-alt{display:flex;justify-content:space-between;align-items:center;width:100%;font:inherit;color:inherit;text-align:left;background:#fff;border:1px solid #E6E1DD;border-radius:12px;padding:11px 12px;margin-top:8px;cursor:pointer;min-height:44px;box-sizing:border-box}
.tplsw-alt.on{border-color:#D0003B;background:#FFF6F8}.tplsw-alt b{color:#D0003B;font-size:13px;flex:none}.tplsw-alt.dev{color:#8a8480;cursor:default}.tplsw-alt.dev small{font-size:12px}
.tplsws .btn{margin-top:14px}
.tple-hero{display:flex;align-items:center;gap:10px;margin:14px 20px 4px}.tple-hero img{width:76px;height:76px;border-radius:50%;background:#fbf3e4;object-fit:cover;border:3px solid #fff;flex:none;box-shadow:0 1px 4px rgba(0,0,0,.12)}
.tple-say{background:#fff;border-radius:14px;padding:10px 14px;font-size:18px;font-weight:700;position:relative;line-height:1.45}.tple-say small{display:block;font-size:13px;color:#6f676c;font-weight:400;margin-top:2px}
.tple-say:before{content:"";position:absolute;left:-7px;top:50%;margin-top:-8px;width:16px;height:16px;background:#fff;transform:rotate(45deg)}
.tple-cards{display:flex;flex-direction:column;gap:32px;margin:16px 20px 28px}
.tple-cd{display:block;width:100%;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.12);border:0;padding:0;text-align:left;font:inherit;color:inherit;cursor:pointer}
.tple-cd>img{width:100%;aspect-ratio:2/1;height:auto;object-fit:contain;display:block;background:#fbf6ee}
.tple-t{display:flex;align-items:center;gap:10px;padding:10px 12px;min-height:44px}
.tple-n{width:26px;height:26px;border-radius:50%;background:#D4003C;color:#fff;font-weight:700;text-align:center;line-height:26px;font-size:14px;flex:none;font-style:normal}
.tple-nm{font-size:16.5px;font-weight:700;line-height:1.4;flex:1}.tple-nm small{display:block;font-size:12.5px;color:#6f676c;font-weight:400}
.tple-tag{display:inline-block;background:#fff;border:1.5px solid #D4003C;color:#D4003C;border-radius:4px;padding:0 6px;font-size:12px;font-weight:700;margin-left:6px;vertical-align:2px;line-height:1.5}
.tple-res{display:flex;gap:10px;align-items:center;margin:0 12px 12px;padding:8px 10px;background:#fbf6ee;border-radius:10px;font-size:14px}.tple-res img{width:64px;height:48px;object-fit:cover;border-radius:6px;flex:none}.tple-res small{display:block;color:#6f676c;font-size:12.5px}
.tplsrc{font-size:13px;color:#6f676c;margin-top:8px}.tplkv{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #f1eeec}.tplkv:last-child{border-bottom:0}.tplkv .k{color:#6f676c;font-size:13px;width:56px;flex:none;padding-top:2px}.tplkv .v{flex:1;font-size:15px;line-height:1.5}
.tplg{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 20px}
.tplc{display:flex;flex-direction:column;gap:3px;text-align:left;background:#fff;border:1.5px solid #E8E4E0;border-radius:14px;padding:8px;font:inherit;color:inherit;cursor:pointer}
.tplc.on{border-color:var(--brand,#D4003C);background:#FFF6F8}
.tplc img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:8px}
.tplc .tt{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:.92em;line-height:1.35}
.tplc .muted{font-size:.8em;line-height:1.35}
.tplbig{margin-top:12px}.tplbig .tpltop{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.tplbig .hseg{flex:none}.tplbig .hseg button{white-space:nowrap;padding:4px 12px}
.tplimg{display:block;width:100%;border-radius:10px;background:#fff}.tplimg.dk{background:#1D2433}
.tplnote{background:#FFF8E6;color:#6B5200;border-radius:10px;padding:8px 10px;font-size:.82em;line-height:1.5;margin:6px 0}
.tplnote button{background:none;border:0;color:var(--brand,#D4003C);font:inherit;font-weight:700;padding:0 0 0 4px;cursor:pointer}
.tplmode{display:flex;margin:0 20px 10px;background:#EEE;border-radius:22px;padding:3px}.tplmode button{flex:1;display:flex;justify-content:center;text-align:center;border:0;background:none;padding:9px 0;border-radius:20px;font:inherit;color:#666;cursor:pointer}.tplmode button.on{background:#fff;color:var(--brand,#D4003C);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.tplstep{font-size:.85em;color:#888;padding:0 16px 6px}
.tplqn{display:flex;gap:8px;align-items:center;font-weight:700;margin-bottom:8px}.tplqn i{font-style:normal;width:22px;height:22px;border-radius:11px;background:var(--brand,#D4003C);color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.tplops{display:flex;flex-wrap:wrap;gap:8px}.tplops button{border:1px solid #DDD;border-radius:18px;padding:8px 12px;background:#fff;font:inherit;font-size:.92em;color:inherit;cursor:pointer}.tplops button.on{border-color:var(--brand,#D4003C);background:#FDE7EC;color:var(--brand,#D4003C);font-weight:700}.tplops button:disabled{opacity:.4;cursor:default}.tplops em{font-style:normal;color:#999}
.tplrole{display:inline-block;font-size:11px;padding:1px 7px;border-radius:8px;background:#FDE7EC;color:var(--brand,#D4003C);margin-left:4px;font-weight:400}
.tplrec{border:2px solid var(--brand,#D4003C)}.tplrecn{font-size:1.1em;font-weight:700;margin:6px 0}.tplrec .tplimg{margin:8px 0}
.tpllinks{display:flex;justify-content:space-between;margin-top:12px}.tpllinks button{background:none;border:0;color:var(--brand,#D4003C);font:inherit;font-size:.92em;padding:0;cursor:pointer}
.tplbar{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 12px;background:#fff;border-bottom:1px solid #EEE;position:sticky;top:0;z-index:2}.tplbar button{display:flex;justify-content:center;align-items:center;text-align:center;border:1px solid #DDD;border-radius:18px;padding:8px 4px;background:#fff;font:inherit;font-size:.92em;color:inherit;cursor:pointer}.tplbar button.on{border-color:var(--brand,#D4003C);background:#FDE7EC;color:var(--brand,#D4003C);font-weight:700}
.tplbar button i.n{font-style:normal;display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;margin-left:6px;border-radius:10px;background:var(--brand,#D4003C);color:#fff;font-size:12px;font-weight:700}
.tplap{display:flex;align-items:center;gap:8px;padding:10px 12px 0}.tplaps{display:flex;gap:6px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}.tplaps::-webkit-scrollbar{display:none}.tplaps button{flex:none;white-space:nowrap;border:1px solid #E7B8C4;background:#fff;color:var(--brand,#D4003C);border-radius:14px;padding:4px 10px;font:inherit;font-size:.82em;cursor:pointer}.tplap .clr{flex:none;border:0;background:none;color:#888;font:inherit;font-size:.82em;padding:4px 0;cursor:pointer}
.tplsort{font-size:.78em;color:#888;padding:10px 16px 0}
.tplhr{margin:14px 20px 0;border-top:2px dashed #D6D6D6}
.tplc.dev{filter:grayscale(1);opacity:.45;cursor:default}.tplc.dev.peek{filter:none;opacity:1;cursor:pointer;background:#F4F4F4}.tplc.dev.peek img{filter:grayscale(1);opacity:.7}.tplc.dev.peek.on{border-color:#D4003C;background:#FDF2F5}.tplc.dev.peek.on img{filter:none;opacity:1}.tplfl{display:flex;gap:6px;margin:8px 0 2px}.tplfl button{flex:1;border:1.5px solid #ccc;background:#fff;border-radius:16px;padding:6px 0;font-size:.9em;color:#555}.tplfl button.on{border-color:#D4003C;color:#D4003C;background:#FDF2F5;font-weight:700}
.tplmore{display:block;text-align:center;width:calc(100% - 40px);margin:10px 20px 0;padding:10px;border:1px dashed #CCC;border-radius:10px;background:#fff;color:var(--brand,#D4003C);font:inherit;font-size:.92em;cursor:pointer}
.tplsbg{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:50}.tplsheet{position:fixed;left:0;right:0;bottom:0;max-width:480px;margin:0 auto;max-height:80vh;overflow:auto;background:#fff;border-radius:16px 16px 0 0;padding:14px 16px 18px;z-index:51}.tplsheet .grab{width:40px;height:4px;border-radius:2px;background:#DDD;margin:0 auto 12px}
.tplsg{font-weight:700;color:#555;margin:14px 0 8px;font-size:.92em}.tplsbtn{display:flex;gap:10px;margin-top:16px}.tplsbtn .btn{margin:0}.tplsbtn .ghost{flex:1}.tplsbtn .btn:last-child{flex:2}`;
  document.head.appendChild(st);
})();
