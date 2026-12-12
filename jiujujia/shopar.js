// 揪居家｜線上購物「3D 看看」「AR 放現場」真實版（2026/12/02 使用者「定稿」「照這樣改」：示意_S18_AR放現場真實版_定稿）
// 和原型 AR 量測（ar.js、live-measure.js）同一套技術，不新增套件、不用新檔案格式：
//   ① 3D 看看：原型內建 three.js（vendor/three.module.min.js），模型共用 acmodel.js
//   ② Android（Chrome）：WebXR 找牆面，冷氣照實際大小貼上去，可再點天花板、地面量上方留空與離地
//   ③ iPhone 與其他手機：拍一張旁邊放了尺的照片，點尺上兩個刻度定比例，冷氣照比例出現、拖曳擺放，再點天花板、地面量高度
//   ④ 都不行：手動輸入（房間坪數、牆寬、天花板高度），每格有半遮罩「怎麼量」3 步教學
//   ⑤ 結果：選一張照片（點牆兩端，用牆寬定比例）或用公版場景，冷氣照實際大小擺進去
// 照片只在手機裡處理、不上傳，只存數字（同 docs/design/實用版_資料表權限與LINE循環.md M3）。量測為估算，以師傅到府確認為準。
// 載入順序：shop.js 之後。
(function () {
  const J = window.JJJ, SH = window.JJJSHOP; if (!J || !SH) return;
  const { V, S, esc, toast, render } = J;
  const BY = SH.BY, V3 = '20261202a';
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } return v; };
  const nf = (n) => Number(n).toLocaleString('en-US');
  const EN = () => esc((S.ctx && S.ctx.elder) || (S.hh && S.hh.household && S.hh.household.elder_name) || '林媽媽');
  const P = () => BY[S.esp] && BY[S.esp].size ? BY[S.esp] : BY.ac_hi36;
  const SZ = () => P().size; // [寬, 高, 深] cm
  const REF_CM = 10;
  let xrOK = false;
  if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then((ok) => { xrOK = ok; }).catch(() => { xrOK = false; });
  const T3 = () => Promise.all([import('./vendor/three.module.min.js'), import('./acmodel.js?v=' + V3)]);
  ['esar'].forEach((v) => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };

  // ---------- 適配判斷（同 shop.js 商品頁） ----------
  function fit(room) {
    const p = P(); if (!p.fit) return null;
    if (room < p.fit[0]) { const alt = BY[p.alt]; return { lv: '偏大一級', txt: `${room} 坪${alt ? `用 ${alt.kw}kW 就夠，同品牌便宜 NT$${nf(p.price - alt.price)}` : '可以選小一級'}` }; }
    if (room > p.fit[1]) return { lv: '偏小', txt: `${room} 坪建議選大一級，冷房才夠` };
    return { lv: '適合', txt: `${room} 坪用 ${p.kw}kW 剛好` };
  }
  const roomOf = () => { const m = (S.ea && S.ea.man) || {}; return +m.room || 4.2; };

  // ---------- 冷氣正面圖（three.js 畫一次，照片擺放、公版場景共用） ----------
  let acPNG = null, acPNGsku = null, acImg = null;
  async function acFront() {
    if (acPNG && acPNGsku === P().sku) return acImg;
    const [THREE, M] = await T3();
    const [w0, h] = SZ(), w = w0 + 4, pxcm = 6, W = Math.round(w * pxcm), H = Math.round((h + 6) * pxcm);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const r = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.toneMapping = THREE.ACESFilmicToneMapping;
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff8ee, 0xb0a690, 1.9)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(1.5, 1.2, 2.5); sc.add(dl);
    const ac = M.buildAC(THREE, SZ()); ac.position.z = -0.12; sc.add(ac);
    const cam = new THREE.OrthographicCamera(-w / 200, w / 200, (h / 2 + 1) / 100, -(h / 2 + 5) / 100, 0.01, 10); cam.position.set(0, -0.02, 3); cam.lookAt(0, -0.02, 0);
    r.render(sc, cam); acPNG = cv.toDataURL('image/png'); acPNGsku = P().sku; r.dispose();
    acImg = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = acPNG; });
    acImg._hcm = h + 6; acImg._wcm = w; acImg._topcm = 1; // 圖上方多留 1 cm、下方 5 cm（導風板）
    return acImg;
  }

  // =====================================================================
  // ① 3D 看看：商品頁的 data-es3d 容器
  // =====================================================================
  let m3 = null;
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => {
    const h = el.querySelector('[data-es3d]'); if (!h) return;
    T3().then(([THREE, M]) => {
      if (!h.isConnected) return;
      const W = h.clientWidth || 360, H = h.clientHeight || 300;
      const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W, H); r.toneMapping = THREE.ACESFilmicToneMapping;
      h.prepend(r.domElement);
      const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff8ee, 0xb0a690, 1.9)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 2, 2.5); sc.add(dl);
      const ac = M.buildAC(THREE, SZ()); ac.position.set(0, 0, -0.12); sc.add(ac);
      const cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 20);
      const st = { yaw: -0.55, pitch: 0.06, dist: 1.9 };
      const draw = () => { cam.position.set(Math.sin(st.yaw) * st.dist * Math.cos(st.pitch), Math.sin(st.pitch) * st.dist, Math.cos(st.yaw) * st.dist * Math.cos(st.pitch)); cam.lookAt(0, -0.02, 0); ac.rotation.y = 0; r.render(sc, cam); };
      draw();
      const pts = new Map(); let pd = 0;
      r.domElement.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); r.domElement.setPointerCapture(e.pointerId); });
      r.domElement.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 1) { st.yaw -= (e.clientX - o[0]) * 0.01; st.pitch = Math.max(-0.6, Math.min(0.8, st.pitch + (e.clientY - o[1]) * 0.006)); }
        else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) st.dist = Math.max(0.9, Math.min(3.5, st.dist * pd / d)); pd = d; }
        draw();
      });
      const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pd = 0; };
      r.domElement.addEventListener('pointerup', up); r.domElement.addEventListener('pointercancel', up);
      r.domElement.addEventListener('wheel', (e) => { e.preventDefault(); st.dist = Math.max(0.9, Math.min(3.5, st.dist * (e.deltaY > 0 ? 1.1 : 0.9))); draw(); }, { passive: false });
      h.dataset.ready = '1'; m3 = st;
    }).catch((er) => { h.innerHTML = '<div class="muted" style="padding:16px;text-align:center">這台裝置無法顯示 3D：' + esc(er.message) + '</div>'; });
  });

  // =====================================================================
  // 樣式
  // =====================================================================
  if (!document.getElementById('eaCss')) {
    const s = document.createElement('style'); s.id = 'eaCss'; s.textContent = `
.eapick{padding:12px}.eapick button,.eapick label.pb{display:flex;gap:12px;align-items:center;width:100%;background:#fff;border:1.5px solid #eee;border-radius:14px;padding:14px;margin-bottom:10px;font:inherit;text-align:left;cursor:pointer;color:inherit}
.eapick .rec{border-color:#D4003C;background:#FFFBFC}.eapick button:disabled{opacity:.5;cursor:default}.eapick .ic{flex:none;width:44px;height:44px;border-radius:12px;background:#F6F4F1;display:flex;align-items:center;justify-content:center;font-size:22px}
.eapick b{display:block}.eapick small{display:block;color:#888;font-size:.8em;margin-top:2px}.eapick .tg{flex:none;font-size:.72em;background:#D4003C;color:#fff;border-radius:8px;padding:1px 7px;text-align:center}
.eapick .rec{border-color:#eee;background:#fff}.eapick .st{flex:none;font-size:13px;color:#6B6262}.eapick button,.eapick label.pb{border-radius:12px}
.eanote{margin:0 20px;font-size:.78em;color:#888;text-align:center}
.eaph{position:relative;background:#222;flex:1;min-height:420px;overflow:hidden;touch-action:none}.eaph canvas{display:block;width:100%;height:auto}
.eastp{display:flex;gap:6px;padding:8px 12px;background:#fff}.eastp span{flex:1;text-align:center;font-size:.74em;border-radius:10px;padding:5px 0;background:#F2F0EE;color:#888}.eastp .ok{background:#2E7D4F;color:#fff}.eastp .on{background:#D4003C;color:#fff;font-weight:700}
.eahint{padding:8px 12px;background:#fff;font-size:.84em;line-height:1.5;text-align:center;border-bottom:1px solid #eee}.eahint input{width:64px;border:1.5px solid #ddd;border-radius:8px;padding:3px 6px;font:inherit;text-align:center}
.eaab{display:flex;gap:8px;background:#fff;padding:10px 12px;border-top:1px solid #eee}.eaab button{flex:1;border-radius:20px;padding:10px;font:inherit;font-size:.92em;font-weight:700;cursor:pointer;text-align:center}.eaab .a{border:1.5px solid #D4003C;color:#D4003C;background:#fff}.eaab .b{background:#D4003C;color:#fff;border:0}.eaab .b:disabled{background:#ccc}
.eares{margin:0;background:#fff;padding:10px 12px;font-size:.84em;line-height:1.6}.eares b.lv{color:#8A5A00}
.eafm{background:#fff;margin:10px 20px 0;border-radius:12px;padding:12px}.eafm h4{font-size:1em}.eafm p{font-size:.78em;color:#888;margin:2px 0 0}
.eafl{margin-top:12px}.eafl label{font-size:.8em;color:#888;display:flex;justify-content:space-between}.eafl label i{font-style:normal;font-size:.9em;color:#2E7D4F;background:#EEF8F1;border-radius:6px;padding:0 6px}
.eafl div{display:flex;align-items:center;gap:8px;margin-top:4px}.eafl input{flex:1;min-width:0;border:1.5px solid #ddd;border-radius:10px;padding:10px;font:inherit;font-size:1.05em}.eafl input:focus{border-color:#1D6FD1;box-shadow:0 0 0 3px rgba(29,111,209,.18);outline:0}
.eafl span{font-size:.84em;color:#666;width:26px}.eafl button.how{flex:none;font:inherit;font-size:.78em;color:#D4003C;font-weight:700;border:1.5px solid #F3C2CF;background:#fff;border-radius:12px;padding:2px 9px;text-align:center;cursor:pointer}
.eaqh{margin-top:6px;font-size:.76em;color:#2E7D4F}.eaqh.r{color:#B4002F}.eatip{margin-top:10px;font-size:.76em;color:#666;background:#F6F4F1;border-radius:8px;padding:6px 8px;text-align:center}
.eahm{position:absolute;inset:0;z-index:150;pointer-events:none;overflow:hidden}.eahm .mk{position:absolute;inset:0;background:rgba(0,0,0,.32);pointer-events:auto}
.eash{position:absolute;left:0;right:0;bottom:0;max-height:64%;overflow-y:auto;background:#fff;border-radius:16px 16px 0 0;box-shadow:0 -6px 20px rgba(0,0,0,.25);padding:10px 14px 12px;pointer-events:auto;display:flex;flex-direction:column}
.eash .dots{display:flex;gap:6px;justify-content:center}.eash .dots i{width:8px;height:8px;border-radius:50%;background:#ddd}.eash .dots .on{background:#D4003C;width:20px;border-radius:4px}
.eash .skip{position:absolute;right:12px;top:6px;border:0;background:none;font:inherit;font-size:.78em;color:#888;cursor:pointer;text-align:center}.eash .stn{font-size:.78em;color:#D4003C;font-weight:700;text-align:center;margin-top:4px}
.eash h4{font-size:1.02em;text-align:center;margin:2px 0 0}.eash .gi{position:relative;margin:8px auto 0;width:min(190px,52%);border-radius:12px;overflow:hidden;background:#F4F1EC;flex:none}.eash .gi img{width:100%;display:block}.eash .gi svg{position:absolute;inset:0;width:100%;height:100%}
.eash p.tx{font-size:.88em;line-height:1.6;text-align:center;margin:8px 0 0}.eash p.tx b{color:#D4003C}
.eash .nb{display:flex;gap:8px;margin-top:10px}.eash .nb button{flex:1;border-radius:20px;padding:10px;font:inherit;font-size:.92em;font-weight:700;cursor:pointer;text-align:center}.eash .nb .a{border:1.5px solid #ccc;color:#555;background:#fff}.eash .nb .b{background:#D4003C;color:#fff;border:0}
.easw{display:flex;gap:6px;padding:8px 12px;background:#fff}.easw button{flex:1;border:1.5px solid #ddd;border-radius:14px;padding:5px 0;font:inherit;font-size:.82em;background:#fff;cursor:pointer;text-align:center}.easw button[aria-pressed="true"]{border-color:#1D2433;background:#1D2433;color:#fff;font-weight:700}
.xrov2{position:fixed;inset:0;z-index:300;font-family:inherit;color:#fff;pointer-events:none}.xrov2 *{pointer-events:auto}
.xrov2 .t{position:absolute;left:12px;right:12px;top:12px;background:rgba(0,0,0,.55);border-radius:10px;padding:8px 10px;font-size:13px;line-height:1.5}.xrov2 .t b{color:#9FF0B8}
.xrov2 .i{position:absolute;left:12px;right:12px;top:78px;background:rgba(255,255,255,.94);color:#222;border-radius:10px;padding:7px 10px;font-size:12.5px;line-height:1.6}
.xrov2 .md{position:absolute;left:12px;bottom:72px;display:flex;gap:6px}.xrov2 .md button{font:inherit;font-size:12px;border:0;border-radius:12px;padding:4px 10px;background:rgba(0,0,0,.55);color:#fff;text-align:center}.xrov2 .md .on{background:#fff;color:#1D2433;font-weight:700}
.xrov2 .bt{position:absolute;left:12px;right:12px;bottom:16px;display:flex;gap:8px}.xrov2 .bt button{flex:1;border:0;border-radius:22px;padding:12px 0;font:inherit;font-size:14px;font-weight:700;text-align:center}.xrov2 .bt .x{background:rgba(255,255,255,.92);color:#333}.xrov2 .bt .s{background:#D4003C;color:#fff}
`; document.head.appendChild(s);
  }

  // =====================================================================
  // 共用：頁首、存到我家
  // =====================================================================
  // S54：頁首改成「‹ 返回｜標題｜大字」；選方式頁的授權說明改放大圖下一行灰字，其他步驟維持原本的橫條
  const head = (t, pick) => `<div class="top"><button class="back" data-ea="back" aria-label="返回上一頁">‹ 返回</button><h1>${t}</h1><button class="aplus" data-a="big" aria-pressed="${S.big}">大字</button></div>${pick ? '' : '<div class="esdemo">示意｜冷氣為依規格自建的近似模型；正式版沿用「AR 家的魔法秀」模型，需全國電子授權</div>'}`;
  function saveHome(extra) {
    const p = P(), H = LS('jjj_es_home') || []; if (!H.includes(p.sku)) H.push(p.sku); LS('jjj_es_home', H);
    LS('jjj_es_meas', Object.assign(LS('jjj_es_meas') || {}, { [p.sku]: Object.assign({ at: new Date().toISOString().slice(0, 16) }, extra || {}) }));
    const st = LS('jjj_stamp') || { n: 4, got: {} }; st.n = (st.n || 0) + 1; LS('jjj_stamp', st);
    toast(`已存到我家（擺擺看「${EN()}家 臥室」），並蓋 1 章`);
  }

  // =====================================================================
  // 照片：② iPhone 等（尺定比例）與 ⑤ 結果（牆寬定比例）共用
  // =====================================================================
  let photo = null; // canvas（只在記憶體，不上傳、不存）
  function fromFile(file, after) {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 1600 / Math.max(im.width, im.height)); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); photo = c; URL.revokeObjectURL(u); after(); };
    im.onerror = () => toast('讀不到這張照片');
    im.src = u;
  }
  const TPL = { src: 'home/shop/room_plate.jpg', pxcm: 3.08, floorY: 995, cx: 236, ceilY: 300 }; // 公版臥室：牆面 1 cm ≈ 3.08 px（768 寬原圖）
  let tplImg = null;
  const loadTpl = () => tplImg ? Promise.resolve(tplImg) : new Promise((ok, no) => { const im = new Image(); im.onload = () => { tplImg = im; ok(im); }; im.onerror = no; im.src = TPL.src; });

  // 在 canvas 上畫照片、冷氣、量測線與標籤
  function drawScene(c, base, o) {
    const W = base.width, H = base.height; c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(base, 0, 0, W, H);
    const u = Math.max(1, W / 390), r = 6 * u, lw = 2.2 * u, fs = Math.round(11.5 * u);
    const dot = (x, y, col) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = '#fff'; g.stroke(); };
    const line = (P, col, dash) => { g.save(); g.setLineDash(dash ? [6 * u, 4 * u] : []); g.beginPath(); g.moveTo(...P[0]); g.lineTo(...P[1]); g.strokeStyle = col; g.lineWidth = lw; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 2 * u; g.stroke(); g.restore(); };
    const label = (t, x, y, red) => { g.font = `${fs}px "Noto Sans TC",sans-serif`; const w = g.measureText(t).width + 12 * u, h = fs + 8 * u; const X = Math.min(W - w - 4 * u, Math.max(4 * u, x)); g.fillStyle = red ? '#D4003C' : 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect ? g.roundRect(X, y - h / 2, w, h, 6 * u) : g.rect(X, y - h / 2, w, h); g.fill(); g.fillStyle = red ? '#fff' : '#222'; g.textBaseline = 'middle'; g.fillText(t, X + 6 * u, y); };
    if (o.ruler) { o.ruler.forEach(([x, y]) => dot(x, y, '#2E7D4F')); if (o.ruler.length === 2) { line(o.ruler, '#2E7D4F'); label(`尺上兩點＝${o.ref} cm`, o.ruler[0][0], o.ruler[0][1] + 18 * u); } }
    if (o.wall) { o.wall.forEach(([x, y]) => dot(x, y, '#2E7D4F')); if (o.wall.length === 2) { line(o.wall, '#2E7D4F', true); label(`牆寬 ${o.wallCm} cm（定比例）`, (o.wall[0][0] + o.wall[1][0]) / 2 - 60 * u, Math.min(o.wall[0][1], o.wall[1][1]) - 14 * u); } }
    if (o.ac && o.pxcm && acImg) {
      const aw = acImg._wcm * o.pxcm, ah = acImg._hcm * o.pxcm, x = o.ac.x - aw / 2, y = o.ac.y - acImg._topcm * o.pxcm;
      g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 10 * u; g.shadowOffsetX = -5 * u; g.shadowOffsetY = 4 * u; g.drawImage(acImg, x, y, aw, ah); g.restore();
      const bw = SZ()[0] * o.pxcm, by = o.ac.y + SZ()[1] * o.pxcm + 10 * u;
      line([[o.ac.x - bw / 2, by], [o.ac.x + bw / 2, by]], '#fff'); label(`機身寬 ${SZ()[0]} cm`, o.ac.x - 40 * u, by + 16 * u);
    }
    if (o.hp) { o.hp.forEach(([x, y]) => dot(x, y, '#1D6FD1')); }
    if (o.meas) { let yy = o.ac ? o.ac.y : 60 * u; const x = (o.ac ? o.ac.x + SZ()[0] * o.pxcm / 2 : W / 2) + 14 * u; if (o.meas.top != null) label(`上方留空 ${o.meas.top} cm`, x, yy - 8 * u); if (o.meas.floor != null) label(`離地 ${o.meas.floor >= 100 ? (o.meas.floor / 100).toFixed(2) + ' m' : o.meas.floor + ' cm'}`, x, yy + SZ()[1] * o.pxcm + 70 * u); }
  }

  // =====================================================================
  // ② Android：WebXR（同 ar.js 的 immersive-ar＋hit-test＋dom-overlay）
  // =====================================================================
  async function startXR() {
    const [THREE, M] = await T3();
    const [w, h] = SZ().map((v) => v / 100);
    const ov = document.createElement('div'); ov.className = 'xrov2';
    ov.innerHTML = `<div class="t" id="eaxT">慢慢移動手機，對著要裝冷氣的牆面找平面</div><div class="i" id="eaxI">機身 ${SZ().join('×')} cm｜臥室 ${roomOf()} 坪</div><div class="md"><button class="on" id="eaxM1">擺放</button><button id="eaxM2">量高度</button></div><div class="bt"><button class="x" id="eaxX">取消</button><button class="s" id="eaxS">放這裡</button></div>`;
    document.body.appendChild(ov);
    let s;
    try { s = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: ov } }); }
    catch (e) { ov.remove(); toast('這台手機不能開 AR，改用拍照擺放'); S.ea.mode = 'photo'; render(); return; }
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.xr.enabled = true; r.xr.setReferenceSpaceType('local'); await r.xr.setSession(s);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera();
    sc.add(new THREE.HemisphereLight(0xffffff, 0xbbbbbb, 2)); const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(1, 2, 1); sc.add(dl);
    const ret = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff })); ret.matrixAutoUpdate = false; ret.visible = false; sc.add(ret);
    const ac = M.buildAC(THREE, SZ()); ac.visible = false; sc.add(ac);
    const ref = await s.requestReferenceSpace('local'), viewer = await s.requestReferenceSpace('viewer'), hts = await s.requestHitTestSource({ space: viewer });
    const $ = (id) => document.getElementById(id), st = { mode: 'place', placed: false, hp: [], hit: null, top: null, floor: null };
    const info = () => { const t = st.top != null ? `｜上方留空 ${st.top} cm` : '', f = st.floor != null ? `｜離地 ${(st.floor / 100).toFixed(2)} m` : ''; $('eaxI').innerHTML = `機身 ${SZ().join('×')} cm｜臥室 ${roomOf()} 坪${t}${f}`; };
    const end = () => { try { s.end(); } catch (e) { } };
    s.addEventListener('end', () => { r.setAnimationLoop(null); ov.remove(); render(); });
    $('eaxX').onclick = end;
    $('eaxM1').onclick = () => { st.mode = 'place'; $('eaxM1').className = 'on'; $('eaxM2').className = ''; $('eaxS').textContent = st.placed ? '存到我家' : '放這裡'; $('eaxT').innerHTML = '對準牆面，按「放這裡」或點畫面重新擺'; };
    $('eaxM2').onclick = () => { if (!st.placed) { toast('先把冷氣放到牆上'); return; } st.mode = 'h'; st.hp = []; $('eaxM2').className = 'on'; $('eaxM1').className = ''; $('eaxS').textContent = '點這裡（天花板）'; $('eaxT').innerHTML = '準心對著<b>天花板</b>按一下，再對著<b>地面</b>按一下'; };
    const act = () => {
      const p = st.hit; if (!p) { toast('還沒找到平面，慢慢移動手機'); return; }
      if (st.mode === 'place') {
        if (st.placed && $('eaxS').textContent === '存到我家') { saveHome({ top: st.top, floor: st.floor, how: 'AR' }); end(); return; }
        if (Math.abs(p.n.y) > 0.6) { toast('請對準牆面（現在是地面或天花板）'); return; }
        ac.position.copy(p.pos); const tgt = p.pos.clone().add(p.n); tgt.y = p.pos.y; ac.lookAt(tgt); ac.visible = true; st.placed = true;
        $('eaxT').innerHTML = '<b>● 已貼在牆上</b>｜照實際大小顯示；點畫面可重新擺'; $('eaxS').textContent = '存到我家'; return;
      }
      st.hp.push(p.pos.y);
      if (st.hp.length === 1) { $('eaxS').textContent = '點這裡（地面）'; $('eaxT').innerHTML = '再對著<b>地面</b>按一下'; return; }
      const [ceil, floor] = st.hp, acTop = ac.position.y + h / 2, acBot = ac.position.y - h / 2;
      st.top = Math.max(0, Math.round((ceil - acTop) * 100)); st.floor = Math.max(0, Math.round((acBot - floor) * 100)); info();
      $('eaxM1').onclick(); toast(`上方留空 ${st.top} cm、離地 ${(st.floor / 100).toFixed(2)} m（估算）`);
    };
    $('eaxS').onclick = act;
    s.addEventListener('select', () => { if (st.mode === 'place' && st.placed) { const p = st.hit; if (p && Math.abs(p.n.y) <= 0.6) { ac.position.copy(p.pos); const tgt = p.pos.clone().add(p.n); tgt.y = p.pos.y; ac.lookAt(tgt); } } });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
    r.setAnimationLoop((t, frame) => {
      const hits = frame ? frame.getHitTestResults(hts) : [];
      if (hits.length) { const pose = hits[0].getPose(ref); m4.fromArray(pose.transform.matrix); m4.decompose(pv, q, sv); const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q); st.hit = { pos: pv.clone(), n }; ret.matrix.copy(m4); ret.visible = true; }
      else { st.hit = null; ret.visible = false; }
      r.render(sc, cam);
    });
    info();
  }

  // =====================================================================
  // ④ 怎麼量：半遮罩 3 步（12/02 公版統一：長輩家公版臥室 A_bed.jpg）
  // =====================================================================
  const WALLP = '86,64 206,133 206,94 86,25', FLOORP = '41,105 86,64 206,133 132,203';
  const MSK = (poly) => `<defs><mask id="eam"><rect width="250" height="271" fill="#fff"/><polygon points="${poly}" fill="#000"/></mask></defs><rect width="250" height="271" fill="rgba(0,0,0,.5)" mask="url(#eam)"/><polygon points="${poly}" fill="none" stroke="#FFD34D" stroke-width="3"/>`;
  const PIN = (a, b) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#F2B705" stroke-width="3" stroke-dasharray="6 4"/>` + [a, b].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="10" fill="#D4003C" stroke="#fff" stroke-width="2"/><text x="${p[0]}" y="${p[1] + 4}" font-size="11" fill="#fff" text-anchor="middle" font-weight="700">${i + 1}</text>`).join('');
  const XX = (x, y) => `<g stroke="#D4003C" stroke-width="4" stroke-linecap="round"><line x1="${x - 9}" y1="${y - 9}" x2="${x + 9}" y2="${y + 9}"/><line x1="${x + 9}" y1="${y - 9}" x2="${x - 9}" y2="${y + 9}"/></g><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="#D4003C" stroke-width="2"/>`;
  const HOW = {
    room: { n: '房間大小', steps: [
      ['先量臥室地板的長', '亮起來的是臥室地板；捲尺貼著牆腳，從這面牆量到對面牆', MSK(FLOORP)],
      ['再量另一邊的寬', '長 × 寬 ÷ 3.3 就是坪數；從 <b>1</b> 量到 <b>2</b> 是寬', PIN([92, 69], [200, 130])],
      ['不要量到衣櫃前面就停', '衣櫃、床頭櫃擋住也要量到牆，坪數才準', PIN([46, 101], [86, 66]) + XX(105, 86) + XX(64, 118)],
    ] },
    wall: { n: '牆寬', steps: [
      ['站到要裝冷氣的那面牆前', '亮起來的就是要量的牆', MSK(WALLP)],
      ['從左邊牆角拉到右邊牆角', '捲尺貼牆，從 <b>1</b> 拉到 <b>2</b>；在天花板下約 30 cm 的高度量（冷氣裝在那裡）', PIN([90, 34], [202, 98])],
      ['不要量到窗框或衣櫃邊', '實際能用的寬度會比較小；遇到窗框、衣櫃，量到它們旁邊為止', PIN([90, 34], [202, 98]) + XX(149, 59) + XX(105, 86)],
    ] },
    ceil: { n: '天花板高度', steps: [
      ['站到要裝冷氣的那面牆前', '量的是這面牆的地面到天花板', MSK(WALLP)],
      ['從地面拉到天花板', '捲尺從地面 <b>1</b> 往上拉到天花板 <b>2</b>，拉直不要斜', PIN([189, 123], [189, 84])],
      ['有樑的話量到樑底', '冷氣要裝在樑下面，量到樑底上方才夠空間', PIN([189, 123], [189, 84]) + XX(189, 72)],
    ] },
  };
  function howSheet() {
    const old = document.getElementById('eaHow'); if (old) old.remove();
    const m = S.ea && S.ea.man; if (!m || !m.how) return;
    const H = HOW[m.how], i = m.hs || 0, [t, x, svg] = H.steps[i];
    const d = document.createElement('div'); d.className = 'eahm'; d.id = 'eaHow';
    d.innerHTML = `<div class="mk" data-eh="skip"></div><div class="eash" role="dialog" aria-label="怎麼量｜${H.n}"><div class="dots">${[0, 1, 2].map((k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><button class="skip" data-eh="skip">我會量了</button><div class="stn">怎麼量｜${H.n}　${i + 1}／3</div><h4>${t}</h4>
      <div class="gi"><img src="home/tpl/A_bed.jpg" alt="長輩家公版臥室"><svg viewBox="0 0 250 271">${svg}</svg></div><p class="tx">${x}</p>
      <div class="nb">${i ? '<button class="a" data-eh="prev">上一步</button>' : ''}<button class="b" data-eh="${i === 2 ? 'done' : 'next'}">${i === 2 ? '量好了，填數字' : '下一步'}</button></div></div>`;
    (document.getElementById('view') || document.body).appendChild(d);
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-eh]'); if (!b) return; e.stopPropagation(); const k = b.dataset.eh;
      if (k === 'next') { m.hs = Math.min(2, i + 1); howSheet(); return; }
      if (k === 'prev') { m.hs = Math.max(0, i - 1); howSheet(); return; }
      const f = m.how; m.how = null; m.hs = 0; d.remove(); const inp = document.querySelector(`[data-eam="${f}"]`); if (inp) { inp.focus(); inp.select(); }
    });
  }

  // =====================================================================
  // 畫面
  // =====================================================================
  V.esar = () => {
    const ea = S.ea || (S.ea = { mode: 'pick', ph: { step: 'ruler', ruler: [], ref: REF_CM }, man: { room: '', wall: '', ceil: '', how: null, hs: 0 }, res: { src: 'tpl', wall: [] } });
    const p = P(), ph = ea.ph, man = ea.man, res = ea.res;
    if (!man.room) { const a = S.hh && S.hh.assessment && S.hh.assessment.measures; man.room = (a && a.room_ping) || 4.2; man.roomFrom = true; }
    // ---- 選方式 ----
    if (ea.mode === 'pick') {
      return `${head('AR 放現場', 1)}<div class="scroll" style="padding-top:12px;background:#F4F2F0"><div class="s54hero"><div data-es3d="1" style="height:200px;position:relative"></div></div><div class="s54cap">示意模型；正式版沿用「AR 家的魔法秀」模型，需全國電子授權</div><div class="s54sec"><div class="t">${esc(p.n.replace(/\s+[A-Z0-9-]{4,}$/, ''))}</div><p class="d">${esc((p.n.match(/\s([A-Z0-9-]{4,})$/) || [])[1] || '')}${(p.n.match(/\s([A-Z0-9-]{4,})$/) || [])[1] ? '｜' : ''}機身 ${p.size.join('×')} cm<br>照實際大小放進${EN()}家</p></div><div class="eapick">
        <button data-ea="xr" class="${xrOK ? 'rec' : ''}" ${xrOK ? '' : 'disabled'}><span style="flex:1"><b>開相機 AR</b><small>${xrOK ? '冷氣照實際大小貼在牆上，可以量上方留空、離地' : '這台手機不支援（Android Chrome 才能用）'}</small></span><span class="st">${xrOK ? '建議' : '不能用'}</span></button>
        <label class="pb ${xrOK ? '' : 'rec'}" data-eapb="1"><input type="file" accept="image/*" capture="environment" data-eaf="ruler" hidden><span style="flex:1"><b>拍照擺放</b><small>牆邊放一把尺拍一張，點尺上兩個刻度定比例（iPhone 也能用）</small></span><span class="st">${xrOK ? '選擇' : '建議'}</span></label>
        <button data-ea="man"><span style="flex:1"><b>手動輸入尺寸</b><small>開不了相機時，用捲尺量 3 個數字</small></span><span class="st">選擇</span></button></div>
        <div class="eanote">照片只在手機裡處理，不上傳；量測為估算，最後以師傅到府確認為準</div></div>`;
    }
    // ---- ③ 照片＋尺 ----
    if (ea.mode === 'photo') {
      const steps = [['ruler', '1 定比例'], ['place', '2 擺冷氣'], ['height', '3 量高度']], si = steps.findIndex((x) => x[0] === ph.step);
      const bar = `<div class="eastp">${steps.map(([k, l], i) => `<span class="${i < si || ph.step === 'done' ? 'ok' : i === si ? 'on' : ''}">${l}${i < si || ph.step === 'done' ? ' ✓' : ''}</span>`).join('')}</div>`;
      if (!photo) return `${head('AR 放現場｜拍照擺放')}<div class="scroll" style="padding-top:0;background:#F4F2F0">${bar}<div class="eafm" style="text-align:center"><h4>拍一張要裝冷氣的牆</h4><p>牆邊放一把尺（或捲尺拉出 10 cm），正對牆面拍效果最好</p>
        <label class="btn" style="display:block;margin-top:12px;text-align:center;cursor:pointer">拍照<input type="file" accept="image/*" capture="environment" data-eaf="ruler" hidden></label><label class="btn ghost" style="display:block;text-align:center;cursor:pointer">從相簿選<input type="file" accept="image/*" data-eaf="ruler" hidden></label></div><div class="eanote" style="margin-top:10px">照片只在手機裡處理，不上傳、不存</div></div>`;
      const hint = ph.step === 'ruler' ? `點尺上兩個刻度（${ph.ruler.length}／2），兩點相差 <input type="number" step="0.5" value="${ph.ref}" data-earef="1" aria-label="兩點相差幾公分"> cm`
        : ph.step === 'place' ? '冷氣已照實際比例出現，用手指拖到想裝的位置' : ph.step === 'height' ? `點<b>天花板</b>，再點<b>地面</b>（${ph.hp.length}／2）` : `上方留空 ${ph.meas.top} cm、離地 ${(ph.meas.floor / 100).toFixed(2)} m（估算，約 ±3～5 cm）`;
      const f = fit(roomOf());
      const ab = ph.step === 'ruler' ? '<button class="a" data-ea="rephoto">換一張照片</button><button class="b" data-ea="rclear">重點</button>'
        : ph.step === 'place' ? '<button class="a" data-ea="rclear">重新定比例</button><button class="b" data-ea="toh">下一步：量高度</button>'
          : ph.step === 'height' ? '<button class="a" data-ea="hskip">先不量</button><button class="b" data-ea="hclear">重點</button>' : '<button class="a" data-ea="toplace">重新擺</button><button class="b" data-ea="save">存到我家</button>';
      return `${head('AR 放現場｜拍照擺放')}${bar}<div class="eahint">${hint}</div><div class="eaph"><canvas id="eaC" data-eac="ph"></canvas></div>${ph.step === 'done' && f ? `<div class="eares"><b class="lv">${f.lv}</b>｜${f.txt}</div>` : ''}<div class="eaab">${ab}</div>`;
    }
    // ---- ④ 手動輸入 ----
    if (ea.mode === 'man') {
      const wall = +man.wall, ceil = +man.ceil, w = SZ()[0];
      const wq = wall ? (wall >= w + 20 ? `<div class="eaqh">放得下：機身 ${w} cm，左右各留 ${Math.floor((wall - w) / 2)} cm</div>` : `<div class="eaqh r">太窄：機身 ${w} cm，左右至少要各留 10 cm</div>`) : '';
      const cq = ceil ? (ceil >= 220 ? `<div class="eaqh">冷氣上方留 15 cm，離地約 ${((ceil - 15 - SZ()[1]) / 100).toFixed(2)} m</div>` : '<div class="eaqh r">天花板偏低，請門市店員到府確認</div>') : '';
      const fl = (k, l, u, extra, q) => `<div class="eafl"><label>${l}${extra || ''}</label><div><input type="number" inputmode="decimal" data-eam="${k}" value="${esc(man[k])}" placeholder="輸入${u === '坪' ? '坪數' : '公分'}"><span>${u}</span><button class="how" data-ea="how" data-k="${k}">怎麼量？</button></div>${q || ''}</div>`;
      return `${head('手動輸入尺寸')}<div class="scroll" style="padding-top:0;background:#F4F2F0"><div class="eafm"><h4>量這三項就能判斷</h4><p>做過居家評估的數字會自動帶入，只要量缺的</p>
        ${fl('room', '房間大小', '坪', man.roomFrom ? '<i>已從居家評估帶入</i>' : '')}${fl('wall', '想裝的那面牆寬度', 'cm', '', wq)}${fl('ceil', '天花板高度（有樑量到樑底）', 'cm', '', cq)}
        <div class="eatip">手邊沒有捲尺？可以到門市借，或請門市店員到府量</div></div><div style="height:12px"></div></div><div class="eaab"><button class="a" data-ea="pick">改用 AR 量</button><button class="b" data-ea="res" ${wall && ceil && man.room ? '' : 'disabled'}>看結果</button></div>`;
    }
    // ---- ⑤ 結果：擺進你家 ----
    if (ea.mode === 'res') {
      const f = fit(roomOf()), useP = res.src === 'photo';
      let hint;
      if (useP && !photo) hint = '選一張要裝冷氣那面牆的照片（正對牆面拍效果最好）';
      else if (useP && res.wall.length < 2) hint = `點牆的<b>左右兩端</b>（靠近天花板），用牆寬 ${man.wall} cm 定比例（${res.wall.length}／2）`;
      else hint = '可以拖曳冷氣換位置';
      return `${head('結果｜擺進你家')}<div class="easw"><button data-ea="src" data-v="photo" aria-pressed="${useP}">用我的照片</button><button data-ea="src" data-v="tpl" aria-pressed="${!useP}">用公版場景</button></div><div class="eahint">${hint}</div>
        <div class="eaph">${useP && !photo ? `<div class="eafm" style="text-align:center;margin-top:30px"><label class="btn" style="display:block;text-align:center;cursor:pointer">拍照<input type="file" accept="image/*" capture="environment" data-eaf="wall" hidden></label><label class="btn ghost" style="display:block;text-align:center;cursor:pointer">從相簿選<input type="file" accept="image/*" data-eaf="wall" hidden></label><p style="margin-top:6px">照片只在手機裡處理，不上傳</p></div>` : '<canvas id="eaC" data-eac="res"></canvas>'}</div>
        ${f ? `<div class="eares"><b class="lv">${f.lv}</b>｜${f.txt}｜牆寬 ${man.wall} cm、天花板 ${man.ceil} cm</div>` : ''}<div class="eaab"><button class="a" data-ea="man">改尺寸</button><button class="b" data-ea="save">存到我家</button></div>`;
    }
    return '';
  };

  // ---------- canvas 繪製（每次 render 後） ----------
  function paint() {
    const c = document.getElementById('eaC'); if (!c || !S.ea) return;
    const ea = S.ea, ph = ea.ph, man = ea.man, res = ea.res;
    if (c.dataset.eac === 'ph' && photo) {
      const o = { ruler: ph.ruler, ref: ph.ref };
      if (ph.pxcm) { o.pxcm = ph.pxcm; o.ac = ph.ac; o.hp = ph.hp; o.meas = ph.meas; }
      (ph.pxcm && !acImg ? acFront() : Promise.resolve()).then(() => drawScene(c, photo, o));
      return;
    }
    if (c.dataset.eac === 'res') {
      const ceil = +man.ceil || 260, h = SZ()[1];
      if (res.src === 'photo' && photo) {
        const o = { wall: res.wall, wallCm: man.wall };
        if (res.wall.length === 2) {
          const pxcm = Math.hypot(res.wall[0][0] - res.wall[1][0], res.wall[0][1] - res.wall[1][1]) / (+man.wall || 300), lineY = Math.min(res.wall[0][1], res.wall[1][1]);
          if (!res.ac) res.ac = { x: (res.wall[0][0] + res.wall[1][0]) / 2, y: lineY + 15 * pxcm };
          const top = Math.max(0, Math.round((res.ac.y - lineY) / pxcm));
          Object.assign(o, { pxcm, ac: res.ac, meas: { top, floor: Math.max(0, Math.round(ceil - top - h)) } }); res.pxcm = pxcm; res.meas = o.meas;
        }
        acFront().then(() => drawScene(c, photo, o));
      } else {
        Promise.all([loadTpl(), acFront()]).then(([im]) => {
          const k = im.width / 768, pxcm = TPL.pxcm * k, floorCm = ceil - 15 - h;
          if (!res.tac) res.tac = { x: TPL.cx * k, y: TPL.floorY * k - (floorCm + h) * pxcm };
          const fl = Math.round((TPL.floorY * k - res.tac.y) / pxcm - h), tp = Math.max(0, Math.round(ceil - fl - h));
          res.meas = { top: tp, floor: Math.max(0, fl) };
          drawScene(c, im, { pxcm, ac: res.tac, meas: res.meas });
        }).catch(() => { });
      }
    }
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v) => { if (v === 'esar') { paint(); howSheet(); } else { const h = document.getElementById('eaHow'); if (h) h.remove(); } });

  // ---------- 點擊、拖曳 ----------
  const cxy = (e, c) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  let drag = null;
  document.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('#eaC'); if (!c || !S.ea) return;
    const ea = S.ea, [x, y] = cxy(e, c);
    if (c.dataset.eac === 'ph') {
      const ph = ea.ph;
      if (ph.step === 'ruler') { ph.ruler.push([x, y]); if (ph.ruler.length === 2) { const d = Math.hypot(ph.ruler[0][0] - ph.ruler[1][0], ph.ruler[0][1] - ph.ruler[1][1]); if (d < 20) { ph.ruler = []; toast('兩點太近，請點尺上離遠一點的兩個刻度'); } else { ph.pxcm = d / (+ph.ref || REF_CM); ph.ac = { x: c.width / 2, y: c.height * 0.25 }; ph.step = 'place'; } } render(); return; }
      if (ph.step === 'place' || ph.step === 'done') { drag = { o: ph.ac, dx: x - ph.ac.x, dy: y - ph.ac.y, c }; c.setPointerCapture(e.pointerId); return; }
      if (ph.step === 'height') { ph.hp.push([x, y]); if (ph.hp.length === 2) { const [a, b] = ph.hp, ceilY = Math.min(a[1], b[1]), floorY = Math.max(a[1], b[1]), h = SZ()[1]; ph.meas = { top: Math.max(0, Math.round((ph.ac.y - ceilY) / ph.pxcm)), floor: Math.max(0, Math.round((floorY - ph.ac.y) / ph.pxcm - h)) }; ph.step = 'done'; } render(); return; }
    }
    if (c.dataset.eac === 'res') {
      const res = ea.res;
      if (res.src === 'photo' && res.wall.length < 2) { res.wall.push([x, y]); if (res.wall.length === 2 && Math.hypot(res.wall[0][0] - res.wall[1][0], res.wall[0][1] - res.wall[1][1]) < 20) { res.wall = []; toast('兩點太近，請點牆的左右兩端'); } res.ac = null; render(); return; }
      const o = res.src === 'photo' ? res.ac : res.tac; if (o) { drag = { o, dx: x - o.x, dy: y - o.y, c }; c.setPointerCapture(e.pointerId); }
    }
  }, true);
  document.addEventListener('pointermove', (e) => { if (!drag) return; const [x, y] = cxy(e, drag.c); drag.o.x = x - drag.dx; drag.o.y = y - drag.dy; paint(); });
  document.addEventListener('pointerup', () => { if (drag) { drag = null; const ea = S.ea; if (ea && ea.ph && ea.ph.step === 'done') ea.ph.meas = null, ea.ph.step = 'height', ea.ph.hp = []; render(); } });

  document.addEventListener('change', (e) => {
    const t = e.target.closest('[data-eaf]'); if (!t || !t.files || !t.files[0]) return;
    const k = t.dataset.eaf, ea = S.ea;
    fromFile(t.files[0], () => { if (k === 'ruler') { ea.mode = 'photo'; ea.ph = { step: 'ruler', ruler: [], ref: ea.ph.ref || REF_CM, hp: [] }; } else { ea.res.wall = []; ea.res.ac = null; } render(); });
  }, true);
  document.addEventListener('input', (e) => {
    const t = e.target.closest('[data-eam],[data-earef]'); if (!t || !S.ea) return;
    if (t.dataset.earef) { S.ea.ph.ref = +t.value || REF_CM; return; }
    const m = S.ea.man; m[t.dataset.eam] = t.value; if (t.dataset.eam === 'room') m.roomFrom = false;
    const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0, k = t.dataset.eam, pos = t.selectionStart;
    render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; const n = document.querySelector(`[data-eam="${k}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { } }
  }, true);

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ea]'); if (!t || t.disabled || !S.ea) return;
    const a = t.dataset.ea, ea = S.ea;
    e.stopPropagation();
    if (a === 'back') { if (ea.mode === 'pick') { S.stack.pop(); render(); } else if (ea.mode === 'res') { ea.mode = 'man'; render(); } else { ea.mode = 'pick'; render(); } return; }
    if (a === 'xr') { startXR().catch((er) => toast('開不了 AR：' + er.message)); return; }
    if (a === 'man') { ea.mode = 'man'; render(); return; }
    if (a === 'pick') { ea.mode = 'pick'; render(); return; }
    if (a === 'how') { ea.man.how = t.dataset.k; ea.man.hs = 0; howSheet(); return; }
    if (a === 'res') { ea.mode = 'res'; ea.res.src = photo ? 'photo' : 'tpl'; ea.res.tac = null; render(); return; }
    if (a === 'src') { ea.res.src = t.dataset.v; render(); return; }
    if (a === 'rephoto') { photo = null; ea.ph = { step: 'ruler', ruler: [], ref: ea.ph.ref, hp: [] }; render(); return; }
    if (a === 'rclear') { ea.ph.ruler = []; ea.ph.pxcm = null; ea.ph.step = 'ruler'; ea.ph.hp = []; ea.ph.meas = null; render(); return; }
    if (a === 'toh') { ea.ph.step = 'height'; ea.ph.hp = []; render(); return; }
    if (a === 'hclear') { ea.ph.hp = []; render(); return; }
    if (a === 'hskip' || a === 'toplace') { ea.ph.step = 'place'; ea.ph.hp = []; ea.ph.meas = null; render(); return; }
    if (a === 'save') {
      const m = ea.mode === 'photo' ? ea.ph.meas : ea.res.meas;
      saveHome({ top: m ? m.top : null, floor: m ? m.floor : null, how: ea.mode === 'photo' ? '照片＋尺' : (ea.res.src === 'photo' ? '照片＋牆寬' : '手動'), wall: +ea.man.wall || null, ceil: +ea.man.ceil || null, room: roomOf() });
      S.stack.pop(); render(); return;
    }
  }, true);
  window.JJJSHOPAR = { acFront, startXR, HOW };
})();
