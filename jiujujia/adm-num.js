// 揪居家｜S106 後台數字方框統一：靠右、等寬數字、四位數以上加千分位（12/18 K.Y.「照這樣改」）
// 做法：每次 #view 重畫後，把數字方框（type=number，或內容是數字的文字框）標成 .jnum；
// 離開方框時重新排千分位（打字時不動，免得游標亂跳）；按任何按鈕前（capture 階段）先去掉逗號，讓原本的儲存程式讀到純數字。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const RE = /^-?[\d,]+(\.\d+)?$/;
  const fmt = v => { const s = String(v).replace(/,/g, ''); if (!/^-?\d+(\.\d+)?$/.test(s)) return v; const [i, d] = s.split('.'); return Math.abs(+i) >= 1000 ? (+i).toLocaleString('en-US') + (d ? '.' + d : '') : s; };
  const raw = el => { if (el.value.indexOf(',') < 0) return; let all = false; try { all = el.selectionStart === 0 && el.selectionEnd === el.value.length; } catch (e) { /* 不支援選取 */ } el.value = el.value.replace(/,/g, ''); if (all) el.select(); };
  // 電話、會員編號、綁定碼等不是拿來比大小的：開頭 0、超過 7 位、手機或搜尋框都不算
  const skip = el => el.closest('[data-nonum]') || /tel|search|email|password|date|time/.test(el.type) || /手機|電話|編號|代碼|搜尋/.test(el.placeholder + (el.getAttribute('aria-label') || '')) || /^0\d/.test(el.value.trim()) || el.value.replace(/\D/g, '').length > 7;
  function mark(root) {
    root.querySelectorAll('input').forEach(el => {
      if (el.dataset.jnum || skip(el)) return;
      const t = el.type;
      if (!(t === 'number' || ((t === 'text' || t === '') && RE.test(el.value.trim())))) return;
      el.dataset.jnum = '1'; el.classList.add('jnum');
      if (t === 'number') { const step = el.getAttribute('step'); el.type = 'text'; el.setAttribute('inputmode', step && step !== '1' ? 'decimal' : 'numeric'); }
      if (document.activeElement !== el) el.value = fmt(el.value);
    });
  }
  A.initNum = function () {
    if (A._num) return; A._num = 1;
    A.css('#view input.jnum{text-align:right;font-variant-numeric:tabular-nums}#view input[id^=gb]{display:block;width:100%;box-sizing:border-box;margin-top:4px}');
    const v = document.getElementById('view'); if (!v) return;
    mark(v); new MutationObserver(() => mark(v)).observe(v, { childList: true, subtree: true });
    document.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('jnum')) e.target.value = fmt(e.target.value); });
    const strip = () => { v.querySelectorAll('input.jnum').forEach(raw); setTimeout(() => v.querySelectorAll('input.jnum').forEach(el => { if (document.activeElement !== el && el.isConnected) el.value = fmt(el.value); }), 0); };
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button,[data-pfsave],[data-finsave]')) strip(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('jnum')) strip(); }, true);
  };
  A.numFmt = fmt;
})();
