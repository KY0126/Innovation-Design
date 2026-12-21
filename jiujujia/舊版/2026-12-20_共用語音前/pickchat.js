// 揪居家｜S82 幫我挑：點選作答＋跟揪揪說（2026/12/15 使用者第 4 版「照這樣改」）
// - 兩種作答方式寫進同一組 4 個欄位（S.svq.who／worry／room／mob），最後停在同一張摘要確認卡，按「看建議」才算確認。
// - 跟揪揪說是互動討論：不照題目順序、揪揪主動反問並說為什麼、可以反問揪揪、對話中出方案小卡；不顯示進度，揪揪在你的話裡畫重點。
// - 規則（本檔 rule()）永遠可用；後端 Edge Function jjj-pick-chat 有 GEMINI_API_KEY 時改用 Gemini，同時把對話記進 jjj.ai_sessions／ai_messages，
//   確認卡的採用／修改記進 jjj.ai_suggestions（12/15 使用者同意 Demo 例外：只送示範戶資料）。後端沒回應時照樣用規則。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, V, esc, render } = J;
  const go = v => { S.stack.push(v); render(); };
  const toast = t => J.toast && J.toast(t);
  const FN = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/jjj-pick-chat', KEY = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_';
  const IMG = 'home/jiujiu_ai.png';
  const WHO = ['長輩獨居', '兩老同住', '有寵物', '新婚或剛搬家'];
  const ROOM = ['臥室到浴室', '廚房', '客廳', '洗衣陽台', '不確定'];
  const MOB = ['可以自己走', '會扶牆或家具', '要用拐杖', '需要人攙扶'];
  const PFX = { 揪夜安: 'night', 揪食光: 'food', 揪團聚: 'tv', 揪清爽: 'wash', 揪全家: 'all' };
  const SC = () => window.JJJSC || [];
  const pk = c => PFX[(c.k || '').split('｜')[0]];
  // 「最擔心」選項：與點選作答同一份（去重後的情境），值是 SC 的索引
  const WOR = () => { const seen = {}, out = []; SC().forEach((c, i) => { if (!seen[c.t]) { seen[c.t] = 1; out.push([i, c.t, pk(c)]); } }); return out; };
  const firstWorry = k => (WOR().find(w => w[2] === k) || [])[0];

  // ---------- 規則：把一句話對應到 4 個欄位、畫重點、決定下一句 ----------
  const KW = {
    who: [[/自己住|獨居|一個人住|一個人/, '長輩獨居'], [/兩老|兩個人住|爸媽一起|跟我爸|夫妻/, '兩老同住'], [/狗|貓|寵物/, '有寵物'], [/新婚|剛搬|新家/, '新婚或剛搬家']],
    worry: [[/晚上|半夜|夜裡|起來上廁所|上廁所|起夜|跌倒|滑倒|很暗|太暗|浴室|走道|開關/, 'night'], [/煮|瓦斯|爐|廚房|冰箱|忘記關火|菜/, 'food'], [/視訊|電視|客廳|太熱|冷氣|中暑/, 'tv'], [/洗衣|熱水器|曬衣|濕衣|陽台/, 'wash']],
    room: [[/臥室|浴室|廁所|走道|床/, '臥室到浴室'], [/廚房/, '廚房'], [/客廳/, '客廳'], [/洗衣|陽台/, '洗衣陽台']],
    mob: [[/拐杖|助行器/, '要用拐杖'], [/攙扶|扶著她|扶著他|輪椅|要人扶|需要人扶/, '需要人攙扶'], [/自己走|走得動|不用扶|不太需要扶|走路還好|很健康/, '可以自己走'], [/扶牆|扶家具|扶東西|會扶/, '會扶牆或家具']]
  };
  const HL = /自己住|獨居|一個人住|兩老|寵物|新婚|剛搬|晚上會起來上廁所|起來上廁所|半夜|起夜|跌倒|滑倒|很暗|太暗|走道比較暗|走道|開關在裡面|開關|浴室|廚房|忘記關火|瓦斯|客廳|太熱|熱水器|曬衣|拐杖|攙扶|扶牆|自己走/g;
  function highlights(t) { const out = []; let m; HL.lastIndex = 0; while ((m = HL.exec(t))) { if (!out.some(x => x.includes(m[0]))) out.push(m[0]); } return out.filter((x, i) => !out.some((y, j) => j !== i && y.length > x.length && y.includes(x))); }
  function parse(t) {
    const set = { who: [], worry: [], room: [], mob: [] };
    KW.who.forEach(([r, v]) => { if (r.test(t)) set.who.push(v); });
    KW.worry.forEach(([r, k]) => { if (r.test(t)) { const i = firstWorry(k); if (i !== undefined && !set.worry.includes(i)) set.worry.push(i); } });
    KW.room.forEach(([r, v]) => { if (r.test(t) && !set.room.includes(v)) set.room.push(v); });
    KW.mob.forEach(([r, v]) => { if (r.test(t) && !set.mob.length) set.mob.push(v); });
    return set;
  }
  const missing = q => ['who', 'worry', 'room', 'mob'].filter(k => !(q[k] && q[k].length));
  // 揪揪問下一件事：每個問題都說為什麼要問
  const ASK = {
    who: ['家裡現在是誰住呢？長輩自己住、兩老一起，還是有養寵物？', '同住的人不同，夜裡誰能幫忙也不同。', WHO],
    worry: ['最讓你放心不下的是哪件事？例如半夜起來上廁所、忘記關火，或夏天客廳太熱。', '先改最擔心的地方，錢花在刀口上。', null],
    room: ['想先從哪個空間開始？臥室到浴室、廚房、客廳，還是洗衣陽台？', '一次先做一段路，師傅半天就能裝好。', ROOM.slice(0, 4)],
    mob: ['長輩走路需要協助嗎？', '如果會扶牆或用拐杖，扶手可能比止滑墊更該先做。', MOB]
  };
  function card(q) {
    const w = (q.worry || []).map(i => SC()[i]).filter(Boolean).map(pk), r = q.room || [];
    if (w.includes('night') || r.includes('臥室到浴室')) return { k: 'night', t: '揪夜安組合包｜$3,399 起', s: '可選夜燈組、夜燈＋防滑組、夜燈＋防滑＋扶手組' };
    const k = w.find(x => x && x !== 'night') || ({ 廚房: 'food', 客廳: 'tv', 洗衣陽台: 'wash' })[r[0]];
    const p = k && window.JJJPLAN && JJJPLAN.find(k); return p ? { k, t: p.n + '｜' + p.price, s: p.s } : null;
  }
  // 回答使用者的反問（先規則，答不了就交給後端或請店員）
  function answer(t, q) {
    if (/扶手.*止滑|止滑.*扶手/.test(t)) return '兩個解決不同的事：止滑墊防踩滑，扶手幫起身和站穩。' + (missing(q).includes('mob') ? '媽媽起身時會扶牆或扶家具嗎？' : '');
    if (/為什麼推薦|為什麼先/.test(t)) return '因為你說的情況多半發生在半夜到浴室這段路，暗、滑、沒地方扶，最容易跌倒；先把這段路顧好，效果最明顯。';
    if (/便宜|預算|多少錢|價格/.test(t)) return '揪夜安可以先從夜燈組開始，組合價 $3,399 起；之後要加防滑、扶手再升級，不用一次買齊。';
    if (/夜燈|燈/.test(t) && /\?|？|嗎|哪/.test(t)) return '走道建議用感應夜燈，腳一落地就亮，不用摸開關；浴室開關在裡面的話，門口也放一顆。';
    if (/廚房/.test(t) && /\?|？|嗎/.test(t)) return '廚房可以加揪食光：IH 爐或熄火保護、煙霧與瓦斯偵測，每月加 200 元。';
    return '';
  }
  function rule(text, q) {
    const set = parse(text), hl = highlights(text), next = { ...q };
    ['who', 'worry', 'room', 'mob'].forEach(k => { set[k].forEach(v => { next[k] = (next[k] || []).slice(); if (k === 'mob') next[k] = [v]; else if (!next[k].includes(v)) next[k].push(v); }); });
    const added = (next.room || []).filter(v => !(q.room || []).includes(v) && v !== '臥室到浴室' && (q.room || []).length);
    const ans = answer(text, next), miss = missing(next), got = hl.length || ['who', 'worry', 'room', 'mob'].some(k => set[k].length);
    let reply = ans;
    if (!reply) {
      if (/暗/.test(text) && !/走道|浴室裡|房間/.test(text) && !(q.asked || []).includes('dark')) { reply = '半夜起床最常出事的就是這段路。我想多問一點：暗的是臥室到浴室的走道，還是浴室裡面？兩種要裝的燈不一樣。'; next.asked = (q.asked || []).concat('dark'); }
      else if (/走道/.test(text) && /開關/.test(text)) reply = '那走道可以裝感應夜燈，腳一落地就亮，不用摸開關。' + (miss.includes('mob') ? '想跟你討論一件事：媽媽起身時會扶東西嗎？如果會，扶手可能比止滑墊更該先做，你覺得呢？' : '');
      else if (miss.length) { const a = ASK[miss[0]]; reply = (added.length ? `好，我把「${added.join('、')}」也畫進重點。` : got ? '了解。' : '') + a[0] + '（' + a[1] + '）'; }
      else if (added.length) reply = `好，我把「${added.join('、')}」也畫進重點。建議裡會多一個方案，你可以按「整理成建議」看看。`;
      else reply = '我大概了解了。你可以再跟我聊聊，或按「整理成建議」看我幫你畫的重點。';
    } else if (miss.length && !/？$/.test(reply)) { reply += ASK[miss[0]][0]; }
    const a = miss.length ? ASK[miss[0]] : null;
    const chips = (miss[0] === 'mob' ? ['會扶牆', '不太需要扶', '要用拐杖'] : a && a[2] ? a[2].slice(0, 3) : miss[0] === 'worry' ? WOR().slice(0, 3).map(w => w[1]) : []).concat('整理成建議');
    return { reply, highlights: hl, set: next, chips, card: (/扶手|止滑|開關|走道/.test(text) || !miss.length) ? card(next) : null, via: 'rule' };
  }

  // ---------- 狀態 ----------
  const Q = () => S.svq || (S.svq = { step: 0, who: [], worry: [], room: [], mob: [], manual: true });
  const C = () => { const q = Q(); if (!q.chat) q.chat = { log: [], chips: [], sid: (crypto.randomUUID ? crypto.randomUUID() : 'demo-' + Date.now()), hlTip: false }; if (!q.src) q.src = {}; return q.chat; };
  function first() {
    const c = C(); if (c.log.length) return;
    const nm = (S.me && S.me.name) ? esc(S.me.name) + '，' : '';
    c.log.push({ me: 0, t: nm + '長輩家最近有沒有讓你擔心的事？想到什麼說什麼就好，也可以直接問我。' });
    c.chips = ['我媽自己住，晚上會起來上廁所', '廚房常忘記關火', '夏天客廳很熱'];
  }

  // ---------- 後端（Gemini 由 Edge Function 呼叫；這裡只送示範戶資料） ----------
  async function call(body) {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(FN, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body) });
      return r.ok ? await r.json() : null;
    } catch (e) { return null; } finally { clearTimeout(tm); }
  }
  const known = q => ({ who: q.who || [], worry: (q.worry || []).map(i => (SC()[i] || {}).t).filter(Boolean), room: q.room || [], mob: q.mob || [] });
  const options = () => ({ who: WHO, worry: WOR().map(w => w[1]), room: ROOM, mob: MOB });
  async function send(text, voice) {
    text = (text || '').trim(); if (!text) return;
    const q = Q(), c = C();
    if (text === '整理成建議') { q.mode = 'sum'; render(); return; }
    c.log.push({ me: 1, t: text }); c.busy = true; c.chips = []; render();
    const r = rule(text, q);
    const res = await call({ action: 'chat', sid: c.sid, demo: true, text, known: known(q), options: options(), history: c.log.slice(-10).map(m => ({ role: m.me ? 'user' : 'jiujiu', t: m.t })), rule: { reply: r.reply, highlights: r.highlights, set: known(r.set), chips: r.chips } });
    let out = r;
    if (res && res.reply && res.via === 'gemini') {
      // Gemini 回的欄位值只能是選項裡的字；轉回點選作答用的值
      const set = { ...q }, wt = WOR();
      ['who', 'room', 'mob'].forEach(k => { const v = (res.set && res.set[k] || []).filter(x => options()[k].includes(x)); if (v.length) set[k] = k === 'mob' ? [v[0]] : Array.from(new Set((q[k] || []).concat(v))); });
      const wv = (res.set && res.set.worry || []).map(t => (wt.find(w => w[1] === t) || [])[0]).filter(x => x !== undefined); if (wv.length) set.worry = Array.from(new Set((q.worry || []).concat(wv)));
      out = { reply: res.reply, highlights: (res.highlights || []).filter(h => h && text.includes(h)), set, chips: (res.chips || []).slice(0, 3).concat('整理成建議'), card: res.card && res.card.k ? card(set) : null, via: 'gemini' };
    }
    ['who', 'worry', 'room', 'mob'].forEach(k => { if (JSON.stringify(out.set[k] || []) !== JSON.stringify(q[k] || [])) q.src[k] = 'chat'; q[k] = out.set[k] || []; });
    if (out.set.asked) q.asked = out.set.asked;
    const me = c.log[c.log.length - 1]; me.hl = out.highlights; if (out.highlights.length && !c.hlTip) { me.tip = 1; c.hlTip = true; }
    c.log.push({ me: 0, t: out.reply, card: out.card, via: out.via }); c.chips = out.chips; c.busy = false; c.via = out.via;
    render(); setTimeout(() => { const s = document.getElementById('pkS'); if (s) s.scrollTop = s.scrollHeight; }, 30);
    if (voice && TTS.on()) TTS.say(c.log.length - 1);
  }

  // ---------- 12/19 揪揪朗讀：瀏覽器內建 speechSynthesis（不送雲端）；用說的問就自動唸，每則也能按「唸給我聽」 ----------
  const TTS = (() => {
    const ok = () => 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
    const K = 'jjj_tts_v1';
    const get = () => { try { return Object.assign({ on: true, rate: 0.85 }, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) { return { on: true, rate: 0.85 }; } };
    const put = o => { try { localStorage.setItem(K, JSON.stringify(Object.assign(get(), o))); } catch (e) {} };
    let cur = -1;
    const voice = () => { const v = speechSynthesis.getVoices() || []; return v.find(x => /zh[-_]TW/i.test(x.lang)) || v.find(x => /^zh/i.test(x.lang)) || null; };
    const paint = () => document.querySelectorAll('.pkspk').forEach(b => { const on = +b.dataset.i === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = on ? '<i class="pkbars" aria-hidden="true"><b></b><b></b><b></b></i>正在唸…<span class="pkstop">停</span>' : '🔊 唸給我聽'; });
    function stop() { if (ok()) speechSynthesis.cancel(); cur = -1; paint(); }
    function say(i) {
      const m = C().log[i]; if (!ok() || !m || m.me) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(m.t || '').replace(/[｜|]/g, '，'));
      u.lang = 'zh-TW'; u.rate = get().rate; const v = voice(); if (v) u.voice = v;
      u.onend = u.onerror = () => { if (cur === i) { cur = -1; paint(); } };
      cur = i; paint(); speechSynthesis.speak(u);
    }
    // iPhone 要在使用者手勢裡先唸一次（空字串）才允許之後自動唸
    function warm() { if (!ok()) return; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }
    return { ok, get, put, say, stop, warm, on: () => ok() && get().on, cur: () => cur };
  })();
  window.JJJTTS = TTS;
  const ttsBar = () => { if (!TTS.ok()) return ''; const o = TTS.get(); return `<div class="pktts"><div><b>🔊 揪揪自動唸出回答</b><div class="rs">用說的問，就用說的回；語速 <button type="button" data-pk="rate" data-r="0.7" aria-pressed="${o.rate < 0.8}">慢</button>｜<button type="button" data-pk="rate" data-r="0.9" aria-pressed="${o.rate >= 0.8}">正常</button></div></div><button type="button" class="pksw" role="switch" data-pk="tts" aria-checked="${o.on}" aria-label="揪揪自動唸出回答"><i></i></button></div>`; };

  // ---------- 畫面 ----------
  const mark = (t, hl) => { let h = esc(t); (hl || []).forEach(w => { const e = esc(w); h = h.split(e).join(`<mark class="pkhl">${e}</mark>`); }); return h; };
  const seg = m => S.big ? '' : `<div class="seg pkseg" role="group" aria-label="作答方式"><button type="button" data-pk="tap" aria-pressed="${m !== 'chat' && m !== 'sum'}">點選作答</button><button type="button" data-pk="chat" aria-pressed="${m === 'chat' || m === 'sum'}">跟揪揪說</button></div>`;
  function chatView() {
    const c = C(); first();
    const bot = (m, i) => `<div class="aim"><img src="${IMG}" alt=""><div><div class="ain">揪揪</div><div>${esc(m.t)}</div>${TTS.ok() ? `<button type="button" class="pkspk${TTS.cur() === i ? ' on' : ''}" data-pk="spk" data-i="${i}" aria-pressed="${TTS.cur() === i}">${TTS.cur() === i ? '<i class="pkbars" aria-hidden="true"><b></b><b></b><b></b></i>正在唸…<span class="pkstop">停</span>' : '🔊 唸給我聽'}</button>` : ''}${m.card ? `<div class="pkpc"><b>${esc(m.card.t)}</b><div class="rs">${esc(m.card.s)}</div><div class="acts"><button type="button" data-pksay="為什麼推薦${esc(m.card.t.split('｜')[0])}？">為什麼推薦</button><button type="button" data-pksay="有沒有便宜一點的？">換便宜一點</button></div></div>` : ''}</div></div>`;
    const me = m => `<div class="aim me"><div>${mark(m.t, m.hl)}</div></div>${m.tip ? '<div class="pktip">揪揪幫你畫了重點，最後整理給你確認</div>' : ''}`;
    return `${J.hdr('幫我挑')}${seg('chat')}${ttsBar()}<div class="scroll aichat" id="pkS">${c.log.map((m, i) => m.me ? me(m) : bot(m, i)).join('')}${c.busy ? `<div class="aim"><img src="${IMG}" alt=""><div><div class="ain">揪揪</div><div class="muted">想一下…</div></div></div>` : ''}</div>
      <div class="aibar" style="padding:0"><div class="aichips" aria-label="建議回答">${(c.chips || []).map(x => `<button type="button" class="aichip" data-pksay="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
      <form class="pkin" id="pkForm"><input id="pkQ" class="fld" placeholder="回答或反問揪揪" autocomplete="off" aria-label="回答或反問揪揪"><button type="button" class="pkmic" data-pk="mic" aria-label="用說的輸入" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M9 21h6"/></svg></button><button class="btn" type="submit" style="margin:0;width:auto;padding:0 16px;min-height:44px">送出</button></form>`;
  }
  const LAB = { who: '家裡住著誰', worry: '最擔心', room: '先改哪裡', mob: '走路' };
  const val = (q, k) => { const a = q[k] || []; if (!a.length) return '<span class="muted">還沒聊到</span>'; return esc((k === 'worry' ? a.map(i => (SC()[i] || {}).t).filter(Boolean) : a).join('、')); };
  function sumView() {
    const q = Q(), miss = missing(q);
    return `${J.hdr('幫我挑')}${seg('sum')}<div class="scroll" style="padding-top:8px"><div class="pad"><b style="font-size:1.15em;display:block;margin:4px 4px 4px">揪揪整理好了，請確認</b><div class="muted" style="margin:0 4px 10px">揪揪只幫你填草稿，按「看建議」才算確認</div></div>
      <div class="card pksum" style="width:calc(100% - 40px)">${['who', 'worry', 'room', 'mob'].map((k, i) => `<div class="pkrow"><span class="k">${LAB[k]}</span><span class="v">${val(q, k)}${q[k] && q[k].length ? `<span class="src">${q.src && q.src[k] === 'tap' ? '點選' : '對話'}</span>` : ''}</span><button type="button" data-pkedit="${i}">修改</button></div>`).join('')}</div>
      ${miss.length ? `<div class="pad muted" style="font-size:.88em">還有 ${miss.length} 件事沒聊到，也可以直接看建議；或<button type="button" class="zlink" data-pk="chat" style="color:var(--brand);min-height:44px">回去跟揪揪聊</button></div>` : ''}</div>
      <div class="pad" style="padding-bottom:12px;background:var(--bg);display:flex;gap:8px"><button type="button" class="btn ghost" data-pk="tap" style="margin:0;min-height:44px">改回點選</button><button type="button" class="btn" data-pk="ok" style="margin:0;min-height:44px">看建議</button></div>`;
  }
  // 包住原本的幫我挑與推薦方案頁
  const oSvq = V.svq, oSvr = V.svr;
  V.svq = () => {
    const html = oSvq(), q = Q();
    if (!q.manual && S.hh && S.hh.assessment) return html; // 有評估時先看評估建議（原本流程）
    if (q.mode === 'chat') return chatView();
    if (q.mode === 'sum') return sumView();
    return html.replace(/(<div class="scroll")/, seg('tap') + '$1');
  };
  V.svr = () => {
    const html = oSvr(), q = S.svq;
    if (!q || !q.chat || !q.chat.log.length) return html;
    const box = `<div class="pkdis"><div class="aim"><img src="${IMG}" alt=""><div><div class="ain">揪揪</div><div>這是依你們剛才聊的內容排的。想調整嗎？</div></div></div><div class="aichips" style="padding:0 0 8px"><button type="button" class="aichip" data-pkdis="預算 5,000 內">預算 5,000 內</button><button type="button" class="aichip" data-pkdis="為什麼先做臥室到浴室？">為什麼先做臥室到浴室</button><button type="button" class="aichip" data-pkdis="也想顧廚房">也想顧廚房</button></div><button type="button" class="btn ghost" data-pkdis="" style="margin:0;min-height:44px">跟揪揪討論這個建議</button></div>`;
    return html.replace(/(<div class="scroll"[^>]*>)/, '$1' + box);
  };

  // ---------- 操作 ----------
  let rec = null;
  // 12/16 S90：先用 getUserMedia 叫出瀏覽器的「允許使用麥克風」詢問（有些手機瀏覽器直接開語音辨識不會問，按了沒反應）
  async function askMic() {
    const md = navigator.mediaDevices; if (!md || !md.getUserMedia) return true;
    try { const s = await md.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); return true; }
    catch (e) { toast(e && e.name === 'NotAllowedError' ? '麥克風權限被關掉了：請到瀏覽器網址列旁的設定打開麥克風，或直接打字' : '這支手機的麥克風打不開，請直接打字'); return false; }
  }
  async function mic(btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast('這支手機的瀏覽器不能語音輸入，請直接打字'); return; }
    if (rec) { rec.stop(); return; }
    TTS.warm();
    if (!(await askMic())) return;
    rec = new SR(); rec.lang = 'zh-TW'; rec.interimResults = false;
    rec.onresult = e => { const t = Array.from(e.results).map(r => r[0].transcript).join(''); const el = document.getElementById('pkQ'); if (el) { el.value = (el.value ? el.value + '，' : '') + t; el.dataset.voice = '1'; } };
    rec.onerror = e => toast(e && e.error === 'not-allowed' ? '麥克風權限被關掉了：請到瀏覽器網址列旁的設定打開麥克風，或直接打字' : '沒聽清楚，再說一次或直接打字');
    rec.onend = () => { rec = null; const b = document.querySelector('.pkmic'); if (b) b.setAttribute('aria-pressed', 'false'); };
    try { rec.start(); btn.setAttribute('aria-pressed', 'true'); } catch (e) { rec = null; }
  }
  async function confirm() {
    const q = Q(), c = q.chat;
    if (c && c.log.length) call({ action: 'confirm', sid: c.sid, demo: true, known: known(q), src: q.src || {} });
    q.mode = 'tap'; q.step = 3; go('svr');
  }
  const view = document.getElementById('view');
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-pk],[data-pksay],[data-pkedit],[data-pkdis]'); if (!t) return;
    e.stopPropagation(); const d = t.dataset, q = Q();
    if (d.pk === 'tap') { q.mode = 'tap'; render(); return; }
    if (d.pk === 'chat') { q.mode = 'chat'; render(); setTimeout(() => { const s = document.getElementById('pkS'); if (s) s.scrollTop = s.scrollHeight; }, 30); return; }
    if (d.pk === 'mic') { mic(t); return; }
    if (d.pk === 'spk') { const i = +d.i; if (TTS.cur() === i) TTS.stop(); else TTS.say(i); return; }
    if (d.pk === 'tts') { const on = !TTS.get().on; TTS.put({ on }); if (!on) TTS.stop(); t.setAttribute('aria-checked', on); return; }
    if (d.pk === 'rate') { TTS.put({ rate: +d.r }); t.parentNode.querySelectorAll('[data-pk=rate]').forEach(b => b.setAttribute('aria-pressed', b === t)); return; }
    if (d.pk === 'ok') { confirm(); return; }
    if (d.pkedit !== undefined) { q.mode = 'tap'; q.step = +d.pkedit; q.editFromSum = true; render(); return; }
    if (d.pksay !== undefined) { send(d.pksay); return; }
    if (d.pkdis !== undefined) { const i = S.stack.lastIndexOf('svq'); if (i >= 0) S.stack = S.stack.slice(0, i + 1); else S.stack.push('svq'); q.mode = 'chat'; render(); if (d.pkdis) send(d.pkdis); return; }
  }, true);
  view.addEventListener('submit', e => { if (e.target.id !== 'pkForm') return; e.preventDefault(); const el = document.getElementById('pkQ'); const v = el ? el.value : ''; const voice = !!(el && el.dataset.voice); if (el) { el.value = ''; delete el.dataset.voice; } send(v, voice); }, true);
  // 點選作答改到的欄位標「點選」；從確認卡按修改進來，按到最後一題回確認卡
  document.addEventListener('click', e => {
    const t = e.target.closest('#view [data-svqo],#view [data-svqn="next"]'); if (!t) return; const q = Q();
    if (t.dataset.svqo) { const n = +t.dataset.svqo.split('|')[0]; if (!q.src) q.src = {}; q.src[['who', 'worry', 'room', 'mob'][n]] = 'tap'; }
    if (t.dataset.svqn === 'next' && q.editFromSum) { e.stopImmediatePropagation(); q.editFromSum = false; q.mode = 'sum'; render(); }
  }, true);

  const st = document.createElement('style'); st.id = 'pkCss';
  st.textContent = `.pkseg{margin:10px 16px 6px}.pkseg button{min-height:44px;font-weight:700}
.pkhl{background:linear-gradient(transparent 55%,#FFE58A 55%);color:inherit;padding:0 1px}
.pktip{font-size:12.5px;color:#8A8580;margin:-4px 6px 14px auto;width:fit-content}
.pkpc{margin-top:8px;border:1.5px solid var(--line);border-radius:12px;padding:10px;background:#fff}.pkpc b{display:block}.pkpc .rs{font-size:.88em;color:#5A5560;margin:2px 0 8px}
.pkpc .acts{display:flex;gap:6px}.pkpc .acts button{flex:1;min-height:40px;border:1.5px solid var(--line);border-radius:20px;background:#fff;font:inherit;font-size:.88em;text-align:center;display:flex;align-items:center;justify-content:center}
.pkin{display:flex;gap:6px;align-items:center;padding:8px 12px 12px;background:var(--card)}.pkin input{flex:1;min-height:44px;margin:0;min-width:0}
.pkmic{flex:none;width:44px;height:44px;border-radius:50%;border:1.5px solid #d6d0d3;color:#4a4347;background:#fff;display:flex;align-items:center;justify-content:center;padding:0;margin:0;cursor:pointer}
.pktts{margin:0 16px 8px;padding:10px 12px;border-radius:12px;background:#FFF6E5;display:flex;align-items:center;gap:10px}.pktts>div{flex:1;min-width:0;font-size:15px}.pktts .rs{font-size:13px;color:#6b6468;margin-top:2px}.pktts .rs button{border:0;background:none;padding:4px 2px;font:inherit;color:#6b6468;cursor:pointer;min-height:32px}.pktts .rs button[aria-pressed=true]{color:#D4003C;font-weight:700}
.pksw{flex:none;width:52px;height:30px;border-radius:15px;border:0;background:#c9c2c6;position:relative;padding:0;cursor:pointer}.pksw i{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}.pksw[aria-checked=true]{background:#D4003C}.pksw[aria-checked=true] i{left:25px}
.pkspk{display:inline-flex;align-items:center;gap:6px;margin-top:8px;min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid #D4003C;background:#fff;color:#D4003C;font-weight:700;font-size:15px;cursor:pointer}.pkspk.on{background:#D4003C;color:#fff}.pkstop{margin-left:10px;padding-left:10px;border-left:1px solid rgba(255,255,255,.5)}
.pkbars{display:inline-flex;gap:2px;align-items:flex-end;height:14px}.pkbars b{width:3px;background:currentColor;border-radius:1px;animation:pkbar .9s ease-in-out infinite}.pkbars b:nth-child(1){height:6px}.pkbars b:nth-child(2){height:12px;animation-delay:.15s}.pkbars b:nth-child(3){height:9px;animation-delay:.3s}@keyframes pkbar{50%{transform:scaleY(.5)}}@media (prefers-reduced-motion:reduce){.pkbars b{animation:none}}
.pkmic[aria-pressed=true]{background:#D4003C;border-color:#D4003C;color:#fff;box-shadow:0 0 0 3px #FDE7EC}
.pkrow{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-top:1px solid var(--line)}.pkrow:first-child{border-top:0}
.pkrow .k{color:#8A8580;font-size:.9em;min-width:78px}.pkrow .v{flex:1;font-weight:700}
.pkrow .src{font-size:.78em;color:#8A8580;border:1px solid #ccc;border-radius:6px;padding:0 5px;margin-left:4px;font-weight:400;white-space:nowrap}
.pkrow button{border:0;background:none;color:var(--brand);font-weight:700;min-height:44px;min-width:44px;text-align:center}
.pkdis{margin:0 20px 12px;border:1.5px solid var(--line);border-radius:14px;padding:12px;background:#fff}.pkdis .aim{margin-bottom:6px}`;
  document.head.appendChild(st);
  window.JJJPICK = { rule, parse, highlights, send };
})();
