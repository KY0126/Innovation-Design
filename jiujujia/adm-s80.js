// 揪居家｜S80 企業營運資訊平台（2026/12/16 使用者確認示意 S80 第 3 版，照這樣改）
// 本檔：側欄 9 組 32 項（全展開）、今日總覽 3 張卡、待確認清單、通知、售後待辦、今日工單、變更單、完工驗收、
//       營運儀表板、服務品質、AI 成效，以及擴展期尚未開放的頁面。其他分頁在 adm-rbac／dp／hh／kms／cost。
// 在 admin.html 的主程式結尾由 ADM80.init(JJJADMX) 掛上；原有分頁（服務單與同意、服務地圖、揪心願、人員與夥伴…）全部保留，
// 放進對應項目底下的頁內分頁，或直接當成側欄項目。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  // 側欄：分組顯示，預設全部打開，每組可自己收合（S133）（項目名稱, 分頁代號）
  A.NAV = [
    ['工作台', [['今日總覽', 'live'], ['待確認清單', 'appr'], ['通知', 'notif']]],
    ['家庭與客戶', [['家庭檔案', 'hh'], ['居家評估', 'hassess'], ['設備與保固', 'hequip'], ['同意紀錄', 'hconsent']]],
    ['銷售與方案', [['預約', 'book'], ['方案與報價', 'pkp'], ['訂單', 'svc'], ['變更單', 'chg']]],
    ['派工與施工', [['調度板', 'bk'], ['工單', 'wo'], ['路線', 'ops'], ['師傅與外包廠商', 'partner'], ['完工驗收', 'accept']]],
    ['售後關心', [['售後待辦', 'after'], ['報修與客服', 'cs'], ['長照 1966 說明紀錄', 'ph1966']]],
    ['行銷與成長', [['分群', 'seg'], ['活動與文案', 'kidkpi'], ['推播規則', 'push'], ['評價回饋', 'wl'], ['周邊好禮', 'stamp']]],
    ['營運與財務', [['收款對帳', 'pay'], ['業績歸屬與拆帳', 'split'], ['成本與試點成效', 'kpi']]],
    ['數據分析', [['營運儀表板', 'dash'], ['服務品質', 'qual'], ['AI 成效', 'aieff'], ['公式與預測', 'formula'], ['趨勢探索', 'trend'], ['熱區地圖', 'heat'], ['分析工作區', 'ws']]],
    ['培訓與系統', [['培訓與認證', 'train'], ['系統設定', 'sys']]],
  ];
  A.NAVK = new Set(A.NAV.flatMap(x => x[1].map(y => y[1])));
  A.load = {};
  A.TITLE = { live: '今日總覽', bk: '調度板', appr: '待確認清單', hh: '家庭檔案', pkp: '方案與報價', svc: '訂單（服務單與同意）', ops: '路線（服務地圖）', partner: '師傅與外包廠商（人員與夥伴）', kidkpi: '活動與文案（活動成效）', kpi: '成本與試點成效', sys: '系統設定', cs: '報修與客服（客服轉接）', split: '業績歸屬與拆帳' };

  const CSS = `
.side .logo{align-items:flex-start;line-height:1.35;white-space:nowrap}.side .logo i{margin-top:3px;flex:none}.side .logo span{display:block}
.nav .grp{white-space:nowrap}
th.r,td.r{text-align:right}th.c,td.c{text-align:center}td.r,.num{font-variant-numeric:tabular-nums}td.r{white-space:nowrap}td.id,.id{white-space:nowrap;font-variant-numeric:tabular-nums}
.v3tabs{display:flex;border-bottom:1px solid var(--line);margin:0 0 12px;flex-wrap:wrap}
.v3tabs button{padding:8px 14px;border-bottom:2px solid transparent;color:var(--muted);margin-bottom:-1px;white-space:nowrap}
.v3tabs button[aria-selected=true]{border-bottom-color:var(--ink);color:var(--ink);font-weight:700}
.v3sub{color:var(--muted);font-size:13px}
.v3go{margin-top:6px;font-size:13px;color:var(--ink)}
.today3 .kpi{padding:16px!important}
.s132r{display:grid;grid-template-columns:84px minmax(0,1fr) auto 92px;gap:12px;align-items:center;padding:7px 0;border-top:1px solid var(--line);font-size:14px}.s132r:first-child{border-top:0}.s132r .badge{justify-self:start}.s132r .due{font-size:13px;white-space:nowrap}.s132r .b{justify-content:center;text-align:center}.s132c{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap;font-weight:400}.today3 .ph{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
@media (max-width:700px){.s132r{grid-template-columns:auto 1fr;}.s132r .w{grid-column:1/-1}}
.pc{display:inline-flex;width:26px;height:26px;border-radius:50%;align-items:center;justify-content:center;font-size:13px;font-weight:700;border:1.5px solid #D9D4D6;color:#B4ADB1;background:#fff;flex:none;font-variant-numeric:tabular-nums}
.pc.dn{background:var(--brand);border-color:var(--brand);color:#fff}
.pc.on{border:2px solid var(--brand);color:var(--brand);box-shadow:0 0 0 4px #FDE7EC}
.v3photo{background:#ECE9E7;border:1px solid var(--line);border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:13px;text-align:center}
.v3rule{border:1px solid var(--line);border-radius:6px;padding:8px 10px;background:var(--head);font-size:13px}
.v3btns{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}
.v3btns .b{min-height:44px;padding:6px 18px}
tr.grph td{background:var(--head);font-weight:700;color:var(--ink)}
.kvl{display:grid;grid-template-columns:96px 1fr;gap:6px 10px;font-size:14px}.kvl>span:nth-child(odd){color:var(--muted)}
.apl{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:1150px){.apl{grid-template-columns:1fr}}
.apl tr[data-a80sel]{cursor:pointer}.apl tr.sel td{background:rgba(212,0,60,.05)}
.dotY{color:#C98A00}.dotR{color:var(--brand)}
.ext{color:#8C8489}
.v3btns .b[disabled]{opacity:.45}
`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.esc = esc;
  A.css = t => { const s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); };
  A.pc = (n, s) => `<span class="pc ${s || ''}">${n}</span>`;
  A.css(CSS);

  // 本機示範狀態（demo 的待確認清單決定；揪揪 AI 建議另記到 ai_suggestions）
  const KEY = 'jjj_adm80_state';
  const ST = A.state = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } };
  A.save = save;
  const now = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  A.now = now;

  // 待確認清單的示範項目（第一筆是林媽媽家：吳師傅回報現場差異）
  const TMR = (d => { d.setDate(d.getDate() + 1); return `${d.getMonth() + 1}/${d.getDate()}`; })(new Date()); // 期限不寫死日期
  A.APPR = [
    { id: 'D1', type: '現場差異', household: '林媽媽家', sub: '浴室門是推拉門，感應器改用夾式固定', by: '吳師傅', amt: 300, due: '今天 12:00', code: 'W-20261215-06' },
    { id: 'D2', type: '超額折扣', household: '黃先生家', sub: '折讓超過店員額度 500 元', by: '王小明', amt: -800, due: TMR + ' 18:00', code: 'B-20261215-01' },
    { id: 'D3', type: '揪揪草稿', household: '周先生家', sub: '回覆揪心願：建議床邊感應夜燈', by: '揪揪 AI', amt: null, due: TMR + ' 18:00', code: 'WS-1103' },
  ];
  const dec = id => (ST.appr || {})[id];
  const pendingDemo = () => A.APPR.filter(x => !dec(x.id));
  A.pendingApprCount = () => pendingDemo().length + (((A.X.LD.appr || {}).items || []).filter(x => x.status === '待主管核准').length);

  A.init = function (X) {
    A.X = X;
    const { V, TABS, SUB, PARENT, LD, LIVE, NAVN, esc: E, api, toast, hqRender, liveRender, SHORT } = X;
    // ---- 分頁登記 ----
    const addT = (k, n) => { if (!TABS.some(t => t[0] === k)) TABS.push([k, n, 0]); if (!LIVE.includes(k)) LIVE.push(k); };
    [['notif', '通知'], ['hassess', '居家評估'], ['hequip', '設備與保固'], ['hconsent', '同意紀錄'], ['book', '預約'], ['chg', '變更單'], ['accept', '完工驗收'], ['after', '售後待辦'], ['ph1966', '長照 1966 說明紀錄'], ['seg', '分群'], ['push', '推播規則'], ['stamp', '周邊好禮'], ['pay', '收款對帳'], ['split', '業績與分潤'], ['dash', '營運儀表板'], ['qual', '服務品質'], ['aieff', 'AI 成效'], ['train', '培訓與認證'], ['load', '負荷分析'], ['adkar', 'ADKAR 導入'], ['rbac', '責任與權限'], ['wotoday', '今日工單']].forEach(([k, n]) => addT(k, n));
    const T = k => TABS.find(t => t[0] === k);
    const ren = (k, n) => { const t = T(k); if (t) t[1] = n; };
    ren('live', '今日總覽'); ren('appr', '待確認清單'); ren('kpi', '試點成效'); ren('hh', '家庭檔案'); ren('pkp', '服務包價格');
    // ---- 頁內分頁（舊的全部保留）----
    SUB.kpi = ['load', 'adkar', 'split', 'optstat', 'vc', 'vendor', 'ptier'];
    SUB.sys = ['faq', 'kb', 'phase', 'about', 'rbac'];
    SUB.kidkpi = ['ref', 'shelf'];
    SUB.hh = ['care'];
    SUB.bk = ['wo', 'dispatch'];
    SUB.pkp = [];
    SUB.cs = [];
    SUB.svc = [];
    SUB.ops = [];
    Object.keys(PARENT).forEach(k => delete PARENT[k]);
    Object.entries(SUB).forEach(([p, L]) => L.forEach(c => PARENT[c] = p));
    PARENT.wold = 'wl'; PARENT.wotoday = 'wo';
    // 子頁籤列：split 在「成本與試點成效」底下也是一個分頁（業績與分潤），所以 split 自己的頁內列顯示 業績與分潤／夥伴費率表
    // 補 TABS 位置：wotoday 不放側欄
    // 側欄的 NAVN 不用（nav() 讀 ADM80.NAV）；頁內分頁列用 TABS 的名稱
    // ---- 標題 ----
    // hqRender 的標題用 ADM80.TITLE（見 admin.html）

    // ---- 資料載入（新頁需要的舊資料）----
    const L0 = k => X.loadLive(k);
    const many = (...ks) => Promise.all(ks.map(L0));
    A.load.live = async () => { const [o, w, r] = await Promise.all([api('/admin/overview'), api('/admin/workorders'), api('/admin/reminders').catch(() => ({ reminders: [] }))]); LD.ov = o; LD.wo = w.orders; LD.rem = r.reminders; if (X.me && X.me.role === 'hq') { try { LD.tk = (await api('/admin/support')).tickets; } catch (e) { } } };
    A.load.notif = () => L0('live');
    A.load.hassess = A.load.hequip = A.load.hconsent = () => L0('hh');
    A.load.book = () => L0('bk');
    A.load.chg = () => L0('appr');
    A.load.accept = () => L0('wo');
    A.load.after = async () => { await many('hh', 'care'); };
    A.load.wotoday = () => L0('wo');
    A.load.dash = A.load.qual = async () => { await L0('live'); };
    A.load.aieff = async () => { try { LD.ai80 = await api('/admin/ai-suggestions'); } catch (e) { LD.ai80 = { items: [], stats: { total: 0, adopt: 0, modify: 0, reject: 0, open: 0 } }; } };
    ['ph1966', 'seg', 'push', 'stamp', 'pay', 'train', 'rbac', 'load', 'adkar', 'split'].forEach(k => { A.load[k] = async () => { if (k === 'split' || k === 'load' || k === 'adkar') await L0('kpi'); }; });
    // 試點成效：原本的 kpi 載入，新分頁用同一份
    const bkLoad = A.load.bk; if (!bkLoad) { /* bk 沿用主程式載入 */ }

    // ---- 今日總覽 ----
    const v0live = V.live;
    const todayWO = () => { const o = LD.ov || {}; const t = o.today; return (Array.isArray(LD.wo) ? LD.wo : []).filter(w => (w.slot || '').slice(0, 10) === t); };
    V.live = () => {
      let h = v0live(); if (h === '<div class="panel"><div class="pb c-mu">載入中…</div></div>' || !LD.ov) return h;
      const k = LD.ov.kpi, W = todayWO();
      const pend = A.pendingApprCount();
      const nDemo = pendingDemo().length, nReal = pend - nDemo;
      const cnt = t => pendingDemo().filter(x => x.type === t).length;
      const doneW = W.filter(w => w.status === '已完成').length, runW = W.filter(w => w.status !== '已完成').length;
      const w1 = W[0];
      const aft = (k.requests_open || 0) + (k.reminders_open || 0);
      const rem = (LD.rem || []).find(r => r.status === '待處理') || (LD.rem || [])[0];
      // S132：今天要處理的事一件一行，按「處理」直接到那一件；原本 3 張卡和揪心願那一條併進來
      const go = { 現場差異: '去核准', 超額折扣: '去核准', 揪揪草稿: '看草稿' };
      const chip = (id, tab, l, n) => `<button class="b" id="${id}" data-tab="${tab}" data-a80f="${id}">${l} <b class="num">${n}</b></button>`;
      const row = (t, who, what, due, tab, btn, id) => `<div class="s132r"><span class="badge c-rd">${t}</span><span class="w"><b>${E(who)}</b>　${E(what)}</span><span class="c-mu due">${E(due)}</span><button class="b${/^今天/.test(due) ? ' pri' : ''}" data-tab="${tab}"${id ? ` data-s132ap="${id}"` : ''} aria-label="${E(t + who)}：${btn}">${btn}</button></div>`;
      const P = pendingDemo(), ap = x => row(x.type, x.household, x.sub, x.due + ' 前', 'appr', go[x.type] || '去處理', x.id);
      const L = [...P.filter(x => /^今天/.test(x.due)).map(ap),
        ...W.filter(w => w.status !== '已完成').map(w => row('今日工單', w.household, `${w.assignee || '待指派'}｜${w.status}`, '今天 ' + (w.slot || '').slice(11, 16), 'wotoday', '看工單')),
        ...P.filter(x => !/^今天/.test(x.due)).map(ap),
        ...(nReal ? [row('取消與折讓', `${nReal} 件`, '等主管核准', '', 'appr', '去核准')] : []),
        ...(k.requests_open ? [row('報修', `${k.requests_open} 件`, '等門市回覆', '', 'after', '去處理')] : []),
        ...(k.reminders_open ? [row('保養提醒', rem ? rem.household : `${k.reminders_open} 件`, rem ? `${rem.device}${rem.kind ? ' ' + rem.kind : ''}${k.reminders_open > 1 ? `（共 ${k.reminders_open} 件）` : ''}` : '', '', 'after', '去處理')] : []),
        ...(k.wishes_open ? [row('揪心願', `${k.wishes_open} 件`, '等門市回覆', '', 'wl', '去回覆')] : [])];
      const cards = `<section class="lk today3" aria-label="今天要處理" style="grid-template-columns:minmax(0,1fr)!important"><div class="panel"><div class="ph">今天要處理 <small>共 ${pend + W.filter(w => w.status !== '已完成').length + aft + (k.wishes_open || 0)} 件，急的排前面</small><span class="s132c">${chip('k-appr', 'appr', '待確認', pend)}${chip('k-wo', 'wotoday', '今日工單', W.length)}${chip('k-car', 'after', '售後待辦', aft)}${chip('k-wsh', 'wl', '揪心願', k.wishes_open)}</span></div><div class="pb">${L.join('') || '<div class="c-mu">今天沒有要處理的事</div>'}</div></div></section>`;
      h = h.replace(/<section class="lk today3"[\s\S]*?<\/section>/, cards);
      // 最近動態：最上面是林媽媽家
      const top = `<div><b>12/15 10:45</b><span><span class="badge c-mu">家庭</span> 陳小姐（第一聯絡人）｜看過現場差異｜林媽媽家<span class="c-mu">（等門市核准）</span></span></div><div><b>12/15 10:40</b><span><span class="badge c-mu">師傅</span> 吳師傅｜回報現場差異｜林媽媽家<span class="c-mu">（浴室門是推拉門，感應器改用夾式固定｜加價 NT$300）</span></span></div>`;
      h = h.replace('<div class="pb log2">', '<div class="pb log2">' + top);
      return h;
    };

    // ---- 今日工單（篩選清單）----
    const stB = s => X.stBadge(s);
    V.wotoday = () => {
      const W = todayWO();
      return `<div class="tour" style="margin-bottom:10px"><span>已篩選：今日工單（${E((LD.ov || {}).today || '')}）</span><button class="b" data-tab="wo">看全部工單</button></div>
<div class="panel"><div class="ph">今日工單 <small>${W.length} 張</small></div><div style="overflow-x:auto"><table><thead><tr><th>工單編號</th><th>家庭</th><th>類型</th><th>師傅</th><th>狀態</th><th class="r">時間</th></tr></thead><tbody>${W.map(w => `<tr><td class="id">${E(w.code)}</td><td><b>${E(w.household)}</b></td><td>${E(w.kind)}</td><td>${E(w.assignee || '—')}</td><td>${stB(w.status)}</td><td class="r">${E((w.slot || '').slice(11, 16))}</td></tr>`).join('') || '<tr><td colspan="6" class="c-mu">今天沒有排定的工單</td></tr>'}</tbody></table></div></div>`;
    };

    // ---- 待確認清單 ----
    const oldAppr = V.appr;
    const flt = () => ST.apF || '全部';
    const realPend = () => ((LD.appr || {}).items || []).filter(x => x.status === '待主管核准');
    const rows = () => {
      const R = A.APPR.filter(x => !dec(x.id)).map(x => Object.assign({}, x, { real: 0 }));
      if (false) realPend().forEach(x => R.push({ id: 'R' + x.id, rid: x.id, type: x.kind === 'cancel' ? '取消預約' : '超額折扣', household: x.household, sub: (x.order ? (x.order.no || '') + ' ' + x.order.title : x.order_id) + '（' + (x.kind === 'cancel' ? '取消已確認的預約' : '折讓超過額度') + '）', by: x.req_name || '', amt: x.kind === 'cancel' ? null : -Number(x.amount || 0), due: x.at, real: 1 }));
      return R;
    };
    const money = a => a == null ? '—' : (a < 0 ? '−' : '+') + 'NT$' + Math.abs(a).toLocaleString('en-US');
    const detail = r => {
      if (!r) return `<div class="panel"><div class="ph">詳情</div><div class="pb c-mu">目前沒有待確認的項目。</div></div>`;
      const aiBlock = r.type === '揪揪草稿' ? `<div class="v3rule" style="margin-top:10px">揪揪 AI 只寫草稿，不能發出。你決定要採用、修改後採用或不採用，決定記在 ai_suggestions。</div>` : '';
      let body;
      if (r.type === '現場差異') body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px"><div class="v3photo" style="height:120px">現場照片 1<br>浴室推拉門（吳師傅 10:38）</div><div class="v3photo" style="height:120px">現場照片 2<br>門框寬度量測</div></div>
<div class="kvl"><span>提出者</span><span>吳師傅（現場，12/15 10:40）</span><span>內容</span><span>浴室門是推拉門，原本的黏貼式感應器裝不上，改用夾式固定</span><span>加價</span><span><b class="num" style="font-size:16px">NT$300</b>（夾式支架 1 組）</span><span>第一聯絡人</span><span>陳小姐（女兒）｜10:45 已看過</span><span>影響</span><span>浴室感應器改 12/16 下午補裝，其他項目照常</span></div>
<div class="v3rule" style="margin-top:10px">規則：500 元內店員核准，超過店長核准。這筆 NT$300，王小明或林店長都可以核准（試點暫定額度）。</div>`;
      else if (r.type === '超額折扣') body = `<div class="kvl"><span>提出者</span><span>${E(r.by)}</span><span>內容</span><span>${E(r.sub)}</span><span>金額</span><span><b class="num">${E(money(r.amt))}</b></span><span>單號</span><span class="id">${E(r.code || '')}</span></div><div class="v3rule" style="margin-top:10px">規則：折讓 500 元內店員直接做，超過由店長核准。</div>`;
      else if (r.type === '揪揪草稿') body = `<div class="kvl"><span>來源</span><span>揪揪 AI（揪心願 ${E(r.code)}）</span><span>草稿</span><span>您好，我們已收到您的心願。建議在床邊加裝感應夜燈，綁定門市會與您聯繫評估。</span><span>理由</span><span>與「床邊感應夜燈」主題相似的心願有 12 件；既有商品可以滿足</span><span>信心</span><span class="num">86%</span></div>${aiBlock}`;
      else body = `<div class="kvl"><span>提出者</span><span>${E(r.by)}</span><span>內容</span><span>${E(r.sub)}</span></div>`;
      const btns = r.real ? `<div class="v3btns"><button class="b" data-apr="${r.rid}|no">退回</button><button class="b pri" data-apr="${r.rid}|ok">核准</button></div>` : r.type === '揪揪草稿' ? `<div class="v3btns"><button class="b" data-a80d="${r.id}|reject">不採用</button><button class="b" data-a80d="${r.id}|modify">修改後採用</button><button class="b pri" data-a80d="${r.id}|adopt">採用</button></div>` : `<div class="v3btns"><button class="b" data-a80d="${r.id}|no">退回</button><button class="b pri" data-a80d="${r.id}|ok">核准</button></div>`;
      const reason = r.real ? `<input data-aprn="${r.rid}" class="fld" placeholder="退回原因（按「退回」時必填）">` : `<textarea class="fld" id="a80n" rows="2" placeholder="${r.type === '揪揪草稿' ? '修改後採用時寫修改後的內容；不採用寫原因' : '例：先和陳小姐確認改期時間'}"></textarea>`;
      return `<div class="panel"><div class="ph">${E(r.type)}｜${E(r.household)} <small class="id">${E(r.code || '')}</small></div><div class="pb">${body}<div style="margin:16px 0 0"><label class="c-mu" style="font-size:13px">${r.type === '揪揪草稿' ? '修改內容或原因' : '退回原因（按「退回」時必填）'}</label>${reason}${btns}</div><div class="c-mu" style="font-size:13px;margin-top:8px">揪揪 AI 只寫草稿，不能核准；核准或退回會通知${r.type === '現場差異' ? '吳師傅與陳小姐' : '提出者'}。</div></div></div>`;
    };
    V.appr = () => {
      const D = LD.appr; if (!D) return '<div class="panel pb c-mu">載入中…</div>';
      const base = oldAppr(); const d = document.createElement('div'); d.innerHTML = base;
      const panels = [...d.children]; const rest = panels.map(p => p.outerHTML).join('');
      const all = rows(); const nReal = realPend().length; const F = flt(); const list = all.filter(r => F === '全部' || r.type === F);
      const sel = list.find(r => r.id === ST.apSel) || list[0];
      const types = ['全部', '現場差異', '超額折扣', '揪揪草稿'];
      const tabs = `<div class="v3tabs" role="tablist">${types.map(t => `<button role="tab" data-a80f2="${t}" aria-selected="${t === F}">${t} ${t === '全部' ? all.length : all.filter(r => r.type === t).length}</button>`).join('')}<span style="flex:1"></span><span class="c-mu" style="align-self:center;font-size:13px">依期限排序</span></div>`;
      const L = `<div class="panel"><div class="ph">待確認 <small>高雄民族店｜${all.length} 筆</small></div><div style="overflow-x:auto"><table class="wide"><thead><tr><th>類型</th><th>家庭</th><th>提出者</th><th class="r">金額</th><th class="r">期限</th></tr></thead><tbody>${list.map(r => `<tr data-a80sel="${r.id}" class="${sel && sel.id === r.id ? 'sel' : ''}"><td><span class="badge">${E(r.type)}</span></td><td><b>${E(r.household)}</b><div class="v3sub">${E(r.sub)}</div></td><td>${E(r.by)}</td><td class="r">${E(money(r.amt))}</td><td class="r">${E(r.due)}</td></tr>`).join('') || '<tr><td colspan="5" class="c-mu">目前沒有待確認的項目</td></tr>'}</tbody></table></div></div>`;
      const hist = (ST.hist || []);
      const histP = `<div class="panel"><div class="ph">本機示範處理紀錄 <small>上面三筆示範項目的決定</small></div><div class="pb">${hist.length ? `<table><thead><tr><th>類型</th><th>家庭</th><th>結果</th><th>處理者</th><th>原因或修改內容</th><th class="r">處理時間</th></tr></thead><tbody>${hist.map(x => `<tr><td>${E(x.type)}</td><td>${E(x.household)}</td><td><span class="badge ${x.res === '退回' || x.res === '不採用' ? 'c-mu' : 'c-ok'}">${E(x.res)}</span></td><td>${E(x.by)}</td><td>${E(x.note || '—')}</td><td class="r">${E(x.at)}</td></tr>`).join('')}</tbody></table>` : '<div class="c-mu">還沒有紀錄。</div>'}</div></div>`;
      return `${tabs}<div class="apl">${L}${detail(sel)}</div>${rest}${histP}`;
    };
    // 變更單：現場差異＋加價（從待確認清單來，唯讀摘要）
    V.chg = () => `<div class="panel"><div class="ph">變更單 <small>現場差異、加價與改約；待確認的在「待確認清單」處理</small></div><div style="overflow-x:auto"><table><thead><tr><th>工單編號</th><th>家庭</th><th>內容</th><th>提出者</th><th class="r">金額</th><th>狀態</th></tr></thead><tbody>${A.APPR.filter(x => x.type === '現場差異').map(x => { const d = dec(x.id); return `<tr><td class="id">${E(x.code)}</td><td><b>${E(x.household)}</b></td><td>${E(x.sub)}</td><td>${E(x.by)}</td><td class="r">${E(money(x.amt))}</td><td>${d ? `<span class="badge ${d.res === '核准' ? 'c-ok' : 'c-mu'}">${E(d.res)}</span>` : '<span class="badge c-am">待確認</span>'}</td></tr>`; }).join('')}</tbody></table></div><div class="pb"><button class="b" data-tab="appr">到待確認清單處理</button></div></div>`;

    // 核准、退回、採用的點擊
    document.addEventListener('click', async e => {
      const ap = e.target.closest('[data-s132ap]'); if (ap) { ST.apSel = ap.dataset.s132ap; ST.apF = '全部'; save(); }
      const s = e.target.closest('[data-a80sel]'); if (s) { ST.apSel = s.dataset.a80sel; save(); hqRender(); return; }
      const f = e.target.closest('[data-a80f2]'); if (f) { ST.apF = f.dataset.a80f2; save(); hqRender(); return; }
      const b = e.target.closest('[data-a80d]'); if (!b) return;
      const [id, d] = b.dataset.a80d.split('|'); const r = A.APPR.find(x => x.id === id); if (!r) return;
      const note = ((document.getElementById('a80n') || {}).value || '').trim(); const me = (X.me || {}).name || '';
      if ((d === 'no' || d === 'reject') && !note) { toast(d === 'no' ? '請先填退回原因' : '請先填不採用的原因'); return; }
      if (d === 'modify' && !note) { toast('修改後採用要寫修改後的內容'); return; }
      const res = { ok: '核准', no: '退回', adopt: '採用', modify: '修改後採用', reject: '不採用' }[d];
      if (r.type === '揪揪草稿') {
        try { await api('/admin/ai-suggestions', { method: 'POST', body: { source: 'wish_reply', kind: 'reply_draft', target: r.code, household_id: 6, field: 'reply', value: '您好，我們已收到您的心願。建議在床邊加裝感應夜燈，綁定門市會與您聯繫評估。', reasons: ['與床邊感應夜燈主題相似的心願 12 件', '既有商品可以滿足'], confidence: 0.86, decision: d, final_value: d === 'modify' ? note : undefined } }); } catch (er) { toast(er.message); return; }
      }
      (ST.appr = ST.appr || {})[id] = { res, note, by: me, at: now() };
      (ST.hist = ST.hist || []).unshift({ type: r.type, household: r.household, res, by: me, note, at: now() }); save();
      toast(r.type === '揪揪草稿' ? '已記錄：' + res : res === '核准' ? '已核准，通知吳師傅與陳小姐（示意）' : '已退回，提出者會看到原因（示意）');
      hqRender();
    });

    // ---- 通知 ----
    V.notif = () => { const o = LD.ov; if (!o) return '<div class="panel pb c-mu">載入中…</div>'; const N = [['待確認', A.pendingApprCount() + ' 件待確認', 'appr'], ['今日工單', todayWO().length + ' 張今日工單', 'wotoday'], ['售後待辦', ((o.kpi.requests_open || 0) + (o.kpi.reminders_open || 0)) + ' 件售後待辦', 'after'], ['揪心願', o.kpi.wishes_open + ' 件待回覆', 'wl']]; return `<div class="panel"><div class="ph">通知 <small>需要你處理的事，點了直接到清單</small></div><div class="pb">${N.map(([t, d, k]) => `<div class="kv"><span><span class="badge c-rd">${t}</span>　${E(d)}</span><button class="b" data-tab="${k}">前往</button></div>`).join('')}</div></div>`; };

    // ---- 售後待辦 ----
    V.after = () => { const R = LD.rem; if (!R) return '<div class="panel pb c-mu">載入中…</div>'; return `<div class="panel"><div class="ph">售後待辦 <small>報修、保養提醒、第 3 天、滿 1 年、滿 2 年的關心</small></div><div style="overflow-x:auto"><table><thead><tr><th>家庭</th><th>家電／設備</th><th>提醒</th><th class="r">建議日期</th><th>狀態</th><th></th></tr></thead><tbody>${R.map(r => `<tr><td><b>${E(r.household)}</b></td><td>${E(r.device)}</td><td>${E(r.kind)}<div class="v3sub">${E(r.reason || '')}</div></td><td class="r">${E((r.due || '').slice(5).replace('-', '/'))}</td><td>${stB(r.status === '待處理' ? '待指派' : '已完成').replace(/>[^<]+</, '>' + E(r.status) + '<')}</td><td class="r">${r.status === '待處理' ? `<button class="b" data-la="remdraft" data-id="${r.id}">建立工單草稿</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="c-mu">目前沒有售後待辦</td></tr>'}</tbody></table></div></div>${V.care ? V.care() : ''}`; };

    // ---- 預約（門市諮詢預約、到府工單預約）----
    V.book = () => { const B = LD.bk; if (!B) return '<div class="panel pb c-mu">載入中…</div>'; return `<div class="panel"><div class="ph">預約 <small>家人在 App 預約門市諮詢；指派在「調度板」</small></div><div style="overflow-x:auto"><table><thead><tr><th>預約編號</th><th>家庭</th><th>類型</th><th>門市店員</th><th>狀態</th><th class="r">時段</th></tr></thead><tbody>${B.consults.map(b => `<tr><td class="id">${E(b.code)}</td><td><b>${E(b.household)}</b></td><td>${E(b.kind)}</td><td>${E(b.assignee || '—')}</td><td>${stB(b.status)}</td><td class="r">${E(b.label)}</td></tr>`).join('')}</tbody></table></div><div class="pb"><button class="b" data-tab="bk">到調度板指派</button> <button class="b" data-tab="svc">看訂單（服務單與同意）</button></div></div>`; };

    // ---- 完工驗收 ----
    V.accept = () => { const O = LD.wo; if (!Array.isArray(O)) return '<div class="panel pb c-mu">載入中…</div>'; const F = O.filter(o => o.kind === '到府安裝'); return `<div class="panel"><div class="ph">完工驗收 <small>近照、5 秒測試影片、保固序號三樣齊了才能結案</small></div><div style="overflow-x:auto"><table><thead><tr><th>工單編號</th><th>家庭</th><th>師傅</th><th>狀態</th><th>驗收</th></tr></thead><tbody>${F.map(o => `<tr><td class="id">${E(o.code)}</td><td><b>${E(o.household)}</b></td><td>${E(o.assignee || '—')}</td><td>${stB(o.status)}</td><td>${o.status === '已完成' ? '<span class="badge c-ok">長輩已驗收</span>' : '<span class="badge c-mu">尚未完工</span>'}</td></tr>`).join('')}</tbody></table></div></div>`; };

    // ---- 營運儀表板、服務品質 ----
    const pickPanels = (h, titles) => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('.panel')].filter(p => titles.some(t => (p.querySelector('.ph') || {}).textContent && p.querySelector('.ph').textContent.includes(t))).map(p => p.outerHTML).join(''); };
    V.dash = () => { if (!LD.ov) return '<div class="panel pb c-mu">載入中…</div>'; return `<div class="grid2">${pickPanels(v0live(), ['服務漏斗', '試點指標'])}</div>`; };
    V.qual = () => { if (!LD.ov) return '<div class="panel pb c-mu">載入中…</div>'; const W = Array.isArray(LD.wo) ? LD.wo : [], fin = W.filter(x => x.kind === '到府安裝' && x.status === '已完成'), fp = fin.filter(x => !(x.log || []).some(l => /退回/.test(l.action || ''))).length; return `<div class="panel"><div class="ph">服務品質 <small>由師傅 App 驗收紀錄計算</small></div><div class="pb"><div class="kv"><span>長輩驗收一次通過率</span><b>${fin.length ? Math.round(fp / fin.length * 100) + '%' : '—'}</b></div><div class="kv"><span>樣本數（已完工）</span><b>${fin.length} 張</b></div><div class="kv"><span>家人完成 AR 量測＋診斷平均</span><b>${Math.floor(LD.ov.kpi.diag.avg / 60)} 分 ${String(LD.ov.kpi.diag.avg % 60).padStart(2, '0')} 秒</b></div></div></div>`; };
    // ---- AI 成效 ----
    V.aieff = () => { const D = LD.ai80; if (!D) return '<div class="panel pb c-mu">載入中…</div>'; const s = D.stats; const lab = { adopt: '採用', modify: '修改後採用', reject: '不採用' }; return `<section class="lk" style="grid-template-columns:repeat(4,minmax(0,1fr))">${[['AI 建議（已決定）', s.total], ['採用', s.adopt], ['修改後採用', s.modify], ['不採用', s.reject]].map(([l, n]) => `<div class="panel kpi" style="padding:16px"><div class="l">${l}</div><div class="n">${n}</div></div>`).join('')}</section><div class="panel"><div class="ph">AI 建議與人的決定 <small>揪揪只建議，決定一律由人；紀錄存在 ai_suggestions</small></div><div style="overflow-x:auto"><table class="wide"><thead><tr><th>來源</th><th>種類</th><th>對象</th><th>決定</th><th>最後內容</th><th>決定者</th><th class="r">決定時間</th></tr></thead><tbody>${D.items.map(x => `<tr><td>${E(x.source)}</td><td>${E(x.kind)}</td><td class="id">${E(x.target)}</td><td><span class="badge ${x.decision === 'reject' ? 'c-mu' : 'c-ok'}">${E(lab[x.decision] || x.decision || '')}</span></td><td>${E(x.final_value || '—')}</td><td>${E(x.decided_by || '')}</td><td class="r">${E((x.decided_at || '').slice(5, 16))}</td></tr>`).join('') || '<tr><td colspan="7" class="c-mu">還沒有紀錄。到「待確認清單」、「調度板」或「系統設定 › 常見問題」按採用或不採用，這裡就會出現。</td></tr>'}</tbody></table></div></div>`; };

    // ---- 擴展期尚未開放的頁 ----
    const soon = { ph1966: ['長照 1966 說明紀錄', '家人問到時門市說明長照 1966；不轉介、不代辦', '試點先由門市店員口頭說明；進度在「家庭檔案」同意紀錄旁記錄'], seg: ['分群', '依家庭階段分群，只看統計，不匯名單', '試點先看「今日總覽」的服務漏斗'], push: ['推播規則', '保養到期、換機評估、心願達標通知的版本與規則', '試點的通知規則在「系統設定」的關懷判斷規則'], stamp: ['周邊好禮', '揪居家周邊好禮兌換與回家積木點數', '試點的點數與留言在「評價回饋」底下的「點數與留言」'], pay: ['收款對帳', '門市日結與差異對帳（財務角色）', '試點付款由 POS 同步，訂單在「訂單」查看'], train: ['培訓與認證', '門市店員居安規劃認證、師傅揪夜安認證與課程', '認證資料取自教育訓練系統（示意）'] };
    Object.entries(soon).forEach(([k, [n, d, alt]]) => { V[k] = () => `<div class="panel"><div class="ph">${n} <span class="badge c-mu">功能擴展中，敬請期待</span></div><div class="pb"><p style="margin:0 0 8px">${d}。</p><p class="c-mu" style="margin:0">試點期先不開放這一頁。${alt}。</p></div></div>`; });
    V.rbac = () => A.rbacView();
    if (A.initDP) A.initDP(X);
    if (A.initHH) A.initHH(X);
    if (A.initKMS) A.initKMS(X);
    if (A.initCost) A.initCost(X);
    if (A.initBI) A.initBI(X);
    if (A.initPF) A.initPF(X);
    if (A.initLine) A.initLine(X);
    if (A.initPS) A.initPS(X);
    if (A.initSP) A.initSP(X);
    if (A.initFX) A.initFX(X);
    if (A.initNum) A.initNum(X);
    X.nav();
  };
})();
