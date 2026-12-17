// 揪居家｜S54 方案頁正式版型（示意總表 2 的 A1～A8，12/11 使用者「照這樣改」）
// 共用元件：大圖＋圖下一行灰字、場域小字＋標題＋說明、服務規格表、直式展開區塊（用文字「展開／收合」）、固定底欄。
// 紅色只用在價格與主按鈕；不用彩色小標籤；展開用文字，不用細線圖示。各頁自己決定放哪些區塊。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, esc } = J;
  const CAP = '示意圖，位置與效果以師傅到府覆核為準';
  const PRICE = '組合價 $3,399 起'; // S59：揪夜安改三個一次付清的組合包（官網價 2026-12-13）
  const SPEC = [['預計施工時間', '約 2 小時'], ['最快可預約', '12/16 起'], ['保固', '設備 5 年'], ['施工方式', '背膠固定，不鑽孔']];
  const open = () => (S.s54o || (S.s54o = {}));
  const hero = (inner, cap) => `<div class="s54hero">${inner}</div><div class="s54cap">${cap || CAP}</div>`;
  const head = (k, t, d) => `<div class="s54sec"><div class="k">${k}</div><div class="t">${t}</div>${d ? `<p class="d">${d}</p>` : ''}</div>`;
  const spec = (rows) => `<div class="card s54spec" data-s54spec="1"><h3>服務規格</h3>${(rows || SPEC).map(([a, b]) => `<div class="r"><span>${a}</span><span>${b}</span></div>`).join('')}</div>`;
  // rows：[鍵, 標題, 摘要, 內文, 預設展開]
  const acc = (rows) => `<div class="card s54acc" data-s54acc="1">${rows.map(([k, t, sm, body, on]) => {
    const o = open()[k] != null ? open()[k] : !!on;
    return `<details data-s54k="${k}" ${o ? 'open' : ''}><summary><b>${t}</b><span>${sm ? sm + '｜' : ''}<i class="o">展開</i><i class="c">收合</i></span></summary><div class="s54bd">${body}</div></details>`;
  }).join('')}</div>`;
  const FLOW = [['門市店員到府確認', '量測現場，給你正式報價'], ['長輩本人同意', '同意了才排工，不同意不收費'], ['師傅到府安裝', '標準安裝包約 2 小時'], ['驗收與教學啟用', '長輩逐項說「沒問題」'], ['後關心', '保固、保養清洗與報修，由門市店員負責']];
  const flow = () => `<div class="s54fl">${FLOW.map(([t, s], k) => `<div><i>${k + 1}</i><span><b>${t}</b><small>${s}</small></span></div>`).join('')}</div>`;
  const FAQ = [['一定要鑽孔嗎？', '標準安裝用背膠固定，不鑽孔。老屋門框或牆面材質不適合時，由師傅現場確認，並先報價經你同意才施工。'], ['多久可以裝好？', '標準安裝包約 2 小時；加裝包每項約 30～60 分鐘。實際時間以門市排班和師傅到府覆核為準。'], ['加價怎麼算？', '需要改電線或打孔，從 +300 起，依現場狀況報價；沒有同意不會加收。']];
  const faq = () => FAQ.map(([q, a]) => `<div class="s54q"><b>${q}</b><div>${a}</div></div>`).join('');
  const bar = (left, btn, top) => `<div class="s54bar" data-s54bar="1">${top ? `<div class="s54dg">${top}</div>` : ''}<div class="s54bl">${left || ''}</div>${btn}</div>`;
  const dis = (b) => `<span class="s54btn">${b}</span>`;
  const STAT = { r: '需處理', y: '建議處理', g: '良好' };
  window.JJJS54 = { CAP, PRICE, SPEC, hero, head, spec, acc, flow, faq, bar, dis, STAT };

  // 展開／收合的狀態記在 S，重畫（例如選了方式）後維持
  document.addEventListener('toggle', (e) => { const d = e.target; if (d && d.matches && d.matches('details[data-s54k]')) open()[d.dataset.s54k] = d.open; }, true);

  if (!document.getElementById('s54Css')) {
    const s = document.createElement('style'); s.id = 's54Css'; s.textContent = `
.s54hero{margin:0 20px;border-radius:12px;overflow:hidden;background:#EEE}.s54hero>.card{margin:0!important;border-radius:0}
.s54cap{margin:6px 20px 0;font-size:13px;line-height:1.5;color:#6B6262}
.s54sec{margin:16px 20px 0}.s54sec .k{font-size:13px;color:#6B6262}.s54sec .t{font-size:20px;font-weight:600;margin:4px 0 6px;color:#1F1A1A;line-height:1.35}.s54sec .d{margin:0;font-size:15px;line-height:1.6;color:#3A3333}
.s54pr{margin-top:12px}.s54pr b{display:block;font-size:20px;font-weight:700;color:#C8102E}.s54pr small{display:block;margin-top:2px;font-size:13px;color:#6B6262}
.s54spec h3{margin:0 0 2px;font-size:15px;font-weight:600}.s54spec .r span:first-child{white-space:nowrap}.s54spec .r span:last-child{text-align:right}.s54spec .r{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid #EEE8E6;font-size:14px}.s54spec .r span:first-child{color:#6B6262}
.s54acc{padding-top:2px!important;padding-bottom:2px!important}.s54acc details{border-top:1px solid #EEE8E6}.s54acc details:first-child{border-top:0}
.s54acc summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;list-style:none;cursor:pointer;font-size:15px}.s54acc summary::-webkit-details-marker{display:none}
.s54acc summary b{font-weight:600}.s54acc summary span{font-size:13px;color:#6B6262;text-align:right}.s54acc summary i{font-style:normal}.s54acc .c{display:none}.s54acc details[open] .o{display:none}.s54acc details[open] .c{display:inline}
.s54bd{padding:0 0 12px;font-size:14px;line-height:1.7;color:#3A3333}.s54bd .g{font-size:13px;color:#6B6262;margin-top:8px}.s54bd .g:first-child{margin-top:0}
.s54bd .rw{display:flex;justify-content:space-between;gap:10px}.s54bd .rw.s54pi{align-items:center;margin:6px 0}.s54pi img{flex:none;width:56px;height:56px;object-fit:contain;background:#fff;border:1px solid #EEE8E6;border-radius:8px}.s54pi .s54pn{flex:1;min-width:0}.s54pi .s54pn small{display:block;font-size:12px;color:#6B6262;margin-top:2px}.s54pi>span:last-child{flex:none}.s54bd .rw span:last-child{white-space:nowrap}
.s54fl>div{display:flex;gap:10px;align-items:flex-start;padding:4px 0}.s54fl i{flex:none;width:28px;height:28px;border-radius:50%;border:1.5px solid #D9D2CF;color:#8A8282;font-style:normal;font-size:14px;display:flex;align-items:center;justify-content:center}.s54fl b{display:block;font-weight:600;color:#3A3333}.s54fl small{display:block;font-size:13px;color:#6B6262}
.s54q{margin-top:8px}.s54q:first-child{margin-top:0}.s54q b{display:block;font-weight:600}
.s54lk{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:48px;padding:0;border:0;border-top:1px solid #EEE8E6;background:none;font:inherit;font-size:15px;font-weight:600;color:inherit;text-align:left;cursor:pointer}.s54lk:first-child{border-top:0}.s54lk span{font-weight:400;font-size:13px;color:#6B6262;text-align:right}
.s54bar{position:sticky;bottom:-16px;margin:12px 0 -16px;padding:10px 20px 28px;background:var(--card,#fff);border-top:1px solid var(--line,#EEE8E6);display:flex;gap:12px;align-items:center;justify-content:space-between;z-index:5;box-shadow:0 60px 0 0 #fff}
.s54bar{flex-wrap:wrap;row-gap:10px}.s54dg{flex:0 0 calc(100% + 40px);margin:-10px -20px -2px;padding:8px 0;box-sizing:border-box;background:#F4F1EF;text-align:center;font-size:14px;color:#3A3333;line-height:1.4}.s54dg button{font:inherit;font-weight:600;color:#C8102E;background:none;border:0;padding:0;margin:0;text-decoration:underline;cursor:pointer;min-height:0;width:auto}
.s54bar .btn{flex:none;width:auto;margin:0;padding:0 18px;min-height:44px}#view .scroll:has(.s54bar){padding-bottom:16px!important}.s54bl{flex:1;min-width:0;font-size:14px;color:#6B6262;line-height:1.4}.s54bl b{display:block;font-size:18px;font-weight:700;color:#C8102E}
.s54bar.two .btn{flex:1;padding:0 8px}.s54bar.two .btn.ghost{background:#fff;color:#1F1A1A;border:1px solid #D9D2CF}
.s54off{opacity:.45}
.s54seg .seg button[aria-pressed=true],.s54seg.seg button[aria-pressed=true]{background:#EFEBEA!important;color:#1F1A1A!important;border-color:#D9D2CF!important}
.aifab.s54up{z-index:30}`;
    document.head.appendChild(s);
  }
})();
