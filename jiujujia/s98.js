/* S98（12/17 K.Y.「照這樣改」）：導覽改版的兩個新元件
 * ① 服務里程碑提示：看單子走到哪一步，在該角色首頁跳一句話（陳小姐 4 個、林媽媽 2 個大字、店員 2 個），每次登入每個一次；導覽開著時不出
 * ③ S128（12/23 K.Y.「照這樣改」）：企業後台、門市店員電腦版也跟 App 一樣，用「快轉示範時間」提示換階段；三端的示範時間按鈕拿掉
 * ② 歡迎卡：從計畫書 QR 進來的評審，在 App 登入頁、管理端登入頁先看到「用哪個示範帳號、登入後會看到什麼」；每次開啟一次，右上角「導覽」可再叫出
 */
(function () {
  if (window.JJJ_LIVE) return; // 實用版沒有示範帳號與導覽（R15），歡迎卡與里程碑提示都不出
  const PAGE = /admin\.html/.test(location.pathname) ? 'adm' : /consultant\.html/.test(location.pathname) ? 'con' : 'app';
  const IMG = 'home/tour/67_導覽_揪揪頭像_v1.jpg';
  const J = () => window.JJJ, G = () => window.JJJGUIDE;
  const SS = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { } }, del: k => { try { sessionStorage.removeItem(k); } catch (e) { } } };
  const CSS = `
#s98m{position:fixed;left:14px;right:14px;z-index:10021;background:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 8px 26px rgba(0,0,0,.28);font:14px/1.55 "Noto Sans TC",system-ui,sans-serif;color:#2b2b2b;max-width:440px;margin:0 auto}
#s98m .s98hd{display:flex;gap:10px;align-items:flex-start}#s98m img{width:42px;height:42px;border-radius:50%;flex:none;background:#fbf3e4}
#s98m small{display:block;color:#6f676c;font-size:12.5px}#s98m b{color:#D4003C}
#s98m .s98bt{display:flex;gap:8px;margin-top:10px}#s98m .s98bt button{flex:1;display:block;text-align:center;width:auto;border-radius:22px;padding:8px 0;font:700 14px/1.3 inherit;cursor:pointer;min-height:0;margin:0}
#s98m .s98bt .s98p{background:#D4003C;color:#fff;border:0}#s98m .s98bt .s98g{background:#fff;color:#3D3A40;border:1px solid #DDD5D0}
#s98m .s98lk{text-align:center;margin-top:8px;font-size:13px;color:#6f676c}
#s98m .s98ff{margin-top:8px;width:100%;border:1px dashed #b9b0b4;border-radius:10px;padding:5px 10px;color:#6f676c;font:12.5px/1.5 inherit;display:flex;justify-content:space-between;background:#fff;cursor:pointer;min-height:0}
#s98m .s98ff i{font-style:normal;color:#3D3A40;font-weight:700}
#s98m.s98st{top:auto;bottom:80px;left:14px;right:14px}@media(min-width:701px){#s98m.s98st{left:auto;right:24px;bottom:70px;width:400px}}
#s98m.s98big{font-size:18px}#s98m.s98big small{font-size:15px}#s98m.s98big .s98bt button{font-size:18px;padding:11px 0}
#s98r{position:fixed;border:3px solid #F4A6BD;border-radius:16px;z-index:10020;pointer-events:none;box-shadow:0 0 0 6px rgba(244,166,189,.35)}
#s98t{position:fixed;width:16px;height:16px;background:#fff;transform:rotate(45deg);z-index:10021}
#s98w{position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
#s98w .s98sh{min-height:0;height:auto;background:#fff;border-radius:20px 20px 0 0;width:100%;max-width:520px;padding:18px 18px 20px;font:14.5px/1.55 "Noto Sans TC",sans-serif;color:#2b2b2b;max-height:92vh;overflow:auto;box-sizing:border-box}
#s98w.s98pc{align-items:center}#s98w.s98pc .s98sh{border-radius:18px;padding:24px 26px}
#s98w h3{margin:0 0 2px;font-size:19px}#s98w .s98sub{color:#6f676c;font-size:13px;margin:0}
#s98w .s98hd{display:flex;gap:10px;align-items:center;margin-bottom:10px}#s98w .s98hd img{width:46px;height:46px;border-radius:50%;background:#fbf3e4}
#s98w ol{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:8px}
#s98w li{display:flex;gap:10px;align-items:flex-start}#s98w li i{flex:none;width:22px;height:22px;border-radius:50%;background:#D4003C;color:#fff;font:700 12px/22px sans-serif;text-align:center;font-style:normal;margin-top:1px}
#s98w li b{color:#D4003C}#s98w li small{display:block;color:#6f676c;font-size:12.5px}
#s98w .s98lab{color:#6f676c;font-size:13px;font-weight:700;margin:4px 0 6px}
#s98w .s98acc{display:grid;gap:8px}#s98w .s98acc button{display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid #E5DED9;border-radius:12px;padding:9px 12px;background:#fff;text-align:left;font:inherit;color:inherit;cursor:pointer;width:100%;margin:0;min-height:0}
#s98w .s98acc button.s98rec{border:2px solid #D4003C;background:#fff6f8}#s98w .s98acc b{font-size:15px}#s98w .s98acc small{display:block;color:#6f676c;font-size:12.5px}
#s98w .s98acc span.s98go{background:#fff;color:#3D3A40;border:1px solid #DDD5D0;border-radius:16px;padding:5px 12px;font-weight:700;font-size:13px;white-space:nowrap}#s98w .s98acc .s98rec span.s98go{background:#D4003C;color:#fff;border-color:#D4003C}
#s98w .s98ft{text-align:center;color:#6f676c;font-size:12.5px;margin-top:12px}#s98w .s98ft button{display:inline-block;height:auto;background:none;border:0;color:#3D3A40;text-decoration:underline;font:inherit;cursor:pointer;padding:4px 8px;min-height:0;margin:0;width:auto}
#s98w.s98adm{align-items:flex-start}#s98w.s98adm .s98sh{width:84vw;max-width:1180px;display:flex;flex-direction:column;justify-content:space-evenly;padding:clamp(18px,3vh,40px) clamp(32px,4vw,60px);font-size:clamp(17px,2.3vh,20px);line-height:1.5;border-radius:24px}
#s98w.s98adm h3{font-size:clamp(26px,4vh,36px);line-height:1.25}#s98w.s98adm .s98sub{font-size:clamp(16px,2.1vh,18px);margin-top:4px}
#s98w.s98adm .s98hd{gap:22px;margin-bottom:clamp(8px,2vh,22px)}#s98w.s98adm .s98hd img{width:clamp(64px,9vh,84px);height:clamp(64px,9vh,84px)}#s98w.s98adm .s98lab{font-size:clamp(16px,2.1vh,19px);margin:clamp(8px,1.6vh,18px) 0 8px}
#s98w.s98adm .s98acc{grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:18px}#s98w.s98adm .s98acc button{padding:clamp(14px,2.4vh,22px) 26px;border-radius:18px}#s98w.s98adm .s98acc b{font-size:clamp(20px,2.6vh,24px)}#s98w.s98adm .s98acc small{font-size:clamp(16px,2vh,18px);margin-top:4px}
#s98w.s98adm .s98acc span.s98go{font-size:20px;padding:10px 26px;border-radius:30px}#s98w.s98adm .s98ft{font-size:clamp(16px,2vh,18px);margin-top:clamp(10px,2vh,22px)}#s98w.s98adm .s98ft button{font-size:clamp(17px,2.2vh,20px)}`;
  function css() { if (document.getElementById('s98Css')) return; const s = document.createElement('style'); s.id = 's98Css'; s.textContent = CSS; document.head.appendChild(s); }

  // ---------- ① 服務里程碑提示 ----------
  // 每一個：哪個帳號、在哪個畫面、什麼時候算到了、指哪裡、說什麼、按鈕去哪
  const day = () => (window.JJJDEMO ? window.JJJDEMO.day() : '1');
  // 「現在這一步」卡的第 3 段（後關心）亮著＝完工後
  const chen = () => { const S = J().S, ins = S.hh && S.hh.install, li = [...document.querySelectorAll('#view .jhero .hst li')], care = li.findIndex(x => x.classList.contains('on')) === 2; return { S, ins, care }; };
  const MS = [
    { id: 'quote', as: 'chen@example.com', v: 'm2', hl: '#view .jhero', when: () => { const { S, care } = chen(); return !care && S.ph === 2; },
      kick: '收到報價', msg: '高雄民族店的<b>報價送到了</b>。設備和安裝在同一張，可以選一次付清或以租代買。', p: '看方案', go: 'pl', ff: ['7', '師傅出發'] },
    { id: 'go', as: 'chen@example.com', v: 'm2', hl: '#view .jhero', when: () => { const { S, ins, care } = chen(); return !care && S.ph >= 3 && ins && ins.slot && ins.status !== '待驗收'; },
      kick: '師傅出發', msg: '<b>吳師傅已經出發</b>，可以看他現在的位置。到門口時，媽媽的手機會收到打卡碼。', p: '看師傅位置', go: 'trk', ff: ['30', '完工'] },
    { id: 'done', as: 'chen@example.com', v: 'm2', hl: '#view .jhero', when: () => { const { S, ins, care } = chen(); return (!care && S.ph >= 3 && ins && ins.status === '待驗收') || (care && day() === '30'); },
      kick: '完工', msg: () => chen().care ? '師傅已經完工，媽媽也驗收過了。<b>保固從完工日開始算</b>。' : '師傅已經完工，請和媽媽一起逐區驗收。<b>保固從完工日開始算</b>。', p: () => chen().care ? '看家電檔案' : '去驗收', go: () => chen().care ? 'hf' : 'ip', ff: ['180', '保固到期前'] },
    { id: 'care', as: 'chen@example.com', v: 'm2', hl: '#view .jhero', when: () => chen().care && day() === '180',
      kick: '保固到期前', msg: '客廳冷氣<b>該清洗了</b>，夜燈的保固也快到期，可以直接預約保養。', p: '預約保養', go: 'hf', ff: ['1', '回到第 1 天', 1] },
    { id: 'eq', as: 'elder@example.com', v: 'eldh', big: 1, hl: '#view [data-s93="pend"]', when: () => ((J().S.eld || {}).pending || []).length > 0,
      kick: '收到報價', msg: '女兒送來<b>一張報價</b>，請您看過後按確認。', p: '去確認', g: '等一下', tap: '#view [data-s93="pend"]' },
    { id: 'ego', as: 'elder@example.com', v: 'eldh', big: 1, hl: '#view [data-s93="who"]', when: () => day() === '7',
      kick: '師傅出發', msg: '<b>吳師傅已經出發</b>，到了會請您念 4 個數字。', p: '看師傅到哪', tap: '#view [data-s93="who"]' },
    { id: 'adiff', as: 'advisor@example.com', v: 'a1', hl: '#view [data-s93="diff"]', when: () => !!document.querySelector('#view [data-s93="diff"] i'),
      kick: '新的現場差異', msg: '吳師傅回報了<b>一筆現場差異</b>，請核准或退回。', p: '去處理', g: '稍後', tap: '#view [data-s93="diff"]' },
    { id: 'aask', as: 'advisor@example.com', v: 'a1', hl: '#view [data-s93="go|s93ask"]', when: () => !!document.querySelector('#view [data-s93="go|s93ask"] i'),
      kick: '家人提問', msg: '有家人在商品頁<b>問了問題</b>，還沒有人回覆。', p: '去回覆', g: '稍後', tap: '#view [data-s93="go|s93ask"]' },
  ];
  const KM = 'jjj_s98m';
  const shown = () => (SS.get(KM) || '').split(',');
  const V = f => typeof f === 'function' ? f() : f;
  function close() { ['s98m', 's98r', 's98t'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); }
  function tip(m) {
    const t = document.querySelector(m.hl); if (!t) return;
    css(); close(); t.scrollIntoView({ block: 'center' });
    const r = t.getBoundingClientRect();
    const ring = document.createElement('div'); ring.id = 's98r'; Object.assign(ring.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 6 + 'px', height: r.height + 6 + 'px' });
    const b = document.createElement('div'); b.id = 's98m'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', '服務進度提示：' + m.kick); b.classList.toggle('s98big', !!m.big);
    const dl = window.JJJDEMO && m.as === 'chen@example.com' ? `（示範${window.JJJDEMO.label() === '半年後' ? '半年後' : window.JJJDEMO.label()}）` : '';
    b.innerHTML = `<div class="s98hd"><img src="${IMG}" alt=""><div><small>${m.kick}${dl}</small>${V(m.msg)}</div></div><div class="s98bt"><button type="button" class="s98p" data-m="go">${V(m.p)}</button><button type="button" class="s98g" data-m="x">${m.g || '知道了'}</button></div>${m.as === 'chen@example.com' ? '<div class="s98lk">完整操作說明在右上角的「導覽」</div>' : ''}${m.ff && window.JJJDEMO ? `<button type="button" class="s98ff" data-m="ff"><span>示範時間</span><i>${m.ff[2] ? m.ff[1] : '切到下一個：' + m.ff[1]} ›</i></button>` : ''}`;
    document.body.appendChild(ring); document.body.appendChild(b);
    const bh = b.offsetHeight, below = r.bottom + 16 + bh < innerHeight - 70, top = below ? r.bottom + 16 : Math.max(60, r.top - 16 - bh);
    b.style.top = top + 'px';
    const tl = document.createElement('div'); tl.id = 's98t'; Object.assign(tl.style, { left: (r.left + r.width / 2 - 8) + 'px', top: (below ? top - 7 : top + bh - 9) + 'px' }); document.body.appendChild(tl);
    b.addEventListener('click', e => {
      const k = e.target.closest('[data-m]'); if (!k) return; e.stopPropagation(); close();
      if (k.dataset.m === 'go') { if (m.tap) { const x = document.querySelector(m.tap); if (x) x.click(); } else J().go(V(m.go)); }
      else if (k.dataset.m === 'ff' && window.JJJDEMO) window.JJJDEMO.set(m.ff[0]);
    });
  }
  let pend = 0;
  function check(v) {
    if (PAGE !== 'app' || !J() || !J().S) return;
    const S = J().S; if (!S.me) { SS.del(KM); close(); return; }
    if (document.getElementById('s98m') && !document.querySelector('#view ' + '.jhero, #view [data-s93g]')) close();
    const g = G(); if (g && g.isOpen()) return;
    const m = MS.find(x => x.as === S.me.email && x.v === v && !shown().includes(x.id) && (() => { try { return x.when(); } catch (e) { return false; } })());
    if (!m) return;
    clearTimeout(pend); pend = setTimeout(() => {
      const top = J().S.stack[J().S.stack.length - 1], g2 = G();
      if (top !== v || (g2 && g2.isOpen()) || document.getElementById('s98m') || document.getElementById('s98w')) return;
      SS.set(KM, shown().concat(m.id).filter(Boolean).join(',')); tip(m);
    }, 1600);
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push(v => { const t = document.getElementById('s98m'); if (t) close(); check(v); });

  // ---------- ② 歡迎卡 ----------
  const KW = 'jjj_s98w';
  const CARD = {
    app: { t: '評審您好，這是揪居家 Demo', sub: '不用註冊，點示範帳號就能登入，大約 3 分鐘可以看完',
      steps: [['首頁介紹', '3 個停點', '揪居家、保固報修、導覽按鈕在哪裡'], ['爸媽家安全評估', '5 個停點', '只在重要的頁面說明，其他頁照按鈕往下走'], ['快轉示範時間', '4 個提示', '收到報價、師傅出發、完工、保固到期前']],
      acc: [['chen@example.com', '陳小姐｜家人（建議先看）', '三明治世代，幫林媽媽家做評估'], ['advisor@example.com', '王小明｜門市店員', '高雄民族店，問診與報價'], ['tech@example.com', '吳師傅｜師傅', '出發打卡、施工、完工驗收']],
      ft: '其他帳號在登入頁下方｜想再看這張，按右上角「導覽」' },
    adm: { t: '評審您好，這是揪居家企業管理端', sub: '不用註冊，點示範帳號就能登入，大約 2 分鐘可以看完',
      text: '總部和門市看同一份即時資料、到府派工、揪心願門檻、試點 5 個指標，共 3 個停點。',
      acc: [['manager@example.com', '張經理｜總部營運（建議先看）', '看全部門市的試點數字'], ['store.mgr@example.com', '林店長｜門市主管', '高雄民族店的核准與派工']],
      ft: '其他帳號在登入頁下方｜想再看這張，按右上角「導覽」' },
  };
  const loggedOut = () => PAGE === 'con' ? false : PAGE === 'app' ? !!(J() && J().S && !J().S.me) : !!(document.getElementById('gate') && !document.getElementById('gate').hidden);
  function welcome(force) {
    if (!loggedOut() || document.getElementById('s98w')) return false;
    if (!force && SS.get(KW)) return false;
    try { if (!force && localStorage.getItem('jjj_g_off')) return false; } catch (e) { } // 導覽關掉的（含自動測試）不跳
    SS.set(KW, '1'); css();
    const c = CARD[PAGE], d = document.createElement('div'); d.id = 's98w'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', c.t);
    if (PAGE === 'adm' || innerWidth > 700) d.classList.add('s98pc'); if (PAGE === 'adm') d.classList.add('s98adm'); // 12/21 後台卡放大：評審掃 QR 進來第一眼就看到
    d.innerHTML = `<div class="s98sh"><div class="s98hd"><img src="${IMG}" alt=""><div><h3>${c.t}</h3><p class="s98sub">${c.sub}</p></div></div>
<div class="s98lab">登入後會看到</div>${c.steps ? `<ol>${c.steps.map((s, i) => `<li><i>${i + 1}</i><div><b>${s[0]}</b> ${s[1]}<small>${s[2]}</small></div></li>`).join('')}</ol>` : `<p style="margin:0 0 12px">${c.text}</p>`}
<div class="s98lab">選一個示範帳號</div><div class="s98acc">${c.acc.map((a, i) => `<button type="button" class="${i ? '' : 's98rec'}" data-w="${a[0]}"><span><b>${a[1]}</b><small>${a[2]}</small></span><span class="s98go">登入</span></button>`).join('')}</div>
<div class="s98ft">${c.ft}<br><button type="button" data-w="x">先自己看看</button></div></div>`;
    document.body.appendChild(d);
    if (PAGE === 'adm') { // 12/21 後台卡：上緣對齊「員工登入」底下那行小字，往下撐到接近頁底（比整頁只縮一點）
      const fit = () => { const sub = document.querySelector('#gate .g-h1 + p'), r = sub && sub.getBoundingClientRect(), top = r && r.bottom > 0 ? Math.round(r.bottom + 8) : 40; d.style.paddingTop = top + 'px'; d.querySelector('.s98sh').style.height = `calc(100vh - ${top + 64}px)`; };
      fit(); addEventListener('resize', fit);
    }
    d.addEventListener('click', e => {
      const k = e.target.closest('[data-w]'); if (!k && e.target !== d) return; d.remove();
      if (!k || k.dataset.w === 'x') return;
      const g = G(); if (PAGE === 'adm' && g && g.pick && g.sets[k.dataset.w]) { g.pick(g.sets[k.dataset.w][0]); return; } // 管理端：登入後直接接總部導覽
      const b = document.querySelector(`#gate [data-demo="${k.dataset.w}"], #view [data-demo="${k.dataset.w}"], [data-demo="${k.dataset.w}"]`); if (b) b.click();
    });
    document.addEventListener('keydown', function esc(e) { if (e.key !== 'Escape') return; d.remove(); document.removeEventListener('keydown', esc, true); }, true);
    setTimeout(() => { const f = d.querySelector('.acc button'); if (f) f.focus({ preventScroll: true }); }, 50);
    return true;
  }
  // 頁面載入後：還沒登入才跳（App 等畫面畫好；管理端等登入框出現）
  const tryW = (n) => { if (welcome()) return; if (n > 0 && !SS.get(KW)) setTimeout(() => tryW(n - 1), 500); };
  setTimeout(() => tryW(6), 900);
  // 已經登入（不論從哪裡登入）就收起歡迎卡
  setInterval(() => { const w = document.getElementById('s98w'); if (w && !loggedOut()) w.remove(); }, 600);

  // ---------- ③ 企業後台、門市端：快轉示範時間（S128） ----------
  // 登入後在首頁右下角跳一次（每個階段每次開啟一次）；說林媽媽家現在到哪、帶去對應的頁，下方虛線鈕切到下一個階段
  const NX = { 1: '7', 7: '30', 30: '180', 180: '1' };
  const FF = {
    adm: { 1: ['高雄民族店剛把<b>報價送到</b>林媽媽家，等家人確認。', '看預約與派工', 'bk'], 7: ['吳師傅正在林媽媽家<b>施工</b>，現場差異會先送到待確認。', '看今天的工單', 'wo'],
      30: ['林媽媽家已驗收，進到<b>後關心</b>，有 2 筆關懷紀錄。', '看關懷紀錄', 'care'], 180: ['林媽媽家有<b>除濕機報修</b>，客廳冷氣也該清洗了。', '看售後待辦', 'after'] },
    con: { 1: ['林媽媽家的<b>報價已送出</b>，家人確認後就能派工。', '看案件', 'cases'], 7: ['吳師傅在林媽媽家<b>施工中</b>，現場差異回報後在「需要你決定」核准。', '看待確認', 'wb'],
      30: ['林媽媽家進到<b>後關心</b>，保固從完工日開始算。', '看長輩關懷', 'care'], 180: ['林媽媽家有<b>報修與保養</b>要處理。', '看售後與待辦', 'after'] },
  };
  const KF = 'jjj_s98f';
  const staffHome = () => {
    if (PAGE === 'adm') { const g = document.getElementById('gate'); return !!(window.JJJA && g && g.hidden && /^#?(live)?$/.test(location.hash)); }
    return !!(window.JCON && window.JCON.ST && window.JCON.ST.view === 'wb' && document.querySelector('#view .panel'));
  };
  function staffGo(k) {
    if (PAGE === 'adm') { const b = document.querySelector(`#nav [data-tab="${k}"]`); if (b) b.click(); else window.JJJA.go(k); return; }
    Object.assign(window.JCON.ST, { view: k }); window.JCON.render();
    if (k === 'wb') setTimeout(() => { const d = document.querySelector('#view .panel.decide'); if (d) d.scrollIntoView({ block: 'center' }); }, 300);
  }
  function staffTip() {
    if (PAGE === 'app' || !window.JJJDEMO || document.getElementById('s98m') || document.getElementById('s98w')) return;
    try { if (navigator.webdriver && !localStorage.getItem('jjj_s98ff')) return; } catch (e) { return; } // 自動化測試預設不跳，要測的測試自己打開
    const d = window.JJJDEMO.day(); if (SS.get(KF) === d || !staffHome()) return;
    const g = G(); if (g && g.isOpen()) return;
    const [msg, p, go] = FF[PAGE][d], n = NX[d];
    SS.set(KF, d); css();
    const b = document.createElement('div'); b.id = 's98m'; b.className = 's98st'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', '快轉示範時間：林媽媽家' + window.JJJDEMO.label(d));
    b.innerHTML = `<div class="s98hd"><img src="${IMG}" alt=""><div><small>林媽媽家（示範${window.JJJDEMO.label(d)}）</small>${msg}</div></div><div class="s98bt"><button type="button" class="s98p" data-m="go">${p}</button><button type="button" class="s98g" data-m="x">知道了</button></div><button type="button" class="s98ff" data-m="ff"><span>示範時間</span><i>${n === '1' ? '回到第 1 天' : `切到下一個：${window.JJJDEMO.label(n)}｜${STEPN[n]}`} ›</i></button>`;
    document.body.appendChild(b);
    b.addEventListener('click', e => {
      const k = e.target.closest('[data-m]'); if (!k) return; e.stopPropagation(); close();
      if (k.dataset.m === 'go') staffGo(go); else if (k.dataset.m === 'ff') window.JJJDEMO.set(n);
    });
  }
  const STEPN = { 1: '評估', 7: '施工', 30: '關懷', 180: '報修' };
  if (PAGE !== 'app') setInterval(staffTip, 1500);
  window.JJJS98 = { welcome, milestones: MS, check, close, staffTip };
})();
