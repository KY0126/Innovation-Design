// 揪居家｜S80 師傅手機（V3-9-5；2026-12-16 使用者「照這樣改」）
// ① 步驟改 5 個進度圈：出發、到場打卡、施工、現場異常、完工三樣（有送出的畫面套同一排）
// ② 工單卡四邊內距 16px：第一行「林媽媽家」靠左、「工單 W-…」靠右（純文字、不斷行、數字等寬、無粉紅底）；日期與項目整行寬度
// ③ 「今天要帶」等卡片左右 16px、每列上下 12px；卡片間距 12px、頁面左右邊界 16px
// ④ 完工三樣（近照、5 秒測試影片、保固序號）：已完成紅底數字、進行中紅框、還沒開始灰框；三樣齊了才能按完工（沿用 s50.js 的擋關）
(function () {
  const J = window.JJJ; if (!J) return;
  const S = J.S;
  const CSS = `
.k3 .zjob{display:block!important;padding:16px!important;margin:12px 16px!important}
.k3 .zjob .zj1{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.k3 .zjob .zwo{font-size:12.5px;color:var(--muted,#767676);white-space:nowrap;font-variant-numeric:tabular-nums;background:none;padding:0}
.k3 .zjob .zsm{margin-top:4px}
.k3 .zc{margin:12px 16px!important;padding:12px 16px!important}
.k3 .zli{padding:12px 0!important;align-items:center}
.k3 .zrb,.k3 .zob{width:calc(100% - 32px)!important;margin-left:16px!important;margin-right:16px!important}
.k3 .zmap{margin:12px 16px!important}
.k3 .stpr,.s80stp{margin:12px 16px 4px!important;padding:0!important}
.s80stp .sl{font-size:11px}
.s80t3{margin:12px 16px;padding:12px 16px;background:var(--card,#fff);border-radius:12px}
.s80t3 .t{display:flex;justify-content:space-between;align-items:baseline;font-weight:700}.s80t3 .t span{font-size:13px;color:var(--muted);font-weight:400}
.s80t3 .r{display:flex;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line,#EFEDEA);margin-top:8px}.s80t3 .r:first-of-type{margin-top:8px}
.s80t3 .c{width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;border:1.5px solid #C9C2C6;color:#8C848A;flex:none;font-variant-numeric:tabular-nums}
.s80t3 .r.done .c{background:var(--brand);border-color:var(--brand);color:#fff}.s80t3 .r.cur .c{border:2px solid var(--brand);color:var(--brand)}
.s80t3 .r b{font-weight:500;flex:1}.s80t3 .r small{color:var(--muted)}`;
  if (!document.getElementById('tk80Css')) { const s = document.createElement('style'); s.id = 'tk80Css'; s.textContent = CSS; document.head.appendChild(s); }
  const IDX = { k1: 0, k2: 1, krad: 1, k3: 1, k4: 2, trv: 2, tkit: 2, tc: 2, tdf: 3, t3: 4 };
  const NAMES = ['出發', '到場打卡', '施工', '現場異常', '完工三樣'];
  const T3 = [['near', '施工後近照'], ['vid', '5 秒測試影片'], ['sn', '保固序號']];
  function steps(view, v) {
    const old = view.querySelector('.stpr'); if (!old || old.dataset.s80) return;
    const LB = { '出發': 0, '到了': 1, '打招呼': 1, '開始服務': 2, '覆核': 2, '施工': 2, '驗收': 4, '完工': 4 };
    const on = old.querySelector('li.on .sl, li:not(.done) .sl'), lb = on ? on.textContent.trim() : '';
    let i = lb in LB ? LB[lb] : IDX[v]; if (i == null) return;
    const o = document.createElement('ol'); o.className = 'stpr s80stp'; o.dataset.s80 = '1'; o.setAttribute('aria-label', '到府步驟');
    o.innerHTML = NAMES.map((n, k) => `<li class="${k < i ? 'done' : k === i ? 'on' : ''}"><span class="sn">${k + 1}</span><span class="sl">${n}</span></li>`).join('');
    old.replaceWith(o);
  }
  function job(view) {
    view.querySelectorAll('.zjob').forEach(z => {
      if (z.dataset.s80) return; z.dataset.s80 = '1';
      const b = z.querySelector('b'), sm = z.querySelector('.zsm'), pill = z.querySelector('.pill'); if (!b || !pill) return;
      const code = pill.textContent.trim();
      z.innerHTML = `<div class="zj1"><b>${b.textContent}</b><span class="zwo">工單 ${code}</span></div><div class="zsm">${sm ? sm.textContent : ''}</div>`;
    });
  }
  function t3card(view) {
    const ly = view.querySelector('.scroll'); if (!ly || view.querySelector('.s80t3')) return;
    const sum = view.querySelector('[data-s50t3]');
    const d = (window.JJJ50 && window.JJJ50.st && window.JJJ50.st.t3) || {};
    const flags = T3.map(([k]) => !!view.querySelector(`[data-s52at="${ {near:'near',vid:'vid',sn:'sn'}[k] }"][aria-pressed="true"]`));
    const n = flags.filter(Boolean).length, cur = flags.indexOf(false);
    const html = `<div class="s80t3" data-s80t3="1"><div class="t">完工三樣<span>已完成 ${n}／3</span></div>${T3.map(([k, l], i) => `<div class="r ${flags[i] ? 'done' : i === cur ? 'cur' : ''}"><span class="c">${i + 1}</span><b>${l}</b><small>${flags[i] ? '已上傳' : i === cur ? '進行中' : '還沒開始'}</small></div>`).join('')}<div class="muted" style="font-size:12.5px;margin-top:4px">${n < 3 ? '三樣齊了才能結案' : '三樣都齊了，可以結案'}</div></div>`;
    ly.insertAdjacentHTML('afterbegin', html);
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    if (!S.me || S.me.role !== 'tech') return;
    steps(view, v); job(view);
    if (v === 't3') t3card(view);
  });
})();
