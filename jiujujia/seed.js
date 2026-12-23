// 揪居家｜S128 第一次開啟：示範資料庫交給背景執行緒建（seed-worker.js），建好再搬進來，畫面不會卡住
// 跑的是同一套 backend.js、store*.js，內容一樣。已經有資料庫、實用版、手機不支援、或背景建失敗，都照原本在頁面裡建
(function () {
  const KEY = 'jjj_web_db_v7', LS = window.localStorage; // 同 backend.js
  // 讓出一下：把一長串工作切成幾段，中間手機可以畫畫面、回應手指
  const rest = r => new Promise(k => setTimeout(k, 0, r));
  // 第一個畫面（開場畫面）先畫出來，再開始下載資料庫引擎；分頁在背景時不會畫，最多等 0.3 秒
  const painted = new Promise(k => { requestAnimationFrame(() => setTimeout(k, 0)); setTimeout(k, 300); });
  // split：接在 backend.js 後面，底層資料庫開好後讓出一下，再接著檢查 store*.js 的資料表
  const split = () => { const W = window.JJJWEB, s = W && W.start; if (!s || window.JJJ_LIVE) return; let first = 1; W.start = function () { const p = s.apply(W, arguments); if (!first) return p; first = 0; return p.then(rest); }; };
  window.JJJSEED = { run() { }, split };
  // 資料庫引擎最大（330 KB）又一定要用：開場畫面一出來就先下載，不排在字型和功能程式後面
  if (!window.JJJ_LIVE && !/[?&]mode=live/.test(location.search)) painted.then(() => [['script', 'sql-wasm.js'], ['fetch', 'sql-wasm.wasm']].forEach(([as, f]) => { const l = document.createElement('link'); l.rel = 'preload'; l.as = as; if (as === 'fetch') l.crossOrigin = 'anonymous'; l.href = 'vendor/sqljs-1.17.0/' + f + '?v=1.17.0'; document.head.appendChild(l); }));
  try { if (window.JJJ_LIVE || /[?&]mode=live/.test(location.search) || !window.Worker || LS.getItem(KEY)) return; } catch (e) { return; }
  let go; const ready = new Promise(r => { go = r; }), t = setTimeout(() => go(), 15000);
  const V = 'vendor/sqljs-1.17.0/sql-wasm.js?v=1.17.0';
  // backend.js 會呼叫 initSqlJs：先載真的那支，等背景把資料庫放好再往下做
  window.initSqlJs = cfg => painted.then(() => new Promise((yes, no) => {
    const s = document.createElement('script'); s.src = V; s.onload = yes; s.onerror = () => no(new Error('sql-wasm.js 載入失敗')); document.head.appendChild(s);
  })).then(() => Promise.all([window.initSqlJs(cfg), ready])).then(a => rest(a[0]));
  // 頁面的 store*.js 都列完之後叫一次：用頁面上同一份清單與版號
  window.JJJSEED.run = () => painted.then(() => {
    let w; const end = () => { clearTimeout(t); go(); if (w) w.terminate(); };
    try {
      const list = [...document.scripts].map(s => s.getAttribute('src') || '').filter(s => /^(g20|people|plans|backend|jiujiu-kb|demoline|store\d*)\.js/.test(s));
      const had = {}; for (let i = 0; i < LS.length; i++) had[LS.key(i)] = LS.getItem(LS.key(i));
      w = new Worker('seed-worker.js?v=20261223lz');
      w.onerror = e => { if (e.preventDefault) e.preventDefault(); end(); };
      w.onmessage = e => {
        const d = e.data;
        try { if (d && d[KEY] && !LS.getItem(KEY)) { for (const k in d) if (d[k] !== had[k]) LS.setItem(k, d[k]); for (const k in had) if (!(k in d)) LS.removeItem(k); } } catch (x) { }
        end();
      };
      w.postMessage({ list: ['vendor/sqljs-1.17.0/sql-wasm.js?v=1.17.0', ...list], had, now: Date.now(), tz: new Date().getTimezoneOffset() });
    } catch (e) { end(); }
  });
})();
