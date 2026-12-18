// 揪居家｜S114 專案管理的責任矩陣與權限＋顏色管理（2026/12/18 K.Y.「照這樣改」示意 S114 v6）
// 1. 系統設定 › 責任與權限 加「專案管理」分頁：RACI（欄位：子女、長輩、門市店員、總部、技師）與權限（子女、長輩、門市店員、門市店長、總部、技師），
//    左邊的列照專案管理頁的系統功能分組，順序同頁面由上到下。
// 2. 整格上底色（同「什麼時候發」熱力圖）：紫色同色系 5 階，RACI 與權限共用；原本的 RACI 責任矩陣、權限矩陣分頁也一起套用，
//    權限代號寫成完整的詞（看→檢視、增→新增、改→修改、核→核准、匯→匯出）。
// 3. 設定中心最下面加「顏色」：總部與門市都可以選色系（12/18 使用者：門市跟總部都可以改）（紫、紅、藍）或逐格改，改了全平台一起換並留修改紀錄；字和底色對比不夠時提醒。
//    Demo 存本機 localStorage「jjj_color」；之後跟著快照同步存雲端（S113）。
(function () {
  'use strict';
  const A = window.ADM80 = window.ADM80 || {};
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- 顏色 ----------
  const SETS = {
    紫: ['#6B3F67', '#8F5D8A', '#B58DB1', '#D9C2D6', '#F1E8F0'],
    紅: ['#8E0A2E', '#C8113F', '#E2708B', '#F2B8C6', '#FBE7EC'],
    藍: ['#1D3F72', '#2F6DB5', '#6E9BD3', '#B5CCEA', '#E6EEF8']
  };
  // 代號 → 用第幾階（0 最深）
  const KEYS = [
    ['A', 'RACI', 'A 最後拍板', 0], ['R', 'RACI', 'R 負責做', 1], ['C', 'RACI', 'C 事前要問', 3], ['I', 'RACI', 'I 事後通知', 4],
    ['核准', '權限', '核准', 0], ['修改', '權限', '修改', 1], ['新增', '權限', '新增', 2], ['留言', '權限', '留言', 3], ['檢視', '權限', '檢視', 4]
  ];
  const KEY = 'jjj_color';
  const fromSet = n => Object.fromEntries(KEYS.map(k => [k[0], SETS[n][k[3]]]));
  const load = () => { let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } if (!d || !d.c) d = { set: '紫', c: fromSet('紫'), log: [] }; KEYS.forEach(k => { if (!/^#[0-9a-f]{6}$/i.test(d.c[k[0]] || '')) d.c[k[0]] = SETS.紫[k[3]]; }); if (!Array.isArray(d.log)) d.log = []; return d; };
  let CO = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(CO)); } catch (e) { } };
  const lum = h => { const v = [1, 3, 5].map(i => { const c = parseInt(h.substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const ink = bg => ratio(bg, '#ffffff') >= ratio(bg, '#2b2129') ? '#ffffff' : '#2b2129';
  const fill = k => { const bg = CO.c[k]; return bg ? `background:${bg};color:${ink(bg)}` : ''; };

  A.css(`.rbk td.rbc{text-align:center;vertical-align:middle;border:2px solid #fff;padding:8px 6px}
.rbk td.rbc b{display:block;font-size:14px;letter-spacing:.5px}.rbk td.rbc small{display:block;font-size:12px;line-height:1.35;margin-top:2px;opacity:.92;font-weight:400}
.rbk td.rb0{color:#c9bfc7;text-align:center;vertical-align:middle}
.rbk thead th small{display:block;font-weight:400;font-size:12px;color:var(--muted)}
.rblg{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;font-size:13px;margin:0 0 10px}.rblg i{display:inline-block;min-width:26px;padding:2px 8px;border-radius:5px;font-style:normal;font-weight:700;text-align:center;margin-right:4px}
.rblg a{margin-left:auto;color:#D20A3C;font-weight:700;cursor:pointer}
#pmColor table td{vertical-align:middle}#pmColor input[type=color]{width:42px;height:30px;border:1px solid var(--line);border-radius:6px;padding:0;background:#fff;cursor:pointer}
.rbset{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;font-size:13px}.rbset button{min-height:32px;padding:0 12px;border-radius:16px;border:1px solid var(--line);background:#fff;cursor:pointer}
.rbset button[aria-pressed="true"]{background:#8F5D8A;border-color:#8F5D8A;color:#fff}.rbwarn{color:#D20A3C;font-size:12.5px}`);

  // ---------- 專案管理 RACI（依系統功能分組，順序同專案管理頁由上到下）----------
  const RC = [['子女'], ['長輩'], ['門市店員', '含店長'], ['總部', '6 個職位'], ['技師']];
  const RACI = [
    ['專案清單', [
      ['從範本建立專案', '', '', '', 'A／R（行銷企劃、AI 工程師；主管拍板）', ''],
      ['改職位、負責人、上線日', '', '', 'I（換人時通知）', 'A／R（負責人；主管拍板）', '']]],
    ['任務表（表格｜看板｜時間軸｜我的任務）', [
      ['新增、指派任務', '', '', 'I（被指派時通知）', 'A／R', 'I（被指派時通知）'],
      ['改任務狀態（看板拖曳）', '', '', 'R（被指派的）', 'A／R', 'R（被指派的）'],
      ['設前置任務、到期日（延誤自動往後推）', '', '', 'I', 'A／R', 'I']]],
    ['任務細節', [
      ['審核（等審核 → 完成）', '', '', 'C（本店執行項由店長核）', 'A（審核人）', ''],
      ['子項目、留言、@通知', '', '', 'R（本店相關）', 'R', 'R（被指派的）']]],
    ['工作量', [
      ['調整每人上限、超過提醒', '', '', '', 'A／R（主管）', '']]],
    ['行銷檔期', [
      ['檔期時程', 'I（App 活動通知）', 'I（大字版通知）', 'C（在地活動提案）', 'A／R', ''],
      ['宣傳物審稿', '', '', 'C（店頭可不可行）', 'A／R（設計做、行銷主管拍板）', ''],
      ['跨部門待辦（店頭布置、備貨、報到）', 'R（報名參加）', 'R（到場）', 'A／R（店員做、店長拍板）', 'C', '']]],
    ['AI 導入', [
      ['看板「提需求」', 'C（App 意見回饋）', 'C（請店員代填）', 'R（門市類）', 'R（行銷、客服類）', 'R（派工、施工類）'],
      ['上線關卡（評估、試行、上線、定期檢查）', 'I（告知有 AI 參與）', 'I', 'R（門市試用）', 'A／R（AI 工程師做、需求主管拍板）', 'R（師傅試用）']]],
    ['決策紀錄', [
      ['記錄與拍板', '', '', 'I', 'A／R', 'I']]],
    ['設定中心 › 人員與職位、自動化規則、顏色', [
      ['名單、規則開關', '', '', '', 'A／R（總部管理者）', ''],
      ['顏色', '', '', 'R（店員、店長都可改）', 'A／R', '']]]
  ];
  // ---------- 專案管理權限 ----------
  const PC = ['子女', '長輩', '門市店員', '門市店長', '總部', '技師'];
  const PERM = [
    ['專案清單', [
      ['檢視專案清單', '－', '－', '檢視（本店相關）', '檢視（本店相關）', '檢視（全部）', '－'],
      ['從範本建立專案', '－', '－', '－', '－', '新增（行銷企劃、AI 工程師、主管）', '－'],
      ['改職位、負責人、上線日', '－', '－', '－', '－', '修改（自己負責的；主管全部）', '－']]],
    ['任務表（表格｜看板｜時間軸｜我的任務）', [
      ['新增、指派任務', '－', '－', '－', '新增（在地活動提案）', '新增、修改', '－'],
      ['改任務狀態（看板拖曳）', '－', '－', '修改（被指派的）', '修改（本店相關）', '修改', '修改（被指派的）'],
      ['設前置任務、到期日', '－', '－', '－', '－', '修改', '－']]],
    ['任務細節', [
      ['審核（等審核 → 完成）', '－', '－', '－', '核准（本店執行項）', '核准（審核人）', '－'],
      ['子項目、留言、@通知', '－', '－', '留言（被指派的）', '留言', '新增、修改', '留言（被指派的）']]],
    ['工作量', [
      ['調整每人上限', '－', '－', '－', '－', '修改（主管）', '－']]],
    ['行銷檔期', [
      ['檔期時程、跨部門待辦', '檢視（App 活動頁）', '檢視（大字版）', '檢視', '修改（本店待辦）', '新增、修改', '－'],
      ['宣傳物審稿', '－', '－', '－', '留言', '核准（行銷主管）', '－']]],
    ['AI 導入', [
      ['看板「提需求」', '新增（App 意見回饋）', '新增（請店員代填）', '新增', '新增', '新增', '新增（師傅 App）'],
      ['上線關卡', '－', '－', '檢視', '檢視', '核准（需求主管）', '檢視']]],
    ['決策紀錄', [
      ['記錄與拍板', '－', '－', '檢視', '檢視', '新增、核准', '檢視']]],
    ['設定中心', [
      ['人員與職位、自動化規則', '－', '－', '－', '－', '修改（總部管理者）', '－'],
      ['顏色', '－', '－', '修改', '修改', '修改', '－']]]
  ];

  // ---------- 格子 ----------
  const ORD = ['A', 'R', 'C', 'I'];
  const split = v => { const i = v.indexOf('（'); return i < 0 ? [v, ''] : [v.slice(0, i), v.slice(i + 1).replace(/）$/, '')]; };
  function raciCell(v) {
    if (!v) return '<td class="rb0"></td>';
    const ks = [], ns = [];
    v.split('／').forEach(p => { const [m, n] = split(p.trim()); const k = m.trim()[0]; if (ORD.includes(k) && !ks.includes(k)) ks.push(k); if (n) ns.push(n); });
    ks.sort((x, y) => ORD.indexOf(x) - ORD.indexOf(y));
    return `<td class="rbc" style="${fill(ks[0])}"><b>${ks.join('／')}</b>${ns.length ? `<small>${E(ns.join('；'))}</small>` : ''}</td>`;
  }
  // 權限字：取最高的一級上色（核准 > 修改 > 新增 > 留言 > 檢視）
  const LV = ['核准', '修改', '新增', '留言', '檢視'];
  const level = w => LV.find(l => w.includes(l)) || '';
  function permCell(v) {
    const [m, n] = split(v || '－'); const w = m.trim();
    if (!w || w === '－') return '<td class="rb0">－</td>';
    const k = level(w);
    return `<td class="rbc" style="${k ? fill(k) : ''}"><b>${E(w)}</b>${n ? `<small>${E(n)}</small>` : ''}</td>`;
  }
  const legend = keys => `<div class="rblg">${keys.map(([k, t]) => `<span><i style="${fill(k)}">${E(k)}</i>${E(t)}</span>`).join('')}<span><i style="color:#c9bfc7">－</i>沒有權限，按鈕藏起來</span><a data-rbcolor="1">顏色可在「設定中心 › 顏色」調整 ›</a></div>`;
  const RLEG = [['A', '最後拍板（每項一個）'], ['R', '負責做'], ['C', '事前要問'], ['I', '事後通知']];
  const PLEG = LV.map(l => [l, '']);

  A.pmRbView = () => {
    const raci = `<div class="panel"><div class="ph">專案管理｜RACI 責任矩陣 <small>依系統功能分組，順序同專案管理頁由上到下；欄位依角色：消費者（子女、長輩）、門市店員、總部、技師</small></div><div class="pb">
      ${legend(RLEG).replace(/<span><i style="color:#c9bfc7">－<\/i>[^<]*<\/span>/, '')}
      <div style="overflow-x:auto"><table class="rbk" id="pmRaci"><thead><tr><th style="width:26%">工作</th>${RC.map(c => `<th class="c" style="width:14.8%">${E(c[0])}${c[1] ? `<small>${E(c[1])}</small>` : ''}</th>`).join('')}</tr></thead><tbody>
      ${RACI.map(([g, rows]) => `<tr class="grph"><td colspan="6">${E(g)}</td></tr>` + rows.map(r => `<tr><td>${E(r[0])}</td>${r.slice(1).map(raciCell).join('')}</tr>`).join('')).join('')}
      </tbody></table></div></div></div>`;
    const perm = `<div class="panel" style="margin-top:16px"><div class="ph">專案管理｜權限 <small>依系統功能分組 × 6 個身分；沒有權限的按鈕直接藏起來</small></div><div class="pb">
      ${legend(PLEG).replace(/<i style="([^"]*)">([^<]*)<\/i>/g, (s, st, k) => `<i style="${st}">${k}</i>`).replace(/<\/i><\/span>/g, '</i></span>')}
      <div style="overflow-x:auto"><table class="rbk" id="pmPerm" style="min-width:860px"><thead><tr><th style="width:22%">動作</th>${PC.map(c => `<th class="c">${E(c)}</th>`).join('')}</tr></thead><tbody>
      ${PERM.map(([g, rows]) => `<tr class="grph"><td colspan="7">${E(g)}</td></tr>` + rows.map(r => `<tr><td>${E(r[0])}</td>${r.slice(1).map(permCell).join('')}</tr>`).join('')).join('')}
      </tbody></table></div></div></div>`;
    return raci + perm;
  };

  // ---------- 原本的 RACI 責任矩陣、權限矩陣：渲染後整格上色、代號寫成完整的詞 ----------
  const WORD = { 看: '檢視', 增: '新增', 改: '修改', 核: '核准', 匯: '匯出' };
  const full = s => /^[看增改核匯]+$/.test(s) ? [...s].map(c => WORD[c]).join('、') : s;
  A.rbPaint = () => {
    document.querySelectorAll('#view table.v5m:not(.rbk)').forEach(tb => {
      tb.classList.add('rbk');
      const isPerm = /子項/.test((tb.querySelector('thead th') || {}).textContent || '');
      tb.querySelectorAll('tbody tr:not(.grph)').forEach(tr => [...tr.cells].slice(1).forEach(td => {
        const note = td.querySelector('.v5n'), n = note ? note.textContent : ''; if (note) note.remove();
        const m = td.textContent.trim();
        if (!m || m === '－') { td.className = 'rb0' + (td.classList.contains('v5xb') ? ' v5xb' : ''); td.textContent = m; return; }
        if (isPerm) {
          const w = full(m), k = level(w);
          td.className = 'rbc'; td.setAttribute('style', k ? fill(k) : '');
          td.innerHTML = `<b>${E(w)}</b>${n ? `<small>${E(n)}</small>` : ''}`;
        } else {
          const ks = ORD.filter(k => m.includes(k)); if (!ks.length) return;
          td.className = 'rbc'; td.setAttribute('style', fill(ks[0]));
          td.innerHTML = `<b>${E(m)}</b>${n ? `<small>${E(n)}</small>` : ''}`;
        }
      }));
      const lg = tb.closest('.pb') && tb.closest('.pb').querySelector('.v5lg');
      if (lg && isPerm) lg.innerHTML = legend(PLEG).replace(/^<div class="rblg">|<\/div>$/g, '') + '<br>範圍：（本）本店，（區）轄區，（全）全公司，（己）自己的工單，（遮）敏感欄位遮罩；匯出＝可以下載';
    });
  };

  // ---------- 設定中心 › 顏色 ----------
  function colorPanel() {
    const v = document.getElementById('view'); if (!v || v.querySelector('#pmColor')) return;
    const hq = !!window.JJJ_ME; // 門市與總部都可以改（12/18 使用者）
    const rows = KEYS.map(([k, g, t]) => { const c = CO.c[k], low = ratio(c, ink(c)) < 4.5;
      return `<tr><td>${g}</td><td>${E(t)}</td><td><span style="display:inline-flex;align-items:center;gap:8px"><input type="color" data-rbk="${E(k)}" value="${c}" aria-label="${E(t)} 的顏色"${hq ? '' : ' disabled'}><code>${c.toUpperCase()}</code></span></td><td><span style="display:inline-block;min-width:34px;padding:3px 10px;border-radius:6px;font-weight:700;text-align:center;${fill(k)}">${E(g === 'RACI' ? k : t)}</span>${low ? ' <span class="rbwarn">字和底色對比不夠，可能看不清楚</span>' : ''}</td></tr>`; }).join('');
    const log = CO.log.slice(-5).reverse().map(x => `<li>${E(x[0])}｜${E(x[1])}｜${E(x[2])}</li>`).join('');
    const html = `<div class="bi" id="pmColor"><div class="g12"><div class="panel s12"><div class="ph">顏色 <small>責任與權限的 RACI、權限整格底色；總部和門市都可以改，改了全平台一起換，留修改紀錄</small></div><div class="pb">
      <div class="rbset"><b>色系</b>${Object.keys(SETS).map(n => `<button type="button" data-rbset="${n}" aria-pressed="${CO.set === n}"${hq ? '' : ' disabled'}>${n}${n === '紫' ? '（同數據分析、熱力圖）' : n === '紅' ? '（同主色）' : ''}</button>`).join('')}<button type="button" aria-pressed="${CO.set === '自訂'}" disabled>自訂</button><span class="c-mu">選色系會自動配好深淺 5 階，也可以逐格改</span></div>
      <div style="overflow-x:auto"><table><thead><tr><th>用在哪</th><th>代號</th><th>顏色</th><th>預覽</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div style="display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap"><button class="b" type="button" data-rbreset="1"${hq ? '' : ' disabled'}>還原預設</button><span class="c-mu" style="font-size:12.5px">${hq ? '改了立即套用；字和底色對比不夠時會提醒' : '門市帳號只能檢視'}</span></div>
      ${log ? `<div style="font-size:12.5px;margin-top:10px"><b>修改紀錄</b><ul style="margin:4px 0 0;padding-left:1.2em">${log}</ul></div>` : ''}
    </div></div></div></div>`;
    v.insertAdjacentHTML('beforeend', html);
  }
  const who = () => (window.JJJ_ME && window.JJJ_ME.name) || '總部';
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const repaint = () => { const p = document.getElementById('pmColor'); if (p) { p.remove(); colorPanel(); } };
  document.addEventListener('change', e => {
    const i = e.target.closest && e.target.closest('#pmColor input[data-rbk]'); if (!i) return;
    const k = i.dataset.rbk; if (!/^#[0-9a-f]{6}$/i.test(i.value)) return;
    CO.c[k] = i.value; CO.set = '自訂'; CO.log.push([stamp(), who(), `${k} 改成 ${i.value.toUpperCase()}`]); save(); repaint();
  });
  document.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest('#pmColor [data-rbset],#pmColor [data-rbreset]');
    if (s) { const n = s.dataset.rbset || '紫'; CO.set = n; CO.c = fromSet(n); CO.log.push([stamp(), who(), s.dataset.rbreset ? '還原預設（紫）' : `色系改成${n}`]); save(); repaint(); return; }
    const r = e.target.closest && e.target.closest('[data-pmrb]');
    if (r) { A.state.rbTab = '專案管理'; A.save(); const n = [...document.querySelectorAll('#nav [data-tab]')].find(x => /系統設定/.test(x.textContent)); if (n) n.click(); setTimeout(() => { const b = [...document.querySelectorAll('#view .subt button')].find(x => x.textContent.trim() === '責任與權限'); if (b) b.click(); }, 400); return; }
    const g = e.target.closest && e.target.closest('[data-rbcolor]');
    if (g) { const b = [...document.querySelectorAll('#view .subt button')].find(x => x.textContent.trim() === '設定中心'); if (b) b.click(); setTimeout(() => { const p = document.getElementById('pmColor'); if (p) p.scrollIntoView({ block: 'start' }); }, 400); }
  });
  window.JJJCOLOR = { panel: colorPanel, get: () => CO, SETS, KEYS };
})();
