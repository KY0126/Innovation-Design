// 揪居家｜還在開發中的功能統一標記（12/03 使用者：所有尚在開發當中的介面或功能，用半遮罩灰底，統一標記「功能擴展中，敬請期待」）
// 做法：畫面畫好後，找出「擴展期開放」的標記與還沒做好的按鈕（data-rb="soon"），把所在的那一列蓋上半遮罩＋同一句標籤。
// 12/05 S11：延伸期功能同一套遮罩；遮罩改半透明（.55），底下原本的照片和文字看得到。
// 營運階段切到擴展期後，原本的「擴展期開放」標記會消失，遮罩也跟著消失；遮罩不攔點擊，既有按鈕的行為不變。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const LAB = '功能擴展中，敬請期待';
  if (!document.getElementById('xpCss')) {
    const s = document.createElement('style'); s.id = 'xpCss'; s.textContent = `
.xp{position:relative!important;overflow:hidden}
.top>span:last-child:empty{flex:none;width:64px;min-width:64px}
.stf{position:relative}.stf h1{position:absolute;left:84px;right:84px;top:50%;transform:translateY(-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.xp::after{content:"";position:absolute;inset:0;background:rgba(236,233,230,.55);pointer-events:none;z-index:4}
.xp>.xpl{position:absolute;z-index:5;top:50%;left:50%;transform:translate(-50%,-50%);background:#5C5650;color:#fff;border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:800;white-space:nowrap;pointer-events:none;line-height:1.5}
`; document.head.appendChild(s);
  }
  const ROW = 'button.row,.row,.rbAcc,.rbChips,.pad3,.it,.plan,li,.card.muted,button';
  function box(el) {
    if (/^(DIV|LI|P)$/.test(el.tagName) && el.textContent.trim().length < 60 && !el.querySelector('button')) return el;
    let c = el.closest(ROW) || el.parentElement;
    if (!c || c.id === 'view' || c.classList.contains('scroll')) c = el;
    if (c.getBoundingClientRect().height > 420 && el.parentElement) c = el.parentElement;
    return c;
  }
  function mark(c) {
    if (!c || c.classList.contains('xp') || c.closest('#jg')) return;
    c.classList.add('xp'); const s = document.createElement('span'); s.className = 'xpl'; s.textContent = LAB; c.appendChild(s);
  }
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (!view) return;
    const hits = new Set();
    const w = document.createTreeWalker(view, NodeFilter.SHOW_TEXT, { acceptNode: n => /(擴展期|延伸期)開放/.test(n.nodeValue) && !/(擴展期|延伸期)開放[^，。；]{0,2}[的時]/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    let n; while ((n = w.nextNode())) hits.add(n.parentElement);
    view.querySelectorAll('[data-rb="soon"], .pad3 .tg').forEach(el => { if (!el.classList.contains('tg') || /擴展期|延伸期/.test(el.textContent)) hits.add(el); });
    hits.forEach(el => {
      if (!el || el.closest('#jg') || el.closest('.xp')) return;
      const tagLike = /\brtag\b|\btg\b|\btag\b/.test(el.className || '') && el.textContent.trim().length <= 8;
      const c = box(el); mark(c);
      if (tagLike) el.style.display = 'none';
      else if (el.childElementCount === 0 && /^(擴展期|延伸期)開放[；，、]?/.test(el.textContent.trim()) && el.textContent.trim().length > 6) el.textContent = el.textContent.trim().replace(/^(擴展期|延伸期)開放[；，、]?/, '');
    });
  });
  J.xpLabel = LAB;
})();
