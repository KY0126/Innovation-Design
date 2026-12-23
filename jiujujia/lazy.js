// 揪居家｜S130 用到才載入（2026/12/23 使用者「直接幫我做到最後一步」；畫面不變，只改程式什麼時候下載）
// 做法：HTML 裡標 type="jjj/lazy" 的程式，開啟時不下載；首頁（後台：登入頁）顯示完，才在背景照原順序預載。
//   點進某一頁：lazy-map.js 有那一頁要哪幾支程式 → 先載那幾支，到齊才打開；還沒到顯示「載入中」。
//   點其他按鈕：等全部載完才把那一下補按回去，不會點了沒反應。連點只算最後一下。
//   下載失敗：顯示「網路不穩，請再點一次」，再點就重抓。
// 載入順序變了，結果要跟原本一樣，所以依「原本在 HTML 的位置」排回去：樣式、點擊處理、換頁後的補畫（JJJHOOKS）、V／LOAD 的覆寫。
// 不走這套（照原順序一次載完）：實用版、帶 # 或其他網址參數的連結（商品小卡、團購）、對照表沒載到。
// 新增程式或頁面：對照表沒寫到的，一律當作「要等它」，只會慢一點、不會壞；重新產生對照表見 tools/lazy-map.cjs。
(function () {
  const W = window, D = document, MAP = W.JJJLAZYMAP;
  const q = [...new URLSearchParams(location.search).keys()];
  const eager = !!W.JJJ_LIVE || !MAP || (MAP.page !== 'adm' && location.hash.length > 1) || q.some(k => !['v', 'demo', 'to'].includes(k));
  const FAIL = '網路不穩，請再點一次';
  const ITEMS = [], BY = {}, WAIT = [];
  let done = false, started = false, running = null, bg = false, parked = 0;

  // ---- 依原本位置排回去 ----
  const lazyNow = () => { const s = D.currentScript; return (s && s._it) || null; };
  const rankNow = () => { const s = D.currentScript; return !s ? 0 : s._it ? s._it.rank : started ? 0 : D.scripts.length; };
  const ET = EventTarget.prototype, add0 = ET.addEventListener, rm0 = ET.removeEventListener, REG = new Map();
  const HEAD = ['appendChild', 'append', 'insertAdjacentHTML'];
  const cap = o => o === true || !!(o && o.capture);
  function track() {
    ET.addEventListener = function (t, f, o) {
      // 晚載的程式等「網頁載入完成」才做的事：直接補做，全部到齊再做一次（原本就是全部到齊時做）
      if (f && (t === 'load' || t === 'DOMContentLoaded') && (this === W || this === D) && lazyNow() && D.readyState !== 'loading') { const g = () => f.call(this, new Event(t)); setTimeout(g, 0); add0.call(W, 'jjjlazy', g, { once: true }); return; }
      const r = rankNow();
      if (r && f && !(o && o.once)) { let m = REG.get(this); if (!m) REG.set(this, m = {}); (m[t] = m[t] || []).push({ r, f, o }); }
      return add0.call(this, t, f, o);
    };
    ET.removeEventListener = function (t, f, o) {
      const m = REG.get(this), L = m && m[t];
      if (L) { const i = L.findIndex(x => x.f === f && cap(x.o) === cap(o)); if (i >= 0) L.splice(i, 1); }
      return rm0.call(this, t, f, o);
    };
    for (const H of [W.JJJHOOKS = W.JJJHOOKS || [], W.JJJPRE = W.JJJPRE || []]) H.push = function (f) { const r = rankNow(); f._rk = r; let i = this.length; if (r) while (i > 0 && this[i - 1]._rk > r) i--; this.splice(i, 0, f); return this.length; };
    const hd = D.head;
    HEAD.forEach(k => { const o = hd[k]; hd[k] = function () {
      const v = o.apply(this, arguments), r = rankNow(), n = hd.lastElementChild;
      if (r && n && /^(STYLE|LINK)$/.test(n.tagName) && n._rk == null) { n._rk = r; const it = lazyNow(); if (it) { const b = it.el.parentNode === hd ? it.el : [...hd.children].find(x => x._rk > r); // 標記在 head 裡：放回標記的位置
        if (b) hd.insertBefore(n, b); } }
      return v; }; });
  }
  function untrack() { ET.addEventListener = add0; ET.removeEventListener = rm0; REG.clear(); delete W.JJJHOOKS.push; delete W.JJJPRE.push; HEAD.forEach(k => { delete D.head[k]; }); }
  function reorder(it) {
    REG.forEach((m, el) => { for (const t in m) {
      const L = m[t]; if (!L.some(x => x.r === it.rank)) continue;
      L.sort((a, b) => a.r - b.r);
      L.filter(x => x.r > it.rank).forEach(x => { rm0.call(el, t, x.f, x.o); add0.call(el, t, x.f, x.o); });
    } });
  }
  // 原本排在前面、現在比較晚載的程式：不要蓋掉後面那支已經換好的畫面（對照表 keep）
  const box = k => { const J = W.JJJ; return k === 'V' ? J.V : k === 'LOAD' ? J.LOAD : J; };
  function guard(it) {
    const old = ((MAP.keep || {})[it.name] || []).map(p => { const [b, k] = p.split('.'); return [b, k, box(b)[k]]; });
    return () => old.forEach(([b, k, v]) => { if (v) box(b)[k] = v; });
  }

  // ---- 下載與執行：一次執行一支；有人在等的先做 ----
  function pre(it, hi) {
    if (it.pre || it.bad) return; it.pre = 1; // 抓失敗過的不再用預載（瀏覽器會沿用失敗的那一次）
    const l = D.createElement('link'); l.rel = 'preload'; l.as = 'script'; l.href = it.src; if (!hi) l.fetchPriority = 'low';
    l.onload = l.onerror = () => l.remove(); D.body.appendChild(l);
  }
  const idle = f => W.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 30);
  function pump() {
    if (running) return;
    const L = ITEMS.filter(i => !i.ok), want = L.find(i => i.want), it = want || (bg && Date.now() >= parked ? L[0] : null);
    if (!it) return;
    running = it; if (bg) L.slice(0, 8).forEach(i => pre(i, i.want));
    const go = () => {
      const s = D.createElement('script'), keep = guard(it); s._it = it; s.src = it.src;
      s.onload = () => { keep(); reorder(it); it.ok = 1; const on = MAP.on && MAP.on[it.name]; if (on) on(); running = null; s.remove(); check(); pump(); };
      s.onerror = () => { // 沒抓到：先立刻重抓一次；還是不行，等的人都收到「網路不穩」，5 秒後背景再試
        s.remove(); if (!it.re) { it.re = 1; return go(); } it.re = 0; ITEMS.forEach(i => { if (!i.ok) { i.bad = 1; i.pre = 0; i.want = 0; } }); running = null; parked = Date.now() + 5000; setTimeout(pump, 5100);
        WAIT.splice(0).forEach(w => w.no(new Error(FAIL))); };
      D.body.appendChild(s);
    };
    want ? go() : idle(go);
  }
  function check() {
    WAIT.slice().forEach(w => { if (w.L.every(i => i.ok)) { WAIT.splice(WAIT.indexOf(w), 1); w.yes(); } });
    if (!done && ITEMS.every(i => i.ok)) { done = true; untrack(); W.dispatchEvent(new Event('jjjlazy')); }
  }
  function load(L) {
    L = L.filter(i => !i.ok); if (done || !L.length) return Promise.resolve();
    L.forEach(i => { i.want = 1; pre(i, true); });
    return new Promise((yes, no) => {
      const w = { L, yes, no }; WAIT.push(w); pump();
      setTimeout(() => { const k = WAIT.indexOf(w); if (k >= 0) { WAIT.splice(k, 1); no(new Error(FAIL)); } }, 20000); // 網路卡住也要有回應
    });
  }

  // ---- 每頁要哪幾支 ----
  function need(v) {
    if (done) return [];
    const n = MAP.need[v]; if (!n) return ITEMS.filter(i => !i.ok);
    const S = new Set(), put = k => { const i = BY[k]; if (i && !S.has(i)) { S.add(i); (MAP.dep[k] || []).forEach(put); } };
    n.forEach(k => put(MAP.js[k]));
    return ITEMS.filter(i => !i.ok && (S.has(i) || !i.known));
  }
  const ok = v => done || (started ? !need(v).length : !!MAP.need[v] && !MAP.need[v].length); // HTML 還沒讀完：對照表寫「不用等」的頁才先畫

  // ---- 載入中 ----
  let box1 = null, boxT = 0;
  function busy(on) {
    clearTimeout(boxT); boxT = 0; if (!on) { if (box1) box1.remove(); box1 = null; return; }
    if (box1) return;
    boxT = setTimeout(() => {
      box1 = D.createElement('div'); box1.id = 'jjjLz'; box1.setAttribute('role', 'status');
      box1.style.cssText = 'position:' + (D.getElementById('app') ? 'absolute' : 'fixed') + ';inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.35)';
      box1.innerHTML = '<span style="background:rgba(43,43,41,.88);color:#fff;border-radius:18px;padding:9px 18px;font-size:15px">載入中</span>';
      (D.getElementById('app') || D.body).appendChild(box1);
    }, 150);
  }
  function say(t) { const e = D.getElementById('toast'); if (!e) return; if (W.JJJ && W.JJJ.toast) W.JJJ.toast(t); else { e.textContent = t; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 2400); } }
  let turn = 0;
  // 等程式到齊再做 f；等的時候又點了別的，只做最後一下
  function then(L, f, bad) {
    const me = ++turn; busy(true);
    return load(L).then(() => { if (me !== turn) return; busy(false); f(); }, e => { if (me !== turn) return; busy(false); say(FAIL); if (bad) bad(e); });
  }

  // ---- 點擊 ----
  let replay = false;
  const top = () => { if (MAP.page === 'adm') { const g = D.getElementById('gate'); return !g || g.hidden ? 'adm' : 'gate'; } const A = W.JJJAPP; return A && A.S.stack[A.S.stack.length - 1]; };
  const TEXT = 'textarea,select,input:not([type]),input[type=text],input[type=tel],input[type=email],input[type=password],input[type=number],input[type=search],input[type=date]';
  const GO = { 'data-go': v => v, 'data-snav': v => v, 'data-nav': v => ({ home: 'home', m1: 'm1', cart: 'shop' }[v] || null) }; // 換頁鈕：要去哪一頁
  function wants(e) { // 這一下要等哪些程式；空的＝不用等；null＝按到空白處
    const t = e.target; if (!t || !t.closest || t.closest('#jjjSp,#webDemo,#ends') || t.closest(TEXT)) return null;
    const at = []; let hot = false, go = null;
    for (let n = t; n && n !== D.body && n.id !== 'view' && n.id !== 'app'; n = n.parentElement) {
      if (/^(BUTTON|A|LABEL|INPUT|SUMMARY)$/.test(n.tagName) || n.hasAttribute('role') || n.hasAttribute('tabindex')) hot = true;
      for (const a of n.attributes) if (a.name.startsWith('data-')) { hot = true; if (!go && GO[a.name]) go = GO[a.name](a.value); at.push(a.name + (a.name === 'data-a' ? '=' + a.value : '')); }
    }
    if (!hot) return null;
    const v = top(); if (MAP.auth.includes(v)) return need(v);
    if (at.length && at.every(a => MAP.safe.includes(a) || GO[a])) return go ? need(go) : [];
    return ITEMS.filter(i => !i.ok);
  }
  const sig = n => n.tagName + [...n.attributes].filter(a => a.name !== 'style').map(a => a.name + '=' + a.value).join('|');
  function gate(e) {
    if (done || replay) return;
    if (e.target.closest && e.target.closest('#jjjLz')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const L = wants(e); if (!L) return; if (!L.length) { turn++; busy(false); return; } // 改去不用等的地方：前一下不補按了
    e.preventDefault(); e.stopImmediatePropagation();
    const t = e.target, k = sig(t), at = top(), nth = [...D.querySelectorAll(t.tagName)].filter(n => sig(n) === k).indexOf(t);
    then(L, () => { // 補按：畫面中途重畫過就找同一顆
      const n = t.isConnected ? t : top() === at ? [...D.querySelectorAll(t.tagName)].filter(x => sig(x) === k)[nth] : null;
      if (n) { replay = true; try { n.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: W, detail: e.detail, clientX: e.clientX, clientY: e.clientY })); } finally { replay = false; } }
    });
  }

  // 打字、選單、送出：後面才到的程式也要收到。change／submit 先攔下、到齊再補發；input 不攔，到齊再補發一次
  const LATE = new Set();
  function later(e) {
    if (done || replay || MAP.auth.includes(top())) return; const t = e.target, y = e.type; if (!t || !t.closest || !t.closest('#app')) return;
    if (y === 'input') { if (!LATE.has(t)) { LATE.add(t); add0.call(W, 'jjjlazy', () => { if (t.isConnected) t.dispatchEvent(new Event('input', { bubbles: true })); }, { once: true }); } return; }
    e.preventDefault(); e.stopImmediatePropagation();
    then(ITEMS.filter(i => !i.ok), () => { if (!t.isConnected) return; replay = true; try { if (y === 'submit' && t.requestSubmit) t.requestSubmit(); else t.dispatchEvent(new Event(y, { bubbles: true, cancelable: true })); } finally { replay = false; } });
  }

  // 換頁前的檢查（app.html 的 go、render 用）：程式到齊回 true；沒到就先載，到齊再做 f
  function page(v, f) {
    if (ok(v)) return true;
    if (!started) { add0.call(W, 'jjjlazy0', f, { once: true }); return false; }
    const V = D.getElementById('view');
    if (V && !V.firstElementChild) V.innerHTML = '<div class="ld">載入中…</div>';
    then(need(v), f, () => { if (V && V.querySelector('.ld')) { V.innerHTML = '<button type="button" class="ld" style="border:0;background:none;width:100%">' + FAIL + '</button>'; V.firstElementChild.onclick = e => { e.stopPropagation(); f(); }; } });
    return false;
  }

  if (eager) { // 照原順序一次載完：每一段標記後面叫一次 here()，把前面還沒寫的補成一般程式
    W.JJJLAZY = { eager, page: () => true, wait: () => Promise.resolve(), all: () => Promise.resolve(), here: () => D.querySelectorAll('script[type="jjj/lazy"]:not([data-w])').forEach(s => { s.dataset.w = 1; if (!(W.JJJ_LIVE && s.dataset.only)) D.write('<script src="' + s.getAttribute('src') + '"><\/script>'); }), start() { this.done = true; W.dispatchEvent(new Event('jjjlazy')); } };
    return;
  }
  track();
  add0.call(W, 'click', gate, true);
  ['input', 'change', 'submit'].forEach(t => add0.call(W, t, later, true));
  add0.call(W, 'online', () => { parked = 0; pump(); });
  W.JJJLAZY = {
    eager, page, ok, here() { },
    all: () => started ? load(ITEMS) : new Promise((y, n) => add0.call(W, 'jjjlazy0', () => load(ITEMS).then(y, n), { once: true })),
    wait() { if (done) return Promise.resolve(); busy(true); return this.all().finally(() => busy(false)); },
    get done() { return done; }, get left() { return ITEMS.filter(i => !i.ok).map(i => i.name); },
    // HTML 最後叫一次：記下每支的位置；首頁顯示完、手機有空再開始背景預載
    start() {
      [...D.scripts].forEach((s, i) => { if (s.type !== 'jjj/lazy') return; const src = s.getAttribute('src'), name = src.split('?')[0]; const it = { name, src, el: s, rank: i + 1, known: !MAP.js || MAP.js.includes(name) }; ITEMS.push(it); BY[name] = it; });
      started = true; W.dispatchEvent(new Event('jjjlazy0')); check();
    },
    preload() { bg = true; pump(); }
  };
})();
