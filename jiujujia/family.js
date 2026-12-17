// 揪居家｜工作包 4：擴展期家庭（全部服務 F35、全部訂單 F36、加購與訂閱 F37、家電詳情 F15D、長輩同意 F31）
// 價目來自 /api/catalog；訂單、同意紀錄、設備接入、短影音都存資料庫。載入順序：stage2.js 之後。
(function () {
  const J = window.JJJ; if (!J) return;
  const { V, S, api, esc, stepper, fmt, toast, render, go } = J;
  const hdr = J.hdr;
  const PH = ['試點期', '擴展期', '延伸期'];
  const ph = () => window.JJJPHASE ? window.JJJPHASE() : 2;
  const L2 = () => (window.JJJS2 && window.JJJS2.L) || { s: {} };
  ['co', 'x31e'].forEach(v => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  async function cat() { if (!S.cat) S.cat = await api('/catalog'); return S.cat; }
  const C = id => (S.cat ? S.cat.items.find(x => x.id === id) : null);
  const money = (m, o) => [m ? `每月 ${fmt(m)}` : '', o ? `一次 ${fmt(o)}` : ''].filter(Boolean).join('＋') || '免費';
  const badge = n => ph() >= n ? '' : `<span class="tag" style="margin-left:6px">${PH[n]}開放</span>`;
  const page = (t, body) => `${hdr(t)}<div class="scroll" style="padding-top:12px">${body}</div>`;
  const reload = (k, fn) => { fn().then(() => render()).catch(e => toast(e.message)); };

  // ---------- F35 全部服務 ----------
  V.x0 = () => {
    // 12/07 S26：方案三種看法（卡片、清單、平面圖）；五個場域方案用乾淨照片、不蓋遮罩；其餘服務照舊依階段蓋遮罩（xp.js）
    const IMG = { x30: 'home/svc/speaker.jpg', x31: 'home/svc/cam.jpg', hf: 'home/svc/appl.jpg', x28: 'home/svc/rent.jpg', x32: 'home/svc/recipe.jpg', x33: 'home/svc/plan.jpg', x34: 'home/svc/pet.jpg', u3: 'home/svc/amb.jpg' };
    const card = (g, t, d, n, img) => { const k = (g.match(/data-go="(\w+)"/) || [])[1] || (/data-hc/.test(g) ? 'hf' : ''), im = img || IMG[k];
      return `<button class="svc svp" ${g}>${im ? `<span class="im" style="background-image:url(${im})"></span>` : '<span class="im" style="background:#F4F2F0"></span>'}<span class="tx"><b>${t}${badge(n)}</b><span class="muted">${d}</span></span></button>`; };
    const old = oldest(), P = window.JJJPLAN ? JJJPLAN.list : [], vw = svView();
    const PI = { night: 'home/plans/63_揪夜安_情境_無字_v1.jpg', food: 'home/plans/63_揪食光_情境_無字_v1.jpg', tv: 'home/plans/63_揪團聚_情境_無字_v1.jpg', wash: 'home/plans/63_揪清爽_情境_無字_v1.jpg', all: 'home/plans/63_揪全家_情境_無字_v1.jpg' };
    const go2 = p => `data-svgo="${p.k === 'night' ? 'pl' : 'x26'}|${p.k}"`;
    const stag = p => p.k === 'night' ? '<span class="tag ok">試點開放</span>' : '<span class="tag svgy">陸續開放</span>';
    const seg = `<span class="seg svseg" role="group" aria-label="檢視方式">${[['card', '卡片'], ['list', '清單'], ['map', '平面圖']].map(([k, n]) => `<button type="button" data-svview="${k}" aria-pressed="${vw === k}">${n}</button>`).join('')}</span>`;
    let plans;
    if (vw === 'list') plans = `<div class="svlist">${P.map(p => `<button class="svrow" ${go2(p)}><span class="th" style="background-image:url(${PI[p.k]})"></span><span class="tx"><b>${p.n}</b><span class="muted">${p.need ? p.s.split('｜')[0] : p.s}</span>${p.need || p.price === '—' ? '' : `<span class="pr">${p.price}</span>`}</span>${stag(p)}</button>`).join('')}</div>`;
    else if (vw === 'map') plans = window.JJJSVMAP ? window.JJJSVMAP.html() : '';
    else plans = `<div class="svcg">${P.map(p => `<button class="svc svp plc" ${go2(p)}><span class="im" style="background-image:url(${PI[p.k]})"></span><span class="tx"><b>${p.n}</b><span class="muted">${p.k === 'all' ? '四個場域一起' : p.s}</span>${stag(p)}</span></button>`).join('')}</div>`;
    return page('全部服務', `
      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span><b>不知道從哪裡改？</b><span class="muted" style="display:block;font-size:.85em;margin-top:2px">回答 3 題，推薦 2～3 個方案</span></span>
        <button type="button" class="btn" data-go="svq" style="width:auto;flex:none;margin:0;min-height:44px;padding:0 20px">幫我挑</button></div>
      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span><b>目前營運階段：${PH[ph()]}</b><span class="muted" style="display:block;font-size:.85em;margin-top:2px">還沒開放的服務也能先看內容，可登記開放時優先通知</span></span>
        <button type="button" class="jsw" role="switch" aria-checked="${ph() === 2}" aria-label="評審預覽：全部開放" data-xprev="1"><span></span></button></div>
      <div class="muted" style="margin:-4px 16px 8px;font-size:.82em;text-align:right">評審預覽${ph() === 2 ? '已開啟：全部功能可操作' : '：打開後全部功能可操作'}</div>
      <div class="sec" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span>長輩家的安全</span>${seg}</div>${plans}
      <div class="sec">加值功能</div><div class="svcg">
        ${card('data-go="x30"', '長輩關懷 2.0', '家裡現有的家電也能接入', 1)}
        ${card('data-go="x31"', '進階影像版', '長輩本人同意才裝', 1)}</div>
      <div class="sec">家電</div><div class="svcg">
        ${card(old ? `data-hc="${old.id}"` : 'data-go="hf"', '換新建議', old ? `${esc(old.name)}已用 ${old.years} 年` : '先保養延壽，效能不足才換新', 1)}
        ${card('data-go="x28"', '以租代買', '免押金，含安裝、清洗與保固', 1)}
        ${card('data-go="x32"', '節氣食譜與共煮', '合作主廚、門市活動', 1)}</div>
      <div class="sec">寵物</div><div class="svcg">
        ${card('data-go="x34"', '寵物模式', '出門模式、室溫提醒', 2)}</div>
      <div class="sec">新婚與新家</div><div class="svcg">
        ${card('data-go="x33"', '新家與老宅翻修', 'AR 配置全屋家電', 2)}
        ${card('data-go="x34"', '育兒模式', '嬰兒房溫濕度', 2)}
        ${card('data-go="u3"', '校園大使短影音', '孫輩把居家觀察拍成 60 秒', 0)}</div>
      <div class="glist" style="margin-top:14px"><button class="gi" data-go="ords"><span><b>全部訂單</b><span class="muted" style="display:block;font-size:.88em">加購、訂閱、以租代買、活動報名</span></span><span class="chev">›</span></button></div>
      <p class="pad muted" style="font-size:.85em">揪夥伴商用版（日照據點、住宿機構、租屋代管、民宿、小店）另有專用版本。</p>`);
  };
  function svView() { if (!S.svView) { let v = ''; try { v = localStorage.getItem('jjj_svview') || ''; } catch (e) { } S.svView = ['card', 'list', 'map'].includes(v) ? v : 'card'; } return S.svView; }
  const EN = () => esc((S.ctx && S.ctx.elder) || (S.hh && S.hh.household && S.hh.household.elder_name) || '長輩');

  // ---------- S26 幫我挑（svq 三題）與推薦方案（svr） ----------
  const SC = () => window.JJJSC || [];
  const ROOMQ = [['臥室到浴室', 'night'], ['廚房', 'food'], ['客廳', 'tv'], ['洗衣陽台', 'wash'], ['不確定', '']];
  const PFX = { 揪夜安: 'night', 揪食光: 'food', 揪團聚: 'tv', 揪清爽: 'wash', 揪全家: 'all' };
  const WHO = ['長輩獨居', '兩老同住', '有寵物', '新婚或剛搬家'];
  const pk = c => PFX[c.k.split('｜')[0]];
  function worries() { const seen = {}, out = []; SC().forEach((c, i) => { if (!seen[c.t]) { seen[c.t] = 1; out.push([i, c.t]); } }); return out; }
  const MOB = ['可以自己走', '會扶牆或家具', '要用拐杖', '需要人攙扶'];
  const Q0 = () => S.svq || (S.svq = { step: 0, who: [], worry: [], room: [], mob: [], manual: false });
  const hasAssess = () => !!(S.hh && S.hh.assessment);
  function rank(q, fromAssess) {
    const sc = { night: 1, food: 0, tv: 0, wash: 0, all: 0 }, why = {};
    if (fromAssess) SC().forEach(c => { if (c.lt === 'r' && pk(c) && pk(c) !== 'night') { sc[pk(c)] += 2; (why[pk(c)] = why[pk(c)] || []).push(c.risk); } });
    else {
      q.worry.forEach(i => { const c = SC()[i]; if (c && pk(c)) { sc[pk(c)] += 2; (why[pk(c)] = why[pk(c)] || []).push('你擔心「' + c.t + '」'); } });
      q.room.forEach(n => { const r = ROOMQ.find(x => x[0] === n); if (r && r[1]) { sc[r[1]] += 1; (why[r[1]] = why[r[1]] || []).push('你想先改' + n); } });
    }
    const L = (window.JJJPLAN ? JJJPLAN.list : []);
    const ord = L.map((p, i) => [p, i]).sort((a, b) => sc[b[0].k] - sc[a[0].k] || a[1] - b[1]).map(x => x[0]);
    const hit = ord.filter(p => sc[p.k] > 0), top = (hit.length >= 2 ? hit : ord.filter(p => p.k !== 'all')).slice(0, 3);
    return { top, why, sc };
  }
  V.svq = () => {
    const q = Q0();
    if (hasAssess() && !q.manual) return svrBody(rank(q, true), `依${EN()}家的評估`, true);
    if (!q.mob) q.mob = [];
    const n = q.step || 0, T = ['家裡住著誰？', '最擔心家裡哪件事？', '想先改哪個空間？', '長輩走路需要協助嗎？'][n];
    const opts = n === 0 ? WHO.map(x => [x, x, q.who.includes(x)]) : n === 1 ? worries().map(([i, t]) => [String(i), t, q.worry.includes(i)]) : n === 2 ? ROOMQ.map(([x]) => [x, x, q.room.includes(x)]) : MOB.map(x => [x, x, q.mob.includes(x)]);
    return `${hdr('幫我挑')}<div class="scroll" style="padding-top:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0 16px 6px"><span class="muted">${n === 3 ? '選一個' : '可以選多個'}</span><b aria-label="第 ${n + 1} 題，共 4 題">${n + 1}／4</b></div>
      <div class="bar" style="margin:0 16px 14px"><i style="width:${Math.round((n + 1) / 4 * 100)}%"></i></div>
      <div class="pad"><b style="font-size:1.15em;display:block;margin:0 4px 10px">${T}</b></div>
      ${opts.map(([v, t, on]) => `<button class="card opt ckr" data-svqo="${n}|${esc(v)}" aria-pressed="${on}" style="width:calc(100% - 40px);text-align:left;min-height:44px"><span>${esc(t)}</span>${window.JJJCK ? window.JJJCK(on) : ''}</button>`).join('')}</div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg);display:flex;gap:8px"><button class="btn ghost" data-svqn="back" style="margin:0;min-height:44px">上一題</button><button class="btn" data-svqn="next" style="margin:0;min-height:44px">${n === 2 ? '看建議' : '下一題'}</button></div>`;
  };
  function svrBody(r, from, assess) {
    const { top, why, sc } = r, N = top.length, q = Q0();
    const foodTvWash = top.filter(p => ['food', 'tv', 'wash'].includes(p.k)).length;
    const wq = q.worry.map(i => SC()[i] && SC()[i].t).filter(Boolean);
    const sub = assess ? from : (wq.length ? `你最擔心：${wq.slice(0, 2).map(t => '「' + esc(t) + '」').join('、')}${wq.length > 2 ? '等 ' + wq.length + ' 件事' : ''}` : '依你選的空間排序');
    const PI = { night: 'home/plans/63_揪夜安_情境_無字_v1.jpg', food: 'home/plans/63_揪食光_情境_無字_v1.jpg', tv: 'home/plans/63_揪團聚_情境_無字_v1.jpg', wash: 'home/plans/63_揪清爽_情境_無字_v1.jpg', all: 'home/plans/63_揪全家_情境_無字_v1.jpg' };
    const reason = p => (why[p.k] && why[p.k][0]) || (p.k === 'night' ? '試點先從臥室到浴室開始' : p.s);
    const extra = !assess && (q.who.includes('有寵物') || q.who.includes('新婚或剛搬家')) ? '<div class="rs" style="margin:0 16px 10px">寵物、新婚與新家的服務在「全部服務」下方。</div>' : '';
    return `${hdr('推薦方案')}<div class="scroll" style="padding-top:12px">
      <div class="pad"><b style="font-size:1.2em;display:block;margin:0 4px 4px">建議先做這 ${N} 個</b><div class="muted" style="margin:0 4px 12px">${sub}</div></div>
      ${top.map((p, i) => `<button class="card svrk" data-svgo="${p.k === 'night' ? 'pl' : 'x26'}|${p.k}" style="width:calc(100% - 40px);text-align:left;display:flex;gap:10px;align-items:center;min-height:64px"><span class="svn" style="background:${i === 0 ? '#D4003C' : '#8A847F'}">${i + 1}</span><span class="th" style="width:56px;height:56px;flex:none;border-radius:10px;background:#EEE center/cover no-repeat;background-image:url(${PI[p.k]})"></span><span style="flex:1;min-width:0"><b>${p.n}</b> ${p.k === 'night' ? '<span class="tag ok">試點開放</span>' : '<span class="tag svgy">陸續開放</span>'}<span class="muted" style="display:block;font-size:.85em;margin-top:2px">${esc(reason(p))}</span></span></button>`).join('')}
      ${foodTvWash >= 2 ? '<div class="card" style="background:var(--note)"><b>也可以改選揪全家（陸續開放）</b><div class="rs">四個場域一起顧，含首年 2 次到府健檢</div><button type="button" class="btn ghost" data-svgo="x26|all" style="min-height:44px">看揪全家</button></div>' : ''}
      ${extra}
      ${(() => { const P = { food: 200, tv: 150, wash: 100 }, H = { night: 2, food: 1.5, tv: 1, wash: 1 }, ks = top.map(p => p.k).filter(k => P[k]), nt = top.some(p => p.k === 'night'), sum = ks.reduce((a, k) => a + P[k], 0), hr = top.map(p => p.k).filter(k => H[k]).reduce((a, k) => a + H[k], 0);
        return ks.length || nt ? `<div class="card" data-s50svr="1"><b>單買和組合怎麼選</b>${nt ? '<div class="row"><span>揪夜安組合包（一次付清）</span><b>組合價 $3,399 起</b></div>' : ''}${ks.length ? `<div class="row"><span>其他 ${ks.length} 個場域、揪全家</span><b>陸續開放</b></div>` : ''}<div class="row"><span>預計施工時間</span><b>約 ${hr} 小時</b></div><div class="rs" style="margin-top:6px">揪夜安是一次付清的組合包，不收月費；方案價格以門市店員報價為準</div></div>` : ''; })()}
      ${(q.mob || []).some(x => x !== '可以自己走') ? '<div class="card" data-s50mob="1" style="background:var(--note)"><b>走路需要協助</b><div class="rs" style="margin-top:4px">可以一起了解長照居家無障礙改善補助；資格由照管專員到府評估決定。</div><button type="button" class="btn ghost" data-go="ltc" style="min-height:44px">準備 1966 申請</button></div>' : ''}
      ${assess ? '<div class="pad"><button type="button" class="zlink" data-svqn="manual" style="min-height:44px;color:var(--brand)">改用 4 題重新挑</button></div>' : ''}</div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg)"><button class="btn" data-go="b4" style="min-height:44px">預約門市評估</button><button type="button" class="zlink" data-svto="x0" style="display:block;width:100%;text-align:center;min-height:44px;color:var(--muted)">看全部方案</button></div>`;
  }
  V.svr = () => { const q = Q0(); return svrBody(rank(q, hasAssess() && !q.manual), `依${EN()}家的評估`, hasAssess() && !q.manual); };
  ['svq', 'svr'].forEach(v => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); });

  document.getElementById('view').addEventListener('click', e => {
    const t = e.target.closest('[data-svgo],[data-svview],[data-svqo],[data-svqn],[data-svto]'); if (!t) return;
    const d = t.dataset;
    if (d.svgo) { e.stopPropagation(); const [v, k] = d.svgo.split('|'); if (v === 'x26' && ['food', 'tv', 'wash'].includes(k)) S.x26add = k; go(v); return; }
    if (d.svview) { e.stopPropagation(); S.svView = d.svview; S.svSel = null; if (window.JJJSVMAP) window.JJJSVMAP.reset(); try { localStorage.setItem('jjj_svview', S.svView); } catch (er) { } render(); return; }
    if (d.svto) { e.stopPropagation(); const i = S.stack.lastIndexOf('x0'); if (i >= 0) { S.stack = S.stack.slice(0, i + 1); render(); } else go('x0'); return; }
    const q = Q0();
    if (d.svqo) { e.stopPropagation(); const [n, v] = d.svqo.split('|'), a = n === '0' ? q.who : n === '1' ? q.worry : n === '2' ? q.room : (q.mob || (q.mob = [])), x = n === '1' ? +v : v, i = a.indexOf(x);
      if (n === '3') { a.length = 0; a.push(x); render(); return; }
      if (i >= 0) a.splice(i, 1); else { if (n === '2') { if (x === '不確定') a.length = 0; else if (a.includes('不確定')) a.splice(a.indexOf('不確定'), 1); } a.push(x); }
      render(); return; }
    if (d.svqn) { e.stopPropagation();
      if (d.svqn === 'manual') { q.manual = true; q.step = 0; render(); return; }
      if (d.svqn === 'back') { if (q.step > 0) { q.step--; render(); } else { S.stack.pop(); render(); } return; }
      if (q.step < 3) { q.step++; render(); } else { go('svr'); } }
  }, true);
  document.getElementById('view').addEventListener('click', e => { if (e.target.closest('[data-go="svq"]')) S.svq = null; }, true);
  if (!document.getElementById('svCss')) { const st = document.createElement('style'); st.id = 'svCss'; st.textContent = `
.svseg{width:190px;flex:none}.svseg button{min-height:44px;padding:0 4px}
.tag.svgy{background:var(--line);color:var(--muted)}
.svc.svp.plc{min-height:44px}.svc.svp.plc .tx{align-items:center}
.svlist{margin:0 20px 6px;display:flex;flex-direction:column;gap:8px}
.svrow{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:14px;padding:8px 12px 8px 8px;text-align:left;min-height:64px;width:100%}
.svrow .th{flex:none;width:56px;height:56px;border-radius:10px;background:#EEE center/cover no-repeat}
.svrow .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.svrow .muted{font-size:.84em}.svrow .pr{font-size:.9em;color:var(--ink)}
.svn{flex:none;width:28px;height:28px;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}`; document.head.appendChild(st); }

  // 各方案頁底部：相關情境
  const relRows = (pred) => { const R = SC().map((c, i) => [c, i]).filter(([c]) => pred(c)); return R.length ? `<div class="sec">相關情境</div><div class="glist">${R.map(([c, i]) => `<button class="gi" data-scen="${i}" style="min-height:44px"><span><b>${esc(c.t)}</b><span class="muted" style="display:block;font-size:.85em">${esc(c.k)}</span></span><span class="chev">›</span></button>`).join('')}</div>` : ''; };
  { const o = V.pl; V.pl = () => o().replace(/<\/div>\s*$/, relRows(c => /^揪夜安/.test(c.k)) + '</div>'); }
  function oldest() { const D = ((S.hh && S.hh.devices) || []).filter(d => d.years != null && d.source !== '到府安裝'); return D.sort((a, b) => b.years - a.years)[0] || null; }

  // ---------- F15D 家電詳情（分段：健康卡、保養、換新建議、以租代買、異業加購） ----------
  const SEG = ['健康卡', '保養', '換新建議', '以租代買', '異業加購'];
  const BUY = n => /洗衣/.test(n) ? 'washer' : /冷氣/.test(n) ? 'ac' : /冰箱/.test(n) ? 'fridge' : '';
  V.hc = () => {
    const h = ((S.hh && S.hh.devices) || []).find(d => d.id === S.hc); if (!h) return V.m2();
    const k = S.hcSeg || 0, isCare = h.source === '到府安裝';
    const segs = isCare ? SEG.slice(0, 2) : SEG;
    const R = ((S.hh && S.hh.reminders) || []).filter(r => String(r.device || '').includes(h.name.split('｜')[0]) && r.status === '待處理');
    let body = '';
    if (k === 0) body = `<div class="card"><b style="font-size:1.1em">${esc(h.name)}${h.qty > 1 ? ' ×' + h.qty : ''}</b><div class="muted">${h.home === 'parents' ? '長輩家' : '我家'}・${isCare ? '到府安裝時登錄' : '購買紀錄自動帶入'}</div>
      ${h.years != null ? `<div class="row"><span>使用年數</span><b>${h.years} 年</b></div>` : ''}${h.grade ? `<div class="row"><span>能源效率</span><b>${h.grade} 級</b></div>` : ''}${h.kwh ? `<div class="row"><span>年耗電（估算）</span><b>約 ${h.kwh} 度</b></div>` : ''}<div class="row"><span>保固</span><span>${esc(h.warranty || '—')}</span></div><div class="row"><span>狀態</span><span class="tag ${h.warn ? '' : 'ok'}">${esc(h.status || '正常')}</span></div>${isCare ? '<div class="rs" style="margin-top:6px">揪夜安方案設備：保固與故障由綁定門市負責，不走一般報修</div>' : '<button class="row" data-go="wty" style="width:100%"><span>看保固清單</span><span class="chev">›</span></button>'}</div>`;
    else if (k === 1) body = `<div class="card"><b>保養提醒</b>${R.length ? R.map(r => `<div class="row"><span>${esc(r.kind)}<span class="muted" style="display:block;font-size:.85em">${esc(r.reason || '')}</span></span><span class="muted">${esc(r.due || '')}</span></div>`).join('') : '<div class="muted" style="margin-top:4px">目前沒有待處理的保養。年度健檢時間到了會提醒。</div>'}</div>
      <div class="pad"><button class="btn" data-s4mt="${esc(h.name)}">預約保養</button>${isCare ? `<button class="btn ghost" data-req="${esc(h.name)}設備問題">請門市店員處理故障</button>` : `<button class="btn" data-rbfix="${h.id}">我要報修</button><button class="btn ghost" data-rb="move">預約移機或回收舊機</button>`}</div>`;
    else if (k === 2) {
      const yr = h.years || 0, bad = yr >= 10 || h.warn, save = h.kwh ? Math.round(h.kwh * 0.5 * 3.2) : null;
      body = `<div class="card"><b>${bad ? '建議換新（含舊機回收）' : '先保養延壽'}</b><div class="rs" style="margin-top:4px">${bad ? `已用 ${yr} 年${h.warn ? '，且' + esc(h.status || '') : ''}；換成 1 級能效機種較划算。` : `使用 ${yr} 年，先清洗保養，再觀察一季用電。`}</div>
        ${save ? `<div class="row"><span>換 1 級能效每年約省</span><b>${fmt(save)}</b></div>` : ''}<div class="muted" style="font-size:.85em;margin-top:6px">依家電檔案的使用年限與用電估算；舊機由師傅回收。</div></div>
        <div class="pad">${bad ? `<button class="btn" data-hcseg="${h.id}|3">看以租代買</button>${BUY(h.name) ? `<button class="btn ghost" data-addcart="${BUY(h.name)}|換新建議">一次買斷：加入購物車</button>` : ''}<button class="btn ghost" data-req="${esc(h.name)}換新報價">請門市店員報價</button>` : `<button class="btn" data-hcseg="${h.id}|1">預約保養</button>`}</div>`;
    } else if (k === 3) {
      const t = S.rentT || 36, it = C('rent_washer_' + t);
      body = `<div class="card"><b>${esc(h.name)}｜以租代買</b><div class="seg" role="group" aria-label="期數" style="margin-top:8px"><button data-rent="36" aria-pressed="${t === 36}">36 期</button><button data-rent="60" aria-pressed="${t === 60}">60 期</button></div>
        <div class="row" style="margin-top:8px"><span>每月租金</span><b>${it ? fmt(it.monthly) : '—'}</b></div><div class="muted" style="font-size:.85em">${it ? esc(it.note) : ''}</div></div>
        <div class="pad">${ph() >= 1 ? `<button class="btn" data-co="rent">選這個方案</button>` : '<button class="btn ghost" disabled>擴展期開放</button>'}</div>`;
    } else {
      const P = S.partner || (S.partner = {});
      body = ['ins', 'clean'].map(id => { const c = C(id); return c ? `<button class="card opt" data-ptn="${id}" aria-pressed="${!!P[id]}" style="width:calc(100% - 40px);text-align:left"><b style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span>${esc(c.n)}</span>${window.JJJCK ? window.JJJCK(!!P[id]) : ''}</b><div class="rs">${money(c.monthly, c.one)}｜${esc(c.note || '')}</div></button>` : ''; }).join('')
        + `<div class="pad">${Object.values(P).some(Boolean) ? '<button class="btn" data-co="partner">加購</button>' : '<button class="btn ghost" disabled>先選要加購的項目</button>'}</div>`;
    }
    return `${hdr('家電詳情')}<div class="scroll" style="padding-top:12px">
      <div class="sxt" role="tablist" style="padding:0 20px 10px;overflow-x:auto;white-space:nowrap">${segs.map((x, i) => `<button role="tab" data-hcs="${i}" aria-selected="${k === i}">${x}</button>`).join('')}</div>${S.cat || k < 3 ? body : '<div class="card muted">載入中…</div>'}</div>`;
  };

  // ---------- F37 加購與訂閱（4 步，名稱對齊現有購物車：確認方案、到府資訊、選擇支付方式、訂單結果） ----------
  const STEPS = ['確認方案', '到府資訊', '選擇支付方式', '訂單結果'];
  const SLOTP = ['平日上午', '平日下午', '假日上午', '假日下午'];
  function startCo(ids, src) { const h = (S.hh && S.hh.household) || {}; S.co = { ids: ids.slice(), on: Object.fromEntries(ids.map(i => [i, true])), src, step: 0, pay: null, agree: false, res: null, leave: false, visit: { address: h.address || '', phone: h.phone || '', slot: '' } }; go('co'); cat().then(render); }
  V.co = () => {
    const c = S.co; if (!c) return V.m2();
    const sel = c.ids.filter(i => c.on[i]).map(C).filter(Boolean), mo = sel.reduce((a, x) => a + x.monthly, 0), on = sel.reduce((a, x) => a + x.one, 0), free = !mo && !on, cam = sel.some(x => x.id === 'cam');
    const top = `<div class="top"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>加購與訂閱</h1><button class="back" data-co-leave="1" style="text-align:right">離開</button></div>`;
    const leave = c.leave ? `<div class="sheet-bg"><div class="sheet"><b>確定要離開嗎？</b><div class="muted" style="margin:6px 0 12px">這次的選擇不會送出。</div><button class="btn" data-co-leave="go">離開</button><button class="btn ghost" data-co-leave="stay">繼續選</button></div></div>` : '';
    if (!S.cat) return `${top}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    let body = '', foot = '';
    const v = c.visit, vOK = v.address.trim() && v.phone.trim() && v.slot;
    if (c.step === 0) {
      body = `<div class="pad muted" style="margin-bottom:8px">從「${esc(c.src)}」加入</div>` + c.ids.map(C).filter(Boolean).map(x => `<button class="card opt" data-coi="${x.id}" aria-pressed="${!!c.on[x.id]}" style="width:calc(100% - 40px);text-align:left"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(x.n)}</b><b style="display:flex;align-items:center;gap:10px">${money(x.monthly, x.one)}${window.JJJCK ? window.JJJCK(!!c.on[x.id]) : ''}</b></div>${x.note ? `<div class="rs">${esc(x.note)}</div>` : ''}${x.phase > ph() ? `<div class="rs" style="color:var(--brand-ink)">${PH[x.phase]}才開放</div>` : ''}</button>`).join('')
        + `<div class="card"><div class="row"><b>合計</b><b>${money(mo, on)}</b></div><div class="rs">${mo ? '月付不綁約，可隨時變更或取消' : '費用於到府完成後付款'}</div></div>`;
      foot = `<button class="btn" data-co-next="1" ${sel.length && sel.every(x => x.phase <= ph()) ? '' : 'disabled'}>下一步：到府資訊</button>`;
    } else if (c.step === 1) {
      body = `<div class="card"><label class="muted">到府地址<input class="fld" data-cov="address" value="${esc(v.address)}" placeholder="高雄市三民區建工路 1 號"></label>
        <label class="muted" style="display:block;margin-top:10px">聯絡電話<input class="fld" data-cov="phone" inputmode="tel" value="${esc(v.phone)}" placeholder="0912-345-678"></label>
        <div class="muted" style="margin-top:10px">方便的時段</div><div>${SLOTP.map(x => `<button class="slot" style="margin:6px 6px 0 0" data-coslot="${x}" aria-pressed="${v.slot === x}">${x}</button>`).join('')}</div></div>
        <div class="card" style="background:var(--note)"><div class="rs" style="line-height:1.8">・門市店員 1 個工作天內打電話確認，再排到府時間<br>・沿用已完成的 AR 量測與家電檔案，只補掃新空間${cam ? '<br>・進階影像版：長輩本人同意後才生效' : ''}</div></div>
        <button class="row ckr" data-co-agree="1" aria-pressed="${!!c.agree}" style="width:calc(100% - 40px);margin:0 20px;background:var(--card);border-radius:12px;padding:12px 14px"><span>我已了解以上內容</span>${window.JJJCK ? window.JJJCK(!!c.agree) : ''}</button>`;
      foot = `<button class="btn" data-co-next="${free ? 3 : 2}" ${c.agree && vOK ? '' : 'disabled'}>${free ? '送出' : '下一步：選擇支付方式'}</button>`;
    } else if (c.step === 2) {
      body = `<div class="card">${S.cat.pay.map(p => `<button class="row" data-copay="${esc(p)}" style="width:100%"><span>${c.pay === p ? '◉' : '○'} ${esc(p)}</span></button>`).join('')}</div><div class="card"><div class="row"><span>${esc(sel.map(x => x.n.split('｜')[0]).join('、'))}</span><b>${money(mo, on)}</b></div></div><div class="pad muted" style="font-size:.88em">門市店員確認後才開始扣款；確認前都可以取消。</div>`;
      foot = `<button class="btn" data-co-next="3" ${c.pay ? '' : 'disabled'}>送出訂單</button>`;
    } else {
      const r = c.res;
      body = r ? `<div class="card" style="text-align:center;padding:24px 16px"><div style="font-size:2em;color:var(--ok)">✓</div><b style="font-size:1.2em">已送出</b><div class="muted" style="margin-top:4px">訂單編號 ${esc(r.code)}</div><div style="margin-top:10px">${money(r.monthly, r.one_time)}</div><div class="rs" style="margin-top:8px">門市店員 1 個工作天內聯絡您｜${esc(v.slot)}</div>${cam ? '<div class="rs">進階影像版：長輩本人同意後才生效</div>' : ''}</div>` : '<div class="card muted">送出中…</div>';
      foot = `<button class="btn" data-co-done="ords">查看購買紀錄</button><button class="btn ghost" data-co-done="m2">回到揪居家</button>`;
    }
    return `${top}<div class="scroll">${stepper(STEPS, c.step)}${body}</div><div class="pad" style="padding-bottom:12px;background:var(--bg)">${foot}</div>${leave}`;
  };

  // ---------- 線上購物（模擬全國電子線上購物的購物車：購物車、收件填寫、選擇支付方式、訂單結果） ----------
  const SPAY = ['信用卡一次付清', '信用卡分期', '行動支付', '會員點數折抵'];
  async function addCart(items, src) { try { await api('/cart', { method: 'POST', body: { items: items.map(x => ({ ...x, src })) } }); S.shop = { step: 0 }; S.stack.push('shop'); await J.LOAD.shop(); render(); toast('已加入購物車'); } catch (e) { toast(e.message); } }
  V.shop = () => {
    const st = S.shop || (S.shop = { step: 0 }), L = S.cartL, tot = (L || []).reduce((a, x) => a + x.price * x.qty, 0);
    const h = (S.hh && S.hh.household) || {}, f = st.f || (st.f = { name: S.me.name || '', phone: h.phone || '', address: h.address || '' });
    const steps = `<div class="shst">${['購物車', '收件填寫', '選擇支付方式', '訂單結果'].map((x, i) => `<div class="${i === st.step ? 'on' : i < st.step ? 'ok' : ''}"><span>${i + 1}</span>${x}</div>`).join('')}</div>`;
    let body = '';
    if (!L) body = '<div class="card muted">載入中…</div>';
    else if (st.step === 0) body = L.length ? L.map(x => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(x.name)}</b><b>NT$ ${(x.price * x.qty).toLocaleString('en-US')}</b></div><div style="display:flex;align-items:center;gap:8px;margin-top:8px"><button class="tag" data-cq="${x.sku}|${x.qty - 1}">−</button><span>${x.qty}</span><button class="tag" data-cq="${x.sku}|${x.qty + 1}">＋</button>${x.src ? `<span class="muted" style="margin-left:auto;font-size:.82em">來自${esc(x.src)}</span>` : ''}</div></div>`).join('') + `<div class="card"><div class="row"><b>合計</b><b>NT$ ${tot.toLocaleString('en-US')}</b></div></div><div class="pad"><button class="btn" data-shnext="1">去結帳</button></div>`
      : `<div style="text-align:center;padding:40px 16px"><div style="font-size:3em;color:var(--muted)">🛒</div><div style="margin:10px 0 18px">您的購物車裡還沒有任何商品。</div><button class="btn" data-orig="線上購物商店" style="width:auto;padding:10px 26px">回到商店</button></div>`;
    else if (st.step === 1) body = `<div class="card">${[['name', '收件人'], ['phone', '手機'], ['address', '收件地址']].map(([k, l]) => `<label class="muted" style="display:block;margin-bottom:10px">${l}<input class="fld" data-shf="${k}" value="${esc(f[k])}"></label>`).join('')}<div class="rs">大型家電由師傅到府安裝，並免費回收舊機。</div></div><div class="pad"><button class="btn" data-shnext="2">下一步</button></div>`;
    else if (st.step === 2) body = `<div class="card">${SPAY.map(p => `<button class="row" data-shpay="${p}" style="width:100%"><span>${st.pay === p ? '◉' : '○'} ${p}</span></button>`).join('')}</div><div class="card"><div class="row"><b>合計</b><b>NT$ ${tot.toLocaleString('en-US')}</b></div></div><div class="pad"><button class="btn" data-shnext="3" ${st.pay ? '' : 'disabled'}>確認付款</button></div>`;
    else body = st.res ? `<div class="card" style="text-align:center;padding:24px 16px"><div style="font-size:2em;color:var(--ok)">✓</div><b style="font-size:1.2em">訂單已成立</b><div class="muted">訂單編號 ${esc(st.res.code)}｜NT$ ${st.res.total.toLocaleString('en-US')}</div><div class="rs" style="margin-top:8px">訂單也會出現在會員中心「購買紀錄」</div></div><div class="pad"><button class="btn ghost" data-shdone="1">查看購買紀錄</button></div>` : '<div class="card muted">送出中…</div>';
    return `<div class="shtop"><span>‹</span><span>›</span><b>線上購物</b><span>✕</span></div><div class="shurl">https://www.elifemall.com.tw/…</div><div class="scroll" style="padding-top:8px"><div class="pad muted" style="font-size:.85em;margin-bottom:6px">首頁 › 購物車（原型模擬全國電子線上購物）</div>${steps}${body}</div>${J.nav('cart')}`;
  };
  J.LOAD.shop = async () => { S.cartL = (await api('/cart')).items; };
  window.JJJCART = { addCart };

  // ---------- F36 全部訂單 ----------
  V.ords = () => {
    const O = S.ords; const G = [['進行中', o => ['待門市店員確認', '已報名'].includes(o.status)], ['已確認', o => o.status === '已確認'], ['已取消', o => o.status === '已取消']];
    return page('全部訂單', !O ? '<div class="card muted">載入中…</div>' : !O.length ? '<div class="card"><b>還沒有訂單</b><div class="muted">加購、訂閱、以租代買和活動報名都會出現在這裡。</div><button class="btn ghost" data-go="x0" style="margin-top:10px">看全部服務</button></div>'
      : G.map(([g, f]) => { const L = O.filter(f); return L.length ? `<div class="sec">${g}｜${L.length}</div>` + L.map(o => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(o.items.map(i => i.n).join('、'))}</b><span class="tag ${o.status === '已確認' ? 'ok' : ''}">${esc(o.status)}</span></div><div class="muted" style="font-size:.88em;margin-top:2px">${esc(o.code)}｜${esc(String(o.created_at).slice(0, 16))}${o.pay ? '｜' + esc(o.pay) : ''}</div><div style="margin-top:6px">${money(o.monthly, o.one_time)}</div>${['待門市店員確認', '已報名'].includes(o.status) ? `<button class="tag" data-ocancel="${o.id}" style="margin-top:8px">取消</button>` : ''}</div>`).join('') : ''; }).join(''));
  };

  // ---------- F31 長輩本人同意（大字、單一問題） ----------
  V.x31e = () => {
    const r = S.x31r;
    return `<div class="top"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>請長輩本人確認</h1><span class="tsp"></span></div><div class="scroll" style="padding-top:16px;font-size:1.2em"><div class="pad">
      ${r == null ? `<div class="card" style="text-align:center;padding:24px 16px"><div style="font-size:1.4em;font-weight:700">要在門口裝一台攝影機嗎？</div>
        <div style="text-align:left;line-height:1.9;margin-top:14px">・只裝在門口，臥室和浴室不裝<br>・影像只存在家裡，不上傳<br>・您沒回應又有異常時，才傳一張截圖給家人<br>・隨時可以暫停或刪除</div>
        <button class="btn" data-x31e="1" style="margin-top:18px;font-size:1.1em;padding:16px">我同意</button><button class="btn ghost" data-x31e="0" style="font-size:1.1em;padding:16px">我不要</button></div>`
        : `<div class="card" style="text-align:center;padding:24px 16px"><div style="font-size:1.4em;font-weight:700">${r ? '已記下：您同意' : '已記下：維持不裝鏡頭'}</div><div class="muted" style="margin-top:8px">${r ? '家人可以訂購門口攝影機；您隨時可以改變主意。' : '所有關懷功能照常，不會再詢問。'}</div>
          ${r ? '<button class="btn" data-co="cam" style="margin-top:16px">請家人接著訂購</button>' : '<button class="btn ghost" data-a="back" style="margin-top:16px">回上一頁</button>'}</div>`}
      </div></div>`;
  };

  // ---------- 讓既有擴展期畫面接上資料 ----------
  const wrap = (k, f) => { const o = V[k]; V[k] = () => f(o()); };
  wrap('x31', h => h + (S.cons ? `<div class="sec">同意紀錄</div><div class="glist">${S.cons.filter(c => c.kind === '進階影像版').map(c => `<div class="gi" style="cursor:default"><span><b>${c.agreed ? '長輩同意' : '長輩不同意'}${c.revoked_at ? '（已撤回）' : ''}</b><span class="muted" style="display:block;font-size:.85em">${esc(c.by_name)}｜${esc(String(c.created_at).slice(0, 16))}</span></span>${c.agreed && !c.revoked_at ? `<button class="tag" data-crev="${c.id}">撤回</button>` : ''}</div>`).join('') || '<div class="gi muted" style="cursor:default">還沒有紀錄</div>'}</div>` : ''));
  wrap('x30', h => S.links ? h.replace(/<div class="pad">.*?<\/div>\s*$/s, `<div class="pad"><button class="btn" data-x30save="1">接入可用的設備</button>${S.links.length ? `<div class="okbox" style="margin-top:8px">已接入：${S.links.filter(l => l.linked).map(l => esc(l.name)).join('、') || '無'}</div>` : ''}</div>`) : h);
  wrap('x32', h => { const reg = (S.ords || []).find(o => o.status !== '已取消' && o.items.some(i => i.id === 'cook')); return reg ? h.replace(/<div style="margin-top:8px">[\s\S]*?<\/div><\/div>/, `<div style="margin-top:8px"><span class="tag ok">已報名｜${esc(reg.code)}</span></div></div>`) : h; });
  J.LOAD.x0 = () => cat(); J.LOAD.hc = () => cat(); J.LOAD.x28 = () => cat(); J.LOAD.ords = async () => { S.ords = (await api('/home/orders')).orders; };
  J.LOAD.x31 = async () => { S.cons = (await api('/home/consents')).consents; };
  J.LOAD.x30 = async () => { S.links = (await api('/home/device-links')).links; };
  J.LOAD.x32 = J.LOAD.ords; J.LOAD.u3 = async () => { S.vids = (await api('/videos')).videos; };

  // 12/05 S11：服務照片卡、評審預覽開關（打開＝全部開放；關掉回試點期）
  if (!document.getElementById('svpCss')) { const st = document.createElement('style'); st.id = 'svpCss'; st.textContent = `
.svc.svp{padding:0;overflow:hidden;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.06);gap:0;text-align:center}
.svc.svp .im{display:block;height:96px;background:#EEE center/cover no-repeat}
.svc.svp .tx{display:flex;flex-direction:column;gap:2px;padding:8px 10px 10px}
.jsw{flex:none;width:52px;height:30px;border-radius:15px;border:0;background:#D9D4CF;position:relative;padding:0;cursor:pointer}
.jsw span{position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}
.jsw[aria-checked="true"]{background:var(--brand)}.jsw[aria-checked="true"] span{left:25px}`; document.head.appendChild(st); }
  document.getElementById('view').addEventListener('click', e => {
    const t = e.target.closest('[data-xprev]'); if (!t || !window.JJJPHASE_SET) return; e.stopPropagation();
    const on = ph() !== 2; window.JJJPHASE_SET(on ? 2 : 0).then(() => { toast(on ? '評審預覽已開啟：全部功能可操作' : '已回到試點期'); render(); });
  });
  document.getElementById('view').addEventListener('click', async e => {
    const t = e.target.closest('[data-coslot],[data-cq],[data-shnext],[data-shpay],[data-shdone],[data-addcart],[data-co],[data-coi],[data-co-next],[data-co-agree],[data-copay],[data-co-done],[data-co-leave],[data-hcs],[data-hcseg],[data-rent],[data-ptn],[data-ocancel],[data-x31e],[data-crev],[data-x30save],[data-cook],[data-u3send]');
    if (!t || t.disabled) return; e.stopPropagation();
    const d = t.dataset, s = L2().s;
    if (d.co !== undefined) {
      await cat();
      if (d.co === 'fields') startCo(['food', 'tv', 'wash'].filter(k => (s.f24 || {})[k]), '全家場域方案');
      else if (d.co === 'all') startCo(['all'], '揪全家');
      else if (d.co === 'food') startCo(['food'], '廚房用火用電診斷');
      else if (d.co === 'rent') startCo(['rent_washer_' + (S.rentT || s.term || 36)], '以租代買');
      else if (d.co === 'partner') startCo(['ins', 'clean'].filter(k => (S.partner || s.f29 || {})[k]), '異業加購');
      else if (d.co === 'cam') startCo(['cam'], '進階影像版');
      return;
    }
    const c = S.co;
    if (d.coslot) { c.visit.slot = d.coslot; render(); return; }
    if (d.cq) { const [k, q] = d.cq.split('|'); await api('/cart/' + k, { method: 'PUT', body: { qty: +q } }); await J.LOAD.shop(); render(); return; }
    if (d.shnext) { const st = S.shop, n = +d.shnext; if (n === 2) { const f = st.f; if (!f.name.trim() || !f.phone.trim() || !f.address.trim()) { toast('請填寫收件人、手機與地址'); return; } } if (n === 3) { st.step = 3; st.res = null; render(); try { st.res = await api('/cart/checkout', { method: 'POST', body: { ...st.f, pay: st.pay } }); S.ords = null; } catch (er) { st.step = 2; toast(er.message); } render(); return; } st.step = n; render(); return; }
    if (d.shpay) { S.shop.pay = d.shpay; render(); return; }
    if (d.shdone) { S.shop = { step: 0 }; S.stack = ['m1', 'ords']; render(); reload('ords', J.LOAD.ords); return; }
    if (d.addcart) { const [sku, src] = d.addcart.split('|'); addCart(sku.split(',').map(x => ({ sku: x, qty: 1 })), src || ''); return; }
    if (d.coi) { c.on[d.coi] = !c.on[d.coi]; render(); return; }
    if (d.coAgree) { c.agree = !c.agree; render(); return; }
    if (d.copay) { c.pay = d.copay; render(); return; }
    if (d.coLeave) { if (d.coLeave === 'go') { S.co = null; J.S.stack.pop(); render(); } else { c.leave = d.coLeave === '1'; render(); } return; }
    if (d.coNext) {
      const n = +d.coNext;
      if (n === 3) {
        c.step = 3; c.res = null; render();
        try { c.res = await api('/home/orders', { method: 'POST', body: { items: c.ids.filter(i => c.on[i]), pay: c.pay, note: JSON.stringify({ visit: c.visit }) } }); S.ords = null; } catch (er) { c.step = 2; toast(er.message); }
        render(); return;
      }
      c.step = n; render(); return;
    }
    if (d.coDone) { S.co = null; J.S.stack = ['home', 'm2'].concat(d.coDone === 'ords' ? ['ords'] : []); render(); if (d.coDone === 'ords') reload('ords', J.LOAD.ords); return; }
    if (d.hcs) { S.hcSeg = +d.hcs; render(); return; }
    if (d.hcseg) { const [id, k] = d.hcseg.split('|'); S.hc = +id; S.hcSeg = +k; if (J.S.stack[J.S.stack.length - 1] === 'hc') { render(); } else go('hc'); cat().then(render); return; }
    if (d.rent) { S.rentT = +d.rent; render(); return; }
    if (d.ptn) { const P = S.partner || (S.partner = {}); P[d.ptn] = !P[d.ptn]; render(); return; }
    if (d.ocancel) { try { await api('/home/orders/' + d.ocancel + '/cancel', { method: 'POST' }); await J.LOAD.ords(); render(); toast('已取消'); } catch (er) { toast(er.message); } return; }
    if (d.x31e !== undefined) { const ok = d.x31e === '1'; try { await api('/home/consents', { method: 'POST', body: { kind: '進階影像版', agreed: ok, by: (window.JJJ.S.ctx && window.JJJ.S.ctx.elder || '長輩') + '本人', items: ['只裝門口', '本機錄影不上傳', '未回應才傳截圖', '可隨時暫停或刪除'] } }); S.x31r = ok; S.cons = null; render(); } catch (er) { toast(er.message); } return; }
    if (d.crev) { await api('/home/consents/' + d.crev + '/revoke', { method: 'POST' }); await J.LOAD.x31(); render(); toast('已撤回，門口攝影機會停用'); return; }
    if (d.x30save) { const ok = {}; document.querySelectorAll('#view [data-x30dev]').forEach(x => { ok[x.dataset.x30dev] = x.dataset.ok === '1'; }); try { await api('/home/device-links', { method: 'PUT', body: { links: ok } }); await J.LOAD.x30(); render(); toast('已接入可用的設備'); } catch (er) { toast(er.message); } return; }
    if (d.cook) { try { await api('/home/orders', { method: 'POST', body: { items: ['cook'] } }); await J.LOAD.ords(); render(); toast('已報名節氣共煮'); } catch (er) { toast(er.message); } return; }
    if (d.u3send) { try { await api('/videos', { method: 'POST', body: { topic: s.u3t, checks: s.u3 || {} } }); s.u3st = 'sent'; render(); toast('已送審'); } catch (er) { toast(er.message); } return; }
  }, true);
  document.getElementById('view').addEventListener('input', e => { const t = e.target; if (t.dataset && t.dataset.cov && S.co) { S.co.visit[t.dataset.cov] = t.value; const b = document.querySelector('[data-co-next]'); if (b) b.disabled = !(S.co.agree && S.co.visit.address.trim() && S.co.visit.phone.trim() && S.co.visit.slot); } if (t.dataset && t.dataset.shf && S.shop) S.shop.f[t.dataset.shf] = t.value; }, true);
  window.JJJFAM = { startCo, cat };
})();
