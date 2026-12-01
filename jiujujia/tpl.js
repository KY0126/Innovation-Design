// 揪居家｜格局公版（7 種；G 三層透天厝 12/01 新增）：家庭依自己家的房型挑一個最像的，再輸入尺寸。
// 公版 A 就是原型地圖用的林媽媽家（cad.js）；B～F 先用 2D／3D／夜間示意圖，門市店員到府或 AR 量測後再確認格局。
// 選擇存在瀏覽器（jjj_tpl），不寫資料庫；尺寸與面積為常見房型推估的示意值。
(function () {
  const J = window.JJJ; if (!J) return;
  const { V, S, esc, toast } = J;
  const go = v => J.go(v), render = () => J.render();
  const KEY = 'jjj_tpl';
  const TPL = [
    { id: 'A', name: '老公寓・一房一廳', type: 'apt', rooms: 1, area: '81 m²（約 24.5 坪）', fit: '4～5 樓老公寓、一個人住', route: '臥室出門經走道約 4～5 公尺', note: '目前居家地圖使用的範本格局' },
    { id: 'B', name: '老公寓・三房兩廳（長型）', type: 'apt', rooms: 3, area: '104 m²（約 31 坪）', fit: '4～5 樓無電梯老公寓、前後陽台', route: '主臥經中段走道約 5 公尺' },
    { id: 'C', name: '電梯大樓・三房兩廳', type: 'elev', rooms: 3, area: '99 m²（約 30 坪）', fit: '電梯大樓、主臥附衛浴', route: '主臥進自己的衛浴約 2 公尺' },
    { id: 'D', name: '電梯大樓・兩房（退休小宅）', type: 'elev', rooms: 2, area: '64 m²（約 19 坪）', fit: '退休夫妻、子女已搬出', route: '經客廳旁小走道約 3 公尺' },
    { id: 'E', name: '一房一廳小宅／社宅', type: 'small', rooms: 1, area: '39 m²（約 12 坪）', fit: '換住社宅、小坪數一個人住', route: '臥室門口旁就是浴室約 2 公尺' },
    { id: 'F', name: '透天厝一樓（長輩臥室在一樓）', type: 'house', rooms: 1, area: '80 m²（一樓）', fit: '中南部老透天、爬樓梯吃力', route: '臥室經樓梯口、廚房到浴室約 7 公尺' },
    { id: 'G', name: '透天厝・三層（長輩臥室在二樓）', type: 'house', rooms: 3, area: '約 240 m²（三層）', fit: '中南部老透天、長輩還住二樓、每天爬樓梯', route: '2F 臥室到浴室約 4 公尺；夜裡下樓經樓梯 1 段', draft: '2D 平面圖與夜間圖製作中（三層各一張），先看 3D' }
  ];
  const TYPES = [['all', '全部'], ['apt', '公寓（沒電梯）'], ['elev', '電梯大樓'], ['house', '透天厝'], ['small', '小坪數']];
  const ROOMS = [['all', '不限'], ['1', '1 房'], ['2', '2 房'], ['3', '3 房']];
  const IMG = (id, k) => `home/tpl/${id}_${k}.${k === '2d' ? 'png' : 'jpg'}`;
  const get = id => TPL.find(t => t.id === id);
  const load = () => { try { return localStorage.getItem(KEY) || null; } catch (e) { return null; } };
  const save = id => { try { localStorage.setItem(KEY, id); } catch (e) { } };
  S.tpl = S.tpl || load();
  window.JJJTPL = { TPL, get, current: () => S.tpl };

  V.tpl = () => {
    const f = S.tplF || (S.tplF = { type: 'all', rooms: 'all' });
    const ok = t => (f.type === 'all' || t.type === f.type) && (f.rooms === 'all' || String(t.rooms) === f.rooms);
    const L = TPL.filter(ok), pick = S.tplPick || S.tpl || null, P = pick && get(pick), view = S.tplView || '2d';
    const chip = (g, v, n) => `<button class="chip${f[g] === v ? ' on' : ''}" data-tplf="${g}|${v}" aria-pressed="${f[g] === v}">${n}</button>`;
    const card = t => `<button class="tplc${pick === t.id ? ' on' : ''}" data-tplpick="${t.id}" aria-pressed="${pick === t.id}">
      <img src="${IMG(t.id, '2d')}" alt="${esc(t.name)}的平面示意圖" loading="lazy">
      <span class="tt"><b>${esc(t.name)}</b>${S.tpl === t.id ? '<span class="tag ok">目前使用</span>' : ''}</span>
      <span class="muted">${esc(t.area)}</span><span class="muted">${esc(t.fit)}</span></button>`;
    const big = P ? `<div class="card tplbig"><div class="tpltop"><b>${esc(P.name)}</b><span class="hseg" role="group" aria-label="切換示意圖">${[['2d', '2D'], ['3d', '3D'], ['night', '夜間']].filter(([k]) => !(P.draft && k === 'night')).map(([k, n]) => `<button data-tplv="${k}" aria-pressed="${view === k}">${n}</button>`).join('')}</span></div>
      ${P.draft ? `<div class="rs" style="margin:4px 0">${esc(P.draft)}</div>` : ''}<img class="tplimg${view === 'night' ? ' dk' : ''}" src="${IMG(P.id, view)}" alt="${esc(P.name)}${view === '2d' ? '平面圖' : view === '3d' ? '3D 示意' : '夜間示意'}">
      ${view === 'night' ? '<div class="muted" style="margin-top:6px">裝了揪夜安以後：床邊、走道、浴室門口三盞感應小夜燈，半夜起床一路有光。</div>' : ''}
      <div class="row"><span class="muted">室內約</span><span>${esc(P.area)}</span></div>
      <div class="row"><span class="muted">適合</span><span>${esc(P.fit)}</span></div>
      <div class="row"><span class="muted">臥室到浴室</span><span>${esc(P.route)}</span></div>
      ${P.note ? `<div class="muted" style="margin-top:6px">${esc(P.note)}</div>` : ''}</div>` : '';
    return `${J.hdr('選擇格局公版')}<div class="scroll" style="padding-top:12px">
      <div class="card"><b>選一個最像${esc((S.ctx && S.ctx.elder) || '長輩')}家的格局</b><div class="muted" style="margin-top:4px">選好再輸入尺寸；之後 AR 量測或門市店員到府會再確認，選錯也可以換。</div></div>
      <div class="sec">住宅類型</div><div class="chips" style="padding:0 12px">${TYPES.map(([v, n]) => chip('type', v, n)).join('')}</div>
      <div class="sec">房間數</div><div class="chips" style="padding:0 12px">${ROOMS.map(([v, n]) => chip('rooms', v, n)).join('')}</div>
      <div class="sec">符合的公版 ${L.length} 個</div>
      ${L.length ? `<div class="tplg">${L.map(card).join('')}</div>` : '<div class="card muted">沒有符合的公版，請放寬條件，或先選最接近的一個。</div>'}
      ${big}
      <div class="pad" style="padding-bottom:24px"><button class="btn" data-tplgo="1" ${P ? '' : 'disabled'}>${P ? '用這個公版，下一步輸入尺寸' : '先點一個公版'}</button></div>
    </div>`;
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-tplf],[data-tplpick],[data-tplv],[data-tplgo],[data-tpl]'); if (!t) return;
    const d = t.dataset;
    if (d.tpl === 'open') { S.tplPick = S.tpl || null; S.tplView = '2d'; return go('tpl'); }
    if (d.tplf) { const [g, v] = d.tplf.split('|'); S.tplF[g] = v; return render(); }
    if (d.tplpick) { S.tplPick = d.tplpick; S.tplView = '2d'; render(); const b = document.querySelector('.tplbig'); if (b) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (d.tplv) { S.tplView = d.tplv; return render(); }
    if (d.tplgo) {
      const id = S.tplPick; if (!id) return;
      S.tpl = id; save(id); const n = get(id).name;
      const i = S.stack.lastIndexOf('tpl'); S.stack = S.stack.slice(0, Math.max(1, i)); if (S.stack[S.stack.length - 1] !== 'm2') S.stack.push('m2');
      render(); toast('已選「' + n + '」，接著輸入尺寸');
      setTimeout(() => { const v = document.getElementById('view'); if (!v) return; const x = document.createElement('button'); x.dataset.a = 'dimOpen'; x.hidden = true; v.appendChild(x); x.click(); x.remove(); }, 250);
    }
  });

  // 揪居家主頁的居家地圖：顯示選了哪個公版；「選房型開始擺」改成先選公版
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, el) => {
    if (v !== 'm2' || !el) return;
    const card = el.querySelector('[data-hmapcard]'); if (!card) return;
    const T = S.tpl && get(S.tpl);
    const pre = card.querySelector('.hmap.tpl');
    if (pre) {
      const lab = pre.querySelector('.ov .muted'); if (lab && T) lab.textContent = '公版：' + T.name + '（示意）';
      if (T && T.id !== 'A') { const w = pre.querySelector('.cadw'); if (w) w.innerHTML = `<img src="${IMG(T.id, '2d')}" alt="${esc(T.name)}平面示意圖" style="display:block;width:100%">`; }
    }
    const b = card.querySelector('.hbtn2[data-a="dimOpen"]');
    if (b && !T) { b.removeAttribute('data-a'); b.dataset.tpl = 'open'; }
    if (b && T && !card.querySelector('[data-tpl="open"]')) {
      b.textContent = '輸入尺寸 ›';
      b.insertAdjacentHTML('beforebegin', `<button class="hwalk" data-tpl="open">換房型（目前：${esc(T.name)}）</button>`);
    }
    if (!pre && T && T.id !== 'A' && !card.querySelector('.tplnote')) {
      const h = card.querySelector('.hmh'); if (h) h.insertAdjacentHTML('afterend', `<div class="tplnote">公版「${esc(T.name)}」已選；燈號先畫在範本格局上，門市店員確認尺寸後改成${esc((S.ctx && S.ctx.elder) || '長輩')}家的格局。<button data-tpl="open">換房型 ›</button></div>`);
    }
  });

  const st = document.createElement('style');
  st.textContent = `.tplg{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 12px}
.tplc{display:flex;flex-direction:column;gap:3px;text-align:left;background:#fff;border:1.5px solid #E8E4E0;border-radius:14px;padding:8px;font:inherit;color:inherit;cursor:pointer}
.tplc.on{border-color:var(--brand,#D4003C);background:#FFF6F8}
.tplc img{width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:8px}
.tplc .tt{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:.92em;line-height:1.35}
.tplc .muted{font-size:.8em;line-height:1.35}
.tplbig{margin-top:12px}.tplbig .tpltop{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.tplbig .hseg{flex:none}.tplbig .hseg button{white-space:nowrap;padding:4px 12px}
.tplimg{display:block;width:100%;border-radius:10px;background:#fff}.tplimg.dk{background:#1D2433}
.tplnote{background:#FFF8E6;color:#6B5200;border-radius:10px;padding:8px 10px;font-size:.82em;line-height:1.5;margin:6px 0}
.tplnote button{background:none;border:0;color:var(--brand,#D4003C);font:inherit;font-weight:700;padding:0 0 0 4px;cursor:pointer}`;
  document.head.appendChild(st);
})();
