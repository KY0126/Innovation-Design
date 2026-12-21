// 揪居家｜預約師傅到府 5 步（12/03 定稿確認版 4，使用者「照這樣改」）
// 家電維修／保養清洗／修繕安裝三種同一個版型：選家電（修繕＝選項目）→ 怎麼了 → 確認（能不能修／費用／要不要場勘）→ 到府時間 → 確認送出。
// 不是在全國電子買的：第 3 步送給門市店員確認 → 等待頁 → LINE＋App 通知 → 我的服務卡片「繼續預約」從第 4 步接著填。
// 問門市共用介面：依入口自動帶入要問的事。價格、合作品牌、回覆時限為示意，以門市與原廠公告為準。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, V, esc, toast } = J;
  const render = () => J.render(), go = v => J.go(v);
  const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };
  const A = () => window.JJJAPPL;
  const EN = () => esc((S.ctx && S.ctx.elder) || '長輩');
  const KEY = 'jjj_rb';
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const sv = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  const ORD = () => ld().orders || [];
  const saveOrd = o => { const d = ld(); d.orders = (d.orders || []).filter(x => x.id !== o.id).concat([o]); sv(d); };
  const delOrd = id => { const d = ld(); d.orders = (d.orders || []).filter(x => x.id !== id); sv(d); };
  const pad = n => String(n).padStart(2, '0');
  const ymd = t => { const d = new Date(t); return d.getFullYear() + '/' + pad(d.getMonth() + 1) + '/' + pad(d.getDate()); };
  const WK = '日一二三四五六';

  const VIEWS = ['bk', 'bkwait', 'bkdone', 'askq', 'techas'];
  VIEWS.forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE) VIEWS.forEach(v => { if (!AI.HIDE.includes(v)) AI.HIDE.push(v); }); };
  aiHide(); window.addEventListener('load', aiHide);

  if (!document.getElementById('bk5Css')) {
    const s = document.createElement('style'); s.id = 'bk5Css'; s.textContent = `
.bk .stp{display:flex;align-items:flex-start;padding:12px 10px 8px;background:var(--card);border:0;border-radius:0;width:auto;margin:0;font-size:inherit;color:inherit}
.bk .stp div{flex:1;text-align:center;font-size:.78em;color:#999;position:relative}
.bk .stp div i{display:flex;margin:0 auto 4px;width:26px;height:26px;border-radius:50%;border:2px solid #CCC;align-items:center;justify-content:center;font-style:normal;font-weight:800;background:#fff;position:relative;z-index:1}
.bk .stp div.on{color:var(--brand);font-weight:700}.bk .stp div.on i{border-color:var(--brand);background:var(--brand);color:#fff}
.bk .stp div:not(:last-child)::after{content:"";position:absolute;top:13px;left:50%;width:100%;height:2px;background:#E2DDD8}
.bk .fh{padding:14px 16px 6px;font-size:1.05em;font-weight:900}.bk .fh small{display:block;font-weight:500;color:#777;font-size:.78em;margin-top:2px}
.bk .dv{display:flex;width:calc(100% - 40px);gap:12px;align-items:center;background:var(--card);border:2px solid transparent;border-radius:14px;margin:8px 20px;padding:10px 12px;font:inherit;text-align:left}
.bk .dv img{width:52px;height:52px;object-fit:contain;background:#F6F4F1;border-radius:10px;flex:none}
.bk .dv .n{flex:1;min-width:0}.bk .dv .n b{display:block}.bk .dv .n small{display:block;color:#777;font-size:.82em}
.bk .dv .rd{width:22px;height:22px;border-radius:50%;border:2px solid #CCC;flex:none}
.bk .dv[aria-pressed=true]{border-color:var(--brand)}.bk .dv[aria-pressed=true] .rd{border:7px solid var(--brand)}
.bk .wt{display:inline-block;font-size:.75em;border:1px solid #D8D2CC;border-radius:6px;padding:0 6px;margin-left:6px;color:#666}
.bk .pc2{display:flex;width:calc(100% - 40px);margin:10px 20px;background:var(--card);border:1.5px dashed #CFC8C2;border-radius:14px;padding:12px 14px;text-align:left;font:inherit;align-items:center;gap:10px}
.bk .pc2 b{display:block}.bk .pc2 small{display:block;color:#777;font-size:.84em;line-height:1.5;margin-top:2px}.bk .pc2 .cv{margin-left:auto;color:var(--brand);font-size:1.3em}
.bk .fm{background:var(--card);margin:8px 20px;border-radius:14px;padding:12px 14px}
.bk .fm .lb{font-weight:700;margin:12px 0 6px;font-size:.95em}.bk .fm .lb:first-child{margin-top:0}.bk .fm .lb em{color:#D60028;font-style:normal}.bk .fm .lb small{color:#888;font-weight:500;margin-left:6px}
.bk .ch{display:flex;flex-wrap:wrap;gap:8px}.bk .ch button{border:1.5px solid #D8D2CC;background:#fff;border-radius:999px;padding:7px 12px;font:inherit;font-size:.9em;display:inline-flex;align-items:center;gap:6px}
.bk .ch button img{width:22px;height:22px;object-fit:contain}
.bk .ch button[aria-pressed=true]{border-color:var(--brand);color:var(--brand);background:#FFF5F7;font-weight:700}
.bk .sym{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bk .sym button{border:1.5px solid #D8D2CC;background:#fff;border-radius:12px;padding:12px;font:inherit}.bk .sym button[aria-pressed=true]{border-color:var(--brand);color:var(--brand);background:#FFF5F7;font-weight:700}
.bk textarea.fld{width:100%;border:1.5px solid #D8D2CC;border-radius:12px;padding:10px 12px;font:inherit;font-size:.92em;min-height:64px;box-sizing:border-box}
.bk .phb{display:flex;gap:8px;flex-wrap:wrap}.bk .phb button{border:1.5px dashed #C9C2BC;background:#fff;border-radius:12px;padding:10px 12px;font:inherit;font-size:.85em;color:#555}
.bk .phb button[aria-pressed=true]{border-style:solid;border-color:var(--brand);color:var(--brand);font-weight:700}
.bk .hint{margin:6px 0 0;color:#888;font-size:.8em;line-height:1.5}.bk .hint.o{margin:6px 16px}
.bk .sel{display:flex;gap:12px;align-items:center;background:var(--card);margin:10px 20px;border-radius:14px;padding:10px 12px}.bk .sel img{width:48px;height:48px;object-fit:contain;background:#F6F4F1;border-radius:10px;flex:none}.bk .sel b{display:block}.bk .sel small{color:#777;font-size:.82em}
.bk .sm{background:var(--card);margin:10px 20px;border-radius:14px;padding:4px 14px}.bk .fm .sm{margin:10px 0 0;padding:0}
.bk .sm .r{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid #F0ECE8;font-size:.95em}.bk .sm .r:first-child{border-top:0}.bk .sm .r span:first-child{color:#777;flex:none}.bk .sm .r b{text-align:right;font-weight:600}
.bk .sm .h{display:flex;justify-content:space-between;align-items:center;padding:10px 0 2px;font-weight:900}.bk .sm .h button{border:0;background:none;color:var(--brand);font:inherit;font-size:.88em;font-weight:700}
.bk .sm .h+.r{border-top:0}
.bk .pass{display:inline-block;background:var(--brand);color:#fff;font-weight:800;border-radius:8px;padding:6px 12px}
.bk .res{background:#fff;border:1px solid #EAE5E0;border-radius:12px;padding:12px 14px;font-size:.92em;line-height:1.6}.bk .res b{display:block;margin-bottom:2px}
.bk .adv{display:flex;gap:10px;align-items:center;background:var(--card);margin:8px 20px;border-radius:14px;padding:10px 12px}.bk .adv img{width:44px;height:44px;border-radius:50%;object-fit:cover}.bk .adv b{display:block}.bk .adv small{color:#777;font-size:.82em}
.bk .cs{background:var(--card);margin:10px 20px;border-radius:14px;padding:12px 14px}
.bk .cs .t{font-weight:900;margin-bottom:6px}.bk .cs ul{margin:0 0 8px 18px;font-size:.9em;line-height:1.7;color:#333}
.bk .cs .lk{border:0;background:none;padding:0;color:var(--brand);font:inherit;font-size:.85em;font-weight:700}
.bk .ckr{display:flex;width:100%;gap:10px;align-items:flex-start;padding:10px 0 2px;border:0;border-top:1px solid #F0ECE8;margin-top:6px;font:inherit;font-size:.92em;background:none;text-align:left}
.bk .ckr i{width:22px;height:22px;border:2px solid var(--brand);border-radius:6px;flex:none;background:#fff;position:relative;margin-top:1px}
.bk .ckr[aria-checked=true] i{background:var(--brand)}
.bk .ckr[aria-checked=true] i::after{content:"";position:absolute;left:6px;top:2px;width:6px;height:11px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}
.bk .slots{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bk .slots button{border:1.5px solid #D8D2CC;background:#fff;border-radius:12px;padding:10px 6px;font:inherit;font-size:.9em}.bk .slots button small{display:block;color:#888;font-size:.85em}
.bk .slots button[aria-pressed=true]{border-color:var(--brand);color:var(--brand);background:#FFF5F7;font-weight:700}
.bk .wait{background:var(--card);margin:12px;border-radius:16px;padding:22px 18px}
.bk .big{font-size:1.45em;font-weight:900;line-height:1.35;margin-bottom:14px}
.bk .wait .ln{display:flex;gap:10px;padding:9px 0;border-top:1px solid #F0ECE8;font-size:.95em}.bk .wait .ln span:first-child{color:#888;flex:none;width:64px}
.bk .demo{margin:8px 20px;padding:10px 12px;border:1px dashed #CFC8C2;border-radius:12px;font-size:.85em;color:#666}.bk .demo .ch{margin-top:6px}
.bkNx{flex:none;padding:10px 12px;background:#F4F2F0;border-top:1px solid #e6e1dc}.bkNx .btn{margin:0}.bkNx .btn+.btn{margin-top:8px}.bkNx small{display:block;text-align:center;color:#888;font-size:.8em;margin-top:6px}
.bkNx .btn.off{opacity:.45}
.pcb{display:block;width:calc(100% - 40px);margin:10px 20px;background:var(--card);border:0;border-radius:16px;overflow:hidden;text-align:left;font:inherit;padding:0;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.pcb .im{height:118px;background:#EEE center/cover no-repeat}
.pcb .tx{padding:10px 14px 12px;display:flex;align-items:center;gap:10px}.pcb .tx b{display:block;font-size:1.1em}.pcb .tx small{display:block;color:#777;font-size:.85em;line-height:1.5;margin-top:2px}.pcb .cv{margin-left:auto;color:var(--brand);font-size:1.4em}
.svHero2{margin:12px}.svHero2 .jbts{display:grid!important;grid-template-columns:1fr 1fr;gap:8px}.svHero2 .jbts .btn{margin:0!important}
body.jgSheet .bkNx,body.jgSheet .h2cta{padding-bottom:76px}
`; document.head.appendChild(s);
  }

  // ---------- 資料 ----------
  const TY = { fix: '家電維修', care: '保養清洗', ins: '修繕安裝' };
  const H = () => S.hh || { devices: [] };
  // 12/05 決定事項 5：我家不另做流程，共用同一條預約；家電、家名、地址、聯絡人都依目前的家（S.home）帶入
  const HM = () => (S.home === 'mine' ? 'mine' : 'parents');
  const HN = () => (HM() === 'mine' ? '我家' : EN() + '家');
  const HNo = o => ((o && o.home) === 'mine' ? '我家' : EN() + '家');
  const ADDR = () => (HM() === 'mine' ? '高雄市三民區民族一路 80 號（示範）' : esc((H().household && H().household.address) || '高雄市三民區建工路 123 號 5 樓'));
  const CONT = () => (HM() === 'mine' ? esc((S.me && S.me.name) || '你') + '（你）' : EN() + '（長輩）');
  const DEVS = t => (H().devices || []).filter(d => d.home === HM() && (t === 'care' || d.source !== '到府安裝'));
  const nm = d => String(d.name || '').split('｜')[0];
  const room = d => A() ? A().room(d) : '';
  const expired = d => /過保|過期|已過/.test(String(d.warranty || '') + String(d.status || '')) || (d.years != null && d.years >= 3 && !/保固中/.test(String(d.warranty || '')));
  const imgOf = n => A() ? A().img(n) : '';
  const SYM = { fix: ['異音', '不運轉', '漏水', '不冷／不熱', '有異味', '其他'], care: ['冷氣清洗', '家電健檢', '揪夜安設備換電池', '揪夜安設備健檢'], ins: ['安裝新的', '壞了要換', '位置要移', '其他'] };
  const INS = [['mat', '止滑墊、防滑處理', '貼止滑墊，$800 起', 'rail_toilet', 0], ['rail', '浴室或走道扶手', '多向性扶手，$800／支起', 'rail_toilet', 0], ['light', '燈具、插座、開關', '吸頂燈、插座、開關，$800 起', 'ceiling_light', 0], ['water', '水龍頭、馬桶、水管', '衛浴與水五金，$800 起', 'faucet', 0], ['acmv', '空調移機', '拆、運、裝套餐 $6,000／組', 'ac_move', 0], ['reno', '浴室改造（拓寬門、拆浴缸）', '改造工程，先到府場勘再報價', 'after', 1]];
  const INSf = k => INS.find(x => x[0] === k) || INS[0];
  // 12/21 空調移機：選到的冷氣有機型與 KW 時，施工費直接用這台的拆運裝套餐價（官網級距）
  const acDevOf = b => { const d = devOf(b), L = S.acDevs || []; return d ? L.find(x => x.id === d.id) : null; };
  const insFee = b => { if (b.item === 'acmv') { if (window.JJJAC && window.JJJAC.load) window.JJJAC.load(); const x = acDevOf(b), Q = x && x.ac_type && x.ac_kw && window.JJJAC ? window.JJJAC.acQuote(x.ac_type, x.ac_kw) : null; if (Q && Q[0]) return `拆、運、裝套餐 $${Q[0][1].toLocaleString('en-US')}／${Q[0][2]}（${window.JJJAC.ACT.find(t => t[0] === x.ac_type)[1]} ${x.ac_kw} KW）`; } return INSf(b.item)[2]; };
  const CARE_FEE = { 冷氣清洗: ['分離式室內機清洗', '$1,899（原價 $2,500）'], 家電健檢: ['到府健檢', '$800（示範）'], 揪夜安設備換電池: ['揪夜安設備換電池', '組合包內含'], 揪夜安設備健檢: ['揪夜安設備健檢', '組合包內含'] };
  const STAFF = ['王小明', 'Digital City 高雄民族店', '今天 18:00 前'];
  const newBk = (t, o) => (S.s28 && delete S.s28.bk5, S.bk = Object.assign({ t, step: 0, dev: null, oth: null, othOpen: false, sym: [], desc: '', item: null, slot: null, ck: {}, ask: null }, o || {}));
  const B = () => S.bk || newBk('fix');
  // D10（12/12）：維修與安裝合一。使用者只說「要處理什麼、怎麼了」，派原廠或修繕工坊由後台依項目安排，畫面不寫
  const ROOMS = ['臥室', '走道', '浴室', '客廳', '廚房', '陽台', '玄關'];
  const SPACE = [['nl', '夜燈', ['臥室', '走道'], 'light', 'ceiling_light'], ['sw', '床頭開關', ['臥室'], 'light', 'switch'], ['ac', '冷氣', ['臥室', '客廳'], 'acmv', 'ac_move'],
    ['hr', '走道扶手', ['走道'], 'rail', 'rail_hall'], ['br', '浴室扶手', ['浴室'], 'rail', 'rail_toilet'], ['mat', '止滑墊', ['浴室'], 'mat', 'rail_toilet'], ['hw', '熱水、蓮蓬頭', ['浴室'], 'water', 'shower'],
    ['lv', '燈具、插座', ['客廳'], 'light', 'outlet'], ['kt', '水龍頭、水管', ['廚房'], 'water', 'faucet'], ['bl', '陽台曬衣架', ['陽台'], 'light', 'bulb'], ['dr', '門鈴、玄關燈', ['玄關'], 'light', 'doorbell']];
  const spOf = k => SPACE.find(x => x[0] === k);
  const SYMM = { ac: { fix: ['不冷', '漏水', '有怪聲', '遙控沒反應'], ins: ['移機', '拆除回收', '加裝'] }, dev: { fix: SYM.fix, ins: ['移機', '拆除回收', '加裝'] }, sp: { fix: ['不亮或不通電', '鬆動', '漏水', '其他'], ins: ['安裝新的', '位置要移', '拆除回收', '加裝'] } };
  const symOf = b => b.sp ? SYMM.sp : (() => { const d = devOf(b); return /冷氣/.test(d ? nm(d) : (b.oth && b.oth.cat) || '') ? SYMM.ac : SYMM.dev; })();
  const wexp = d => /已過|過保/.test(String(d.warranty || '')) ? true : /到期/.test(String(d.warranty || '')) ? false : expired(d);
  const wtxt = d => wexp(d) ? '保固已過' : '保固到 ' + String(d.warranty || '').replace(/-(\d\d).*/, '/$1');
  const wkey = d => wexp(d) ? '9999' : (String(d.warranty || '').match(/(\d{4})-(\d\d)/) || [0, '9998', '00']).slice(1, 3).join('');
  const SORTS = [['due', '保固快到期'], ['recent', '最近用過'], ['rel', '最相關']];
  const sortDev = (L, k) => L.slice().sort((a, b) => k === 'due' ? wkey(a).localeCompare(wkey(b)) : k === 'recent' ? b.id - a.id : 0);
  const matchQ = (q, txt, kind) => !q || txt.includes(q) || (SYM.fix.concat(['不亮', '壞了', '要裝', '移機']).some(w => w.includes(q) || q.includes(w)) && kind !== 'x');
  const label = b => b.m && b.t === 'ins' && b.sp ? spOf(b.sp)[1] : b.m && b.t === 'ins' && b.dev != null ? (devOf(b) ? nm(devOf(b)) : '家電') : b.t === 'ins' && !(b.m && b.oth) ? INSf(b.item)[1] : b.oth ? `${b.oth.cat || '家電'}（${b.oth.brand || '品牌不知道'}）` : (() => { const d = H().devices.find(x => x.id === b.dev); return d ? nm(d) : ''; })();
  const devOf = b => H().devices.find(x => x.id === b.dev);
  const needAsk = b => b.t === 'fix' && b.oth && b.oth.where !== 'nk' && !b.ask;
  const survey = b => b.t === 'ins' && (INSf(b.item)[4] || b.sv);
  const STEPS = b => b.m ? ['選對象', '怎麼了', '確認', '到府時間', '送出'] : [b.t === 'ins' ? '選項目' : '選家電', '怎麼了', '確認', survey(b) ? '場勘時間' : '到府時間', '確認送出'];
  const stp = b => `<div class="stp" aria-label="第 ${b.step + 1} 步，共 5 步">${STEPS(b).map((t, i) => `<div class="${i <= b.step ? 'on' : ''}"><i>${i + 1}</i>${t}</div>`).join('')}</div>`;
  const selCard = b => { const d = devOf(b); if (b.m && b.sp) { const x = spOf(b.sp); return `<div class="sel"><img src="repair/svc/${x[4]}.jpg" alt="" style="object-fit:cover"><span><b>${esc(x[1])}</b><small>${HN()}・${x[2].join('、')}</small></span></div>`; } if (b.t === 'ins' && !(b.m && (d || b.oth))) { const it = INSf(b.item); return `<div class="sel"><img src="repair/svc/${it[3]}.jpg" alt=""><span><b>${esc(it[1])}</b><small>${HN()}</small></span></div>`; }
    if (b.oth) return `<div class="sel"><img src="${imgOf(b.oth.cat || '')}" alt=""><span><b>${esc(label(b))}</b><small>${HN()}｜${b.oth.where === 'nk' ? '全國電子購買紀錄' : '不是在全國電子買的'}</small></span></div>`;
    return d ? `<div class="sel"><img src="${imgOf(d.name)}" alt=""><span><b>${esc(nm(d))}</b><small>${HN()}・${esc(room(d))}${d.years != null ? '｜使用 ' + d.years + ' 年' : ''}<span class="wt">${expired(d) ? '已過保' : '保固中'}</span></small></span></div>` : ''; };
  const slots = () => { const L = [], t0 = new Date(); for (let i = 2; L.length < 6; i++) { const d = new Date(t0.getTime() + i * 864e5); if (d.getDay() === 0) continue; L.push([`${d.getMonth() + 1}/${d.getDate()}（${WK[d.getDay()]}）`, '09:00–11:00']); if (L.length < 6) L.push([`${d.getMonth() + 1}/${d.getDate()}（${WK[d.getDay()]}）`, '14:00–16:00']); } return L; };
  const ck = (k, t, on) => `<button class="ckr" role="checkbox" aria-checked="${!!on}" data-bkck="${k}"><i></i><span>${t}</span></button>`;
  // 共用同意區塊（3 點＋勾選）：5 步的第 5 步、加購升級、第二聯絡人都用同一個樣子
  const consent = (title, items, checks, link) => `<div class="cs" data-consent="1"><div class="t">${title}</div><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>${link ? `<button class="lk" data-rb="terms">${link} ›</button>` : ''}${checks.join('')}</div>`;
  J.consent = consent;

  // ---------- 預約師傅到府（入口，回到原本照片版） ----------
  const rb0 = V.rb;
  V.rb = () => {
    const h = rb0();
    const a = h.indexOf('<div class="rbHint"'), endTag = '全部服務進度</button></div>', b = h.indexOf(endTag);
    if (a < 0 || b < 0) return h;
    const C = [['rep', 'svc_fix', '維修與安裝', '家電壞了、家裡要修或要裝：冷氣、冰箱、水電、扶手、燈具、移機'], ['care', 'ac_clean', '保養清洗', '冷氣清洗、家電健檢、揪夜安設備健檢與換電池']];
    const body = `<div class="bk"><div class="fh">你要預約什麼？<small>之後的進度都在「我的服務」</small></div></div>${C.map(([k, im, n, d]) => `<button class="pcb" data-bkgo="${k}"><div class="im" style="background-image:url(repair/svc/${im}.jpg)"></div><div class="tx"><span><b>${n}</b><small>${d}</small></span><span class="cv">›</span></div></button>`).join('')}
      <div class="bk"><button class="pc2" data-bk="pick" style="cursor:pointer"><span><b style="font-weight:600">不知道選哪個？直接說哪裡怎麼了，揪揪幫你選</b></span><span class="cv">›</span></button></div>
      <div class="pad"><button class="btn ghost" data-go="mysvc">我的服務 ›</button></div>`;
    return h.slice(0, a).replace(J.hdr('報修與預約到府'), J.hdr('預約師傅到府')) + body + h.slice(b + endTag.length);
  };

  // D10：第 1 步「要處理什麼」＝搜尋＋依家電／依空間＋進階；第 2 步後才依「壞了要修／要裝或改」決定派工（後台依項目，不顯示）
  function resolve(b) {
    const G = symOf(b), ins = b.sym.some(x => G.ins.includes(x)), dd = devOf(b);
    if (b.sp) { b.t = 'ins'; b.item = spOf(b.sp)[3]; }
    else if (ins) { b.t = 'ins'; b.item = /冷氣/.test(dd ? nm(dd) : (b.oth && b.oth.cat) || '') ? 'acmv' : 'light'; }
    else b.t = 'fix';
    b.sv = b.t === 'ins' && b.sym.includes('移機');
  }
  const mq = b => (b.q || '').trim();
  function advList(b) { // 進階搜尋結果：家電＋家裡的項目，依空間、狀況、保固篩選；每組可多選
    const f = b.f || { rooms: [], kind: [], war: 'any' }, q = mq(b), out = [];
    const roomOk = (rs) => !f.rooms.length || f.rooms.some(r => rs.includes(r)), kindOk = k => !f.kind.length || f.kind.includes(k);
    DEVS('fix').forEach(d => { const wOk = f.war === 'any' || (f.war === 'in') === !wexp(d); if (roomOk([room(d)]) && wOk && kindOk('壞了要修') && matchQ(q, nm(d) + room(d), 'd')) out.push({ k: 'dev', d }); });
    if (f.war === 'any') SPACE.forEach(x => { if (kindOk('要裝或改') && roomOk(x[2]) && matchQ(q, x[1] + x[2].join(''), 's')) out.push({ k: 'sp', x }); });
    return out.sort((p, r) => (b.sort === 'due' && p.k === 'dev' && r.k === 'dev') ? wkey(p.d).localeCompare(wkey(r.d)) : 0);
  }
  const devRow = (b, d) => `<button class="dv" data-bkdev="${d.id}" aria-pressed="${b.dev === d.id && !b.oth}"><img src="${imgOf(d.name)}" alt=""><span class="n"><b>${esc(nm(d))}｜${esc(room(d))}</b><small>${esc(wtxt(d))}</small></span><span class="rd"></span></button>`;
  const spTile = (b, x) => `<button class="spt" data-bkspace="${x[0]}" aria-pressed="${b.sp === x[0]}"><img src="repair/svc/${x[4]}.jpg" alt=""><b>${esc(x[1])}</b><small>${esc(x[2].join('、'))}</small></button>`;
  function mStep0(b) {
    const q = mq(b), view = b.view === 'room' || b.view === 'res' ? b.view : 'dev', sort = b.sort || 'due';
    const D = sortDev(DEVS('fix').filter(d => matchQ(q, nm(d) + room(d), 'd')), sort), seg = `<div class="seg2" role="tablist"><button role="tab" data-bkview="room" aria-selected="${view === 'room'}">依空間</button><button role="tab" data-bkview="dev" aria-selected="${view === 'dev'}">依家電</button></div>`;
    const head = `<div class="fh">要處理什麼？</div><div class="srch"><input data-bkq="1" value="${esc(b.q || '')}" placeholder="搜尋家電、問題或空間" aria-label="搜尋家電、問題或空間"><button data-bk="adv">進階</button></div>${seg}`;
    if (view === 'dev') return head + `<div class="shd"><span>家電檔案 ${D.length} 台</span><button data-bk="sort">排序：${SORTS.find(x => x[0] === sort)[1]} ▾</button></div>${D.map(d => devRow(b, d)).join('') || '<div class="hint o">找不到符合的家電，換個關鍵字，或選下面的空間。</div>'}
      <button class="pc2" data-bk="oth"><span><b>沒登錄的家電</b><small>不是在全國電子買的、或不知道品牌型號，都從這裡填</small></span><span class="cv">›</span></button>
      <div class="fm"><div class="lb">家裡的空間</div><div class="ch">${ROOMS.map(r => `<button data-bkroom="${r}">${r}</button>`).join('')}</div></div>`;
    if (b.view === 'res') return head + `<div class="shd"><span>共 ${advList(b).length} 項</span><button data-bk="advClr">清除條件</button></div>${advList(b).filter(r => r.k === 'dev').map(r => devRow(b, r.d)).join('')}<div class="grid3">${advList(b).filter(r => r.k === 'sp').map(r => spTile(b, r.x)).join('')}</div>`;
    const shown = b.more || (b.room && ROOMS.indexOf(b.room) > 2) ? ROOMS : ROOMS.slice(0, 3), sp = SPACE.filter(x => matchQ(q, x[1] + x[2].join(''), 's'));
    return head + shown.map(r => { const L = sp.filter(x => x[2].includes(r)); return L.length ? `<div class="rmh" data-rmh="${r}">${r}</div><div class="grid3">${L.map(x => spTile(b, x)).join('')}</div>` : ''; }).join('') + `<button class="rmmore" data-bk="more">${b.more ? '收合' : ROOMS.slice(3).join('、') + '｜展開'}</button>`;
  }
  function advPage(b) {
    const f = b.f || (b.f = { rooms: [], kind: [], war: 'any' }), chip = (k, v, on, t) => `<button data-bkf="${k}|${v}" aria-pressed="${on}">${t || v}</button>`;
    const grp = (t, body) => `<div class="lb">${t}</div><div class="ch">${body}</div>`;
    return `<div class="fh">篩選條件<small>每一組都可以多選</small></div><div class="srch"><input data-bkq="1" value="${esc(b.q || '')}" placeholder="搜尋家電、問題或空間" aria-label="搜尋"><button data-bk="advClr">清除</button></div>
      <div class="fm">${grp('空間', chip('rooms', '全部', !f.rooms.length) + ['浴室', '廚房', '客廳', '陽台'].map(r => chip('rooms', r, f.rooms.includes(r))).join(''))}
      ${grp('狀況', ['壞了要修', '要裝或改'].map(k => chip('kind', k, f.kind.includes(k))).join(''))}
      ${grp('保固', [['any', '不限'], ['in', '保固內'], ['out', '已過保固']].map(([k, t]) => chip('war', k, f.war === k, t)).join(''))}
      ${grp('排序', [['rel', '最相關'], ['due', '保固快到期'], ['recent', '最近用過']].map(([k, t]) => chip('sort', k, (b.sort || 'rel') === k, t)).join(''))}</div>`;
  }
  const top0 = (t, a) => `<div class="top"><button class="back" data-bk="${a}" aria-label="返回">‹ 返回</button><h1>${t}</h1><button class="aplus" data-a="big" aria-pressed="${S.big}">大字</button></div>`;
  (function () { if (document.getElementById('bkMcss')) return; const st = document.createElement('style'); st.id = 'bkMcss'; st.textContent = `
.bk .srch{display:flex;gap:8px;margin:8px 20px}.bk .srch input{flex:1;min-width:0;border:1.5px solid #D8D2CC;border-radius:12px;padding:11px 12px;font:inherit;background:#fff;color:var(--ink)}.bk .srch button{border:0;background:none;color:var(--brand);font:inherit;font-weight:700;min-height:44px;padding:0 6px}
.bk .seg2{display:flex;margin:8px 20px;border:1.5px solid #D8D2CC;border-radius:12px;overflow:hidden}.bk .seg2 button{flex:1;border:0;background:#fff;font:inherit;min-height:44px;color:var(--ink)}.bk .seg2 button[aria-selected=true]{background:#3D3A40;color:#fff;font-weight:700}
.bk .shd{display:flex;justify-content:space-between;align-items:center;margin:8px 20px 0;font-size:.88em;color:#777}.bk .shd button{border:0;background:none;font:inherit;color:#555;min-height:36px}
.bk .rmh{margin:14px 20px 0;font-weight:700}.bk .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 20px 0}
.bk .spt{background:var(--card);border:1.5px solid #E7E2DE;border-radius:12px;padding:8px 6px;font:inherit;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px;color:var(--ink)}.bk .spt img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;background:#EEE}.bk .spt b{font-size:.86em}.bk .spt small{color:#888;font-size:.72em}.bk .spt[aria-pressed=true]{border-color:var(--brand);background:#FFF5F7}
.bk .rmmore{display:block;margin:12px 20px;border:0;background:none;color:#777;font:inherit;font-size:.88em;min-height:44px}
`; document.head.appendChild(st); })();

  // ---------- 5 步 ----------
  V.bk = () => {
    const b = B(), s = b.step; let body = '', nx = '';
    const next = (t, ok = true) => `<button class="btn ${ok ? '' : 'off'}" data-bk="next" ${ok ? '' : 'aria-disabled="true"'}>${t}</button>`;
    if (b.m && s === 0 && !b.othOpen) {
      body = b.adv ? advPage(b) : mStep0(b); nx = b.adv ? `<button class="btn" data-bk="advGo">顯示 ${advList(b).length} 項結果</button>` : next('下一步：怎麼了', !!(b.dev != null || b.oth || b.sp));
    } else if (b.m && s === 1) {
      const G = symOf(b), grp = (t, L) => `<div class="lb">${t}</div><div class="ch">${L.map(x => `<button data-bksym="${x}" aria-pressed="${b.sym.includes(x)}">${x}</button>`).join('')}</div>`;
      const dd = devOf(b), nameL = b.sp ? spOf(b.sp)[1] + '｜' + spOf(b.sp)[2][0] : b.oth ? label(b) : nm(dd) + '｜' + room(dd);
      body = `<div class="sel" style="margin-top:12px"><span><b>${esc(nameL)}</b><small>${b.sp ? HN() : b.oth ? HN() : esc(wtxt(dd))}</small></span><button data-bk="edit0" style="margin-left:auto;border:0;background:none;color:var(--brand);font:inherit;min-height:44px">改</button></div>
        <div class="fh">怎麼了？<small>選最接近的，可以複選</small></div><div class="fm">${grp('壞了要修', G.fix)}${grp('要裝或改', G.ins)}
        <div class="lb">補充說明<small>選填</small></div><textarea class="fld" id="bkDesc" rows="2" placeholder="例：從客廳移到主臥，管線約 4 公尺">${esc(b.desc)}</textarea>
        <div class="phb" style="margin-top:8px"><button data-bk="photo">＋ 加照片（選填）</button></div></div>`;
      nx = next('下一步：確認', b.sym.length > 0);
    } else if (s === 0 && b.t === 'ins') {
      body = `<div class="fh">要修繕或安裝什麼？<small>標準項目照價目表，改造工程先場勘</small></div>${INS.map(([k, n, d, im]) => `<button class="dv" data-bkitem="${k}" aria-pressed="${b.item === k}"><img src="repair/svc/${im}.jpg" alt="" style="object-fit:cover"><span class="n"><b>${n}</b><small>${d}</small></span><span class="rd"></span></button>`).join('')}`;
      nx = next('下一步：怎麼了', !!b.item);
    } else if (s === 0) {
      const D = DEVS(b.t);
      if (!b.othOpen) {
        body = `<div class="fh">哪一台要${b.t === 'fix' ? '修' : '保養'}？<small>${HN()}的家電檔案，資料已自動帶入</small></div>${D.map(d => `<button class="dv" data-bkdev="${d.id}" aria-pressed="${!b.oth && b.dev === d.id}"><img src="${imgOf(d.name)}" alt=""><span class="n"><b>${esc(nm(d))}</b><small>${esc(room(d))}${d.years != null ? '｜使用 ' + d.years + ' 年' : ''}<span class="wt">${d.source === '到府安裝' ? '揪夜安設備' : expired(d) ? '已過保' : '保固中'}</span></small></span><span class="rd"></span></button>`).join('')}
          ${b.t === 'fix' ? `<button class="pc2" data-bk="oth"><span><b>清單裡沒有這台</b><small>不是在全國電子買的、或不知道品牌型號，都從這裡填</small></span><span class="cv">›</span></button>` : ''}`;
        nx = next('下一步：怎麼了', !!(b.dev || b.oth));
      } else {
        const o = b.oth || (b.oth = { where: 'other', cat: '', brand: '', photo: '', ack: false });
        const W = [['nk', '全國電子（從購買紀錄選）'], ['other', '其他地方'], ['unk', '不記得在哪裡買']];
        const CAT = [['冷氣', '02'], ['冰箱', '04'], ['洗衣機', '01'], ['電視', '05'], ['除濕機', ''], ['其他', '']];
        body = `<div class="fh">清單裡沒有這台<small>知道多少填多少，不知道的店員或師傅會幫你確認</small></div><div class="fm">
          <div class="lb">在哪裡買的<em>＊</em></div><div class="ch">${W.map(([k, n]) => `<button data-bkoth="where|${k}" aria-pressed="${o.where === k}">${n}</button>`).join('')}</div>
          ${o.where === 'unk' ? `<div class="lb">機身序號<em>＊</em><small>拍序號貼紙或輸入序號，依序號查原廠保固</small></div><div class="phb">${['拍序號貼紙', '輸入序號'].map(n => `<button data-bkoth="sn|${n}" aria-pressed="${o.sn === n}">${n}</button>`).join('')}</div>${o.sn === '輸入序號' ? `<input class="fld" id="bkSn" placeholder="例：DH-2304-1188（在機身背面貼紙）" value="${esc(o.snv || '')}" style="margin-top:6px">` : ''}${o.sn ? `<div class="bkSnR" style="margin-top:8px"><span class="pass">依序號查到原廠保固：保固到 2027-08，保固內</span></div>` : ''}<div class="hint">示範流程｜實際以門市規定為準</div>` : ''}
          <div class="lb">類別<em>＊</em></div><div class="ch">${CAT.map(([n, im]) => `<button data-bkoth="cat|${n}" aria-pressed="${o.cat === n}">${im ? `<img src="home/appl/${im}.jpg" alt="">` : ''}${n}</button>`).join('')}</div>
          <div class="lb">品牌</div><div class="ch">${['甲品牌', '乙品牌', '丁品牌', '不知道'].map(n => `<button data-bkoth="brand|${n}" aria-pressed="${o.brand === n}">${n}</button>`).join('')}</div>
          <div class="lb">型號或照片<small>選填，一張就好</small></div><div class="phb">${['拍銘牌', '拍整台', 'LINE 請長輩拍'].map(n => `<button data-bkoth="photo|${n}" aria-pressed="${o.photo === n}">${n}</button>`).join('')}</div>
          <div class="hint">銘牌在機身背面或上蓋內側｜照片只給門市店員判斷這次維修，30 天後自動刪除</div></div>
          ${o.where === 'nk' ? '' : consent('不是在全國電子買的，請先了解', ['<b>不享全國電子保固</b>，費用以師傅報價為準', '第 3 步會由門市店員確認能不能修'], [ck('ack', '我已了解', o.ack)], '合作品牌清單（示意）')}`;
        nx = next('下一步：怎麼了', !!o.cat && (o.where === 'nk' || o.ack) && (o.where !== 'unk' || !!o.sn)) + `<button class="btn ghost" data-bk="othBack">回家電清單</button>`;
      }
    } else if (s === 1) {
      const L = b.t === 'ins' ? SYM.ins : SYM[b.t];
      body = selCard(b) + `<div class="fh">${b.t === 'care' ? '要做什麼？' : esc(label(b)) + '怎麼了？'}<small>選最接近的${b.t === 'care' ? '' : '，可以複選'}</small></div><div class="fm"><div class="sym">${L.map(x => `<button data-bksym="${x}" aria-pressed="${b.sym.includes(x)}">${x}</button>`).join('')}</div>
        <div class="lb">補充說明<small>選填</small></div><textarea class="fld" id="bkDesc" rows="2" placeholder="${b.t === 'ins' ? '例：浴室門口要裝一支扶手，長輩起身不方便' : '例：脫水時很大聲，最近一週開始'}">${esc(b.desc)}</textarea></div>`;
      nx = next('下一步：確認', b.sym.length > 0);
    } else if (s === 2 && b.m && !needAsk(b)) {
      const fix = b.t === 'fix', dd = devOf(b), sv = survey(b), rm = b.sp ? spOf(b.sp)[2][0] : dd ? room(dd) : '';
      body = `<div class="sel" style="margin-top:12px"><span><b>${esc(label(b))}${rm ? '｜' + esc(rm) : ''}｜${esc(b.sym.join('、'))}</b>${b.desc ? `<small>${esc(b.desc)}</small>` : ''}</span></div><div class="fm"><div class="sm">
        <div class="r"><span>費用</span><b>${fix ? '到府檢測後先報價，你同意才維修' : '照價目表，材料另計；現場要加工先報價，你同意才做'}</b></div>
        ${sv ? '<div class="r"><span>場勘</span><b>移機要先場勘，量管線再給正式報價</b></div>' : ''}
        <div class="r"><span>保固</span><b>${fix ? (b.oth ? '不享全國電子保固，以報價為準' : dd && wexp(dd) ? '已過保，先檢測再報價' : '保固內，依保固條件處理') : '施工保固 1 年'}</b></div></div></div>`;
      nx = next(sv ? '下一步：選場勘時間' : '下一步：到府時間');
    } else if (s === 2) {
      if (b.t === 'fix' && needAsk(b)) {
        body = selCard(b) + `<div class="fh">確認能不能修<small>不是在全國電子買的，請門市店員確認</small></div><div class="adv"><img src="home/staff.jpg" alt=""><span><b>${STAFF[0]}｜你的門市店員</b><small>${STAFF[1]}｜${STAFF[2]}回覆</small></span></div>
          <div class="sm"><div class="h">會送給店員的資料<button data-bk="edit0">修改</button></div><div class="r"><span>家電</span><b>${esc(label(b))}｜型號${b.oth.photo ? '看照片' : '不知道'}</b></div><div class="r"><span>問題</span><b>${esc(b.sym.join('、'))}</b></div><div class="r"><span>照片</span><b>${b.oth.photo ? esc(b.oth.photo) + ' 1 張' : '沒有'}</b></div>${b.oth.sn ? '<div class="r"><span>保固</span><b>依序號查到原廠保固到 2027-08，保固內</b></div>' : ''}<div class="r"><span>方便聯絡</span><b>平日白天</b></div></div>`;
        nx = `<button class="btn" data-bk="ask">送給店員確認</button>`;
      } else if (b.t === 'fix') {
        const d = devOf(b);
        body = selCard(b) + `<div class="fh">確認能不能修</div><div class="fm"><span class="pass">${b.ask ? '門市店員確認｜可以修' : '全國電子購買｜可直接預約'}</span><div class="sm">${b.ask ? `<div class="r"><span>店員回覆</span><b>${esc(b.ask)}</b></div><div class="r"><span>保固</span><b>不享全國電子保固，以報價為準</b></div>` : `<div class="r"><span>購買紀錄</span><b>${d && d.years != null ? (2026 - d.years) + ' 年｜' : ''}全國電子</b></div><div class="r"><span>保固</span><b>${d && expired(d) ? '已過保：師傅到府檢測後先報價' : '保固中：師傅到府維修'}</b></div>`}<div class="r"><span>處理單位</span><b>${'師傅'}</b></div></div></div>`;
        nx = next('下一步：到府時間');
      } else if (b.t === 'care') {
        const f = CARE_FEE[b.sym[0]] || CARE_FEE.冷氣清洗;
        body = selCard(b) + `<div class="fh">確認費用</div><div class="fm"><span class="pass">照價目表｜可直接預約</span><div class="sm"><div class="r"><span>${f[0]}</span><b>${f[1]}</b></div><div class="r"><span>月費會員</span><b>安心方案每季一次免費</b></div><div class="r"><span>加購</span><b>防霉抗菌 +$300（選填，現場決定）</b></div></div></div>`;
        nx = next('下一步：到府時間');
      } else {
        body = selCard(b) + (survey(b) ? `<div class="fh">要不要場勘？</div><div class="fm"><div class="res"><b>這是改造工程，需要到府場勘</b>門市店員會安排師傅量現場，再給正式報價；必要時轉介室內設計。</div><div class="sm"><div class="r"><span>場勘費</span><b>免費（示範）</b></div><div class="r"><span>標準項目</span><b>扶手、門檻條等直接帶出價格</b></div></div></div>`
          : `<div class="fh">確認費用</div><div class="fm"><span class="pass">照價目表｜可直接預約</span><div class="sm"><div class="r"><span>施工費</span><b>${esc(insFee(b))}</b></div><div class="r"><span>材料</span><b>自備，或師傅到府報價</b></div></div></div>`);
        nx = next(survey(b) ? '下一步：選場勘時間' : '下一步：到府時間');
      }
    } else if (s === 3) {
      // D1（12/12）：到府和到店共用同一個預約日曆，規則一處維護（svc4.js）
      const cfg = { key: 'bk5', title: survey(b) ? '希望場勘的時間' : '希望到府的時間', recSub: STAFF[1], warn: p => `${EN()}在家時段：上午都在；` + (p && p.t < '12' ? '這個時段 ✓ 長輩在家' : '這個時段 ⚠ 請確認有人在家'), note: '門市確認後會用 LINE 和 App 通知你' };
      body = selCard(b) + (J.s28reg ? J.s28reg(cfg) : '');
      b.slot = J.s28val ? J.s28val('bk5', cfg) : b.slot;
      body += `<div class="fm"><div class="lb">師傅<small>由綁定門市依距離、時段與資格安排</small></div><div class="ch">${[['any', '都可以'], ['last', '指定上次的吳師傅']].map(([k, n]) => `<button data-bktech="${k}" aria-pressed="${(b.tech || 'any') === k}">${n}</button>`).join('')}</div><div class="hint">${(b.tech || 'any') === 'last' ? '吳師傅這個時段沒空時，門市會先問你要改時間或換人' : '派好後通知你師傅的名字、照片與資格'}</div></div>`;
      nx = next('下一步：確認送出', !!b.slot);
    } else {
      const fix = b.t === 'fix';
      body = `<div class="sm"><div class="h">${fix ? '報修內容' : '預約內容'}<button data-bk="edit0">修改</button></div><div class="r"><span>${b.t === 'ins' ? '項目' : '家電'}</span><b>${esc(label(b))}</b></div><div class="r"><span>${b.t === 'care' ? '要做' : '問題'}</span><b>${esc(b.sym.join('、'))}</b></div><div class="r"><span>${fix ? '能不能修' : survey(b) ? '場勘' : '費用'}</span><b>${fix ? (b.ask ? '可以（門市店員確認）' : '可以（全國電子購買）') : survey(b) ? '先場勘再報價' : '照價目表'}</b></div></div>
        <div class="sm"><div class="h">${survey(b) ? '場勘時間' : '到府時間'}<button data-bk="edit3">修改</button></div><div class="r"><span>希望時間</span><b>${esc(b.slot || '')}</b></div><div class="r"><span>師傅</span><b>${b.tech === 'last' ? '指定吳師傅' : '門市安排'}</b></div></div>
        <div class="sm"><div class="h">聯絡與地址</div><div class="r"><span>到府聯絡人</span><b>${CONT()}</b></div><div class="r"><span>地址</span><b>${ADDR()}</b></div></div>
        ${consent('送出前請閱讀', [`<b>費用</b>：${fix ? (b.m ? '到府檢測後報價，你同意才維修' : '師傅到府檢測後報價，你同意才維修') : survey(b) ? '場勘後給正式報價，你同意才施工' : '照價目表，材料與追加項目現場先問你'}；師傅出發後取消收空趟費 $500`, '<b>7 天解除權</b>：依消費者保護法，可以在期限內解除', `<b>個資</b>：只用在這次${fix ? '報修' : '預約'}，給${fix && !b.m ? '師傅' : '門市'}與師傅聯絡${HM() === 'mine' ? '你' : '你和' + EN()}`], [ck('terms', '我已閱讀並同意服務條款、取消與費用說明、個資告知事項', b.ck.terms)].concat(HM() === 'mine' ? [] : [ck('elder', `我已取得${EN()}同意到府，並提供他的聯絡資料`, b.ck.elder)]), '看完整條款')}`;
      const need = (HM() === 'mine' ? ['terms'] : ['terms', 'elder']).filter(k => !b.ck[k]).length;
      nx = `<button class="btn ${need ? 'off' : ''}" data-bk="submit" ${need ? 'aria-disabled="true"' : ''}>${fix ? '送出報修' : '送出預約'}</button>${need ? `<small>還有 ${need} 項要勾選</small>` : ''}`;
    }
    return `${b.m && b.adv ? top0('進階搜尋', 'advBack') : J.hdr(b.m ? '維修與安裝' : '預約師傅到府｜' + TY[b.t])}<div class="scroll bk" style="padding-top:0">${stp(b)}${body}</div><div class="bkNx">${nx}</div>`;
  };

  // 送給店員後的等待頁（這還不是報修單）
  V.bkwait = () => {
    const o = ORD().find(x => x.id === S.bkAsk) || {};
    return `${J.hdr('問門市｜' + esc(o.topic || '能不能修'))}<div class="scroll bk" style="padding-top:0">${o.snap ? stp(Object.assign({}, o.snap, { step: 2 })) : ''}<div class="wait"><div class="big">店員確認中</div><div style="color:#666;margin:-8px 0 10px">${esc(o.q || '')}</div>
      <div class="ln"><span>已收到</span><span>${o.snap ? '家電、問題、照片都存好了，不用再填一次' : '你的問題已送到門市'}</span></div><div class="ln"><span>回覆時間</span><span>${STAFF[2]}</span></div><div class="ln"><span>回覆後</span><span>LINE 和 App 通知你${o.snap ? '，按「繼續預約」從第 4 步接著填' : ''}</span></div></div>
      ${o.snap ? '<div class="hint o">這還不是報修單，店員確認可以修之後才會預約到府。</div>' : ''}
      <div class="demo">示範：模擬門市店員回覆<div class="ch">${[['ok', '可以修'], ['no', '不建議修']].map(([k, n]) => `<button data-bkreply="${o.id}|${k}">${n}</button>`).join('')}</div></div></div>
      <div class="bkNx"><button class="btn" data-bk="toSvc">回我的服務</button></div>`;
  };
  V.bkdone = () => {
    const o = ORD().find(x => x.id === S.bkDone) || {};
    return `${J.hdr(TY[o.ty] || '預約師傅到府')}<div class="scroll bk"><div class="wait"><div class="big">${o.ty === 'fix' ? '報修' : '預約'}已送出</div>
      <div class="ln"><span>單號</span><span>${esc(o.no || '')}｜已受理</span></div><div class="ln"><span>接下來</span><span>${o.ty === 'fix' ? `${o.m ? '' : '師傅 '}1～2 個工作天內${o.m ? '師傅來電約時間' : '打電話給' + (HM() === 'mine' ? '你' : EN()) + '確認時間'}` : o.survey ? '門市店員帶師傅到府場勘，之後給正式報價' : '門市確認到府時段後通知你'}</span></div><div class="ln"><span>通知</span><span>LINE 和 App 都會通知你</span></div></div></div>
      <div class="bkNx"><button class="btn" data-bk="toSvc">看進度（我的服務）</button><button class="btn ghost" data-bk="toHome">回揪居家</button></div>`;
  };

  // ---------- 師傅已指派（門市依距離、時段、資格派工；不讓使用者自己搜尋師傅） ----------
  V.techas = () => {
    const rated = ORD().some(o => o.rating && o.rating.next === '指定這位師傅');
    return `${J.hdr('師傅資料')}<div class="scroll bk" style="padding-top:12px"><div class="adv" style="padding:14px">${JJJP.img('吳師傅', 56)}<span><b style="font-size:1.1em">吳師傅</b><small>師傅｜工號 W-0213</small></span></div>
      <div class="sm"><div class="r"><span>證照</span><b>室內配線技術士（乙級）</b></div><div class="r"><span>年資</span><b>8 年</b></div><div class="r"><span>評價</span><b>4.9（128 則）</b></div><div class="r"><span>揪夜安安裝</span><b>36 次</b></div></div>
      <div class="sm"><div class="h">由門市安排的原因</div><div class="r"><span>距離</span><b>離${HN()}約 3 公里</b></div><div class="r"><span>時段</span><b>你選的時段有空</b></div><div class="r"><span>資格</span><b>可安裝揪夜安設備</b></div>${rated ? '<div class="r"><span>指定</span><b>你上次指定這位</b></div>' : ''}</div>
      <div class="hint o">師傅的手機號碼不公開，用轉接撥打；完整地址出發當天才給師傅。到門口時，${HM() === 'mine' ? '你' : EN()}的手機會收到 4 碼打卡碼。</div>
      <div class="pad"><button class="btn ghost" data-bkask="換師傅">想換師傅（問門市）</button></div></div>`;
  };
  document.addEventListener('click', e => { const t = e.target.closest('[data-bkask]'); if (t && J.askStore) J.askStore(t.dataset.bkask === '換師傅' ? '其他' : t.dataset.bkask); });

  // ---------- 問門市（共用介面，依入口自動帶入要問的事） ----------
  const TOPICS = ['能不能修', '揪夜安設備', '小家電送修', '到府估價', '換新', '方案變更', '第二聯絡人', '其他'];
  V.askq = () => {
    const q = S.askq || (S.askq = { topic: '其他', desc: '', when: '平日白天' });
    return `${J.hdr('問門市')}<div class="scroll bk" style="padding-top:0"><div class="adv" style="margin-top:12px"><img src="home/staff.jpg" alt=""><span><b>${STAFF[0]}｜你的門市店員</b><small>${STAFF[1]}｜${STAFF[2]}回覆</small></span></div>
      <div class="fm"><div class="lb">要問的事</div><div class="ch">${TOPICS.map(t => `<button data-askt="${t}" aria-pressed="${q.topic === t}">${t}</button>`).join('')}</div>
      <div class="lb">想問什麼</div><textarea class="fld" id="askDesc" rows="3" placeholder="例：浴室門感測器一直顯示電量低">${esc(q.desc)}</textarea>
      <div class="lb">照片<small>選填</small></div><div class="phb"><button data-bk="photo">＋ 照片</button><button data-bk="photo">LINE 請長輩拍</button></div><div class="hint">照片只給門市店員判斷這次問題，30 天後自動刪除</div>
      <div class="lb">方便聯絡的時段</div><div class="ch">${['平日白天', '平日晚上', '週末'].map(t => `<button data-askw="${t}" aria-pressed="${q.when === t}">${t}</button>`).join('')}</div></div></div>
      <div class="bkNx"><button class="btn" data-bk="askSend">送給店員</button></div>`;
  };
  J.askStore = topic => { S.askq = { topic: TOPICS.includes(topic) ? topic : '其他', desc: '', when: '平日白天' }; go('askq'); };

  // ---------- 我的服務：把問門市與 5 步的單子放進對的分頁 ----------
  const wrapSvc = () => {
    const P = A(); if (!P || P.services.bk5) return; const s0 = P.services;
    P.services = function () {
      const O = ORD(); O.forEach(o => { if (o.kind === 'ask' && !o.title) o.title = o.q || '問門市'; }); const L = s0().filter(x => !/^Q/.test(x.id));
      L.forEach(x => { const o = O.find(y => y.id === x.id); if (o && o.home) x.home = o.home; if (!o || !o.ty) return; x.ty = o.ty; if (o.demo) return; // 12/08 S40 售後示範單用自己的卡片內容（appl.js demoSvc）
        if (o.ty === 'care') { x.k = '保養清洗｜' + HNo(o); x.fk = '費用'; x.fv = esc(o.fee || '照價目表') + `<small style="display:block;color:#888;font-weight:400">${x.done ? '已完工' : '門市確認到府時段中'}</small>`; }
        if (o.ty === 'ins') { x.k = '修繕安裝｜' + HNo(o); x.fk = o.survey ? '場勘' : '費用'; x.fv = o.survey ? `<b>${esc(o.date || '')}</b><small style="display:block;color:#888;font-weight:400">${STAFF[0]}帶師傅到府，免費（示範）</small>` : esc(o.fee || '照價目表'); }
        if (o.ty === 'fix' && !x.fv && x.st[0] !== '等你確認') { x.fv = o.m ? `<b>1～2 個工作天內師傅來電約時間</b>` : `<b>${o.ask ? '可以修' : '可以修'}</b>，${o.ask ? '門市店員已確認' : '全國電子購買'}<small style="display:block;color:#888;font-weight:400">${esc(x.nx)}</small>`; }
      });
      O.filter(o => o.kind === 'ask').slice().reverse().forEach(o => {
        const r = o.reply, ok = r === 'ok' || r === 'ws';
        L.push({ id: o.id, done: false, ty: o.ty || 'fix', home: o.home || 'parents', k: '問門市｜' + HNo(o), t: o.q, in: o.created + ' 送出', bar: '', st: [r ? '店員已回覆' : '等店員確認', ''], nx: '', lk: null, fk: o.topic === '能不能修' ? '能不能修' : '問門市',
          fv: !r ? `<b>等店員確認</b><small style="display:block;color:#888;font-weight:400">${STAFF[0]}｜${STAFF[2]}</small>` : ok ? `<b>可以修</b><small style="display:block;color:#888;font-weight:400">${o.snap && o.snap.m ? '店員已確認，資料已帶好' : r === 'ok' ? '師傅會到府處理，資料已帶好' : '師傅會到府處理'}</small>` : `<b>不建議修</b><small style="display:block;color:#888;font-weight:400">店員建議換新，可以先比較</small>`,
          btn: !r ? '' : ok && o.snap ? `<button data-bkres="${o.id}">繼續預約</button>` : r === 'no' ? `<button data-go="cmpfix">比較修與換新</button>` : '' });
      });
      return L;
    }; P.services.bk5 = 1;
  };
  wrapSvc(); window.addEventListener('load', wrapSvc);

  // ---------- 揪居家主頁：師傅出發中才出現的卡片 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (v !== 'm2' || S.home !== 'parents' || !window.JJJS4 || !A()) return;
    const on = A().services().find(x => !x.done && x.id !== 'b' && !/^[qQ]/.test(x.id) && window.JJJS4.pos(x.id) === 2); if (!on) return;
    const at = view.querySelector('.scroll'); if (!at || at.querySelector('.svHero2')) return;
    const html = `<div class="hcard jhero svHero2" data-techgo="${on.id}"><div class="jbd"><div style="display:flex;justify-content:space-between;align-items:center"><span class="muted" style="font-size:.85em">師傅出發中</span><button class="tag" data-go="techas">師傅資料</button></div><h2 style="margin:2px 0 4px">吳師傅約 7 分鐘到</h2><div class="muted" style="font-size:.88em">${esc(on.t)}</div><div class="jbts" style="margin-top:10px"><button class="btn" data-s4open="${on.id}">看師傅位置</button><button class="btn ghost" data-bk="call">撥打（轉接）</button></div></div></div>`;
    const top = at.querySelector('.hcard,.today-sum'); if (top) top.insertAdjacentHTML('beforebegin', html); else at.insertAdjacentHTML('afterbegin', html);
  });

  // ---------- 動作 ----------
  function submit() {
    const b = B(), now = new Date(), seq = ORD().filter(o => o.created === ymd(now)).length + 1;
    const pre = { fix: 'F', care: 'C', ins: 'S' }[b.t];
    const o = { home: HM(), id: pre + now.getTime(), no: `${pre}-${ymd(now).replace(/\//g, '')}-${pad(seq)}`, kind: b.t === 'fix' ? 'fix' : b.t === 'care' ? 'ac' : 'svc', ty: b.t, title: label(b) + '｜' + b.sym.join('、'), st: b.t === 'fix' ? 1 : 0, p: b.t === 'fix' ? 1 : 0, created: ymd(now), date: b.slot, desc: b.desc, survey: !!survey(b), ask: b.ask || null, store: '建工二門市',
      fee: b.t === 'care' ? (CARE_FEE[b.sym[0]] || CARE_FEE.冷氣清洗)[1] : b.t === 'ins' && !survey(b) ? insFee(b).split('，').pop().replace(/（.*$/, '') : '', m: !!b.m, consent: { at: now.toISOString(), terms: '2026/11/30', elder: true }, pref: b.tech || 'any', from: b.from || null, warranty: b.oth && b.oth.sn ? '原廠保固到 2027-08，保固內' : undefined };
    if (b.askId) delOrd(b.askId);
    saveOrd(o); S.bkDone = o.id; S.bk = null; S.msT2 = o.ty;
    S.stack = S.stack.filter(v => v !== 'bk').concat('bkdone'); render();
  }
  // 原本的入口（線上報修、我的服務的預約鈕、家電檔案、家電詳情）都導到 5 步
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-rb="fix"],[data-rb="ac"],[data-rb="svc"],[data-rbfix],[data-s4mt],[data-bkgo]'); if (!t) return;
    if (t.closest('.rbChips') || t.closest('.rbPop')) return;
    const d = t.dataset; e.stopImmediatePropagation(); e.preventDefault();
    if (d.bkgo) newBk(d.bkgo === 'care' ? 'care' : 'fix', d.bkgo === 'care' ? {} : { m: true });
    else if (d.rbfix) newBk('fix', { m: true, dev: +d.rbfix, step: 1, from: 'dev' });
    else if (d.s4mt) { const dv = DEVS('care').find(x => x.name === d.s4mt || nm(x) === d.s4mt); newBk('care', dv ? Object.assign({ dev: dv.id, step: 1, sym: [/冷氣/.test(d.s4mt) ? '冷氣清洗' : dv.source === '到府安裝' ? '揪夜安設備健檢' : '家電健檢'], from: 'dev' }, d.s4slot ? { step: 4, slot: d.s4slot, from: 's87' } : {}) : {}); } // S92：揪揪提醒「預約」帶好家電、項目、時段，直接到確認送出
    else if (d.rb === 'ac') newBk('care');
    else newBk('fix', { m: true });
    go('bk');
  }, true);
  document.addEventListener('input', e => { const t = e.target.closest && e.target.closest('[data-bkq]'); if (!t || !S.bk) return; S.bk.q = t.value; const pos = t.selectionStart; render(); const n = document.querySelector('[data-bkq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-bkf]'); if (!t || !S.bk) return; const [k, v] = t.dataset.bkf.split('|'), f = S.bk.f || (S.bk.f = { rooms: [], kind: [], war: 'any' });
    if (k === 'rooms' || k === 'kind') { const i = f[k].indexOf(v); i >= 0 ? f[k].splice(i, 1) : f[k].push(v); if (v === '全部') f[k] = []; } else if (k === 'war') f.war = v; else if (k === 'sort') S.bk.sort = v;
    keep();
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-bk],[data-bkdev],[data-bkspace],[data-bkview],[data-bkroom],[data-bkadv],[data-bkitem],[data-bkoth],[data-bksym],[data-bkslot],[data-bktech],[data-bkck],[data-bkreply],[data-bkres],[data-askt],[data-askw]'); if (!t) return;
    const d = t.dataset, b = S.bk;
    const ta = document.getElementById('bkDesc'); if (ta && b) b.desc = ta.value; const sn = document.getElementById('bkSn'); if (sn && b && b.oth) b.oth.snv = sn.value;
    if (d.bkdev) { b.dev = +d.bkdev; b.oth = null; b.sp = null; return keep(); }
    if (d.bkspace) { b.sp = d.bkspace; b.dev = null; b.oth = null; return keep(); }
    if (d.bkview) { b.view = d.bkview; return keep(); }
    if (d.bkroom) { b.view = 'room'; b.room = d.bkroom; keep(); const h = document.querySelector('#view [data-rmh="' + d.bkroom + '"]'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'start' }); return; }
    if (d.bkitem) { b.item = d.bkitem; return keep(); }
    if (d.bkoth) { const [k, v] = d.bkoth.split('|'); b.oth[k] = b.oth[k] === v && k === 'photo' ? '' : v; if (k === 'photo' && /LINE/.test(v) && b.oth.photo) toast('已用 LINE 傳連結給' + EN() + '，拍完會自動帶進來'); return keep(); }
    if (d.bksym) { const i = b.sym.indexOf(d.bksym); if (b.t === 'care') b.sym = [d.bksym]; else i >= 0 ? b.sym.splice(i, 1) : b.sym.push(d.bksym); return keep(); }
    if (d.bkslot) { b.slot = d.bkslot; return keep(); }
    if (d.bktech) { b.tech = d.bktech; return keep(); }
    if (d.bkck) { if (d.bkck === 'ack') b.oth.ack = !b.oth.ack; else b.ck[d.bkck] = !b.ck[d.bkck]; return keep(); }
    if (d.askt) { S.askq.topic = d.askt; return keep(); }
    if (d.askw) { S.askq.when = d.askw; return keep(); }
    if (d.bkreply) { const [id, r] = d.bkreply.split('|'); const o = ORD().find(x => x.id === id); if (!o) return; o.reply = r; saveOrd(o); toast(STAFF[0] + '回覆了：LINE 和 App 已通知你'); S.msT2 = o.ty || 'fix'; S.stack = S.stack.filter(v => v !== 'bkwait'); if (S.stack[S.stack.length - 1] !== 'mysvc') S.stack.push('mysvc'); return render(); }
    if (d.bkres) { const o = ORD().find(x => x.id === d.bkres); if (!o || !o.snap) return; S.bk = Object.assign({}, o.snap, { step: 3, ask: '可以修', askId: o.id }); if (o.reply === 'ws') S.bk.oth = Object.assign({}, S.bk.oth); return go('bk'); }
    const a = d.bk; if (!a) return;
    if (a === 'pick') { if (J.askStore) return J.askStore('其他'); }
    if (a === 'sort') { const i = SORTS.findIndex(x => x[0] === (b.sort || 'due')); b.sort = SORTS[(i + 1) % SORTS.length][0]; return keep(); }
    if (a === 'more') { b.more = !b.more; return keep(); }
    if (a === 'adv') { b.adv = true; b.f = b.f || { rooms: [], kind: [], war: 'any' }; return render(); }
    if (a === 'advBack' || a === 'advGo') { b.adv = false; if (a === 'advGo') { b.view = 'res'; } return render(); }
    if (a === 'advClr') { b.f = { rooms: [], kind: [], war: 'any' }; b.q = ''; return render(); }
    if (a === 'oth') { b.othOpen = true; b.dev = null; b.sp = null; return render(); }
    if (a === 'othBack') { b.othOpen = false; b.oth = null; return render(); }
    if (a === 'next') { if (t.getAttribute('aria-disabled') === 'true') return toast(b.step === 0 ? '請先選一項' : b.step === 3 ? '請選時間' : '請先選一項'); if (b.m && b.step === 1) resolve(b); b.step = Math.min(4, b.step + 1); return render(); }
    if (a === 'edit0') { b.step = 0; return render(); }
    if (a === 'edit3') { b.step = 3; return render(); }
    if (a === 'ask') { const now = new Date(); const o = { id: 'Q' + now.getTime(), kind: 'ask', ty: 'fix', topic: '能不能修', q: `${label(b)}能不能修`, title: `${label(b)}能不能修`, created: ymd(now).slice(5), snap: JSON.parse(JSON.stringify(b)), reply: null }; saveOrd(o); S.bkAsk = o.id; S.bk = null; S.stack = S.stack.filter(v => v !== 'bk').concat('bkwait'); render(); return toast('已送給' + STAFF[0] + '，' + STAFF[2] + '回覆'); }
    if (a === 'askSend') { const q = S.askq, ta2 = document.getElementById('askDesc'); q.desc = ta2 ? ta2.value.trim() : q.desc; const now = new Date(); const ty = /揪夜安|方案|第二/.test(q.topic) ? 'care' : /估價/.test(q.topic) ? 'ins' : 'fix';
      const o = { id: 'Q' + now.getTime(), kind: 'ask', ty, topic: q.topic, q: q.topic + (q.desc ? '：' + q.desc.slice(0, 18) : ''), title: q.topic, created: ymd(now).slice(5), reply: null }; saveOrd(o); S.bkAsk = o.id; S.askq = null; S.stack = S.stack.filter(v => v !== 'askq').concat('bkwait'); render(); return toast('已送給' + STAFF[0]); }
    if (a === 'submit') { if (t.getAttribute('aria-disabled') === 'true') return toast('還有項目要勾選'); return submit(); }
    if (a === 'toSvc') { const o = ORD().find(x => x.id === (S.bkDone || S.bkAsk)); S.msT2 = (o && o.ty) || S.msT2 || 'fix'; S.msS = 'all'; S.stack = ['home', 'mysvc']; return render(); }
    if (a === 'toHome') { S.stack = ['home', 'm2']; return render(); } // 12/05：回到目前這個家，不再固定切回長輩家
    if (a === 'photo') return toast('示範：正式版開啟相機，或用 LINE 傳連結請' + EN() + '拍');
    if (a === 'call') return toast('示範：用轉接號碼撥給師傅，不顯示雙方手機號碼');
  });
})();
