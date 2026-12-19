// 揪居家｜S115 分析工作區加社群資料（12/18 使用者「照這樣改完，開 PR 後自動合併」，示意 分析工作區_1～9）
// 「數據分析 › 分析工作區」上方加「資料」切換：門市評估（原本的）／YouTube hashtag／IG hashtag／貼文內文／留言輿情／競品 IG／競品 YouTube。
// 只讀 Edge Function social-public 的公開數字（每天台北 0:00 快照），放記憶體，不寫 localStorage、不走 sync.js。
// 貼文內文讀 social-public ?posts=1（逐則，資料庫 social_posts）；留言讀 ?comments=1，Demo 只回彙總、不列逐則與留言者。IG 每則 hashtag 等 META_TOKEN 換新後補抓。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const URL = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/social-public';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f = (n, d = 0) => n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const wan = n => n == null || isNaN(n) ? '—' : n >= 1e4 ? f(n / 1e4, 1) + ' 萬' : f(n);
  // hashtag 類型（規則歸類，首個命中；設定中心之後可改）
  const HT = [['人物代言', /殷振豪|溫妮|洪群鈞|宋柏緯|張榮吉|項婕如/], ['品牌活動', /50週年|週年|爸爸的風|家生成中|揪感心/], ['品牌口號', /全國電子|不只專業|這家電/],
    ['促銷檔期', /優惠|開學|破盤|特價|舊換新|雙1|折|抽獎|開幕/], ['知識教學', /知識|教學|保養|清洗|專業|諮詢|顧問|技巧/],
    ['節慶時事', /夏|梅雨|颱風|過年|母親|父親|聖誕|中秋|寒流/], ['商品類別', /冷氣|空調|除濕|電視|筆電|電腦|手機|冰箱|洗衣|熱水器|家電|吸塵|清淨|電扇|瓦斯/]];
  const htType = t => { for (const [n, r] of HT) if (r.test(t)) return n; return '其他'; };
  // 影片內的商品種類（標題規則，首個命中）
  const CAT = [['冷暖空調', /冷氣|空調|暖氣|除濕|除溼|變頻|冷暖/], ['大型家電', /冰箱|洗衣|烘衣|洗脫/], ['視聽娛樂', /電視|音響|喇叭|耳機|投影|Switch|PS5/i],
    ['電腦資訊', /筆電|電腦|平板|螢幕|印表機|鍵盤|滑鼠/], ['手機通訊', /手機|iPhone|Galaxy|門號|5G/i], ['廚房衛浴', /熱水器|瓦斯爐|洗碗|烤箱|微波|氣炸|電鍋|淨水/],
    ['季節家電', /電扇|風扇|循環扇|電暖|暖爐|除濕機/], ['生活家電', /吸塵|掃地|拖地|清淨|空氣|吹風|洗地/], ['健康美容', /按摩|刮鬍|美容|體脂|血壓/], ['生活百貨', /燈|插座|收納|電池|延長線/]];
  const MULTI = /破盤|週年慶|大促|全館|特賣|出清|福利品|檔期|狂歡/;
  const catOf = t => { if (MULTI.test(t)) return '多種商品（促銷）'; for (const [n, r] of CAT) if (r.test(t)) return n; return '沒介紹商品（品牌、知識）'; };
  const isAd = v => (v.views || 0) >= 10000 && (v.likes || 0) / v.views < 0.001; // 同社群公開數據的推估門檻
  const TAGRE = /#[^\s#＃]+/g;
  const DIMS = { type: 'hashtag 類型', tag: 'hashtag', cat: '商品種類', year: '年', q: '季', m: '月', dur: '影片長度', ad: '自然／廣告' };
  const MEAS = { n: '影片數', avg: '平均觀看', lr: '讚率' };
  const durOf = s => s <= 60 ? '≤60 秒' : s <= 180 ? '1～3 分' : s <= 600 ? '3～10 分' : '10 分以上';
  const PERS = [[1, '近 1 月'], [3, '近 3 月'], [6, '近 6 月'], [12, '近 12 月'], [36, '近 3 年'], [60, '近 5 年'], [120, '近 10 年']];
  const S = { q: {}, all: {}, src: 'store', row: 'type', col: 'year', meas: 'avg', vis: 'matrix', year: '', ad: { 自然內容: true, 推估廣告: false }, cats: [], path: [], across: false, cell: null, per: 12, acc: null };
  let D = null, loading = false, err = '';
  const load = () => {
    if (D || loading) return; loading = true;
    fetch(URL).then(r => r.json()).then(j => { D = j && j.ok ? j : null; err = D ? '' : '讀不到社群公開數據'; }).catch(() => { err = '讀不到社群公開數據（網路或權限）'; })
      .finally(() => { loading = false; if (A.biRerender) A.biRerender(); });
  };
  // 逐則貼文（social-public v17 ?posts=1）與留言彙總（?comments=1，Demo 只回彙總）
  let PO = null, CM = null; const busy = {};
  const get = (k, q, set) => { if (busy[k]) return; busy[k] = 1; fetch(URL + q).then(r => r.json()).then(j => set(j && j.ok ? j : { err: '讀不到資料' })).catch(() => set({ err: '讀不到資料（網路或權限）' })).finally(() => { busy[k] = 0; if (A.biRerender) A.biRerender(); }); };
  const KW = ['開箱', '教學', '怎麼選', '必看', '懶人包', '推薦', '比較', '折', '優惠', '破盤', '限時', '抽', '開幕', '店長', '師傅', '專業', '知識', '省電', '節能', '清洗', '保養', '送禮', 'AI', '原來', '注意'];
  const FE = [['問句（標題有「？」）', t => /[？?]/.test(t)], ['標題有數字', t => /\d/.test(t)], ['標題 20 字內', t => [...t].length <= 20], ['標題有表情符號', t => /\p{Extended_Pictographic}/u.test(t)], ['3 個以上 hashtag', t => (t.match(/#/g) || []).length >= 3]];
  A.css && A.css(`
.s115 .src{display:flex;gap:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;flex-wrap:wrap}.s115 .src button{border:0;border-left:1px solid var(--line);background:#fff;padding:6px 12px;font-size:13px;cursor:pointer}
.s115 .src button:first-child{border-left:0}.s115 .src button[aria-pressed=true]{background:#8f5d8a;color:#fff;font-weight:700}
.s115 .mx td.c{text-align:center;cursor:pointer}.s115 .mx td.c:hover{outline:2px solid #8a46a8;outline-offset:-2px}.s115 .mx td.on{outline:2px solid #D20A3C;outline-offset:-2px}
.s115 .mx th,.s115 .mx td{white-space:nowrap}.s115 .rl{cursor:pointer;color:#6b3f67;text-decoration:underline}.s115 .sub{font-size:11.5px;color:#888;display:block}
.s115 .empty{border:1px dashed var(--line);border-radius:10px;padding:22px;text-align:center;color:#777;line-height:1.9}
.s115 .lk{display:inline-block;margin-left:4px;font-size:11px;color:#888;border:1px solid var(--line);border-radius:4px;padding:0 4px}
.s115 .bc{font-size:13px;margin:8px 0}.s115 .bc b{color:#6b3f67}
.s115 .tb{display:flex;gap:8px;align-items:center;margin:6px 0 8px}.s115 .tb input{flex:0 1 220px}
.s115 .mx td.c{padding-top:7px;padding-bottom:7px}.s115 .cnt{font-size:11.5px;color:#888;margin-left:6px}
#s115dr{position:fixed;top:0;right:0;bottom:0;width:min(560px,92vw);background:#fff;box-shadow:-8px 0 24px rgba(0,0,0,.18);z-index:60;display:flex;flex-direction:column}
#s115dr .hd{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--line)}#s115dr .bd{overflow:auto;padding:8px 16px 16px;flex:1}
.s115 .dv{display:grid;grid-template-columns:90px 1fr 1fr 64px;align-items:center;gap:0;font-size:13px;margin:5px 0}.s115 .dv .l{height:14px;display:flex;justify-content:flex-end;border-right:1px solid #999}.s115 .dv .r{height:14px;border-left:0}
.s115 .hb2{display:grid;grid-template-columns:150px 1fr 120px;gap:8px;align-items:center;font-size:13px;margin:5px 0}.s115 .hb2 .tr{background:#f1eef2;border-radius:4px;height:12px}.s115 .hb2 i{display:block;height:12px;border-radius:4px;background:#8a46a8}`);
  const top10 = (key, L) => { const q = (S.q[key] || '').trim(); const F = q ? L.filter(x => String(x).includes(q)) : L; return { L: S.all[key] ? F : F.slice(0, 10), n: F.length, more: !S.all[key] && F.length > 10 }; };
  const tbar = (key, n, more) => `<div class="tb"><input class="fld" placeholder="搜尋" data-s115-q="${key}" value="${esc(S.q[key] || '')}"><span class="c-mu" style="font-size:12.5px">${S.all[key] || !more ? `共 ${n} 列` : `前 10／${n} 列`}</span>${n > 10 ? `<button class="b" data-s115-all="${key}">${S.all[key] ? '只看前 10' : '看全部'}</button>` : ''}</div>`;
  const drawer = (title, sub, rows) => `<div id="s115dr" class="s115" role="dialog" aria-label="${esc(title)}"><div class="hd"><b>${esc(title)}</b><span class="c-mu" style="font-size:12.5px">${esc(sub)}</span><button class="b" data-s115-x="1" style="margin-left:auto">關閉</button></div><div class="bd"><table class="t"><thead><tr><th>上架</th><th>標題</th><th class="r">觀看</th><th class="r">讚</th></tr></thead><tbody>${rows.slice(0, 50).map(r => `<tr><td style="white-space:nowrap">${esc((r.at || '').slice(0, 10))}</td><td><a href="https://www.youtube.com/watch?v=${encodeURIComponent(r.id)}" target="_blank" rel="noopener">${esc(r.title)}</a><span class="sub">${esc(r.cat || '')}</span></td><td class="r">${f(r.views)}</td><td class="r">${f(r.likes)}</td></tr>`).join('')}</tbody></table></div></div>`;
  const spark = (ys, labs) => { const mx = Math.max(1, ...ys.map(y => y || 0)), W = 22, H = 16; return `<svg width="${ys.length * (W + 6)}" height="${H + 14}" viewBox="0 0 ${ys.length * (W + 6)} ${H + 14}" role="img" aria-label="各年平均觀看">${ys.map((y, i) => { const h = y ? Math.max(3, y / mx * H) : 2; return `<rect x="${i * (W + 6)}" y="${H - h}" width="${W}" height="${h}" rx="3" fill="${y ? '#8a46a8' : '#e4dde6'}"><title>${labs ? labs[i] : ''}：${y ? wan(Math.round(y)) : '沒有影片'}</title></rect><text x="${i * (W + 6) + W / 2}" y="${H + 11}" text-anchor="middle" font-size="9.5" fill="#888">${labs ? String(labs[i]).slice(-2) : ''}</text>`; }).join('')}</svg>`; };
  const shade = (v, mx) => { if (!mx || v == null) return ''; const t = Math.max(0, Math.min(1, v / mx)); const a = 0.08 + t * 0.72; return `background:rgba(138,70,168,${a.toFixed(2)});color:${t > .55 ? '#fff' : '#222'}`; };

  // ---------- YouTube hashtag 事實表 ----------
  const fact = () => {
    const vs = (D.youtube && D.youtube.videos) || [];
    return vs.map(v => {
      const tags = [...new Set((v.title || '').match(TAGRE) || [])];
      const d = new Date(Date.parse(v.at) + 8 * 3600e3), y = d.getUTCFullYear(), mo = d.getUTCMonth() + 1;
      return { v, tags, types: tags.length ? [...new Set(tags.map(htType))] : ['沒有 hashtag'], cat: catOf(v.title || ''), year: String(y), q: y + ' Q' + Math.ceil(mo / 3), m: y + '-' + String(mo).padStart(2, '0'), dur: durOf(v.sec || 0), ad: isAd(v) ? '推估廣告' : '自然內容' };
    });
  };
  const keysOf = (r, dim) => { if (dim === 'type') return r.types; if (dim === 'tag') { const ty = (S.path.find(p => p.dim === 'type') || {}).key; const L = ty ? r.tags.filter(t => htType(t) === ty) : r.tags; return L.length ? L : ['（沒有 hashtag）']; } return [r[dim]]; };
  const filt = rows => {
    let o = rows.filter(r => S.ad[r.ad]);
    if (S.year) o = o.filter(r => r.year === S.year);
    if (S.cats.length) o = o.filter(r => S.cats.includes(r.cat));
    S.path.forEach(p => { o = o.filter(r => keysOf(r, p.dim).includes(p.key)); });
    return o;
  };
  const measOf = rs => { if (!rs.length) return null; const vw = rs.reduce((s, r) => s + (r.v.views || 0), 0), lk = rs.reduce((s, r) => s + (r.v.likes || 0), 0); return S.meas === 'n' ? rs.length : S.meas === 'avg' ? Math.round(vw / rs.length) : vw ? lk / vw * 100 : 0; };
  const fmtM = v => v == null ? '' : S.meas === 'lr' ? f(v, 2) + '%' : S.meas === 'avg' ? wan(v) : f(v);
  const sortKeys = (dim, ks) => ['year', 'q', 'm'].includes(dim) ? ks.sort() : ks;
  const NEXT = { type: 'tag', year: 'q', q: 'm' };

  const ytView = () => {
    const all = fact(), rows = filt(all);
    const rd = S.row, cd = S.col;
    const g = {}; rows.forEach(r => keysOf(r, rd).forEach(k => (g[k] = g[k] || []).push(r)));
    let rk = Object.keys(g); rk = ['year', 'q', 'm'].includes(rd) ? rk.sort() : rk.sort((a, b) => (measOf(g[b]) || 0) - (measOf(g[a]) || 0));
    const LAST = ['其他', '沒有 hashtag', '（沒有 hashtag）', '沒介紹商品（品牌、知識）']; rk = rk.filter(k => !LAST.includes(k)).concat(rk.filter(k => LAST.includes(k)));
    const T10 = top10('rows', rk); rk = T10.L;
    const ck = cd ? sortKeys(cd, [...new Set(rows.flatMap(r => keysOf(r, cd)))]).slice(cd === 'year' ? -6 : -12) : [];
    const cellRows = (a, b) => g[a].filter(r => !cd || keysOf(r, cd).includes(b));
    const vals = []; rk.forEach(a => (cd ? ck : [null]).forEach(b => { const v = measOf(cellRows(a, b)); if (v != null) vals.push(v); })); vals.sort((x, y) => x - y); const mx = vals.length ? vals[Math.floor(vals.length * 0.9)] || vals[vals.length - 1] : 0; // 上色以第 90 百分位為最深，避免少數爆量影片把其他格洗淡
    // Drill-across：IG 同一類型的互動（快照只有近 12 月前 20 個 hashtag 總計）
    const igH = (D.instagram && D.instagram.deep && D.instagram.deep.hashtags) || [];
    const igBy = {}; igH.forEach(h => { const t = htType(h.tag); const o = igBy[t] = igBy[t] || { n: 0, s: 0 }; o.n += h.posts; o.s += h.posts * h.per_post; });
    const across = S.across && rd === 'type';
    const drillable = !!NEXT[rd];
    let main, quad = '';
    const trend = rd === 'tag' && cd === 'year';
    if (rd === 'tag') {
      const pts = Object.keys(g).map(k => ({ k, n: g[k].length, a: g[k].reduce((s2, r) => s2 + (r.v.views || 0), 0) / g[k].length })).filter(x => x.a > 0);
      if (pts.length >= 4) {
        // 平均觀看排行（取代四象限）：比中位數，高於紅、低於綠（股票漲跌配色）；用了 3 支以上算常用
        const med = L => { const z = L.slice().sort((x, y) => x - y); return z[Math.floor(z.length / 2)]; };
        const ma = med(pts.map(x => x.a)), MN = 3, lg = v => Math.log10(Math.max(10, v));
        const R = Math.max(.01, ...pts.map(x => Math.abs(lg(x.a) - lg(ma)))), pc = v => 50 + (lg(v) - lg(ma)) / R * 46;
        const UP = '#D20A3C', DN = '#0a8a4a';
        const act = x => x.a >= ma ? (x.n >= MN ? ['繼續用', '#6b3f67', '#f3ebf6'] : ['可以多用', UP, '#fde8ec']) : (x.n >= MN ? ['考慮換掉', DN, '#e5f5ec'] : ['少用又低', '#888', '#f2f2f2']);
        const GC = 'grid-template-columns:minmax(90px,150px) 44px minmax(160px,1fr) 64px 76px;gap:10px';
        const row = x => { const [t, c, bg] = act(x), v = pc(x.a), up = x.a >= ma, col = up ? UP : DN, r = Math.max(4, Math.min(9, 3 + Math.sqrt(x.n) * 1.6));
          return `<div class="rk" data-s115-cell="${esc(x.k)}|" style="display:grid;${GC};align-items:center;font-size:13px;padding:5px 0;border-bottom:1px solid #f1eef2;cursor:pointer" title="${esc(x.k)}｜${x.n} 支｜平均 ${wan(Math.round(x.a))}"><span style="font-weight:600;color:#4a2a47">${esc(x.k)}</span><span class="c-mu" style="text-align:right">${x.n} 支</span><span style="position:relative;height:20px"><i style="position:absolute;left:50%;top:-6px;bottom:-6px;border-left:1.5px dashed #a99aae"></i><i style="position:absolute;top:9px;height:2px;left:${Math.min(v, 50)}%;width:${Math.abs(v - 50)}%;background:${col}"></i><i style="position:absolute;top:${10 - r}px;left:calc(${v}% - ${r}px);width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:${col};border:1.5px solid #fff;box-shadow:0 0 0 1px ${col}"></i></span><b style="text-align:right;color:${col}">${wan(Math.round(x.a))}</b><span style="justify-self:start;font-size:12px;font-weight:700;color:${c};background:${bg};border-radius:10px;padding:2px 9px;white-space:nowrap">${t}</span></div>`; };
        const SR = pts.slice().sort((x, y) => y.a - x.a), all = S.all.rank || SR.length <= 12;
        const body = all ? SR.map(row).join('') : SR.slice(0, 8).map(row).join('') + `<div style="text-align:center;padding:4px"><button class="b" data-s115-all="rank">⋯ 中間 ${SR.length - 12} 個，看全部 ⋯</button></div>` + SR.slice(-4).map(row).join('');
        quad = `<div class="panel" style="margin-bottom:10px"><div class="ph">hashtag 平均觀看排行 <small>虛線：中位數 ${wan(Math.round(ma))}；圓點越大代表用越多支</small></div><div class="pb">
<div style="display:grid;${GC};font-size:12px;color:#888;padding-bottom:4px;border-bottom:1px solid #e5dfe7"><span>hashtag</span><span style="text-align:right">支數</span><span style="display:flex;justify-content:space-between;white-space:nowrap"><span style="color:${DN}">▼ 低於</span><span style="color:${UP}">高於 ▲</span></span><span style="text-align:right">平均觀看</span><span>建議</span></div>${body}${all && SR.length > 12 ? `<div style="text-align:center;padding:4px"><button class="b" data-s115-all="rank">收合</button></div>` : ''}
<div style="display:flex;gap:14px;margin-top:10px;font-size:12px;color:#666;flex-wrap:wrap"><span><b style="color:#6b3f67">繼續用</b>：常用、觀看高</span><span><b style="color:${UP}">可以多用</b>：少用、觀看高</span><span><b style="color:${DN}">考慮換掉</b>：常用、觀看低</span><span><b style="color:#888">少用又低</b></span><span>（用了 ${MN} 支以上算常用）</span></div></div></div>`;
      }
    }
    if (S.vis === 'bar') {
      const data = rk.map(k => [k, measOf(g[k])]); const bm = Math.max(1, ...data.map(x => x[1] || 0));
      main = `<div style="display:grid;gap:6px">${data.map(([k, v]) => `<div style="display:grid;grid-template-columns:170px 1fr 80px;gap:8px;align-items:center;font-size:13px"><span ${drillable ? `class="rl" data-s115-dn="${esc(k)}"` : ''}>${esc(k)}</span><span style="background:#f1eef2;border-radius:4px;height:14px"><i style="display:block;height:14px;border-radius:4px;background:#8a46a8;width:${(v || 0) / bm * 100}%"></i></span><b style="text-align:right">${fmtM(v)}</b></div>`).join('')}</div>`;
    } else {
      main = `${tbar('rows', T10.n, T10.more)}<div style="overflow:auto"><table class="t mx"><thead><tr><th>${esc(DIMS[rd])}${cd === 'year' && !trend ? '<span class="sub">欄只列最近 6 年；合計含全部</span>' : ''}</th>${cd && !trend ? ck.map(c => `<th style="text-align:center">${esc(c)}</th>`).join('') : ''}${trend ? `<th style="text-align:center">各年平均觀看（${esc(ck[0])}～${esc(ck[ck.length - 1])}）</th>` : ''}<th style="text-align:center">合計</th>${across ? '<th style="text-align:center">IG 互動／則</th><th style="text-align:center">IG 次數</th>' : ''}</tr></thead><tbody>${rk.map(a => {
        const tot = measOf(g[a]);
        return `<tr><td style="white-space:nowrap"><span ${drillable ? `class="rl" data-s115-dn="${esc(a)}"` : ''}>${esc(a)}</span><span class="cnt">${g[a].length} 支</span></td>${cd && !trend ? ck.map(b => { const rs = cellRows(a, b), v = measOf(rs); const on = S.cell && S.cell[0] === a && S.cell[1] === b; return `<td class="c${on ? ' on' : ''}" data-s115-cell="${esc(a)}|${esc(b)}" title="${rs.length} 支" style="${S.vis === 'matrix' ? shade(v, mx) : ''}">${fmtM(v)}</td>`; }).join('') : ''}${trend ? `<td style="text-align:center">${spark(ck.map(b => measOf(cellRows(a, b))), ck)}</td>` : ''}<td class="c" data-s115-cell="${esc(a)}|" style="font-weight:700">${fmtM(tot)}</td>${across ? `<td style="text-align:center">${igBy[a] ? f(igBy[a].s / igBy[a].n, 1) : '—'}</td><td style="text-align:center">${igBy[a] ? f(igBy[a].n) : '—'}</td>` : ''}</tr>`;
      }).join('')}</tbody></table></div>`;
    }
    // Drill-through：點格子看影片
    let thru = '';
    if (S.cell) {
      const [a, b] = S.cell; const rs = (g[a] || []).filter(r => !b || !cd || keysOf(r, cd).includes(b)).sort((x, y) => (y.v.views || 0) - (x.v.views || 0));
      thru = drawer(a + (b ? '｜' + b : '') + ' 的影片', rs.length + ' 支，依觀看排序；點標題開 YouTube', rs.map(r => Object.assign({ cat: r.cat }, r.v)));
    }
    const bc = `<div class="bc">${['全部'].concat(S.path.map(p => p.key)).map((x, i, arr) => i === arr.length - 1 ? `<b>${esc(x)}</b>` : esc(x)).join(' › ')}${S.path.length ? ' <button class="b" data-s115-up="1">▲ 回上一層</button>' : ''}</div>`;
    const years = [...new Set(all.map(r => r.year))].sort();
    const cats = [...new Set(all.map(r => r.cat))];
    const tagged = all.filter(r => r.tags.length).length;
    const panes = `<div class="pane"><h4>篩選</h4>
<div class="note" style="margin:0 0 4px">Slice（這一頁）</div><select class="fld" data-s115-year style="width:100%"><option value="">全部年份</option>${years.map(y => `<option ${S.year === y ? 'selected' : ''}>${y}</option>`).join('')}</select>
<div class="note" style="margin:10px 0 4px">Dice（多選）內容</div><div class="chips">${Object.keys(S.ad).map(k => `<button class="chip" data-s115-ad="${k}" aria-pressed="${S.ad[k]}">${k}</button>`).join('')}</div>
<div class="note" style="margin:10px 0 4px">商品種類</div><div class="chips">${cats.map(c => `<button class="chip" data-s115-cat="${esc(c)}" aria-pressed="${!S.cats.length || S.cats.includes(c)}">${esc(c)}</button>`).join('')}</div>
<div class="note" style="margin:10px 0 4px">往下鑽（Drill-down）</div><div style="font-size:12.5px;color:#666">點列名稱：${G20.st('類型｜hashtag')}　${G20.st('年｜季｜月')}</div>
<label style="display:flex;gap:6px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" data-s115-across ${S.across ? 'checked' : ''}>對照 IG 互動（Drill-across）</label></div>
<div class="pane"><h4>圖表類型</h4><div class="vb">${[['bar', '長條'], ['table', '表格'], ['matrix', '矩陣']].map(([k, n]) => `<button data-s115-vis="${k}" aria-pressed="${S.vis === k}">${n}</button>`).join('')}</div>
<button class="b" data-s115-pivot="1" style="margin-top:10px;width:100%">⇄ 列欄互換（Pivot）</button></div>
<div class="pane"><h4>欄位</h4><div class="note" style="margin:0 0 4px">列</div>${Object.entries(DIMS).map(([k, n]) => `<button class="fld2 ${S.row === k ? 'on' : ''}" data-s115-row="${k}">▦ ${n}</button>`).join('')}
<div class="note" style="margin:10px 0 4px">欄</div>${[['year', '年'], ['ad', '自然／廣告'], ['', '不分欄']].map(([k, n]) => `<button class="fld2 ${S.col === k ? 'on' : ''}" data-s115-col="${k}">▦ ${n}</button>`).join('')}
<div class="note" style="margin:10px 0 4px">數值</div>${Object.entries(MEAS).map(([k, n]) => `<button class="fld2 ${S.meas === k ? 'on' : ''}" data-s115-meas="${k}"># ${n}</button>`).join('')}
<div class="note" style="margin:10px 0 4px">補抓後才有</div><button class="fld2" disabled>▦ 說明欄、標籤<span class="lk">補抓</span></button><button class="fld2" disabled>▦ 留言<span class="lk">補抓</span></button></div>`;
    return `<div class="ws"><div class="pane" style="padding:16px"><h4>${esc(MEAS[S.meas])}，依${esc(DIMS[rd])}${cd ? '×' + esc(DIMS[cd]) : ''}${S.year ? '｜' + S.year : ''}</h4>
<div class="note" style="margin:0 0 6px">全國電子 YouTube ${f(all.length)} 支（標題有 hashtag ${f(tagged)} 支），每天台北 0:00 快照；廣告為推估（觀看 1 萬以上、讚率低於 0.1%）；hashtag 類型與商品種類依標題規則歸類</div>
${bc}${quad}${main}${thru}</div>${panes}</div>`;
  };

  // ---------- IG hashtag ----------
  const igView = () => {
    const ig = D.instagram || {}, dp = ig.deep || {}, H = dp.hashtags || [], P = ig.posts || [];
    const since = Date.now() - 365 * 864e5, p12 = P.filter(p => Date.parse(p.at) >= since);
    const avg = p12.length ? p12.reduce((s, p) => s + (p.likes || 0) + (p.comments || 0), 0) / p12.length : 0;
    const by = {}; H.forEach(h => { const t = htType(h.tag); (by[t] = by[t] || []).push(h); });
    const tk = Object.keys(by).sort((a, b) => by[b].reduce((s, h) => s + h.posts, 0) - by[a].reduce((s, h) => s + h.posts, 0));
    const mx = Math.max(1, ...H.map(h => h.per_post));
    const open = S.path.length ? S.path[0].key : '';
    return `<div class="panel"><div class="ph">IG hashtag，依類型 <small>全國電子 @${esc((ig.account || {}).username || '')}｜近 12 月用過最多的 ${H.length} 個 hashtag｜每則互動：讚＋留言；IG 平均 ${f(avg, 1)}</small></div><div class="pb">
<table class="t mx"><thead><tr><th>hashtag 類型 › hashtag</th><th class="r">用了幾則</th><th style="text-align:center">每則互動</th><th class="r">比 IG 平均</th></tr></thead><tbody>${tk.map(t => {
      const L = by[t], n = L.reduce((s, h) => s + h.posts, 0), pp = L.reduce((s, h) => s + h.posts * h.per_post, 0) / n;
      return `<tr><td><span class="rl" data-s115-igt="${esc(t)}">${open === t ? '▾' : '▸'} ${esc(t)}</span><span class="sub">${L.length} 個 hashtag</span></td><td class="r">${f(n)}</td><td class="c" style="${shade(pp, mx)}">${f(pp, 1)}</td><td class="r" style="color:${pp >= avg ? '#D20A3C' : '#0a8a4a'}">${avg ? (pp >= avg ? '▲' : '▼') + f(Math.abs(pp / avg * 100 - 100)) + '%' : '—'}</td></tr>` +
        (open === t ? L.map(h => `<tr><td style="padding-left:28px">${esc(h.tag)}</td><td class="r">${f(h.posts)}</td><td class="c" style="${shade(h.per_post, mx)}">${f(h.per_post, 1)}</td><td class="r" style="color:${h.per_post >= avg ? '#D20A3C' : '#0a8a4a'}">${avg ? (h.per_post >= avg ? '▲' : '▼') + f(Math.abs(h.per_post / avg * 100 - 100)) + '%' : '—'}</td></tr>`).join('') : '');
    }).join('')}</tbody></table>
<div class="note" style="margin-top:8px">快照只有近 12 月前 ${H.length} 個 hashtag 的總計；年、形式、競品、逐則的 hashtag 要等貼文補抓（資料庫 social_posts）後才能切。比平均：漲紅▲跌綠▼，只看方向。</div></div></div>`;
  };

  // ---------- 補抓後才有 ----------
  const waitView = (what, lines) => `<div class="panel"><div class="ph">${esc(what)} <small>補抓後顯示</small></div><div class="pb"><div class="empty"><b>還沒有資料</b><br>${lines.map(esc).join('<br>')}</div></div></div>`;


  // ---------- 貼文內文（逐則） ----------
  const textView = () => {
    if (!PO) { get('po', '?posts=1&acct=elife&src=yt&limit=1000', j => { PO = j; }); return '<div class="panel pb c-mu">貼文內文載入中…</div>'; }
    if (PO.err) return `<div class="panel pb c-mu">${esc(PO.err)}</div>`;
    const ps = (PO.posts || []).filter(p => S.ad[p.is_ad_est ? '推估廣告' : '自然內容']);
    if (!ps.length) return waitView('貼文內文分析', ['還沒有逐則資料，回補完成後會出現。']);
    const avgV = L => L.length ? L.reduce((a, p) => a + (p.views || 0), 0) / L.length : 0, base = avgV(ps);
    const ratio = r => `<span style="color:${r >= 1 ? '#D20A3C' : '#0a8a4a'};font-weight:700">${r >= 1 ? '▲' : '▼'} ${f(r, r < 0.1 ? 2 : 1)} 倍</span>`;
    const txt = p => (p.title || '') + '\n' + (p.body || '');
    const kw = KW.map(k => { const L = ps.filter(p => txt(p).includes(k)); return { k, L, a: avgV(L) }; }).filter(x => x.L.length >= 3).sort((a, b) => b.a - a.a);
    const fe = FE.map(([n, fn]) => { const y = ps.filter(p => fn(p.title || '')), no = ps.filter(p => !fn(p.title || '')); return { n, y: y.length, a: avgV(y), b: avgV(no) }; });
    const cats = {}; ps.forEach(p => { const c = p.product_cat || '未分類'; (cats[c] = cats[c] || []).push(p); });
    const sel = S.kw ? (kw.find(x => x.k === S.kw) || {}).L || [] : [];
    const top = kw[0], low = kw[kw.length - 1];
    const lg = r => Math.log2(Math.max(0.03, r)), LM = Math.max(1, ...kw.map(x => Math.abs(lg(x.a / base))));
    const sh = kw.length > 10 ? kw.slice(0, 5).concat(kw.slice(-5)) : kw;
    const dv = sh.map(x => { const r = x.a / base, w = Math.abs(lg(r)) / LM * 100; return `<div class="dv"><span class="rl" data-s115-kw="${esc(x.k)}">${esc(x.k)}</span><span class="l">${r < 1 ? `<i style="display:block;height:14px;width:${w}%;background:#0a8a4a;border-radius:4px 0 0 4px"></i>` : ''}</span><span class="r">${r >= 1 ? `<i style="display:block;height:14px;width:${w}%;background:#D20A3C;border-radius:0 4px 4px 0"></i>` : ''}</span><span style="text-align:right">${ratio(r)}</span></div>`; }).join('');
    const ce = Object.entries(cats).map(([c, L]) => [c, L.length, avgV(L)]).sort((a, b) => b[2] - a[2]), cm = Math.max(1, ...ce.map(x => x[2]));
    const tv = {}; let tvAll = 0; ps.forEach(p => (p.hashtags || []).forEach(h => { tv[h] = (tv[h] || 0) + (p.views || 0); tvAll += p.views || 0; }));
    const te = Object.entries(tv).sort((a, b) => b[1] - a[1]); let cum = 0; const par = []; let rest = 0;
    te.forEach(([h, v]) => { if (cum / tvAll < 0.8) { cum += v; par.push([h, v, cum / tvAll]); } else rest += v; });
    const PT = top10('par', par.map(x => x[0])), pm = Math.max(1, ...par.map(x => x[1]));
    return `<div style="display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px">
<div class="panel" style="grid-column:span 7"><div class="ph">內文關鍵字 × 觀看 <small>中線：整體平均 ${wan(Math.round(base))}；只列最高 5、最低 5；點關鍵字看影片</small></div><div class="pb">${dv}<div class="note" style="margin-top:6px">全國電子 YouTube ${f(ps.length)} 支（標題＋說明欄）；3 支以上的關鍵字才列，共 ${kw.length} 個</div></div></div>
<div class="panel" style="grid-column:span 5"><div class="ph">寫法比較 <small>有這種寫法 ÷ 沒有的平均觀看</small></div><div class="pb"><table class="t"><tbody>${fe.map(x => `<tr><td>${esc(x.n)}<span class="cnt">${x.y} 支</span></td><td class="r">${x.b ? ratio(x.a / x.b) : '—'}</td></tr>`).join('')}</tbody></table>
<div class="note" style="margin-top:8px;line-height:1.8"><b>揪揪寫法建議</b><br>${top ? `提到「${esc(top.k)}」的影片，平均觀看是整體的 ${f(top.a / base, 1)} 倍。` : ''}${low && low !== top ? `「${esc(low.k)}」只有 ${f(low.a / base, low.a / base < 0.1 ? 2 : 1)} 倍，建議換說法。` : ''}<span class="c-mu">只看相關，不代表因果。</span></div></div></div>
<div class="panel" style="grid-column:span 6"><div class="ph">商品種類 × 平均觀看 <small>依內文判斷（資料庫 product_cat）</small></div><div class="pb">${ce.map(([c, n, a]) => `<div class="hb2"><span>${esc(c)}<span class="cnt">${n} 支</span></span><span class="tr"><i style="width:${a / cm * 100}%"></i></span><b style="text-align:right">${wan(Math.round(a))}</b></div>`).join('')}</div></div>
<div class="panel" style="grid-column:span 6"><div class="ph">hashtag 帕累托 <small>貢獻 80% 觀看的 ${par.length} 個 hashtag；其他 ${f(te.length - par.length)} 個合成一列</small></div><div class="pb">${tbar('par', PT.n, PT.more)}${par.filter(x => PT.L.includes(x[0])).map(([h, v, c]) => `<div class="hb2"><span>${esc(h)}</span><span class="tr"><i style="width:${v / pm * 100}%"></i></span><span style="text-align:right">${wan(v)}<span class="cnt">累計 ${f(c * 100)}%</span></span></div>`).join('')}<div class="hb2"><span class="c-mu">其他</span><span></span><span style="text-align:right" class="c-mu">${wan(rest)}</span></div></div></div>
</div>${S.kw ? drawer(`提到「${S.kw}」的影片`, sel.length + ' 支，依觀看排序', sel.slice().sort((a, b) => (b.views || 0) - (a.views || 0)).map(p => Object.assign({ cat: p.product_cat }, p))) : ''}`;
  };
  // ---------- 留言輿情（Demo 只看彙總） ----------
  const cmView = () => {
    if (!CM) { get('cm', '?comments=1&acct=elife', j => { CM = j; }); return '<div class="panel pb c-mu">留言彙總載入中…</div>'; }
    if (CM.err) return `<div class="panel pb c-mu">${esc(CM.err)}</div>`;
    const sm = CM.summary || {}, se = sm.by_sentiment || {}, tp = Object.entries(sm.by_topic || {}).sort((a, b) => b[1] - a[1]);
    const tot = CM.total || 0, mx = Math.max(1, ...Object.values(se));
    const COL = { 正面: '#D20A3C', 中立: '#9a8f98', 負面: '#0a8a4a', 未分類: '#d9d2d8' };
    return `<div class="panel"><div class="ph">留言輿情 <small>全國電子 YouTube 已抓 ${f(tot)} 則留言｜Demo 只看彙總，不列逐則與留言者</small></div><div class="pb">
<div class="note" style="margin:0 0 6px">情緒分布</div>${['正面', '中立', '負面', '未分類'].map(k => `<div style="display:grid;grid-template-columns:70px 1fr 60px;gap:8px;align-items:center;font-size:13px;margin:4px 0"><span>${k}</span><span style="background:#f1eef2;border-radius:4px;height:14px"><i style="display:block;height:14px;border-radius:4px;background:${COL[k]};width:${(se[k] || 0) / mx * 100}%"></i></span><b style="text-align:right">${f(se[k] || 0)}</b></div>`).join('')}
<div class="note" style="margin:12px 0 6px">主題</div>${tp.length ? tp.map(([k, v]) => `<span class="chip" style="margin:0 6px 6px 0">${esc(k)} ${f(v)}</span>`).join('') : '<span class="c-mu" style="font-size:13px">還沒分類（分類規則補上後顯示）</span>'}
<div class="empty" style="margin-top:12px">${esc(CM.note || '逐則留言只在實用版後台登入後提供')}</div></div></div>`;
  };

  // ---------- 競品 ----------
  const accts = kind => {
    const self = kind === 'ig' ? { key: 'elife', brand: '全國電子', group: 'self', instagram: D.instagram } : { key: 'elife', brand: '全國電子', group: 'self', youtube: D.youtube };
    return [self].concat((D.peers || []).filter(p => kind === 'ig' ? p.instagram && p.instagram.periods : p.youtube && p.youtube.periods));
  };
  const accChips = L => { const on = S.acc; return `<div class="chips" style="margin:6px 0 10px">${L.map(p => `<button class="chip" data-s115-acc="${esc(p.key)}" aria-pressed="${!on || on.includes(p.key)}">${esc(p.brand)}</button>`).join('')}${on ? '<button class="b" data-s115-accall="1">全部</button>' : ''}</div>`; };
  const pick = L => S.acc ? L.filter(p => S.acc.includes(p.key)) : L;
  const perSeg = () => `<div class="src" style="display:inline-flex">${PERS.map(([m, n]) => `<button data-s115-per="${m}" aria-pressed="${S.per === m}">${n}</button>`).join('')}</div>`;
  const igPeerView = () => {
    const L = accts('ig'); const T = ['REELS', 'IMAGE', 'CAROUSEL_ALBUM'], TN = { REELS: 'Reels', IMAGE: '單張圖', CAROUSEL_ALBUM: '輪播' };
    const since = Date.now() - S.per * 30.4375 * 864e5;
    const rows = pick(L).map(p => {
      const ig = p.instagram, fol = (ig.account || {}).followers || 0, ps = (ig.posts || []).filter(x => Date.parse(x.at) >= since);
      const by = {}; ps.forEach(x => { const o = by[x.type] = by[x.type] || { n: 0, e: 0 }; o.n++; o.e += (x.likes || 0) + (x.comments || 0); });
      const k = (n, e) => fol && n ? e / n / fol * 1000 : null;
      const tot = ps.reduce((s, x) => s + (x.likes || 0) + (x.comments || 0), 0);
      return { p, fol, n: ps.length, all: k(ps.length, tot), by: T.map(t => by[t] ? k(by[t].n, by[t].e) : null), bn: T.map(t => by[t] ? by[t].n : 0) };
    }).sort((a, b) => (b.all || 0) - (a.all || 0));
    const mx = Math.max(1, ...rows.flatMap(r => [r.all || 0, ...r.by.map(x => x || 0)]));
    const rank = rows.findIndex(r => r.p.key === 'elife') + 1;
    return `<div class="panel"><div class="ph">競品 IG 對照 <small>每千粉絲互動：每則（讚＋留言）÷ 粉絲 × 1000；${rank ? `全國電子排第 ${rank}／${rows.length}` : ''}</small></div><div class="pb">${perSeg()}${accChips(L)}
<div style="overflow:auto"><table class="t mx"><thead><tr><th>帳號</th><th class="r">粉絲</th><th class="r">貼文</th><th style="text-align:center">全部</th>${T.map(t => `<th style="text-align:center">${TN[t]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.p.key === 'elife' ? ' style="font-weight:700"' : ''}><td>${esc(r.p.brand)}</td><td class="r">${f(r.fol)}</td><td class="r">${f(r.n)}</td><td class="c" style="${shade(r.all, mx)}">${r.all == null ? '—' : f(r.all, 1)}</td>${r.by.map((v, i) => `<td class="c" style="${shade(v, mx)}">${v == null ? '—' : f(v, 1)}<span class="sub" style="color:inherit;opacity:.8">${r.bn[i] ? r.bn[i] + ' 則' : ''}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="note" style="margin-top:8px">只讀公開數字；競品貼文 API 最多給到最近一段（部分帳號只到 1～2 年前），比較長期間時以各帳號實際有的貼文計算。</div></div></div>`;
  };
  const ytPeerView = () => {
    const L = accts('yt'); const PI = PERS.map(x => x[0]);
    const rows = pick(L).map(p => { const ps = p.youtube.periods || []; const at = m => ps.find(x => x.months === m) || null; const cur = at(S.per); return { p, cur, avgs: PI.map(m => { const x = at(m); return x && x.organic ? x.organic.avg : null; }), subs: (p.youtube.channel || {}).subs }; })
      .sort((a, b) => ((b.cur && b.cur.organic && b.cur.organic.avg) || 0) - ((a.cur && a.cur.organic && a.cur.organic.avg) || 0));
    const mx = Math.max(1, ...rows.flatMap(r => r.avgs.map(x => x || 0)));
    const rank = rows.findIndex(r => r.p.key === 'elife') + 1;
    return `<div class="panel"><div class="ph">競品 YouTube 對照 <small>各期間「自然內容」平均觀看（排除推估廣告）；依所選期間排序${rank ? `，全國電子排第 ${rank}／${rows.length}` : ''}</small></div><div class="pb">${perSeg()}${accChips(L)}
<div style="overflow:auto"><table class="t mx"><thead><tr><th>頻道</th><th class="r">訂閱</th><th class="r">影片（所選期間）</th><th class="r">廣告佔比</th>${PERS.map(([m, n]) => `<th style="text-align:center${m === S.per ? ';color:#D20A3C' : ''}">${n}</th>`).join('')}</tr></thead><tbody>${rows.map(r => { const c = r.cur || {}; const adp = c.views ? (c.ad ? c.ad.views : 0) / c.views * 100 : null; return `<tr${r.p.key === 'elife' ? ' style="font-weight:700"' : ''}><td>${esc(r.p.brand)}</td><td class="r">${wan(r.subs)}</td><td class="r">${f(c.videos)}</td><td class="r">${adp == null ? '—' : f(adp) + '%'}</td>${r.avgs.map(v => `<td class="c" style="${shade(v, mx)}">${v ? wan(v) : '—'}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
<div class="note" style="margin-top:8px">逐支影片目前只有全國電子；競品只有各期間彙總（快照），逐支要等 social_posts 回補。</div></div></div>`;
  };

  const SRC = [['store', '門市評估'], ['yt', 'YouTube hashtag'], ['ig', 'IG hashtag'], ['text', '貼文內文'], ['cm', '留言輿情'], ['peerig', '競品 IG'], ['peeryt', '競品 YouTube']];
  const bar = () => `<div class="s115" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><span style="font-weight:700">資料</span><div class="src" role="group" aria-label="資料">${SRC.map(([k, n]) => `<button data-s115-src="${k}" aria-pressed="${S.src === k}">${n}</button>`).join('')}</div><span class="note" style="margin:0">${S.src === 'store' ? '門市評估是示範資料' : '社群是公開數字，每天台北 0:00 快照'}</span></div>`;
  const body = () => {
    if (S.src === 'store') return null;
    if (['yt', 'ig', 'peerig', 'peeryt'].includes(S.src)) { if (!D) { load(); return `<div class="panel pb c-mu">${err ? esc(err) : '社群公開數據載入中…'}</div>`; } }
    if (S.src === 'yt') return ytView();
    if (S.src === 'ig') return igView();
    if (S.src === 'text') return textView();
    if (S.src === 'cm') return cmView();
    if (S.src === 'peerig') return igPeerView();
    if (S.src === 'peeryt') return ytPeerView();
    return '';
  };

  const wrap = X => {
    const V = X.V, base = V.ws; if (!base || base.s115) return;
    V.ws = () => { const b = body(); return `<div class="bi s115">${bar()}</div>` + (b == null ? base() : `<div class="bi s115">${b}</div>`); };
    V.ws.s115 = 1;
  };
  const prev = A.initBI2;
  A.initBI2 = function (X) { if (prev) prev(X); wrap(X); };

  const rr = () => A.biRerender && A.biRerender();
  document.addEventListener('click', e => {
    const t = e.target; if (!t.closest || !t.closest('.s115')) return;
    const g = (sel, fn) => { const el = t.closest(sel); if (el) { fn(el); rr(); return true; } return false; };
    if (g('[data-s115-src]', el => { S.src = el.dataset.s115Src; S.path = []; S.cell = null; S.acc = null; })) return;
    if (g('[data-s115-dn]', el => { const nx = NEXT[S.row]; if (!nx) return; S.path.push({ dim: S.row, key: el.dataset.s115Dn, from: S.row }); S.row = nx; S.cell = null; })) return;
    if (g('[data-s115-up]', () => { const p = S.path.pop(); if (p) S.row = p.from; S.cell = null; })) return;
    if (g('[data-s115-cell]', el => { const [a, b] = el.dataset.s115Cell.split('|'); S.cell = S.cell && S.cell[0] === a && S.cell[1] === b ? null : [a, b]; })) return;
    if (g('[data-s115-x]', () => { S.cell = null; S.kw = ''; })) return;
    if (g('[data-s115-all]', el => { const k = el.dataset.s115All; S.all[k] = !S.all[k]; })) return;
    if (g('[data-s115-ad]', el => { const k = el.dataset.s115Ad; S.ad[k] = !S.ad[k]; if (!S.ad.自然內容 && !S.ad.推估廣告) S.ad[k] = true; S.cell = null; })) return;
    if (g('[data-s115-cat]', el => { const c = el.dataset.s115Cat; const all = !S.cats.length; S.cats = all ? [c] : S.cats.includes(c) ? S.cats.filter(x => x !== c) : S.cats.concat(c); S.cell = null; })) return;
    if (g('[data-s115-vis]', el => { S.vis = el.dataset.s115Vis; })) return;
    if (g('[data-s115-pivot]', () => { if (!S.col) return; const r = S.row; S.row = S.col; S.col = ['year', 'ad'].includes(r) ? r : 'year'; if (S.row === S.col) S.col = ''; S.path = []; S.cell = null; })) return;
    if (g('[data-s115-row]', el => { S.row = el.dataset.s115Row; if (S.row === S.col) S.col = ''; S.path = []; S.cell = null; })) return;
    if (g('[data-s115-col]', el => { S.col = el.dataset.s115Col; if (S.row === S.col) S.row = 'type'; S.cell = null; })) return;
    if (g('[data-s115-meas]', el => { S.meas = el.dataset.s115Meas; })) return;
    if (g('[data-s115-igt]', el => { const k = el.dataset.s115Igt; S.path = S.path.length && S.path[0].key === k ? [] : [{ dim: 'type', key: k }]; })) return;
    if (g('[data-s115-per]', el => { S.per = +el.dataset.s115Per; })) return;
    if (g('[data-s115-acc]', el => { const k = el.dataset.s115Acc; const L = S.acc || null; S.acc = !L ? [k] : L.includes(k) ? (L.length > 1 ? L.filter(x => x !== k) : null) : L.concat(k); })) return;
    if (g('[data-s115-accall]', () => { S.acc = null; })) return;
    if (g('[data-s115-kw]', el => { const k = el.dataset.s115Kw; S.kw = k && S.kw !== k ? k : ''; })) return;
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.closest || !t.closest('.s115')) return;
    if (t.matches('[data-s115-year]')) { S.year = t.value; S.cell = null; rr(); }
    if (t.matches('[data-s115-q]')) { S.q[t.dataset.s115Q] = t.value; S.all[t.dataset.s115Q] = false; rr(); }
    if (t.matches('[data-s115-across]')) { S.across = t.checked; if (S.across && S.row !== 'type') { S.row = 'type'; S.path = []; } rr(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('s115dr')) { S.cell = null; S.kw = ''; rr(); } });
  A.s115 = { S, htType, catOf };
})();
