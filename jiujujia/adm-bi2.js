// 揪居家｜S102 趨勢探索、S103 分析工作區、S104 熱區地圖（2026/12/17 使用者確認，照這樣改）
// 數字都是示範資料〔假設〕。熱區地圖：里界為內政部村里界圖（map/bi-geo.js）；底圖預設用原型內建的灰階街道圖（OSM），
// 可切換國土測繪中心電子地圖與航照（WMTS，免金鑰）；車程圈、路況形狀為示範，正式版由自架 Valhalla 與 TomTom 路況提供。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h; };
  const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  A.css(`
.bi .chips{display:flex;gap:6px;flex-wrap:wrap}.bi .chip{border:1px solid var(--line);border-radius:16px;padding:4px 12px;font-size:13px;display:inline-flex;gap:6px;align-items:center;background:var(--card)}
.bi .chip i{width:10px;height:10px;border-radius:50%;display:inline-block}.bi .chip[aria-pressed=false]{opacity:.5}
.bi .rk{display:grid;grid-template-columns:20px 70px 1fr 40px 42px;gap:6px;align-items:center;font-size:13px;padding:5px 4px;border-radius:6px;width:100%;text-align:left;cursor:pointer}
.bi .rk:hover,.bi .rk.on{background:rgba(31,111,209,.08)}.bi .rk .tr{height:8px;background:var(--head);border-radius:3px;position:relative}.bi .rk .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--bi4)}
.bi .rk b{text-align:right;font-variant-numeric:tabular-nums}.bi .rk .d{text-align:right;font-size:12px}
.bi .mapw{position:relative;height:600px;border-radius:8px;overflow:hidden;background:var(--head)}
.bi .mapw .ov{position:absolute;z-index:3}
.bi .info{position:absolute;z-index:4;right:12px;top:12px;width:250px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:12.5px;box-shadow:0 4px 14px rgba(0,0,0,.12)}
.bi .lgd{display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:8px}
.bi .lgd .hb2{display:inline-flex;flex-direction:column;align-items:center;width:52px}.bi .lgd .hb2 i{display:block;width:52px}
.bi .svgmap path{cursor:pointer;stroke:#fff;stroke-width:1}.bi .svgmap path:hover{stroke:#1f6fd1;stroke-width:2}
.bi .bc a{color:#1f6fd1;text-decoration:underline;cursor:pointer}
.bi .bipv th,.bi .bipv td{border:1px solid var(--line);padding:6px 8px;font-size:13px}.bi .bipv th{background:var(--head);font-weight:500}.bi .bipv td{text-align:right;font-variant-numeric:tabular-nums}.bi .bipv tr.sum td{font-weight:700}
.bi .ws{display:grid;grid-template-columns:minmax(0,1fr) 200px 200px 200px;gap:12px}
@media (max-width:1250px){.bi .ws{grid-template-columns:1fr}}
.bi .pane{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px;font-size:13px}.bi .pane h4{margin:0 0 8px;font-size:13.5px}
.bi .fld2{display:flex;align-items:center;gap:6px;padding:4px 6px;border-radius:6px;cursor:pointer;width:100%;text-align:left}.bi .fld2:hover{background:var(--head)}.bi .fld2.on{background:rgba(31,111,209,.1);font-weight:700}.bi .fld2[disabled]{opacity:.5;cursor:not-allowed}
.bi .vb{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.bi .vb button{border:1px solid var(--line);border-radius:6px;padding:6px 4px;font-size:12px}.bi .vb button[aria-pressed=true]{background:var(--side);color:#fff}
.bi .ptabs{display:flex;gap:2px;border-top:1px solid var(--line);margin-top:12px}.bi .ptabs button{padding:6px 14px;font-size:13px;border:1px solid var(--line);border-top:0;border-radius:0 0 6px 6px}.bi .ptabs button[aria-pressed=true]{background:var(--card);font-weight:700}
.bi .bars{display:flex;align-items:flex-end;gap:10px;height:200px;padding:0 6px;border-bottom:1px solid var(--line)}
.bi .bars button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;font-size:12px}
.bi .bars button i{display:block;width:100%;max-width:64px;background:var(--bi4);border-radius:4px 4px 0 0}.bi .bars button.dim i{opacity:.3}
`);

  A.initBI2 = function (X) {
    const { V, toast } = X; const B = A.bi, save = A.biSave, seg = A.biSeg, line = A.biLine, rerender = A.biRerender;
    const set = (k, v) => { B[k] = v; save(); rerender(); };

    // ================= S102 趨勢探索 =================
    const TERMS = [['夜燈', '#5e3360'], ['扶手', '#1f6fd1'], ['止滑', '#2f9e44'], ['冷氣換機', '#E8890C'], ['浴室跌倒', '#D4003C'], ['電暖器', '#8a6d3b'], ['除濕機', '#0f8b8d'], ['長照補助', '#6b5fa8']];
    const W52 = Array.from({ length: 52 }, (_, i) => `${i + 1}`);
    const series = t => { const r = rnd(hash(t)); const base = 20 + r() * 25; return W52.map((_, i) => { let v = base + Math.sin(i / 52 * Math.PI * 2 + hash(t) % 6) * 8 + r() * 8; if (/夜燈|電暖器|浴室跌倒/.test(t) && (i < 5 || i > 46)) v += 30; if (t === '冷氣換機' && i > 18 && i < 32) v += 35; if (t === '除濕機' && i > 12 && i < 24) v += 25; if (t === '扶手' && i >= 18 && i <= 19) v += 22; return v; }); };
    V.trend = () => {
      const on = B.terms || ['夜燈', '扶手', '浴室跌倒'];
      const src = B.tsrc || 'site', area = B.tarea || '高雄市';
      const raw = on.map(t => series(t)), mx = Math.max(...raw.flat());
      const S = on.map((t, k) => ({ d: raw[k].map(v => Math.round(v / mx * 100)), c: (TERMS.find(x => x[0] === t) || [0, '#666'])[1], lab: t }));
      const chart = line(W52.map(w => `第${w}週`), S, { h: 260, max: 100, bands: [[1, 4, '寒流'], [18, 19, '母親節'], [30, 32, '颱風'], [47, 50, '寒流']] });
      const chips = TERMS.map(([t, c]) => `<button class="chip" data-bt="${t}" aria-pressed="${on.includes(t)}"><i style="background:${c}"></i>${t}</button>`).join('');
      const dist = [['三民區', 100], ['左營區', 78], ['鳳山區', 74], ['苓雅區', 61], ['楠梓區', 55], ['前鎮區', 49]];
      const rise = [['浴室跌倒 怎麼辦', '+240%'], ['夜燈 感應 推薦', '+130%'], ['長照 居家無障礙 補助', '+85%'], ['扶手 安裝 費用', '+60%']];
      return `<div class="bi" id="biTrend"><div class="bitb"><span class="c-mu" style="font-size:13px">資料來源</span>${seg('tsrc', [['site', '站內搜尋＋揪揪提問'], ['google', 'Google 搜尋趨勢（申請中）']], src)}<span class="pill">期間 <b>過去 12 個月</b></span><span class="pill">地區 <b>${esc(area)}</b></span><span style="flex:1"></span><button class="b" data-bi-ask="趨勢探索：${esc(on.join('、'))}">問揪揪</button></div>
${src === 'google' ? '<div class="warn"><span>Google 搜尋趨勢 API 目前要另外申請（alpha 版）；申請通過前，可每月下載 CSV 匯入，下面先顯示站內資料。</span></div>' : ''}
<div class="panel"><div class="ph">比較搜尋熱度 <small>最多 8 個詞；0～100 是相對熱度，最高那週是 100</small></div><div class="pb"><div class="chips" style="margin-bottom:10px">${chips}</div>${chart}<div class="note">藍色區塊是事件：寒流、母親節、颱風。熱度只代表「有多少人在找」，不等於需求，判斷時要和評估數一起看（Choi &amp; Varian 2012；Lazer 等 2014）。</div></div></div>
<div class="g12"><div class="panel s5"><div class="ph">各區熱度 <small>${esc(on[0] || '')}</small></div><div class="pb">${dist.map(([n, v]) => `<div class="hb" style="cursor:default"><span>${n}</span><span class="tr"><i style="width:${v}%"></i></span><b>${v}</b></div>`).join('')}</div></div>
<div class="panel s4"><div class="ph">上升最多的相關搜尋 <small>和上一季比</small></div><div class="pb"><table class="t"><tbody>${rise.map(([t, v]) => `<tr><td>${t}</td><td class="r" style="color:var(--brand)">${v}</td></tr>`).join('')}</tbody></table></div></div>
<div class="panel s3"><div class="ph">揪揪看法 ${A.biTags('ai')}</div><div class="pb"><div class="aibox">「夜燈」和「浴室跌倒」在寒流週一起升高，建議寒流預報出來的那週，在 LINE 推<em>揪夜安</em>評估，並多排一位師傅。</div><div class="note">只是建議，推播要到「推播規則」設定。</div></div></div></div></div>`;
    };

    // ================= S103 分析工作區 =================
    const STS = ['民族店', '澄清店', '三民中華店'], MON = ['9 月', '10 月', '11 月', '12 月'], PLN = ['揪夜安', '浴室止滑', '換機'];
    const VIL = { 民族店: ['鼎泰里', '鼎金里', '本和里', '寶興里'], 澄清店: ['寶業里', '寶華里', '寶獅里', '德仁里'], 三民中華店: ['十全里', '豐裕里', '德北里', '灣愛里'] };
    const ROWS = []; STS.forEach(s => MON.forEach((m, mi) => PLN.forEach(p => VIL[s].forEach(v => { const r = rnd(hash(s + m + p + v)); const ev = Math.round(1 + r() * 4 + mi * .6 + (s === '民族店' ? 1 : 0)); const deal = Math.round(ev * (.25 + r() * .2)); ROWS.push({ 門市: s, 月份: m, 方案: p, 里: v, 評估數: ev, 成交數: deal, '營收（萬）': +(deal * (p === '換機' ? 2.6 : p === '揪夜安' ? .34 : .58)).toFixed(1) }); }))));
    // S130：12 月合計要跟營運儀表板、成本與試點成效的「本月評估數」一致（民族 128、澄清 96、三民中華 88），其他月份同比例
    (A.BI_STORES || []).forEach(t => {
      const mine = ROWS.filter(r => r.門市 === t.n), dec = mine.filter(r => r.月份 === '12 月'), sum = dec.reduce((x, r) => x + r.評估數, 0); if (!sum) return;
      const k = t.ev / sum; mine.forEach(r => { r.評估數 = Math.max(1, Math.round(r.評估數 * k)); r.成交數 = Math.round(r.成交數 * k); r['營收（萬）'] = +(r['營收（萬）'] * k).toFixed(1); });
      let gap = t.ev - dec.reduce((x, r) => x + r.評估數, 0); for (let i = 0; gap && i < 999; i++) { const r = dec[i % dec.length], s = Math.sign(gap); if (r.評估數 + s >= 1) { r.評估數 += s; gap -= s; } }
    });
    const DIMS = ['門市', '月份', '里', '方案'], MEAS = ['評估數', '成交數', '營收（萬）'], PII = ['家庭姓名', '手機', '門牌地址'];
    const ws = () => (B.ws = Object.assign({ dim: '門市', meas: '評估數', vis: 'bar', store: '', plan: '', sel: '', page: '概覽', drill: false, marks: [] }, B.ws || {}));
    const agg = (rows, dim, meas) => { const o = {}; rows.forEach(r => { o[r[dim]] = (o[r[dim]] || 0) + r[meas]; }); return Object.entries(o).map(([k, v]) => [k, Math.round(v * 10) / 10]); };
    const order = (dim, arr) => { const L = { 門市: STS, 月份: MON, 方案: PLN }[dim]; return L ? arr.sort((a, b) => L.indexOf(a[0]) - L.indexOf(b[0])) : arr.sort((a, b) => b[1] - a[1]); };
    V.ws = () => {
      const w = ws(); let rows = ROWS.filter(r => (!w.store || r.門市 === w.store) && (!w.plan || r.方案 === w.plan));
      const data = order(w.dim, agg(rows, w.dim, w.meas)); const mx = Math.max(1, ...data.map(d => d[1]));
      const selRows = w.sel ? rows.filter(r => r[w.dim] === w.sel) : rows;
      let main;
      if (w.vis === 'bar') main = `<div class="bars">${data.map(([k, v]) => `<button data-ws-sel="${esc(k)}" class="${w.sel && w.sel !== k ? 'dim' : ''}" title="${esc(k)}"><b>${v}</b><i style="height:${v / mx * 160}px"></i></button>`).join('')}</div><div style="display:flex;gap:10px;padding:4px 6px">${data.map(([k]) => `<span style="flex:1;text-align:center;font-size:12px">${esc(k)}</span>`).join('')}</div>`;
      else if (w.vis === 'line') main = line(data.map(d => d[0]), [{ d: data.map(d => d[1]), c: 'var(--bi4)', lab: w.meas }], { h: 220 });
      else if (w.vis === 'table') main = `<table class="t"><thead><tr><th>${w.dim}</th><th class="r">${w.meas}</th></tr></thead><tbody>${data.map(([k, v]) => `<tr data-ws-sel="${esc(k)}" style="cursor:pointer;${w.sel === k ? 'background:rgba(31,111,209,.08)' : ''}"><td>${esc(k)}</td><td class="r">${v}</td></tr>`).join('')}</tbody></table>`;
      else { const cols = MON; const rs = order('門市', agg(rows, '門市', w.meas)).map(x => x[0]); main = `<table class="bipv" style="border-collapse:collapse;width:100%"><thead><tr><th>${'門市'}＼月份</th>${cols.map(c => `<th>${c}</th>`).join('')}<th>小計</th></tr></thead><tbody>${rs.map(s => { const vals = cols.map(c => Math.round(rows.filter(r => r.門市 === s && r.月份 === c).reduce((a, r) => a + r[w.meas], 0) * 10) / 10); return `<tr><th style="text-align:left">${s}</th>${vals.map(v => `<td>${v}</td>`).join('')}<td><b>${Math.round(vals.reduce((a, b) => a + b, 0) * 10) / 10}</b></td></tr>`; }).join('')}</tbody></table>`; }
      const trendD = MON.map(m => [m, Math.round(selRows.filter(r => r.月份 === m).reduce((a, r) => a + r[w.meas], 0) * 10) / 10]);
      const allD = MON.map(m => [m, Math.round(rows.filter(r => r.月份 === m).reduce((a, r) => a + r[w.meas], 0) * 10) / 10]);
      const second = line(MON, [{ d: allD.map(d => d[1]), c: '#C9C3CC', lab: '全部' }, ...(w.sel ? [{ d: trendD.map(d => d[1]), c: '#1f6fd1', lab: w.sel }] : [])], { h: 170 });
      const opt = (k, L) => `<select class="fld" data-ws-f="${k}"><option value="">全部</option>${L.map(x => `<option ${w[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
      return `<div class="bi" id="biWs"><div class="bitb"><form id="wsQ" style="display:flex;gap:8px;flex:1;max-width:560px"><input class="fld" id="wsQi" style="flex:1" placeholder="問資料，例如：各里的成交數、每月營收"><button class="b pri">做成圖</button></form>
<span style="flex:1"></span><button class="b" data-ws-mark="1">存成書籤</button>${(w.marks || []).map((m, i) => `<button class="b" data-ws-go="${i}">${esc(m.n)}</button>`).join('')}</div>
<div class="ws"><div class="pane" style="padding:16px"><h4>${esc(w.meas)}，依${esc(w.dim)}${w.store ? `｜${esc(w.store)}` : ''}${w.plan ? `｜${esc(w.plan)}` : ''}${w.sel ? `　<span class="link" style="font-size:12px">交叉篩選：${esc(w.sel)} <button data-ws-sel="${esc(w.sel)}" aria-label="清除">✕</button></span>` : ''}</h4>${main}
<div class="note">點長條或表格的一列，右下的月份趨勢會一起標出${w.dim === '門市' ? '；開「往下鑽」再點門市，會看到那家的各里' : ''}。</div>
<h4 style="margin-top:16px">每月${esc(w.meas)}</h4>${second}
<div class="ptabs">${['概覽', '門市', '自訂'].map(p => `<button data-ws-page="${p}" aria-pressed="${w.page === p}">${p}</button>`).join('')}</div></div>
<div class="pane"><h4>篩選</h4><div class="note" style="margin:0 0 4px">整份報表</div><div class="pill" style="font-size:12.5px">期間 9～12 月</div><div class="note" style="margin:10px 0 4px">這一頁</div>${opt('store', STS)}<div class="note" style="margin:10px 0 4px">這張圖</div>${opt('plan', PLN)}
<label style="display:flex;gap:6px;align-items:center;margin-top:12px"><input type="checkbox" data-ws-drill ${w.drill ? 'checked' : ''}>往下鑽（門市到里）</label></div>
<div class="pane"><h4>圖表類型</h4><div class="vb">${[['bar', '長條'], ['line', '折線'], ['table', '表格'], ['matrix', '矩陣'], ['pie', '圓餅']].map(([k, n]) => `<button data-ws-vis="${k}" aria-pressed="${w.vis === k}">${n}</button>`).join('')}</div><div class="note">圓餅圖不建議：超過 3 塊就很難比大小，改用長條。</div></div>
<div class="pane"><h4>欄位</h4><div class="note" style="margin:0 0 4px">分組</div>${DIMS.map(d => `<button class="fld2 ${w.dim === d ? 'on' : ''}" data-ws-dim="${d}">▦ ${d}</button>`).join('')}<div class="note" style="margin:10px 0 4px">數值</div>${MEAS.map(m => `<button class="fld2 ${w.meas === m ? 'on' : ''}" data-ws-meas="${m}">ƒ ${m}</button>`).join('')}<div class="note" style="margin:10px 0 4px">個資（鎖住）</div>${PII.map(p => `<button class="fld2" disabled title="個資不能拿來做分析">🔒 ${p}</button>`).join('')}</div></div></div>`;
    };
    const parseQ = q => { const w = ws(); const d = DIMS.find(x => q.includes(x)) || (q.includes('每月') ? '月份' : null); const m = q.includes('成交') ? '成交數' : q.includes('營收') ? '營收（萬）' : q.includes('評估') ? '評估數' : null; if (!d && !m) return false; if (d) w.dim = d; if (m) w.meas = m; w.vis = d === '月份' ? 'line' : 'bar'; w.sel = ''; return true; };

    // ================= S104 熱區地圖 =================
    const PAL = ['#f2e9f0', '#d9bfd5', '#b98fb3', '#8f5d8a', '#5e3360'], BRK = [60, 100, 140, 180], LOW = 45, DIV = ['#2166ac', '#92c5de', '#f2f0f2', '#f4a582', '#b2182b'];
    const col = v => v < LOW ? '#e4e3e6' : PAL[BRK.filter(b => v >= b).length];
    const delta = n => ((hash(n) % 51) - 22);
    const dcol = d => DIV[d <= -10 ? 0 : d < -2 ? 1 : d <= 2 ? 2 : d < 15 ? 3 : 4];
    const AGE = { 台北市: 24.2, 高雄市: 20.8, 台南市: 20.5, 新北市: 20.0, 台中市: 17.4, 桃園市: 16.7, 嘉義縣: 24.1, 南投縣: 22.7, 基隆市: 22.3, 屏東縣: 21.8, 雲林縣: 21.8, 花蓮縣: 21.5, 澎湖縣: 21.0, 台東縣: 20.9, 宜蘭縣: 20.8, 彰化縣: 20.4, 苗栗縣: 20.2, 嘉義市: 19.9, 新竹市: 16.2, 新竹縣: 15.1 };
    const TV = { 三民區: 182, 左營區: 141, 鳳山區: 128, 苓雅區: 122, 鼓山區: 104, 楠梓區: 98, 新興區: 96, 前金區: 88, 前鎮區: 84, 鹽埕區: 80, 仁武區: 72, 小港區: 66, 鳥松區: 60, 大社區: 55, 岡山區: 58, 大寮區: 44, 旗津區: 40, 橋頭區: 38, 路竹區: 36, 林園區: 34, 梓官區: 26, 燕巢區: 20, 大樹區: 22, 彌陀區: 18, 永安區: 15, 湖內區: 20, 茄萣區: 16, 阿蓮區: 14, 田寮區: 6 };
    const hv = () => (B.heat = Object.assign({ lv: 'vill', mode: 'n', ov: 'none', bm: 'gray', sel: '寶業里', rk: 'n' }, B.heat || {}));
    const G = () => window.BIGEO;
    const villV = () => G().vill.features.map(f => [f.properties.n, f.properties.v]);
    const items = () => { const h = hv(); if (h.lv === 'county') return Object.entries(AGE); if (h.lv === 'town') return Object.entries(TV); return villV(); };
    const svgMap = (L, val, colf, W, H, clickable) => `<svg class="svgmap" viewBox="0 0 ${W} ${H}" width="100%" style="max-height:600px">${L.map(t => `<path d="${t.d}" fill="${colf(val(t.n), t.n)}" ${clickable(t.n) ? `data-bh-go="${t.n}"` : ''}><title>${t.n} ${val(t.n) == null ? '尚無資料' : val(t.n)}</title></path>`).join('')}${L.filter(t => clickable(t.n)).map(t => `<text x="${t.c[0]}" y="${t.c[1]}" font-size="12" text-anchor="middle" pointer-events="none" fill="#2b2a2e" font-weight="700">${t.n}</text>`).join('')}</svg>`;
    const spark = n => { const r = rnd(hash(n)); let v = 40 + r() * 30; const p = [0, 1, 2, 3, 4].map(i => (v += r() * 12 - 2)); const mx = Math.max(...p), mn = Math.min(...p); return `<svg width="210" height="30" viewBox="0 0 210 30"><polyline points="${p.map((y, i) => `${4 + i * 50},${26 - (y - mn) / (mx - mn || 1) * 22}`).join(' ')}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; };
    const infoBox = () => { const h = hv(); const f = G().vill.features.find(x => x.properties.n === h.sel); if (!f) return ''; const v = f.properties.v, d = delta(h.sel), st = nearStore(f); return `<b>${esc(h.sel)}</b>　<span class="c-mu">${st.km < .5 ? esc(st.n) + '所在里' : '離' + esc(st.n) + '最近'}</span><div style="display:flex;align-items:baseline;gap:8px;margin:4px 0"><span style="font-size:22px;font-weight:700">${v < LOW ? '—' : v}</span><span>每萬名長輩評估數</span></div>${v < LOW ? '<div class="c-mu">樣本少於 5 戶，不顯示數字</div>' : spark(h.sel)}<div>比上期 ${d >= 0 ? '多' : '少'} ${Math.abs(d)}｜樣本 ${Math.max(1, Math.round(v / 4.3))} 戶<br>機車到${esc(st.n)}約 ${Math.max(2, Math.round(st.km * 3.2))} 分</div><div style="margin-top:6px;display:flex;gap:6px"><button class="b" data-tab="hh">看這里的家庭</button><button class="b" data-bi-ask="熱區地圖：${esc(h.sel)} 每萬名長輩評估數 ${v}">問揪揪</button></div>`; };
    const cen = f => { let x = 0, y = 0, k = 0; const w = c => typeof c[0] === 'number' ? (x += c[0], y += c[1], k++) : c.forEach(w); w(f.geometry.coordinates); return [x / k, y / k]; };
    const km = (a, b) => Math.hypot((a[0] - b[0]) * 102.7, (a[1] - b[1]) * 110.7);
    const nearStore = f => { const c = cen(f); return G().st3.filter(s => s.pilot).map(s => ({ n: s.n, km: km(c, s.ll) })).sort((a, b) => a.km - b.km)[0]; };
    V.heat = () => {
      if (!window.BIGEO) { loadGeo(); return '<div class="panel pb c-mu">地圖資料載入中…</div>'; }
      const h = hv(); const lvN = { county: '縣市', town: '行政區', vill: '里' };
      const bc = h.lv === 'county' ? '<b>全台</b>' : h.lv === 'town' ? '<a data-bh-lv="county">全台</a> › <b>高雄市</b>' : '<a data-bh-lv="county">全台</a> › <a data-bh-lv="town">高雄市</a> › <b>三民區</b>';
      const metric = h.lv === 'county' ? '65 歲以上人口比例（%）' : '每萬名長輩的評估數';
      const its = items(); const isV = h.lv === 'vill';
      const rkSort = h.rk === 'd' ? (a, b) => delta(b[0]) - delta(a[0]) : (a, b) => b[1] - a[1];
      const top = [...its].sort(rkSort).slice(0, 10), mx = Math.max(...its.map(x => x[1]));
      const rank = top.map(([n, v], i) => `<button class="rk ${h.sel === n ? 'on' : ''}" data-bh-sel="${esc(n)}"><span class="c-mu">${i + 1}</span><span>${esc(n)}</span><span class="tr"><i style="width:${v / mx * 100}%"></i></span><b>${v}</b><span class="d" style="color:${delta(n) > 0 ? '#D20A3C' : delta(n) < 0 ? '#0a8a4a' : 'var(--muted)'}">${delta(n) >= 0 ? '▲' : '▼'}${Math.abs(delta(n))}</span></button>`).join('');
      const vs = villV().map(x => x[1]); const cnt = PAL.map((_, i) => vs.filter(v => v >= LOW && v >= (i ? BRK[i - 1] : LOW) && (i < 4 ? v < BRK[i] : true)).length), cm = Math.max(...cnt);
      const lgd = isV ? (h.mode === 'n' ? `<span>每萬名長輩評估數</span>${PAL.map((c, i) => `<span class="hb2"><i style="background:${c};height:${6 + cnt[i] / cm * 26}px"></i><small>${i ? BRK[i - 1] : LOW}–${i < 4 ? BRK[i] - 1 : Math.max(...vs)}</small><small>${cnt[i]} 里</small></span>`).join('')}<span><i style="display:inline-block;width:20px;height:12px;background:#e4e3e6;vertical-align:middle"></i> 樣本少於 5 戶不上色（${vs.filter(v => v < LOW).length} 里）</span>` : `<span>和上期比</span>${['減少 10 以上', '減少', '持平', '增加', '增加 15 以上'].map((t, i) => `<span><i style="display:inline-block;width:20px;height:12px;background:${DIV[i]};vertical-align:middle"></i> ${t}</span>`).join('')}`) + `<span style="margin-left:auto">底圖：${h.bm === 'nlsc' ? '國土測繪中心電子地圖' : h.bm === 'photo' ? '國土測繪中心正射影像' : h.bm === 'gray' ? '灰階街道圖 © OpenStreetMap 貢獻者' : '無'}｜里界：內政部</span>` : `<span>${metric}：顏色越深越高；點有標名字的區域往下看</span>`;
      const mapHtml = isV ? `<div class="mapw" id="bhMap"></div>` : h.lv === 'county' ? svgMap(G().L1, n => AGE[n], (v, n) => n === '高雄市' ? PAL[3] : v == null ? '#e4e3e6' : PAL[v >= 22 ? 2 : v >= 20 ? 1 : 0], 300, 400, n => n === '高雄市') : svgMap(G().L2, n => TV[n], (v, n) => h.mode === 'd' ? dcol(delta(n)) : col(v || 0), 520, 520, n => n === '三民區');
      const piv = pivot();
      return `<div class="bi" id="biHeat"><div class="bitb"><span class="bc">${bc}</span><div class="seg">${['county', 'town', 'vill'].map(l => `<button data-bh-lv="${l}" aria-pressed="${h.lv === l}">${l === 'vill' ? '門市（里）' : lvN[l]}</button>`).join('')}</div><span class="pill">顏色代表 <b>${metric}</b></span><span class="pill">期間 <b>9～12 月</b></span><span style="flex:1"></span>${h.lv !== 'county' ? `<button class="b" data-bh-lv="${h.lv === 'vill' ? 'town' : 'county'}">↑ 回到${h.lv === 'vill' ? '高雄市' : '全台'}</button>` : ''}</div>
<div class="g12"><div class="panel s9"><div class="ph">${h.lv === 'vill' ? '三民區 86 里' : h.lv === 'town' ? '高雄市各區' : '全台各縣市'} <small>界線：內政部村里界圖</small>${h.lv !== 'county' ? `<span style="margin-left:12px;font-weight:400">${bseg('mode', [['n', '看數量'], ['d', '看變化（和上期比）']], h.mode)}</span>` : ''}<span style="flex:1"></span>${isV ? `<span style="font-weight:400;font-size:13px;display:flex;gap:8px;align-items:center"><span class="c-mu">再疊一層</span>${bseg('ov', [['none', '不疊'], ['heat', '家庭分布'], ['iso', '車程圈'], ['tr', '路況']], h.ov)}</span>` : ''}</div><div class="pb" style="padding:12px">
<div style="position:relative">${mapHtml}${isV ? `<div class="ov" style="left:12px;bottom:30px">${bseg('bm', [['gray', '街道圖'], ['nlsc', '電子地圖'], ['photo', '航照'], ['none', '無底圖']], h.bm)}</div><div class="info" id="bhInfo" ${h.sel ? '' : 'hidden'}>${infoBox()}</div>` : ''}</div>
<div class="lgd">${lgd}</div>${isV && h.ov !== 'none' ? `<div class="note">${{ heat: '家庭分布：點只放在里中心附近，不放門牌；看里裡面集中在哪一段。', iso: '車程圈：機車 5 分鐘（實線）與 10 分鐘（虛線）；形狀為示範，正式版由自架 Valhalla 依實際路網計算。', tr: '路況：紅色塞車、橘色車多、綠色順暢；示範資料，正式版接 TomTom 路況（每月 20 萬張圖磚免費）。' }[h.ov]}</div>` : ''}</div></div>
<div class="panel s3"><div class="ph">${lvN[h.lv]}排行 <small>點一列，地圖框起來</small></div><div class="pb">${bseg('rk', [['n', h.lv === 'county' ? '比例' : '評估數'], ['d', '變化']], h.rk)}<div style="margin-top:8px">${rank}</div><div class="note">▲▼ 和上期比：漲紅▲、跌綠▼，只看數字方向。</div>${isV ? '<div class="note" style="border-top:1px solid var(--line);padding-top:8px"><b style="color:var(--ink)">試點門市</b><br>民族店 196　澄清店 171　三民中華店 128</div>' : ''}</div></div></div>
<div class="panel"><div class="ph">交叉比較表 <small>${B.pvT ? '月份 × 門市' : '門市 × 月份'}；小計就是三民區</small><button class="b" data-bh-pv="1">列欄對調</button></div><div class="pb" style="overflow-x:auto">${piv}</div></div></div>`;
    };
    const bseg = (k, opts, cur) => `<span class="seg">${opts.map(([v, t]) => `<button data-bh="${k}|${v}" aria-pressed="${cur === v}">${t}</button>`).join('')}</span>`;
    const PV = { 民族店: [24, 29, 35, 40], 澄清店: [21, 23, 25, 27], 三民中華店: [18, 20, 24, 26] };
    const pivot = () => { const M = ['9 月', '10 月', '11 月', '12 月'], S = Object.keys(PV); const sum = a => a.reduce((x, y) => x + y, 0);
      if (!B.pvT) return `<table class="bipv" style="border-collapse:collapse;width:100%"><thead><tr><th style="text-align:left">門市＼月份</th>${M.map(m => `<th>${m}</th>`).join('')}<th>小計</th></tr></thead><tbody>${S.map(s => `<tr><th style="text-align:left">${s}</th>${PV[s].map(v => `<td>${v}</td>`).join('')}<td><b>${sum(PV[s])}</b></td></tr>`).join('')}<tr class="sum"><th style="text-align:left">三民區小計</th>${M.map((_, i) => `<td>${sum(S.map(s => PV[s][i]))}</td>`).join('')}<td>${sum(S.map(s => sum(PV[s])))}</td></tr></tbody></table>`;
      return `<table class="bipv" style="border-collapse:collapse;width:100%"><thead><tr><th style="text-align:left">月份＼門市</th>${S.map(s => `<th>${s}</th>`).join('')}<th>三民區小計</th></tr></thead><tbody>${M.map((m, i) => `<tr><th style="text-align:left">${m}</th>${S.map(s => `<td>${PV[s][i]}</td>`).join('')}<td><b>${sum(S.map(s => PV[s][i]))}</b></td></tr>`).join('')}</tbody></table>`; };
    let geoP = null;
    const loadGeo = () => geoP || (geoP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'map/bi-geo.js?v=20261217s104'; s.onload = () => { ok(); rerender(); }; s.onerror = no; document.head.appendChild(s); }));

    // ---- MapLibre ----
    let M = null, R = null;
    const NLSC = l => ({ type: 'raster', tiles: [`https://wmts.nlsc.gov.tw/wmts/${l}/default/GoogleMapsCompatible/{z}/{y}/{x}`], tileSize: 256, attribution: '國土測繪中心' });
    const pts = () => { const out = []; G().vill.features.forEach(f => { const v = f.properties.v, n = Math.round(v / 22), r = rnd(hash(f.properties.n)); let mnx = 999, mny = 999, mxx = -999, mxy = -999; const w = c => typeof c[0] === 'number' ? (mnx = Math.min(mnx, c[0]), mny = Math.min(mny, c[1]), mxx = Math.max(mxx, c[0]), mxy = Math.max(mxy, c[1])) : c.forEach(w); w(f.geometry.coordinates); let k = 0, t = 0; while (k < n && t < 300) { t++; const p = [mnx + r() * (mxx - mnx), mny + r() * (mxy - mny)]; if (inPoly(p, f.geometry)) { out.push({ type: 'Feature', geometry: { type: 'Point', coordinates: p } }); k++; } } }); return { type: 'FeatureCollection', features: out }; };
    const inRing = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; };
    const inPoly = (p, g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).some(P => inRing(p, P[0]) && !P.slice(1).some(h => inRing(p, h)));
    async function mountMap() {
      const el = document.getElementById('bhMap'); if (!el || el.dataset.on) return; el.dataset.on = 1;
      try { R = R || await import('./map/real/realmap.js?v=20261127a'); } catch (e) { el.innerHTML = '<div class="pb c-mu">地圖元件載入失敗</div>'; return; }
      const ml = await R.loadLibs(); const BASE = new URL('./map/real/', location.href).href; const h = hv();
      const L = (src, pre) => window.basemaps.layers(src, window.basemaps.namedFlavor('grayscale'), { lang: 'zh-Hant' }).map(l => ({ ...l, id: (pre || '') + l.id, metadata: { bm: 1 } }));
      const a = L('protomaps'), b = L('p2', 'b_').filter(l => l.type !== 'background'), sym = l => l.type === 'symbol';
      const style = { version: 8, glyphs: BASE + 'fonts/{fontstack}/{range}.pbf', sprite: BASE + 'sprites/light', sources: { protomaps: { type: 'vector', url: 'pmtiles://' + BASE + 'tiles/kh.pmtiles', attribution: '© OpenStreetMap 貢獻者' }, p2: { type: 'vector', url: 'pmtiles://' + BASE + 'tiles/kh2.pmtiles' }, nlsc: NLSC('EMAP'), photo: NLSC('PHOTO2') },
        layers: [{ id: 'bg0', type: 'background', paint: { 'background-color': '#f4f3f5' } }, { id: 'nlsc', type: 'raster', source: 'nlsc', layout: { visibility: 'none' }, paint: { 'raster-saturation': -0.85, 'raster-opacity': .9 } }, { id: 'photo', type: 'raster', source: 'photo', layout: { visibility: 'none' }, paint: { 'raster-saturation': -0.6 } }, ...a.filter(l => !sym(l)), ...b.filter(l => !sym(l)), ...a.filter(sym), ...b.filter(sym)] };
      const map = M = new ml.Map({ container: el, style, attributionControl: { compact: true }, localIdeographFontFamily: "'Noto Sans TC','Noto Sans CJK TC','PingFang TC','Microsoft JhengHei',sans-serif", dragRotate: false, pitchWithRotate: false });
      map.touchZoomRotate.disableRotation();
      map.fitBounds([[120.284, 22.628], [120.352, 22.6705]], { padding: 6, duration: 0 });
      await new Promise(ok => map.loaded() ? ok() : map.once('load', ok));
      const firstSym = map.getStyle().layers.find(l => l.type === 'symbol'); const before = firstSym && firstSym.id;
      map.addSource('vill', { type: 'geojson', data: G().vill });
      map.addLayer({ id: 'vf', type: 'fill', source: 'vill', paint: { 'fill-color': '#ccc', 'fill-opacity': .62 } }, before);
      map.addLayer({ id: 'vl', type: 'line', source: 'vill', paint: { 'line-color': '#fff', 'line-width': 1 } }, before);
      map.addSource('sm', { type: 'geojson', data: G().sm }); map.addLayer({ id: 'sml', type: 'line', source: 'sm', paint: { 'line-color': '#3d3a40', 'line-width': 2 } });
      map.addSource('sel', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }); map.addLayer({ id: 'sel', type: 'line', source: 'sel', paint: { 'line-color': '#1f6fd1', 'line-width': 3 } });
      map.addSource('pts', { type: 'geojson', data: pts() });
      map.addLayer({ id: 'heat', type: 'heatmap', source: 'pts', layout: { visibility: 'none' }, paint: { 'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 12, 10, 15, 26], 'heatmap-intensity': .8, 'heatmap-opacity': .8, 'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,0,0)', .25, 'rgba(255,214,120,.4)', .6, 'rgba(245,150,60,.7)', 1, 'rgba(212,0,60,.85)'] } });
      map.addSource('iso', { type: 'geojson', data: G().iso });
      map.addLayer({ id: 'i10', type: 'fill', source: 'iso', filter: ['==', ['get', 'm'], 10], layout: { visibility: 'none' }, paint: { 'fill-color': '#1f6fd1', 'fill-opacity': .1 } });
      map.addLayer({ id: 'i5', type: 'fill', source: 'iso', filter: ['==', ['get', 'm'], 5], layout: { visibility: 'none' }, paint: { 'fill-color': '#1f6fd1', 'fill-opacity': .18 } });
      map.addLayer({ id: 'i10l', type: 'line', source: 'iso', filter: ['==', ['get', 'm'], 10], layout: { visibility: 'none' }, paint: { 'line-color': '#1f6fd1', 'line-width': 1.3, 'line-dasharray': [3, 2] } });
      map.addSource('tr', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'trl', type: 'line', source: 'tr', layout: { visibility: 'none', 'line-cap': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 3.5 } });
      const mk = (ll, html) => { const e = document.createElement('div'); e.innerHTML = html; return new ml.Marker({ element: e }).setLngLat(ll).addTo(map); };
      G().st3.filter(s => s.pilot).forEach(s => mk(s.ll, `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-12px)"><div style="background:#fff;border:1.5px solid #3d3a40;border-radius:12px;padding:2px 10px;font:700 12.5px 'Noto Sans TC',sans-serif;white-space:nowrap;color:#2b2a2e">${s.n}</div><div style="width:10px;height:10px;border-radius:50%;background:#3d3a40;border:2px solid #fff;margin-top:2px"></div></div>`));
      const tops = [...G().vill.features].sort((x, y) => y.properties.v - x.properties.v).slice(0, 3);
      tops.forEach((f, i) => mk(cen(f), `<div style="transform:translate(${G().st3.some(s => s.pilot && km(cen(f), s.ll) < .45) ? 72 : 0}px,16px);font:600 12px 'Noto Sans TC',sans-serif;color:#2b2a2e;background:rgba(255,255,255,.9);border-radius:6px;padding:1px 6px;white-space:nowrap">${i + 1}　${f.properties.n} ${f.properties.v}</div>`));
      map.on('click', 'vf', e => { const f = e.features[0]; if (f) selV(f.properties.n); });
      map.on('mouseenter', 'vf', () => map.getCanvas().style.cursor = 'pointer'); map.on('mouseleave', 'vf', () => map.getCanvas().style.cursor = '');
      el.dataset.ready = 1; apply();
    }
    function trafficData() {
      const want = { 民族一路: '#D4003C', 建國三路: '#D4003C', 九如一路: '#E8890C', 九如二路: '#E8890C', 博愛一路: '#E8890C', 中華二路: '#E8890C', 大順二路: '#2f9e44', 澄清路: '#2f9e44' };
      let f = []; try { f = M.querySourceFeatures('protomaps', { sourceLayer: 'roads' }); } catch (e) { }
      return { type: 'FeatureCollection', features: f.filter(x => want[x.properties.name]).map(x => ({ type: 'Feature', properties: { c: want[x.properties.name] }, geometry: x.geometry })) };
    }
    function apply() {
      if (!M || !M.getLayer('vf')) return; const h = hv(), vis = (id, on) => M.getLayer(id) && M.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
      M.setPaintProperty('vf', 'fill-color', h.mode === 'd' ? ['match', ['get', 'n'], ...G().vill.features.flatMap(f => [f.properties.n, dcol(delta(f.properties.n))]), '#ccc'] : ['case', ['<', ['get', 'v'], LOW], '#e4e3e6', ['step', ['get', 'v'], PAL[0], BRK[0], PAL[1], BRK[1], PAL[2], BRK[2], PAL[3], BRK[3], PAL[4]]]);
      M.setPaintProperty('vf', 'fill-opacity', h.ov === 'none' ? .62 : .35);
      vis('heat', h.ov === 'heat'); ['i10', 'i5', 'i10l'].forEach(id => vis(id, h.ov === 'iso')); vis('trl', h.ov === 'tr');
      if (h.ov === 'tr') M.getSource('tr').setData(trafficData());
      M.getStyle().layers.forEach(l => { if (l.metadata && l.metadata.bm && l.id !== 'background') M.setLayoutProperty(l.id, 'visibility', h.bm === 'gray' || (l.type === 'symbol' && h.bm !== 'none') ? 'visible' : 'none'); });
      vis('nlsc', h.bm === 'nlsc'); vis('photo', h.bm === 'photo');
      const f = G().vill.features.filter(x => x.properties.n === h.sel); M.getSource('sel').setData({ type: 'FeatureCollection', features: f });
    }
    function selV(n) { const h = hv(); h.sel = n; save(); const i = document.getElementById('bhInfo'); if (i) { i.hidden = false; i.innerHTML = infoBox(); } document.querySelectorAll('#biHeat .rk').forEach(b => b.classList.toggle('on', b.dataset.bhSel === n)); apply(); }

    // ---- 點擊 ----
    document.addEventListener('click', e => {
      const t = e.target;
      const bt = t.closest('[data-bt]'); if (bt) { let on = B.terms || ['夜燈', '扶手', '浴室跌倒']; const k = bt.dataset.bt; on = on.includes(k) ? on.filter(x => x !== k) : on.length >= 8 ? on : [...on, k]; if (!on.length) on = [k]; set('terms', on); return; }
      // 分析工作區
      const w = B.ws;
      const sd = t.closest('[data-ws-sel]'); if (sd && w) { const k = sd.dataset.wsSel; if (w.drill && w.dim === '門市' && !t.closest('.link')) { w.store = k; w.dim = '里'; w.sel = ''; } else w.sel = w.sel === k ? '' : k; save(); rerender(); return; }
      const dm = t.closest('[data-ws-dim]'); if (dm) { ws().dim = dm.dataset.wsDim; B.ws.sel = ''; save(); rerender(); return; }
      const ms = t.closest('[data-ws-meas]'); if (ms) { ws().meas = ms.dataset.wsMeas; save(); rerender(); return; }
      const vb = t.closest('[data-ws-vis]'); if (vb) { if (vb.dataset.wsVis === 'pie') { toast('圓餅圖超過 3 塊就難比大小，已改用長條圖'); ws().vis = 'bar'; } else ws().vis = vb.dataset.wsVis; save(); rerender(); return; }
      const pg = t.closest('[data-ws-page]'); if (pg) { const x = ws(); x.page = pg.dataset.wsPage; if (x.page === '門市') { x.dim = '門市'; x.vis = 'bar'; } else if (x.page === '概覽') { x.dim = '月份'; x.vis = 'line'; } save(); rerender(); return; }
      const mkb = t.closest('[data-ws-mark]'); if (mkb) { const x = ws(); const n = `書籤 ${(x.marks || []).length + 1}`; x.marks = [...(x.marks || []), { n, s: { dim: x.dim, meas: x.meas, vis: x.vis, store: x.store, plan: x.plan, sel: x.sel } }].slice(-5); save(); toast(`已存成「${n}」`); rerender(); return; }
      const go = t.closest('[data-ws-go]'); if (go) { const x = ws(); const m = x.marks[+go.dataset.wsGo]; if (m) Object.assign(x, m.s); save(); rerender(); return; }
      // 熱區地圖
      const lv = t.closest('[data-bh-lv]'); if (lv) { const h = hv(); h.lv = lv.dataset.bhLv; h.sel = h.lv === 'vill' ? (h.sel || '寶業里') : ''; save(); rerender(); return; }
      const gg = t.closest('[data-bh-go]'); if (gg) { const h = hv(); h.lv = gg.dataset.bhGo === '高雄市' ? 'town' : 'vill'; save(); rerender(); return; }
      const bs = t.closest('[data-bh]'); if (bs) { const [k, v] = bs.dataset.bh.split('|'); const h = hv(); h[k] = v; save(); if (h.lv === 'vill' && ['ov', 'bm', 'mode'].includes(k) && M && document.getElementById('bhMap') && document.getElementById('bhMap').dataset.on) { bs.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === bs)); apply(); const y = window.scrollY; const keep = document.getElementById('bhMap'); const lg = document.querySelector('#biHeat .lgd'); if (lg) { const d = document.createElement('div'); d.innerHTML = V.heat(); const nl = d.querySelector('.lgd'); if (nl) lg.innerHTML = nl.innerHTML; const nn = d.querySelector('#biHeat .note'); const on = document.querySelector('#biHeat .panel .pb .note'); if (on) on.remove(); if (nn && h.ov !== 'none') lg.insertAdjacentElement('afterend', nn); } window.scrollTo(0, y); void keep; } else rerender(); return; }
      const sv = t.closest('[data-bh-sel]'); if (sv) { const h = hv(); const n = sv.dataset.bhSel; if (h.lv === 'vill') selV(n); else if (h.lv === 'town' && n === '三民區') { h.lv = 'vill'; save(); rerender(); } else if (h.lv === 'county' && n === '高雄市') { h.lv = 'town'; save(); rerender(); } else toast(h.lv === 'town' ? '試點只在三民區，其他區先看區的數字' : '試點只在高雄市'); return; }
      const pv = t.closest('[data-bh-pv]'); if (pv) { set('pvT', !B.pvT); return; }
    });
    document.addEventListener('change', e => { const f = e.target.closest('[data-ws-f]'); if (f) { ws()[f.dataset.wsF] = f.value; B.ws.sel = ''; save(); rerender(); return; } const d = e.target.closest('[data-ws-drill]'); if (d) { ws().drill = d.checked; save(); rerender(); } });
    document.addEventListener('submit', e => { if (e.target.id !== 'wsQ') return; e.preventDefault(); const q = document.getElementById('wsQi').value.trim(); if (!q) return; if (parseQ(q)) { save(); rerender(); toast('已照你的問題做成圖'); } else toast('聽不懂這個問題，試試「各里的成交數」或「每月營收」'); });
    // 畫面換頁後掛地圖
    const mo = new MutationObserver(() => { const el = document.getElementById('bhMap'); if (el && !el.dataset.on) { M = null; mountMap(); } });
    const view = document.getElementById('view'); if (view) mo.observe(view, { childList: true });
  };
})();
