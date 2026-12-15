// 揪居家｜S13 3D 場景 → 商品小卡 → AR（12/05 使用者定稿 S13；試點只做臥室到浴室）
// S13-1 長輩家 3D 導覽（s3d）：12/06 刪除，改由擺擺看（bb15.js）；PINS 只留來決定小卡預設空間
// S13-2 商品小卡：價格與線上購物同一份（JJJSHOP.BY）；加入我家（選長輩家與空間，可「更換」）、加入購物車、看完整商品頁、用 LINE 傳送
// S13-2 門市掃 QR code（pc）：固定連結 app.html#p=sku（門市 QR 加 &s=mz），沒登入先登入，登入後回到同一張
// 12/14 免登入看小卡：未登入掃 QR 直接看價格與規格；加入我家、加入購物車、用 LINE 傳送要登入，登入後回到同一張並接著做
// S13-3 3D 商品頁（p3d）：12/08 S40 刪除（程式畫的方塊）；小卡「3D 看看」改開擺擺看（bb15.js），商品先放在林媽媽家走道；尺寸併到小卡規格
// S13-4 在我家看看（par）：開後鏡頭，商品照實際大小比例擺上去；放好了存到我家。手機不支援時改用拍照擺放
// 正式版：iPhone 用 Apple「快速查看」（USDZ）、Android 用 Google「實境檢視」（GLB），模型做法見 3D→AR Phase 0 文件
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, api } = J;
  const SH = () => window.JJJSHOP || { BY: {}, NIGHT: { items: [] }, TIERS: [] };
  const $ = n => '$' + Number(n || 0).toLocaleString();
  const R = '#D4003C', LG = '#06C755';
  const STORES = { mz: '高雄民族店', cq: '高雄澄清店', sm: '高雄三民中華店' }; // s= 代碼與總部「店頭商品卡列印」（shelf.js）一致
  // 尺寸（公分，寬×高×深）與小卡上的三格重點；揪夜安以外的商品只顯示價格與購買
  const INFO = {
    light: { size: [8, 8, 6.2], k3: [['8 公分', '磁吸可轉 360°'], ['免鑽孔', '底座背膠'], ['有人才亮', '暖黃光']], spec: [['尺寸', '80 × 62 mm（官網規格）'], ['材質', 'ABS、霧面擴散罩'], ['安裝', '底座背膠黏貼，離地 30 公分']], ar: '離地 30 公分' },
    strip: { size: [60, 1.5, 1], k3: [['60 公分', '可依門寬剪'], ['免鑽孔', '背膠黏貼'], ['有人才亮', '照亮門檻']], spec: [['尺寸', '長 60 × 寬 1.5 公分'], ['安裝', '貼在門檻前緣，免鑽孔']], ar: '貼在門檻前緣' },
    mat: { size: [60, 1, 40], k3: [['60 × 40', '公分'], ['止滑底', '不用黏'], ['可水洗', '浴室門口用']], spec: [['尺寸', '60 × 40 公分'], ['安裝', '直接鋪在浴室門口']], ar: '鋪在浴室門口' },
    rail: { size: [52, 8, 10], k3: [['52 公分', '長度'], ['師傅安裝', '鑽孔固定'], ['床邊起身', '握得住']], spec: [['尺寸', '長 52 公分'], ['價格', '扶手 $699｜師傅安裝 $800'], ['安裝', '師傅到府鑽孔固定']], ar: '握把高約 75 公分' },
    btn: { size: [8.6, 8.6, 1.2], k3: [['8.6 公分', '大按鍵'], ['免鑽孔', '背膠黏貼'], ['躺著按得到', '床邊用']], spec: [['尺寸', '8.6 × 8.6 公分'], ['安裝', '背膠黏貼在床邊']], ar: '貼在床邊伸手處' },
  };
  // 長輩家公版 3D 圖（home/tpl/A_3d.jpg）上的紅點：[編號, sku, 名稱, 空間, 左%, 上%]
  const TABS = ['臥室', '走道', '浴室']; // 小卡「更換」可選的空間
  const PINS = [[1, 'light', '感應夜燈', '走道', 48, 42], [1, 'light', '感應夜燈', '臥室', 46, 17], [2, 'rail', '扶手', '臥室', 55, 29], [3, 'strip', '門檻燈條', '浴室', 61, 39], [4, 'mat', '止滑墊', '浴室', 69, 47]];
  const P = sku => SH().BY[sku];
  const tierTxt = () => { const T = SH().TIERS; return T.length ? `${T[0][0]} 件 ${T[0][2]}｜${T[1][0]}～${T[2][0] - 1} 件 ${T[1][2]}` : ''; };
  const night = sku => SH().NIGHT.items.find(x => x.sku === sku);
  const C = () => S.c9 || (S.c9 = {});
  // LINE 內建瀏覽器開不了 AR 快速查看，連結加 openExternalBrowser=1 改用手機的瀏覽器開
  const linkOf = (sku, store) => location.origin + location.pathname + '?openExternalBrowser=1#p=' + sku + (store ? '&s=' + store : '');
  const elder = () => { if (!S.me) return '長輩家'; const d = C().d, H = d && d.homes, h = H && (H.find(x => x.id === C().hid) || H[0]); return h ? h.name : (J.homeInfo ? J.homeInfo('parents').name : '長輩家'); };
  const lenM = () => { const a = S.hh && S.hh.assessment && S.hh.assessment.measures; const v = a && +(a.bed_bath_m || a.corridor_m); return v > 0 ? v : 4.2; };

  async function loadCard(sku) {
    const c = C(); c.sku = sku;
    if (!S.me) c.d = { homes: [], saved: [], guest: 1 }; else try { c.d = await api('/card/' + sku); } catch (e) { c.d = null; }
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

  // 12/08 S40：原 3D 商品頁的尺寸、材質、安裝併到小卡規格（#112）
  const specRows = sku => { const inf = INFO[sku]; return inf ? inf.spec.filter(([k]) => k !== '價格').map(([k, v]) => `<div class="c9row"><span>${k}</span><b>${v}</b></div>`).join('') : ''; };
  // ---------- S13-2 門市掃 QR code／LINE 連結打開的商品頁 ----------
  V.pc = () => {
    const c = C(), p = P(c.sku); if (!p) return `${J.stf('商品')}<div class="scroll"><div class="card muted">找不到這個商品</div></div>`;
    const st = STORES[c.store], inf = INFO[p.sku], gu = !S.me;
    return `${J.stf(st ? st.replace('高雄', '') + '｜掃描結果' : '商品小卡')}<div class="scroll c9">
      ${st ? `<div class="c9st"><span><b>你在${st}</b><small>${c.store === 'mz' ? '｜展示區第 2 區有實品' : ''}</small></span><button type="button" data-c9="clerk">找店員示範</button></div>` : ''}
      <div class="c9big"><div class="im" style="background-image:url(${p.img})">${gu ? '' : '<button type="button" data-c9go="bb3d">3D 看看</button>'}<button type="button" data-c9="arnative">在我家看看（AR）</button></div>
        <div class="bd"><b class="t">${esc(p.n)}</b>${p.on ? `<small class="c9on">官網：${esc(p.on)}｜${esc(p.no)}</small>` : ''}${priceLine(p)}${p.fee ? `<small class="c9on">扶手 ${$(p.item)}｜師傅安裝 ${$(p.fee)}</small>` : ''}${inf ? `<div class="k3">${inf.k3.map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join('')}</div>` : ''}</div></div>
      ${c.d ? `<div class="c9box">${specRows(p.sku)}${rows(p.sku) || '<div class="c9row l"><span>取得</span><b>宅配或到民族店取貨</b></div>'}</div><div style="margin:0 20px">${gu ? btns(p.sku) + '<button type="button" class="c9lk" data-c9go="esprod">看完整商品頁</button>' : c.d.homes.length ? btns(p.sku) : `<div class="c9two"><button type="button" class="a" data-esadd="${p.sku}">加入購物車</button><button type="button" class="b" data-c9go="esprod">看完整商品頁</button></div>`}${gu ? '' : '<button type="button" class="c9main c9bb" data-c9go="bb">在長輩家擺擺看</button>'}${share(p.sku, c.store)}</div>` : '<div class="card muted">載入中…</div>'}</div>`;
  };
  // ---------- 12/07 S21 正式版 AR：iPhone 快速查看（USDZ）、Android 實境檢視（GLB），都不行才用鏡頭版 ----------
  const MODELS = ['light', 'strip', 'mat', 'rail'];
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const qlOK = () => { const a = document.createElement('a'); return !!(a.relList && a.relList.supports && a.relList.supports('ar')); };
  const inLine = () => /Line\//i.test(navigator.userAgent);
  const arWay = (sku) => !MODELS.includes(sku) || inLine() ? 'cam' : isIOS() && qlOK() ? 'ios' : /Android/i.test(navigator.userAgent) ? 'android' : 'cam';
  const AR_TXT = { ios: '這支 iPhone 會用「快速查看」打開，照實際大小放到牆上或地上', android: '這支手機會用 Google「實境檢視」打開，照實際大小放到牆上或地上', cam: '這台裝置會用鏡頭版：開鏡頭疊上商品圖，照比例示意' };
  function openAR(p) {
    const way = arWay(p.sku), abs = (f) => new URL('models/' + f, location.href).href;
    if (way === 'ios') { const a = document.createElement('a'); a.rel = 'ar'; a.href = abs(p.sku + '.usdz') + '#allowsContentScaling=0'; a.appendChild(document.createElement('img')); document.body.appendChild(a); a.click(); a.remove(); return true; }
    if (way === 'android') { location.href = 'intent://arvr.google.com/scene-viewer/1.2?file=' + encodeURIComponent(abs(p.sku + '.glb')) + '&mode=ar_preferred&resizable=false&title=' + encodeURIComponent(p.n.replace(/（.*$/, '')) + '#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=' + encodeURIComponent(location.href) + ';end;'; return true; }
    return false;
  }
  J.C9AR = { arWay, MODELS };
  J.C9INFO = INFO; // S70：要裝哪些的規格面板沿用小卡規格（不含價格）
  // ---------- S13-4 在我家看看（AR） ----------
  V.par = () => {
    const c = C(), p = P(c.sku) || P('light'), inf = INFO[p.sku] || INFO.light, a = c.ar || (c.ar = { x: 62, y: 58 });
    return `<div class="c9ar" id="c9ar"><video id="c9v" playsinline muted autoplay></video>${a.photo ? `<img class="ph" src="${a.photo}" alt="">` : '<img class="ph fb" src="home/svc/j0.jpg" alt="走道照片（鏡頭打不開時的示意）">'}
      <div class="top"><button type="button" data-c9="arx" aria-label="返回上一頁">‹ 返回</button><span class="pill">照比例示意</span><button type="button" class="aplus" data-a="big" aria-pressed="${S.big}">大字</button></div>
      <div class="tip">${a.placed ? '可以再拖曳調整位置' : '移動手機找到牆面，點一下放上去'}</div>
      ${a.placed ? `<div class="obj" id="c9obj" style="left:${a.x}%;top:${a.y}%"><img src="${p.img}" alt="${esc(p.n)}"><span>${esc(inf.ar)}</span></div>` : ''}
      <div class="cap54">示意比例，位置與大小以師傅到府覆核為準</div>
      <div class="bot"><label class="w">拍照<input type="file" accept="image/*" capture="environment" data-c9f="1" hidden></label><button type="button" class="r" data-c9="arsave" ${a.placed ? '' : 'disabled'}>放好了，存到我家</button></div></div>`;
  };

  // 12/06 S13 收斂：舊的長輩家 3D 看看（s3d）刪除，紅點、關燈、走一遍改由擺擺看（bb15.js）；舊連結回首頁
  if (S.stack && S.stack.some(v => v === 's3d' || v === 'p3d')) S.stack = S.stack.filter(v => v !== 's3d' && v !== 'p3d');
  J.LOAD.pc = async () => { await loadCard(C().sku || 'light'); };
  J.LOAD.par = async () => { if (!C().d) await loadCard(C().sku || 'light'); };
  if (J.NO_NAV && !J.NO_NAV.includes('par')) J.NO_NAV.push('par');
  const go = v => { S.stack.push(v); (J.LOAD[v] ? J.LOAD[v]() : Promise.resolve()).then(render); };

  // ---------- AR 鏡頭 ----------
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
  });

  // ---------- 事件 ----------
  const view = document.getElementById('view');
  view.addEventListener('click', async e => {
    const t = e.target.closest('[data-c9],[data-c9go],[data-c9h],[data-c9s],[data-c9line]'); if (!t || t.disabled) return;
    e.stopPropagation(); const d = t.dataset, c = C();
    if (!S.me && (d.c9 === 'save' || d.c9line)) { needLogin(d.c9 === 'save' ? 'save' : 'line', d.c9line ? d.c9line.split('|')[0] : c.sku, d.c9line ? d.c9line.split('|')[1] : c.store); return; }
    if (d.c9h) { c.hid = +d.c9h; render(); }
    else if (d.c9s) { c.space = d.c9s; c.pick = 0; render(); }
    else if (d.c9go) {
      const sku = c.open || c.sku; c.sku = sku;
      if (d.c9go === 'esprod') { S.esp = sku; go('esprod'); } else if (d.c9go === 'bb') { c.open = null; if (J.openBB) J.openBB({ sku }); } else if (d.c9go === 'bb3d') { c.open = null; if (J.openBB) J.openBB({ sku, once: 1 }); } else go(d.c9go);
    } else if (d.c9line) {
      const [sku, st] = d.c9line.split('|'), p = P(sku);
      window.open('https://line.me/R/share?text=' + encodeURIComponent(`${p.n} ${$(p.price)}，一起看看 ${linkOf(sku, st)}`), '_blank', 'noopener');
    } else {
      const a = d.c9;
      if (a === 'arnative') { const p = P(c.sku) || P('light'); if (!openAR(p)) go('par'); }
      else if (a === 'close') { c.open = null; c.pick = 0; render(); }
      else if (a === 'pick') { c.pick = !c.pick; render(); }
      else if (a === 'save' || a === 'arsave') {
        const sku = c.open || c.sku;
        if (!c.hid) { toast('先用家庭帳號登入，才能存到長輩家'); return; }
        try { const r = await api('/home/picks', { method: 'POST', body: { sku, household_id: c.hid, space: c.space || '走道', src: a === 'arsave' ? 'AR' : (c.store ? '門市 QR' : '小卡') } }); await loadCard(sku); toast(`已加入${r.home}・${r.space}`); if (a === 'arsave') { stopCam(); S.stack.pop(); } render(); } catch (er) { toast(er.message); }
      } else if (a === 'clerk') toast(c.store === 'mz' || !STORES[c.store] ? '已通知民族店店員，請在展示區第 2 區稍候' : '已通知' + STORES[c.store].replace('高雄', '') + '店員，請稍候');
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
  const GO_OK = ['m2', 'gift']; // S60：DM 型錄 QR（#go=m2 揪夜安→揪居家頁；#go=gift 周邊好禮→換好禮）
  const readP = () => { const m = /#p=([a-z0-9_]+)(?:&s=([a-z]+))?/.exec(location.hash), g = /#go=([a-z0-9]+)/.exec(location.hash); deep = m ? { sku: m[1], store: m[2] || null } : g && GO_OK.includes(g[1]) ? { go: g[1] } : null; };
  const ready = v => S.me && S.me.role && !/^(login|staffLogin|register|fgpw|boot)$/.test(v || '') && (S.me.role !== 'family' || S.hh);
  // 未登入：直接看小卡；要帳號的動作先問登入，登入後回到同一張並接著做
  const needLogin = (act, sku, store) => {
    const old = document.getElementById('gsheet'); if (old) old.remove();
    const why = { save: '登入後就能加入我家', cart: '登入後就能加入購物車', line: '登入後就能用 LINE 傳送' }[act];
    const d = document.createElement('div'); d.id = 'gsheet'; d.className = 'gsheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', '需要登入');
    d.innerHTML = `<div><div class="grab"></div><h3>${why}</h3><p>登入後會回到這張商品小卡，接著完成剛才的動作。</p><button class="btn" data-g="login">登入</button><button class="btn ghost" data-g="register">註冊會員（約 2 分鐘）</button><button class="lglink" style="display:block;margin:10px auto 0;color:var(--muted)" data-g="close">繼續逛逛</button></div>`;
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-g]'); if (e.target === d || (b && b.dataset.g === 'close')) { d.remove(); return; } if (!b) return; d.remove();
      deep = { sku, store: store || null, act }; S.after = null;
      if (b.dataset.g === 'register') { S.reg = null; S.stack = ['login', 'register']; } else S.stack = ['login']; render();
    });
    document.body.appendChild(d);
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-esadd]'); if (!t || S.me || S.stack[S.stack.length - 1] !== 'pc') return;
    e.stopImmediatePropagation(); e.preventDefault(); needLogin('cart', t.dataset.esadd, C().store);
  }, true);
  // app.html boot：沒登入但連結是 #p=sku 時，不進登入頁，直接開小卡（返回回訪客首頁）
  J.C9GUEST = () => {
    if (S.me || !deep || !deep.sku || !P(deep.sku)) return false;
    const c = C(); c.sku = deep.sku; c.store = deep.store; c.open = null; c.d = { homes: [], saved: [], guest: 1 }; deep = null;
    S.guest = true; S.stack = ['home', 'pc']; render(); return true;
  };
  const openP = () => { const d = deep; deep = null; if (d && d.go) { setTimeout(() => { S.stack = [S.stack[0] || 'home', d.go]; render(); }, 0); return; } if (!d || !P(d.sku)) return; const c = C(); c.sku = d.sku; c.store = d.store; c.open = null; setTimeout(() => { S.stack = [S.stack[0] || 'home', 'pc']; J.LOAD.pc().then(() => { render(); if (d.act) setTimeout(() => { const q = { save: '[data-c9="save"]', cart: '[data-esadd="' + d.sku + '"]', line: '[data-c9line]' }[d.act], b = q && document.querySelector('#view ' + q); if (b && !b.disabled) b.click(); }, 50); }).catch(() => { }); }, 0); };
  readP(); window.addEventListener('hashchange', () => { readP(); if (deep && ready(S.stack[S.stack.length - 1])) openP(); });
  window.JJJHOOKS.push(() => {
    // 登入流程最後會把畫面設回首頁；連結打開後 5 秒內、使用者還沒點畫面，被設回首頁就再換回來
    if (keep && Date.now() < keep.until && S.stack.length === 1 && S.stack[0] !== 'pc' && S.stack[0] !== (keep.d && keep.d.go)) { deep = keep.d; keep = null; }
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
.c9hint{position:absolute;right:10px;bottom:10px;background:#fff;border-radius:999px;padding:4px 12px;font-size:12.5px}
.c9card,.c9box{margin:0 20px 12px;background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 1px 3px rgba(0,0,0,.06)}.c9card p{margin:6px 0 0;color:#6B6560;font-size:13.5px;line-height:1.6}.c9box{padding:2px 16px}
.c9two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.c9two.g{margin:0 20px 16px}.c9two button{min-height:48px;border-radius:24px;font:inherit;font-weight:800;cursor:pointer;text-align:center;display:flex;align-items:center;justify-content:center}
.c9two .a{border:0;background:${R};color:#fff}.c9two .b{border:1px solid ${R};background:#fff;color:${R}}.c9two.g .b{border-color:#e6e1dc;color:#1D2433;border-radius:14px}.c9two button:disabled{opacity:.6;cursor:default}
.c9bg{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:40}
.c9sheet{position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:min(100%,430px);max-height:82vh;overflow:auto;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -4px 16px rgba(0,0,0,.12);padding:10px 16px 18px;z-index:41}
.c9sheet .grab{width:40px;height:4px;border-radius:2px;background:#d9d4cf;margin:0 auto 12px}
.c9hd{display:flex;gap:12px;align-items:center}.c9hd>img{width:84px;height:84px;border-radius:12px;object-fit:cover;background:#F4F2F0;flex:none}.c9hd b{font-size:17px}
.c9on{display:block;color:#6B6661;font-size:12.5px;margin-top:2px}.c9pz{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-top:4px}.c9pz>b{font-size:22px}.c9pz s{color:#9A938D;font-size:13px}.c9pz span{font-size:12.5px;color:#7A736D}
.c9chip{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}.c9chip button{border:1px solid #e6e1dc;background:#fff;border-radius:999px;padding:4px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.c9row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #EEEAE6;font-size:14px}.c9row.l{border-bottom:0}.c9row>span{color:#7A736D;font-size:13.5px}.c9row b{text-align:right}
.c9sheet .c9row{margin:0 4px}
.c9to{margin:6px 0 4px;padding:8px 10px;background:#F4F2F0;border-radius:12px;display:flex;align-items:center;gap:10px}.c9to img{width:40px;height:40px;border-radius:10px;object-fit:cover;flex:none}.c9to span{flex:1;min-width:0;line-height:1.35}.c9to b{font-size:14.5px}
.c9to button{flex:none;border:1px solid #e6e1dc;background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.c9pk{padding:6px 0 2px}.c9pr{display:flex;gap:6px;margin-top:6px}.c9pr button{flex:1;text-align:center;min-height:40px;border-radius:10px;border:1px solid #e6e1dc;background:#fff;font:inherit;font-weight:700;cursor:pointer}.c9pr .on{border-color:${R};color:${R};background:#FFF5F8}
.c9lk{display:block;width:100%;text-align:center;margin-top:10px;font:inherit;font-size:13.5px;font-weight:700;color:${R};background:none;border:0;cursor:pointer;min-height:36px}
.c9sh{margin-top:12px;display:flex;align-items:center;gap:10px;background:#fff;border:1px solid #e6e1dc;border-radius:12px;padding:10px 12px}.c9sh span{flex:1;font-size:13.5px;line-height:1.5}
.c9sh button{flex:none;min-height:40px;padding:0 14px;border-radius:20px;border:0;background:${LG};color:#fff;font:inherit;font-weight:800;cursor:pointer}
.c9st{margin:12px 20px 0;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:1px solid #e6e1dc;border-radius:12px;padding:8px 12px;font-size:13.5px}.c9st span{display:flex;flex-wrap:wrap;align-items:baseline}.c9st small{display:inline}
.c9st button{border:0;background:none;color:${R};font:inherit;font-weight:700;cursor:pointer;flex:none}
.c9big{margin:12px;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.06)}.c9big .im{position:relative;height:210px;background:#F4F2F0 center/cover}
.c9big .im button{position:absolute;bottom:10px;background:rgba(255,255,255,.94);border:0;border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.c9big .im button:first-child{left:10px}.c9big .im button:last-child{right:10px}
.c9big .bd{padding:12px 14px 14px}.c9big .t{font-size:18px}.c9big .k3{margin-top:10px;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;border-top:1px solid #EEEAE6;padding-top:10px}
.c9big .k3>div+div{border-left:1px solid #EEEAE6}.c9big .k3 b{display:block;font-size:14px}
.c9main{display:block;width:100%;min-height:52px;border-radius:26px;border:0;background:${R};color:#fff;font:inherit;font-size:17px;font-weight:800;cursor:pointer;text-align:center}
.c9nt{text-align:center;color:#7A736D;font-size:13px;line-height:1.6;margin:10px 0 16px}
.c9ar{position:relative;height:100%;min-height:600px;background:#111;overflow:hidden;touch-action:none;user-select:none}.c9ar video,.c9ar .ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.c9ar .top{position:absolute;left:0;right:0;top:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:space-between;padding:12px 14px;z-index:3}.c9ar .top button{background:none;border:0;color:#fff;font:inherit;font-size:15px;cursor:pointer;min-width:44px;min-height:44px}
.c9ar .pill{background:rgba(0,0,0,.55);color:#fff;border-radius:999px;padding:5px 14px;font-size:14px}
.c9ar .tip{position:absolute;left:50%;top:38%;transform:translateX(-50%);background:rgba(0,0,0,.55);color:#fff;border-radius:16px;padding:8px 14px;font-size:14px;max-width:70%;text-align:center;z-index:2;pointer-events:none}
.c9ar .obj{position:absolute;transform:translate(-50%,-50%);text-align:center;z-index:2;cursor:grab}.c9ar .obj img{width:64px;height:64px;object-fit:cover;border-radius:10px;border:2px solid #fff;box-shadow:0 0 24px rgba(255,200,110,.7)}
.c9ar .obj span{display:block;margin-top:8px;background:rgba(0,0,0,.6);color:#fff;border-radius:999px;padding:3px 10px;font-size:12.5px;white-space:nowrap}
.c9ar .cap54{position:absolute;left:0;right:0;bottom:132px;text-align:center;font-size:13px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);z-index:3;pointer-events:none}.c9ar .top .aplus{background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.4);border-radius:14px;padding:3px 10px;font-size:13px;min-width:64px}.c9ar~.aifab{opacity:.8}
.c9ar .bot{position:absolute;left:12px;right:12px;bottom:72px;display:grid;grid-template-columns:1fr 1.2fr;gap:10px;z-index:3}.c9ar .bot>*{min-height:52px;border-radius:26px;font:inherit;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;border:0}
.c9ar .w{background:#fff;color:#1D2433}.c9ar .r{background:${R};color:#fff}.c9ar .r:disabled{opacity:.6}
.c9bb{margin-top:12px}.c9ent{display:grid;grid-template-columns:1fr;gap:6px;padding:8px 12px 0}.c9ent button{min-height:40px;border-radius:12px;border:1px solid ${R};background:#fff;color:${R};font:inherit;font-size:13px;font-weight:700;cursor:pointer;text-align:center;display:flex;align-items:center;justify-content:center;padding:0 4px}
`; document.head.appendChild(s);
  }
})();
