// 揪居家｜S81-P 共用商品動作列（2026/12/15 使用者選樣式 B 並說「照這樣改」）
// 畫面上出現一個商品，就用同一組動作：3D 看看｜AR 放現場｜放進我家｜比較同類｜分享給家人。
// 依情境只換主按鈕；已在本頁的動作不重複出現（呼叫端用 skip 拿掉）。
// 每個動作沿用各頁原本的 data-* 屬性與處理程式，本檔只負責畫面與「3D 看看／放進我家」進擺擺看。
(function () {
  if (window.JJJPROW) return;
  const G = {
    '3D 看看': ['<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/>', '<path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'],
    'AR 放現場': ['<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/>', '<path d="M12 8l4 2.2v4.6L12 17l-4-2.2v-4.6z"/>'],
    '放進我家': ['<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>', '<rect x="10" y="13" width="4" height="4"/>'],
    '比較同類': ['<rect x="3.5" y="5" width="7" height="14" rx="1.5"/><rect x="13.5" y="5" width="7" height="14" rx="1.5"/>', '<path d="M6 9h2M16 9h2M6 12h2M16 12h2"/>'],
    '分享給家人': ['<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>', '<circle cx="18" cy="5.5" r="2.5"/>']
  };
  const ORDER = Object.keys(G);
  const css = document.createElement('style');
  css.textContent = `.prow{margin:10px 12px;background:#fff;border-radius:12px;padding:12px 0}
.prow .pt{font-size:13px;color:#77707A;margin:0 12px 8px}
.prow .pg{display:grid}
.prow .pg button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:none;border:0;border-left:1px solid #EEE;padding:2px 0;min-height:56px;font:inherit;font-size:12.5px;color:#4C5058;white-space:nowrap;text-align:center;cursor:pointer}
.prow .pg button:first-child{border-left:0}
.prow .pg button[aria-pressed="true"]{color:#C8102E;font-weight:700}
.prow svg{display:block}
.prow.hero .pt b{color:#3D3A40;margin-right:10px}
.prow.hero .ic{position:relative;display:grid;place-items:center;width:28px;height:28px}
.prow.hero .ic::before{content:"";position:absolute;left:50%;top:50%;width:52px;height:52px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(228,72,112,.30),rgba(228,72,112,.12) 60%,rgba(228,72,112,0));pointer-events:none}
.prow.hero .ic::after{content:"";position:absolute;right:-6px;top:-4px;width:8px;height:8px;border-radius:50%;background:#E0263C;box-shadow:0 0 0 2px #fff}
.prow.hero .ic svg{position:relative}
@media (max-width:359px){.prow .pg button{font-size:11.5px}}`;
  document.head.appendChild(css);
  const svg = k => `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g stroke="#9A9A9A">${G[k][0]}</g><g stroke="#C8102E">${G[k][1]}</g></svg>`;
  // acts：{ '3D 看看': 'data-es="3d"', ... }，值是要放在按鈕上的屬性字串；沒給的動作不顯示
  // opt.label：改顯示文字（例：3D 已開時「看照片」）；opt.pressed：哪些按鈕是按下狀態；opt.title：上方小標
  function html(acts, opt = {}) {
    const K = ORDER.filter(k => acts[k]);
    if (!K.length) return '';
    const lb = opt.label || {}, pr = opt.pressed || {};
    // opt.hero（S105 商品頁）：上方一句說明＋圖示粉色光暈與紅點（紅點＝揪居家新增），光暈與紅點都對準圖示中心
    const title = opt.hero ? '<b>買之前，先放到家裡看看</b>用手機鏡頭就能看' : opt.title;
    return `<div class="prow${opt.hero ? ' hero' : ''}" role="group" aria-label="商品動作">${title ? `<div class="pt">${title}</div>` : ''}<div class="pg" style="grid-template-columns:repeat(${K.length},1fr)">${K.map(k => `<button type="button" ${acts[k]}${pr[k] ? ' aria-pressed="true"' : ''}>${opt.hero ? `<span class="ic">${svg(k)}</span>` : svg(k)}${lb[k] || k}</button>`).join('')}</div></div>`;
  }
  // AR 放現場（沒有專屬 AR 頁的商品）：Demo 只示意開相機
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-prowar]'); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const J = window.JJJ || {}; if (J.toast) J.toast('示範：開啟相機，把這個商品放到你家看看尺寸');
  }, true);
  // 3D 看看／放進我家：帶商品進擺擺看（擺擺看本身就是 3D 公版）
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-prowbb]'); if (!t) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const J = window.JJJ || {}, sku = t.dataset.prowbb;
    if (J.openBB) J.openBB(sku ? { sku, once: 1 } : {});
    else if (J.toast) J.toast('擺擺看還沒準備好');
  }, true);
  window.JJJPROW = { html, ORDER };
})();
