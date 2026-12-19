// 揪居家｜S80 成本與試點成效的新分頁（V3-7 第 4 版）：負荷分析（每月負荷表＋旺季一週排班表）、ADKAR 導入、業績與分潤。
// 試點成效、改善選項統計、損益試算（S100，adm-pf.js）、供應商端（示意）、夥伴費率表維持原樣。數字都是〔假設〕，等實際數字再換。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  A.css(`
.sg{margin-bottom:2px;width:100%;border-collapse:collapse;table-layout:fixed;font-size:13px;min-width:960px}
.sg th,.sg td{border:1px solid #E2DDDF!important;padding:6px 6px;vertical-align:middle}
.sg thead th{background:#fff;color:var(--muted);font-weight:500;text-align:left}
.sg thead th .d{display:block;color:var(--ink);font-weight:700;font-size:14px}
.sg thead th .dt{font-variant-numeric:tabular-nums}
.sg .cov td{background:#F7F6F5;font-variant-numeric:tabular-nums}
.sg .cov td.r{text-align:right}
.sg .cov td.lack{color:#D4003C;font-weight:700}
.sg .cov td.lack small{display:block;font-weight:700;font-size:12px;text-align:right;white-space:nowrap}
.sg .who b{display:block}.sg .who span{color:var(--muted);font-size:13px}
.sg .sum{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.sh{border-radius:4px;padding:5px 7px;line-height:1.35;font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
.sh small{display:block;color:var(--muted);font-size:12px}
.sh.st{background:#EEF2F8;border-left:3px solid #7F95B8}.sh.tc{background:#EEF5F0;border-left:3px solid #6FA284}.sh.ex{background:#FBF4E8;border-left:3px solid #C79A4B}
.sh.op{background:#fff;border:1.5px dashed #D4003C;color:#D4003C}.sh.op small{color:#D4003C}
.off{color:#B4ADB1;text-align:center;font-size:13px}
.sgl{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--muted);margin-top:10px}
.sgl i{display:inline-block;width:16px;height:12px;border-radius:2px;vertical-align:-1px;margin-right:5px}
`);
  A.initCost = function (X) {
    const { V } = X;
    // S100：組數範圍讀損益試算（打平組數～保守毛利 20% 打平組數），總部改數字這裡一起變
    const LOAD = () => {
      const P = (window.JJJFS && window.JJJFS.pf) ? window.JJJFS.pf() : null, R = P && A.pfCalc ? A.pfCalc(P) : null;
      const lo = R && R.beNow ? R.beNow : 53, hi = R && R.beSafe ? Math.max(R.beSafe, lo) : 76, rg = (a, b, u, d) => { const x = (+a).toFixed(d || 0), y = (+b).toFixed(d || 0); return x === y ? x + u : x + (u === '%' ? '%' : '') + '～' + y + u; };
      const dot = p => p > 100 ? '<span class="dotR">●</span>' : p >= 80 ? '<span class="dotY">●</span>' : '<span class="c-ok">●</span>', dots = (a, b) => dot(a) === dot(b) ? dot(a) : dot(a) + ' ' + dot(b);
      const row = (n, a, b, u, cap, capT, d, fix) => { const pa = Math.round(a / cap * 100), pb = Math.round(b / cap * 100); return `<tr><td>${n}</td><td class="r">${rg(a, b, u, d)}</td><td class="r">${capT}</td><td class="r">${rg(pa, pb, '%')}</td><td class="c">${dots(pa, pb)}</td><td>${pb > 100 ? fix : '負荷可承受'}</td></tr>`; };
      return `<div class="panel"><div class="ph">高雄民族店｜每月負荷 <small>每月成交 ${rg(lo, hi, ' 組')}〔損益試算：打平～保守毛利 20% 打平〕</small></div><div style="overflow-x:auto"><table><thead><tr><th>人力</th><th class="r">需要</th><th class="r">可用</th><th class="r">負荷</th><th class="c">燈號</th><th>判斷</th></tr></thead><tbody>
${row('門市店員工時', lo * 1.17, hi * 1.17, ' 小時', 80, '80 小時（0.5 位）', 0, '黃～紅：旺季要排支援店員')}
${row('售後追蹤戶數', lo * 0.7, hi * 0.7, ' 戶', 40, '40 戶（上限）', 0, '超過上限：滿 1 年、滿 2 年改由揪揪提醒')}
${row('師傅', lo / 53, hi / 53, ' 人', 1, '1 人（吳師傅）', 1, '外包廠商 A 補 ' + Math.max(0.5, Math.ceil((hi / 53 - 1) * 2) / 2).toFixed(1) + ' 人')}</tbody></table></div>
<div class="pb c-mu" style="font-size:13px">燈號：<span class="dotY">●</span> 黃：負荷 80%～100%｜<span class="dotR">●</span> 紅：超過 100%（連續 2 週就加人）〔假設〕｜組數跟著「損益試算」的設定變動</div></div>`;
    };
    const D = [['一', '1/25'], ['二', '1/26'], ['三', '1/27'], ['四', '1/28'], ['五', '1/29'], ['六', '1/30'], ['日', '1/31']];
    const Q = [3.5, 3.5, 3.5, 3.5, 4, 6, 6];
    const stNeed = Q.map(q => q * 70 / 60), tcNeed = Q.map(q => Math.ceil(q / 2.5));
    const S = (c, t, sub) => `<div class="sh ${c}">${t}${sub ? `<small>${sub}</small>` : ''}</div>`;
    const OFF = '<div class="off">休</div>';
    const ROWS = [
      ['待補班', '開放給可支援的師傅', ['', '', '', '', '', S('op', '09:00–18:00', '缺師傅 1 位'), ''], '8.0 小時'],
      ['王小明', '門市店員', [S('st', '13:00–17:30'), S('st', '13:00–17:30'), OFF, S('st', '13:00–17:30'), S('st', '13:00–18:00'), S('st', '10:00–17:30'), OFF], '26.0 小時'],
      ['林店長', '店長（支援門市店員）', ['', '', S('st', '13:00–17:30'), '', '', '', S('st', '10:00–17:30')], '12.0 小時'],
      ['吳師傅', '師傅', [S('tc', '09:00–18:00'), S('tc', '09:00–18:00'), S('tc', '09:00–18:00'), OFF, S('tc', '09:00–18:00'), S('tc', '09:00–18:00'), OFF], '40.0 小時'],
      ['陳師傅', '師傅', [OFF, S('tc', '09:00–18:00'), S('tc', '09:00–18:00'), S('tc', '09:00–18:00'), S('tc', '09:00–18:00'), OFF, S('tc', '09:00–18:00')], '40.0 小時'],
      ['外包廠商 A', '外包（跨店支援）', [S('ex', '09:00–18:00', '1 人'), '', '', S('ex', '09:00–18:00', '1 人'), '', S('ex', '09:00–18:00', '1 人'), S('ex', '09:00–18:00', '2 人')], '40.0 小時']];
    const stHave = [4.5, 4.5, 4.5, 4.5, 5, 7.5, 7.5], tcHave = [2, 2, 2, 2, 2, 2, 3];
    const GRID = `<div class="panel"><div class="ph">旺季一週班表 <small>2027/1/25（一）～1/31（日）〔假設〕</small></div><div class="pb"><div style="overflow-x:auto">
<table class="sg" id="sched"><colgroup><col style="width:180px">${D.map(() => '<col>').join('')}<col style="width:96px"></colgroup>
<thead><tr><th>人員</th>${D.map(([d, t]) => `<th><span class="d">${d}</span><span class="dt">${t}</span></th>`).join('')}<th class="sum" style="text-align:right">本週</th></tr></thead><tbody>
<tr class="cov"><td>到府案量（組）</td>${Q.map(q => `<td class="r">${q.toFixed(1)}</td>`).join('')}<td class="r">30.0</td></tr>
<tr class="cov"><td>門市店員｜需要／已排（小時）</td>${stNeed.map((n, i) => `<td class="r">${n.toFixed(1)}／${stHave[i].toFixed(1)}</td>`).join('')}<td class="r">35.2／38.0</td></tr>
<tr class="cov"><td>師傅｜需要／已排（人）</td>${tcNeed.map((n, i) => tcHave[i] < n ? `<td class="r lack">${n}／${tcHave[i]}<small>週六少 1 位師傅</small></td>` : `<td class="r">${n}／${tcHave[i]}</td>`).join('')}<td class="r">16／15</td></tr>
${ROWS.map(([n, r, c, t]) => `<tr><td class="who"><b>${n}</b><span>${r}</span></td>${c.map(x => `<td>${x}</td>`).join('')}<td class="sum">${t}</td></tr>`).join('')}
</tbody></table></div>
<div class="sgl"><span><i style="background:#EEF2F8;border-left:3px solid #7F95B8"></i>門市店員班</span><span><i style="background:#EEF5F0;border-left:3px solid #6FA284"></i>師傅班</span><span><i style="background:#FBF4E8;border-left:3px solid #C79A4B"></i>外包廠商</span><span><i style="border:1.5px dashed #D4003C"></i>待補（已排少於需要）</span><span>休：排休</span></div>
<div class="c-mu" style="font-size:13px;margin-top:6px">需要怎麼算：門市店員：案量 × 70 分；師傅：案量 ÷ 每人每天 2.5 案，無條件進位。案量、班別與 2.5 案都是〔假設〕；門市店員只算揪居家工時。</div></div></div>`;
    V.load = () => LOAD() + GRID;
    const AD = ['知道', '願意', '會用', '做得到', '持續用'];
    const ADR = [['門市店員', 3, ['晨會說明為什麼做', '業績歸原門市', '居安規劃認證', '陪同 3 戶評估', '每月複盤']], ['店長', 2, ['區域會議說明', '門市 KPI 納入', '學會核准與看負荷', '每週看待確認', '季檢討']], ['師傅', 3, ['工單 App 說明', '完工三樣有獎勵', '揪夜安認證', '完工三樣一次齊', '每月抽查']], ['總部', 2, ['試點目標說明', '預算與停損', '看試點成效', '跨店轉單', '擴展期決策']]];
    V.adkar = () => `<div class="panel"><div class="ph">ADKAR 導入步驟 <small>試點第 1 季〔假設〕</small></div><div style="overflow-x:auto"><table class="wide"><thead><tr><th>角色</th>${AD.map((a, i) => `<th>${A.pc(i + 1)} ${a}</th>`).join('')}</tr></thead><tbody>
${ADR.map(([r, now, cells]) => `<tr><td><b>${r}</b></td>${cells.map((c, i) => `<td><div style="display:flex;gap:6px;align-items:center">${A.pc(i + 1, i + 1 < now ? 'dn' : i + 1 === now ? 'on' : '')}<span style="${i + 1 > now ? 'color:#B4ADB1' : i + 1 === now ? 'font-weight:700' : ''}">${c}</span></div></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="pb c-mu" style="font-size:13px">${G20.lg([['#D20A3C','已完成'],['border:2px solid #D20A3C','進行中'],['border:2px solid #bbb','還沒開始']])}</div></div>`;
    V.split = () => `<div class="panel"><div class="ph">業績與分潤 <small>業績跟著家庭走，施工跟著團隊走</small></div><div style="overflow-x:auto"><table class="wide"><thead><tr><th>家庭</th><th>項目</th><th>業績歸屬</th><th class="r">業績金額</th><th>施工歸屬</th><th class="r">施工費</th></tr></thead><tbody>
<tr><td><b>林媽媽家</b></td><td>揪夜安組合包＋現場差異</td><td>高雄民族店｜王小明</td><td class="r">NT$3,699</td><td>吳師傅（民族店簽約廠商）</td><td class="r">NT$900</td></tr>
<tr><td>黃先生家</td><td>夜燈 3、起身扶手 1</td><td>高雄民族店｜王小明</td><td class="r">NT$5,200</td><td>外包廠商 A（跨店支援）</td><td class="r">NT$1,400</td></tr>
<tr><td>周先生家</td><td>浴室感應器</td><td>高雄民族店｜林阿芳</td><td class="r">NT$1,290</td><td>吳師傅</td><td class="r">NT$450</td></tr></tbody></table></div>
<div class="pb c-mu" style="font-size:13px">規則：家庭綁哪家門市、哪位店員，業績就算誰的；由哪個團隊施工，施工費就付給誰。金額都是〔假設〕。夥伴費率在「夥伴費率表」分頁。</div></div>`;
  };
})();
