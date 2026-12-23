// 揪居家｜預約門市完整流程（D9，2026/12/12 使用者「照這樣改」）
// 順序：居家評估結果 → 到店準備 → 回答與推薦 → 商品小卡／比較同類 → 選時間 → 預約完成 → 預約紀錄（換時段、不用到店了、到店報到）
// 資料只存在這台瀏覽器（localStorage jjj_visit_v1），店員端 consultant.html 讀同一份；Demo 不真的發 LINE，提醒只做預覽。
// 已刪：留言給門市、請門市回撥（揪揪答不了的題自動記給店員）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, go } = J;
  const WK = '日一二三四五六', KEY = 'jjj_visit_v1', FAQKEY = 'jjj_faq_v1';
  const STAFF = '王小明', STORE_SHORT = '高雄民族店';
  ['vp', 'vr', 'vpc', 'vrec', 'vline'].forEach(v => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); });

  // ---------- 資料 ----------
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const uid = () => (S.me && S.me.email) || 'guest';
  const rec = () => all()[uid()] || {};
  const put = patch => { const a = all(); a[uid()] = Object.assign({}, a[uid()] || {}, patch); try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { } return a[uid()]; };
  const faqN = () => { try { return JSON.parse(localStorage.getItem(FAQKEY) || '{}'); } catch (e) { return {}; } };
  const EN = () => esc((S.ctx && S.ctx.elder) || '林媽媽');
  const P = sku => (window.JJJSHOP && window.JJJSHOP.BY[sku]) || {};
  const md = d => (d.getMonth() + 1) + '/' + d.getDate();
  const mdw = d => md(d) + '（' + WK[d.getDay()] + '）';
  const isoOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const storeName = () => S.store || (S.hh && S.hh.household && S.hh.household.store) || 'Digital City 高雄民族店';

  // 到店準備六題（1～4 由居家評估帶入）
  const Q = [
    ['who', '誰要用', ['78 歲', '扶牆走'], 1, true], ['path', '哪一段路', ['臥室到浴室'], 1, true, '約 5 公尺'],
    ['when', '什麼時候不方便', ['半夜', '起床 2 次'], 1, true], ['bad', '哪裡不方便（可複選）', ['太暗', '門檻', '地滑', '沒扶手'], 1, true],
    ['home', '家裡條件', ['床邊插座 1 個', '自有房子', '可以鑽孔'], 0, false], ['qs', '想問的問題（可多題）', ['床邊插座不夠怎麼辦？', '感應夜燈要裝幾顆？', '可以申請長照補助嗎？'], 0, false]
  ];
  const DEFPREP = { who: ['78 歲', '扶牆走'], path: ['臥室到浴室'], when: ['半夜', '起床 2 次'], bad: ['太暗', '地滑'], home: ['床邊插座 1 個', '自有房子'], qs: [], oth: {}, othT: {} };
  const prep = () => Object.assign({}, DEFPREP, rec().prep || {});
  const sumLine = p => [p.who.concat(p.othT.who ? [p.othT.who] : []).join('、'), p.when.join('、'), p.bad.join('、'), (p.home[0] || '')].filter(Boolean).join('・');
  // 常一起看的商品（價格、圖沿用線上購物商品）
  const PD = {
    light: { n: 'IRIS LED 造型感應燈（電池式）', why: '走道太暗', tip: '走道太暗，人走過就亮，乾電池供電免配線', no: '2165872', stock: '展示區 2', tag: '最符合' },
    mat: { n: 'KEYTOSS 專利環保止滑墊', why: '浴室門口濕', tip: '浴室門口濕，貼上止滑墊，踩上去更穩', no: '2117310', stock: '倉庫，要調貨' },
    strip: { n: 'PHILIPS WiZ 全彩燈帶 2 米', why: '浴室門檻 0.4 cm', tip: '浴室門檻有高低差，燈帶一直亮，夜間看得到門檻', no: '2121313', stock: '展示區 1', tag: '常一起看' },
    btn: { n: '床邊呼叫鈴', why: '躺著按得到', tip: '半夜需要幫忙時按一下，家裡門鈴會響', no: '2107531', stock: '展示區 3', tag: '同一段路' }
  };
  const FIRST = ['light', 'mat'], MORE = ['strip', 'btn'];
  const price = k => '$' + Number(P(k).price || 0).toLocaleString('en-US');
  // 揪揪回答：答得了（綠）直接答，答不了（黃）自動記給店員，不另設留言
  const ANS = {
    '可以申請長照補助嗎？': { a: '可以。先打 1966 長照專線申請評估；通過後，扶手、防滑這類居家無障礙改善可以申請補助，項目和金額以照專評估為準。', src: '長照 2.0 居家無障礙環境改善服務' },
    '床邊插座不夠怎麼辦？': { a: '先用電池式的背膠感應夜燈，不佔插座；要插電的設備，到店請店員看你家插座位置再配。', src: '揪夜安標準配置' },
    '感應夜燈要裝幾顆？': { a: '臥室到浴室約 5 公尺，建議床邊、走道、浴室門口各 1 顆，共 3 顆。', src: '揪夜安標準配置' },
    '租屋可以裝扶手嗎？': { a: '背膠或免鑽孔款不傷牆面，通常可以；要鑽孔先問房東，師傅到府會幫你評估。', src: '揪居家常見問題' }
  };
  const RISK = ['電線', '插座', '延長線', '開關箱', '配線', '瓦斯', '220'];
  function answerOf(q) {
    if (ANS[q]) return Object.assign({ tier: 'g' }, ANS[q]);
    if (RISK.some(k => q.includes(k))) return { tier: 'y' };
    const kb = (window.JJJKB || []).find(x => x.k && String(x.k).split(/[、，,]/).some(w => w.length > 1 && q.includes(w)));
    return kb ? { tier: 'g', a: kb.a, src: kb.src || '揪居家常見問題' } : { tier: 'y' };
  }
  const asked = p => p.qs.concat(p.oth.qs && p.othT.qs ? [p.othT.qs.trim()].filter(Boolean) : []);
  const ords = () => { const n = faqN(); return [['床邊插座不夠怎麼辦？', 23], ['感應夜燈要裝幾顆？', 18], ['租屋可以裝扶手嗎？', 12]].map(([q, c]) => [q, c + (n[q] || 0)]).sort((a, b) => b[1] - a[1]); };
  const itemsOf = () => { const r = rec(); return r.items || []; };

  // ---------- 小元件 ----------
  const top = (t, back) => `<div class="top"><button class="back" data-a="back" aria-label="返回上一頁">‹ ${back || '返回'}</button><h1>${t}</h1><button class="aplus" data-a="big" aria-pressed="${S.big}">大字</button></div>`;
  const thumbs = L => L.map(k => `<img class="vsth" src="${esc(P(k).img || '')}" alt="">`).join('');
  // S130：約今天的，前一天的期限已經過了，改寫「到店前都能填」
  const late = v => fromIso(v.d) <= new Date();
  const deadline = v => { const d = fromIso(v.d); d.setDate(d.getDate() - 1); return mdw(d) + ' 23:59'; };
  const visit = () => rec().visit || null;
  const live = () => { const v = visit(); return v && v.status !== '已取消' ? v : null; };
  const isToday = v => v && (v.d === isoOf(today0()) || rec().demoToday);
  const lvOf = v => { const t = v.lv; return t == null ? '' : ['人少', '普通', '人多'][t]; };

  if (!document.getElementById('vsCss')) {
    const st = document.createElement('style'); st.id = 'vsCss'; st.textContent = `
.vs .hint{margin:10px 20px 4px;font-size:.86em;color:var(--muted);line-height:1.6}
.vs .blk{background:var(--card);border-radius:16px;margin:10px 20px 0;padding:14px 16px}
.vs .blk .q{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}.vs .blk .q b{font-size:.98em}.vs .blk .q small{color:var(--muted);font-size:.78em;flex:none}
.vs .chs{display:flex;flex-wrap:wrap;gap:8px}.vs .vsc{border:1.5px solid #D8D2CC;background:#fff;border-radius:999px;padding:8px 13px;font:inherit;font-size:.9em;color:var(--ink);min-height:40px;cursor:pointer}
.vs .vsc[aria-pressed="true"]{border-color:var(--brand);color:var(--brand);background:#FFF5F7;font-weight:700}
.vs .vsi{width:100%;margin-top:10px;border:1.5px solid #D8D2CC;border-radius:12px;padding:10px 12px;font:inherit;background:#fff;color:var(--ink)}
.vs .pl{color:var(--muted);font-size:.85em;align-self:center}
.vs .bar{padding:12px 20px;height:auto;overflow:visible;background:none;border-radius:0} /* S68 12/14：和全域進度條 .bar（高 6px、隱藏）撞名，確認預約按鈕被切掉 */.vs .bar .btn{margin:0 0 8px}
.vs .ch{display:flex;gap:8px;margin:12px 20px 0;align-items:flex-start}.vs .ch img.av{width:34px;height:34px;border-radius:50%;flex:none;object-fit:cover}
.vs .me{margin:12px 20px 0;display:flex;justify-content:flex-end}.vs .me span{background:var(--brand);color:#fff;border-radius:16px 16px 4px 16px;padding:9px 14px;max-width:84%;font-size:.92em;line-height:1.5}
.vs .ans{background:var(--card);border-radius:14px;padding:12px 14px;flex:1;min-width:0;line-height:1.6;font-size:.92em}
.vs .ans .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
.vs .tg{font-size:.72em;font-weight:700;border-radius:6px;padding:2px 8px}.vs .tg.g{background:#E3F1E8;color:#1E6B3A}.vs .tg.y{background:#FBF0D9;color:#7A5300}
.vs .src{margin-top:6px;font-size:.8em;color:var(--muted)}.vs .help{display:flex;gap:8px;margin-top:8px}.vs .help button{border:1px solid #D8D2CC;background:#fff;border-radius:999px;font:inherit;font-size:.8em;padding:4px 12px;min-height:32px;color:var(--ink)}
.vs .help button[aria-pressed="true"]{border-color:var(--brand);color:var(--brand)}
.vs .oth{margin:14px 20px 0;background:var(--card);border-radius:14px;padding:6px 16px}.vs .oth .t{font-weight:700;padding:10px 0 4px}
.vs .oth .r{border-top:1px solid #EEE8E6;padding:11px 0}.vs .oth .r button.q{display:flex;width:100%;justify-content:space-between;background:none;border:0;font:inherit;text-align:left;color:var(--ink);padding:0;min-height:32px}.vs .oth .r button.q span+span{color:var(--muted);font-size:.85em}
.vs .oth .r p{margin:8px 0 0;font-size:.88em;line-height:1.6;color:#4A4242}
.vs h3.vh{margin:18px 20px 0;text-align:center;font-size:1em}
.vs .pg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 20px 0}
.vs .pk{background:var(--card);border-radius:14px;overflow:hidden;position:relative;display:flex;flex-direction:column}
.vs .s28rec .pk{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;padding:0 14px;overflow:visible} /* S68 12/14：「換一個」按鈕和商品卡 .pk 撞名，字擠在上緣 */
.vs .pk .im{width:100%;aspect-ratio:1/1;object-fit:cover;background:#EEE;display:block;border:0;padding:0;cursor:pointer}
.vs .pk .bd{padding:10px 12px 12px;display:flex;flex-direction:column;gap:6px;flex:1}.vs .pk .bd b{font-size:.88em;line-height:1.35}
.vs .pk .why{font-size:.74em;border:1px solid #BFDCC9;color:#1E6B3A;border-radius:4px;padding:1px 6px;align-self:flex-start}
.vs .pk .pr{display:flex;justify-content:space-between;align-items:baseline}.vs .pk .pr b{color:var(--brand);font-size:1.1em}.vs .pk .pr small{color:var(--muted);font-size:.74em}
.vs .pk .add{background:var(--brand);color:#fff;border:0;border-radius:8px;font:inherit;font-size:.84em;font-weight:700;min-height:40px;margin-top:auto}
.vs .pk .add.off{background:#fff;color:var(--brand);border:1.5px solid var(--brand)}
.vs .pk .badge{position:absolute;left:0;top:0;background:#333;color:#fff;font-size:.72em;font-weight:700;padding:3px 8px;border-radius:0 0 8px 0}
.vs .more{text-align:center;margin:12px 20px 0;color:var(--muted);font-size:.85em}
.vsf{position:sticky;bottom:0;background:#F4F2F0;border-top:1px solid #E7E2DF;padding:10px 20px;display:flex;align-items:center;gap:12px}
.vsf .l{font-size:.86em;line-height:1.5}.vsf .l button{display:block;background:none;border:0;color:var(--brand);font:inherit;font-weight:700;padding:0;min-height:32px}.vsf .btn{margin:0;flex:1}
.vs .sum{display:flex;gap:10px;align-items:center;background:var(--card);border-radius:14px;margin:12px 20px 0;padding:10px 14px}.vs .sum .t{flex:1;min-width:0;font-size:.9em;line-height:1.5}.vs .sum .t b{display:block}
.vs .sum button.ed{background:none;border:0;color:var(--brand);font:inherit;font-size:.88em;min-height:44px;padding:0 4px}
.vs .vsth{width:40px;height:40px;border-radius:8px;object-fit:cover;background:#EEE;flex:none}.vs .sum .ths{display:flex;gap:6px}
.vs .gr{background:#E3F1E8;border-radius:16px;margin:12px 20px 0;padding:16px}.vs .gr b.s{color:#1E6B3A}.vs .gr .big{font-size:1.2em;font-weight:700;margin:4px 0}
.vs .yl{background:#FBF0D9;color:#7A5300;border-radius:10px;padding:9px 12px;font-size:.86em;line-height:1.6;margin:10px 20px 0}
.vs .pcimg{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:#EEE}
.vs .pcb{background:var(--card);border-radius:16px;margin:-30px 16px 0;position:relative;padding:14px 16px}
.vs .pcb .nm{font-size:1.05em;font-weight:700}.vs .pcb .pp{display:flex;justify-content:space-between;align-items:baseline;margin-top:4px}.vs .pcb .pp b{font-size:1.4em;color:var(--brand)}.vs .pcb .pp small{color:var(--muted)}
.vs .pcb .rc{background:#E3F1E8;color:#1E6B3A;border-radius:10px;padding:8px 10px;font-size:.86em;line-height:1.6;margin-top:10px}
.vs .two{display:flex;gap:8px;margin-top:12px}.vs .two .btn{margin:0;flex:1}
.vs .cmp{width:100%;border-collapse:collapse;font-size:.88em}.vs .cmp td,.vs .cmp th{padding:9px 6px;border-top:1px solid #EEE8E6;text-align:center;vertical-align:middle}.vs .cmp td:first-child{color:var(--muted);text-align:left;width:26%}
.vs .cmp .tn{font-size:.82em}.vs .cmp img{width:62px;height:62px;border-radius:8px;object-fit:cover}
.vs .rc2{background:var(--card);border-radius:16px;margin:12px 20px 0;padding:16px}.vs .rc2 .h{display:flex;justify-content:space-between;align-items:center}.vs .rc2 .h b{font-size:1.1em}
.vs .tgg{font-size:.76em;font-weight:700;border-radius:6px;padding:3px 9px;background:#E3F1E8;color:#1E6B3A}.vs .tgr{background:#EFEBEA;color:#3A3333}
.vs .in{background:#F6F4F3;border-radius:12px;padding:10px 12px;margin-top:10px;display:flex;gap:10px;align-items:center;font-size:.88em;line-height:1.6}.vs .in .t{flex:1;min-width:0}
.vs .in button.ed{background:none;border:0;color:var(--brand);font:inherit;min-height:44px;padding:0 4px}
.vs .row2{display:flex;gap:8px;margin-top:12px}.vs .row2 .btn{margin:0;flex:1}
.vs .qrb{background:#F6F4F3;border-radius:14px;padding:14px;margin-top:12px;text-align:center}.vs .qrb svg{width:150px;height:150px;display:block;margin:8px auto;background:#fff;padding:6px;border-radius:6px}
.vs .ln{background:#8FA9D8;margin:0;padding:12px 14px 20px;min-height:100%}.vs .lnh{background:#2D3A52;color:#fff;padding:12px 14px;font-weight:700}
.vs .lnc{background:#fff;border-radius:14px;padding:12px 14px;line-height:1.7;font-size:.9em;margin-bottom:12px}.vs .lnc .a{border-top:1px solid #EEE;margin:0 -14px;padding:11px 14px;text-align:center;display:block;width:calc(100% + 28px);background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:var(--ink);min-height:44px}.vs .lnc .a.r{color:var(--brand);font-weight:700}
.vs .dm{margin:12px 20px 0;font-size:.82em;color:var(--muted);text-align:center;line-height:1.6}
`; document.head.appendChild(st);
  }

  // ---------- ② 到店準備 ----------
  V.vp = () => {
    const p = prep(), v = live();
    const blk = ([k, t, opts, fromAsm, , plain]) => {
      const sel = p[k] || [], other = p.oth[k];
      const chips = opts.concat(['其他']).map(o => o === '其他'
        ? `<button class="vsc" data-vs="oth|${k}" aria-pressed="${!!other}">其他</button>`
        : `<button class="vsc" data-vs="chip|${k}|${esc(o)}" aria-pressed="${sel.includes(o)}">${esc(o)}</button>`).join('');
      return `<div class="blk" data-vsq="${k}"><div class="q"><b>${Q.indexOf(Q.find(x => x[0] === k)) + 1}. ${t}</b>${fromAsm ? '<small>居家評估已帶入</small>' : ''}</div><div class="chs">${chips}${plain ? `<span class="pl">${plain}</span>` : ''}</div>${other ? `<input class="vsi" data-vsin="${k}" value="${esc(p.othT[k] || '')}" placeholder="${k === 'qs' ? '輸入想問的問題' : '自己輸入'}" aria-label="${t}，其他">` : ''}</div>`;
    };
    return `${top('預約門市｜到店準備')}<div class="scroll vs" style="padding-top:8px"><div class="hint">照順序點選，約 2 分鐘；選「其他」可以自己打字；不想填可以跳過</div>${Q.map(blk).join('')}
      <div class="bar"><button class="btn" data-vs="send">送出，看回答和推薦</button><button class="btn ghost" data-vs="skip">先跳過</button></div></div>`;
  };

  // ---------- ③ 回答與推薦 ----------
  const pcard = (k, first) => { const d = PD[k], on = itemsOf().includes(k);
    return `<div class="pk" data-vsp="${k}">${first && d.tag === '最符合' ? '<span class="badge">最符合</span>' : ''}<button class="im" data-vs="open|${k}" aria-label="${esc(d.n)}，看商品小卡" style="background:url('${esc(P(k).img || '')}') center/cover"></button>
      <div class="bd"><b>${esc(d.n)}</b><span class="why">因為：${esc(d.why)}</span><div class="pr"><b>${price(k)}</b><small>可到店看</small></div>
      <button class="add ${on ? '' : 'off'}" data-vs="item|${k}" aria-pressed="${on}">${on ? '已加入到店想看' : '＋ 到店看'}</button></div></div>`; };
  V.vr = () => {
    const r = rec(), p = prep(); if (r.items === undefined) put({ items: FIRST.slice() });
    const Lq = asked(p), items = itemsOf(), v = live(), open = S.vsOpen || {};
    const bub = Lq.map(q => { const a = answerOf(q);
      return `<div class="me"><span>${esc(q)}</span></div><div class="ch">${window.JJJP && JJJP.role ? JJJP.role('jiujiu', 34) : ''}<div class="ans" data-vsa="${a.tier}"><div class="hd"><b>揪揪</b><span class="tg ${a.tier}">${a.tier === 'g' ? '直接回答' : '需店員確認'}</span></div>
        ${a.tier === 'g' ? `${esc(a.a)}<div class="src">依據：${esc(a.src)}</div><div class="help"><button data-vs="help|${esc(q)}|1" aria-pressed="${(S.vsHelp || {})[q] === 1}">有幫助</button><button data-vs="help|${esc(q)}|0" aria-pressed="${(S.vsHelp || {})[q] === 0}">還是不懂</button></div>`
          : `這題要看實際的規格和現場狀況，我先記下來，${STAFF}到店時當面回答你。<div class="src">已記在你的預約裡，不用另外留言</div>`}</div></div>`; }).join('');
    const others = ords().filter(([q]) => !Lq.includes(q)).map(([q], i) => `<div class="r"><button class="q" data-vs="exp|${esc(q)}" aria-expanded="${!!open[q]}"><span>${esc(q)}</span><span>${open[q] ? '收合' : '展開'}</span></button>${open[q] ? `<p>${esc((ANS[q] || {}).a || '')}</p>` : ''}</div>`).join('');
    return `${top('預約門市｜回答與推薦')}<div class="scroll vs" style="padding-top:0"><div class="sum" style="margin-top:0;border-radius:0"><div class="t">${esc(sumLine(p))}</div><button class="ed" data-vs="go|vp">修改</button></div>
      ${bub}<div class="oth"><div class="t">其他人也問</div>${others}</div>
      <h3 class="vh">常一起看的商品</h3><div class="pg">${FIRST.map(k => pcard(k, 1)).join('')}${S.vsMore ? MORE.map(k => pcard(k)).join('') : ''}</div>
      ${S.vsMore ? '' : '<div class="more"><button class="zlink" data-vs="more" style="min-height:44px">往下還有更多商品</button></div>'}<div style="height:84px"></div></div>
      <div class="vsf"><div class="l">已加入 ${items.length} 項<button data-vs="cmp">比較同類</button></div><button class="btn" data-vs="${v ? 'done' : 'time'}">${v ? '完成，回預約紀錄' : '下一步：選時間'}</button></div>${S.vsSheet === 'cmp' ? cmpSheet() : ''}`;
  };
  function cmpSheet() {
    const items = itemsOf(), c = (k, t) => `<button class="add ${items.includes(k) ? '' : 'off'}" data-vs="item|${k}" style="width:100%;border:1.5px solid var(--brand);border-radius:8px;min-height:36px;font:inherit;font-size:.82em;background:${items.includes(k) ? 'var(--brand)' : '#fff'};color:${items.includes(k) ? '#fff' : 'var(--brand)'}">${items.includes(k) ? '已加入' : '加入'}</button>`;
    return `<div class="rbBg vs" data-vs="shx"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="比較同類"><div class="grab"></div><div style="font-weight:700;margin-bottom:8px">比較同類｜夜間照明</div>
      <table class="cmp"><tr><td></td><td><img src="${esc(P('light').img)}" alt=""><div class="tn">感應夜燈</div></td><td><img src="${esc(P('strip').img)}" alt=""><div class="tn">門檻提示燈條</div></td></tr>
      <tr><td>價格</td><td><b>${price('light')}</b></td><td><b>${price('strip')}</b></td></tr><tr><td>什麼時候亮</td><td>人走過</td><td>一直亮</td></tr><tr><td>安裝</td><td>背膠</td><td>背膠</td></tr><tr><td>適合</td><td>走道太暗</td><td>門檻 0.5 cm 以上</td></tr>
      <tr><td></td><td>${c('light')}</td><td>${c('strip')}</td></tr></table><button class="btn ghost" style="margin-top:12px" data-vs="shx">關閉，回推薦商品</button></div></div>`;
  }

  // ---------- ④ 商品小卡（回到原位） ----------
  V.vpc = () => {
    const k = S.vsCard || 'light', d = PD[k], on = itemsOf().includes(k), rel = k === 'light' ? ['strip', 'btn'] : k === 'mat' ? ['strip', 'light'] : ['light', 'mat'];
    return `${top('商品小卡')}<div class="scroll vs" style="padding-top:0;background:var(--bg)"><img class="pcimg" src="${esc(P(k).img)}" alt="${esc(d.n)}"><div class="pcb"><div class="nm">${esc(d.n)}</div><div class="pp"><b>${price(k)}</b><small>${d.no ? '官網貨號 ' + d.no : ''}</small></div><div class="rc">推薦給你：${esc(d.tip)}</div>
      ${window.JJJPROW ? window.JJJPROW.html({ '3D 看看': `data-prowbb="${['light', 'strip', 'rail', 'mat'].includes(k) ? k : ''}"`, 'AR 放現場': 'data-vs="ar"', 放進我家: `data-prowbb="${['light', 'strip', 'rail', 'mat'].includes(k) ? k : ''}"`, 比較同類: 'data-vs="cmp"', 分享給家人: 'data-go="share"' }) : '<div class="two"><button class="btn ghost" data-go="bb">放進我家</button><button class="btn ghost" data-vs="ar">AR 放現場</button></div>'}</div>
      <h3 class="vh">你可能也想看</h3><div class="pg">${rel.map(x => `<div class="pk"><button class="im" data-vs="open|${x}" aria-label="${esc(PD[x].n)}" style="background:url('${esc(P(x).img || '')}') center/cover"></button><div class="bd"><b>${esc(PD[x].n)}</b><span class="why" style="border-color:#D8D2CC;color:var(--muted)">${esc(PD[x].tag || '同一段路')}</span><div class="pr"><b>${price(x)}</b><small>＋到店看</small></div><button class="add ${itemsOf().includes(x) ? '' : 'off'}" data-vs="item|${x}">${itemsOf().includes(x) ? '已加入到店想看' : '＋ 到店看'}</button></div></div>`).join('')}</div>
      <div style="height:84px"></div></div><div class="vsf"><button class="btn" data-vs="item|${k}" aria-pressed="${on}">${on ? '已加入到店想看' : '加入到店想看'}</button></div>${S.vsSheet === 'cmp' ? cmpSheet() : ''}`;
  };

  // ---------- ⑥ 選時間（⑨ 換時段同一個畫面） ----------
  const SLOT_T = ['10:30', '14:00', '16:30', '19:00'];
  function slotList() {
    const L = S.slots; if (!L) return null;
    const out = [], have = {}, y = new Date().getFullYear(), m0 = new Date().getMonth() + 1;
    L.forEach(x => { const m = String(x.label).match(/(\d+)\/(\d+).*?(\d\d:\d\d)/); if (!m) return; const yy = +m[1] < m0 - 6 ? y + 1 : y, d = yy + '-' + String(m[1]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0'); have[d] = 1; out.push({ id: x.slot, d, t: m[3], full: !!x.full }); });
    const now = new Date();
    for (let i = 0; i < 15; i++) { // 後端只給前 2 天：其餘天數用同一份營業時間補齊（示範）
      const d = new Date(today0().getTime() + i * 864e5), k = isoOf(d); if (have[k]) continue;
      SLOT_T.forEach((t, j) => { const [h, mi] = t.split(':').map(Number), at = new Date(d); at.setHours(h, mi, 0, 0); if (at.getTime() < now.getTime() + 36e5) return;
        out.push({ id: k + 'T' + t, d: k, t, full: (d.getDate() * 3 + j) % 7 === 0, syn: true }); });
    }
    return out.sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t));
  }
  V.b4 = () => {
    const chg = !!S.vsChg, v = live(), items = itemsOf(), L = slotList(); S._vsL = L;
    const cfg = L && J.s28reg ? J.s28reg({ key: 'b4', title: '希望到店的時間', recLab: '這個時段店裡人少', recSub: '', list: L, levels: ['人少', '普通', '人多'], warn: `${EN()}要本人到店確認方案` }) : `<div class="card muted">讀取可預約的時段…</div>`;
    const sm = items.length ? `<div class="sum"><div class="ths">${thumbs(items.slice(0, 2))}</div><div class="t"><b>到店要看 ${items.length} 項</b>${STAFF}會先備好</div><button class="ed" data-vs="go|vr">修改</button></div>` : '';
    return `${top(chg ? '預約紀錄｜換時段' : '預約門市｜選時間')}<div class="scroll vs" style="padding-top:0">${chg && v ? `<div class="yl">原本 ${esc(v.label)}</div>` : ''}${sm}${cfg}
      <div class="bar"><button class="btn" data-vs="book" ${S.slot ? '' : 'disabled'}>${chg ? '改到這個時間' : '確認預約'}</button></div></div>`;
  };
  async function book() {
    const L = S._vsL || [], x = L.find(y => y.id === S.slot); if (!x || S._vsBusy) return;
    let real = x.id; if (x.syn) { const f = (S.slots || []).find(y => !y.full); if (!f) return toast('目前沒有可預約的時段'); real = f.slot; }
    S._vsBusy = true;
    try { await J.api('/bookings', { method: 'POST', body: { store: storeName(), slot: real } }); await J.LOAD.gl(); }
    catch (e) { S._vsBusy = false; return toast(e.message || '預約失敗，請稍後再試'); }
    S._vsBusy = false;
    const lv = (() => { const el = document.querySelector('[data-s28box="b4"] .s28sl button[aria-pressed="true"] small'); const t = el ? el.textContent : ''; return /人少/.test(t) ? 0 : /人多/.test(t) ? 2 : /普通/.test(t) ? 1 : null; })();
    const d = fromIso(x.d), label = mdw(d) + ' ' + x.t, old = visit();
    put({ visit: { id: x.id, d: x.d, t: x.t, label, store: storeName(), staff: STAFF, status: '已預約', lv, at: Date.now(), willCome: true, ready: {}, code: '168' }, prepDoneAt: (rec().prep && rec().prepAt) || null });
    patchBooked();
    const chg = S.vsChg; S.vsChg = false; S.slot = null; S.slots = null; if (S.s28) delete S.s28.b4; S.vsLater = false;
    S.stack = chg ? ['home', 'vrec'] : ['home', 'b5']; render(); if (chg) toast('已改到 ' + label);
  }
  function patchBooked() { const v = live(); if (S.booked && v) S.booked.slot = v.label; }
  if (J.LOAD && J.LOAD.gl) { const g0 = J.LOAD.gl; J.LOAD.gl = async function () { const r = await g0.apply(this, arguments); patchBooked(); return r; }; }

  // S130：已經有報價或已排安裝時不能再約問診；直接給進度和門市電話，不等到按「確認預約」才擋
  const b4pl = V.b4;
  V.b4 = () => {
    if (!(S.ph >= 2 && S.ph < 9) || window.JJJ_LIVE) return b4pl();
    const go2 = S.ph === 2 ? ['pl', '看門市報價'] : ['m2', '看安裝進度'];
    return `${top('預約門市')}<div class="scroll vs" style="padding-top:0"><div class="gr"><b class="s">${S.ph === 2 ? '報價已經送到了' : '已經排好到府安裝'}</b><div style="margin-top:6px;line-height:1.7">${STAFF}（高雄民族店）正在處理${EN()}家，不用再預約問診。</div></div>
      <div class="bar"><button class="btn" data-go="${go2[0]}">${go2[1]}</button><a class="btn ghost" href="tel:073477997" style="display:block;text-align:center;text-decoration:none;margin-top:10px;box-sizing:border-box">打給高雄民族店 07-347-7997</a></div><div class="hint" style="text-align:center">想改時間、改項目或到店看實品，直接跟${STAFF}說</div></div>`;
  };

  // ---------- ⑦ 預約完成 ----------
  const b5o = V.b5;
  V.b5 = () => {
    const v = live(); if (!v) return b5o();
    const items = itemsOf(), r = rec(), done = !!r.prepAt;
    return `${top('預約門市｜預約完成').replace('<button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button>', '<span class="tsp"></span>')}<div class="scroll vs" style="padding-top:0">
      <div class="gr"><b class="s">已預約</b><div class="big">${esc(v.label)}</div><div style="font-size:.9em;color:#4A4242">${esc(v.store)}｜${STAFF}</div><div style="font-size:.88em;color:#1E6B3A;margin-top:6px">${EN()}要一起到店，現場確認後才下單</div></div>
      ${items.length ? `<div class="sum"><div class="ths">${thumbs(items.slice(0, 2))}</div><div class="t"><b>到店要看 ${items.length} 項</b>${STAFF}會先備好</div></div>` : ''}
      ${done || S.vsLater ? '' : `<div class="rc2"><b>要不要先填到店準備？</b><div class="hint" style="margin:6px 0 12px">約 2 分鐘。填了會看到推薦商品，${STAFF}到店前會先備好你想看的。</div><button class="btn" data-vs="go|vp">填到店準備</button><button class="btn ghost" data-vs="later">之後再說</button><div class="hint" style="text-align:center;margin:0">${late(v) ? '到店前都能填' : '前一天 20:00 LINE 會再提醒，23:59 前都能填'}</div></div>`}
      <div class="bar"><button class="btn ghost" data-vs="go|vrec">看預約紀錄</button><button class="btn ghost" data-vs="home">回揪居家首頁</button></div></div>`;
  };

  // ---------- ⑧ 預約紀錄 ----------
  function qrSvg() { // 示意條碼（不是真的 QR Code）：固定樣式
    let s = 1234567; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, N = 25, c = 6, cells = [];
    const fin = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let on; if (fin(x, y)) { const lx = x % (N - 7 >= x && x >= 7 ? 99 : 1) , ax = x < 7 ? x : x - (N - 7), ay = y < 7 ? y : y - (N - 7); on = ax === 0 || ax === 6 || ay === 0 || ay === 6 || (ax >= 2 && ax <= 4 && ay >= 2 && ay <= 4); } else on = rnd() > .52; if (on) cells.push(`<rect x="${x * c}" y="${y * c}" width="${c}" height="${c}"/>`); }
    return `<svg viewBox="0 0 ${N * c} ${N * c}" role="img" aria-label="到店報到條碼（示意）" fill="#1F1A1A">${cells.join('')}</svg>`;
  }
  const cancelSheet = () => `<div class="rbBg vs" data-vs="shx"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="不用到店了"><div class="grab"></div><b style="font-size:1.05em">確定不用到店了嗎？</b><p style="margin:8px 0 14px;line-height:1.7;font-size:.9em">這個時段會讓給其他人。之後想看商品，可以再預約。</p><button class="btn" data-vs="cancel">確定，取消預約</button><button class="btn ghost" data-vs="shx">再想想</button></div></div>`;
  V.vrec = () => {
    const v = visit(), r = rec(); const items = itemsOf(), p = prep(), nq = asked(p).length;
    if (!v) return `${top('預約紀錄')}<div class="scroll vs" style="padding-top:0"><div class="rc2"><b>還沒有門市預約</b><div class="hint" style="margin:6px 0 12px">先做居家評估，再約時間到店看實品。</div><button class="btn" data-go="b4">預約門市</button></div></div>`;
    const cancelled = v.status === '已取消', today = !cancelled && isToday(v), pr = !!r.prepAt;
    const tag = cancelled ? '<span class="tgg tgr">已取消</span>' : today ? '<span class="tgg">今天</span>' : `<span class="tgg">已指派${STAFF}</span>`;
    const inner = cancelled ? '' : pr ? `<div class="in"><div class="ths" style="display:flex;gap:6px">${thumbs(items.slice(0, 2))}</div><div class="t">到店準備：問 ${nq} 題、看 ${items.length} 項<br><span style="color:var(--muted)">可修改到 ${deadline(v)}</span></div><button class="ed" data-vs="go|vp">修改</button></div>`
      : `<div class="in"><div class="t">還沒填到店準備${items.length ? `；到店要看 ${items.length} 項` : ''}<br><span style="color:var(--muted)">${late(v) ? '到店前都能填' : '可填到 ' + deadline(v)}</span></div><button class="ed" data-vs="go|vp">填到店準備</button></div>`;
    const qr = today ? (v.checkedIn ? `<div class="gr" style="margin:12px 0 0"><b class="s">已報到 ${esc(v.checkedIn)}</b><div style="font-size:.9em;margin-top:4px">${STAFF}會馬上接待你們</div></div>` : `<div class="qrb"><b>到店報到</b><div class="hint" style="margin:2px 0">給店員掃這個條碼</div>${qrSvg()}<div>或告訴店員手機後 3 碼：<b>${esc(v.code || '168')}</b></div></div><div class="hint" style="margin:8px 0 0;text-align:center">預約當天才會出現；長輩也可以用自己的手機</div>`) : '';
    return `${top('預約紀錄')}<div class="scroll vs" style="padding-top:0"><div class="rc2" data-vsrec="1"><div class="h"><b>門市諮詢</b>${tag}</div><div style="margin-top:6px;font-size:.92em">${esc(v.label)}｜${STORE_SHORT}</div>${inner}${qr}
      ${cancelled ? `<div class="row2"><button class="btn" data-go="b4">重新預約</button></div>` : today ? '' : `<div class="row2"><button class="btn ghost" style="border-width:2px" data-vs="chg">換時段</button><button class="btn ghost" data-vs="cancelq">不用到店了</button></div><div class="hint" style="margin:8px 0 0">想到新問題，按上面的「修改」回到到店準備改</div>`}</div>
      ${cancelled ? '' : `<div class="bar" style="padding-top:8px"><button class="btn ghost" data-go="vline">看 LINE 提醒預覽（示範）</button>${today ? '' : '<button class="zlink" data-vs="demoToday" style="display:block;margin:6px auto;min-height:44px">示範：切到到店當天，看到店報到</button>'}</div>`}</div>${S.vsSheet === 'cancel' ? cancelSheet() : ''}`;
  };
  async function cancel() {
    const b = S.booked;
    if (b && b.id) { try { await J.api('/bookings/' + b.id + '/cancel', { method: 'POST' }); await J.LOAD.gl(); } catch (e) { /* 示範資料：後端已取消過就略過 */ } }
    const v = visit(); if (v) put({ visit: Object.assign({}, v, { status: '已取消' }), demoToday: false });
    S.vsSheet = null; render(); toast('已取消預約，時段讓給其他人');
  }

  // ---------- ⑪ LINE 提醒預覽（示範，不發送） ----------
  V.vline = () => {
    const v = visit() || { label: '12/13（日）10:30', t: '10:30', d: isoOf(today0()) }, p = prep(), Lq = asked(p), yq = Lq.filter(q => answerOf(q).tier === 'y').length, d0 = fromIso(v.d); d0.setDate(d0.getDate() - 1);
    const items = itemsOf().map(k => ({ light: '感應夜燈', mat: '止滑地墊', strip: '門檻提示燈帶', btn: '床邊呼叫鈴' }[k])).filter(Boolean);
    return `${top('LINE 提醒預覽')}<div class="scroll vs" style="padding-top:0;background:#8FA9D8"><div class="lnh">五子登科</div><div class="ln"><div class="dm" style="color:#fff;margin:0 0 10px">示範預覽：前一天 20:00 由 LINE 官方帳號送出，這裡不會真的發送</div>
      <div class="lnc"><small style="color:var(--muted)">預約提醒｜${mdw(d0)}20:00</small><div style="font-size:1.1em;font-weight:700;margin:2px 0">明天 ${esc(v.t)} 到民族店</div>${Lq.length ? `你問的 ${Lq.length} 題，${yq} 題${STAFF}到店回答<br>` : ''}${items.length ? `${STAFF}會備好：${esc(items.join('、'))}<br>` : ''}想到新問題，今晚 23:59 前都能改。
        <button class="a r" data-vs="come">我會到</button><button class="a r" style="font-weight:400" data-vs="go|vp">修改到店準備</button><button class="a" data-vs="chg">換時段</button><button class="a" data-vs="cancelq">不用到店了</button></div>
      <div class="lnc"><small style="color:var(--muted)">還沒寫問題的人看到</small><div>還沒填到店準備，今晚 23:59 前填，店員明天開店前會先準備。</div><button class="a r" data-vs="go|vp" style="border:0;text-align:left;padding-left:0">填到店準備</button></div></div></div>`;
  };

  // ---------- 事件 ----------
  document.addEventListener('input', e => { const t = e.target.closest && e.target.closest('[data-vsin]'); if (!t) return; const p = prep(), k = t.dataset.vsin; p.othT = Object.assign({}, p.othT, { [k]: t.value }); put({ prep: p }); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-vs]'); if (!t) return;
    const [a, x, y] = t.dataset.vs.split('|'); const scr = document.querySelector('#view .scroll');
    if (a === 'chip') { const p = prep(), L = (p[x] || []).slice(), i = L.indexOf(y); i >= 0 ? L.splice(i, 1) : L.push(y); p[x] = L; put({ prep: p }); return render(); }
    if (a === 'oth') { const p = prep(); p.oth = Object.assign({}, p.oth, { [x]: !p.oth[x] }); put({ prep: p }); return render(); }
    if (a === 'send' || a === 'skip') { const p = prep(), Lq = asked(p); put({ prep: p }); if (a === 'send') put({ prepAt: Date.now(), asks: { y: Lq.filter(q => answerOf(q).tier === 'y'), g: Lq.filter(q => answerOf(q).tier === 'g') } }); return go('vr'); }
    if (a === 'go') return go(x);
    if (a === 'home') { S.stack = ['home', 'm2']; return render(); }
    if (a === 'more') { S.vsMore = true; return render(); }
    if (a === 'exp') { S.vsOpen = Object.assign({}, S.vsOpen); S.vsOpen[x] = !S.vsOpen[x]; return keepY(); }
    if (a === 'help') { S.vsHelp = Object.assign({}, S.vsHelp, { [x]: +y }); return keepY(); }
    if (a === 'item') { const r = rec(), L = (r.items || []).slice(), i = L.indexOf(x); i >= 0 ? L.splice(i, 1) : L.push(x); put({ items: L }); return keepY(); }
    if (a === 'open') { S.vsY = scr ? scr.scrollTop : 0; S.vsCard = x; return go('vpc'); }
    if (a === 'cmp') { S.vsSheet = 'cmp'; return keepY(); }
    if (a === 'shx') { if (t.classList.contains('rbBg') && e.target !== t) return; S.vsSheet = null; return keepY(); }
    if (a === 'time') { S.vsChg = false; return go('b4'); }
    if (a === 'done') return go('vrec');
    if (a === 'ar') return toast('示範：開啟相機，把這個商品放到你家走道看看');
    if (a === 'book') return book();
    if (a === 'later') { S.vsLater = true; return render(); }
    if (a === 'chg') { S.vsChg = true; S.slot = null; S.slots = null; if (S.s28) delete S.s28.b4; return go('b4'); }
    if (a === 'cancelq') { S.vsSheet = 'cancel'; if (S.stack[S.stack.length - 1] !== 'vrec') return go('vrec'); return render(); }
    if (a === 'cancel') return cancel();
    if (a === 'demoToday') { put({ demoToday: true }); return render(); }
    if (a === 'come') { const v = visit(); if (v) put({ visit: Object.assign({}, v, { willCome: true }) }); return toast('已回覆：我會到（示範）'); }
  });
  function keepY() { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const n = document.querySelector('#view .scroll'); if (n) n.scrollTop = y; }
  // 商品小卡回上一頁（回推薦商品）時回到原本捲動的位置；前往 b4 前把「換時段」旗標歸零
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (v === 'vr' && S.vsY != null) { const sc = view.querySelector('.scroll'); if (sc) sc.scrollTop = S.vsY; S.vsY = null; }
    if (v === 'vrec' && S.vsSheet !== 'cancel') S.vsSheet = null;
    if (v !== 'vr' && v !== 'vpc' && S.vsSheet === 'cmp') S.vsSheet = null;
    if (v === 'b3') { /* 居家評估結果：下一步卡片由 app.html 畫 */ }
  });
  // 我的服務（appl.js）的「門市諮詢」卡用：顯示家人實際選的時段，並連到預約紀錄
  J.visitLabel = () => { const x = live(); return x ? x.label : ''; };
  J.visitRec = rec; J.visitPut = put;
})();
