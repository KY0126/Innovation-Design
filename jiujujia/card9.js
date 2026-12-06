// 揪居家｜S13 3D 場景 → 商品小卡 → AR（12/05 使用者定稿 S13；試點只做臥室到浴室）
// S13-1 長輩家 3D 導覽（s3d）：長輩家公版 3D 圖上的紅點，點了打開商品小卡（同一頁的抽屜）
// S13-2 商品小卡：價格與線上購物同一份（JJJSHOP.BY）；加入我家（選長輩家與空間，可「更換」）、加入購物車、看完整商品頁、用 LINE 傳送
// S13-2 門市掃 QR code（pc）：固定連結 app.html#p=sku（門市 QR 加 &s=mz），沒登入先登入，登入後回到同一張
// S13-3 3D 商品頁（p3d）：three.js 依實際尺寸建模，可拖曳旋轉、兩指縮放、顯示尺寸
// S13-4 在我家看看（par）：開後鏡頭，商品照實際大小比例擺上去；放好了存到我家。手機不支援時改用拍照擺放
// 正式版：iPhone 用 Apple「快速查看」（USDZ）、Android 用 Google「實境檢視」（GLB），模型做法見 3D→AR Phase 0 文件
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, api } = J;
  const SH = () => window.JJJSHOP || { BY: {}, NIGHT: { items: [] }, TIERS: [] };
  const $ = n => '$' + Number(n || 0).toLocaleString();
  const R = '#D4003C', LG = '#06C755';
  const STORES = { mz: '高雄民族店' };
  // 尺寸（公分，寬×高×深）與小卡上的三格重點；揪夜安以外的商品只顯示價格與購買
  const INFO = {
    light: { size: [7.5, 7.5, 3], k3: [['7.5 公分', '正方形、厚 3 公分'], ['免鑽孔', '背膠黏貼'], ['有人才亮', '暖黃光']], spec: [['尺寸', '7.5 × 7.5 × 3 公分'], ['材質', '霧面白色塑膠、暖黃光'], ['安裝', '免鑽孔黏貼，離地 30 公分']], ar: '離地 30 公分' },
    strip: { size: [60, 1.5, 1], k3: [['60 公分', '可依門寬剪'], ['免鑽孔', '背膠黏貼'], ['有人才亮', '照亮門檻']], spec: [['尺寸', '長 60 × 寬 1.5 公分'], ['安裝', '貼在門檻前緣，免鑽孔']], ar: '貼在門檻前緣' },
    mat: { size: [60, 1, 40], k3: [['60 × 40', '公分'], ['止滑底', '不用黏'], ['可水洗', '浴室門口用']], spec: [['尺寸', '60 × 40 公分'], ['安裝', '直接鋪在浴室門口']], ar: '鋪在浴室門口' },
    rail: { size: [60, 8, 10], k3: [['60 公分', '長度'], ['師傅安裝', '鑽孔固定'], ['床邊起身', '握得住']], spec: [['尺寸', '長 60 公分'], ['安裝', '師傅到府鑽孔固定（含在價格內）']], ar: '握把高約 75 公分' },
    btn: { size: [8.6, 8.6, 1.2], k3: [['8.6 公分', '大按鍵'], ['免鑽孔', '背膠黏貼'], ['躺著按得到', '床邊用']], spec: [['尺寸', '8.6 × 8.6 公分'], ['安裝', '背膠黏貼在床邊']], ar: '貼在床邊伸手處' },
  };
  // 長輩家公版 3D 圖（home/tpl/A_3d.jpg）上的紅點：[編號, sku, 名稱, 空間, 左%, 上%]
  const PINS = [[1, 'light', '感應夜燈', '走道', 48, 42], [1, 'light', '感應夜燈', '臥室', 46, 17], [2, 'rail', '扶手', '臥室', 55, 29], [3, 'strip', '門檻燈條', '浴室', 61, 39], [4, 'mat', '止滑墊', '浴室', 69, 47]];
  const TABS = ['臥室', '走道', '浴室'];
  const P = sku => SH().BY[sku];
  const tierTxt = () => { const T = SH().TIERS; return T.length ? `${T[0][0]} 件 ${T[0][2]}｜${T[1][0]}～${T[2][0] - 1} 件 ${T[1][2]}` : ''; };
  const night = sku => SH().NIGHT.items.find(x => x.sku === sku);
  const C = () => S.c9 || (S.c9 = {});
  // LINE 內建瀏覽器開不了 AR 快速查看，連結加 openExternalBrowser=1 改用手機的瀏覽器開
  const linkOf = (sku, store) => location.origin + location.pathname + '?openExternalBrowser=1#p=' + sku + (store ? '&s=' + store : '');
  const elder = () => { const d = C().d, H = d && d.homes, h = H && (H.find(x => x.id === C().hid) || H[0]); return h ? h.name : (J.homeInfo ? J.homeInfo('parents').name : '長輩家'); };
  const lenM = () => { const a = S.hh && S.hh.assessment && S.hh.assessment.measures; const v = a && +(a.bed_bath_m || a.corridor_m); return v > 0 ? v : 4.2; };

  async function loadCard(sku) {
    const c = C(); c.sku = sku;
    try { c.d = await api('/card/' + sku); } catch (e) { c.d = null; }
    const H = (c.d && c.d.homes) || [];
    if (!c.hid || !H.some(h => h.id === c.hid)) c.hid = H[0] ? H[0].id : null;
    if (!c.space) c.space = (PINS.find(x => x[1] === sku) || [])[3] || '走道';
  }
  // ---------- 小卡內容（抽屜與門市頁共用） ----------
  const rows = sku => {
    const c = C(), it = night(sku), row = (k, v, last) => `<div class="c9row${last ? ' l' : ''}"><span>${k}</span>${v}</div>`;
    let h = '';
    if (sku === 'light' && it) {
      const need = Math.max(1, Math.ceil(lenM() / 1.5)), more = need - it.q;
      h += row('標準安裝包', `<b style="color:${R}">已內含 ${it.q} 顆</b>`) + row(`${esc(elder())}走道 ${lenM()} 公尺`, `<b>建議 ${need} 顆｜${more > 0 ? '要加買 ' + more + ' 顆' : '不用加買'}</b>`);
    } else if (it) h += row('揪夜安建議', `<b>${it.q} 件｜${esc(it.why.split('｜')[0])}</b>`);
    const H = (c.d && c.d.homes) || [], hm = H.find(x => x.id === c.hid);
    if (H.length) {
      h += `<div class="c9to"><img src="home/tpl/A_3d.jpg" alt=""><span><small>加入我家後存到</small><b>${esc(hm.name)}・${esc(c.space)}</b></span><button type="button" data-c9="pick">更換</button></div>`;
      if (c.pick) h += `<div class="c9pk">${H.length > 1 ? `<div class="c9pr">${H.map(x => `<button type="button" class="${x.id === c.hid ? 'on' : ''}" data-c9h="${x.id}">${esc(x.name)}</button>`).join('')}</div>` : ''}<div class="c9pr">${TABS.map(s => `<button type="button" class="${s === c.space ? 'on' : ''}" data-c9s="${s}">${s}</button>`).join('')}</div></div>`;
    }
    return h;
  };
  const isSaved = sku => { const c = C(), d = c.d; return !!(d && d.saved && d.saved.some(x => x.household_id === c.hid && x.space === c.space)); };
  const btns = sku => `<div class="c9two"><button type="button" class="a" data-c9="save" ${isSaved(sku) ? 'disabled' : ''}>${isSaved(sku) ? '已加入我家' : '加入我家'}</button><button type="button" class="b" data-esadd="${sku}">加入購物車</button></div>`;
  const share = (sku, store) => `<div class="c9sh"><span><b>傳給家人一起看</b><small>對方打開就是這張商品頁，價格一樣</small></span><button type="button" data-c9line="${sku}${store ? '|' + store : ''}">用 LINE 傳送</button></div>`;
  const priceLine = p => `<div class="c9pz"><b>${$(p.price)}</b>${p.was ? `<s>${$(p.was)}</s>` : ''}${night(p.sku) ? `<span>${tierTxt()}</span>` : ''}</div>`;

  // ---------- S13-1 長輩家 3D 導覽＋S13-2 小卡抽屜 ----------
  V.s3d = () => {
    const c = C(), tab = c.tab || '走道', img = c.dark ? 'home/tpl/A_night.jpg' : 'home/tpl/A_3d.jpg', p = c.open && P(c.open);
    let h = `${J.stf(esc(elder()) + '｜3D 看看')}<div class="scroll c9">
      <div class="c9tab">${TABS.map(t => `<button type="button" class="${t === tab ? 'on' : ''}" data-c9t="${t}">${t}</button>`).join('')}</div>
      <div class="c9scene"><div class="in"><img src="${img}" alt="${esc(elder())} 3D 示意（長輩家公版）">${PINS.filter(x => x[3] === tab || !c.walk).map(x => `<button type="button" class="c9pin${x[3] === tab ? '' : ' dim'}" style="left:${x[4]}%;top:${x[5]}%" data-c9open="${x[1]}" aria-label="${x[2]}"><i>${x[0]}</i>${x[3] === tab ? `<span>${x[2]}</span>` : ''}</button>`).join('')}</div><span class="c9hint">點紅點看商品</span>${c.walk ? `<div class="c9walk">第 ${TABS.indexOf(tab) + 1} 段：${tab}</div>` : ''}</div>
      <div class="c9card"><b>點家裡的東西，看商品小卡</b><p>紅點是揪夜安會用到的 4 件；顏色和尺寸都是實際大小，可以從臥室一路看到浴室。</p></div>
      <div class="c9two g"><button type="button" class="b" data-c9="walk">${c.walk ? '停止' : '走一遍（第一人稱）'}</button><button type="button" class="b" data-c9="dark">${c.dark ? '開燈' : '關燈看看'}</button></div></div>`;
    if (p) h += `<div class="c9bg" data-c9="close"></div><div class="c9sheet" role="dialog" aria-modal="true" aria-label="商品小卡"><div class="grab"></div>
      <div class="c9hd"><img src="${p.img}" alt=""><div><b>${esc(p.n)}</b>${priceLine(p)}<div class="c9chip"><button type="button" data-c9go="p3d">3D 看看</button><button type="button" data-c9go="par">在我家看看（AR）</button></div></div></div>
      ${c.d ? rows(p.sku) + (C().d.homes.length ? btns(p.sku) : `<div class="c9two"><button type="button" class="a" data-esadd="${p.sku}">加入購物車</button></div>`) : '<div class="muted" style="padding:12px 0">載入中…</div>'}
      <button type="button" class="c9main c9bb" data-c9go="bb">在長輩家擺擺看</button><button type="button" class="c9lk" data-c9go="esprod">看完整商品頁</button>${share(p.sku)}</div>`;
    return h;
  };
  // ---------- S13-2 門市掃 QR code／LINE 連結打開的商品頁 ----------
  V.pc = () => {
    const c = C(), p = P(c.sku); if (!p) return `${J.stf('商品')}<div class="scroll"><div class="card muted">找不到這個商品</div></div>`;
    const st = STORES[c.store], inf = INFO[p.sku];
    return `${J.stf(st ? '民族店｜掃描結果' : '商品小卡')}<div class="scroll c9">
      ${st ? `<div class="c9st"><span><b>你在${st}</b><small>｜展示區第 2 區有實品</small></span><button type="button" data-c9="clerk">找店員示範</button></div>` : ''}
      <div class="c9big"><div class="im" style="background-image:url(${p.img})"><button type="button" data-c9go="p3d">3D 看看</button><button type="button" data-c9go="par">在我家看看（AR）</button></div>
        <div class="bd"><b class="t">${esc(p.n)}</b>${priceLine(p)}${inf ? `<div class="k3">${inf.k3.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>` : ''}</div></div>
      ${c.d ? `<div class="c9box">${rows(p.sku) || '<div class="c9row l"><span>取得</span><b>宅配或到民族店取貨</b></div>'}</div><div style="margin:0 12px">${c.d.homes.length ? btns(p.sku) : `<div class="c9two"><button type="button" class="a" data-esadd="${p.sku}">加入購物車</button><button type="button" class="b" data-c9go="esprod">看完整商品頁</button></div>`}<button type="button" class="c9main c9bb" data-c9go="bb">在長輩家擺擺看</button>${share(p.sku, c.store)}</div>` : '<div class="card muted">載入中…</div>'}</div>`;
  };
  // ---------- S13-3 3D 商品頁 ----------
  V.p3d = () => {
    const c = C(), p = P(c.sku) || P('light'), inf = INFO[p.sku] || INFO.light;
    return `${J.stf(esc(p.n.replace(/（.*$/, '')) + '｜3D')}<div class="scroll c9">
      <div class="c93d" data-c93d="${p.sku}"><button type="button" class="sz${c.dim === false ? '' : ' on'}" data-c9="dim">顯示尺寸${c.dim === false ? '' : ' ✓'}</button><span class="hint">拖曳旋轉｜兩指縮放</span></div>
      <div class="c9box">${inf.spec.map(([k, v], i, a) => `<div class="c9row${i === a.length - 1 ? ' l' : ''}"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      <div style="margin:0 12px"><button type="button" class="c9main" data-c9go="par">在我家看看（AR）</button><p class="c9nt">iPhone 用 Apple「快速查看」、Android 用 Google「實境檢視」<br>手機不支援時，改用拍照擺放</p></div></div>`;
  };
  // ---------- S13-4 在我家看看（AR） ----------
  V.par = () => {
    const c = C(), p = P(c.sku) || P('light'), inf = INFO[p.sku] || INFO.light, a = c.ar || (c.ar = { x: 62, y: 58 });
    return `<div class="c9ar" id="c9ar"><video id="c9v" playsinline muted autoplay></video>${a.photo ? `<img class="ph" src="${a.photo}" alt="">` : '<img class="ph fb" src="home/svc/j0.jpg" alt="走道照片（鏡頭打不開時的示意）">'}
      <div class="top"><button type="button" data-c9="arx" aria-label="關閉">✕</button><span class="pill">實際大小 100%</span><button type="button" class="hp" data-c9="arhelp">說明</button></div>
      <div class="tip">${a.placed ? '可以再拖曳調整位置' : '移動手機找到牆面，點一下放上去'}</div>
      ${a.placed ? `<div class="obj" id="c9obj" style="left:${a.x}%;top:${a.y}%"><img src="${p.img}" alt="${esc(p.n)}"><span>${esc(inf.ar)}</span></div>` : ''}
      <div class="bot"><label class="w">拍照<input type="file" accept="image/*" capture="environment" data-c9f="1" hidden></label><button type="button" class="r" data-c9="arsave" ${a.placed ? '' : 'disabled'}>放好了，存到我家</button></div></div>`;
  };

  J.LOAD.s3d = async () => { await loadCard(C().open || 'light'); };
  J.LOAD.pc = async () => { await loadCard(C().sku || 'light'); };
  J.LOAD.p3d = async () => { };
  J.LOAD.par = async () => { if (!C().d) await loadCard(C().sku || 'light'); };
  if (J.NO_NAV && !J.NO_NAV.includes('par')) J.NO_NAV.push('par');
  const go = v => { S.stack.push(v); (J.LOAD[v] ? J.LOAD[v]() : Promise.resolve()).then(render); };

  // ---------- 3D 模型與 AR 鏡頭 ----------
  let cam = null;
  const stopCam = () => { if (cam) { cam.getTracks().forEach(t => t.stop()); cam = null; } };
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => {
    if (v !== 'par') stopCam();
    if (v === 'par') {
      const vd = el.querySelector('#c9v'); if (!vd || C().ar.photo) return;
      if (cam) { vd.srcObject = cam; el.querySelector('.ph.fb') && el.querySelector('.ph.fb').remove(); return; }
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        .then(s => { cam = s; if (vd.isConnected) { vd.srcObject = s; const f = el.querySelector('.ph.fb'); if (f) f.remove(); } else stopCam(); }).catch(() => { });
      return;
    }
    const h = el.querySelector('[data-c93d]'); if (!h) return;
    import('./vendor/three.module.min.js').then(THREE => {
      if (!h.isConnected) return;
      const inf = INFO[h.dataset.c93d] || INFO.light, [w, ht, d] = inf.size.map(x => x / 100), W = h.clientWidth || 360, H = h.clientHeight || 300;
      const r = new THREE.WebGLRenderer({ alpha: true, antialias: true }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W, H); h.prepend(r.domElement);
      const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xfff8ee, 0xb0a690, 1.8)); const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(1, 2, 2); sc.add(dl);
      const g = new THREE.Group(); sc.add(g);
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), new THREE.MeshStandardMaterial({ color: 0xf3efe9, roughness: 0.7 })); g.add(body);
      if (h.dataset.c93d === 'light' || h.dataset.c93d === 'strip') { const L = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, ht * 0.45, 0.002), new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc66b, emissiveIntensity: 0.9 })); L.position.set(0, ht * 0.18, d / 2 + 0.001); g.add(L); }
      const max = Math.max(w, ht, d), cm = new THREE.PerspectiveCamera(30, W / H, max / 50, max * 40), st = { yaw: -0.6, pitch: 0.25, dist: max * 3.2 };
      const draw = () => { cm.position.set(Math.sin(st.yaw) * st.dist * Math.cos(st.pitch), Math.sin(st.pitch) * st.dist, Math.cos(st.yaw) * st.dist * Math.cos(st.pitch)); cm.lookAt(0, 0, 0); r.render(sc, cm); };
      draw(); const pts = new Map(); let pd = 0;
      r.domElement.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); r.domElement.setPointerCapture(e.pointerId); });
      r.domElement.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 1) { st.yaw -= (e.clientX - o[0]) * 0.01; st.pitch = Math.max(-0.8, Math.min(1.2, st.pitch + (e.clientY - o[1]) * 0.006)); }
        else { const [a, b] = [...pts.values()], dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) st.dist = Math.max(max * 1.5, Math.min(max * 8, st.dist * pd / dd)); pd = dd; } draw(); });
      const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pd = 0; }; r.domElement.addEventListener('pointerup', up); r.domElement.addEventListener('pointercancel', up);
      if (C().dim !== false) h.insertAdjacentHTML('beforeend', `<span class="dm">${inf.spec[0][1]}</span>`);
      h.dataset.ready = '1';
    }).catch(er => { h.insertAdjacentHTML('beforeend', `<div class="muted" style="padding:16px;text-align:center">這台裝置無法顯示 3D：${esc(er.message)}</div>`); });
  });

  // ---------- 事件 ----------
  const view = document.getElementById('view');
  let walkT = null;
  view.addEventListener('click', async e => {
    const t = e.target.closest('[data-c9],[data-c9t],[data-c9open],[data-c9go],[data-c9h],[data-c9s],[data-c9line]'); if (!t || t.disabled) return;
    e.stopPropagation(); const d = t.dataset, c = C();
    if (d.c9t) { c.tab = d.c9t; render(); }
    else if (d.c9open) { c.open = d.c9open; c.pick = 0; c.space = (PINS.find(x => x[1] === d.c9open && x[3] === (c.tab || '走道')) || PINS.find(x => x[1] === d.c9open))[3]; render(); await loadCard(d.c9open); render(); }
    else if (d.c9h) { c.hid = +d.c9h; render(); }
    else if (d.c9s) { c.space = d.c9s; c.pick = 0; render(); }
    else if (d.c9go) {
      const sku = c.open || c.sku; c.sku = sku;
      if (d.c9go === 'esprod') { S.esp = sku; go('esprod'); } else if (d.c9go === 'bb') { c.open = null; if (J.openBB) J.openBB({ sku }); } else go(d.c9go);
    } else if (d.c9line) {
      const [sku, st] = d.c9line.split('|'), p = P(sku);
      window.open('https://line.me/R/share?text=' + encodeURIComponent(`${p.n} ${$(p.price)}，一起看看 ${linkOf(sku, st)}`), '_blank', 'noopener');
    } else {
      const a = d.c9;
      if (a === 'close') { c.open = null; c.pick = 0; render(); }
      else if (a === 'pick') { c.pick = !c.pick; render(); }
      else if (a === 'dark') { c.dark = !c.dark; render(); }
      else if (a === 'walk') {
        if (c.walk) { c.walk = 0; clearInterval(walkT); render(); return; }
        c.walk = 1; c.dark = 1; c.tab = TABS[0]; render(); let i = 0;
        walkT = setInterval(() => { if (!c.walk || (S.stack[S.stack.length - 1] !== 's3d')) return clearInterval(walkT); i++; if (i >= TABS.length) { c.walk = 0; clearInterval(walkT); toast('從臥室走到浴室，一路有光'); } else c.tab = TABS[i]; render(); }, 1600);
      } else if (a === 'save' || a === 'arsave') {
        const sku = c.open || c.sku;
        if (!c.hid) { toast('先用家庭帳號登入，才能存到長輩家'); return; }
        try { const r = await api('/home/picks', { method: 'POST', body: { sku, household_id: c.hid, space: c.space || '走道', src: a === 'arsave' ? 'AR' : (c.store ? '門市 QR' : '小卡') } }); await loadCard(sku); toast(`已加入${r.home}・${r.space}`); if (a === 'arsave') { stopCam(); S.stack.pop(); } render(); } catch (er) { toast(er.message); }
      } else if (a === 'clerk') toast('已通知民族店店員，請在展示區第 2 區稍候');
      else if (a === 'dim') { c.dim = c.dim === false; render(); }
      else if (a === 'arx') { stopCam(); S.stack.pop(); render(); }
      else if (a === 'arhelp') toast('手機對著牆或地面慢慢移動，點一下放商品；可以拖曳調整位置');
    }
  }, true);
  // AR：點畫面放商品、拖曳移動
  view.addEventListener('pointerdown', e => {
    const box = e.target.closest('#c9ar'); if (!box || e.target.closest('button,label,.top,.bot')) return;
    const a = C().ar, rc = box.getBoundingClientRect(), at = ev => { a.x = Math.max(5, Math.min(95, (ev.clientX - rc.left) / rc.width * 100)); a.y = Math.max(12, Math.min(85, (ev.clientY - rc.top) / rc.height * 100)); };
    if (!a.placed) { at(e); a.placed = 1; render(); return; }
    const o = box.querySelector('#c9obj'); if (!o) return;
    const mv = ev => { at(ev); o.style.left = a.x + '%'; o.style.top = a.y + '%'; }, up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); mv(e);
  });
  view.addEventListener('change', e => {
    if (!e.target.matches('[data-c9f]') || !e.target.files[0]) return;
    const fr = new FileReader(); fr.onload = () => { stopCam(); C().ar.photo = fr.result; render(); }; fr.readAsDataURL(e.target.files[0]);   // 照片只在手機裡處理，不上傳
  });

  // ---------- 固定連結：app.html#p=light（門市 QR 加 &s=mz） ----------
  // 登入流程跑完（家庭帳號要等首頁資料 S.hh 載好）第一次畫面時才換頁，避免被登入後的首頁蓋掉
  let deep = null, dT = null, keep = null;
  const readP = () => { const m = /#p=([a-z0-9_]+)(?:&s=([a-z]+))?/.exec(location.hash); deep = m ? { sku: m[1], store: m[2] || null } : null; };
  const ready = v => S.me && S.me.role && !/^(login|staffLogin|register|fgpw|boot)$/.test(v || '') && (S.me.role !== 'family' || S.hh);
  const openP = () => { const d = deep; deep = null; if (!d || !P(d.sku)) return; const c = C(); c.sku = d.sku; c.store = d.store; c.open = null; setTimeout(() => { S.stack = [S.stack[0] || 'home', 'pc']; J.LOAD.pc().then(render).catch(() => { }); }, 0); };
  readP(); window.addEventListener('hashchange', () => { readP(); if (deep && ready(S.stack[S.stack.length - 1])) openP(); });
  window.JJJHOOKS.push(() => {
    // 登入流程最後會把畫面設回首頁；連結打開後 5 秒內、使用者還沒點畫面，被設回首頁就再換回來
    if (keep && Date.now() < keep.until && S.stack.length === 1 && S.stack[0] !== 'pc') { deep = keep.d; keep = null; }
    if (!deep) return; clearTimeout(dT); dT = setTimeout(() => { if (deep && ready(S.stack[S.stack.length - 1])) { keep = { d: deep, until: Date.now() + 5000 }; openP(); } }, 300);
  });
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { keep = null; }, true));

  // ---------- 線上購物商品頁：揪夜安商品加「在長輩家擺擺看」（12/06 S15 定稿：原本 3D 看看／在我家看看／放在長輩家 3D 收成一顆，見 bb15.js） ----------
  J.JJJHOOK_C9 = 1;
  window.JJJHOOKS.push((v, el) => {
    if (v !== 'esprod' || !S.esp || !INFO[S.esp] || el.querySelector('.c9ent')) return;
    const at = el.querySelector('.espd'); if (!at) return;
    at.insertAdjacentHTML('beforebegin', `<div class="c9ent"><button type="button" data-c9e="bb">在長輩家擺擺看</button></div>`);
  });
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-c9e]'); if (!t) return; e.stopPropagation();
    const c = C(); c.sku = S.esp; if (t.dataset.c9e === 'bb') { if (J.openBB) J.openBB({ sku: S.esp }); return; }
    go(t.dataset.c9e);
  }, true);

  if (!document.getElementById('c9Css')) {
    const s = document.createElement('style'); s.id = 'c9Css'; s.textContent = `
.c9{background:#F4F2F0}.c9 small,.c9sheet small{display:block;color:#7A736D;font-size:12px}
.c9tab{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px 12px 0}.c9tab button{min-height:44px;border-radius:12px;border:1px solid #e6e1dc;background:#fff;font:inherit;font-weight:800;cursor:pointer;text-align:center;justify-content:center}.c9tab .on{background:${R};border-color:${R};color:#fff}
.c9scene{position:relative;margin:12px;border-radius:16px;overflow:hidden;background:#F1EFEC;aspect-ratio:1/0.92}.c9scene .in{position:absolute;inset:0;transform:scale(1.55);transform-origin:56% 37%}.c9scene img{display:block;width:100%;height:100%;object-fit:cover}
.c9hint{position:absolute;right:10px;bottom:10px;background:#fff;border-radius:999px;padding:4px 12px;font-size:12.5px}
.c9pin{position:absolute;transform:translate(-15px,-50%) scale(.65);transform-origin:15px 50%;display:flex;align-items:center;gap:4px;border:0;background:none;padding:0;cursor:pointer;font:inherit}
.c9pin i{font-style:normal;width:30px;height:30px;border-radius:50%;background:#fff;color:${R};font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 3px rgba(212,0,60,.35),0 2px 6px rgba(0,0,0,.25)}
.c9pin span{background:rgba(29,36,51,.86);color:#fff;border-radius:8px;padding:3px 8px;font-size:12.5px;white-space:nowrap}.c9pin.dim{opacity:.45;z-index:1}.c9pin:not(.dim){z-index:2}.c9pin:not(.dim) i{background:${R};color:#fff}
.c9walk{position:absolute;left:12px;top:12px;background:rgba(29,36,51,.86);color:#fff;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:700}
.c9card,.c9box{margin:0 12px 12px;background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 1px 3px rgba(0,0,0,.06)}.c9card p{margin:6px 0 0;color:#6B6560;font-size:13.5px;line-height:1.6}.c9box{padding:2px 16px}
.c9two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.c9two.g{margin:0 12px 16px}.c9two button{min-height:48px;border-radius:24px;font:inherit;font-weight:800;cursor:pointer;text-align:center;display:flex;align-items:center;justify-content:center}
.c9two .a{border:0;background:${R};color:#fff}.c9two .b{border:1px solid ${R};background:#fff;color:${R}}.c9two.g .b{border-color:#e6e1dc;color:#1D2433;border-radius:14px}.c9two button:disabled{opacity:.6;cursor:default}
.c9bg{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:40}
.c9sheet{position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:min(100%,430px);max-height:82vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -4px 16px rgba(0,0,0,.12);padding:10px 16px 18px;z-index:41}
.c9sheet .grab{width:40px;height:4px;border-radius:2px;background:#d9d4cf;margin:0 auto 12px}
.c9hd{display:flex;gap:12px;align-items:center}.c9hd>img{width:84px;height:84px;border-radius:12px;object-fit:cover;background:#F4F2F0;flex:none}.c9hd b{font-size:17px}
.c9pz{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:4px}.c9pz>b{font-size:22px}.c9pz s{color:#9A938D;font-size:13px}.c9pz span{font-size:12.5px;color:#7A736D}
.c9chip{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}.c9chip button{border:1px solid #e6e1dc;background:#fff;border-radius:999px;padding:4px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.c9row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #EEEAE6;font-size:14px}.c9row.l{border-bottom:0}.c9row>span{color:#7A736D;font-size:13.5px}.c9row b{text-align:right}
.c9sheet .c9row{margin:0 4px}
.c9to{margin:6px 0 4px;padding:8px 10px;background:#F4F2F0;border-radius:12px;display:flex;align-items:center;gap:10px}.c9to img{width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none}.c9to span{flex:1;min-width:0;line-height:1.35}.c9to b{font-size:14.5px}
.c9to button{flex:none;border:1px solid #e6e1dc;background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.c9pk{padding:6px 0 2px}.c9pr{display:flex;gap:6px;margin-top:6px}.c9pr button{flex:1;text-align:center;min-height:40px;border-radius:10px;border:1px solid #e6e1dc;background:#fff;font:inherit;font-weight:700;cursor:pointer}.c9pr .on{border-color:${R};color:${R};background:#FFF5F8}
.c9lk{display:block;width:100%;text-align:center;margin-top:10px;font:inherit;font-size:13.5px;font-weight:700;color:${R};background:none;border:0;cursor:pointer;min-height:36px}
.c9sh{margin-top:12px;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1dc;border-radius:12px;padding:10px 12px}.c9sh span{flex:1;font-size:13.5px;line-height:1.5}
.c9sh button{flex:none;min-height:40px;padding:0 14px;border-radius:20px;border:0;background:${LG};color:#fff;font:inherit;font-weight:800;cursor:pointer}
.c9st{margin:12px 12px 0;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:1px solid #e6e1dc;border-radius:12px;padding:8px 12px;font-size:13.5px}.c9st span{display:flex;flex-wrap:wrap;align-items:baseline}.c9st small{display:inline}
.c9st button{border:0;background:none;color:${R};font:inherit;font-weight:700;cursor:pointer;flex:none}
.c9big{margin:12px;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.06)}.c9big .im{position:relative;height:210px;background:#F4F2F0 center/cover}
.c9big .im button{position:absolute;bottom:10px;background:rgba(255,255,255,.94);border:0;border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.c9big .im button:first-child{left:10px}.c9big .im button:last-child{right:10px}
.c9big .bd{padding:12px 14px 14px}.c9big .t{font-size:18px}.c9big .k3{margin-top:10px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;border-top:1px solid #EEEAE6;padding-top:10px}
.c9big .k3>div+div{border-left:1px solid #EEEAE6}.c9big .k3 b{display:block;font-size:14px}
.c93d{position:relative;margin:12px;height:340px;border-radius:16px;background:#F1EFEC;overflow:hidden;touch-action:none}.c93d canvas{display:block}
.c93d .sz{position:absolute;left:12px;top:12px;border:0;background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;z-index:2}
.c93d .hint{position:absolute;right:12px;bottom:12px;background:#fff;border-radius:999px;padding:4px 12px;font-size:12.5px;z-index:2}.c93d .dm{position:absolute;left:50%;bottom:52px;transform:translateX(-50%);font-size:13px;color:#4A4540;border-top:2px solid #333;padding-top:2px;min-width:120px;text-align:center}
.c9main{display:block;width:100%;min-height:52px;border-radius:26px;border:0;background:${R};color:#fff;font:inherit;font-size:17px;font-weight:800;cursor:pointer;text-align:center}
.c9nt{text-align:center;color:#7A736D;font-size:13px;line-height:1.6;margin:10px 0 16px}
.c9ar{position:relative;height:100%;min-height:600px;background:#111;overflow:hidden;touch-action:none;user-select:none}.c9ar video,.c9ar .ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.c9ar .top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;z-index:3}.c9ar .top button{background:none;border:0;color:#fff;font:inherit;font-size:15px;cursor:pointer;min-width:44px;min-height:44px}
.c9ar .pill{background:rgba(0,0,0,.55);color:#fff;border-radius:999px;padding:5px 14px;font-size:14px}
.c9ar .tip{position:absolute;left:50%;top:38%;transform:translateX(-50%);background:rgba(0,0,0,.55);color:#fff;border-radius:16px;padding:8px 14px;font-size:14px;max-width:70%;text-align:center;z-index:2;pointer-events:none}
.c9ar .obj{position:absolute;transform:translate(-50%,-50%);text-align:center;z-index:2;cursor:grab}.c9ar .obj img{width:64px;height:64px;object-fit:cover;border-radius:10px;border:2px solid #fff;box-shadow:0 0 24px rgba(255,200,110,.7)}
.c9ar .obj span{display:block;margin-top:8px;background:rgba(0,0,0,.6);color:#fff;border-radius:999px;padding:3px 10px;font-size:12.5px;white-space:nowrap}
.c9ar .bot{position:absolute;left:12px;right:12px;bottom:16px;display:grid;grid-template-columns:1fr 1.2fr;gap:10px;z-index:3}.c9ar .bot>*{min-height:52px;border-radius:26px;font:inherit;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:0}
.c9ar .w{background:#fff;color:#1D2433}.c9ar .r{background:${R};color:#fff}.c9ar .r:disabled{opacity:.6}
.c9bb{margin-top:12px}.c9ent{display:grid;grid-template-columns:1fr;gap:6px;padding:8px 12px 0}.c9ent button{min-height:40px;border-radius:12px;border:1px solid ${R};background:#fff;color:${R};font:inherit;font-size:13px;font-weight:700;cursor:pointer;text-align:center;display:flex;align-items:center;justify-content:center;padding:0 4px}
`; document.head.appendChild(s);
  }
})();
