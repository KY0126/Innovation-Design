// 揪居家｜S80 統一手機頂列（V3-12、V3-11-2；2026-12-16 使用者「照這樣改」）
// 每次換畫面後，把 #view 最上面的頂列整理成同一套：左「‹ 返回」（分頁首頁留空 48px）、中間標題（單行，放不下用「…」）、右邊依序「導覽、大字、✕」。
// 每顆鈕 36px 高、點擊範圍 44px、圓角 18、字 13px；間距 8px、左右邊距 16px；疊在相機或照片上用半透明黑底（.tb-ov）。
// 共用 class：.tb（頂列）、.tb-l／.tb-t／.tb-r（左中右）、.tb-btn（頂列鈕）、.tb-back、.tb-x（✕ 圓鈕）、.tb-act（紅框紅字，例：找真人）。
// 原本的 .top、.back、.hhelp、.aplus、.stf h1 都保留（e2e 與各頁程式仍用這些選擇器）。
// 不套用：模擬外部畫面（線上購物 .estop、App 內瀏覽器 .shtop、LINE .lh、.rwLtop）。
// ✕ 離開：可中途離開的流程（居家評估、量測、擺擺看）點 ✕ 跳出「先離開？」；加購與訂閱、許心願沿用各自的確認面板。
// 手機返回鍵：用 history 保留一層「返回」紀錄；按返回鍵＝按畫面上的「‹ 返回」，流程中不會直接離開 App。
(function () {
  const J = window.JJJ; if (!J) return;
  const S = J.S;
  const LIVE = !!window.JJJ_LIVE;
  const CSS = `
.top.tb,.stf.tb,.s70art.tb,.tb{display:flex!important;align-items:center;gap:8px;height:56px;min-height:56px!important;max-height:56px;padding:0 16px!important;box-sizing:border-box;flex-wrap:nowrap!important}
.tb .tb-l{flex:none;min-width:48px;display:flex;align-items:center}
.tb .tb-t{flex:1!important;min-width:0;text-align:center;font-size:17px!important;font-weight:700;line-height:36px!important;height:36px;margin:0!important;padding:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block!important;position:static!important;transform:none!important;pointer-events:auto;background:none!important;border-radius:0!important;width:auto!important;left:auto!important;right:auto!important;top:auto!important}
.tb .tb-r{flex:none;margin-left:auto;min-width:48px;display:flex;align-items:center;justify-content:flex-end;gap:8px}
.tb-btn{position:relative!important;flex:none;height:36px!important;min-height:0!important;min-width:0!important;width:auto;display:inline-flex!important;align-items:center;justify-content:center;box-sizing:border-box;border:1px solid #DCDCDC!important;border-radius:18px!important;background:#fff!important;color:#4C5058!important;font-family:inherit;font-size:13px!important;font-weight:400;line-height:1!important;padding:0 10px!important;margin:0!important;cursor:pointer;white-space:nowrap;left:auto!important;top:auto!important;right:auto!important;transform:none!important;text-align:center}
.tb-btn::after{content:"";position:absolute;left:50%;top:50%;width:max(100%,44px);height:44px;transform:translate(-50%,-50%)}
.tb-back{border:0!important;background:none!important;padding:0!important;font-size:15px!important;color:var(--ink,#3D3A40)!important;justify-content:flex-start!important;min-width:48px!important;border-radius:0!important}
.tb-x{width:36px!important;padding:0!important;border-radius:50%!important;color:#3D3A40!important}.tb-x svg{display:block}
.tb-act{border-color:var(--brand,#D4003C)!important;color:var(--brand,#D4003C)!important}
.tb.tb-ov{background:rgba(0,0,0,.45)!important;color:#fff;border-bottom:0!important}
.tb-ov .tb-t{color:#fff!important}.tb-ov .tb-back{color:#fff!important}
.tb-ov .tb-btn:not(.tb-back){background:rgba(0,0,0,.35)!important;border-color:rgba(255,255,255,.6)!important;color:#fff!important}
.mnTop.tbm{display:block!important;height:150px}.mnTop .tb.mnRow{position:absolute!important;left:0;right:0;top:0;z-index:3;background:transparent!important}
.mnTop .mnRow .back{position:static!important}.mnTop .mnRow h1{position:static!important;height:36px!important;font-weight:500!important;color:#fff!important}
.hgrp80{position:absolute;top:50%;transform:translateY(-50%);left:39%;display:flex;gap:8px;align-items:center}
.tbx80bg{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:60;display:flex;align-items:flex-end}
.tbx80{background:#fff;border-radius:22px 22px 0 0;width:100%;padding:10px 20px 22px;box-sizing:border-box;color:var(--ink,#2B2B29)}
.tbx80 .grab{display:block;width:40px;height:4px;border-radius:2px;background:#DDD8D4;margin:0 auto 14px}
.tbx80 h3{font-size:19px;margin:0 0 4px}.tbx80 p{font-size:14px;color:var(--muted,#77716D);margin:0 0 14px}
.tbx80 .btn{display:block;width:100%;min-height:48px;margin:0 0 10px!important}`;
  if (!document.getElementById('tb80Css')) { const s = document.createElement('style'); s.id = 'tb80Css'; s.textContent = CSS; document.head.appendChild(s); }

  const X_SVG = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2L12 12M12 2L2 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  // 可以中途離開的流程（✕＋「先離開？」）
  const XV = /^(s70[a-i]|b[1-4]|bb|ar|arm|esar|whome|par)$/;
  const SKIP = '.lh,.rwLtop,.estop,.shtop,.eShop,.armat,.card,.sheet,.sheet-bg,.jhbg,nav';
  const cur = () => S.stack[S.stack.length - 1];
  const staff = () => S.me && (S.me.role === 'advisor' || S.me.role === 'tech');

  function mk(cls, txt, attrs) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; if (txt != null) b.textContent = txt; Object.entries(attrs || {}).forEach(([k, v]) => b.setAttribute(k, v)); return b; }
  function helpBtn() { const b = mk('hhelp tb-btn', '導覽', { 'aria-haspopup': 'true', 'aria-expanded': 'false' }); b.setAttribute('onclick', 'window.JJJHELP&&JJJHELP(this)'); return b; }
  function bigBtn() { return mk('aplus tb-btn', '大字', { 'data-a': 'big', 'aria-pressed': String(!!S.big) }); }
  function xBtn() { const b = mk('tb-btn tb-x', null, { 'aria-label': '離開', 'data-tbx': '1' }); b.innerHTML = X_SVG; return b; }

  function findBar(view) {
    const c = [...view.querySelectorAll('.top,.stf,.s70art')].filter(e => !e.parentElement.closest(SKIP) && !e.matches('.lh,.rwLtop,.estop,.shtop'));
    return c[0] || null;
  }

  function build(bar, v) {
    if (bar.classList.contains('tb') || bar.dataset.tb80) return;
    if (bar.classList.contains('mnTop')) { // 使用說明書封面：頂列疊在照片上
      const row = document.createElement('div'); row.className = 'mnRow';
      [...bar.children].filter(e => e.matches('.back,h1')).forEach(e => row.appendChild(e)); bar.appendChild(row); bar.classList.add('tbm'); bar.dataset.tb80 = '1';
      return build(row, v), row.classList.add('tb-ov');
    }
    const ov = !!bar.closest('.c9ar,.s70ar');
    const kids = [...bar.children];
    const isBack = e => e.tagName === 'BUTTON' && /^‹/.test(e.textContent.trim());
    let back = kids.find(isBack) || null;
    const title = kids.find(e => e.tagName === 'H1') || kids.find(e => e.classList.contains('pill')) || kids.find(e => e.tagName === 'B') || null;
    const leave = kids.find(e => e !== back && (e.dataset.coLeave || e.dataset.wleave));
    let help = kids.find(e => e.classList.contains('hhelp'));
    let big = kids.find(e => e.classList.contains('aplus'));
    const others = kids.filter(e => ![back, title, leave, help, big].includes(e) && !e.classList.contains('tsp') && !(e.tagName === 'SPAN' && !e.textContent.trim() && !e.children.length));
    const L = document.createElement('div'); L.className = 'tb-l';
    const R = document.createElement('div'); R.className = 'tb-r';
    if (back) { back.removeAttribute('style'); back.classList.add('tb-btn', 'tb-back'); if (/取消/.test(back.textContent)) back.textContent = '‹ 返回'; L.appendChild(back); }
    if (title) { title.removeAttribute('style'); title.classList.add('tb-t'); title.classList.remove('pill'); }
    const isStf = bar.classList.contains('stf') || staff();
    others.forEach(e => { if (e.tagName === 'BUTTON' || e.tagName === 'A') { e.removeAttribute('style'); e.classList.add('tb-btn'); if (e.classList.contains('aireal')) e.classList.add('tb-act'); } R.appendChild(e); });
    if (!LIVE && v !== 'ai') { if (!help) help = helpBtn(); else { help.removeAttribute('style'); help.classList.add('tb-btn'); } R.appendChild(help); } else if (help) R.appendChild(help);
    if (v !== 'ai') { if (!big) big = bigBtn(); big.removeAttribute('style'); big.classList.add('tb-btn'); R.appendChild(big); } // S93-8：店員、師傅頁也補「大字」
    else if (big) { big.removeAttribute('style'); big.classList.add('tb-btn'); R.appendChild(big); }
    if (leave) { leave.removeAttribute('style'); leave.className = 'tb-btn tb-x'; leave.setAttribute('aria-label', '離開'); leave.innerHTML = X_SVG; R.appendChild(leave); }
    else if (XV.test(v) && !isStf) R.appendChild(xBtn());
    [...bar.childNodes].forEach(n => n.remove());
    bar.append(L); if (title) bar.append(title); else { const sp = document.createElement('span'); sp.className = 'tb-t'; bar.append(sp); } bar.append(R);
    bar.classList.add('tb'); if (ov) bar.classList.add('tb-ov');
  }

  function home(view) { // App 首頁：圖片頂列，導覽、大字併成一組
    const img = view.querySelector(':scope > div:first-child > img[src*="header.png"]'); if (!img) return false;
    const bar = img.parentElement; if (bar.querySelector('.hgrp80')) return true;
    const g = document.createElement('div'); g.className = 'hgrp80';
    let h = bar.querySelector('.hhelp'); const a = bar.querySelector('.aplus');
    if (!h && !LIVE) h = helpBtn();
    [h, a].filter(Boolean).forEach(e => { e.removeAttribute('style'); e.classList.add('tb-btn'); g.appendChild(e); });
    if (LIVE && h) h.remove();
    bar.appendChild(g); return true;
  }

  function apply() {
    const view = document.getElementById('view'); if (!view) return;
    const v = cur();
    if (home(view)) return;
    const bar = findBar(view); if (bar) build(bar, v);
  }
  window.JJJTB = { apply, build };
  (window.JJJHOOKS = window.JJJHOOKS || []).push(() => { apply(); hist(); });
  // 有些頁面不經過 render 就換掉內容（例：AR、擺擺看），換了就再整理一次
  const vw = document.getElementById('view');
  if (vw) new MutationObserver(() => { const b = findBar(vw); if ((b && !b.classList.contains('tb') && !b.dataset.tb80) || (vw.querySelector(':scope > div:first-child > img[src*="header.png"]') && !vw.querySelector('.hgrp80'))) apply(); }).observe(vw, { childList: true, subtree: true });

  // ===== ✕ 離開：「先離開？」 =====
  function sheet() {
    const app = document.getElementById('view'); if (!app || app.querySelector('.tbx80bg')) return;
    const v = cur(), asm = /^(s70|b[1-4]|bb)/.test(v);
    const d = document.createElement('div'); d.className = 'tbx80bg';
    d.innerHTML = `<div class="tbx80" role="dialog" aria-label="先離開？"><span class="grab"></span><h3>先離開？</h3><p>${asm ? '評估進度會保留在這支手機，下次從這一步接著做。' : '目前的進度會保留在這支手機，下次可以接著做。'}</p><button type="button" class="btn" data-tbx="go">離開，回揪居家</button><button type="button" class="btn ghost" data-tbx="stay">${asm ? '繼續評估' : '繼續'}</button></div>`;
    app.appendChild(d);
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tbx]'); const bg = e.target.classList && e.target.classList.contains('tbx80bg') ? e.target : null;
    if (bg) { bg.remove(); return; }
    if (!t) return;
    e.preventDefault(); e.stopPropagation();
    const k = t.dataset.tbx;
    if (k === '1') { sheet(); return; }
    const box = document.querySelector('.tbx80bg'); if (box) box.remove();
    if (k === 'go') { S.stack = [S.stack[0] === 'home' || !S.stack[0] ? 'home' : S.stack[0]]; J.render(); }
  }, true);

  // ===== 手機返回鍵＝「‹ 返回」 =====
  // 畫面不在分頁首頁時，history 保留一層紀錄；按返回鍵（popstate）就按畫面上的「‹ 返回」，深層連結 #go=… 照舊。
  let armed = false, at = '';
  function hist() {
    if (!history.pushState) return;
    const deep = S.stack.length > 1;
    if (deep && !armed) { try { history.pushState({ jjj80: 1 }, '', location.href); armed = true; at = location.href; } catch (e) { } }
  }
  window.addEventListener('popstate', () => {
    if (!armed) return; armed = false;
    if (location.href !== at) { hist(); return; } // 深層連結 #go=…／#p=… 換網址，不是返回鍵
    const view = document.getElementById('view');
    const sh = document.querySelector('.tbx80bg'); if (sh) { sh.remove(); hist(); return; }
    const b = view && view.querySelector('.tb .tb-back');
    if (b && b.offsetParent !== null) b.click();
    else if (S.stack.length > 1) { S.stack.pop(); J.render(); }
    hist();
  });
})();
