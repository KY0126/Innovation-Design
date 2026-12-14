// 揪居家｜S70（2026-12-15 使用者「照這樣改」）：夜間關懷、長輩關懷移到擴展期（與保全合作推出），每週關懷電話也在擴展期（與保險合作）。
// ③ 後關心＝產品售後（保固、保養清洗、報修、設備健檢）。
// 做法：長輩關懷相關畫面在試點期蓋上整頁半遮罩「功能擴展中，敬請期待」；營運階段切到擴展期（JJJPHASE ≥ 1）就不蓋，程式與資料表都保留。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const CARE = ['ch', 'gl', 'nset', 'n0', 'e1', 'c1', 'c2', 'c3', 'msum'];
  const shut = () => !((window.JJJPHASE ? window.JJJPHASE() : 0) >= 1);
  window.JJJS70 = { CARE, shut };
  if (!document.getElementById('s70Css')) {
    const st = document.createElement('style'); st.id = 's70Css'; st.textContent = `
.s70m{position:fixed;left:0;right:0;z-index:40;background:rgba(236,234,231,.88);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:0 24px}
.s70m b{font-size:1.4em;color:#5F5F66}.s70m span{color:#5F5F66;font-size:1em;line-height:1.6}`;
    document.head.appendChild(st);
  }
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    document.querySelectorAll('.s70m').forEach(x => x.remove());
    if (!view || !CARE.includes(v) || !shut()) return;
    const top = view.querySelector('.top'), nav = view.querySelector('nav.nav');
    const t = top ? Math.round(top.getBoundingClientRect().bottom) : 0, b = nav ? Math.round(window.innerHeight - nav.getBoundingClientRect().top) : 0;
    const m = document.createElement('div'); m.className = 's70m'; m.setAttribute('role', 'note'); m.style.top = t + 'px'; m.style.bottom = b + 'px';
    m.innerHTML = '<b>功能擴展中，敬請期待</b><span>長輩關懷將於擴展期與保全合作推出</span>';
    view.appendChild(m);
  });
  window.addEventListener('jjjphase', () => { try { J.render && J.render(); } catch (e) { } });
})();
