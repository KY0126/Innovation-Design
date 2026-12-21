// S123（12/22）：企業後台在手機上「電腦版可以、手機不行」的修正
// 1. 卡片標題右邊有「⚙ 調整」時，手機上標題被擠成一字一行 → 標題列可以換行，按鈕不拆字
// 2. 一排 3～6 格的數字卡、規則格在手機上改成一排兩格
// 3. 系統設定 › 資料流：輸入框與「分鐘／點」同一行，輸入框跟著格子縮
// 4. 圖表上只有滑鼠移上去才看得到的數字（SVG <title>），手機點一下就顯示
(function () {
  const G = (n, sp) => `#view [style*="grid-template-columns:repeat(${n},${sp}"],#view [style*="grid-template-columns: repeat(${n},${sp}"]`;
  const grids = [3, 4, 5, 6].map(n => G(n, '') + ',' + G(n, ' ')).join(',');
  const css = `@media(max-width:760px){
#view .ph{flex-wrap:wrap;row-gap:4px}
#view .ph .fxt,#view .ph button,#view .pschip{white-space:nowrap;flex:none}
#view .ph>span,#view .psflt,#view div[style*="display:flex;align-items:baseline"],#view .pb>div[style*="display:flex;gap:14px;align-items:center"]{flex-wrap:wrap}
${grids}{grid-template-columns:repeat(2,minmax(0,1fr))!important}
#view label>span:has(>input.jnum){flex-wrap:nowrap}
#view label input.jnum{width:auto!important;min-width:0;flex:1 1 0;max-width:96px}
#view label>span:has(>input.jnum)>span{white-space:nowrap;flex:none}
}
#mobTip{position:fixed;z-index:80;max-width:240px;background:#2b2a2e;color:#fff;font-size:13px;line-height:1.5;padding:6px 10px;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.25);pointer-events:none}
#mobTip[hidden]{display:none}`;
  const st = document.createElement('style'); st.id = 'admMob'; st.textContent = css; document.head.appendChild(st);
  let tip = null, tm = 0;
  document.addEventListener('click', e => {
    if (!matchMedia('(pointer: coarse)').matches) return; // 電腦用滑鼠移上去本來就看得到
    const el = e.target.closest && e.target.closest('#view svg rect,#view svg path,#view svg polygon,#view svg circle');
    const t = el && el.querySelector(':scope > title');
    if (!t || !t.textContent.trim()) return;
    if (!tip) { tip = document.createElement('div'); tip.id = 'mobTip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip); }
    tip.textContent = t.textContent.trim(); tip.hidden = false;
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, e.clientX - r.width / 2)) + 'px';
    tip.style.top = Math.max(8, e.clientY - r.height - 14) + 'px';
    clearTimeout(tm); tm = setTimeout(() => { tip.hidden = true; }, 2500);
  });
})();
