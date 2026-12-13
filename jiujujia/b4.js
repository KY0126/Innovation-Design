// 揪居家｜介面總整理第 4 批（2026/12/01 使用者確認「全部照這樣改」）
// ① 為你推薦（只有推薦，不再分頁）＋揪心願家庭／公益／企業（S11 第 9 版）
// ② 第 0 步「認識你的家」、家庭許願新題目、公益表單（7 區塊 21 題）、企業表單（7 區塊 17 題）
// ③ 擺擺看兩步驟：擺放商品（拖曳、復原、全部清除、左右轉）→ 看效果（照片模式：定稿生活感照片、開燈／關燈拖軸、沿路走一遍、重新擺放；12/03 起不開放 720° 旋轉）
// ④ 揪居家周邊好禮（原「集章」，S56：最新›當期活動›登記抽›詳情；積木或揪揪一家人聯名，每階二選一）＋優惠券第 3 版（IKEA 模式）
// 載入順序：wish.js、tpl.js 之後。示範資料存在瀏覽器（localStorage），不寫資料庫。
(function () {
  const J = window.JJJ; if (!J) return;
  const { V, S, esc, toast, render, go } = J;
  const hdr = J.hdr;
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } return v; };
  const nf = n => Number(n).toLocaleString('en-US');
  const chips = (key, opts, val, multi) => opts.map(o => { const on = multi ? (val || []).includes(o) : val === o; return `<button class="slot" style="margin:6px 6px 0 0" data-k4="${key}|${esc(o)}" aria-pressed="${on}">${esc(o)}</button>`; }).join('');
  ['whome', 'wpub', 'wcorp', 'zred', 'zcx'].forEach(v => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); });

  // ---------- 公版縮圖（第 0 步、我的收藏共用） ----------
  const TPLS = () => (window.JJJTPL ? window.JJJTPL.TPL : []);
  const TPLN = { A: '老公寓・一房', B: '老公寓・三房', C: '電梯三房', D: '電梯兩房', E: '小宅／社宅', F: '透天一樓', G: '透天・三層' };

  // =====================================================================
  // ① 為你推薦：只有推薦（S56 拿掉「集章」分頁；周邊好禮改放在 最新›當期活動›登記抽）
  V.rec = () => V.x0().replace(hdr('全部服務'), hdr('為你推薦')); // 沿用全部服務（family.js V.x0）的畫面，不另存一份
  { const L0 = J.LOAD.rec; J.LOAD.rec = async () => { if (L0) await L0(); if (J.LOAD.x0) await J.LOAD.x0(); }; }

  // =====================================================================
  // ② 第 0 步：認識你的家（只問一次，全功能共用）
  // =====================================================================
  const HOME0 = () => LS('jjj_home0');
  V.whome = () => {
    const h = S.k4h || (S.k4h = Object.assign({ tpl: (window.JJJTPL && window.JJJTPL.current()) || '', who: [], age: '', floor: '' }, HOME0() || {}));
    // 12/02 公版統一：和「選擇格局公版」同規則，只開放 A 長輩家、C 子女家，其餘灰底不能點
    const OPEN = t => !!t.open, tOK = TPLS().some(t => t.id === h.tpl && OPEN(t));
    const ok = tOK && h.who.length && h.age;
    const tb = t => OPEN(t)
      ? `<button class="k4tp${h.tpl === t.id ? ' on' : ''}" data-k4="tpl|${t.id}" aria-pressed="${h.tpl === t.id}"><img src="home/tpl/${t.id}_3d.jpg" alt="" loading="lazy"><span>${t.no || t.id}｜${esc(TPLN[t.id] || t.name)}${t.role ? `<em class="k4role">${t.role}</em>` : ''}</span></button>`
      : `<div class="k4tp dev" aria-disabled="true"><img src="home/tpl/${t.id}_3d.jpg" alt="" loading="lazy"><span>${t.no || t.id}｜${esc(TPLN[t.id] || t.name)}</span></div>`;
    const tp = TPLS().filter(OPEN).map(tb).join('') + `<div class="k4tpdev">${TPLS().filter(t => !OPEN(t)).map(tb).join('')}</div>`;
    return `<div class="top"><button class="back" data-k4back="1">‹ 取消</button><h1>認識你的家</h1><span></span></div><div class="scroll" style="padding-top:12px">
      <div class="card"><b>先認識你的家（只問這一次）</b><div class="muted" style="font-size:.88em">4 題，約 30 秒。存好之後，評估、擺擺看、揪心願都會用到，不用再填。</div></div>
      <div class="card"><b>你家比較像哪一種？</b> <span class="k4req">必填</span><div class="muted" style="font-size:.8em">用途：決定 3D 公版</div><div class="k4tps">${tp}</div>
        <b style="display:block;margin-top:12px">家裡有誰？（可複選）</b> <span class="k4req">必填</span><div>${chips('who', ['長輩獨居', '長輩夫妻同住', '和子女同住', '有幼兒', '有寵物'], h.who, true)}</div>
        <b style="display:block;margin-top:12px">長輩的年齡層</b> <span class="k4req">必填</span><div class="muted" style="font-size:.8em">只收區間，不收生日</div><div>${chips('age', ['65–74', '75–84', '85 以上', '家裡沒有長輩'], h.age)}</div>
        <b style="display:block;margin-top:12px">長輩主要住幾樓？</b> <span class="k4add">加分</span><div>${chips('floor', ['1 樓', '2 樓以上有電梯', '2 樓以上沒電梯'], h.floor)}</div></div>
      <div class="pad muted" style="font-size:.85em">只有你和你指定的家人看得到；統計時只用整體數字。</div></div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-k4h0="1" ${ok ? '' : 'disabled'}>存好，開始許願</button></div>`;
  };

  // ---------- 家庭許願：第 1 步加題、第 4 步加題 ----------
  const _wnew = V.wnew;
  const BONUS = [['for', '這個心願主要為了誰'], ['when', '什麼時候'], ['now', '現在怎麼處理'], ['photo', '照片']];
  function famReq(s) { const miss = []; if (!s.hope || !s.hope.trim()) miss.push('希望'); if (!s.stuck || !s.stuck.trim()) miss.push('卡在哪'); if (!s.freq) miss.push('多常遇到'); if (!(s.types || []).length) miss.push('需求類型'); return miss; }
  function carry() {
    const h = HOME0(); if (!h) return '';
    const t = TPLS().find(x => x.id === h.tpl);
    return `<div class="card k4carry"><div style="display:flex;justify-content:space-between"><b>已從你的家帶入</b><button class="lnk" data-k4h0e="1">修改</button></div><div class="muted" style="font-size:.85em">${esc(S.hh && S.hh.household ? (S.hh.household.city || '') + (S.hh.household.district || '') : '')}${t ? '｜公版 ' + (t.no || t.id) + ' ' + esc(t.name) : ''}｜${esc(h.who.join('、'))}｜長輩 ${esc(h.age)}${h.floor ? '｜' + esc(h.floor) : ''}</div></div>`;
  }
  function k4step1(n) {
    const s = n.story, miss = famReq(s), bonus = BONUS.filter(([k]) => k === 'photo' ? !s.photo : k === 'for' ? !(s.for || []).length : !s[k]);
    const banner = miss.length ? `<div class="card k4hint"><b>填得越完整，越有機會推出你想要的產品</b><div class="muted" style="font-size:.85em">必填還差 ${miss.length} 項：${miss.join('、')}。總部季審時會優先看描述完整、附照片或拼圖的心願。</div></div>`
      : `<div class="card k4okc"><b>✓ 已可送出</b><div class="muted" style="font-size:.85em">想讓心願更容易被選上，可以再補：${bonus.length ? bonus.map(([, l]) => l).join('、') : '都補齊了'}（季審只看心願內容，不看個人資料）</div></div>`;
    const extra = `<div class="card"><b>多常遇到</b> <span class="k4req">必填</span><div>${chips('freq', ['每天', '每週', '每月', '偶爾'], s.freq)}</div>
      <b style="display:block;margin-top:10px">這個心願主要為了誰（可複選）</b> <span class="k4add">加分</span><div>${chips('for', ['長輩', '育兒', '寵物', '全家'], s.for, true)}</div>
      <b style="display:block;margin-top:10px">現在怎麼處理</b> <span class="k4add">加分</span><div>${chips('now', ['忍著', '自己買東西替代', '請人來修', '還沒想到辦法'], s.now)}</div>
      <b style="display:block;margin-top:10px">需求類型（選一到兩個）</b> <span class="k4req">必填</span><div>${chips('types', ['防跌照明', '用火用電安全', '聯絡與陪伴', '省力家事', '節電與保養', '無障礙改善'], s.types, true)}</div>
      <label class="muted" style="display:block;margin-top:10px">卡在哪（一句話，必填）<input class="fld" data-wst="stuck" value="${esc(s.stuck || '')}" placeholder="夜燈太亮，很刺眼"></label></div>`;
    return { banner, extra, ok: !miss.length };
  }
  function k4step3(n) {
    const s = n.story;
    return `<div class="card"><b>希望價格帶</b> <span class="k4add">加分</span><div>${chips('price', ['1,000 元以內', '1,000–3,000 元', '3,000 元以上'], s.price)}</div>
      <b style="display:block;margin-top:10px">如果推出，你會？</b> <span class="k4add">加分</span><div>${chips('buy', ['自己買', '買給爸媽', '揪親友一起買', '先觀望'], s.buy)}</div>
      <b style="display:block;margin-top:10px">有進度時怎麼通知你</b> <span class="k4req">必填</span><div>${chips('notify', ['App', 'LINE'], s.notify)}</div></div>`;
  }

  // ---------- ③ 擺擺看兩步驟（許願第 2 步「拼出來」） ----------
  const PIMG = { light: 'home/appl/07.jpg', strip: 'home/appl/09.jpg', btn: 'home/appl/10.jpg', rail: 'home/shop/rail.jpg', mat: 'home/shop/mat.jpg', smoke: 'home/appl/11.jpg', plug: 'home/appl/12.jpg' };
  const ROOMS = { bed: [0, 0, 4, 3.5, '臥室床邊'], hall: [0, 3.5, 9, 4.6, '走道'], bath: [4, 0, 6.2, 3.5, '浴室門口'] };
  const ROUTE = ['bed', 'hall', 'bath'];
  const partOf = id => (S.wp && S.wp.parts.find(p => p.id === id)) || null;
  const roomOf = (x, y) => Object.keys(ROOMS).find(k => { const r = ROOMS[k]; return x / 1000 >= r[0] && x / 1000 <= r[2] && y / 1000 >= r[1] && y / 1000 <= r[3]; });
  const LIGHTS = ['light', 'strip'];
  function cartOf(n) { const c = {}; (n.build || []).forEach(b => { if (b.part) c[b.part] = (c[b.part] || 0) + 1; }); return Object.entries(c).map(([k, q]) => ({ p: partOf(k), q })).filter(x => x.p); }
  function cartBar(n) {
    const L = cartOf(n), qty = L.reduce((a, x) => a + x.q, 0), sum = L.reduce((a, x) => a + x.p.p * x.q, 0);
    if (!L.length) return '';
    return `<div class="card k4cart"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>我想買的　${qty} 件</b><span class="muted" style="font-size:.8em">商品和價格同線上購物</span></div>
      <div class="k4its">${L.map(x => `<div class="k4it">${x.q > 1 ? `<i>${x.q}</i>` : ''}${PIMG[x.p.id] ? `<img src="${PIMG[x.p.id]}" alt="">` : '<span class="k4noimg"></span>'}<b>${esc(x.p.n)}</b><span>$${nf(x.p.p)}</span></div>`).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><span><small class="muted" style="display:block">小計</small><b style="color:#D4003C;font-size:1.2em">NT$ ${nf(sum)}</b></span><button class="btn" data-k4cart="1" style="width:auto;margin:0;padding:0 18px">全部加入購物車</button></div></div>`;
  }
  const stp = ph => `<div class="k4stp"><span class="${ph === 'place' ? 'on' : 'dn'}"><b>${ph === 'place' ? '1' : '✓'}</b>擺放商品</span><span class="${ph === 'view' ? 'on' : ''}"><b>2</b>看效果</span></div>`;
  function walkCard(n, ps) {
    const w = S.k4walk; if (!w) return '';
    const segs = ps || ROUTE.map(k => { const its = (n.build || []).filter(b => b.part && LIGHTS.includes(b.part) && b.x != null && roomOf(b.x, b.y) === k); return { k, name: ROOMS[k][4], lit: its.length, names: [...new Set(its.map(b => (partOf(b.part) || {}).n))] }; });
    const g = segs[Math.min(w.i, 2)];
    return `<div class="card k4walk" data-k4walkc="1"><b style="font-size:1.05em">第 ${Math.min(w.i, 2) + 1} 段：${esc(g.name)}</b><div class="k4bar"><i style="width:${(Math.min(w.i, 2) + 1) / 3 * 100}%"></i></div>
      <div class="k4seg">${segs.map((s, i) => `<span class="${i === Math.min(w.i, 2) ? 'on' : ''}">${esc(s.name)}</span>`).join('')}</div>
      <div class="rs" style="margin-top:6px">${g.lit ? '這一段亮：' + esc(g.names.join('、')) + '（' + g.lit + ' 個）' : '<b style="color:#A3002E">這一段沒有燈，半夜會暗</b>；建議放一個感應夜燈'}</div>
      <div class="k4two"><button class="btn ghost" data-k4walk="${w.run ? 'pause' : 'play'}">${w.run ? '暫停' : (w.i >= 2 ? '再走一次' : '繼續')}</button>${ps && w.i < 2 ? '<button class="btn ghost" data-k4walk="next">下一段</button>' : ''}<button class="btn ghost" data-k4walk="light">${S.wcmpPos != null && S.wcmpPos > 50 ? '切成關燈' : '切成開燈'}</button><button class="btn ghost" data-k4walk="stop">結束</button></div></div>`;
  }
  let walkT = null;
  function walkStop() { if (walkT) { clearInterval(walkT); walkT = null; } }
  function walkRun() { walkStop(); if (S.k4phw) { const w = S.k4walk; if (w) w.last = 0; requestAnimationFrame(walkTick); return; } walkT = setInterval(() => { const w = S.k4walk; if (!w || !w.run) { walkStop(); return; } if (w.i >= 2) { w.run = false; walkStop(); } else w.i++; if (S.stack[S.stack.length - 1] === 'wnew') rr(); }, 2000); }
  // 12/03 照片模式（使用者確認：看效果不開放 720°）：用定稿生活感照片當底，夜間由同一張照片調暗、只留揪夜安燈光。
  // 照片是生成圖，格局與平面圖只大致吻合：先用仿射換算，再依控制點（含三盞預設夜燈位置）修正，控制點上完全對齊。
  // 鍵：tplNow()（'' 為長輩家）；box 為照片裁切範圍（像素），cp 為 [平面 x, y（mm）, 照片 x, y]。
  const PHOTO = {"":{"img":"home/tpl/A_3d.jpg","walk":{"pts":[[648,285],[615,318],[585,350],[575,390],[585,430],[630,452],[660,432],[668,408],[690,385]],"cut":[2,5],"pause":{"0":1.0,"6":0.9}},"box":[430,62,890,458],"m":[[0.05067,-0.04286,563.44015],[0.03187,0.0405,134.03912]],"cp":[[0,0,545,137],[1950,2250,595,302],[6700,450,885,380],[2950,1500,655,292],[4200,4050,585,402],[4950,3700,662,428],[5600,1975,760,370],[6000,5000,648,545],[6000,6250,600,592]],"w":1200,"h":900},"C":{"img":"home/tpl/C_3d.jpg","walk":{"pts":[[838,456],[860,440],[885,402],[905,385],[922,374]],"cut":[1,3],"pause":{"0":1.0,"3":0.9}},"box":[715,270,1075,580],"m":[[0.04951,-0.03483,509.80419],[0.02809,0.0401,81.95365]],"cp":[[8350,2900,830,445],[8700,4300,785,503],[9750,2550,910,382],[9900,3350,878,490],[9575,325,975,385],[10450,1775,965,430],[6400,5450,630,480],[9225,7350,722,650],[2975,7300,400,450],[1050,1300,520,165]],"w":1200,"h":900}};
  const phPt = (c, x, y) => { const a = (X, Y) => [c.m[0][0] * X + c.m[0][1] * Y + c.m[0][2], c.m[1][0] * X + c.m[1][1] * Y + c.m[1][2]], p = a(x, y); let sw = 0, du = 0, dv = 0; for (const [px, py, u, v] of c.cp) { const d2 = (x - px) ** 2 + (y - py) ** 2; if (d2 < 1) return [u, v]; const q = a(px, py), w = 1 / d2; sw += w; du += w * (u - q[0]); dv += w * (v - q[1]); } return [p[0] + du / sw, p[1] + dv / sw]; };

  // 12/03 沿路走一遍（照片模式）：阿嬤走路影片拆成的畫格（正面、背面，依方向左右鏡像），沿照片上描好的路線走。
  // 速度依影片裡踩地那隻腳的後退速度換算（腳不滑）；長輩步頻約每秒 1.6 步；起身與到浴室門口各停一下。
  const ELDER = { front: { src: 'home/walk/elder_front.webp', w: 102, h: 196, n: 35, ax: 45.1, ay: 192, hv: 192, stand: 16, rate: 2.3 }, back: { src: 'home/walk/elder_back.webp', w: 96, h: 197, n: 19, ax: 57.8, ay: 192, hv: 192, stand: 11, rate: 0.9 } };
  const WALK_HT = 64, WALK_SPD = 12.4, SEGN = ['臥室床邊', '走道', '浴室門口'];
  const elderImg = {};
  const eImg = k => elderImg[k] || (elderImg[k] = Object.assign(new Image(), { src: ELDER[k].src }));
  function walkPlan(c) {
    const W = c.walk, [x0, y0] = c.box, P = W.pts.map(([x, y]) => [x - x0, y - y0]), L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), ev = []; let t = 0;
    L.forEach((l, i) => { const pz = W.pause[i] || 0; if (pz) { ev.push({ p: 1, i, t, d: pz }); t += pz; } ev.push({ p: 0, i, t, d: l / WALK_SPD }); t += l / WALK_SPD; });
    return { P, L, ev, T: t, tot: L.reduce((a, b) => a + b, 0), seg: i => i < W.cut[0] ? 0 : i < W.cut[1] ? 1 : 2, segT: [0, 1, 2].map(k => { const e = ev.find(e => (i => i < W.cut[0] ? 0 : i < W.cut[1] ? 1 : 2)(e.i) === k); return e ? e.t : t; }) };
  }
  // 每段亮不亮：路線上的點有沒有落在某盞燈的光圈裡（照片座標，與夜間圖同一個光圈）
  function phSegs(d) {
    const { plan, L } = d, tot = [0, 0, 0], cov = [0, 0, 0], names = [[], [], []];
    plan.P.forEach((p, i) => { if (i === plan.P.length - 1) return; const q = plan.P[i + 1], k = plan.seg(i), n = Math.max(2, Math.round(plan.L[i] / 4));
      for (let j = 0; j < n; j++) { const u = (j + .5) / n, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u; tot[k]++; let hit = false;
        L.forEach(([lx, ly, r], m) => { if (Math.hypot(x - lx, (y - ly) / .75) < r * .7) { hit = true; if (!names[k].includes(d.ln[m])) names[k].push(d.ln[m]); } }); if (hit) cov[k]++; } });
    // 一段裡有一半以上的路被燈照到才算「有燈」
    return SEGN.map((name, k) => { const lit = tot[k] && cov[k] / tot[k] >= .5; return { name, lit: lit ? names[k].length : 0, names: lit ? names[k] : [] }; });
  }
  function walkPos(plan, el) {
    let e = plan.ev[plan.ev.length - 1], u = 1;
    for (const x of plan.ev) if (el >= x.t && el < x.t + x.d) { e = x; u = (el - x.t) / x.d; break; }
    const p = plan.P[e.i], q = plan.P[e.i + 1], k = e.p ? 0 : u;
    return { x: p[0] + (q[0] - p[0]) * k, y: p[1] + (q[1] - p[1]) * k, dx: q[0] - p[0], dy: q[1] - p[1], pause: !!e.p, i: e.i, seg: plan.seg(e.i), done: plan.L.slice(0, e.i).reduce((a, b) => a + b, 0) + plan.L[e.i] * k };
  }
  function walkDraw(cv, d, el, wt) {
    const plan = d.plan, K = cv.width / d.bw, g = cv.getContext('2d'), w = walkPos(plan, el), segs = d.segs;
    g.clearRect(0, 0, cv.width, cv.height); g.save(); g.scale(K, K); g.lineCap = 'round'; g.lineJoin = 'round';
    // 路線：走過的實線、還沒走的虛線；沒有燈的段落用紅色
    let acc = 0;
    plan.P.slice(1).forEach((q, i) => { const p = plan.P[i], l = plan.L[i], dark = !segs[plan.seg(i)].lit, a = Math.min(Math.max((w.done - acc) / l, 0), 1); const m = [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a];
      if (a > 0) { g.setLineDash([]); g.strokeStyle = dark ? '#E62846' : '#FFD696'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(m[0], m[1]); g.stroke(); }
      if (a < 1) { g.setLineDash([3, 4]); g.strokeStyle = dark ? 'rgba(230,40,70,.85)' : 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(m[0], m[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      acc += l; });
    g.setLineDash([]);
    // 阿嬤：往下走用正面、往上走用背面，往右走左右鏡像；亮度依腳下的夜燈光
    const k = w.dy >= 0 ? 'front' : 'back', E = ELDER[k], im = eImg(k), s = WALK_HT / E.hv, flip = w.dx > 0;
    const fi = w.pause ? E.stand : Math.floor(wt * 24 * E.rate / 2) % E.n;
    let lum = 0; d.L.forEach(([lx, ly, r]) => { lum += Math.exp(-((Math.hypot(w.x - lx, (w.y - ly) / .75) / r) ** 2)); }); lum = Math.min(lum, 1.1);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(w.x, w.y, 9, 3, 0, 0, 7); g.fill();
    if (im.complete && im.naturalWidth) {
      const o = d.off || (d.off = document.createElement('canvas')); o.width = E.w; o.height = E.h; const x = o.getContext('2d');
      x.drawImage(im, fi * E.w, 0, E.w, E.h, 0, 0, E.w, E.h); x.globalCompositeOperation = 'multiply';
      x.fillStyle = `rgb(${Math.round(255 * Math.min(.16 + lum * 1.05, 1))},${Math.round(255 * Math.min(.18 + lum * .84, 1))},${Math.round(255 * Math.min(.28 + lum * .58, 1))})`; x.fillRect(0, 0, E.w, E.h);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(im, fi * E.w, 0, E.w, E.h, 0, 0, E.w, E.h);
      g.save(); g.translate(w.x, w.y); if (flip) g.scale(-1, 1); g.drawImage(o, -E.ax * s, -E.ay * s, E.w * s, E.h * s); g.restore();
    }
    // 沒有燈的段落：阿嬤旁邊標「暗」
    if (!segs[w.seg].lit) { g.fillStyle = '#E62846'; const bx = w.x + 12, by = w.y - WALK_HT * .85; g.beginPath(); g.roundRect(bx, by, 28, 20, 5); g.fill(); g.fillStyle = '#fff'; g.font = '700 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('暗', bx + 14, by + 10.5); }
    // 進度條
    const pw = d.bw - 20; g.fillStyle = 'rgba(80,80,90,.9)'; g.fillRect(10, d.bh - 12, pw, 4); g.fillStyle = '#D4003C'; g.fillRect(10, d.bh - 12, pw * Math.min(el / plan.T, 1), 4);
    g.restore(); return w;
  }
  function walkTick(ts) {
    const w = S.k4walk, d = S.k4phw; if (!w || !d) return;
    const cv = document.querySelector('canvas[data-k4walkcv]'); if (!cv) { if (w.run) requestAnimationFrame(walkTick); return; }
    const dt = w.last ? Math.min((ts - w.last) / 1000, .1) : 0; w.last = ts;
    if (w.run) { w.el = (w.el || 0) + dt; const p = walkPos(d.plan, w.el); if (!p.pause) w.wt = (w.wt || 0) + dt; }
    const p = walkDraw(cv, d, w.el || 0, w.wt || 0);
    if (w.run && w.el >= d.plan.T) { w.run = false; w.end = true; }
    if (p.seg !== w.i || (!w.run && w.end && !w.shown)) { w.i = p.seg; if (w.end) w.shown = true; if (S.stack[S.stack.length - 1] === 'wnew') rr(); }
    if (w.run) requestAnimationFrame(walkTick);
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push(v => { const w = S.k4walk; if (v === 'wnew' && w && S.k4phw) { if (!w.run) requestAnimationFrame(ts => { w.last = 0; walkTick(ts); }); } });
  const phNight = {};
  function photoBody(c, its) {
    const [x0, y0, x1, y1] = c.box, bw = x1 - x0, bh = y1 - y0, p = S.wcmpPos == null ? 45 : S.wcmpPos, pk = Math.hypot(c.m[0][0], c.m[1][0]);
    const L = its.filter(i => LIGHTS.includes(i.part)).map(i => { const q = phPt(c, i.x, i.y); return [Math.round(q[0] - x0), Math.round(q[1] - y0), Math.round(1400 * pk * (i.part === 'strip' ? 1.15 : 1))]; });
    const LT = its.filter(i => LIGHTS.includes(i.part));
    S.k4phw = c.walk ? Object.assign(S.k4phw && S.k4phw.c === c ? S.k4phw : {}, { c, bw, bh, L, ln: LT.map(i => i.name || i.part), plan: (S.k4phw && S.k4phw.c === c && S.k4phw.plan) || walkPlan(c) }) : null;
    if (S.k4phw) S.k4phw.segs = phSegs(S.k4phw);
    const key = c.img + '|' + bw + 'x' + bh + '|' + JSON.stringify(L), pos = (W, H, X, Y) => `position:absolute;width:${(W / bw * 100).toFixed(2)}%;left:${(-X / bw * 100).toFixed(2)}%;top:${(-Y / bh * 100).toFixed(2)}%`;
    const tags = its.map(i => { const q = phPt(c, i.x, i.y), l = (q[0] - x0) / bw * 100, t = (q[1] - y0) / bh * 100; return l < 0 || l > 100 || t < 0 || t > 100 ? '' : `<span class="w3tag" style="left:${l.toFixed(1)}%;top:${t.toFixed(1)}%">${i.tag}</span>`; }).join('');
    return `<div class="wcmp k4ph" data-wcmp="1" role="img" aria-label="照片示意：左邊開燈、右邊關燈只剩揪夜安亮" style="--p:${p}%;aspect-ratio:${bw}/${bh}"><img src="${c.img}" alt="" draggable="false" style="${pos(c.w, c.h, x0, y0)}"><div class="wcmp-b"><img data-k4night="${esc(key)}" ${phNight[key] ? `src="${phNight[key]}"` : ''} alt="" draggable="false" style="position:absolute;inset:0;width:100%;height:100%"></div>${S.k4walk && S.k4phw ? `<canvas data-k4walkcv="1" width="${bw * 2}" height="${bh * 2}" style="position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none"></canvas>` : ''}<div class="w3lab" style="z-index:1">${tags}</div><div class="wcmp-l" style="background:rgba(255,255,255,.92);color:#1D2433">開燈</div><div class="wcmp-r">關燈｜只剩揪夜安亮</div><div class="wcmp-h" role="slider" tabindex="0" aria-label="左右拖曳比較開燈與關燈" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p)}"><i>‹ ›</i></div></div>`;
  }
  // 夜間圖：照片整體調暗偏藍＋每盞燈的暖光（以照片本身的明暗上色，所以光會落在地板與牆上）
  function phDraw(img) {
    const key = img.dataset.k4night; if (phNight[key]) { img.src = phNight[key]; return; }
    const [src, sz, js] = [key.split('|')[0], key.split('|')[1], key.slice(key.indexOf('|', key.indexOf('|') + 1) + 1)], [bw, bh] = sz.split('x').map(Number), c = Object.values(PHOTO).find(v => v.img === src), L = JSON.parse(js), K = 2;
    const im = new Image(); im.onload = () => {
      const mk = () => { const v = document.createElement('canvas'); v.width = bw * K; v.height = bh * K; return v; }, day = mk(), g = mk(), w = mk(), out = mk();
      day.getContext('2d').drawImage(im, c.box[0], c.box[1], bw, bh, 0, 0, bw * K, bh * K);
      const o = out.getContext('2d'); o.drawImage(day, 0, 0); o.globalCompositeOperation = 'multiply'; o.fillStyle = 'rgb(26,31,51)'; o.fillRect(0, 0, out.width, out.height);
      const gx = g.getContext('2d'); gx.fillStyle = '#000'; gx.fillRect(0, 0, g.width, g.height); gx.globalCompositeOperation = 'lighter';
      L.forEach(([x, y, r]) => { gx.save(); gx.translate(x * K, y * K); gx.scale(1, .75); const gr = gx.createRadialGradient(0, 0, 0, 0, 0, r * K * 1.6); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(255,255,255,.9)'); gr.addColorStop(.65, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.beginPath(); gx.arc(0, 0, r * K * 1.6, 0, 7); gx.fill(); gx.restore(); });
      const wx = w.getContext('2d'); wx.drawImage(day, 0, 0); wx.globalCompositeOperation = 'multiply'; wx.fillStyle = 'rgb(255,205,135)'; wx.fillRect(0, 0, w.width, w.height); wx.drawImage(g, 0, 0);
      o.globalCompositeOperation = 'lighter'; o.drawImage(w, 0, 0); o.globalAlpha = .45; o.drawImage(w, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.fillStyle = '#FFECBE'; L.forEach(([x, y]) => { o.beginPath(); o.ellipse(x * K, y * K, 4 * K, 3 * K, 0, 0, 7); o.fill(); });
      try { phNight[key] = out.toDataURL('image/jpeg', .85); } catch (e) { return; }
      document.querySelectorAll('img[data-k4night]').forEach(el => { if (el.dataset.k4night === key) el.src = phNight[key]; });
    }; im.src = src;
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => { if (v === 'wnew') el.querySelectorAll('img[data-k4night]:not([src])').forEach(phDraw); });
  function viewBody(n) {
    const its = (n.build || []).map((b, k) => ({ b, k })).filter(({ b }) => b.part && b.x != null).map(({ b, k }) => ({ tag: 'E' + (k + 1), part: b.part, x: b.x, y: b.y, name: (partOf(b.part) || {}).n }));
    const ph = PHOTO[(window.JJJCAD && window.JJJCAD.tplNow()) || ''];
    if (ph) {
      S.w3cfg = null;
      return `<div class="card" style="padding:8px">${stp('view')}${photoBody(ph, its)}
      <div class="k4badge">中間的軸左右拖：左邊開燈、右邊關燈｜照片是示意，格局以平面圖為準</div>
      <div class="k4two"><button class="btn ghost" data-k4walk="go"><span aria-hidden="true">🚶</span> 沿路走一遍</button><button class="btn ghost" data-k4ph="place" style="border-color:#bbb;color:#555">重新擺放</button></div></div>
      ${walkCard(n, S.k4phw ? S.k4phw.segs : null)}${cartBar(n)}`;
    }
    S.k4phw = null;
    S.w3cfg = { key: 'k4v', field: n.field, night: true, compare: true, dn: true, pos: S.wcmpPos == null ? 45 : S.wcmpPos, onPos: p => { S.wcmpPos = p; }, items: its };
    return `<div class="card" style="padding:8px">${stp('view')}
      <div class="w3d k4w3d" data-w3d="k4v" role="img" aria-label="${esc(n.field)} 3D，可 360 度旋轉"><div class="muted" style="padding:12px">3D 載入中…</div></div>
      <div class="k4badge">單指 360° 旋轉｜兩指縮放｜中間的軸左右拖：左邊開燈、右邊關燈</div>
      <div class="k4two"><button class="btn ghost" data-k4walk="go"><span aria-hidden="true">🚶</span> 沿路走一遍</button><button class="btn ghost" data-k4ph="place" style="border-color:#bbb;color:#555">重新擺放</button></div></div>
      ${walkCard(n)}${cartBar(n)}`;
  }
  V.wnew = () => {
    const n = S.wn; if (!n) return _wnew();
    if (n.step === 1) { n.ph = n.ph || 'place'; if (n.ph === 'place') { n.view = '2d'; n.night = false; } }
    let h = _wnew();
    if (n.step === 0) {
      const k = k4step1(n);
      h = h.replace('<div class="card"><div class="muted">誰遇到</div>', `${carry()}${k.banner}<div class="card"><div class="muted">誰遇到</div>`)
        .replace(/<label class="muted" style="display:block;margin-top:8px">卡在哪[\s\S]*?<\/label>/, '')
        .replace('</div><div class="pad" style="padding-bottom:12px', k.extra + '</div><div class="pad" style="padding-bottom:12px')
        .replace(/<button class="btn" data-wnext="1"[^>]*>/, `<button class="btn" data-wnext="1" ${k.ok ? '' : 'disabled'}>`);
    } else if (n.step === 1) {
      if (n.ph === 'view') {
        const top = h.slice(0, h.indexOf('<div class="scroll">'));
        return `${top}<div class="scroll">${J.stepper(['寫下心願', '拼出來', '做法卡', '確認送出'], 1)}${viewBody(n)}</div><div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-wnext="2">下一步：做法卡｜已放 ${n.build.length} 個</button></div>`;
      }
      h = h.replace(/<div class="wtabs">[\s\S]*?復原<\/button><\/div>/, `${stp('place')}<div class="k4act"><span class="k4lock">擺放中：畫面固定不轉動</span><button class="wnbtn" data-wundo="1" ${n.hist && n.hist.length ? '' : 'disabled'}>復原</button><button class="wnbtn" data-k4clr="1" ${n.build.length ? '' : 'disabled'}>全部清除</button></div>`)
        .replace(/(<button class="btn ghost" data-wdel="(\d+)")/, (m, g, i) => `<div class="k4two" style="margin-top:8px"><button class="btn ghost" data-k4rot="${i}|-15">左轉 15°</button><button class="btn ghost" data-k4rot="${i}|15">右轉 15°</button></div>${g}`)
        .replace(/<button class="wtile" data-wsel="(\w+)" aria-pressed="(true|false)"><svg[\s\S]*?<\/svg>/g, (m, id, pr) => PIMG[id] ? `<button class="wtile k4tile" data-wsel="${id}" aria-pressed="${pr}"><img src="${PIMG[id]}" alt="" draggable="false">` : m)
        .replace(/<button class="btn" data-wnext="2"[^>]*>[^<]*<\/button>/, `<button class="btn" data-k4ph="view" ${n.build.length ? '' : 'disabled'}>擺好了，看效果</button>`);
      h = h.replace('</div><div class="pad" style="padding-bottom:12px', cartBar(n) + '</div><div class="pad" style="padding-bottom:12px');
    } else if (n.step === 3) {
      h = h.replace('<div class="card"><b>投稿規範</b>', k4step3(n) + '<div class="card"><b>投稿規範</b>')
        .replace(/<button class="btn" data-wsend="1"[^>]*>/, `<button class="btn" data-wsend="1" ${n.terms.rules && n.terms.license && n.story.notify ? '' : 'disabled'}>`);
    }
    return h;
  };
  // 擺放時零件的角度：畫面重繪後轉動平面圖上的零件符號
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => {
    const n = S.wn; if (v !== 'wnew' || !n || n.step !== 1) return;
    (n.build || []).forEach((b, i) => { if (!b.rot) return; const g = el.querySelector(`.wcad [data-wpin="${i}"]`); if (!g || !g.getBBox) return; try { const bb = g.getBBox(), cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2; g.setAttribute('transform', `rotate(${b.rot} ${cx} ${cy})`); } catch (e) { } });
  });

  // =====================================================================
  // 公益表單、企業表單（題目檔：docs/design/S11_揪心願/S11_三種提案完整題目.md）
  // =====================================================================
  const AREAS = ['臥室到浴室', '廚房', '客廳', '洗衣陽台', '全屋'];
  const FORMS = {
    wpub: { t: '機構發起公益專案', key: 'jjj_pub_forms', send: '送出，等總部審核', note: '總部驗證立案後公開專案；受益戶由立案單位轉介，個人不能提名特定長輩。', B: [
      ['A 單位', [['A1t', '單位類型', 'one', ['基金會', '社福團體', '社區關懷據點', '里辦公室', '醫院社工室', '其他'], 1], ['A1', '單位名稱', 'text', '例：○○社會福利基金會', 1], ['A2', '立案字號', 'text', '例：台內社字第 0000000 號', 1], ['A3', '服務區域（可複選）', 'multi', ['三民區', '苓雅區', '前鎮區', '左營區', '鳳山區', '其他'], 1], ['A4', '單位網站或粉絲專頁', 'text', 'https://', 0]]],
      ['B 服務對象', [['B1', '對象類型（可複選，只收類型）', 'multi', ['獨居長輩', '身障家庭', '經濟弱勢', '其他'], 1], ['B2', '預計受益戶數', 'text', '50 戶', 1], ['B3', '受益戶住宅型態大約分布', 'multi', ['透天', '公寓', '大樓'], 0], ['B4', '長輩年齡層大約分布', 'multi', ['65–74', '75–84', '85 以上'], 0], ['B5', '目前已有的資源', 'multi', ['政府補助', '志工', '其他企業'], 0]]],
      ['C 要改善什麼', [['C1', '區域', 'multi', AREAS, 1], ['C2', '項目', 'multi', ['感應夜燈', '扶手', '止滑', '浴室暖風機', '熱水器檢查'], 1], ['C3', '急迫程度', 'one', ['寒流前', '本季', '今年內'], 1], ['C4', '每戶預算上限', 'text', '例：5,000 元', 0]]],
      ['D 執行配合', [['D1', '受益戶同意方式', 'check', '由單位社工取得長輩本人同意', 1], ['D2', '社工能否陪同到府評估、可配合時段', 'text', '例：平日下午', 1], ['D3', '是否協助完工後的關懷回訪', 'one', ['可以', '不行'], 0]]],
      ['E 募集方式', [['E1', '參與方式（可複選）', 'multi', ['每成交一組捐', '點數捐贈', '企業配捐', '單位自籌'], 1], ['E2', '目標金額或戶數', 'text', '例：50 戶', 1]]],
      ['F 成果與公開', [['F1', '成果回報方式', 'multi', ['完工照片（不含人）', '戶數', '單位確認'], 1], ['F2', '同意公開專案頁（單位名稱、說明、空間照片）', 'check', '同意公開', 1]]],
      ['G 聯絡', [['G1', '窗口姓名、職稱、電話、Email', 'text', '王社工｜社工員｜07-000-0000', 1], ['G2', '個資同意', 'check', '同意全國電子為本專案使用以上聯絡資料', 1]]]] },
    wcorp: { t: '企業合作提案', key: 'jjj_corp_forms', send: '送出，總部商務窗口會聯繫你', note: '總部商務窗口聯繫、簽約後，開員工專屬方案頁或出題；員工資料只給報名名單。', B: [
      ['A 公司', [['A1', '公司名稱、產業', 'text', '示範科技股份有限公司｜半導體', 1], ['A2', '統一編號', 'text', '8 碼', 0], ['A3', '員工數', 'one', ['50 以下', '50–300', '300–1,000', '1,000 以上'], 1], ['A3c', '總部縣市', 'text', '高雄市', 1], ['A4', '在高雄的據點', 'text', '例：楠梓廠', 0]]],
      ['B 合作方式', [['B1', '合作方式（可複選）', 'multi', ['員工家庭福利', '出題共創', '新品引進', '社區團購', '公益配捐'], 1]]],
      ['C 對象與需求', [['C1', '想照顧誰', 'multi', ['員工的爸媽家', '員工自己的家', '社區住戶'], 1], ['C2', '想解決的區域', 'multi', AREAS, 1], ['C3', '員工中爸媽 65 歲以上的大約比例', 'text', '公司估計值，例：30%', 0], ['C4', '過去辦過的類似福利', 'text', '', 0]]],
      ['D 預算', [['D1', '補助方式', 'one', ['全額', '部分', '點數', '員工團購價'], 1], ['D2', '每人補助上限、總預算區間', 'text', '例：每人 3,000 元｜總預算 100 萬內', 1]]],
      ['E 時程與規模', [['E1', '預計參與人數、開始時間', 'text', '例：300 人｜2027 年 3 月', 1], ['E2', '說明會形式', 'one', ['線上', '到公司', '門市'], 0]]],
      ['F 資料與品牌', [['F1', '員工資料處理', 'check', '只給報名名單，不給健康與家庭資料', 1], ['F2', '專屬方案頁可否顯示公司名稱', 'one', ['可以', '不行'], 0], ['F3', '需要的報表', 'multi', ['參與人數', '成交組數', '滿意度'], 0]]],
      ['G 聯絡', [['G1', '窗口姓名、職稱、電話、Email', 'text', '林經理｜福委會｜07-000-0000', 1], ['G2', '個資同意', 'check', '同意全國電子為本提案使用以上聯絡資料', 1]]]] }
  };
  const filled = (q, v) => q[2] === 'multi' ? (v || []).length > 0 : q[2] === 'check' ? !!v : !!(v && String(v).trim());
  function formView(id) {
    const F = FORMS[id], A = S['k4f_' + id] || (S['k4f_' + id] = {}), Q = F.B.flatMap(b => b[1]);
    const miss = Q.filter(q => q[4] && !filled(q, A[q[0]])), add = Q.filter(q => !q[4] && !filled(q, A[q[0]]));
    const banner = miss.length ? `<div class="card k4hint"><b>必填還差 ${miss.length} 項</b><div class="muted" style="font-size:.85em">填得越完整，審核越快、越容易找到企業配捐。</div></div>`
      : `<div class="card k4okc"><b>✓ 已可送出</b><div class="muted" style="font-size:.85em">補充資料：${add.length ? add.map(q => `<button class="lnk" data-k4jump="${q[0]}">＋${esc(q[1].replace(/（.*）/, ''))}</button>`).join(' ') : '都補齊了'}</div></div>`;
    const qh = q => { const v = A[q[0]], tag = q[4] ? '<span class="k4req">必填</span>' : '<span class="k4add">補充</span>';
      const body = q[2] === 'text' ? `<input class="fld" data-k4t="${id}|${q[0]}" value="${esc(v || '')}" placeholder="${esc(q[3])}">`
        : q[2] === 'check' ? `<button class="row" data-k4c="${id}|${q[0]}" style="width:100%;padding:8px 0"><span>${v ? '☑' : '☐'} ${esc(q[3])}</span></button>`
        : `<div>${q[3].map(o => { const on = q[2] === 'multi' ? (v || []).includes(o) : v === o; return `<button class="slot" style="margin:6px 6px 0 0" data-k4f="${id}|${q[0]}|${q[2]}|${esc(o)}" aria-pressed="${on}">${esc(o)}</button>`; }).join('')}</div>`;
      return `<div class="k4q" id="k4q_${q[0]}"><b>${esc(q[1])}</b> ${tag}${body}</div>`; };
    return `<div class="top"><button class="back" data-k4back="1">‹ 取消</button><h1>${F.t}</h1><span></span></div><div class="scroll" style="padding-top:12px">${banner}
      ${F.B.map(([t, qs]) => `<div class="card"><div class="k4blk">${esc(t)}</div>${qs.map(qh).join('')}</div>`).join('')}
      <div class="pad muted" style="font-size:.85em">${esc(F.note)}</div></div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-k4send="${id}" ${miss.length ? 'disabled' : ''}>${F.send}</button></div>`;
  }
  V.wpub = () => formView('wpub');
  V.wcorp = () => formView('wcorp');

  // =====================================================================
  // ④ 揪居家周邊好禮（原集章）＋優惠券第 3 版
  // =====================================================================
  const TIERS = [
    { n: 3, fl: '1F', fn: '1F 積木', fd: '客廳・廚房・樓梯口', m: 'charm', mn: '揪揪 15cm 絨毛吊飾', md: '附珠鍊，掛包包' },
    { n: 6, fl: '2F', fn: '2F 積木', fd: '臥室・浴室', m: 'warm', mn: '揪阿公暖手熱水袋套', md: '兩側插手口，冬天用' },
    { n: 10, fl: '3F', fn: '3F 積木', fd: '神明廳・頂樓花園', m: 'blanket', mn: '揪揪帽兜抱枕毯', md: '抱著是抱枕、打開是毯子、披著是斗篷' }];
  const ST = () => LS('jjj_stamp') || { n: 4, got: {} };
  const floors = st => TIERS.filter(t => st.got[t.n] === 'brick').length;
  // ---------- 揪居家周邊好禮（S56）：活動卡、活動詳情、完成任務提示 ----------
  // 資料：沿用 jjj_stamp（n＝已完成任務項數，got＝每階兌換了哪一款）；兌換只記 got，不減少 n
  const GI = [
    { id: 'charm', cat: '絨毛玩偶', n: 3, pick: 'merch', name: '揪揪 15cm 絨毛吊飾', img: 'm_charm', d: '附珠鍊，掛包包' },
    { id: '1F', cat: '積木', n: 3, pick: 'brick', name: '1F 積木', img: '1F', d: '客廳・廚房・樓梯口' },
    { id: '2F', cat: '積木', n: 6, pick: 'brick', name: '2F 積木', img: '2F', d: '臥室・浴室' },
    { id: '3F', cat: '積木', n: 10, pick: 'brick', name: '3F 積木', img: '3F', d: '神明廳・頂樓花園' },
    { id: 'warm', cat: '居家織品', n: 6, pick: 'merch', name: '揪阿公暖手熱水袋套', img: 'm_warm', d: '兩側插手口，冬天用' },
    { id: 'blanket', cat: '居家織品', n: 10, pick: 'merch', name: '揪揪帽兜抱枕毯', img: 'm_blanket', d: '抱著是抱枕、打開是毯子、披著是斗篷' }];
  const GCATS = ['全部', '積木', '絨毛玩偶', '居家織品'];
  const GSTAGE = { e: ['先評估', ''], i: ['再改善', ''], p: ['後關心', ''], a: ['隨時', ''] }; // 12/13 與主流程一致：三步＋隨時；時間點寫在各任務（t）
  // 11 項任務（+2 的算 2 項）；done 是示範資料（診斷 11/22、預約到店 11/28、安裝 12/1 ＝ 1+1+2 ＝ 4 項）
  const GTASKS = [
    { id: 'e1', s: 'e', n: '完成免費居家診斷（AR 量測＋5 題）', w: 1, done: '11/22' },
    { id: 'e2', s: 'e', n: '邀家人加入長輩家', w: 1 },
    { id: 'e3', s: 'i', n: '預約門市並到店報到', w: 1, done: '11/28' },
    { id: 'i1', s: 'i', n: '揪夜安安裝完成，長輩驗收', w: 2, done: '12/1' },
    { id: 'i2', s: 'i', n: '完工後寫評價', w: 1, nx: 1 },
    { id: 'c1', s: 'i', n: '綁定 LINE 接收關懷通知', w: 1 },
    { id: 'c2', s: 'p', n: '看完第一個月關懷摘要', w: 1, t: '第 30 天' },
    { id: 'p1', s: 'p', n: '半年設備健檢（門市排程，師傅到府）', w: 1, t: '半年後' },
    { id: 'p2', s: 'p', n: '年度到府健檢', w: 2, t: '一年後' },
    { id: 'a1', s: 'a', n: '參加門市活動（一年最多 2 次）', w: 1, v: '去報名' },
    { id: 'a2', s: 'a', n: '年度好物大賞投票（投完一個場域）', w: 1, v: '去投票', nx: 1 }];
  const GRULES = ['一個長輩家一份進度，家人一起完成。', '任務完成後，系統自動記錄。', '兌換後，已完成的項數不會減少。', '每月可登記抽獎一次；登記不影響兌換。', '任務進度和全國電子會員點數分開計算。', '獎項以門市公告為準。'];
  const gElder = () => esc((S.hh && S.hh.household && S.hh.household.elder_name) || (S.ctx && S.ctx.elder) || '長輩');
  const gState = (g, st) => { const got = st.got[g.n]; return got === g.pick ? 'done' : got ? 'other' : st.n >= g.n ? 'can' : 'lock'; };
  const gItems = st => { const rk = { can: 0, lock: 1, done: 2, other: 2 }; return GI.map((g, i) => [g, i]).sort((x, y) => rk[gState(x[0], st)] - rk[gState(y[0], st)] || x[1] - y[1]).map(x => x[0]); };
  const gCur = () => GCATS.includes(S.k4gc) ? S.k4gc : '全部';
  function gSlide(g, st) {
    const s = gState(g, st), stt = s === 'can' ? '<em>可以換</em>' : s === 'lock' ? `再 ${g.n - st.n} 項` : s === 'done' ? '已兌換' : '同階已換另一款';
    return `<div class="k4gs" data-k4gid="${g.id}"><div class="k4gi"><img src="home/brick/${g.img}.jpg" alt="${esc(g.name)}"></div>
      <div class="k4gt"><div class="k4gtx"><small>${g.cat}</small><b>${esc(g.name)}</b><span>完成 ${g.n} 項可換｜${stt}</span></div>${s === 'can' ? `<button type="button" class="btn k4gbtn" data-k4red="${g.n}" data-k4gpick="${g.pick}">去兌換</button>` : ''}</div><p class="k4gd">${esc(g.d)}</p></div>`;
  }
  function gTaskRow(t, cls) {
    const [sn, sd] = GSTAGE[t.s];
    return `<div class="k4gk${cls || ''}"><span><b>${esc(t.n)}${t.w > 1 ? ` <i>+${t.w}</i>` : ''}</b><small>${sn}${t.t ? '｜' + t.t : sd ? '｜' + sd : ''}</small></span>${t.done ? `<span class="muted">已完成 ${t.done}</span>` : `<button type="button" class="k4gdo" data-k4g="do|${t.id}">${t.v || '去做'}</button>`}</div>`;
  }
  V.gift = () => {
    const st = ST(), cat = gCur(), L = gItems(st).filter(g => cat === '全部' || g.cat === cat), N = L.length + (cat === '全部' ? 1 : 0);
    const cur = [3, 6, 10].find(t => st.n < t), reg = st.reg === '2026-12', open = !!S.k4gall;
    const nx = GTASKS.filter(t => !t.done).sort((a, b) => (b.nx || 0) - (a.nx || 0)).slice(0, 2);
    const circ = [3, 6, 10].map(t => `<div class="k4gcc"><i class="${st.n >= t ? 'dn' : t === cur ? 'cu' : ''}">${t}</i><span>${st.n >= t ? (st.got[t] ? '已兌換' : '可以換 1 樣') : `再 ${t - st.n} 項`}</span></div>`).join('');
    const full = Object.keys(GSTAGE).map((k, i) => `<div class="k4gh"><i>${i + 1}</i><b>${GSTAGE[k][0]}${GSTAGE[k][1] ? `（${GSTAGE[k][1]}）` : ''}</b></div>` + GTASKS.filter(t => t.s === k).map(t => gTaskRow(t, ' in')).join('')).join('');
    return `${hdr('活動詳情', { aplus: false })}<div class="scroll" style="padding-top:0">
      <div class="s54bchips k4gchips">${GCATS.map(c => `<button type="button" class="${cat === c ? 'on' : ''}" data-k4g="cat|${c}" aria-pressed="${cat === c}">${c}</button>`).join('')}</div>
      <div class="k4gwrap"><span class="k4gc" id="k4gc">1／${N}</span><div class="k4gcar" id="k4gcar">${cat === '全部' ? '<div class="k4gs cvs"><div class="k4gi cv"><img src="home/gift/gift_cover_A_v1.jpg" alt="揪居家周邊好禮活動封面"></div></div>' : ''}${L.map(g => gSlide(g, st)).join('')}</div>
        <div class="k4gdots" id="k4gdots">${Array.from({ length: N }, (_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div></div>
      ${cat === '積木' ? `<div class="k4gnote">1F＋2F＋3F 集齊一棟高雄老透天。<button type="button" class="s54btx" data-go="zcol">看我的收藏</button></div>` : ''}
      <div class="k4ginfo">揪居家周邊好禮｜2026/12/15-2027/06/30｜試點門市限定</div>
      <div class="card k4gprog"><div class="k4gph"><span>我家的任務進度｜${gElder()}家</span><span>家人一起完成</span></div>
        <div class="k4big"><b>${st.n}</b><span>項已完成</span></div><div class="k4gcs">${circ}</div></div>
      <div class="card"><b class="k4gtt">下一步可以做</b>${nx.map(t => gTaskRow(t)).join('')}
        <button type="button" class="k4gall" data-k4g="all" aria-expanded="${open}">${open ? '收合全部任務' : `看全部任務（${GTASKS.length}）`}</button>${open ? `<div class="k4gfull">${full}</div>` : ''}</div>
      <div class="card"><button type="button" class="k4grl" data-k4g="rules" aria-expanded="${!!S.k4grl}"><b>活動辦法與注意事項</b><span class="muted">${S.k4grl ? '收合' : '展開'}</span></button>${S.k4grl ? `<ul class="k4gul">${GRULES.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>
      <div class="s54bar k4gbar" data-s54bar="1"><div class="s54bl"><b>本月登記抽</b>${reg ? '已登記本月抽獎，1/5 公布' : '完成 3 項可登記｜1/5 公布'}</div><button type="button" class="btn" data-k4g="reg" ${reg || st.n < 3 ? 'disabled' : ''}>${reg ? '已登記' : '登記抽獎'}</button></div></div>`;
  };
  // 當期活動卡（最新›當期活動›全部活動／登記抽；s54b.js 呼叫）
  J.giftCard = () => `<div class="k4gcard"><img src="home/gift/gift_cover_A_v1.jpg" alt="揪居家周邊好禮活動橫幅"><div class="k4gcb"><div class="k4gcl">＝ 登記抽 ＝</div><b>揪居家周邊好禮｜完成任務換好禮、登記抽獎</b>
    <div class="k4gcf"><span><small>活動期間</small>2026/12/15-2027/06/30</span><button type="button" class="k4gdt" data-go="gift">詳情</button></div></div></div>`;
  // 完成任務時的提示（出現在當下頁面底部）；示範用，之後任務真的完成時由各流程呼叫
  J.giftToast = name => {
    const host = document.getElementById('toast'); if (!host || !host.parentNode) return;
    const old = document.getElementById('k4gtoast'); if (old) old.remove();
    host.parentNode.insertAdjacentHTML('beforeend', `<div class="k4gtoast" id="k4gtoast"><span>完成 1 項任務：${esc(name)}</span><button type="button" data-k4g="toast">看可換的好禮</button></div>`);
    const el = document.getElementById('k4gtoast'); setTimeout(() => { if (el.isConnected) el.remove(); }, 5000);
  };
  V.zcol = () => {
    const st = ST(), f = floors(st);
    return `${hdr('我的收藏')}<div class="scroll" style="padding-top:12px">
      <div class="k4bn"><h3>揪居家 Mini 場景｜高雄老透天・三層</h3><p>每一階選積木，就蓋一層；三層都選積木，就是一整棟</p></div>
      <div class="pad" style="display:flex;justify-content:space-between;margin-top:8px"><b>已蓋 ${f} 層／共 3 層</b><span class="muted">已完成 ${st.n} 項</span></div>
      <div class="k4hero"><img src="home/brick/prog_${f}.jpg" alt="高雄老透天三層積木，已蓋 ${f} 層">${TIERS.slice().reverse().map((t, i) => `<div class="fl${st.got[t.n] === 'brick' ? ' dn' : ''}" style="top:${[16, 44, 72][i]}%"><b>${t.fl}${st.got[t.n] === 'brick' ? ' ✓' : ''}</b>${t.n} 項</div>`).join('')}</div>
      <div class="card"><b>揪揪一家人聯名（另一個選擇）</b><div class="k4o2" style="margin-top:8px">${TIERS.map(t => `<div class="o"><img src="home/brick/m_${t.m}.jpg" alt="">${t.n} 項<br>${esc(t.mn.replace('揪揪 ', '').replace('揪阿公', ''))}</div>`).join('')}</div><div class="muted" style="font-size:.85em;margin-top:6px">換了聯名商品，那一層積木就不會蓋上</div></div>
      <div class="card"><span class="muted">其他公版系列（陸續推出）</span><div class="k4oth">${TPLS().filter(t => !t.open).map(t => `<img src="home/tpl/${t.id}_3d.jpg" alt="公版 ${t.no || t.id}">`).join('')}</div></div></div>`;
  };
  V.zred = () => {
    const t = TIERS.find(x => x.n === S.k4tier) || TIERS[0], pick = S.k4pick || 'brick';
    return `<div class="top"><button class="back" data-k4back="1">‹ 返回</button><h1>${t.n} 項兌換</h1><span></span></div><div class="scroll" style="padding-top:12px"><div class="card">
      <span class="pill">完成 ${t.n} 項任務｜二選一</span><h2 style="margin:8px 0 4px">選一個帶回家</h2><div class="muted">兩個都免費，同一階只能換一次。</div>
      <div class="k4ch"><button class="c${pick === 'brick' ? ' on' : ''}" data-k4pick="brick" aria-pressed="${pick === 'brick'}"><img src="home/brick/${t.fl}.jpg" alt=""><b>${t.fn}</b><span class="muted">${esc(t.fd)}</span></button><button class="c${pick === 'merch' ? ' on' : ''}" data-k4pick="merch" aria-pressed="${pick === 'merch'}"><img src="home/brick/m_${t.m}.jpg" alt=""><b>${esc(t.mn)}</b><span class="muted">${esc(t.md)}</span></button></div>
      ${pick === 'brick' ? `<div class="k4sp"><span>約 220 顆粒</span><span>約 長 16 × 寬 8 × 高 7 cm</span><span>8 歲以上</span><span>可和其他兩層疊成一棟</span></div>` : ''}
      ${t.n !== 10 ? `<b style="display:block;margin-top:12px">完成 10 項的聯名主打</b><div class="k4all"><img src="home/brick/m_cape.jpg" alt=""><p>揪揪帽兜抱枕毯：抱著是抱枕、打開是毯子、披著是斗篷。半夜去浴室披著，不會著涼。</p></div>` : ''}
      <div class="k4gb"><b>使用方式</b><p>選好後到綁定門市，請門市店員掃碼領取。</p><b>注意事項</b><p>免費兌換；每個家庭每一階限換 1 次，數量有限，換完為止。</p></div></div></div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-k4redgo="1">完成 ${t.n} 項，兌換${pick === 'brick' ? t.fn : '聯名商品'}（請由門市店員操作）</button></div>`;
  };
  // 優惠券（IKEA 模式）
  const COUP = [
    { id: 'c1', tag: '揪居家會員獨享', where: 'App 預約適用', t: '施工費折 $200', s: '施工費滿 $800 可用', exp: '2026/12/06止', left: '剩 5 天', st: 'ok', k: '施工費' },
    { id: 'c2', tag: '集章獎勵', where: '門市適用', t: '集章獎勵兌換', s: '用 3 章換 1F 積木或絨毛吊飾｜限定門市', exp: '2026/12/31止', st: 'ok', k: '獎勵' },
    { id: 'c3', tag: '揪居家會員獨享', where: '線上、門市適用', t: '居家安全商品 95 折', s: '夜燈、扶手、止滑；最多折 $300', exp: '2026/12/31止', st: 'ok', k: '商品' },
    { id: 'c4', tag: '揪夜安新訂閱', where: 'App 適用', t: '揪夜安月費首月免費', s: '綁定門市發放', exp: '2027/01/31止', st: 'ok', k: '揪居家月費' },
    { id: 'c5', tag: '揪居家會員獨享', where: '門市適用', t: '冷氣清洗 9 折', s: '已於 11/20 使用', exp: '2026/11/30止', st: 'used', k: '施工費' }];
  V.zcp = () => {
    const tab = S.k4ct || 'ok', f = S.k4cf || '全部', L = COUP.filter(c => (tab === 'ok' ? c.st === 'ok' : tab === 'used' ? c.st === 'used' : c.st === 'exp') && (f === '全部' || c.k === f));
    const n = k => COUP.filter(c => c.st === k).length;
    return `${hdr('我的優惠券')}<div class="scroll" style="padding-top:8px"><div class="k4tabs" role="tablist">${[['ok', '可使用 ' + n('ok')], ['used', '已使用'], ['exp', '已過期']].map(([k, l]) => `<button role="tab" data-k4ct="${k}" aria-selected="${tab === k}">${l}</button>`).join('')}</div>
      <div class="pad">${['全部', '施工費', '商品', '揪居家月費', '獎勵'].map(x => `<button class="slot" style="margin:6px 6px 0 0" data-k4cf="${x}" aria-pressed="${f === x}">${x}</button>`).join('')}</div>
      ${L.map(c => `<div class="k4cp${c.st !== 'ok' ? ' off' : ''}"><i class="sp"></i><div class="bd"><div class="tp1"><span class="pill">${esc(c.tag)}</span><span class="ch">${esc(c.where)}</span></div><div class="ti"><span><b>${esc(c.t)}</b><small>${esc(c.s)}</small></span>${c.st === 'ok' ? `<button class="ub" data-k4cpd="${c.id}">使用</button>` : '<span class="muted">已使用</span>'}</div><div class="tear"></div><div class="ex"><span>有效期限：${esc(c.exp)}</span>${c.left ? `<em>${esc(c.left)}</em>` : ''}</div></div></div>`).join('') || '<div class="card muted">沒有符合的優惠券</div>'}
      <div class="card k4hint" style="font-size:.88em">結帳時會自動套用最划算的券；施工費、商品、月費每類每筆最多用一張。</div></div>`;
  };
  V.zcpd = () => {
    const c = COUP.find(x => x.id === S.k4cp) || COUP[0];
    return `${hdr('揪居家專屬優惠券')}<div class="scroll" style="padding-top:0"><div class="k4cphero"><b>${esc(c.t)}</b><span class="dt">${esc(c.exp)}</span><img src="home/jiu_family.png" alt=""></div>
      <div class="card"><span class="pill">${esc(c.tag)}</span><h2 style="margin:8px 0 4px">${esc(c.t)}</h2><p>${esc(c.s)}。</p><div class="muted" style="font-size:.85em;line-height:1.7;margin-top:6px">效期開始：2026/12/01 00:00<br>效期結束：${esc(c.exp.replace('止', ''))} 23:59<br>適用：${esc(c.where)}｜建工二門市、民族店、博愛店、三民中華店</div>
      <div class="k4gb"><b>使用方式</b><p>到適用門市，打開這張券給門市店員掃碼；線上與 App 結帳時自動套用。</p><b>注意事項</b><p>每個家庭限換 2 次；贈品以現場實物為主，數量有限，送完為止；截圖或重複使用無效。</p></div></div></div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-k4cx="${c.id}">前往兌換（請由門市店員操作）</button></div>`;
  };
  const qr = seed => { let x = seed, r = () => (x = (x * 16807) % 2147483647) / 2147483647, c = ''; const N = 21; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const fin = (a, b) => a < 7 && b < 7; const inF = fin(i, j) || fin(i, N - 1 - j) || fin(N - 1 - i, j); if (inF) { const a = i < 7 ? i : i - (N - 7), b = j < 7 ? j : j - (N - 7), ring = Math.max(Math.abs(a - 3), Math.abs(b - 3)); if (ring !== 2) c += `<rect x="${j}" y="${i}" width="1" height="1"/>`; } else if (r() > .52) c += `<rect x="${j}" y="${i}" width="1" height="1"/>`; } return `<svg viewBox="-1 -1 23 23" width="170" height="170" aria-label="會員卡號 QR Code" style="display:block;margin:8px auto"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/>${c}</svg>`; };
  const bars = s => { let x = 0, c = '', k = 7; for (const ch of s) { k = (k * 31 + ch.charCodeAt(0)) % 997; for (let i = 0; i < 4; i++) { const w = 1 + ((k >> i) & 1) + ((k >> (i + 3)) & 1); if (i % 2 === 0) c += `<rect x="${x}" y="0" width="${w}" height="60"/>`; x += w; } } return `<svg viewBox="0 0 ${x} 60" preserveAspectRatio="none" width="100%" height="60" aria-label="券條碼">${c}</svg>`; };
  V.zcx = () => {
    const c = COUP.find(x => x.id === S.k4cp) || COUP[0], st = S.k4store || '建工二門市';
    return `<div class="top"><button class="back" data-k4back="1">‹ 返回</button><h1>揪居家專屬優惠券</h1><span></span></div><div class="scroll" style="padding-top:12px">
      <div class="pad muted" style="font-size:.85em">出示給門市店員，由店員掃碼兌換</div>
      <div class="card" style="text-align:center"><b style="display:block;text-align:left">會員卡號</b>${qr(912000002)}<span class="muted">${esc((S.me && S.me.phone) || '0912000002')}</span></div>
      <div class="card"><span class="pill">${esc(c.tag)}</span><b style="display:block;margin:8px 0">${esc(c.t)}</b>${bars('JJ-' + c.id + '-20261201')}<div class="muted" style="text-align:center;font-size:.85em;letter-spacing:1px">JJ-${c.id.toUpperCase()}-20261201-0412</div>
        <b style="display:block;margin-top:12px">請選擇兌換門市</b><div class="k4grid">${['建工二門市', '民族店', '博愛店', '三民中華店'].map(x => `<button class="slot" data-k4st="${x}" aria-pressed="${st === x}">${x}</button>`).join('')}</div></div></div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-k4cxgo="${c.id}">門市店員已掃碼（示範）</button></div>`;
  };

  // =====================================================================
  // 事件
  // =====================================================================
  function rr() { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; }
  const top = () => S.stack[S.stack.length - 1];
  // 周邊好禮輪播：左右滑時同步「2／7」和圓點（不自動播放）
  function gSync(c) { const w = c.clientWidth || 1, i = Math.round(c.scrollLeft / w), n = c.children.length, el = document.getElementById('k4gc'); if (el) el.textContent = `${Math.min(i, n - 1) + 1}／${n}`; document.querySelectorAll('#k4gdots i').forEach((d, k) => d.classList.toggle('on', k === i)); }
  document.addEventListener('scroll', e => { if (e.target && e.target.id === 'k4gcar') gSync(e.target); }, true);
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-k4rt],[data-k4ws],[data-k4wf],[data-k4sup],[data-k4],[data-k4h0],[data-k4h0e],[data-k4back],[data-k4ph],[data-k4clr],[data-k4rot],[data-k4walk],[data-k4cart],[data-k4f],[data-k4c],[data-k4jump],[data-k4send],[data-k4g],[data-k4red],[data-k4pick],[data-k4redgo],[data-k4ct],[data-k4cf],[data-k4cpd],[data-k4cx],[data-k4st],[data-k4cxgo],[data-wcreate],[data-wsend]');
    if (!t || t.disabled) return; const d = t.dataset, n = S.wn;
    // 許一個揪心願：第一次先認識你的家
    if (d.wcreate) { if (!HOME0()) { e.stopPropagation(); e.preventDefault(); S.k4h = null; go('whome'); } return; }
    if (d.wsend) { if (n && !n.story.notify) { e.stopPropagation(); toast('請選擇有進度時怎麼通知你'); } return; }
    e.stopPropagation();
    if (d.k4rt) { S.recT = d.k4rt; if (d.k4rt === 'wish' && !S.wl2d && J.LOAD.wl2) J.LOAD.wl2().then(render).catch(() => { }); render(); return; }
    if (d.k4ws) { S.wsub = d.k4ws; render(); return; }
    if (d.k4wf) { S.wfst = d.k4wf; render(); return; }
    if (d.k4sup) { LS('jjj_pub_sup', 1); toast('已按「我也支持」，有進度會通知你'); render(); return; }
    if (d.k4back) { S.stack.pop(); render(); return; }
    if (d.k4) {
      const [k, v] = d.k4.split('|');
      if (top() === 'whome') { const h = S.k4h; if (k === 'who') h.who = h.who.includes(v) ? h.who.filter(x => x !== v) : h.who.concat(v); else h[k] = h[k] === v ? '' : v; rr(); return; }
      if (n) { const s = n.story; if (k === 'for') s.for = (s.for || []).includes(v) ? s.for.filter(x => x !== v) : (s.for || []).concat(v); else if (k === 'types') { const a = s.types || []; s.types = a.includes(v) ? a.filter(x => x !== v) : a.length >= 2 ? (toast('需求類型最多選兩個'), a) : a.concat(v); } else s[k] = s[k] === v ? '' : v; rr(); }
      return;
    }
    if (d.k4h0) { const h = S.k4h; LS('jjj_home0', h); try { localStorage.setItem('jjj_tpl', h.tpl); } catch (er) { } S.tpl = h.tpl; S.stack.pop(); toast('已存好你的家'); if (window.JJJWISH) window.JJJWISH.startNew(); else render(); return; }
    if (d.k4h0e) { S.k4h = null; go('whome'); return; }
    if (d.k4ph && n) { n.ph = d.k4ph; n.pick = null; n.sel = null; S.k4walk = null; walkStop(); if (n.ph === 'view') { S.wcmpPos = 45; n.view = '3d'; } rr(); return; }
    if (d.k4clr && n) { if (n.build.length) { n.hist.push(JSON.parse(JSON.stringify(n.build))); n.build = []; n.pick = null; toast('已全部清除，可按「復原」拿回來'); } rr(); return; }
    if (d.k4rot && n) { const [i, dg] = d.k4rot.split('|').map(Number), b = n.build[i]; if (b) { n.hist.push(JSON.parse(JSON.stringify(n.build))); b.rot = (((b.rot || 0) + dg) % 360 + 360) % 360; } rr(); return; }
    if (d.k4walk && n) {
      const w = S.k4walk;
      if (d.k4walk === 'go') { S.k4walk = { i: 0, run: true, el: 0, wt: 0 }; S.wcmpPos = 2; rr(); walkRun(); return; }
      else if (d.k4walk === 'pause') { if (w) w.run = false; walkStop(); }
      else if (d.k4walk === 'play') { if (w) { if (w.end || (!S.k4phw && w.i >= 2)) { w.i = 0; w.el = 0; w.wt = 0; w.end = w.shown = false; } w.run = true; rr(); walkRun(); return; } }
      else if (d.k4walk === 'next') { if (w && S.k4phw) { const nx = Math.min(w.i + 1, 2); w.el = S.k4phw.plan.segT[nx] + .01; w.i = nx; if (!w.run) { w.run = true; rr(); walkRun(); return; } } }
      else if (d.k4walk === 'light') { S.wcmpPos = S.wcmpPos != null && S.wcmpPos > 50 ? 2 : 98; }
      else { S.k4walk = null; walkStop(); S.wcmpPos = 45; }
      rr(); return;
    }
    if (d.k4cart && n) { const L = cartOf(n); if (window.JJJCART) window.JJJCART.addCart(L.map(x => ({ sku: x.p.id, qty: x.q })), '擺擺看'); return; }
    if (d.k4f) { const [id, q, ty, v] = d.k4f.split('|'), A = S['k4f_' + id]; if (ty === 'multi') { const a = A[q] || []; A[q] = a.includes(v) ? a.filter(x => x !== v) : a.concat(v); } else A[q] = A[q] === v ? '' : v; rr(); return; }
    if (d.k4c) { const [id, q] = d.k4c.split('|'), A = S['k4f_' + id]; A[q] = !A[q]; rr(); return; }
    if (d.k4jump) { const el = document.getElementById('k4q_' + d.k4jump); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (d.k4send) { const id = d.k4send, F = FORMS[id], L = LS(F.key) || []; L.push(Object.assign({ at: new Date().toISOString() }, S['k4f_' + id])); LS(F.key, L); S['k4f_' + id] = {}; S.stack.pop(); toast(id === 'wpub' ? '已送出，總部驗證立案後會通知你' : '已送出，總部商務窗口會聯繫你'); render(); return; }
    if (d.k4g) {
      const [k, v] = d.k4g.split('|'), rg = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0, car = document.getElementById('k4gcar'), x = car ? car.scrollLeft : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; const c2 = document.getElementById('k4gcar'); if (c2) { c2.scrollLeft = x; gSync(c2); } };
      if (k === 'cat') { S.k4gc = v; render(); return; }
      if (k === 'all') { S.k4gall = !S.k4gall; rg(); return; }
      if (k === 'rules') { S.k4grl = !S.k4grl; rg(); return; }
      if (k === 'reg') { const st = ST(); if (st.n < 3 || st.reg === '2026-12') return; st.reg = '2026-12'; LS('jjj_stamp', st); toast('已登記本月抽獎，1/5 公布'); rg(); return; }
      if (k === 'do') { toast('完成後系統會自動記錄（示範）'); return; }
      if (k === 'toast') { const el = document.getElementById('k4gtoast'); if (el) el.remove(); if (top() !== 'gift') go('gift'); return; }
      return;
    }
    if (d.k4red) { S.k4tier = +d.k4red; S.k4pick = d.k4gpick || 'brick'; go('zred'); return; }
    if (d.k4pick) { S.k4pick = d.k4pick; rr(); return; }
    if (d.k4redgo) { S.k4cp = 'c2'; S.k4redeem = { tier: S.k4tier, pick: S.k4pick }; go('zcx'); return; }
    if (d.k4ct) { S.k4ct = d.k4ct; render(); return; }
    if (d.k4cf) { S.k4cf = d.k4cf; render(); return; }
    if (d.k4cpd) { S.k4cp = d.k4cpd; go('zcpd'); return; }
    if (d.k4cx) { S.k4cp = d.k4cx; go('zcx'); return; }
    if (d.k4st) { S.k4store = d.k4st; rr(); return; }
    if (d.k4cxgo) {
      const r = S.k4redeem;
      if (r && d.k4cxgo === 'c2') { const st = ST(); st.got[r.tier] = r.pick; LS('jjj_stamp', st); S.k4redeem = null; const t = TIERS.find(x => x.n === r.tier); toast(`已兌換：${r.pick === 'brick' ? t.fn : t.mn}`); S.stack = S.stack.filter(v => v !== 'zred' && v !== 'zcx'); render(); return; }
      toast('門市店員已掃碼（示範），券已使用'); S.stack.pop(); render(); return;
    }
  }, true);
  document.addEventListener('input', e => {
    const t = e.target; if (!t.dataset) return;
    if (t.dataset.k4t) { const [id, q] = t.dataset.k4t.split('|'), A = S['k4f_' + id]; const was = filled([q, '', 'text', '', 1], A[q]); A[q] = t.value; if (was !== filled([q, '', 'text', '', 1], t.value)) rr(); return; }
    const n = S.wn; if (t.dataset.wst && n && n.step === 0) { const b = document.querySelector('[data-wnext="1"]'); if (b) b.disabled = !!famReq(n.story).length; }
  });
  // 離開許願第 2 步時停掉沿路走一遍的計時
  (window.JJJHOOKS = window.JJJHOOKS || []).push(v => { if (v !== 'wnew' && walkT) { walkStop(); S.k4walk = null; } });
  // 12/03 擺擺看跟著「認識你的家」選的公版走（長輩家用 cad.js，其他公版用 tplcad.js）；離開擺擺看就換回長輩家，其他頁面不受影響
  (window.JJJPRE = window.JJJPRE || []).push(v => {
    const C = window.JJJCAD; if (!C || !C.useTpl) return;
    let t = '';
    if (v === 'wnew') { const h = HOME0() || {}; t = (S.k4h && S.k4h.tpl) || h.tpl || S.tpl || ''; }
    // 12/03 揪心願作品頁：用作品存下來的公版顯示（舊作品沒存，就是長輩家）
    else if (v === 'wk' && S.wkd) t = S.wkd.tpl || (S.wkd.story && S.wkd.story.tpl) || '';
    if (t === 'A' || !(window.JJJTPLCAD && window.JJJTPLCAD[t])) t = '';
    C.useTpl(t);
    const n = S.wn; if (v === 'wnew' && n) { if (n.tpl == null) n.tpl = t; else if (n.tpl !== t) { n.tpl = t; n.build = []; n.hist = []; n.sel = null; } }
  });

  if (!document.getElementById('k4css')) document.head.insertAdjacentHTML('beforeend', `<style id="k4css">
.k4tabs{display:flex;margin:0 20px 8px;background:#E9E6E3;border-radius:12px;padding:3px}.k4tabs button{flex:1;min-height:0;height:38px;border:0;border-radius:9px;background:none;color:#555;font-size:15px;display:flex;align-items:center;justify-content:center;gap:6px}.k4tabs button[aria-selected=true]{background:#fff;color:var(--ink);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.k4num{font-style:normal;min-width:20px;height:20px;border-radius:10px;background:#D4003C;color:#fff;font-size:12px;line-height:20px;padding:0 5px}.k4tabs button[aria-selected=true] .k4num{background:#fff;color:#D4003C;border:1.5px solid #D4003C;line-height:17px}
.k4sub{display:flex;margin:0 20px 8px;border-bottom:1px solid var(--line)}.k4sub button{flex:1;min-height:0;height:40px;border:0;background:none;color:#888;font-size:15px;border-bottom:3px solid transparent}.k4sub button[aria-selected=true]{color:#D4003C;font-weight:700;border-bottom-color:#D4003C}.k4sub small{font-size:10.5px;color:#8A5A00;background:#FFF1D6;border-radius:8px;padding:0 5px;margin-left:4px}
.k4bar{height:8px;background:#EEE;border-radius:4px;margin:8px 0 4px;overflow:hidden}.k4bar i{display:block;height:100%;background:#D4003C;border-radius:4px}
.k4dim{opacity:.6}.k4entry{border:1.5px solid #D4003C;color:#D4003C;font-weight:700}
.k4req{font-size:11px;color:#fff;background:#D4003C;border-radius:6px;padding:0 5px;vertical-align:2px}.k4add{font-size:11px;color:#8A5A00;background:#FFF1D6;border-radius:6px;padding:0 5px;vertical-align:2px}
.s54bchips.k4gchips{padding:10px 20px 6px;flex-wrap:nowrap;overflow-x:auto}.s54bchips.k4gchips button{flex:none;min-height:34px;padding:4px 16px;border-radius:18px}.s54bchips.k4gchips button.on{background:#FDECEF;color:#C8102E;border-color:#C8102E;font-weight:700}
.k4gwrap{position:relative}.k4gcar{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}.k4gcar::-webkit-scrollbar{display:none}.k4gs{flex:0 0 100%;scroll-snap-align:start;box-sizing:border-box}
.k4gi{height:250px;background:#F6F4F1;display:flex;align-items:center;justify-content:center}.k4gi img{max-width:78%;max-height:92%;object-fit:contain}.k4gs.cvs{display:flex;align-items:center;background:#F5F4F0}.k4gi.cv{height:auto;background:#F5F4F0}.k4gi.cv img{max-width:100%;max-height:100%;width:100%;height:auto;object-fit:contain}
.k4gc{position:absolute;right:14px;top:12px;z-index:2;background:rgba(60,60,60,.72);color:#fff;border-radius:14px;padding:2px 11px;font-size:13px}
.k4gt{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;padding:12px 20px 0}.k4gtx{min-width:0}.k4gtx small{display:block;font-size:13px;color:#6B6262}.k4gtx b{display:block;font-size:18px;line-height:1.35;margin:2px 0}.k4gtx span{font-size:14px;color:#6B6262}.k4gtx em{font-style:normal;color:#C8102E;font-weight:700}
.k4gbtn{flex:none;width:auto;margin:0;padding:0 22px;min-height:40px;height:40px}.k4gd{margin:4px 20px 0;font-size:13px;color:#6B6262}
.k4gdots{display:flex;justify-content:center;gap:7px;padding:12px 0 4px}.k4gdots i{width:7px;height:7px;border-radius:50%;background:#D9D4D1}.k4gdots i.on{width:20px;border-radius:4px;background:#C8102E}
.k4gnote{margin:4px 20px 0;font-size:13px;color:#6B6262;line-height:1.5}.k4gnote .s54btx{margin-left:4px}.k4ginfo{margin:10px 20px 0;font-size:13px;color:#6B6262}
.k4gprog .k4gph{display:flex;justify-content:space-between;font-size:13px;color:#6B6262}.k4gcs{position:relative;display:flex;justify-content:space-between;margin:14px 6px 2px}.k4gcs:before{content:"";position:absolute;left:12%;right:12%;top:20px;height:2px;background:#E2DDDA}
.k4gcc{position:relative;flex:1;text-align:center;font-size:13px;color:#6B6262}.k4gcc i{display:flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0 auto 6px;border-radius:50%;border:2px solid #D2CCC9;background:#fff;color:#9A9391;font-style:normal;font-size:17px;font-weight:700;box-sizing:border-box}.k4gcc i.dn{background:#C8102E;border-color:#C8102E;color:#fff}.k4gcc i.cu{border-color:#C8102E;color:#C8102E}
.k4gtt{display:block;font-size:17px;margin-bottom:2px}.k4gk{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #EEE8E6}.k4gk:first-of-type{border-top:0}.k4gk b{display:block;font-size:15px;font-weight:600;line-height:1.4}.k4gk b i{font-style:normal;color:#C8102E;font-size:12px}.k4gk small{font-size:13px;color:#6B6262}
.k4gdo{flex:none;min-height:0;width:auto;border:0;background:none;color:#C8102E;font-weight:700;font-size:15px;padding:6px 0 6px 8px}.k4gall{display:block;width:100%;min-height:44px;border:0;border-top:1px solid #EEE8E6;background:none;font-size:15px;color:#3A3333;margin-top:2px}
.k4gh{display:flex;align-items:center;gap:8px;margin-top:12px;padding-top:6px;border-top:1px solid #EEE8E6}.k4gh i{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#C8102E;color:#fff;font-style:normal;font-size:13px;font-weight:700}.k4gh b{font-size:14px}.k4gk.in{border-top:0;padding:8px 0 8px 32px}
.k4grl{display:flex;justify-content:space-between;align-items:center;width:100%;min-height:36px;border:0;background:none;padding:0;font-size:15px}.k4gul{margin:8px 0 0;padding-left:18px;font-size:14px;line-height:1.7;color:#3A3333}
.k4gbar .s54bl b{color:#1F1A1A}.k4gbar .btn{min-width:120px}
.k4gcard{margin:10px 20px;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 1px 6px rgba(0,0,0,.08)}.k4gcard img{display:block;width:100%;height:auto}.k4gcb{padding:14px 16px 16px}.k4gcl{color:#C8102E;font-weight:700;font-size:15px;letter-spacing:1px}.k4gcb>b{display:block;font-size:18px;line-height:1.45;margin:6px 0 12px}
.k4gcf{display:flex;justify-content:space-between;align-items:flex-end;font-size:15px}.k4gcf small{display:block;font-size:13px;color:#6B6262}.k4gdt{flex:none;width:auto;min-height:40px;padding:0 22px;border:1px solid #CFC8C5;border-radius:20px;background:#fff;font-size:15px;font-weight:600;color:#1F1A1A}
.k4gtoast{position:absolute;left:12px;right:12px;bottom:92px;z-index:30;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#3A3A3A;color:#fff;border-radius:14px;padding:12px 16px;font-size:14px}.k4gtoast button{flex:none;width:auto;min-height:0;border:0;background:none;color:#FF8FA5;font-weight:700;font-size:14px;padding:0}
.k4tps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}.k4tp{min-height:0;padding:4px;border:1.5px solid var(--line);border-radius:10px;background:#fff;display:flex;flex-direction:column;align-items:center;font-size:11px;line-height:1.3;color:var(--ink)}.k4tp img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;background:#F6F4F1}.k4tp.on{border-color:#D4003C;background:#FFF5F7;font-weight:700}
.k4carry{background:#F6F4F1}.k4hint{background:#FFF8E6}.k4okc{background:#EEF8F1}.k4okc b{color:#2E7D4F}
.k4q{padding:10px 0;border-top:1px solid var(--line)}.k4q:first-of-type{border-top:0}.k4q .fld{margin-top:6px}.k4blk{font-size:.85em;color:var(--muted);font-weight:700;margin-bottom:2px}
.k4stp{display:flex;gap:6px;margin-bottom:6px}.k4stp span{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;border:1.5px solid #E2DED9;border-radius:10px;padding:6px 0;font-size:14px;color:#888;background:#fff}.k4stp b{width:20px;height:20px;border-radius:50%;background:#ccc;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center}.k4stp .on{border-color:#D4003C;color:#D4003C;font-weight:700;background:#FFF5F7}.k4stp .on b{background:#D4003C}.k4stp .dn{color:#2E7D4F}.k4stp .dn b{background:#2E7D4F}
.k4act{display:flex;align-items:center;gap:6px;margin-bottom:6px}.k4lock{flex:1;font-size:12px;color:var(--muted)}
.k4two{display:flex;gap:8px;margin-top:8px}.k4two .btn{flex:1;margin:0;min-height:0;height:42px;font-size:14px;padding:0 6px}
.k4tile img{pointer-events:none;-webkit-user-drag:none;width:52px;height:52px;object-fit:cover;border-radius:8px;background:#F6F4F1}
.k4w3d{height:300px;background:#F6F4F1}.k4ph{margin-top:0;background:#F6F4F1}.k4ph>img{max-width:none;pointer-events:none}.k4badge{font-size:12px;color:var(--muted);margin-top:6px}
.k4cart .k4its{display:flex;gap:8px;overflow-x:auto;margin-top:8px}.k4it{flex:none;width:80px;position:relative;border:1px solid var(--line);border-radius:10px;padding:6px;text-align:center;font-size:12px}.k4it img,.k4noimg{display:block;width:100%;height:52px;object-fit:cover;border-radius:6px;background:#F6F4F1}.k4it b{display:block;font-size:12px;line-height:1.3;margin-top:4px}.k4it i{position:absolute;right:-4px;top:-6px;background:#D4003C;color:#fff;font-style:normal;border-radius:10px;font-size:11px;padding:0 6px}
.k4walk .k4seg{display:flex;justify-content:space-between;font-size:12px;color:var(--muted)}.k4walk .k4seg .on{color:#D4003C;font-weight:700}
.k4big{display:flex;align-items:baseline;gap:6px;margin-top:6px}.k4big b{font-size:34px}.k4big span{color:var(--muted)}
.k4trk{position:relative;height:8px;background:#EEE;border-radius:4px;margin:18px 10px 34px}.k4trk>i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:#D4003C}.k4trk .tp{position:absolute;top:-9px;transform:translateX(-13px);text-align:center}.k4trk .tp b{display:block;width:26px;height:26px;border-radius:50%;background:#fff;border:2px solid #CCC;font-size:11px;line-height:22px;color:#999}.k4trk .tp.dn b{background:#D4003C;border-color:#D4003C;color:#fff}.k4trk .tp small{position:absolute;top:30px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:11.5px;color:#666}
.k4tier{border:1px solid #EEE;border-radius:12px;padding:8px;margin-top:8px}.k4tier.ok{border-color:#D4003C;background:#FFF5F7}.k4tier .th{display:flex;justify-content:space-between;align-items:center;font-size:13px}.k4tier .go,.k4colrow .go{font-size:12.5px;color:#D4003C;border:1.5px solid #D4003C;border-radius:12px;padding:2px 9px;font-weight:700;background:#fff;min-height:0;width:auto}.k4tier .got{font-size:12.5px;color:#2E7D4F}.k4tier .pl{font-size:12.5px;color:var(--muted)}
.k4o2{display:flex;gap:6px;align-items:center;margin-top:6px}.k4o2 .o{flex:1;display:flex;gap:6px;align-items:center;background:#fff;border-radius:8px;padding:4px;font-size:12px;line-height:1.35}.k4o2 .o img{width:44px;height:44px;object-fit:cover;border-radius:6px;flex:none}.k4o2 .or{font-size:11.5px;color:var(--muted)}.k4tier.lk img{filter:grayscale(1);opacity:.5}
.k4colrow{gap:8px;align-items:center;background:#FFF5F7;border-radius:10px;padding:8px 10px;margin-top:10px}.k4colrow img{width:30px;height:44px;object-fit:cover;border-radius:6px}.k4colrow span:nth-child(2){flex:1;text-align:left;font-size:13px}
.k4bn{padding:14px 16px;background:linear-gradient(135deg,#FCE3E9,#FFF5E9)}.k4bn h3{font-size:17px}.k4bn p{font-size:13px;color:#666;margin-top:4px}
.k4hero{position:relative;background:#F6F4F1;margin:8px 20px;border-radius:14px;height:380px;overflow:hidden}.k4hero img{position:absolute;left:90px;top:6px;height:368px}.k4hero .fl{position:absolute;left:14px;font-size:13px;color:var(--muted);line-height:1.4}.k4hero .fl b{display:block;font-size:15px}.k4hero .fl.dn b{color:#D4003C}
.k4tps .k4tpdev{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:4px;padding-top:8px;border-top:2px dashed #D6D6D6}.k4tp.dev{filter:grayscale(1);opacity:.45;cursor:default}.k4role{display:block;font-style:normal;font-size:10px;color:var(--brand,#D4003C)}
.k4oth{display:flex;gap:4px;margin-top:8px}.k4oth img{width:50px;height:38px;object-fit:cover;border-radius:6px;filter:grayscale(1);opacity:.5}
.pill{background:#FDECEF;color:#B0002F;border-radius:14px;padding:3px 10px;font-size:12px;font-weight:700}
.k4ch{display:flex;gap:10px;margin-top:10px}.k4ch .c{flex:1;min-height:0;border:1.5px solid #E4E1DE;border-radius:12px;padding:8px;background:#fff;display:flex;flex-direction:column;gap:2px;text-align:center;font-size:13px;color:var(--ink)}.k4ch .c img{width:100%;height:120px;object-fit:cover;border-radius:8px}.k4ch .c.on{border-color:#D4003C;background:#FFF5F7}
.k4sp{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.k4sp span{border:1px solid #E4E1DE;border-radius:8px;padding:3px 9px;font-size:12.5px}
.k4all{display:flex;gap:10px;align-items:center;background:#F4F2F0;border-radius:12px;padding:8px;margin-top:8px}.k4all img{width:96px;height:96px;object-fit:cover;border-radius:8px}.k4all p{font-size:13px;line-height:1.6}
.k4gb{background:#F4F2F0;border-radius:12px;padding:12px 14px;margin-top:12px}.k4gb b{font-size:14px;display:block;margin:6px 0 4px}.k4gb p{font-size:13px;line-height:1.6}
.k4cp{display:flex;background:var(--card);border-radius:10px;margin:10px 20px;overflow:hidden;position:relative}.k4cp .sp{width:7px;background:#D4003C;flex:none}.k4cp.off{opacity:.55}.k4cp .bd{flex:1;padding:12px 14px 0}.k4cp .tp1{display:flex;justify-content:space-between;align-items:center}.k4cp .ch{font-size:12.5px;color:#555;font-weight:700}
.k4cp .ti{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:10px}.k4cp .ti b{font-size:16px;display:block}.k4cp .ti small{display:block;font-size:12.5px;color:#666}.k4cp .ub{flex:none;min-height:0;width:auto;border:1.5px solid #222;border-radius:20px;padding:6px 16px;font-size:14px;font-weight:700;background:#fff}
.k4cp .tear{border-top:1.5px dashed #DDD;margin:12px -14px 0}.k4cp .ex{font-size:12.5px;color:var(--muted);padding:8px 0 10px;display:flex;justify-content:space-between}.k4cp .ex em{font-style:normal;color:#D4003C;font-weight:700}
.k4cphero{height:170px;background:linear-gradient(135deg,#FCE3E9,#FFF5E9);position:relative;overflow:hidden}.k4cphero b{position:absolute;left:14px;top:14px;font-size:17px;max-width:60%}.k4cphero .dt{position:absolute;right:12px;top:12px;background:#fff;border-radius:10px;padding:4px 8px;font-size:12px;font-weight:700;color:#B0002F}.k4cphero img{position:absolute;right:0;bottom:0;height:110px}
.k4grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.k4grid .slot{margin:0}
</style>`);
  window.JJJB4 = { TIERS, COUP, FORMS };
})();
