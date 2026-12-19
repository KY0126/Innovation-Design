// 揪居家｜企業後台 AI 用量真實紀錄（12/19 使用者對後台揪揪 AI 示意回「照這樣改」；C13 jjj-ai-usage 後台彙總例外）
// 讀 Edge Function jjj-ai-usage（只回彙總：日期 × 功能 × 路線 × 層級的筆數、token、估算成本、延遲、轉真人、被擋；不回問句與回答）。
// 掛在兩頁：系統設定 › AI 管理（換掉示範 KPI、加「揪揪對話紀錄」、用到 AI 的地方加「揪問 AI」、模型分工）；數據分析 › AI 成效（頂端加「揪揪對話」）。
// 注意：揪問 AI 是「規則先答，答不了才送 AI」，規則在手機上就答完的不會進這份紀錄；LINE 官方帳號只用規則、不經 AI。
(function () {
  if (window.JJJAIU) return;
  const FN = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/jjj-ai-usage', PK = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_';
  const USD = 32; // 約略匯率，只用來寫「約 NT$」
  const FEAT = { ask: ['揪問 AI', 'App'], pick: ['幫我挑（跟揪揪說）', 'App'], insight: ['揪揪洞察', '企業後台'] };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n0 = n => Math.round(n || 0).toLocaleString('en-US');
  const usd = n => 'US$' + (n >= 1 ? n.toFixed(2) : n >= 0.01 ? n.toFixed(2) : n > 0 ? n.toFixed(4) : '0');
  const pct = (a, b) => b ? Math.round(a * 100 / b) + '%' : '—';
  const sec = ms => ms == null ? '—' : (ms / 1000).toFixed(1) + ' 秒';
  const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  let D = null, busy = null, chan = 'all', inp = 'all';
  const CH = { app: 'App', admin: '企業後台', line: 'LINE' };
  const chOf = r => CH[r.channel] || (FEAT[r.feature] || [])[1];
  const inOk = r => inp === 'all' || (r.input || 'text') === inp;

  function load() {
    if (D || busy) return busy || Promise.resolve(D);
    busy = fetch(FN + '?days=30', { headers: { apikey: PK, Authorization: 'Bearer ' + PK } })
      .then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(j => { D = j && Array.isArray(j.rows) ? j : { rows: [], total: {} }; return D; })
      .catch(() => { D = { rows: [], total: {}, err: 1 }; return D; }).finally(() => { busy = null; });
    return busy;
  }
  // 依功能彙總
  function agg(rows) {
    const o = { replies: 0, rule: 0, ai: 0, t1: 0, t2: 0, refused: 0, handed: 0, cost: 0, today: 0, latN: 0, latS: 0 }, td = today();
    rows.forEach(r => {
      const n = +r.replies || 0, br = +r.by_rule || 0;
      o.replies += n; o.rule += br; o.ai += n - br; if (r.route === 'ai' && +r.tier === 1) o.t1 += n - br; if (r.route === 'ai' && +r.tier === 2) o.t2 += n - br;
      o.refused += +r.refused || 0; o.handed += +r.handed || 0; o.cost += +r.cost_est || 0; if (r.day === td) o.today += +r.cost_est || 0;
      if (r.avg_latency_ms != null) { o.latN += n - br; o.latS += (+r.avg_latency_ms) * (n - br); }
    });
    o.lat = o.latN ? o.latS / o.latN : null; return o;
  }
  const rowsOf = f => (D.rows || []).filter(r => (f === 'all' || chOf(r) === f) && inOk(r));
  const segIn = () => [['all', '全部輸入'], ['voice', '用說的'], ['text', '打字']].map(([c, l]) => `<button type="button" class="b" data-aiuin="${c}" aria-pressed="${inp === c}" style="${inp === c ? 'background:#8f5d8a;color:#fff;border-color:#8f5d8a' : ''}">${l}</button>`).join('');
  const month = rows => rows.filter(r => String(r.day).slice(0, 7) === today().slice(0, 7));

  // ---------- AI 管理 ----------
  function logTable() {
    const feats = Object.keys(FEAT).filter(k => chan === 'all' || FEAT[k][1] === chan);
    const tr = (name, ch, o) => `<tr><td>${name}</td><td class="c-mu">${ch}</td><td>${n0(o.replies)}</td><td>${n0(o.ai)}</td><td>${n0(o.t1)}</td><td>${n0(o.t2)}</td><td>${n0(o.rule)}</td><td>${n0(o.refused)}</td><td>${n0(o.handed)}</td><td>${pct(o.handed, o.replies)}</td><td>${sec(o.lat)}</td><td>${usd(o.today)}</td><td>${usd(o.cost)}</td></tr>`;
    const body = feats.map(k => tr(FEAT[k][0], FEAT[k][1], agg(month(rowsOf(chan).filter(r => r.feature === k))))).join('');
    const line = chan === 'all' ? '<tr><td>LINE 官方帳號</td><td class="c-mu">LINE</td><td colspan="11" class="c-mu">只用規則回覆、不經 AI（另見「推播規則 › LINE 官方帳號狀況」）</td></tr>' : '';
    const tot = agg(month(rowsOf(chan)));
    const seg = ['all', 'App', '企業後台'].map(c => `<button type="button" class="b" data-aiu="${c}" aria-pressed="${chan === c}" style="${chan === c ? 'background:#8f5d8a;color:#fff;border-color:#8f5d8a' : ''}">${c === 'all' ? '全部' : c}</button>`).join('');
    return `<div class="ph" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">揪揪對話紀錄 <small>本月｜送到 AI 的對話（真實紀錄 jjj.ai_messages）</small><span style="margin-left:auto;display:inline-flex;gap:4px">${seg}<span style="width:10px"></span>${segIn()}</span></div>
<div class="pb" style="overflow-x:auto"><table class="t" style="font-size:13px;min-width:900px"><thead><tr><th>功能</th><th>管道</th><th>對話則數</th><th>AI 答</th><th>AI 快速答</th><th>AI 深入答</th><th>退回規則</th><th>被擋下</th><th>轉真人</th><th>轉真人比例</th><th>平均回覆</th><th>今天成本</th><th>本月成本</th></tr></thead>
<tbody>${body}${line}<tr style="font-weight:700"><td>合計</td><td></td><td>${n0(tot.replies)}</td><td>${n0(tot.ai)}</td><td>${n0(tot.t1)}</td><td>${n0(tot.t2)}</td><td>${n0(tot.rule)}</td><td>${n0(tot.refused)}</td><td>${n0(tot.handed)}</td><td>${pct(tot.handed, tot.replies)}</td><td>${sec(tot.lat)}</td><td>${usd(tot.today)}</td><td>${usd(tot.cost)}</td></tr></tbody></table>
<div class="c-mu" style="font-size:12px;margin-top:6px">揪問 AI 先用規則回答，規則答不了才送 AI，所以這裡只算送到 AI 的對話。每一則都記：功能、誰答（AI 快速答／AI 深入答／退回規則）、模型、用量（tokens）、成本、回覆時間、有沒有轉真人或被擋下；不記姓名電話。${D.err ? '<b style="color:#C0161F">　目前讀不到雲端紀錄，稍後再試。</b>' : ''}</div></div>`;
  }
  function adm(v) {
    const g = v.querySelector('.bi .g12'); if (!g || g.querySelector('[data-aiu-log]')) return;
    const kp = g.querySelectorAll(':scope > .panel.s3');
    const m = agg(month(D.rows)), all = agg(D.rows), byF = k => agg(month(D.rows.filter(r => r.feature === k))).replies;
    const K = [['本月揪揪 AI 對話', n0(m.replies) + ' 則', `揪問 AI ${n0(byF('ask'))}｜幫我挑 ${n0(byF('pick'))}｜揪揪洞察 ${n0(byF('insight'))}`],
      ['本月費用', usd(m.cost), `約 NT$${n0(m.cost * USD)}｜今天 ${usd(m.today)}｜上限 NT$1,500`],
      null,
      ['AI 答', pct(m.ai, m.replies), `退回規則 ${n0(m.rule)} 次｜被擋下 ${n0(m.refused)} 次`]];
    kp.forEach((p, i) => { const k = K[i]; if (!k) return; p.querySelector('.l').textContent = k[0]; p.querySelector('.v').textContent = k[1]; p.querySelector('.x').textContent = k[2]; p.dataset.aiuKpi = i; });
    const last = kp[kp.length - 1];
    if (last) last.insertAdjacentHTML('afterend', `<div class="panel s12" data-aiu-log>${logTable()}</div>`);
    // 用到 AI 的地方：加「揪問 AI（家人 App）」一列，次數用真實紀錄
    const tb = [...g.querySelectorAll('.panel .ph')].find(h => /用到 AI 的地方/.test(h.textContent));
    const tbody = tb && tb.parentElement.querySelector('tbody');
    if (tbody && !tbody.querySelector('[data-aiu-row]')) {
      const ref = tbody.querySelector('tr:last-child'), r = ref.cloneNode(true); r.dataset.aiuRow = '1';
      const td = r.querySelectorAll('td'); td[0].textContent = '揪問 AI（家人 App）'; td[1].textContent = 'App 揪問 AI'; td[3].textContent = '規則＋Gemini'; td[4].textContent = n0(byF('ask')); td[5].textContent = '—';
      td[2].querySelectorAll('button').forEach((b, i) => { b.style.background = i === 0 ? '#8f5d8a' : ''; b.style.color = i === 0 ? '#fff' : ''; });
      tbody.appendChild(r);
    }
    // 模型與資料：規則與兩種模型怎麼分工
    const md = [...g.querySelectorAll('.panel .ph')].find(h => /模型與資料/.test(h.textContent));
    const box = md && md.parentElement.querySelector('.pb > div > div');
    if (box && !g.querySelector('[data-aiu-split]')) box.insertAdjacentHTML('afterend', '<div data-aiu-split><span class="c-mu">分工</span>　簡單問題用規則；規則答不了交 <b>Gemini Flash-Lite</b>（快速）；要整理家裡資料才用 <b>Gemini Flash</b>（深入）</div>');
    void all;
  }

  // ---------- AI 成效 ----------
  function bars(rows) {
    const by = {}; rows.forEach(r => { const d = by[r.day] || (by[r.day] = { rule: 0, ai: 0, cost: 0, latS: 0, latN: 0 }); const n = +r.replies || 0, br = +r.by_rule || 0; d.rule += br; d.ai += n - br; d.cost += +r.cost_est || 0; if (r.avg_latency_ms != null) { d.latS += r.avg_latency_ms * (n - br); d.latN += n - br; } });
    const days = []; for (let i = 13; i >= 0; i--) days.push(new Date(Date.now() + 8 * 3600e3 - i * 864e5).toISOString().slice(0, 10));
    const mx = Math.max(1, ...days.map(d => by[d] ? by[d].rule + by[d].ai : 0)), mc = Math.max(1e-9, ...days.map(d => by[d] ? by[d].cost : 0));
    const a = days.map(d => { const x = by[d] || { rule: 0, ai: 0 }; return `<div class="aiu-r"><span>${d.slice(5).replace('-', '/')}</span><i><b style="width:${x.ai * 100 / mx}%;background:#8f5d8a"></b><b style="width:${x.rule * 100 / mx}%;background:#D20A3C"></b></i><em>AI ${x.ai}｜退回規則 ${x.rule}</em></div>`; }).join('');
    const b = days.map(d => { const x = by[d] || { cost: 0, latN: 0 }; return `<div class="aiu-r"><span>${d.slice(5).replace('-', '/')}</span><i><b style="width:${x.cost * 100 / mc}%;background:#8f5d8a"></b></i><em>${usd(x.cost)}｜${x.latN ? sec(x.latS / x.latN) : '—'}</em></div>`; }).join('');
    return [a, b];
  }
  function eff(v) {
    if (v.querySelector('[data-aiu-eff]')) return;
    const R = rowsOf(chan), d14 = R.filter(r => r.day >= new Date(Date.now() + 8 * 3600e3 - 13 * 864e5).toISOString().slice(0, 10)), o = agg(d14), [a, b] = bars(d14);
    const seg = ['all', 'App', '企業後台'].map(c => `<button type="button" class="b" data-aiu="${c}" aria-pressed="${chan === c}" style="${chan === c ? 'background:var(--brand);color:#fff;border-color:var(--brand)' : ''}">${c === 'all' ? '全部' : c}</button>`).join('');
    const K = [['AI 答', pct(o.ai, o.replies), `${n0(o.ai)} 則｜快速 ${n0(o.t1)}、深入 ${n0(o.t2)}`], ['退回規則', pct(o.rule, o.replies), `${n0(o.rule)} 則｜AI 沒把握或沒回應`], ['每日成本', usd(o.cost / 14), `近 14 天平均｜今天 ${usd(o.today)}`], ['平均回覆時間', sec(o.lat), 'AI 回答（不含規則）'], ['轉真人', pct(o.handed, o.replies), `${n0(o.handed)} 則｜被擋下 ${n0(o.refused)} 則`]];
    v.insertAdjacentHTML('afterbegin', `<section data-aiu-eff style="margin-bottom:14px"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px"><b style="font-size:16px">揪揪對話</b>${seg}<span style="width:6px"></span>${segIn()}<span class="c-mu" style="font-size:13px">近 14 天｜真實紀錄（jjj.ai_messages）｜只算送到 AI 的對話</span></div>
<section class="lk" style="grid-template-columns:repeat(5,minmax(0,1fr))">${K.map(([l, n, x]) => `<div class="panel kpi" style="padding:16px"><div class="l">${l}</div><div class="n">${n}</div><div class="c-mu" style="font-size:12.5px">${x}</div></div>`).join('')}</section>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px"><div class="panel"><div class="ph">每天誰答的 <small>AI、退回規則</small></div><div class="pb"><div class="aiu-lg"><i style="background:#8f5d8a"></i>AI　<i style="background:#D20A3C"></i>退回規則</div>${a}</div></div><div class="panel"><div class="ph">每日成本與回覆時間 <small>上限 NT$1,500／月</small></div><div class="pb">${b}</div></div></div>
${D.err ? '<div class="c-mu" style="margin-top:6px;color:#C0161F">目前讀不到雲端紀錄，稍後再試。</div>' : ''}<div style="margin-top:14px;font-weight:700">AI 建議採用</div></section>`);
  }

  if (!document.getElementById('aiuCss')) { const s = document.createElement('style'); s.id = 'aiuCss'; s.textContent = '.aiu-r{display:grid;grid-template-columns:44px 1fr 150px;gap:8px;align-items:center;font-size:12.5px;margin:4px 0}.aiu-r i{display:flex;height:14px;background:#F2EEF1;border-radius:3px;overflow:hidden}.aiu-r i b{display:block;height:100%}.aiu-r em{font-style:normal;color:var(--mu,#6F6670);text-align:right}.aiu-lg{font-size:12.5px;margin-bottom:6px}.aiu-lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin:0 4px 0 0;vertical-align:-1px}[data-aiu],[data-aiuin]{text-align:center}'; document.head.appendChild(s); }

  // tab：目前分頁；v：#view
  function after(tab, v) {
    if (tab !== 'aiadm' && tab !== 'aieff') return;
    const go = () => { if (!v.isConnected) return; if (tab === 'aiadm') adm(v); else eff(v); };
    if (D) go(); else load().then(go);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-aiu],[data-aiuin]'); if (!b || !D) return;
    if (b.dataset.aiuin) inp = b.dataset.aiuin; else chan = b.dataset.aiu; const v = document.getElementById('view');
    const lg = v.querySelector('[data-aiu-log]'); if (lg) lg.innerHTML = logTable();
    const ef = v.querySelector('[data-aiu-eff]'); if (ef) { ef.remove(); eff(v); }
  });
  // #view 換內容時看是哪一頁（AI 管理：子分頁「AI 管理」；AI 成效：標題「AI 成效」）
  function watch() {
    const v = document.getElementById('view'); if (!v) return;
    let t = 0;
    const chk = () => { clearTimeout(t); t = setTimeout(() => {
      const cur = v.querySelector('.subt button[aria-current="page"]'), title = (document.getElementById('title') || {}).textContent || '';
      if (cur && cur.textContent.trim() === 'AI 管理' && v.querySelector('.bi .g12')) after('aiadm', v);
      else if (/^AI 成效/.test(title.trim()) && v.querySelector('.lk')) after('aieff', v);
    }, 60); };
    new MutationObserver(chk).observe(v, { childList: true }); chk();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  window.JJJAIU = { after, load, agg };
})();
