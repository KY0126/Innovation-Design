// 揪居家｜S100 損益試算（取代舊「投資效益」月費模型；舊版封存在 舊版/2026-12-18_FX前/admin.html 的 V.vc）
// 組合包模型：每組貢獻＝組合包本身（售價－商品成本－師傅工資－資金成本）＋加購保養毛利。
// 參數存後端 config（/api/admin/pf）：總部可改、店長只能看，每次儲存留修改紀錄；負荷分析（adm-cost.js）讀同一份。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const f = n => Math.round(n).toLocaleString('en-US');
  // 共用計算：P 是參數物件
  A.pfCalc = function (P) {
    const cm = m => P.price - P.list * (1 - m / 100) - P.wage - P.capital + P.care; // 每組貢獻（依毛利率）
    const fix = P.f_staff + P.f_plat + P.f_event + P.f_dep, hq = (P.hq_dev + P.hq_sec + P.hq_res) * 10000;
    const pay = (m, g, s) => { const p = s * (g * cm(m) - fix); return p <= 0 ? null : hq / p; };
    const be = m => { const c = cm(m); return c > 0 ? Math.ceil(fix / c) : null; };
    const c = cm(P.margin), cost = P.list * (1 - P.margin / 100);
    return { cm, c, cost, pack: P.price - cost - P.wage - P.capital, fix, hq, pay, be, beNow: be(P.margin), beSafe: be(Math.min(P.margin, 20)) };
  };
  A.css(`
.pf .pfbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px}
.pf .pfwho{font-size:13px;color:var(--muted)}.pf .pfwho b{color:var(--ink);font-weight:600}
.pf .pfseg{display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}.pf .pfseg button{border:0;background:var(--card);color:var(--ink);padding:7px 14px;font:inherit;font-size:13px;cursor:pointer;text-align:center}.pf .pfseg button.on{background:#3d3a40;color:#fff}
.pf .pfkpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:12px 0}
.pf .k{padding:16px}.pf .k .l{color:var(--muted);font-size:12.5px}.pf .k .v{font-size:28px;font-weight:700;margin:4px 0 2px}.pf .k .v small{font-size:14px;font-weight:500;margin-left:4px}.pf .k .s{font-size:12.5px;color:var(--muted)}
.pf .pfok{display:inline-block;font-size:12px;border-radius:10px;padding:1px 8px;background:#eef6ef;color:#2f7a3d;margin-left:6px;vertical-align:4px;font-weight:500}.pf .pfok.bad{background:#fbe9ee;color:#D4003C}
.pf .pfgrid{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:12px;align-items:start}.pf .pfg2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.pf .pfcard{padding:16px}.pf .ch{display:flex;align-items:baseline;gap:8px;margin-bottom:12px;flex-wrap:wrap}.pf .ch h3{margin:0;font-size:15px}.pf .ch .n{font-size:12px;color:var(--muted)}
.pf .pfsec{border-top:1px solid var(--line);padding:14px 0 6px}.pf .pfsec:first-of-type{border-top:0;padding-top:0}
.pf .st{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14px;margin-bottom:10px}.pf .pfnum{width:22px;height:22px;border-radius:50%;background:#3d3a40;color:#fff;font-size:12px;display:inline-flex;align-items:center;justify-content:center}.pf .st .sum{margin-left:auto;font-weight:500;color:var(--muted);font-size:13px}
.pf .pffs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 14px}
.pf .pffl{font-size:12px;color:var(--muted);margin-bottom:4px}
.pf .pfin{display:flex;align-items:center;border:1px solid #d9d6dd;border-radius:8px;height:38px;padding:0 10px;background:var(--card)}.pf .pfin input{border:0;outline:0;background:transparent;width:100%;min-width:0;font:inherit;font-weight:600;font-size:15px;color:var(--ink)}.pf .pfin u{text-decoration:none;white-space:nowrap;color:var(--muted);font-size:12.5px;margin-left:6px}
.pf .pfin.ch2{border-color:#3d3a40}.pf .pfin:focus-within{border-color:#D4003C}.pf .ro .in{background:#f4f3f5}.pf .pfwas{font-size:11.5px;color:var(--muted);margin-top:3px}
.pf .pfmeter{position:relative;height:150px;margin:4px 8px 0}.pf .pftr,.pf .pffi{position:absolute;left:0;top:58px;height:14px;border-radius:7px}.pf .pftr{right:0;background:#efedf1}.pf .pffi{background:#3d3a40}
.pf .pfmk{position:absolute;top:44px;width:2px;height:42px;background:#8a8790}.pf .pfmk.r{background:#D4003C}.pf .pfml{position:absolute;font-size:12px;white-space:nowrap;transform:translateX(-50%);text-align:center}
.pf table.wf,.pf table.hm,.pf table.lg{width:100%;border-collapse:collapse}
.pf .pfwf td{padding:6px 0;border-bottom:1px solid var(--line);font-size:13.5px}.pf .pfwf td:last-child{text-align:right;font-variant-numeric:tabular-nums}.pf .pfwf tr.sub td{color:var(--muted)}.pf .pfwf tr.t td{font-weight:700;border-bottom:0;border-top:1px solid #cfcbd3}
.pf .pfhm th{font-size:12px;color:var(--muted);font-weight:500;padding:6px;text-align:center}.pf .pfhm th:first-child{text-align:left}
.pf .pfhm td{text-align:center;padding:9px 6px;font-size:13.5px;font-variant-numeric:tabular-nums;border:2px solid var(--card)}.pf .pfhm td:first-child{text-align:left;color:var(--muted);background:transparent!important}.pf .pfhm td.cur{outline:2px solid #3d3a40;outline-offset:-2px;font-weight:700}
.pf .pfnote{font-size:12px;color:var(--muted);margin-top:8px}
.pf .pflg td{padding:8px 4px;border-bottom:1px solid var(--line);font-size:13px;vertical-align:top}.pf .pflg th{font-size:12px;color:var(--muted);font-weight:500;text-align:left;padding:4px}
@media (max-width:900px){.pf .pfkpis{grid-template-columns:repeat(2,minmax(0,1fr))}.pf .pfgrid,.pf .pfg2{grid-template-columns:minmax(0,1fr)}.pf .pffs{grid-template-columns:repeat(2,minmax(0,1fr))}}
`);
  const G = [
    [1, '每組組合包', [['price', '組合包售價', '元'], ['list', '商品原價合計', '元'], ['margin', '設備毛利率', '%'], ['wage', '師傅工資', '元／組'], ['capital', '資金成本（以租代買）', '元／組'], ['care', '加購保養毛利', '元／組']]],
    [2, '單店每月固定成本', [['f_staff', '門市店員（0.5 人）', '元'], ['f_plat', '平台維運分攤', '元'], ['f_event', '集客活動', '元'], ['f_dep', '情境角折舊', '元']]],
    [3, '總部投入與推廣規模', [['hq_dev', '系統開發', '萬'], ['hq_sec', '資安與個資', '萬'], ['hq_res', '預備金', '萬'], ['stores', '推廣店數', '家'], ['sets', '每店每月預估組數', '組']]],
    [4, '停損門檻', [['stop3', '第 3 月低於', '組／店'], ['stop6', '第 6 月低於', '組／店'], ['expand', '三店都高於', '組／店']]]
  ];
  const HINT = { stores: '試點：民族、澄清、三民中華', sets: '店長可回報實際數字', stop3: '縮回民族店一家', stop6: '停止試點', expand: '提案擴大推廣' };
  A.initPF = function (X) {
    const { V, LD, LIVE, api, toast, esc: E } = X;
    if (!LIVE.includes('vc')) LIVE.push('vc');
    if (A.TITLE) A.TITLE.vc = '損益試算';
    A.load.vc = async () => { const d = await api('/admin/pf'); LD.pf = d; LD.pfD = Object.assign({}, d.pf); LD.pfPre = 'cur'; };
    const preset = k => { const D = LD.pf.defaults; return k === 'plan' ? Object.assign({}, D) : k === 'safe' ? Object.assign({}, D, { margin: 20 }) : Object.assign({}, LD.pf.pf); };
    V.vc = function () {
      const d = LD.pf; if (!d) return '<div class="panel pb c-mu">載入中…</div>';
      const P = LD.pfD, D = d.defaults, R = A.pfCalc(P), ed = d.can_edit, last = d.log[0];
      const fld = ([k, n, u]) => { const chg = P[k] !== D[k]; const was = k === 'margin' ? `計畫書 ${D.margin}%｜保守 20%` : chg ? `計畫書 ${f(D[k])}` : (HINT[k] || ''); return `<div class="f${ed ? '' : ' ro'}"><div class="pffl">${n}</div><label class="pfin${chg ? ' ch2' : ''}"><input type="number" inputmode="decimal" data-pf="${k}" id="pf-${k}" value="${P[k]}" ${ed ? '' : 'disabled'} aria-label="${n}"><u>${u}</u></label>${was ? `<div class="pfwas">${E(was)}</div>` : ''}</div>`; };
      const sum = { 1: '每組貢獻 ' + f(R.c) + ' 元', 2: '合計 ' + f(R.fix) + ' 元', 3: '一次投入 ' + f(R.hq / 10000) + ' 萬', 4: '' };
      const pNow = R.pay(P.margin, P.sets, P.stores), mo = v => v == null ? '不會回收' : v < 1 ? '1 個月內' : Math.ceil(v) + ' 個月';
      const stop = P.sets < P.stop3 ? ['第 3 月觸發', '縮回民族店一家', 1] : P.sets < P.stop6 ? ['第 6 月觸發', '停止試點', 1] : ['未觸發', P.sets >= P.expand && R.beNow != null && P.sets >= R.beNow ? '已達擴大推廣門檻' : '正常', 0];
      const mx = Math.max(120, Math.ceil(Math.max(P.sets, R.beSafe || 0, P.expand) * 1.15 / 20) * 20), X1 = v => Math.min(100, v / mx * 100);
      const marks = [[P.stop3, `第 3 月停損 ${P.stop3}`, 92, ''], [P.stop6, `第 6 月停損 ${P.stop6}`, 110, '']].concat(R.beNow != null ? [[R.beNow, `打平 ${R.beNow} 組`, 14, 'r']] : []).concat([[P.sets, `預估 ${P.sets} 組`, 0, 'n']]);
      const meter = `<div class="pfmeter" data-pfmeter><div class="pftr"></div><div class="pffi" style="width:${X1(P.sets)}%"></div>` + marks.map(([v, t, y, c]) => `<div class="pfmk ${c === 'r' ? 'r' : ''}" style="left:calc(${X1(v)}% - 1px)"></div><div class="pfml" style="left:${X1(v)}%;top:${y}px;color:${c === 'r' ? '#D4003C' : c === 'n' ? 'var(--ink)' : 'var(--muted)'};font-weight:${c ? 700 : 400}">${t}</div>`).join('') + [0, mx / 3, mx * 2 / 3, mx].map(v => `<div class="pfml" style="left:${X1(v)}%;top:130px;color:#b0adb5;font-size:11px">${Math.round(v)}</div>`).join('') + '</div>';
      const col = v => { if (v == null) return '#fbe9ee'; const t = Math.max(0, Math.min(1, (48 - v) / 46)); return `hsl(270,6%,${96 - t * 34}%)`; }, tc = v => v == null ? '#D4003C' : v < 14 ? '#fff' : '#2b2a2e';
      const uniq = a => [...new Set(a)].sort((x, y) => x - y), Ms = uniq([20, 25, 30, P.margin]);
      const hm = (cols, lab, fn, isCur) => `<table class="pfhm"><tr><th>毛利率</th>${cols.map(c => `<th>${f(c)} ${lab}</th>`).join('')}</tr>` + Ms.map(m => `<tr><td>${m}%</td>` + cols.map(c => { const v = fn(m, c); return `<td class="${isCur(m, c) ? 'cur' : ''}" style="background:${col(v)};color:${tc(v)}">${mo(v)}</td>`; }).join('') + '</tr>').join('') + '</table>';
      const hm1 = hm(uniq([60, 80, 100, 120, P.sets]), '組', (m, g) => R.pay(m, g, P.stores), (m, g) => m === P.margin && g === P.sets);
      const hm2 = hm(uniq([1, 3, 10, 20, P.stores]), '家', (m, s) => R.pay(m, P.sets, s), (m, s) => m === P.margin && s === P.stores);
      const p20 = R.pay(P.margin, P.sets, 20), diff = P.sets - (R.beNow || 0);
      return `<div class="pf" data-pf-root>
<div class="panel pfbar"><div class="pfwho">數字由 <b>總部</b> 設定，店長只能看｜最後修改 <b>${last ? E(last.at.slice(5).replace('-', '/') + ' ' + last.by) : '尚未修改（計畫書基準）'}</b></div><div style="flex:1"></div>
<div class="pfseg" role="group" aria-label="套用哪一套數字">${[['plan', '計畫書基準'], ['safe', '保守（毛利 20%）'], ['cur', '目前設定']].map(([k, n]) => `<button data-pfpre="${k}" class="${LD.pfPre === k ? 'on' : ''}">${n}</button>`).join('')}</div>
${ed ? '<button class="b" data-pfreset>回到計畫書基準</button><button class="b pri" data-pfsave>儲存設定</button>' : '<span class="badge c-mu">店長只能看</span>'}</div>
<div class="pfkpis">
<div class="panel k"><div class="l">每組組合包貢獻</div><div class="v" data-pfk="c">${f(R.c)}<small>元</small></div><div class="s">扣掉商品、師傅、資金成本，加上加購保養毛利</div></div>
<div class="panel k"><div class="l">每店每月打平</div><div class="v" data-pfk="be">${R.beNow == null ? '—' : R.beNow + '<small>組</small>'}</div><div class="s">${R.beSafe != null && P.margin > 20 ? `保守毛利 20% 時要 ${R.beSafe} 組` : '每組貢獻是負的就不會打平'}</div></div>
<div class="panel k"><div class="l">總部投入回收</div><div class="v" data-pfk="pay">${pNow == null ? '不會回收' : Math.ceil(pNow) + '<small>個月</small>'}</div><div class="s">${P.stores} 家門市｜推到 20 家約 ${mo(p20)}</div></div>
<div class="panel k"><div class="l">停損門檻（依預估組數）</div><div class="v" data-pfk="stop">${stop[0]}<span class="pfok${stop[2] ? ' bad' : ''}">${stop[1]}</span></div><div class="s">第 3 月 ${P.stop3} 組、第 6 月 ${P.stop6} 組</div></div></div>
<div class="pfgrid"><div class="panel pfcard"><div class="ch"><h3>假設參數</h3><span class="n">${ed ? '改完按「儲存設定」，全部門市的負荷分析一起更新' : '只有總部能改；有問題請留言給總部'}</span></div>
${G.map(([i, t, L]) => `<div class="pfsec"><div class="st"><span class="pfnum">${i}</span>${t}<span class="sum">${sum[i]}</span></div><div class="pffs">${L.map(fld).join('')}</div></div>`).join('')}</div>
<div><div class="panel pfcard"><div class="ch"><h3>每店每月組數</h3><span class="n">預估 ${P.sets} 組，${R.beNow == null ? '目前不會打平' : diff >= 0 ? '比打平多 ' + diff + ' 組' : '比打平少 ' + (-diff) + ' 組'}</span></div>${meter}</div>
<div class="panel pfcard" style="margin-top:12px"><div class="ch"><h3>每組怎麼算</h3><span class="n">依設備毛利 ${P.margin}%</span></div>
<table class="pfwf"><tr><td>組合包售價</td><td>${f(P.price)}</td></tr><tr><td>商品成本（原價 × ${100 - P.margin}%）</td><td>−${f(R.cost)}</td></tr><tr><td>師傅工資</td><td>−${f(P.wage)}</td></tr><tr><td>資金成本</td><td>−${f(P.capital)}</td></tr><tr class="sub"><td>組合包本身</td><td>${R.pack < 0 ? '−' + f(-R.pack) : f(R.pack)}</td></tr><tr><td>加購保養毛利</td><td>+${f(P.care)}</td></tr><tr class="t"><td>每組貢獻</td><td>${f(R.c)} 元</td></tr></table>
<div class="pfnote">單店每月損益：${P.sets} 組 × ${f(R.c)} 元 − ${f(R.fix)} 元 ＝ <b style="color:var(--ink)">${f(P.sets * R.c - R.fix)} 元</b></div></div>
<div class="panel pfcard" style="margin-top:12px"><div class="ch"><h3>修改紀錄</h3><span class="n">只有總部能改，每次都留紀錄</span></div>
<table class="pflg" data-pflog><tr><th>時間</th><th>誰</th><th>改了什麼</th></tr>${d.log.length ? d.log.slice(0, 8).map(x => `<tr><td style="white-space:nowrap">${E(x.at.slice(5).replace('-', '/'))}</td><td style="white-space:nowrap">${E(x.by)}</td><td>${E(x.what)}</td></tr>`).join('') : '<tr><td>—</td><td>系統</td><td>套用計畫書基準</td></tr>'}</table></div></div></div>
<div class="pfg2"><div class="panel pfcard"><div class="ch"><h3>回收月數：毛利率 × 每店組數</h3><span class="n">${P.stores} 家門市</span></div>${hm1}</div>
<div class="panel pfcard"><div class="ch"><h3>回收月數：推廣店數 × 毛利率</h3><span class="n">每店每月 ${P.sets} 組</span></div>${hm2}<div class="pfnote">深色代表回收得快，框起來的是目前設定。只放試點三家時回收較慢，推到 20 家 Digital City 大店時，同一套系統投入幾個月就能回收。</div></div></div>
<p class="c-mu" style="font-size:12px;margin:10px 2px 0">依假設參數試算，不是門市實際營運資料。</p></div>`;
    };
    const rerender = keep => { const y = scrollY; X.hqRender(); scrollTo(0, y); if (keep) { const n = document.getElementById('pf-' + keep); if (n) n.focus(); } };
    document.addEventListener('input', e => {
      const k = e.target && e.target.dataset && e.target.dataset.pf; if (!k || !LD.pfD) return;
      const n = Number(e.target.value.replace(/,/g, '')); if (e.target.value === '' || !Number.isFinite(n) || n < 0) return;
      LD.pfD[k] = n; LD.pfPre = 'edit'; rerender(k);
    });
    document.addEventListener('click', async e => {
      const t = e.target.closest && e.target.closest('[data-pfpre],[data-pfreset],[data-pfsave]'); if (!t || !LD.pf) return;
      if (t.dataset.pfpre) { LD.pfPre = t.dataset.pfpre; LD.pfD = preset(LD.pfPre); rerender(); return; }
      if (t.hasAttribute('data-pfreset')) { LD.pfPre = 'plan'; LD.pfD = preset('plan'); rerender(); toast('已帶入計畫書基準，按「儲存設定」才會套用到全部門市'); return; }
      try {
        const body = Object.assign({}, LD.pfD); if (LD.pfPre === 'plan' || LD.pfPre === 'safe') body.preset = LD.pfPre;
        const r = await api('/admin/pf', { method: 'PUT', body }); LD.pf.pf = r.pf; LD.pf.log = r.log; LD.pfD = Object.assign({}, r.pf); LD.pfPre = 'cur'; rerender();
        toast(r.changed || body.preset ? '損益試算已儲存，負荷分析一起更新' : '數字沒有變動');
      } catch (err) { toast(err.message || '儲存失敗'); }
    });
  };
})();
