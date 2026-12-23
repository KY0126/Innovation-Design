// 揪居家｜工作包 3：揪問 AI（浮動按鈕＋F22 對話頁）
// 原型階段：依「這個家／這間門市」資料庫裡的資料回答（規則比對），答不了就轉給門市店員；
// 正式版換成大型語言模型時，仍只把同樣這些資料交給模型，回答格式不變。
// 12/19（使用者對揪揪 AI 示意回「照這樣改」）：規則答不了才交給 Edge Function jjj-ask（Gemini，只送示範戶資料）；
// Gemini 的回答標「AI 回答」；長回答先收起來；可朗讀、可用說的問（共用 voice.js）；要「做事」的改出揪揪建議卡（S85），按採用才算；送出失敗可重送。
(function () {
  const J = window.JJJ; if (!J) return;
  const { V, S, api, esc, fmt, toast, render, go } = J;
  const IMG = 'home/jiujiu_ai.png';
  // 不顯示的畫面：登入、流程頁、通知直達頁、長輩裝置、師傅
  const HIDE = ['m1', 'co', 'wnew', 'boot', 'login', 'register', 'pw', 'ai', 'ar', 'arm', 'uvisit', 'b1', 'b2', 'b3', 'b4', 'b5', 's70a', 's70b', 's70c', 's70d', 's70e', 's70f', 's70g', 's70h', 's70i', 'co', 'x31e', 'e1', 'c1', 'c2', 'c3', 'ev', 'msum', 'n0', 'share', 'a2', 'a3', 'a4', 'a5', 'a6', 'aec', 'wish', 'obs', 'cmp3', 'bb', 'wbuild', 'svq'];
  const roleOK = () => S.me && (S.me.role === 'family' || S.me.role === 'advisor');
  let hidden = false;
  function after(v, view) {
    if (v === 'm2' || v === 'a1') hidden = false; // 回到揪居家主頁（店員：今日行程）才再出現
    if (!roleOK() || hidden || HIDE.includes(v) || /^t/.test(v) && S.me.role !== 'family') return;
    let navH = view.querySelector('nav.nav') ? 120 : 64; // 留出底部導覽與展示版標籤
    // S54：頁面有固定底欄時，揪揪圓鈕放在底欄上方，不蓋住按鈕
    const bar0 = view.querySelector('.s54bar,.v5bar,.bbbar2,.eaab,.c9ar .bot'), dk = !bar0 && window.JJJDOCK && window.JJJDOCK(view), bar = bar0 || dk;
    if (bar) { const vb = view.getBoundingClientRect(); let bb = bar.getBoundingClientRect(); if (bb.height && bb.top < vb.bottom) navH = Math.max(navH, Math.round(vb.bottom - bb.top)); const sw = view.querySelector('.s54seg'), sr = sw && sw.getBoundingClientRect(); if (sr && sr.height && sr.top < bb.top && bb.top - sr.bottom < 80) navH = Math.max(navH, Math.round(vb.bottom - sr.top) + 4); }
    // 方案頁（.v5bar）的底欄上方緊接「居家改善／清洗／安裝」切換鈕，圓鈕改放底欄下方、導覽上方的空檔（靠左，右側是展示版標籤），不蓋住切換鈕
    const under = false; // 12/17 S96：揪問 AI 一律右下（不再放左邊）；方案頁 v5bar 上方的切換鈕另外往上讓位 // 12/17 S96：s54bar 底欄的頁面（活動預覽、組合包等）揪問 AI 一律右下、放在底欄上方 // S93-12：揪夜安頁底欄一列，揪問 AI 回右下、放在底欄上方
    let pos = `bottom:${navH + 10}px`;
    if (under) { const vb = view.getBoundingClientRect(), nt = view.querySelector('nav.nav').getBoundingClientRect().top; pos = `bottom:${Math.round(vb.bottom - nt) + 6}px;left:12px;right:auto`; }
    view.insertAdjacentHTML('beforeend', `<div class="aifab" style="${pos}"><button class="aib" data-aigo="1" aria-label="揪問 AI：問全國電子 AI 顧問揪揪"><img src="${IMG}" alt="揪揪" style="object-fit:contain"><span class="ail">揪問 AI</span></button><button class="aix" data-aihide="1" aria-label="收起揪問 AI">×</button></div>`);
    // 12/17 S96：揪問 AI 在右下、底欄上方；底欄在捲動區裡時，底欄前留 76px 空白，最後一段內容（例如人數＋鈕）可以捲到揪揪上方，不會被蓋住
    if (bar && bar.parentElement && bar.parentElement.classList.contains('scroll') && !bar.previousElementSibling?.classList.contains('aisp')) bar.insertAdjacentHTML('beforebegin', '<div class="aisp" aria-hidden="true" style="height:76px"></div>');
    // 12/17 S96：方案頁底欄上方的「居家改善／清洗／安裝」切換鈕是之後才畫上的，畫完再把揪問 AI 往上移到它上方（仍靠右）
    if (bar) setTimeout(() => { const fab = view.querySelector('.aifab'), sw = view.querySelector('.s54seg'); if (!fab || !sw) return; const vb = view.getBoundingClientRect(), sr = sw.getBoundingClientRect(), fr = fab.getBoundingClientRect(); if (sr.height && fr.bottom > sr.top && fr.top < sr.bottom) fab.style.bottom = Math.round(vb.bottom - sr.top) + 8 + 'px'; }, 60);
    const sc = view.querySelector('.scroll'); if (sc) sc.style.paddingBottom = bar ? '16px' : '128px'; // 有固定底欄時不另留空白，底欄才會貼在導覽上方
  }

  // ---------- 回答 ----------
  const has = (q, ...k) => k.some(x => q.includes(x));
  const EN = () => (S.ctx && S.ctx.elder) || (S.hh && S.hh.household.elder_name) || '長輩';
  async function answerFamily(q) {
    const H = S.hh || {}, care = H.care || [], dev = (H.devices || []).filter(d => d.warn);
    if (has(q, '119', '跌倒', '緊急', '昏倒', '危險', '救護')) return { t: `如果${EN()}可能有危險，請<b>立刻撥打 119</b>。揪居家不取代緊急救護；門市負責事前設定與事後關心，不參與緊急處理。`, a: [['看關懷紀錄', 'gl']] };
    if (has(q, '平安', '今天', '昨晚', '還好', '狀況', '媽', '爸', '長輩', '關懷')) {
      const e = care[0];
      return e ? { t: `${EN()}最近一次是 <b>${esc(e.when)}</b>「${esc(e.title)}」，結果：<b>${esc(e.outcome)}</b>。${e.outcome === '長輩確認' ? '是長輩自己按「我很好」結束的，沒有通知家人。' : ''}近期共 ${care.length} 筆紀錄。`, a: [['看關懷紀錄', 'gl'], ['每月摘要', 'msum']] }
        : { t: `${EN()}目前沒有異常紀錄。夜間關懷${H.plan ? '運作中' : '安裝驗收後開啟'}。`, a: [['長輩關懷', 'ch']] };
    }
    if (has(q, '通知', '訊息', 'LINE')) { const d = await api('/home/notifications'); return { t: d.notifications.length ? `你有 <b>${d.unread}</b> 則未讀通知。最新一則：「${esc(d.notifications[0].title)}」。` : '目前沒有通知。長輩家有狀況、每月摘要或方案更新時，會同時送到這裡和 LINE。', a: [['看通知', 'inbox'], ['通知設定', 'nset']] }; }
    if (has(q, '摘要', '這個月', '本月')) { const m = await api('/home/summary'); return { t: `這個月到今天：<b>${m.quiet}／${m.days}</b> 天平安，長輩自己按「我很好」${m.self} 次，通知家人 ${m.fam} 次，設備提醒 ${m.dev} 次。`, a: [['看每月摘要', 'msum']] }; }
    if (has(q, '家電', '保養', '冷氣', '洗衣機', '冰箱', '換新', '租')) {
      return dev.length ? { t: `有 <b>${dev.length}</b> 台家電要注意：${dev.map(d => `${esc(d.name)}（${esc(d.status || '')}${d.years ? '，' + d.years + ' 年' : ''}）`).join('、')}。原則是先保養延壽，效能真的不足才換新，也可以以租代買。`, a: [['看全部服務', 'x0'], ['家電檔案', 'hf']] }
        : { t: '家電目前都正常。年度健檢時間到了會主動提醒。', a: [['家電檔案', 'hf']] };
    }
    if (has(q, '我家', '我的方案', '我們家') && has(q, '方案', '月費')) {
      const c = await api('/catalog'), p = id => (c.items.find(x => x.id === id) || {}).monthly, o = id => '$' + ((c.items.find(x => x.id === id) || {}).one || 0).toLocaleString('en-US');
      return { t: `揪夜安改為一次付清的組合包，不收月費：夜燈組 ${o('night_b1')}、夜燈＋防滑組 ${o('night_b2')}、夜燈＋防滑＋扶手組 ${o('night_b3')}；擴展期加購揪食光 +${p('food')}、揪團聚 +${p('tv')}、揪清爽 +${p('wash')}；四個場域都要改用揪全家全屋套餐，一次付清 ${o('all')}（或每月 $${(c.items.find(x => x.id === 'all') || {}).rent || 479} × 24 期）。每個組合包也可以 24 期 0 利率以租代買，家庭方案不依人數加價。${H.plan ? `你家目前是「${esc(J.planName ? J.planName(H.plan.plan) : H.plan.plan)}」。` : ''}`, a: [['全家場域方案', 'x24'], ['專屬居家方案', 'pl']] };
    }
    if (has(q, '訂單', '加購', '訂閱')) { const o = (await api('/home/orders')).orders; return { t: o.length ? `你有 ${o.length} 筆訂單，最新一筆「${esc(o[0].items.map(i => i.n).join('、'))}」：<b>${esc(o[0].status)}</b>。` : '目前沒有訂單。', a: [['全部訂單', 'ords'], ['全部服務', 'x0']] }; }
    if (has(q, '預約', '門市', '店員', '到府', '安裝')) {
      const b = S.booked, st = (H.household && H.household.store) || '綁定門市';
      return { t: b ? `你的預約：<b>${esc(b.store)}</b> ${esc(b.slot || '')}（${esc(b.status)}）。` : `綁定門市是 <b>${esc(st)}</b>。還沒預約的話，可以先做 5 分鐘居家評估，再預約門市諮詢。`, a: b ? [['安裝進度', 'ip']] : [['開始居家評估', 'b1']], req: '請門市店員聯絡我' };
    }
    if (has(q, '點數') && has(q, '我', '多少', '剩')) { const P = await api('/points'); return { t: `揪心願點數：已入帳 <b>${P.total}</b> 點、待檢核 ${P.pending} 點（併入全國電子會員點數）。`, a: [['點數紀錄', 'pts']] }; }
    if (has(q, '保固') && has(q, '我', '到期', '哪些', '家')) { const W = await api('/home/warranty'), A = W.mine.concat(W.parents), ex = A.filter(d => d.expired); return { t: `保固清單共 ${A.length} 項，其中 <b>${ex.length}</b> 項已過保${ex.length ? '：' + ex.map(d => esc(d.name)).join('、') : ''}。`, a: [['保固清單', 'wty']] }; }
    if (has(q, '報修') && has(q, '進度', '到哪', '我的')) { const R = (await api('/home/requests')).requests.filter(r => r.kind === '線上報修'); return { t: R.length ? `你有 ${R.length} 筆報修，最新一筆「${esc(R[0].note)}」：<b>${esc(R[0].status)}</b>。` : '目前沒有報修。', a: [['線上報修清單', 'reqs']] }; }
    return null;
  }
  async function answerAdvisor(q) {
    if (has(q, '119', '緊急', '跌倒')) return { t: '門市不參與緊急處理：由家人判斷是否撥打 119。門市負責事前設定與事後關心。', a: [['門市待辦', 'd3']] };
    if (has(q, '待辦', '關心', '售後', '需求')) { const d = await api('/advisor/todos'); return { t: `門市待辦：事後關心 <b>${d.care.length}</b> 件、家庭需求與設備問題 <b>${d.requests.length}</b> 件。${d.care[0] ? `最新：${esc(d.care[0].household)}「${esc(d.care[0].title)}」。` : ''}`, a: [['門市待辦', 'd3']] }; }
    const C = (await api('/advisor/cases')).cases;
    const hit = C.find(c => q.includes(c.household.replace('家', '')));
    if (hit) return { t: `${esc(hit.household)}：<b>${esc(hit.stage)}</b>。下一步：${esc(hit.next)}${hit.care + hit.req ? `；待辦 ${hit.care + hit.req} 件` : ''}。`, a: [['看案件', 'acases']] };
    if (has(q, '今天', '行程', '下一個', '幾件')) { const n = s => C.filter(c => c.stage === s).length; return { t: `目前案件：待問診 ${n('待問診')}、待報價 ${n('待報價')}、待長輩確認 ${n('待長輩確認')}、施工中 ${n('施工中')}、售後 ${n('售後')}。`, a: [['今日行程', 'a1'], ['案件', 'acases']] }; }
    return null;
  }

  const SUG = { family: ['查剩餘保固', '預估施工時間', '媽媽昨晚還好嗎？', '我的報修進度', '這個月的摘要'], advisor: ['今天有幾件？', '門市待辦', '黃先生家進度'] };
  const STORE_KW = ['揪居家', '長輩', '媽', '爸', '方案', '安裝', '關懷', '心願', 'AR', '量測', '設備', '夜燈', '店員', '到府'];
  async function loadFaq() { if (!S.faq) S.faq = (await api('/faq')).faq; return S.faq; }
  const src = f => f.cat === 'AI 參考' ? `<div class="aisrc">依據：常見問題｜${esc(f.q)}${f.source ? '｜' + esc(f.source) : ''}${f.url ? `｜<a href="${esc(f.url)}" target="_blank" rel="noopener">來源</a>` : ''}｜AI 依這題整理</div>` : `<div class="aisrc">依據：常見問題｜${esc(f.cat)}｜${esc(f.source || '')}${f.url ? `｜<a href="${esc(f.url)}" target="_blank" rel="noopener">來源</a>` : ''}｜${esc(String(f.updated_at || '').slice(0, 10))} 更新</div>`;
  // ---------- 12/19 規則答不了才問 Gemini（jjj-ask） ----------
  const FN = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/jjj-ask', PK = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_';
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
  const plain = t => String(t || '').replace(/<[^>]+>/g, '');
  const safe = async (p, f) => { try { return f(await api(p)); } catch (e) { return undefined; } };
  async function homeData() {
    if (S.me.role !== 'family') return {};
    const H = S.hh || {}, d = x => String(x || '').slice(0, 16);
    const [notifications, orders, requests, warranty, points] = await Promise.all([
      safe('/home/notifications', r => (r.notifications || []).slice(0, 5).map(n => ({ title: n.title, at: d(n.created_at || n.at) }))),
      safe('/home/orders', r => (r.orders || []).slice(0, 3).map(o => ({ items: (o.items || []).map(i => i.n).join('、'), status: o.status, at: d(o.created_at || o.at) }))),
      safe('/home/requests', r => (r.requests || []).slice(0, 3).map(q => ({ kind: q.kind, note: q.note, status: q.status, at: d(q.created_at || q.at) }))),
      safe('/home/warranty', r => (r.mine || []).concat(r.parents || []).slice(0, 10).map(w => ({ name: w.name, until: w.until || w.end || '', expired: !!w.expired }))),
      safe('/points', r => ({ total: r.total, pending: r.pending })),
    ]);
    return { elder: EN(), plan: H.plan ? (J.planName ? J.planName(H.plan.plan) : H.plan.plan) : '', care: (H.care || []).slice(0, 5).map(c => ({ when: c.when, title: c.title, outcome: c.outcome })), notifications, orders, requests, warranty, booked: S.booked ? { store: S.booked.store, slot: S.booked.slot, status: S.booked.status } : null, points };
  }
  // 回傳 { ok, r }：ok=false 表示網路斷線或伺服器錯誤（可重送）；r=null 表示 Gemini 也答不了，改用規則版說法
  async function askAI(q, input) {
    const sid = S.aiSid || (S.aiSid = uuid());
    const history = (S.aiLog || []).slice(0, -1).filter(m => m.t && !m.fail).slice(-6).map(m => ({ role: m.me ? 'user' : 'jiujiu', t: plain(m.t).slice(0, 300) }));
    const ctl = 'AbortController' in window ? new AbortController() : null, tm = ctl && setTimeout(() => ctl.abort(), 12000);
    let res;
    try {
      res = await fetch(FN, { method: 'POST', signal: ctl && ctl.signal, headers: { 'Content-Type': 'application/json', apikey: PK, Authorization: 'Bearer ' + PK }, body: JSON.stringify({ sid, q: q.slice(0, 300), role: S.me.role === 'advisor' ? 'advisor' : 'family', input: input === 'voice' ? 'voice' : 'text', demo: !window.JJJ_LIVE, history, home: await homeData() }) });
    } catch (e) { return { ok: false }; } finally { if (tm) clearTimeout(tm); }
    if (res.status === 429) { let j = {}; try { j = await res.json(); } catch (e) {} return { ok: true, r: { t: esc(j.error && j.error !== 'rate' ? j.error : '這小時問太多了，請稍後再試，或按「找真人」。'), tier: 'y' } }; }
    if (!res.ok) return { ok: false };
    let j; try { j = await res.json(); } catch (e) { return { ok: false }; }
    if (!j || j.via !== 'gemini' || !j.t) return { ok: true, r: null };
    const f = j.f && j.f.q ? { cat: 'AI 參考', q: j.f.q, source: j.f.src || '', url: j.f.url || '' } : null;
    return { ok: true, r: { t: esc(j.t).replace(/\n/g, '<br>'), ai: 1, tier: j.grade === 'r' ? 'r' : j.grade === 'y' ? 'y' : 'g', hand: j.hand || null, a: (j.actions || []).filter(x => !WRITE[x[1]]), sug: (j.actions || []).filter(x => WRITE[x[1]]).slice(0, 1).map(x => ({ label: x[0], view: x[1] }))[0] || null, f, fAi: 1 } };
  }
  // 要「做事」的動作（送出預約、請人到府）不直接帶過去，改出揪揪建議卡，按採用才算（S85）
  const WRITE = { rb: { title: '預約師傅到府', what: '請師傅到府看現場、估施工時間' } };
  const sugCard = (m, k) => {
    const S85 = window.JJJS85, w = WRITE[m.sug.view]; if (!S85 || !S85.card || !w) return '';
    const c = { id: 'ask' + k + '-' + (S.aiSid || '').slice(0, 8), src: 's85_ask', kind: '揪問 AI 建議', role: S.me.role, title: w.title, basis: m.f ? `${m.f.q}｜${m.f.source || ''}` : '揪問 AI 對話（AI 整理）', target: m.sug.view, value: { q: m.q }, reasons: [plain(m.t).slice(0, 60)], adoptAttr: `data-aisug="${m.sug.view}"`,
      ok: { adopt: '已帶你到預約頁，選好時段送出才算預約', modify: '已帶你到預約頁，可以改時段與項目', reject: '好，這次不用' } };
    return S85.card(c, `<div class="s85g"><span class="s85l">要做的事</span><span>${esc(w.what)}</span><span class="s85l">你問的</span><span>${esc(m.q || '')}</span></div>`);
  };
  const VX = () => window.JJJVOICE;
  // 12/20 使用者「照這樣改」：找真人（門市店員）放示範帳號王小明的頭像（people.js 的 av，同登入頁）；轉客服不放；頭像整張顯示、不裁切
  const HAV = (() => { const p = (window.JJJP && JJJP.list || []).find(x => x.e === 'advisor@example.com'); return `<img class="aiavi" src="home/av/${(p && p.av) || 'advisor'}.png" alt="">`; })();
  if (!document.getElementById('aiavCss')) { const c = document.createElement('style'); c.id = 'aiavCss'; c.textContent = '.aireal.aiav{display:inline-flex;align-items:center;gap:6px;padding:0 12px 0 4px}.aiav .aiavi{width:34px;height:34px;object-fit:contain;flex:none;display:block}.tag.aiav{display:inline-flex;align-items:center;gap:6px;padding-top:3px;padding-bottom:3px;padding-left:4px;height:auto;overflow:visible}.tag.aiav .aiavi{width:28px;height:28px}'; document.head.appendChild(c); }
  if (!document.getElementById('aiCss19')) { const st = document.createElement('style'); st.id = 'aiCss19'; st.textContent = `
.ain .aitr-ai{background:#EFE3F3;color:#6B3F67;font-weight:700}
.aifold{max-height:4.8em;overflow:hidden;-webkit-mask-image:linear-gradient(#000 55%,transparent);mask-image:linear-gradient(#000 55%,transparent)}
.aimore{display:inline-flex;align-items:center;justify-content:center;background:none;border:0;padding:0 12px 0 0;min-height:36px;color:var(--brand);font:inherit;font-weight:700;cursor:pointer;width:auto;margin:0}
.aifail{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin:-4px 0 12px;color:#C0161F;font-size:.9em}
.aifail button{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 14px;border-radius:18px;border:1.5px solid var(--brand);background:#fff;color:var(--brand);font:inherit;font-weight:700;cursor:pointer;width:auto;margin:0}
.aim .s85{margin-top:10px;box-shadow:none;padding:12px}`; document.head.appendChild(st); }
  const FOLD = 70; // 超過這麼多字先收起來
  V.ai = () => {
    const role = S.me.role, L = S.aiLog || (S.aiLog = [{ me: 0, t: role === 'advisor' ? `${esc(S.me.name)}您好，我是揪揪，可以查今天的案件、某一家的進度或說明話術。` : `我是揪揪，可以查${esc(EN())}家的狀況、保固和訂單。` }]);
    const F = S.faq, chips = (SUG[role] || []).map(x => `<button class="aichip" data-aiq="${esc(x)}">${esc(x)}</button>`).concat((F || []).slice(0, 12).map(f => `<button class="aichip" data-faqid="${f.id}">${esc(f.q)}</button>`)).join('');
    return `<div class="top"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>揪問 AI</h1><button class="aireal${role === 'advisor' ? '' : ' aiav'}" data-aihand="${role === 'advisor' ? 'cs' : 'store'}|-1" aria-label="找真人，客服專線 0800-021-921">${role === 'advisor' ? '' : HAV}找真人</button></div>
      <button class="ainote" data-ainote="1" aria-expanded="${!!S.aiNote}">ⓘ 對話保存 90 天；不要輸入密碼和卡號<span>${S.aiNote ? '收起' : '詳細'}</span></button>
      ${S.aiNote ? '<div class="ainote2">・會保存：對話內容 90 天，用來改善回答<br>・不要輸入：身分證字號、信用卡號、密碼<br>・答不了：轉給你的門市店員，用同一個「問門市」</div>' : ''}
      ${VX() ? VX().bar('data-aivx') : ''}<div class="scroll aichat" id="aiS">
      ${L.map((m, k) => m.me ? `<div class="aim me"><div>${esc(m.t)}</div></div>${m.fail ? `<div class="aifail" role="alert"><span>⚠ 沒送出（網路斷線）</span><button type="button" data-airetry="${k}">重送</button></div>` : ''}` : `<div class="aim"><img src="${IMG}" alt=""><div><div class="ain">${JJJP.roles.jiujiu.n}${m.ai ? '<span class="tag aitr aitr-ai">AI 回答</span>' : m.tier ? `<span class="tag aitr aitr-${m.tier}">${TIER[m.tier]}</span>` : ''}</div>${plain(m.t).length > FOLD && !m.open ? `<div class="aifold">${m.t}</div><button type="button" class="aimore" data-aiopen="${k}" aria-expanded="false">看全部 ▾</button>` : `<div>${m.t}</div>`}${k && VX() ? VX().btnHTML(`data-aispk="${k}"`, VX().cur() === 'ai' + k) : ''}${m.sug ? sugCard(m, k) : ''}${m.f ? src(m.f) : ''}${(m.a || []).length || m.hand ? `<div class="aia">${(m.a || []).map(([l, v]) => `<button class="tag" data-go="${v}">${l} ›</button>`).join('')}${m.hand ? `<button class="tag${m.hand === 'cs' ? '' : ' aiav'}" data-aihand="${m.hand}|${k}">${m.hand === 'cs' ? '' : HAV}找真人：${m.hand === 'cs' ? '全國電子客服' : '門市店員'}</button>` : ''}</div>` : ''}${m.log && m.f && m.help == null ? `<div class="aihelp">有幫助嗎？<button class="tag" data-aihelp="${k}|1">有</button><button class="tag" data-aihelp="${k}|0">沒有</button></div>` : m.help != null ? `<div class="aihelp">${m.help ? '謝謝回饋' : '已記下，我們會改進這一題'}</div>` : ''}</div></div>`).join('')}
      ${S.aiBusy ? `<div class="aim"><img src="${IMG}" alt=""><div><div class="ain">${JJJP.roles.jiujiu.n}</div><div class="muted">查詢資料中…</div></div></div>` : ''}</div>
      <div class="aibar"><div class="aichips" aria-label="建議問題">${chips}</div><div class="aidis">回答依你的資料整理並標出處；不構成醫療判斷</div>
      <form class="aif" id="aiForm"><input id="aiQ" class="fld" placeholder="輸入問題" autocomplete="off" aria-label="輸入問題">${VX() && VX().canListen() ? VX().micHTML('data-aivx="mic"') : ''}<button class="btn" type="submit" style="margin:0;width:auto;padding:0 18px">送出</button></form></div>`;
  };
  // S50 回答分級（新莊店回饋＋社群規範共用）：g＝依資料直接回答、y＝需門市店員確認、r＝不回答，請找真人
  const TIER = { g: '直接回答', y: '需店員確認', r: '請找真人' };
  const RISK_KW = ['電線', '插座', '開關箱', '配線', '220', '瓦斯', '打孔', '承重'];
  // 12/20 使用者「修」：醫療問題固定回紅燈（C13：醫療由規則固定回覆、不交給 AI）；字詞取自 jjj-ask 的 SAFETY。
  // 不收：醫院、救護（另有常見問題與 119 規則）、診斷（「居家診斷」是服務名稱）；問產品適不適合（例：失智可以用嗎）照常見問題回答
  const MED_KW = ['血壓', '血糖', '吃藥', '用藥', '藥物', '醫生', '醫師', '失智', '中風'];
  const MED_OK = ['可以用', '能用', '適合', '能不能用'];
  function tierRule(q) {
    if (MED_KW.some(k => q.includes(k)) && !MED_OK.some(k => q.includes(k))) return { t: '揪居家不做醫療判斷，身體狀況請問醫師或藥師；可能有危險請<b>立刻撥打 119</b>。家裡哪裡容易跌倒，我可以幫你看。', a: [['開始居家評估', 'b1']], tier: 'r' };
    if (RISK_KW.some(k => q.includes(k)) && has(q, '自己', '換', '改', '拆', 'DIY', '可以')) return { t: '請不要自己改電線、插座或瓦斯管線。用電設備的裝設維修要由登記的電器承裝業與合格人員施作；可以預約師傅到府評估。', a: [['預約師傅到府', 'rb']], tier: 'r' };
    if (has(q, '資格', '符合', '能不能申請', '核准') && has(q, '長照', '1966', '補助')) return { t: '長照資格由照管專員到府評估決定，我不能幫你判斷。可以先用「1966 申請準備卡」整理資料，再由家人撥 1966。', a: [['1966 申請準備卡', 'ltc']], tier: 'r' };
    if (has(q, '報價', '估價', '打折', '算便宜') || (has(q, '多少錢') && has(q, '我家', '我媽', '我爸', '我們家'))) return { t: '你家的報價要由門市店員依現場狀況確認；公開定價我可以先說明，個別報價幫你轉給門市店員。', hand: 'store', tier: 'y' };
    if (has(q, '裝好', '裝起來', '裝完', '裝上去') && has(q, '樣子', '長怎樣', '長什麼', '看起來', '效果')) return { t: '拍照後就能看：在「揪揪居家評估」拍床邊、走廊、浴室門口 3 張，看結果第一步「看裝好的樣子」可以左右拖曳看改善前後，黃框標出要裝在哪，還能直接問我位置、材質、配色。<br><button type="button" class="btn" style="margin-top:8px" data-go="s70f">看裝好的樣子</button>', tier: 'g' }; // S125
    if (q === '預估施工時間' || has(q, '要裝多久', '施工多久', '施工時間')) return { t: '揪夜安標準安裝包約 2 小時；加裝包每項約 30～60 分鐘。實際時間以門市排程與師傅到府覆核為準。', tier: 'g' };
    return null;
  }
  async function ask(q, faqId, input, retryOf) {
    q = String(q || '').trim(); if (!q || S.aiBusy) return;
    if (q === '查剩餘保固') q = '我的保固哪些到期？';
    let me;
    if (retryOf != null && S.aiLog[retryOf]) { me = S.aiLog[retryOf]; me.fail = false; input = me.input; }
    else { me = { me: 1, t: q, input: input || 'text' }; (S.aiLog || []).push(me); }
    S.aiBusy = true; render(); scroll();
    let r = null, f = null, net = true;
    try {
      if (has(q, '119', '跌倒', '緊急', '昏倒', '救護', '沒有呼吸')) r = { t: `如果可能有危險，請<b>立刻撥打 119</b>。揪居家不取代緊急救護；門市負責事前設定與事後關心，不參與緊急處理。` };
      else if ((r = tierRule(q))) { }
      else {
        // 有「我、媽、爸、今天」這類字先查個人資料，否則先比對常見問題
        const mine = S.me.role === 'advisor' || /我|媽|爸|昨晚|今天|這個月|本月/.test(q);
        const personal = async () => faqId ? null : (S.me.role === 'advisor' ? await answerAdvisor(q) : await answerFamily(q));
        const faq = async () => { const x = faqId ? (await loadFaq()).find(y => y.id === +faqId) : (await api('/faq/match?q=' + encodeURIComponent(q))).best; return x ? { t: esc(x.a), f: x } : null; };
        r = mine ? (await personal()) || (await faq()) : (await faq()) || (await personal());
      }
    } catch (e) { r = { t: '資料讀取失敗，請稍後再試。' }; }
    // 12/19：規則答不了才交給 Gemini；網路斷線時不吞掉問題，讓使用者重送
    if (!r && !faqId) { const x = await askAI(q, input); if (!x.ok) net = false; else r = x.r; }
    if (!net) { me.fail = true; S.aiBusy = false; if (J.S.stack[J.S.stack.length - 1] === 'ai') { render(); scroll(); } return; }
    const hand = STORE_KW.some(k => q.includes(k)) ? 'store' : 'cs';
    if (!r) r = { t: '這題我找不到依據，不想亂答。要幫你轉給真人嗎？', hand, tier: 'y' };
    if (!r.tier) r.tier = /119/.test(r.t) ? 'r' : 'g';
    let logId = null; try { logId = (await api('/faq/log', { method: 'POST', body: { q, faq_id: r.f && !r.fAi ? r.f.id : null, handed: 0 } })).id; } catch (e) {}
    S.aiLog.push({ me: 0, t: r.t, a: r.a, f: r.f, hand: r.hand, log: logId, q, tier: r.tier, ai: r.ai, sug: r.sug }); S.aiBusy = false;
    const k = S.aiLog.length - 1;
    if (J.S.stack[J.S.stack.length - 1] === 'ai') { render(); scroll(); }
    // 用說的問就用說的回（自動唸開著時）
    if (input === 'voice' && VX() && VX().pref().on) VX().say(r.t, 'ai' + k);
  }
  function scroll() { const L = document.querySelectorAll('#aiS .aim'); if (L.length > 1) L[L.length - 1].scrollIntoView({ block: 'start' }); }
  const view = document.getElementById('view');
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-aigo],[data-aihide],[data-aiq],[data-aireq],[data-faqcat],[data-faqid],[data-aihand],[data-aihelp],[data-ainote],[data-aiopen],[data-aispk],[data-aivx],[data-airetry],[data-aisug],[data-s85d]'); if (!t) return;
    if (t.dataset.s85d) { const box = t.closest('[data-s85]'), sg = box && box.querySelector('[data-aisug]'); if (sg && t.dataset.s85d !== 'reject') setTimeout(() => go(sg.dataset.aisug), 0); return; } // 揪揪建議卡：紀錄由 s85.js 記，這裡只負責帶到預約頁
    e.stopPropagation();
    if (t.dataset.aisug) { setTimeout(() => go(t.dataset.aisug), 0); return; }
    if (t.dataset.aiopen) { const m = S.aiLog[+t.dataset.aiopen]; if (m) { m.open = true; render(); } return; }
    if (t.dataset.aispk) { const k = +t.dataset.aispk, m = S.aiLog[k]; if (VX().cur() === 'ai' + k) VX().stop(); else if (m) VX().say(m.t, 'ai' + k); return; }
    if (t.dataset.airetry) { const m = S.aiLog[+t.dataset.airetry]; if (m) ask(m.t, null, m.input, +t.dataset.airetry); return; }
    if (t.dataset.aivx === 'tts') { VX().setPref({ on: !VX().pref().on }); if (!VX().pref().on) VX().stop(); render(); return; }
    if (t.dataset.aivx === 'rate') { VX().setPref({ rate: +t.dataset.r }); render(); return; }
    if (t.dataset.aivx === 'mic') { VX().listen({ toast, onText: x => { const i = document.getElementById('aiQ'); if (i) { i.value = (i.value ? i.value + '，' : '') + x; i.dataset.voice = '1'; } }, onState: on => { const b = document.querySelector('[data-aivx="mic"]'); if (b) b.setAttribute('aria-pressed', on); } }); return; }
    if (t.dataset.ainote) { S.aiNote = !S.aiNote; render(); return; }
    if (t.dataset.faqcat) { S.faqCat = S.faqCat === t.dataset.faqcat ? null : t.dataset.faqcat; render(); return; }
    if (t.dataset.faqid) { const f = (S.faq || []).find(x => x.id === +t.dataset.faqid); if (f) ask(f.q, f.id); return; }
    if (t.dataset.aihelp) { const [k, v] = t.dataset.aihelp.split('|'); const m = S.aiLog[+k]; if (m) { m.help = v === '1'; api('/faq/helpful', { method: 'POST', body: { id: m.log, helpful: m.help } }).catch(() => {}); render(); } return; }
    if (t.dataset.aihand) { const [tg, k] = t.dataset.aihand.split('|'); const m = S.aiLog[+k], topic = (m && m.q) || (S.aiLog.filter(x => x.me).slice(-1)[0] || {}).t || '一般詢問'; api('/support/handoff', { method: 'POST', body: { target: tg === 'cs' ? 'cs' : 'store', topic, transcript: S.aiLog.map(x => (x.me ? '使用者：' : '揪揪：') + String(x.t).replace(/<[^>]+>/g, '')) } }).then(d => { if (m && m.log) api('/faq/log', { method: 'POST', body: { q: topic, faq_id: null, handed: 1 } }).catch(() => {}); S.aiLog.push({ me: 0, t: `已轉給<b>${esc(d.target)}</b>，對話內容一併交接，不用再講一次。${esc(d.eta)}客服專線 0800-021-921。` }); toast('客服專線 0800-021-921'); render(); scroll(); }).catch(er => toast(er.message)); return; }
    if (t.dataset.aigo) { go('ai'); loadFaq().then(() => { if (J.S.stack[J.S.stack.length - 1] === 'ai') render(); }).catch(() => {}); setTimeout(scroll, 0); }
    else if (t.dataset.aihide) { hidden = true; t.closest('.aifab').remove(); toast('已收起；回到揪居家主頁會再出現'); }
    else if (t.dataset.aiq) ask(t.dataset.aiq);
    else if (t.dataset.aireq) api('/requests', { method: 'POST', body: { kind: '請門市店員聯絡', note: t.dataset.aireq } }).then(d => toast(d.duplicate ? '已送出過，門市處理中' : '已請門市店員聯絡您')).catch(er => toast(er.message));
  }, true);
  view.addEventListener('submit', e => { if (e.target.id !== 'aiForm') return; e.preventDefault(); e.stopPropagation(); const i = document.getElementById('aiQ'); const q = i.value, v = i.dataset.voice ? 'voice' : 'text'; i.value = ''; delete i.dataset.voice; ask(q, null, v); }, true);
  // 正在唸的那一則：按鈕換成「正在唸…停」
  const voiceOn = () => window.JJJVOICE.onChange(() => { if (J.S.stack[J.S.stack.length - 1] !== 'ai') return; document.querySelectorAll('[data-aispk]').forEach(b => { b.outerHTML = window.JJJVOICE.btnHTML(`data-aispk="${b.dataset.aispk}"`, window.JJJVOICE.cur() === 'ai' + b.dataset.aispk); }); });
  if (window.JJJVOICE) voiceOn(); else if (window.JJJLAZYMAP) (window.JJJLAZYMAP.on = window.JJJLAZYMAP.on || {})['voice.js'] = voiceOn; // S130：voice.js 晚點才載，載到再接上
  window.JJJAI = { after, ask, HIDE };
})();
