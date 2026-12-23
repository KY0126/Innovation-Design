// 揪居家｜S15 擺擺看（12/06 使用者定稿「照這樣改」；試點只做揪夜安，臥室到浴室）
// 一個擺擺看，三個入口：居家安全檢核的房間頁、商品小卡、線上購物商品頁（收掉原本的「3D 看看／在我家看看／放在長輩家 3D」）。
// 跟著帳號的家走：長輩家（林媽媽家）用公版 A，我家用公版 C；切換家就換公版。
// ① 擺位置：公版效果圖 4 個角度（各自對位），點商品放到建議位置、按住拖曳、兩指或滾輪縮放、換角度；燈號是試算，正式以檢核為準。
// ② 看裝好的樣子：公版 A 用區域特寫（AI 生成示意圖，四格已對齊），左右拖軸比較裝好前後、白天／夜間；
//    沿路走一遍：夜裡從床邊走到浴室，經過哪顆感應燈哪顆才亮。公版 C（我家）12/06 移床後補上區域特寫，做法相同。
// 位置存到資料庫（store10.js：/api/home/layout/parents｜mine），同一個長輩家的成員看到同一份。
// 載入順序：card9.js、store10.js 之後；實用版不載入。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, api } = J;
  const B = 'home/s15/';
  const VW = {"C0":{"img":"C0.jpg","w":1200,"h":896,"H":[45.107477,-37.445111,520.0,32.48561,39.059656,48.0,-0.005213,0.001848],"drop":10},"C1":{"img":"C1.jpg","w":1024,"h":1024,"H":[-43.085763,-49.923766,965.0,38.233276,-36.024395,395.0,-0.012864,0.001239],"drop":10},"C2":{"img":"C2.jpg","w":1024,"h":1024,"H":[-44.825026,51.383365,560.0,-30.068763,-38.197206,855.0,0.010492,0.009746],"drop":10},"C3":{"img":"C3.jpg","w":1024,"h":1024,"H":[48.167155,45.453232,35.0,-36.246334,40.687941,470.0,0.008798,-0.006128],"drop":10},"A0":{"img":"A0.jpg","w":960,"h":800,"H":[42.392377,-39.21377,425.0,29.22955,36.482761,35.0,-0.013704,-0.001405],"drop":60},"A1":{"img":"A1.jpg","w":1014,"h":1005,"H":[50.528404,48.387836,25.0,-44.724436,38.68911,470.0,-0.008402,0.000849],"drop":60},"A2":{"img":"A2.jpg","w":1014,"h":1024,"H":[-53.016569,48.039235,501.0,-41.443183,-46.801652,851.0,-0.00069,-0.008635],"drop":40},"A3":{"img":"A3.jpg","w":1024,"h":1024,"H":[-61.227522,-43.862251,977.0,30.226701,-32.590501,469.0,-0.018493,0.014021],"drop":40}};
  const SKUS = ['light', 'strip', 'rail', 'mat'];
  const NAME = { light: 'IRIS 感應夜燈', strip: 'WiZ 全彩燈帶 2 米', rail: '起身扶手', mat: '止滑地墊' };
  const SHORT = { light: '感應夜燈', strip: 'WiZ 燈帶', rail: '起身扶手', mat: '止滑地墊' }; // 商品列用四個字，避免大字時換行
  const FULL = { light: 'IRIS LED 造型感應燈（電池式）', strip: 'PHILIPS WiZ 全彩燈帶 2 米', rail: '起身扶手（含師傅安裝）', mat: '止滑地墊' };
  const PDEF = { light: 597, strip: 1990, rail: 1499, mat: 139 }; // 12/07 官網實品價（扶手含安裝 800）
  const SH = () => window.JJJSHOP || { BY: {} };
  const price = k => { const p = SH().BY[k]; return p && p.price ? p.price : PDEF[k]; };
  // 商品實際尺寸（mm，R10）。12/20 S117：改讀共用商品規格（prodspec.js，官網實品）；夜燈 IRIS 長 17 公分、門檻燈條剪成門寬 60 公分、壁掛扶手長 52 公分、止滑墊 60×40 公分
  const SPC = k => (window.JJJSPEC && window.JJJSPEC.get(k)) || {};
  const SIZEMM = { light: (SPC('light').w || 17) * 10, strip: (SPC('strip').w || 60) * 10, rail: (SPC('rail').w || 52) * 10, mat: (SPC('mat').w || 60) * 10 }, SIZEW = { light: '長', strip: '長', rail: '長', mat: '長' };
  const SIZE = Object.fromEntries(Object.keys(SIZEMM).map(k => [k, `${SIZEW[k]} ${SIZEMM[k] / 10} 公分`]));
  const pimg = k => { const p = SH().BY[k]; return (p && p.img) || B + 'cut_' + k + '.png'; };
  const COL = { r: '#E5484D', y: '#E0A030', g: '#138F3B' };
  const near = (p, x, z, r) => Math.hypot(p.x - x, p.z - z) <= r;
  const inBox = (p, b) => p.x >= b[0] && p.x <= b[2] && p.z >= b[1] && p.z <= b[3];

  // ---------- 公版設定（公尺） ----------
  const T = {
    A: {
      order: ['A0', 'A1', 'A2', 'A3'], ext: [9, 9],
      rooms: { 臥室: [0, 0, 4, 3.5], 走道: [0, 3.5, 9, 4.6], 浴室: [4, 0, 6.2, 3.5], 廚房: [0, 4.6, 3.8, 8], 客廳: [3.8, 4.6, 9, 8], 門口: [7.2, 8, 9, 9] },
      lab: { 臥室: [1.8, 1.6], 走道: [1.4, 4.05], 浴室: [5.1, 1.4], 廚房: [1.9, 6.3], 客廳: [6.4, 6.3], 門口: [8.1, 8.5] },
      spots: { light: [[2.3, 3.8], [3.1, 1.0], [5.45, 2.9], [6.5, 4.05]], strip: [[4.97, 3.5], [3.4, 3.5]], rail: [[2.9, 0.6], [5.9, 0.7]], mat: [[5.0, 2.8]] },
      rec: [['light', 2.3, 3.8], ['light', 3.1, 1.0], ['strip', 4.97, 3.5], ['mat', 5.0, 2.8]],
      path: [[2.85, 1.4], [3.05, 2.6], [3.45, 3.5], [3.6, 4.05], [4.8, 4.05], [5.0, 3.5], [4.9, 2.3], [4.75, 1.3]], cut: [2, 5],
      segn: ['床邊起身', '走道（有門檻）', '到馬桶'], sill: [[3.4, 3.5], [4.97, 3.5]],
      walls: [[0, 0, 9, 0], [9, 0, 9, 9], [9, 9, 0, 9], [0, 9, 0, 0], [0, 3.5, 6.2, 3.5], [0, 4.6, 9, 4.6], [4, 0, 4, 3.5], [6.2, 0, 6.2, 3.5]],
      state(pins) {
        const L = pins.filter(p => p.k === 'light'), st = pins.filter(p => p.k === 'strip'), mt = pins.filter(p => p.k === 'mat');
        const dark = !L.some(p => p.z > 3.2 && p.z < 4.9 && p.x < 7), hs = !st.some(p => near(p, 3.4, 3.5, .9) || near(p, 4.97, 3.5, .9));
        const bs = !st.some(p => near(p, 4.97, 3.5, .9)), slip = !mt.some(p => p.x > 4 && p.x < 6.2 && p.z < 3.6);
        const hn = dark + hs, bn = bs + slip;
        return { 走道: hn >= 2 ? 'r' : hn ? 'y' : 'g', 浴室: bn ? 'y' : 'g', 臥室: 'g', 廚房: 'g', 客廳: 'g', 門口: 'g' };
      },
      close: true,
    },
    C: {
      // 12/20：起身扶手照官網改成壁掛扶手（鎖在床邊牆面、握把離地約 75 公分），不再畫床邊扶手框；舊圖 cut_rail_frame 封存
      spr: {},
      order: ['C0', 'C1', 'C2', 'C3'], ext: [11, 9], focus: [7.5, -0.2, 11.2, 4.8], // 打開就放大到主臥套房，按「全部」看整間
      rooms: { 臥室: [7.8, 2.4, 11, 4.6], 浴室: [9.2, 0, 11, 2.4] },
      lab: { 臥室: [8.4, 3.2], 浴室: [10.3, 1.0] },
      // 12/06 使用者同意移床：床往南推貼牆（z 3.1～4.6），浴室門前留 70 cm
      spots: { light: [[9.15, 2.55], [10.6, 1.9], [10.75, 2.6]], strip: [[9.75, 2.42]], rail: [[10.2, 3.15]], mat: [[10.15, 1.95]] },
      rec: [['light', 9.15, 2.55], ['light', 10.6, 1.9], ['strip', 9.75, 2.42], ['mat', 10.15, 1.95]],
      path: [[10.3, 2.85], [9.9, 2.8], [9.75, 2.6], [9.78, 2.2], [10.05, 1.6]], cut: [1, 3],
      segn: ['床邊起身', '走到浴室門口', '進浴室'], sill: [[9.75, 2.4]],
      walls: null,
      state(pins) {
        const L = pins.filter(p => p.k === 'light'), st = pins.filter(p => p.k === 'strip'), mt = pins.filter(p => p.k === 'mat');
        const dark = !L.some(p => inBox(p, [7.8, 2.4, 11, 4.6])), sill = !st.some(p => near(p, 9.75, 2.4, .9)), slip = !mt.some(p => inBox(p, [9.2, 0, 11, 2.4]));
        const hn = dark + sill, bn = sill + slip;
        return { 臥室: hn >= 2 ? 'r' : hn ? 'y' : 'g', 浴室: bn ? 'y' : 'g' };
      },
      close: true,
    },
  };
  const wallsOf = t => t.walls || ((window.JJJTPLCAD && window.JJJTPLCAD.C && window.JJJTPLCAD.C.WALLS) || []).map(w => w.slice(0, 4).map(n => n / 1000));
  const SPR = { light: { w: 216, h: 178, L: .17, y: .3, m: 30 }, strip: { w: 293, h: 80, L: .3, y: 0, m: 34 }, rail: { w: 360, h: 52, L: .52, y: .75, m: 48 }, mat: { w: 255, h: 143, L: .6, y: 0, m: 40 } };

  // ---------- 狀態（換家就重設） ----------
  const home = () => (J.homeIs ? J.homeIs() : 'parents');
  let FORCE = null; // 12/06 對比圖借用：暫時換成指定的家，不動目前擺擺看的狀態
  const ST = () => { if (FORCE) return FORCE; const h = home(); if (!S.bb || S.bb.home !== h) S.bb = { home: h, tpl: h === 'mine' ? 'C' : 'A', v: 0, night: false, pins: null, rw: true, sel: null, zoom: 1, tx: 0, ty: 0, cmp: false, cp: .5, walk: null, uid: 1, step: 1 }; return S.bb; };
  const TP = () => T[ST().tpl];
  const VV = () => VW[TP().order[ST().v]];
  function P(v, x, z, y = 0) { const h = v.H, w = h[6] * x + h[7] * z + 1; return [(h[0] * x + h[1] * z + h[2]) / w, (h[3] * x + h[4] * z + h[5]) / w + v.drop * (1 - y / 2.5)]; }
  function inv(v, u, t) { t -= v.drop; const h = v.H, a = [[h[0] - u * h[6], h[1] - u * h[7]], [h[3] - t * h[6], h[4] - t * h[7]]], b = [u - h[2], t - h[5]], d = a[0][0] * a[1][1] - a[0][1] * a[1][0]; return [(b[0] * a[1][1] - a[0][1] * b[1]) / d, (a[0][0] * b[1] - b[0] * a[1][0]) / d]; }

  async function load() {
    const s = ST(); if (s.pins) return;
    try { const r = await api('/home/layout/' + s.home); s.rw = r.rw !== false; s.pins = (r.pins || []).map(p => ({ id: s.uid++, k: p.sku, x: +p.x, z: +p.z })); }
    catch (e) { s.pins = []; s.rw = true; }
  }
  let saveT = null;
  function save() {
    const s = S.bb; if (!s || !s.rw) return; clearTimeout(saveT);
    saveT = setTimeout(() => { api('/home/layout/' + s.home, { method: 'PUT', body: { pins: (s.pins || []).map(p => ({ sku: p.k, x: +p.x.toFixed(2), z: +p.z.toFixed(2) })) } }).catch(e => toast(e.message || '位置沒存成功，請再試一次')); }, 350);
  }

  // ---------- 畫面 ----------
  // S89（12/16 使用者定稿 S89-6）：擺擺看改三步驟 ① 擺放 ② 看效果 ③ 存起來；家改成一行（切換 ▾），看裝好的樣子放進第 2 步，不再蓋在上面
  const STEPN = ['擺放', '看效果', '存起來'];
  V.bb = () => {
    const s = ST(), t = TP(), nm = J.homeName ? J.homeName() : '長輩家', st = s.step || 1;
    return `${J.hdr('擺擺看｜' + esc(nm)).replace('‹ 返回', st > 1 ? '‹ 上一步' : '‹ 返回')}<div class="scroll bbsc"><div class="bb15" id="bb15" data-tpl="${s.tpl}" data-step="${st}">
      <div class="bbhl" data-homebar="1"><span><small>擺在</small><b>${esc(nm)}</b></span><button type="button" class="bbhsw" data-hb="sw" aria-label="切換要擺的家">切換 ▾</button></div>
      <div class="bbstp" role="list" aria-label="擺擺看三步驟" data-bb="stp">${STEPN.map((n, i) => `<span role="listitem" data-bbsn="${i + 1}"><i>${i + 1}</i>${n}</span>`).join('<em aria-hidden="true"></em>')}</div>
      <div class="bbp1">
      <div class="bbbar"><span class="bbsum" data-bb="sum"></span></div>
      <div class="bbmap" data-bb="map"><div class="bbstage" data-bb="stage"></div><div class="bbchips" data-bb="chips"></div>
        <div class="bbcoach" data-bb="coach">按住商品拖曳・兩指縮放</div>
        <span class="bbseg bbvs"><button type="button" data-bbn="0">白天</button><button type="button" data-bbn="1">夜間</button></span>
        <button type="button" class="bbpill" data-bbz="1" hidden style="position:absolute;right:10px;top:62px"></button>
        <div class="bbctl"><button type="button" class="bbpill dk" data-bbx="rot"><span data-bb="dots"></span> 換角度</button></div></div>
      <div class="s54cap">${window.JJJS54 ? window.JJJS54.CAP : ''}</div>
      <div class="bbsheet" data-bb="sheet"></div>
      <div data-bb="acc"></div>
      <p class="bbnote">效果圖為 AI 生成的公版${s.tpl}示意，燈號是試算；正式結果以居家安全檢核為準。</p></div>
      <div class="bbp2">${t.close ? closeHTML() : ''}<div class="bbemp2" data-bb="emp2"><img src="${pimg('light')}" alt=""><b>還沒擺任何商品</b><p>先回第 1 步，把要裝的東西點進家裡，再來看前後差別</p><button type="button" class="bbbtn bbfull" data-bbx="prev">回去擺放</button><button type="button" class="bblk" data-bbx="recv">或先看「揪夜安推薦組」裝好的樣子 ›</button></div></div>
      <div class="bbp3" data-bb="p3"></div>
      <div class="s54bar" data-s54bar="1" data-bb="nav"></div></div></div>`;
  };
  J.LOAD = J.LOAD || {};
  J.LOAD.bb = async () => { await load(); };
  if (J.NO_NAV && !J.NO_NAV.includes('bb')) J.NO_NAV.push('bb');
  // 從其他頁打開擺擺看：sku 帶一件商品進來（放到建議位置），room 帶房間名稱
  J.openBB = async (o = {}) => { S.bbIn = o; if (S.bb) { S.bb.step = 1; S.bb.recv = 0; } S.stack.push('bb'); await J.LOAD.bb(); render(); };

  let R = null; // 目前掛載的根元素
  const $ = n => R && R.querySelector(`[data-bb="${n}"]`);
  let CURK = 1;
  function fit() {
    const mw = $('map'), t = TP(), v = VV(), w = mw.clientWidth, h = mw.clientHeight - 44, [ex, ez] = t.ext;
    const c = [[0, 0], [ex, 0], [ex, ez], [0, ez]].flatMap(([x, z]) => [P(v, x, z, 2.5), P(v, x, z, 0)]);
    const x0 = Math.min(...c.map(a => a[0])), x1 = Math.max(...c.map(a => a[0])), y0 = Math.min(...c.map(a => a[1])), y1 = Math.max(...c.map(a => a[1]));
    const k = Math.min((w - 16) / (x1 - x0), (h - 16) / (y1 - y0)); return { k, ox: (w - (x1 - x0) * k) / 2 - x0 * k, oy: (h - (y1 - y0) * k) / 2 - y0 * k + 4 };
  }
  const ppmOf = v => Math.hypot(...[0, 1].map(i => P(v, 1, 0)[i] - P(v, 0, 0)[i]));
  // S72：止滑地墊平鋪在地板上（60×40 cm 實際比例）。用 P(v,x,z) 取地板兩個方向的每公分向量，整組做仿射變換，不再用斜放的商品照
  const MAT = [60, 40];
  function matSVG(v, p, on) {
    const c = P(v, p.x, p.z, 0), d = (a, b) => [(a[0] - b[0]) / 100, (a[1] - b[1]) / 100];
    let A = d(P(v, p.x + .5, p.z, 0), P(v, p.x - .5, p.z, 0)), Bv = d(P(v, p.x, p.z + .5, 0), P(v, p.x, p.z - .5, 0));
    const kk = Math.max(1, 38 / CURK / (MAT[0] * Math.hypot(A[0], A[1]) || 1)); A = A.map(a => a * kk); Bv = Bv.map(a => a * kk); // 實際比例；小到看不清時整體放大到約 38 像素（同其他商品圖的放大規則）
    const o = [c[0] - MAT[0] / 2 * A[0] - MAT[1] / 2 * Bv[0], c[1] - MAT[0] / 2 * A[1] - MAT[1] / 2 * Bv[1]], u = Math.hypot(A[0], A[1]) || 1;
    const dots = Array.from({ length: 7 }, (_, j) => `M4 ${(4.5 + j * 5.2).toFixed(1)}H58`).join('');
    return `<g data-mat="1" transform="matrix(${A[0].toFixed(4)} ${A[1].toFixed(4)} ${Bv[0].toFixed(4)} ${Bv[1].toFixed(4)} ${o[0].toFixed(1)} ${o[1].toFixed(1)})"><rect x="-.8" y="1.8" width="61.6" height="40" rx="4" fill="#000" fill-opacity=".25"/><rect width="60" height="40" rx="4" fill="#D7E8E2" stroke="${on ? '#D6003A' : '#B9CFC8'}" stroke-width="${on ? 3 : 1}"/><path d="${dots}" stroke="#BFD6CF" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0 5.2" fill="none"/><rect x="-6" y="-6" width="72" height="52" fill="#fff" fill-opacity="0"/></g><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(26 / CURK / 1).toFixed(1)}" fill="#fff" fill-opacity="0"/>`;
  }
  const pinsSVG = (v, pins) => pins.slice().sort((a, b) => (b.k === 'mat') - (a.k === 'mat')).map(p => pinSVG(v, p)).join(''); // 地墊先畫（在最下面），燈與燈條在上面
  function pinSVG(v, p) {
    const s = ST(), t = TP(), sp = (t.spr && t.spr[p.k]) || SPR[p.k], [x, y] = P(v, p.x, p.z, sp.y), real = sp.L * ppmOf(v), big = Math.max(real, sp.m / CURK) /* 圖示放大才好按；B1：選中時在下方畫實際長度的比例尺 */, r = sp.w / sp.h, w = r >= 1 ? big : big * r, h = r >= 1 ? big / r : big, on = s.sel === p.id;
    const f = on ? 'drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px #D4003C)' : 'drop-shadow(0 2px 3px rgba(0,0,0,.35))';
    const body = p.k === 'mat' ? matSVG(v, p, on) : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w * .42).toFixed(1)}" ry="${(w * .14).toFixed(1)}" fill="#000" fill-opacity=".18"/><image href="${B}${sp.img || 'cut_' + p.k}.png" x="${(x - w / 2).toFixed(1)}" y="${(y - h * .95).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" style="filter:${f}"/>`;
    return `<g data-pin="${p.id}" data-sku="${p.k}" style="cursor:grab">${body}${on ? `<g transform="translate(${x.toFixed(1)},${(y - h - 10 / CURK).toFixed(1)})"><rect x="${-56 / CURK}" y="${-24 / CURK}" width="${112 / CURK}" height="${22 / CURK}" rx="${11 / CURK}" fill="#2B2A2E"/><text y="${-8.5 / CURK}" font-size="${12 / CURK}" fill="#fff" text-anchor="middle">${NAME[p.k]}</text></g>` : ''}${on ? `<g transform="translate(${x.toFixed(1)},${(y + 10 / CURK).toFixed(1)})"><rect x="${(-real / 2).toFixed(2)}" y="${-2 / CURK}" width="${Math.max(real, 2 / CURK).toFixed(2)}" height="${4 / CURK}" fill="#D6003A"/><rect x="${-58 / CURK}" y="${6 / CURK}" width="${116 / CURK}" height="${22 / CURK}" rx="${11 / CURK}" fill="#fff" stroke="#D6003A" stroke-width="${1.5 / CURK}"/><text y="${21.5 / CURK}" font-size="${12.5 / CURK}" font-weight="700" fill="#D6003A" text-anchor="middle">實際 ${SIZE[p.k].replace(/^[^ ]+ /, '')}</text></g>` : ''}</g>`;
  }
  function zonesSVG(v, stt) {
    const t = TP(); let g = '', lab = ''; const s = v.w / 1000 / Math.max(1, ST().zoom * .75); // 放大時標籤不跟著變大
    for (const n in t.rooms) {
      const [x0, z0, x1, z1] = t.rooms[n], c = stt[n] || 'g';
      const pts = [[x0 + .08, z0 + .08], [x1 - .08, z0 + .08], [x1 - .08, z1 - .08], [x0 + .08, z1 - .08]].map(([x, z]) => P(v, x, z).map(a => a.toFixed(1)).join(',')).join(' ');
      g += `<polygon points="${pts}" fill="${COL[c]}" fill-opacity="${c === 'g' ? .10 : .30}" stroke="${COL[c]}" stroke-opacity="${c === 'g' ? .3 : 1}" stroke-width="${(c === 'g' ? 2.5 : 5) * s}" stroke-linejoin="round"/>`;
      if (c !== 'g') { const [lx, ly] = P(v, t.lab[n][0], t.lab[n][1], 1.6), w = (n.length * 26 + 50) * s; lab += `<g transform="translate(${lx.toFixed(0)},${ly.toFixed(0)})"><rect x="${-w / 2}" y="${-21 * s}" width="${w}" height="${42 * s}" rx="${21 * s}" fill="#fff" stroke="rgba(0,0,0,.12)"/><circle cx="${-w / 2 + 22 * s}" r="${9 * s}" fill="${COL[c]}"/><text x="${-w / 2 + 38 * s}" y="${9 * s}" font-size="${25 * s}" font-weight="700" fill="#3D3A40">${n}</text></g>`; }
    }
    return g + lab;
  }
  function nightSVG(v, pins) {
    const R0 = ppmOf(v) * 1.7; let g = `<rect width="${v.w}" height="${v.h}" fill="#0B1430" fill-opacity=".62"/>`;
    pins.filter(p => p.k === 'light' || p.k === 'strip').forEach(p => { const [x, y] = P(v, p.x, p.z, .2); for (let i = 6; i >= 1; i--) g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R0 * i / 6).toFixed(1)}" fill="#FFD27A" fill-opacity=".13"/>`; });
    return g;
  }
  // 平面圖上的走一遍（公版 C；公版 A 改在特寫裡走）
  const segLen = () => { const p = TP().path; return p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); };
  function walkAt(d) { const p = TP().path, L = segLen(); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = Math.min(1, d / L[i]); return { x: p[i][0] + (p[i + 1][0] - p[i][0]) * f, z: p[i][1] + (p[i + 1][1] - p[i][1]) * f, i }; } d -= L[i]; } }
  const walkSeg = () => { const w = walkAt(ST().walk.d), c = TP().cut; return w.i < c[0] ? 0 : w.i < c[1] ? 1 : 2; };
  function pathSVG(v) { const s = v.w / 1000, pts = TP().path.map(([x, z]) => P(v, x, z, .05).map(a => a.toFixed(1)).join(',')).join(' '); return `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${12 * s}" stroke-dasharray="1 ${15 * s}" stroke-linecap="round"/><polyline points="${pts}" fill="none" stroke="#2F6FB0" stroke-width="${7 * s}" stroke-dasharray="1 ${15 * s}" stroke-linecap="round"/>`; }
  function walkerSVG(v) { const w = walkAt(ST().walk.d), [a, b] = P(v, w.x, w.z, .1), s = v.w / 1000; return `<circle cx="${a}" cy="${b}" r="${28 * s}" fill="#2F6FB0" fill-opacity=".25"/><circle cx="${a}" cy="${b}" r="${14 * s}" fill="#2F6FB0" stroke="#fff" stroke-width="${5 * s}"/>`; }
  const recPins = () => TP().rec.map(([k, x, z], i) => ({ id: -1 - i, k, x, z }));
  function layer(v, pins, stt, showPins) { const s = ST(); return `<img src="${B}${v.img}" alt="${s.tpl === 'A' ? '長輩家公版 A 效果圖' : '子女家公版 C 效果圖'}"><svg viewBox="0 0 ${v.w} ${v.h}">${zonesSVG(v, stt)}${s.night || s.walk ? nightSVG(v, pins) : ''}${s.walk ? pathSVG(v) + walkerSVG(v) : ''}${showPins ? pinsSVG(v, pins) : ''}</svg>`; }

  function draw() {
    if (!R || !R.isConnected) return; if ((ST().step || 1) !== 1) { stepUI(); return; } const s = ST(), t = TP(), v = VV(), f = fit(), stt = t.state(s.pins), ini = t.state([]); CURK = f.k * s.zoom;
    const st = $('stage'); st.style.width = v.w + 'px'; st.style.height = v.h + 'px'; st.style.transform = `translate(${f.ox + s.tx}px,${f.oy + s.ty}px) scale(${f.k * s.zoom})`;
    const AP = (s.cmp && !s.pins.length) ? recPins() : s.pins;
    let h = `<div class="bblay" style="width:${v.w}px;height:${v.h}px">${layer(v, AP, s.cmp ? t.state(AP) : stt, true)}</div>`;
    if (s.cmp) h += `<div class="bbbef" style="clip-path:inset(0 ${(1 - s.cp) * 100}% 0 0)"><div class="bblay" style="width:${v.w}px;height:${v.h}px">${layer(v, [], ini, false)}</div></div>`;
    st.innerHTML = h;
    const n = { r: 0, y: 0, g: 0 }; Object.keys(t.rooms).forEach(r => n[stt[r] || 'g']++);
    $('sum').innerHTML = `目前試算：需處理 ${n.r}、建議處理 ${n.y}、良好 ${n.g}`;
    $('dots').innerHTML = t.order.map((_, i) => i === s.v ? '●' : '<span style="opacity:.35">●</span>').join('');
    const zb = R.querySelector('[data-bbz]'); zb.hidden = s.zoom < 1.05; zb.textContent = s.zoom.toFixed(1) + ' 倍｜全部'; const co = $('coach'); if (co) co.style.top = s.zoom < 1.05 ? '10px' : '52px';
    R.querySelectorAll('[data-bbn]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.bbn === '1') === s.night)));
    const ac = $('acc'); if (ac && window.JJJS54) { const K = window.JJJS54, on = {}; s.pins.forEach(p => { on[p.k] = (on[p.k] || 0) + 1; }); const ks = Object.keys(on);
      ac.innerHTML = K.acc([['bb_items', '已放進去的商品', `${s.pins.length} 件`, ks.length ? ks.map(k => `<div class="rw"><span>${FULL[k]}</span><span>${on[k]} 件</span></div>`).join('') : '還沒有放商品，點上面的商品就會放進家裡。'], ['bb_flow', '服務流程', '', K.flow()], ['bb_faq', '常見問題', '', K.faq()]]); }
    const mw = $('map'); mw.querySelectorAll('.bbcmpl,.bbcmph,.bbcmpt,.bbtip').forEach(e => e.remove());
    if (s.cmp) { const x = s.cp * mw.clientWidth; mw.insertAdjacentHTML('beforeend', `<div class="bbcmpl" style="left:${x}px"></div><div class="bbcmph" style="left:${x}px">‹ ›</div><span class="bbcmpt" style="left:10px;background:#2B2A2E">裝好前</span><span class="bbcmpt" style="right:10px;background:#D4003C">${s.pins.length ? '裝好後' : '裝好後（揪揪建議）'}</span>`); }
    let ch = '';
    if (s.walk) {
      const w = walkAt(s.walk.d), sg = walkSeg(), lit = s.pins.some(p => (p.k === 'light' || p.k === 'strip') && Math.hypot(p.x - w.x, p.z - w.z) < 1.7);
      const sill = t.sill.some(([x, z]) => Math.hypot(w.x - x, w.z - z) < .9 && !s.pins.some(p => p.k === 'strip' && near(p, x, z, .9)));
      ch = `<span class="bbchip dk">${t.segn[sg]}</span>${sill ? '<span class="bbchip w">前方有門檻</span>' : ''}<span class="bbchip ${lit ? '' : 'w'}">${lit ? '有夜燈照到' : '這段沒有夜燈'}</span>`;
    }
    $('chips').innerHTML = ch;
    sheet(); stepUI();
  }
  function sheet() {
    const s = ST(), t = TP(), sh = $('sheet'), tot = s.pins.reduce((a, p) => a + price(p.k), 0), cnt = s.pins.length;
    if (s.walk) {
      const sg = walkSeg(), L = segLen(), TOT = L.reduce((a, b) => a + b, 0);
      sh.innerHTML = `<b>沿路走一遍｜${Math.min(s.walk.d, TOT).toFixed(1)} / ${TOT.toFixed(1)} 公尺</b><div class="bbsteps">${t.segn.map((n, i) => `<button type="button" class="${i === sg ? 'on' : ''}" data-bbst="${i}">${i + 1}　${n}</button>`).join('')}</div><div class="bbtwo"><button type="button" class="bbbtn g" data-bbw="pause">${s.walk.pause ? '繼續' : '暫停'}</button><button type="button" class="bbbtn g" data-bbw="stop">停止</button></div>`;
      return;
    }
    const sel = s.pins.find(p => p.id === s.sel);
    if (sel) { sh.innerHTML = `<div class="bbselc"><img src="${pimg(sel.k)}" alt=""><div><b>${FULL[sel.k]}</b><br>${SIZE[sel.k]}（示意）｜按住可以拖</div></div>${window.JJJPROW ? window.JJJPROW.html({ 'AR 放現場': 'data-bbs="photo"', 分享給家人: 'data-go="share"' }) : '<button type="button" class="bbbtn g bbfull" data-bbs="photo" style="margin:0 0 10px">放進自家照片看看</button>'}<div class="bbtwo"><button type="button" class="bbbtn g" data-bbs="rm">移除</button><button type="button" class="bbbtn g" data-bbs="done">完成</button></div>`; return; }
    const on = {}; s.pins.forEach(p => { on[p.k] = (on[p.k] || 0) + 1; });
    const tab = s.tray === 'list' ? 'list' : 'rec', mine = (s.picks || []), LK = [...new Set(mine.map(r => r.sku))];
    const pc = k => { const sv = mine.filter(r => r.sku === k).reduce((a, r) => a + (r.qty || 1), 0); return `<button type="button" class="bbpc ${on[k] ? 'on' : ''}" data-bbadd="${k}" ${s.rw ? '' : 'disabled'}>${on[k] ? `<em>已擺 ${on[k]}</em>` : '<i class="bbplus" aria-hidden="true">＋</i>'}<img src="${pimg(k)}" alt=""><b>${SHORT[k]}</b><small>${tab === 'list' && sv ? '存了 ' + sv : '$' + price(k).toLocaleString()}</small></button>`; };
    sh.innerHTML = `<div class="bbcap"><span>${s.rw ? `點一下放進${esc(J.homeName ? J.homeName() : '長輩家')}；按住商品可以拖` : '家人成員只能看，請長輩家的建立者調整'}</span>${s.home === 'parents' ? '<button type="button" data-bbs="optA">看正式檢核結果 ›</button>' : ''}</div>
      <div class="bbtab" role="tablist"><button type="button" role="tab" data-bbtr="rec" aria-selected="${tab === 'rec'}">揪夜安推薦</button><button type="button" role="tab" data-bbtr="list" aria-selected="${tab === 'list'}">我家清單${LK.length ? ' ' + LK.length : ''}</button></div>
      ${tab === 'rec' ? `<div class="bbtray">${SKUS.map(pc).join('')}</div>` : LK.length ? `<div class="bbtray">${LK.map(pc).join('')}</div>` : `<div class="bbtre">${s.home === 'parents' ? '我家清單還沒有能擺的商品。在商品頁按「存到我家」，就會出現在這裡。' : '我家清單目前存長輩家的商品，切換到長輩家就看得到。'}</div>`}`;
  }
  // ---------- S89 三步驟：底欄、第 2 步看效果、第 3 步存起來 ----------
  const roomOf = p => { const t = TP(); return Object.keys(t.rooms).find(n => inBox(p, t.rooms[n])) || ''; };
  const spaceOf = r => ['臥室', '走道', '浴室', '客廳'].includes(r) ? r : '還沒想好';
  const groups = () => { const s = ST(), G = {}; s.pins.forEach(p => { const g = G[p.k] || (G[p.k] = { k: p.k, q: 0, rooms: [] }); g.q++; const r = roomOf(p); if (r && !g.rooms.includes(r)) g.rooms.push(r); }); return SKUS.filter(k => G[k]).map(k => G[k]); };
  function stepUI() {
    if (!R || !R.isConnected) return; const s = ST(), st = s.step || 1, cnt = s.pins.length, tot = s.pins.reduce((a, p) => a + price(p.k), 0);
    R.dataset.step = st;
    R.querySelectorAll('[data-bbsn]').forEach(e => { const n = +e.dataset.bbsn; e.className = n === st || (st === 4 && n === 3) ? 'cur' : n < st ? 'ok' : ''; if (n === st) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
    const bk = document.querySelector('#view .top .back'); if (bk) bk.textContent = st > 1 ? '‹ 上一步' : '‹ 返回';
    const nav = $('nav'); if (!nav) return;
    nav.className = 's54bar' + (st === 1 ? '' : ' two') + (st === 4 ? ' bbdone' : '');
    if (st === 1) nav.innerHTML = `<div class="s54bl">已擺 ${cnt} 件<b>$${tot.toLocaleString()}</b></div><button type="button" class="btn" data-bbx="cmp">下一步：看效果</button>`;
    else if (st === 2) nav.innerHTML = `<button type="button" class="btn ghost" data-bbx="prev">上一步</button><button type="button" class="btn" data-bbx="next3">下一步：存起來</button>`;
    else if (st === 3) nav.innerHTML = `<button type="button" class="btn" data-bbx="dosave" ${cnt ? '' : 'disabled'}>存起來</button>`;
    else nav.innerHTML = `<button type="button" class="btn bbw" data-bbs="store">${s.home === 'parents' ? '請店員報價' : '預約到府丈量'}</button><button type="button" class="btn ghost" data-bbx="list">查看我家清單</button><button type="button" class="btn ghost" data-bbs="cart">加入購物車</button>`;
    // 第 2 步：裝好的樣子直接放在頁面裡（沒擺商品先顯示空狀態）
    const xo = R.querySelector('[data-bb="xo"]'), emp = $('emp2');
    if (st === 2) {
      const show = cnt || s.recv; if (emp) emp.hidden = !!show;
      if (xo) { xo.classList.add('inl'); xo.hidden = !show; if (show && !xo.classList.contains('on')) XO.open(false); }
    } else if (xo && xo.classList.contains('on')) { XO.state.walk = null; xo.classList.remove('on'); }
    const p3 = $('p3'); if (!p3) return;
    if (st === 3) {
      const G = groups(), ck = s.ck || (s.ck = { pos: true, list: true });
      p3.innerHTML = `<div class="bbs3"><div class="bbsc3"><small>這次擺了</small>${G.length ? G.map(g => `<div class="bbgr"><img src="${pimg(g.k)}" alt=""><span><b>${SHORT[g.k]} × ${g.q}</b><small>${g.rooms.join('、') || '—'}</small></span><b>$${(price(g.k) * g.q).toLocaleString()}</b></div>`).join('') : '<p class="bbtre">還沒擺任何商品，先回第 1 步擺放</p>'}</div>
        <div class="bbckh">要存什麼（都可以勾）</div>
        <label class="bbck"><input type="checkbox" data-bbck="pos" ${ck.pos && s.rw ? 'checked' : ''} ${s.rw ? '' : 'disabled'}><span><b>擺放位置</b><small>${s.rw ? '下次打開擺擺看還在原位' : '家人成員只能看，不能改長輩家的擺放'}</small></span></label>
        ${s.home === 'parents' ? `<label class="bbck"><input type="checkbox" data-bbck="list" ${ck.list ? 'checked' : ''}><span><b>商品存到我家清單</b><small>門市店員報價時看得到</small></span></label>` : ''}</div>`;
    } else if (st === 4) {
      const d = s.done || {};
      p3.innerHTML = `<div class="bbs3"><div class="bbsc3 bbok"><div class="okc" aria-hidden="true">✓</div><b>存好了</b><p>${d.pos ? `擺放位置：${esc(J.homeName ? J.homeName() : '長輩家')}<br>` : ''}${d.list ? `我家清單：${esc(d.list)}` : ''}</p></div>
        <div class="bbsc3"><b>下一步</b><p class="bbtre" style="text-align:left;margin:4px 0 0">店員報價前會看到你存的清單，也可以先自己加入購物車</p></div></div>`;
    } else p3.innerHTML = '';
  }
  function setStep(n) {
    const s = ST(); s.step = n; s.sel = null; s.walk = null;
    if (n === 1) { stepUI(); requestAnimationFrame(() => draw()); } else stepUI();
    const sc = R && R.closest('.scroll'); if (sc) sc.scrollTop = 0;
  }
  async function loadPicks() {
    const s = ST(); if (!S.me || S.me.role !== 'family' || s.home !== 'parents') { s.picks = []; return; }
    try { const d = await api('/home/picks'), hid = S.hh && S.hh.household && S.hh.household.id; s.picks = (d.picks || []).filter(r => SKUS.includes(r.sku) && (!hid || r.household_id === hid)); } catch (e) { s.picks = []; }
  }
  async function doSave(btn) {
    const s = ST(), ck = s.ck || { pos: true, list: true }, G = groups(); if (!G.length) { toast('先放一件商品'); return; }
    if (btn) btn.disabled = true; const done = { pos: false, list: '' };
    try {
      if (ck.pos && s.rw) { save(); done.pos = true; }
      if (ck.list && s.home === 'parents') {
        const c = await api('/card/' + G[0].k), H = c.homes || [], hid = S.hh && S.hh.household && H.some(h => h.id === S.hh.household.id) ? S.hh.household.id : (H[0] || {}).id;
        if (!hid) throw new Error('先用家庭帳號登入，才能存到我家清單');
        const by = {}; s.pins.forEach(p => { const k = p.k + '|' + spaceOf(roomOf(p)); by[k] = (by[k] || 0) + 1; });
        for (const k of Object.keys(by)) { const [sku, space] = k.split('|'); await api('/home/picks', { method: 'POST', body: { sku, household_id: hid, space, qty: by[k], src: '擺擺看' } }); }
        done.list = G.map(g => `${SHORT[g.k]} × ${g.q}${g.rooms.length ? '（' + g.rooms.join('、') + '）' : ''}`).join('、');
        loadPicks();
      }
      if (!done.pos && !done.list) { toast('至少勾一項'); if (btn) btn.disabled = false; return; }
      s.done = done; setStep(4);
    } catch (e) { toast(e.message || '沒存成功，請再試一次'); if (btn) btn.disabled = false; }
  }
  function add(k) {
    const s = ST(); if (!s.rw) return; const sp = TP().spots[k], used = s.pins.filter(p => p.k === k).length, xy = sp[used % sp.length];
    const p = { id: s.uid++, k, x: xy[0], z: xy[1] }; s.pins.push(p); s.sel = p.id; draw(); spot(p, NAME[k]); save();
  }
  function scr(p, y = 0) { const s = ST(), v = VV(), f = fit(), k = f.k * s.zoom, [x, yy] = P(v, p.x, p.z, y); return [f.ox + s.tx + x * k, f.oy + s.ty + yy * k]; }
  function spot(p, n) {
    const mw = $('map'), [sx, sy0] = scr(p, .35), sy = sy0 - 14; mw.querySelectorAll('.bbspot').forEach(e => e.remove());
    mw.insertAdjacentHTML('beforeend', `<div class="bbspot" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at ${sx}px ${sy}px,transparent 34px,rgba(24,20,18,.5) 38px);transition:opacity .4s"></div><div class="bbspot bbspt" style="left:${Math.max(8, Math.min(mw.clientWidth - 200, sx - 95))}px;top:${sy + 38}px"><b>${n}</b>放在這裡<br>按住就能拖到別的位置</div>`);
    setTimeout(() => mw.querySelectorAll('.bbspot').forEach(e => { e.style.opacity = 0; setTimeout(() => e.remove(), 400); }), 2200);
  }
  function tipAt(p) {
    const W = wallsOf(TP()); let d = 9;
    W.forEach(([x1, z1, x2, z2]) => { const dx = x2 - x1, dz = z2 - z1, L = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.z - z1) * dz) / L)); d = Math.min(d, Math.hypot(p.x - x1 - u * dx, p.z - z1 - u * dz)); });
    const [sx, sy] = scr(p); $('map').insertAdjacentHTML('beforeend', `<div class="bbtip" style="left:${sx}px;top:${sy}px">離最近的牆約 ${Math.max(5, Math.round(d * 100 / 5) * 5)} cm</div>`);
  }
  function setZoom(z, cx, cy) {
    const s = ST(); z = Math.max(1, Math.min(3.5, z)); const r = $('map').getBoundingClientRect(), f = fit(), px = cx - r.left, py = cy - r.top, k0 = f.k * s.zoom, k1 = f.k * z;
    const bx = (px - f.ox - s.tx) / k0, by = (py - f.oy - s.ty) / k0; s.tx = px - f.ox - bx * k1; s.ty = py - f.oy - by * k1; s.zoom = z; if (z === 1) s.tx = s.ty = 0; draw();
  }
  // 公版 C：整間房子太大，打開與換角度時先放大到主臥套房（12/06 使用者：商品疊在一起）
  function frameFocus() {
    const s = ST(), t = TP(); if (!t.focus) return; const mw = $('map'); if (!mw || !mw.clientWidth) return;
    const v = VV(), f = fit(), [x0, z0, x1, z1] = t.focus, c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].flatMap(([x, z]) => [P(v, x, z, 2.5), P(v, x, z, 0)]);
    const px = c.map(a => f.ox + a[0] * f.k), py = c.map(a => f.oy + a[1] * f.k), bw = Math.max(...px) - Math.min(...px), bh = Math.max(...py) - Math.min(...py);
    const W = mw.clientWidth, H = mw.clientHeight - 44, z = Math.max(1, Math.min(3.5, Math.min(W / bw, H / bh) * .92)), cx = (Math.max(...px) + Math.min(...px)) / 2, cy = (Math.max(...py) + Math.min(...py)) / 2;
    s.zoom = z; s.tx = W / 2 - f.ox - (cx - f.ox) * z; s.ty = (H / 2 + 4) - f.oy - (cy - f.oy) * z;
  }
  function setCp(cx) { const s = ST(), mw = $('map'), r = mw.getBoundingClientRect(); s.cp = Math.min(.98, Math.max(.02, (cx - r.left) / r.width)); const b = $('stage').querySelector('.bbbef'); if (b) b.style.clipPath = `inset(0 ${(1 - s.cp) * 100}% 0 0)`; mw.querySelectorAll('.bbcmpl,.bbcmph').forEach(e => { e.style.left = s.cp * r.width + 'px'; }); }
  function walkTick() { const s = ST(); if (!s.walk || !R || !R.isConnected) return; const now = performance.now(), TOT = segLen().reduce((a, b) => a + b, 0); if (!s.walk.pause) s.walk.d += (now - s.walk.t) / 1000 * .9; s.walk.t = now; if (s.walk.d >= TOT) { s.walk.d = TOT; draw(); setTimeout(() => { if (s.walk && s.walk.d >= TOT) { toast('走完了'); s.walk = null; draw(); } }, 900); return; } draw(); requestAnimationFrame(walkTick); }

  // ---------- 掛載與手勢 ----------
  function mount(root) {
    R = root; const s = ST(), mw = $('map'), ptr = new Map(); let drag = null, pan = null, pinch = null, cmpd = false;
    const svgPt = e => { const svg = $('stage').querySelector('.bblay svg'), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
    mw.addEventListener('pointerdown', e => {
      if (e.target.closest('.bbctl,.bbpill')) return; $('coach').style.opacity = 0; ptr.set(e.pointerId, [e.clientX, e.clientY]); try { mw.setPointerCapture(e.pointerId); } catch (x) { }
      if (s.cmp && ptr.size === 1) { cmpd = true; setCp(e.clientX); return; }
      const g = e.target.closest('[data-pin]');
      if (ptr.size === 1 && g && !s.walk && s.rw) { const p = s.pins.find(q => q.id === +g.dataset.pin); if (p) { s.sel = p.id; drag = { p, moved: false }; draw(); } return; }
      if (ptr.size === 2) { drag = null; pan = null; const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: s.zoom }; return; }
      pan = { x: e.clientX, y: e.clientY, tx: s.tx, ty: s.ty, moved: false };
    });
    mw.addEventListener('pointermove', e => {
      if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); if (cmpd) { setCp(e.clientX); return; }
      if (drag) { const v = VV(), q = svgPt(e), [x, z] = inv(v, q.x, q.y + v.drop * .35 / 2.5), [ex, ez] = TP().ext; drag.p.x = Math.max(.2, Math.min(ex - .2, x)); drag.p.z = Math.max(.2, Math.min(ez - .2, z)); drag.moved = true; draw(); tipAt(drag.p); return; }
      if (pinch && ptr.size === 2) { const [a, b] = [...ptr.values()]; setZoom(pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; }
      if (pan) { const dx = e.clientX - pan.x, dy = e.clientY - pan.y; if (Math.hypot(dx, dy) > 4) pan.moved = true; if (s.zoom > 1.01) { s.tx = pan.tx + dx; s.ty = pan.ty + dy; draw(); } }
    });
    const up = e => { ptr.delete(e.pointerId); if (cmpd) { cmpd = false; return; } if (drag) { const m = drag.moved; drag = null; draw(); if (m) save(); } if (pan && !pan.moved && !e.target.closest('[data-pin]') && s.sel) { s.sel = null; draw(); } pan = null; if (ptr.size < 2) pinch = null; };
    mw.addEventListener('pointerup', up); mw.addEventListener('pointercancel', up);
    mw.addEventListener('wheel', e => { e.preventDefault(); setZoom(s.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });
    root.addEventListener('click', e => {
      const t = e.target.closest('[data-bbn],[data-bbx],[data-bbz],[data-bbadd],[data-bbs],[data-bbw],[data-bbst],[data-bbtr]'); if (!t || t.disabled) return; const d = t.dataset;
      if (d.bbn) { s.night = d.bbn === '1'; draw(); if (s.night && !s.pins.some(p => p.k === 'light' || p.k === 'strip')) toast('還沒放夜燈：整條路都是暗的'); }
      else if (d.bbz) { s.zoom = 1; s.tx = s.ty = 0; draw(); }
      else if (d.bbx === 'prev') setStep(Math.max(1, (s.step || 1) - 1));
      else if (d.bbx === 'recv') { s.recv = 1; stepUI(); }
      else if (d.bbx === 'next3') setStep(3);
      else if (d.bbx === 'dosave') doSave(t);
      else if (d.bbx === 'list') { if (J.S89) J.S89.openList(); }
      else if (d.bbtr) { s.tray = d.bbtr; sheet(); }
      else if (d.bbx === 'rot') { s.v = (s.v + 1) % 4; s.zoom = 1; s.tx = s.ty = 0; frameFocus(); const st = $('stage'); st.style.opacity = .2; setTimeout(() => { draw(); st.style.opacity = 1; }, 120); }
      else if (d.bbx === 'cmp') { if (TP().close) setStep(2); else { s.cmp = !s.cmp; s.cp = .5; s.sel = null; s.walk = null; draw(); if (s.cmp) toast(s.pins.length ? '左右拖曳比較：左邊是裝好前' : '還沒放商品，右邊先用揪揪建議的 4 件'); } }
      else if (d.bbx === 'walk') { if (TP().close) XO.open(true); else if (s.walk) { s.walk = null; draw(); } else { s.walk = { d: 0, pause: false, t: performance.now() }; s.sel = null; s.cmp = false; walkTick(); } }
      else if (d.bbadd) add(d.bbadd);
      else if (d.bbs === 'rm') { s.pins = s.pins.filter(p => p.id !== s.sel); s.sel = null; draw(); save(); }
      else if (d.bbs === 'photo') { const sel = s.pins.find(p => p.id === s.sel); if (sel) { S.bbph = { sku: sel.k, step: 1, pts: [], night: true }; S.stack.push('bbph'); render(); } }
      else if (d.bbs === 'done') { s.sel = null; draw(); }
      else if (d.bbs === 'optA') { if (J.go) J.go('optA'); }
      else if (d.bbs === 'cart') cart();
      else if (d.bbs === 'store') toStore();
      else if (d.bbw === 'pause') { s.walk.pause = !s.walk.pause; s.walk.t = performance.now(); draw(); }
      else if (d.bbw === 'stop') { s.walk = null; draw(); }
      else if (d.bbst) { const L = segLen(), c = TP().cut, i = +d.bbst; s.walk.d = [0, L.slice(0, c[0]).reduce((a, b) => a + b, 0), L.slice(0, c[1]).reduce((a, b) => a + b, 0)][i]; draw(); }
    });
    root.addEventListener('change', e => { const c = e.target.closest('[data-bbck]'); if (!c) return; const k = s.ck || (s.ck = { pos: true, list: true }); k[c.dataset.bbck] = c.checked; });
    if (!s.picks) loadPicks().then(() => { if (R === root && root.isConnected && (s.step || 1) === 1) sheet(); });
    setTimeout(() => { const c = $('coach'); if (c) c.style.opacity = 0; }, 5000);
    if (TP().close) XO.mount(root);
    if (!s.framed) { s.framed = 1; frameFocus(); }
    draw();
    const inn = S.bbIn; S.bbIn = null;
    // 12/08 S40：小卡「3D 看看」帶商品進來（once）：已經放過就直接選它，不重複放
    const had = inn && inn.once && (s.pins || []).find(p => p.k === inn.sku);
    if (had) setTimeout(() => { if (!$('map')) return; s.sel = had.id; draw(); spot(had, NAME[inn.sku]); }, 150);
    else if (inn && inn.sku && SKUS.includes(inn.sku) && s.rw) setTimeout(() => { if ($('map')) add(inn.sku); }, 150);
    else if (inn && inn.room) toast(`${inn.room}：點下方商品放進去，按住可以拖`);
  }
  // D：擺好的配置直接交給門市店員（長輩家沿用檢核的「交給門市店員」；我家改預約到府丈量）
  function toStore() {
    const s = ST(); if (!s.pins.length) { toast('先放一件商品'); return; }
    if (s.home !== 'parents') { if (J.go) J.go('rb'); return; }
    if (J.go) { J.go('optC'); return; } // 12/06：先看預估清單（檢核＋擺擺看合併），再由改善方案頁交給門市店員
    const t = TP(), before = t.state([]), after = t.state(s.pins), roomOf = p => Object.keys(t.rooms).find(n => inBox(p, t.rooms[n])) || '其他';
    const c = {}; s.pins.forEach(p => { const k = p.k + '|' + roomOf(p); c[k] = (c[k] || 0) + 1; });
    const items = Object.entries(c).map(([k, q]) => { const [sku, room] = k.split('|'); return { space: room, type: '全國電子', name: FULL[sku] + (q > 1 ? ` × ${q}` : ''), price: '$' + (price(sku) * q).toLocaleString(), days: sku === 'rail' ? '師傅安裝' : '自行安裝', by: '擺擺看', est: false, from: before[room] || 'g', to: after[room] || 'g', style: null }; });
    const d = new Date(), pad = n => String(n).padStart(2, '0');
    items.push({ space: '擺放位置', type: '擺擺看', name: `已存 ${s.pins.length} 件的位置，門市店員可在同一份平面圖上看`, price: '—', days: '—', by: '家人選定', est: false, from: 'g', to: 'g', style: null });
    api('/home/handoff', { method: 'POST', body: { at: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`, items } })
      .then(() => { s.sent = 1; toast('已交給門市店員王小明，報價完成後通知你'); }).catch(e => toast(e.message || '沒送出，請再試一次'));
  }
  function cart() {
    const s = ST(); if (!s.pins.length) { toast('先放一件商品'); return; }
    const c = {}; s.pins.forEach(p => { c[p.k] = (c[p.k] || 0) + 1; });
    const L = Object.entries(c).filter(([k]) => SH().BY[k]).map(([k, q]) => ({ sku: k, qty: q }));
    if (window.JJJCART && window.JJJCART.addCart && L.length) window.JJJCART.addCart(L, '擺擺看'); else toast('已加入購物車');
  }
  // S89：頂列「‹ 上一步」：第 2 步以後回上一步，第 1 步才離開擺擺看
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#view .top [data-a="back"]'); if (!b || S.stack[S.stack.length - 1] !== 'bb' || !S.bb || (S.bb.step || 1) === 1 || !R || !R.isConnected) return;
    e.preventDefault(); e.stopImmediatePropagation(); setStep(S.bb.step === 4 ? 3 : S.bb.step - 1);
  }, true);
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => { if (v !== 'bb') { R = null; return; } const r = el.querySelector('#bb15'); if (r && !r.dataset.on) { r.dataset.on = '1'; if (!ST().pins) { ST().pins = []; load().then(() => { if (r.isConnected) draw(); }); } mount(r); } });
  window.addEventListener('resize', () => { if (R && R.isConnected) draw(); });

  // =====================================================================
  // 看裝好的樣子（公版 A 區域特寫）＋感應式沿路走一遍
  // =====================================================================
  function closeHTML() {
    return `<div class="bbxo" data-bb="xo"><div class="xh"><div><b>裝好的樣子</b><small>示意｜實際以師傅丈量為準</small></div><div style="display:flex;gap:6px;align-items:center"><span class="bbseg"><button type="button" data-xo="day" aria-pressed="false">白天</button><button type="button" data-xo="night" aria-pressed="true">夜間</button></span><button type="button" class="xc" data-xo="close">關閉</button></div></div>
      <div class="xs" data-bb="xs"><canvas data-bb="xcv"></canvas><div data-bb="xui"></div></div>
      <div class="xb"><div class="xcap" data-bb="xcap"></div><div class="xsub" data-bb="xsub"></div><div class="xdots" data-bb="xdots"></div><div class="bbtwo"><button type="button" class="bbbtn g" data-xo="walk">沿路走一遍</button><button type="button" class="bbbtn" data-xo="cart">加入購物車</button></div></div></div>`;
  }
  const XO = (function () {
    // 每個公版一組特寫：圖（四格已對齊）、人物路線與身高（圖上像素）、每盞燈的位置與感應點、四站說明
    const CFG = {
      A: { iw: 942, ih: 990, src: 'close_', wh: 168, cut: [1, 3, 5], cutk: [.7, 1, 1], cutd: [0, -30, 0],
        path: [[262, 515], [245, 650], [265, 840], [390, 930], [470, 870], [505, 815], [535, 745], [555, 705]],
        lights: [{ p: [110, 430], R: 250, tr: [262, 515] }, { p: [115, 600], R: 240, tr: [245, 650] }, { p: [580, 880], R: 210, tr: [300, 890] }, { p: [468, 872], R: 190, tr: [300, 890] }, { p: [430, 610], R: 230, tr: [470, 870] }, { p: [640, 420], R: 270, tr: [525, 770] }, { p: [745, 420], R: 220, tr: [525, 770] }],
        steps: [
          { t: '床邊起身', cap: '扶著起身扶手下床', sub: '床邊夜燈感應亮起，腳一落地就看得到地面' },
          { t: '走道', cap: '走道夜燈跟著亮', sub: '對應居家安全檢核：走道偏暗' },
          { t: '浴室門口', cap: '門檻提示燈條標出 2 cm 門檻', sub: '對應居家安全檢核：有門檻' },
          { t: '浴室', cap: '浴室夜燈＋止滑地墊', sub: '對應居家安全檢核：磁磚地滑' }] },
      C: { iw: 950, ih: 963, src: 'closeC_', wh: 290, cut: [1, 2, 4], cutk: [.6, 1, 1], cutd: [0, -10, 0],
        path: [[520, 640], [470, 600], [470, 540], [505, 495], [545, 455], [555, 415], [540, 385]],
        lights: [{ p: [770, 420], R: 260, tr: [520, 640] }, { p: [385, 265], R: 260, tr: [470, 560] }, { p: [560, 515], R: 200, tr: [470, 540] }, { p: [715, 275], R: 260, tr: [545, 455] }],
        steps: [
          { t: '床邊起身', cap: '扶著起身扶手下床', sub: '床頭夜燈感應亮起，腳一落地就看得到地面' },
          { t: '床邊走道', cap: '床和牆之間留 70 cm，夜燈照亮', sub: '床已往南牆推，門前不再被床擋住' },
          { t: '浴室門口', cap: '門檻提示燈條標出 2 cm 門檻', sub: '木地板接磁磚的高低差看得到' },
          { t: '浴室', cap: '浴室夜燈＋止滑地墊', sub: '磁磚地濕也站得穩' }] },
    };
    const I = {}, done = {};
    const ELDER = { front: { src: 'home/walk/elder_front.webp', w: 102, h: 196, n: 35, ax: 45.1, ay: 192, hv: 192 }, back: { src: 'home/walk/elder_back.webp', w: 96, h: 197, n: 19, ax: 57.8, ay: 192, hv: 192 } };
    let CF = CFG.A, IW = 942, IH = 990, WH = 168, PATH = [], SEG = [], TOT = 0, CUM = [0], STEPS = [], LIGHTS = [];
    const X = { night: true, cp: .5, walk: null, cx: null };
    let xo = null, cv = null, g = null, xs = null, ui = null;
    const mk = document.createElement('canvas'), mg = mk.getContext('2d');
    const ov = document.createElement('canvas'), og = ov.getContext('2d');
    const sp = document.createElement('canvas'); const sg = sp.getContext('2d');
    const q = n => xo.querySelector(`[data-bb="${n}"]`);
    const key = (k) => CF.src + k;
    function use(t) {
      CF = CFG[t] || CFG.A; IW = CF.iw; IH = CF.ih; WH = CF.wh; PATH = CF.path; STEPS = CF.steps; LIGHTS = CF.lights;
      SEG = []; TOT = 0; for (let i = 0; i < PATH.length - 1; i++) { const d = Math.hypot(PATH[i + 1][0] - PATH[i][0], PATH[i + 1][1] - PATH[i][1]); SEG.push(d); TOT += d; }
      CUM = [0]; SEG.forEach(d => CUM.push(CUM[CUM.length - 1] + d)); mk.width = ov.width = IW; mk.height = ov.height = IH;
    }
    const loaded = () => ['day0', 'day1', 'night0', 'night1'].every(k => done[key(k)]);
    function init() {
      ['day0', 'day1', 'night0', 'night1'].forEach(k => { const n = key(k); if (I[n]) return; I[n] = new Image(); I[n].onload = () => { done[n] = 1; draw2(); }; I[n].src = B + n + '.jpg'; });
      ['front', 'back'].forEach(k => { if (!I[k]) { I[k] = new Image(); I[k].src = ELDER[k].src; } });
    }
    function pos(d) { d = Math.max(0, Math.min(d, TOT)); for (let i = 0; i < SEG.length; i++) { if (d <= SEG[i] || i === SEG.length - 1) { const f = Math.min(1, d / SEG[i]), a = PATH[i], b = PATH[i + 1]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dx: b[0] - a[0], dy: b[1] - a[1] }; } d -= SEG[i]; } }
    const stepAt = d => { const c = CF.cut; for (let i = 0; i < 3; i++) if (d < CUM[c[i]] * CF.cutk[i] + CF.cutd[i]) return i; return 3; };
    function geo() {
      const r = xs.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (cv.width !== Math.round(r.width * dpr)) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
      const k = Math.min(r.width / IW * 1.3, r.height / IH), tx = X.walk && !X.walk.done ? pos(X.walk.d).x : IW / 2; X.cx = X.cx == null ? tx : X.cx + (tx - X.cx) * .08;
      let ox = r.width / 2 - X.cx * k; ox = Math.min(0, Math.max(r.width - IW * k, ox)); return { w: r.width, h: r.height, k, ox, oy: (r.height - IH * k) / 2, dpr };
    }
    const im = (k, G) => g.drawImage(I[key(k)], G.ox, G.oy, IW * G.k, IH * G.k);
    function draw2() {
      if (!xo || !xo.isConnected || !xo.classList.contains('on') || !loaded()) return; const G = geo(); g.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); g.fillStyle = '#14161C'; g.fillRect(0, 0, G.w, G.h);
      if (X.walk) {
        im('night0', G); mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, IW, IH); mg.globalCompositeOperation = 'lighter';
        LIGHTS.forEach(L => { if (!L.lv) return; const gr = mg.createRadialGradient(L.p[0], L.p[1], 0, L.p[0], L.p[1], L.R); gr.addColorStop(0, `rgba(0,0,0,${L.lv})`); gr.addColorStop(.45, `rgba(0,0,0,${L.lv * .9})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = gr; mg.fillRect(0, 0, IW, IH); });
        og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, IW, IH); og.drawImage(I[key('night1')], 0, 0, IW, IH); og.globalCompositeOperation = 'destination-in'; og.drawImage(mk, 0, 0);
        g.drawImage(ov, G.ox, G.oy, IW * G.k, IH * G.k);
        if (X.walk.fade > 0) { g.globalAlpha = X.walk.fade; im('night1', G); g.globalAlpha = 1; }
        if (!X.walk.done) elder(G);
      } else { const b = X.night ? 'night0' : 'day0', a = X.night ? 'night1' : 'day1'; im(b, G); const cx = X.cp * G.w; g.save(); g.beginPath(); g.rect(cx, 0, G.w - cx, G.h); g.clip(); im(a, G); g.restore(); }
    }
    function elder(G) {
      const w = X.walk, p = pos(w.d), k = p.dy >= 0 ? 'front' : 'back', E = ELDER[k], s = WH / E.hv * G.k, flip = p.dx > 0, fi = w.moving ? Math.floor(w.d / 7) % E.n : 0;
      if (!I[k].complete || !I[k].naturalWidth) return;
      let lv = 0; LIGHTS.forEach(L => { if (L.lv) { const d = Math.hypot(p.x - L.p[0], p.y - L.p[1]); lv = Math.max(lv, L.lv * Math.max(0, 1 - d / (L.R * 1.3))); } }); lv = Math.max(lv, w.fade || 0);
      sp.width = E.w; sp.height = E.h; sg.clearRect(0, 0, E.w, E.h); sg.drawImage(I[k], fi * E.w, 0, E.w, E.h, 0, 0, E.w, E.h);
      g.save(); g.translate(G.ox + p.x * G.k, G.oy + p.y * G.k); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, 26 * G.k * WH / 168, 9 * G.k * WH / 168, 0, 0, 7); g.fill();
      if (flip) g.scale(-1, 1); g.filter = `brightness(${(.32 + .68 * lv).toFixed(2)})`; g.drawImage(sp, -E.ax * s, -E.ay * s, E.w * s, E.h * s); g.filter = 'none'; g.restore();
    }
    function setUI() {
      if (!xo) return; xo.querySelector('[data-xo="day"]').setAttribute('aria-pressed', String(!X.night)); xo.querySelector('[data-xo="night"]').setAttribute('aria-pressed', String(X.night));
      const w = X.walk; xo.querySelector('[data-xo="walk"]').textContent = w && !w.done ? '停止' : '沿路走一遍';
      if (w) {
        const st = w.done ? 4 : stepAt(w.d); ui.innerHTML = `<span class="xt" style="left:10px;background:#2F6FB0">${w.done ? '走完了｜全程有光' : '沿路走一遍｜感應燈跟著亮'}</span>`;
        q('xdots').innerHTML = STEPS.map((_, i) => `<div class="xd ${i <= st ? 'on' : ''}"></div>`).join('');
        if (w.done) { q('xcap').textContent = '從床邊到浴室，全程有光'; q('xsub').textContent = '拖中間的軸，對照沒裝之前'; } else { q('xcap').textContent = `${st + 1}　${STEPS[st].t}｜${STEPS[st].cap}`; q('xsub').textContent = STEPS[st].sub; }
      } else {
        const r = xs.getBoundingClientRect(), x = X.cp * r.width; ui.innerHTML = `<div class="xl" style="left:${x}px"></div><div class="xk" style="left:${x}px">‹ ›</div><span class="xt" style="left:10px;background:#2B2A2E">裝好前</span><span class="xt" style="right:10px;background:#D4003C">裝好後</span>`;
        q('xdots').innerHTML = STEPS.map(() => '<div class="xd"></div>').join(''); q('xcap').textContent = '感應夜燈・門檻提示燈條・起身扶手・止滑地墊'; q('xsub').textContent = '左右拖中間的軸，比較裝好前後';
      }
    }
    function startWalk() { X.night = true; X.cx = null; LIGHTS.forEach(L => { L.lv = 0; L.on = false; }); X.walk = { d: 0, t: performance.now(), hold: 900, moving: false, fade: 0, done: false }; setUI(); requestAnimationFrame(tick); }
    function tick(now) {
      const w = X.walk; if (!w || !xo || !xo.isConnected || !xo.classList.contains('on')) return; const dt = Math.min(.05, (now - w.t) / 1000); w.t = now;
      if (w.done) { w.fade = Math.min(1, w.fade + dt * .9); draw2(); if (w.fade < 1) requestAnimationFrame(tick); else { X.walk = null; X.cp = .5; setUI(); draw2(); } return; }
      const p = pos(w.d); LIGHTS.forEach(L => { if (!L.on && Math.hypot(p.x - L.tr[0], p.y - L.tr[1]) < 95) L.on = true; if (L.on) L.lv = Math.min(1, (L.lv || 0) + dt * 2.2); });
      if (w.hold > 0) { w.hold -= dt * 1000; w.moving = false; } else { w.moving = true; w.d += dt * 112; const st = stepAt(w.d); if (st !== w.st) { if (w.st !== undefined && st === 2) w.hold = 500; w.st = st; } if (w.d >= TOT) { w.d = TOT; w.done = true; w.moving = false; } }
      setUI(); draw2(); requestAnimationFrame(tick);
    }
    function mount(root) {
      xo = root.querySelector('[data-bb="xo"]'); if (!xo) return; cv = q('xcv'); g = cv.getContext('2d'); xs = q('xs'); ui = q('xui'); use(ST().tpl); init();
      let dr = false; const cpAt = e => { const r = xs.getBoundingClientRect(); X.cp = Math.max(.02, Math.min(.98, (e.clientX - r.left) / r.width)); draw2(); const x = X.cp * r.width; ui.querySelectorAll('.xl,.xk').forEach(n => { n.style.left = x + 'px'; }); };
      xs.addEventListener('pointerdown', e => { if (X.walk) return; dr = true; try { xs.setPointerCapture(e.pointerId); } catch (x) { } cpAt(e); });
      xs.addEventListener('pointermove', e => { if (dr) cpAt(e); }); xs.addEventListener('pointerup', () => { dr = false; }); xs.addEventListener('pointercancel', () => { dr = false; });
      xo.addEventListener('click', e => {
        const t = e.target.closest('[data-xo]'); if (!t) return; const a = t.dataset.xo;
        if (a === 'day') { X.night = false; X.walk = null; } else if (a === 'night') X.night = true;
        else if (a === 'walk') { if (X.walk && !X.walk.done) X.walk = null; else return startWalk(); }
        else if (a === 'close') { X.walk = null; xo.classList.remove('on'); return; }
        else if (a === 'cart') { const s = ST(); if (s.pins.length) cart(); else if (window.JJJCART && window.JJJCART.addCart) window.JJJCART.addCart(TP().rec.reduce((L, [k]) => { const f = L.find(x => x.sku === k); if (f) f.qty++; else L.push({ sku: k, qty: 1 }); return L; }, []), '擺擺看'); return; }
        setUI(); draw2();
      });
    }
    function open(walk) { if (!xo) return; xo.classList.add('on'); X.cp = .5; X.night = true; X.walk = null; X.cx = null; setUI(); draw2(); if (walk) startWalk(); }
    window.addEventListener('resize', () => { if (xo && xo.isConnected && xo.classList.contains('on')) { setUI(); draw2(); } });
    return { mount, open, state: X };
  })();

  // 12/06 全屋改善前後改用這個家的公版效果圖（app.html cmpPlan：分析結果、門市店員方案、改善方案三處共用）
  const PC = {}, PQ = {};
  function pinsOf(h) {
    if (S.bb && S.bb.home === h && Array.isArray(S.bb.pins)) return S.bb.pins;
    if (PC[h]) return PC[h];
    if (!PQ[h] && api) { PQ[h] = 1; api('/home/layout/' + h).then(r => { PC[h] = (r.pins || []).map((p, i) => ({ id: -100 - i, k: p.sku, x: +p.x, z: +p.z })); if (render) render(); }).catch(() => { PC[h] = []; }); }
    return null;
  }
  // S72 居家安全地圖（cmpPlan）的角度與縮放狀態：每張圖各一份，換夜間或重畫時保留
  const CV = {}, cvOf = id => CV[id] || (CV[id] = { v: 0, z: 1, tx: 0, ty: 0 });
  const LEG = { light: '感應夜燈', strip: '感應燈條', rail: '起身扶手', mat: '止滑地墊' };
  function cmpParts(o = {}) {
    const h = o.home || 'parents', tpl = h === 'mine' ? 'C' : 'A', t = T[tpl], cv = cvOf(o.id || ''), vi = cv.v % t.order.length, v = VW[t.order[vi]];
    let pins = pinsOf(h); const rec = !pins || !pins.length; if (rec) pins = t.rec.map(([k, x, z], i) => ({ id: -1 - i, k, x, z }));
    const kc = CURK; FORCE = { home: h, tpl, v: vi, night: !!o.night, pins, sel: null, zoom: 1, tx: 0, ty: 0, walk: null, cmp: false }; CURK = 340 / v.w;
    try {
      const cnt = {}; pins.forEach(p => { cnt[p.k] = (cnt[p.k] || 0) + 1; });
      return { img: B + v.img, vb: `0 0 ${v.w} ${v.h}`, rec, tpl, view: vi, nview: t.order.length, zoom: cv.z,
        zt: `translate(${cv.tx.toFixed(1)}px,${cv.ty.toFixed(1)}px) scale(${cv.z.toFixed(3)})`,
        legend: SKUS.filter(k => cnt[k]).map(k => ({ k, n: LEG[k], q: cnt[k], img: k === 'mat' ? pimg(k) : B + 'cut_' + k + '.png' })), // 縮圖與地圖上用同一張去背商品圖（地墊用商品照）
        before: zonesSVG(v, t.state([])) + (o.night ? nightSVG(v, []) : ''),
        after: zonesSVG(v, t.state(pins)) + (o.night ? nightSVG(v, pins) : '') + pinsSVG(v, pins) };
    } finally { FORCE = null; CURK = kc; }
  }
  // 地圖下方：換角度、放大縮小、商品縮圖列、到擺擺看（cmpPlan 呼叫）
  function cmpCtl(id, Q) {
    const dots = Array.from({ length: Q.nview }, (_, i) => i === Q.view ? '●' : '○').join('');
    const ctl = `<div class="cmpzm"><button type="button" data-cmpx="${id}|in" aria-label="放大">＋</button><button type="button" data-cmpx="${id}|out" aria-label="縮小">－</button></div><button type="button" class="cmprot" data-cmpx="${id}|rot" aria-label="換角度，現在是第 ${Q.view + 1} 個，共 ${Q.nview} 個"><span class="cmpdots" aria-hidden="true">${dots}</span>換角度</button>`;
    const leg = `<div class="cmpleg" role="group" aria-label="這張圖裡的商品，點一下看商品">${Q.legend.map(l => `<button type="button" data-cmpsku="${l.k}"><img src="${l.img}" alt=""><span>${l.n}${l.q > 1 ? ' ×' + l.q : ''}</span></button>`).join('')}</div>
      <button type="button" class="btn ghost cmpbb" data-cmpbb="1" style="width:100%;margin-top:8px;min-height:44px">到擺擺看調整位置</button><div class="cmphint">點商品圖看商品；位置要改，請到擺擺看</div>`;
    return { ctl, leg };
  }
  (function cmpInteract() {
    if (window.__cmpIx) return; window.__cmpIx = 1;
    const st = document.createElement('style'); st.id = 'cmpIxCss'; st.textContent = `
.cmpm{touch-action:none}.cmpm img,.cmpm svg{transform-origin:0 0;transform:var(--zt,none)}
.cmpzm{position:absolute;right:10px;top:40px;display:flex;flex-direction:column;gap:6px;z-index:5}.cmpzm button{width:44px;height:44px;border-radius:50%;border:0;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.3);font-weight:700;font-size:22px;line-height:1;font-family:inherit;color:#2B2A2E;cursor:pointer;padding:0}
.cmprot{position:absolute;right:10px;bottom:10px;z-index:5;min-height:44px;border:0;border-radius:22px;background:rgba(43,42,46,.9);color:#fff;font-weight:700;font-size:14px;font-family:inherit;padding:0 16px;display:flex;align-items:center;gap:8px;cursor:pointer}.cmpdots{letter-spacing:2px}
.cmpzm button:focus-visible,.cmprot:focus-visible,.cmpleg button:focus-visible,.cmpbb:focus-visible{outline:3px solid #2F6FB0;outline-offset:2px}
.cmpm input[type=range]{pointer-events:none}.cmpm input[type=range]:focus-visible{opacity:.01;outline:3px solid #2F6FB0}
.cmpleg{display:flex;gap:6px;justify-content:space-between;margin-top:8px}.cmpleg button{flex:1 1 auto;white-space:nowrap;min-height:44px;display:flex;align-items:center;justify-content:center;gap:6px;background:#fff;border:1px solid #ECE7E1;border-radius:12px;font:inherit;font-size:12.5px;color:#2B2A2E;padding:2px 6px;cursor:pointer}.cmpleg img{width:26px;height:26px;object-fit:contain;flex:none}
.cmphint{font-size:12px;color:#6B6870;text-align:center;margin:6px 0 2px}`;
    document.head.appendChild(st);
    const wOf = el => el && el.closest ? el.closest('.cmpm') : null, rd = w => ({ id: w.dataset.cmpid, r: w.getBoundingClientRect() });
    const apply = (w, c) => { w.style.setProperty('--zt', `translate(${c.tx.toFixed(1)}px,${c.ty.toFixed(1)}px) scale(${c.z.toFixed(3)})`); };
    function zoomTo(w, z, cx, cy) { // 以 (cx,cy)（地圖座標）為中心縮放，邊緣不露底
      const { id, r } = rd(w), c = cvOf(id); z = Math.max(1, Math.min(3.5, z)); const k = z / c.z;
      c.tx = cx - (cx - c.tx) * k; c.ty = cy - (cy - c.ty) * k; c.z = z;
      c.tx = Math.min(0, Math.max(r.width * (1 - z), c.tx)); c.ty = Math.min(0, Math.max(r.height * (1 - z), c.ty)); if (z === 1) c.tx = c.ty = 0; apply(w, c);
    }
    const ptr = new Map(); let G = null;
    const slide = (w, x) => { const inp = w.querySelector('input[data-cmpr]'); if (!inp) return; const r = w.getBoundingClientRect(); inp.value = Math.round(Math.max(2, Math.min(98, (x - r.left) / r.width * 100))); inp.dispatchEvent(new Event('input', { bubbles: true })); };
    document.addEventListener('pointerdown', e => {
      const w = wOf(e.target); if (!w || e.target.closest('button')) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
      try { w.setPointerCapture(e.pointerId); } catch (x) { }
      const c = cvOf(w.dataset.cmpid), r = w.getBoundingClientRect();
      if (ptr.size === 2) { const [a, b] = [...ptr.values()]; G = { w, mode: 'pinch', d0: Math.hypot(a[0] - b[0], a[1] - b[1]), z0: c.z, moved: true }; return; }
      const p = parseFloat(w.style.getPropertyValue('--p')) || 50, near = Math.abs(e.clientX - r.left - p / 100 * r.width) < 28;
      G = { w, mode: c.z > 1.01 && !near ? 'pan' : 'slide', x: e.clientX, y: e.clientY, tx: c.tx, ty: c.ty, moved: false, pin: e.target.closest('[data-pin]'), near };
      if (G.mode === 'slide' && near) slide(w, e.clientX);
    });
    document.addEventListener('pointermove', e => {
      if (!G || !ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]); const w = G.w, c = cvOf(w.dataset.cmpid), r = w.getBoundingClientRect();
      if (G.mode === 'pinch' && ptr.size === 2) { const [a, b] = [...ptr.values()]; zoomTo(w, G.z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / G.d0, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); return; }
      const dx = e.clientX - G.x, dy = e.clientY - G.y; if (Math.hypot(dx, dy) > 4) G.moved = true; if (!G.moved) return;
      if (G.mode === 'pan') { c.tx = Math.min(0, Math.max(r.width * (1 - c.z), G.tx + dx)); c.ty = Math.min(0, Math.max(r.height * (1 - c.z), G.ty + dy)); apply(w, c); }
      else if (G.mode === 'slide') slide(w, e.clientX);
    });
    const up = e => { ptr.delete(e.pointerId); if (!G) return; const g = G; if (ptr.size === 0) G = null; if (g.mode !== 'pinch' && !g.moved && g.pin && g.pin.dataset.pin) { const k = g.pin.dataset.sku; if (k) openCard(k); } };
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); G = null; });
    document.addEventListener('wheel', e => { const w = wOf(e.target); if (!w) return; e.preventDefault(); const r = w.getBoundingClientRect(), c = cvOf(w.dataset.cmpid); zoomTo(w, c.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    function openCard(k) { // 商品小卡（card9.js）有就開，沒有就顯示名稱
      const V = J.V || {}; if (V.pc && J.LOAD && J.LOAD.pc) { const c = S.c9 || (S.c9 = {}); c.sku = k; c.open = null; Promise.resolve(J.LOAD.pc()).then(() => { S.stack.push('pc'); render(); }).catch(() => J.toast && J.toast(LEG[k])); } else if (J.toast) J.toast(LEG[k] || k);
    }
    document.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('[data-cmpx],[data-cmpsku],[data-cmpbb]'); if (!t) return;
      if (t.dataset.cmpsku) return openCard(t.dataset.cmpsku);
      if (t.dataset.cmpbb) { S.home = 'parents'; if (J.openBB) J.openBB({}); else if (J.toast) J.toast('擺擺看還沒準備好'); return; }
      const [id, a] = t.dataset.cmpx.split('|'), c = cvOf(id), w = document.querySelector(`#cmp_${id} .cmpm`);
      if (a === 'rot') { c.v = (c.v + 1) % 4; c.z = 1; c.tx = c.ty = 0; render(); }
      else if (w) { const r = w.getBoundingClientRect(); zoomTo(w, c.z * (a === 'in' ? 1.3 : 1 / 1.3), r.width / 2, r.height / 2); }
    });
  })();

  // =====================================================================
  // C1 放進自家照片看看（12/06 定稿）：選照片 → 點走道兩邊牆腳，用 AR 量過的走道寬定比例 → 商品照實際大小擺放
  // 照片只在這支手機裡處理（object URL、canvas），不上傳、不存（同 shopar.js 規則）
  // 12/20 S117 免費版（流程示意 v6、商品資料補齊示意；使用者「先把成品當中的內容實作完成」）：
  //   1 拍照 2 定比例 3 清雜物（自動找、手指補圈、擦掉）4 擺商品（多件、透視、調色、影子）5 換顏色 6 決定（看晚上、改善前後、風險、方案比較、分享、請店員報價、付費版動畫示意）
  //   自動找雜物、擦掉、換顏色都用照片像素在手機上算，不下載模型、不上傳
  // =====================================================================
  if (J.NO_NAV && !J.NO_NAV.includes('bbph')) J.NO_NAV.push('bbph');
  const PH = () => S.bbph || (S.bbph = { sku: 'light', step: 1, pts: [], night: true });
  const corridorCm = () => { const m = S.hh && S.hh.assessment && S.hh.assessment.measures; return (m && +m.corridor_cm) || 0; };
  const PHSTEPS = ['拍照', '定比例', '清雜物', '擺商品', '換顏色', '決定'];
  const stepDots = c => `<div class="phst" role="list" aria-label="步驟 ${c + 1}／${PHSTEPS.length}">${PHSTEPS.map((n, i) => `<span role="listitem" class="${i < c ? 'dn' : i === c ? 'cu' : ''}" title="${n}"${i === c ? ' aria-current="step"' : ''}>${i + 1}</span>`).join('')}</div><div class="phstn">${PHSTEPS[c]}</div>`;
  const PHSKU = ['light', 'strip', 'rail', 'mat'], PHFLOOR = ['strip', 'mat'], PHLIT = ['light', 'strip'], PHMAX = 6, PHHZ = .4, PHTONE0 = { rgb: 'rgb(150,140,128)', br: 1 };
  const PHPAL = [['淺木地板', '#d6b386'], ['深木地板', '#8a5a36'], ['灰色止滑磚', '#a19d97'], ['米白牆', '#efe6d6'], ['淺綠牆', '#cfe0cc'], ['淺藍牆', '#cddbe8']];
  const phImg = k => SPC(k).img || 'home/s15/cut_' + k + '.png'; // 照片裡用去背圖，影子和調色才自然
  const phItems = o => o.items || (o.items = [{ k: o.sku, pos: o.pos || [.7, .72] }]);
  const phSrc = o => o.ed || o.src;
  // 透視：以牆腳那條線為實際大小，越接近地平線（照片約 4 成高）越小，越往下越大
  const phDepth = (o, y) => { const y0 = o.y0 || .76; return Math.min(2, Math.max(.35, (y - PHHZ) / Math.max(.05, y0 - PHHZ))); };
  const phW = (o, it) => SIZEMM[it.k] / 10 * (o.k || 1) * phDepth(o, it.pos[1]);
  const phLoad = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  const phRe = () => { if (document.querySelector('.bbph')) render(); };
  // 調色：把照片縮到 24×24 取平均顏色與亮度
  const phTone = (o, src) => phLoad(src).then(im => { try { const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; r /= n; gg /= n; b /= n; const lum = (.299 * r + .587 * gg + .114 * b) / 255; o.tone = { rgb: `rgb(${r | 0},${gg | 0},${b | 0})`, br: Math.min(1.1, Math.max(.6, .55 + lum * .8)) }; phRe(); } catch (e) {} }).catch(() => {});
  // 照片畫到 canvas（長邊最多 1000 px）
  const phCanvas = async o => { const im = await phLoad(phSrc(o)), k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; };
  const phCommit = (o, c) => { (o.hist || (o.hist = [])).push(o.ed || null); if (o.hist.length > 6) o.hist.shift(); o.ed = c.toDataURL('image/jpeg', .9); };
  // 地板範圍：兩個牆腳點往地平線中間收（走道透視），用來判斷「地上的東西」
  const phFloorX = (o, y) => { const [a, b] = o.pts, y0 = (a[1] + b[1]) / 2, vx = (a[0] + b[0]) / 2, t = (y - PHHZ) / Math.max(.05, y0 - PHHZ); return [vx + (a[0] - vx) * t, vx + (b[0] - vx) * t]; };
  const phOnFloor = (o, x, y, mg = .12) => { if (!o.pts || o.pts.length < 2 || y < PHHZ + .08) return false; const [l, r] = phFloorX(o, y), m = Math.abs(r - l) * mg; return x > Math.min(l, r) + m && x < Math.max(l, r) - m; };

  // ---- S129（12/23）：推回地板和側牆在照片裡的位置（phgeo.js），地墊平鋪、夜燈與扶手貼牆、夜間照亮走道 ----
  // 還沒載到或載不到時，沿用原本的平面貼圖（.phit 裡的圖），不影響操作
  let GEO = null, geoP = null; const phIC = {}, phI0 = {}; // phI0：原本的照片（牆腳線要從還沒擦過雜物的照片找）； phIC：已解碼的照片，重畫時不閃
  const phGeoLoad = () => geoP || (geoP = import('./phgeo.js?v=20261223s129').then(m => { GEO = m; phRe(); }).catch(() => { geoP = null; }));
  const phImgOf = (C, src) => { if (!src) return null; if (C.src === src) return C.im; if (C.wait !== src) { C.wait = src; phLoad(src).then(im => { Object.assign(C, { src, im, wait: null }); phRe(); }).catch(() => { C.wait = null; }); } return null; };
  const phImgNow = o => phImgOf(phIC, phSrc(o));
  const phSp = k => { const q = SPC(k); return { w: SIZEMM[k] / 10, h: q.h || 3, d: q.d || 3, y: q.y || 0 }; };
  const phG = o => {
    if (o.pts.length < 2 || !o.src) return null; if (!GEO) { phGeoLoad(); return null; } if (!phImgNow(o)) return null;
    const cw = o.cw || corridorCm() || 90, key = o.src + JSON.stringify(o.pts) + cw; if (o.geo && o.geo.key === key) return o.geo;
    const im = o.ed ? phImgOf(phI0, o.src) : phImgNow(o); if (!im) return null;
    const W = Math.min(1000, im.naturalWidth), H = Math.round(im.naturalHeight / im.naturalWidth * W), w = 200, h = Math.round(H / W * w), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); let vp = null, ye = null;
    try { const d = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h); for (let i = 0; i < w * h; i++) L[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; vp = GEO.findVP(L, w, h, o.pts[0], o.pts[1]); ye = GEO.findEnd(L, w, h, vp); } catch (e) { vp = ye = null; }
    const cam = GEO.camera(W, H, o.pts[0], o.pts[1], cw, vp); return (o.geo = Object.assign(cam, { key, vp: !!vp, end: ye ? GEO.floorAt(cam, W / 2, ye * H).z : 0 }));
  };
  const phAt = (g, it) => { const sp = phSp(it.k), p = GEO.place(g, it.k, it.pos[0], it.pos[1], sp); return { k: it.k, p, sp, b: GEO.box(GEO.outline(g, it.k, p, sp)) }; };
  // 剛加進來的商品放到建議位置；使用者拖過（auto 拿掉）就不再動
  const phAuto = (o, g) => { const L = phItems(o), c = {}; L.forEach(it => { const n = c[it.k] || 0; c[it.k] = n + 1; if (it.auto) { it.pos = GEO.suggest(g, it.k, phSp(it.k), n); delete it.auto; } }); };
  const phBox = (g, b) => ({ left: ((b.l + b.w / 2) / g.W * 100).toFixed(2) + '%', top: ((b.t + b.h / 2) / g.H * 100).toFixed(2) + '%', width: (b.w / g.W * 100).toFixed(2) + '%', height: (b.h / g.H * 100).toFixed(2) + '%' });
  const phDraw = (o, cv, g, x = {}) => { const im = phImgNow(o); if (im) GEO.draw(cv, im, g, phItems(o).map(it => phAt(g, it)), Object.assign({ night: o.night, blend: o.blend !== false, tone: o.tone || PHTONE0 }, x)); };
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => { if (v !== 'bbph') return; phGeoLoad(); const cv = el.querySelector('.phcv'), o = PH(), g = cv && phG(o); if (g) phDraw(o, cv, g); });

  // ---- 自動找雜物：照片縮到 120 px 寬，跟周圍平均色差很大的一塊、在地板上、大小像物品的，就標成「可能是雜物」 ----
  const phFind = async o => {
    const im = await phLoad(phSrc(o)), w = 120, h = Math.round(im.naturalHeight / im.naturalWidth * w), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
    // 每一列地板取中位數當「地板本來的顏色」，跟它差很多的像素就可能是東西（木紋深淺差異不算）
    const on = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const xs = []; for (let x = 0; x < w; x++) if (phOnFloor(o, (x + .5) / w, (y + .5) / h)) xs.push(x); if (xs.length < 6) continue;
      const med = [0, 1, 2].map(ch => { const v = []; for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) xs.forEach(x => v.push(d[(yy * w + x) * 4 + ch])); v.sort((m, n) => m - n); return v[v.length >> 1]; });
      xs.forEach(x => { const p = (y * w + x) * 4; let df = 0; for (let ch = 0; ch < 3; ch++) df += Math.abs(d[p + ch] - med[ch]); const hueOff = Math.abs((d[p] - d[p + 2]) - (med[0] - med[2])); if (df > 70 || (df > 50 && hueOff > 40)) on[y * w + x] = 1; });
    }
    const seen = new Uint8Array(w * h), out = [];
    for (let i = 0; i < w * h; i++) {
      if (!on[i] || seen[i]) continue; const q = [i]; seen[i] = 1; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
      while (q.length) { const j = q.pop(), x = j % w, y = (j / w) | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const k = yy * w + xx; if (on[k] && !seen[k]) { seen[k] = 1; q.push(k); } } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, px = []; for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) if (on[yy * w + xx] && seen[yy * w + xx]) px.push(xx, yy);
      if (n >= 8 && bw >= 2 && bh >= 2 && bw < w * .6 && bh < bw * 2.6 && y1 < h - 2) out.push({ x: (x0 + x1 + 1) / 2 / w, y: (y0 + y1 + 1) / 2 / h, rx: bw / 2 / w * 1.25 + .015, ry: bh / 2 / h * 1.25 + .01, on: true, n, px, bx: [x0, y0, x1, y1] });
    }
    // 重疊的合成一個，留最大的 6 個
    out.sort((a, b) => b.n - a.n); const M = [];
    for (const c2 of out) { const m = M.find(z => Math.abs(z.x - c2.x) < (z.rx + c2.rx) * .7 && Math.abs(z.y - c2.y) < (z.ry + c2.ry) * .7); if (m) { const l = Math.min(m.x - m.rx, c2.x - c2.rx), r = Math.max(m.x + m.rx, c2.x + c2.rx), t = Math.min(m.y - m.ry, c2.y - c2.ry), b = Math.max(m.y + m.ry, c2.y + c2.ry); Object.assign(m, { x: (l + r) / 2, y: (t + b) / 2, rx: (r - l) / 2, ry: (b - t) / 2, px: m.px.concat(c2.px) }); } else if (M.length < 6) M.push(c2); }
    return M.map(({ x, y, rx, ry, px }) => ({ x, y, rx, ry, on: true, px, gw: w, gh: h }));
  };
  const phHull = px => { const P = []; for (let i = 0; i < px.length; i += 2) P.push([px[i], px[i + 1]]); P.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o2, a, b) => (a[0] - o2[0]) * (b[1] - o2[1]) - (a[1] - o2[1]) * (b[0] - o2[0]); const lo = [], up = []; for (const q of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
  // ---- 擦掉：圈起來的地方從外圈往內一層一層補色，再借旁邊的木紋細節，看起來比較自然 ----
  const phErase = async o => {
    const c = await phCanvas(o), w = c.width, h = c.height, g = c.getContext('2d'), mk = document.createElement('canvas'); mk.width = w; mk.height = h;
    const mg = mk.getContext('2d'); mg.fillStyle = '#fff'; mg.strokeStyle = '#fff'; mg.lineWidth = Math.max(6, w * .012); mg.lineJoin = 'round';
    (o.cands || []).filter(z => z.on).forEach(z => {
      if (z.px && z.px.length) { const sx = w / z.gw, sy = h / z.gh, H2 = phHull(z.px); mg.lineWidth = Math.max(sx, sy) * 3.2; mg.beginPath(); H2.forEach(([x, y], i) => i ? mg.lineTo((x + .5) * sx, (y + .5) * sy) : mg.moveTo((x + .5) * sx, (y + .5) * sy)); mg.closePath(); mg.fill(); mg.stroke(); } // 自動找的：沿著找到的東西外框（凸包）外擴一點擦，不會擦到牆
      else { mg.beginPath(); mg.ellipse(z.x * w, z.y * h, z.rx * w, z.ry * h, 0, 0, Math.PI * 2); mg.fill(); }
    });
    (o.lasso || []).forEach(L => { if (L.length < 3) return; mg.beginPath(); L.forEach(([x, y], i) => i ? mg.lineTo(x * w, y * h) : mg.moveTo(x * w, y * h)); mg.closePath(); mg.fill(); mg.stroke(); });
    const md = mg.getImageData(0, 0, w, h).data, M = new Uint8Array(w * h); let X0 = w, X1 = 0, Y0 = h, Y1 = 0, cnt = 0;
    // 自動找的再加上紅圈裡、在地板範圍內的部分（顏色跟地板很像、沒被找到的那一面也一起擦）
    (o.cands || []).filter(z => z.on && z.px).forEach(z => { for (let y = Math.max(0, ((z.y - z.ry) * h) | 0); y < Math.min(h, (z.y + z.ry) * h); y++) for (let x = Math.max(0, ((z.x - z.rx) * w) | 0); x < Math.min(w, (z.x + z.rx) * w); x++) { const ex = (x / w - z.x) / z.rx, ey = (y / h - z.y) / z.ry; if (ex * ex + ey * ey <= .85 && phOnFloor(o, x / w, y / h, .05)) md[(y * w + x) * 4 + 3] = 255; } });
    for (let i = 0; i < w * h; i++) if (md[i * 4 + 3] > 20) { M[i] = 1; cnt++; const x = i % w, y = (i / w) | 0; X0 = Math.min(X0, x); X1 = Math.max(X1, x); Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y); }
    if (!cnt) return false;
    // S129：先順著走道方向補（牆腳線、木板縫會接起來）；沒有找到牆腳線的照片、或補不到的點，再用原本一層一層補的方法
    let G3 = phG(o); for (let t = 0; !G3 && t < 30; t++) { await new Promise(r => setTimeout(r, 50)); G3 = phG(o); } if (G3 && G3.vp) { const im3 = g.getImageData(0, 0, w, h), M3 = M.slice(); if (GEO.heal(im3.data, w, h, M3, G3) > cnt * .6) { g.putImageData(im3, 0, 0); phCommit(o, c); return true; } }
    const pad = 6; X0 = Math.max(0, X0 - pad); Y0 = Math.max(0, Y0 - pad); X1 = Math.min(w - 1, X1 + pad); Y1 = Math.min(h - 1, Y1 + pad);
    const bw = X1 - X0 + 1, bh = Y1 - Y0 + 1, img = g.getImageData(X0, Y0, bw, bh), D = img.data, orig = new Uint8ClampedArray(D), K = new Uint8Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) K[y * bw + x] = M[(y + Y0) * w + x + X0] ? 0 : 1;
    let left = cnt;
    for (let pass = 0; pass < 600 && left > 0; pass++) {
      const add = [];
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x; if (K[i]) continue; let r = 0, gg = 0, b = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if ((dx || dy) && xx >= 0 && yy >= 0 && xx < bw && yy < bh && K[yy * bw + xx]) { const p = (yy * bw + xx) * 4; r += D[p]; gg += D[p + 1]; b += D[p + 2]; n++; } } if (n >= 2 || (n && pass > 3)) add.push(i, r / n, gg / n, b / n); }
      if (!add.length) break;
      for (let j = 0; j < add.length; j += 4) { const p = add[j] * 4; D[p] = add[j + 1]; D[p + 1] = add[j + 2]; D[p + 2] = add[j + 3]; K[add[j]] = 1; left--; }
    }
    // 再用上下、左右最近沒被圈的顏色直線補，距離近的那個方向比重大，跟一層一層補的結果混合，紋理比較不會糊掉
    const KK = i => !M[((i / bw | 0) + Y0) * w + (i % bw) + X0];
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      if (KK(y * bw + x)) continue; let u = y, dn = y, l = x, r = x;
      while (u >= 0 && !KK(u * bw + x)) u--; while (dn < bh && !KK(dn * bw + x)) dn++; while (l >= 0 && !KK(y * bw + l)) l--; while (r < bw && !KK(y * bw + r)) r++;
      const p = (y * bw + x) * 4, acc = [0, 0, 0]; let ws = 0;
      if (u >= 0 && dn < bh) { const t2 = (y - u) / (dn - u), wv = 2 / (dn - u), pa = (u * bw + x) * 4, pb = (dn * bw + x) * 4; for (let ch = 0; ch < 3; ch++) acc[ch] += (orig[pa + ch] * (1 - t2) + orig[pb + ch] * t2) * wv; ws += wv; }
      if (l >= 0 && r < bw) { const t2 = (x - l) / (r - l), wh = 1 / (r - l), pa = (y * bw + l) * 4, pb = (y * bw + r) * 4; for (let ch = 0; ch < 3; ch++) acc[ch] += (orig[pa + ch] * (1 - t2) + orig[pb + ch] * t2) * wh; ws += wh; }
      if (ws) for (let ch = 0; ch < 3; ch++) D[p + ch] = D[p + ch] * .4 + acc[ch] / ws * .6;
    }
    // 補好的地方輕輕抹平兩次，接縫比較不明顯
    for (let it = 0; it < 2; it++) { const S2 = new Uint8ClampedArray(D); for (let y = 1; y < bh - 1; y++) for (let x = 1; x < bw - 1; x++) { if (!M[(y + Y0) * w + x + X0]) continue; const p = (y * bw + x) * 4; for (let ch = 0; ch < 3; ch++) { let m = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) m += S2[((y + dy) * bw + x + dx) * 4 + ch]; D[p + ch] = m / 9; } } }
    // 補好的地方加一點雜訊，不會像一塊平的色塊
    for (let i = 0; i < bw * bh; i++) { const x = i % bw, y = (i / bw) | 0; if (!M[(y + Y0) * w + x + X0]) continue; const nz = (Math.random() - .5) * 8; for (let ch = 0; ch < 3; ch++) D[i * 4 + ch] += nz; }
    g.putImageData(img, X0, Y0);
    phCommit(o, c); return true;
  };
  // ---- 換顏色：點一下地板或牆，找同色相連的範圍，保留明暗紋理換成新顏色 ----
  const phPaint = async (o, fx, fy, hex) => {
    const c = await phCanvas(o), W = c.width, H = c.height, g = c.getContext('2d'), sw = 300, sh = Math.round(H / W * sw), s = document.createElement('canvas'); s.width = sw; s.height = sh;
    const sg = s.getContext('2d'); sg.drawImage(c, 0, 0, sw, sh); const d = sg.getImageData(0, 0, sw, sh).data;
    const sx = Math.min(sw - 1, Math.max(0, Math.round(fx * sw))), sy = Math.min(sh - 1, Math.max(0, Math.round(fy * sh))), P = i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
    const ch = ([r, gg, b]) => [r - gg, gg - b, (r + gg + b) / 3], seed = ch(P(sy * sw + sx));
    const M = new Uint8Array(sw * sh), q = [sy * sw + sx]; M[q[0]] = 1; let n = 0;
    while (q.length) {
      const j = q.pop(), x = j % sw, y = (j / sw) | 0, cj = ch(P(j)); n++;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= sw || yy >= sh) continue; const k = yy * sw + xx; if (M[k]) continue; const ck = ch(P(k)); if (Math.abs(ck[0] - seed[0]) + Math.abs(ck[1] - seed[1]) < 22 && Math.abs(ck[2] - seed[2]) < 70 && Math.abs(ck[2] - cj[2]) < 12 && Math.abs(ck[0] - cj[0]) + Math.abs(ck[1] - cj[1]) < 9) { M[k] = 1; q.push(k); } }
    }
    if (n < sw * sh * .01) return false;
    const T = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), img = g.getImageData(0, 0, W, H), D = img.data;
    let lm = 0, ln = 0; for (let i = 0; i < sw * sh; i++) if (M[i]) { const p = P(i); lm += (p[0] + p[1] + p[2]) / 3; ln++; } lm /= ln || 1;
    for (let y = 0; y < H; y++) { const my = Math.min(sh - 1, (y / H * sh) | 0); for (let x = 0; x < W; x++) { if (!M[my * sw + Math.min(sw - 1, (x / W * sw) | 0)]) continue; const p = (y * W + x) * 4, L = (D[p] + D[p + 1] + D[p + 2]) / 3 / lm; for (let k = 0; k < 3; k++) D[p + k] = Math.max(0, Math.min(255, D[p + k] * .12 + T[k] * L * .88)); } }
    g.putImageData(img, 0, 0); phCommit(o, c); return true;
  };
  // ---- 跌倒風險：照揪夜安檢核 5 項估算（示意，不是醫療評估） ----
  const phRisk = (o, items) => {
    const has = k => items.some(x => x.k === k), clear = !(o.cands || []).some(z => z.on) || !!o.cleared;
    const R = [['走道沒有雜物', clear], ['晚上有照明', has('light') || has('strip')], ['門檻看得到', has('strip')], ['浴室門口止滑', has('mat')], ['起身有扶手', has('rail')]];
    const miss = R.filter(r => !r[1]).length; return { R, miss, lv: miss <= 1 ? '低' : miss <= 3 ? '中' : '高' };
  };
  // ---- 方案縮圖：照片＋商品畫成一張小圖（只留在這支手機） ----
  const phThumb = async o => {
    const G3 = phG(o); if (G3) { const a = document.createElement('canvas'), b = document.createElement('canvas'); phDraw(o, a, G3, { night: false }); b.width = 240; b.height = Math.round(G3.H / G3.W * 240); b.getContext('2d').drawImage(a, 0, 0, 240, b.height); return b.toDataURL('image/jpeg', .8); }
    const im = await phLoad(phSrc(o)), tw = 240, th = Math.round(im.naturalHeight / im.naturalWidth * tw), c = document.createElement('canvas'); c.width = tw; c.height = th;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0, tw, th); const k = tw / (o.W || 390);
    for (const it of phItems(o)) { const w = phW(o, it) * k, x = it.pos[0] * tw, y = it.pos[1] * th; if (it.k === 'strip') { g.fillStyle = '#f4efe2'; g.fillRect(x - w / 2, y - 1.5, w, 3); continue; } try { const p = await phLoad(phImg(it.k)), h = w * p.naturalHeight / p.naturalWidth; g.drawImage(p, x - w / 2, y - h / 2, w, h); } catch (e) {} }
    return c.toDataURL('image/jpeg', .8);
  };
  const phCount = o => { const cnt = {}; phItems(o).forEach(x => { cnt[x.k] = (cnt[x.k] || 0) + 1; }); return cnt; };
  const phTotal = cnt => Object.entries(cnt).reduce((a, [k, n]) => a + price(k) * n, 0);

  V.bbph = () => {
    const o = PH(), nm = NAME[o.sku] || '商品', cw = o.cw || corridorCm() || 90, src = phSrc(o);
    const img = src ? `<img src="${src}" alt="自家走道照片" data-ph="img">` : '';
    const pts = o.pts.map((p, i) => `<span class="phdot" style="left:${(p[0] * 100).toFixed(2)}%;top:${(p[1] * 100).toFixed(2)}%">${i + 1}</span>`).join('');
    const line = o.pts.length === 2 ? `<svg class="phln" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="${o.pts[0][0] * 100}" y1="${o.pts[0][1] * 100}" x2="${o.pts[1][0] * 100}" y2="${o.pts[1][1] * 100}" stroke="#D6003A" stroke-width=".6" stroke-dasharray="1.5 1.2" vector-effect="non-scaling-stroke"/></svg>` : '';
    const busy = o.busy ? `<div class="phbusy"><i></i>${esc(o.busy)}</div>` : '';
    const undo = (o.hist && o.hist.length) ? `<button type="button" class="phdel" data-ph="undo">復原上一步</button>` : '';
    let stage = '', body = '';
    if (o.step === 1) {
      stage = `<div class="phempty"><b>拍一張走道照片</b><span>站在房門口，對著浴室方向拍，地板兩邊的牆腳都要拍進去</span></div>`;
      body = `${stepDots(0)}<label class="bbbtn bbfull phpick">拍照或從相簿選<input type="file" accept="image/*" capture="environment" data-ph="file" hidden></label><button type="button" class="bbbtn g bbfull" data-ph="demo">用示範照片</button><p class="phnote">照片只留在這支手機，不會上傳</p>`;
    } else if (o.step === 2) {
      stage = `<div class="phimg" data-ph="tap">${img}${line}${pts}${o.pts.length === 2 ? `<span class="phpill" style="left:${((o.pts[0][0] + o.pts[1][0]) * 50).toFixed(1)}%;top:${((o.pts[0][1] + o.pts[1][1]) * 50 + 3).toFixed(1)}%">走道寬 ${cw} 公分${corridorCm() ? '（AR 量過）' : ''}</span>` : ''}</div>`;
      body = `${stepDots(1)}<b class="pht">點走道兩邊的牆腳</b><p class="phd">${corridorCm() ? '用 AR 量過的走道寬定比例' : '還沒用 AR 量走道，先用 90 公分；量過之後會更準'}，${esc(nm)}就會照實際大小出現</p>
        <div class="bbtwo"><button type="button" class="bbbtn g" data-ph="redo">${o.pts.length ? '重點' : '重拍'}</button><button type="button" class="bbbtn" data-ph="next" ${o.pts.length === 2 ? '' : 'disabled style="opacity:.5"'}>下一步</button></div>`;
    } else if (o.step === 3) {
      // 清雜物：自動找的用紅色虛線圈（點一下取消），手指再補圈，按「擦掉」
      const C = o.cands || [], L = o.lasso || [];
      const ov = `<svg class="phln phcl" viewBox="0 0 100 100" preserveAspectRatio="none">${C.map((z, i) => `<ellipse data-ph="cand" data-i="${i}" cx="${z.x * 100}" cy="${z.y * 100}" rx="${z.rx * 100}" ry="${z.ry * 100}" fill="${z.on ? 'rgba(214,0,58,.16)' : 'rgba(255,255,255,.05)'}" stroke="${z.on ? '#D6003A' : '#fff'}" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`).join('')}${L.map(P => `<polygon points="${P.map(p => p[0] * 100 + ',' + p[1] * 100).join(' ')}" fill="rgba(47,111,176,.18)" stroke="#2F6FB0" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}${o.draw && o.draw.length > 1 ? `<polyline points="${o.draw.map(p => p[0] * 100 + ',' + p[1] * 100).join(' ')}" fill="none" stroke="#2F6FB0" stroke-width="3" vector-effect="non-scaling-stroke"/>` : ''}</svg>`;
      stage = `<div class="phimg" data-ph="clr">${img}${ov}${busy}</div>`;
      const on = C.filter(z => z.on).length + L.length;
      body = `${stepDots(2)}<b class="pht">${o.found == null ? '正在找地上的雜物…' : o.erased && !C.length ? `已擦掉 ${o.erased} 處，看看還有沒有漏掉的` : C.length ? `找到 ${C.length} 個可能是雜物的地方` : '沒找到明顯的雜物'}</b><p class="phd">紅圈點一下可以取消；漏掉的用手指在照片上圈起來（藍色）。雜物在手機上擦掉，不會上傳</p>
        <div class="phrow"><span class="c-mu" style="font-size:14px">要擦掉 ${on} 處</span><span>${L.length ? `<button type="button" class="phdel" data-ph="clrlasso">清掉手圈</button>` : ''}${undo}</span></div>
        <button type="button" class="bbbtn bbfull" data-ph="erase" ${on && !o.busy ? '' : 'disabled style="opacity:.5"'}>擦掉圈起來的地方</button>
        <div class="bbtwo"><button type="button" class="bbbtn g" data-ph="refind">重新找</button><button type="button" class="bbbtn" data-ph="s3next">下一步：擺商品</button></div>`;
    } else {
      // 4 擺商品／5 換顏色／6 決定：同一張照片舞台
      const L = phItems(o), sel = L[o.sel] || L[0], tone = o.tone || PHTONE0, blend = o.blend !== false, G3 = phG(o); if (G3) phAuto(o, G3);
      const items = L.map((it, i) => {
        const w = phW(o, it), floor = PHFLOOR.includes(it.k), lit = o.night && PHLIT.includes(it.k);
        const br = !blend ? 1 : o.night ? (lit ? 1 : .5) : tone.br, src2 = phImg(it.k);
        const flt = blend ? `brightness(${br.toFixed(2)}) saturate(${(o.night && !lit ? .7 : .92).toFixed(2)})${floor ? ` drop-shadow(0 ${(w * .015 + 1).toFixed(0)}px ${(w * .02 + 1).toFixed(0)}px rgba(0,0,0,${o.night ? .55 : .4}))` : ` drop-shadow(${(w * .05 + 2).toFixed(0)}px ${(w * .07 + 3).toFixed(0)}px ${(w * .06 + 3).toFixed(0)}px rgba(0,0,0,${o.night ? .5 : .32}))`}` : 'drop-shadow(0 0 3px #fff)';
        const tint = blend && !lit ? `<i class="phtint" style="-webkit-mask-image:url('${src2}');mask-image:url('${src2}');background:${o.night ? '#1b2650' : tone.rgb};opacity:${o.night ? .35 : .2}"></i>` : '';
        const glow = lit ? `<i class="phglow" style="left:${it.pos[0] * 100}%;top:${it.pos[1] * 100}%;width:${(w * 3.2 + 60).toFixed(0)}px;height:${(w * 3.2 + 60).toFixed(0)}px"></i>` : '';
        // 門檻燈條是剪成門寬的軟燈帶：畫成貼著門檻的一條光帶，不用盒裝照片（商品資料補齊示意 ②）
        const look = it.k === 'strip' ? `<i class="phband${lit ? ' lt' : ''}" style="height:${Math.max(3, w * .03).toFixed(1)}px"></i>` : `<img src="${src2}" alt="" style="filter:${flt}">${tint}`;
        return `${glow}<div class="phit${i === o.sel && o.step === 4 ? ' on' : ''}" data-ph="item" data-i="${i}" role="img" aria-label="${esc(NAME[it.k] || '商品')}" style="${G3 ? Object.entries(phBox(G3, phAt(G3, it).b)).map(x => x.join(':')).join(';') : `left:${it.pos[0] * 100}%;top:${it.pos[1] * 100}%;width:${w.toFixed(1)}px`};z-index:${10 + Math.round(it.pos[1] * 100)}">${look}</div>`;
      }).join('');
      const sw = sel ? phW(o, sel) : 0;
      const sb = sel && G3 ? phAt(G3, sel).b : null, sx = sb ? Math.min(.8, Math.max(.2, (sb.l + sb.w / 2) / G3.W)) : 0;
      const pill = sel && o.step === 4 ? `<span class="phpill" style="${sb ? `left:${(sx * 100).toFixed(1)}%;top:calc(${((sb.t + sb.h) / G3.H * 100).toFixed(1)}% + 12px)` : `left:${sel.pos[0] * 100}%;top:calc(${sel.pos[1] * 100}% + ${(sw / 2 + 14).toFixed(0)}px)`};z-index:200">實際 ${SIZE[sel.k].replace(/^[^ ]+ /, '')}</span>` : '';
      const paid = o.paid ? `<div class="phpaid" aria-live="polite"><i class="scan"></i>${(o.cands || []).slice(0, 3).map(z => `<i class="hz" style="left:${(z.x - z.rx) * 100}%;top:${(z.y - z.ry) * 100}%;width:${z.rx * 200}%;height:${z.ry * 200}%"></i>`).join('')}<span class="pt1">AI 找危險點</span><span class="pt2">認材質逼真重畫</span><span class="pt3">晚上光線逼真模擬</span><b class="ptag">付費版示意動畫｜企業出錢、每戶限量</b></div>` : '';
      stage = `<div class="phimg ${o.night ? 'nt' : ''}${G3 ? ' cv' : ''}${o.bef ? ' bef' : ''}${o.paid ? ' pd' : ''}" data-ph="${o.step === 5 ? 'paint' : 'stage'}">${o.bef && o.src ? `<img class="phorig" src="${o.src}" alt="">` : ''}${img}${G3 ? '<canvas class="phcv" aria-hidden="true"></canvas>' : ''}${items}${pill}${busy}${paid}
        <span class="bbseg phseg"><button type="button" data-ph="day" aria-pressed="${!o.night}">白天</button><button type="button" data-ph="night" aria-pressed="${o.night}">夜間</button></span>
        <span class="bbseg phba"><button type="button" data-ph="bef" aria-pressed="${!!o.bef}">改善前</button><button type="button" data-ph="aft" aria-pressed="${!o.bef}">改善後</button></span></div>`;
      if (o.step === 4) {
        const tray = PHSKU.map(k => { const n = L.filter(x => x.k === k).length; return `<button type="button" class="phadd" data-ph="add" data-k="${k}" ${L.length >= PHMAX ? 'disabled' : ''} aria-label="加一個${esc(SHORT[k])}"><img src="${phImg(k)}" alt=""><span>${esc(SHORT[k])}</span>${n ? `<em>${n}</em>` : ''}</button>`; }).join('');
        body = `${stepDots(3)}<b class="pht">${L.length > 1 ? `擺了 ${L.length} 件，按住可以移動` : `按住${esc(nm)}可以移動`}</b><p class="phd">已放在建議位置，可以自己拖：地墊、燈條在地板，夜燈、扶手貼牆。床邊呼叫鈴尺寸還在查，先不放</p>
          <div class="phtray" role="group" aria-label="再加一件">${tray}</div>
          <div class="phrow"><label class="phsw"><input type="checkbox" data-ph="blend" ${blend ? 'checked' : ''}> 跟照片調色、加影子</label>${sel && L.length > 1 ? `<button type="button" class="phdel" data-ph="del">拿掉${esc(SHORT[sel.k])}</button>` : ''}</div>
          <div class="bbtwo"><button type="button" class="bbbtn g" data-ph="back3">上一步</button><button type="button" class="bbbtn" data-ph="s4next">下一步：換顏色</button></div>`;
      } else if (o.step === 5) {
        const pc = o.pal || PHPAL[0][1];
        body = `${stepDots(4)}<b class="pht">選顏色，再點照片裡的地板或牆</b><p class="phd">會找同色相連的範圍換色，保留原本的明暗與紋理；不想換可以直接下一步</p>
          <div class="phpal" role="group" aria-label="顏色">${PHPAL.map(([n, c]) => `<button type="button" data-ph="pal" data-c="${c}" aria-pressed="${pc === c}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
          <div class="phrow"><span class="c-mu" style="font-size:14px">${o.painted ? `已換 ${o.painted} 處` : '還沒換顏色'}</span>${undo}</div>
          <div class="bbtwo"><button type="button" class="bbbtn g" data-ph="back4">上一步</button><button type="button" class="bbbtn" data-ph="decide">下一步：決定</button></div>`;
      } else {
        // 6 決定：清單、合計、跌倒風險、存方案比較、分享、請店員報價、付費版示意
        const cnt = phCount(o), rows = Object.entries(cnt), tot = phTotal(cnt), rk = phRisk(o, L), rk0 = phRisk({ cands: o.cands0 || o.cands }, []);
        const PL = S.bbphPlans || [];
        body = `${stepDots(5)}<b class="pht">決定要擺哪些</b><p class="phd">照片裡擺的 ${L.length} 件，照實際尺寸算；上面可以切換白天、夜間和改善前後</p>
          <div class="phdec">${rows.map(([k, n]) => `<div class="phdr"><img src="${phImg(k)}" alt=""><span><b>${esc(FULL[k] || NAME[k])}</b><small>${esc(SPC(k).size || SIZE[k])}｜${esc(SPC(k).how || '')}</small></span><em>× ${n}</em><b class="pr">$${(price(k) * n).toLocaleString()}</b></div>`).join('')}
          <div class="phdt"><span>合計（商品價，安裝另計）</span><b>$${tot.toLocaleString()}</b></div></div>
          <div class="phrisk"><div class="rh"><b>跌倒風險</b><span class="lv l${rk0.lv}">改善前　${rk0.lv}</span><span class="lv l${rk.lv}">改善後　${rk.lv}</span></div>${rk.R.map(([n, ok]) => `<span class="ck ${ok ? 'ok' : ''}">${ok ? '✓' : '○'} ${n}</span>`).join('')}<small>照揪夜安檢核 5 項估算，示意，不是醫療評估</small></div>
          <button type="button" class="bbbtn bbfull" data-ph="cart">全部加入購物車</button>
          <div class="bbtwo"><button type="button" class="bbbtn g" data-ph="store">請門市店員報價</button><button type="button" class="bbbtn g" data-ph="line">用 LINE 傳給家人</button></div>
          <div class="phplan"><div class="phrow"><b>方案比較</b><button type="button" class="phdel" data-ph="save" ${PL.length >= 3 ? 'disabled' : ''}>${PL.length >= 3 ? '最多存 3 個' : `存成方案 ${'ABC'[PL.length]}`}</button></div>
          ${PL.length ? `<div class="phpl">${PL.map((p, i) => `<div class="pc"><img src="${p.thumb}" alt="方案 ${'ABC'[i]}"><b>方案 ${'ABC'[i]}</b><small>${p.n} 件｜$${p.tot.toLocaleString()}｜風險${p.lv}</small><button type="button" class="phdel" data-ph="useplan" data-i="${i}">用這個</button></div>`).join('')}</div>` : '<p class="c-mu" style="font-size:13.5px;margin:4px 0">換個擺法再存一次，最多 3 個並排比較；只存在這支手機</p>'}</div>
          <div class="phpro"><b>付費版（企業出錢、每戶限量）</b><span>AI 自己找危險點（連電線、地墊）、認材質逼真重畫、晚上光線逼真模擬、浴室廚房多房間、高解析版附尺寸給師傅</span><button type="button" class="phdel" data-ph="paid">${o.paid ? '關掉示意動畫' : '看示意動畫'}</button></div>
          <div class="bbtwo"><button type="button" class="bbbtn g" data-ph="back5">回去再調</button><button type="button" class="bbbtn g" data-ph="done">完成</button></div>`;
      }
    }
    return `${J.hdr('放進自家照片｜' + esc(nm))}<div class="scroll bbph">${stage}<div class="phsh">${body}</div></div>`;
  };
  const phFree = () => { const o = S.bbph; if (o && o.src && o.src.startsWith('blob:')) URL.revokeObjectURL(o.src); };
  const phStart3 = o => { o.step = 3; o.found = null; o.cands = []; o.lasso = []; render(); phFind(o).then(C => { o.cands = C; o.cands0 = C.map(z => Object.assign({}, z)); o.found = C.length; phRe(); }).catch(() => { o.found = 0; phRe(); }); };
  const phJob = (o, label, fn) => { if (o.busy) return; o.busy = label; render(); setTimeout(() => fn().catch(() => false).then(r => { o.busy = null; if (r === false && J.toast) J.toast(label.includes('換') ? '這裡找不到可以換色的範圍，點大一點的地板或牆' : '沒有要擦的地方'); render(); }), 30); };
  const phNew = (o, src) => { phFree(); o.src = src; o.ed = null; o.hist = []; o.step = 2; o.pts = []; o.tone = null; o.items = null; o.cands = null; o.cands0 = null; o.lasso = []; o.painted = 0; o.cleared = false; o.erased = 0; phTone(o, src); render(); };
  document.addEventListener('change', e => { if (!e.target.matches || !e.target.matches('[data-ph="file"]')) return; const f = e.target.files && e.target.files[0]; if (!f) return; phNew(PH(), URL.createObjectURL(f)); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-ph]'); if (!t || !document.querySelector('.bbph')) return; const o = PH(), a = t.dataset.ph;
    if (a === 'demo') phNew(o, 'ar/ar_clutter.jpg');
    else if (a === 'tap' || (a === 'img' && o.step === 2)) { if (o.pts.length >= 2) return; const r = t.closest('.phimg').getBoundingClientRect(); o.pts.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); o.W = r.width; o.H = r.height; render(); }
    else if (a === 'redo') { if (o.pts.length) o.pts = []; else { phFree(); o.src = null; o.step = 1; } render(); }
    else if (a === 'next' && o.pts.length === 2) { const cw = o.cw || corridorCm() || 90, d = Math.hypot((o.pts[1][0] - o.pts[0][0]) * o.W, (o.pts[1][1] - o.pts[0][1]) * o.H); o.k = d / cw; o.y0 = (o.pts[0][1] + o.pts[1][1]) / 2; o.items = [{ k: o.sku, pos: [(o.pts[0][0] + o.pts[1][0]) / 2, o.y0], auto: true }]; o.sel = 0; phStart3(o); }
    else if (a === 'clrlasso') { o.lasso = []; render(); }
    else if (a === 'refind') { phStart3(o); }
    else if (a === 'erase') phJob(o, '擦掉中…', async () => { const r = await phErase(o); if (r) { o.erased = (o.erased || 0) + (o.cands || []).filter(z => z.on).length + (o.lasso || []).length; o.cands = (o.cands || []).filter(z => !z.on); o.lasso = []; o.cleared = !o.cands.length; } return r; });
    else if (a === 'undo') { if (o.hist && o.hist.length) { o.ed = o.hist.pop(); if (o.step === 5 && o.painted) o.painted--; render(); } }
    else if (a === 's3next') { o.step = 4; render(); }
    else if (a === 'back3') { o.step = 3; render(); }
    else if (a === 's4next') { o.step = 5; o.bef = false; render(); }
    else if (a === 'back4') { o.step = 4; render(); }
    else if (a === 'pal') { o.pal = t.dataset.c; render(); }
    else if ((a === 'paint' || a === 'img') && o.step === 5) { const r = t.closest('.phimg').getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; phJob(o, '換顏色中…', async () => { const ok = await phPaint(o, fx, fy, o.pal || PHPAL[0][1]); if (ok) o.painted = (o.painted || 0) + 1; return ok; }); }
    else if (a === 'day' || a === 'night') { o.night = a === 'night'; render(); }
    else if (a === 'add') { const L = phItems(o); if (L.length >= PHMAX) return; const n = L.length, y = Math.min(.92, (o.y0 || .76) + (n % 3) * .05); L.push({ k: t.dataset.k, pos: [Math.min(.85, Math.max(.15, .3 + (n * .17) % .55)), y], auto: true }); o.sel = L.length - 1; render(); }
    else if (a === 'del') { const L = phItems(o); if (L.length > 1) { L.splice(o.sel || 0, 1); o.sel = Math.max(0, (o.sel || 0) - 1); render(); } }
    else if (a === 'decide') { o.step = 6; o.bef = false; render(); }
    else if (a === 'back5') { o.step = 5; o.paid = false; render(); }
    else if (a === 'bef' || a === 'aft') { o.bef = a === 'bef'; render(); }
    else if (a === 'paid') { o.paid = !o.paid; render(); }
    else if (a === 'cart') { const C = window.JJJCART; if (C && C.put) { C.put(Object.entries(phCount(o)).map(([sku, qty]) => ({ sku, qty }))); if (J.toast) J.toast('已加入購物車'); t.textContent = '✓ 已加入購物車'; t.disabled = true; } else if (J.toast) J.toast('購物車還沒準備好'); }
    else if (a === 'save') { const PL = S.bbphPlans || (S.bbphPlans = []); if (PL.length >= 3) return; const cnt = phCount(o), rk = phRisk(o, phItems(o)); phThumb(o).then(th => { PL.push({ thumb: th, items: phItems(o).map(x => ({ k: x.k, pos: x.pos.slice() })), ed: o.ed, n: phItems(o).length, tot: phTotal(cnt), lv: rk.lv }); render(); }); }
    else if (a === 'useplan') { const p = (S.bbphPlans || [])[+t.dataset.i]; if (p) { o.items = p.items.map(x => ({ k: x.k, pos: x.pos.slice() })); o.ed = p.ed; o.sel = 0; render(); } }
    else if (a === 'line') { const cnt = phCount(o), rk = phRisk(o, phItems(o)), txt = `我在揪居家用爸媽家走道照片擺了：${Object.entries(cnt).map(([k, n]) => `${SHORT[k]}×${n}`).join('、')}，合計 $${phTotal(cnt).toLocaleString()}，跌倒風險改善後${rk.lv}。一起看看要不要這樣改？`; window.open('https://line.me/R/share?text=' + encodeURIComponent(txt), '_blank', 'noopener'); }
    else if (a === 'store') { phFree(); S.bbph = null; S.stack.pop(); render(); if (J.go) J.go('optC'); }
    else if (a === 'again') { phFree(); o.src = null; o.ed = null; o.pts = []; o.items = null; o.sel = 0; o.step = 1; render(); }
    else if (a === 'done') { phFree(); S.bbph = null; S.stack.pop(); render(); }
  });
  document.addEventListener('change', e => { if (!e.target.matches || !e.target.matches('[data-ph="blend"]')) return; PH().blend = e.target.checked; render(); });
  // 拖商品（第 4 步）、手指圈雜物（第 3 步）；在紅圈上點一下沒拖動，就是取消或恢復那一圈
  let phDrag = null;
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest || !document.querySelector('.bbph')) return; const o = PH();
    if (o.step === 3) { const st = e.target.closest('[data-ph="clr"]'); if (!st || o.busy) return; e.preventDefault(); const r = st.getBoundingClientRect(), cd = e.target.closest('[data-ph="cand"]'); o.draw = [[(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]]; phDrag = { r, lasso: true, cand: cd ? +cd.dataset.i : -1 }; return; }
    if (o.step !== 4) return; const it = e.target.closest('[data-ph="item"]'); if (!it) return; e.preventDefault(); o.sel = +it.dataset.i || 0; phDrag = { r: it.closest('.phimg').getBoundingClientRect(), i: o.sel, el: it }; document.querySelectorAll('.phit.on').forEach(x => x.classList.remove('on')); it.classList.add('on');
  });
  document.addEventListener('pointermove', e => {
    if (!phDrag) return; const o = PH(), r = phDrag.r, fx = Math.min(.99, Math.max(.01, (e.clientX - r.left) / r.width)), fy = Math.min(.99, Math.max(.01, (e.clientY - r.top) / r.height));
    if (phDrag.lasso) { const L = o.draw, p = L[L.length - 1]; if (Math.hypot((fx - p[0]) * r.width, (fy - p[1]) * r.height) > 4) { L.push([fx, fy]); const pl = document.querySelector('.phcl'); if (pl) { let q = pl.querySelector('polyline.dr'); if (!q) { q = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); q.setAttribute('class', 'dr'); q.setAttribute('fill', 'none'); q.setAttribute('stroke', '#2F6FB0'); q.setAttribute('stroke-width', '3'); q.setAttribute('vector-effect', 'non-scaling-stroke'); pl.appendChild(q); } q.setAttribute('points', L.map(p2 => p2[0] * 100 + ',' + p2[1] * 100).join(' ')); } } return; }
    const it = phItems(o)[phDrag.i]; if (!it) return; it.pos = [fx, fy]; delete it.auto;
    const g = phG(o), cv = g && document.querySelector('.phcv'); // S129：跟著地板、牆面移動，同一格畫面只重畫一次
    if (cv) { Object.assign(phDrag.el.style, phBox(g, phAt(g, it).b), { zIndex: 10 + Math.round(fy * 100) }); const pl = document.querySelector('.phpill'); if (pl) pl.style.visibility = 'hidden'; if (!phDrag.raf) { const D = phDrag; D.raf = requestAnimationFrame(() => { D.raf = 0; if (cv.isConnected) phDraw(o, cv, g, { fast: true }); }); } return; }
    Object.assign(phDrag.el.style, { left: fx * 100 + '%', top: fy * 100 + '%', width: phW(o, it).toFixed(1) + 'px', zIndex: 10 + Math.round(fy * 100) });
  });
  document.addEventListener('pointerup', () => { if (!phDrag) return; const o = PH(); if (phDrag.lasso) { const L = o.draw || []; if (L.length >= 6) (o.lasso || (o.lasso = [])).push(L); else if (phDrag.cand >= 0) { const z = (o.cands || [])[phDrag.cand]; if (z) z.on = !z.on; } o.draw = null; } phDrag = null; render(); });

  // 12/06 量測尺寸（手動輸入）改用這個家的公版效果圖，標出 A 走道寬、B 浴室門檻、C 床邊到浴室門口
  // 12/06 S18（使用者「用平面圖」）：量測尺寸用這個家的公版 2D 平面圖（home/tpl/A_2d.png、C_2d.png），只截臥室到浴室這一段
  const PLAN2D = { A: { img: 'home/tpl/A_2d.png', o: [60, 60], s: 100.4 }, C: { img: 'home/tpl/C_2d.png', o: [62, 87], s: 82.2 } };
  function measParts(o = {}) {
    const h = o.home || 'parents', tpl = h === 'mine' ? 'C' : 'A', t = T[tpl], G = PLAN2D[tpl];
    const px = (x, z) => [G.o[0] + x * G.s, G.o[1] + z * G.s].map(a => +a.toFixed(1));
    const sill = t.sill[t.sill.length - 1], di = t.path.findIndex(q => Math.hypot(q[0] - sill[0], q[1] - sill[1]) < .2), cp = t.path.slice(0, di < 0 ? t.path.length : di + 1);
    const hall = t.rooms['走道'] || [0, sill[1], 9, sill[1] + 1.1], ax = (sill[0] + t.path[0][0]) / 2;
    const box = [t.rooms['臥室'], t.rooms['浴室'], [t.path[0][0], hall[1], sill[0], hall[3]]].filter(Boolean);
    const X0 = Math.min(...box.map(b => b[0])) - .25, Z0 = Math.min(...box.map(b => b[1])) - .25, X1 = Math.max(...box.map(b => b[2])) + .25, Z1 = Math.max(...box.map(b => b[3])) + .25;
    const [vx0, vy0] = px(X0, Z0), [vx1, vy1] = px(X1, Z1), k = (vx1 - vx0) / 1000, R = '#D6003A';
    const tag = (L, [x, y]) => `<g transform="translate(${x},${y})"><circle r="${34 * k}" fill="${R}" stroke="#fff" stroke-width="${5 * k}"/><text y="${12 * k}" font-size="${36 * k}" font-weight="700" fill="#fff" text-anchor="middle">${L}</text></g>`;
    const ln = (a, b, w, c = R, extra = '') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
    const a0 = px(ax, hall[1] + .07), a1 = px(ax, hall[3] - .07);
    const cpts = cp.map(([x, z]) => px(x, z).join(',')).join(' ');
    const b0 = px(sill[0] - .38, sill[1]), b1 = px(sill[0] + .38, sill[1]);
    const svg = `<image href="${G.img}" x="0" y="0" width="1024" height="1024"/>
      <polyline points="${cpts}" fill="none" stroke="${R}" stroke-width="${8 * k}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${18 * k} ${12 * k}"/>
      ${ln(a0, a1, 7 * k)}${ln(px(ax - .16, hall[1] + .07), px(ax + .16, hall[1] + .07), 7 * k)}${ln(px(ax - .16, hall[3] - .07), px(ax + .16, hall[3] - .07), 7 * k)}
      ${ln(b0, b1, 22 * k, '#fff')}${ln(b0, b1, 14 * k)}
      ${tag('A', px(ax - .45, (hall[1] + hall[3]) / 2))}${tag('B', px(sill[0] + .62, sill[1] - .42))}${tag('C', px((cp[0][0] + cp[1][0]) / 2 + .5, (cp[0][1] + cp[1][1]) / 2))}`;
    // B 門檻高度：平面圖看不到高度，補一張小側面圖
    const side = `<svg viewBox="0 0 320 96" role="img" aria-label="B 浴室門檻高度：從走道地面量到門檻最高處"><rect x="0" y="0" width="320" height="96" rx="10" fill="#F7F5F3"/>
      <line x1="20" y1="70" x2="300" y2="70" stroke="#8A847F" stroke-width="3"/><rect x="150" y="52" width="30" height="18" fill="#C9C3BE"/>
      <text x="62" y="88" font-size="13" fill="#6B6661" text-anchor="middle">走道</text><text x="250" y="88" font-size="13" fill="#6B6661" text-anchor="middle">浴室</text>
      <line x1="140" y1="52" x2="140" y2="70" stroke="${R}" stroke-width="3"/><line x1="133" y1="52" x2="165" y2="52" stroke="${R}" stroke-width="2" stroke-dasharray="3 2"/><line x1="133" y1="70" x2="147" y2="70" stroke="${R}" stroke-width="3"/>
      <g transform="translate(116,61)"><circle r="13" fill="${R}"/><text y="5" font-size="14" font-weight="700" fill="#fff" text-anchor="middle">B</text></g>
      <text x="20" y="26" font-size="14" font-weight="700" fill="#2B2B29">門檻高度：從走道地面量到門檻最高處</text></svg>`;
    return { vb: `${vx0.toFixed(0)} ${vy0.toFixed(0)} ${(vx1 - vx0).toFixed(0)} ${(vy1 - vy0).toFixed(0)}`, svg, side, tpl };
  }
  // 乙：可切換成立體圖（公版效果圖，只放大臥室到浴室）
  function meas3D(o = {}) {
    const h = o.home || 'parents', tpl = h === 'mine' ? 'C' : 'A', t = T[tpl], v = VW[t.order[0]];
    const kc = CURK; FORCE = { home: h, tpl, v: 0, night: false, pins: [], sel: null, zoom: 1, tx: 0, ty: 0, walk: null, cmp: false };
    try {
      const sill = t.sill[t.sill.length - 1], di = t.path.findIndex(q => Math.hypot(q[0] - sill[0], q[1] - sill[1]) < .2), cp = t.path.slice(0, di < 0 ? t.path.length : di + 1);
      const hall = t.rooms['走道'] || [0, sill[1], 9, sill[1] + 1.1], ax = (sill[0] + t.path[0][0]) / 2;
      // 只取臥室到浴室這一段，放大看清楚
      const box = [t.rooms['臥室'], t.rooms['浴室'], [t.path[0][0], hall[1], sill[0], hall[3]]].filter(Boolean);
      const cs = box.flatMap(([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].flatMap(([x, z]) => [P(v, x, z, 0), P(v, x, z, 2.5)]));
      let X0 = Math.min(...cs.map(q => q[0])), X1 = Math.max(...cs.map(q => q[0])), Y0 = Math.min(...cs.map(q => q[1])), Y1 = Math.max(...cs.map(q => q[1]));
      const pd = (X1 - X0) * .06; X0 = Math.max(0, X0 - pd); Y0 = Math.max(0, Y0 - pd); X1 = Math.min(v.w, X1 + pd); Y1 = Math.min(v.h, Y1 + pd);
      const k = (X1 - X0) / 1000, R = '#D6003A';
      const pt = (x, z, y = .05) => P(v, x, z, y).map(a => a.toFixed(1));
      const tag = (L, [x, y]) => `<g transform="translate(${x},${y})"><circle r="${30 * k}" fill="${R}" stroke="#fff" stroke-width="${5 * k}"/><text y="${11 * k}" font-size="${32 * k}" font-weight="700" fill="#fff" text-anchor="middle">${L}</text></g>`;
      const a0 = pt(ax, hall[1]), a1 = pt(ax, hall[3]);
      const tick = (x, z) => { const q = pt(x - .15, z), r = pt(x + .15, z); return `<line x1="${q[0]}" y1="${q[1]}" x2="${r[0]}" y2="${r[1]}" stroke="${R}" stroke-width="${7 * k}" stroke-linecap="round"/>`; };
      const cpts = cp.map(([x, z]) => pt(x, z).join(',')).join(' '), mid = cp[Math.max(1, Math.floor(cp.length / 2) - 1)];
      const b0 = pt(sill[0] - .35, sill[1]), b1 = pt(sill[0] + .35, sill[1]);
      const svg = `<image href="${B}${v.img}" x="0" y="0" width="${v.w}" height="${v.h}"/>
        <polyline points="${cpts}" fill="none" stroke="#fff" stroke-width="${14 * k}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${cpts}" fill="none" stroke="${R}" stroke-width="${7 * k}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${16 * k} ${11 * k}"/>
        <line x1="${a0[0]}" y1="${a0[1]}" x2="${a1[0]}" y2="${a1[1]}" stroke="#fff" stroke-width="${14 * k}"/><line x1="${a0[0]}" y1="${a0[1]}" x2="${a1[0]}" y2="${a1[1]}" stroke="${R}" stroke-width="${7 * k}"/>${tick(ax, hall[1])}${tick(ax, hall[3])}
        <line x1="${b0[0]}" y1="${b0[1]}" x2="${b1[0]}" y2="${b1[1]}" stroke="#fff" stroke-width="${20 * k}" stroke-linecap="round"/><line x1="${b0[0]}" y1="${b0[1]}" x2="${b1[0]}" y2="${b1[1]}" stroke="${R}" stroke-width="${12 * k}" stroke-linecap="round"/>
        ${tag('A', pt(ax + .1, hall[3] + .5, .05))}${tag('B', pt(sill[0] + .5, sill[1] - .55, .05))}${tag('C', pt((cp[0][0] + cp[1][0]) / 2 + .55, (cp[0][1] + cp[1][1]) / 2, .05))}`;
      return { vb: `${X0.toFixed(0)} ${Y0.toFixed(0)} ${(X1 - X0).toFixed(0)} ${(Y1 - Y0).toFixed(0)}`, svg, tpl };
    } finally { FORCE = null; CURK = kc; }
  }
  J.BB = { T, VW, XO, state: () => S.bb, cmpParts, cmpCtl, cvOf, pinsOf, measParts, meas3D };

  if (!document.getElementById('bb15Css')) {
    const st = document.createElement('style'); st.id = 'bb15Css'; st.textContent = `
.bbsc{background:#F4F2EF}.bb15{position:relative;min-height:640px;padding-bottom:8px;color:#2B2A2E}
.bbbar{display:flex;justify-content:space-between;align-items:center;padding:8px 12px 6px}.bbsum{font-size:14px;color:#6B6870}.bbsum b{color:#2B2A2E}.bbsum i{font-style:normal}
.bbseg{display:inline-flex;border:1px solid #E2DCD4;border-radius:10px;overflow:hidden;background:#fff}.bbseg button{font:inherit;font-size:15px;border:0;background:#fff;padding:0 14px;cursor:pointer;min-height:44px;white-space:nowrap;color:#2B2A2E}.bbseg button[aria-pressed=true]{background:#D4003C;color:#fff}
.bbmap{position:relative;margin:0 20px;height:372px;border-radius:12px;overflow:hidden;background:#F1EEEA;touch-action:none;user-select:none}
.bbph{padding:0 0 16px}.phimg{position:relative;overflow:hidden;background:#111;touch-action:none}.phimg>img:first-child{display:block;width:100%}.phimg.nt::after{content:'';position:absolute;inset:0;background:rgba(11,20,48,.64);pointer-events:none}.phdot{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;background:#D6003A;border:2px solid #fff;box-sizing:border-box;color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:3}.phln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.phpill{position:absolute;transform:translate(-50%,0);background:#fff;border:1.5px solid #D6003A;color:#D6003A;font-size:13px;font-weight:700;border-radius:12px;padding:2px 10px;white-space:nowrap;z-index:3;pointer-events:none}.phitem{position:absolute;transform:translate(-50%,-50%);z-index:2;cursor:grab;filter:drop-shadow(0 0 3px #fff);touch-action:none}.phit{position:absolute;transform:translate(-50%,-50%);cursor:grab;touch-action:none}.phit>img{display:block;width:100%;position:relative;z-index:1;pointer-events:none}.phit.on{outline:2px dashed #fff;outline-offset:4px;border-radius:4px}.phtint{position:absolute;inset:0;z-index:2;pointer-events:none;-webkit-mask-size:100% 100%;mask-size:100% 100%;mix-blend-mode:multiply}.phimg>img[data-ph="img"]{display:block;width:100%}.phcv{position:absolute;left:0;top:0;width:100%;height:100%;z-index:1;pointer-events:none}.phimg.cv.nt::after{display:none}.phimg.cv .phit>*{visibility:hidden}.phimg.cv .phglow{visibility:hidden}.phimg.cv .phit::before{content:'';position:absolute;inset:-14px}.phimg.bef .phcv{display:none}.phorig{position:absolute;left:0;top:0;width:100%;z-index:6;pointer-events:none}.phimg.bef .phorig{z-index:6}.phstn{text-align:center;font-size:13px;color:#6B6870;margin:-4px 0 6px}.phbusy{position:absolute;inset:0;z-index:250;background:rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;gap:10px;font-weight:700;font-size:16px}.phbusy i{width:22px;height:22px;border-radius:50%;border:3px solid #D6003A;border-top-color:transparent;animation:phsp 1s linear infinite}@keyframes phsp{to{transform:rotate(360deg)}}.phcl{z-index:4}.phcl ellipse{pointer-events:auto;cursor:pointer}.phimg[data-ph="clr"],.phimg[data-ph="paint"]{cursor:crosshair}.phpal{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:4px 0 6px}.phpal button{display:flex;align-items:center;gap:6px;border:1px solid #E2DCD4;background:#fff;border-radius:10px;min-height:40px;padding:0 8px;font:inherit;font-size:13px;cursor:pointer;color:#2B2A2E}.phpal button[aria-pressed=true]{border:2px solid #D4003C}.phpal i{width:18px;height:18px;border-radius:50%;flex:none;border:1px solid rgba(0,0,0,.15)}.phrisk{border:1px solid #ECE7E1;border-radius:12px;padding:8px 10px;margin:8px 0}.phrisk .rh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.phrisk .rh b{flex:1;font-size:15px}.phrisk .lv{font-size:13px;font-weight:700;border-radius:999px;padding:2px 10px;background:#eee}.phrisk .l高{background:#FDE7EC;color:#B42318}.phrisk .l中{background:#FFF3E0;color:#9A4F00}.phrisk .l低{background:#E7F5EC;color:#0a7a3e}.phrisk .ck{display:inline-block;width:auto;white-space:nowrap;font-size:13px;margin:2px 10px 2px 0;color:#8a848c}.phrisk .ck.ok{color:#0a7a3e;font-weight:700}.phrisk small{display:block;color:#8a848c;font-size:12px;margin-top:4px}.phplan{border-top:1px solid #ECE7E1;margin-top:12px;padding-top:6px}.phpl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.phpl .pc{text-align:center;font-size:13px}.phpl img{width:100%;border-radius:8px;display:block}.phpl b{display:block;margin-top:4px}.phpl small{display:block;color:#6B6870;font-size:12px;line-height:1.4;margin-bottom:4px}.phpro{background:#FAF6FB;border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13.5px;line-height:1.6;display:flex;flex-direction:column;gap:4px;align-items:flex-start}.phpro b{color:#6b3f67}.phpro span{color:#55504B}.phpaid{position:absolute;inset:0;z-index:240;pointer-events:none;overflow:hidden}.phpaid .scan{position:absolute;left:0;right:0;height:60px;top:-60px;background:linear-gradient(rgba(143,93,138,0),rgba(143,93,138,.45),rgba(143,93,138,0));animation:phscan 2.4s ease-in-out infinite}@keyframes phscan{to{top:100%}}.phpaid .hz{position:absolute;border:2px solid #FFD400;border-radius:50%;box-shadow:0 0 0 3px rgba(0,0,0,.25);opacity:0;animation:phhz 7.2s infinite}@keyframes phhz{0%,8%{opacity:0;transform:scale(1.3)}14%,30%{opacity:1;transform:scale(1)}36%,100%{opacity:0}}.phpaid span{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:rgba(43,42,46,.86);color:#fff;font-weight:700;border-radius:12px;padding:8px 14px;font-size:15px;white-space:nowrap;opacity:0;animation:phpt 7.2s infinite}.phpaid .pt2{animation-delay:2.4s}.phpaid .pt3{animation-delay:4.8s}@keyframes phpt{0%{opacity:0}6%,28%{opacity:1}34%,100%{opacity:0}}.phpaid .ptag{position:absolute;left:10px;right:10px;bottom:10px;background:#8f5d8a;color:#fff;border-radius:10px;padding:6px 10px;font-size:13px;text-align:center}.phimg.pd>img[data-ph="img"]{animation:phre 7.2s infinite}@keyframes phre{0%,33%{filter:none}45%,100%{filter:contrast(1.08) saturate(1.18) brightness(1.03)}}.phband{display:block;width:100%;border-radius:3px;background:linear-gradient(#fbfaf7,#e6e1d8);box-shadow:0 1px 2px rgba(0,0,0,.35)}.phband.lt{background:#fff3c4;box-shadow:0 0 6px 2px rgba(255,214,120,.95),0 0 18px 6px rgba(255,200,90,.55)}.phimg.bef .phit,.phimg.bef .phglow,.phimg.bef .phpill{display:none}.phba{position:absolute;left:10px;top:10px;z-index:205}.phseg{z-index:205}.phdec{border:1px solid #ECE7E1;border-radius:12px;padding:4px 10px;margin:4px 0 6px}.phdr{display:grid;grid-template-columns:44px 1fr auto auto;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #F1EEEA}.phdr img{width:44px;height:44px;object-fit:contain;background:#F6F4F1;border-radius:8px}.phdr b{display:block;font-size:14.5px}.phdr small{color:#6B6870;font-size:12.5px;line-height:1.5;display:block}.phdr em{font-style:normal;color:#6B6870;font-size:14px}.phdr .pr{font-size:15px}.phdt{display:flex;justify-content:space-between;align-items:center;padding:8px 0 4px;font-size:14px;color:#6B6870}.phdt b{font-size:20px;color:#2B2A2E}.phtray{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 8px}.phadd{position:relative;border:1px solid #ECE7E1;background:#F6F4F1;border-radius:12px;padding:6px 4px;font:inherit;font-size:13px;color:#2B2A2E;cursor:pointer;min-height:64px;display:flex;flex-direction:column;align-items:center;gap:2px}.phadd img{height:34px;max-width:100%;object-fit:contain}.phadd em{position:absolute;top:-7px;right:-4px;font-style:normal;background:#D4003C;color:#fff;font-size:12px;border-radius:999px;padding:1px 7px}.phadd:disabled{opacity:.5}.phrow{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:14px;min-height:40px}.phsw{display:flex;align-items:center;gap:6px;cursor:pointer}.phsw input{width:20px;height:20px;accent-color:#D4003C}.phdel{border:1px solid #D6D0C9;background:#fff;border-radius:999px;padding:0 12px;min-height:36px;font:inherit;font-size:13.5px;cursor:pointer;color:#2B2A2E}.phglow{position:absolute;width:180px;height:180px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,210,122,.8),rgba(255,210,122,.25) 45%,rgba(255,210,122,0) 70%);z-index:2;pointer-events:none}.phseg{position:absolute;right:10px;top:10px;z-index:4}.phempty{margin:12px;height:300px;border-radius:14px;background:#EFEBE7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:0 24px}.phempty b{font-size:18px}.phempty span{font-size:15px;color:#55504B;line-height:1.6}.phsh{background:#fff;margin:12px;border-radius:16px;padding:14px}.phst{display:flex;gap:8px;justify-content:center;margin-bottom:10px}.phst span{width:28px;height:28px;border-radius:50%;box-sizing:border-box;border:2px solid #E6E1DD;color:#C9C3BE;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700}.phst .dn{background:#D6003A;border-color:#D6003A;color:#fff}.phst .cu{border-color:#D6003A;color:#D6003A;box-shadow:0 0 0 4px #FDE7EC}.pht{display:block;text-align:center;font-size:17px}.phd,.phnote{text-align:center;font-size:15px;color:#55504B;line-height:1.6;margin:4px 0 10px}.phpick{display:flex;align-items:center;justify-content:center}.bbstage{position:absolute;left:0;top:0;transform-origin:0 0;transition:opacity .25s}.bblay{position:absolute;left:0;top:0}.bblay img{display:block;width:100%;height:100%;user-select:none;-webkit-user-drag:none;pointer-events:none}.bblay svg{position:absolute;inset:0;width:100%;height:100%}
.bbbef{position:absolute;inset:0;overflow:hidden}
.bbctl{position:absolute;left:10px;right:10px;bottom:8px;display:flex;gap:6px;align-items:center;justify-content:flex-end}
.bbpill{background:#fff;border:0;border-radius:999px;padding:0 16px;font:inherit;font-size:15px;font-weight:700;box-shadow:0 2px 10px rgba(0,0,0,.15);cursor:pointer;white-space:nowrap;min-height:44px;color:#2B2A2E}.bbpill.dk{background:#2B2A2E;color:#fff}
.bbchips{position:absolute;left:10px;top:10px;display:flex;gap:6px;flex-wrap:wrap;max-width:300px}.bbchip{background:#fff;border-radius:999px;padding:5px 12px;font-size:14px;box-shadow:0 1px 6px rgba(0,0,0,.12)}.bbchip.dk{background:#2B2A2E;color:#fff}.bbchip.w{background:#FFF4D6;color:#6B4A00}
.bbcoach{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:rgba(27,28,34,.86);color:#fff;border-radius:12px;padding:8px 14px;font-size:14px;white-space:nowrap;transition:opacity .4s;pointer-events:none}
.bbtip{position:absolute;background:#2B2A2E;color:#fff;border-radius:999px;padding:5px 12px;font-size:14px;white-space:nowrap;pointer-events:none;transform:translate(-50%,10px)}
.bbspt{position:absolute;background:#fff;border:1.5px solid #D4003C;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.5;box-shadow:0 6px 18px rgba(0,0,0,.18);pointer-events:none;transition:opacity .4s}.bbspt b{color:#D4003C}
.bbcmpl{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#fff;pointer-events:none}.bbcmph{pointer-events:none;position:absolute;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:#fff;color:#D4003C;display:flex;align-items:center;justify-content:center;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.2)}
.bbcmpt{position:absolute;top:58px;font-size:13px;font-weight:700;border-radius:999px;padding:3px 10px;color:#fff}
.bbsheet{margin:10px 20px 0;background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.06);padding:12px 14px 14px}
.bbcap{font-size:14px;color:#6B6870;margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;gap:8px}.bbcap button{border:0;background:none;color:#2F6FB0;font:inherit;font-weight:700;padding:0 4px;cursor:pointer;min-height:44px;white-space:nowrap}
.bbtray{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.bbpc{text-align:center;position:relative;cursor:pointer;border:0;background:none;font:inherit;padding:0;min-height:0;color:#2B2A2E}.bbpc:disabled{opacity:.55;cursor:default}
.bbpc img{width:100%;height:64px;object-fit:contain;border-radius:12px;background:#F6F4F1;border:1px solid #ECE7E1;display:block}.bbpc.on img{border:2px solid #2B2A2E}
.bbpc b{display:block;font-size:14px;font-weight:700;margin-top:4px;line-height:1.3}.bbpc small{font-size:13px;color:#6B6870}
.bbpc em{position:absolute;top:-8px;right:-4px;font-style:normal;background:#2B2A2E;color:#fff;font-size:12px;border-radius:999px;padding:1px 7px}
.bbft{display:flex;align-items:center;gap:12px;margin-top:10px;padding-top:10px;border-top:1px solid #ECE7E1}.bbft div{flex:1;font-size:14px;color:#6B6870}.bbft div b{display:block;font-size:20px;color:#2B2A2E}
.bbbtn{background:#D4003C;color:#fff;font-weight:700;border-radius:12px;padding:0 18px;font-size:16px;border:0;font-family:inherit;cursor:pointer;min-height:48px}.bbfull{display:block;width:100%;margin-top:10px;text-align:center}.bbbtn.g{background:#fff;color:#2B2A2E;border:1.5px solid #D6D0C9}
.bbselc{display:flex;gap:12px;align-items:center}.bbselc img{width:56px;height:56px;border-radius:12px;object-fit:contain;background:#F6F4F1}.bbselc b{font-size:16px}.bbselc div{flex:1;font-size:14px;color:#6B6870}
.bbtwo{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.bbsteps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.bbsteps button{border-radius:10px;padding:6px 8px;min-height:44px;font-size:13.5px;line-height:1.35;border:1px solid #E2DCD4;background:#fff;cursor:pointer;text-align:left;font-family:inherit;min-height:0;color:#2B2A2E}.bbsteps .on{border-color:#2F6FB0;background:#E6EEF7;color:#1C3F66}
.bbnote{font-size:13px;color:#7A7680;margin:10px 16px 0;line-height:1.6}
.bbxo{position:absolute;left:0;right:0;top:0;bottom:0;background:#14161C;display:none;flex-direction:column;z-index:20}.bbxo.on{display:flex}
.bbxo.inl{position:relative;inset:auto;margin:0 12px;border-radius:16px;overflow:hidden;z-index:1}.bbxo.inl[hidden]{display:none}.bbxo.inl .xc,.bbxo.inl [data-xo="cart"]{display:none}.bbxo.inl .bbtwo{grid-template-columns:1fr}
.bbxo.inl .xs{flex:none;aspect-ratio:942/990;min-height:0}.bb15[data-tpl="C"] .bbxo.inl .xs{aspect-ratio:950/963}
.bb15[data-step="1"] .bbp2,.bb15[data-step="1"] .bbp3,.bb15:not([data-step="1"]) .bbp1,.bb15[data-step="2"] .bbp3,.bb15[data-step="3"] .bbp2,.bb15[data-step="4"] .bbp2{display:none}
.bbhl{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 20px;padding:8px 0 4px}.bbhl small{color:#6B6870;font-size:13px;margin-right:6px}.bbhl b{font-size:16px}
.bbhsw{border:1px solid #E2DCD4;background:#fff;border-radius:999px;padding:0 12px;min-height:36px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;color:#2B2A2E}
.bbstp{display:flex;align-items:center;margin:6px 20px 8px}.bbstp span{display:flex;align-items:center;gap:6px;font-size:14px;color:#9A949C;white-space:nowrap}.bbstp i{width:24px;height:24px;border-radius:50%;background:#D9D4CF;color:#fff;font-style:normal;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center}
.bbstp span.cur{color:#2B2A2E;font-weight:700}.bbstp span.cur i{background:#D4003C}.bbstp span.ok{color:#2B2A2E}.bbstp span.ok i{background:#2B2A2E}.bbstp em{flex:1;height:2px;background:#E2DCD4;margin:0 8px;min-width:12px}
.bbvs{position:absolute;right:10px;top:10px;z-index:4}.bbvs button{min-height:36px;font-size:14px;padding:0 12px}
.bbtab{display:flex;gap:4px;background:#F4F2EF;border-radius:10px;padding:3px;margin:6px 0 10px}.bbtab button{flex:1;min-height:38px;border:0;border-radius:8px;background:none;font:inherit;font-size:14px;font-weight:700;color:#6B6870;cursor:pointer}.bbtab button[aria-selected=true]{background:#fff;color:#2B2A2E;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.bbtre{font-size:14px;color:#6B6870;line-height:1.6;text-align:center;margin:8px 0}
.bbpc .bbplus{position:absolute;top:-6px;right:-4px;width:22px;height:22px;border-radius:50%;background:#fff;border:1px solid #D6D0C9;font-style:normal;font-size:15px;line-height:20px;color:#D4003C;font-weight:700}.bbpc.on img{border:2px solid #D4003C}.bbpc em{background:#D4003C}
.bbemp2{margin:6px 12px;background:#fff;border-radius:16px;padding:24px 16px 14px;text-align:center;border:1px solid #ECE7E1}.bbemp2 img{height:60px;opacity:.5}.bbemp2 b{display:block;font-size:16px;margin-top:6px}.bbemp2 p{font-size:14px;color:#6B6870;margin:6px 0 4px;line-height:1.6}.bbemp2[hidden]{display:none}
.bblk{display:block;width:100%;border:0;background:none;color:#6B6870;font:inherit;font-size:14px;margin-top:8px;min-height:40px;cursor:pointer}
.bbs3{padding:4px 12px 0}.bbsc3{background:#fff;border-radius:16px;padding:14px 16px;margin-bottom:10px;border:1px solid #ECE7E1}.bbsc3>small{color:#6B6870;font-size:13px}
.bbgr{display:flex;align-items:center;gap:10px;margin-top:10px}.bbgr img{width:44px;height:44px;border-radius:10px;object-fit:contain;background:#F6F4F1}.bbgr span{flex:1}.bbgr span b{display:block;font-size:15px}.bbgr small{color:#6B6870;font-size:13px}
.bbckh{color:#6B6870;font-size:13.5px;margin:12px 4px 8px}
.bbck{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid #ECE7E1;border-radius:14px;padding:12px 14px;margin-bottom:8px;cursor:pointer}.bbck input{width:22px;height:22px;accent-color:#D4003C;margin:2px 0 0;flex:none}.bbck b{display:block;font-size:15px}.bbck small{color:#6B6870;font-size:13px}
.bbok{text-align:center}.bbok .okc{width:52px;height:52px;border-radius:50%;background:#D4003C;color:#fff;font-size:26px;display:flex;align-items:center;justify-content:center;margin:0 auto 6px}.bbok b{font-size:17px}.bbok p{color:#6B6870;font-size:14px;line-height:1.7;margin:6px 0 0}
.bb15 .s54bar .btn{min-height:48px;display:flex;align-items:center;justify-content:center}.s54bar.bbdone .btn.bbw{flex:0 0 100%}.s54bar.bbdone .btn.ghost{flex:1}
.bbxo .xh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;color:#fff;white-space:nowrap}.bbxo .xh>div:first-child{min-width:0}.bbxo .xh b{font-size:16px}.bbxo .xh small{display:block;font-size:13px;color:#B9B4C0;font-weight:400}
.bbxo .xc{background:rgba(255,255,255,.14);color:#fff;border:0;border-radius:999px;padding:0 14px;font:inherit;font-size:15px;cursor:pointer;min-height:44px}
.bbxo .bbseg{border-color:#3A3D46}.bbxo .bbseg button{background:#22252D;color:#DDD;padding:0 12px;min-height:44px}.bbxo .bbseg button[aria-pressed=true]{background:#D4003C;color:#fff}
.bbxo .xs{position:relative;flex:1;min-height:300px;overflow:hidden;touch-action:none}.bbxo canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.bbxo .xt{position:absolute;top:10px;font-size:13px;font-weight:700;border-radius:999px;padding:3px 10px;color:#fff}
.bbxo .xl{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#fff;pointer-events:none}.bbxo .xk{position:absolute;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:#fff;color:#D4003C;display:flex;align-items:center;justify-content:center;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.3);pointer-events:none}
.bbxo .xb{background:#fff;border-radius:20px 20px 0 0;padding:12px 14px 16px}.bbxo .xcap{font-size:16px;font-weight:700;min-height:24px}.bbxo .xsub{font-size:14px;color:#6B6870;margin-top:2px;min-height:18px}
.bbxo .xdots{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 0}.bbxo .xd{height:5px;border-radius:3px;background:#E6E1DA}.bbxo .xd.on{background:#E0A030}
`; document.head.appendChild(st);
  }
})();
