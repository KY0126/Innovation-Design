// 揪居家｜電腦版（企業管理端、門市店員、商用版）的陸續開放功能遮罩（12/05 使用者確認 S11：全站一套）
// 和手機版 xp.js 同一套：半透明遮罩（.55）＋「功能擴展中，敬請期待」。找開頭是「擴展期開放」「延伸期開放」的標記，
// 蓋住所在的那一塊（panel、表格列、清單項目）；說明文字中間提到的不蓋。遮罩不攔點擊。實用版不載入。
(function () {
  if (window.JJJ_LIVE) return;
  const LAB = '功能擴展中，敬請期待';
  const st = document.createElement('style');
  st.textContent = '.xp{position:relative!important;overflow:hidden}.xp::after{content:"";position:absolute;inset:0;background:rgba(236,233,230,.55);pointer-events:none;z-index:4}.xp>.xpl{position:absolute;z-index:5;top:50%;left:50%;transform:translate(-50%,-50%);background:#5C5650;color:#fff;border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:800;white-space:nowrap;pointer-events:none;line-height:1.5}';
  document.head.appendChild(st);
  const BOX = '.panel,tr,li,.card,.pb,.kpi,.tile';
  let busy = false;
  function scan() {
    busy = true;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => /^\s*(擴展期|延伸期)開放/.test(n.nodeValue) && !/開放｜示範預覽/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const hits = []; let n; while ((n = w.nextNode())) hits.push(n.parentElement);
    hits.forEach(el => {
      if (!el || el.closest('#gate') || el.closest('.xp') || el.closest('select,option,button.tab,nav,aside')) return;
      const c = el.closest(BOX) || el.parentElement; if (!c || c === document.body) return;
      c.classList.add('xp'); const s = document.createElement('span'); s.className = 'xpl'; s.textContent = LAB; c.appendChild(s);
    });
    // 階段打開後標記消失：拿掉沒有標記的遮罩
    document.querySelectorAll('.xp').forEach(c => { if (!/(擴展期|延伸期)開放/.test(c.textContent)) { c.classList.remove('xp'); c.querySelectorAll(':scope>.xpl').forEach(x => x.remove()); } });
    busy = false;
  }
  let t = 0;
  new MutationObserver(() => { if (busy) return; clearTimeout(t); t = setTimeout(scan, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('load', scan);
})();
