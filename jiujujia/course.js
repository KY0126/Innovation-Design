// 揪居家｜門市店員端「我的角色卡」：課程列表、闖關、影片考點、總複習、第 5 堂小遊戲（#265）
// 全部是示範資料，進度只存在這台電腦的 localStorage（jjj_crs），不上傳。
(function () {
  'use strict';
  const D = window.JJJCOURSE;
  if (!D) return;
  const KEY = 'jjj_crs';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NAMES = { bro: '哥哥', sis: '妹妹', grandma: '林媽媽', chen: '陳小姐', li: '李小姐', wang: '王小明', tech: '師傅' };
  const LET = ['A', 'B', 'C', 'D'];
  const CIRC = ['①', '②', '③'];
  const TEAM_PCT = 85;
  const PASS_AT = 4, MAX_ATT = 5, GAME_SEC = 60;
  const COURSES = D.courses;

  // ---------- 進度（示範用，localStorage） ----------
  const today = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0'); };
  function defState() {
    const c = {};
    const cert = { 1: '12/01', 2: '12/01', 3: '12/02', 4: '12/02', 5: '12/03' };
    COURSES.forEach(k => {
      if (!k.open) return;
      const L = k.levels.length;
      if (cert[k.n]) c[k.n] = { l: new Array(L).fill(cert[k.n]), r: cert[k.n], att: 1 };
      else if (k.n === 6) c[k.n] = { l: ['12/07'].concat(new Array(L - 1).fill(null)), r: null, att: 0 };
      else c[k.n] = { l: new Array(L).fill(null), r: null, att: 0 };
    });
    return { c };
  }
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && v.c && COURSES.every(k => !k.open || (v.c[k.n] && Array.isArray(v.c[k.n].l)))) return v;
    } catch (e) { /* 讀不到就用預設 */ }
    return defState();
  }
  let ST = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { /* 忽略 */ } }
  const course = n => COURSES.find(k => k.n === n);
  const prog = n => ST.c[n] || { l: [], r: null, att: 0 };
  const passedCount = n => prog(n).l.filter(Boolean).length;
  function status(k) {
    if (!k.open) return 'soon';
    const p = prog(k.n);
    if (p.r) return 'cert';
    if (p.l.every(Boolean)) return 'test';
    return p.l.some(Boolean) ? 'active' : 'new';
  }
  const totalMin = k => (k.levels || []).reduce((s, l) => s + l.min, 0);
  const nextLevel = k => { const i = prog(k.n).l.findIndex(x => !x); return i < 0 ? -1 : i; };
  const sec = s => { const m = String(s).split(':'); return (+m[0]) * 60 + (+m[1] || 0); };
  const mmss = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');

  // ---------- 畫面狀態（不存檔） ----------
  const S = { v: 'list', tab: 'all', n: 0, l: 0, host: null, p: null, rv: null, g: null };
  let timer = 0, gTimer = 0;

  function css() {
    if (document.getElementById('crsCss')) return;
    const s = document.createElement('style'); s.id = 'crsCss';
    s.textContent = `
.crs button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0}
.crs .intro{font-size:15px;line-height:1.7;margin:0 0 14px}.crs .intro b{font-weight:700}
.crs .tb{display:flex;gap:6px;border-bottom:1px solid var(--line);margin:0 0 14px}
.crs .tb button{padding:8px 14px;font-size:15px;color:var(--muted);border-bottom:3px solid transparent;margin-bottom:-1px;min-height:44px;display:inline-flex;align-items:center;gap:6px}
.crs .tb button[aria-selected="true"]{color:var(--brand);font-weight:700;border-color:var(--brand)}
.crs .tb .ct{font-size:12px;background:var(--head);border-radius:9px;padding:0 7px;color:var(--muted);font-weight:500}
.crs .tb button[aria-selected="true"] .ct{background:var(--brand-soft);color:var(--brand)}
.crs .gh{display:flex;justify-content:space-between;font-size:14px;font-weight:700;margin:16px 0 8px}.crs .gh span{font-weight:400;color:var(--muted)}
.crs .emp{color:var(--muted);font-size:14px;margin:0 0 4px}
.crs .cc{position:relative;display:flex;gap:14px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:10px;background:var(--card);width:100%;text-align:left}
.crs .cc img.th{width:112px;height:70px;border-radius:8px;object-fit:cover;flex:none}
.crs .cc .bd{flex:1;min-width:0}.crs .cc .no{font-size:12px;font-weight:700;color:var(--muted)}.crs .cc .no.r{color:var(--brand)}
.crs .cc .tt{font-size:16px;font-weight:700;margin:2px 0}.crs .cc .mt{font-size:13px;color:var(--muted)}
.crs .cc .rt{width:170px;flex:none;text-align:right;font-size:13px;display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.crs .bar{width:100%;height:8px;border-radius:4px;background:var(--head);border:1px solid var(--line);overflow:hidden;box-sizing:border-box}.crs .bar i{display:block;height:100%;background:var(--brand)}
.crs .lk{color:var(--brand);font-weight:700;font-size:14px}.crs .lk.g{color:var(--muted);font-weight:500}
.crs .btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 18px;border-radius:8px;font-size:15px;font-weight:700;background:var(--brand);color:#fff!important}
.crs .btn.o{background:#fff;color:#1F1F23!important;border:2px solid #1F1F23}
.crs .cc.dim{background:var(--head)}.crs .cc.dim .tt,.crs .cc.dim .mt,.crs .cc.dim .no{color:var(--muted)}.crs .cc.dim img.th{filter:grayscale(.6) brightness(1.04)}.crs .cc.soon{cursor:default}
.crs .cc .pill{background:transparent;color:var(--muted);border:1px solid var(--muted);border-radius:8px;padding:6px 14px;font-size:13px;font-weight:700;white-space:nowrap}
.crs .dm{display:inline-block;font-size:12px;font-weight:500;color:var(--muted);border:1px solid var(--line);border-radius:4px;padding:0 6px;margin-left:6px;white-space:nowrap}
.crs .phs{display:inline-block;font-size:12px;color:var(--muted);border:1px solid var(--line);border-radius:4px;padding:0 6px}
.crs .cc.cl{cursor:pointer}
.crs .bc{font-size:14px;color:var(--muted);margin:0 0 10px}.crs .bc a,.crs .bc button{color:var(--muted);text-decoration:underline}
.crs .lay{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;align-items:start}
@media (max-width:1000px){.crs .lay{grid-template-columns:1fr}}
.crs .card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:12px}
.crs .card h3{margin:0 0 6px;font-size:16px}.crs .card p{margin:0;font-size:14px;line-height:1.7;color:var(--ink)}
.crs .hd{display:flex;gap:16px;align-items:center}.crs .hd img{width:120px;height:78px;border-radius:8px;object-fit:cover;flex:none}
.crs .hd .tt{font-size:19px;font-weight:700;margin:2px 0}.crs .hd .mt{font-size:13px;color:var(--muted)}.crs .hd .pg{width:190px;flex:none;font-size:13px;text-align:right}
.crs .lv{display:flex;align-items:center;gap:14px;border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:10px;background:var(--card)}
.crs .lv.cur{background:var(--brand-soft);border-color:var(--brand)}
.crs .dot{width:28px;height:28px;box-sizing:border-box;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;flex:none;background:var(--card);border:2px solid #D5D2D6;color:#B5B1B8}
.crs .dot.pass{background:var(--brand);border-color:var(--brand);color:#fff}.crs .dot.cur{background:var(--card);border-color:var(--brand);color:var(--brand);box-shadow:0 0 0 4px #FDE7EC}
.crs .lv .bd{flex:1;min-width:0}.crs .lv .no{font-size:12px;font-weight:700;color:var(--muted)}.crs .lv .tt{font-size:16px;font-weight:700}.crs .lv .mt{font-size:13px;color:var(--muted)}
.crs .lv.pass .tt{color:var(--ink);font-weight:500}.crs .lv.cur .tt{color:#000;font-weight:800}:root[data-theme="dark"] .crs .lv.cur .tt{color:#fff}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .crs .lv.cur .tt{color:#fff}}.crs .lv.lock .tt{color:#B5B1B8}.crs .lv .rt{font-size:13px;color:var(--muted);text-align:right}
.crs .gbar{height:10px;border-radius:5px;background:var(--line);overflow:hidden}.crs .gbar i{display:block;height:100%;background:#1C6B3A}
/* 播放區 */
.crs .ptop{display:flex;justify-content:space-between;font-size:14px;color:var(--muted);margin:0 0 8px}
.crs .pl{position:relative;aspect-ratio:16/9;border-radius:14px;overflow:hidden;background:#333 center/cover no-repeat;min-height:300px}
.crs .pl .av{position:absolute;top:13%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;width:max-content;max-width:46%}
.crs .pl .av img{width:170px;height:170px;max-width:30vw;max-height:30vw;border-radius:50%;box-shadow:0 2px 10px rgba(0,0,0,.25)}
.crs .pl .bub{background:#fff;color:#1F1F23;border-radius:14px;padding:10px 18px;font-size:20px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.2);text-align:center}
.crs .pl .nm{background:#1F1F23;color:#fff;border-radius:8px;padding:4px 14px;font-size:16px}
.crs .pc{position:absolute;left:0;right:0;bottom:0;height:60px;background:rgba(30,30,35,.72);display:flex;align-items:center;gap:14px;padding:0 18px;color:#fff;font-size:15px}
.crs .pc .pp{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:16px}
.crs .pc .tr{position:relative;flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.3)}
.crs .pc .tr i.f{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:var(--brand)}
.crs .pc .tr i.k{position:absolute;top:-5px;width:6px;height:18px;margin-left:-3px;border-radius:2px;background:#FFD166}
.crs .pnote{position:absolute;right:14px;top:12px;background:rgba(30,30,35,.72);color:#fff;font-size:14px;border-radius:12px;padding:4px 12px}
.crs .ov{position:absolute;inset:0;background:rgba(242,241,244,.84);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:14px 26px;color:#1F1F23}
.crs .ov>.in{margin:auto 0;width:100%;display:flex;flex-direction:column;align-items:center}
.crs .chip{background:var(--brand);color:#fff;border-radius:8px;padding:6px 20px;font-size:17px;font-weight:700;margin-bottom:12px}
.crs .qq{font-size:24px;font-weight:700;line-height:1.45;text-align:center;margin:0 0 14px;color:#1F1F23}
.crs .og{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%}
.crs .op{display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #CFCED3;border-radius:14px;padding:12px 16px;font-size:19px;line-height:1.4;text-align:left;min-height:64px;position:relative;color:#1F1F23}
.crs .op .bg{width:32px;height:32px;border-radius:50%;background:#1F1F23;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;flex:none}
.crs .op .tx{flex:1}.crs .op .tg{font-size:16px;font-weight:700;flex:none}
.crs .og.sm .op{font-size:17px;min-height:0;padding:9px 14px}
.crs .op.ok{background:#E8F5EC;border:3px solid #1C6B3A}.crs .op.ok .bg{background:#1C6B3A}.crs .op.ok .tg{color:#14532D}
.crs .op.no{background:#FDECEA;border:3px solid #B3261E}.crs .op.no .bg{background:#B3261E}.crs .op.no .tg{color:#8C1D18}
.crs .op.gr{background:#ECEBEE;border-color:#ECEBEE;color:#4A484E}
.crs .op.sel{border:3px solid #1F1F23;background:#F5F5F7}
.crs .ex{width:100%;background:#fff;border-radius:12px;border-left:6px solid var(--brand);padding:10px 18px;margin:12px 0 0;font-size:16px;line-height:1.6;text-align:left;box-sizing:border-box}
.crs .ex b{font-weight:700}.crs .ex .h{font-size:17px;display:block;margin-bottom:2px}
.crs .ft{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;margin-top:12px;font-size:16px;flex-wrap:wrap}
.crs .ft .bs{display:flex;gap:10px}
.crs .hint{border:2px solid #1F1F23;border-radius:8px;background:#fff!important;min-height:44px;padding:0 18px;font-size:16px;font-weight:700;color:#1F1F23}.crs .hint:disabled{opacity:.5;cursor:not-allowed}
.crs .pnt{margin-top:10px;font-size:14px;color:var(--muted)}
.crs .pt{margin-top:12px}
.crs .done{background:#fff;border-radius:16px;padding:22px 34px;text-align:center;max-width:520px}.crs .done h2{margin:0 0 8px;font-size:26px}.crs .done p{margin:0 0 14px;font-size:18px}
/* 總複習 */
.crs .rv{max-width:860px;margin:0 auto}.crs .rv .og{margin:14px 0}
.crs .rv .qq{text-align:left;font-size:22px}
.crs .rv .ptop{font-size:16px}
.crs .rv .res{font-size:30px;font-weight:800;margin:6px 0}
/* 遊戲 */
.crs .gm{position:relative;width:min(100%,560px);margin:8px auto 0;aspect-ratio:1/1}
.crs .gm img{width:100%;height:100%;display:block;border-radius:8px}
.crs .gm .hs{position:absolute;border-radius:12px;background:transparent}
.crs .gm .hl{position:absolute;border:3px solid var(--brand);background:rgba(250,224,232,.7);border-radius:12px;pointer-events:none}
.crs .gm .lb{position:absolute;background:var(--brand);color:#fff;border-radius:14px;padding:2px 10px;font-size:14px;font-weight:700;white-space:nowrap;pointer-events:none;transform:translate(-50%,-50%)}
.crs .gm .toast{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:#1F1F23;color:#fff;border-radius:8px;padding:8px 14px;font-size:15px;max-width:90%;text-align:center}
.crs .tm{font-size:34px;font-weight:800;color:var(--brand);letter-spacing:1px}
.crs .gl{display:flex;align-items:center;gap:10px;margin:8px 0;font-size:15px}
.crs .gl .dot{width:28px;height:28px;font-size:14px}.crs .gl.off{color:var(--muted)}
.crs .fast{display:inline-block;background:#FFF1D6;color:#7A4B00;border-radius:12px;padding:2px 10px;font-size:13px;font-weight:700;margin-left:8px}
@media (prefers-reduced-motion:no-preference){.crs .gm .hl{animation:crsin .25s ease-out}@keyframes crsin{from{opacity:0}to{opacity:1}}}
`;
    document.head.appendChild(s);
  }

  // ---------- 列表 ----------
  function card(k) {
    const st = status(k), p = prog(k.n);
    const L = k.levels ? k.levels.length : 0;
    const meta = [k.d, totalMin(k) ? totalMin(k) + ' 分鐘' : '', L ? L + ' 節' : ''].filter(Boolean).join('｜') + (st === 'cert' ? '｜已認證｜' + p.r : '');
    const img = `<img class="th" src="home/svc/${esc(k.img)}.jpg" alt="">`;
    const hot = st === 'active' || st === 'new';
    const left = `${img}<div class="bd"><div class="no${hot ? ' r' : ''}">第 ${k.n} 堂</div><div class="tt">${esc(k.t)}</div><div class="mt">${esc(meta)}</div></div>`;
    if (st === 'soon') return `<div class="cc dim soon" data-crs-card="soon">${left}<div class="rt">${k.ph ? `<span class="phs">${esc(k.ph)}</span>` : ''}<span class="pill">課程擴展中，敬請期待</span></div></div>`;
    if (st === 'cert') return `<button class="cc dim cl" data-crs="open" data-n="${k.n}" aria-label="重看第 ${k.n} 堂">${left}<div class="rt"><span class="lk g">重看 ›</span></div></button>`;
    if (st === 'test') return `<div class="cc">${left}<div class="rt"><span>影片都看完了</span><button class="btn" data-crs="rv" data-n="${k.n}">開始總複習</button></div></div>`;
    const pct = Math.round(passedCount(k.n) / (L + 1) * 100);
    const nl = nextLevel(k);
    const rt = st === 'active'
      ? `<span>上到第 ${nl + 1} 節</span><div class="bar"><i style="width:${pct}%"></i></div><button class="lk" data-crs="open" data-n="${k.n}">繼續上課 ›</button>`
      : `<span>還沒開始</span><div class="bar"><i style="width:0"></i></div><button class="lk" data-crs="open" data-n="${k.n}">開始上課 ›</button>`;
    return `<div class="cc">${left}<div class="rt">${rt}</div></div>`;
  }
  function listView() {
    const all = COURSES;
    const by = s => all.filter(k => status(k) === s);
    const done = by('cert').length;
    const cnt = { all: all.length, todo: by('active').length + by('new').length, test: by('test').length, cert: done };
    const T = [['all', '全部'], ['todo', '未完成'], ['test', '待測驗'], ['cert', '已認證']];
    const tabs = `<div class="tb" role="tablist">${T.map(([k, n]) => `<button role="tab" data-crs="tab" data-t="${k}" aria-selected="${S.tab === k}">${n}<span class="ct">${cnt[k]}</span></button>`).join('')}</div>`;
    const G = (title, arr, empty) => `<div class="gh">${title}<span>${arr.length} 堂</span></div>${arr.length ? arr.map(card).join('') : `<p class="emp">${empty}</p>`}`;
    let body;
    if (S.tab === 'all') {
      body = G('上課中', by('active'), '目前沒有上課中的課。') + G('待測驗', by('test'), '影片都看完的課會出現在這裡。') + G('還沒開始', by('new'), '所有課都開始了。') + G('已認證', by('cert'), '通過總複習的課會出現在這裡。') + G('擴展中', by('soon'), '');
    } else {
      const arr = S.tab === 'todo' ? by('active').concat(by('new')) : S.tab === 'test' ? by('test') : by('cert');
      body = arr.length ? arr.map(card).join('') : `<p class="emp">${S.tab === 'test' ? '影片都看完的課會出現在這裡。' : '這裡目前沒有課。'}</p>`;
    }
    const intro = `<p class="intro"><b>${esc(D.cert)}</b>：${esc(D.intro)}已完成 ${done}／${all.length} 堂<span class="dm">示範資料</span>。主打技：夜間動線照明、長輩聽得懂的說明、AR 量測走道與門檻。</p>`;
    return `<div class="panel crs"><div class="ph">我的角色卡 <small>主打技、認證與課程</small></div><div class="pb">${intro}${tabs}${body}</div></div>`;
  }

  // ---------- 闖關頁 ----------
  function levelsView() {
    const k = course(S.n), p = prog(k.n), L = k.levels.length, y = L + 1;
    const pc = passedCount(k.n) + (p.r ? 1 : 0);
    const nl = nextLevel(k);
    const rows = k.levels.map((l, i) => {
      const pass = p.l[i], cur = i === nl, mins = l.game ? '小遊戲' : (l.qs.length + ' 題');
      const cls = pass ? 'pass' : cur ? 'cur' : 'lock';
      const rt = pass ? `${esc(pass)} 過關｜<button class="lk g" data-crs="lvl" data-l="${i}" style="font-size:13px">重看 ›</button>` : cur ? `<button class="btn" data-crs="lvl" data-l="${i}">開始這一關</button>` : '過了前一關才能開始';
      return `<div class="lv ${cur ? 'cur' : pass ? 'pass' : 'lock'}"><span class="dot ${cls}">${i + 1}</span><div class="bd"><div class="no">第 ${i + 1} 關</div><div class="tt">${esc(l.t)}</div><div class="mt">${l.min} 分鐘｜${mins}</div></div><div class="rt">${rt}</div></div>`;
    }).join('');
    const allDone = p.l.every(Boolean);
    const rev = `<div class="lv ${allDone && !p.r ? 'cur' : p.r ? 'pass' : 'lock'}"><span class="dot ${p.r ? 'pass' : allDone ? 'cur' : ''}">${y}</span><div class="bd"><div class="no">第 ${y} 關</div><div class="tt">總複習</div><div class="mt">5 題｜答對 ${PASS_AT} 題以上才算認證</div></div><div class="rt">${p.r ? esc(p.r) + ' 認證｜<button class="lk g" data-crs="rv" data-n="' + k.n + '" style="font-size:13px">再測一次 ›</button>' : allDone ? `<button class="btn" data-crs="rv" data-n="${k.n}">開始總複習</button>` : '過了前一關才能開始'}</div></div>`;
    const head = `<div class="card hd"><img src="home/svc/${esc(k.img)}.jpg" alt=""><div style="flex:1;min-width:0"><div class="no" style="font-size:12px;font-weight:700;color:var(--brand)">第 ${k.n} 堂</div><div class="tt">${esc(k.t)}</div><div class="mt">一天一關、每關 3～5 分鐘；${y} 關都過就算認證</div></div><div class="pg">已過 ${pc}／${y} 關<div class="bar" style="margin-top:6px"><i style="width:${Math.round(pc / y * 100)}%"></i></div></div></div>`;
    const side = `<div><div class="card"><h3>今天的一關</h3><p>上班打卡後做一關就好，約 5 分鐘。</p></div><div class="card"><h3>闖關規則</h3><p>影片中的題目是練習，答錯可以重看，不扣機會。總複習最多 ${MAX_ATT} 次，答對 ${PASS_AT} 題以上通過；${MAX_ATT} 次都沒過，請門市主管陪同再考。</p></div><div class="card"><h3>民族店本月進度</h3><div class="gbar" role="img" aria-label="團隊完成 ${TEAM_PCT}%"><i style="width:${TEAM_PCT}%"></i></div><p style="margin-top:8px">團隊完成 ${TEAM_PCT}%<span class="dm">示範資料</span>（不排個人名次）</p></div></div>`;
    return `<div class="crs"><div class="bc"><button data-crs="home">我的角色卡</button>／第 ${k.n} 堂</div><div class="lay"><div>${head}${rows}${rev}</div>${side}</div></div>`;
  }

  // ---------- 影片關卡 ----------
  const nameOf = key => NAMES[key] || '店員';
  function total(l) { const mx = Math.max(0, ...l.qs.map(q => sec(q.at))); return Math.max(l.min * 60, mx + 20); }
  function startLevel(i) {
    const k = course(S.n), l = k.levels[i];
    S.l = i;
    if (l.game) { startGame(); S.v = 'game'; return; }
    S.p = { t: 0, playing: true, qi: -1, picked: null, removed: [], hintUsed: false, answered: [], finished: false };
    S.v = 'lvl';
  }
  function frameHtml(l) {
    const w = l.frame.who, pos = w.length === 1 ? [50] : [24, 76];
    return `<div class="pl" id="crsPl" style="background-image:url(home/${esc(l.frame.bg)})">${w.map(([key, say], i) => `<div class="av" style="left:${pos[i]}%"><div class="bub">${esc(say)}</div><img src="home/av/${esc(key)}.png" alt=""><div class="nm">${esc(nameOf(key))}</div></div>`).join('')}`;
  }
  function optsHtml(q, P, big) {
    const picked = P.picked, right = q.a;
    const ord = q.o.map((t, i) => i).filter(i => !P.removed.includes(i));
    return `<div class="og${picked != null && picked !== right ? ' sm' : ''}">${ord.map(i => {
      let cls = '', tag = '', dis = '';
      if (picked != null) {
        dis = ' disabled';
        if (i === right) { cls = ' ok'; tag = picked === right ? '答對了' : '正確答案'; }
        else if (i === picked) { cls = ' no'; tag = '你選的'; }
        else cls = ' gr';
      }
      return `<button class="op${cls}" data-crs="pick" data-i="${i}"${dis}><span class="bg">${LET[i]}</span><span class="tx">${esc(q.o[i])}</span>${tag ? `<span class="tg">${tag}</span>` : ''}</button>`;
    }).join('')}</div>`;
  }
  function explain(q, picked) {
    const L = LET[picked];
    return `<div class="ex"><b class="h">詳解</b><div><b>為什麼 ${LET[q.a]} 比較好：</b>${esc(q.why)}</div><div><b>${L} 哪裡不好：</b>${esc(q.bad[picked] || '')}</div><div><b>門市可以這樣說：</b>${esc(q.say)}</div></div>`;
  }
  function overlayHtml(k, l) {
    const P = S.p, nq = l.qs.length;
    if (P.finished) {
      const nextTxt = S.l + 1 < k.levels.length ? '下一關 ›' : '前往總複習 ›';
      return `<div class="ov"><div class="in"><div class="done"><h2>這一關完成</h2><p>${esc(l.t)}，已記進你的進度。</p><div class="bs" style="display:flex;gap:10px;justify-content:center"><button class="btn o" data-crs="back">回到課程</button><button class="btn" data-crs="next">${nextTxt}</button></div></div></div></div>`;
    }
    if (P.qi < 0) return '';
    const q = l.qs[P.qi], picked = P.picked;
    let foot;
    if (picked == null) {
      foot = `<div class="ft"><span>不計時，想好再選；這題是練習，不扣機會</span><button class="hint" data-crs="hint" ${P.hintUsed ? 'disabled' : ''}>提示：刪去 2 個選項（本關 1 次）</button></div>`;
    } else {
      const at = sec(q.at);
      foot = `<div class="ft"><span>${picked === q.a ? esc(q.ok) : '這題是練習，不扣機會'}</span><div class="bs"><button class="btn o" data-crs="replay">重看這段 ${mmss(Math.max(0, at - 60))}</button><button class="btn" data-crs="go">繼續播放 ▶</button></div></div>`;
    }
    return `<div class="ov"><div class="in"><span class="chip">考點 ${P.qi + 1}／${nq}｜影片已暫停</span><p class="qq">${esc(q.q)}</p>${optsHtml(q, P)}${picked != null && picked !== q.a ? explain(q, picked) : ''}${foot}</div></div>`;
  }
  function lvlView() {
    const k = course(S.n), l = k.levels[S.l], P = S.p, T = total(l);
    const marks = l.qs.map(q => `<i class="k" style="left:${(sec(q.at) / T * 100).toFixed(2)}%"></i>`).join('');
    const pause = P.playing ? '❚❚' : '▶';
    const html = `<div class="crs"><div class="ptop"><span><button data-crs="home" style="text-decoration:underline">我的角色卡</button>／<button data-crs="open" data-n="${k.n}" style="text-decoration:underline">第 ${k.n} 堂</button>／第 ${S.l + 1} 關｜${esc(l.t)}</span><span>考點 ${l.qs.length} 題｜播放到考點自動出題</span></div>
${frameHtml(l)}<span class="pnote">示範：快轉播放</span><div class="pc"><button class="pp" id="crsPp" data-crs="pp" aria-label="播放或暫停">${pause}</button><span id="crsTm">${mmss(P.t)} / ${mmss(T)}</span><div class="tr"><i class="f" id="crsFill" style="width:${(P.t / T * 100).toFixed(1)}%"></i>${marks}</div></div>${overlayHtml(k, l)}</div>
<div class="pnt">黃色刻度是考點；答完按「繼續播放」，影片接著播。</div><div class="card pt"><h3>本關重點</h3><p>${esc(l.point)}</p></div></div>`;
    return html;
  }
  function finishLevel() {
    const k = course(S.n), P = S.p, p = prog(k.n);
    P.finished = true; P.playing = false;
    if (!p.l[S.l]) { p.l[S.l] = today(); save(); }
  }
  function tick() {
    if (S.v !== 'lvl' || !S.p) return;
    const P = S.p, k = course(S.n), l = k.levels[S.l];
    if (!P.playing || P.qi >= 0 || P.finished || !document.getElementById('crsPl')) return;
    P.t += 1;
    checkPoint(l, k);
  }
  function checkPoint(l, k) {
    const P = S.p, T = total(l);
    const qi = l.qs.findIndex((q, i) => !P.answered.includes(i) && sec(q.at) <= P.t);
    if (qi >= 0) {
      P.t = sec(l.qs[qi].at); P.playing = false; P.qi = qi; P.picked = null; P.removed = [];
      rerender(); return;
    }
    if (P.t >= T) { P.t = T; finishLevel(); rerender(); return; }
    const tm = document.getElementById('crsTm'), f = document.getElementById('crsFill');
    if (tm) tm.textContent = mmss(P.t) + ' / ' + mmss(T);
    if (f) f.style.width = (P.t / T * 100).toFixed(1) + '%';
  }

  // ---------- 總複習 ----------
  function shuffle(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
  function startReview(n) {
    const k = course(n);
    S.n = n; S.v = 'rev';
    S.rv = { i: 0, ans: [], done: false, qs: k.review.slice(0, 5).map(q => { const ord = shuffle([0, 1, 2, 3]); return { q, ord }; }) };
  }
  function reviewView() {
    const k = course(S.n), R = S.rv, p = prog(k.n);
    const head = `<div class="bc"><button data-crs="home">我的角色卡</button>／<button data-crs="open" data-n="${k.n}">第 ${k.n} 堂</button>／總複習</div>`;
    if (p.att >= MAX_ATT && !p.r && !R.done) {
      return `<div class="crs">${head}<div class="card rv"><h3>總複習</h3><p>${MAX_ATT} 次都沒通過，請門市主管陪同再考。</p></div></div>`;
    }
    if (!R.done) {
      const it = R.qs[R.i], q = it.q, sel = R.ans[R.i];
      const opts = it.ord.map((oi, di) => `<button class="op${sel === di ? ' sel' : ''}" data-crs="rvpick" data-d="${di}" aria-pressed="${sel === di}"><span class="bg">${LET[di]}</span><span class="tx">${esc(q.o[oi])}</span></button>`).join('');
      const last = R.i === R.qs.length - 1;
      return `<div class="crs">${head}<div class="card rv"><div class="ptop"><span>第 ${R.i + 1}／${R.qs.length} 題｜答完才會看到結果</span><span>第 ${Math.min(MAX_ATT, p.att + 1)} 次作答，最多 ${MAX_ATT} 次</span></div><p class="qq">${esc(q.q)}</p><div class="og">${opts}</div><div class="ft"><span>不計時，想好再選</span><div class="bs">${R.i > 0 ? '<button class="btn o" data-crs="rvprev">上一題</button>' : ''}<button class="btn" data-crs="rvnext" ${sel == null ? 'disabled style="opacity:.5"' : ''}>${last ? '交卷看結果' : '下一題'}</button></div></div></div></div>`;
    }
    const wrong = R.qs.map((it, i) => ({ it, i, d: R.ans[i] })).filter(x => it2oi(x) !== x.it.q.a);
    const n = R.qs.length - wrong.length, pass = n >= PASS_AT;
    const left = MAX_ATT - p.att;
    let msg;
    if (pass) msg = `<p style="font-size:18px">恭喜通過，已加入你的角色卡</p>`;
    else if (left > 0) msg = `<p style="font-size:18px">還差一點，還有 ${left} 次機會。</p>`;
    else msg = `<p style="font-size:18px">請門市主管陪同再考。</p>`;
    const ex = wrong.length ? wrong.map(({ it, i, d }) => { const q = it.q, ch = it2oi({ it, d }); return `<div class="card"><div style="font-size:16px;font-weight:700;margin-bottom:6px">第 ${i + 1} 題｜${esc(q.q)}</div><div style="font-size:15px;margin-bottom:6px">你選的 ${LET[d]}：${esc(q.o[ch])}｜正確答案 ${LET[it.ord.indexOf(q.a)]}：${esc(q.o[q.a])}</div><div class="ex" style="margin:0"><b class="h">詳解</b><div><b>為什麼 ${LET[it.ord.indexOf(q.a)]} 比較好：</b>${esc(q.why)}</div><div><b>${LET[d]} 哪裡不好：</b>${esc(q.bad[ch] || '')}</div><div><b>門市可以這樣說：</b>${esc(q.say)}</div></div></div>`; }).join('') : '';
    const btn = pass ? '<button class="btn" data-crs="home">回到我的角色卡</button>' : left > 0 ? '<button class="btn" data-crs="rvagain" data-n="' + k.n + '">再考一次</button>' : '<button class="btn o" data-crs="open" data-n="' + k.n + '">回到課程</button>';
    return `<div class="crs">${head}<div class="card rv"><h3>第 ${k.n} 堂｜總複習結果</h3><div class="res" style="color:${pass ? '#1C6B3A' : 'var(--brand)'}">答對 ${n}／${R.qs.length}</div>${msg}<div style="margin-top:12px">${btn}</div></div>${wrong.length ? `<div class="rv"><div class="gh" style="margin-top:6px">答錯的題目</div>${ex}</div>` : ''}</div>`;
  }
  const it2oi = x => x.it.ord[x.d];
  function submitReview() {
    const R = S.rv, k = course(S.n), p = prog(k.n);
    R.done = true;
    p.att = (p.att || 0) + 1;
    const ok = R.qs.filter((it, i) => it.ord[R.ans[i]] === it.q.a).length;
    if (ok >= PASS_AT && !p.r) p.r = today();
    save();
  }

  // ---------- 第 5 堂小遊戲 ----------
  const SPOTS = [
    { k: 'cor', r: [6.5, 40.8, 87, 10], lb: [50, 45.8] },
    { k: 'bath', r: [50, 31, 9.5, 9.5], lb: [66, 36] },
    { k: 'bed', r: [32, 8, 14.5, 27], lb: [39, 21.5] }
  ];
  // 夜裡比較少走到的地方：點了只提示，不扣分
  const DECOYS = [{ k: 'sofa', r: [54, 62, 22, 22], n: '客廳沙發' }, { k: 'kit', r: [7, 52, 35, 31], n: '廚房' }];
  function startGame() {
    S.g = { found: [], start: Date.now(), el: 0, over: false, fast: false, done: false };
    clearInterval(gTimer);
    gTimer = setInterval(gameTick, 250);
  }
  function gameTick() {
    const G = S.g;
    if (S.v !== 'game' || !G || G.done) return;
    G.el = Math.floor((Date.now() - G.start) / 1000);
    const el = document.getElementById('crsTimer'), ov = document.getElementById('crsOver');
    const rem = Math.max(0, GAME_SEC - G.el);
    if (el) el.textContent = mmss(rem);
    if (rem === 0 && !G.over) { G.over = true; if (ov) ov.hidden = false; }
  }
  function gameView() {
    const k = course(S.n), l = k.levels[S.l], G = S.g, T = l.spots;
    const rem = Math.max(0, GAME_SEC - G.el);
    const short = t => t.split('，')[0];
    const hl = G.found.map(i => { const s = SPOTS.find(x => x.k === T[i].k), [x, y, w, h] = s.r; return `<div class="hl" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></div><span class="lb" style="left:${s.lb[0]}%;top:${s.lb[1]}%">${CIRC[i]} ${esc(short(T[i].t))}</span>`; }).join('');
    const hs = DECOYS.map(s => `<button class="hs" data-crs="spot" data-k="${s.k}" aria-label="平面圖的${s.n}" style="left:${s.r[0]}%;top:${s.r[1]}%;width:${s.r[2]}%;height:${s.r[3]}%"></button>`).join('') + SPOTS.map(s => `<button class="hs" data-crs="spot" data-k="${s.k}" aria-label="平面圖的一個區域" style="left:${s.r[0]}%;top:${s.r[1]}%;width:${s.r[2]}%;height:${s.r[3]}%"></button>`).join('');
    const list = T.map((s, i) => { const f = G.found.includes(i); return `<div class="gl${f ? '' : ' off'}"><span class="dot ${f ? 'pass' : ''}">${i + 1}</span>${f ? esc(s.t) : '還沒找到'}</div>`; }).join('');
    const after = G.done ? `<p>過關了${G.fast ? '<span class="fast">快手</span>' : ''}。這三點就是家人端「診斷結果」上的紅、黃燈，帶家人看結果時照這個順序說明。</p><div style="margin-top:10px;display:flex;gap:8px"><button class="btn o" data-crs="back">回到課程</button><button class="btn" data-crs="gonext">前往總複習 ›</button></div>` : '<p>這三點就是家人端「診斷結果」上的紅、黃燈，帶家人看結果時照這個順序說明。</p>';
    return `<div class="crs"><div class="bc"><button data-crs="home">我的角色卡</button>／<button data-crs="open" data-n="${k.n}">第 ${k.n} 堂</button>／第 ${S.l + 1} 關</div><div class="lay"><div class="card"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:13px;font-weight:700;color:var(--brand)">第 ${k.n} 堂｜小遊戲</div><div style="font-size:19px;font-weight:700">找出林媽媽家夜裡最危險的 3 個地方</div></div><div style="text-align:right"><div class="tm" id="crsTimer" role="timer">${mmss(rem)}</div><div id="crsOver" ${G.over && !G.done ? '' : 'hidden'} style="font-size:14px;color:var(--ink)">時間到了，慢慢找也可以</div></div></div><div class="gm"><img src="home/tpl/A_2d.png" alt="林媽媽家平面圖">${hs}${hl}</div></div>
<div><div class="card"><h3>已找到 ${G.found.length}／3</h3>${list}</div><div class="card"><h3>提示</h3><p>想想長輩半夜起床的第一步。點錯不扣分，${GAME_SEC} 秒內找到 3 個就過關。</p></div><div class="card"><h3>過關後</h3>${after}</div></div></div></div>`;
  }
  function spot(key) {
    const G = S.g, T = course(S.n).levels[S.l].spots;
    const i = T.findIndex(s => s.k === key);
    if (i < 0 && DECOYS.some(d => d.k === key) && !G.done) {
      const gm = document.querySelector('.crs .gm'); if (!gm) return;
      let t = gm.querySelector('.toast');
      if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); gm.appendChild(t); }
      t.textContent = '這裡夜裡比較少走到，再找找臥室到浴室的路';
      clearTimeout(t._h); t._h = setTimeout(() => t.remove(), 2500);
      return;
    }
    if (i < 0 || G.found.includes(i) || G.done) return;
    G.found.push(i);
    if (G.found.length === 3) {
      G.done = true; G.fast = Math.floor((Date.now() - G.start) / 1000) <= GAME_SEC && !G.over;
      clearInterval(gTimer);
      const p = prog(S.n); if (!p.l[S.l]) { p.l[S.l] = today(); save(); }
    }
    rerender();
  }

  // ---------- 對外 ----------
  function setTitle() {
    const t = document.getElementById('title'); if (!t) return;
    const k = course(S.n);
    t.textContent = S.v === 'list' ? '我的角色卡' : S.v === 'crs' ? `第 ${S.n} 堂｜闖關` : S.v === 'lvl' ? `第 ${S.l + 1} 關｜${k.levels[S.l].t}` : S.v === 'game' ? `第 ${S.n} 堂｜${k.levels[S.l].t}` : `第 ${S.n} 堂｜總複習`;
  }
  function render() {
    css();
    clearTimeout(timer);
    setTitle();
    const h = S.v === 'crs' ? levelsView() : S.v === 'lvl' ? lvlView() : S.v === 'rev' ? reviewView() : S.v === 'game' ? gameView() : listView();
    return h;
  }
  function rerender() { if (S.host) S.host(); }
  function reset() { S.v = 'list'; S.tab = 'all'; S.p = null; S.rv = null; clearInterval(gTimer); }

  setInterval(tick, 100);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-crs]');
    if (!b || !b.closest('.crs')) return;
    const a = b.dataset.crs, n = +b.dataset.n;
    const k = course(S.n);
    switch (a) {
      case 'tab': S.tab = b.dataset.t; break;
      case 'home': S.v = 'list'; break;
      case 'open': S.n = n; S.v = 'crs'; break;
      case 'lvl': startLevel(+b.dataset.l); break;
      case 'back': S.v = 'crs'; break;
      case 'next': if (S.l + 1 < k.levels.length) startLevel(S.l + 1); else startReview(S.n); break;
      case 'gonext': startReview(S.n); break;
      case 'pp': if (S.p && S.p.qi < 0 && !S.p.finished) S.p.playing = !S.p.playing; break;
      case 'pick': { const P = S.p; if (P.picked != null) return; P.picked = +b.dataset.i; P.answered.push(P.qi); break; }
      case 'hint': { const P = S.p, q = k.levels[S.l].qs[P.qi]; if (P.hintUsed || P.picked != null) return; const wr = q.o.map((t, i) => i).filter(i => i !== q.a && !P.removed.includes(i)); P.removed = P.removed.concat(wr.slice(0, 2)); P.hintUsed = true; break; }
      case 'replay': { const P = S.p, q = k.levels[S.l].qs[P.qi]; P.t = Math.max(0, sec(q.at) - 60); P.qi = -1; P.picked = null; P.removed = []; P.playing = true; break; }
      case 'go': { const P = S.p; P.qi = -1; P.picked = null; P.removed = []; P.playing = true; if (P.t >= total(k.levels[S.l])) { finishLevel(); } break; }
      case 'rv': startReview(n || S.n); break;
      case 'rvagain': startReview(n); break;
      case 'rvpick': S.rv.ans[S.rv.i] = +b.dataset.d; break;
      case 'rvprev': S.rv.i = Math.max(0, S.rv.i - 1); break;
      case 'rvnext': if (S.rv.ans[S.rv.i] == null) return; if (S.rv.i < S.rv.qs.length - 1) S.rv.i++; else submitReview(); break;
      case 'spot': spot(b.dataset.k); return;
      default: return;
    }
    rerender();
  });

  window.JJJCRS = {
    render, reset,
    set host(f) { S.host = f; },
    get state() { return S; },
    // 測試用：把示範影片跳到指定秒數（遇到考點會自動暫停出題）
    seek(t) { if (S.v === 'lvl' && S.p && S.p.qi < 0 && !S.p.finished) { S.p.t = t; S.p.playing = true; checkPoint(course(S.n).levels[S.l], course(S.n)); } },
    // 測試用：總複習目前這題正確選項的位置
    correctIdx() { const it = S.rv.qs[S.rv.i]; return it.ord.indexOf(it.q.a); },
    resetData() { ST = defState(); save(); }
  };
})();
