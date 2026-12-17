// 揪居家｜還在開發中的功能統一標記（12/03 使用者：所有尚在開發當中的介面或功能，用半遮罩灰底，統一標記「功能擴展中，敬請期待」）
// 做法：畫面畫好後，找出「擴展期開放」的標記與還沒做好的按鈕（data-rb="soon"），把所在的那一列蓋上半遮罩＋同一句標籤。
// 12/05 S11：延伸期功能同一套遮罩；遮罩改半透明（.55），底下原本的照片和文字看得到。
// 營運階段切到擴展期後，原本的「擴展期開放」標記會消失，遮罩也跟著消失；遮罩不攔點擊，既有按鈕的行為不變。
(function () {
  const J = window.JJJ; if (!J) return;
  // 12/06 S20：模板。以後新增延伸期功能只要寫 J.xpCard({...})，四種樣子共用同一個遮罩與標籤：
  //   ban（上方橫幅 1080×550）／img（左邊方圖）／都不給（只有標題與說明）；J.xpRow(標題) 是清單裡的一列。
  //   need：1 擴展期、2 延伸期；營運階段到了就不蓋遮罩、照常顯示。tag：標題旁的小標（選填）。
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shut = n => !window.JJJ_LIVE && !((window.JJJPHASE ? window.JJJPHASE() : 0) >= (n || 1));
  J.xpCard = o => {
    const x = shut(o.need) ? ' data-xp="1"' : '', tg = o.tag ? `<span class="tag">${esc(o.tag)}</span>` : '';
    const txt = `<div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(o.title)}</b>${tg}</div>${o.desc ? `<div class="muted" style="font-size:.86em;margin-top:4px">${esc(o.desc)}</div>` : ''}</div>`;
    if (o.ban) return `<div class="card xpc xpb"${x}><img class="xpban" src="${esc(o.ban)}" alt="${esc(o.title)}"><div class="xpbd">${txt}</div></div>`;
    if (o.img) return `<div class="card xpc"${x}><div class="sbimg" style="margin:0;padding:0"><img src="${esc(o.img)}" alt="${esc(o.title)}">${txt}</div></div>`;
    return `<div class="card xpc"${x}>${txt}</div>`;
  };
  J.xpRow = (t, sub, need) => `<div class="gi xpc"${shut(need) ? ' data-xp="1"' : ''} style="cursor:default"><span style="flex:1"><b>${esc(t)}</b>${sub ? `<span class="muted" style="display:block;font-size:.85em">${esc(sub)}</span>` : ''}</span><span class="chev">›</span></div>`;
  if (window.JJJ_LIVE) return;
  const LAB = '功能擴展中，敬請期待';
  if (!document.getElementById('xpCss')) {
    const s = document.createElement('style'); s.id = 'xpCss'; s.textContent = `
.xp{position:relative!important;overflow:hidden}
.top>span:last-child:empty{flex:none;width:64px;min-width:64px}
.stf{position:relative}.stf h1{position:absolute;left:84px;right:84px;top:50%;transform:translateY(-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.xpb{padding:0!important;overflow:hidden}.xpb .xpban{display:block;width:100%;aspect-ratio:1080/550;object-fit:cover}.xpb .xpbd{padding:12px 14px 14px}
.xp>.xpl{display:none!important}
/* 12/14 S58 第 5 版：選擇格局公版。已開放在上、虛線、「陸續開放（N）」、陸續開放整個變灰階 45% */
.dv{filter:grayscale(1);opacity:.45}
.s2hd.dv::after{display:none!important}
.hr4{border-top:2px dashed #D6D6D6;margin:14px 0 0;width:100%;flex-basis:100%;grid-column:1/-1}
.sec4{font-weight:700;color:#5C5650;font-size:15px;margin:12px 2px 4px;width:100%;flex-basis:100%;grid-column:1/-1}
.sec4.t4{margin-top:4px}
.ttl4{color:#9A948F;font-weight:400;font-size:.85em;margin-left:4px}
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
    view.querySelectorAll('[data-xp]').forEach(mark); // S20 模板：整張卡蓋遮罩
    view.querySelectorAll('[data-rb="soon"], .pad3 .tg').forEach(el => { if (!el.classList.contains('tg') || /擴展期|延伸期|陸續開放/.test(el.textContent)) hits.add(el); });
    hits.forEach(el => {
      if (!el || el.closest('#jg') || el.closest('.xp')) return;
      const tagLike = /\brtag\b|\btg\b|\btag\b/.test(el.className || '') && el.textContent.trim().length <= 8;
      const c = box(el); mark(c);
      if (tagLike) el.style.display = 'none';
      else if (el.childElementCount === 0 && /^(擴展期|延伸期)開放[；，、]?/.test(el.textContent.trim()) && el.textContent.trim().length > 6) el.textContent = el.textContent.trim().replace(/^(擴展期|延伸期)開放[；，、]?/, '');
    });
  });

  // ---- S58 第 5 版：把標成 .xp 的陸續開放項目改成「已開放／虛線／陸續開放（N）」----
  const clean = el => {
    el.classList.add('nm');
    el.querySelectorAll('.xpl,.svgy,.rtag,.s2pill').forEach(x => x.remove());
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/(擴展期|延伸期)開放後即可/g, '').replace(/於?[（(]?(擴展期|延伸期)開放[）)]?[，、；]?/g, '').replace(/^(擴展期|延伸期)$/, '');
    [...el.querySelectorAll('span')].filter(x => /功能擴展中/.test(x.textContent) && x.children.length === 0).forEach(x => x.remove());
    [...el.children].filter(c => c.tagName === 'DIV' && /rgba\(236/.test(c.getAttribute('style') || '')).forEach(c => c.remove());
  };
  function maskView(view) {
    const v = view;
    let units = [...v.querySelectorAll('.xp:not(.nm)')];
    v.querySelectorAll('.s2hd').forEach(e => { if (e.querySelector('.s2pill')) units.push(e); });
    v.querySelectorAll('.plc,.svrk').forEach(e => { if (e.querySelector('.svgy')) units.push(e); });
    [...v.querySelectorAll('span')].filter(s => /功能擴展中，敬請期待/.test(s.textContent.trim()) && s.children.length === 0 && !s.closest('.xp') && !s.classList.contains('s2pill')).forEach(s => units.push(s.parentElement));
    units = [...new Set(units)].filter(u => !u.classList.contains('nm') && !u.closest('#jg'));
    units.filter(u => u.tagName.toLowerCase() === 'svg').forEach(el => { el.classList.remove('xp'); el.querySelectorAll('.xpl').forEach(x => x.remove()); [...el.querySelectorAll('text')].filter(t => /擴展期開放/.test(t.textContent)).forEach(t => { t.textContent = '陸續開放'; }); });
    units = units.filter(u => u.tagName.toLowerCase() !== 'svg');
    // 小鈕（填表選項）：隱藏，留一行灰字「陸續開放：…」
    units.filter(u => u.matches('.rbChips button')).forEach(c => {
      c.querySelectorAll('.xpl').forEach(x => x.remove()); const g = c.parentElement; c.style.display = 'none';
      let d = g.nextElementSibling; if (!d || !d.classList.contains('sec4')) { d = document.createElement('div'); d.className = 'sec4'; d.style.cssText = 'font-weight:400;color:#9A948F;font-size:12.5px'; d.dataset.n = ''; g.after(d); }
      d.dataset.n += (d.dataset.n ? '、' : '') + c.textContent.trim(); d.textContent = '陸續開放：' + d.dataset.n;
    });
    units.filter(u => !u.matches('.rbChips button') && u.querySelectorAll('button[disabled]').length).forEach(u => {
      u.classList.add('nm'); u.querySelectorAll('.xpl').forEach(x => x.remove());
      const names = [...u.querySelectorAll('button[disabled]')].map(b => b.textContent); u.querySelectorAll('button[disabled]').forEach(b => { b.style.display = 'none'; });
      const m = u.querySelector('.muted'); if (m) { m.style.cssText = 'display:block;font-size:12.5px;color:#9A948F'; m.textContent = '陸續開放：' + names.join('、'); }
    });
    units = units.filter(u => !u.matches('.rbChips button') && !u.querySelector('button[disabled]'));
    units.forEach(clean);
    const byP = new Map(); units.forEach(u => { const k = u.parentElement; if (!byP.has(k)) byP.set(k, []); byP.get(k).push(u); });
    byP.forEach((g, p) => {
      g.forEach(u => u.classList.add('dv'));
      const key = e => [...e.classList].filter(c => !['xp', 'nm', 'dv', 'plc', 'xpc', 'xpb'].includes(c)).sort().join(' ');
      const k = key(g[0]);
      const sibs = [...p.children].filter(c => key(c) === k && c.tagName === g[0].tagName);
      const open = sibs.filter(c => !g.includes(c));
      // 12/17 S96：頁面自己已經有「陸續開放（N）」標題（情境方案、公版），不再重複加
      if (!open.length && /^\s*陸續開放（/.test((p.previousElementSibling || {}).textContent || '')) return;
      const list = sibs.length >= 2 && (g.length > 1 || open.length > 0);
      if (!list) {
        const u = g[0];
        if (u.matches('button')) { u.insertAdjacentHTML('beforeend', '<span class="ttl4">（陸續開放）</span>'); return; }
        if (u.matches('.s2hd')) { u.insertAdjacentHTML('afterend', '<div class="sec4" style="margin:0 20px 6px">陸續開放</div>'); return; }
        const b = u.querySelector('b'); if (b) b.insertAdjacentHTML('beforeend', '<span class="ttl4">（陸續開放）</span>'); return;
      }
      let anchor = open.length ? open[open.length - 1] : null;
      if (anchor) g.forEach(u => { anchor.after(u); anchor = u; });
      const first = g[0];
      if (open.length) { const hr = document.createElement('div'); hr.className = 'hr4'; first.before(hr); }
      const h = document.createElement('div'); h.className = 'sec4'; h.textContent = `陸續開放（${g.length}）`; first.before(h);
      if (open.length) { const h2 = document.createElement('div'); h2.className = 'sec4 t4'; h2.textContent = `已開放（${open.length}）`; open[0].before(h2); }
    });
  }
  // 個別頁面：照第 5 版示意微調
  function pageFix(view, name) {
    const v = view;
    if (name === 'x25') {
      const pad = v.querySelector('.btn.nm, .btn.xp')?.closest('.pad'); if (!pad) return;
      pad.outerHTML = `<div style="margin:0 20px"><div class="hr4"></div><div class="sec4">陸續開放（1）</div>
  <div class="card dv" data-xpsheet="加購揪食光" style="margin:6px 0 0;display:flex;gap:12px;align-items:center;padding:12px 14px">
   <span style="width:64px;height:64px;border-radius:10px;flex:none;background:#EEE center/cover no-repeat;background-image:url(home/plans/63_揪食光_情境_無字_v1.jpg)"></span>
   <span style="flex:1;min-width:0"><b style="display:block">加購揪食光</b><span class="muted" style="display:block;font-size:.86em;margin-top:2px">廚房、餐桌｜加到現在的揪夜安方案</span></span><span style="color:#999;font-size:1.2em">›</span></div></div>`;
    }
    if (name === 'rbfix') {
      v.querySelectorAll('.apPick').forEach(b => { b.style.display = 'flex'; b.style.alignItems = 'center'; const t = b.querySelector('.apT,.apS'); if (t) { t.style.marginLeft = 'auto'; t.style.flex = 'none'; t.style.textAlign = 'right'; t.style.minWidth = '64px'; } const s = b.querySelector('span[style*="flex:1"]'); if (s) { s.style.flex = '1 1 auto'; s.style.minWidth = '0'; } });
    }
    if (name === 'ta5') {
      const zs = [...v.querySelectorAll('.zc')]; const list = zs.find(z => /每一件/.test(z.textContent)); const amt = zs.find(z => /本月結算金額/.test(z.textContent));
      if (!list || !amt || list.dataset.s58) return;
      const rows = [...list.querySelectorAll('.zst')].map(r => {
        const sp = r.children[0]; const nm = sp.querySelector('b').textContent; const item = sp.childNodes[1] ? sp.childNodes[1].textContent.trim() : ''; const sub = sp.querySelector('.zsm').textContent; const st = r.children[1]; const ok = st.classList.contains('zgood');
        return `<div style="display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid #EFEDEA"><span style="flex:1;min-width:0"><b style="display:block;font-size:15px">${esc(nm)}｜${esc(item)}</b><span style="display:block;font-size:12.5px;color:#888;margin-top:2px">${esc(sub)}</span></span><span style="flex:none;font-size:12.5px;font-weight:700;padding:2px 10px;border-radius:999px;background:${ok ? '#E8F5EC' : '#FFF4D6'};color:${ok ? '#0E7A3A' : '#9A6A00'}">${esc(st.textContent)}</span></div>`;
      }).join('');
      list.outerHTML = `<div class="card" data-s58="1" style="margin:12px 20px 0;padding:12px 16px 4px"><div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px"><b style="font-size:16px">每一件</b><span style="font-size:13px;color:#888">共 12 件</span></div>${rows}
   <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px solid #EFEDEA;color:#666;font-size:14px"><span>其他 8 件</span><span style="color:#999">›</span></div>
   <div class="hr4" style="margin:4px 0 0"></div><div class="sec4" style="margin:10px 0 2px">陸續開放（1）</div>
   <div class="dv" data-xpsheet="本月結算金額" style="display:flex;align-items:center;gap:10px;padding:11px 0"><span style="flex:1"><b style="display:block;font-size:15px">本月結算金額</b><span style="display:block;font-size:12.5px;color:#888;margin-top:2px">依合作合約單價計算</span></span><b style="font-size:16px">NT$ ——</b></div></div>`;
      amt.remove();
      v.querySelectorAll('.sec4.t4').forEach(x => x.remove()); v.querySelectorAll('.hr4').forEach(x => { if (!x.closest('.card')) x.remove(); }); [...v.querySelectorAll('.sec4')].filter(x => !x.closest('.card')).forEach(x => x.remove());
    }
  }
  // 點陸續開放項目：沒有自己內容頁的，跳出同一張說明卡
  function sheet(title) {
    document.getElementById('xpSheet')?.remove();
    const d = document.createElement('div'); d.id = 'xpSheet';
    d.innerHTML = `<div data-xs="x" style="position:fixed;inset:0;background:rgba(0,0,0,.42);z-index:900"></div><div role="dialog" aria-label="${esc(title)}（陸續開放）" style="position:fixed;left:0;right:0;bottom:0;z-index:901;background:#fff;border-radius:18px 18px 0 0;padding:14px 20px 26px;max-width:480px;margin:0 auto">
<div style="width:40px;height:4px;border-radius:4px;background:#DDD;margin:0 auto 14px"></div>
<b style="font-size:17px">${esc(title)}</b>
<div style="margin:10px 0 6px"><span style="background:#5C5650;color:#fff;border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:800">陸續開放</span></div>
<div style="font-size:14px;color:#444;line-height:1.7">還沒開放的原因：試點先做揪夜安。<br>預計開放：擴展期（試點三個月達標後）。<br>開放時會用 App 和 LINE 通知你。</div>
<button data-xs="notify" style="width:100%;margin-top:14px;border:0;border-radius:12px;background:#D6003A;color:#fff;font:inherit;font-size:16px;font-weight:700;padding:13px;text-align:center">開放時通知我</button>
<button data-xs="x" style="width:100%;margin-top:8px;border:0;background:none;font:inherit;font-size:15px;color:#666;padding:8px;text-align:center">知道了</button>
<div style="text-align:center;font-size:12px;color:#999">登記的通知可在「會員中心 › 我登記的通知」取消</div></div>`;
    d.dataset.t = title; (document.querySelector('.phone') || document.body).appendChild(d);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#xpSheet [data-xs]');
    if (b) { const d = document.getElementById('xpSheet'); if (b.dataset.xs === 'notify') { const t = d.dataset.t; J.api && J.api('/notify', { method: 'POST', body: { feature: 'xp:' + t, title: t, phase: 1, on: true } }).catch(() => { }); J.toast && J.toast('已登記，開放時第一時間通知你'); } d.remove(); return; }
    const u = e.target.closest('#view .dv'); if (!u || e.target.closest('[data-go],[data-svgo],[data-a],[data-scen],[data-zp],a')) return;
    if (u.matches('[data-go],[data-svgo],[data-scen]') || u.querySelector('[data-go],[data-svgo],[data-scen],[data-zp]')) return;
    const t = u.dataset.xpsheet || (u.querySelector('b') || u).textContent.replace(/（陸續開放）/g, '').trim().slice(0, 30) || '這項功能';
    sheet(t);
  });
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (!view) return;
    queueMicrotask(() => { try { maskView(view); pageFix(view, v); } catch (er) { console.error(er); } });
  });
  J.xpLabel = LAB;
})();
