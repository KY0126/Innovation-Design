// 揪居家｜S110 後台「專案管理」（2026/12/18 K.Y.「照這樣改」示意 v5）
// 給全國電子總部自己用：先做行銷企劃（行銷檔期）與 AI 創新應用工程師（AI 導入）兩類專案。
// 參考：Notion（任務表、多種檢視、子項目、留言 @人、範本）、Trello（範本、Butler 自動化規則、標籤）、
//       Microsoft Planner（標籤、圖表檢視的工作量）、Zoho Projects（前置任務、延誤往後推）。
// 職位與姓名不寫死：都從「人員與職位」名單選（系統設定 › 設定中心最下面可改）。
// Demo：資料存本機 localStorage「jjj_pm」；正式版改存 Supabase。自動化只做提醒與改狀態，不對外發訊。
(function () {
  'use strict';
  const A = window.ADM80 = window.ADM80 || {};
  const KEY = 'jjj_pm';
  const R = '#D20A3C', P = '#8E5A8A';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TODAY = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const D = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const md = s => s ? (D(s).getMonth() + 1) + '/' + String(D(s).getDate()).padStart(2, '0') : '－';
  const add = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
  const T0 = iso(TODAY());

  // ---------- 示範資料 ----------
  const SEED = () => ({
    v: 1, cap: 3, view: 'table', tab: 'all', pid: 'p2', sel: 't1', me: 'u2',
    roles: ['行銷企劃', '行銷主管', '設計', '社群小編', 'AI 創新應用工程師', '客服主管'],
    people: [
      { id: 'u1', name: '陳怡君', role: '行銷企劃' }, { id: 'u2', name: '林志豪', role: '行銷企劃' }, { id: 'u3', name: '王雅婷', role: '行銷企劃' },
      { id: 'u4', name: '李佳穎', role: '設計' }, { id: 'u5', name: '吳宗翰', role: '社群小編' }, { id: 'u6', name: '張家豪', role: 'AI 創新應用工程師' },
      { id: 'u7', name: '周美玲', role: '行銷主管' }, { id: 'u8', name: '鄭文傑', role: '客服主管' }
    ],
    projects: [
      { id: 'p1', name: '年終家電節', type: 'mkt', role: '行銷企劃', who: 'u1', step: 4, date: add(T0, 8), st: '落後' },
      { id: 'p2', name: '春節送禮檔期', type: 'mkt', role: '行銷企劃', who: 'u2', step: 2, date: add(T0, 33), st: '進行中' },
      { id: 'p3', name: '冬季親子活動 一日小師傅', type: 'mkt', role: '行銷企劃', who: 'u3', step: 3, date: add(T0, 22), st: '進行中' },
      { id: 'p4', name: '冬至暖心燈檔期', type: 'mkt', role: '行銷企劃', who: 'u1', step: 5, date: add(T0, 4), st: '準時' },
      { id: 'p5', name: '客服回覆草稿', type: 'ai', role: 'AI 創新應用工程師', who: 'u6', step: 3, date: add(T0, 18), st: '試行中' },
      { id: 'p6', name: '門市商品卡 AI 文案', type: 'ai', role: 'AI 創新應用工程師', who: 'u6', step: 2, date: '', st: '評估中' }
    ],
    tasks: [
      { id: 't1', pid: 'p2', name: 'DM 文案初稿', lb: ['文案'], who: ['u2'], pre: '', st: '進行中', due: add(T0, 15), pri: '高', rev: 'u7', subs: [['主推商品與價格', 1], ['三版標題給文案流量預測', 1], ['送主管審核', 0]], cm: [['u7', '12/18', '@林志豪 主推改空氣清淨機，標題請一起改。']] },
      { id: 't2', pid: 'p2', name: '店頭海報設計', lb: ['設計'], who: ['u4'], pre: 't1', st: '等審核', due: add(T0, 18), pri: '中', rev: 'u7', subs: [], cm: [] },
      { id: 't3', pid: 'p2', name: 'IG Reels 腳本與拍攝', lb: ['社群'], who: ['u5'], pre: 't1', st: '進行中', due: add(T0, 21), pri: '中', rev: 'u7', subs: [], cm: [] },
      { id: 't4', pid: 'p2', name: '主推商品備貨確認', lb: ['跨部門'], who: ['u1'], pre: '', st: '未開始', due: add(T0, 19), pri: '高', rev: '', subs: [], cm: [] },
      { id: 't5', pid: 'p2', name: 'LINE 推播文案', lb: ['文案', '社群'], who: ['u2'], pre: 't2', st: '未開始', due: add(T0, 23), pri: '中', rev: 'u7', subs: [], cm: [] },
      { id: 't6', pid: 'p2', name: '官網 Banner', lb: ['設計'], who: ['u4'], pre: 't2', st: '未開始', due: add(T0, 23), pri: '中', rev: 'u7', subs: [], cm: [] },
      { id: 't7', pid: 'p1', name: 'IG Reels 上架', lb: ['社群'], who: ['u2'], pre: '', st: '進行中', due: add(T0, -1), pri: '高', rev: 'u7', subs: [], cm: [] },
      { id: 't8', pid: 'p5', name: '第二店試行', lb: ['AI'], who: ['u6'], pre: '', st: '進行中', due: add(T0, 18), pri: '高', rev: 'u8', subs: [], cm: [] },
      { id: 't9', pid: 'p5', name: '上線關卡審核', lb: ['AI'], who: ['u8'], pre: 't8', st: '未開始', due: add(T0, 19), pri: '中', rev: 'u7', subs: [], cm: [] },
      { id: 't10', pid: 'p6', name: '效益與風險評估', lb: ['AI'], who: ['u6'], pre: '', st: '等審核', due: add(T0, 6), pri: '中', rev: 'u7', subs: [], cm: [] },
      { id: 't11', pid: 'p6', name: '資料來源盤點', lb: ['AI'], who: ['u6'], pre: '', st: '未開始', due: add(T0, 9), pri: '低', rev: '', subs: [], cm: [] }
    ],
    assets: [['店頭海報', 'u4', 2, add(T0, 18)], ['DM 定稿', 'u2', 2, add(T0, 16)], ['IG Reels 腳本', 'u5', 1, add(T0, 21)], ['LINE 推播文案', 'u2', 0, add(T0, 23)], ['官網 Banner', 'u4', 0, add(T0, 23)]],
    cross: [['商品採購', '主推商品備貨與價格確認', add(T0, 19), '進行中'], ['門市', '325 店布置照片回傳', add(T0, 32), '未開始'], ['電話客服', '檔期常見問題', add(T0, 28), '未開始']],
    ai: [['提需求', '盤點異常提醒', '會計提出'], ['提需求', '檔期文案初稿', '行銷提出'], ['評估', '門市商品卡 AI 文案', '效益、風險、資料來源'], ['試行', '客服回覆草稿', '2 店試行，採用率 74%'], ['上線', '派工建議', '採用率 88%'], ['上線', '問揪揪', '本月 97 次'], ['定期檢查', '評估摘要', '每季看採用率']],
    gate: [['採用率', '兩週都在 70% 以上', '74%', 1], ['錯誤回報', '每 100 次少於 3 次', '2 次', 1], ['費用', '在 AI 管理的每月上限內', 'NT$0', 0], ['核准', '客服主管同意上線', '等核准', 0]],
    rules: [
      { k: 'rev', when: '任務移到「等審核」', then: '通知審核人', on: 1 },
      { k: 'due', when: '到期前 1 天還沒完成', then: '提醒負責人，同時抄送主管', on: 1 },
      { k: 'asset', when: '宣傳物三關審稿都通過', then: '狀態改成「完成」，通知專案負責人', on: 1 },
      { k: 'pre', when: '前置任務完成', then: '通知下一項的負責人可以開始', on: 1 },
      { k: 'tpl', when: '從範本建立專案', then: '依職位自動指派預設負責人', on: 1 }
    ],
    dec: [[T0, '年終家電節', 'IG Reels 延 2 天，先上 LINE 推播', '行銷主管', 'u7'], [add(T0, -1), '客服回覆草稿', '試行從 1 店加到 2 店', '客服主管', 'u8'], [add(T0, -3), '春節送禮檔期', '主推商品改成空氣清淨機', '行銷主管', 'u7']],
    log: []
  });
  let S;
  const load = () => { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S || S.v !== 1) S = SEED(); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 無痕模式 */ } };
  let X = null;
  const toast = m => { if (X && X.toast) X.toast(m); S.log.unshift([T0, m]); S.log = S.log.slice(0, 30); };

  // ---------- 小元件 ----------
  const ST = { '未開始': ['#eee', '#666'], '進行中': ['#fbeccb', '#8a5a00'], '等審核': ['#e9e1f0', '#6b3f8a'], '完成': ['#dff1e4', '#2e7d4f'] };
  const LB = { '文案': ['#e9e1f0', '#6b3f8a'], '設計': ['#fde3d6', '#9a4a20'], '社群': ['#dbeaf7', '#2c5d8a'], '跨部門': ['#e3f1df', '#3b6e2e'], 'AI': ['#e6e9f7', '#3c4a8f'] };
  const COL = ['#8E5A8A', '#5A7A8E', '#B5735A', '#6E8E5A', '#4F6FA8', '#A85A72', '#7A6E5A', '#5A8E86'];
  const ppl = id => S.people.find(p => p.id === id);
  const pname = id => (ppl(id) || {}).name || (/^@/.test(id || '') ? id.slice(1) : '－'); // S114：門市店長留言存成「@姓名」
  const prole = id => (ppl(id) || {}).role || '－';
  const pcol = id => COL[Math.max(0, S.people.findIndex(p => p.id === id)) % COL.length];
  const pill = (t, c) => '<span class="pmp" style="background:' + c[0] + ';color:' + c[1] + '">' + esc(t) + '</span>';
  const av = id => { const n = pname(id); return '<span class="pmav"><i style="background:' + pcol(id) + '">' + esc(n[0]) + '</i>' + esc(n) + '</span>'; };
  const dot = (n, on, red) => '<span class="pmd' + (on ? ' on' : '') + (red ? ' red' : '') + '">' + n + '</span>';
  const steps = (n, cur, late) => Array.from({ length: n }, (_, i) => dot(i + 1, i < cur, late && i === cur - 1)).join('');
  const sel = (attr, opts, val, w) => '<select class="pms" ' + attr + (w ? ' style="max-width:' + w + 'px"' : '') + '>' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  const roleSel = (attr, val) => sel(attr, S.roles.map(r => [r, r]), val);
  const whoSel = (attr, val, role) => sel(attr, [['', '－']].concat(S.people.filter(p => !role || p.role === role || p.id === val).map(p => [p.id, p.name])), val);
  const tbl = (h, rows, id) => '<table class="pmt"' + (id ? ' id="' + id + '"' : '') + '><thead><tr>' + h.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>';
  const note = t => '<div class="pmn">' + t + '</div>';
  const panel = (id, cls, t, sub, body) => '<div class="panel ' + cls + '" id="' + id + '"><div class="ph">' + t + (sub ? ' <small>' + sub + '</small>' : '') + '</div><div class="pb">' + body + '</div></div>';
  const row = (...p) => '<div class="bi"><div class="g12">' + p.join('') + '</div></div>';
  const STATUS_P = { '落後': 'c-rd', '進行中': 'c-am', '準時': 'c-ok', '試行中': 'c-am', '評估中': 'c-am', '完成': 'c-ok' };

  function css() {
    if (document.getElementById('pmcss')) return;
    const s = document.createElement('style'); s.id = 'pmcss';
    s.textContent = '.pmt{width:100%;font-size:13px;border-collapse:collapse}.pmt th{color:var(--muted,#888);font-weight:500;text-align:left;padding:6px 4px}.pmt td{padding:7px 4px;border-top:1px solid var(--line);vertical-align:middle}' +
      '.pmt tr.on td{background:#faf6f9}.pmt tr[data-t],.pmt tr[data-p]{cursor:pointer}.pmp{display:inline-block;white-space:nowrap;border-radius:4px;padding:1px 8px;font-size:12px;margin-right:3px}' +
      '.pmav{display:inline-flex;align-items:center;gap:5px;background:#f5f1f4;border-radius:12px;padding:2px 8px 2px 2px;margin:1px 3px 1px 0;white-space:nowrap}.pmav i{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;color:#fff;font-size:11px;font-weight:700;font-style:normal}' +
      '.pmd{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;font-size:11px;font-weight:700;margin-right:3px;background:#fff;color:#aaa;border:1.5px solid #ccc;box-sizing:border-box}.pmd.on{background:' + P + ';color:#fff;border-color:' + P + '}.pmd.red{background:' + R + ';border-color:' + R + '}' +
      '.pms{border:1px solid var(--line);border-radius:6px;padding:2px 6px;background:#fff;font-size:12.5px;max-width:180px}.pmn{font-size:12px;color:#888;margin-top:8px;line-height:1.7}' +
      '.pmvt button{border:0;background:none;border-radius:6px;padding:4px 10px;font-size:12.5px;color:#777;cursor:pointer}.pmvt button.on{background:#f0e9ef;color:#333;font-weight:700}' +
      '.pmb{border:1px solid var(--line);background:#fff;border-radius:8px;padding:5px 12px;font-size:12.5px;cursor:pointer}.pmb.pri{font-weight:700}.pmchip{background:#f5f1f4;border-radius:6px;padding:3px 8px;font-size:12.5px}' +
      '.pmkb{display:grid;gap:8px}.pmkb>div{background:var(--head);border-radius:10px;padding:10px;min-height:60px}.pmkb h4{font-size:13px;margin:0 0 8px}.pmkb .cd{background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px;font-size:12.5px;margin-bottom:6px;cursor:pointer}.pmkb .cd small{display:block;color:#888;margin-top:3px}' +
      '.pmsw{display:inline-block;width:30px;height:16px;border-radius:8px;background:#ccc;position:relative;border:0;cursor:pointer;vertical-align:middle}.pmsw.on{background:' + P + '}.pmsw::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff}.pmsw.on::after{left:16px}' +
      '.pmin{border:1px solid var(--line);border-radius:8px;padding:6px 8px;font-size:12.5px;width:100%;box-sizing:border-box}.pmdt td{border:0;padding:5px 0}.pmdt td:first-child{color:#888;width:62px}' +
      '@media (max-width:900px){#view .bi .s8,#view .bi .s4{grid-column:span 12}.pmkb{grid-template-columns:1fr 1fr!important}}';
    document.head.appendChild(s);
  }

  // ---------- 各區塊 ----------
  const visP = () => S.projects.filter(p => S.tab === 'all' || p.type === S.tab);
  function kpis() {
    const pr = S.projects.filter(p => p.st !== '完成');
    const mk = pr.filter(p => p.type === 'mkt').length, ai = pr.filter(p => p.type === 'ai').length;
    const wk = S.tasks.filter(t => t.st !== '完成' && t.due && D(t.due) >= TODAY() && (D(t.due) - TODAY()) / 864e5 <= 7);
    const ap = S.tasks.filter(t => t.st === '等審核');
    const late = S.projects.filter(p => p.st === '落後');
    const c = (l, n, x, red) => '<div class="panel s3"><div class="pb k"><div class="l">' + l + '</div><div class="v"' + (red && n ? ' style="color:' + R + '"' : '') + '>' + n + '</div><div class="x">' + x + '</div></div></div>';
    return row(c('進行中專案', mk + ai, '行銷檔期 ' + mk + '｜AI 導入 ' + ai), c('7 天內到期', wk.length, esc(wk.slice(0, 2).map(t => t.name).join('、') || '沒有')), c('等核准', ap.length, esc(ap.slice(0, 2).map(t => t.name).join('、') || '沒有')), c('落後', late.length, esc(late.map(p => p.name).join('、') || '沒有'), 1));
  }
  function projList() {
    const rows = visP().map(p => '<tr data-p="' + p.id + '"' + (p.id === S.pid ? ' class="on"' : '') + '><td>' + esc(p.name) + '</td><td>' + (p.type === 'ai' ? 'AI 導入' : '行銷檔期') + '</td><td>' + roleSel('data-pr="' + p.id + '"', p.role) + '</td><td>' + whoSel('data-pw="' + p.id + '"', p.who, p.role) + '</td><td style="white-space:nowrap">步驟 ' + steps(5, p.step, p.st === '落後') + '</td><td>' + (p.date ? md(p.date) : '－') + '</td><td><span class="badge ' + (STATUS_P[p.st] || '') + '">' + esc(p.st) + '</span></td></tr>');
    const tpl = '<div id="pmtpl" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px"><button class="pmb pri" data-a="tpl">＋ 從範本建立專案</button><span class="c-mu" style="font-size:12.5px">範本：</span><button class="pmchip" style="border:0;cursor:pointer" data-a="tpl" data-k="mkt">檔期活動（12 項任務、5 步）</button><button class="pmchip" style="border:0;cursor:pointer" data-a="tpl" data-k="ai">AI 導入（9 項任務、4 道上線關卡）</button><span class="c-mu" style="font-size:12.5px">任務、職位、到期日一起帶入，再改人就好</span></div>';
    return panel('pmP', 's12', '專案清單', '行銷企劃、AI 創新應用工程師共用；點一列看任務', tpl + tbl(['專案', '類型', '職位', '姓名', '階段', '上線日', '狀態'], rows) +
      note('行銷檔期 5 步：企劃、素材與文案、審稿、上檔、成效回顧。AI 導入 5 步：提需求、評估、試行、上線、定期檢查。表內是示範資料。') +
      note('職位和姓名都從「人員與職位」名單選（系統設定 › 設定中心最下面）；換人或改職稱只改名單，各表跟著更新。'));
  }
  const curP = () => S.projects.find(p => p.id === S.pid) || visP()[0] || S.projects[0];
  const tasksOf = pid => S.tasks.filter(t => t.pid === pid);
  const tname = id => (S.tasks.find(t => t.id === id) || {}).name || '－';
  function taskTable(list) {
    const rows = list.map(t => '<tr data-t="' + t.id + '"' + (t.id === S.sel ? ' class="on"' : '') + '><td>' + esc(t.name) + '</td><td style="white-space:nowrap">' + t.lb.map(x => pill(x, LB[x] || ['#eee', '#555'])).join('') + '</td><td>' + t.who.map(av).join('') + '</td><td style="color:#666;white-space:nowrap">' + esc([...new Set(t.who.map(prole))].join('、') || '－') + '</td><td style="color:#666;font-size:12px">' + esc(t.pre ? tname(t.pre) : '－') + '</td><td>' + pill(t.st, ST[t.st]) + '</td><td style="white-space:nowrap' + (t.st !== '完成' && t.due && D(t.due) < TODAY() ? ';color:' + R : '') + '">' + md(t.due) + '</td><td>' + (t.pri === '高' ? '<span style="color:' + R + '">高</span>' : esc(t.pri)) + '</td></tr>');
    rows.push('<tr><td colspan="8" style="color:#aaa"><span data-a="new" style="cursor:pointer">＋ 新增任務</span><span id="pmnew" hidden><input class="pmin" id="pmnewi" placeholder="任務名稱，按 Enter 新增" style="width:60%"></span></td></tr>');
    return tbl(['任務', '標籤', '指派給', '職位', '前置任務', '狀態', '到期', '優先'], rows, 'pmTT');
  }
  function taskKanban(list) {
    return '<div class="pmkb" style="grid-template-columns:repeat(4,1fr)">' + Object.keys(ST).map(s => '<div data-col="' + s + '"><h4>' + s + ' <span class="c-mu">' + list.filter(t => t.st === s).length + '</span></h4>' + list.filter(t => t.st === s).map(t => '<div class="cd" data-t="' + t.id + '">' + esc(t.name) + '<small>' + esc(t.who.map(pname).join('、') || '還沒指派') + '｜' + md(t.due) + '</small></div>').join('') + '</div>').join('') + '</div>' + note('點卡片打開細節，在細節裡換狀態。');
  }
  function taskTimeline(list) {
    const ds = list.map(t => t.due).filter(Boolean).sort(); if (!ds.length) return note('還沒有任務。');
    const a = D(ds[0]); a.setDate(a.getDate() - 10); const b = D(ds[ds.length - 1]); b.setDate(b.getDate() + 3);
    const span = (b - a) / 864e5, L = 150, W = 640, x = d => L + (D(d) - a) / 864e5 / span * (W - L - 10);
    let g = '<svg viewBox="0 0 ' + W + ' ' + (30 + list.length * 26) + '" width="100%">';
    for (let i = 0; i <= span; i += 7) { const d = new Date(a); d.setDate(d.getDate() + i); const xx = L + i / span * (W - L - 10); g += '<text x="' + (xx + 2) + '" y="12" font-size="10" fill="#888">' + (d.getMonth() + 1) + '/' + d.getDate() + '</text><line x1="' + xx + '" x2="' + xx + '" y1="16" y2="' + (20 + list.length * 26) + '" stroke="#f0f0f0"/>'; }
    if (TODAY() >= a && TODAY() <= b) { const xt = x(T0); g += '<line x1="' + xt + '" x2="' + xt + '" y1="14" y2="' + (20 + list.length * 26) + '" stroke="' + R + '" stroke-dasharray="3 3"/>'; }
    list.forEach((t, i) => { const y = 20 + i * 26, e = t.due ? x(t.due) : L, s0 = t.pre && (S.tasks.find(k => k.id === t.pre) || {}).due ? x(S.tasks.find(k => k.id === t.pre).due) : e - 50; g += '<text x="0" y="' + (y + 12) + '" font-size="12" fill="#333">' + esc(t.name.slice(0, 12)) + '</text><rect x="' + Math.min(s0, e - 8) + '" y="' + (y + 2) + '" width="' + Math.max(8, e - Math.min(s0, e - 8)) + '" height="14" rx="4" fill="' + (t.st === '完成' ? P : '#e3d6e1') + '"/>'; });
    return g + '</svg>' + note('每一條從前置任務的到期日畫到自己的到期日；前一項延誤，後面會一起往後推。');
  }
  function taskMine() {
    const mine = S.tasks.filter(t => t.who.includes(S.me) && t.st !== '完成');
    return '<div style="margin-bottom:8px;font-size:12.5px">看誰的任務：' + whoSel('data-me', S.me) + '</div>' + (mine.length ? taskTable(mine) : note('這個人目前沒有未完成的任務。'));
  }
  function tasks() {
    const p = curP(); const list = tasksOf(p.id);
    const vt = '<div class="pmvt" style="display:flex;gap:4px;align-items:center;margin-bottom:10px">' + [['table', '表格'], ['kanban', '看板'], ['timeline', '時間軸'], ['mine', '我的任務']].map(v => '<button data-v="' + v[0] + '" class="' + (S.view === v[0] ? 'on' : '') + '">' + v[1] + '</button>').join('') + '<span class="c-mu" style="font-size:12px;margin-left:auto">專案：' + esc(p.name) + '｜排序：到期日</span></div>';
    const sorted = list.slice().sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')));
    const body = S.view === 'kanban' ? taskKanban(sorted) : S.view === 'timeline' ? taskTimeline(sorted) : S.view === 'mine' ? taskMine() : taskTable(sorted);
    return panel('pmT', 's8', '任務｜' + esc(p.name), '標籤、前置任務可自訂', vt + body + note('指派後，被指派的人在「我的任務」看得到；同一份任務切到看板、時間軸也是同一筆資料。前置任務沒完成，這項就不能開始；前一項延誤，後面的到期日會一起往後推並提醒負責人。')) + detail();
  }
  function detail() {
    const t = S.tasks.find(k => k.id === S.sel);
    if (!t) return panel('pmD', 's4', '任務細節', '點任務表的一列打開', note('還沒選任務。'));
    const p = S.projects.find(k => k.id === t.pid) || {};
    const rows = [
      ['指派給', t.who.map(id => av(id) + '<button class="pmb" style="padding:0 5px;border:0" data-rm="' + id + '" title="移除">×</button>').join('') + whoSel('data-addw', '', '')],
      ['職位', esc([...new Set(t.who.map(prole))].join('、') || '－')],
      ['專案', esc(p.name || '－')],
      ['狀態', sel('data-st', Object.keys(ST).map(s => [s, s]), t.st)],
      ['到期', '<input type="date" class="pms" data-due value="' + esc(t.due || '') + '">'],
      ['前置', sel('data-pre', [['', '－']].concat(tasksOf(t.pid).filter(k => k.id !== t.id).map(k => [k.id, k.name])), t.pre)],
      ['標籤', Object.keys(LB).map(l => '<label style="margin-right:6px;font-size:12px;white-space:nowrap"><input type="checkbox" data-lb="' + l + '"' + (t.lb.includes(l) ? ' checked' : '') + '> ' + l + '</label>').join('')],
      ['審核人', whoSel('data-rev', t.rev, '') + (t.rev ? ' <span class="c-mu">' + esc(prole(t.rev)) + '</span>' : '')]
    ];
    const done = t.subs.filter(s => s[1]).length;
    const subs = t.subs.map((s, i) => '<label style="display:block;font-size:12.5px;margin:3px 0"><input type="checkbox" data-sub="' + i + '"' + (s[1] ? ' checked' : '') + '> ' + esc(s[0]) + '</label>').join('') + '<input class="pmin" id="pmsubi" placeholder="新增子項目，按 Enter" style="margin-top:4px">';
    const cms = t.cm.map(c => '<div style="font-size:12.5px;background:#f7f5f6;border-radius:8px;padding:8px;line-height:1.6;margin-bottom:6px"><b>' + esc(pname(c[0])) + '</b> ' + esc(c[1]) + '<br>' + esc(c[2]).replace(/@(\S+)/g, '<b style="color:' + P + '">@$1</b>') + '</div>').join('') + '<input class="pmin" id="pmcmi" placeholder="輸入留言，打 @ 指定人，按 Enter 送出">';
    return panel('pmD', 's4', '任務細節', '點任務表的一列打開', '<div style="font-size:16px;font-weight:700;margin-bottom:8px">' + esc(t.name) + '</div><table class="pmdt" style="width:100%;font-size:13px">' + rows.map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>').join('') + '</table>' +
      '<div style="font-size:12.5px;font-weight:700;margin:12px 0 6px">子項目 ' + done + '／' + t.subs.length + '</div>' + subs + '<div style="font-size:12.5px;font-weight:700;margin:12px 0 6px">留言</div>' + cms);
  }
  function workload() {
    const sts = ['未開始', '進行中', '等審核'];
    const rows = S.people.map(p => { const my = S.tasks.filter(t => t.who.includes(p.id) && t.st !== '完成'); const od = my.filter(t => t.due && D(t.due) < TODAY()).length; const n = my.length; return [p, sts.map(s => my.filter(t => t.st === s).length), od, n]; }).filter(r => r[3] > 0);
    return panel('pmW', 's6', '工作量', '每個人手上還沒完成的任務', tbl(['姓名', '職位', '未開始', '進行中', '等審核', '逾期', '合計'], rows.map(r => '<tr><td>' + av(r[0].id) + '</td><td style="color:#666">' + esc(r[0].role) + '</td>' + r[1].map(n => '<td>' + n + '</td>').join('') + '<td' + (r[2] ? ' style="color:' + R + '"' : '') + '>' + r[2] + '</td><td' + (r[3] > S.cap ? ' style="color:' + R + ';font-weight:700"' : '') + '>' + r[3] + (r[3] > S.cap ? '（超過上限 ' + S.cap + '）' : '') + '</td></tr>')) +
      '<div class="pmn">每人上限 <input type="number" min="1" max="20" class="pms" data-cap value="' + S.cap + '" style="width:56px"> 件；超過上限的人，指派新任務時會先提醒。</div>');
  }
  function rules() {
    return panel('pmA', 's6', '自動化規則', '當…就…，不用寫程式', tbl(['當', '就', '開關'], S.rules.map((r, i) => '<tr><td>' + esc(r.when) + '</td><td>' + esc(r.then) + '</td><td><button class="pmsw' + (r.on ? ' on' : '') + '" data-rule="' + i + '" aria-label="開關"></button></td></tr>')) + note('規則和「系統設定 › 自動化」放在一起管，這裡只列和專案有關的；只做提醒、改狀態，不會對外發訊。'));
  }
  function mkt() {
    const p = S.projects.find(k => k.id === 'p2');
    const W = ['', '', '', '', '', ''].map((_, i) => md(add(T0, 4 + i * 7))), L = 96, X2 = i => L + i * ((540 - L) / 6);
    const gt = [['企劃與預算', 0, 1.2, 1, '主管核准'], ['素材與文案', 0.8, 1.5, .6, ''], ['審稿', 2, 0.8, 0, '品牌、法務'], ['上檔', 3.9, 0.4, 0, md(p ? p.date : '')], ['成效回顧', 4.3, 1.5, 0, '']];
    let g = '<svg viewBox="0 0 560 ' + (34 + gt.length * 28) + '" width="100%">' + W.map((w, i) => '<text x="' + (X2(i) + 3) + '" y="12" font-size="10" fill="#888">' + w + '</text><line x1="' + X2(i) + '" x2="' + X2(i) + '" y1="16" y2="' + (22 + gt.length * 28) + '" stroke="#f0f0f0"/>').join('') + '<line x1="' + X2(0) + '" x2="' + X2(0) + '" y1="14" y2="' + (22 + gt.length * 28) + '" stroke="' + R + '" stroke-dasharray="3 3"/>';
    gt.forEach((k, i) => { const y = 20 + i * 28, w = X2(k[1] + k[2]) - X2(k[1]); g += '<text x="0" y="' + (y + 13) + '" font-size="12" fill="#333">' + k[0] + '</text><rect x="' + X2(k[1]) + '" y="' + (y + 3) + '" width="' + w + '" height="14" rx="4" fill="#efe7ee"/><rect x="' + X2(k[1]) + '" y="' + (y + 3) + '" width="' + w * k[3] + '" height="14" rx="4" fill="' + P + '"/><text x="' + (X2(k[1] + k[2]) + 5) + '" y="' + (y + 14) + '" font-size="10.5" fill="#888">' + k[4] + '</text>'; });
    g += '</svg>';
    const as = S.assets.map((a, i) => '<tr><td>' + esc(a[0]) + '</td><td>' + roleSel('data-ar="' + i + '"', prole(a[1])) + '</td><td>' + whoSel('data-aw="' + i + '"', a[1], prole(a[1])) + '</td><td style="white-space:nowrap">' + steps(3, a[2]) + '</td><td>' + md(a[3]) + '</td></tr>');
    const cr = S.cross.map(c => '<tr><td>' + esc(c[0]) + '</td><td>' + esc(c[1]) + '</td><td>' + md(c[2]) + '</td><td><span class="badge ' + (c[3] === '進行中' ? 'c-am' : '') + '">' + esc(c[3]) + '</span></td></tr>');
    return row(panel('pmG', 's6', '檔期時程｜' + esc(p ? p.name : ''), '跟著職缺的工作：檔期企劃、宣傳物、社群文案', g + note('素材與文案的草稿讀「活動與文案 › 文案流量預測」；上檔後成效回顧讀「活動成效」，這裡不另外算。')),
      panel('pmS', 's6', '宣傳物與審稿', '審稿進度用實心圈圈（設計、主管、品牌）', tbl(['宣傳物', '職位', '姓名', '審稿', '到期'], as)))
      + row(panel('pmX', 's12', '跨部門待辦', '行銷企劃指派，各部門在自己的待辦看得到', tbl(['部門', '要做什麼', '到期', '狀態'], cr)));
  }
  function ai() {
    const cols = ['提需求', '評估', '試行', '上線', '定期檢查'];
    const kb = '<div class="pmkb" style="grid-template-columns:repeat(5,1fr)">' + cols.map(c => '<div><h4>' + c + ' <span class="c-mu">' + S.ai.filter(a => a[0] === c).length + '</span></h4>' + S.ai.filter(a => a[0] === c).map(a => '<div class="cd" style="cursor:default">' + esc(a[1]) + '<small>' + esc(a[2]) + '</small></div>').join('') + '</div>').join('') + '</div>' + note('上線的項目會列進「系統設定 › AI 管理」；採用率讀「AI 成效」，這裡不另外算。');
    const gt = tbl(['關卡', '條件', '目前'], S.gate.map((g, i) => '<tr><td style="white-space:nowrap">' + dot(i + 1, g[3]) + esc(g[0]) + '</td><td>' + esc(g[1]) + '</td><td>' + esc(g[2]) + '</td></tr>')) + note('AI 只出建議和草稿；上線、對外發訊都要人核准。');
    return row(panel('pmK', 's8', 'AI 導入看板', '從提需求到上線，各部門都能提', kb), panel('pmQ', 's4', '上線關卡｜客服回覆草稿', '四關都過才上線', gt));
  }
  function decisions() {
    const rows = S.dec.map(d => '<tr><td>' + md(d[0]) + '</td><td>' + esc(d[1]) + '</td><td>' + esc(d[2]) + '</td><td>' + esc(d[3]) + '</td><td>' + esc(pname(d[4])) + '</td></tr>');
    const form = '<div style="display:flex;gap:6px;align-items:center;margin-top:8px;flex-wrap:wrap">' + sel('id="pmdp"', S.projects.map(p => [p.name, p.name]), curP().name) + '<input class="pmin" id="pmdt" placeholder="決定了什麼" style="flex:1;min-width:200px">' + whoSel('id="pmdw"', 'u7', '') + '<button class="pmb" data-a="dec">＋ 記一筆決定</button></div>';
    return row(panel('pmL', 's12', '決策紀錄', '兩類專案共用', tbl(['日期', '專案', '決定了什麼', '拍板職位', '姓名'], rows) + form));
  }

  function render() {
    load(); css();
    const v = document.getElementById('view'); if (!v) return;
    const t = document.getElementById('title'); if (t) t.textContent = '專案管理';
    const tabs = '<div class="subt">' + [['all', '全部專案'], ['mkt', '行銷檔期'], ['ai', 'AI 導入']].map(x => '<button data-pt="' + x[0] + '"' + (S.tab === x[0] ? ' aria-current="page"' : '') + '>' + x[1] + '</button>').join('') + '</div>';
    if (S.tab !== 'all' && curP().type !== S.tab) { const f = visP()[0]; if (f) S.pid = f.id; }
    if (!tasksOf(curP().id).some(k => k.id === S.sel)) S.sel = (tasksOf(curP().id)[0] || {}).id || '';
    v.innerHTML = tabs + '<div id="pmroot">' + kpis() + row(projList()) + row(tasks()) + row(workload(), rules()) + (S.tab !== 'ai' ? mkt() : '') + (S.tab !== 'mkt' ? ai() : '') + decisions() + '</div>';
    bind(v);
    if (RO()) ro(v);
  }
  const rerender = () => { save(); render(); };

  // ---------- 動作 ----------
  function shift(id, days) { // 前一項延誤：後面的到期日一起往後推
    S.tasks.filter(k => k.pre === id).forEach(k => { if (k.due) { k.due = add(k.due, days); toast('「' + k.name + '」到期日跟著往後推 ' + days + ' 天，已提醒 ' + k.who.map(pname).join('、')); } shift(k.id, days); });
  }
  const ruleOn = k => (S.rules.find(r => r.k === k) || {}).on;
  function setStatus(t, st) {
    if ((st === '進行中' || st === '等審核' || st === '完成') && t.pre) { const p = S.tasks.find(k => k.id === t.pre); if (p && p.st !== '完成') { toast('前置任務「' + p.name + '」還沒完成，這項先不能開始'); return false; } }
    t.st = st;
    if (st === '等審核' && t.rev && ruleOn('rev')) toast('已通知審核人 ' + pname(t.rev));
    if (st === '完成' && ruleOn('pre')) S.tasks.filter(k => k.pre === t.id).forEach(k => toast('已通知 ' + (k.who.map(pname).join('、') || '負責人') + '：「' + k.name + '」可以開始'));
    return true;
  }
  function assign(t, id) {
    if (!id || t.who.includes(id)) return;
    const n = S.tasks.filter(k => k.who.includes(id) && k.st !== '完成').length;
    if (n >= S.cap) toast(pname(id) + ' 手上已有 ' + n + ' 件，超過上限 ' + S.cap + ' 件，仍然指派');
    t.who.push(id);
  }
  const TPL = {
    mkt: { name: '新檔期', role: '行銷企劃', items: [['企劃與預算', '行銷企劃', ['文案'], 0], ['主推商品與價格', '行銷企劃', ['跨部門'], 3], ['DM 文案', '行銷企劃', ['文案'], 7], ['店頭海報', '設計', ['設計'], 10], ['IG Reels 腳本', '社群小編', ['社群'], 12], ['LINE 推播文案', '行銷企劃', ['文案', '社群'], 14], ['官網 Banner', '設計', ['設計'], 14], ['主管審稿', '行銷主管', ['文案'], 16], ['門市布置', '行銷企劃', ['跨部門'], 18], ['客服常見問題', '行銷企劃', ['跨部門'], 18], ['上檔', '行銷企劃', ['社群'], 21], ['成效回顧', '行銷企劃', ['文案'], 35]] },
    ai: { name: '新 AI 導入', role: 'AI 創新應用工程師', items: [['需求訪談', 'AI 創新應用工程師', ['AI'], 0], ['效益與風險評估', 'AI 創新應用工程師', ['AI'], 5], ['資料來源盤點', 'AI 創新應用工程師', ['AI'], 7], ['試行門市選定', 'AI 創新應用工程師', ['AI'], 10], ['試行', 'AI 創新應用工程師', ['AI'], 24], ['採用率檢查', 'AI 創新應用工程師', ['AI'], 26], ['費用檢查', 'AI 創新應用工程師', ['AI'], 26], ['主管核准', '客服主管', ['AI'], 28], ['上線', 'AI 創新應用工程師', ['AI'], 30]] }
  };
  function fromTpl(k) {
    const tp = TPL[k]; const n = S.projects.length + 1, pid = 'p' + Date.now().toString(36);
    const byRole = r => ruleOn('tpl') ? (S.people.find(p => p.role === r) || {}).id || '' : '';
    S.projects.push({ id: pid, name: tp.name + ' ' + n, type: k, role: tp.role, who: byRole(tp.role), step: 1, date: add(T0, tp.items[tp.items.length - 1][3]), st: '進行中' });
    let prev = '';
    tp.items.forEach((it, i) => { const id = pid + 't' + i; const w = byRole(it[1]); S.tasks.push({ id, pid, name: it[0], lb: it[2], who: w ? [w] : [], pre: prev, st: '未開始', due: add(T0, it[3] + 2), pri: '中', rev: '', subs: [], cm: [] }); prev = id; });
    S.pid = pid; S.sel = pid + 't0'; S.tab = k;
    toast('已從範本建立「' + tp.name + ' ' + n + '」，' + tp.items.length + ' 項任務' + (ruleOn('tpl') ? '已依職位指派' : ''));
  }

  // S114：門市帳號（店長）進專案管理只能檢視、在任務留言；權限見 系統設定 › 責任與權限 › 專案管理（adm-pmrb.js）
  const RO = () => !!(window.JJJ_ME && window.JJJ_ME.store);
  function ro(v) {
    v.querySelectorAll('select,input,textarea').forEach(el => { if (el.id !== 'pmcmi') { el.disabled = true; el.title = '門市帳號只能檢視'; } });
    v.querySelectorAll('#pmtpl,[data-a="new"],[data-rm],[data-a="dec"]').forEach(el => { el.hidden = true; el.style.display = 'none'; });
    v.querySelectorAll('[data-rule]').forEach(el => { el.disabled = true; el.setAttribute('aria-disabled', 'true'); });
    const sub = v.querySelector('.subt');
    if (sub && !v.querySelector('#pmro')) sub.insertAdjacentHTML('afterend', '<div id="pmro" role="note" style="margin:0 0 12px;padding:10px 14px;border-radius:8px;background:#F1E8F0;border:1px solid #D9C2D6;font-size:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>你的身分：門市店長（' + esc((window.JJJ_ME && window.JJJ_ME.name) || '') + '）</b><span class="c-mu">只能檢視本店相關的檔期和待辦，可以在任務留言；要改請找行銷企劃。</span><a data-pmrb="1" style="margin-left:auto;color:#D20A3C;font-weight:700;cursor:pointer">看權限說明 ›</a></div>');
  }
  function bind(v) {
    const root = v;
    root.onclick = e => {
      const b = e.target.closest('[data-pt],[data-v],[data-p],[data-t],[data-a],[data-rule],[data-rm]'); if (!b) return;
      if (e.target.closest('select,input,label')) return;
      if (RO() && (b.dataset.a || b.dataset.rule || b.dataset.rm)) { toast('門市帳號只能檢視，可以在任務留言'); return; }
      const t = S.tasks.find(k => k.id === S.sel);
      if (b.dataset.pt) { S.tab = b.dataset.pt; return rerender(); }
      if (b.dataset.v) { S.view = b.dataset.v; return rerender(); }
      if (b.dataset.p) { S.pid = b.dataset.p; S.sel = (tasksOf(S.pid)[0] || {}).id || ''; return rerender(); }
      if (b.dataset.t) { S.sel = b.dataset.t; return rerender(); }
      if (b.dataset.rule) { const r = S.rules[+b.dataset.rule]; r.on = r.on ? 0 : 1; toast('「' + r.when + '」已' + (r.on ? '開啟' : '關閉')); return rerender(); }
      if (b.dataset.rm && t) { t.who = t.who.filter(x => x !== b.dataset.rm); return rerender(); }
      const a = b.dataset.a;
      if (a === 'tpl') { fromTpl(b.dataset.k || (S.tab === 'ai' ? 'ai' : 'mkt')); return rerender(); }
      if (a === 'new') { const n = document.getElementById('pmnew'); if (n) { n.hidden = false; b.hidden = true; const i = document.getElementById('pmnewi'); if (i) i.focus(); } return; }
      if (a === 'dec') { const txt = (document.getElementById('pmdt') || {}).value || ''; if (!txt.trim()) { toast('請先寫決定了什麼'); return; } const w = document.getElementById('pmdw').value; S.dec.unshift([T0, document.getElementById('pmdp').value, txt.trim(), prole(w), w]); toast('已記一筆決定'); return rerender(); }
    };
    root.onchange = e => {
      if (RO()) return;
      const el = e.target, d = el.dataset, t = S.tasks.find(k => k.id === S.sel);
      if (d.pr) { const p = S.projects.find(k => k.id === d.pr); p.role = el.value; if (prole(p.who) !== p.role) p.who = (S.people.find(x => x.role === p.role) || {}).id || ''; return rerender(); }
      if (d.pw) { S.projects.find(k => k.id === d.pw).who = el.value; return rerender(); }
      if (d.ar != null) { const a = S.assets[+d.ar]; a[1] = (S.people.find(x => x.role === el.value) || {}).id || ''; return rerender(); }
      if (d.aw != null) { S.assets[+d.aw][1] = el.value; return rerender(); }
      if ('me' in d) { S.me = el.value; return rerender(); }
      if ('cap' in d) { S.cap = Math.max(1, +el.value || 3); return rerender(); }
      if (!t) return;
      if ('addw' in d) { assign(t, el.value); return rerender(); }
      if ('st' in d) { setStatus(t, el.value); return rerender(); }
      if ('rev' in d) { t.rev = el.value; return rerender(); }
      if ('pre' in d) { t.pre = el.value; return rerender(); }
      if ('due' in d) { const old = t.due; t.due = el.value; if (old && t.due && t.due > old) shift(t.id, Math.round((D(t.due) - D(old)) / 864e5)); return rerender(); }
      if (d.lb) { t.lb = el.checked ? [...new Set(t.lb.concat(d.lb))] : t.lb.filter(x => x !== d.lb); return rerender(); }
      if (d.sub != null) { t.subs[+d.sub][1] = el.checked ? 1 : 0; return rerender(); }
    };
    root.onkeydown = e => {
      if (e.key !== 'Enter' || e.isComposing) return;
      if (RO() && e.target.id !== 'pmcmi') return;
      const t = S.tasks.find(k => k.id === S.sel), val = (e.target.value || '').trim(); if (!val) return;
      if (e.target.id === 'pmnewi') { const p = curP(); const id = 't' + Date.now().toString(36); S.tasks.push({ id, pid: p.id, name: val, lb: [], who: [], pre: '', st: '未開始', due: p.date || add(T0, 7), pri: '中', rev: '', subs: [], cm: [] }); S.sel = id; toast('已新增任務，記得指派給人'); return rerender(); }
      if (!t) return;
      if (e.target.id === 'pmsubi') { t.subs.push([val, 0]); return rerender(); }
      if (e.target.id === 'pmcmi') {
        const who = RO() ? '@' + ((window.JJJ_ME && window.JJJ_ME.name) || '門市') : 'u7'; t.cm.push([who, md(T0), val]);
        const at = (val.match(/@(\S+)/g) || []).map(s => s.slice(1)).filter(n => S.people.some(p => p.name === n));
        if (at.length) toast('已通知 ' + at.join('、'));
        return rerender();
      }
    };
  }

  // ---------- 人員與職位（設定中心最下面） ----------
  function peoplePanel() {
    load(); css();
    const v = document.getElementById('view'); if (!v || document.getElementById('pmPeople')) return;
    const rows = S.people.map((p, i) => '<tr><td><input class="pms" data-pn="' + i + '" value="' + esc(p.name) + '" style="width:110px"></td><td>' + roleSel('data-pro="' + i + '"', p.role) + '</td><td>' + S.tasks.filter(t => t.who.includes(p.id) && t.st !== '完成').length + '</td><td><button class="pmb" data-pdel="' + i + '">移除</button></td></tr>');
    const html = '<div class="bi" id="pmPeople"><div class="g12"><div class="panel s12"><div class="ph">人員與職位 <small>專案管理的職位、姓名都從這裡選；換人或改職稱只改這裡</small></div><div class="pb">' +
      tbl(['姓名', '職位', '手上任務', ''], rows) + '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><input class="pmin" id="pmnp" placeholder="新同事姓名" style="width:160px">' + roleSel('id="pmnr"', S.roles[0]) + '<button class="pmb" data-padd>＋ 加人</button><input class="pmin" id="pmnrole" placeholder="新職位名稱" style="width:160px"><button class="pmb" data-radd>＋ 加職位</button></div>' + note('Demo 存在這台電腦；正式版存 Supabase，只有總部能改。') + '</div></div></div></div>';
    v.insertAdjacentHTML('beforeend', html);
    const box = document.getElementById('pmPeople');
    const redo = () => { save(); box.remove(); peoplePanel(); };
    box.addEventListener('change', e => { const d = e.target.dataset; if (d.pn != null) { const n = e.target.value.trim(); if (n) S.people[+d.pn].name = n; redo(); } if (d.pro != null) { S.people[+d.pro].role = e.target.value; redo(); } });
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.pdel != null) { const p = S.people[+b.dataset.pdel]; if (S.tasks.some(t => t.who.includes(p.id) && t.st !== '完成')) { toast(p.name + ' 手上還有任務，先改指派再移除'); return; } S.people.splice(+b.dataset.pdel, 1); redo(); }
      if ('padd' in b.dataset) { const n = document.getElementById('pmnp').value.trim(); if (!n) { toast('請先填姓名'); return; } S.people.push({ id: 'u' + Date.now().toString(36), name: n, role: document.getElementById('pmnr').value }); redo(); }
      if ('radd' in b.dataset) { const r = document.getElementById('pmnrole').value.trim(); if (!r || S.roles.includes(r)) return; S.roles.push(r); redo(); }
    });
  }

  A.initPM = function (x) { X = x; };
  // 12/19 揪揪洞察「轉給行銷」：建一筆未開始的任務給社群小編，主管審核
  const addTask = (name, subs) => { if (!S) load(); const p = S.projects.find(x => x.type === 'mkt' && x.st !== '完成') || S.projects[0]; const w = S.people.find(x => x.role === '社群小編') || S.people[0]; const t = { id: 't' + Date.now().toString(36), pid: p.id, name, lb: ['社群'], who: [w.id], pre: '', st: '未開始', due: add(T0, 7), pri: '中', rev: 'u7', subs: (subs || []).map(x => [x, 0]), cm: [] }; S.tasks.unshift(t); save(); return { task: t, project: p.name, who: w.name }; };
  window.JJJPM = { render, peoplePanel, addTask, reset: () => { S = SEED(); save(); } };
})();
