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
  const BY = SH.BY, V3 = '20261223s129';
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
  // S105：揪夜安商品的簡單 3D 外型（示意，不是廠商 3D 檔；比例照商品規格），可開關燈
  function buildNight(THREE, sku, lit) {
    const g = new THREE.Group(), mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o));
    const glow = (c) => mat(lit ? 0xfff1c9 : c, { emissive: lit ? 0xffd27a : 0x000000, emissiveIntensity: lit ? 1.1 : 0, roughness: 0.3 });
    const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx; o.rotation.z = rz; g.add(o); return o; };
    if (sku === 'light') { add(new THREE.BoxGeometry(1.2, 0.8, 0.28), mat(0xf6f6f4)); add(new THREE.BoxGeometry(1.06, 0.5, 0.02), glow(0xe9e9e6), 0, 0.08, 0.15); add(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 32), mat(0xcfcfcc, { roughness: 0.2 }), -0.05, -0.25, 0.155, Math.PI / 2); }
    else if (sku === 'strip') { add(new THREE.BoxGeometry(1.9, 0.07, 0.03), glow(0xdedbd6), 0, 0.1, 0); add(new THREE.BoxGeometry(0.22, 0.12, 0.06), mat(0x2b2b2b), -0.6, -0.25, 0); add(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 12), mat(0x333333), -0.82, -0.05, 0, 0, 0.9); }
    else if (sku === 'mat') { add(new THREE.BoxGeometry(1.5, 0.04, 0.95), mat(0xcfd8dc)); for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), mat(0xb7c3c8), i * 0.11, 0.03, j * 0.1); g.rotation.x = 0.5; }
    else if (sku === 'rail') { add(new THREE.CylinderGeometry(0.045, 0.045, 1.4, 24), mat(0xf4f3f5, { roughness: 0.35 }), 0, 0, 0.18, 0, Math.PI / 2); [-0.62, 0.62].forEach((x) => { add(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 16), mat(0xf4f3f5, { roughness: 0.35 }), x, 0, 0.09, Math.PI / 2); add(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24), mat(0xf4f3f5, { roughness: 0.35 }), x, 0, 0, Math.PI / 2); }); }
    else if (sku === 'wizsensor') { add(new THREE.BoxGeometry(0.6, 0.6, 0.2), mat(0xf4f4f2)); add(new THREE.SphereGeometry(0.16, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xeeeeec, { roughness: 0.15 }), 0, 0.02, 0.1, Math.PI / 2); }
    else if (sku === 'wizbulb') { add(new THREE.SphereGeometry(0.42, 40, 24), glow(0xf3f3f0), 0, 0.25, 0); add(new THREE.CylinderGeometry(0.2, 0.26, 0.28, 32), mat(0xf4f4f2), 0, -0.2, 0); add(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 24), mat(0xb9b9b9, { metalness: 0.7, roughness: 0.3 }), 0, -0.46, 0); }
    else if (sku === 'callbell') { add(new THREE.BoxGeometry(0.5, 0.62, 0.14), mat(0xf4f4f2), -0.42, 0, 0); add(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 32), mat(0xD4003C), -0.42, 0.02, 0.09, Math.PI / 2); add(new THREE.BoxGeometry(0.62, 0.8, 0.2), mat(0xeceae6), 0.42, 0, 0); add(new THREE.BoxGeometry(0.4, 0.22, 0.01), mat(0x9a9a9a), 0.42, 0.18, 0.105); }
    return g;
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => {
    const h = el.querySelector('[data-es3d]'); if (!h) return;
    T3().then(([THREE, M]) => {
      if (!h.isConnected) return;
      const W = h.clientWidth || 360, H = h.clientHeight || 300;
      const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W, H); r.toneMapping = THREE.ACESFilmicToneMapping;
      h.prepend(r.domElement);
      const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff8ee, 0xb0a690, 1.9)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 2, 2.5); sc.add(dl);
      const ns = BY[h.dataset.es3d] && !BY[h.dataset.es3d].size ? h.dataset.es3d : null; // 冷氣以外：揪夜安商品外型
      const ac = ns ? buildNight(THREE, ns, !S.es3doff) : M.buildAC(THREE, SZ()); if (ns) ac.scale.setScalar(0.62); else ac.position.set(0, 0, -0.12); sc.add(ac);
      if (ns && !S.es3doff && ['light', 'strip', 'wizbulb'].includes(ns)) { const pl = new THREE.PointLight(0xffc870, 2.2, 3); pl.position.set(0, 0, 0.8); sc.add(pl); }
      const cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 20);
      const st = { yaw: ns ? -0.45 : -0.55, pitch: ns ? 0.12 : 0.06, dist: ns ? 2.1 : 1.9 };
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
.xrov2 .hit{position:absolute;inset:0}.xrov2 .cx{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-14px 0 0 -14px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px rgba(0,0,0,.35);display:none;pointer-events:none}
.xrov2 .ch{position:absolute;left:12px;right:12px;top:78px;display:flex;gap:6px;flex-wrap:wrap}.xrov2 .ch span{border-radius:12px;padding:3px 9px;font-size:12px;font-weight:700}.xrov2 .ch .ok{background:#E3F1E8;color:#1E6B3A}.xrov2 .ch .wait{background:#FBF0D9;color:#7A5300}.xrov2 .ch .nx{background:#fff;color:#3A3333}
.xrov2 .i{top:auto;bottom:118px}.xrov2 .i .red{color:#A3122A;font-weight:700}.xrov2 .md{right:12px}.xrov2 .md .lnk{margin-left:auto;background:rgba(255,211,77,.95);color:#3A3333;font-weight:700}
.xrov2 .lb,.xrov2 .yl,.xrov2 .tip{position:absolute;transform:translate(-50%,-50%);border-radius:8px;white-space:nowrap;display:none;pointer-events:none}.xrov2 .lb{background:#fff;color:#1F1A1A;padding:3px 8px;font-size:12px;font-weight:700}.xrov2 .lb.red{background:#FBE3E6;color:#A3122A}.xrov2 .lb.pd{background:#7FE3FF;color:#0B2A33}
.xrov2 .yl{background:#FFD34D;color:#3A3333;padding:2px 7px;font-size:11.5px}.xrov2 .tip{background:rgba(0,0,0,.55);color:#fff;padding:2px 7px;font-size:11px}
.xrov2 .bt .s:disabled{background:#E9A3B0}
.xrov2 .sh{position:absolute;inset:0;background:rgba(0,0,0,.35);display:none}.xrov2 .sh .bx{position:absolute;left:8px;right:8px;bottom:8px;background:#fff;color:#1F1A1A;border-radius:18px;padding:14px 14px 16px;font-size:13px}
.xrov2 .sh b{font-size:15px}.xrov2 .sh p{color:#4A4242;line-height:1.6;margin:4px 0 10px}.xrov2 .sh button{display:block;width:100%;font:inherit;border-radius:12px;padding:10px 0;margin-top:8px;border:1px solid #D9D2CF;background:#fff;text-align:center}
.xrov2 .sh .p{background:#D4003C;color:#fff;border:0;font-weight:700}.xrov2 .sh .g{border:0;color:#6B6262}.xrov2 .sh input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;border:1px solid #D9D2CF;border-radius:12px;padding:9px 12px;margin-top:8px}
`; document.head.appendChild(s);
  }

  // =====================================================================
  // 共用：頁首、存到我家
  // =====================================================================
  // S54：頁首改成「‹ 返回｜標題｜大字」；選方式頁的授權說明改放大圖下一行灰字，其他步驟維持原本的橫條
  const head = (t, pick) => `<div class="top"><button class="back" data-ea="back" aria-label="返回上一頁">‹ 返回</button><h1>${t}</h1><button class="aplus" data-a="big" aria-pressed="${S.big}">大字</button></div>`;
  function saveHome(extra) {
    const p = P(), H = LS('jjj_es_home') || []; if (!H.includes(p.sku)) H.push(p.sku); LS('jjj_es_home', H);
    // S111（12/18）：量到的尺寸改存進這個家的 home_dims（store14.js），不再只存這台手機（原 jjj_es_meas）
    const xx = extra || {}, DM = J.DIMS, hid = S.hh && S.hh.household && S.hh.household.id;
    // S111-6：尺寸存到「存到我家」選的家與空間（原本固定臥室）；沒有抽屜才直接存臥室
    const dimsTo = (h, room) => {
      if (!DM || !h) return;
      const ms = xx.how === 'AR' ? 'ar' : /照片/.test(xx.how || '') ? 'photo' : 'manual', it = []; // 牆寬、天花板（非 AR）是手動輸入的
      const put = (key, v, src, sku) => { if (v != null && isFinite(+v) && +v > 0) it.push({ key, value: +v, src, room, sku: sku || null }); };
      put('wall_w_cm', xx.wall, 'manual'); put('ceil_cm', xx.ceil, xx.how === 'AR' ? 'ar' : 'manual');
      put('corner_cm', xx.corner, ms); put('top_gap_cm', xx.top, ms, p.sku); put('floor_gap_cm', xx.floor, ms, p.sku);
      if (it.length) return DM.save(h, it).then(() => { if (S.ea) S.ea.room = room; }).catch(() => null);
    };
    // S89：改開共用「存到我家」抽屜，存進我家清單（門市店員看得到）；AR 量到的尺寸一起存
    const x = extra || {}, J9 = window.JJJ && window.JJJ.S89, sp = J9 && J9.SPACES.includes(x.room) ? x.room : (S.ea && S.ea.room && J9 && J9.SPACES.includes(S.ea.room) ? S.ea.room : '臥室');
    const meas = { wall: x.wall || null, top: x.top != null ? x.top : null, ceil: x.ceil || null };
    if (J9) J9.open({ sku: p.sku, src: 'AR 量好', space: sp, qty: 1, edit: true, meas, dims: true, done: async (r, o) => { if (r && !r.removed) await dimsTo((r.hid || (o && o.hid) || hid), (r.space || (o && o.space) || sp)); render(); } });
    else { dimsTo(hid, '臥室'); toast('已存到我家'); }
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
    if (o.ruler) { o.ruler.forEach(([x, y]) => dot(x, y, '#2E7D4F')); if (o.ruler.length === 2) { line(o.ruler, '#2E7D4F'); label(`尺上兩點 ${o.ref} cm`, o.ruler[0][0], o.ruler[0][1] + 18 * u); } }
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
  // 2026/12/12 E1「白牆也能放」第三版（示意總表 E1，使用者確認）：手機只需認得地面，
  // ① 找地面 ② 點牆腳（②-2 可再點旁邊牆腳算牆角）③ 往上量到天花板 ④ 冷氣照高度貼上牆，沿牆上下左右拖曳
  // S129（12/23）：冷氣貼平牆面。手機認得出牆（plane-detection）就用那面牆的方向；認不出來，②之後多點一個同一面牆的牆腳。冷氣在牆上有影子
  // ⑤ 整面牆腳被擋住：改用拍照擺放／自己輸入天花板高度。數學在 acmodel.js 的 ARW（有單元測試）。
  const xrOverlayEl = () => {
    const ov = document.createElement('div'); ov.className = 'xrov2';
    ov.innerHTML = `<div class="hit" id="eaxHit"></div><div class="cx" id="eaxCX"></div>
    <div class="t" id="eaxT">先往下照<b>地面</b>，左右慢慢移動；找到地面後再抬起來對牆</div>
    <div class="ch" id="eaxCH"><span id="eaxF" class="wait">地面：還在找</span><span id="eaxN" class="nx">下一步：點牆腳</span></div>
    <div class="lb" id="eaxLG"></div><div class="lb" id="eaxLF"></div><div class="yl" id="eaxLC"></div><div class="tip" id="eaxTP"></div><div class="yl" id="eaxYL"></div><div class="lb" id="eaxLH"></div><div class="lb pd" id="eaxPW"></div><div class="lb pd" id="eaxPH"></div>
    <div class="md"><button id="eaxB" class="lnk">整面牆腳都被擋住？</button></div>
    <div class="i" id="eaxI"></div>
    <div class="bt"><button class="x" id="eaxX">取消</button><button class="s" id="eaxS" disabled>下一步</button></div>
    <div class="sh" id="eaxSH"><div class="bx"><b>整面牆腳都被擋住？</b><p>床、衣櫃把整面牆的牆腳都擋住時，手機量不到高度。可以改用：</p>
      <button class="p" id="eaxP">改用拍照擺放</button><button id="eaxH">自己輸入天花板高度</button>
      <div id="eaxHB" style="display:none"><input id="eaxHI" type="number" inputmode="decimal" step="0.01" min="2" max="4" placeholder="天花板高度（公尺），例如 2.65"><button class="p" id="eaxHO">用這個高度</button></div>
      <button class="g" id="eaxC">回去點牆腳</button></div></div>`;
    return ov;
  };
  // S111（12/18）：pre＝{ ceil: 公尺 }，帶入上次量的天花板高度，點完牆腳直接放冷氣，不用再量
  async function startXR(pre) {
    const PRE = pre && pre.ceil >= 2 && pre.ceil <= 4 ? pre : null;
    const [THREE, M] = await T3();
    const A = M.ARW, SIZE = SZ(), [W, H] = SIZE.map((v) => v / 100), cm = (m) => Math.round(m * 100);
    const ov = xrOverlayEl(); document.body.appendChild(ov);
    const $ = (id) => document.getElementById(id);
    let s;
    try { s = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay', 'plane-detection'], domOverlay: { root: ov } }); }
    catch (e) { ov.remove(); toast('這台手機不能開 AR，改用拍照擺放'); S.ea.mode = 'photo'; render(); return; }
    const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(window.devicePixelRatio); r.xr.enabled = true; r.xr.setReferenceSpaceType('local'); await r.xr.setSession(s);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera();
    sc.add(new THREE.HemisphereLight(0xffffff, 0xbbbbbb, 2)); const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(1, 2, 1); sc.add(dl, dl.target);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024); Object.assign(dl.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.1, far: 5 }); dl.shadow.radius = 8; dl.shadow.normalBias = 0.01;
    const YEL = 0xffd34d, UP = new THREE.Vector3(0, 1, 0);
    const ret = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff })); ret.matrixAutoUpdate = false; ret.visible = false; sc.add(ret);
    const ac = M.buildAC(THREE, SIZE); ac.visible = false; sc.add(ac);
    ac.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const BACK = 0.012; // 機身背面的圓角厚度：往前移這麼多，背面才剛好貼在牆上
    const wsh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.ShadowMaterial({ opacity: 0.3, depthWrite: false })); wsh.position.z = -BACK + 0.002; wsh.receiveShadow = true; ac.add(wsh); // 牆上的影子（牆本身是相機畫面）
    const MAXD = 80, dpos = new Float32Array(MAXD * 3); let dn = 0; // 地面白點，表示正在辨識
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3)); dg.setDrawRange(0, 0);
    sc.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.02 })));
    const mkLine = () => { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]); const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: YEL, dashSize: 0.06, gapSize: 0.04 })); l.visible = false; sc.add(l); return l; };
    const baseLine = mkLine(), sideLine = mkLine();
    const setLine = (l, a, b) => { l.geometry.setFromPoints([a, b]); l.computeLineDistances(); l.visible = true; };
    const yMat = new THREE.MeshBasicMaterial({ color: YEL });
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 8), yMat); rod.visible = false; sc.add(rod);
    const dotB = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), yMat); dotB.visible = false; sc.add(dotB);
    const dotT = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); dotT.visible = false; sc.add(dotT);
    const corner = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 8), yMat); corner.visible = false; sc.add(corner);
    const dim = mkLine(); dim.material = new THREE.LineBasicMaterial({ color: YEL });
    const ref = await s.requestReferenceSpace('local'), viewer = await s.requestReferenceSpace('viewer');
    let hts;
    try { hts = await s.requestHitTestSource({ space: viewer, entityTypes: ['plane', 'point'] }); } catch (e) { hts = await s.requestHitTestSource({ space: viewer }); }
    // B 牆腳點；N 牆面朝向；SD 沿牆方向；cornerT 牆角在 SD 上的位置；ceilH 天花板高度（相對地面，公尺）
    const X = { phase: 'floor', floorY: null, nF: 0, hit: null, kind: null, B: null, N: null, SD: null, cornerT: null, ceilH: null, rulerH: 2.4, x: 0, bottom: 0, atTop: false, camPos: new THREE.Vector3(), camDir: new THREE.Vector3() };
    const setT = (h) => { $('eaxT').innerHTML = h; };
    const btn = (x, sTxt, on) => { $('eaxX').textContent = x; $('eaxS').textContent = sTxt; $('eaxS').disabled = !on; };
    const hideLabels = () => ['eaxLG', 'eaxLF', 'eaxLC', 'eaxTP', 'eaxYL', 'eaxLH', 'eaxPW', 'eaxPH'].forEach((k) => { $(k).style.display = 'none'; });
    const info = () => {
      let t = '';
      if (X.phase === 'placed') { const g = cm(A.gap(X.ceilH, X.bottom, H)), d = A.distCorner(X.x, X.cornerT, W); t = `離地 ${X.bottom.toFixed(2)} m｜上方留空 <span class="${X.atTop ? 'red' : ''}">${g}</span> cm${d != null ? `｜距牆角 ${cm(d)} cm` : ''}<br>`; }
      else if (X.ceilH != null) t = `天花板 ${X.ceilH.toFixed(2)} m<br>`;
      $('eaxI').innerHTML = `${t}機身 ${SIZE.join('×')} cm｜${esc((S.ea && S.ea.room) || '臥室')} ${roomOf()} 坪`;
    };
    const phase = (p) => {
      X.phase = p; hideLabels(); $('eaxCX').style.display = p === 'height' ? 'block' : 'none';
      $('eaxCH').style.display = p === 'floor' ? 'flex' : 'none';
      $('eaxB').style.display = (p === 'base' || p === 'base2' || p === 'side') ? '' : 'none';
      rod.visible = p === 'height'; dotT.visible = p === 'height';
      if (p === 'floor') { setT('先往下照<b>地面</b>，左右慢慢移動；找到地面後再抬起來對牆'); btn('取消', '下一步', !!X.nF); }
      if (p === 'base') { setT((PRE ? `<b>已帶入上次量的尺寸</b>（天花板 ${PRE.ceil.toFixed(2)} m）：` : '') + '準心對準<b>牆和地板的交界</b>，按「這裡是牆腳」；被床或櫃子擋住，點同一面牆看得到的地方就可以'); btn('取消', '這裡是牆腳', false); sideLine.visible = false; baseLine.visible = false; dotB.visible = false; corner.visible = false; }
      if (p === 'base2') { setT('再點一下<b>同一面牆</b>的另一處牆腳，離剛才那點 30 公分以上，冷氣才會貼平牆面'); btn('略過', '這裡也是牆腳', false); }
      if (p === 'side') { setT('再點一下<b>旁邊那面牆的牆腳</b>（例如窗戶那一側），用來量冷氣離牆角多遠'); btn('略過', '這裡是旁邊牆腳', false); }
      if (p === 'height') { setT('手機慢慢往上抬，畫面中間的圈對到<b>天花板交界</b>，按「這裡是天花板」'); btn('重點牆腳', '這裡是天花板', true); sideLine.visible = false; }
      if (p === 'placed') { setT('<b>已照量到的高度放好</b>｜上下、左右拖曳選位置'); btn('重新量', '存到我家', true); ret.visible = false; }
      info();
    };
    const placeAC = () => {
      const p = X.B.clone().addScaledVector(X.SD, X.x).addScaledVector(UP, X.bottom + H / 2).addScaledVector(X.N, BACK);
      ac.position.copy(p); ac.lookAt(p.clone().add(X.N)); ac.visible = true;
      dl.position.copy(p).addScaledVector(X.N, 1.6).addScaledVector(UP, 1.3).addScaledVector(X.SD, -0.7); dl.target.position.copy(p); // 光從左上方來，影子落在右下
    };
    const startPlaced = () => { X.bottom = A.startBottom(X.ceilH, H); X.atTop = false; X.x = A.clampX(0, X.cornerT, W).x; placeAC(); phase('placed'); };
    // 手機認得的直立平面（Chrome 147 起；沒有這個功能就是空的）
    const wallsOf = (frame) => {
      const L = []; let ps = null; try { ps = frame.detectedPlanes; } catch (e) { ps = null; } if (!ps) return L;
      ps.forEach((pl) => { if (pl.orientation === 'horizontal') return; const po = frame.getPose(pl.planeSpace, ref); if (!po) return; const e = po.transform.matrix, rr = Math.max(0, ...[...pl.polygon].map((v) => Math.hypot(v.x, v.z))); L.push({ n: { x: e[4], y: e[5], z: e[6] }, p: { x: e[12], y: e[13], z: e[14] }, r: rr }); });
      return L;
    };
    const setBase = (p, wall) => {
      X.B = p.clone(); if (X.floorY == null) X.floorY = p.y; X.B.y = X.floorY;
      const wb = wall || A.wallBasis(X.B, X.camPos); X.flat = !!wall; X.N = new THREE.Vector3(wb.N.x, 0, wb.N.z); X.SD = new THREE.Vector3(wb.SD.x, 0, wb.SD.z);
      setLine(baseLine, X.B.clone().addScaledVector(X.SD, -1.2), X.B.clone().addScaledVector(X.SD, 1.2)); dotB.position.copy(X.B); dotB.visible = true;
      X.cornerT = null; X.ceilH = null;
    };
    const afterBase = () => { if (PRE) { X.ceilH = PRE.ceil; startPlaced(); toast(`已帶入上次量的天花板 ${PRE.ceil.toFixed(2)} m`); } else phase('side'); };
    const end = () => { try { s.end(); } catch (e) { } };
    s.addEventListener('end', () => { r.setAnimationLoop(null); ov.remove(); render(); });
    $('eaxX').onclick = () => {
      if (X.phase === 'floor' || X.phase === 'base') end();
      else if (X.phase === 'base2') { toast('沒有點第二處：請站在牆的正前方看，冷氣才不會歪'); afterBase(); }
      else if (X.phase === 'side') phase('height'); // 略過：不顯示距牆角
      else if (X.phase === 'height') phase('base'); // 重點牆腳
      else { ac.visible = false; dim.visible = false; phase('base'); } // 重新量
    };
    $('eaxS').onclick = () => {
      if (X.phase === 'floor') { phase('base'); return; }
      if (X.phase === 'base') { if (X.kind === 'floor') { const w = A.wallFromPlanes(X.walls, X.hit.pos, X.camPos); setBase(X.hit.pos, w); if (w) afterBase(); else phase('base2'); } else toast('準心還沒落在地面上'); return; }
      if (X.phase === 'base2') {
        if (X.kind !== 'floor') { toast('準心還沒落在地面上'); return; }
        const w = A.wallFromPoints(X.B, X.hit.pos, X.camPos); if (!w) { toast('兩點太近，請往旁邊移 30 公分以上再點'); return; }
        setBase(X.B, w); afterBase(); return;
      }
      if (X.phase === 'side') {
        if (X.kind !== 'floor') { toast('準心還沒落在地面上'); return; }
        const t = A.cornerT(X.B, X.SD, X.hit.pos, W); if (t == null) { toast('這一點離牆腳太近，請點旁邊那面牆的牆腳'); return; }
        X.cornerT = t; const c = X.B.clone().addScaledVector(X.SD, t);
        corner.position.copy(c).addScaledVector(UP, 1.3); corner.scale.y = 2.6; corner.visible = true;
        setLine(sideLine, c, c.clone().addScaledVector(X.N, 1.2)); phase('height'); return;
      }
      if (X.phase === 'height') { if (X.rulerH < 2.0 || X.rulerH > 4.0) { toast('高度不太對，請把中間的圈對到天花板交界'); return; } X.ceilH = X.rulerH; startPlaced(); return; }
      const dc = A.distCorner(X.x, X.cornerT, W);
      saveHome({ top: cm(A.gap(X.ceilH, X.bottom, H)), floor: cm(X.bottom), ceil: cm(X.ceilH), corner: dc != null ? cm(dc) : null, how: 'AR' }); end();
    };
    $('eaxB').onclick = () => { $('eaxSH').style.display = 'block'; $('eaxHB').style.display = 'none'; };
    $('eaxP').onclick = () => { $('eaxSH').style.display = 'none'; S.ea.mode = 'photo'; end(); };
    $('eaxH').onclick = () => { $('eaxHB').style.display = 'block'; $('eaxHI').focus(); };
    $('eaxHO').onclick = () => {
      const h = parseFloat($('eaxHI').value); if (!(h >= 2 && h <= 4)) { toast('請輸入 2～4 之間的公尺數'); return; }
      const f = X.camDir.clone(); f.y = 0; if (f.lengthSq() < 1e-4) f.set(0, 0, -1); f.normalize(); // 沒有牆腳：在正前方 1.5 m 立一面牆
      const fy = X.floorY != null ? X.floorY : X.camPos.y - 1.4;
      X.B = X.camPos.clone().addScaledVector(f, 1.5); X.B.y = fy; X.floorY = fy; X.N = f.clone().negate(); X.SD = new THREE.Vector3().crossVectors(UP, X.N).normalize();
      X.cornerT = null; X.ceilH = h; $('eaxSH').style.display = 'none'; dotB.visible = false; baseLine.visible = false; corner.visible = false; startPlaced();
    };
    $('eaxC').onclick = () => { $('eaxSH').style.display = 'none'; };
    // 拖曳：手指的位置投到牆面上，冷氣只沿著牆上下左右動，不旋轉、不縮放
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane();
    const onWall = (cx, cy) => {
      const c = r.xr.getCamera(), cc = (c.cameras && c.cameras[0]) || c;
      ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cc);
      plane.setFromNormalAndCoplanarPoint(X.N, X.B); const p = new THREE.Vector3(); return ray.ray.intersectPlane(plane, p) ? p : null;
    };
    let drag = null;
    $('eaxHit').addEventListener('touchstart', (e) => { if (X.phase !== 'placed') return; const p = onWall(e.touches[0].clientX, e.touches[0].clientY); if (p) drag = { p, x: X.x, b: X.bottom }; }, { passive: true });
    $('eaxHit').addEventListener('touchmove', (e) => {
      if (!drag) return; const p = onWall(e.touches[0].clientX, e.touches[0].clientY); if (!p) return;
      const d = p.clone().sub(drag.p), wasTop = X.atTop;
      const cb = A.clampBottom(drag.b + d.y, X.ceilH, H); X.bottom = cb.bottom; X.atTop = cb.atTop;
      if (X.atTop && !wasTop) toast(`已經到最高：這台上方至少要留 ${cm(A.MIN_GAP)} cm，再往上就裝不上去`);
      const cx = A.clampX(drag.x + d.dot(X.SD), X.cornerT, W); X.x = cx.x;
      if (cx.hit) { if (!drag.ct) { toast('已經到牆角'); drag.ct = true; } } else drag.ct = false;
      placeAC(); info();
    }, { passive: true });
    $('eaxHit').addEventListener('touchend', () => { drag = null; });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3(), tmp = new THREE.Vector3();
    const proj = (v) => { const c = r.xr.getCamera(), cc = (c.cameras && c.cameras[0]) || c; tmp.copy(v).project(cc); return tmp.z < 1 ? [(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight] : null; };
    const showAt = (el, v, txt) => { if (txt != null) el.textContent = txt; const p = proj(v); if (!p) { el.style.display = 'none'; return; } el.style.display = 'block'; el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'; };
    phase('floor');
    r.setAnimationLoop((t, frame) => {
      if (!frame) return;
      const vp = frame.getViewerPose(ref);
      if (vp) { const m = new THREE.Matrix4().fromArray(vp.transform.matrix); X.camPos.setFromMatrixPosition(m); X.camDir.set(0, 0, -1).transformDirection(m); }
      const hits = frame.getHitTestResults(hts); X.hit = null; X.kind = null;
      if (hits.length) {
        const pose = hits[0].getPose(ref); m4.fromArray(pose.transform.matrix); m4.decompose(pv, q, sv);
        const n = new THREE.Vector3(0, 1, 0).applyQuaternion(q), isFloor = Math.abs(n.y) > 0.6 && pv.y < X.camPos.y - 0.4;
        if (isFloor) {
          X.hit = { pos: pv.clone(), n }; X.kind = 'floor'; X.nF++; X.floorY = X.floorY == null ? pv.y : X.floorY * 0.9 + pv.y * 0.1;
          const k = (dn % MAXD) * 3; dpos[k] = pv.x; dpos[k + 1] = pv.y + 0.003; dpos[k + 2] = pv.z; dn++; dg.setDrawRange(0, Math.min(dn, MAXD)); dg.attributes.position.needsUpdate = true;
        }
        ret.matrix.copy(m4); ret.visible = isFloor && (X.phase === 'floor' || X.phase === 'base' || X.phase === 'base2' || X.phase === 'side');
      } else ret.visible = false;
      X.walls = X.phase === 'base' || X.phase === 'base2' ? wallsOf(frame) : [];
      if (X.phase === 'base2') { const w = A.wallFromPlanes(X.walls, X.B, X.camPos); if (w) { setBase(X.B, w); afterBase(); } } // 等第二點時手機認出牆了，就不用再點
      if (X.phase === 'floor') { $('eaxF').className = X.nF ? 'ok' : 'wait'; $('eaxF').textContent = X.nF ? '地面：已找到' : '地面：還在找'; $('eaxS').disabled = !X.nF; }
      else if (X.phase === 'base') {
        $('eaxS').disabled = X.kind !== 'floor';
        if (X.kind === 'floor') {
          const wb = A.wallBasis(X.hit.pos, X.camPos), n = new THREE.Vector3(wb.N.x, 0, wb.N.z), side = new THREE.Vector3(wb.SD.x, 0, wb.SD.z);
          setLine(baseLine, X.hit.pos.clone().addScaledVector(side, -0.6), X.hit.pos.clone().addScaledVector(side, 0.6));
          showAt($('eaxYL'), X.hit.pos.clone().addScaledVector(n, 0.12), '牆和地板的交界');
        } else { baseLine.visible = false; $('eaxYL').style.display = 'none'; }
      } else if (X.phase === 'base2') {
        $('eaxS').disabled = X.kind !== 'floor'; showAt($('eaxLH'), X.B, '第一處牆腳');
        if (X.kind === 'floor') { setLine(baseLine, X.B, X.hit.pos); showAt($('eaxYL'), X.hit.pos, '同一面牆的牆腳'); } else $('eaxYL').style.display = 'none';
      } else if (X.phase === 'side') {
        $('eaxS').disabled = X.kind !== 'floor'; showAt($('eaxLH'), X.B, '牆腳已記下');
        if (X.kind === 'floor') {
          const tt = X.hit.pos.clone().sub(X.B).dot(X.SD), c = X.B.clone().addScaledVector(X.SD, tt);
          setLine(sideLine, c, X.hit.pos.clone().addScaledVector(X.N, 0.3)); showAt($('eaxYL'), X.hit.pos.clone().addScaledVector(X.N, 0.12), '旁邊那面牆的牆腳');
        } else { sideLine.visible = false; $('eaxYL').style.display = 'none'; }
      } else if (X.phase === 'height') {
        const h = A.rulerHeight(X.camPos, X.camDir, X.B, X.rulerH); X.rulerH = h; // 畫面中心視線和牆腳往上的垂直尺最接近的高度
        rod.scale.y = h; rod.position.copy(X.B).addScaledVector(UP, h / 2); dotT.position.copy(X.B).addScaledVector(UP, h);
        showAt($('eaxLH'), X.B.clone().addScaledVector(X.SD, 0.12), '牆腳');
        showAt($('eaxLG'), X.B.clone().addScaledVector(UP, h).addScaledVector(X.SD, -0.3), `天花板 ${h.toFixed(2)} m`);
      } else if (X.phase === 'placed') {
        const top = X.B.clone().addScaledVector(X.SD, X.x).addScaledVector(UP, X.bottom + H), g = A.gap(X.ceilH, X.bottom, H);
        $('eaxLG').className = 'lb' + (X.atTop ? ' red' : '');
        showAt($('eaxLG'), top.clone().addScaledVector(X.SD, -W / 2 - 0.25).addScaledVector(UP, g / 2), `上方留空 ${cm(g)} cm`);
        showAt($('eaxLF'), X.B.clone().addScaledVector(X.SD, X.x + 0.15).addScaledVector(UP, X.bottom / 2), `離地 ${X.bottom.toFixed(2)} m`);
        showAt($('eaxTP'), top.clone().addScaledVector(UP, -H - 0.12), '上下、左右拖曳，數字跟著變');
        // S111：商品尺寸（固定，藍色），和現場量的（白／黃，跟著拖曳變）分開
        showAt($('eaxPW'), top.clone().addScaledVector(UP, -H - 0.3), `寬 ${SIZE[0]} cm`);
        showAt($('eaxPH'), top.clone().addScaledVector(X.SD, W / 2 + 0.28).addScaledVector(UP, -H / 2), `高 ${SIZE[1]}｜深 ${SIZE[2]} cm`);
        const dc = A.distCorner(X.x, X.cornerT, W);
        if (dc != null) {
          const sgn = X.cornerT >= 0 ? 1 : -1, y = X.bottom + H / 2, a = X.B.clone().addScaledVector(X.SD, X.x + sgn * W / 2).addScaledVector(UP, y), c2 = X.B.clone().addScaledVector(X.SD, X.cornerT).addScaledVector(UP, y);
          setLine(dim, a, c2); showAt($('eaxLC'), a.clone().lerp(c2, 0.5).addScaledVector(UP, -0.1), `距牆角 ${cm(dc)} cm`);
        } else dim.visible = false;
      }
      r.render(sc, cam);
    });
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
  // S111-3（12/18 示意 S111-3 第 4 版）：同一個家量過這面牆，先顯示「上次量的」尺寸卡；開 AR 直接帶入天花板高度，不用重量
  // S111-6：這個家量過牆寬或天花板的房間（照 S89 空間順序）
  const roomsOf = (hid) => { const L = (J.DIMS.cache[hid] || []).filter(d => d.room && (d.key === 'wall_w_cm' || d.key === 'ceil_cm')).map(d => d.room), O = ['臥室', '走道', '浴室', '客廳', '還沒想好']; return [...new Set(L)].sort((a, b) => (O.indexOf(a) + 1 || 99) - (O.indexOf(b) + 1 || 99)); };
  function reuseHTML(p) {
    const DM = J.DIMS, hh = S.hh && S.hh.household, hid = hh && hh.id; if (!DM || !hid || S.ea.reuse === 'no') return '';
    if (!DM.load(hid, () => render())) return '';
    const rms = roomsOf(hid); if (!rms.length) return '';
    const rm = rms.includes(S.ea.room) ? S.ea.room : rms.includes('臥室') ? '臥室' : rms[0]; S.ea.room = rm;
    const g = (k, sku) => DM.find(hid, k, rm, sku || null);
    const wall = g('wall_w_cm'), ceil = g('ceil_cm'); if (!wall && !ceil) return '';
    const top = g('top_gap_cm', p.sku), fl = g('floor_gap_cm', p.sku), cor = g('corner_cm'), [w, h, d] = p.size;
    const ok = (!wall || wall.value >= w + 20) && (!ceil || ceil.value >= 220);
    const last = [ceil, wall, top, fl, cor].filter(Boolean).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0];
    const r = (l, v) => `<div style="display:flex;justify-content:space-between;font-size:15px;line-height:1.7"><span>${l}</span><b>${v}</b></div>`;
    return `<div class="eareuse" data-eareuse="1" style="background:#fff;border:1px solid #D9D2CF;border-radius:14px;padding:12px 14px;margin-bottom:10px">
      <div style="font-size:14px;color:#6B6262">${esc((hh.elder_name || '長輩').replace(/家$/, ''))}家・${esc(rm)}　上次量的（${esc(String(last.at).slice(5, 10).replace('-', '/'))}）</div>
      ${rms.length > 1 ? `<div class="earooms" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:2px 0 6px;font-size:13px;color:#6B6262">量過的房間${rms.map(x => `<button type="button" data-earoom="${esc(x)}" aria-pressed="${x === rm}" style="padding:3px 12px;border-radius:999px;font-size:14px;border:1.5px solid ${x === rm ? '#D4003C' : '#D9D2CF'};color:${x === rm ? '#D4003C' : '#222'};background:${x === rm ? '#FFF1F4' : '#fff'};font-weight:${x === rm ? 700 : 400};width:auto;min-height:0;display:inline-block">${esc(x)}</button>`).join('')}</div>` : ''}
      ${wall ? r('這面牆寬', `${wall.value} cm`) : ''}${ceil ? r('天花板高度', `${ceil.value} cm`) : ''}${top ? r('上方留空', `${top.value} cm`) : ''}${fl ? r('離地（冷氣下緣）', `${(fl.value / 100).toFixed(2)} m`) : ''}${cor ? r('距牆角', `${cor.value} cm`) : ''}
      <div style="border-top:1px dashed #D9D2CF;margin:6px 0 4px"></div>${r(`冷氣：${esc((p.n.match(/\s([A-Z0-9-]{4,})$/) || [])[1] || '這台')}`, `${w} × ${h} × ${d} cm`)}<div style="text-align:right;font-size:12px;color:#6B6262">寬 × 高 × 深（室內機）</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">${DM.tag(last.src, last.by_role, last.at)}<span style="font-size:13px;color:${ok ? '#1F6B3A' : '#A3122A'}">${ok ? '✓ 放得下' : '可能放不下，請門市店員到府確認'}</span></div></div>
      <button class="${xrOK && ceil ? 'rec' : ''}" data-ea="xrre" ${xrOK && ceil ? '' : 'disabled'}><span style="flex:1"><b>開相機 AR 放放看</b><small>${!ceil ? '上次沒有量天花板，請按「重新量」' : xrOK ? `帶入上次量的天花板 ${(ceil.value / 100).toFixed(2)} m，點牆腳就放上去，不用再量` : '這台手機不支援（Android Chrome 才能用）'}</small></span><span class="st">${xrOK && ceil ? '建議' : '不能用'}</span></button>
      <button data-ea="reno"><span style="flex:1"><b>重新量</b><small>牆不一樣、或家具搬過了</small></span><span class="st">選擇</span></button>
      <button data-ea="look" style="justify-content:center;border:0;background:none;text-decoration:underline;color:#4A4242;padding:6px">不在現場？不開相機，只看放不放得下</button>`;
  }
  V.esar = () => {
    const ea = S.ea || (S.ea = { mode: 'pick', ph: { step: 'ruler', ruler: [], ref: REF_CM }, man: { room: '', wall: '', ceil: '', how: null, hs: 0 }, res: { src: 'tpl', wall: [] } });
    const p = P(), ph = ea.ph, man = ea.man, res = ea.res;
    if (!man.room) { const a = S.hh && S.hh.assessment && S.hh.assessment.measures; man.room = (a && a.room_ping) || 4.2; man.roomFrom = true; }
    // ---- 選方式 ----
    if (ea.mode === 'pick') {
      return `${head('AR 放現場', 1)}<div class="scroll" style="padding-top:12px;background:#F4F2F0"><div class="s54hero"><div data-es3d="1" style="height:200px;position:relative"></div></div><div class="s54cap">示意模型；正式版沿用「AR 家的魔法秀」模型，需全國電子授權</div><div class="s54sec"><div class="t">${esc(p.n.replace(/\s+[A-Z0-9-]{4,}$/, ''))}</div><p class="d">${esc((p.n.match(/\s([A-Z0-9-]{4,})$/) || [])[1] || '')}${(p.n.match(/\s([A-Z0-9-]{4,})$/) || [])[1] ? '｜' : ''}機身 ${p.size.join('×')} cm<br>照實際大小放進${EN()}家</p></div>${(() => { const RU = reuseHTML(p); return RU ? `<div class="eapick">${RU}</div><div class="eapick" style="display:none">` : '<div class="eapick">'; })()}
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

  // S111-6：上次量的卡換房間
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-earoom]'); if (!t || !S.ea) return; e.stopPropagation(); S.ea.room = t.dataset.earoom; render(); }, true);
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-ea]'); if (!t || t.disabled || !S.ea) return;
    const a = t.dataset.ea, ea = S.ea;
    e.stopPropagation();
    if (a === 'back') { if (ea.mode === 'pick') { S.stack.pop(); render(); } else if (ea.mode === 'res') { ea.mode = 'man'; render(); } else { ea.mode = 'pick'; render(); } return; }
    if (a === 'xr') { startXR().catch((er) => toast('開不了 AR：' + er.message)); return; }
    // S111-3：上次量的尺寸卡
    if (a === 'xrre' || a === 'look') {
      const DM = J.DIMS, hid = S.hh && S.hh.household && S.hh.household.id, g = (k) => DM && hid && DM.find(hid, k, ea.room || '臥室', null), c = g('ceil_cm'), w = g('wall_w_cm');
      if (a === 'xrre') { startXR(c ? { ceil: c.value / 100 } : null).catch((er) => toast('開不了 AR：' + er.message)); return; }
      ea.man.wall = w ? String(w.value) : ''; ea.man.ceil = c ? String(c.value) : '';
      if (w && c) { ea.mode = 'res'; ea.res.src = 'tpl'; ea.res.tac = null; } else ea.mode = 'man';
      render(); return;
    }
    if (a === 'reno') { ea.reuse = 'no'; render(); return; }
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
  window.JJJSHOPAR = { acFront, startXR, xrOverlayEl, HOW };
})();
