// 揪居家｜S101～S104 數據分析（2026/12/17 使用者確認示意 S101 v2、S102 v1、S103 v1、S104 v6，照這樣改）
// 本檔：營運儀表板（預設＋自選模組、連動篩選、編輯版面）、公式與預測（資料推估公式、回測後才套用）、問揪揪（選取文字討論）。
// 趨勢探索、分析工作區、熱區地圖在 adm-bi2.js。數字都是示範資料〔假設〕；只有「定義」（成交、準時的算法）固定，其他都可調整。
// 版面、公式版本、問揪揪草稿先存在本機（jjj_bi），之後接 Supabase（jjj schema）時沿用同樣的欄位。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const KEY = 'jjj_bi';
  const B = A.bi = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(B)); } catch (e) { } };
  A.biSave = save;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n).toLocaleString('en-US');

  A.css(`
.bi{--bi1:#f2e9f0;--bi2:#d9bfd5;--bi3:#b98fb3;--bi4:#8f5d8a;--bi5:#5e3360;--biai:#6b5fa8}
.bi .g12{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin-bottom:12px}
.bi .g12>.panel{margin:0}
.bi .s3{grid-column:span 3}.bi .s4{grid-column:span 4}.bi .s5{grid-column:span 5}.bi .s8{grid-column:span 8}.bi .s9{grid-column:span 9}.bi .s12{grid-column:span 12}
@media (max-width:1100px){.bi .s3,.bi .s4,.bi .s5,.bi .s8,.bi .s9{grid-column:span 12}}
.bi .pb{padding:16px}
.bi .bitb{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.bi .seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--card)}
.bi .seg button{padding:5px 11px;font-size:13px;border-left:1px solid var(--line);color:var(--ink)}.bi .seg button:first-child{border-left:0}
.bi .seg button[aria-pressed=true]{background:var(--side);color:#fff}
.bi .pill{border:1px solid var(--line);border-radius:8px;padding:5px 10px;font-size:13px;background:var(--card)}
.bi .link{background:var(--side);color:#fff;border-radius:8px;padding:5px 10px;font-size:13px;display:inline-flex;gap:8px;align-items:center}
.bi .link button{color:#ddd}
.bi .k .l{color:var(--muted);font-size:13px}.bi .k .v{font-size:28px;font-weight:700;margin:2px 0;font-variant-numeric:tabular-nums}.bi .k .v small{font-size:14px;font-weight:500;margin-left:4px}.bi .k .x{font-size:13px;color:var(--muted)}
.bi .tg{display:inline-block;font-size:11px;border-radius:4px;padding:1px 6px;white-space:nowrap;font-weight:500}
.bi .tg.def{background:var(--head);color:var(--muted);border:1px solid var(--line)}.bi .tg.fx{background:var(--side);color:#fff}.bi .tg.ai{border:1px solid var(--biai);color:var(--biai)}
.bi .tags{display:inline-flex;gap:4px;margin-left:auto}
.bi .ph small{font-weight:400;color:var(--muted);margin-left:6px}
.bi .hb{display:grid;grid-template-columns:84px 1fr 52px;gap:8px;align-items:center;font-size:13px;padding:5px 4px;border-radius:6px;cursor:pointer;width:100%;text-align:left}
.bi .hb:hover,.bi .hb.on{background:rgba(31,111,209,.08)}
.bi .hb i{display:block;height:10px;border-radius:3px;background:var(--bi4)}.bi .hb .tr{background:var(--head);border-radius:3px}
.bi .hb b{text-align:right;font-variant-numeric:tabular-nums}
.bi .dim{opacity:.35}
.bi .note{font-size:12.5px;color:var(--muted);margin-top:8px;line-height:1.6}
.bi .aibox{background:rgba(107,95,168,.08);border-radius:8px;padding:8px 10px;font-size:13px}.bi .aibox em{font-style:normal;color:var(--biai);font-weight:700}
.bi table.t{width:100%;border-collapse:collapse;font-size:13px}.bi table.t th{font-weight:500;color:var(--muted);text-align:left;padding:7px 8px;border-bottom:1px solid var(--line)}.bi table.t td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}
.bi table.t td.r,.bi table.t th.r{text-align:right;font-variant-numeric:tabular-nums}
.bi .warn{border:1px solid #f0b6c6;background:rgba(212,0,60,.05);border-radius:8px;padding:10px 12px;font-size:13.5px;margin-bottom:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.bi .warn b{color:var(--brand)}
.bi .steps{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bi .steps .ln{flex:1;min-width:16px;height:1px;background:var(--line)}
.bi .st{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:600}.bi .st small{display:block;font-weight:400;color:var(--muted);font-size:12px}
.bi .mods{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.bi .mod{border:1px solid var(--line);border-radius:8px;padding:10px 12px;display:flex;gap:8px;align-items:flex-start;font-size:13px;cursor:pointer;text-align:left;background:var(--card)}
.bi .mod b{display:block}.bi .mod.lock{background:var(--head);cursor:default}.bi .mod input{margin-top:3px}
#biAsk{position:fixed;right:0;top:0;bottom:0;width:420px;max-width:100%;background:var(--card);border-left:1px solid var(--line);box-shadow:-10px 0 24px rgba(0,0,0,.12);z-index:60;display:flex;flex-direction:column}
#biAsk[hidden]{display:none}
#biAsk .h{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--line)}#biAsk .h b{font-size:16px}#biAsk .h .c-mu{font-size:12px}
#biAsk .m{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:12px;font-size:13.5px}
#biAsk .q{border-left:3px solid #8fb4ea;background:rgba(31,111,209,.07);padding:8px 10px;font-size:12.5px;border-radius:4px}
#biAsk .u{align-self:flex-end;background:var(--side);color:#fff;padding:8px 12px;border-radius:12px 12px 2px 12px;max-width:85%}
#biAsk .a{background:rgba(107,95,168,.08);padding:12px;border-radius:12px 12px 12px 2px;line-height:1.65}
#biAsk .a .ev{font-size:12px;color:var(--muted);margin-top:6px}
#biAsk .biar{display:flex;gap:8px;align-items:flex-start}#biAsk .biar>.a{flex:1;min-width:0}#biAsk .av{width:36px;height:36px;border-radius:50%;object-fit:cover;flex:none;margin-top:2px;box-shadow:0 0 0 1px var(--line)}#biAsk .h .av{width:32px;height:32px;margin:0}
#biAsk form{display:flex;gap:8px;padding:12px 16px;border-top:1px solid var(--line)}#biAsk form input{flex:1}
#biChip{position:fixed;z-index:61;background:var(--side);color:#fff;border-radius:8px;font-size:13px;padding:6px 12px;box-shadow:0 4px 14px rgba(0,0,0,.2)}
#biChip[hidden]{display:none}
`);

  // ---- 示範資料〔假設〕：高雄三民區三家試點門市，9～12 月 ----
  const STORES = [
    { n: '民族店', ev: 128, deal: 52, ontime: 94, grp: 62, tech: [['吳師傅', 92], ['陳師傅', 78], ['林師傅', 71]] },
    { n: '澄清店', ev: 96, deal: 34, ontime: 91, grp: 48, tech: [['蔡師傅', 84], ['郭師傅', 66]] },
    { n: '三民中華店', ev: 88, deal: 22, ontime: 88, grp: 41, tech: [['黃師傅', 73], ['許師傅', 58]] },
  ];
  A.BI_STORES = STORES;
  const WEEKS = ['9/1', '9/8', '9/15', '9/22', '9/29', '10/6', '10/13', '10/20', '10/27', '11/3', '11/10', '11/17', '11/24', '12/1', '12/8', '12/15'];
  const EV = [14, 15, 17, 16, 18, 19, 21, 20, 22, 21, 23, 25, 24, 26, 27, 25];
  const DEAL = [4, 5, 5, 6, 6, 6, 7, 7, 8, 7, 8, 9, 9, 9, 10, 9];
  const FC = [26, 27, 28];
  const share = n => { const s = STORES.find(x => x.n === n); const t = STORES.reduce((a, x) => a + x.ev, 0); return s ? s.ev / t : 1; };
  const BRK = { 25: 53, 20: 76, 30: 41 };

  // ---- 共用小元件 ----
  const seg = (name, opts, cur) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-bi-set="${name}|${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;
  A.biSeg = seg;
  const tags = (...t) => `<span class="tags">${t.map(x => x === 'def' ? '<span class="tg def" title="算法固定，各店一致">定義</span>' : x === 'ai' ? '<span class="tg ai">揪揪</span>' : `<span class="tg fx" title="由資料推估、回測後套用">公式 ${esc(x)}</span>`).join('')}</span>`;
  A.biTags = tags;
  const fv = () => B.fv || 'v2';
  // 折線圖：series=[{d:[], c, dash, w}]，可加預測與事件帶
  const line = (labels, series, { h = 220, bands = [], max } = {}) => {
    const W = 760, H = h, L = 36, R = 56, T = 12, Bt = 26, n = labels.length;
    const all = series.flatMap(s => s.d.filter(v => v != null)); const M = max || Math.ceil(Math.max(...all) * 1.15 / 5) * 5;
    const x = i => L + i * (W - L - R) / (n - 1), y = v => T + (H - T - Bt) * (1 - v / M);
    let g = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" font-size="11" fill="currentColor">`;
    bands.forEach(([a, b, t]) => { g += `<rect x="${x(a)}" y="${T}" width="${x(b) - x(a)}" height="${H - T - Bt}" fill="rgba(31,111,209,.08)"/><text x="${x(a) + 4}" y="${H - Bt - 6}" fill="#1f6fd1">${esc(t)}</text>`; });
    [0, .5, 1].forEach(f => { const v = Math.round(M * f); g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" opacity=".6">${v}</text>`; });
    const stp = Math.ceil(n / 8); labels.forEach((t, i) => { if ((i % stp === 0 && n - 1 - i >= stp / 2) || i === n - 1) g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" opacity=".6">${esc(t)}</text>`; });
    const used = []; series.forEach(s => { const pts = s.d.map((v, i) => v == null ? null : `${x(i).toFixed(1)},${y(v).toFixed(1)}`).filter(Boolean).join(' '); g += `<polyline points="${pts}" fill="none" stroke="${s.c}" stroke-width="${s.w || 2.2}" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`; const li = s.d.length - 1 - [...s.d].reverse().findIndex(v => v != null); let ly = y(s.d[li]) + 4; while (used.some(u => Math.abs(u - ly) < 12)) ly += 12; used.push(ly); if (s.lab) g += `<text x="${x(li) + 5}" y="${ly}" fill="${s.c}" font-weight="700">${esc(s.lab)}</text>`; });
    return g + '</svg>';
  };
  A.biLine = line;

  // ---- 模組庫：預設（鎖住）＋自選 ----
  const MODS = [
    ['kpi', 'KPI 四格', '評估、成交、準時、每組貢獻', 1], ['trend', '評估與成交趨勢', '含公式預測', 1], ['funnel', '服務漏斗', '原有的五關漏斗', 1],
    ['stores', '門市比較', '點一家，整頁連動', 1], ['cap', '師傅產能', '本週排班使用率', 1], ['gate', '停損與打平', '組數尺', 1], ['todo', '今天要處理', '揪揪排好的待辦', 1], ['pilot', '試點指標', '原有的試點指標', 1],
    ['f1', '報價跟進', '送出 3 天沒回覆的報價'], ['f2', '換機名單', '家電滿 8 年的家庭數'], ['f3', '風險分數前後', '改善前後的居家風險分數'], ['f4', '評估抽查', '店長抽查評估品質'],
    ['f5', '應收帳齡', '未收款依天數分組'], ['f6', '異常警示', '數字突然變化的提醒'], ['trendmini', '趨勢熱詞', '本週上升最多的搜尋詞'], ['heatmini', '熱區排行', '評估數前 5 名的里'],
    ['aieff', 'AI 採用率', '揪揪建議被採用的比例'], ['wish', '揪心願回覆', '待回覆與平均回覆時間'],
  ];
  const layer = () => B.layer || '總部';
  const myMods = () => { const L = (B.mods || {})[layer()]; return L || ['f1', 'f6']; };

  A.initBI = function (X) {
    const { V, TABS, LIVE, LD, api, toast, hqRender } = X;
    const addT = (k, n) => { if (!TABS.some(t => t[0] === k)) TABS.push([k, n, 0]); if (!LIVE.includes(k)) LIVE.push(k); };
    [['formula', '公式與預測'], ['trend', '趨勢探索'], ['heat', '熱區地圖'], ['ws', '分析工作區']].forEach(([k, n]) => addT(k, n));
    ['formula', 'trend', 'heat', 'ws'].forEach(k => { A.load[k] = async () => { }; });
    const rerender = () => { const y = window.scrollY; hqRender(); window.scrollTo(0, y); };
    A.biRerender = rerender;
    const v0dash = V.dash;

    // ---------- 營運儀表板 ----------
    const kpi = (l, v, unit, x, t) => `<div class="panel s3"><div class="pb k"><div style="display:flex;align-items:center;gap:6px"><span class="l">${l}</span>${t}</div><div class="v">${v}<small>${unit}</small></div><div class="x">${x}</div></div></div>`;
    const modCard = k => {
      const m = MODS.find(x => x[0] === k); if (!m) return '';
      const body = {
        f1: `<table class="t"><tr><th>家庭</th><th>報價</th><th class="r">天數</th></tr><tr><td>黃先生家</td><td>夜燈＋扶手</td><td class="r">5</td></tr><tr><td>周先生家</td><td>浴室止滑</td><td class="r">4</td></tr><tr><td>何小姐家</td><td>揪夜安組合</td><td class="r">3</td></tr></table>`,
        f2: `<div class="k"><div class="v">37<small>戶</small></div><div class="x">冷氣或冰箱滿 8 年；名單只給店長看</div></div>`,
        f3: `<div class="k"><div class="v"><span class="g20old" style="font-size:.6em">62</span>31<small>分</small></div><div class="x">已完工 18 戶的平均風險分數（越低越安全）</div></div>`,
        f4: `<div class="k"><div class="v">12<small>／15 件合格</small></div><div class="x">本月抽查；不合格 3 件已退回補拍</div></div>`,
        f5: `<table class="t"><tr><th>天數</th><th class="r">筆數</th><th class="r">金額</th></tr><tr><td>30 天內</td><td class="r">8</td><td class="r">NT$41,200</td></tr><tr><td>31～60 天</td><td class="r">2</td><td class="r">NT$9,800</td></tr><tr><td>60 天以上</td><td class="r">0</td><td class="r">—</td></tr></table>`,
        f6: `<div class="aibox"><em>澄清店</em> 本週評估數比過去 4 週平均少 <b style="color:var(--brand)">32%</b>，主因是週三、週四沒有排門市活動。</div>`,
        trendmini: `<div class="k"><div class="x">本週上升：浴室跌倒 ▲48、夜燈 ▲31、扶手 ▲12</div></div><button class="b" data-tab="trend" style="margin-top:8px">看趨勢探索</button>`,
        heatmini: `<div class="x" style="font-size:13px;line-height:1.8">寶業里 251｜十全里 207｜豐裕里 204｜德北里 198｜灣愛里 196</div><button class="b" data-tab="heat" style="margin-top:8px">看熱區地圖</button>`,
        aieff: `<div class="k"><div class="v">68<small>%</small></div><div class="x">本月揪揪建議 41 則：採用 28、修改後採用 6、不採用 7</div></div>`,
        wish: `<div class="k"><div class="v">3<small>則待回覆</small></div><div class="x">平均 6 小時內回覆</div></div>`,
      }[k] || '';
      return `<div class="panel s4"><div class="ph">${esc(m[1])} <small>${esc(m[2])}</small><span class="tg def">自選</span></div><div class="pb">${body}</div></div>`;
    };
    V.dash = () => {
      const base = v0dash(); if (!LD.ov) return base;
      const st = B.store, f = st ? share(st) : 1, S = st ? STORES.filter(s => s.n === st) : STORES;
      const ev = S.reduce((a, s) => a + s.ev, 0), deal = S.reduce((a, s) => a + s.deal, 0), on = Math.round(S.reduce((a, s) => a + s.ontime * s.ev, 0) / ev), grp = S.reduce((a, s) => a + s.grp, 0);
      const m = String(B.margin || 25), brk = BRK[m] * S.length, contrib = { 20: 650, 25: 933, 30: 1216 }[m];
      const pk = (t) => { const d = document.createElement('div'); d.innerHTML = base; const p = [...d.querySelectorAll('.panel')].find(p => (p.querySelector('.ph') || {}).textContent && p.querySelector('.ph').textContent.includes(t)); if (!p) return ''; const h = p.querySelector('.ph'); if (h) h.remove(); return p.innerHTML; };
      const sc = v => v.map(x => Math.round(x * f));
      const evs = sc(EV), dls = sc(DEAL), fcs = FC.map(x => Math.round(x * f));
      const L = [...WEEKS, '12/22', '12/29', '1/5'];
      const tr = line(L, [{ d: [...evs, null, null, null], c: 'var(--bi4)', lab: '評估' }, { d: [...Array(15).fill(null), evs[15], ...fcs], c: 'var(--bi4)', dash: 1, lab: '預測' }, { d: [...dls, null, null, null], c: '#1f6fd1', lab: '成交' }], { h: 230 });
      const maxEv = Math.max(...STORES.map(s => s.ev));
      const stores = STORES.map(s => `<button class="hb ${st === s.n ? 'on' : ''} ${st && st !== s.n ? 'dim' : ''}" data-bi-set="store|${st === s.n ? '' : s.n}"><span>${s.n}</span><span class="tr"><i style="width:${s.ev / maxEv * 100}%"></i></span><b>${s.ev}</b></button>`).join('');
      const techs = S.flatMap(s => s.tech.map(t => [t[0], t[1], s.n]));
      const cap = techs.map(([n, u, s]) => `<div class="hb" style="cursor:default"><span>${n}</span><span class="tr"><i style="width:${u}%;background:${u >= 90 ? 'var(--brand)' : 'var(--bi3)'}"></i></span><b>${u}%</b></div>`).join('');
      const gmax = Math.max(grp, brk) * 1.3, gx = v => Math.min(100, v / gmax * 100);
      const gate = `<div style="position:relative;height:56px;margin:18px 4px 6px"><div style="position:absolute;left:0;right:0;top:22px;height:10px;background:var(--head);border-radius:5px"></div><div style="position:absolute;left:0;top:22px;height:10px;width:${gx(grp)}%;background:${grp >= brk ? 'var(--bi4)' : 'var(--brand)'};border-radius:5px"></div>
<div style="position:absolute;left:${gx(brk)}%;top:12px;height:30px;border-left:2px solid var(--ink)"></div><div style="position:absolute;left:${gx(brk)}%;top:-4px;transform:translateX(-50%);font-size:12px;white-space:nowrap">打平 ${brk} 組</div>
<div style="position:absolute;left:${gx(20 * S.length)}%;top:12px;height:30px;border-left:2px dashed var(--brand)"></div><div style="position:absolute;left:${gx(20 * S.length)}%;top:44px;transform:translateX(-50%);font-size:12px;color:var(--brand);white-space:nowrap">停損 ${20 * S.length}</div></div>
<div class="k"><div class="v">${grp}<small>組／月</small></div><div class="x">毛利率 ${m}%（總部設定），每組貢獻 NT$${fmt(contrib)}</div></div><div style="margin-top:8px">${seg('margin', [[20, '20%'], [25, '25%'], [30, '30%']], m)}</div>`;
      const todo = `<table class="t"><thead><tr><th>要做的事</th><th>家庭／門市</th><th>期限</th><th>揪揪的建議</th><th></th></tr></thead><tbody>
<tr><td>報價 5 天沒回覆</td><td>黃先生家｜民族店</td><td>今天</td><td><div class="aibox">先打電話問<em>扶手位置</em>，上次評估家人對牆面材質有疑問。</div></td><td><button class="b" data-tab="pkp">去報價</button></td></tr>
<tr><td>吳師傅本週排滿 92%</td><td>民族店</td><td>明天前</td><td><div class="aibox">週四兩件改給<em>林師傅</em>（71%），路程多 6 分鐘。</div></td><td><button class="b" data-tab="bk">去調度板</button></td></tr>
<tr><td>澄清店評估數下滑</td><td>澄清店</td><td>本週</td><td><div class="aibox">週三補一場<em>樂齡講座</em>，去年同期講座帶來 9 件評估。</div></td><td><button class="b" data-tab="kidkpi">去活動</button></td></tr>
</tbody></table><div class="note">揪揪只排順序和寫建議，要不要做由你決定；按鈕帶你到對應的頁。</div>`;
      const pilot = pk('試點指標');
      const mods = myMods().filter(k => MODS.some(x => x[0] === k && !x[3]));
      const linkPill = st ? `<span class="link">連動中：${esc(st)}<button data-bi-set="store|" aria-label="清除連動">✕</button></span>` : '';
      return `<div class="bi" id="biDash"><div class="bitb"><span class="pill">期間 <b>9～12 月</b></span><span class="pill">版面 <b>${esc(layer())}</b></span>${linkPill}<span style="flex:1"></span><button class="b" data-bi-edit="1">編輯版面</button><button class="b" data-bi-ask="">問揪揪</button></div>
${B.edit ? editPanel() : ''}
<div class="g12">${kpi('本月評估數', ev, '件', `比上月 ▲${Math.round(ev * .09)}｜目標 ${Math.round(320 * f)}`, tags('def'))}${kpi('成交率', Math.round(deal / ev * 100), '%', `成交 ${deal} 件`, tags('def'))}${kpi('準時完工率', on, '%', '師傅到場晚 15 分鐘以內算準時', tags('def'))}${kpi('每組貢獻', 'NT$' + fmt(contrib), '', `毛利率 ${m}%`, tags(fv()))}</div>
<div class="g12"><div class="panel s8"><div class="ph">評估與成交趨勢 <small>每週；虛線是公式 ${fv()} 的預測</small>${tags(fv(), 'ai')}</div><div class="pb">${tr}<div class="note">預測用的公式在「公式與預測」由資料推估、回測後才套用；想換版本到那一頁。<button class="b" data-tab="formula" style="margin-left:6px">看公式</button></div></div></div>
<div class="panel s4"><div class="ph">服務漏斗 <small>原有五關</small></div>${pk('服務漏斗') || '<div class="pb c-mu">載入中…</div>'}</div></div>
<div class="g12"><div class="panel s4"><div class="ph">門市比較 <small>點一家，整頁連動</small></div><div class="pb">${stores}<div class="note">評估數（件）；再點一次取消。</div></div></div>
<div class="panel s5"><div class="ph">師傅產能 <small>本週排班使用率</small></div><div class="pb">${cap}<div class="note">超過 90% 標紅，代表下週容易延誤。</div></div></div>
<div class="panel s3"><div class="ph">停損與打平 <small>組數尺</small></div><div class="pb">${gate}</div></div></div>
<div class="g12"><div class="panel s12"><div class="ph">今天要處理 <small>揪揪依急迫程度排序</small>${tags('ai')}</div><div class="pb">${todo}</div></div></div>
${mods.length ? `<div class="g12">${mods.map(modCard).join('')}</div>` : ''}
${pilot ? `<div class="panel"><div class="ph">試點指標 <small>原有</small></div>${pilot}</div>` : ''}
<div class="note">選取任何一段文字，會出現「問揪揪」，可以拿那段文字和揪揪討論；揪揪的回答只存草稿，不會改任何數字。</div></div>`;
    };
    const editPanel = () => {
      const mine = myMods();
      return `<div class="panel" id="biEdit"><div class="ph">編輯版面 <small>預設模組固定顯示；自選模組勾了就加在下方</small><button class="b" data-bi-edit="0">完成</button></div><div class="pb">
<div class="bitb"><span class="c-mu" style="font-size:13px">版面</span>${seg('layer', [['總部', '總部（所有人預設）'], ['店長', '店長'], ['我的', '我的']], layer())}<span class="c-mu" style="font-size:12.5px">總部版面只有總部能改；店長、我的只影響自己。</span></div>
<div class="mods">${MODS.map(([k, n, d, lock]) => lock ? `<div class="mod lock"><input type="checkbox" checked disabled><span><b>${esc(n)}</b><span class="c-mu">${esc(d)}｜預設</span></span></div>` : `<label class="mod"><input type="checkbox" data-bi-mod="${k}" ${mine.includes(k) ? 'checked' : ''}><span><b>${esc(n)}</b><span class="c-mu">${esc(d)}</span></span></label>`).join('')}</div></div></div>`;
    };

    // ---------- 公式與預測 ----------
    const VERS = [
      { v: 'v1', vars: '過去 4 週平均', mape: 18, n: 12, when: '9 月', st: '已停用' },
      { v: 'v2', vars: '過去 4 週平均＋門市活動場次＋寒流週', mape: 11, n: 16, when: '10 月', st: '使用中' },
      { v: 'v3', vars: 'v2＋保養到期戶數＋揪揪推播點開數', mape: 6, n: 16, when: '12/15 推估', st: '待確認' },
    ];
    const IMP = [['門市活動場次', 34], ['過去 4 週平均', 27], ['保養到期戶數', 18], ['寒流週', 12], ['揪揪推播點開數', 9]];
    V.formula = () => {
      const cur = fv(), step = cur === 'v3' ? 5 : 4;
      const ST5 = [['整理資料', '9～12 月 16 週'], ['找變數', '5 個有關的變數'], ['推估公式', 'v3'], ['回測', '誤差 6%'], ['確認套用', cur === 'v3' ? '已套用' : '等總部確認']];
      const steps = `<div class="steps">${ST5.map(([t, d], i) => `${i ? '<span class="ln"></span>' : ''}<span class="st">${A.pc(i + 1, i + 1 < step ? 'dn' : i + 1 === step ? 'on' : '')}<span>${t}<small>${d}</small></span></span>`).join('')}</div>`;
      const act = [3, 4, 5, 4, 6, 7, 8, 7, 9, 8, 9, 10, 10, 10, 11, 10];
      const p2 = [3, 4, 4, 5, 5, 6, 7, 8, 8, 9, 8, 9, 11, 11, 10, 11], p3 = [3, 4, 5, 5, 6, 7, 7, 7, 9, 8, 9, 10, 10, 11, 11, 10];
      const chart = line(WEEKS, [{ d: act, c: 'var(--ink)', lab: '實際' }, { d: p2, c: '#9AA0A6', dash: 1, lab: 'v2' }, { d: p3, c: 'var(--bi4)', dash: 1, lab: 'v3' }], { h: 200 });
      const hist = (B.fhist || []).map(h => `<tr><td>${esc(h.t)}</td><td>${esc(h.who)}</td><td>${esc(h.what)}</td></tr>`).join('');
      return `<div class="bi" id="biFormula">
${cur !== 'v3' ? `<div class="warn">${A.pc('!', '')}<span>成交組數最近 4 週的實際值比 v2 的預測<b>平均高 14%</b>，超過 10% 的提醒線。揪揪已用新資料推估出 v3，回測誤差比 v2 低。</span><span style="flex:1"></span><button class="b" data-bi-fx="v3">確認套用 v3</button></div>` : `<div class="note" style="margin:0 0 12px">目前使用 v3；如果之後誤差又超過 10%，這裡會再提醒。<button class="b" data-bi-fx="v2" style="margin-left:6px">改回 v2</button></div>`}
<div class="panel"><div class="ph">預測成交組數的公式 <small>公式由資料推出來，回測沒問題才套用；只有「成交」的定義固定</small></div><div class="pb">${steps}</div></div>
<div class="g12"><div class="panel s8"><div class="ph">回測：用過去的資料檢查預測準不準 <small>9～12 月，每週成交組數</small></div><div class="pb">${chart}<div class="note">誤差用平均絕對百分比誤差（MAPE）：越小越準。</div></div></div>
<div class="panel s4"><div class="ph">哪些變數影響最大 <small>v3</small>${tags('ai')}</div><div class="pb">${IMP.map(([n, v]) => `<div class="hb" style="cursor:default;grid-template-columns:110px 1fr 40px"><span>${n}</span><span class="tr"><i style="width:${v / 34 * 100}%"></i></span><b>${v}%</b></div>`).join('')}<div class="note">樣本 16 週、5 個變數，每個變數約 3 週資料；試點期最多用 5 個變數，避免公式只是剛好配合舊資料。</div></div></div></div>
<div class="panel"><div class="ph">公式版本</div><div class="pb"><table class="t"><thead><tr><th>版本</th><th>用了哪些變數</th><th class="r">回測誤差</th><th class="r">樣本週數</th><th>推出時間</th><th>狀態</th></tr></thead><tbody>${VERS.map(x => `<tr><td><b>${x.v}</b></td><td>${x.vars}</td><td class="r">${x.mape}%</td><td class="r">${x.n}</td><td>${x.when}</td><td>${x.v === cur ? '<b>使用中</b>' : x.v === 'v3' ? '待確認' : '已停用'}</td></tr>`).join('')}</tbody></table>
${hist ? `<div class="note" style="margin-top:12px">套用紀錄</div><table class="t"><tbody>${hist}</tbody></table>` : ''}</div></div>
<div class="panel"><div class="ph">可以推估的公式 <small>分三期開放，企業可自行調整變數與門檻</small></div><div class="pb"><table class="t"><thead><tr><th style="width:110px">期</th><th>公式</th><th>主要變數</th><th>誰確認</th></tr></thead><tbody>
<tr><td>試點（3 店）</td><td>成交組數、師傅需求人數</td><td>活動場次、季節、保養到期戶數</td><td>總部</td></tr>
<tr><td>擴展（20 店）</td><td>各店打平組數、換機需求、報價成交機率</td><td>家電年齡、評估風險分數、報價金額</td><td>總部＋區域主管</td></tr>
<tr><td>延伸（全台）</td><td>新店選址分數、旺季人力</td><td>65 歲以上人口、門市車程圈、趨勢熱詞</td><td>總部</td></tr></tbody></table>
<div class="note">流程參考 CRISP-DM（整理資料、建模、評估、上線）；預測誤差依 Hyndman 與 Athanasopoulos（2021）的回測做法；數字偏移提醒依 Gama 等（2014）概念漂移。</div></div></div></div>`;
    };

    // ---------- 點擊 ----------
    document.addEventListener('click', e => {
      const s = e.target.closest('[data-bi-set]');
      if (s && s.closest('.bi')) { const [k, v] = s.dataset.biSet.split('|'); B[k] = v || null; save(); rerender(); if (A.biAfter) A.biAfter(k); return; }
      const ed = e.target.closest('[data-bi-edit]'); if (ed) { B.edit = ed.dataset.biEdit === '1'; save(); rerender(); return; }
      const fx = e.target.closest('[data-bi-fx]'); if (fx) {
        const v = fx.dataset.biFx; const me = (X.me && (X.me.name || X.me.role)) || '總部';
        if (X.me && X.me.role && X.me.role !== 'hq') { toast('公式只有總部能套用；你可以先問揪揪或留言給總部'); return; }
        B.fv = v; (B.fhist = B.fhist || []).unshift({ t: A.now(), who: me, what: `套用 ${v}` }); save(); toast(`已套用公式 ${v}，儀表板的預測同步更新`); rerender(); return;
      }
      const ask = e.target.closest('[data-bi-ask]'); if (ask) { openAsk(ask.dataset.biAsk || ''); return; }
    });
    document.addEventListener('change', e => {
      const m = e.target.closest('[data-bi-mod]'); if (!m) return;
      const L = new Set(myMods()); m.checked ? L.add(m.dataset.biMod) : L.delete(m.dataset.biMod);
      B.mods = B.mods || {}; B.mods[layer()] = [...L]; save(); rerender();
    });

    // ---------- 問揪揪（選取文字討論）----------
    const AV = 'home/tour/67_導覽_揪揪頭像_v1.jpg';
    const chip = document.createElement('button'); chip.id = 'biChip'; chip.hidden = true; chip.textContent = '問揪揪'; document.body.appendChild(chip);
    const drawer = document.createElement('aside'); drawer.id = 'biAsk'; drawer.hidden = true; drawer.setAttribute('aria-label', '問揪揪');
    drawer.innerHTML = `<div class="h"><img class="av" src="${AV}" alt=""><b>問揪揪</b><span class="c-mu">回答只存草稿，不會改數字</span><span style="flex:1"></span><button class="b" data-bi-close="1">關閉</button></div><div class="m" id="biMsgs"></div><form id="biForm"><input class="fld" id="biIn" placeholder="接著問，例如：如果多辦一場活動呢？" autocomplete="off"><button class="b pri">送出</button></form>`;
    document.body.appendChild(drawer);
    let quote = '';
    const pick = () => {
      const sel = window.getSelection(); const t = sel ? String(sel).trim() : '';
      if (!t || t.length < 2 || !sel.anchorNode || !sel.anchorNode.parentElement || !sel.anchorNode.parentElement.closest('.bi')) { chip.hidden = true; return; }
      const r = sel.getRangeAt(0).getBoundingClientRect(); quote = t.slice(0, 160);
      // S123：手機（觸控）長按選字時，系統的複製選單在選取範圍上方，「問揪揪」改放在選取範圍下方
      const touch = matchMedia('(pointer: coarse)').matches;
      chip.style.left = Math.max(8, Math.min(window.innerWidth - 90, touch ? r.left : r.right + 6)) + 'px'; chip.style.top = (touch ? Math.min(window.innerHeight - 44, r.bottom + 10) : Math.max(8, r.top - 36)) + 'px'; chip.hidden = false;
    };
    document.addEventListener('mouseup', () => setTimeout(pick, 0));
    // S123：手機長按選字不會有 mouseup，改聽選取範圍變動（停 0.4 秒再判斷）
    let selT = 0; document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(pick, 400); });
    chip.addEventListener('click', () => { chip.hidden = true; openAsk(quote); });
    drawer.addEventListener('click', e => { if (e.target.closest('[data-bi-close]')) drawer.hidden = true; const k = e.target.closest('[data-bi-keep]'); if (k) { (B.drafts = B.drafts || []).unshift({ t: A.now(), q: k.dataset.biKeep }); save(); k.textContent = '已存草稿'; k.disabled = true; } });
    const answer = (q, u) => {
      const s = (q + ' ' + (u || ''));
      for (const h of A.biHooks || []) { const r = h(s); if (r) return r; } // 12/19 其他頁（分析工作區揪揪洞察）可以掛自己的回答規則
      if (/活動|講座/.test(s)) return ['多辦一場門市活動，依公式 v3 約多 <b>4～6 件評估</b>、<b>1～2 組成交</b>。去年同期講座的轉換率是 18%。', '依據：公式與預測 v3｜門市活動場次影響 34%'];
      if (/成交|組數|打平|停損/.test(s)) return [`目前三家合計每月 ${STORES.reduce((a, x) => a + x.grp, 0)} 組，打平線是 ${BRK[String(B.margin || 25)] * 3} 組（毛利率 ${B.margin || 25}%）。差距主要在三民中華店：評估數不低，但成交率只有 25%，建議先看報價跟進。`, '依據：門市比較、停損與打平'];
      if (/師傅|產能|排班|%/.test(s)) return ['吳師傅本週 92%，下週同樣預約量會延誤約 2 件。把週四兩件改給林師傅，路程多 6 分鐘，準時率可維持 94%。', '依據：師傅產能、調度板排班'];
      if (/預測|公式|v\d/.test(s)) return ['v3 比 v2 多了「保養到期戶數」和「推播點開數」兩個變數，回測誤差從 11% 降到 6%。套用前建議再看 2 週，確認不是剛好碰到寒流。', '依據：公式版本表、回測圖'];
      if (/里|熱區|地圖/.test(s)) return ['評估數高的里集中在三家試點門市機車 10 分鐘內；鼎泰里、寶業里都在門市所在里。擴展時可先看灣愛里、德北里這類離門市 10～15 分鐘的里。', '依據：熱區地圖、車程圈'];
      return ['這段數字主要由「評估數」和「成交率」兩個指標組成。你可以問我：為什麼變多或變少、哪一家門市影響最大，或如果改變某個條件會怎樣。', '依據：營運儀表板'];
    };
    const push = (html) => { const m = document.getElementById('biMsgs'); m.insertAdjacentHTML('beforeend', html); m.scrollTop = m.scrollHeight; };
    const reply = (q, u) => { const [a, ev, more] = answer(q, u); push(`<div class="biar"><img class="av" src="${AV}" alt="揪揪"><div class="a">${a}<div class="ev">${esc(ev)}</div><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="b" data-bi-keep="${esc((u || q).slice(0, 80))}">存成草稿</button>${more || ''}</div></div></div>`); };
    function openAsk(q, asUser) {
      drawer.hidden = false; const m = document.getElementById('biMsgs'); m.innerHTML = '';
      if (q && asUser) { push(`<div class="u">${esc(q)}</div>`); reply('', q); q = ''; } // 12/19：按鈕直接問（像使用者自己問）
      else if (q) { push(`<div class="q">引用：「${esc(q)}」</div>`); reply(q); } else push(`<div class="biar"><img class="av" src="${AV}" alt="揪揪"><div class="a">想了解哪個數字？可以直接問，或在頁面上選取一段文字再按「問揪揪」。</div></div>`);
      drawer.dataset.q = q; setTimeout(() => document.getElementById('biIn').focus(), 0);
    }
    A.biAsk = openAsk;
    document.getElementById('biForm').addEventListener('submit', e => { e.preventDefault(); const i = document.getElementById('biIn'); const u = i.value.trim(); if (!u) return; push(`<div class="u">${esc(u)}</div>`); i.value = ''; reply(drawer.dataset.q || '', u); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) drawer.hidden = true; });

    if (A.initBI2) A.initBI2(X);
  };
})();
