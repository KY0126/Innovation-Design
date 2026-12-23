// 揪居家｜場域服務包（12/04 使用者：揪一盞／揪一路／揪到底不用；服務包放在各場域底下，參考同業做法；保固設備 5 年、施工 1 年）
// 同業做法（12/04 搜尋整理，見 docs/design/全端串接_1204/同業做法與建議.md）：
//  ・Best Buy／Geek Squad：每個安裝服務列「包含／不包含／你要準備／預估時間」，施工有保固；加購服務要跟主要安裝同一次預約
//  ・Urban Company：服務包卡片寫價格、工時，「看內容」再展開包含與不包含
//  ・特力屋：基本出工費、依品類計價；改造工程先免費到府丈量，估價單列清工項再施工
// 這裡做成：每個場域三種服務包——標準安裝包（照套組、一次做完）、加裝包（單項，跟標準安裝包合併到府）、居家改善包（先 AR 量測、到府覆核後報價）。
// 只有揪夜安開放；其他場域照原型做法蓋半遮罩「功能擴展中，敬請期待」。
// 價格（12/04 使用者：參考同業先寫示範價，再讓管理端改）：扶手安裝 PRO360 行情每支 600～1,000 元、特力屋基本出工費 750 元、
// 中華電信居家安全方案設定費 500～4,000 元；總部在企業管理端「服務包價格」修改（store4.js /api/admin/pk-prices）。
// 入口：消費者 x35 情境方案揪夜安卡片下方「看服務包」、師傅帳號「可以接的場域」；門市店員電腦版「商品與方案模板」下方同一份資料（fs-adv.js）。
(function () {
  const PK = {
    // 12/07 S25：名稱、範圍、圖片、順序改讀 plans.js（JJJPLAN）
    scenes: (window.JJJPLAN ? JJJPLAN.list : []).map(p => ({ ...p, k: p.n, s: p.s, open: p.need ? 0 : 1 })),
    // 揪夜安的三種服務包
    packs: [
      { id: 'std', n: '標準安裝包', how: '照揪夜安套組一次裝好', price: '設備依套組報價，和安裝設定費一次付清', pr: [['安裝與設定', 'std', '次']], time: '約 2 小時', who: '安裝師傅 1 位',
        inc: ['感應夜燈 ×3（臥室床邊、走道、浴室門口）', '門檻提示燈條 ×1', '床邊呼叫鈴 ×1', 'WiZ 動作感應器 ×1（浴室門口）', 'WiZ 全彩球泡 ×1（客廳）', '設定 App 與 LINE 通知，教長輩用一次', '完工前和長輩逐區驗收'],
        exc: ['鑽孔穿牆走線、加裝插座', '扶手、斜坡、地板等改造工程（看居家改善包）', '舊燈具拆除回收'],
        prep: ['床邊、走道各有一個能用的插座', '家裡 Wi-Fi 名稱和密碼', '到府當天長輩在家'] },
      { id: 'add', n: '加裝包', how: '單項加購，跟標準安裝包合併到府', price: '單項定價，和標準安裝包一起付', pr: [['多一盞感應夜燈', 'add_light', '盞'], ['止滑條', 'add_strip', '公尺'], ['KINYO 床邊呼叫鈴', 'add_btn', '個'], ['第二個動作感應器', 'add_door', '個']], time: '每項約 10～20 分鐘', who: '同一位安裝師傅',
        inc: ['多一盞感應夜燈', '止滑條（每 1 公尺）', 'KINYO 床邊呼叫鈴', '浴室門口第二個動作感應器'],
        exc: ['要另外排時間到府的項目', '需要鑽牆或配電的項目'],
        prep: ['在預約第 3 步一起勾選，才能同一趟裝好'], note: '加裝包要跟標準安裝包同一次預約；之後才加，要另外排時間到府。' },
      { id: 'fix', n: '居家改善包', how: '先 AR 量測，師傅到府覆核尺寸後再報價', price: '依 AR 量測與到府覆核結果報價，長輩本人同意後才施工', pr: [['到府覆核', 'fix_visit', '次'], ['扶手安裝（不含扶手）', 'fix_rail', '支'], ['門檻斜坡墊安裝', 'fix_ramp', '處'], ['止滑地板', 'fix_floor', '坪']], time: '到府覆核 30 分鐘；施工依工項，通常半天到 1 天', who: '施工師傅（必要時水電、泥作師傅）',
        inc: ['浴室斜坡墊或門檻改善', '扶手（浴室、走道）', '止滑地板', '施工後清潔'],
        exc: ['結構、管線大改（另請專業廠商評估）', '長照補助申請（門市店員協助轉介 1966）'],
        prep: ['先用揪居家 App 做一次 AR 量測', '報價由長輩本人同意後才施工'], note: '施工前會先寄報價，長輩本人在自己的手機同意才會排工。' },
    ],
    warranty: '設備保固 5 年、施工保固 1 年',
    // 圖片：使用者用 Gemini 產生後放進 jiujujia/pk/（提示詞見 docs/design/全端串接_1204/服務包圖片_Gemini提示詞.md）；檔案還沒放之前自動不顯示
    img: { std: 'pk/pack_std.jpg', add: 'pk/pack_add.jpg', fix: 'pk/pack_fix.jpg' },
    pimg: [['感應夜燈', 'pk/p_nightlight.jpg'], ['多一盞感應夜燈', 'pk/p_nightlight.jpg'], ['門檻提示燈條', 'pk/p_lightstrip.jpg'], ['床邊呼叫鈴', 'pk/elife/x35d_呼叫鈴_DB-371_v1.jpg'], ['WiZ 動作感應器', 'pk/p_doorsensor.jpg'], ['浴室門口第二個動作感應器', 'pk/p_doorsensor.jpg'], ['WiZ 全彩球泡', 'pk/p_gateway.jpg'], ['止滑條', 'pk/p_antislip.jpg'], ['KINYO 床邊呼叫鈴', 'pk/p_sosbutton.jpg'], ['浴室斜坡墊', 'pk/p_ramp.jpg'], ['扶手', 'pk/p_rail.jpg'], ['止滑地板', 'pk/p_floor.jpg']],
  };
  window.JJJPK = PK;

  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, hdr, esc } = J;
  const LAB = '功能擴展中，敬請期待';
  const xp = html => `<div class="xp">${html}<span class="xpl">${LAB}</span></div>`;
  if (!document.getElementById('pkCss')) {
    const s = document.createElement('style'); s.id = 'pkCss'; s.textContent = `
.zpk .zpkh{aspect-ratio:16/9;height:auto;border-radius:12px;background-size:cover;background-position:center;margin:0 20px;position:relative}
.zpk .zpkh b{position:absolute;left:14px;bottom:10px;color:#fff;font-size:1.25em;text-shadow:0 1px 6px rgba(0,0,0,.45)}
.zpk .zchips{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 2px}
.zpk .zchips button{flex:none;border:1.5px solid #DDD;background:#fff;border-radius:18px;padding:5px 14px;font:inherit;font-size:.92em}
.zpk .zchips button[aria-pressed=true]{border-color:#D4003C;background:#FDECEF;color:#B0002F;font-weight:700}
.zpk .zpc{background:#fff;border-radius:12px;margin:10px 20px;padding:14px 16px}
.zpk .zpc h3{margin:0;font-size:1.08em}.zpk .zpc .zsub{color:#767676;font-size:.9em;margin-top:2px}
.zpk .zmeta{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.zpk .zmeta span{background:#F4F2F0;border-radius:8px;padding:2px 8px;font-size:.84em;color:#555}
.zpk .zsec{margin-top:10px;font-weight:700;font-size:.92em;color:#555}.zpk ul{margin:4px 0 0;padding-left:1.2em}.zpk li{margin:2px 0}
.zpk .zno li{color:#767676}.zpk .znote{background:#FFF4D6;color:#7A5A00;border-radius:8px;padding:8px 10px;margin-top:10px;font-size:.9em}
.zpk .zmore{background:none;border:0;color:#D4003C;font:inherit;font-weight:700;padding:8px 0 0}
`; document.head.appendChild(s);
  }
  const PR = () => (window.JJJFS && window.JJJFS.pkPrices ? window.JJJFS.pkPrices() : {});
  const $p = (k, u) => { const v = PR()[k]; if (v == null) return '門市報價'; if (v === 0) return k === 'fix_visit' ? '免費' : '現場報價'; return '$' + v.toLocaleString('en-US') + (u === '次' ? '' : '／' + u); };
  const packsFor = sc => sc && sc.packs && sc.packs.length ? sc.packs : PK.packs;
  const assessment = sc => {
    const a = sc && sc.assessment;
    if (!a) return '';
    return `<div class="zpc zdiag"><h3>${esc(a.title)}</h3><div class="zsub">依居家評估結果，先確認風險再決定商品與施工</div><div class="zsec">要先確認的地方</div><ul>${a.checks.map(([n, d]) => `<li><b>${esc(n)}</b>｜${esc(d)}</li>`).join('')}</ul><div class="znote"><b>關懷規則：</b>${esc(a.care)}</div></div>`;
  };
  const prices = p => (p.pr || []).length ? `<div class="zsec">價格</div><div>${p.pr.map(([n, k, u]) => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #F0F0F0"><span>${esc(n)}</span><b>${$p(k, u)}</b></div>`).join('')}${p.id === 'add' ? `<div class="zsub" style="margin-top:4px">另外排時間到府加收基本出工費 ${$p('base', '次')}</div>` : ''}</div>` : '';
  const im = x => { const m = PK.pimg.find(([k]) => x.indexOf(k) === 0); return m ? `<img src="${m[1]}" alt="" onerror="this.remove()" style="width:36px;height:36px;border-radius:6px;object-fit:cover;vertical-align:middle;margin-right:6px">` : ''; };
  const det = p => prices(p) + `<div class="zsec">包含</div><ul>${p.inc.map(x => `<li>${im(x)}${esc(x)}</li>`).join('')}</ul>
    <div class="zsec">不包含</div><ul class="zno">${p.exc.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="zsec">你要準備</div><ul>${p.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${p.note ? `<div class="znote">${esc(p.note)}</div>` : ''}`;
  const pcard = (p, open) => `<div class="zpc" data-pk="${p.id}"><img src="${PK.img[p.id]}" alt="" onerror="this.remove()" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:10px"><h3>${esc(p.n)}</h3><div class="zsub">${esc(p.how)}</div>
    <div class="zmeta"><span>${esc(p.time)}</span><span>${esc(p.who)}</span><span>${esc(PK.warranty)}</span></div>
    <div style="margin-top:8px"><b style="font-size:1.1em">${p.id === 'std' ? $p('std', '次') : p.id === 'add' ? $p('add_strip', '公尺').replace(/^\$/, '$') + ' 起' : $p('fix_rail', '支') + ' 起'}</b> <span class="zsub">${esc(p.price)}</span></div>
    ${open ? det(p) + `<button class="zmore" data-pkx="${p.id}">收起</button>` : `<button class="zmore" data-pkx="${p.id}">看內容</button>`}</div>`;
  // 消費者：場域服務包
  V.spk = () => {
    const i = S.pkScene | 0, sc = PK.scenes[i], O = S.pkOpen || {};
    const packs = packsFor(sc);
    const body = sc.open ? assessment(sc) + packs.map(p => pcard(p, O[p.id])).join('') + `<div class="pad"><button class="btn" data-go="rb">預約師傅到府</button><div class="muted" style="font-size:.88em;margin-top:6px;text-align:center">選「修繕安裝」，加裝包在第 3 步一起勾；長輩本人同意後才施工</div></div>`
      : xp(assessment(sc) + packs.map(p => pcard(p, false)).join(''));
    return `${hdr('服務包')}<div class="scroll zpk" style="padding-top:12px">
      <div class="zpkh" style="background-image:url('${sc.img}');background-size:cover;background-position:center"><b>${esc(sc.k)}｜${esc(sc.s)}</b></div>
      <div class="zchips" role="group" aria-label="場域">${PK.scenes.map((x, j) => `<button data-pks="${j}" aria-pressed="${j === i}">${esc(x.k)}</button>`).join('')}</div>${body}</div>`;
  };
  // 師傅：可以接的場域（L2）→ 服務包內容（L3）
  V.tpk = () => `<div class="stf"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>可以接的場域</h1></div><div class="scroll k3 zpk">
    <div class="zsm" style="margin:10px 16px 0">門市只會派你已開通的服務包；居家改善包要上完進階課</div>
    ${PK.scenes.map((x, j) => { const row = `<div class="zc" style="display:flex;gap:12px;align-items:center"><div style="width:80px;height:45px;border-radius:8px;background:url('${x.img}') center/cover;flex:none"></div><div style="flex:1"><b>${esc(x.k)}</b><div class="zsm">${esc(x.s)}</div>
      ${x.open ? `<div style="margin-top:4px">${packsFor(x).map(p => `<span role="button" tabindex="0" data-tpkp="${p.id}" data-tpkscene="${j}" style="cursor:pointer;display:inline-block;margin:2px 4px 0 0" class="${p.id === 'fix' ? 'zgray' : 'zgood'}">${esc(p.n)}${p.id === 'fix' ? '｜上課中' : '｜已開通'}</span>`).join('')}</div>` : ''}</div></div>`; return x.open ? row : xp(row); }).join('')}</div>`;
  V.tpk2 = () => { const sc = PK.scenes[S.pkScene | 0] || PK.scenes[0], p = packsFor(sc).find(x => x.id === S.tpkp) || packsFor(sc)[0]; return `<div class="stf"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>${esc(sc.k)}｜${esc(p.n)}</h1></div><div class="scroll k3 zpk"><div class="zpc">${esc(p.how)}<div class="zmeta"><span>${esc(p.time)}</span><span>${esc(PK.warranty)}</span></div>${det(p)}</div></div>`; };
  ['spk', 'tpk', 'tpk2'].forEach(v => { if (['tpk', 'tpk2'].includes(v) && J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-pks]'); if (s) { S.pkScene = +s.dataset.pks; S.pkOpen = {}; J.render(); return; }
    const ss = e.target.closest('[data-spkscene]'); if (ss) { S.pkScene = +(ss.dataset.spkscene || 0); S.pkOpen = {}; S.stack.push('spk'); J.render(); return; }
    const x = e.target.closest('[data-pkx]'); if (x) { const O = S.pkOpen || (S.pkOpen = {}); O[x.dataset.pkx] = !O[x.dataset.pkx]; J.render(); return; }
    const t = e.target.closest('[data-tpkp]'); if (t) { S.tpkp = t.dataset.tpkp; if (t.dataset.tpkscene !== undefined) S.pkScene = +t.dataset.tpkscene; S.stack.push('tpk2'); J.render(); return; }
    const g = e.target.closest('[data-spkgo]'); if (g) { S.pkScene = +(g.dataset.spkscene || 0); S.pkOpen = {}; S.stack.push('spk'); J.render(); }
  }, true);
  // 入口：情境方案揪夜安卡片、師傅帳號頁
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if ((v === 'x35' || v === 'x35d') && !view.querySelector('[data-spkgo]')) {
      const viewRoot = view.querySelector('.scroll'); if (!viewRoot) return;
      const i = Number((J.S && J.S.scen) || 0), scene = PK.scenes[i] || PK.scenes[0];
      const b = `<div class="pad" style="padding-top:4px"><button class="btn ghost" data-spkgo="1" data-spkscene="${PK.scenes.indexOf(scene)}">${esc(scene.k)}服務包：包含什麼、不包含什麼</button></div>`;
      viewRoot.insertAdjacentHTML(v === 'x35d' ? 'beforeend' : 'afterbegin', b);
    }
    if (v === 'tacct' && !view.querySelector('[data-t3go="tpk"]')) {
      const r = view.querySelector('[data-t3go="ta2"]'); if (!r) return;
      r.insertAdjacentHTML('afterend', `<div class="zrow" role="button" tabindex="0" style="cursor:pointer" data-t3go="tpk"><div><b>可以接的場域</b><div class="zsm">揪夜安 2 個服務包已開通</div></div><div class="zr2"><span class=zgo>›</span></div></div>`);
    }
  });
})();
