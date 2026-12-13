// 揪居家｜服務進度 4 段＋預約時間選擇（12/01 使用者確認：服務進度第 6 版、S28 第 3 版、完工付款第 5 版）
// 修繕工坊 8 步驟收成 4 段（預約、到府、施工、完工），原本步驟保留成小步驟；揪夜安安裝進度與報修服務進度共用。
// 中間大格依小步驟換成那一步的完整畫面；已完成的段可點開看當時畫面。
// 進度圈：已完成＝實心紅底白色數字（不打勾），進行中＝紅框，未開始＝灰框。
// 配色：標題、欄位名灰色，一般內容正常，只有重要的才用紅色。資料存在瀏覽器（示範）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast } = J;
  const go = v => J.go(v);
  const keep = () => { const sc = document.querySelector('#view > .scroll, #view .scroll'), y = sc ? sc.scrollTop : 0; J.render(); const s2 = document.querySelector('#view > .scroll, #view .scroll'); if (s2) s2.scrollTop = y; };
  const EN = () => esc((S.ctx && S.ctx.elder) || '長輩');
  const $n = n => '$' + Number(n).toLocaleString('en-US');
  const WK = '日一二三四五六';
  const RW = 'jjj_rw', RB = 'jjj_rb';
  const ldk = k => { try { return JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { return {}; } };
  const svk = (k, d) => { try { localStorage.setItem(k, JSON.stringify(d)); } catch (e) { } };
  const ins = () => (S.hh && S.hh.install) || {};
  const jyKey = () => ins().code || 'demo';
  const tech = () => { const a = ins().assignee || '吳師傅'; return /師傅$/.test(a) ? a : a + '師傅'; };
  const md = d => (d.getMonth() + 1) + '/' + d.getDate();
  const mdw = d => md(d) + '（' + WK[d.getDay()] + '）';
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

  if (!document.getElementById('s4Css')) { const s = document.createElement('style'); s.id = 's4Css'; s.textContent = `
.s4hd{background:var(--card,#fff);margin:10px 20px 0;border-radius:14px;padding:10px 14px 12px}
.s4hd .t{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700}.s4hd .t .tag{flex:none}
.s4hd .s{font-size:.8em;color:var(--muted);margin-top:2px;display:flex;justify-content:space-between;gap:8px}.s4hd .s button{border:0;background:none;color:var(--brand);font:inherit;cursor:pointer;padding:0;flex:none}
.s4bar{display:flex;justify-content:space-between;margin:12px 6px 0;position:relative;padding:0;list-style:none}
.s4bar:before{content:"";position:absolute;left:23px;right:23px;top:13px;height:3px;background:#E3E3E3}
.s4bar .fill{position:absolute;left:23px;top:13px;height:3px;background:var(--brand)}
.s4bar li{z-index:1;text-align:center;width:46px;font-size:.84em;color:#AAA}
.s4bar li i{display:block;margin:0 auto 4px;width:28px;height:28px;border-radius:50%;background:#fff;border:2px solid #CCC;font-style:normal;font-size:.95em;color:#AAA;line-height:24px;font-weight:700}
.s4bar li.dn i{background:var(--brand);border-color:var(--brand);color:#fff}.s4bar li.dn{color:var(--ink)}
.s4bar li.cu i{border:3px solid var(--brand);color:var(--brand);line-height:22px;box-shadow:0 0 0 4px #FAD5DD}.s4bar li.cu{color:var(--brand);font-weight:700}
.s4bar.sm{margin:8px 0 2px}.s4bar.sm li{width:40px;font-size:.78em}.s4bar.sm li i{width:24px;height:24px;line-height:20px;font-size:.85em}.s4bar.sm li.cu i{line-height:18px;box-shadow:none}
.s4bar.sm:before,.s4bar.sm .fill{top:11px;left:20px}.s4bar.sm:before{right:20px}
.s4now{margin:12px 14px 0}.s4now h4{font-size:1.1em;margin:0}.s4now h4 span{color:var(--brand)}
.s4sub{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.s4sub button{display:inline-flex;align-items:center;gap:4px;font:inherit;font-size:.84em;border-radius:14px;padding:3px 10px 3px 7px;background:#fff;border:1px solid #E3E3E3;color:#AAA;cursor:pointer}
.s4sub button svg{width:15px;height:15px;flex:none}.s4sub button:disabled{cursor:default}
.s4sub .sd{color:var(--ink);border-color:#CCC}.s4sub .sc{color:#fff;background:var(--brand);border-color:var(--brand);font-weight:700}
.s4sub .sv{outline:2px solid var(--brand);outline-offset:1px}
.s4now p{font-size:.84em;color:var(--muted);margin:6px 0 0}
.s4back{display:flex;justify-content:space-between;align-items:center;margin:8px 20px 0;background:#FFF8E6;color:#8A5A00;border-radius:10px;padding:7px 12px;font-size:.84em}.s4back button{border:0;background:none;color:var(--brand);font:inherit;cursor:pointer}
.s4pane{margin:8px 20px 0;border-radius:14px;overflow:auto;border:1px solid #E5E2DF;background:var(--bg);max-height:440px;position:relative}
.s4pane .who{position:sticky;float:right;top:8px;margin:8px 8px -30px 0;z-index:5;background:rgba(29,36,51,.82);color:#fff;font-size:.72em;border-radius:10px;padding:2px 8px}
.s4pane .scroll{overflow:visible;flex:none;padding-bottom:10px}.s4pane .trkWrap{height:230px;min-height:0}.s4pane nav.nav{display:none}
.s4mini{display:flex;align-items:center;gap:8px;background:var(--card,#fff);padding:10px 14px;font-size:.92em;border-bottom:1px solid var(--line)}.s4mini span{color:var(--muted)}.s4mini b{flex:1;text-align:center;margin-right:40px}
.s4fam{display:flex;justify-content:space-between;margin:8px 20px 0;background:var(--card,#fff);border-radius:12px;padding:9px 12px;font-size:.86em;color:#2E7D4F}.s4fam button{border:0;background:none;color:var(--muted);font:inherit;cursor:pointer;flex:none}
.s4act{margin:8px 20px 0}.s4act .btn{margin:0}.s4act .btn+.btn{margin-top:8px}
.s4done{background:var(--card,#fff);margin:12px 20px 14px;border-radius:14px;padding:6px 12px}
.s4done .h{font-size:.86em;color:var(--muted);padding:6px 0}
.s4done .r{display:flex;align-items:center;gap:8px;width:100%;padding:8px 0;border:0;border-top:1px solid #F0EEEC;background:none;font:inherit;font-size:.9em;color:var(--ink);cursor:pointer;text-align:left}
.s4done .r i{width:20px;height:20px;border-radius:50%;background:var(--brand);color:#fff;font-style:normal;font-size:.72em;text-align:center;line-height:20px;flex:none;font-weight:700}
.s4done .r small{color:#999;margin-left:auto;font-size:.8em}
.s4done .sl{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px 28px}.s4done .sl button{border:1px solid #E3E3E3;background:#fff;border-radius:12px;font:inherit;font-size:.8em;padding:2px 9px;color:var(--ink);cursor:pointer}
.s4peek{border:1px solid #EEE;border-radius:10px;overflow:hidden;height:120px;margin:0 0 8px 28px;pointer-events:none;background:var(--bg)}.s4peek>div{transform:scale(.5);transform-origin:top left;width:200%}
.s4c{background:var(--card,#fff);border-radius:14px;margin:10px 20px;padding:14px}
.s4c h3{font-size:1em;margin:0 0 4px}.s4m{font-size:.82em;color:var(--muted);line-height:1.6}
.s4kv{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #F1EFED;font-size:.92em}.s4kv:last-child{border:0}.s4kv>span:first-child{color:var(--muted);flex:none}.s4kv>span:last-child,.s4kv>b{text-align:right}
.s4kv button{border:0;background:none;font:inherit;color:var(--ink);cursor:pointer;padding:0;text-align:right}.s4kv button:after{content:" ›";color:#AAA}
.s4tot{display:flex;justify-content:space-between;align-items:baseline;padding-top:12px}.s4tot b{font-size:.95em}.s4tot span{color:var(--brand);font-size:1.45em;font-weight:700}
.s4note{margin:10px 20px;background:#FFF8E6;border-radius:10px;padding:9px 12px;font-size:.82em;color:#8A5A00;line-height:1.6}
.s4ph{background:#D9D5D1;border-radius:10px;height:110px;display:flex;align-items:center;justify-content:center;color:#666;font-size:.86em;margin:10px 0}
.s4tech{display:flex;gap:12px;align-items:center}.s4tech img{width:46px;height:54px;flex:none}
.s4sr{display:flex;justify-content:space-between;align-items:center;width:100%;padding:11px 0;border:0;border-bottom:1px solid #F1EFED;background:none;font:inherit;cursor:pointer;color:var(--ink)}
.s4sr .l{color:var(--muted)}.s4sr .r{display:flex;gap:8px;align-items:center}.s4sr .pd{font-size:.8em;color:var(--muted)}.s4sr .cv{color:#AAA;width:12px}
.s4det{background:#F8F7F6;border-radius:10px;padding:6px 10px;margin:2px 0 8px}.s4det .x{display:flex;justify-content:space-between;font-size:.86em;color:#555;padding:4px 0}.s4det small{display:block;font-size:.76em;color:var(--muted);padding:2px 0 4px}
.s4sec{font-size:.86em;color:var(--muted);margin:14px 16px 0}
.s4opt{display:flex;gap:10px;align-items:flex-start;width:calc(100% - 40px);margin:8px 20px;padding:11px 12px;background:var(--card,#fff);border:1px solid #E3E3E3;border-radius:12px;font:inherit;text-align:left;cursor:pointer;color:var(--ink)}
.s4opt i{flex:none;width:18px;height:18px;border-radius:50%;border:2px solid #CCC;margin-top:2px}.s4opt[aria-pressed="true"]{border:2px solid var(--brand);background:#FFF5F7}.s4opt[aria-pressed="true"] i{border:5px solid var(--brand)}
.s4opt b{display:block;font-size:.95em}.s4opt small{font-size:.8em;color:var(--muted)}
.s4ir{display:flex;justify-content:space-between;align-items:center;width:calc(100% - 40px);margin:10px 20px;padding:13px 14px;background:var(--card,#fff);border:0;border-radius:14px;font:inherit;cursor:pointer;color:var(--ink)}.s4ir .l{color:var(--muted)}.s4ir em{font-style:normal;color:#AAA;margin-left:6px}
.s4in{width:100%;border:1px solid #DDD;border-radius:10px;padding:9px 12px;font:inherit;margin-top:8px}
.s4mst{display:flex;justify-content:space-around;padding:4px 0}.s4mst div{text-align:center;font-size:.76em;color:#AAA}.s4mst i{display:block;margin:0 auto 4px;width:24px;height:24px;border-radius:50%;border:2px solid #CCC;font-style:normal;line-height:20px;font-weight:700;background:#fff}
.s4mst .dn i{background:var(--brand);border-color:var(--brand);color:#fff}.s4mst .dn{color:var(--ink)}.s4mst .cu i{border-color:var(--brand);color:var(--brand)}.s4mst .cu{color:var(--ink);font-weight:700}
.s4task{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #F1EFED;font-size:.9em}.s4task i{width:16px;height:16px;border:1.5px solid #CCC;border-radius:4px;flex:none;margin-top:3px}.s4task.dn{color:#AAA}.s4task.dn i{background:#CCC}
.s4task.cu{background:#FDECEF;border-radius:10px;padding:9px 10px;border:0}.s4task.cu i{border-color:var(--brand)}.s4task small{display:block;color:var(--muted);font-size:.84em}
.s4acc{display:flex;gap:8px;margin-top:8px}.s4acc span{flex:1;border:1px solid #DDD;border-radius:10px;padding:9px 0;text-align:center}
.s28 .lab{display:flex;justify-content:space-between;align-items:center;font-weight:700;margin-bottom:8px}.s28 .lab button{border:0;background:none;color:var(--brand);font:inherit;font-size:.88em;font-weight:500;cursor:pointer}
.s28rec{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;border:2px solid var(--brand);background:#FFF5F7;border-radius:12px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer;color:var(--ink)}
.s28rec b{display:block;font-size:1.06em}.s28rec small{font-size:.8em;color:var(--muted)}.s28rec .pk{flex:none;background:var(--brand);color:#fff;border-radius:16px;padding:6px 14px;font-size:.9em;font-weight:700}.s28rec[aria-pressed="true"] .pk{background:#fff;color:var(--brand);border:1.5px solid var(--brand)}
.s28strip{display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:4px;scrollbar-width:none}
.s28d{flex:none;width:46px;border:1px solid #E3E3E3;border-radius:10px;text-align:center;padding:6px 0 5px;background:#fff;font:inherit;cursor:pointer;color:var(--ink)}
.s28d small{display:block;font-size:.72em;color:var(--muted)}.s28d b{display:block;font-size:1.05em}.s28d i{display:block;width:6px;height:6px;border-radius:50%;background:var(--brand);margin:3px auto 0}
.s28d em{display:block;font-style:normal;font-size:.68em;color:var(--muted);margin-top:2px}.s28d[aria-pressed="true"] em{color:#FAD5DD}.s28d.off em{color:#BBB}.s28d i{display:none}.s28rec.none{border-color:#E3E3E3;background:#fff}.s28rec .pk{font:inherit;border:0;background:none;color:var(--brand);font-weight:700;min-height:44px;padding:0 4px;cursor:pointer}
.s28d.off{background:#F2F2F2;color:#BBB;border-color:#EEE;cursor:default}.s28d.off small{color:#CCC}.s28d.off i{background:transparent}.s28d.few i{background:#E8A33D}
.s28d[aria-pressed="true"]{background:var(--brand);border-color:var(--brand);color:#fff}.s28d[aria-pressed="true"] small{color:#FAD5DD}.s28d[aria-pressed="true"] i{background:#fff}
.s28lg{display:flex;gap:12px;font-size:.76em;color:var(--muted);margin-top:8px}.s28lg span:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:4px;vertical-align:middle;background:var(--brand)}.s28lg .f:before{background:#E8A33D}.s28lg .x:before{background:#CCC}
.s28sl{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.s28sl button{border:1px solid #DDD;border-radius:10px;padding:9px 0;text-align:center;font:inherit;font-size:.95em;background:#fff;cursor:pointer;color:var(--ink);line-height:1.3}
.s28sl button small{display:block;font-size:.72em;color:var(--muted)}.s28sl button[aria-pressed="true"]{border:2px solid var(--brand);color:var(--brand);font-weight:700;background:#FFF5F7}.s28sl button:disabled{background:#F2F2F2;color:#BBB;cursor:default}
.s28warn{margin-top:10px;background:#FFF8E6;border-radius:10px;padding:8px 10px;font-size:.82em;color:#8A5A00;line-height:1.6}
.s28cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}
.s28cal .w{font-size:.78em;color:var(--muted);padding:4px 0}
.s28cal button,.s28cal span.c{height:44px;border-radius:10px;font:inherit;font-size:.98em;padding-top:5px;border:0;background:none;color:var(--ink);cursor:pointer}
.s28cal i{display:block;width:6px;height:6px;border-radius:50%;margin:3px auto 0;background:var(--brand)}.s28cal .f i{background:#E8A33D}
.s28cal .x{color:#CCC;cursor:default}.s28cal .x i{background:transparent}.s28cal span.c{color:#DDD}.s28cal [aria-pressed="true"]{background:var(--brand);color:#fff}.s28cal [aria-pressed="true"] i{background:#fff}
.s28mh{display:flex;justify-content:space-between;align-items:center;font-weight:700;margin-bottom:8px}.s28mh button{border:0;background:none;font-size:1.3em;color:var(--muted);cursor:pointer;padding:0 8px}.s28mh button:disabled{color:#DDD}`; document.head.appendChild(s); }

  // ================= 預約時間選擇（S28，7 處共用） =================
  // 最快可到府推薦卡＋近 14 天日期列＋兩小時到達時段＋看月曆
  const T2 = ['09:00–11:00', '11:00–13:00', '14:00–16:00', '16:00–18:00'];
  const st28 = k => { S.s28 = S.s28 || {}; return S.s28[k] || (S.s28[k] = {}); };
  const dayOff = d => { const n = Math.round((d - day0()) / 864e5); return n < 2 || d.getDay() === 0 || d.getDay() === 6; };
  // D1（12/12）：忙碌度分三級，規則放這一處。到府＝師傅排程（已派工單數÷出勤師傅數）；到店＝門市監視器即時人數；示範用固定規則算
  const LV_HOME = ['較空', '普通', '較忙'];
  const DAYLV = [2, 0, 1, 0, 1, 0], SLP = [1, 0, 2, 1];
  const dayLv = d => { const n = Math.round((d - day0()) / 864e5); if (n === 0 && localStorage.getItem('jjj_store_busy') === '1') return 2; /* 店員按「現在很忙」 */ return n >= 0 && n < DAYLV.length ? DAYLV[n] : (d.getDate() * 5 + d.getMonth()) % 3; };
  const lvLab = o => o.levels || LV_HOME;
  const slotSt = (d, i) => { const h = (d.getDate() * 7 + i * 3 + d.getMonth()) % 9; return h === 0 ? { full: true } : { left: 1 + (h % 3) }; };
  // 依模式產生某一天的時段：[{id, t, sub, full, lv}]
  function slotsOf(o, d) {
    const lb = lvLab(o);
    if (o.list) return o.list.filter(x => x.d === iso(d)).map((x, i) => { const lv = (dayLv(d) + SLP[i % 4]) % 3; return { id: x.id, t: x.t, sub: x.full ? '額滿' : lb[lv], full: x.full, lv }; });
    if (dayOff(d)) return [];
    return T2.map((t, i) => { const s = slotSt(d, i), lv = (dayLv(d) + SLP[i % 4]) % 3; return { id: t, t, sub: s.full ? '額滿' : '剩 ' + s.left + ' 組｜' + lb[lv], full: s.full, lv }; });
  }
  // 日期格：休（沒有時段）、額滿、或當天忙碌度
  function dayInfo(o, d) {
    const L = slotsOf(o, d); if (!L.length) return { k: 'off', lab: '休' }; const A = L.filter(x => !x.full); if (!A.length) return { k: 'off', lab: '額滿' };
    const lv = dayLv(d); return { k: lv === 2 ? 'few' : '', lab: lvLab(o)[lv] };
  }
  const dayState = (o, d) => dayInfo(o, d).k;
  function recOf(o) {
    if (o.fixed && fromIso(o.fixed.d) > day0()) return o.fixed; // 門市排定已過期就改推最快可到府
    let first = null;
    for (let i = 0; i < 45; i++) { const d = new Date(day0().getTime() + i * 864e5), L = slotsOf(o, d).filter(x => !x.full); if (!L.length) continue;
      if (!first) first = { d: iso(d), t: L[0].t, id: L[0].id };
      const g = L.find(x => x.lv === 0); if (g && i < 10) return { d: iso(d), t: g.t, id: g.id }; } // 先挑最不忙的時段
    return first;
  }
  // 過期的選擇清掉：日期早於日期列第一天、或時段已額滿／不存在（每次畫之前先檢查）
  function clean(o, s) {
    const start = day0().getTime() + (o.list ? 0 : 1) * 864e5;
    if (s.d && fromIso(s.d).getTime() < start) { s.d = s.t = s.id = null; s.none = false; }
    if (!o.list && s.t && !(s.d && slotsOf(o, fromIso(s.d)).some(x => x.t === s.t && !x.full))) { s.t = s.id = null; }
    if (o.list && S.slot && !o.list.some(y => y.id === S.slot && !y.full)) S.slot = null;
  }
  // 目前選定：{d, t, id}；沒動過就用推薦；換了日期（none）就是沒選
  function pick(o) { const s = st28(o.key); if (o.list) { const x = o.list.find(y => y.id === S.slot); return x ? { d: x.d, t: x.t, id: x.id } : null; } return s.t ? s : s.none ? null : recOf(o); }
  const fmt28 = p => p ? mdw(fromIso(p.d)) + p.t : '';
  J.s28val = (key, o) => { const s = (S.s28 || {})[key]; if (s && s.t) return fmt28(s); if (s && s.none) return ''; return o ? fmt28(recOf(Object.assign({ key }, o))) : ''; };
  J.s28 = function (o) {
    if (o.fixed && !(fromIso(o.fixed.d) > day0())) o = Object.assign({}, o, { fixed: null, recLab: '系統建議' });
    const s = st28(o.key); clean(o, s);
    const rec = recOf(o);
    if (o.list && !s.none && !S.slot && rec) S.slot = rec.id; // 到店預設放系統建議（已選），換日期才清掉
    const p = pick(o), selD = s.d || (p && p.d) || (rec && rec.d) || iso(day0()), n0 = o.list ? 0 : 1, lb = lvLab(o);
    let cnt = 14; const k = Math.round((fromIso(selD) - day0()) / 864e5) - n0 + 1; if (k > cnt) cnt = k + 2; // 月曆選到第 14 天以後，日期列跟著拉長
    const days = []; for (let i = 0; i < cnt; i++) days.push(new Date(day0().getTime() + (i + n0) * 864e5));
    const L = slotsOf(o, fromIso(selD));
    const tb = x => o.list ? `data-slot="${esc(x.id)}"` : `data-s28="${o.key}|t|${esc(selD)}|${esc(x.t)}"`;
    const recOn = !!(p && rec && p.d === rec.d && p.t === rec.t);
    const warn = typeof o.warn === 'function' ? o.warn(p) : o.warn;
    const pS = p ? slotsOf(o, fromIso(p.d)).find(x => x.t === p.t) : null;
    const recS = rec ? slotsOf(o, fromIso(rec.d)).find(x => x.t === rec.t) : null;
    // 上方一張卡：已選（預設是系統建議）；換日期後顯示「請選時段」，不另放已選摘要列
    const top = !rec ? '<div class="muted">近期沒有可預約的時段</div>'
      : p ? `<div class="s28rec" data-s28card="1" aria-pressed="${recOn}"><span><small>${recOn ? '已選｜' + esc(o.recLab || '系統建議') : '已選'}</small><b>${fmt28(p)}</b><small>${recOn ? esc(o.recSub || (pS && !pS.full ? lb[pS.lv] : '')) : esc(pS ? pS.sub : '')}</small></span><button class="pk" data-s28="${o.key}|${recOn ? 'clr' : 'rec'}">${recOn ? '換一個' : '改回建議'}</button></div>`
      : `<div class="s28rec none" data-s28card="1" aria-pressed="false"><span><small>尚未選時段</small><b>請選 ${mdw(fromIso(selD))} 的時段</b><small>建議：${fmt28(rec)}${recS && !recS.full ? '｜' + esc(recS.sub) : ''}</small></span><button class="pk" data-s28="${o.key}|rec">選建議</button></div>`;
    return `<div class="card s28" data-s28box="${o.key}"><div class="lab">${esc(o.title)}</div>
      ${top}
      <div class="lab" style="margin-top:14px"><span>或選其他時間</span><button data-s28="${o.key}|cal">看月曆 ›</button></div>
      <div class="s28strip" role="listbox" aria-label="日期">${days.map(d => { const di = dayInfo(o, d); return `<button class="s28d ${di.k === 'few' ? 'few' : di.k}" data-s28="${o.key}|d|${iso(d)}" aria-pressed="${iso(d) === selD}" ${di.k === 'off' ? 'aria-disabled="true"' : ''} aria-label="${mdw(d)}，${di.lab}"><small>${WK[d.getDay()]}</small><b>${d.getDate()}</b><em>${di.lab}</em></button>`; }).join('')}</div>
      <div class="muted" style="margin:10px 0 0;font-size:.86em">${mdw(fromIso(selD))}可預約的時段</div>
      <div class="s28sl">${L.length ? L.map(x => `<button ${tb(x)} aria-pressed="${!!(p && p.d === selD && p.t === x.t)}" ${x.full ? 'disabled' : ''}>${esc(x.t)}<small>${esc(x.sub)}${!o.list && rec && rec.d === selD && rec.t === x.t ? '｜建議' : ''}</small></button>`).join('') : '<div class="muted" style="grid-column:1/3;font-size:.88em">這天額滿或休息，請選其他日期</div>'}</div>
      ${warn ? `<div class="s28warn">${warn}</div>` : ''}${o.note ? `<div class="muted" style="font-size:.82em;margin-top:8px">${o.note}</div>` : ''}${s.cal ? cal(o, selD) : ''}</div>`;
  };
  function cal(o, selD) {
    const s = st28(o.key), base = day0(), m0 = new Date(base.getFullYear(), base.getMonth() + (s.m || 0), 1), last = new Date(base.getTime() + 45 * 864e5), lb = lvLab(o);
    const lead = m0.getDay(), n = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate(), C = [];
    for (let i = 0; i < lead; i++) C.push('<span></span>');
    for (let i = 1; i <= n; i++) { const d = new Date(m0.getFullYear(), m0.getMonth(), i); if (d <= base || d > last) { C.push(`<span class="c">${i}</span>`); continue; }
      const k = dayState(o, d); C.push(`<button class="${k === 'off' ? 'x' : k === 'few' ? 'f' : ''}" data-s28="${o.key}|cd|${iso(d)}" aria-pressed="${iso(d) === selD}" ${k === 'off' ? 'aria-disabled="true"' : ''}>${i}<i></i></button>`); }
    return `<div class="rbBg" data-s28="${o.key}|calx"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="月曆"><div class="grab"></div>
      <div class="s28mh"><button data-s28="${o.key}|m|-1" ${(s.m || 0) <= 0 ? 'disabled' : ''} aria-label="上個月">‹</button><span>${m0.getFullYear()} 年 ${m0.getMonth() + 1} 月</span><button data-s28="${o.key}|m|1" ${(s.m || 0) >= 1 ? 'disabled' : ''} aria-label="下個月">›</button></div>
      <div class="s28cal">${[...WK].map(w => `<span class="w">${w}</span>`).join('')}${C.join('')}</div>
      <div class="s28lg" style="justify-content:center"><span>${lb[0]}、${lb[1]}</span><span class="f">${lb[2]}</span><span class="x">額滿／休息</span></div>
      <button class="btn ghost" style="margin-top:12px" data-s28="${o.key}|calx">關閉</button></div></div>`;
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-s28]'); if (!t) return;
    const [k, a, v, w] = t.dataset.s28.split('|'), s = st28(k);
    if (a === 'calx') { if (t.classList.contains('rbBg') && e.target !== t) return; s.cal = false; return keep(); }
    if (a === 'cal') { s.cal = true; return keep(); }
    if (a === 'm') { s.m = Math.max(0, Math.min(1, (s.m || 0) + Number(v))); return keep(); }
    if (t.getAttribute('aria-disabled') === 'true') return;
    // 換一個：清掉目前選的，留在同一天，上方卡片改顯示「請選時段」
    if (a === 'clr') { s.t = s.id = null; s.none = true; if (REG[k] && REG[k].list) S.slot = null; return keep(); }
    if (a === 'rec') { const o = REG[k]; const r = o && recOf(o); if (r) { Object.assign(s, { d: r.d, t: r.t, id: r.id, none: false }); if (o.list) S.slot = r.id; } return keep(); }
    // 換日期一律清掉原本的時段（不自動代選、不沿用同一時間），要客人自己點
    if (a === 'd' || a === 'cd') { s.d = v; s.t = s.id = null; s.none = true; if (a === 'cd') s.cal = false; if (REG[k] && REG[k].list) S.slot = null; return keep(); }
    if (a === 't') { Object.assign(s, { d: v, t: w, id: w, none: false }); return keep(); }
  });
  // 日期列自動捲到選的那天（月曆選的日子在列上看得到）
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => { (view || document).querySelectorAll('.s28strip').forEach(st => { const b = st.querySelector('[aria-pressed="true"]'); if (b) st.scrollLeft = Math.max(0, b.offsetLeft - st.offsetLeft - (st.clientWidth - b.offsetWidth) / 2); }); });
  // 每次畫 S28 時登記設定，點擊時才知道規則
  const REG = {};
  const s28 = o => { REG[o.key] = o; return J.s28(o); };
  J.s28reg = s28;

  // ================= 服務進度 4 段 =================
  const STG = ['預約', '到府', '施工', '完工'];
  const SUB_STD = [['預約確認', '到府前準備'], ['師傅出發', '到場報到', '身分核對'], ['施工進行', '現場追加確認'], ['完工驗收', '完工付款', '建檔保固']];
  const SUB_FIX = [['報修受理', '原廠報價確認'], ['師傅出發', '到場報到'], ['維修進行'], ['完工付款', '建檔保固']];
  const ICON = { 預約確認: 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4M9 14l2 2 4-4', 報修受理: 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4M9 15h6', 到府前準備: 'M8 4h8v3H8zM6 6H5v15h14V6h-1M8 12h8M8 16h5', 師傅出發: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z', 到場報到: 'M12 21s-6-6-6-11a6 6 0 0112 0c0 5-6 11-6 11zM12 12a2 2 0 100-4 2 2 0 000 4z', 身分核對: 'M4 6h16v12H4zM9 13a2 2 0 100-4 2 2 0 000 4zM6 16c1-2 5-2 6 0M14 10h4M14 13h3', 施工進行: 'M14 6a4 4 0 00-5 5l-5 5 3 3 5-5a4 4 0 005-5l-2 2-3-1-1-3z', 維修進行: 'M14 6a4 4 0 00-5 5l-5 5 3 3 5-5a4 4 0 005-5l-2 2-3-1-1-3z', 現場追加確認: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 8v8M8 12h8', 原廠報價確認: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3', 完工驗收: 'M12 11a3 3 0 100-6 3 3 0 000 6zM6 20c0-4 3-6 6-6s6 2 6 6', 完工付款: 'M3 7h18v12H3zM3 11h18M16 15h2', 建檔保固: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z' };
  const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n] || ICON.施工進行}"/></svg>`;
  function rec(id) { if (id === 'jy') return ldk(RW)[jyKey()] || {}; return (ldk(RB).orders || []).find(o => o.id === id) || null; }
  function upd(id, patch) {
    if (id === 'jy') { const d = ldk(RW), k = jyKey(); d[k] = Object.assign({}, d[k] || {}, patch); svk(RW, d); return d[k]; }
    const d = ldk(RB); (d.orders || []).forEach(o => { if (o.id === id) Object.assign(o, patch); }); svk(RB, d); return rec(id);
  }
  const lineMsg = text => { const r = rec('jy'); upd('jy', { msgs: (r.msgs || []).concat([{ t: Date.now(), text, btn: '' }]) }); };
  const kind = id => id === 'jy' ? 'jy' : ((rec(id) || {}).kind || 'svc');
  const subs = k => k === 'fix' ? SUB_FIX : SUB_STD;
  const flat = k => subs(k).reduce((a, L, s) => a.concat(L.map((n, j) => ({ s, j, n }))), []);
  const idxOf = (k, n) => flat(k).findIndex(x => x.n === n);
  const OLDLEN = { svc: 7, fix: 4, ac: 5 };
  function pos(id) {
    const k = kind(id), N = flat(k).length, r = rec(id) || {}; let d = 0;
    if (id === 'jy') { const o = ins();
      if (r.booked) d = 1; if (r.prep) d = 2; if (r.radar) d = 4; if (r.in) d = 5;
      if (o.status === '待驗收') d = Math.max(d, r.add ? 7 : 6); if (o.status === '已完成') d = Math.max(d, r.add === 'yes' ? 8 : 9);
      if (r.paid) d = Math.max(d, 9); if (r.s4end) d = N;
    } else if (r.p == null) { if (r.done) d = N; else if (k === 'fix') d = Math.min(1, r.st || 0); else d = Math.round((r.st || 0) / ((OLDLEN[k] || 7) - 1) * (N - 1)); }
    return Math.min(N, Math.max(d, r.s4 || 0, r.p || 0));
  }
  const setPos = (id, n) => id === 'jy' ? upd('jy', { s4: n }) : upd(id, Object.assign({ p: n }, n >= flat(kind(id)).length ? { done: true } : {}));
  const N = id => flat(kind(id)).length;
  const isPaid = id => { const r = rec(id) || {}; return !!r.paid; };

  // 每一小步的說明、同步給家人的訊息、誰的畫面
  const tx = (id, n) => {
    const k = kind(id), r = rec(id) || {}, T = tech();
    const D = {
      預約確認: [k === 'jy' ? '工作包帶入，不必重新丈量；確認內容後送出' : '確認項目、地點與到府時間後送出', '子女畫面', ''],
      報修受理: ['已收到報修，原廠會依你選的時間電話確認', '子女畫面', ''],
      原廠報價確認: ['原廠已檢測並報價，同意後才開始維修', '子女畫面', ''],
      到府前準備: ['填好停車、電梯、長輩在家時段，師傅出發前會看到', '子女畫面', ''],
      師傅出發: [T + '已出發，約 12 分鐘到', '子女畫面', '師傅出發'],
      到場報到: [T + '已在 100 公尺內打卡，等候開門', '師傅手機同步', '師傅到樓下'],
      身分核對: [EN() + '看大字 4 碼，開門後告訴師傅', '長輩畫面', '師傅到樓下、打卡碼已傳給長輩'],
      施工進行: ['依施工步驟逐項完成', '師傅進度同步', '本人開門、開始施工'],
      維修進行: ['原廠師傅依報價更換零件', '師傅進度同步', '本人開門、開始維修'],
      現場追加確認: [T + '回報現場差異，門市店員已核准，請你決定', '子女畫面', '現場有追加，等你確認'],
      完工驗收: ['一起走一次夜間動線，長輩逐區驗收並按「我很好」', '長輩畫面', '完工、請長輩驗收'],
      完工付款: ['有追加費用時在這裡付款；也可以現場付給師傅（現金）', '子女畫面', '完工'],
      建檔保固: ['設備寫進家電檔案，保固到 ' + warrantyTo(id), '子女畫面', '完工'],
    };
    return D[n] || ['', '子女畫面', ''];
  };
  function warrantyTo(id) { const r = rec(id) || {}, o = ins(); const t = id === 'jy' ? (o.completed_at ? new Date(o.completed_at) : new Date()) : new Date(r.doneAt || Date.now()); const w = new Date(t.getTime()); w.setMonth(w.getMonth() + 3); return w.getFullYear() + '/' + String(w.getMonth() + 1).padStart(2, '0') + '/' + String(w.getDate()).padStart(2, '0'); }

  // ---------- 嵌入既有畫面：拿掉上方列，換成小標題 ----------
  function emb(v, title, pre) {
    if (!V[v]) return '';
    const save = S.s4emb; S.s4emb = true; if (pre) pre();
    let h = ''; try { h = V[v](); } catch (e) { h = '<div class="s4c">畫面載入失敗</div>'; }
    S.s4emb = save;
    h = h.replace(/^\s*<div class="top">[\s\S]*?<\/div>/, '');
    return `<div class="s4mini"><span>‹ 返回</span><b>${esc(title)}</b></div>${h}`;
  }
  const mini = t => `<div class="s4mini"><span>‹ 返回</span><b>${esc(t)}</b></div>`;
  const kv = (a, b) => `<div class="s4kv"><span>${a}</span><span>${b}</span></div>`;

  // ---------- 新畫面 1：到府前準備 ----------
  const PREP = [['park', '停車', ['大樓地下室', '路邊停車格', '附近沒有停車位']], ['lift', '電梯', ['有', '沒有（走樓梯）']], ['home', '長輩在家時段', ['上午都在', '下午都在', '整天都在']], ['door', '進門方式', ['管理員通報後開門', '直接按門鈴', '家人會在現場']]];
  function prep(id, live) {
    const r = rec(id) || {}, v = r.prepv || {};
    return `${mini(id === 'jy' ? '揪夜安｜確認送出' : '到府前準備')}<div class="s4c" style="margin-top:12px"><h3>到府前準備</h3><div class="s4m">師傅出發前會看到，避免到了進不去${live ? '；點一下可以改' : ''}</div>
      ${PREP.map(([k, n, L]) => `<div class="s4kv"><span>${n}</span>${live ? `<button data-s4prep="${id}|${k}">${esc(L[v[k] || 0])}</button>` : `<span>${esc(L[v[k] || 0])}</span>`}</div>`).join('')}</div>`;
  }
  // ---------- 新畫面 2：現場追加確認 ----------
  function baseFee(id) { const r = rec(id) || {}, p = S.hh && S.hh.plan; if (id === 'jy') return { n: '揪夜安方案（已付）', v: (p && p.one_time) || 5900, paid: true }; if (r.kind === 'fix') return { n: '原廠維修報價', v: 2800, paid: false }; return { n: '原本預估施工費', v: r.total || 0, paid: false }; }
  const ADD = { n: '多向性扶手 ×1', v: 800 };
  function add(id, live) {
    const r = rec(id) || {}, b = baseFee(id), when = r.addAt ? new Date(r.addAt) : null;
    return `${mini('現場有變動，請確認')}<div class="s4c" style="margin-top:12px"><div class="s4tech"><img src="map/real/icons/av_go.png" alt=""><div><b>${esc(tech())}</b> 回報現場差異<div class="s4m">${EN()}家・${id === 'jy' ? '揪夜安安裝' : esc(r.title || '修繕與安裝')}</div></div></div></div>
      <div class="s4c"><h3>現場狀況</h3><div style="font-size:.92em">走道靠浴室那段牆面沒有扶手，長輩說晚上會扶牆走，建議多裝一支扶手。</div><div class="s4ph">現場照片（師傅拍攝）</div>${kv('門市店員', '王小明已核准')}</div>
      <div class="s4c"><h3>費用變動</h3>${kv(b.n, $n(b.v))}${kv('追加：' + ADD.n, $n(ADD.v))}<div class="s4tot"><b>新的合計</b><span>${$n(b.v + ADD.v)}</span></div>
        <div class="s4m" style="margin-top:8px">追加項目照全國修繕工坊價目表計價；材料另計，以門市公告為準。</div></div>
      ${r.add ? `<div class="s4c" style="text-align:center"><b>${r.add === 'yes' ? '你已同意追加' : '這次先不要，照原工作包施工'}</b>${when ? `<div class="s4m">${md(when)} ${String(when.getHours()).padStart(2, '0')}:${String(when.getMinutes()).padStart(2, '0')}</div>` : ''}</div>`
        : live ? `<div class="pad"><button class="btn" data-s4="${id}|addYes">同意追加</button><button class="btn ghost" data-s4="${id}|addNo">這次先不要，照原工作包施工</button><div class="s4m" style="text-align:center;margin-top:6px">長輩在現場時，也可以由長輩在師傅手機上按同意</div></div>` : ''}`;
  }
  // ---------- 新畫面 3：原廠報價確認 ----------
  function quote(id, live) {
    const r = rec(id) || {}, nm = String(r.title || '洗衣機｜異音').split('｜'), q = r.quote;
    const M = ['已受理', '原廠檢測', '報價待確認', '維修中', '完工'], c = q ? 3 : 2;
    return `${mini('原廠報價')}<div class="s4c" style="margin-top:12px"><div class="s4mst">${M.map((n, i) => `<div class="${i < c ? 'dn' : i === c ? 'cu' : ''}"><i>${i + 1}</i>${n}</div>`).join('')}</div></div>
      <div class="s4c"><h3>${esc(nm[0])}｜${EN()}家</h3><div class="s4m">使用 13 年・原廠保固已過期</div>${kv('報修原因', esc(r.desc || nm[1] || '—'))}${kv('檢測結果', '避震吊桿磨損（示範）')}${kv('希望檢測時間', esc(r.date || '—'))}${kv('維修單位', '原廠服務站')}</div>
      <div class="s4c"><h3>報價</h3>${kv('更換零件', '避震吊桿 ×4')}${kv('工資', '含在報價內')}<div class="s4tot"><b>合計</b><span>$2,800</span></div><div class="s4m" style="margin-top:8px">報價由原廠提供；維修後零件保固依原廠規定。金額為示範。</div></div>
      <div class="s4c" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>使用 13 年，也可以比較換新</b><div class="s4m">把維修費和新機價格放在一起看</div></div><button class="rbLk" style="border:0;background:none;color:var(--brand);font:inherit;cursor:pointer;flex:none" data-go="x27">看換新建議 ›</button></div>
      ${q ? `<div class="s4c" style="text-align:center"><b>${q === 'yes' ? '你已同意維修' : '這次先不修'}</b></div>` : live ? `<div class="pad"><button class="btn" data-s4="${id}|quoteYes">同意維修</button><button class="btn ghost" data-s4="${id}|quoteNo">這次先不修</button><div class="s4m" style="text-align:center;margin-top:6px">不修的話，是否收檢測費依原廠公告；回覆前不會開始維修</div></div>` : ''}`;
  }
  // ---------- 新畫面 4：完工付款（第 5 版） ----------
  const INV = [['member', '會員載具', '全國電子會員，自動對獎（預設）'], ['phone', '手機條碼', '斜線開頭共 8 碼，可記住下次自動帶入'], ['tax', '統一編號', '公司報帳用'], ['donate', '捐贈發票', '輸入愛心碼']];
  function payRows(id) {
    const r = rec(id) || {}, b = baseFee(id), L = [];
    if (id === 'jy') { const p = S.hh && S.hh.plan, pd = p && p.confirmed_at ? J.mdx(p.confirmed_at) : ''; L.push({ k: 'fee', n: '施工費（揪夜安方案）', v: b.v, paid: true, pd: (pd || '') + ' 已付', det: [['揪夜安一次費用', $n(b.v)], ['付款方式', '確認方案時已付']] }); }
    else if (r.kind === 'fix') L.push({ k: 'fee', n: '原廠維修費', v: 2800, det: [['避震吊桿 ×4（含工資）', '$2,800']], note: '原廠報價，你已同意' });
    else L.push({ k: 'fee', n: '施工費', v: r.total || 0, det: (r.lines || []).map(([n, q]) => [n + ' ×' + q, '']).concat([['小計', $n(r.total || 0)]]) });
    if (r.add === 'yes') L.push({ k: 'add', n: '現場追加（已同意）', v: ADD.v, det: [[ADD.n.replace(' ×1', '') + ' ×1（工資）', $n(ADD.v)], ['材料', '自備']], note: '門市店員王小明核准、你已同意' });
    return L;
  }
  function pay(id, live) {
    const r = rec(id) || {}, L = payRows(id), due = L.filter(x => !x.paid).reduce((a, x) => a + x.v, 0), ex = r.payx || {}, m = r.paym || 'app', inv = r.inv || 'member';
    const title = id === 'jy' ? '揪夜安安裝｜' + EN() + '家' : esc(r.title || '修繕與安裝') + '｜' + EN() + '家';
    const sum = `<div class="s4c" style="margin-top:12px"><h3>${title}</h3><div class="s4m">完工・長輩已驗收</div><div style="margin-top:6px">${L.map(x => `<button class="s4sr" ${live ? `data-s4="${id}|px|${x.k}"` : ''} aria-expanded="${!!ex[x.k]}"><span class="l">${esc(x.n)}</span><span class="r">${x.paid ? `<span class="pd">${esc(x.pd)}</span>` : ''}<b style="font-weight:500">${$n(x.v)}</b><span class="cv">${ex[x.k] ? '˄' : '˅'}</span></span></button>
      ${ex[x.k] ? `<div class="s4det">${x.det.map(([a, b]) => `<div class="x"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('')}${x.note ? `<small>${esc(x.note)}</small>` : ''}</div>` : ''}`).join('')}</div>
      <div class="s4tot"><b>合計</b><span>${$n(due)}</span></div><div class="s4m" style="text-align:right;margin-top:6px">對金額有疑問？聯絡門市 ›</div></div>`;
    if (r.paid) return `${mini('付款')}${sum}<div class="s4c" style="text-align:center"><b>${r.paid === 'none' ? '這次不用另外付款' : '已付款 ' + $n(r.paidAmt || due)}</b><div class="s4m">${r.paid === 'cash' ? '現場付給師傅（現金）・付款紀錄與收據已寄到會員中心' : r.paid === 'app' ? 'App 行動支付・發票' + (INV.find(x => x[0] === inv) || INV[0])[1] : ''}</div></div>`;
    if (!due) return `${mini('付款')}${sum}<div class="s4c" style="text-align:center"><b>這次不用另外付款</b><div class="s4m">施工費已在確認方案時付清，現場沒有追加</div></div>${live ? `<div class="pad"><button class="btn" data-s4="${id}|payNone">下一步</button></div>` : ''}`;
    return `${mini('付款')}${sum}<div class="s4sec">付款方式</div>
      <button class="s4opt" ${live ? `data-s4="${id}|pm|app"` : ''} aria-pressed="${m === 'app'}"><i></i><span><b>App 行動支付</b><small>付款後明細寄到會員中心</small></span></button>
      <button class="s4opt" ${live ? `data-s4="${id}|pm|cash"` : ''} aria-pressed="${m === 'cash'}"><i></i><span><b>現場付給師傅（現金）</b><small>師傅收款後，App 立即出現付款紀錄與收據</small></span></button>
      <button class="s4ir" ${live ? `data-s4="${id}|inv"` : ''}><span class="l">發票</span><span>${inv === 'member' ? '存入會員載具' : (INV.find(x => x[0] === inv) || INV[0])[1]}<em>›</em></span></button>
      <button class="s4ir" ${live ? `data-s4="${id}|share"` : ''}><span class="l">分攤</span><span>可分享給家人一起付<em>›</em></span></button>
      <div class="s4note">LINE 不會跟你收款，也不會傳付款連結。有疑問請撥客服 0800-021-921。</div>
      ${live ? `<div class="pad"><button class="btn" data-s4="${id}|pay">${m === 'cash' ? '師傅收款後完成 ' + $n(due) : '確認付款 ' + $n(due)}</button></div>` : ''}`;
  }
  function invSheet(id) {
    const r = rec(id) || {}, inv = r.invd || r.inv || 'member';
    return `<div class="rbBg" data-s4="${id}|invx"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="發票要存到哪裡"><div class="grab"></div><b style="display:block;font-size:1.05em;margin-bottom:6px">發票要存到哪裡</b>
      ${INV.map(([k, n, s]) => `<button class="s4opt" style="width:100%;margin:8px 0" data-s4="${id}|iv|${k}" aria-pressed="${inv === k}"><i></i><span style="flex:1"><b>${n}</b><small>${s}</small>${inv === k && k !== 'member' ? `<input class="s4in" placeholder="${k === 'phone' ? '/ABC1234' : k === 'tax' ? '8 碼統一編號' : '愛心碼'}" aria-label="${n}">` : ''}</span></button>`).join('')}
      <button class="btn" style="margin-top:12px" data-s4="${id}|ivok">確定</button></div></div>`;
  }
  // ---------- 師傅端、長輩端畫面（同步顯示） ----------
  function techIn() { const o = ins(); return `${mini('打卡上班')}<div class="s4c" style="margin-top:12px"><b>${EN()}家</b><div class="s4m">${esc(o.label || '')}</div><div style="color:#3B6D11;margin-top:4px">雷達：距離 18 公尺，在範圍內（示範）</div></div>
    <div class="rwRadar" style="pointer-events:none"><i></i><i></i><button tabindex="-1">打卡上班</button></div><div style="text-align:center;padding-bottom:12px"><b>到了，按一下</b><div class="s4m">在長輩家 100 公尺內才按得下去</div></div>`; }
  function elderCode(id) { const r = rec('jy'), c = (r.code || '4827').split(''); return `${mini('師傅到了')}<div class="s4c" style="margin-top:12px"><div class="s4tech"><img src="map/real/icons/av_go.png" alt=""><div><b>全國電子 ${esc(tech())}</b><div class="s4m">已到樓下，正在等您開門<br>全國修繕工坊｜開門前對照照片</div></div></div></div>
    <div style="text-align:center;margin-top:14px"><b style="color:var(--brand)">開門後，把這組號碼告訴師傅</b><div class="rwCode">${c.map(x => `<span>${esc(x)}</span>`).join('')}</div><div class="s4m">5 分鐘內有效，只能用一次</div></div><div style="height:10px"></div>`; }
  function work(id, cur) {
    const k = kind(id), L = k === 'fix' ? [['確認故障位置', '對照報修描述'], ['更換避震吊桿 ×4', '依原廠報價'], ['試運轉', '脫水測試'], ['清潔現場', '舊零件帶走']]
      : [['量測動線寬度與門檻', '床邊到浴室門口的走道寬度、浴室門檻高度'], ['拍攝施工前照片', '只拍設備位置，不拍人'], ['安裝床邊、走道感應夜燈', '背膠、不鑽孔'], ['浴室門口門檻燈條', '黏貼於門檻'], ['請長輩按一次「我很好」', '確認長輩知道怎麼結束詢問']];
    const d = cur ? 2 : L.length;
    return `${mini(k === 'fix' ? '維修步驟' : '安裝步驟')}<div class="s4c" style="margin-top:12px"><div class="s4m">${EN()}家｜已完成 ${d}／${L.length}</div>${L.map(([a, b], i) => `<div class="s4task ${i < d ? 'dn' : i === d ? 'cu' : ''}"><i></i><span>${i === d ? '<b style="color:var(--brand);font-size:.85em">現在做這一步</b><br>' : ''}${esc(a)}<small>${esc(b)}</small></span></div>`).join('')}</div>`;
  }
  function accept() { const A = [['臥室', '從床上起身，床邊夜燈會自己亮'], ['走道', '走到走道，夜燈一路亮到浴室門口'], ['浴室', '浴室門檻燈條看得到，緊急按鈕坐著也按得到']];
    return `${mini('請' + EN() + '驗收')}<div class="s4c" style="margin-top:12px"><div class="s4mst"><div class="dn"><i>1</i>施工</div><div class="cu"><i>2</i>驗收</div><div><i>3</i>完工</div></div></div><div class="s4m" style="margin:0 14px">把手機轉給${EN()}看｜一起走一次夜間動線</div>
    ${A.map(([a, b], i) => `<div class="s4c"><b>${i + 1}. ${a}</b><div style="font-size:.92em;margin-top:2px">${b}</div><div class="s4acc"><span>沒問題</span><span>有問題</span></div></div>`).join('')}`; }
  function summary(id) {
    const r = rec(id) || {}, fix = r.kind === 'fix';
    return `${mini(fix ? '報修內容' : '確認送出')}<div class="s4c" style="margin-top:12px">${fix ? kv('家電', esc(String(r.title || '').split('｜')[0])) + kv('怎麼了', esc(String(r.title || '').split('｜')[1] || '')) + kv('希望檢測時間', esc(r.date || '—')) + kv('方便聯絡時段', esc(r.slot || '什麼時候都可以')) + kv('處理單位', '原廠')
      : kv('服務門市', esc(r.store || '')) + kv('施工位置', esc(r.place || EN() + '家')) + (r.lines || [[r.title, 1]]).map(([n, q]) => kv(esc(n) + ' ×' + q, '')).join('') + kv('希望到府時間', esc(r.date || '—')) + kv('方便聯絡時段', esc(r.slot || '什麼時候都可以')) + (r.total ? kv('預估施工費', $n(r.total)) : '')}</div>`;
  }
  // 依小步驟產生中間大格
  function paneOf(id, n, live) {
    const k = kind(id);
    switch (n) {
      case '預約確認': return k === 'jy' ? emb('rwb', '揪夜安｜確認送出') : summary(id);
      case '報修受理': return summary(id);
      case '原廠報價確認': return quote(id, live);
      case '到府前準備': return prep(id, live);
      case '師傅出發': return emb('trk', '師傅即時位置');
      case '到場報到': return techIn();
      case '身分核對': return elderCode(id);
      case '施工進行': case '維修進行': return work(id, live);
      case '現場追加確認': return add(id, live);
      case '完工驗收': return accept();
      case '完工付款': return pay(id, live);
      case '建檔保固': return k === 'jy' ? emb('rwr', '完工報告') : emb('rbdone', '完工報告', () => { S.rbo = id; });
    }
    return '';
  }
  // 每段已完成時顯示的預覽：用該段最後一步（避免重複地圖）
  const peekOf = (id, s) => { const L = subs(kind(id))[s]; return paneOf(id, L[L.length - 1], false); };

  function header(id) {
    const k = kind(id), r = rec(id) || {}, o = ins();
    const t = k === 'jy' ? '揪夜安｜' + EN() + '家' : k === 'fix' ? '家電維修｜' + esc(String(r.title || '').split('｜')[0]) : esc(r.title || '修繕與安裝');
    const info = k === 'jy' ? esc(r.slotText || o.label || '等待門市排定到府時間') + '｜' + esc(tech()) : k === 'fix' ? '原廠檢測' + (r.date ? '｜' + esc(r.date) : '') + '｜' + EN() + '家' : esc(r.date || '時間待確認') + '｜' + EN() + '家';
    return { t, info, tag: k === 'fix' ? '原廠' : '全國修繕工坊' };
  }
  const bar = (id, sm) => { const k = kind(id), p = pos(id), F = flat(k), cs = p >= F.length ? 4 : F[p].s; const w = sm ? 0 : 0;
    return `<ol class="s4bar${sm ? ' sm' : ''}" aria-label="服務進度 4 段"><span class="fill" style="width:calc((100% - ${sm ? 40 : 46}px) * ${Math.min(cs, 3) / 3})"></span>${STG.map((n, i) => `<li class="${i < cs ? 'dn' : i === cs ? 'cu' : ''}"${i === cs ? ' aria-current="step"' : ''}><i>${i + 1}</i>${n}</li>`).join('')}</ol>`; };
  J.s4mini = id => bar(id, true);

  // ---------- 服務進度區塊（揪夜安安裝進度、報修服務進度共用） ----------
  function block(id) {
    const k = kind(id), F = flat(k), p = pos(id), n = F.length, v = (S.s4v && S.s4v[id] != null && S.s4v[id] <= Math.min(p, n - 1)) ? S.s4v[id] : Math.min(p, n - 1);
    const cur = F[v], live = v === p && p < n, h = header(id), SB = subs(k)[cur.s], [desc, who, fam] = tx(id, cur.n);
    const canRes = p < idxOf(k, '師傅出發') && (id !== 'jy' || rec('jy').booked);
    const chips = SB.map((nm, j) => { const fi = F.findIndex(x => x.s === cur.s && x.j === j); return `<button data-s4v="${id}|${fi}" class="${fi < p ? 'sd' : fi === p ? 'sc' : ''}${fi === v && fi !== p ? ' sv' : ''}" ${fi > p ? 'disabled' : ''} aria-pressed="${fi === v}">${ico(nm)}${nm}</button>`; }).join('');
    const act = live ? ({ 預約確認: [k === 'jy' && !rec('jy').booked ? '確認送出' : '', 'book'], 到府前準備: ['送出預約', 'prep'], 師傅出發: ['打電話給師傅', 'call'], 建檔保固: ['看家電檔案', 'hf'] }[cur.n] || ['', '']) : p >= n && cur.n === '建檔保固' ? ['看家電檔案', 'hf'] : ['', ''];
    const demo = live && ['師傅出發', '到場報到', '身分核對', '施工進行', '維修進行', '完工驗收', '報修受理'].includes(cur.n) || (live && cur.n === '預約確認' && k !== 'jy');
    const dn = []; const cs = p >= n ? 4 : F[p].s; for (let s = cs - 1; s >= 0; s--) dn.push(s);
    const open = S.s4open && S.s4open[id] != null ? S.s4open[id] : dn[0];
    return `<div class="s4" data-s4id="${id}"><div class="s4hd"><div class="t"><span>${h.t}</span><span class="tag">${p >= n ? '已完工' : h.tag}</span></div><div class="s"><span>${h.info}</span>${canRes ? `<button data-s4="${id}|res">改期</button>` : ''}</div>${bar(id)}</div>
      <div class="s4now"><h4><span>${cur.s + 1}</span> ${STG[cur.s]}｜${cur.n}</h4><div class="s4sub" role="group" aria-label="${STG[cur.s]}的小步驟">${chips}</div><p>${desc}</p></div>
      ${v !== Math.min(p, n - 1) ? `<div class="s4back"><span>這是當時的畫面</span><button data-s4v="${id}|${Math.min(p, n - 1)}">回到目前進度 ›</button></div>` : ''}
      <div class="s4pane" data-emb="${cur.n === '師傅出發' ? 'trk' : ''}"><span class="who">${who}</span>${paneOf(id, cur.n, live)}</div>
      ${fam && (v < p || live) ? `<div class="s4fam"><span>✓ 已同步通知家人：${fam}</span>${k === 'jy' ? '<button data-go="rwl">看訊息 ›</button>' : ''}</div>` : ''}
      ${act[0] ? `<div class="s4act"><button class="btn" data-s4="${id}|${act[1]}">${act[0]}</button></div>` : ''}
      ${demo ? `<div class="s4act"><button class="btn ghost" data-s4="${id}|adv">示範：推進到下一步</button></div>` : ''}
      ${dn.length ? `<div class="s4done"><div class="h">已完成（點開看當時畫面）</div>${dn.map(s => `<button class="r" data-s4="${id}|op|${s}" aria-expanded="${open === s}"><i>${s + 1}</i>${STG[s]}<small>${open === s ? '收起 ˄' : '看畫面 ›'}</small></button>
        ${open === s ? `<div class="sl">${subs(k)[s].map(nm => `<button data-s4v="${id}|${idxOf(k, nm)}">${nm}</button>`).join('')}</div><div class="s4peek" aria-hidden="true"><div>${peekOf(id, s)}</div></div>` : ''}`).join('')}</div>` : '<div style="height:14px"></div>'}
      ${S.s4sh && S.s4sh.id === id ? sheet(id) : ''}</div>`;
  }
  function sheet(id) {
    const t = S.s4sh.t;
    if (t === 'inv') return invSheet(id);
    if (t === 'res') { const r = rec(id) || {}; return `<div class="rbBg" data-s4="${id}|shx"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="改期"><div class="grab"></div><b style="display:block;font-size:1.05em">改期</b><div class="s4m">${esc(header(id).info)}｜師傅出發前改期免費</div>
      ${s28({ key: 'res_' + id, title: '改到哪一天', recLab: '最快可改到', recSub: '師傅出發前改期免費', warn: p => EN() + '在家時段：上午都在；' + (p && p.t < '12' ? '這個時段 ✓ 長輩在家' : '這個時段 ⚠ 請確認有人在家') })}
      <button class="btn" data-s4="${id}|resok">確認改期</button></div></div>`; }
    return '';
  }
  J.s4block = block; window.JJJS4 = { block, pos, N, mini: id => bar(id, true), setPos, rec };

  // ---------- 家電詳情：預約保養（下方視窗，S28） ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if ((v !== 'hc' && v !== 'm2') || !S.s4mt) return;
    const nm = S.s4mt, d = document.createElement('div');
    d.innerHTML = `<div class="rbBg" data-s4mtx="1"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="預約保養"><div class="grab"></div><b style="display:block;font-size:1.05em">預約保養</b><div class="s4m">${esc(nm)}｜${EN()}家｜年度保養</div>
      ${s28({ key: 'mt', title: '希望保養的時間', recLab: '最快可到府', recSub: '建工二門市｜全國修繕工坊', warn: p => EN() + '在家時段：上午都在；' + (p && p.t < '12' ? '這個時段 ✓ 長輩在家' : '這個時段 ⚠ 請確認有人在家') })}
      <button class="btn" data-s4mtok="${esc(nm)}">確認保養預約</button><button class="btn ghost" data-s4mtx="1">取消</button></div></div>`;
    view.appendChild(d.firstElementChild);
  });
  document.addEventListener('click', e => {
    const x = e.target.closest('[data-s4mt],[data-s4mtx],[data-s4mtok]'); if (!x) return;
    if (x.dataset.s4mt) { S.s4mt = x.dataset.s4mt; return keep(); }
    if (x.dataset.s4mtx) { if (x.classList.contains('rbBg') && e.target !== x) return; S.s4mt = null; return keep(); }
    if (x.dataset.s4mtok) { const kind = '設備檢修', note = x.dataset.s4mtok + '保養預約｜希望時間：' + J.s28val('mt', REG.mt); S.s4mt = null; keep();
      J.api('/requests', { method: 'POST', body: { kind, note } }).then(d => toast(d && d.duplicate ? '已送出過，門市處理中' : '已送出保養預約：' + note.split('希望時間：')[1])).catch(er => toast(er.message)); }
  });

  // ---------- 服務進度頁（單一服務） ----------
  V.svp = () => { const id = S.s4id || 'jy'; return `${J.hdr('服務進度')}<div class="scroll">${block(id)}</div>`; };

  // 嵌入地圖：中間大格是「師傅即時位置」時，掛上真實地圖
  const mapHook = (v, view) => {
    if (v !== 'svp' && v !== 'ip') return;
    const pn = view.querySelector('.s4pane[data-emb="trk"]'); if (!pn) return;
    (window.JJJHOOKS || []).forEach(f => { try { if (f !== mapHook) f('trk', pn); } catch (e) { } });
  };
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(mapHook);

  // ---------- 動作 ----------
  function next(id, n) { const F = flat(kind(id)), p = pos(id), q = Math.min(F.length, n == null ? p + 1 : n); setPos(id, q); if (S.s4v) delete S.s4v[id];
    if (id === 'jy') { const nm = (F[q] || {}).n, r = rec('jy');
      if (nm === '師傅出發') lineMsg(tech() + '出發了，約 12 分鐘到');
      if (nm === '身分核對' && !r.code) { upd('jy', { radar: r.radar || Date.now(), code: '4827', codeAt: Date.now() }); lineMsg(tech() + '已到樓下，打卡碼已傳給長輩（家裡電話也會念）'); }
      if (nm === '施工進行' && !r.in) { upd('jy', { in: Date.now() }); lineMsg('師傅已到，確認是本人：' + tech() + '開始施工'); }
    } else if (q >= idxOf(kind(id), '建檔保固')) { const r = rec(id); if (!r.doneAt) { const w = new Date(); w.setMonth(w.getMonth() + 3); upd(id, { doneAt: Date.now(), warrantyTo: w.getFullYear() + '/' + String(w.getMonth() + 1).padStart(2, '0') + '/' + String(w.getDate()).padStart(2, '0') }); } }
  }
  document.addEventListener('click', e => {
    const pv = e.target.closest('[data-s4prep]');
    if (pv) { const [id, f] = pv.dataset.s4prep.split('|'), r = rec(id) || {}, v = Object.assign({}, r.prepv || {}), L = PREP.find(x => x[0] === f)[2]; v[f] = ((v[f] || 0) + 1) % L.length; upd(id, { prepv: v }); return keep(); }
    const sv = e.target.closest('[data-s4v]');
    if (sv) { const [id, i] = sv.dataset.s4v.split('|'); S.s4v = S.s4v || {}; S.s4v[id] = +i; return keep(); }
    const t = e.target.closest('[data-s4]'), o = e.target.closest('[data-s4open]');
    if (o) { S.s4id = o.dataset.s4open; if (S.s4v) delete S.s4v[S.s4id]; return go('svp'); }
    if (!t) return;
    const [id, a, x] = t.dataset.s4.split('|'), r = rec(id) || {}, p0 = pos(id);
    if (a === 'shx' || a === 'invx') { if (e.target !== t) return; S.s4sh = null; return keep(); }
    if (a === 'op') { S.s4open = S.s4open || {}; S.s4open[id] = S.s4open[id] === +x ? -1 : +x; return keep(); }
    if (a === 'adv') { next(id, p0 + 1); toast('示範：已推進到「' + ((flat(kind(id))[pos(id)] || {}).n || '全部完成') + '」'); return keep(); }
    if (a === 'book') { if (id === 'jy') { const txt = J.s28val('rwb', REG.rwb) || ins().label || ''; upd('jy', { booked: Date.now(), slotText: txt }); lineMsg('已預約全國修繕工坊：' + txt + '；工作包已帶入，師傅出發時會再通知你'); toast('已交給全國修繕工坊'); } next(id, p0 + 1); return keep(); }
    if (a === 'prep') { upd(id, { prep: Date.now() }); next(id, p0 + 1); toast('已送出：師傅出發前會看到到府前準備'); return keep(); }
    if (a === 'call') return toast('示範：由門市轉接師傅，不顯示師傅手機');
    if (a === 'hf') { if (id === 'jy') upd('jy', { s4end: true }); else setPos(id, N(id)); return go('hf'); }
    if (a === 'addYes' || a === 'addNo') { upd(id, { add: a === 'addYes' ? 'yes' : 'no', addAt: Date.now() }); if (id === 'jy') lineMsg(a === 'addYes' ? '你已同意現場追加：' + ADD.n + ' ' + $n(ADD.v) : '這次不追加，照原工作包施工'); next(id, idxOf(kind(id), '完工驗收')); toast(a === 'addYes' ? '已同意追加，師傅會接著施工' : '已回覆：照原工作包施工'); return keep(); }
    if (a === 'quoteYes' || a === 'quoteNo') { upd(id, { quote: a === 'quoteYes' ? 'yes' : 'no' }); if (a === 'quoteYes') { next(id, p0 + 1); toast('已同意維修，原廠會聯繫到府時間'); } else toast('已回覆這次先不修'); return keep(); }
    if (a === 'px') { const ex = Object.assign({}, r.payx || {}); ex[x] = !ex[x]; upd(id, { payx: ex }); return keep(); }
    if (a === 'pm') { upd(id, { paym: x }); return keep(); }
    if (a === 'inv') { S.s4sh = { id, t: 'inv' }; upd(id, { invd: r.inv || 'member' }); return keep(); }
    if (a === 'iv') { if (e.target.tagName === 'INPUT') return; upd(id, { invd: x }); return keep(); }
    if (a === 'ivok') { upd(id, { inv: r.invd || 'member' }); S.s4sh = null; return keep(); }
    if (a === 'share') return toast('示範：用 LINE 分享付款明細給家人，家人在 App 內付款（LINE 不收款）');
    if (a === 'pay' || a === 'payNone') { const due = payRows(id).filter(y => !y.paid).reduce((s, y) => s + y.v, 0); upd(id, { paid: a === 'payNone' ? 'none' : (r.paym || 'app'), paidAmt: due, paidAt: Date.now() }); next(id, p0 + 1); toast(a === 'payNone' ? '不用另外付款' : '付款完成，收據已寄到會員中心'); return keep(); }
    if (a === 'res') { S.s4sh = { id, t: 'res' }; return keep(); }
    if (a === 'resok') { const txt = J.s28val('res_' + id, REG['res_' + id]); if (id === 'jy') upd('jy', { slotText: txt }); else upd(id, { date: txt }); S.s4sh = null; toast('已改期：' + txt); return keep(); }
  });
  document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('s4in')) e.stopPropagation(); });
})();
