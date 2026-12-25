// 揪居家｜S109 社群公開數據（12/18 K.Y.「照這樣改」示意 v3）
// 放「行銷與成長 › 活動與文案」的分頁，歸因旁邊。讀 Supabase Edge Function social-public（每天台北 0:00 存一筆快照）：
// 全國電子 YouTube（Data API）＋IG（Business Discovery）公開數字，與依 10 類商品分組的競品。
// 只有公開彙總與公開影片／貼文的數字，不含留言內容與個人資料；金鑰只在 Supabase secrets，後台拿不到。
// 「廣告」是推估（觀看很高、讚很少），門檻存本機 jjj_sp（Demo），總部可改；競品名單隱藏也存在這裡。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const URL = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/social-public';
  const KEY = 'jjj_sp';
  const P = '#8f5d8a', R = '#D20A3C', MU = 'var(--muted)';
  const TOKEN_END = '2027-02-16'; // META_TOKEN 60 天長效權杖到期日（12/18 存）
  const PERS = [[1, '近 1 月'], [3, '近 3 月'], [6, '近 6 月'], [12, '近 12 月'], [36, '近 3 年'], [60, '近 5 年'], [120, '近 10 年']];
  const CATS = ['電腦資訊', '手機通訊', '大型家電', '視聽娛樂', '冷暖空調', '廚房衛浴', '季節家電', '生活家電', '健康美容', '生活百貨'];
  const DUR = [['≤15 秒', 15], ['16～60 秒', 60], ['1～3 分', 180], ['3～10 分', 600], ['10 分以上', 1e9]];
  const TYPE = { REELS: 'Reels', IMAGE: '單張圖', CAROUSEL_ALBUM: '輪播', VIDEO: '影片' };
  const DEF = { minViews: 10000, likeRate: 0.1, hide: [] };
  const load = () => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return Object.assign({}, DEF); } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* 本機存不下就略過 */ } };
  const f = (n, d = 0) => n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const wan = n => n >= 1e4 ? f(n / 1e4, n >= 1e6 ? 0 : 1) + ' 萬' : f(n);
  const pct = v => v == null || isNaN(v) ? '—' : f(v, 2) + '%';
  const ytUrl = v => 'https://www.youtube.com/' + ((v.sec || 999) <= 180 ? 'shorts/' : 'watch?v=') + encodeURIComponent(v.id);
  const safeLink = u => /^https:\/\/(www\.)?instagram\.com\//.test(u || '') ? u : null;
  const fromM = m => Date.now() - m * 30.4375 * 864e5;
  const tpe = iso => { const d = new Date(Date.parse(iso) + 8 * 3600e3); return { dow: d.getUTCDay() || 7, hr: d.getUTCHours() }; };

  A.initSP = function (X) {
    const { V, TABS, SUB, PARENT, LD, LIVE, esc: E } = X;
    if (!TABS.some(t => t[0] === 'social')) TABS.push(['social', '社群公開數據', 0]);
    SUB.kidkpi = (SUB.kidkpi || []).filter(k => k !== 'social').concat('social'); PARENT.social = 'kidkpi';
    if (!LIVE.includes('social')) LIVE.push('social');
    if (A.TITLE) A.TITLE.social = '活動與文案';
    A.load.social = async () => {
      LD.social = { loading: true };
      try { const r = await fetch(URL, { headers: { Accept: 'application/json' } }); LD.social = r.ok ? await r.json() : { err: '連不上社群數據（' + r.status + '），請稍後按「重新整理」' }; } catch (e) { LD.social = { err: '連不上社群數據，請確認網路後按「重新整理」' }; }
    };
    const F = () => (LD.spF = LD.spF || { per: 12, view: 'self', cat: 'all', cfg: false, peerCfg: false });
    const chip = (k, v, label, on) => `<button type="button" class="b pschip${on ? ' on' : ''}" data-spf="${k}" data-spv="${v}">${label}</button>`;
    const bar = (l, v, mx, txt, col = P) => `<div class="spbar"><span>${l}</span><span class="sptr"><i style="width:${Math.max(1.5, mx ? v / mx * 100 : 0)}%;background:${col}"></i></span><b>${txt}</b></div>`;
    const card = (l, v, x, u = '') => `<div class="panel spk"><div class="l">${l}</div><div class="v">${v}<small>${u}</small></div><div class="x">${x}</div></div>`;

    // 依期間與企業自訂門檻，重算全國電子 YouTube（快照內有每支影片的公開數字）
    const ytCalc = (Y, per, cfg) => {
      const all = (Y && Y.videos) || [], from = fromM(per);
      const isAd = v => (v.views || 0) >= cfg.minViews && (v.likes || 0) / Math.max(1, v.views) * 100 < cfg.likeRate;
      const L = all.filter(v => Date.parse(v.at) >= from), ad = L.filter(isAd), og = L.filter(v => !isAd(v));
      const sv = a => a.reduce((t, v) => t + (v.views || 0), 0), se = a => a.reduce((t, v) => t + (v.likes || 0) + (v.comments || 0), 0);
      const heat = { n: [...Array(7)].map(() => Array(24).fill(0)), v: [...Array(7)].map(() => Array(24).fill(0)) };
      og.forEach(v => { const t = tpe(v.at); heat.n[t.dow - 1][t.hr]++; heat.v[t.dow - 1][t.hr] += v.views || 0; });
      const dur = DUR.map(([l, mx], i) => { const mn = i ? DUR[i - 1][1] : -1, D = og.filter(v => (v.sec || 0) > mn && (v.sec || 0) <= mx); return [l, D.length, D.length ? sv(D) / D.length : 0]; });
      const top = a => [...a].sort((x, y) => (y.views || 0) - (x.views || 0)).slice(0, 10);
      return { L, ad, og, adViews: sv(ad), ogViews: sv(og), ogAvg: og.length ? sv(og) / og.length : 0, ogEng: sv(og) ? se(og) / sv(og) * 100 : null, perWeek: L.length / (per * 30.4375 / 7), heat, dur, topOg: top(og), topAd: top(ad).slice(0, 5) };
    };
    const igCalc = (I, per) => {
      const L = ((I && I.posts) || []).filter(p => Date.parse(p.at) >= fromM(per)), e = p => (p.likes || 0) + (p.comments || 0);
      const by = {}; L.forEach(p => { const t = by[p.type] = by[p.type] || { n: 0, e: 0 }; t.n++; t.e += e(p); });
      const heat = { n: [...Array(7)].map(() => Array(24).fill(0)) }; L.forEach(p => { const t = tpe(p.at); heat.n[t.dow - 1][t.hr]++; });
      const per1 = L.length ? L.reduce((t, p) => t + e(p), 0) / L.length : null, fol = I && I.account ? I.account.followers : null;
      return { L, by, perPost: per1, eng: per1 != null && fol ? per1 / fol * 100 : null, perWeek: L.length / (per * 30.4375 / 7), top: [...L].sort((a, b) => e(b) - e(a)).slice(0, 10), heat };
    };
    const heatTable = (H, note) => {
      const hrs = [...Array(24).keys()].filter(h => H.n.some(r => r[h])), mx = Math.max(1, ...H.n.flat());
      if (!hrs.length) return '<div class="c-mu" style="font-size:13px">這段期間沒有資料</div>';
      return `<table class="spheat"><tr><td></td>${hrs.map(h => `<th>${h}</th>`).join('')}</tr>${'一二三四五六日'.split('').map((d, i) => `<tr><th>週${d}</th>${hrs.map(h => { const c = H.n[i][h], a = H.v ? (c ? H.v[i][h] / c : 0) : null; return `<td title="週${d} ${h} 點：${c} 則${a != null && c ? '，平均觀看 ' + f(a) : ''}" style="background:${c ? `rgba(143,93,138,${0.15 + 0.85 * c / mx})` : '#f4f2f5'};color:${c / mx > 0.45 ? '#fff' : 'inherit'}">${c || ''}</td>`; }).join('')}</tr>`).join('')}</table><div class="pssub" style="margin-top:6px">${note}</div>`;
    };

    V.social = function () {
      const d = LD.social, fx = F(), cfg = load();
      if (!d || d.loading) return '<div class="panel pb c-mu">讀取社群公開數據…</div>';
      if (d.err) return `<div class="panel pb"><p style="margin:0 0 10px">${E(d.err)}</p><button class="b" data-sp="reload">重新整理</button></div>`;
      const Y = d.youtube || {}, I = d.instagram || {}, ch = Y.channel || {}, acc = I.account || {};
      const igOk = !!I.account, days = Math.ceil((Date.parse(TOKEN_END) - Date.now()) / 864e5);
      const upd = d.fetched_at ? new Date(d.fetched_at).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
      const tag = ok => ok ? '<span class="pstag pstr">真資料（公開）</span>' : '<span class="pstag pstn">暫時讀不到</span>';
      const head = `<div class="panel" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 16px;font-size:13px"><span class="psl">帳號</span><b>全國電子</b>｜YouTube ${tag(!Y.error)} Instagram ${tag(igOk)}${I.stale ? '<span class="pstag">沿用前一次</span>' : ''}<span style="flex:1"></span><span class="psl">每天 0:00 更新｜最後更新 ${upd}｜IG 權杖 ${TOKEN_END.replace(/-/g, '/')} 到期${days <= 14 ? `<b style="color:${R}">，還剩 ${Math.max(0, days)} 天，請重拿權杖</b>` : ''}</span><button class="b" data-sp="reload">重新整理</button></div>`;
      const flt = `<div class="panel psflt"><span class="psl">期間</span>${PERS.map(p => chip('per', p[0], p[1], fx.per === p[0])).join('')}<span class="psl" style="margin-left:14px">看</span>${chip('view', 'self', '全國電子', fx.view === 'self')}${chip('view', 'peer', '競品對照', fx.view === 'peer')}<span style="flex:1"></span><span class="pssub">期間：依發布時間分組；觀看與讚是累計到今天</span></div>`;
      const yc = ytCalc(Y, fx.per, cfg), ic = igCalc(I, fx.per);
      const prev = d.prev && d.prev.subs != null && ch.subs != null ? ch.subs - d.prev.subs : null;
      const kpi = `<div class="spg6">${card('YouTube 訂閱', f(ch.subs), prev == null ? '每天 0:00 記一筆，明天起看得到增減' : `比前一天 ${prev >= 0 ? '+' : ''}${f(prev)}`)}${card(PERS.find(p => p[0] === fx.per)[1] + '影片', f(yc.L.length), `支｜每週 ${f(yc.perWeek, 1)} 支`)}${card('自然內容平均觀看', f(yc.ogAvg), `次｜扣掉廣告 ${yc.ad.length} 支`)}${card('自然內容互動率', yc.ogEng == null ? '—' : f(yc.ogEng, 2), '（讚＋留言）÷ 觀看', '%')}${card('IG 粉絲', f(acc.followers), igOk ? `這段期間發 ${f(ic.L.length)} 則` : 'IG 暫時讀不到')}${card('IG 每則互動', ic.perPost == null ? '—' : f(ic.perPost, 1), `讚＋留言｜互動率 ${pct(ic.eng)}`)}</div>`;
      return `<div class="bi" data-sp-root>${head}${flt}${kpi}${fx.view === 'peer' ? peerView(d, fx, cfg) : selfView(d, fx, cfg, yc, ic)}</div>`;
    };

    const selfView = (d, fx, cfg, yc, ic) => {
      const tot = yc.adViews + yc.ogViews;
      const adm = `<div class="panel s6"><div class="ph">廣告投放與自然內容 <small>推估：觀看 ≥ ${f(cfg.minViews)} 且讚 ÷ 觀看 &lt; ${cfg.likeRate}% 算廣告</small><button type="button" class="b" data-sp="cfg" style="margin-left:auto;font-size:12px">⚙ 調整門檻</button></div><div class="pb">
        ${fx.cfg ? `<div class="spcfg">觀看至少 <input data-spc="minViews" value="${cfg.minViews}" inputmode="numeric"> 次，且讚 ÷ 觀看低於 <input data-spc="likeRate" value="${cfg.likeRate}" inputmode="decimal"> % <button type="button" class="b pri" data-sp="cfgsave">套用</button><button type="button" class="b" data-sp="cfgreset">回到預設</button></div>` : ''}
        ${bar(`廣告 ${yc.ad.length} 支`, yc.adViews, tot, wan(yc.adViews) + '次觀看', R)}${bar(`自然 ${yc.og.length} 支`, yc.ogViews, tot, wan(yc.ogViews) + '次觀看')}
        <div class="pssub" style="margin:6px 0 4px">${tot ? `觀看 ${f(yc.adViews / tot * 100)}% 來自投放。` : ''}廣告 Top 5：</div>
        <table class="pst">${yc.topAd.map(v => `<tr><td><a href="${ytUrl(v)}" target="_blank" rel="noopener" class="splk">${E(v.title)}</a></td><td class="c-mu">${E(v.at.slice(5, 10).replace('-', '/'))}</td><td class="r">${f(v.views)}</td><td class="r c-mu">讚 ${f(v.likes)}</td></tr>`).join('') || '<tr><td class="c-mu">這段期間沒有被判成廣告的影片</td></tr>'}</table></div></div>`;
      const ht = `<div class="panel s6"><div class="ph">什麼時候發 <small>YouTube 自然內容｜台北時間</small></div><div class="pb">${heatTable(yc.heat, '格子數字：發了幾支，顏色越深發越多；滑過看平均觀看。')}</div></div>`;
      const dmx = Math.max(1, ...yc.dur.map(x => x[2]));
      const dur = `<div class="panel s4"><div class="ph">影片長度 <small>自然內容｜平均觀看</small></div><div class="pb">${yc.dur.map(x => bar(`${x[0]} ${x[1]} 支`, x[2], dmx, x[1] ? f(x[2]) : '—')).join('')}</div></div>`;
      const tps = Object.entries(ic.by).map(([k, v]) => [TYPE[k] || k, v.n, v.e / v.n]).sort((a, b) => b[2] - a[2]), tmx = Math.max(1, ...tps.map(x => x[2]));
      const igt = `<div class="panel s4"><div class="ph">IG 哪種形式互動好 <small>每則讚＋留言</small></div><div class="pb">${tps.map(x => bar(`${x[0]} ${f(x[1])} 則`, x[2], tmx, f(x[2], 1))).join('') || '<div class="c-mu" style="font-size:13px">IG 暫時讀不到</div>'}</div></div>`;
      const H = (d.instagram && d.instagram.deep && d.instagram.deep.hashtags) || [], hmx = Math.max(1, ...H.map(x => x.per_post));
      const tg = `<div class="panel s4"><div class="ph">IG hashtag <small>近 12 月｜出現 ≥ 3 次｜每則互動</small></div><div class="pb">${[...H].sort((a, b) => b.per_post - a.per_post).slice(0, 10).map(x => bar(E(x.tag), x.per_post, hmx, `${f(x.per_post, 1)}（${f(x.posts)} 則）`)).join('') || '<div class="c-mu" style="font-size:13px">IG 暫時讀不到</div>'}</div></div>`;
      const safe = /居家安全|跌倒|夜燈|防滑|扶手|長輩|瓦斯/;
      const top = `<div class="panel"><div class="ph">自然內容 Top 10 <small>YouTube｜依觀看排序；點標題在新分頁開影片（3 分鐘內開 Shorts）</small></div><div class="pb"><table class="pst"><tr><th>#</th><th style="text-align:left">標題</th><th style="text-align:left">上架</th><th class="r">長度</th><th class="r">觀看</th><th class="r">讚</th><th class="r">讚 ÷ 觀看</th></tr>${yc.topOg.map((v, i) => `<tr><td>${i + 1}</td><td><a href="${ytUrl(v)}" target="_blank" rel="noopener" class="splk" data-sp-video>${E(v.title)}</a>${safe.test(v.title) ? ' <span class="pstag" style="border-color:' + R + ';color:' + R + '">居家安全</span>' : ''}</td><td>${E(v.at.slice(0, 10).replace(/-/g, '/'))}</td><td class="r">${v.sec == null ? '—' : f(v.sec) + ' 秒'}</td><td class="r">${f(v.views)}</td><td class="r">${f(v.likes)}</td><td class="r">${v.views ? pct((v.likes || 0) / v.views * 100) : '—'}</td></tr>`).join('') || '<tr><td colspan="7" class="c-mu">這段期間沒有影片</td></tr>'}</table></div></div>`;
      const igTop = ic.top.length ? `<div class="panel"><div class="ph">IG 互動 Top 10 <small>點日期在新分頁開貼文</small></div><div class="pb"><table class="pst"><tr><th>#</th><th style="text-align:left">貼文</th><th style="text-align:left">形式</th><th class="r">讚</th><th class="r">留言</th></tr>${ic.top.map((p, i) => { const u = safeLink(p.link); return `<tr><td>${i + 1}</td><td>${u ? `<a href="${u}" target="_blank" rel="noopener" class="splk">${E(p.at.slice(0, 10).replace(/-/g, '/'))} 的貼文</a>` : E(p.at.slice(0, 10))}</td><td>${E(TYPE[p.type] || p.type)}</td><td class="r">${f(p.likes)}</td><td class="r">${f(p.comments)}</td></tr>`; }).join('')}</table></div></div>` : '';
      return `<div class="g12">${adm}${ht}</div><div class="g12">${dur}${igt}${tg}</div>${top}${igTop}<div class="g12">${tips(d, yc, ic)}${daily(d)}</div>`;
    };

    // 揪揪重點：從數字套規則產生，不寫死；只是草稿
    const tips = (d, yc, ic) => {
      const T = [], peers = (d.peers || []).filter(p => p.instagram && p.instagram.periods);
      const pp = peers.map(p => (p.instagram.periods.find(x => x.months === 12) || {}).per_post).filter(x => x != null);
      if (ic.perPost != null && pp.length) { const avg = pp.reduce((a, b) => a + b, 0) / pp.length; if (ic.perPost < avg * 0.7) T.push(`IG 每週發 ${f(ic.perWeek, 1)} 則，每則互動 ${f(ic.perPost, 1)}，競品平均 ${f(avg, 1)}：發多不如發好。`); }
      const ty = Object.entries(ic.by).filter(([, v]) => v.n >= 5).map(([k, v]) => [TYPE[k] || k, v.e / v.n]).sort((a, b) => b[1] - a[1]);
      if (ty.length > 1 && ty[0][1] > ty[ty.length - 1][1] * 2) T.push(`IG 的 ${ty[0][0]} 每則互動 ${f(ty[0][1], 1)}，是${ty[ty.length - 1][0]}（${f(ty[ty.length - 1][1], 1)}）的 ${f(ty[0][1] / ty[ty.length - 1][1], 1)} 倍。`);
      const H = (d.instagram && d.instagram.deep && d.instagram.deep.hashtags) || [];
      if (H.length > 3) { const s = [...H].sort((a, b) => b.per_post - a.per_post); T.push(`hashtag ${E(s[0].tag)}（${f(s[0].per_post, 1)}）、${E(s[1].tag)}（${f(s[1].per_post, 1)}）遠高於 ${E(s[s.length - 1].tag)}（${f(s[s.length - 1].per_post, 1)}）。`); }
      let best = null; yc.heat.n.forEach((r, i) => r.forEach((c, h) => { if (!best || c > best[0]) best = [c, i, h]; }));
      if (best && best[0] >= 5 && yc.og.length) T.push(`YouTube 自然影片有 ${best[0]} 支擠在週${'一二三四五六日'[best[1]]} ${best[2]} 點，可以試著分散時段。`);
      const sf = yc.topOg.find(v => /居家安全|跌倒|夜燈|防滑|扶手|長輩|瓦斯/.test(v.title)); if (sf) T.push(`Top 10 有居家安全題材「${E(sf.title.slice(0, 18))}…」，可以接揪夜安的內容。`);
      return `<div class="panel s8"><div class="ph">揪揪看完的重點 <span class="badge" style="border:1px solid #6b5fa8;color:#6b5fa8">揪揪草稿</span><small>只建議，要不要做由行銷決定</small></div><div class="pb" style="font-size:13.5px;line-height:1.8">${T.map((t, i) => `${i + 1}. ${t}`).join('<br>') || '資料還不夠，明天再看。'}<div style="display:flex;gap:6px;margin-top:8px"><button type="button" class="b pri" data-sp="draft">送到自動化中心當草稿</button></div></div></div>`;
    };
    const daily = d => {
      const D = (d.daily || []).filter(x => x.subs != null);
      if (D.length < 2) return `<div class="panel s4"><div class="ph">每日成長 <small>每天 0:00 一筆</small></div><div class="pb c-mu" style="font-size:13px">${D[0] ? `${E(D[0].day.slice(5).replace('-', '/'))} 訂閱 ${f(D[0].subs)}｜IG ${f(D[0].ig)}<br>` : ''}從 12/18 開始累積，明天起有曲線。</div></div>`;
      const mn = Math.min(...D.map(x => x.subs)), mx = Math.max(...D.map(x => x.subs)), lo = mn - Math.max(1, (mx - mn) * 0.1), hi = mx + Math.max(1, (mx - mn) * 0.1);
      const W = 360, H = 150, L = 56, B = 22, T = 10, x = i => L + i * (W - L - 8) / (D.length - 1), y = v => H - B - (v - lo) / (hi - lo) * (H - B - T);
      const pts = D.map((d0, i) => x(i).toFixed(1) + ',' + y(d0.subs).toFixed(1)).join(' ');
      const lab = [0, Math.floor((D.length - 1) / 2), D.length - 1].map((i, k) => `<text x="${x(i)}" y="${H - 6}" text-anchor="${['start', 'middle', 'end'][k]}" font-size="11" fill="#777">${E(D[i].day.slice(5).replace('-', '/'))}</text>`).join('');
      const yl = [lo, (lo + hi) / 2, hi].map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#777">${f(Math.round(v))}</text>`).join('');
      const last = D[D.length - 1];
      return `<div class="panel s4"><div class="ph">每日成長 <small>YouTube 訂閱；每天 0:00 一筆</small></div><div class="pb"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="YouTube 訂閱每日曲線">${yl}<polyline points="${pts}" fill="none" stroke="${P}" stroke-width="2"/><circle cx="${x(D.length - 1)}" cy="${y(last.subs)}" r="3.5" fill="${P}"/>${lab}</svg><div class="c-mu" style="font-size:12px">最新 ${f(last.subs)}｜${E(D[0].day.slice(5).replace('-', '/'))} ${f(D[0].subs)}${last.ig != null ? `｜IG 粉絲 ${f(last.ig)}` : ''}</div></div></div>`;
    };

    const peerView = (d, fx, cfg) => {
      const per = fx.per, hide = new Set(cfg.hide || []);
      const Y = d.youtube || {}, I = d.instagram || {};
      const yp = Y.periods ? Y.periods.find(x => x.months === per) : null, ip = I.periods ? I.periods.find(x => x.months === per) : null;
      const self = { key: 'self', brand: '全國電子', group: 'store', cats: CATS, youtube: { channel: Y.channel, periods: Y.periods }, instagram: { account: I.account, periods: I.periods } };
      const all = [self].concat((d.peers || []).filter(p => p.group !== 'self'));
      const inCat = p => fx.cat === 'all' || p.key === 'self' || (p.cats || []).includes(fx.cat);
      const row = p => {
        const y = p.youtube && p.youtube.periods ? p.youtube.periods.find(x => x.months === per) : null, c = p.youtube && p.youtube.channel;
        const g = p.instagram && p.instagram.periods ? p.instagram.periods.find(x => x.months === per) : null, a = p.instagram && p.instagram.account;
        const me = p.key === 'self', t = v => `<td class="r">${v}</td>`;
        const ytc = c ? t(f(c.subs)) + t(y ? `${f(y.videos)}｜${f(y.per_week, 1)}` : '—') + t(y && y.organic ? f(y.organic.avg) : '—') + t(y && y.organic && y.organic.engage ? pct(y.organic.engage) : '—') + t(y && y.ad ? f(y.ad.videos) : '—') : `<td colspan="5" class="spna">沒有找到官方頻道</td>`;
        const igc = a ? t(f(a.followers)) + t(g ? `${f(g.posts)}｜${f(g.per_week, 1)}` : '—') + t(g ? f(g.per_post, 1) : '—') + t(g ? pct(g.engage) : '—') : `<td colspan="4" class="spna">${p.instagram && p.instagram.error ? '讀不到' : '沒有找到 IG'}</td>`;
        // 每個競品標「上次真正抓到 IG 數字的時間」：新抓的就是這次快照時間，沿用舊數字的停在原本抓到那次（12/25 使用者：逐次更新為每次的時間）
        const igAt = !me && a ? (typeof p.instagram.stale === 'string' && !isNaN(Date.parse(p.instagram.stale)) ? p.instagram.stale : d.fetched_at) : null;
        const ts = igAt ? new Date(Date.parse(igAt)).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
        return `<tr${me ? ' class="spme"' : ''}><td>${E(p.brand)}${ts ? `<div class="c-mu" style="font-size:11px" data-sp-igat>IG ${E(ts)}</div>` : ''}</td><td class="c-mu" style="font-size:12px">${me ? '全部 10 類' : E((p.cats || []).join('、'))}</td>${ytc}${igc}</tr>`;
      };
      const tb = (n, dsc, L) => L.length ? `<div class="sph">${n} <small>${dsc}</small></div><table class="pst spt"><colgroup><col style="width:110px"><col style="width:190px"></colgroup><tr><th style="text-align:left">品牌</th><th style="text-align:left">類別</th><th class="r">YT 訂閱</th><th class="r">影片｜每週</th><th class="r">自然平均觀看</th><th class="r">自然互動率</th><th class="r">廣告支數</th><th class="r">IG 粉絲</th><th class="r">貼文｜每週</th><th class="r">每則互動</th><th class="r">互動率</th></tr>${L.map(row).join('')}</table>` : '';
      const vis = all.filter(p => !hide.has(p.key) && inCat(p));
      const pc = fx.peerCfg ? `<div class="spcfg" style="flex-wrap:wrap">${all.filter(p => p.key !== 'self').map(p => `<label style="white-space:nowrap"><input type="checkbox" data-sphide="${E(p.key)}"${hide.has(p.key) ? '' : ' checked'}> ${E(p.brand)}</label>`).join('')}<span class="pssub">取消勾選就不顯示；要加新的競品帳號請找系統管理員</span></div>` : '';
      return `<div class="panel" data-sp-peer><div class="ph">競品對照 <small>${PERS.find(p => p[0] === per)[1]}｜依全國電子 10 類商品分組；同一套公開 API</small><button type="button" class="b" data-sp="peercfg" style="margin-left:auto;font-size:12px">⚙ 加減競品</button></div><div class="pb">${pc}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><span class="psl">類別</span>${chip('cat', 'all', '全部', fx.cat === 'all')}${CATS.map(c => chip('cat', c, c, fx.cat === c)).join('')}</div>
        ${tb('實體通路', '跟全國電子最像，主要比這組', vis.filter(p => p.group !== 'brand'))}${tb('品牌與電商', '規模和型態差很多，只當參考', vis.filter(p => p.group === 'brand'))}
        <div class="pssub" style="margin-top:6px">競品 IG 只抓近 13 個月，3 年以上的期間只有 YouTube。讚數被隱藏的頻道互動率顯示 —。廣告是推估，平均觀看特別高的頻道多半還有沒被判出來的投放。</div></div></div>`;
    };

    document.addEventListener('click', async e => {
      const t = e.target.closest && e.target.closest('[data-sp],[data-spf]'); if (!t || !t.closest('#view')) return;
      const fx = F();
      if (t.dataset.spf) { const k = t.dataset.spf, v = t.dataset.spv; fx[k] = k === 'per' ? Number(v) : v; return X.hqRender(); }
      const a = t.dataset.sp;
      if (a === 'reload') { await A.load.social(); return X.hqRender(); }
      if (a === 'cfg') { fx.cfg = !fx.cfg; return X.hqRender(); }
      if (a === 'peercfg') { fx.peerCfg = !fx.peerCfg; return X.hqRender(); }
      if (a === 'cfgreset') { const c = load(); c.minViews = DEF.minViews; c.likeRate = DEF.likeRate; save(c); X.toast('已回到預設門檻'); return X.hqRender(); }
      if (a === 'cfgsave') {
        const c = load(), mv = Number(String((document.querySelector('[data-spc="minViews"]') || {}).value || '').replace(/,/g, '')), lr = Number((document.querySelector('[data-spc="likeRate"]') || {}).value);
        if (!(mv >= 0) || !(lr >= 0)) { X.toast('請輸入數字'); return; }
        c.minViews = mv; c.likeRate = lr; save(c); fx.cfg = false; X.toast('已套用新門檻'); return X.hqRender();
      }
      if (a === 'draft') { X.toast('已建立草稿，送到「系統設定 › 自動化」等行銷確認'); return; }
    });
    document.addEventListener('change', e => {
      const t = e.target; if (!t.matches || !t.matches('[data-sphide]') || !t.closest('#view')) return;
      const c = load(), s = new Set(c.hide || []); if (t.checked) s.delete(t.dataset.sphide); else s.add(t.dataset.sphide); c.hide = [...s]; save(c); X.hqRender();
    });
    const css = document.createElement('style');
    css.textContent = '.spg6{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin:12px 0}.spk{padding:14px 16px;margin:0}.spk .l{font-size:12.5px;color:var(--muted)}.spk .v{font-size:26px;font-weight:700;margin:4px 0 2px;font-variant-numeric:tabular-nums}.spk .v small{font-size:13px;font-weight:500;margin-left:3px}.spk .x{font-size:12px;color:var(--muted)}' +
      '.spbar{display:grid;grid-template-columns:110px 1fr 120px;gap:8px;align-items:center;font-size:13px;margin:5px 0}.sptr{background:#f4f2f5;border-radius:4px;height:14px}.sptr i{display:block;height:14px;border-radius:4px}.spbar b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}' +
      '.spheat{border-collapse:separate;border-spacing:2px;font-size:10.5px;width:100%;table-layout:fixed}.spheat th{color:var(--muted);font-weight:500;white-space:nowrap;padding:0!important;text-align:center}.spheat tr>:first-child{width:40px;text-align:left}.spheat td{height:24px;border-radius:3px;text-align:center;vertical-align:middle;padding:0!important;overflow:hidden}' +
      '.splk{color:#2f5fb3;text-decoration:underline}.splk::after{content:" ↗";font-size:11px}.spcfg{display:flex;gap:8px;align-items:center;font-size:13px;background:#f6f4f7;border-radius:8px;padding:8px 10px;margin-bottom:8px}.spcfg input:not([type]),.spcfg input[inputmode]{width:80px}' +
      '.sph{font-weight:700;margin:10px 0 2px}.sph small{font-weight:400;color:var(--muted)}.spt{table-layout:fixed}.spt .spme td{background:#faf6fa;font-weight:600}.spna{text-align:center;color:var(--muted)}' +
      '@media (max-width:1100px){.spg6{grid-template-columns:repeat(2,minmax(0,1fr))}}';
    document.head.appendChild(css);
  };
})();
