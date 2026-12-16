// 揪居家｜統一家列與切換面板（12/05 定稿 F_S03_1～3，使用者「照這樣改」）
// 用法：任何 view 在標題（J.hdr）下方呼叫 JJJ.homeBar() 取得家列 HTML；JJJ.homeBar({ inCard: true }) 用在白色卡片裡（說明書查詢）。
// 家列只顯示「目前這個家」（S.home：'parents' 長輩家／'mine' 我家）：左邊格局圖＋右下角房子圖示、中間標籤／家名＋切換／小字、右邊家的主人頭像。
// 點「切換 ▾」開底部切換面板（列出兩個家，選了就切換並重畫目前畫面）；點家的主人頭像到「家人與設定」。
// 其他：JJJ.homeIs() 回傳 'parents'／'mine'；JJJ.homeName() 回傳「林媽媽家」或「我家」；JJJ.homeInfo() 回傳家列用的資料。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, esc } = J;
  const AVM = { 'chen@example.com': 'chen', 'elder@example.com': 'grandma', 'li@example.com': 'li', 'amb@example.com': 'sis' };
  const C = { parents: '#D6003A', mine: '#0B7480' };
  const ELDAV = { 林媽媽: 'grandma' }; // 長輩稱呼對應的示範頭像；沒有對應就用文字頭像（稱呼第一個字）

  if (!document.getElementById('hbCss')) {
    const s = document.createElement('style'); s.id = 'hbCss'; s.textContent = `
.jhb{background:var(--card);padding:10px 14px 14px;display:flex;align-items:center;gap:12px;border-bottom:1px solid #E6E1DD;color:#2B2B29}
.jhb{margin-bottom:12px}.jhb+.h2tt{margin-top:-12px}
.jhb.in{padding:0 0 14px;margin:-8px 0 16px}
.jhb .jhpic{position:relative;flex:none;width:56px;height:56px}
.jhb .jhpic img,.jhs .jhpic img{width:100%;height:100%;border-radius:16px;object-fit:cover;background:#fff;display:block}
.jhb .jhhs,.jhs .jhhs{position:absolute;right:-6px;bottom:-6px;width:24px;height:24px;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;box-sizing:border-box}
.jhb .jhhs svg,.jhs .jhhs svg{width:13px;height:13px;display:block}
.jhb .jhmid{flex:1;min-width:0}
.jhtag{display:inline-block;font-size:11px;font-weight:700;color:#fff;border-radius:10px;padding:1px 8px;line-height:1.5}
.jhb .jhnm{display:flex;align-items:baseline;gap:6px;margin-top:2px}.jhb .jhnm b{font-size:19px;line-height:1.3}
.jhb .jhsw{border:0;background:none;font:inherit;font-size:13px;font-weight:700;padding:2px 0;margin:0;cursor:pointer;min-height:0}
.jhb .jhsub{display:block;font-size:12px;color:#77716D;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jhb .jhown{display:flex;flex-direction:column;align-items:center;gap:5px;flex:none;border:0;background:none;font:inherit;color:#2B2B29;padding:4px 2px 0;margin:0;cursor:pointer;min-height:0}
.jhb .jhown span{display:grid;border-radius:50%;box-shadow:0 0 0 2px #fff,0 0 0 4.5px #D6003A}
.jhb .jhown img{width:36px;height:36px;border-radius:50%;object-fit:cover;display:block}
.jhb .jhown .jhtx{width:36px;height:36px;border-radius:50%;background:#F7E1E7;color:#B00030;font-style:normal;font-weight:700;font-size:16px;display:grid;place-items:center;line-height:1}
.jhb .jhown small{font-size:11px;font-weight:700;line-height:1}
.jhbg{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:45;display:flex;align-items:flex-end}
.jhs{background:#fff;border-radius:22px 22px 0 0;width:100%;padding:10px 16px 22px;box-sizing:border-box;color:#2B2B29}
.jhs .jhgrab{width:40px;height:4px;border-radius:2px;background:#DDD8D4;margin:0 auto 14px}
.jhs h3{font-size:19px;margin:0}.jhs .jhds{font-size:13px;color:#77716D;margin:2px 0 14px}
.jhs .jhit{display:flex;align-items:center;gap:12px;width:100%;padding:12px;border-radius:16px;background:#fff;border:1px solid #E6E1DD;margin:0 0 10px;font:inherit;color:#2B2B29;text-align:left;cursor:pointer;min-height:0}
.jhs .jhit.jhon{background:#FFF5F7;border:2px solid #D6003A}
.jhs .jhpic{position:relative;flex:none;width:64px;height:64px}
.jhs .jhhs{width:26px;height:26px}
.jhs .jhbd{flex:1;min-width:0}.jhs .jhbd b{display:block;font-size:17px;margin-top:2px}
.jhs .jhavs{display:flex;align-items:center;gap:8px;margin-top:4px}.jhs .jhavs span{display:flex;padding-left:9px}
.jhs .jhavs img{width:24px;height:24px;border-radius:50%;border:2px solid #fff;margin-left:-9px;object-fit:cover}
.jhs .jhavs small{font-size:12px;color:#77716D}
.jhs .jhcur{font-size:12px;font-weight:700;color:#D6003A;flex:none}
.jhs .jhadd{border:1.5px dashed #C9C3BF;color:#77716D}.jhs .jhadd .jhpl{width:64px;height:64px;border-radius:16px;background:#F4F2F0;display:grid;place-items:center;font-size:28px;line-height:1;flex:none}
.jhs .jhadd b{color:#2B2B29;font-size:15px}.jhs .jhadd small{display:block;font-size:13px}
.jhsn{position:absolute;left:24px;right:24px;bottom:84px;background:#2B2B29;color:#fff;border-radius:12px;padding:12px 14px;font-size:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;z-index:46}
.jhsn button{border:0;background:none;font:inherit;font-weight:700;color:#8FD3DA;padding:0;margin:0;min-height:0;cursor:pointer}`;
    document.head.appendChild(s);
  }

  const homeIs = () => (S.home === 'mine' ? 'mine' : 'parents');
  const elder = () => (S.hh && S.hh.household && S.hh.household.elder_name) || (S.ctx && S.ctx.elder) || '長輩';
  const myAv = () => JJJP.av(S.me && S.me.email) || JJJP.av('陳小姐');
  // 家的成員：長輩家＝App 帳號＋聯絡人；我家＝自己
  function info(k) {
    k = k || homeIs();
    const H = S.hh || {}, h = H.household || {};
    if (k === 'parents') {
      const n = (H.members || []).length + (h.contacts || []).length;
      const store = String(h.store || '').replace('Digital City ', '');
      return { k, tag: '長輩家', name: elder() + '家', sub: (store ? store + '｜' : '') + '成員 ' + n + ' 位', n, store, color: C.parents, img: 'home/tpl/A_3d.jpg', owner: elder(), ownerImg: JJJP.av(elder()) };
    }
    return { k, tag: '自己的家', name: '我家', sub: '成員 1 位｜邀請同住家人', n: 1, store: '', color: C.mine, img: 'home/tpl/C_3d.jpg', owner: '我', ownerImg: myAv() };
  }
  const house = c => `<span class="jhhs" style="background:${c}" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 1.6L1.2 7.4h2v6.6h3.6V10h2.4v4h3.6V7.4h2z" fill="#fff"/></svg></span>`;
  const tag = i => `<span class="jhtag" style="background:${i.color}">${i.tag}</span>`;

  function homeBar(opt) {
    opt = opt || {}; if (!S.hh) return '';
    const i = info();
    return `<div class="jhb${opt.inCard ? ' in' : ''}" data-homebar="${i.k}">
      <span class="jhpic"><img src="${i.img}" alt="${esc(i.name)}格局" style="box-shadow:0 0 0 2px ${i.color}">${house(i.color)}</span>
      <span class="jhmid">${tag(i)}<span class="jhnm"><b>${esc(i.name)}</b><button class="jhsw" data-hb="sw" style="color:${i.color}" aria-label="切換要照顧的家">切換 ▾</button></span><span class="jhsub">${esc(i.sub)}</span></span>
      <button class="jhown" data-hb="own" aria-label="家人與設定（家的主人：${esc(i.owner)}）"><span>${i.ownerImg ? `<img src="${i.ownerImg}" alt="">` : `<i class="jhtx" aria-hidden="true">${esc(String(i.owner).slice(0, 1))}</i>`}</span><small>${esc(i.owner)}</small></button></div>`;
  }

  function sheet() {
    const H = S.hh || {}, h = H.household || {}, cur = homeIs();
    const AVN = { 陳先生: 'boss', 王阿姨: 'wang', 小安: 'sis' };
    const pa = [myAv()].concat((h.contacts || []).map(c => JJJP.av(c.n)).filter(Boolean)).slice(0, 4);
    const it = (k, avs) => {
      const i = info(k), on = cur === k;
      return `<button class="jhit${on ? ' jhon' : ''}" data-hb="pick" data-hbk="${k}" aria-pressed="${on}"><span class="jhpic"><img src="${i.img}" alt="" style="box-shadow:0 0 0 2px ${i.color}">${house(i.color)}</span>
        <span class="jhbd">${tag(i)}<b>${esc(i.name)}</b><span class="jhavs"><span>${avs.map(a => `<img src="${a}" alt="">`).join('')}</span><small>${i.n} 位成員${i.store ? '｜' + esc(i.store) : ''}</small></span></span>${on ? '<span class="jhcur">目前</span>' : ''}</button>`;
    };
    return `<div class="jhbg" data-hb="bg" role="dialog" aria-modal="true" aria-label="切換要照顧的家"><div class="jhs"><div class="jhgrab"></div><h3>切換要照顧的家</h3><div class="jhds">每個家有自己的格局、成員與提醒</div>
      ${it('parents', pa)}${it('mine', [myAv()])}
      <button class="jhit jhadd" data-hb="add"><span class="jhpl" aria-hidden="true">＋</span><span><b>新增一個家</b><small>例如公婆家；先做揪揪居家評估就能建立</small></span></button></div></div>`;
  }

  function snack(to) {
    const box = document.getElementById('view'); if (!box) return;
    const old = box.querySelector('.jhsn'); if (old) old.remove();
    const back = to === 'mine' ? 'parents' : 'mine';
    box.insertAdjacentHTML('beforeend', `<div class="jhsn" role="status"><span>已切換到「${esc(info(to).name)}」</span><button data-hb="pick" data-hbk="${back}">切回${esc(info(back).name)}</button></div>`);
    const el = box.querySelector('.jhsn'); setTimeout(() => { if (el) el.remove(); }, 4000);
  }

  function pick(k) {
    if (k !== 'mine' && k !== 'parents') return;
    const was = homeIs(); S.home = k; S.hbSheet = false;
    if (S.manSel && S.manSel.home !== k) S.manSel = null; // 說明書帶入的家電跟著家換
    J.render(); if (was !== k) snack(k);
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-hb]'); if (!t || !document.getElementById('view').contains(t)) return;
    const a = t.dataset.hb;
    // 只處理家切換列自己的動作；首頁輪播 banner 也用 data-hb（0、1、2…），要交給 data-go 處理，不能在這裡吃掉（S80 串接盤點）
    if (!['sw', 'bg', 'pick', 'own', 'add'].includes(a)) return;
    if (a === 'bg' && e.target !== t) return;
    e.stopPropagation(); e.preventDefault();
    const box = document.getElementById('view');
    if (a === 'sw') { S.hbSheet = true; if (!box.querySelector('.jhbg')) box.insertAdjacentHTML('beforeend', sheet()); return; }
    if (a === 'bg') { S.hbSheet = false; const b = box.querySelector('.jhbg'); if (b) b.remove(); return; }
    if (a === 'pick') { pick(t.dataset.hbk); return; }
    if (a === 'own') { J.go('hset'); return; }
    if (a === 'add') { S.hbSheet = false; const b = box.querySelector('.jhbg'); if (b) b.remove(); J.go('b1'); } // S86：先做揪揪居家評估，格局在確認頁選
  }, true);

  // 畫面重畫（例如資料載入完成）後，切換面板若還開著就補回去
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (!S.hbSheet) return;
    if (!view.querySelector('[data-homebar]')) { S.hbSheet = false; return; }
    if (!view.querySelector('.jhbg')) view.insertAdjacentHTML('beforeend', sheet());
  });

  // 我家首頁（F_S03_3）：「我家的提醒」只看我家的家電（保養、保固到期）
  function mineTop() {
    const D = ((S.hh && S.hh.devices) || []).filter(d => d.home === 'mine'), R = [];
    D.forEach(d => {
      if (/冷氣/.test(d.name) && (d.years || 0) >= 1) R.push([d.name + '該清洗了', '上次保養超過 1 年', '預約保養', d.id, d.name]);
      const m = String(d.warranty || '').match(/(\d{4})-(\d{2}) 到期/);
      if (m) R.push([d.name + '保固 ' + m[1] + '/' + m[2] + ' 到期', '到期前 30 天再提醒你', '看保固', d.id]);
    });
    return `<div class="card" data-minetop="1" style="padding:14px 16px 6px"><div class="muted" style="font-size:.87em">我家的提醒</div>
      ${R.length ? R.map(([t, s, b, id, mt], i) => `<div class="row" style="padding:12px 0;${i === R.length - 1 ? 'border-bottom:0' : ''}"><span><b>${esc(t)}</b><span class="muted" style="display:block;font-size:.87em">${s}</span></span><button class="tag" ${mt ? `data-s4mt="${esc(mt)}"` : `data-hc="${id}"`} style="background:none;color:#0B7480;font-weight:700">${b}</button></div>`).join('') : '<div class="row" style="border-bottom:0"><span class="muted">目前沒有要處理的事</span></div>'}</div>`;
  }

  Object.assign(J, { homeBar, homeIs, homeName: () => info().name, homeInfo: info, homeSheet: sheet, homePick: pick, mineTop });
})();
