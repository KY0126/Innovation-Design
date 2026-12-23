// 揪居家 v5 擴充（消費者端）：看結果 → 選方式（一次一個空間）→ 交給門市店員；材質款式；服務進度
// 家人選的改善方式與交付紀錄存在資料庫（/api/home/choices、/api/home/handoff）；價格與工期皆為示範資料
(function () {
  const API = (p, o = {}) => fetch('/api' + p, { method: o.method || 'GET', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: o.body ? JSON.stringify(o.body) : undefined }).then(r => r.ok ? r.json() : Promise.reject(r.status));
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const J = window.JJJ; if (!J || !J.V) return;

  // ---------- 改善方式資料（示範資料） ----------
  const FLOORS = {
    tile: { n: '止滑磁磚', s: [['霧面灰', '#A9ABAE'], ['木紋', '#C08A55'], ['米白', '#E8E1D2']] },
    click: { n: '止滑卡扣地板', s: [['淺橡木', '#D8B888'], ['深胡桃', '#6B4A33'], ['灰木紋', '#A39E95']] }
  };
  // 價格級距：1＝千元內、2＝一到三千元、3＝三千元以上（需估價）
  const SP = {
    hall: { n: '走道', l: 'r', why: '偏暗、有門檻，寬 92 cm', risk: '夜間起床走到浴室，地面看不清也容易滑。',
      combo: { fast: 'h_inst', cheap: 'h_inst', nodrill: 'h_inst' },
      opts: [
        { id: 'h_inst', t: '全國電子安裝', n: '感應夜燈', p: '千元內', lv: 1, d: '當天', by: '全國電子安裝', r: 'g', rec: 1 },
        { id: 'h_part', t: '簡易施工', n: '感應夜燈＋止滑卡扣地板', p: '一到三千元', lv: 2, d: '半天', by: '施工師傅', r: 'g', floor: 'click', note: '不拆除、可復原，適合租屋' },
        { id: 'h_free', t: '免費調整', n: '鞋櫃移出走廊', p: '免費', lv: 0, d: '當天', by: '家人自行調整', r: 'r', note: '走道變寬，但暗的問題還在', more: 1 },
        { id: 'h_none', t: '不處理', n: '維持現況', p: '—', lv: 0, d: '—', by: '—', r: 'r', note: '保留紅燈與風險說明', more: 1 }
      ] },
    bath: { n: '浴室', l: 'y', why: '門檻 2 cm、磁磚地', more: '門往內開', risk: '夜間看不清高低差，地面濕了容易滑。',
      combo: { fast: 'b_inst', cheap: 'b_inst', nodrill: 'b_inst' },
      opts: [
        { id: 'b_inst', t: '全國電子安裝', n: '斜坡墊＋止滑地墊', p: '千元內', lv: 1, d: '當天', by: '全國電子安裝', r: 'g', ramp: 1, rec: 1 },
        { id: 'b_part', t: '簡易施工', n: '木作斜坡＋地面止滑', p: '一到三千元', lv: 2, d: '半天', by: '施工師傅', r: 'g', ramp: 1 },
        { id: 'b_eng', t: '改造工程', n: '打除門檻、換止滑磚', p: '三千元以上', lv: 3, d: '約 3 天', by: '需到府估價', r: 'g', floor: 'tile', est: 1, sub: 1 },
        { id: 'b_free', t: '免費調整', n: '移除浴室地墊', p: '免費', lv: 0, d: '當天', by: '家人自行調整', r: 'y', note: '仍為黃燈：門檻高差還在', more: 1 },
        { id: 'b_door2', t: '簡易施工', n: '浴室門｜可從外側解鎖的把手', p: '一到三千元', lv: 2, d: '半天', by: '施工師傅', r: 'y', note: '長輩若在浴室跌倒擋住門，家人可從外側開門', more: 1, door: 1 },
        { id: 'b_door3', t: '改造工程', n: '浴室門｜改外開門或橫拉門', p: '三千元以上', lv: 3, d: '約 1–3 天', by: '需到府估價', r: 'y', est: 1, more: 1, door: 1 },
        { id: 'b_none', t: '不處理', n: '維持現況', p: '—', lv: 0, d: '—', by: '—', r: 'y', note: '保留黃燈與風險說明', more: 1 }
      ] }
  };
  const LC = { r: ['紅燈', '#D4003C'], y: ['黃燈', '#E0A030'], g: ['綠燈', '#138F3B'] };
  const ST = { sp: 'hall', sel: {}, ok: {}, style: {}, combo: 'fast', more: false, pct: 50, view: 'ar', door: {}, mount: 'tape' };
  let HN = 0, saveT = null, loaded = false;
  const isFam = () => J.S && J.S.me && J.S.me.role === 'family';
  const save = () => { if (!isFam()) return; clearTimeout(saveT); saveT = setTimeout(() => API('/home/choices', { method: 'PUT', body: { state: ST } }).catch(() => {}), 300); };
  const top5 = () => J.S.stack[J.S.stack.length - 1];
  // 讀回來時已經換到別頁，或畫面上有 3D、拍照擺放，就不重畫，免得把正在用的畫面換掉
  const load = () => { if (!isFam()) return Promise.resolve(); const v0 = top5(); return Promise.all([API('/home/choices'), API('/home/handoffs')]).then(([c, h]) => { if (c.state) Object.assign(ST, c.state); HN = (h.handoffs || []).length; loaded = true; const v = top5(); if ((v === v0 && !document.querySelector('#view canvas,#view input[type=file]')) || /^(ip|opt|optA|optC|v5elder)$/.test(v)) J.render(); }).catch(() => {}); };
  window.addEventListener('storage', e => { if (e.key === 'jjj_web_db_v7') setTimeout(load, 80); });
  const tryLoad = () => { if (loaded) return; if (isFam()) load(); else if (!(J.S && J.S.me)) setTimeout(tryLoad, 500); };
  window.addEventListener('jjjlogin', () => { loaded = false; tryLoad(); });
  tryLoad();
  const optOf = (sp, id) => SP[sp].opts.find(o => o.id === id);
  const cur = sp => optOf(sp, ST.sel[sp] || SP[sp].combo.fast);
  const PR = ['免費', '千元內', '一到三千元', '約 3 千元以上'];
  const lights = () => { const a = J.S.hh && J.S.hh.assessment; return (a && a.lights) || [['臥室', 'g', '無明顯風險'], ['走道', 'r', '夜間偏暗、路上有門檻'], ['浴室', 'y', '門檻約 2 cm，建議斜角處理'], ['廚房', 'g', '無明顯風險'], ['客廳', 'g', '無明顯風險'], ['門口', 'g', '無明顯風險']]; };
  const go = v => { const st = J.S.stack; const i = st.indexOf('optA'); J.S.stack = (i >= 0 ? st.slice(0, i + 1) : st.concat('optA')).concat(v === 'optA' ? [] : [v]); J.render(); };

  const CSS = `<style>.v5top .v5tl{font-size:15px;color:#55504B;font-weight:700}.v5tb{font-size:34px;font-weight:900;line-height:1.2;margin-top:2px}.v5tb small{font-size:18px}.v5tm{font-size:15px;color:#2B2B29;font-weight:700;margin-top:2px}.v5tm span{font-weight:400;color:#77716D;font-size:13px}.v5tc{font-size:15px;color:#55504B;margin-top:8px}.v5tg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;padding-top:10px;border-top:1px solid #EEEAE6;font-size:14.5px;font-weight:700;color:#55504B}.v5tf{font-size:13.5px;color:#77716D;margin-top:8px}.v5ri{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #EEEAE6}.v5ri img,.v5ph{width:52px;height:52px;border-radius:10px;background:#F4F2F0;object-fit:contain;flex:none}.v5ph{display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#8A847F}.v5rt{flex:1;min-width:0}.v5rt b{font-size:16px;display:block}.v5rt small{font-size:14px;color:#77716D}.v5rp{text-align:right}.v5rp b{font-size:16px;display:block}.v5rp small{font-size:12.5px;color:#77716D}.v5rs{border-bottom:0;justify-content:space-between;font-weight:700;font-size:16px}.v5nt{font-size:14px;color:#55504B;background:#F7F5F3;border-radius:10px;padding:10px 12px;margin:10px 0 4px;line-height:1.6}.v5est .v5eh{font-size:17px;font-weight:800;margin:2px 0 2px;color:#2B2B29}.v5er{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #EEEAE6;font-size:15px}.v5er small{display:block;font-size:13.5px;color:#77716D;margin-top:2px}.v5er.v5sum{border-bottom:0;font-weight:700}.v5rng{color:#A06A00;font-size:14px}.v5src{display:inline-block;border:1px solid;border-radius:999px;font-size:12px;padding:0 7px;margin-left:4px;line-height:1.6}.v5lk{display:block;width:100%;min-height:44px;border:0;background:none;color:#2F6FB0;font:inherit;font-size:15px;font-weight:700;cursor:pointer;padding:0}.v5ei{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:14px 0;border-bottom:1px solid #EEEAE6;font-size:20px}.v5ei span{grid-column:1;font-size:17px;color:#55504B}.v5ei em{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-weight:800;font-size:20px}.v5et{border-bottom:0}.v5bar{position:sticky;bottom:-16px;margin-bottom:-16px;padding-bottom:28px!important;background:var(--card);border-top:1px solid var(--line);padding:10px 12px 12px;margin-top:8px;box-shadow:0 60px 0 0 var(--card,#fff)}
  .v5bar .r{display:flex;justify-content:space-between;align-items:baseline;font-size:.92em;margin-bottom:8px}
  .v5o{display:block;width:calc(100% - 40px);margin:8px 20px;cursor:pointer}.v5o.on{border:2px solid var(--brand)}
  .v5o .rd{display:inline-block;width:18px;height:18px;border-radius:50%;border:2px solid var(--line);vertical-align:-3px;margin-right:8px}.v5o.on .rd{border:5px solid var(--brand)}
  .v5rec{font-size:.75em;border:1px solid var(--brand);color:var(--brand);border-radius:6px;padding:0 5px;margin-left:6px;font-weight:700}
  .v5sp{display:flex;align-items:center;gap:10px;width:100%;padding:12px 2px;border-top:1px solid var(--line);text-align:left}.v5sp:first-child{border-top:0}
  .v5dot{width:10px;height:10px;border-radius:50%;flex:none}.v5chip{font-size:.78em;border:1px solid var(--line);border-radius:6px;padding:1px 6px;margin-right:6px;color:var(--muted)}
  .v5st{display:flex;justify-content:space-between;margin-top:8px;font-size:.82em;text-align:center}.v5st span{flex:1}.v5st i{display:block;width:12px;height:12px;border-radius:50%;margin:0 auto 4px;border:2px solid var(--line)}
  .v5st .dn i{background:var(--ok);border-color:var(--ok)}.v5st .cu i{border-color:var(--brand);border-width:3px}.v5st .cu{font-weight:700}</style>`;

  // ---------- 實景前後對比（AR 畫面示意，不是施工圖） ----------
  function scene(sp, o, pct) {
    const st = o && o.floor ? (ST.style[o.id] || FLOORS[o.floor].s[0][0]) : null;
    const col = st ? FLOORS[o.floor].s.find(x => x[0] === st)[1] : null;
    const floorPoly = sp === 'hall' ? '305,688 490,688 660,1248 95,1248' : '318,618 478,618 478,684 318,684';
    const lit = sp === 'hall' && o && /夜燈/.test(o.n);
    const after = `${col ? `<polygon points="${floorPoly}" fill="${col}" fill-opacity=".72"/>` : ''}
      ${o && o.ramp ? '<polygon points="300,684 495,684 520,712 280,712" fill="#8F7A62"/><rect x="300" y="676" width="195" height="8" fill="#5E8F4A" opacity=".9"/>' : ''}
      ${lit ? [[150, 1150], [600, 1150], [330, 760], [470, 760]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="70" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="9" fill="#FFF3C4"/>`).join('') : ''}`;
    return `<div style="position:relative;aspect-ratio:780/600;overflow:hidden;background:#222">
      <svg viewBox="0 ${sp === 'hall' ? 620 : 300} 780 600" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0">
        <defs><radialGradient id="glow"><stop offset="0" stop-color="#FFE7A0" stop-opacity=".85"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>
        <clipPath id="v5r"><rect x="${780 * pct / 100}" y="0" width="780" height="1248"/></clipPath></defs>
        <image href="ar/ar_plain.jpg" x="0" y="0" width="780" height="1248"/>
        <g clip-path="url(#v5r)">${lit ? '<rect width="780" height="1248" fill="#0B0E1A" opacity=".45"/>' : ''}${after}</g>
        <line x1="${780 * pct / 100}" y1="0" x2="${780 * pct / 100}" y2="1248" stroke="#fff" stroke-width="5"/>
      </svg>
      <span class="tag" style="position:absolute;left:8px;bottom:8px;background:rgba(0,0,0,.55);color:#fff">現在</span>
      <span class="tag" style="position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.55);color:#fff">選擇後${st ? '・' + e(st) : ''}</span></div>
      <input type="range" min="0" max="100" value="${pct}" data-v5cmp aria-label="左右滑動比較改善前後" style="width:100%;margin:0;accent-color:var(--brand)">`;
  }

  function optRow(sp, o) {
    const on = o.door ? !!(ST.door.on && ST.door.id === o.id) : (ST.sel[sp] ? ST.sel[sp] === o.id : SP[sp].combo.fast === o.id), L = LC[o.r];
    const fl = o.floor && on ? `<div style="margin-top:8px"><div class="muted" style="font-size:.85em">選擇款式（${FLOORS[o.floor].n}）</div><div style="display:flex;gap:12px;margin-top:6px">${FLOORS[o.floor].s.map(([n, c]) => {
      const cs = (ST.style[o.id] || FLOORS[o.floor].s[0][0]) === n;
      return `<button data-v5style="${e(o.id)}|${e(n)}" aria-pressed="${cs}" style="display:flex;flex-direction:column;align-items:center;gap:3px;font-size:.82em"><span style="width:38px;height:38px;border-radius:50%;background:${c};border:${cs ? '3px solid var(--brand)' : '1px solid var(--line)'}"></span>${cs ? '<b>' + e(n) + '</b>' : e(n)}</button>`; }).join('')}</div><div class="muted" style="font-size:.8em;margin-top:4px">換款式只改畫面與價格說明，燈號不變。</div></div>` : '';
    const line = o.p === '—' ? '不施工、不收費' : `${e(o.p)}・${e(o.d)}・${e(o.by)}`;
    return `<div class="card v5o ${on ? 'on' : ''}" role="radio" tabindex="0" aria-checked="${on}" data-v5opt="${e(sp)}|${e(o.id)}">
      <div class="row" style="align-items:flex-start"><span><span class="rd"></span><b>${e(o.n)}</b>${o.rec ? '<span class="v5rec">推薦</span>' : ''}</span><span style="color:${L[1]};font-size:.9em;white-space:nowrap">● ${L[0]}</span></div>
      <div class="muted" style="font-size:.86em;margin:2px 0 0 26px">${line}${o.sub ? '｜符合資格者可申請補助' : ''}</div>
      ${o.note ? `<div class="muted" style="font-size:.82em;margin:2px 0 0 26px">${e(o.note)}</div>` : ''}${fl}</div>`;
  }

  // 安裝方式：AI 依門框材質推薦，由家人選定（師傅照著做）
  const MOUNT = { tape: { n: '背膠固定，不鑽孔', d: '門框為鋁框，AI 推薦；可完整撕除、不留孔', rec: 1 }, drill: { n: '鑽孔固定', d: '較牢固，但會在門框留下孔洞' } };
  const mountCard = () => `<div class="card"><b>安裝方式</b><span class="muted" style="font-size:.82em">　AI 依門框材質推薦，你來決定</span>
    ${Object.keys(MOUNT).map(k => { const m = MOUNT[k], on = ST.mount === k; return `<div class="v5o ${on ? 'on' : ''}" role="radio" tabindex="0" aria-checked="${on}" data-v5mount="${k}" style="width:100%;margin:8px 0 0;border:1px solid var(--line);border-radius:10px;padding:8px 10px${on ? ';border:2px solid var(--brand)' : ''}"><span class="rd"></span><b>${e(m.n)}</b>${m.rec ? '<span class="v5rec">AI 推薦</span>' : ''}<div class="muted" style="font-size:.84em;margin:2px 0 0 26px">${e(m.d)}</div></div>`; }).join('')}</div>`;

  // ---------- 1 看結果 ----------
  J.V.optA = function () {
    const L = lights(), red = L.filter(x => x[1] === 'r').length, yel = L.filter(x => x[1] === 'y').length, grn = L.length - red - yel;
    const need = Object.keys(SP), done = need.filter(k => ST.ok[k]);
    const K = window.JJJS54, ST_ = k => K.STAT[SP[k].l];
    return `${CSS}${J.hdr('居家安全檢核')}<div class="scroll" style="padding-top:10px">
      ${J.cmpPlan ? J.cmpPlan('v5a', { L, pins: J.DPINS({ night: 1 }, 2), path: true, title: '居家安全地圖', cap: K.CAP }) : ''}
      ${K.head('林媽媽家｜居家安全檢核', `${red + yel} 個地方建議處理`, `揪揪依評估答案整理：需處理 ${red}、建議處理 ${yel}、良好 ${grn}`)}
      ${K.acc([['zones', '各區狀況', '', `${need.map(k => { const s = SP[k], o = ST.ok[k] ? cur(k) : null; return `<button class="v5sp" data-v5go="${k}"><span style="flex:1"><b>${s.n}</b><div class="muted" style="font-size:.86em">${o ? '已選：' + e(o.n) + '｜改善後：' + LC[o.r][0] : e(s.why) + (s.more ? '、' + e(s.more) : '')}</div></span><span class="muted">${ST_(k)} ›</span></button>`; }).join('')}
        <div class="v5sp" style="cursor:default"><span style="flex:1"><b>其他 ${grn} 個空間</b><div class="muted" style="font-size:.86em">沒有明顯風險</div></span><span class="muted">良好</span></div>`, 1], ['flow', '服務流程', '', K.flow()], ['faq', '常見問題', '', K.faq()]])}
      <div class="muted" style="font-size:.8em;padding:12px 16px 0">燈號依《建築物無障礙設施設計規範》判斷，只協助排序、不取代專業評估。</div>
      <div class="v5bar"><div class="r"><span class="muted">${done.length ? '已選 ' + done.length + '／' + need.length + ' 個空間' : '尚未選擇改善方式'}</span></div>
        <button class="btn" data-v5toC ${done.length ? '' : 'style="opacity:.45"'}>${done.length === need.length ? '交給門市店員' : '選好後請門市店員報價'}</button></div></div>`;
  };

  // ---------- 2 選方式：一次只看一個空間 ----------
  J.V.opt = function () {
    const sp = ST.sp, S0 = SP[sp], o = cur(sp);
    const main = S0.opts.filter(x => !x.more), more = S0.opts.filter(x => x.more);
    const pins = J.DPINS({ night: 1 }, sp === 'bath' && o.ramp ? 0 : 2);
    const K = window.JJJS54;
    return `${CSS}${J.hdr(S0.n)}<div class="scroll" style="padding-top:0">
      <div class="card" style="padding:0;overflow:hidden;margin-top:10px"><div style="display:flex;justify-content:center;padding:8px"><span class="seg" style="width:200px"><button data-v5view="ar" aria-pressed="${ST.view === 'ar'}">實景</button><button data-v5view="3d" aria-pressed="${ST.view === '3d'}">3D 居家模型</button></span></div>
        ${ST.view === 'ar' ? scene(sp, o, ST.pct) : ''}</div>
      ${ST.view === '3d' && J.cmpPlan ? J.cmpPlan('v5b', { L: lights(), pins, path: true, title: '3D 居家模型：夜燈亮起的範圍', cap: K.CAP }) : '<div class="s54cap">' + K.CAP + '</div>'}
      ${K.head('林媽媽家｜' + e(S0.n), e(S0.why) + '，' + K.STAT[S0.l], e(S0.risk))}<div data-s54exp="1"></div>
      <div class="pad" style="padding-top:0;padding-bottom:0"><span class="seg">${[['fast', '最快轉綠'], ['cheap', '最省錢'], ['nodrill', '不鑽孔']].map(([k, n]) => `<button data-v5combo="${k}" aria-pressed="${ST.combo === k}">${n}</button>`).join('')}</span></div>
      ${main.map(x => optRow(sp, x)).join('')}
      ${ST.more ? more.map(x => optRow(sp, x)).join('') : `<div class="pad" style="padding-top:0;text-align:center"><button class="muted" data-v5more style="text-decoration:underline">更多選擇：免費調整${sp === 'bath' ? '、浴室門' : ''}、不處理</button></div>`}
      ${sp === 'hall' && /全國|簡易/.test(o.t) ? mountCard() : ''}
      ${J.openBB ? `<div class="pad" style="padding-top:0"><button class="btn ghost" data-v5bb style="width:100%">到擺擺看調整位置</button><div class="muted" style="font-size:.8em;margin-top:4px;text-align:center">把建議商品放進${e(S0.n)}，拖到想要的位置、看裝好的樣子</div></div>` : ''}
      ${K.acc([['o_inc', '這個方式包含', '', `<div class="g">${e(o.t)}</div>${e(o.n)}<div class="rw"><span>${e(o.d)}｜${e(o.by)}</span><span>${o.lv ? PR[o.lv] : '免費'}</span></div>`], ['o_exc', '不包含與加價條件', '', '泥作、木作、油漆、隔間與電路重拉不包含。需改電線或打孔 +300 起，先報價經你同意才施工。'], ['o_flow', '服務流程', '', K.flow()], ['o_faq', '常見問題', '', K.faq()]])}
      <div class="muted" style="font-size:.8em;padding:12px 16px 0">改造工程需到府估價；方案價格以門市店員報價為準。</div>
      <div class="v5bar"><div class="r"><span>${e(S0.n)}｜改善後：${LC[o.r][0]}</span><b>${o.lv ? PR[o.lv] : '免費'}</b></div>
        <button class="btn" data-v5ok>確定這個方式</button></div></div>`;
  };

  // ---------- 3 交給店員：一張報價、看得到進度 ----------
  // ---------- 12/06 預估清單：檢核選的方案＋擺擺看放的商品合成一張（固定價／需到府丈量分開） ----------
  let BBP = null, BBQ = false, MORE_FINE = false;
  const bbPins = () => {
    const b = J.BB && J.BB.state && J.BB.state();
    if (b && b.home === 'parents' && Array.isArray(b.pins)) return b.pins.map(p => ({ sku: p.k, x: p.x, z: p.z }));
    if (BBP) return BBP;
    if (!BBQ && J.api) { BBQ = true; J.api('/home/layout/parents').then(r => { BBP = (r.pins || []).map(p => ({ sku: p.sku, x: +p.x, z: +p.z })); J.render(); }).catch(() => { BBP = []; }); }
    return [];
  };
  const SHOPN = sku => (window.JJJSHOP && window.JJJSHOP.BY[sku]) || null;
  const ROOMA = () => (J.BB && J.BB.T && J.BB.T.A.rooms) || { 臥室: [0, 0, 4, 3.5], 走道: [0, 3.5, 9, 4.6], 浴室: [4, 0, 6.2, 3.5] };
  const roomOfPin = p => { const R = ROOMA(); return Object.keys(R).find(n => { const r = R[n]; return p.x >= r[0] && p.x <= r[2] && p.z >= r[1] && p.z <= r[3]; }) || '其他'; };
  // 檢核方案對應到的固定價商品；對不到的（斜坡墊、施工、工程）列在需到府丈量
  const OPTSKU = { h_inst: [['light', '走道']], h_part: [['light', '走道']], b_inst: [['mat', '浴室']] };
  const OPTEST = { h_part: [['止滑卡扣地板', '走道']], b_inst: [['斜坡墊', '浴室']], b_part: [['木作斜坡＋地面止滑', '浴室']], b_eng: [['打除門檻、換止滑磚', '浴室']] };
  function estList() {
    const fixed = {}, est = [];
    const addF = (sku, room, src, q = 1) => { const k = sku + '|' + room; const f = fixed[k] || (fixed[k] = { sku, room, q: 0, src: new Set() }); f.q += q; f.src.add(src); };
    bbPins().forEach(p => addF(p.sku, roomOfPin(p), '擺擺看'));
    Object.keys(SP).forEach(k => {
      const o = cur(k);
      (OPTSKU[o.id] || []).forEach(([sku, room]) => { const key = sku + '|' + room; if (fixed[key]) fixed[key].src.add('檢核'); else addF(sku, room, '檢核'); });
      (OPTEST[o.id] || []).forEach(([n, room]) => est.push({ n, room, p: o.lv >= 2 ? PR[o.lv] : '門市確認', by: o.by }));
    });
    if (ST.door.on) { const o = optOf('bath', ST.door.id || 'b_door2'); est.push({ n: o.n, room: '浴室', p: PR[o.lv], by: o.by }); }
    const F = Object.values(fixed).filter(f => SHOPN(f.sku)).map(f => ({ ...f, src: [...f.src], n: SHOPN(f.sku).n, price: SHOPN(f.sku).price }));
    return { F, est, sum: F.reduce((a, f) => a + f.price * f.q, 0) };
  }
  const nf = n => Number(n).toLocaleString('en-US');
  const SRC = { 擺擺看: '#2F6FB0', 檢核: '#6B6661' };
  // 12/06 第 2 版（甲＋甲）：購物車式。固定價寫「售價」，需丈量寫區間與計價依據；總額放最上面
  // 需到府丈量項目的價格區間 [下限, 上限]（元）。12/06 使用者「數字照建議」（依市售行情與施工報價整理，正式價以門市店員報價為準）；null 顯示「$○○○～$○○○｜區間待提供」
  // 斜坡墊：momo 2～7 公分斜坡墊 $158～$238；止滑卡扣地板：SPC 卡扣連工帶料每坪 $2,500～$5,000 × 走道約 3 坪；
  // 木作斜坡＋地面止滑、打除門檻換止滑磚：無直接報價，依臺北市居家無障礙補助表與 PRO360 浴室防水、磁磚拆除行情推估
  const RANGE = { 斜坡墊: [200, 600], '止滑卡扣地板': [7500, 15000], '木作斜坡＋地面止滑': [3000, 10000], '打除門檻、換止滑磚': [15000, 40000] };
  const RNG = '$○○○～$○○○';
  const rngOf = n => RANGE[n] ? `$${nf(RANGE[n][0])}～$${nf(RANGE[n][1])}` : RNG;
  const maxOf = L => L.est.every(x => RANGE[x.n]) ? '$' + nf(L.sum + L.est.reduce((a, x) => a + RANGE[x.n][1], 0)) : RNG;
  const pimgOf = sku => { const p = SHOPN(sku); return (p && p.img) || 'home/s15/cut_' + sku + '.png'; };
  const WHY = { 斜坡墊: '依門檻高度計價', '止滑卡扣地板': '依走道坪數計價', '木作斜坡＋地面止滑': '依門檻高度與坪數計價', '打除門檻、換止滑磚': '依浴室坪數計價' };
  function estCard(L, tail, listOnly) {
    const nBB = bbPins().length;
    const top = `<div class="card v5top"><div class="v5tl">預估合計</div><div class="v5tb">$${nf(L.sum)}${L.est.length ? '<small> 起</small>' : ''}</div>
      ${L.est.length ? `<div class="v5tm">最多約 ${maxOf(L)}${maxOf(L) === RNG ? '<span>（區間待提供）</span>' : ''}</div>` : ''}
      <div class="v5tc">可以直接買 ${L.F.length} 項｜到府丈量後報價 ${L.est.length} 項</div>
      ${tail || ''}${nBB ? `<div class="v5tf">從擺擺看帶入 ${nBB} 件</div>` : ''}</div>`;
    const row = (img, n, sub, right, rsub) => `<div class="v5ri">${img}<div class="v5rt"><b>${n}</b><small>${sub}</small></div><div class="v5rp"><b>${right}</b>${rsub ? `<small>${rsub}</small>` : ''}</div></div>`;
    const list = `<div class="card v5est">${nBB ? `<div class="v5tf" style="margin:0 0 6px">從擺擺看帶入 ${nBB} 件</div>` : ''}<div class="v5eh">可以直接買</div>
      ${L.F.map(f => row(`<img src="${pimgOf(f.sku)}" alt="">`, e(f.n.replace(/（.*$/, '')), `裝在${e(f.room)}${f.q > 1 ? `｜${f.q} 個` : ''}`, '$' + nf(f.price * f.q), f.q > 1 ? `單價 $${nf(f.price)}` : '')).join('') || '<div class="muted" style="font-size:15px;padding:10px 0">還沒有可以直接買的商品</div>'}
      <div class="v5ri v5rs"><span>售價合計</span><b>$${nf(L.sum)}</b></div>
      ${L.est.length ? `<div class="v5eh" style="margin-top:18px">到府丈量後報價</div>${L.est.map(x => row(`<span class="v5ph">丈量</span>`, e(x.n), `裝在${e(x.room)}｜${WHY[x.n] || '依現場尺寸計價'}`, rngOf(x.n), RANGE[x.n] ? '' : '區間待提供')).join('')}
      <div class="v5nt">門市店員到府丈量後，給你正式報價單；長輩本人同意才成交。</div>` : ''}
      <button class="v5lk" data-v5bbedit>到擺擺看調整位置 ›</button></div>`;
    return listOnly ? list : top + list;
  }
  // 給長輩看的確認卡：大字、只列裝什麼、裝在哪、多少錢（R1 長輩本人同意才成交）
  J.V.v5elder = function () {
    const L = estList(), who = (J.homeInfo ? J.homeInfo('parents').owner : '林媽媽') || '林媽媽';
    return `${CSS}${J.hdr('給' + e(who) + '看的確認卡')}<div class="scroll v5ec" style="padding-top:12px">
      <div class="card"><div style="font-size:22px;font-weight:900;line-height:1.5">${e(who)}，家人幫你挑了這些<br>讓半夜去浴室比較安全</div>
      ${L.F.map(f => `<div class="v5ei"><b>${e(f.n.replace(/（.*$/, ''))}${f.q > 1 ? ` ${f.q} 個` : ''}</b><span>裝在${e(f.room)}</span><em>$${nf(f.price * f.q)}</em></div>`).join('')}
      ${L.est.map(x => `<div class="v5ei"><b>${e(x.n)}</b><span>${e(x.room)}，師傅量過才知道，約 ${rngOf(x.n)}</span><em style="font-size:17px">量過再報價</em></div>`).join('')}
      <div class="v5ei v5et"><b>售價合計</b><span></span><em>$${nf(L.sum)}</em></div>
      <div style="font-size:18px;line-height:1.7;margin-top:12px;background:#FFF5F7;border-radius:12px;padding:12px 14px">同意的話，到全國電子門市跟門市店員說「我同意」就好。不同意也沒關係，可以只裝其中幾樣。</div></div>
      <div style="padding:0 20px 16px"><button class="btn" data-v5eline style="width:100%;min-height:52px;font-size:17px;background:#06C755">用 LINE 傳給${e(who)}</button></div></div>`;
  };
  if (J.NO_NAV && !J.NO_NAV.includes('v5elder')) J.NO_NAV.push('v5elder');

  J.V.optC = function () {
    const picks = Object.keys(SP).map(k => [k, cur(k)]);
    const extra = (ST.door.on ? [['bath', optOf('bath', ST.door.id || 'b_door2')]] : []);
    const all = picks.concat(extra), lv = Math.max(...all.map(([, o]) => o.lv)), est = all.some(([, o]) => o.est);
    const allGreen = picks.every(([, o]) => o.r === 'g');
    const sel = J.S.hh && J.S.hh.plan ? J.S.hh.plan.sel : { night: 1 }, L = estList();
    const K = window.JJJS54, mx = maxOf(L);
    return `${CSS}${J.hdr('改善方案')}<div class="scroll" style="padding-top:10px">
      ${J.cmpPlan ? J.cmpPlan('v5c', { L: lights(), pins: J.DPINS(sel && sel.night ? sel : { night: 1 }, picks.find(([k]) => k === 'bath')[1].ramp ? 0 : 2), path: true, title: '全屋改善前後（示意）', cap: K.CAP }) : ''}
      ${K.head('林媽媽家｜六個空間', `六個空間預估${allGreen ? '全部改善到良好' : '仍有待處理'}`, `可以直接買 ${L.F.length} 項${L.est.length ? `，到府丈量後報價 ${L.est.length} 項` : ''}。`)}
      ${K.spec()}
      ${K.acc([['c_inc', '包含項目', `可直接買 ${L.F.length} 項${L.est.length ? `、丈量後報價 ${L.est.length} 項` : ''}`, estCard(L, `<div class="v5tg"><span>安裝方式：${e(MOUNT[ST.mount].n)}</span></div>`, true)], ['c_exc', '不包含與加價條件', '需改電線或打孔 +300 起', '泥作、木作、油漆、隔間與電路重拉不包含。需改電線或打孔 +300 起，先報價經你同意才施工。'], ['c_flow', '服務流程', '', K.flow()], ['c_faq', '常見問題', '', K.faq()], ['c_after', '售後合計', '延保、回收、健檢', '設備保固 5 年、施工 1 年；舊機回收廢四機一對一免費；延長保固與年度健檢可加購。']])}
      <div class="card" style="padding:4px 14px"><button class="v5lk" data-v5fine style="text-align:left">計價與保固說明 ${MORE_FINE ? '︿' : '›'}</button>${MORE_FINE ? `<div style="padding-bottom:10px"><div class="muted" style="font-size:14px;margin-top:4px">需要動工的項目由施工師傅先完成，安裝師傅再安裝設備；完工後依實際條件重新判定燈號。</div>
        <div class="muted" style="font-size:14px;margin-top:4px">計價方式：組合包一次付清（不收月費）；地板、門檻等工程依 AR 量出的尺寸計價（地板按坪、燈條按公尺），由施工師傅報價、門市店員整合。</div></div>` : ''}</div>
      <div class="card"><b>進度</b>${J.JT([['dn', '', '選方式', '各空間的改善方式已選好'], ['cu', '現在', HN ? '估價｜進行中' : '估價｜下一步', '門市店員整合成一張報價'], ['td', '', '長輩確認', '長輩本人同意才成交'], ['td', '', '施工', '施工師傅先、安裝師傅後'], ['td', '', '驗收', '長輩逐區說「沒問題」']])}
        <button class="btn ghost" data-v5elder style="width:100%;min-height:48px;margin-top:10px;font-size:16px">給長輩看的確認卡</button>
        <div class="muted" style="font-size:.82em;margin-top:6px">長輩本人同意才成交；先施工、再安裝設備。師傅施工附書面保固；符合資格者可申請長照居家無障礙改善補助，門市店員協助轉介 1966，不保證核准。</div></div>
      <div class="muted" style="font-size:.8em;padding:0 16px">燈號只協助排序、不取代專業評估；對比為示意、不是施工圖。</div>
      <div class="v5bar"><div class="r"><span>預估合計${L.est.length ? `<small style="display:block;font-size:12.5px;color:#77716D">最多約 ${mx}</small>` : ''}</span><b style="font-size:20px">$${nf(L.sum)}${L.est.length ? '<small style="font-size:14px"> 起</small>' : ''}</b></div>
        <button class="btn" data-v5handoff>請門市店員確認並報價</button></div></div>`;
  };
  if (J.TIP) { J.TIP.optA = '先看哪裡要處理：點走道或浴室，一次只看一個空間。'; J.TIP.opt = '拖曳前後對比，選一種改善方式，按「確定這個方式」。'; J.TIP.optC = '確認清單與進度，交給門市店員整合成一張報價。'; }

  // ---------- 安裝進度頁：四端分工的服務進度 ----------
  const ip0 = J.V.ip;
  if (ip0) J.V.ip = function () {
    const html = ip0();
    return html;
  };

  // ---------- 互動 ----------
  const keepScroll = fn => { const sc = document.querySelector('.scroll'), y = sc ? sc.scrollTop : 0; fn(); const s2 = document.querySelector('.scroll'); if (s2) s2.scrollTop = y; };
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-v5go],[data-v5opt],[data-v5style],[data-v5combo],[data-v5more],[data-v5view],[data-v5ok],[data-v5toC],[data-v5handoff],[data-v5mount],[data-v5bb],[data-v5fine],[data-v5elder],[data-v5eline],[data-v5bbedit]'); if (!t) return;
    if (t.dataset.v5mount) { ST.mount = t.dataset.v5mount; save(); keepScroll(J.render); return; }
    if (t.dataset.v5go) { ST.sp = t.dataset.v5go; ST.more = false; ST.pct = 50; save(); go('opt'); return; }
    if (t.dataset.v5style) { const [id, n] = t.dataset.v5style.split('|'); ST.style[id] = n; ev.stopPropagation(); save(); keepScroll(J.render); return; }
    if (t.dataset.v5opt) { const [sp, id] = t.dataset.v5opt.split('|'); const o = optOf(sp, id); if (o.door) { ST.door = ST.door.on && ST.door.id === id ? { on: false } : { on: true, id }; } else ST.sel[sp] = id; save(); keepScroll(J.render); return; }
    if (t.dataset.v5combo) { ST.combo = t.dataset.v5combo; ST.sel[ST.sp] = SP[ST.sp].combo[ST.combo]; save(); keepScroll(J.render); return; }
    if (t.hasAttribute('data-v5fine')) { MORE_FINE = !MORE_FINE; keepScroll(J.render); return; }
    if (t.hasAttribute('data-v5elder')) { J.S.stack.push('v5elder'); J.render(); return; }
    if (t.hasAttribute('data-v5eline')) { J.toast('示範：正式版用 LINE 把確認卡傳給長輩'); return; }
    if (t.hasAttribute('data-v5bbedit')) { if (J.S) J.S.home = 'parents'; J.openBB(); return; }
    if (t.hasAttribute('data-v5bb')) { if (J.S) J.S.home = 'parents'; J.openBB({ room: SP[ST.sp].n }); return; }
    if (t.hasAttribute('data-v5more')) { ST.more = true; save(); keepScroll(J.render); return; }
    if (t.dataset.v5view) { ST.view = t.dataset.v5view; save(); keepScroll(J.render); return; }
    if (t.hasAttribute('data-v5ok')) { ST.sel[ST.sp] = cur(ST.sp).id; ST.ok[ST.sp] = true; save(); const next = Object.keys(SP).find(k => !ST.ok[k]); if (next) { ST.sp = next; ST.more = false; save(); go('opt'); J.toast('已選好，接著看' + SP[next].n); } else go('optA'); return; }
    if (t.hasAttribute('data-v5toC')) { if (!Object.keys(ST.ok).length) { J.toast('先點走道或浴室，選一種改善方式'); return; } go('optC'); return; }
    if (t.hasAttribute('data-v5handoff')) {
      const L = estList(), items0 = L.F.map(f => ({ space: f.room, type: '售價', name: f.n + (f.q > 1 ? ` × ${f.q}` : ''), price: '$' + nf(f.price * f.q), days: f.sku === 'rail' ? '師傅安裝' : '當天', by: f.src.join('＋'), est: false, from: 'r', to: 'g', style: null })).concat(L.est.map(x => ({ space: x.room, type: '到府丈量後報價', name: x.n, price: rngOf(x.n), days: '—', by: x.by, est: true, from: 'y', to: 'g', style: null })));
      const items = items0.length ? items0 : Object.keys(SP).map(k => { const o = cur(k); return { space: SP[k].n, type: o.t, name: o.n, price: o.p, days: o.d, by: o.by, est: !!o.est, from: SP[k].l, to: o.r, style: o.floor ? (ST.style[o.id] || FLOORS[o.floor].s[0][0]) : null }; });
      if (ST.door.on) { const o = optOf('bath', ST.door.id); items.push({ space: '浴室門', type: o.t, name: o.n, price: o.p, days: o.d, by: o.by, est: !!o.est, from: 'y', to: o.r, style: null }); }
      const d = new Date(), pad = n => String(n).padStart(2, '0');
      items.push({ space: '安裝方式', type: '全國電子安裝', name: MOUNT[ST.mount].n, price: '—', days: '—', by: '家人選定', est: false, from: 'g', to: 'g', style: null });
      API('/home/handoff', { method: 'POST', body: { at: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`, items } }).then(() => { HN++; }).catch(() => {});
      J.toast('已交給門市店員王小明，報價完成後通知你');
      const st = J.S.stack, i = st.indexOf('optA'); if (i >= 0) { J.S.stack = st.slice(0, i); J.render(); }
    }
  }, true);
  document.addEventListener('input', ev => { if (ev.target.matches && ev.target.matches('[data-v5cmp]')) { ST.pct = +ev.target.value; const c = ev.target.parentElement; const x = 780 * ST.pct / 100; const r = c.querySelector('clipPath rect'), l = c.querySelector('svg line'); if (r) r.setAttribute('x', x); if (l) { l.setAttribute('x1', x); l.setAttribute('x2', x); } save(); } });
})();
