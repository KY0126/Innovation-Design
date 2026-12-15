// 揪居家｜S80 調度板（V3-4 第 4 版）：左邊待指派面板拉滿整欄高度（待指派／派工前確認／門市諮詢預約），
// 右邊當天排程＋揪揪 AI 建議指派（採用、改派都記到 ai_suggestions）。原「預約與派工」的內容全部保留：
// 門市諮詢預約在左欄分頁、到府工單（選時段、選師傅）放到「工單」分頁、派工前確認（長輩已知悉並同意）在左欄分頁。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  A.css(`
.dgrid{display:grid;grid-template-columns:470px minmax(0,1fr);gap:16px;align-items:stretch}
.dgrid>.lcell{position:relative;min-height:0}
.lp{position:absolute;inset:0;margin:0!important;display:flex;flex-direction:column;overflow:hidden}
.lp .lpt{margin:0;padding:0 16px;background:var(--head);border-radius:8px 8px 0 0;gap:4px;flex:none}
.lp .lpt button{padding:12px 10px 10px;font-size:14.5px}
.lp .lpt button .n{font-variant-numeric:tabular-nums;margin-left:4px}
.lp .lpt button[aria-selected=true]{border-bottom-color:var(--brand)}
.lp .lpb{flex:1;min-height:0;overflow:auto;padding:16px}
.rcol>.panel:last-child{margin-bottom:0}
.ar{border:1px solid var(--line);border-radius:8px;padding:12px 16px;margin-bottom:12px;background:var(--card);cursor:pointer}
.ar.sel{background:rgba(212,0,60,.04);border-color:#E9B9C6}
.ar .l1{display:flex;align-items:baseline;gap:10px}.ar .l1 b{font-size:15px}.ar .l1 .id{margin-left:auto;color:var(--muted);font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums}
.ar .l2{display:grid;grid-template-columns:minmax(0,1fr) 72px 92px;gap:0 10px;align-items:baseline;margin-top:4px}
.ar .l2 .r{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.ar .hd{color:var(--muted);font-size:13px}
.ar .kv2{display:grid;grid-template-columns:64px minmax(0,1fr);gap:2px 10px;font-size:13px;margin-top:8px;padding-top:8px;border-top:1px dashed var(--line)}
.ar .kv2>span:nth-child(odd){color:var(--muted)}
.ar .ok{color:#1E7B4F}.ar .ng{color:var(--brand)}
.lp .lpb .panel{border:0;margin:0 0 12px;background:none}.lp .lpb .panel>.ph{display:block;background:none!important;border:0;padding:0 0 10px!important}.lp .lpb .panel>.ph small{display:block;font-weight:400;margin-top:2px}.lp .lpb .panel>.pb{padding:0!important}
.lp .lpb table{min-width:0}.lp .lpb td,.lp .lpb th{padding:6px 4px!important}
.tl{position:relative;height:46px;border-left:1px solid var(--line)}
.tl .blk{position:absolute;top:6px;bottom:6px;border:1px solid #BDB6BA;background:#F3F1F0;border-radius:4px;padding:2px 6px;font-size:12px;line-height:1.35;overflow:hidden;white-space:nowrap}
.tl .blk.mv{border-style:dotted;background:#fff;color:var(--muted)}
.tl .blk.ai{border:1.5px dashed var(--brand);background:#fff;color:var(--ink)}
.tl .blk.dn{border:1px solid var(--brand);background:#FDE7EC;color:var(--ink)}
.tlh{margin-bottom:14px;display:grid;grid-template-columns:repeat(9,1fr);font-size:12px;color:var(--muted)}
.tlh span{border-left:1px solid var(--line);padding-left:4px;font-variant-numeric:tabular-nums}
.tlg{background-image:repeating-linear-gradient(to right,var(--line) 0 1px,transparent 1px calc(100%/9))}
@media (max-width:1150px){.dgrid{grid-template-columns:1fr}.dgrid>.lcell{min-height:480px}}
`);
  const E = A.esc;
  A.initDP = function (X) {
    const { V, LD, api, toast, hqRender } = X; const ST = A.state;
    const bk0 = V.bk, wo0 = V.wo;
    const CASES = [['林媽媽家', '陳小姐', '12/10 長輩本人確認', 1], ['黃先生家', '黃小姐', '尚未確認', 0], ['周先生家', '周小姐', '尚未確認', 0]];
    const gateRows = () => CASES.map(([h, c, s, ok]) => { const done = ok || (ST.dpOk && ST.dpOk[h]); return `<tr><td>${h}</td><td>${c}</td><td>${done ? (ok ? s : '已送長輩確認卡，長輩已確認') : s}</td><td class="r">${done ? '<span class="badge c-ok">可以派工</span>' : `<button class="b" data-a80ask="${h}">送長輩確認卡</button> <button class="b pri" disabled title="長輩確認後才能派工">派工</button>`}</td></tr>`; }).join('');
    const gateN = () => CASES.filter(([h, , , ok]) => !(ok || (ST.dpOk && ST.dpOk[h]))).length;
    const gate = () => `<div class="panel"><div class="ph">派工前確認｜長輩已知悉並同意 <small>沒有確認，派工按鈕不能按；師傅只看得到聯絡窗口與風險點</small></div><div class="pb"><table><thead><tr><th>家庭</th><th>聯絡窗口</th><th>長輩同意</th><th></th></tr></thead><tbody>${gateRows()}</tbody></table></div></div>`;
    const ROWS = () => {
      const dispatched = ST.dp && ST.dp.decision;
      const R = [];
      if (!dispatched) R.push({ sel: 1, n: '林媽媽家', id: 'W-20261216-01', item: '揪夜安安裝（浴室感應器夾式固定）', h: '1.5 小時', w: '12/16 下午', ok: '<span class="ok">✓ 已同意</span>（長輩本人確認）', area: '三民區 民族一路', cond: '免鑽孔（夾式固定）；浴室是推拉門', ai: '建議 吳師傅｜12 分鐘車程' });
      R.push({ n: '黃先生家', id: 'W-20261216-02', item: '夜燈 3、起身扶手 1', h: '2 小時', w: '12/16 上午', ok: '<span class="ng">尚未確認</span>（先送長輩確認卡，確認後才能派工）', area: '三民區 大順二路', cond: '扶手要鑽孔（磁磚牆）；夜燈插座式免鑽孔', ai: '等長輩確認；確認後建議 陳師傅｜15 分鐘車程' });
      const m = (Array.isArray(LD.wo) ? LD.wo : []).find(w => w.code === 'M-20261215-08' && !w.assignee);
      if (m) R.push({ n: m.household, id: m.code, item: '設備維護（浴室門感測器更換電池）', h: '0.5 小時', w: '12/20 前', ok: '<span class="ok">✓ 已同意</span>（家人已預約）', area: '三民區 大昌二路', cond: '免鑽孔（更換電池）', ai: '建議 陳師傅｜20 分鐘車程' });
      return R;
    };
    const row = r => `<div class="ar${r.sel ? ' sel' : ''}"><div class="l1"><b>${E(r.n)}</b><span class="id">${E(r.id)}</span></div>
<div class="l2"><span class="hd">項目</span><span class="hd r">工時</span><span class="hd r">希望時段</span><span>${E(r.item)}</span><span class="r">${E(r.h)}</span><span class="r">${E(r.w)}</span></div>
<div class="kv2"><span>長輩同意</span><span>${r.ok}</span><span>地區</span><span>${E(r.area)}</span><span>施工條件</span><span>${E(r.cond)}</span><span>揪揪建議</span><span>${E(r.ai)}</span></div></div>`;
    const consultPanel = () => { const d = document.createElement('div'); d.innerHTML = bk0(); return (d.querySelector('#consultPanel') || {}).outerHTML || ''; };
    const installPanel = () => { const d = document.createElement('div'); d.innerHTML = bk0(); return (d.querySelector('#installPanel') || {}).outerHTML || ''; };
    const pct = h => ((h - 9) / 9 * 100).toFixed(3) + '%';
    const blk = (a, b, t, cls = '') => `<div class="blk ${cls}" style="left:calc(${pct(a)} + 2px);width:calc(${((b - a) / 9 * 100).toFixed(3)}% - 4px)">${t}</div>`;
    const right = () => {
      const d = ST.dp || {}; const who = d.tech || '吳師傅';
      const sel = (n, extra) => n === who && d.decision ? extra : '';
      const aiBlock = d.decision ? `<div class="blk dn" style="left:calc(${pct(14)} + 2px);width:calc(${(2 / 9 * 100).toFixed(3)}% - 4px)">林媽媽家</div>` : `<div style="position:absolute;top:2px;bottom:2px;left:calc(${pct(14)} - 1px);width:calc(${(2 / 9 * 100).toFixed(3)}% + 2px)"><div class="blk ai" style="left:2px;right:2px;top:4px;bottom:4px">林媽媽家（建議）</div></div>`;
      const wu = `${blk(9, 11, '周先生家｜浴室感應器')}${blk(11, 11.5, '移動', 'mv')}${who === '吳師傅' ? aiBlock : ''}`;
      const ch = `${blk(9, 11, '李小姐家｜夜燈')}${blk(11, 11.5, '移動', 'mv')}${blk(13, 15, '王女士家｜止滑地墊')}${blk(15, 16, '移動', 'mv')}${who === '陳師傅' ? aiBlock : ''}`;
      const wb = `${blk(10, 12, '鄭先生家｜扶手')}${who === '外包廠商 A' ? aiBlock : ''}`;
      const load = { 吳師傅: d.decision && who === '吳師傅' ? '62%' : '62%', 陳師傅: '88%', 外包廠商A: '40%' };
      const card = d.decision ? `<div class="panel"><div class="ph">揪揪 AI 建議｜林媽媽家 揪夜安安裝 <small>AI 只建議，按「採用」才派工</small></div><div class="pb"><div style="font-size:17px;font-weight:700;margin-bottom:6px">${d.decision === 'adopt' ? '已採用' : '已改派'}：派給 ${E(who)}｜12/16 14:00 出發</div><div class="c-mu">${E(d.by || '')} ${E(d.at || '')} 決定，已記到「AI 成效」（ai_suggestions）。工單 W-20261216-01 已指派，師傅手機會看到。</div></div></div>` : `<div class="panel"><div class="ph">揪揪 AI 建議｜林媽媽家 揪夜安安裝 <small>AI 只建議，按「採用」才派工</small></div><div class="pb">
<div style="font-size:17px;font-weight:700;margin-bottom:6px">建議派 吳師傅｜12/16 14:00 出發</div>
<table><thead><tr><th>理由</th><th>內容</th><th class="c">符合</th></tr></thead><tbody>
<tr><td>技能</td><td>揪夜安認證</td><td class="c">✓</td></tr>
<tr><td>車程</td><td>從周先生家出發 <span class="num">12</span> 分</td><td class="c">✓</td></tr>
<tr><td>今日負荷</td><td>派後 <span class="num">62%</span>（低於 80% 線）</td><td class="c">✓</td></tr>
<tr><td>長輩已同意</td><td>林媽媽 12/15 本人確認（大字畫面）</td><td class="c">✓</td></tr>
<tr><td>熟悉這一家</td><td>12/15 到過，發現推拉門</td><td class="c">✓</td></tr></tbody></table>
<div class="c-mu" style="font-size:13px;margin-top:6px">其他人選：陳師傅（車程 25 分，派後 88%，超過 80% 線）｜外包廠商 A（沒有揪夜安認證）</div>
${ST.dpRe ? `<div class="v3btns" style="align-items:center"><span class="c-mu" style="margin-right:auto">改派給</span><select class="fld" id="a80re" style="width:auto;margin:0"><option>陳師傅</option><option>外包廠商 A</option></select><button class="b" data-a80dp="cancel">取消</button><button class="b pri" data-a80dp="modify">確定改派</button></div>` : `<div class="v3btns"><button class="b" data-a80dp="re">改派</button><button class="b pri" data-a80dp="adopt">採用</button></div>`}
<div class="c-mu" style="font-size:13px;margin-top:6px">採用、改派都記到「AI 成效」。</div></div></div>`;
      return `<div class="rcol"><div class="panel"><div class="ph">當天排程 <small>09:00–18:00｜到府工單排程</small></div><div class="pb">
<div style="display:grid;grid-template-columns:110px minmax(0,1fr) 64px;align-items:center;gap:0 8px"><span></span><div class="tlh"><span>09</span><span>10</span><span>11</span><span>12</span><span>13</span><span>14</span><span>15</span><span>16</span><span>17</span></div><span class="c-mu" style="font-size:12px;text-align:right">負荷</span>
<span>吳師傅</span><div class="tl tlg">${wu}</div><span class="num" style="text-align:right">62%</span>
<span>陳師傅</span><div class="tl tlg">${ch}</div><span class="num" style="text-align:right">88%</span>
<span>外包廠商 A</span><div class="tl tlg">${wb}</div><span class="num" style="text-align:right">40%</span></div>
<div class="c-mu" style="font-size:13px;margin-top:6px">負荷＝已排工時 ÷ 8 小時（吳師傅為派後）；虛線框是揪揪建議，還沒派。〔假設〕</div></div></div>${card}</div>`;
    };
    V.bk = () => {
      if (!LD.bk || !LD.staff) return '<div class="panel"><div class="pb c-mu">載入中…</div></div>';
      const tab = ['待指派', '派工前確認', '門市諮詢預約'].includes(ST.dpTab) ? ST.dpTab : '待指派';
      const R = ROWS();
      const N = { 待指派: R.length, 派工前確認: gateN(), 門市諮詢預約: LD.bk.consults.length };
      const tabs = `<div class="v3tabs lpt" role="tablist">${Object.keys(N).map(t => `<button role="tab" data-a80dt="${t}" aria-selected="${t === tab}">${t}<span class="n">${N[t]}</span></button>`).join('')}</div>`;
      const body = tab === '待指派' ? R.map(row).join('') || '<div class="c-mu">目前沒有待指派的工單</div>' : tab === '派工前確認' ? gate() : consultPanel();
      return `<div class="c-mu" style="font-size:13px;margin:0 0 8px">12/16（三）｜高雄民族店｜調度：林店長（單店試點由店長兼任）</div>
<div class="dgrid"><div class="lcell"><div class="panel lp">${tabs}<div class="lpb">${body}</div></div></div>${right()}</div>`;
    };
    V.wo = () => (LD.bk ? installPanel() : '') + wo0();
    const bkAll = async () => { const [b, st, w] = await Promise.all([api('/admin/bookings'), api('/admin/staff'), api('/admin/workorders')]); LD.bk = b; LD.staff = st; LD.wo = w.orders; };
    A.load.wo = bkAll; A.load.bk = bkAll;
    document.addEventListener('click', async e => {
      const t = e.target.closest('[data-a80dt]'); if (t) { ST.dpTab = t.dataset.a80dt; A.save(); hqRender(); return; }
      const k = e.target.closest('[data-a80ask]'); if (k) { (ST.dpOk = ST.dpOk || {})[k.dataset.a80ask] = 1; A.save(); hqRender(); return; }
      const b = e.target.closest('[data-a80dp]'); if (!b) return; const a = b.dataset.a80dp;
      if (a === 're') { ST.dpRe = 1; hqRender(); return; } if (a === 'cancel') { ST.dpRe = 0; hqRender(); return; }
      const tech = a === 'modify' ? (document.getElementById('a80re') || {}).value : '吳師傅';
      try { await api('/admin/ai-suggestions', { method: 'POST', body: { source: 'dispatch', kind: 'assign', target: 'W-20261216-01', household_id: 1, field: 'tech', value: '吳師傅', reasons: ['揪夜安認證', '車程 12 分', '派後負荷 62%', '長輩已同意', '熟悉這一家'], confidence: 0.9, decision: a, final_value: a === 'modify' ? tech : undefined } }); } catch (er) { toast(er.message); return; }
      ST.dp = { decision: a, tech, by: (X.me || {}).name || '', at: A.now() }; ST.dpRe = 0; A.save();
      toast(a === 'adopt' ? '已採用，派給吳師傅並通知師傅（示意）' : '已改派給' + tech + '（示意）'); hqRender();
    });
  };
})();
