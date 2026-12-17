// 揪居家｜S93-9 商品頁「評價與討論」＋門市回覆社群（2026/12/17 使用者「照這樣改」）
// 揪夜安方案頁（x35d）、線上購物商品頁（esprod）：原本「問門市」「看大家怎麼說」兩顆鈕收成一塊討論區：
//   先列 2 則和這個商品有關的社群貼文（家人、門市店員、師傅都看得到），按「查看全部」到社群只看這個商品；
//   下方一列輸入，切換「問大家」（公開發到社群，存資料庫 /api/comm）或「問門市」（一對一私訊，建立問門市單，門市電腦版「訊息」與 App「家人提問」回覆）。
// 門市店員 App「家人提問」頁下方加「社群待回覆」：家人發的貼文還沒有門市或師傅回覆的排最上面，點進去用同一個留言框回覆。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, esc } = J;
  const CM = () => window.JJJCOMM, S50 = () => window.JJJS50, B = () => window.JJJS54B;
  let mode = 'all';
  const CSS = `.s93d{background:#fff;margin:0 0 10px;padding:12px 16px 14px}
.s93d .hd{display:flex;align-items:center;gap:8px;margin-bottom:6px}.s93d .hd b{flex:1;font-size:1.02em}
.s93d .lk{background:none;border:0;color:#77716D;font-size:.88em;padding:6px 0;min-height:0;width:auto;margin:0;cursor:pointer}
.s93dp{display:block;width:100%;text-align:left;background:#F9F9F9;border:0;border-radius:12px;padding:10px 12px;margin:0 0 8px;min-height:0;cursor:pointer;font:inherit;color:inherit}
.s93dp .m{font-size:.78em;color:#77716D}.s93dp .t{font-weight:600;margin:2px 0}.s93dp .s{font-size:.78em;color:#77716D}
.s93dp .r{font-size:.84em;background:#fff;border-radius:8px;padding:6px 8px;margin-top:6px}
.s93dseg{display:flex;gap:6px;margin:4px 0 8px}.s93dseg button{flex:1;min-height:36px;border-radius:18px;border:1px solid #DDD;background:#fff;font-size:.9em;color:#555;margin:0;width:auto;cursor:pointer}
.s93dseg button[aria-pressed="true"]{border-color:#C8102E;color:#C8102E;font-weight:700;background:#FFF5F7}
.s93din{display:flex;gap:8px}.s93din .fld{margin:0;flex:1}.s93din .btn{width:auto;margin:0;padding:0 16px}
.s93d .hint{font-size:.78em;color:#77716D;margin-top:6px}`;
  if (!document.getElementById('s93cCss')) { const st = document.createElement('style'); st.id = 's93cCss'; st.textContent = CSS; document.head.appendChild(st); }
  const postsOf = key => (B() && B().posts ? B().posts() : []).filter(p => p.prod === key);
  const REPN = { wang: '王小明｜門市店員', wu: '吳師傅', off: '官方', jiu: '揪揪' };
  function disc(key) {
    const L = postsOf(key), x = CM() && CM().prod(key), nm = x ? x.n : '這個商品';
    const row = p => { const top = (p.top || [])[0], rn = top ? (REPN[top[0]] || (B().who ? B().who(top[0]).replace(/<[^>]+>/g, '') : '')) : '';
      return `<button type="button" class="s93dp" data-s54b="post|${esc(p.id)}"><div class="m">${B().who ? B().who(p.au) : ''}．${esc(p.k)}．${esc(p.age || '')}</div><div class="t">${p.fold ? '此內容涉及自行改電線，已收合' : esc(p.t)}</div><div class="s">留言 ${B().cmN ? B().cmN(p) : 0}｜有幫助 ${B().helpN ? B().helpN(p) : 0}</div>${top ? `<div class="r"><b>${esc(rn)}</b>　${esc(top[1])}</div>` : ''}</button>`; };
    return `<div class="s93d" data-s93disc="${esc(key)}">
      <div class="hd"><b>大家怎麼說（${L.length}）</b>${L.length ? `<button type="button" class="lk" data-s50="prodf|${esc(key)}">查看全部</button>` : ''}</div>
      ${L.length ? L.slice(0, 2).map(row).join('') : `<div class="hint" style="margin:0 0 8px">還沒有人討論「${esc(nm)}」，來問第一個問題</div>`}
      <div class="s93dseg" role="group" aria-label="要問誰"><button type="button" data-s93c="mode|all" aria-pressed="${mode === 'all'}">問大家</button><button type="button" data-s93c="mode|store" aria-pressed="${mode === 'store'}">問門市</button></div>
      <div class="s93din"><input class="fld" id="s93dIn" placeholder="${mode === 'all' ? '例如：老公寓可以裝嗎？' : '想私下問王小明的事'}" aria-label="輸入問題"><button type="button" class="btn" data-s93c="send|${esc(key)}">送出</button></div>
      <div class="hint">${mode === 'all' ? '公開發到揪居家社群；用過的家人、門市店員、師傅都會回' : '一對一私訊，只有你和高雄民族店看得到；回覆後 App 與 LINE 通知你'}</div></div>`;
  }
  // 門市：社群待回覆（給 s93.js「家人提問」頁用）
  function staffHtml() {
    const C = CM(); if (!C) return '';
    const L = C.posts().filter(p => !p.staff), need = p => !C.cms(p.id).some(c => c.staff);
    const S2 = L.filter(need).concat(L.filter(p => !need(p)));
    return `<div class="sec">社群待回覆</div><div class="muted" style="font-size:.85em;margin:0 20px 8px">家人在揪居家社群發的問題與評價；回覆會用你的名字與「門市店員」顯示</div>
      ${S2.length ? S2.map(p => `<button type="button" class="card" data-s93cs="${esc(p.id)}" style="display:block;width:calc(100% - 40px);text-align:left"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(p.name)}</b><span class="tag${need(p) ? ' am' : ''}">${need(p) ? '待回覆' : '已回覆'}</span></div><div class="muted" style="font-size:.82em">${esc(p.k)}${p.stars ? '．' + '★'.repeat(p.stars) : ''}${p.prod && C.prod(p.prod) ? '．' + esc(C.prod(p.prod).n) : ''}．${esc(C.ago(p.at))}</div><div style="margin-top:4px">${esc(p.t)}</div></button>`).join('') : '<div class="card muted">目前沒有家人發的社群貼文。</div>'}`;
  }
  window.JJJS93C = { disc, staffHtml };
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    if (v !== 'x35d' && v !== 'esprod') return;
    if (view.querySelector('[data-s93disc]')) return;
    const card = view.querySelector(v === 'x35d' ? '[data-s54ask]' : '[data-s52ask]'); if (!card) return;
    const key = v === 'x35d' ? 'yna' : card.dataset.s52ask || 'sku:' + (S.esp || '');
    const box = card.closest('[data-s50k]') || card;
    box.insertAdjacentHTML('beforebegin', disc(key)); box.remove();
  });
  document.addEventListener('click', e => {
    const s = e.target.closest('#view [data-s93cs]');
    if (s) { e.stopPropagation(); const id = s.dataset.s93cs, st = S50() && S50().st; if (st) { st.post = id; S50().save(); } J.go('cmp'); return; }
    const t = e.target.closest('#view [data-s93c]'); if (!t) return;
    e.stopPropagation(); e.preventDefault();
    const [a, x] = t.dataset.s93c.split('|');
    if (a === 'mode') { const inp = document.getElementById('s93dIn'), keep = inp ? inp.value : ''; mode = x; const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; J.render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; const i2 = document.getElementById('s93dIn'); if (i2) i2.value = keep; return; }
    if (a === 'send') {
      const inp = document.getElementById('s93dIn'), tx = inp ? inp.value.trim() : ''; if (!tx) return J.toast('請輸入想問的事');
      if (mode === 'store') { if (!S50() || !S50().askSend) return; S50().askSend(x, tx); S50().st.chatP = x; S50().save(); J.toast('已送給高雄民族店王小明'); return J.go('chat'); }
      if (/跌倒|昏倒|漏電|瓦斯味|冒煙/.test(tx)) return J.toast('如果有人跌倒、漏電或聞到瓦斯味，請立刻撥 119');
      if (!CM()) return J.toast('社群暫時無法連線');
      const fold = /拆|配線|電線|開關箱|220|瓦斯|打孔|承重|結構/.test(tx) ? 1 : 0;
      CM().add('post', { b: x === 'yna' ? 'night' : x === 'acw' ? 'ac' : 'svc', k: '問答', t: tx.slice(0, 30), body: tx, prod: x, fold, rep: fold ? [['官方', '揪居家官方', '請勿自行施作電線、瓦斯或結構；已幫你轉給門市安排合格師傅評估。']] : [] })
        .then(() => { J.toast('已發到揪居家社群，門市或用過的家人會回覆'); J.render(); }).catch(er => J.toast(er.message));
    }
  }, true);
})();
