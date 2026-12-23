// 揪居家｜S50 新莊店訪談回饋（第一批＋第二批，12/11）
// 依新莊店店長訪談與商業分析：預覽標籤、派工前長輩同意、方案明細、手機核准、施工條件、代客建檔、
// 揪問分級、提醒頻率、追蹤上限、認證必修、周邊好禮任務、校園大使測驗、1966 申請準備卡、揪居家社群。
// 都是在既有畫面上補一塊（JJJHOOKS），或新增獨立頁面；不改既有資料流程。示範資料存在本機。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, go, hdr } = J;
  const KEY = 'jjj_s50';
  const st = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const EN = () => (S.ctx && S.ctx.elder) || (S.hh && S.hh.household && S.hh.household.elder_name) || '林媽媽';
  const role = () => (S.me && S.me.role) || '';
  const PV_LIST_HIDE = ['bbph', 'b3full']; // S52：有固定底欄的方案頁，揪揪改從預覽列的「問揪揪」進入
  const NEWV = ['chat', 'acr', 'acrv', 'astamp', 'ltc', 'cm', 'cmp', 'cmw', 'apq', 'xreg'];
  if (window.JJJAI) PV_LIST_HIDE.forEach(v => { if (!window.JJJAI.HIDE.includes(v)) window.JJJAI.HIDE.push(v); });
  NEWV.forEach(v => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); if (window.JJJAI && !window.JJJAI.HIDE.includes(v)) window.JJJAI.HIDE.push(v); });

  // ---------- 共用小元件 ----------
  const chips = (k, list, multi) => `<div class="s50chips">${list.map(x => { const cur = st[k], on = multi ? (cur || []).includes(x) : cur === x; return `<button type="button" class="chip" data-s50="pick|${k}|${esc(x)}|${multi ? 1 : 0}" aria-pressed="${on}">${esc(x)}</button>`; }).join('')}</div>`;
  const row = (a, b) => `<div class="row"><span>${a}</span><span style="text-align:right">${b}</span></div>`;
  const once = (root, key) => root.querySelector(`[data-s50k="${key}"]`);
  function put(view, key, html, where) {
    const sc = view.querySelector('.scroll'); if (!sc || once(sc, key)) return null;
    const box = document.createElement('div'); box.setAttribute('data-s50k', key); box.innerHTML = html;
    if (where === 'start') sc.insertBefore(box, sc.firstChild);
    else if (where && where.nodeType) where.parentNode.insertBefore(box, where.nextSibling);
    else sc.appendChild(box);
    return box;
  }
  const decade = n => `${Math.floor(n / 10) * 10} 多歲`;
  function maskAge(view) { // 門市端不顯示精確年齡（新莊店回饋：首頁隱藏精確年齡、病史與消費總額）
    const w = document.createTreeWalker(view, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (/\d{2} 歲/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(\d{2}) 歲/g, (m, a) => decade(+a));
  }

  // ---------- 第一批｜步驟 4 觸發體驗：預覽標籤＋施工方式提醒＋三種體驗 ----------
  const PV_VIEWS = ['bbph', 'b3full']; // S54：optA、opt、optC、x35d、bb、par、esar 改用正式版型（s54.js），不再放預覽列
  const EXP = {
    改善: ['居家改善', '燈光、止滑、門檻提示的前後對比；位置與效果是示意，師傅到府覆核後才定案。'],
    清洗: ['清洗', '看清洗前後實拍與標準流程（拆洗、清洗、測試、拍照存證）；保固天數寫在方案明細。'],
    安裝: ['安裝', '看安裝位置、固定方式（背膠或鑽孔）與預計工時；老屋走線、打孔限制由師傅現場確認。']
  };
  // S52：預覽改成一行小字＋三個重點，施工方式收進展開（原本的大卡把方案擠到第二屏）
  // S54：走道頁（opt）只留「居家改善／清洗／安裝」分段鈕與一句說明，放在標題下（預覽列拿掉）
  function expBox() {
    const t = st.exp || '改善', e = EXP[t];
    return `<div class="s54exp" data-s50pv="1"><div class="seg s50seg s54seg" role="group" aria-label="體驗類型">${Object.keys(EXP).map(k => `<button type="button" data-s50="exp|${k}" aria-pressed="${t === k}">${EXP[k][0]}</button>`).join('')}</div><div class="muted" style="font-size:.85em;margin-top:6px">${e[1]}</div></div>`;
  }
  function pvCard(v) {
    const t = st.exp || '改善', e = EXP[t];
    const seg = v === 'opt' ? `<div class="seg s50seg" role="group" aria-label="體驗類型" style="margin-top:8px">${Object.keys(EXP).map(k => `<button type="button" data-s50="exp|${k}" aria-pressed="${t === k}">${EXP[k][0]}</button>`).join('')}</div><div class="muted" style="font-size:.85em;margin-top:6px">${e[1]}</div>` : '';
    return `<div class="s52pv" data-s50pv="1"><div class="s52pvl"><span class="s52tag">示意</span><span class="muted">位置與效果以師傅到府覆核為準，不是完工保證；需現場確認</span><button type="button" class="s52ask" data-go="ai">問揪揪</button></div>
      <div class="s52keys"><span><b>約 2 小時</b><small>預計施工</small></span><span><b>12/16 起</b><small>最快可預約</small></span><span><b>設備 5 年</b><small>保固</small></span></div>
      <details class="s52more"><summary>施工方式</summary><div class="muted">背膠或鑽孔依門框材質；老屋走線、牆面與插座由師傅現場確認。</div></details>${seg}</div>`;
  }

  // ---------- 第一批｜步驟 7 提供方案：方案明細 ----------
  // S64（12/14 使用者選 B）：方案明細分「時間／費用／售後」三組，每列上灰色小字標籤、下 15px 內容；內容不變
  function planCard() {
    const G = [['時間', [['最快可預約日', ((d) => { d.setDate(d.getDate() + 3); return `${d.getMonth() + 1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）起`; })(new Date())] /* S131：不寫死日期 */, ['預計施工時間', '約 2 小時（標準安裝包）']]],
      ['費用', [['加價條件', '需鑽孔、插座要新增或移位、門檻要泥作，先報價經你同意才施工'], ['不包含', '泥作、木作、油漆、隔間與電路重拉']]],
      ['售後', [['保固', '設備 5 年、施工 1 年；冷氣清洗 30 天'], ['延長保固', '冷氣已含 8 年；電視、小家電可加購'], ['舊機回收', '廢四機一對一免費回收（買一台收一台同類）']]]];
    return `<div class="card s50plan" data-s50plan="1"><b>方案明細</b><div class="muted" style="font-size:.85em;margin:2px 0 4px">方案價格以門市店員報價為準</div>
      ${G.map(([h, L]) => `<div class="s64g" data-s64g="${h}">${h}</div>${L.map(([k, v]) => `<div class="s64r"><div class="s64k">${k}</div><div class="s64v">${v}</div></div>`).join('')}`).join('')}
      <div class="row s50sum"><span>本單附加服務</span><b>安裝、回收、延保 3 項</b></div></div>`;
  }

  // ---------- 第一批｜步驟 9：師傅完工三樣回傳、門市手機核准 ----------
  const T3 = [['near', '設備近照'], ['vid', '5 秒測試影片'], ['sn', '保固序號']];
  // S52：師傅安裝步驟改成「圈圈＋數字」直式流程；三樣回傳放進對應步驟，傳齊才能按完工
  const T3AT = { scan: 'sn', test: 'vid', ph1: 'near' };
  // S132：三樣必傳改成真的可以拍照、上傳、填序號。照片影片只在這支手機檢查，不上傳；AI 稽核是示範結果（s85 的完工照片檢查卡放進來）
  const T3IMG = 'home/s70/70_林媽媽家_', DEMO3 = { near: T3IMG + '浴室門口_改善後_v1.jpg', vid: T3IMG + '走廊_改善後_v1.jpg' };
  const units = () => { const sel = (S.order && S.order.plan && S.order.plan.sel) || {}, D = (S.cfg && S.cfg.install_devices) || {}, acc = {};
    Object.keys(D).forEach(k => { if (sel[k]) D[k].forEach(([n, q]) => { acc[n] = (acc[n] || 0) + q; }); });
    const L = Object.entries(acc).flatMap(([n, q]) => Array.from({ length: q }, (_, i) => q > 1 ? `${n} 第 ${i + 1} 件` : n)); return L.length ? L : ['安裝的設備']; };
  const up3 = () => st.t3u || (st.t3u = { sn: {} });
  const snOk = x => !!(x && (x.v || x.none));
  function t3Sync() { st.t3 = st.t3 || {}; const u = up3(); st.t3.sn = units().every((n, i) => snOk(u.sn[i])); st.t3.near = !!(u.near && (u.near.ok || u.near.mgr)); st.t3.vid = !!(u.vid && u.vid.ok); save(); }
  const pick3 = (k, label, cls) => `<label class="btn ${cls} s132f">${label}<input type="file" accept="${k === 'vid' ? 'video/*' : 'image/*'}" ${label === '從相簿選' ? '' : 'capture="environment"'} data-t3f="${k}"></label>`;
  const chk3 = (ok, t) => `<div class="${ok ? 's132ok' : 's132no'}">${ok ? '✓ ' : ''}${t}</div>`;
  function t3Panel(at) {
    const u = up3(), l = T3.find(x => x[0] === at)[1];
    if (at === 'sn') {
      const U = units(), n = U.filter((x, i) => snOk(u.sn[i])).length, c = U.findIndex((x, i) => !snOk(u.sn[i])), rest = U.length - n - 1;
      return `<b>必傳｜${l} ${n}／${U.length}</b><div class="muted">商品和數量由工單帶入，你只要填序號</div>
        ${U.map((x, i) => snOk(u.sn[i]) ? `<div class="s132it"><div><b>${esc(x)}</b><div class="muted">${u.sn[i].v ? '序號 ' + esc(u.sn[i].v) : '沒有序號，已拍照'}</div></div><button type="button" class="s132ln" data-s50="snre|${i}" aria-label="修改${esc(x)}的序號">修改</button></div>` : '').join('')}
        ${c < 0 ? chk3(true, `${U.length} 件都填好了，沒有重複`) : `<div class="s132it"><b>${esc(U[c])}</b><span class="muted">現在填這件</span></div>
        <div class="s132bt">${pick3('code|' + c, '拍條碼', '')}<button type="button" class="btn ghost" data-s50="snin|${c}">手動輸入</button></div>
        ${st.snIn === c ? `<label class="muted" for="s132sn">機身或外盒上的序號（S/N）</label><input id="s132sn" class="fld" autocomplete="off" autocapitalize="characters" value="${esc(st.snVal || '')}"><div class="s132no" role="alert">${esc(st.snErr || '')}</div><button type="button" class="btn" data-s50="snok|${c}" style="margin:8px 0 0">存這件的序號</button>` : ''}
        <div class="s132lk"><label class="s132ln s132f">這件沒有序號，改拍照片<input type="file" accept="image/*" capture="environment" data-t3f="none|${c}"></label></div>
        ${rest > 0 ? `<div class="muted s132it">後面還有 ${rest} 件</div>` : ''}<button type="button" class="s132ln" data-s50="t3|sn">示範：用示範序號填完</button>`}`;
    }
    const f = u[at], vid = at === 'vid', w = vid ? '影片' : '照片';
    const demo = `<button type="button" class="s132ln" data-s50="t3|${at}">示範：用示範${w}</button>`;
    const tip = vid ? '拍燈亮起或呼叫鈴響的樣子，不拍人' : '和施工前照片同一個角度，不拍人';
    if (!f) return `<b>必傳｜${l}</b><div class="muted">${tip}</div><div class="s132bt">${pick3(at, vid ? '拍影片' : '拍照', '')}${pick3(at, '從相簿選', 'ghost')}</div>${demo}`;
    const bad = f.bad || [];
    return `<b>必傳｜${l}</b><div class="muted">${tip}</div>${f.u ? `<img class="s132im" src="${f.u}" alt="${f.demo ? '示範' + w : '剛拍的' + w}">` : ''}
      <div class="s132bt">${pick3(at, vid ? '重拍' : '重拍', bad.length ? '' : 'ghost')}${pick3(at, '從相簿選', 'ghost')}</div>
      <div class="s132ck"><b>自動檢查</b>${f.demo ? ' <span class="muted">示範' + w + '</span>' : ''}${bad.length ? bad.map(b => chk3(false, b)).join('') : chk3(true, vid ? `影片 ${f.sec} 秒，長度夠` : '夠亮、清楚、沒有重複')}
      ${!vid && bad.length ? (f.mgr ? chk3(true, '用這張，已請店長覆核') : '<button type="button" class="s132ln" data-s50="nearmgr">還是用這張，請店長覆核</button>') : ''}</div>
      ${vid ? '' : `<div class="s132ck"><b>AI 稽核</b> <span class="muted">示範結果</span><div class="muted">${f.demo ? '由店長覆核，AI 只提醒' : '你的照片不會送給 AI；下面是用示範照片跑的樣子'}</div><div data-s85slot="c2" style="margin-top:8px"></div></div>`}
      <div class="muted">${w}只留在這支手機，沒有上傳</div>`;
  }
  // 影像檢查：平均亮度、邊緣清晰度、8×8 縮圖指紋（找重複）
  function imgInfo(src, w, h) {
    const W = 320, H = Math.max(8, Math.round(320 * h / w)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(src, 0, 0, W, H);
    const D = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); let sum = 0;
    for (let i = 0; i < L.length; i++) sum += L[i] = D[i * 4] * .299 + D[i * 4 + 1] * .587 + D[i * 4 + 2] * .114;
    let a = 0, b = 0, n = 0; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x, v = 4 * L[k] - L[k - 1] - L[k + 1] - L[k - W] - L[k + W]; a += v; b += v * v; n++; }
    const s = document.createElement('canvas'); s.width = s.height = 8; const q = s.getContext('2d'); q.drawImage(c, 0, 0, 8, 8); const P = q.getImageData(0, 0, 8, 8).data, T = Array.from({ length: 64 }, (_, i) => P[i * 4] + P[i * 4 + 1] + P[i * 4 + 2]), m = T.reduce((x, y) => x + y, 0) / 64;
    return { u: c.toDataURL('image/jpeg', .6), lum: sum / L.length, sharp: b / n - (a / n) ** 2, h: T.map(x => x > m ? 1 : 0).join('') };
  }
  const near2 = (a, b) => !!a && !!b && [...a].filter((x, i) => x !== b[i]).length <= 3;
  const loadImg = f => new Promise((ok, no) => { const i = new Image(), url = URL.createObjectURL(f); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(url), 0); }; i.onerror = () => { URL.revokeObjectURL(url); no(new Error('讀不到這張照片，請再拍一次')); }; i.src = url; });
  async function vidInfo(f) {
    const v = document.createElement('video'), url = URL.createObjectURL(f); v.muted = true; v.playsInline = true; v.preload = 'auto';
    const ev = (n, ms) => new Promise((ok, no) => { v.addEventListener(n, ok, { once: true }); v.addEventListener('error', () => no(new Error('讀不到這段影片，請再拍一次')), { once: true }); setTimeout(() => no(new Error('讀不到這段影片，請再拍一次')), ms); });
    try {
      let w = ev('loadeddata', 15000); v.src = url; await w;
      if (!isFinite(v.duration)) { w = ev('durationchange', 8000); v.currentTime = 1e7; await w; } // 有些手機錄的影片檔頭沒寫長度，跳到最後才讀得到
      return { sec: Math.floor(v.duration * 10) / 10, u: v.videoWidth ? imgInfo(v, v.videoWidth, v.videoHeight).u : '' };
    } finally { URL.revokeObjectURL(url); }
  }
  async function readCode(img) { // 瀏覽器內建的條碼讀取；沒有這個功能的手機改手動輸入
    if (!('BarcodeDetector' in window)) return null;
    try { const r = await new window.BarcodeDetector().detect(img); return r.length ? r[0].rawValue.trim() : ''; } catch (e) { return null; }
  }
  document.addEventListener('change', async e => {
    const t = e.target.closest && e.target.closest('[data-t3f]'); if (!t || !t.files || !t.files[0]) return;
    const [k, i] = t.dataset.t3f.split('|'), f = t.files[0], u = up3();
    try {
      if (k === 'vid') { const r = await vidInfo(f); u.vid = { sec: r.sec, u: r.u, ok: r.sec >= 5, bad: r.sec >= 5 ? [] : [`影片只有 ${r.sec} 秒，請重拍，至少 5 秒`] }; }
      else {
        const im = await loadImg(f);
        if (k === 'code') { const c = await readCode(im); st.snIn = +i; st.snVal = c || ''; st.snErr = c ? '' : c === null ? '這支手機的瀏覽器不能讀條碼，請手動輸入' : '讀不到條碼，請靠近再拍，或手動輸入'; if (c) J.toast('讀到序號了，確認後按「存這件的序號」'); }
        else {
          const r = imgInfo(im, im.naturalWidth, im.naturalHeight), O = Object.entries(u.sn).filter(([x, y]) => y && y.h && !(k === 'none' && x === i)).map(([, y]) => y.h).concat(k === 'none' && u.near ? [u.near.h] : []);
          const bad = [r.lum < 45 && '照片太暗，請開燈再拍', r.sharp < 25 && '照片模糊，請拿穩再拍', O.some(h => near2(h, r.h)) && '和別張照片一樣，請重拍'].filter(Boolean);
          if (k === 'near') u.near = { u: r.u, h: r.h, bad, ok: !bad.length };
          else if (bad.length) J.toast(bad[0]); else { u.sn[i] = { none: 1, h: r.h }; st.snIn = null; }
        }
      }
      t3Sync();
    } catch (er) { J.toast(er.message || '讀不到檔案，請再試一次'); }
    J.render();
  });

  // S132：施工步驟一次只顯示現在這一步；其他步驟、現場狀況收起來，要看再點開
  function oneStep(view, ly, btns, cur, d) {
    if (view.querySelector('.s132more')) return;
    const all = !!window.JJJ.S.t3all;
    if (!document.getElementById('s132css')) document.head.insertAdjacentHTML('beforeend', `<style id="s132css">.s132one [data-ts]:not(.s52cur),.s132one .s52at:not(.s132up){display:none!important}.s132one [data-ts].s52cur{border:0!important}.s132one [data-ts].s52cur b{font-size:19px;font-weight:700!important}.s132one [data-ts].s52cur .rs{font-size:15px}.s132one [data-ts]::before,.s132one [data-ts]::after{display:none!important}.s132one [data-ts].s52cur{margin:0!important;padding:14px!important;width:100%!important}.s132one .s52at.s132up{width:100%!important;margin:12px 0 0!important;padding:12px 14px!important;box-sizing:border-box}.s132one .s52at.s132p{display:block!important;border:2px solid var(--brand)!important;font-size:15px;line-height:1.5}.s132p .muted{font-size:14px}.s132it{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;margin-top:8px;border-top:1px solid var(--line)}.s132bt{display:flex;gap:8px;margin:10px 0}.s132bt .btn{flex:1;margin:0;width:auto;padding:10px 6px;min-height:44px;text-align:center}.s132f{position:relative;overflow:hidden;cursor:pointer}.s132f input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;font-size:0}.s132f:focus-within{outline:3px solid var(--brand);outline-offset:2px}.s132ln{display:inline-flex;align-items:center;border:0;background:none;padding:0;min-height:44px;color:var(--brand-ink);font:inherit;font-weight:700;text-decoration:underline;text-align:left}.s132lk{margin:0}.s132im{display:block;width:100%;height:150px;object-fit:cover;object-position:50% 85%;border-radius:10px;margin-top:10px}.s132ck{border-top:1px solid var(--line);padding:10px 0;margin-top:4px}.s132ok{color:#0E6B2D;font-weight:700}.s132no{color:#A3002E;font-weight:700}.s132nx{width:100%;margin:16px 0 8px}.s132more{display:block;width:100%;padding:12px 0 4px;color:var(--brand-ink);font-weight:700;text-align:center;min-height:44px}.s132ex{margin:10px 20px;background:var(--card);border-radius:12px;padding:0 14px}.s132ex:not([open]){max-height:50px;overflow:hidden}.s132ex summary{padding:14px 0;font-weight:700;min-height:44px;cursor:pointer}.s132ex .pad,.s132ex .ly{margin:0 0 12px;padding:0;border:0;box-shadow:none}</style>`);
    const b = btns[cur], up = ly.querySelectorAll('.s52at');
    ly.classList.toggle('s132one', !all);
    up.forEach(u => u.classList.toggle('s132up', cur < 0 ? u.dataset.ok !== 'true' : u.previousElementSibling === b));
    const k3 = b && T3AT[b.dataset.ts], left = k3 === 'sn' ? units().filter((x, i) => !snOk(up3().sn[i])).length : 0;
    const need = k3 && !d[k3] ? (k3 === 'sn' ? ` ${left} 件序號` : k3 === 'vid' ? '測試影片' : '設備近照') : '';
    if (b && !all) { const nx = btns[cur + 1], at = b.nextElementSibling && b.nextElementSibling.classList.contains('s52at') ? b.nextElementSibling : b;
      at.insertAdjacentHTML('afterend', `<button type="button" class="btn s132nx" data-s132="done" ${need ? 'disabled' : ''}>${need ? '還差' + need : '這一步做好了'}</button>${nx ? `<div class="rs" style="text-align:center">下一步：${nx.querySelector('b').textContent}</div>` : ''}`); }
    if (cur < 0 && !all) ly.insertAdjacentHTML('afterbegin', '<b style="display:block;padding:8px 0">11 步都做好了</b>');
    ly.insertAdjacentHTML('beforeend', `<button type="button" class="s132more" data-s132="all" aria-expanded="${all}">${all ? '只看現在這一步 ▴' : `看全部 ${btns.length} 步 ▾`}</button>`);
    const g = view.querySelector('[data-a="tDiffGo"]'), pad = g && g.closest('.pad'), df = view.querySelector('[data-td]'), dl = df && df.closest('.ly');
    if (pad && dl) { const x = document.createElement('details'); x.className = 's132ex'; x.innerHTML = '<summary>現場有狀況？回報異常或差異</summary>'; pad.before(x); x.append(pad, dl); if (view.querySelector('[data-td][aria-pressed="true"]')) x.open = true; }
  }
  document.addEventListener('click', e => { const t = e.target.closest('[data-s132]'); if (!t) return;
    if (t.dataset.s132 === 'all') { window.JJJ.S.t3all = !window.JJJ.S.t3all; window.JJJ.render(); } else { const b = document.querySelector('#view .s52cur'); if (b) b.click(); } });

  function t3Stepper(view) {
    const ly = [...view.querySelectorAll('.scroll .ly')].find(x => x.querySelector('[data-ts]')); if (!ly) return;
    ly.classList.add('s52steps');
    t3Sync(); const d = st.t3, n = T3.filter(([k]) => d[k]).length;
    const btns = [...ly.querySelectorAll('[data-ts]')];
    let cur = btns.findIndex(b => /現在做這一步/.test(b.textContent));
    btns.forEach((b, i) => {
      const ck = b.querySelector('.ck'); if (ck) ck.textContent = String(i + 1);
      b.classList.toggle('s52cur', i === cur); b.classList.toggle('s52done', !!(ck && ck.classList.contains('on')));
      b.removeAttribute('style');
      const at = T3AT[b.dataset.ts];
      if (at && !ly.querySelector(`[data-s52at="${at}"]`)) {
        const [, l] = T3.find(x => x[0] === at), full = i === cur || (cur < 0 && !d[at]);
        b.insertAdjacentHTML('afterend', full ? `<div class="s52at s132p" data-s52at="${at}" data-ok="${!!d[at]}">${t3Panel(at)}</div>` : `<div class="s52at" data-s52at="${at}" data-ok="${!!d[at]}"><span>必傳｜${l}</span><span class="tag">${d[at] ? '已傳' : '還沒傳'}</span></div>`);
      }
    });
    oneStep(view, ly, btns, cur, d);
    const sum = view.querySelector('.sum');
    if (sum && !view.querySelector('[data-s50t3]')) sum.insertAdjacentHTML('beforebegin', `<div class="s52t3" data-s50t3="1">完工前必傳 3 樣：已傳 ${n}／3${n < 3 ? '（傳齊才能按完工）' : ''}</div>`);
    const done = view.querySelector('[data-a="tDone"]');
    if (done && n < 3) { done.disabled = true; const hb = view.querySelector('.hintbar'); if (hb) hb.textContent = '請完成全部安裝步驟與 3 樣回傳'; else if (sum) sum.insertAdjacentHTML('beforebegin', '<div class="hintbar">請先傳齊 3 樣回傳</div>'); }
  }
  // S93：現場差異改讀資料庫（/api/advisor/home 的 diffs，師傅 App 回報的同一份），核准／退回走 /api/advisor/diffs/:id，和首頁「待核准」數字一致
  const PKN = { A: '關懷設備安裝', B: '夜間照明', S: '設備檢修' };
  function diffCard() {
    // 資料庫只回待審核的差異；剛處理完的留在本機最多 3 筆，讓店員看得到結果
    const D = (S.ahome && S.ahome.diffs) || [], P = D.filter(x => x.status === '待審核'), seen = new Set(D.map(x => String(x.id)));
    const L = P.concat(D.filter(x => x.status !== '待審核')).concat((st.diffDone || []).filter(x => !seen.has(String(x.id)))).slice(0, Math.max(3, P.length));
    return `<div class="card s50diff" data-s50diff="1"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>現場差異</b><span class="muted" style="font-size:.85em">待處理 ${P.length}</span></div>
      ${L.length ? L.map(x => `<div class="s50dr" data-s50dr="${x.id}"><div class="muted" style="font-size:.85em">${esc(x.household || '')}｜${esc(x.by || '')}｜${x.level === '暫停' ? '需暫停｜等你核准' : '輕微｜可繼續施工'}</div><div>${esc(PKN[x.pkg] || '')}${x.pin ? '｜' + esc(x.pin) : ''}：${esc(x.text)}</div>
        ${x.status !== '待審核' ? `<div class="muted" style="font-size:.88em;margin-top:4px">${x.status === '已核准' ? '已核准，已通知師傅與家人' : '已退回'}${x.review_note ? '｜' + esc(x.review_note) : ''}</div>` : st.diffAsk === String(x.id) ? `<label class="muted" style="display:block;margin-top:6px;font-size:.88em">退回原因（必填）<textarea class="fld" id="s50why" rows="2" placeholder="例如：加價超過預算，請師傅改期再評估">${esc(st.diffTxt || '')}</textarea></label><div class="s50btns"><button type="button" class="btn ghost" data-s50="diff|${x.id}|cancel">取消</button><button type="button" class="btn" data-s50="diff|${x.id}|sendno">確定退回</button></div>` : `<div class="s50btns"><button type="button" class="btn ghost" data-s50="diff|${x.id}|no">退回</button><button type="button" class="btn" data-s50="diff|${x.id}|ok">核准</button></div>`}</div>`).join('') : '<div class="muted" style="font-size:.88em;margin-top:6px">目前沒有師傅回報的現場差異。師傅在現場按「回報差異」後會出現在這裡，由你核准或退回。<button type="button" class="btn ghost" data-s50="diff|0|demo" style="margin:10px 0 0">載入一筆示範差異</button></div>'}
      <div class="muted" style="font-size:.85em;margin-top:6px">折讓或加價超過 500 元，由門市主管在企業平台核准。</div></div>`;
  }
  const diffAct = (id, ok, note) => J.api('/advisor/diffs/' + id, { method: 'POST', body: { action: ok ? 'approve' : 'reject', note } }).then(async () => {
    const x = ((S.ahome && S.ahome.diffs) || []).find(d => String(d.id) === String(id));
    if (x) st.diffDone = [Object.assign({}, x, { status: ok ? '已核准' : '已退回', review_note: note || '' })].concat((st.diffDone || []).filter(d => String(d.id) !== String(id))).slice(0, 3); S.ahome = await J.api('/advisor/home'); st.diffAsk = null; save(); toast(ok ? '已核准，已通知師傅與家人' : '已退回，請師傅改期並通知家人'); render(); }).catch(er => toast(er.message));

  // ---------- 第一批｜步驟 3：施工條件、長照補助提示、到府複量 ----------
  const SITE = [['s_plug', '插座位置', ['床邊有', '走道有', '都沒有', '現場待確認']], ['s_wall', '牆面材質', ['磁磚', '油漆牆', '木作', '現場待確認']], ['s_lvl', '門檻高度', ['沒有門檻', '2 公分內', '超過 2 公分', '現場待確認']], ['s_who', '主要決策者', ['長輩本人', '子女', '配偶', '一起決定']]];
  function siteCard() {
    return `<div class="card s50site" data-s50site="1"><b>施工條件｜現場待確認</b><div class="muted" style="font-size:.85em;margin:2px 0 8px">${st.acr && st.acr.used ? '門市店員代填' : '家人先填'}；不是安全鑑定，師傅到府會再核對</div>
      ${SITE.map(([k, l, o]) => `<div class="s50q"><span>${l}</span>${chips(k, o)}</div>`).join('')}</div>`;
  }
  function ltcHint() {
    return `<div class="card s50ltc" data-s50ltch="1"><b>可能適用長照居家無障礙改善補助</b><div class="muted" style="font-size:.88em;margin:4px 0 8px">資格由照管專員到府評估決定；我們不代辦、不保證核准。</div>
      <button type="button" class="btn ghost" data-go="ltc">準備 1966 申請</button><button type="button" class="btn ghost" data-go="b4">預約到府複量</button></div>`;
  }

  // ---------- 第一批｜步驟 2：外部關懷服務 ----------
  function guardCard() {
    return `<div class="card s50guard" data-s50guard="1"><b>${esc(EN())}家已有其他關懷或保全服務嗎？</b><div class="muted" style="font-size:.85em;margin:2px 0 8px">例如保全、縣市緊急救援；有的話門市會先確認不重複安裝</div>${chips('guard', ['沒有', '有保全或緊急救援', '不確定'])}</div>`;
  }

  // ---------- 第一批｜步驟 1：代客建檔、別處買的家電 ----------
  // S51 門市代填評估（參考 Best Buy 到府顧問單一窗口、Lowe's／特力屋門市平板建檔）：
  // 門市店員用門市手機或平板建檔＋代填 5 題 → 家人掃碼確認（不方便用手機才當面確認）→ 存進長輩家，
  // 同一戶的家人共用一份；LINE 只通知主要聯絡人（Demo 只顯示通知預覽，不實際發送）。
  const AQ = [
    ['live', '長輩目前的居住狀況？', ['剛開始一個人住', '一個人住超過一年', '和家人同住']],
    ['night', '長輩晚上會起床上廁所嗎？', ['不會', '一晚一次', '一晚兩次以上', '不清楚']],
    ['light', '臥室到浴室的走廊，晚上夠亮嗎？', ['夠亮', '偏暗', '不清楚']],
    ['phone', '長輩習慣接電話，還是看 LINE？', ['會用 LINE', '只會接電話', '幾乎不用']],
    ['worry', '家人最擔心長輩在家發生什麼事？', ['夜間跌倒沒人知道', '忘記關火或用電安全', '身體不舒服沒人發現', '接到詐騙電話']]
  ];
  const ADV = '王小明';
  const maskPh = p => String(p || '').replace(/\D/g, '').replace(/^(\d{4})\d*(\d{3})$/, '$1-xxx-$2') || '主要聯絡人';
  const acrSteps = n => `<div class="s51steps">${['建檔', '代填評估', '家人確認', '完成'].map((t, i) => `<span class="${i + 1 < n ? 'ok' : i + 1 === n ? 'on' : ''}"><b>${i + 1}</b>${t}</span>`).join('')}</div>`;
  const qrBox = code => { let h = 0; const cells = []; for (let i = 0; i < 81; i++) { h = (h * 31 + code.charCodeAt(i % code.length) + i) % 97; const r = Math.floor(i / 9), c = i % 9, fin = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3); cells.push(fin ? ((r % 2 === 0 || c % 2 === 0) ? 1 : 0) : (h % 3 === 0 ? 0 : 1)); } return `<div class="s51qr" aria-label="確認用 QR Code">${cells.map(x => `<i class="${x ? 'b' : ''}"></i>`).join('')}</div>`; };
  V.acr = () => {
    const d = st.acr || {}, n = d.step || 1, A = d.ans || {};
    let body = '', foot = '';
    if (n === 1) {
      body = `<div class="muted" style="margin:0 20px 10px">用門市手機或平板替家人建好長輩家；不用借家人的手機</div>
      <div class="card"><label class="mf"><span>主要聯絡家人手機</span><input class="fld" id="acrPhone" inputmode="tel" placeholder="09xx-xxx-xxx" value="${esc(d.phone || '')}"></label>
        <label class="mf" style="margin-top:8px"><span>長輩怎麼稱呼</span><input class="fld" id="acrName" placeholder="例如 林媽媽" value="${esc(d.name || '')}"></label>
        <div class="mf" style="margin-top:8px"><span>長輩家在哪一區</span>${chips('acrArea', ['高雄市三民區', '高雄市苓雅區', '高雄市鼓山區', '其他'])}</div></div>
      <div class="card"><b>POS 帶入的購買紀錄</b><div class="muted" style="font-size:.85em;margin:2px 0 6px">勾選要放進長輩家的家電；年齡、病史、消費總額不會顯示在首頁</div>
        ${['客廳冷氣｜2015 購買', '洗衣機｜2013 購買', '冰箱｜2020 購買'].map(x => `<button type="button" class="row s50rowbtn" data-s50="acrdev|${esc(x)}" aria-pressed="${(d.dev || []).includes(x)}"><span>${esc(x)}</span><span class="tag">${(d.dev || []).includes(x) ? '已選' : '選擇'}</span></button>`).join('')}</div>
      ${d.link ? `<div class="card"><b>LINE 邀請已產生</b><div class="muted" style="font-size:.88em;margin:4px 0">請家人用手機打開連結，或輸入 6 碼：<b>${d.code}</b></div><div class="s50link">${esc(d.link)}</div><button type="button" class="btn ghost" data-s50="copy|${esc(d.link)}">複製連結</button></div>` : ''}`;
      foot = d.link ? `<button class="btn" data-s50="acrstep|2">下一步：幫家人填居家評估</button><button class="btn ghost" data-s50="acrgo" style="margin-top:8px">重新產生邀請</button>` : `<button class="btn" data-s50="acrgo">建立並產生 LINE 邀請</button>`;
    } else if (n === 2) {
      const all = AQ.every(q => A[q[0]]);
      body = `<div class="muted" style="margin:0 20px 10px">照家人口述填寫 ${esc(d.name || EN())}家的 5 題；量測留到師傅到府複量</div>
      ${AQ.map((q, qi) => `<div class="card" data-s51q="${q[0]}"><b>${qi + 1}. ${esc(q[1])}</b><div class="s50chips" style="margin-top:6px">${q[2].map(o => `<button type="button" class="chip" data-s50="acra|${q[0]}|${esc(o)}" aria-pressed="${A[q[0]] === o}">${esc(o)}</button>`).join('')}</div></div>`).join('')}`;
      foot = `<button class="btn" data-s50="acrstep|3" ${all ? '' : 'disabled'}>下一步：請家人確認</button><button class="btn ghost" data-s50="acrstep|1" style="margin-top:8px">上一步</button>`;
    } else if (n === 3) {
      const ok = d.fam && d.elder;
      body = `<div class="muted" style="margin:0 20px 10px">家人確認後，這份評估才會存進長輩家</div>
      <div class="card s51conf"><b>建議｜請家人用自己的手機掃描確認</b><div class="s51qrw">${qrBox(d.code || '000000')}<div class="muted" style="font-size:.88em">掃描後會看到這 5 題的答案，按「確認」就完成；也可以在 LINE 輸入 6 碼 <b>${esc(d.code || '')}</b></div></div>
        ${d.fam === 'scan' ? '<div class="tag" style="margin-top:8px">陳小姐已用手機確認</div>' : `<button type="button" class="btn ghost" data-s50="acrfam|scan">（示範）家人已掃碼確認</button>`}</div>
      <div class="card"><b>家人不方便用手機</b><div class="muted" style="font-size:.85em;margin:2px 0 6px">把畫面轉給家人看完答案，再請家人按下面這顆</div>
        <button type="button" class="row s50rowbtn" data-s50="acrfam|face" aria-pressed="${d.fam === 'face'}"><span>家人已看過答案並同意</span><span class="tag">${d.fam === 'face' ? '已當面確認' : '未確認'}</span></button></div>
      <div class="card"><b>${esc(d.name || EN())}知道嗎？</b><div class="s50chips" style="margin-top:6px">${['長輩在場，已口頭同意', '長輩不在場，送長輩確認卡'].map(o => `<button type="button" class="chip" data-s50="acrelder|${esc(o)}" aria-pressed="${d.elder === o}">${esc(o)}</button>`).join('')}</div>
        <div class="muted" style="font-size:.85em;margin-top:6px">這份資料不是長輩本人填的；確認畫面會寫明「由門市店員${ADV}依家人口述填寫」，長輩之後也能在確認卡上看到</div></div>`;
      foot = `<button class="btn" data-s50="acrdone" ${ok ? '' : 'disabled'}>存進${esc(d.name || EN())}家</button><button class="btn ghost" data-s50="acrstep|2" style="margin-top:8px">上一步</button>`;
    } else {
      body = `<div class="card s51done"><b>已存進${esc(d.name || EN())}家</b>${row('填寫', '門市店員' + ADV + '代填')}${row('家人確認', d.fam === 'scan' ? '陳小姐用手機確認' : '陳小姐當面確認')}${row('長輩', d.elder === '長輩在場，已口頭同意' ? '在場，已口頭同意' : '確認卡已送出，等長輩回覆')}<div class="muted" style="font-size:.85em;margin-top:6px">門市平板上的答案已清除；之後只在家人的 App 與門市電腦看得到</div></div>
      <div class="card"><b>LINE 通知｜只發給主要聯絡人</b><div class="s51line"><small>揪居家</small>門市店員${ADV}已幫您完成${esc(d.name || EN())}家的居家評估，打開 App 看建議與下一步。</div>
        <div class="muted" style="font-size:.85em">收件人：${esc(maskPh(d.phone))}。其他已加入的家人打開 App 就看得到同一份；還沒加入的家人，由主要聯絡人轉傳邀請碼 <b>${esc(d.code || '')}</b>。Demo 版只顯示通知預覽，不實際發送。</div></div>`;
      foot = `<button class="btn" data-s50="acrnew">再建一戶</button><button class="btn ghost" data-go="a1" style="margin-top:8px">回今日行程</button>`;
    }
    return `${hdr('代客建檔與代填評估')}<div class="scroll" style="padding-top:12px">${acrSteps(n)}${body}</div><div class="pad" style="padding-bottom:12px;background:var(--bg)">${foot}</div>`;
  };
  // S52：問門市（一對一私訊，附商品小卡；參考蝦皮聊聊的商品卡）
  V.chat = () => {
    // S93：私訊改成真的「問門市」單（jjj_rb，kind:'ask'），門市電腦版「訊息」看得到、回覆後這裡顯示
    const id = st.chatP || 'yna', Q = askOrds(id);
    const M = [['s', '您好，我是高雄民族店門市店員王小明。這個方案想先了解哪裡？']];
    Q.forEach(o => { M.push(['u', o.desc || o.title]); M.push(o.reply ? ['s', (o.replyText || '已回覆') , 'b4', o.replyBy] : ['w', '已送到高雄民族店，店員回覆後 App 和 LINE 會通知你']); });
    return `${hdr('問門市｜王小明')}<div class="scroll" style="padding-top:12px">
      <div class="muted" style="font-size:.85em;margin:0 20px 8px">私訊只有你和門市看得到；門市會在營業時間內回覆。想問大家的經驗，請到揪居家社群</div>
      <div class="card">${prodCard(id)}</div>
      <div class="s52msgs">${M.map(([w, t, a, by]) => w === 'w' ? `<div class="muted" data-s52wait="1" style="font-size:.82em;text-align:center;margin:4px 0 10px">${esc(t)}</div>` : `<div class="s52m ${w === 'u' ? 'u' : 's'}"${by ? ' data-s52rep="1"' : ''}>${by ? `<div class="muted" style="font-size:.78em">${esc(by)}回覆</div>` : ''}<div>${esc(t)}</div>${a ? `<button type="button" class="btn ghost" data-go="${a}" style="margin:8px 0 0;min-height:40px">預約到府評估</button>` : ''}</div>`).join('')}</div>
      </div><div class="pad s52in" style="padding-bottom:12px;background:var(--bg)"><input class="fld" id="chatT" placeholder="輸入想問的事，例如：老公寓可以裝嗎？"><button type="button" class="btn" data-s50="chatgo" style="width:auto;margin:0;padding:0 16px">送出</button></div>`;
  };
  const RB = 'jjj_rb', rbL = () => { try { return JSON.parse(localStorage.getItem(RB) || '{}'); } catch (e) { return {}; } };
  const askOrds = id => (rbL().orders || []).filter(o => o.kind === 'ask' && o.prod === id).sort((a, b) => a.id < b.id ? -1 : 1);
  const askSend = (id, tx) => { const d = rbL(), now = new Date(), p2 = n => String(n).padStart(2, '0'), nm = (PR(id) || {}).n || '方案';
    const o = { id: 'Q' + now.getTime(), kind: 'ask', ty: 'care', prod: id, topic: '問商品：' + nm, q: tx.slice(0, 24), title: nm + '：' + tx.slice(0, 40), desc: tx.slice(0, 200), created: p2(now.getMonth() + 1) + '/' + p2(now.getDate()), reply: null };
    d.orders = (d.orders || []).concat([o]); try { localStorage.setItem(RB, JSON.stringify(d)); } catch (e) { } return o; };
  // 家人端：門市代填的評估（同一戶家人共用）
  V.acrv = () => {
    const d = st.acr || {}, A = d.ans || {};
    const mem = (S.hh && S.hh.members && S.hh.members.length ? S.hh.members.map(m => m.name) : ['陳小姐']);
    return `${hdr('門市代填的評估')}<div class="scroll" style="padding-top:12px">
      <div class="card"><b>${esc(d.name || EN())}家｜居家評估</b>${row('填寫', '門市店員' + ADV + '依您口述代填')}${row('確認', d.fam === 'scan' ? '陳小姐用手機確認' : '陳小姐當面確認')}<div class="muted" style="font-size:.85em;margin-top:4px">答案不對可以直接改；改完會通知門市店員</div></div>
      <div class="card">${AQ.map(q => row(esc(q[1]), esc(A[q[0]] || '未填'))).join('')}</div>
      <div class="card"><b>誰看得到</b>${mem.map((m, i) => row(esc(m), i === 0 ? '主要聯絡人｜已收到 LINE 通知' : '已加入｜打開 App 看得到')).join('')}${row('其他家人', '轉傳邀請碼 ' + esc(d.code || '') + ' 加入後看得到')}</div>
      </div><div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-s50="acruse">用這份答案看建議</button><button class="btn ghost" data-go="b2" style="margin-top:8px">修改答案</button></div>`;
  };
  V.xreg = () => {
    const d = st.xr || {};
    return `${hdr('登錄別處買的家電')}<div class="scroll" style="padding-top:12px">
      <div class="muted" style="margin:0 20px 10px">不是在全國電子買的也可以放進家電檔案；報修與保養前，門市店員會先確認</div>
      <div class="card"><div class="mf"><span>家電種類</span>${chips('xrKind', ['冷氣', '冰箱', '洗衣機', '電視', '除濕機', '其他'])}</div>
        <label class="mf" style="margin-top:8px"><span>品牌與型號（看機身貼紙）</span><input class="fld" id="xrModel" placeholder="例如 日立 RAS-36NJP" value="${esc(d.model || '')}"></label>
        <div class="mf" style="margin-top:8px"><span>在哪裡買的</span>${chips('xrFrom', ['其他通路', '網購', '建商附贈', '不記得'])}</div></div>
      ${d.done ? `<div class="card"><b>已登錄</b><div class="muted" style="font-size:.88em;margin-top:4px">${esc(st.xrKind || '')}｜${esc(d.model || '')}｜門市店員確認後會出現在家電檔案</div></div>` : ''}
      </div><div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-s50="xrgo">送出登錄</button></div>`;
  };

  // ---------- 第二批｜方案二 任務核銷（門市手機） ----------
  V.astamp = () => {
    const d = st.stp || {};
    const TK = [['評估', '完成居家評估'], ['安裝', '完成安裝驗收'], ['健檢', '年度到府健檢']];
    return `${hdr('任務核銷')}<div class="scroll" style="padding-top:12px">
      <div class="card"><div class="muted" style="font-size:.85em">已掃描會員條碼</div><b>陳小姐｜${esc(EN())}家</b><div class="muted" style="font-size:.88em">已完成 ${3 + Object.keys(d).length} 項任務</div></div>
      <div class="card"><b>可以核銷的任務</b><div class="muted" style="font-size:.85em;margin:2px 0 6px">只限評估、安裝、健檢；單純到店或報名活動不核銷</div>
        ${TK.map(([k, l]) => `<button type="button" class="row s50rowbtn" data-s50="stamp|${k}" aria-pressed="${!!d[k]}"><span>${l}</span><span class="tag">${d[k] ? '已核銷' : '核銷 +1 項'}</span></button>`).join('')}</div>
      <div class="card"><b>贈品庫存｜高雄民族店</b>${row('一樓積木', '12 組')}${row('二樓積木', '8 組')}${row('三樓積木', '3 組｜快沒了')}${row('揪揪聯名周邊', '15 個')}</div></div>`;
  };

  // ---------- 第二批｜方案四 校園大使：隱私與安全測驗 ----------
  const PQ = [
    ['陪家人做居家觀察時，可以拍什麼？', ['只拍設備與動線', '拍長輩正臉讓家人安心', '拍門牌方便師傅找'], 0],
    ['影片裡出現窗外街景怎麼辦？', ['剪掉或打馬賽克再送審', '直接上傳', '請總部處理'], 0],
    ['長輩說不想被拍，該怎麼做？', ['停止拍攝，改用文字紀錄', '只拍背面', '先拍再問'], 0]
  ];
  V.apq = () => {
    const a = st.pqa || {}, done = PQ.every((q, i) => a[i] === q[2]);
    return `${hdr('隱私與安全測驗')}<div class="scroll" style="padding-top:12px">
      <div class="muted" style="margin:0 20px 10px">約 30 分鐘的課程加 3 題確認；通過後才能接陪同居家觀察與短影音任務</div>
      ${PQ.map((q, i) => `<div class="card"><b>${i + 1}. ${esc(q[0])}</b>${q[1].map((o, j) => `<button type="button" class="opt" data-s50="pq|${i}|${j}" aria-pressed="${a[i] === j}">${esc(o)}</button>`).join('')}${a[i] != null && a[i] !== q[2] ? '<div class="muted" style="font-size:.88em">再想想：不拍人、不拍地址，長輩不同意就停。</div>' : ''}</div>`).join('')}
      ${done ? '<div class="card"><b>測驗通過</b><div class="muted" style="font-size:.88em;margin-top:4px">可以開始陪同居家觀察與短影音任務；影片仍由總部統一審核。</div></div>' : ''}</div>`;
  };

  // ---------- 第二批｜1966 申請準備卡 ----------
  const LTC_STEP = ['已撥打 1966', '照管專員已聯絡', '已到府評估', '已核定'];
  V.ltc = () => {
    const as = S.hh && S.hh.assessment, an = (as && as.answers) || S.ans || {};
    const live = an.live || '剛開始一個人住', night = an.night || '一晚兩次以上';
    const ok = !!st.ltcOk, sum = `【1966 申請準備卡】\n長輩：${EN()}｜高雄市三民區\n居住狀況：${live}\n晚上起床：${night}\n行動狀況：${st.mob || '未填'}\n家中風險：走道偏暗、浴室門檻\n主要聯絡人：陳小姐\n到府評估時在家：${st.home || '未填'}\n想詢問：${(st.ask || []).join('、') || '未填'}\n※ 揪居家不代辦、不保證核准`;
    return `${hdr('1966 申請準備卡')}<div class="scroll" style="padding-top:12px">
      <div class="card s50note"><b>由家人自己撥 1966 申請</b><div class="muted" style="font-size:.88em;margin-top:4px">這張卡幫你整理打電話時會被問到的事。揪居家不代辦、不保證核准；資格由照管專員到府評估決定。</div></div>
      <div class="card"><b>從居家評估帶入</b><div class="muted" style="font-size:.85em;margin:2px 0 4px">撥 1966 會轉到高雄市長期照顧管理中心</div>${row('長輩', esc(EN()))}${row('居住地', '高雄市三民區')}${row('居住狀況', esc(live))}${row('晚上起床', esc(night))}${row('家中風險', '走道偏暗、浴室門檻')}</div>
      <div class="card"><b>行動狀況</b>${chips('mob', ['可以自己走', '要用拐杖', '需要人攙扶'])}</div>
      <div class="card"><b>照管專員到府時，誰在家？</b>${chips('home', ['長輩本人', '家人陪同', '鄰居或朋友'])}</div>
      <div class="card"><b>想問 1966 的事（可複選）</b>${chips('ask', ['居家無障礙改善', '輔具', '喘息服務', '交通接送', '居家照顧'], 1)}</div>
      <div class="card"><b>不會放進這張卡</b><div class="muted" style="font-size:.88em;margin-top:4px">身分證字號、病歷、診斷與身障手冊；這些由照管專員到府時直接確認。</div></div>
      <button type="button" class="card row s50rowbtn" data-s50="ltcok" aria-pressed="${ok}" style="width:calc(100% - 40px)"><span>${esc(EN())}本人知道並同意申請<small class="muted" style="display:block">會送一張確認卡給${esc(EN())}</small></span><span class="tag">${ok ? '已同意' : '請確認'}</span></button>
      ${st.ltcOut ? `<div class="card"><b>一頁摘要</b><pre class="s50pre">${esc(sum)}</pre><div class="s50btns"><button type="button" class="btn ghost" data-s50="copy|${esc(sum)}">複製</button><button type="button" class="btn ghost" data-s50="ltcline">用 LINE 傳給家人</button></div></div>` : ''}
      <div class="card"><b>申請進度（自己回報）</b><div class="muted" style="font-size:.85em;margin:2px 0 6px">核定後要做居家改善，門市店員會收到待辦</div>${chips('ltcSt', LTC_STEP)}${st.ltcSt === '已核定' ? '<div class="muted" style="font-size:.88em;margin-top:6px">已通知王小明：核定後的居家改善可到門市報價；超出補助的部分由家人自付。</div>' : ''}</div>
      </div><div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-s50="ltcout" ${ok ? '' : 'disabled'}>產生一頁摘要</button>${ok ? '' : '<p class="muted" style="text-align:center;margin:6px 0 0">請先確認長輩本人同意</p>'}</div>`;
  };

  // ---------- 第二批｜揪居家社群 ----------
  const BOARDS = [['night', '居家安全照明'], ['ac', '冷氣空調'], ['svc', '安裝清洗維修']];
  const RISK = ['拆', '配線', '電線', '開關箱', '220', '瓦斯', '打孔', '承重', '結構'];
  const MED = ['治療', '療效', '治過敏', '治病'];
  const URG = ['跌倒', '昏倒', '漏電', '瓦斯味', '冒煙'];
  const SEED = [
    { id: 'p1', b: 'night', k: '案例', prod: 'yna', by: '陳小姐', badge: '已認證施工', t: '臥室到浴室裝感應夜燈，半夜不用摸黑', body: '媽媽一晚起來兩次，以前要摸牆找開關。裝了三顆感應夜燈和門檻提示燈條，師傅用背膠固定，沒有鑽孔。', img: 'pk/p_nightlight.jpg', rep: [['門市', '王小明｜高雄民族店', '謝謝分享！同樣的走道，夜燈高度建議離地 30 公分內，比較不刺眼。']], n: 12 },
    { id: 'p7', b: 'night', k: '問答', by: '黃小姐', badge: '已認證購買', t: '走道 5 公尺要裝幾顆感應夜燈？', body: '媽媽家走道不長，但有一個轉角。', rep: [['門市', '王小明｜高雄民族店', '一般每 2～3 公尺一顆，轉角加一顆；到府量測後再定位置。'], ['AI', '揪揪｜AI 顧問', '依揪夜安標準安裝包：臥室床邊、走道、浴室門口各一顆。依據：揪夜安方案說明。']], n: 5 },
    { id: 'p2', b: 'ac', k: '問答', by: '黃小姐', badge: '已認證購買', t: '冷氣多久要洗一次？', body: '家裡冷氣用了 6 年，開起來有味道。', rep: [['AI', '揪揪｜AI 顧問', '原廠建議濾網每 2 週清一次；內部深層清洗一般 1～2 年一次，有異味或出風變弱可提早。依據：原廠說明書。'], ['師傅', '吳師傅', '有味道多半是散熱片發霉，深層清洗後會改善。']], n: 8 },
    { id: 'p3', b: 'svc', k: '問答', by: '周先生', badge: '', t: '冷氣插座要改 220V，可以自己換嗎？', body: '想自己把插座換掉……', fold: 1, rep: [['官方', '揪居家官方', '請勿自行改電線或插座；用電設備的裝設維修要由登記的電器承裝業與合格人員施作。可以預約師傅到府評估。']], n: 3 },
    { id: 'p4', b: 'ac', k: '影音', by: '小安｜校園大使', badge: '合作', t: '冷氣濾網 60 秒拆洗', body: '跟著做就能拆濾網；內部清洗請交給師傅。', img: 'pk/p_doorsensor.jpg', rep: [], n: 20 },
    { id: 'p5', b: 'svc', k: '評價', prod: 'acw', by: '李小姐', badge: '已認證施工', t: '冷氣清洗：準時、會拍清洗前後照片', body: '師傅先鋪防水布，洗完傳了前後對比照，30 天內有問題可以回來找。', rep: [['門市', '王小明｜高雄民族店', '謝謝！有任何問題 30 天內直接在「我的服務」報修。']], n: 6 },
    { id: 'p6', b: 'ac', k: '問答', by: '訪客', badge: '未認證', t: '這牌子冷氣是不是很吵？', body: '看網路上有人說很吵。', rep: [], n: 1 }
  ];
  // S93：家人發的貼文改存資料庫（store13.js /api/comm，前端快取 comm.js），門市、師傅回覆的留言算進「回覆」
  const CM = () => window.JJJCOMM;
  const REPR = { 門市店員: '門市', 師傅: '師傅', 總部: '官方' };
  const uposts = () => !CM() ? [] : CM().posts().map(p => ({ id: p.id, b: p.b, k: p.k, prod: p.prod || undefined, by: p.name + (p.role ? '｜' + p.role : ''), badge: p.k === '評價' ? '已認證施工' : '', t: p.t, body: p.body, fold: p.fold, stars: p.stars, mine: p.mine, uid: p.uid, name: p.name, role: p.role, at: p.at,
    rep: (p.rep || []).concat(CM().cms(p.id).filter(c => c.staff).map(c => [REPR[c.role] || '門市', c.name + (c.store ? '｜' + String(c.store).replace(/^Digital City\s*/, '') : ''), c.text])), n: CM().helpN(p.id) }));
  const posts = () => uposts().concat(SEED);
  // S52：心願看板（沿用原本的「大家的心願」頁）；看板分頁共用
  const boardTabs = b => `<div class="seg s50seg" role="tablist" aria-label="看板">${BOARDS.map(([k, l]) => `<button type="button" role="tab" data-s50="board|${k}" aria-selected="${b === k}" aria-pressed="${b === k}">${l}</button>`).join('')}<button type="button" role="tab" data-go="wall" data-s52wish="1" aria-selected="${b === 'wish'}" aria-pressed="${b === 'wish'}">心願</button></div>`;
  const PRODS = { yna: { n: '揪夜安組合包', p: '組合價 $3,399 起', img: 'pk/p_nightlight.jpg', go: 'x35d' }, acw: { n: '冷氣深層清洗', p: '單台示範價', img: 'pk/p_doorsensor.jpg', go: 'rb' } };
  const PR = id => PRODS[id] || (window.JJJCOMM && window.JJJCOMM.prod(id)) || null;
  const prodCard = (id, small) => { const x = PR(id); if (!x) return ''; return small ? `<span class="s52pchip">附方案：${esc(x.n)}</span>` : `<div class="s52pc"><img src="${x.img}" alt=""><div style="flex:1;min-width:0"><b>${esc(x.n)}</b><div class="muted" style="font-size:.85em">${esc(x.p)}</div></div><button type="button" class="btn" ${x.attr || `data-go="${x.go}"`} style="width:auto;margin:0;padding:8px 14px;min-height:40px">${x.attr && /esp/.test(x.attr) ? '看商品' : '看方案'}</button></div>`; };
  const tagOf = p => p.badge ? `<span class="tag${p.badge === '未認證' ? ' s50dim' : ''}">${esc(p.badge)}</span>` : '';
  V.cm = () => {
    const b = st.board || 'night', pf = st.prodF, L = posts().filter(p => pf ? p.prod === pf : p.b === b);
    return `${hdr('揪居家社群')}<div class="scroll" style="padding-top:10px">
      <div style="margin:0 20px 10px">${boardTabs(pf ? '' : b)}</div>
      ${pf ? `<div class="card s52pf" data-s52pf="1"><span>與「${esc((PR(pf) || { n: '商品' }).n)}」相關的貼文</span><button type="button" class="zlink" data-s50="prodf|">看全部</button></div>` : ''}
      <button type="button" class="card row s50rowbtn" data-s50="rules" style="width:calc(100% - 40px)"><span>社群守則</span><span class="muted">${st.rules ? '收起' : '看可以聊什麼'}</span></button>
      ${st.rules ? `<div class="card s50rules"><b>可以聊</b><div class="muted" style="font-size:.88em;margin:4px 0 8px">選購經驗、日常保養、安裝前準備、完工前後對比、長輩好用的機種、服務評價（要認證）</div><b>不可以發</b><div class="muted" style="font-size:.88em;margin-top:4px">自己拆裝電線、瓦斯或改結構的教學；療效宣稱；長照資格判定；地址、門牌、長輩的臉；攻擊同業；私下接案</div><div class="muted" style="font-size:.85em;margin-top:8px">合作內容一律標「合作」；不會刪除真實的負評，官方會公開回覆處理進度。</div></div>` : ''}
      ${L.map(p => `<button type="button" class="card s50post" data-s50="post|${p.id}" style="width:calc(100% - 40px);text-align:left">
        <div class="s50ph"><span class="tag s50dim">${esc(p.k)}</span>${tagOf(p)}<span class="muted" style="font-size:.85em">${esc(p.by)}</span></div>
        ${p.fold ? '<div class="s50fold">這則內容涉及電線改裝，已先摺疊；請預約合格師傅</div>' : `<b style="display:block;margin-top:4px">${esc(p.t)}</b><div class="muted s50clip">${esc(p.body)}</div>`}
        ${p.prod ? prodCard(p.prod, 1) : ''}<div class="muted" style="font-size:.85em;margin-top:4px">回覆 ${p.rep.length}｜我也需要 ${p.n}</div></button>`).join('')}
      ${L.length ? '' : '<div class="card muted">這裡還沒有貼文，來發第一篇吧</div>'}<div style="height:72px"></div>
      </div><button type="button" class="s52fab" data-go="cmw" aria-label="發文">發文</button>`;
  };
  V.cmp = () => {
    const p = posts().find(x => x.id === st.post) || SEED[0], open = p.fold && !st.unfold;
    const who = { 門市: '門市', 師傅: '師傅', 官方: '官方', AI: '直接回答' };
    return `${hdr(BOARDS.find(b => b[0] === p.b)[1])}<div class="scroll" style="padding-top:12px">
      <div class="card"><div class="s50ph"><span class="tag s50dim">${esc(p.k)}</span>${tagOf(p)}<span class="muted" style="font-size:.85em">${esc(p.by)}</span></div>
        ${open ? `<div class="s50fold">這則內容涉及電線改裝，已先摺疊並轉給官方回覆</div><button type="button" class="zlink" data-s50="unfold" style="min-height:44px">仍要查看原文</button>` : `<b style="display:block;margin:6px 0 4px;font-size:1.08em">${esc(p.t)}</b>${p.img ? `<img src="${p.img}" alt="${esc(p.t)}" class="s50img">` : ''}<div>${esc(p.body)}</div>${p.prod ? prodCard(p.prod) : ''}`}</div>
      <div class="sec">回覆</div>
      ${p.rep.length ? p.rep.map(([r, n, t]) => `<div class="card"><div class="s50ph"><span class="tag${r === 'AI' ? ' tg-g' : ''}">${who[r] || r}</span><b style="font-size:.92em">${esc(n)}</b></div><div style="margin-top:4px">${esc(t)}</div></div>`).join('') : '<div class="card muted">還沒有回覆；門市或官方會在 24 小時內回覆</div>'}
      </div><div class="pad" style="padding-bottom:12px;background:var(--bg);display:flex;gap:8px"><button class="btn ghost" data-s50="metoo|${p.id}" style="margin:0">我也需要 ${p.n + (st.metoo && st.metoo[p.id] ? 1 : 0)}</button><button class="btn" data-go="${p.b === 'night' ? 'b4' : 'rb'}" style="margin:0">我也要預約</button></div>`;
  };
  V.cmw = () => {
    const d = st.draft || {}, warn = d.warn;
    return `${hdr('發文')}<div class="scroll" style="padding-top:12px">
      <div class="card"><div class="mf"><span>看板</span>${chips('wBoard', BOARDS.map(b => b[1]))}</div>
        <div class="mf" style="margin-top:8px"><span>類型</span>${chips('wKind', ['問答', '經驗分享', '服務評價'])}</div>
        <div class="mf" style="margin-top:8px"><span>附上商品或方案（選填）</span>${chips('wProd', ['揪夜安組合包｜組合價 $3,399 起', '冷氣深層清洗'])}</div>
        <label class="mf" style="margin-top:8px"><span>標題</span><input class="fld" id="cmT" value="${esc(d.t || '')}" placeholder="一句話說重點"></label>
        <label class="mf" style="margin-top:8px"><span>內容</span><textarea class="fld" id="cmB" rows="4" placeholder="可以寫坪數、使用年數、遇到的狀況">${esc(d.b || '')}</textarea></label></div>
      <button type="button" class="card row s50rowbtn" data-s50="wpic" aria-pressed="${!!st.wPic}" style="width:calc(100% - 40px)"><span>照片已去掉臉、門牌與地址<small class="muted" style="display:block">有附照片才需要勾</small></span><span class="tag">${st.wPic ? '已確認' : '確認'}</span></button>
      ${st.wKind === '服務評價' ? `<div class="card" data-s93star="1"><div class="mf"><span>星等</span><div class="s50chips">${[5, 4, 3, 2, 1].map(n => `<button type="button" class="chip" data-s50="pick|wStar|${n}|0" aria-pressed="${st.wStar === String(n)}">${'★'.repeat(n)}</button>`).join('')}</div></div></div>` : ''}
      ${st.wKind === '服務評價' ? '<div class="card muted" style="font-size:.88em">服務評價要有購買或施工紀錄才會標「已認證」；沒有紀錄也能發，但標「未認證」、不計入評分。</div>' : ''}
      ${warn ? `<div class="card s50note"><b>${warn === 'urg' ? '如果有人跌倒、漏電或聞到瓦斯味，請立刻撥 119' : warn === 'med' ? '社群不能發療效宣稱' : '這則會先摺疊，並轉給官方回覆'}</b><div class="muted" style="font-size:.88em;margin-top:4px">${warn === 'urg' ? '社群無法處理緊急狀況。' : warn === 'med' ? '請改寫成使用經驗，例如「開了之後覺得空氣比較清爽」。' : '涉及電線、瓦斯或結構的內容，請不要自己動手；可以預約合格師傅到府評估。'}</div></div>` : ''}
      </div><div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-s50="wsend">送出</button></div>`;
  };

  // ---------- 各頁補上的區塊 ----------
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    const r = role();
    const hasAs = !!(S.hh && S.hh.assessment);
    if (PV_VIEWS.includes(v) && (v !== 'b3full' || hasAs)) put(view, 'pv', pvCard(v), 'start');
    if (v === 'opt') { const m = view.querySelector('[data-s54exp]'); if (m) put(view, 'pv', expBox(), m); }
    if (['pl', 'upq'].includes(v) || (v === 'x35d' && !view.querySelector('[data-s54spec]'))) put(view, 'plan', planCard());
    if ((['pl', 'esprod'].includes(v) || (v === 'x35d' && !view.querySelector('[data-s54spec]'))) && r === 'family') { const pk = v === 'esprod' ? 'sku:' + (S.esp || 'ac_hi36') : 'yna'; put(view, 'ask', `<div class="card s52askc" data-s52ask="${pk}"><button type="button" class="btn ghost" data-s50="chatp|${pk}">問門市</button><button type="button" class="btn ghost" data-s50="prodf|${pk}">看大家怎麼說</button></div>`); }
    // S54：optC 的全屋前後滑桿改成頁首大圖（s54.js 版型），不再收進展開
    if (v === 'ch' && r === 'family') put(view, 'guard', guardCard());
    if (v === 'consents' && r === 'family') put(view, 'cons', `<div class="card" data-s50cons="1"><b>派工前確認</b>${row(esc(EN()) + '已知悉並同意到府服務', st.elderOk ? '已確認（12/10 長輩本人）' : '尚未確認')}<div class="muted" style="font-size:.85em;margin-top:4px">沒有確認，門市不能派工；師傅只看得到聯絡窗口與風險點</div></div>`, 'start');
    if (v === 'hf' && r === 'family') put(view, 'xreg', `<div class="pad" data-s50xr="1"><button type="button" class="btn ghost" data-go="xreg">登錄別處買的家電</button></div>`);
    if (v === 'b1') {
      const b = view.querySelector('[data-a="loginSelf"]');
      if (b && !view.querySelector('[data-s51note]')) b.insertAdjacentHTML('afterend', '<div class="muted s51note" data-s51note="1">在門市嗎？請門市店員用門市平板幫您填，填完會出現在這個 App，家裡每位家人都看得到</div>');
      if (r === 'family' && st.acr && st.acr.done) put(view, 'acrsync', `<div class="card s51sync" data-s51sync="1"><b>門市店員王小明已幫您填好評估</b><div class="muted" style="font-size:.88em;margin:4px 0 8px">${esc(st.acr.name || EN())}家｜${st.acr.fam === 'scan' ? '您已用手機確認' : '您已當面確認'}｜家人共用同一份</div><button type="button" class="btn" data-go="acrv">看門市代填的評估</button></div>`, 'start');
    }
    if ((v === 'b3' || v === 'b3full') && st.acr && st.acr.used) put(view, 'acrtag', '<div class="pad" data-s51tag="1" style="padding-top:8px;padding-bottom:0"><span class="tag">門市店員王小明代填｜陳小姐已確認</span></div>', 'start');
    if ((v === 'b3' || v === 'b3full') && hasAs) { put(view, 'site', siteCard()); put(view, 'ltch', ltcHint()); }
    if (v === 't3') { t3Stepper(view); const sc = view.querySelector('.scroll'); if (sc && !sc.querySelector('[data-t3="map"]')) sc.insertAdjacentHTML('afterbegin', '<div class="pad" style="padding-bottom:0"><button type="button" class="btn ghost" data-t3="map" style="margin:0">看施工圖</button></div>'); }
    if (v === 'tcost') put(view, 'rw', `<div class="card" data-s50rw="1"><b>重工紀錄</b>${row('本季第二次到府', '0 次')}${row('近 30 天退回修正', '0 件')}<div class="muted" style="font-size:.85em;margin-top:4px">門市安排下一張工單時會參考這兩個數字</div></div>`);
    if (['a1', 'acases', 'acase', 'apm'].includes(v)) maskAge(view);
    if (v === 'a1' && r === 'advisor') {
      view.querySelectorAll('.scroll *').forEach(n => { if (n.childNodes.length === 1 && n.firstChild.nodeType === 3 && /差異核准請到門市電腦/.test(n.firstChild.nodeValue)) n.firstChild.nodeValue = n.firstChild.nodeValue.replace('報價、派工、差異核准請到門市電腦', '報價與派工在門市電腦；現場差異在這裡核准'); });
      const first = view.querySelector('.scroll .card');
      const oldD = view.querySelector('#advD'); if (oldD) oldD.remove(); // S131：同一筆差異上面這張卡就能核准，不再另外請店員到電腦版
      put(view, 'diff', diffCard(), first || 'start');
      put(view, 'acts', `<div class="card" data-s50acts="1"><b>門市快速工具</b><div class="s50btns"><button type="button" class="btn ghost" data-go="acr">代客建檔</button><button type="button" class="btn ghost" data-go="astamp">掃 QR 核銷任務</button></div></div>`);
    }
    if (v === 'acases' && r === 'advisor') put(view, 'cap', `<div class="card" data-s50cap="1"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>我的深度追蹤</b><span class="muted">4／上限 40 戶</span></div><div class="bar" style="margin:8px 0"><i style="width:10%"></i></div><div class="muted" style="font-size:.85em">試點上限 30～50 戶；異常關懷一律人工聯絡，不發罐頭訊息。1966 只在家人問到時說明，不逐一詢問條件、不轉介。</div></div>`, 'start');
    if (v === 'acard') put(view, 'crs', `<div class="card" data-s50crs="1"><b>接案前必修｜五門課</b>${row('情境模板與相容性、長輩溝通與陪同模式、隱私與同意、售後服務：保固、保養與報修', '必修 4 門')}${row('跌倒風險辨識、評估表與量測（AR）', '第 5 門必修')}<div class="muted" style="font-size:.85em;margin-top:4px">認證後第一件真實案件，由店長或資深店員陪同一次</div></div>`, view.querySelector('.scroll .card') || 'start');
    if (v === 'nset' && r === 'family') put(view, 'freq', `<div class="card" data-s50freq="1"><b>提醒頻率</b>${row('保養摘要', '每月最多 1 次')}${row('保固到期', '到期前 30 天、7 天各 1 次')}${row('過保換機、1966 進度', '先由門市店員看過才通知')}<div class="muted" style="font-size:.85em;margin-top:4px">不想收到可以隨時關閉；長照相關不會發促銷訊息</div></div>`);
    if (v === 'wty' && r === 'family') put(view, 'care', `<div class="card" data-s50care="1"><b>已過保 3 台</b><div class="muted" style="font-size:.88em;margin:4px 0 8px">先修好再決定要不要換：修理會員 2 年 NT$1,200（示範），每次修理自付 NT$300</div><button type="button" class="btn ghost" data-go="cmpfix">看修或換新比較</button></div>`, 'start');
    // 12/19：「準備 1966 申請」已併進 ref.js 長照補助卡，這裡不再另外加一顆
    if (v === 'rwr' && r === 'family') put(view, 'pub', `<button type="button" class="card row s50rowbtn" data-s50="pub" aria-pressed="${!!st.pub}" data-s50pub="1" style="width:calc(100% - 40px)"><span>同意將這次完工匿名公開為案例<small class="muted" style="display:block">去掉臉、門牌與地址；可隨時撤回</small></span><span class="tag">${st.pub ? '已同意' : '不公開'}</span></button>`);
    if (v === 'u0') { // S52：新手關卡＋本月目標＋團隊進度（不做個人排行）
      const lv = [['隱私與安全測驗', st.pqPass], ['第一個陪同觀察', false], ['第一支短影音', false]], curI = lv.findIndex(x => !x[1]);
      put(view, 'lv', `<div class="card s52lv" data-s52lv="1" ${st.pqPass ? '' : 'data-s50pq="1"'}><b>新手關卡</b><div class="s52lvs">${lv.map(([t, ok], i) => `<div class="${ok ? 'ok' : i === curI ? 'on' : ''}"><span>${i + 1}</span><small>${t}</small></div>`).join('')}</div>
        ${st.pqPass ? '<div class="muted" style="font-size:.85em;margin-top:6px">測驗已通過；下一關：跟門市店員陪同一次居家觀察</div>' : '<div class="muted" style="font-size:.85em;margin:6px 0 8px">先通過測驗，才能接陪同居家觀察與短影音任務</div><button type="button" class="btn ghost" data-go="apq">開始測驗</button>'}</div>`, view.querySelector('.scroll .card') || 'start');
      const stat = [...view.querySelectorAll('.scroll .card, .scroll .ly, .scroll > div')].find(c => /團購成團/.test(c.textContent) && /點數/.test(c.textContent) && !c.querySelector('[data-s52lv]'));
      put(view, 'goal', `<div class="card s52goal" data-s52goal="1"><b>本月目標</b>${row('團購成團', '再 3 人成團｜+200 點')}${row('短影音', '再 1 支上架｜+100 點（每月最多 4 支）')}${row('點數', '再 150 點可換 7-11 禮券 100 元（示範）')}<div class="muted" style="font-size:.85em;margin-top:6px">點數只給完成居家評估、成團這類任務；拍攝要去識別化，審核中會標「去識別化檢查中」</div></div>
        <div class="card s52team" data-s52team="1"><b>文藻外語大學團隊</b>${row('本月完成', '12 件｜目標 20 件')}<div class="muted" style="font-size:.85em;margin-top:4px">以團隊呈現，不做個人排名</div></div>`, stat || null);
    }
  });

  // ---------- 點擊 ----------
  document.getElementById('view').addEventListener('click', e => {
    const t = e.target.closest('[data-s50]'); if (!t) return;
    const [a, x, y, z] = t.dataset.s50.split('|'); e.stopPropagation();
    const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    if (a === 'pick') { if (z === '1') { const L = st[x] || (st[x] = []), i = L.indexOf(y); if (i >= 0) L.splice(i, 1); else L.push(y); } else st[x] = st[x] === y ? null : y; if (['wBoard', 'wKind', 'wProd', 'wStar'].includes(x)) st.draft = Object.assign(st.draft || {}, { t: val('cmT'), b: val('cmB') }); save(); rr(); return; }
    if (a === 'exp') { st.exp = x; save(); rr(); return; }
    if (a === 't3') { const u = up3(); // 示範用：直接帶入示範照片、影片、序號
      if (x === 'sn') units().forEach((n, i) => { if (!snOk(u.sn[i])) u.sn[i] = { v: '示範-' + String(i + 1).padStart(4, '0') }; });
      else if (x === 'vid') u.vid = { demo: 1, ok: true, sec: 6, u: DEMO3.vid }; else u.near = { demo: 1, ok: true, u: DEMO3.near };
      t3Sync(); rr(); return; }
    if (a === 'nearmgr') { const n = up3().near; if (n) n.mgr = 1; t3Sync(); rr(); return; }
    if (a === 'snin') { st.snIn = +x; st.snVal = ''; st.snErr = ''; save(); rr(); const el = document.getElementById('s132sn'); if (el) el.focus(); return; }
    if (a === 'snre') { delete up3().sn[x]; st.snIn = null; t3Sync(); rr(); return; }
    if (a === 'snok') { const v = val('s132sn').toUpperCase(), u = up3(); st.snVal = v; st.snErr = v.length < 4 ? '序號太短，請再核對一次' : Object.values(u.sn).some(y => y && y.v === v) ? '這個序號已經填過，每一件的序號都不同' : '';
      if (!st.snErr) { u.sn[x] = { v }; st.snIn = null; st.snVal = ''; } t3Sync(); if (st.t3.sn) J.toast('序號都填好了，登錄到家電檔案'); rr(); return; }
    if (a === 'diff' && y === 'no') { st.diffAsk = x; st.diffTxt = ''; save(); rr(); return; }
    if (a === 'diff' && y === 'cancel') { st.diffAsk = null; save(); rr(); return; }
    if (a === 'diff' && y === 'sendno') { const w = val('s50why'); if (!w) { st.diffTxt = ''; toast('請寫退回原因'); return; } diffAct(x, false, w); return; }
    if (a === 'diff' && y === 'demo') { try { sessionStorage.setItem('jjj_s98m', (sessionStorage.getItem('jjj_s98m') || '') + ',adiff'); } catch (er) { } /* 自己載入的不用再跳通知 */ J.api('/advisor/diffs/demo', { method: 'POST', body: {} }).then(async () => { S.ahome = await J.api('/advisor/home'); render(); }).catch(er => toast(er.message)); return; }
    if (a === 'diff') { diffAct(x, true); return; }
    if (a === 'copy') { try { navigator.clipboard.writeText(x).then(() => toast('已複製'), () => toast('請長按選取文字複製')); } catch (er) { toast('請長按選取文字複製'); } return; }
    if (a === 'acrdev') { const d = st.acr || (st.acr = {}), L = d.dev || (d.dev = []), i = L.indexOf(x); if (i >= 0) L.splice(i, 1); else L.push(x); d.phone = val('acrPhone'); d.name = val('acrName'); save(); rr(); return; }
    if (a === 'acrgo') { const d = st.acr || (st.acr = {}); d.phone = val('acrPhone'); d.name = val('acrName'); if (!d.phone || !d.name) { toast('請填家人手機與長輩稱呼'); return; } d.code = String(Math.floor(100000 + Math.random() * 900000)); d.link = 'https://line.me/R/oaMessage/@jiujujia/?invite=' + d.code; d.step = 1; save(); toast('已產生 LINE 邀請'); rr(); return; }
    if (a === 'acrstep') { const d = st.acr || (st.acr = {}); if (d.step === 1 || !d.step) { d.phone = val('acrPhone') || d.phone; d.name = val('acrName') || d.name; } d.step = +x; save(); rr(); return; }
    if (a === 'acra') { const d = st.acr || (st.acr = {}); d.ans = d.ans || {}; d.ans[x] = y; save(); rr(); return; }
    if (a === 'acrfam') { const d = st.acr || (st.acr = {}); d.fam = x; save(); toast(x === 'scan' ? '陳小姐已用手機確認' : '已記錄當面確認'); rr(); return; }
    if (a === 'acrelder') { const d = st.acr || (st.acr = {}); d.elder = x; save(); rr(); return; }
    if (a === 'acrdone') { const d = st.acr || (st.acr = {}); if (!d.fam || !d.elder) return; d.done = 1; d.used = 0; d.step = 4; save(); toast('已存進長輩家，已通知主要聯絡人'); rr(); return; }
    if (a === 'acrnew') { st.acr = {}; save(); rr(); return; }
    if (a === 'acruse') {
      const d = st.acr || {}; const A = Object.assign({}, d.ans || {});
      if (A.worry === undefined) return;
      J.api('/assessments', { method: 'POST', body: { answers: A, measures: {}, filled_by: 'child', duration_s: 300 } })
        .then(h => { if (h && h.household) { S.hh = h; S.ph = h.household.phase; } d.used = 1; save(); go('b3'); })
        .catch(() => toast('暫時無法產生建議，請稍後再試'));
      return;
    }
    if (a === 'xrgo') { const d = st.xr || (st.xr = {}); d.model = val('xrModel'); if (!st.xrKind || !d.model) { toast('請選種類並填型號'); return; } d.done = 1; save(); toast('已送出，等門市店員確認'); rr(); return; }
    if (a === 'stamp') { st.stp = st.stp || {}; if (st.stp[x]) return; st.stp[x] = 1; save(); toast('已核銷 +1 項'); rr(); return; }
    if (a === 'pq') { st.pqa = st.pqa || {}; st.pqa[x] = +y; st.pqPass = PQ.every((q, i) => st.pqa[i] === q[2]); save(); rr(); return; }
    if (a === 'ltcok') { st.ltcOk = !st.ltcOk; save(); rr(); return; }
    if (a === 'ltcout') { if (!st.ltcOk) return; st.ltcOut = 1; save(); rr(); return; }
    if (a === 'ltcline') { toast('已用 LINE 傳給陳小姐（示範）'); return; }
    if (a === 'board') { st.board = x; st.prodF = ''; save(); if (J.S.stack.slice(-1)[0] !== 'cm') go('cm'); else rr(); return; }
    if (a === 'prodf') { st.prodF = x || ''; save(); if (J.S.stack.slice(-1)[0] !== 'cm') go('cm'); else rr(); return; }
    if (a === 'tgo') { go(x); return; }
    if (a === 'chatp') { st.chatP = x; save(); go('chat'); return; }
    if (a === 'chatgo') { const tx = val('chatT'); if (!tx) { toast('請輸入想問的事'); return; } askSend(st.chatP || 'yna', tx); rr(); toast('已送給高雄民族店王小明'); return; }
    if (a === 'rules') { st.rules = !st.rules; save(); rr(); return; }
    if (a === 'post') { st.post = x; st.unfold = 0; save(); go('cmp'); return; }
    if (a === 'unfold') { st.unfold = 1; rr(); return; }
    if (a === 'metoo') { st.metoo = st.metoo || {}; st.metoo[x] = !st.metoo[x]; save(); rr(); return; }
    if (a === 'wpic') { st.draft = Object.assign(st.draft || {}, { t: val('cmT'), b: val('cmB') }); st.wPic = !st.wPic; save(); rr(); return; }
    if (a === 'pub') { st.pub = !st.pub; save(); toast(st.pub ? '已同意匿名公開' : '已改為不公開'); rr(); return; }
    if (a === 'wsend') {
      const t = val('cmT'), b = val('cmB'), all = t + b; st.draft = { t, b };
      if (!t || !b) { toast('請填標題與內容'); save(); return; }
      if (URG.some(k => all.includes(k))) { st.draft.warn = 'urg'; save(); rr(); return; }
      if (MED.some(k => all.includes(k))) { st.draft.warn = 'med'; save(); rr(); return; }
      const fold = RISK.some(k => all.includes(k)), bd = (BOARDS.find(q => q[1] === st.wBoard) || BOARDS[0])[0];
      const kd = st.wKind || '問答', k = kd === '經驗分享' ? '案例' : kd === '服務評價' ? '評價' : '問答';
      if (k === '評價' && !st.wStar) { toast('請選星等'); save(); return; }
      const p = { b: bd, k, t, body: b, fold: fold ? 1 : 0, rep: fold ? [['官方', '揪居家官方', '請勿自行施作電線、瓦斯或結構；已幫你轉給門市安排合格師傅評估。']] : [], stars: k === '評價' ? +st.wStar : 0 };
      if (st.wProd) p.prod = st.wProd === '冷氣深層清洗' ? 'acw' : 'yna';
      if (!CM()) { toast('社群暫時無法連線'); return; }
      CM().add('post', p).then(() => {
        st.board = bd; st.prodF = ''; st.wProd = null; st.wStar = null; st.draft = {}; st.wPic = false; save();
        toast(fold ? '已發出；內容先摺疊並轉給官方' : '已發出，門市或官方 24 小時內回覆'); const ci = S.stack.lastIndexOf('cm'); if (ci >= 0) S.stack = S.stack.slice(0, ci + 1); else { S.stack.pop(); S.stack.push('cm'); } render();
      }).catch(er => toast(er.message));
      return;
    }
  }, true);
  function rr() { const sc = document.querySelector('.scroll'), yy = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('.scroll'); if (s2) s2.scrollTop = yy; }

  if (!document.getElementById('s50Css')) { const s = document.createElement('style'); s.id = 's50Css'; s.textContent = `
.s50pvh{display:flex;gap:8px;align-items:center}
.s50seg{display:flex;margin-top:8px}.s50seg button{flex:1;min-height:44px}
.s50chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.s50chips .chip{min-height:40px}
.s50q{margin-top:8px}.s50q>span{font-size:.92em}
.s50rowbtn{width:100%;text-align:left;min-height:48px;background:none;border:0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:8px}
.card.s50rowbtn{border-bottom:0;background:var(--card);margin:0 20px 12px;padding:12px 16px;border-radius:14px;width:calc(100% - 40px)}
.s50rowbtn[aria-pressed="true"] .tag{background:var(--brand);color:#fff}
.s50dr{padding:8px 0;border-top:1px solid var(--line)}.s50dr:first-of-type{border-top:0}
.s51steps{display:flex;gap:6px;margin:0 20px 12px}.s51steps span{flex:1;text-align:center;font-size:.8em;color:var(--muted,#888);border-bottom:3px solid #e5e5e5;padding-bottom:6px}.s51steps b{display:block;font-size:1.05em}.s51steps .on{color:var(--red,#c8102e);border-color:var(--red,#c8102e);font-weight:700}.s51steps .ok{color:#333;border-color:#999}
.s51qrw{display:flex;gap:12px;align-items:center;margin-top:8px}.s51qr{flex:none;display:grid;grid-template-columns:repeat(9,10px);grid-template-rows:repeat(9,10px);padding:8px;background:#fff;border:1px solid #ddd;border-radius:8px}.s51qr i{display:block}.s51qr i.b{background:#111}
.s51line{background:#f3f7f2;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:.92em;line-height:1.5}.s51line small{display:block;color:#06c755;font-weight:700;margin-bottom:2px}
.s51note{font-size:.85em;line-height:1.5;margin:10px 4px 0;text-align:center}
.s52pv{margin:10px 20px 8px;font-size:.9em}.s52pvl{display:flex;align-items:center;gap:8px;line-height:1.45}.s52pvl .muted{flex:1;font-size:.88em}.s52tag{flex:none;background:var(--brand-soft,#fde8ee);color:var(--brand,#c8102e);font-weight:700;border-radius:6px;padding:2px 8px;font-size:.85em}
.s52ask{flex:none;border:1.5px solid var(--brand,#c8102e);color:var(--brand,#c8102e);background:#fff;border-radius:999px;padding:4px 10px;font-size:.85em;font-weight:700;min-height:32px}
.s52keys{display:flex;gap:8px;margin-top:8px}.s52keys span{flex:1;background:#fff;border-radius:10px;padding:8px;text-align:center;border:1px solid #eee}.s52keys b{display:block;font-size:1em}.s52keys small{color:var(--muted,#888);font-size:.78em}
.s52more{margin-top:6px}.s52more summary{cursor:pointer;color:var(--brand,#c8102e);font-weight:600;font-size:.88em;min-height:32px;display:flex;align-items:center}.s52more div{font-size:.88em;padding:2px 0 4px}
.s52fold summary{cursor:pointer;font-weight:700;min-height:40px;display:flex;align-items:center}
.s52steps{position:relative}.s52steps [data-ts]{position:relative;padding:10px 4px 10px 0!important;align-items:flex-start}.s52steps [data-ts] .ck{position:relative;z-index:1;flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#fff;border:2px solid #cfcfcf;color:#999;font-weight:700}
.s52steps [data-ts].s52done .ck{background:var(--brand,#c8102e);border-color:var(--brand,#c8102e);color:#fff}.s52steps [data-ts].s52cur .ck{border-color:var(--brand,#c8102e);color:var(--brand,#c8102e);box-shadow:0 0 0 4px var(--brand-soft,#fde8ee)}
.s52steps [data-ts]:not(:last-of-type)::before{content:"";position:absolute;left:14px;top:40px;bottom:-10px;width:2px;background:#e3e3e3}.s52steps [data-ts].s52done::before{background:var(--brand,#c8102e)}
.s52steps [data-ts]:not(.s52cur) .rs{display:none}.s52steps [data-ts].s52cur{background:var(--brand-soft,#fde8ee);border-radius:10px}.s52steps [data-ts]:not(.s52cur):not(.s52done){opacity:.6}
.s52at{display:flex;justify-content:space-between;align-items:center;width:calc(100% - 42px);margin:0 0 6px 42px;padding:8px 12px;border:1px dashed var(--brand,#c8102e);border-radius:10px;background:#fff;font-size:.88em;min-height:40px}.s52at[aria-pressed=true]{border-style:solid;border-color:#bbb}
.s52t3{margin:0 16px 6px;font-size:.88em;font-weight:700;color:var(--brand-ink,#8a0f2a)}
.s52tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.s52tile{border:0;border-radius:12px;padding:12px;text-align:left;font-weight:700;font-size:.95em;min-height:64px;color:#fff;line-height:1.3}.s52tile small{display:block;font-weight:400;font-size:.78em;opacity:.9;margin-top:2px}.s52tile.t1{background:#c8102e}.s52tile.t2{background:#8a3a4f}.s52tile.t3{background:#5b6b7a}.s52tile.t4{background:#2f7d6b}
.s52pchip{display:inline-block;margin-top:6px;font-size:.8em;background:#f4f4f4;border-radius:6px;padding:2px 8px}.s52pc{display:flex;gap:10px;align-items:center;border:1px solid #eee;border-radius:12px;padding:8px;margin-top:10px;background:#fff}.s52pc img{width:56px;height:56px;border-radius:8px;object-fit:cover;flex:none}
.s52pf{display:flex;justify-content:space-between;align-items:center;font-size:.9em}
.s52fab{position:absolute;right:16px;bottom:76px;z-index:5;border:0;border-radius:999px;background:var(--brand,#c8102e);color:#fff;font-weight:700;padding:0 22px;height:52px;box-shadow:0 4px 14px rgba(0,0,0,.18);font-size:1em}
.s52askc{display:flex;gap:8px}.s52askc .btn{margin:0;flex:1;min-height:44px}
.s52msgs{padding:0 16px}.s52m{max-width:82%;margin:8px 0;padding:10px 12px;border-radius:14px;font-size:.92em;line-height:1.5}.s52m.s{background:#fff;border:1px solid #eee}.s52m.u{background:var(--brand-soft,#fde8ee);margin-left:auto}
.s52in{display:flex;gap:8px}.s52in .fld{flex:1;margin:0}
.s52lvs{display:flex;gap:6px;margin-top:8px}.s52lvs div{flex:1;text-align:center}.s52lvs span{display:inline-flex;width:30px;height:30px;border-radius:50%;align-items:center;justify-content:center;border:2px solid #cfcfcf;color:#999;font-weight:700;background:#fff}.s52lvs small{display:block;font-size:.78em;margin-top:4px;color:#666}.s52lvs .ok span{background:var(--brand,#c8102e);border-color:var(--brand,#c8102e);color:#fff}.s52lvs .on span{border-color:var(--brand,#c8102e);color:var(--brand,#c8102e)}
.s50btns{display:flex;gap:8px;margin-top:8px}.s50btns .btn{margin:0;min-height:44px}
.s50sum b{color:var(--brand-ink)}
.s64g{font-size:13px;color:var(--brand,#D4003C);font-weight:700;margin:12px 0 2px}.s64r{padding:8px 0;border-top:1px solid var(--line,#EFEDEA)}.s64k{font-size:12.5px;color:#888}.s64v{font-size:15px;margin-top:2px}
.s50note{background:var(--note)}
.s50link,.s50pre{font-size:.85em;word-break:break-all;background:var(--bg);border-radius:8px;padding:8px;margin:6px 0;white-space:pre-wrap;font-family:inherit}
.s50ph{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.tag.s50dim{background:var(--line);color:var(--muted)}
.s50clip{font-size:.9em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.s50fold{margin-top:6px;padding:10px;border-radius:8px;background:var(--bg);color:var(--muted);font-size:.92em}
.s50img{width:100%;border-radius:10px;margin:4px 0 8px;aspect-ratio:16/9;object-fit:cover}
.s50proxy{display:inline-block}
.ain .aitr{margin-left:6px;font-size:.92em}
.aitr-g,.tg-g,.aitr-y,.tg-y{background:var(--line);color:var(--muted)}.aitr-r,.tg-r{background:var(--line);color:#9B0F25}`; document.head.appendChild(s); }
  window.JJJS50 = { st, save, PQ, BOARDS, uposts, askSend, askOrds };
})();
