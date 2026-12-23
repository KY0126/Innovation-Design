// 揪居家｜家電檔案相關頁面（12/01 照這樣改：家電檔案相關 12 個第 2 版、家電詳情第 2 版、我的服務第 2 版、會員中心與家電檔案第 1 版、補齊第 25 版 C、D、E）
// 3 個中心（家、家電詳情、服務進度）＋2 份清單（家電檔案、我的服務）。只換相關段落，其他照原型。
// 配色：標題、欄位名灰色，一般內容正常，只有重要的才用紅色。商品名稱不指名品牌；價格、耗電、省電金額為示範。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast } = J;
  const go = v => J.go(v);
  const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; J.render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };
  const EN = () => esc((S.ctx && S.ctx.elder) || '長輩');
  const $n = n => '$' + Number(n).toLocaleString('en-US');
  const ORD = () => { try { return (JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders) || []; } catch (e) { return []; } };
  const S4 = () => window.JJJS4;

  // ---------- 家電資料：圖、房間、分類、狀態 ----------
  const IMGK = [[/洗衣|洗脫烘/, '01'], [/冷氣/, '02'], [/冰箱/, '04'], [/電視/, '05'], [/除濕/, '06'], [/夜燈/, '07'], [/感測器/, '08'], [/燈條/, '09'], [/按鈕/, '10'], [/人體/, '11'], [/閘道/, '12']];
  const img = n => { const k = IMGK.find(([r]) => r.test(n)); return 'home/appl/' + (k ? k[1] : '12') + '.jpg'; };
  const ROOM = [[/客廳冷氣|^冷氣/, '客廳'], [/洗衣|洗脫烘/, '後陽台'], [/冰箱/, '廚房'], [/電視/, '客廳'], [/除濕/, '臥室'], [/閘道/, '客廳'], [/夜燈/, '臥室、走道'], [/動作感應器|門窗感測器/, '浴室門口、大門'], [/緊急按鈕/, '浴室'], [/燈條/, '浴室門口']];
  const room = d => { const r = ROOM.find(([x]) => x.test(d.name)); return r ? r[1] : '—'; };
  const care = d => d.source === '到府安裝';
  const cat = d => care(d) ? 'care' : /電視/.test(d.name) ? 'tv' : 'big';
  const CATN = { big: '大型家電', tv: '電視影音', care: '揪夜安設備（門市負責）' };
  const state = d => care(d) ? ['正常', ''] : (/異音|故障|不運轉/.test(d.status || '') || (d.warn && d.years >= 12)) ? ['建議換新', 'r'] : d.warn ? ['需保養', 'y'] : ['正常', ''];
  const wty = d => care(d) ? '施工保固到 2027/12/01' : /過保/.test(d.warranty || '') ? '已過保' : String(d.warranty || '').replace(/(\d{4})-(\d\d) 到期/, '保固到 $1/$2');
  const home = d => d.home === 'parents' ? '長輩家' : '我家';
  const devs = p => ((S.hh && S.hh.devices) || []).filter(d => p == null || d.home === (p ? 'parents' : 'mine'));
  const tagH = ([t, c]) => t === '正常' ? '<span class="apS">正常</span>' : `<span class="apT ${c}">${t}</span>`;

  if (!document.getElementById('apCss')) { const s = document.createElement('style'); s.id = 'apCss'; s.textContent = `
.apChips{display:flex;gap:6px;margin:0 20px 8px;flex-wrap:wrap}.apChips button{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:4px 12px;font:inherit;font-size:.88em;color:var(--ink);cursor:pointer}.apChips button[aria-pressed="true"]{border-color:var(--brand);color:var(--brand);background:#FDF0F3;font-weight:700}
.apG{display:flex;justify-content:space-between;color:var(--muted);font-size:.84em;margin:10px 16px 4px}
.apL{background:var(--card);border-radius:14px;margin:0 20px 10px;padding:2px 12px}
.apR{display:flex;align-items:center;gap:10px;width:100%;padding:10px 0;border:0;border-bottom:1px solid var(--line);background:none;font:inherit;color:var(--ink);text-align:left;cursor:pointer}.apR:last-child{border:0}
.apR img{width:46px;height:46px;border-radius:8px;object-fit:contain;background:#F7F6F4;flex:none}.apR .n{flex:1;min-width:0}.apR .n small{display:block;color:var(--muted);font-size:.8em}
.apT{flex:none;font-size:.76em;border-radius:10px;padding:1px 8px;background:#FFF1D6;color:#8A5A00}.apT.r{background:#FDECEF;color:#B0002F}.apS{flex:none;font-size:.8em;color:var(--muted)}.apR .cv{color:#BBB}
.apHd{background:var(--card);border-radius:14px;margin:12px 20px 10px;padding:14px}.apHd .t{display:flex;gap:12px;align-items:center}.apHd img{width:96px;height:96px;border-radius:12px;object-fit:contain;background:#F7F6F4;flex:none}
.apHd b.nm{font-size:1.15em;display:block}.apHd small{display:block;color:var(--muted);font-size:.82em;margin:2px 0 4px}
.apSt{display:flex;margin-top:12px;border-top:1px solid var(--line);padding-top:10px}.apSt div{flex:1;text-align:center}.apSt span{display:block;color:var(--muted);font-size:.8em}.apSt b{font-weight:500}.apSt b.r{color:var(--brand)}
.apBt{display:flex;gap:8px;margin-top:12px}.apBt .btn{margin:0;flex:1;padding:10px}
.apSec{background:var(--card);border-radius:14px;margin:0 20px 10px;padding:0 14px}
.apSec>button{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;padding:12px 0;border:0;background:none;font:inherit;color:var(--ink);cursor:pointer;text-align:left}.apSec>button span:first-child{color:var(--muted)}.apSec>button em{font-style:normal;color:#AAA;margin-left:4px}
.apSec .kv{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:.92em}.apSec .kv>span:first-child{color:var(--muted);flex:none}.apSec .kv a,.apSec .kv button.lk{color:var(--brand);border:0;background:none;font:inherit;cursor:pointer;padding:0;text-decoration:none}
.apAdd{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#FAF7F5;border-radius:10px;padding:8px 10px;margin:4px 0 12px;font-size:.88em;width:100%;border:0;font-family:inherit;cursor:pointer;color:var(--ink);text-align:left}.apAdd small{display:block;color:var(--muted);font-size:.86em}.apAdd em{font-style:normal;color:var(--brand);flex:none}
.apCur{display:flex;gap:10px;align-items:center;background:#F7F5F3;border-radius:10px;padding:8px 10px;margin:8px 0}.apCur img{width:40px;height:40px;object-fit:contain}.apCur small{display:block;color:var(--muted);font-size:.82em}
.apPs{display:flex;gap:8px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.apP{flex:none;width:132px;border:1px solid var(--line);border-radius:12px;padding:8px;background:#fff;font:inherit;text-align:left;cursor:pointer;position:relative;color:var(--ink)}
.apP img{width:100%;height:84px;object-fit:contain;background:#F7F6F4;border-radius:8px}.apP b{display:block;font-size:.84em;margin-top:6px;line-height:1.35}.apP small{display:block;color:var(--muted);font-size:.76em}.apP .pr{font-weight:700;margin-top:2px}.apP .sv{color:var(--brand);font-size:.76em}
.apP .rk{position:absolute;left:6px;top:6px;background:var(--brand);color:#fff;font-size:.72em;border-radius:6px;padding:0 6px}
.apTb{width:100%;border-collapse:collapse;font-size:.86em}.apTb th,.apTb td{padding:8px 4px;border-bottom:1px solid var(--line);text-align:center}.apTb th:first-child,.apTb td:first-child{text-align:left;color:var(--muted);font-weight:400}.apTb td.r{color:var(--brand);font-weight:700}.apTb thead img{width:34px;height:34px;object-fit:contain;display:block;margin:0 auto 2px}.apTb .me{background:#F7F5F3}
.apTg{display:flex;justify-content:space-between;align-items:center;padding:6px 0 10px}.apTg button{width:44px;height:26px;border-radius:13px;border:0;background:#CCC;position:relative;cursor:pointer}.apTg button:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}.apTg button[aria-pressed="true"]{background:var(--brand)}.apTg button[aria-pressed="true"]:after{left:21px}
.apTabs{display:flex;background:#ECE9E6;border-radius:10px;padding:3px;margin:12px 20px 10px}.apTabs button{flex:1;border:0;background:none;border-radius:8px;padding:7px;font:inherit;color:var(--muted);cursor:pointer}.apTabs button[aria-selected="true"]{background:#fff;color:var(--ink);font-weight:700}
.apSv{background:var(--card);border-radius:14px;margin:0 20px 10px;padding:12px 14px}.apSv .h{display:flex;justify-content:space-between;color:var(--muted);font-size:.82em}.apSv .h .st{color:var(--brand);background:#FDECEF;border-radius:10px;padding:0 8px}.apSv .h .st.am{color:#8A5A00;background:#FFF1D6}.apSv .h .st.g{color:var(--muted);background:none}
.apSv b.tt{display:block;font-size:1.05em;margin-top:4px}.apSv .in{color:var(--muted);font-size:.84em}.apSv .ft{display:flex;justify-content:space-between;border-top:1px solid var(--line);margin-top:8px;padding-top:8px;font-size:.88em}.apSv .ft button{border:0;background:none;color:var(--brand);font:inherit;cursor:pointer;padding:0}
.apTd{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.apTd:last-of-type{border:0}.apTd .n{flex:1;min-width:0}.apTd .n small{display:block;color:var(--muted);font-size:.78em}.apTd .n small.s{font-size:.82em}
.apTd .tag,.apTd .btn{flex:none;margin:0;width:auto;border:1.5px solid var(--brand);color:var(--brand);background:#fff;border-radius:14px;padding:3px 10px;font-size:.84em;font-weight:700}
.apMore{display:block;width:100%;border:0;background:none;color:var(--muted);font:inherit;font-size:.86em;padding:8px 0;cursor:pointer}
.apRoom{margin-top:8px;border-top:1px solid var(--line);padding-top:8px}.apRoom .h{display:flex;justify-content:space-between;font-size:.84em;color:var(--muted)}.apRoom .h button{border:0;background:none;color:var(--brand);font:inherit;cursor:pointer}
.eShop .shtop{display:flex;gap:14px;align-items:center;background:#F2F2F2;padding:10px 12px;font-size:.95em}.eShop .shtop b{flex:1;text-align:center}.eShop .shurl{background:#fff;border-radius:8px;margin:0 20px 8px;padding:5px 10px;font-size:.78em;color:#666}`; document.head.appendChild(s); }

  // ---------- 換新比較：同類新品（容量接近）；價格、耗電、省電為示範 ----------
  const REN = {
    washer: { cur: ['你現在這台', '直立式 11 kg｜3 級能效｜年耗電約 250 度'], rows: ['容量', '能源效率', '年耗電', '每年省電費', '價格', '以租代買', '到貨'], me: ['11 kg', '3 級', '約 250 度', '—', '—', '—', '—'],
      P: [['甲', '直立式變頻洗衣機 13 kg（甲款）', '13 kg', '1 級', '約 120 度', 390, 18900, '每月 $890 起', '3 天內', 1], ['乙', '直立式變頻洗衣機 12 kg（乙款）', '12 kg', '1 級', '約 130 度', 360, 16900, '每月 $790 起', '3 天內', 0], ['丙', '直立式定頻洗衣機 12 kg（丙款）', '12 kg', '2 級', '約 180 度', 210, 13900, '不提供', '7 天內', 0]], same: '直立式、安裝含基本配管、舊機免費回收、保固 3 年' },
    ac: { cur: ['你現在這台', '一對一分離式 3.6 kW｜3 級能效｜年耗電約 1,100 度'], rows: ['能力', '能源效率', '年耗電', '每年省電費', '價格', '以租代買', '到貨'], me: ['3.6 kW', '3 級', '約 1,100 度', '—', '—', '—', '—'],
      P: [['甲', '變頻分離式冷氣 3.6 kW（甲款）', '3.6 kW', '1 級', '約 640 度', 1470, 32900, '每月 $1,290 起', '5 天內', 1], ['乙', '變頻分離式冷氣 3.6 kW（乙款）', '3.6 kW', '1 級', '約 680 度', 1340, 29900, '每月 $1,190 起', '5 天內', 0], ['丙', '變頻分離式冷氣 4.1 kW（丙款）', '4.1 kW', '2 級', '約 820 度', 900, 27900, '不提供', '7 天內', 0]], same: '一對一分離式、標準安裝 5 米內、舊機回收、保固 3 年' },
  };
  const renOf = d => /洗衣/.test(d.name) ? 'washer' : /冷氣/.test(d.name) ? 'ac' : '';
  const BUYID = { 甲: 'a', 乙: 'b', 丙: 'c' }; // S130：加入購物車要是看的那一款（shop.js、store3.js 的 washer_a…）

  // ---------- 2 家電檔案（清單） ----------
  V.hf = () => {
    const p = S.home === 'parents', D = devs(p), f = S.hfF || 'all';
    const need = D.filter(d => state(d)[0] !== '正常');
    let L = f === 'need' ? need : D.slice();
    if (f === 'wty') L = L.slice().sort((a, b) => (wty(a) + 'z').localeCompare(wty(b) + 'z'));
    const G = ['big', 'tv', 'care'].map(k => [k, L.filter(d => cat(d) === k)]).filter(([, x]) => x.length);
    const row = d => `<button class="apR" data-hc="${d.id}"><img src="${img(d.name)}" alt=""><span class="n"><b>${esc(d.name)}${d.qty > 1 ? ' ×' + d.qty : ''}</b><small>${esc(room(d))}｜${care(d) ? esc(wty(d)) : (d.years != null ? '使用 ' + d.years + ' 年' : '') + '｜' + esc(wty(d))}</small></span>${tagH(state(d))}<span class="cv">›</span></button>`;
    const H = S.hh || {}, eco = window.JJJAPP && false;
    return `${J.hdr('家電檔案')}${J.homeBar ? J.homeBar() : ''}<div class="scroll" style="padding-top:12px">
      <div class="apChips" role="group" aria-label="篩選"><button data-hff="all" aria-pressed="${f === 'all'}">全部 ${D.length}</button><button data-hff="need" aria-pressed="${f === 'need'}">需處理 ${need.length}</button><button data-hff="wty" aria-pressed="${f === 'wty'}">依保固到期</button></div>
      ${G.length ? G.map(([k, x]) => `<div class="apG"><span>${CATN[k]}</span><span>${x.length} ${k === 'care' ? '項' : '台'}</span></div><div class="apL">${x.map(row).join('')}</div>`).join('') : '<div class="card muted">目前沒有需要處理的家電</div>'}
      ${p ? '<div class="muted pad" style="font-size:.8em">家電檔案依全國電子購買紀錄自動帶入；揪夜安設備由門市負責保固與檢修。</div>' : ''}${eco ? '' : ''}</div>`;
  };

  // ---------- 3、4、6、8 家電詳情（中心） ----------
  const SECN = ['wty', 'log', 'mt', 'man', 'eco'];
  function logs(d) {
    const O = ORD().filter(o => String(o.title || '').includes(String(d.name).replace(/客廳/, '')));
    const L = O.map(o => [o.created || '', (o.kind === 'fix' ? '家電維修｜' : o.kind === 'ac' ? '空調｜' : '修繕與安裝｜') + o.title.split('｜').pop(), o.id]);
    if (/冷氣/.test(d.name)) L.push(['2025/07', '冷氣清洗｜建工二門市・師傅', ''], ['2023/06', '冷媒補充｜維修服務', '']);
    if (care(d)) { const ins = (S.hh && S.hh.install) || {}; L.unshift([ins.label ? String(ins.label).split('（')[0] : '12/1', '師傅施工｜' + (ins.assignee || '吳師傅'), 'jy']); }
    return L;
  }
  V.hc = () => {
    const d = devs(S.home !== 'mine').find(x => x.id === S.hc); if (!d) return V.hf(); // 12/05：只看目前這個家的家電
    const st = state(d), op = S.hcOpen || (S.hcOpen = {}), k = renOf(d), showRen = st[0] === '建議換新' && k;
    const isOpen = s => op[d.id + s] != null ? op[d.id + s] : false;
    const sec = (s, t, sum, body, ext) => `<div class="apSec"><button data-hco="${d.id}|${s}" aria-expanded="${isOpen(s)}"><span>${t}${ext ? ' <span class="apT">擴展期</span>' : ''}</span><span>${isOpen(s) ? '<em>收起 ˄</em>' : sum + '<em>˅</em>'}</span></button>${isOpen(s) ? body : ''}</div>`;
    const kv = (a, b) => `<div class="kv"><span>${a}</span><span>${b}</span></div>`;
    const L = logs(d);
    const head = `<div class="apHd"><div class="t"><img src="${img(d.name)}" alt="${esc(d.name)}"><div><b class="nm">${esc(d.name)}${d.qty > 1 ? ' ×' + d.qty : ''}</b><small>${home(d)}・${esc(room(d))}｜${care(d) ? '揪夜安設備（門市負責）' : '購買紀錄自動帶入'}</small>${tagH(st)}</div></div>
      <div class="apSt">${care(d) ? `<div><span>安裝</span><b>12/1</b></div><div><span>施工保固</span><b>到 2027/12/01</b></div><div><span>電池</span><b>${/感測/.test(d.name) ? '約 3 週' : '約 11 個月'}</b></div>`
        : `<div><span>使用</span><b>${d.years != null ? d.years + ' 年' : '—'}</b></div><div><span>保固</span><b>${/過保/.test(d.warranty || '') ? '已過保' : esc(String(d.warranty || '').replace(' 到期', ''))}</b></div><div><span>${st[0] === '建議換新' ? '狀況' : '用電'}</span><b class="${d.warn ? 'r' : ''}">${esc(st[0] === '建議換新' ? d.status : d.warn && /用電/.test(d.status) ? d.status.replace('用電', '') : (d.kwh ? '約 ' + d.kwh + ' 度' : '正常'))}</b></div>`}</div>
      <div class="apBt">${care(d) ? `<button class="btn" data-req="設備問題">找門市店員</button>`
        : st[0] === '建議換新' ? `<button class="btn" data-rbfix="${d.id}">我要報修</button><button class="btn ghost" data-s4mt="${esc(d.name)}">預約保養</button>`
          : `<button class="btn" data-s4mt="${esc(d.name)}">預約保養</button><button class="btn ghost" data-rbfix="${d.id}">我要報修</button>`}</div></div>`;
    if (care(d)) return `${J.hdr('家電詳情')}<div class="scroll">${head}
      ${sec('wty', '保固', '施工保固 1 年', kv('施工保固', '到 2027/12/01（師傅）') + kv('設備保固', esc(d.warranty || '保固 2 年')) + kv('負責', '綁定門市｜門市店員'))}
      ${sec('log', '服務紀錄', esc(L[0] ? L[0][0] + ' ' + L[0][1] : '—'), L.map(([a, b, g]) => kv(esc(a) + ' ' + esc(b), g ? `<button class="lk" data-s4open="${g}">看服務進度 ›</button>` : '')).join(''))}</div>`;
    const R = showRen ? REN[k] : null;
    const ren = R ? `<div class="apSec" style="padding-bottom:12px"><button data-hco="${d.id}|ren" aria-expanded="true"><span>換新與以租代買</span><span><em>˄</em></span></button>
        <div class="s4m" style="font-size:.84em;color:var(--muted)">已用 ${d.years} 年、${esc(d.status)}，修理不划算；換新時師傅免費回收舊機。</div>
        <div class="apCur"><img src="${img(d.name)}" alt=""><span><b>${R.cur[0]}</b><small>${R.cur[1]}</small></span></div>
        <div class="apG" style="margin:6px 0 4px"><span>同類推薦（容量接近）</span><button class="rbLk" style="color:var(--brand)" data-go="cmp3" data-k="${k}">比較 3 款 ›</button></div>
        <div class="apPs">${R.P.map(([id, n, , g, , sv, pr, , , rk]) => `<button class="apP" data-apcard="${k}|${id}">${rk ? '<span class="rk">推薦</span>' : ''}<img src="${img(d.name)}" alt=""><b>${esc(n.replace(/（.款）/, ''))}<br>（${id}款）</b><small>${g}能效</small><div class="pr">${$n(pr)}</div><div class="sv">每年約省 ${$n(sv)} 電費</div></button>`).join('')}</div>
        <div class="apBt"><button class="btn ghost" data-req="聯絡門市店員">到門市看實品</button><button class="btn ghost" data-go="x28">以租代買試算</button></div></div>` : '';
    return `${J.hdr('家電詳情')}<div class="scroll">${head}${ren}
      ${sec('wty', '保固與發票', /過保/.test(d.warranty || '') ? '已過保（' + (2026 - (d.years || 0)) + '/05 到期）' : esc(wty(d)), kv('原廠保固', /過保/.test(d.warranty || '') ? '1 年，' + (2026 - (d.years || 0) + 1) + '/05 到期（已過保）' : esc(wty(d))) + kv('延長保固', '沒有') + kv('購買門市', '全國電子 建工二門市｜' + (2026 - (d.years || 0)) + '/05') + kv('電子發票', '<button class="lk" data-orig="電子發票">看發票 ›</button>')
        + `<button class="apAdd" data-go="x29"><span>延長保固＋居家意外險<small>過保家電也能加；修一次就回本</small></span><em>加購 ›</em></button>`)}
      ${sec('log', '服務紀錄', L.length ? L.length + ' 筆，最近 ' + esc(L[0][0]) + ' ' + esc(L[0][1].split('｜')[0]) : '還沒有紀錄', L.length ? L.map(([a, b, g]) => kv(esc(a) + ' ' + esc(b.split('｜')[0]) + `<small style="display:block;color:var(--muted);font-size:.85em">${esc(b.split('｜')[1] || '')}</small>`, g ? `<button class="lk" data-s4open="${g}">看服務進度 ›</button>` : '')).join('') : kv('目前沒有', ''))}
      ${sec('mt', '保養', d.warn && !showRen ? '建議現在清洗' : '每年一次', kv('建議', /冷氣/.test(d.name) ? '每年清洗一次；距上次已 16 個月' : '每年檢查一次') + kv('下次', d.warn ? '建議現在處理' : '2027/05') + (/冷氣/.test(d.name) ? `<button class="apAdd" data-go="x29"><span>冷氣清洗＋居家打掃<small>同一天到府，一次處理</small></span><em>加購 ›</em></button>` : ''))}
      ${sec('man', '說明書與型號', /冷氣/.test(d.name) ? '一對一分離式 3.6 kW' : /洗衣/.test(d.name) ? '直立式 11 kg' : '購買紀錄帶入', kv('型式', /冷氣/.test(d.name) ? '一對一分離式 3.6 kW' : /洗衣/.test(d.name) ? '直立式 11 kg' : '—') + kv('型號', '購買紀錄自動帶入') + kv('說明書', '<button class="lk" data-orig="說明書">看說明書 ›</button>') + kv('常見問題', '<button class="lk" data-aigo="1">問揪問 AI ›</button>'))}
      ${d.kwh ? sec('eco', '用電與減碳', '年耗電約 ' + Number(d.kwh).toLocaleString('en-US') + ' 度', kv('年耗電（估算）', '約 ' + Number(d.kwh).toLocaleString('en-US') + ' 度') + kv('能源效率', (d.grade || '—') + ' 級'), true) : ''}
      <div style="height:16px"></div></div>`;
  };
  // 比較 3 款
  V.cmp3 = () => {
    const k = S.cmpK || 'washer', R = REN[k], diff = S.cmpDiff !== false;
    const all = R.rows.map((n, i) => [n, R.me[i]].concat(R.P.map(p => i === 3 ? '約 ' + $n(p[5]) : i === 4 ? $n(p[6]) : p[[2, 3, 4, 5, 6, 7, 8][i]])));
    const L = diff ? all.filter(r => new Set(r.slice(2)).size > 1 || r[1] !== r[2]) : all;
    const best = Math.max(...R.P.map(p => p[5]));
    return `${J.hdr('比較 3 款')}<div class="scroll"><div class="card" style="margin-top:12px"><div class="apTg"><span>只看有差異的項目</span><button data-cmpd="1" aria-pressed="${diff}" aria-label="只看有差異的項目"></button></div>
      <table class="apTb"><thead><tr><th></th><th class="me"><img src="${img(k === 'ac' ? '冷氣' : '洗衣')}" alt="">你現在這台</th>${R.P.map(p => `<th><img src="${img(k === 'ac' ? '冷氣' : '洗衣')}" alt="">${p[0]}款</th>`).join('')}</tr></thead>
      <tbody>${L.map(r => `<tr><td>${r[0]}</td><td class="me">${r[1]}</td>${r.slice(2).map((v, i) => `<td class="${r[0] === '每年省電費' && R.P[i][5] === best ? 'r' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <div class="s4m" style="margin-top:8px;font-size:.82em;color:var(--muted)">相同項目已隱藏：${R.same}。電費以每度約 3 元估算，示範資料。</div></div>
      <div class="apBt" style="margin:0 20px">${R.P.map(p => `<button class="btn ghost" data-apcard="${k}|${p[0]}">看${p[0]}款</button>`).join('')}</div>${S.apCard ? cardSheet() : ''}</div>`;
  };
  function cardSheet() {
    const [k, id] = S.apCard.split('|'), R = REN[k], p = R.P.find(x => x[0] === id); if (!p) return '';
    return `<div class="rbBg" data-apx="1"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="商品小卡"><div class="grab"></div><img class="rbPimg" style="object-fit:contain;background:#F7F6F4" src="${img(k === 'ac' ? '冷氣' : '洗衣')}" alt="">
      <b style="font-size:1.08em">${esc(p[1])}</b><div class="rbPrice"><b>${$n(p[6])}</b><small>全國電子會員價（示範）</small></div><div class="rbPop3"><span>${p[3]}能效</span><span>舊機免費回收</span>${p[7] !== '不提供' ? '<span>可以租代買</span>' : ''}</div>
      <div class="rbKV"><span>跟你現在這台比</span><b>${k === 'ac' ? '能源效率提升' : '容量多 ' + (parseInt(p[2]) - 11) + ' kg'}，每年約省 ${$n(p[5])}</b></div><div class="rbKV"><span>安裝</span><b>含基本配管；由師傅到府</b></div><div class="rbKV"><span>保固</span><b>3 年</b></div><div class="rbKV"><span>庫存</span><b>建工二門市有展示機</b></div>
      ${window.JJJPROW ? window.JJJPROW.html({ 'AR 放現場': 'data-prowar="1"', 分享給家人: 'data-go="share"' }) : ''}
      <button class="btn" style="margin-top:12px" data-go="eprod" data-k="${k}|${id}">到全國電子線上購物看這款</button>
      <div class="apBt"><button class="btn ghost" data-req="聯絡門市店員">到門市看實品</button><button class="btn ghost" data-go="x28">以租代買</button></div><button class="btn ghost" style="margin-top:8px" data-apx="1">關閉</button></div></div>`;
  }
  // 全國電子線上購物商品頁（模擬）
  V.eprod = () => {
    const [k, id] = (S.eprod || 'washer|甲').split('|'), p = REN[k].P.find(x => x[0] === id);
    return `<div class="eShop"><div class="shtop"><button class="back" data-a="back" aria-label="返回" style="border:0;background:none;font:inherit;cursor:pointer">‹</button><b>線上購物</b><span>✕</span></div><div class="shurl">全國電子線上購物｜商品頁（示意）</div></div><div class="scroll">
      <div class="card"><img src="${img(k === 'ac' ? '冷氣' : '洗衣')}" alt="" style="width:100%;height:200px;object-fit:contain;background:#F7F6F4;border-radius:10px"><b style="display:block;margin-top:8px;font-size:1.1em">${esc(p[1])}</b><div class="rbPrice"><b>${$n(p[6])}</b><small>會員價（示範）</small></div>
      <div class="rbKV"><span>能源效率</span><b>${p[3]}</b></div><div class="rbKV"><span>到貨</span><b>${p[8]}</b></div><div class="rbKV"><span>安裝</span><b>含基本安裝、舊機回收</b></div></div>
      <div class="pad"><button class="btn" data-addcart="${k}_${BUYID[id]}|換新建議">加入購物車</button><div class="muted" style="font-size:.8em;text-align:center;margin-top:6px">原型示範：正式版開啟全國電子線上購物的商品頁</div></div></div>`;
  };

  // ---------- 10 我的服務（清單）：合併服務進度、線上報修清單、預約紀錄 ----------
  function services() {
    const L = [], ins = (S.hh && S.hh.install) || null;
    if (ins && ins.code && S4()) { const p = S4().pos('jy'), n = S4().N('jy'); const fin = p >= n || ins.status === '已完成'; L.push({ id: 'jy', done: fin, k: '到府安裝｜' + EN() + '家', t: '揪夜安安裝', in: (S4().rec('jy').slotText || ins.label || '') + '｜師傅', bar: S4().mini('jy'), st: fin ? ['已完成', 'g'] : ['進行中', ''], nx: fin ? '完工報告與保固已寫進家電檔案' : '安裝進行中', lk: ['看服務進度', 'jy'] }); }
    ORD().slice().reverse().forEach(o => { if (o.demo && o.track) { L.push(demoSvc(o)); return; } if (!S4()) return; const p = S4().pos(o.id), n = S4().N(o.id), fix = o.kind === 'fix', wait = fix && p === 1 && !o.quote;
      L.push({ id: o.id, done: p >= n || o.done, k: (fix ? '家電維修' : o.kind === 'ac' ? '空調移機與清洗' : '修繕與安裝') + '｜' + EN() + '家', t: o.title.replace('｜', '：'), in: (o.date || o.created || '') + (fix ? '｜維修服務' : '｜' + (o.store || '建工二門市')), bar: S4().mini(o.id), st: p >= n ? ['已完成', 'g'] : wait ? ['等你確認', 'am'] : ['進行中', ''], nx: wait ? '維修報價 $2,800，同意後才維修' : p >= n ? '已完工' : '專人會依你選的時段聯繫', lk: [wait ? '確認報價' : '看服務進度', o.id] }); });
    ((S.hh && S.hh.requests) || []).forEach(r => L.push({ id: 'q' + r.id, done: r.status === '已完成', k: (/保養/.test(r.kind) ? '保養詢問' : '設備問題') + '｜' + EN() + '家', t: r.kind === '設備問題' ? String(r.note || r.kind).split('，')[0] : r.kind, in: String(r.created_at || '').slice(5, 10).replace('-', '/') + ' 送出｜' + esc((S.hh.household && S.hh.household.store) || '門市'), bar: miniStatic(0), st: ['門市處理中', 'g'], nx: '門市會電話聯絡你', lk: null }));
    const bk = S.hh && S.hh.booking; if (bk) L.push({ id: 'b', done: S.ph >= 2, k: '門市諮詢｜' + EN() + '家', t: '揪居家門市諮詢', in: esc((window.JJJ.visitLabel && window.JJJ.visitLabel()) || bk.label || '') + '｜' + esc(bk.store || ''), bar: miniStatic(S.ph >= 2 ? 4 : 0), st: S.ph >= 2 ? ['已完成', 'g'] : ['已預約', ''], nx: S.ph >= 2 ? '門市店員已整合報價' : '帶長輩一起到店確認方案', lk: null, btn: window.JJJ.visitLabel && S.ph < 2 ? '<button data-go="vrec">看預約紀錄</button>' : '' });
    return L;
  }
  // 12/08 S40 售後示範單（示範時間「半年後」，store11.js 寫進林媽媽家）：除濕機報修、客廳冷氣清洗、揪夜安夜燈半年健檢；進度用單子自己的段落
  const TKN = { fix: '家電維修', care: '保養清洗', ins: '修繕與安裝' };
  const NX = { fix: '王小明在民族店受理，代為送修（或約師傅到府）；修好後補建進家電檔案', care: '系統依使用 11 年主動提醒｜師傅 6/20 09:00 到府', ins: '遠端檢查電量與靈敏度正常；異常才派師傅' };
  function demoSvc(o) {
    const T = o.track, c = Math.min(o.tk | 0, T.length - 1), done = c >= T.length - 1, k = TKN[o.ty] || '服務';
    const bar = `<ol class="s4bar sm" aria-label="服務進度 ${T.length} 段"><span class="fill" style="width:calc((100% - 40px) * ${c / (T.length - 1)})"></span>${T.map((n, i) => `<li class="${i < c || done ? 'dn' : i === c ? 'cu' : ''}"><i>${i + 1}</i>${n}</li>`).join('')}</ol>`;
    const inf = o.ty === 'fix' ? EN() + '家｜' + esc(o.warranty || '') + '、使用 3 年<br>' + esc(o.created || '') + ' 陳小姐線上報修（不記得在哪裡買，依序號查保固）<br><span style="color:var(--muted);font-size:.85em">示範流程｜實際以門市規定為準</span>'
      : EN() + '家｜' + esc(o.desc || '');
    return { id: o.id, ty: o.ty, home: o.home || 'parents', done, k: k + '｜' + EN() + '家', t: o.title, in: inf, bar, st: done ? ['已完成', 'g'] : c > 0 ? ['進行中', ''] : ['已受理', ''], nx: NX[o.ty] || '', fk: o.ty === 'fix' ? '目前進度' : '下一步', fv: o.ty === 'fix' ? `<b>${esc(T[c])}</b>｜${esc(NX.fix)}` : null, lk: null, btn: '' };
  }
  const miniStatic = c => `<ol class="s4bar sm" aria-label="服務進度 4 段"><span class="fill" style="width:calc((100% - 40px) * ${Math.min(c, 3) / 3})"></span>${['預約', '到府', '施工', '完工'].map((n, i) => `<li class="${i < c ? 'dn' : i === c ? 'cu' : ''}"><i>${i + 1}</i>${n}</li>`).join('')}</ol>`;
  V.mysvc = () => {
    const A = services(), t = S.msT || 'on', on = A.filter(x => !x.done), dn = A.filter(x => x.done), L = t === 'on' ? on : dn;
    return `${J.hdr('我的服務')}<div class="scroll"><div class="apTabs" role="tablist"><button role="tab" data-mst="on" aria-selected="${t === 'on'}">進行中 ${on.length}</button><button role="tab" data-mst="dn" aria-selected="${t === 'dn'}">已完成 ${dn.length}</button></div>
      ${L.length ? L.map(x => `<div class="apSv"><div class="h"><span>${x.k}</span><span class="st ${x.st[1]}">${x.st[0]}</span></div><b class="tt">${esc(x.t)}</b><div class="in">${x.in}</div>${x.bar}
        <div class="ft"><span>${x.nx}</span>${x.lk ? `<button data-s4open="${x.lk[1]}">${x.lk[0]} ›</button>` : ''}</div></div>`).join('') : '<div class="card muted">目前沒有服務紀錄</div>'}
      <div class="muted pad" style="font-size:.8em">全國電子門市預約與揪居家的服務都列在這裡；新的報修從「報修與預約到府」送出。</div>
      <div class="pad"><button class="btn ghost" data-go="rb">報修與預約到府</button></div></div>`;
  };

  // ---------- 掛在既有畫面：要處理的事（排序、一列一顆按鈕、先顯示 3 項）、居家地圖點房間、報修入口 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (v === 'm2') {
      const sec = [...view.querySelectorAll('.sec')].find(x => /^要處理的事/.test(x.textContent.trim())); if (!sec) return;
      const box = sec.nextElementSibling; if (!box) return;
      const rows = [...box.querySelectorAll(':scope > .row')].filter(r => !/目前沒有要處理的事/.test(r.textContent));
      const rank = r => r.querySelector('[data-rb="prog"]') ? (/檢測|報價/.test(r.textContent) ? 0 : 1) : r.querySelector('[data-rbook],[data-req*="預約"]') ? 3 : r.querySelector('[data-req]') ? 2 : 4;
      const lab = r => ['預約｜等你確認', '預約｜到府', '保養', '提醒', /保固到/.test(r.textContent) ? '保固' : '提醒'][rank(r)];
      rows.sort((a, b) => rank(a) - rank(b));
      rows.forEach((r, i) => { r.classList.add('apTd'); const s = r.querySelector('span'); if (s && !s.querySelector('.apLb')) s.insertAdjacentHTML('afterbegin', `<small class="apLb" style="display:block;color:var(--muted);font-size:.78em">${lab(r)}</small>`); const pb = r.querySelector('[data-rb="prog"]'); if (pb && rank(r) === 0) pb.textContent = '確認報價'; if (rank(r) === 2) { const q = r.querySelector('[data-req]'); const nm = (r.querySelector('span').childNodes[1] || {}).textContent || ''; if (q && nm) { q.removeAttribute('data-req'); q.setAttribute('data-s4mt', nm.trim()); q.textContent = '預約保養'; } } box.appendChild(r); if (i >= 3 && !S.tdAll) r.style.display = 'none'; });
      const tag = sec.querySelector('.tag'); if (rows.length) { if (tag) tag.textContent = rows.length; else sec.insertAdjacentHTML('beforeend', ` <span class="tag">${rows.length}</span>`); }
      if (rows.length > 3) box.insertAdjacentHTML('beforeend', `<button class="apMore" data-tdall="1">${S.tdAll ? '收起' : '看全部 ' + rows.length + ' 項 ›'}</button>`);
    }
    if (v === 'rb') { // 26 進行中的服務：列出目前那一筆＋我的服務
      const sec = [...view.querySelectorAll('.sec')].find(x => /^進行中的服務/.test(x.textContent.trim())); if (!sec) return;
      const A = services().filter(x => !x.done), box = sec.nextElementSibling, btn = view.querySelector('[data-rb="prog"].btn');
      if (box) box.outerHTML = A.length ? `<div class="card"><div class="apTd" style="border:0"><span class="n"><small>${A[0].k}</small><b>${esc(A[0].t)}</b><small class="s">${A[0].nx}</small></span><button class="tag" data-s4open="${A[0].id}">看進度</button></div></div>` : '<div class="card muted">目前沒有進行中的服務</div>';
      if (btn) { btn.textContent = '我的服務 ›'; btn.removeAttribute('data-rb'); btn.setAttribute('data-go', 'mysvc'); }
      const t = sec.querySelector('.tag'); if (t) t.textContent = A.length;
    }
  });
  // 12 居家地圖點房間：房間卡下面加「這個房間的家電與設備」
  const wrapPop = () => { const R = window.JJJRB; if (!R || R.pop.ap) return; const p0 = R.pop; R.pop = function (k, L) { const h = p0(k, L); if (!h) return h; const nm = { bed: '臥室', hall: '走道', bath: '浴室', kit: '廚房', liv: '客廳' }[k] || '';
      const D = devs(true).filter(d => nm && room(d).includes(nm)); const plan = /夜燈|燈條|感測/.test('') ;
      const list = D.length ? D.map(d => `<button class="apR" data-hc="${d.id}"><img src="${img(d.name)}" alt=""><span class="n"><b>${esc(d.name)}${d.qty > 1 ? ' ×' + d.qty : ''}</b><small>${esc(care(d) ? '揪夜安設備' : (d.years != null ? '使用 ' + d.years + ' 年' : ''))}</small></span>${tagH(state(d))}</button>`).join('') : `<div class="muted" style="font-size:.84em;padding:6px 0">這個房間還沒有登錄家電${plan ? '' : ''}</div>`;
      return h.replace(/<\/div>$/, `<div class="apRoom"><div class="h"><span>${nm}的家電與設備</span><button data-go="hf">看家電檔案 ›</button></div>${list}</div></div>`); }; R.pop.ap = 1; };
  wrapPop(); window.addEventListener('load', wrapPop);

  // ---------- 動作 ----------
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-hff],[data-hco],[data-cmpd],[data-apcard],[data-apx],[data-mst],[data-tdall],[data-go="cmp3"],[data-go="eprod"]'); if (!t) return;
    const d = t.dataset;
    if (d.hff) { S.hfF = d.hff; return keep(); }
    if (d.hco) { const [id, s] = d.hco.split('|'); if (s === 'ren') return; const o = S.hcOpen || (S.hcOpen = {}); o[id + s] = !o[id + s]; return keep(); }
    if (d.cmpd) { S.cmpDiff = S.cmpDiff === false; return keep(); }
    if (d.apcard) { S.apCard = d.apcard; if ((S.stack[S.stack.length - 1]) !== 'cmp3') { S.cmpK = d.apcard.split('|')[0]; } return keep(); }
    if (d.apx) { if (t.classList.contains('rbBg') && e.target !== t) return; S.apCard = null; return keep(); }
    if (d.mst) { S.msT = d.mst; return keep(); }
    if (d.tdall) { S.tdAll = !S.tdAll; return keep(); }
    if (d.go === 'cmp3') { e.stopImmediatePropagation(); S.cmpK = d.k || S.cmpK || 'washer'; S.apCard = null; return go('cmp3'); }
    if (d.go === 'eprod') { e.stopImmediatePropagation(); S.eprod = d.k; S.apCard = null; return go('eprod'); }
  }, true);
  // 家電詳情的商品小卡，在家電詳情頁也能開（不跳頁）
  const hc0 = V.hc; V.hc = () => { const h = hc0(); return S.apCard && (S.stack[S.stack.length - 1] === 'hc') ? h.replace(/<\/div>$/, cardSheet() + '</div>') : h; };
  window.JJJAPPL = { img, room, state, services };
})();
