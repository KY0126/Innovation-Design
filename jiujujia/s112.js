// 揪居家｜S112 已同步提示與「加到另一台裝置」（使用者 2026-12-18 回「照這樣改」；示意 https://claude.ai/artifact/KjFERuUXSGDgmnGxqavuEC）
// 讀 sync.js（S113）發的 jjj-sync 事件，不改 sync.js：
// 1. 「已同步」小標三種狀態（ok 已同步｜ing 同步中｜ng 沒同步，點一下重試）。
//    手機：放在每頁內容最上面獨立一行（不壓頁首、不蓋任何字；使用者 12/18 問會不會擋字後調整）。
//    企業平台：標題旁原本的「即時資料」換成「已同步」。
// 2. 別台裝置更新時，下方跳提示條「○○剛更新了報價」。
// 3. 家人與設定加「加到另一台裝置」：顯示 6 碼配對碼（JJJSYNC.pairCreate）。
// 4. 登入頁「展示用」加輸入 6 碼（JJJSYNC.pairJoin），接上同一份示範資料。
// 實用版、?nosync=1、自動化測試（sync.js 沒啟用）時全部不顯示。載入順序：放在 sync.js 之後。
(function () {
  const SY = () => window.JJJSYNC || { status: 'off' };
  const ON = () => SY().status !== 'off' || window.JJJ_S112_FORCE;
  const ADMIN = () => !!document.getElementById('pv');
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TXT = { ok: '已同步', ing: '同步中', ng: '沒同步・重試' };
  const TIP = { ok: '雲端已經是最新版，別台裝置看得到', ing: '剛送出資料，大約 1 秒內就會變回已同步', ng: '沒連上雲端，資料先存在這台；點一下重試' };
  let state = 'ing', lastVer = 0, toastT = null;

  const css = document.createElement('style');
  css.textContent = `.syb{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:11px;font:600 12px/1 system-ui,'Noto Sans TC',sans-serif;white-space:nowrap;border:1px solid;background:none;cursor:default}
.syb i{width:7px;height:7px;border-radius:50%;display:inline-block}
.syb.ok{background:#E8F5EC;color:#0E7A3A;border-color:#BFE3CB}.syb.ok i{background:#16A34A}
.syb.ing{background:#F3F3F3;color:#555;border-color:#ddd}.syb.ing i{background:#999;animation:sybp 1s infinite}
.syb.ng{background:#FDECEF;color:#B00A32;border-color:#F5B8C6;cursor:pointer}.syb.ng i{background:#D20A3C}
@keyframes sybp{50%{opacity:.3}}
.sybar{display:flex;justify-content:flex-end;padding:0 16px;margin:-4px 0 8px}
.sytoast{position:fixed;left:12px;right:12px;bottom:92px;max-width:420px;margin:0 auto;background:#222;color:#fff;border-radius:12px;padding:12px 14px;font:14px/1.5 system-ui,'Noto Sans TC',sans-serif;display:flex;justify-content:space-between;align-items:center;gap:10px;z-index:9999;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.sytoast b{color:#FFD36B;font-weight:600}.sytoast button{background:none;border:0;color:#FFD36B;font:inherit;cursor:pointer;padding:0}
.pairc{background:#fff;border-radius:14px;margin:0 16px 12px;padding:14px 16px}
.pairc h3{margin:0 0 4px;font-size:16px}.pairc p{margin:0 0 10px;color:#666;font-size:13px;line-height:1.5}
.pairc .bt{display:block;width:100%;min-height:44px;border:1px solid #ccc;border-radius:10px;background:#fff;font-size:15px;font-weight:600;text-align:center;cursor:pointer}
.pairc .bt.pri{background:#D20A3C;color:#fff;border:0}
.pcode{font:700 34px/1 ui-monospace,monospace;letter-spacing:8px;text-align:center;color:#D20A3C;margin:8px 0 4px}
.pairc input.pin{display:block;width:100%;box-sizing:border-box;height:48px;border:1.5px solid #ccc;border-radius:10px;font:700 22px ui-monospace,monospace;letter-spacing:10px;text-align:center;margin:6px 0 10px}
.pairc .err{color:#B00A32;font-size:13px;margin:-4px 0 8px}
`;
  document.head.appendChild(css);

  const badge = (extra) => `<button type="button" class="syb ${state}" data-syb="1" title="${E(TIP[state])}" aria-label="同步狀態：${E(TXT[state])}"${extra || ''}><i></i>${TXT[state]}</button>`;

  // 依路徑對照成看得懂的字（sync.js 的 what 是 /api 路徑）
  function whatText(w) {
    const s = (w || []).join(' ');
    const M = [[/quote/, '報價'], [/book|visit/, '預約'], [/assess|eval|b1/, '居家評估'], [/meas|dims/, '量測尺寸'], [/order/, '訂單'], [/wish/, '揪心願'], [/member|house/, '家人資料'], [/work|job/, '工單']];
    for (const [r, t] of M) if (r.test(s)) return t;
    return '資料';
  }
  function toast(html) {
    let t = document.querySelector('.sytoast'); if (!t) { t = document.createElement('div'); t.className = 'sytoast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html + '<button type="button" data-syclose="1">知道了</button>';
    clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 6000);
  }

  function paint() {
    if (!ON()) return;
    if (ADMIN()) {
      // 標題旁加「已同步」；原本的「即時資料」由它取代，「模擬資料」等其他標示照舊顯示
      const pv = document.getElementById('pv'); if (!pv) return;
      let w = document.getElementById('syAdm');
      if (!w) { w = document.createElement('span'); w.id = 'syAdm'; w.style.cssText = 'margin-left:10px;display:inline-flex'; pv.parentNode.insertBefore(w, pv); }
      if (w.dataset.s !== state) { w.dataset.s = state; w.innerHTML = badge(); }
      const hide = pv.textContent.trim() === '即時資料';
      if (pv.hidden !== hide) pv.hidden = hide;
      return;
    }
    // 手機：目前這頁的內容最上面一行
    const sc = [...document.querySelectorAll('.scroll')].filter(e => e.offsetParent).pop();
    if (sc) {
      let bar = sc.querySelector(':scope > .sybar');
      if (!bar) { bar = document.createElement('div'); bar.className = 'sybar'; sc.insertBefore(bar, sc.firstChild); }
      if (bar.dataset.s !== state) { bar.dataset.s = state; bar.innerHTML = badge(); }
    }
    // 家人與設定：加到另一台裝置
    const h1 = document.querySelector('.top h1');
    if (sc && h1 && h1.textContent.trim() === '家人與設定' && !sc.querySelector('.pairc')) {
      const c = document.createElement('div'); c.className = 'pairc'; c.id = 'pairNew';
      c.innerHTML = '<h3>加到另一台裝置</h3><p>手機和電腦看同一份示範資料：例如你在手機送出評估，店員電腦馬上看得到。</p><button type="button" class="bt" data-sypair="new">顯示 6 碼配對碼</button>';
      const first = [...sc.children].find(e => !e.classList.contains('sybar'));
      sc.insertBefore(c, first ? first.nextSibling : null);
    }
    // 登入頁「展示用」：輸入配對碼
    const ds = document.querySelector('.demo-sheet');
    if (ds && !ds.querySelector('.pairc')) {
      const c = document.createElement('div'); c.className = 'pairc'; c.id = 'pairJoin'; c.style.cssText = 'border:1px solid #eee;margin:10px 0 12px';
      c.innerHTML = '<h3>已經在另一台裝置玩過？</h3><p>輸入那台「家人與設定 › 加到另一台裝置」顯示的 6 碼，就能接著同一份示範資料。</p><input class="pin" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000000" aria-label="6 碼配對碼"><div class="err" hidden></div><button type="button" class="bt pri" data-sypair="join">加入</button>';
      const m = ds.querySelector('.muted'); ds.insertBefore(c, m ? m.nextSibling : ds.firstChild);
    }
  }

  let raf = 0;
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });

  addEventListener('jjj-sync', e => {
    const d = e.detail || {}; state = d.state || 'ing';
    if (d.state === 'ok' && !d.mine && d.who && d.ver > lastVer && lastVer) toast(`<span><b>${E(d.who)}</b>${d.dev ? '（' + E(d.dev) + '）' : ''}剛更新了${E(whatText(d.what))}</span>`);
    if (d.ver) lastVer = Math.max(lastVer, d.ver);
    paint();
  });

  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-syb],[data-sypair],[data-syclose]'); if (!t) return;
    if (t.dataset.syclose) { t.closest('.sytoast').remove(); return; }
    if (t.dataset.syb) { if (state === 'ng' && SY().flush) SY().flush().catch(() => {}); return; }
    const c = t.closest('.pairc');
    if (t.dataset.sypair === 'new') {
      t.disabled = true; t.textContent = '產生中…';
      try {
        const r = await SY().pairCreate();
        const code = String(r && r.code || '');
        c.innerHTML = `<h3>加到另一台裝置</h3><p>在另一台開揪居家 Demo，登入頁「展示用」輸入：</p><div class="pcode">${E(code.slice(0, 3) + ' ' + code.slice(3))}</div><p style="text-align:center;margin:0">10 分鐘內有效、只能用一次</p>`;
      } catch (err) { t.disabled = false; t.textContent = '沒連上雲端，再試一次'; }
    }
    if (t.dataset.sypair === 'join') {
      const inp = c.querySelector('input'), er = c.querySelector('.err'), code = inp.value.replace(/\D/g, '');
      if (code.length !== 6) { er.hidden = false; er.textContent = '請輸入 6 位數字'; return; }
      t.disabled = true; t.textContent = '接上中…'; er.hidden = true;
      try {
        await SY().pairJoin(code);
        c.innerHTML = '<h3>已接上同一份示範資料</h3><p>選下面一個示範帳號登入，就會看到另一台的資料。</p>';
      } catch (err) {
        t.disabled = false; t.textContent = '加入'; er.hidden = false;
        er.textContent = err && err.code === 'code' ? '配對碼不對或已過期，請在另一台重新產生' : err && err.code === 'rate' ? '試太多次了，請稍後再試' : '沒連上雲端，請再試一次';
      }
    }
  });

  window.JJJS112 = { paint, set: s => { state = s; paint(); } };
  if (ON()) { state = SY().status === 'synced' ? 'ok' : 'ing'; later(); }
})();
