// 檔名 s70care.js：與 s70.js（S70 揪揪居家評估，另一個視窗）分開。
// 揪居家｜S70（2026-12-15 使用者「照這樣改」）：夜間關懷、長輩關懷移到擴展期（與保全合作推出），每週關懷電話也在擴展期（與保險合作）。
// ③ 後關心＝產品售後（保固、保養清洗、報修、設備健檢）。
// 做法：長輩關懷相關畫面在試點期蓋上整頁半遮罩「功能擴展中，敬請期待」；營運階段切到擴展期（JJJPHASE ≥ 1）就不蓋，程式與資料表都保留。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const CARE = ['ch', 'gl', 'n0', 'e1', 'c1', 'c2', 'c3', 'msum'];
  const shut = () => !((window.JJJPHASE ? window.JJJPHASE() : 0) >= 1);
  window.JJJS70C = { CARE, shut };
  if (!document.getElementById('s70cCss')) {
    const st = document.createElement('style'); st.id = 's70cCss'; st.textContent = `
.s70cm{position:fixed;left:0;right:0;z-index:40;background:rgba(236,234,231,.88);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:0 24px}
.s70cp{position:relative}.s70cp>.s70co{position:absolute;inset:-4px;z-index:5;background:rgba(236,234,231,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;border-radius:12px;padding:0 20px}.s70cp>.s70co b{font-size:1.25em;color:#5F5F66}.s70cp>.s70co span{color:#5F5F66}
.s70cm b{font-size:1.4em;color:#5F5F66}.s70cm span{color:#5F5F66;font-size:1em;line-height:1.6}`;
    document.head.appendChild(st);
  }
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    document.querySelectorAll('.s70cm').forEach(x => x.remove());
    if (!view || !CARE.includes(v) || !shut()) return;
    const top = view.querySelector('.top'), nav = view.querySelector('nav.nav');
    const t = top ? Math.round(top.getBoundingClientRect().bottom) : 0, b = nav ? Math.round(window.innerHeight - nav.getBoundingClientRect().top) : 0;
    const m = document.createElement('div'); m.className = 's70cm'; m.setAttribute('role', 'note'); m.style.top = t + 'px'; m.style.bottom = b + 'px';
    m.innerHTML = '<b>功能擴展中，敬請期待</b><span>長輩關懷將於擴展期與保全合作推出</span>';
    view.appendChild(m);
  });
  // 通知設定（nset）同一頁還有試點要用的「行銷訊息」與「提醒頻率」（保養、保固），所以只蓋上半部的長輩關懷設定
  const part = (view) => {
    if (view.querySelector('.s70cp')) return;
    const mk = [...view.querySelectorAll('.sec')].find(x => /^(行銷訊息|提醒頻率)/.test(x.textContent.trim()));
    const box = mk && mk.parentElement; if (!box) return;
    const kids = []; for (const c of box.children) { if (c === mk) break; if (!c.matches('.top,nav,.s70cp')) kids.push(c); }
    const lead = kids.findIndex(c => c.textContent.trim().length > 0 && !/^標「必要」/.test(c.textContent.trim()));
    const take = kids.slice(lead < 0 ? 0 : lead); if (!take.length) return;
    const w = document.createElement('div'); w.className = 's70cp'; take[0].before(w); take.forEach(c => w.appendChild(c));
    const o = document.createElement('div'); o.className = 's70co'; o.setAttribute('role', 'note');
    o.innerHTML = '<b>功能擴展中，敬請期待</b><span>異常通知、每日平安與通知順序，將於擴展期與保全合作推出</span>'; w.appendChild(o);
    w.querySelectorAll('button,input,select,a').forEach(x => x.setAttribute('tabindex', '-1'));
  };
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => { if (v === 'nset' && view && shut()) setTimeout(() => part(view), 0); });
  window.addEventListener('jjjphase', () => { try { J.render && J.render(); } catch (e) { } });
})();
