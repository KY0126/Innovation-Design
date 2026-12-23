// 揪居家｜S70 揪揪居家評估（2026/12/15 使用者「照這樣改」定稿 S70 v4、S72 收斂示意）
// 流程：開始、說說看（取代五題問卷）、拍照、AR 量測、確認、看結果（S125 改 3 步：看裝好的樣子、前後影片、決定）、預約門市（沿用 b4、b5）。
// 收斂（C14）：AR 量測沿用 ar.js（量到的數字寫回 S.meas）；燈號由後端規則算（R3、R4），AI 只提出問題、按「對」才算數；
// 商品用線上購物同一份（JJJSHOP.BY），這裡不顯示價格，價格到「決定」才出現；看裝好的樣子沿用擺擺看的拖軸；預約沿用 b4、b5。
// 舊的五題問卷（b2）與舊結果頁（b3）程式保留；開始評估改走這裡。
// 12/15 S73：說說看加「住什麼房子、幾樓」；確認頁的「揪揪判斷」改用公版庫推薦（tpl.js 的 JJJTPL.fromS70），「不像，換一個」打開自己挑。照片只在手機上處理（物件網址），不上傳。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, render, go } = J;
  const SH = () => window.JJJSHOP || { BY: {}, NIGHT: { items: [], pins: [] }, quote: () => ({ sub: 0, total: 0, combo: { off: 0 } }) };
  const $n = n => '$' + Number(n || 0).toLocaleString();
  const VIEWS = ['s70a', 's70b', 's70c', 's70d', 's70e', 's70f', 's70g', 's70h', 's70i'];
  VIEWS.concat('b1').forEach(v => { if (!J.NO_NAV.includes(v)) J.NO_NAV.push(v); });

  // ---------- 資料 ----------
  const IMGP = 'home/s70/70_林媽媽家_';
  const POS = { a: '床邊', b: '臥室到門口', c: '走廊', d: '浴室門口' };
  const pic = (k, after) => IMGP + POS[k] + '_' + (after ? '改善後' : '改善前') + '_v1.jpg';
  const SHOTS = [['a', '床邊', '站在門口，拍到床和地板'], ['c', '走廊', '從房門口往浴室拍'], ['d', '浴室門口', '蹲低一點，拍到門檻']];
  const TAGS = [['住什麼房子、幾樓', '媽媽住老公寓 4 樓，沒電梯', /公寓|大樓|透天|社宅|套房|電梯|[0-9一二三四五]\s*樓/], ['誰住、住多久', '媽媽一個人住，住了', /住/], ['晚上的作息', '晚上會起來', /晚上|半夜|夜|起床|廁所/], ['走路需不需要扶', '走路', /扶|拐杖|走路|步行|腳/], ['習慣接電話或 LINE', '她習慣', /LINE|電話|手機/i], ['最擔心什麼', '我最擔心', /擔心|怕|擔憂/]];
  const STEPS = ['說說看', '拍照', 'AR 量測', '確認', '看結果'];
  const SUBS = ['看裝好的樣子', '前後影片', '決定'];
  const LT = { r: ['需處理', 'r'], y: ['建議處理', 'y'], g: ['良好', 'g'] };
  const STAT = () => (window.JJJS54 && window.JJJS54.STAT) || { r: '需處理', y: '建議處理', g: '良好' };
  const demoM = { corridor_cm: 92, threshold_cm: 3, bed_bath_m: 4.2, outlets: '2' };
  // 影片與前後照片：每個位置的前後照、放大中心（1280×960 空間）、紅框（1152×864 圖上座標）與對應的選項
  const VID = [
    ['a', [560, 560], [[380, 465, 505, 620, '起身扶手', 'rail'], [262, 588, 328, 642, '床邊呼叫鈴', 'btn'], [330, 640, 700, 830, '電線、地墊收走', 'B']]],
    ['b', [860, 420], [[318, 462, 402, 625, '起身扶手', 'rail'], [530, 390, 650, 625, '紙箱、矮凳收走', 'A'], [230, 600, 520, 860, '地墊移走', 'B']]],
    ['c', [585, 420], [[372, 692, 420, 766, '感應夜燈', 'light'], [489, 494, 526, 541, '感應夜燈', 'light'], [575, 500, 770, 810, '雜物、拖鞋收走', 'A']]],
    ['d', [580, 560], [[208, 444, 278, 536, '感應夜燈', 'light'], [305, 555, 815, 800, '止滑地墊', 'mat']]]];
  const PRODS = [['light', '床邊、走道、浴室門口各 1 顆'], ['mat', '浴室門口地面濕'], ['btn', '躺著就按得到'], ['rail', '床邊起身用，師傅先看床架']];
  const SELF = { A: '洗衣籃、紙箱、拖鞋收走', B: '電線沿牆收好、地墊移走' };
  const ST = () => S.s70 || (S.s70 = { on: true, text: '', photos: {}, consent: false, ans: {}, filter: 'all', mtab: 'map', gopen: false, sel: null, qty: { light: 3 }, via: 'staff', ptab: 'photo', pp: 'c', spec: null });
  const hn = () => (J.homeName ? J.homeName() : '林媽媽家');
  const elder = () => hn().replace(/家$/, '');

  // ---------- 小零件 ----------
  const head = t => J.hdr(t || '揪揪居家評估', { aplus: true });
  const circ = (cls, n, txt) => `<span class="s70c ${cls}">${n}${txt ? `<span class="s70sr">${txt}</span>` : ''}</span>`;
  const steps = cur => `<ol class="s70stp" aria-label="流程步驟">${STEPS.map((l, i) => `<li ${i === cur ? 'aria-current="step"' : ''} class="${i < cur ? 'd' : i === cur ? 'a' : 'w'}">${i ? '<i class="ln"></i>' : ''}${circ(i < cur ? 'd' : i === cur ? 'a' : 'w', i + 1, i < cur ? '，已完成' : i === cur ? '，目前這一步' : '')}<span class="l">${l}</span></li>`).join('')}</ol>`;
  const subs = cur => `<ol class="s70sub" aria-label="看結果的步驟">${SUBS.map((l, i) => `<li ${i === cur ? 'aria-current="step"' : ''} class="${i < cur ? 'd' : i === cur ? 'a' : 'w'}"><span class="s70c s ${i < cur ? 'd' : i === cur ? 'a' : 'w'}">${i + 1}</span>${l}</li>`).join('')}</ol>`;
  const bar = (inner, extra) => `<div class="s70bar ${extra || ''}">${inner}</div>`;
  const pins = k => (SH().NIGHT.pins || []).map(x => x[0]);
  const SKU = k => k === 'btn' ? 'callbell' : k; // 床邊呼叫鈴在線上購物的 sku 是 callbell
  const prod = sku => SH().BY[SKU(sku)] || { n: sku, img: '' };
  const pname = sku => String(prod(sku).n).replace('（含師傅安裝）', '').replace('IRIS LED 造型感應燈（電池式）', 'IRIS LED 感應夜燈').replace('（背膠免鑽孔）', '');
  const renderKeep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };

  // ---------- 燈號與問題（燈號由後端規則算：R3、R4；這裡只讀） ----------
  const meas = () => { const m = S.meas && Object.keys(S.meas).length ? S.meas : ((S.hh && S.hh.assessment && S.hh.assessment.measures) || {}); return m; };
  const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
  const LS = () => (S.hh && S.hh.assessment && S.hh.assessment.lights) || [];
  const finds = () => {
    const m = meas(), cw = num(m.corridor_cm), th = num(m.threshold_cm), bb = num(m.bed_bath_m), need = bb ? Math.max(1, Math.ceil(bb / 1.5)) : 3;
    const F = [
      { id: 'f1', src: '照片', sp: '走道', t: '洗衣籃、紙箱占了 <b>一半走道</b>', sub: cw ? `AR：走道寬 ${cw} cm，剩約 ${Math.round(cw / 2 / 5) * 5} cm` : '' },
      { id: 'f2', src: '照片', sp: '走道', cap: 1, t: '拖鞋放在走道上，容易 <b>絆倒</b>', sub: '' },
      { id: 'f3', src: '照片', sp: '走道', cap: 1, t: '牆邊沒有夜燈，只有 <b>一盞頂燈</b>', sub: bb ? `AR：床到浴室 ${bb} m，建議 ${need} 顆` : '' },
      { id: 'f4', src: 'AR', sp: '浴室', t: th != null ? `浴室門檻高 <b>${th} cm</b>，跨步容易絆到` : '浴室門檻高度還沒量，<b>請回 AR 量測</b>', sub: '' }];
    F.forEach((f, i) => { f.n = i + 1; });
    const G = [['客廳', '客廳地面平整'], ['客廳', '家用電話放在順手的地方'], ['客廳', '客廳沒有電線橫過走道'], ['廚房', '廚房地面乾爽'], ['廚房', '爐具附近沒有易燃物'], ['廚房', '常用物品放在順手的高度'], ['門口', '大門口有座椅可以換鞋'], ['門口', '門口鞋櫃沒有擋路'], ['門口', '門口有照明']];
    G.forEach(([sp, t], i) => F.push({ id: 'g' + (i + 1), src: '照片', sp, t, sub: '', good: 1 }));
    return F;
  };
  const lightOf = f => { const r = LS().find(x => x[0] === f.sp); let c = r ? r[1] : 'g'; if (c === 'n') c = 'y'; if (f.cap && c === 'r') c = 'y'; return c; };
  const nAns = () => finds().filter(f => ST().ans[f.id]).length;
  // 說說看的文字與確認結果，換成後端規則要的五個答案（AI 只提出，規則算燈號）
  const answers = () => {
    const t = ST().text || '', a = ST().ans;
    return {
      live: /同住/.test(t) ? '和家人同住' : /(兩年|2 ?年|一年|多年|超過一年|很久)/.test(t) ? '一個人住超過一年' : '剛開始一個人住',
      night: /(不會|沒有)起(來|床)/.test(t) ? '不會' : /(兩三次|兩次|三次|2|3|好幾次|多次)/.test(t) || !t ? '一晚兩次以上' : /一次/.test(t) ? '一晚一次' : '不清楚',
      light: a.f3 === 'n' ? '夠亮' : '偏暗',
      phone: /(不太會用 ?LINE|打電話|只接電話|只會接)/i.test(t) || !t ? '只會接電話' : /(幾乎不用|不用手機)/.test(t) ? '幾乎不用' : '會用 LINE',
      worry: /(火|瓦斯|用電)/.test(t) ? '忘記關火或用電安全' : /(詐騙)/.test(t) ? '接到詐騙電話' : /(不舒服|生病|昏倒|暈)/.test(t) ? '身體不舒服沒人發現' : '夜間跌倒沒人知道'
    };
  };
  let asmT = null, asmBusy = null;
  async function assess() {
    const R = (S.cfg && S.cfg.measure_range) || null, m = {};
    for (const k in (S.meas || {})) { const v = S.meas[k]; if (v === '' || v == null) continue; const n = Number(v); if (!isFinite(n) || (R && R[k] && (n < R[k][0] || n > R[k][1]))) continue; m[k] = v; }
    const d = await J.api('/assessments', { method: 'POST', body: { answers: answers(), measures: m, filled_by: 'child', duration_s: S.d0 ? Math.round((Date.now() - S.d0) / 1000) : 240 } });
    if (J.DIMS && S.hh && S.hh.household) await J.DIMS.saveMeas(S.hh.household.id, m, S.measSrc); // S111：評估送出時把量測存進這個家的尺寸
    J.applyHome(d); if (J.clearDraft) J.clearDraft();
  }
  // 導覽與直接開啟某一頁時，補齊示範資料（不覆蓋使用者已填的）
  async function ensure(upto) {
    const s = ST();
    if (!S.meas || !Object.keys(S.meas).length) S.meas = { ...demoM };
    if (!s.text) s.text = '媽媽一個人住快兩年，晚上會起來上廁所兩三次。她不太會用 LINE，都是打電話。我最怕她半夜跌倒沒人知道。';
    SHOTS.forEach(([k]) => { if (!s.photos[k]) s.photos[k] = { url: pic(k, 0), demo: 1 }; });
    s.consent = true;
    if (!(S.hh && S.hh.assessment)) await assess();
    if (upto === 'f') finds().forEach(f => { if (!s.ans[f.id]) s.ans[f.id] = 'y'; });
  }
  const defSel = () => { const a = ST().ans, s = { A: a.f1 !== 'n' || a.f2 !== 'n', B: true, light: a.f3 !== 'n', mat: a.f4 !== 'n', btn: false, rail: true }; ST().sel = s; return s; };
  const SEL = () => ST().sel || defSel();
  const qtyOf = sku => { const q = ST().qty; if (q[sku]) return q[sku]; if (sku === 'light') { const bb = num(meas().bed_bath_m); return bb ? Math.max(1, Math.ceil(bb / 1.5)) : 3; } return 1; };
  const chosen = () => { const s = SEL(); return PRODS.map(x => x[0]).filter(k => s[k]).map(k => ({ sku: SKU(k), qty: qtyOf(k) })); };
  const nSel = () => { const s = SEL(); return ['A', 'B'].filter(k => s[k]).length + chosen().length; };

  // ---------- 畫面 0、1：開始 ----------
  const startHTML = () => `${head()}<div class="scroll s70sc">
    <div class="s70card" style="text-align:center;padding:22px 16px"><img class="s70hero" src="home/jiujiu_ai.png" alt="全國電子 AI 顧問揪揪"><h2 class="s70h2">幫爸媽家做安全評估</h2><div class="s70lab" style="font-size:14px">不用填問卷，跟揪揪聊、拍照、量一量就好</div></div>
    <div class="s70card"><div class="s70lab">接下來會做這 3 件事</div>
      ${[['說說看', '打字或用說的，聊聊爸媽的狀況'], ['拍照＋AR 量測', '揪揪看問題，AR 量尺寸'], ['看改善前後', '照片、影片、要裝哪些']].map(([a, b], i) => `<div class="s70r3"><span class="s70c s d">${i + 1}</span><span><b>${a}</b>：${b}</span></div>`).join('')}</div>
    <div class="s70card s70note">照片<b>只在這支手機上分析，不上傳、不存檔</b>；長輩家不裝鏡頭、不錄影。</div>
    <div class="s70card" style="text-align:center;padding:10px"><button class="s70lk" data-a="loginSelf">我是長輩本人（自動大字模式）</button></div></div>
    ${bar('<button class="btn" data-a="loginChild">開始評估</button>')}`;
  const b1 = V.b1;
  V.b1 = () => (S.s70legacy && b1) ? b1() : startHTML();
  V.s70a = startHTML;

  // ---------- 畫面 2：說說看 ----------
  const covered = () => { const t = ST().text || ''; return TAGS.filter(x => x[2].test(t)).length; };
  V.s70b = () => { const s = ST(); return `${head()}${steps(0)}<div class="scroll s70sc">
    <div class="s70card"><div class="s70jj"><img src="home/jiujiu_ai.png" alt="揪揪"><div class="s70say">${S.self ? '跟我聊聊您家的狀況。不想寫可以直接按下一步。' : '跟我聊聊爸媽家的狀況。可以聊這些，不用全部寫：'}</div></div>
      <div class="s70chips s70chiprow" ${S.self ? 'hidden style="display:none"' : ''} role="group" aria-label="可以聊的事（點一下會幫你起個頭）">${TAGS.map(([n, , re], i) => `<button type="button" class="s70chip" data-s70="tag|${i}" aria-pressed="${re.test(s.text || '')}">${n}</button>`).join('')}</div></div>
    ${S.self ? '<div class="s70card" data-s70self><b>不想自己做？</b><div style="margin:4px 0 10px">打給高雄民族店，店員陪您做完。</div><a class="btn ghost" href="tel:073477997" style="display:block;text-align:center;text-decoration:none;margin:0">打電話 07-347-7997</a></div>' : ''}<div class="s70card"><label class="s70lab" for="s70txt">你的描述</label>
      <div class="s70ta"><textarea id="s70txt" rows="6" placeholder="${S.self ? '例如：我一個人住老公寓 4 樓，沒電梯，晚上會起來上廁所……' : '例如：媽媽一個人住老公寓 4 樓，沒電梯，晚上會起來上廁所……'}">${esc(s.text || '')}</textarea>${window.JJJVOICE && window.JJJVOICE.canListen() ? window.JJJVOICE.micHTML('id="s70mic" data-s70="mic"') : ''}</div>
      <div class="s70mi"><span id="s70heard" aria-live="polite">揪揪已聽懂 ${covered()} 件事</span><span>按麥克風，用說的也可以；沒寫的，揪揪會從照片和 AR 判斷</span></div></div></div>
    ${bar('<button class="btn" data-s70="to|s70c">下一步：拍照</button>')}`; };

  // ---------- 畫面 3：拍照 ----------
  const pEff = k => ST().photos[k];
  V.s70c = () => { const s = ST(), got = SHOTS.filter(([k]) => pEff(k)).length; return `${head()}${steps(1)}<div class="scroll s70sc">
    <div class="s70card s70shots"><div class="s70lab">拍這 3 個位置｜已拍 ${got}／3</div>
      ${SHOTS.map(([k, n, sub], i) => { const p = pEff(k); return `<div class="s70shot"><span class="s70c s d">${i + 1}</span>${p ? `<img src="${p.url}" alt="${n}的照片${p.demo ? '（示範照片）' : ''}">` : '<span class="s70ph0">還沒拍</span>'}<span class="t">${n}<small>${sub}</small></span>
        <label class="s70take">${p ? '重拍' : '拍照'}<span class="s70sr">${n}</span><input type="file" accept="image/*" capture="environment" data-s70f="${k}"></label></div>`; }).join('')}
      <div class="s70note2">${got < 3 ? '示範版：沒拍的位置，按下一步時會先用林媽媽家的示範照片。' : '照片會用來看裝好的樣子；只放在這支手機上處理，沒有上傳。'}</div></div>
    <div class="s70card"><label class="s70cons"><input type="checkbox" id="s70cons" data-s70c="consent" ${s.consent ? 'checked' : ''}><span class="bx" aria-hidden="true"></span><span>同意讓揪揪看這 3 張照片；<b>照片只在這支手機上分析，不上傳、不存檔</b>，不會拿去訓練 AI；長輩家不裝鏡頭、不錄影。</span></label></div></div>
    ${bar(`<button class="btn" data-s70="photoNext" ${s.consent ? '' : 'disabled'}>下一步：AR 量測尺寸</button>`)}`; };

  // ---------- 畫面 4：AR 量測（沿用 ar.js；量到的數字寫回 S.meas） ----------
  const MF = [['corridor_cm', '走道寬', 'cm', '1', '例如 92'], ['threshold_cm', '浴室門檻高', 'cm', '0.5', '例如 3'], ['bed_bath_m', '床到浴室距離', '公尺', '0.1', '例如 4.2']];
  V.s70d = () => {
    const m = S.meas || (S.meas = {}), src = S.measSrc || {}, SRC = { xr: 'AR 實測', photo: '照片比例尺｜僅供參考', manual: '手動' };
    const done = MF.filter(([k]) => m[k] !== '' && m[k] != null).length, bg = (pEff('c') || { url: pic('c', 0) }).url, cw = num(m.corridor_cm);
    return `<div class="s70ar"><div class="s70art"><button class="back" data-a="back" aria-label="返回上一頁">‹ 返回</button><h1>AR 量測｜走廊</h1><span></span></div>
      <div class="s70arp"><img src="${bg}" alt="走廊的照片，等一下用 AR 量這裡">${cw ? `<span class="s70artag" style="left:30%;top:56%">走道寬 ${cw} cm</span>` : ''}<span class="s70aim" aria-hidden="true"></span>
        <span class="s70artag g" style="left:48%;top:34%">對準浴室門口，點一下</span></div>
      <p class="s70arh">手機對準地面慢慢移動，看到白點後點兩端就能量；尺寸會帶進報價和夜燈數量。</p></div>
    <div class="scroll s70sc" style="padding-top:8px">
      <div class="s70card"><div class="s70lab">要量 3 個尺寸｜已量 ${done}／3</div>
        ${MF.map(([k, l, u, st, ph], i) => `<div class="s70mrow"><span class="s70c s ${m[k] !== '' && m[k] != null ? 'd' : 'a'}">${i + 1}</span><label for="m_${k}">${l}${src[k] ? ` <span class="s70src">${SRC[src[k]]}</span>` : ''}</label>
          <span class="unit"><input class="fld" id="m_${k}" data-meas="${k}" type="number" inputmode="decimal" step="${st}" min="0" value="${esc(m[k] ?? '')}" placeholder="${ph}"><i>${u}</i></span><button type="button" class="s70bt" data-s70="arm|${k}" aria-label="用 AR 或照片量${l}">AR 量</button></div>`).join('')}
        <div class="s70mrow" style="padding-top:8px"><span class="s70c s w" style="visibility:hidden"></span><span style="flex:1">沿路可用的插座</span><span>${[['0', '沒有'], ['1', '1 個'], ['2', '2 個以上']].map(([v, l]) => `<button type="button" class="chip s70ol" data-outlet="${v}" aria-pressed="${String(m.outlets ?? '') === v}">${l}</button>`).join('')}</span></div></div>
      <div class="s70card s70mid"><span>手機不支援 AR？直接在上面輸入數字就好；改過的數字標成手動。</span><button type="button" class="s70lk" data-s70="demoM">帶入示範值</button></div>
      <div class="s70card s70note">AR 量測只存數字；照片不上傳、不存檔；長輩家不裝鏡頭、不錄影。</div></div>
    ${bar('<button class="btn" data-s70="arNext">下一步：確認揪揪看到的</button>')}`;
  };

  // ---------- 畫面 5：確認（照片、居家地圖、AR 尺寸；燈號由規則判斷） ----------
  const PINPOS = { f1: [192, 107], f2: [161, 110], f3: [138, 102], f4: [175, 79] };
  const GREEN = [[228, 60, '門口'], [100, 180, '廚房'], [220, 190, '客廳']];
  const pct = (x, y) => `left:${(x / 342 * 100).toFixed(2)}%;top:${(y / 260 * 100).toFixed(2)}%`;
  const ltag = c => `<span class="s70lt ${c}">${STAT()[c] || LT[c][0]}</span>`;
  const col = { r: 's70mp r', y: 's70mp y', g: 's70mp g' };
  V.s70e = () => {
    const s = ST(), F = finds(), main = F.filter(f => !f.good), good = F.filter(f => f.good), cnt = { r: 0, y: 0, g: 0 }; F.forEach(f => { cnt[lightOf(f)]++; });
    const n = nAns(), flt = s.filter, show = flt === 'all' ? main : F.filter(f => lightOf(f) === flt);
    const row = f => { const c = lightOf(f), a = s.ans[f.id]; return `<div class="s70fr" data-f="${f.id}"><div class="t1"><span class="${col[c]} inl">${f.n || '·'}</span><span class="s70src">${f.src}</span>${f.t}</div>
      <div class="t2"><small>${ltag(c)}${f.sub ? ' ' + esc(f.sub) : ''}</small><span class="yn" role="group" aria-label="揪揪看得對不對"><button type="button" class="${a === 'y' ? 'y' : ''}" aria-pressed="${a === 'y'}" data-s70="ans|${f.id}|y">對</button><button type="button" class="${a === 'n' ? 'x' : ''}" aria-pressed="${a === 'n'}" data-s70="ans|${f.id}|n">不對</button></span></div></div>`; };
    const ph = SHOTS.map(([k, nm]) => `<figure class="s70th"><img src="${(pEff(k) || { url: pic(k, 0) }).url}" alt="${nm}"><figcaption>${nm}</figcaption></figure>`).join('');
    const TP = window.JJJTPL, tid = (TP && TP.chosen && TP.chosen()) || 'A', TT = TP && TP.get ? TP.get(tid) : null, isA = tid === 'A';
    const map = `<div class="s70pm"><img src="home/tpl/${tid}_2d.png" alt="${esc(hn())}的平面圖${isA ? '，標出揪揪看到的 4 個位置' : ''}">
      ${isA ? `<svg viewBox="0 0 342 260" aria-hidden="true"><polyline points="138,74 145,97 160,117 183,98" fill="none" stroke="#d0003b" stroke-width="3" stroke-dasharray="6 5"/></svg>
      ${main.map(f => `<span class="${col[lightOf(f)]}" style="${pct(PINPOS[f.id][0], PINPOS[f.id][1])}">${f.n}</span>`).join('')}
      ${GREEN.map(([x, y, sp]) => { const r = LS().find(z => z[0] === sp), c = r ? (r[1] === 'n' ? 'y' : r[1]) : 'g'; return `<span class="${col[c]} dot" style="${pct(x, y)}" title="${sp}：${STAT()[c]}"></span>`; }).join('')}` : ''}
      <span class="s70artag" style="left:57%;top:87%;font-size:12px;padding:2px 7px">床到浴室 ${num(meas().bed_bath_m) || '?'} m｜AR</span></div>
      <div class="s70leg" aria-label="燈號說明"><span><i class="r"></i>需處理</span><span><i class="y"></i>建議處理</span><span><i class="g"></i>良好</span></div>
      ${isA ? '' : `<div class="s70note2">換成「${esc(TT ? TT.name : tid)}」；燈號位置看下方清單，門市店員到府時標到這張圖上</div>`}
      <div class="s70judge"><span>${TP && TP.userSet && TP.userSet() ? '你選的格局' : '揪揪判斷：最像'} <b>${(() => { if (TP && TP.userSet && TP.userSet() && TT) return `${esc(TT.no || tid)}｜${esc(TT.name)}`; const R = TP && TP.fromS70 && TP.fromS70(true); return R ? `${R.P.no}｜${esc(R.P.name)}` : '老公寓・一房一廳'; })()}</b></span><button type="button" class="s70lk" data-tplsw="open">格局不像？換一個 ›</button></div>`;
    return `${head()}${steps(3)}<div class="scroll s70sc s70conf">
      <div class="s70card" style="padding:8px 12px"><div class="s70tabs" role="group" aria-label="照片或居家地圖"><button type="button" data-s70="mtab|ph" aria-pressed="${s.mtab === 'ph'}">照片 3 張</button><button type="button" data-s70="mtab|map" aria-pressed="${s.mtab !== 'ph'}">居家地圖</button></div>
        ${s.mtab === 'ph' ? `<div class="s70ths">${ph}</div>` : map}</div>
      <div class="s70card" style="padding:8px 12px 2px"><div class="s70lsum" role="group" aria-label="用燈號篩選">${[['all', '全部', F.length, ''], ['r', '需處理', cnt.r, 'r'], ['y', '建議', cnt.y, 'y'], ['g', '良好', cnt.g, 'g']].map(([k, l, c, cl]) => `<button type="button" class="${flt === k ? 'on' : ''}" aria-pressed="${flt === k}" data-s70="flt|${k}">${cl ? `<i class="${cl}"></i>` : ''}${l} ${c}</button>`).join('')}</div>
        ${show.length ? show.map(row).join('') : '<div class="s70fr s70lab">這個燈號目前沒有項目</div>'}
        ${flt === 'all' ? `<button type="button" class="s70goodrow" data-s70="gopen" aria-expanded="${!!s.gopen}"><span>良好 ${good.length} 項（客廳地面平整、大門口有座椅…），點這裡確認</span><span aria-hidden="true">${s.gopen ? '︿' : '›'}</span></button>${s.gopen ? good.map(row).join('') : ''}<button type="button" class="s70lk" style="margin:8px 0 4px" data-s70="goodAll">良好 ${good.length} 項都對</button>` : ''}</div>
      <p class="s70foot">燈號依《建築物無障礙設施設計規範》由規則判斷；揪揪只找出問題，你按「對」才算數。</p></div>
    ${bar(`<button class="btn" data-s70="confNext" ${n === F.length ? '' : 'disabled'}>已確認 ${n}／${F.length}${n === F.length ? '，看結果' : '，全部確認後看結果'}</button>${n < F.length ? `<button type="button" class="s70lk" style="display:block;width:100%;text-align:center;margin-top:6px;min-height:40px" data-s70="nextOne">還有 ${F.length - n} 項沒確認，帶我去下一項 ›</button>` : ''}`)}`;
  };

  // ---------- 畫面 6～9：看結果 ----------
  const planPins = () => J.DPINS ? J.DPINS({ night: 1 }, num(meas().threshold_cm) > 0.5 ? 0 : 2) : [];
  const map3d = (id, title) => J.cmpPlan ? J.cmpPlan(id, { L: LS(), pins: planPins(), path: true, title }) : '';
  const pcard = sku => {
    const p = prod(sku), on = !!SEL()[sku], q = qtyOf(sku), why = PRODS.find(x => x[0] === sku)[1];
    const posn = sku === 'light' ? [1, 2, 3] : sku === 'mat' ? [3] : [1], nm = pins();
    return `<div class="s70pc ${on ? 'on' : ''}"><div class="pim"><img src="${p.img}" alt="${esc(pname(sku))}">${on ? '<span class="ck" aria-hidden="true">✓</span>' : ''}</div>
      <div class="pin2">${posn.map(i => `<i>${i}</i>`).join('')}<span>${posn.map(i => nm[i - 1] || '').join('、')}</span></div>
      <b class="pnm">${esc(pname(sku))}${sku === 'light' && q > 1 ? ' ×' + q : ''}</b>${p.fee ? '<span class="ins">含師傅安裝</span>' : ''}<small>${esc(why)}</small>
      <div class="stp" role="group" aria-label="${esc(pname(sku))}數量"><button type="button" data-s70="q|${sku}|-1" aria-label="少一件">−</button><b aria-live="polite">${q}</b><button type="button" data-s70="q|${sku}|1" aria-label="多一件">＋</button></div>
      <div class="pact"><button type="button" data-s70="bb|${sku}">放進我家</button><button type="button" data-s70="spec|${sku}">規格 ›</button></div>
      <button type="button" class="tgl" aria-pressed="${on}" data-s70="sel|${sku}">${on ? '已加入' : '加入'}</button></div>`;
  };
  function specSheet() {
    const sku = ST().spec; if (!sku) return '';
    const p = prod(sku), inf = (J.C9INFO || {})[sku];
    const rows = (inf ? inf.spec.filter(([k]) => k !== '價格') : []).map(([k, v]) => `<div class="s70kv"><span>${k}</span><b>${v}</b></div>`).join('');
    return `<div class="s70md" data-s70="specx" role="dialog" aria-modal="true" aria-label="${esc(pname(sku))}規格"><div class="s70sh" data-s70sheet="1"><b style="font-size:17px">${esc(pname(sku))}</b>
      ${p.on ? `<div class="s70lab" style="margin-top:4px">官網：${esc(p.on)}｜${esc(p.no)}</div>` : ''}${p.ft ? `<p style="font-size:14px;line-height:1.6;margin:8px 0">${esc(p.ft)}</p>` : ''}${rows}
      ${inf ? `<div class="s70kv"><span>安裝位置</span><b>${esc(inf.ar)}</b></div>` : ''}<button type="button" class="btn" style="margin-top:12px" data-s70="specx">關閉</button></div></div>`;
  }
  // 紅框項目：照使用者在畫面 6 選的做（沒選的就不畫）
  const boxesOf = k => { const v = VID.find(x => x[0] === k), s = SEL(); return v[2].filter(b => s[b[5]]); };
  const labels = bx => { const o = []; bx.forEach(b => { if (!o.includes(b[4])) o.push(b[4]); }); return o; };
  const circN = i => String.fromCharCode(0x2460 + i);
  // ---------- 畫面 6：看裝好的樣子（S125，12/22 使用者確認：合併「要裝哪些」與「前後照片」） ----------
  // 上排：你拍的 3 張；大圖：左右拖曳看改善前後＋黃框（示範戶照片有座標才畫框，換成自己拍的照片就改用文字寫位置）；商品列；揪揪討論區。
  const POSTXT = { light: '牆邊離地 30 公分', mat: '浴室門外地面', rail: '床頭旁牆面，離地約 75 公分', btn: '床頭伸手按得到', A: '走道清空', B: '電線沿牆收好、地墊移走' };
  const ITEMS = () => [...PRODS.map(x => x[0]), 'A', 'B'];
  const iname = k => SELF[k] ? SELF[k] : pname(k);
  // 自己拍的照片沒有座標：照「位置類型」放預設建議位置（1152×864 座標，示意），自己就能做的只寫文字
  const DEFBOX = { light: [430, 650, 495, 735], mat: [480, 690, 840, 840], rail: [380, 330, 450, 560], btn: [600, 500, 670, 565] };
  const boxesFor = k => { if (shotOf(k).demo) return boxesOf(k); const seen = {}; return boxesOf(k).filter(b => DEFBOX[b[5]] && !seen[b[5]] && (seen[b[5]] = 1)).map(b => [...DEFBOX[b[5]], b[4], b[5]]); };
  const afterOf = k => shotOf(k).demo ? pic(k, 1) : shotOf(k).url;
  const shotOf = k => { const p = ST().photos[k]; return p && p.url ? p : { url: pic(k, 0), demo: 1 }; };
  const jjSay = (k, bx) => {
    const L = labels(bx); if (!L.length) return `${POS[k]}目前沒有選要改的項目；下面點商品就會加入。`;
    const n = bx.filter(b => b[5] === 'light').length;
    return `${POS[k]}建議：${L.map((t, i) => circN(i) + ' ' + t).join('、')}。${n ? `感應夜燈 ${n} 顆裝在${POSTXT.light}，半夜走過自動亮。` : ''}${shotOf(k).demo ? '黃框是建議位置。' : '黃框是依位置類型放的建議位置（示意），實際位置寫在下面，師傅到府會再確認。'}`;
  };
  V.s70f = () => {
    if (!(S.hh && S.hh.assessment)) { ensure('f').then(() => { if (S.stack[S.stack.length - 1] === 's70f') render(); }); return `${head()}${steps(4)}<div class="scroll s70sc"><div class="s70card s70lab">揪揪整理中…</div></div>`; }
    const s = ST(); if (!SHOTS.some(x => x[0] === s.pp)) s.pp = 'c';
    const k = s.pp, sh = shotOf(k), bx = boxesOf(k), bxs = boxesFor(k), sel = SEL(), p = S.cmp70 == null ? 30 : S.cmp70;
    const thumbs = SHOTS.map(([x, n], i) => `<button type="button" class="${x === k ? 'on' : ''}" aria-pressed="${x === k}" data-s70="pp|${x}"><img src="${shotOf(x).url}" alt=""><span>${i + 1} ${n}</span></button>`).join('');
    const boxes = bxs.map(([x0, y0, x1, y1, t], i) => `<span class="s70yb" style="left:${(x0 / 11.52).toFixed(2)}%;top:${(y0 / 8.64).toFixed(2)}%;width:${((x1 - x0) / 11.52).toFixed(2)}%;height:${((y1 - y0) / 8.64).toFixed(2)}%" title="${esc(t)}"></span>`).join('');
    const txtPos = !sh.demo && bx.length ? `<div class="s70pos">${labels(bx).map((t, i) => { const b = bx.find(z => z[4] === t); return `<div><span class="s70c s d">${i + 1}</span>${esc(t)}：${esc(POSTXT[b[5]] || '')}</div>`; }).join('')}</div>` : '';
    const chips = ITEMS().map(x => { const pr = prod(x), on = !!sel[x]; return `<button type="button" class="s70it ${on ? 'on' : ''}" aria-pressed="${on}" data-s70="sel|${x}">${SELF[x] ? `<span class="s70c s" style="background:#4a4347;border-color:#4a4347;color:#fff">${x}</span>` : `<img src="${pr.img}" alt="">`}<span>${esc(SELF[x] ? (x === 'A' ? '雜物收走' : '電線地墊收好') : x === 'btn' ? '床邊呼叫鈴' : pname(x))}${x === 'light' && qtyOf(x) > 1 ? ' ×' + qtyOf(x) : ''}</span></button>`; }).join('');
    return `${head()}${steps(4)}${subs(0)}<div class="scroll s70sc">
      <div class="s70card" style="padding:10px 12px"><div class="s70lab" style="margin:0 0 6px">你拍的 3 個位置｜點一張換位置</div><div class="s70th" role="group" aria-label="換位置">${thumbs}</div>
        <div class="cmp" id="cmp_s70p"><div class="cmpw s70big" style="--p:${p}%"><img src="${sh.url}" alt="${POS[k]}改善前（你拍的）">
          <div class="cmpa"><img src="${afterOf(k)}" alt="${POS[k]}裝好後（示意）">${boxes}</div><div class="cmph"><span>‹ ›</span></div><span class="cmpt l">改善前${sh.demo ? '' : '（你拍的）'}</span><span class="cmpt r">${sh.demo ? '建議位置' : '建議位置（示意）'}</span><span class="s70wm">示意圖・以師傅丈量為準</span>
          <input type="range" min="0" max="100" value="${p}" data-s70r="1" aria-label="左右滑動，比較${POS[k]}改善前與裝好後"></div></div>${txtPos}
        <div class="s70lab" style="margin:10px 0 4px">要裝哪些｜點一下加入或拿掉</div><div class="s70its">${chips}</div>
        <div class="s70lk2"><button type="button" class="s70lk" data-s70="more">${s.more ? '收起商品細節 ︿' : '看數量、規格、放進我家 ›'}</button><button type="button" class="s70lk" data-go="eshop">看更多商品 ›</button></div>
        ${s.more ? `<div class="s70pgrid">${PRODS.map(x => pcard(x[0])).join('')}</div>` : ''}</div>
      <div class="s70card s70jj"><div class="s70lab" style="margin:0 0 6px">跟揪揪討論這張圖</div>
        <div class="s70jm"><img src="home/jiujiu_ai.png" alt=""><div id="s70jt" aria-live="polite">${esc(s.jt && s.jt[0] === k ? s.jt[1] : jjSay(k, bx))}</div></div>
        <div class="s70qc">${['為什麼裝這裡？', '可以裝高一點嗎？', '牆是磁磚可以裝嗎？'].map((q, i) => `<button type="button" data-s70="jq|${i}">${q}</button>`).join('')}</div>
        <form class="s70jf" data-s70form="1"><input id="s70jq" placeholder="問揪揪這張圖：位置、材質、配色…" aria-label="問揪揪這張圖" autocomplete="off"><button type="submit" class="btn">送出</button></form></div></div>
      ${bar(`<button class="btn" data-s70="to|s70h">下一步：看前後影片（已選 ${nSel()} 項）</button>`)}${specSheet()}`;
  };
  const JQA = [k => { const L = labels(boxesOf(k)); return L.length ? `${POS[k]}是半夜從床走到浴室會經過的地方；${L[0]}放在這裡，走過就看得到、碰得到。` : `${POS[k]}目前沒有要改的項目。`; },
    () => '感應夜燈建議離地 30 公分左右，照地面最清楚、不刺眼；要裝高一點也可以，師傅到府會照你家實際高度調整。',
    () => '可以。夜燈是背膠或磁吸，磁磚、油漆牆都能貼；扶手要鎖在牆上，師傅會先確認牆面能不能鎖。'];
  V.s70g = V.s70f; // 舊連結「前後照片」併進看裝好的樣子
  // ---------- 畫面 7：前後影片（S125：4:3 橫式滿版、下方字幕條，每個位置白天＋晚上；瀏覽器即時合成，不上傳、不產生檔案） ----------
  // 每段：改善前白天 → 燈暗（改善前晚上）→ 左右擦拭到改善後白天＋紅框 → 燈暗、夜燈亮（改善後晚上）。晚上畫面是把照片調暗、在夜燈位置加光模擬，不跑 AI。
  const W = 1280, IH = 960, SUBH = 132, H = IH + SUBH, T_INTRO = 2, T_SEG = 6.4, T_OUT = 2.2, T_ALL = T_INTRO + 4 * T_SEG + T_OUT, RED = '#D0003B';
  const P_DARK0 = [1.1, 1.7], P_WIPE = [2.4, 3.3], P_BOX = 3.3, P_DARK1 = [4.7, 5.3];
  const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const VS = { t: 0, playing: false, last: 0, raf: 0, imgs: null, cv: null, rec: null, still: false, ov: null, by: {} };
  const imgOf = u => { let im = VS.by[u]; if (!im) { im = VS.by[u] = new Image(); im.onload = () => { if (VS.cv && VS.cv.isConnected && !VS.playing) paint(); }; im.src = u; } return im; };
  const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loadImgs = () => { if (VS.imgs) return; VS.imgs = {}; Object.keys(POS).forEach(k => [0, 1].forEach(a => { const im = new Image(); im.onload = () => { if (VS.cv && VS.cv.isConnected && !VS.playing) paint(); }; im.src = pic(k, a); VS.imgs[k + a] = im; })); VS.jj = new Image(); VS.jj.onload = () => { if (VS.cv && VS.cv.isConnected && !VS.playing) paint(); }; VS.jj.src = 'home/jiujiu_ai.png'; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  const txt = (g, s, x, y, size, color, align) => { g.font = `700 ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align || 'left'; g.textBaseline = 'top'; g.fillText(s, x, y); return g.measureText(s).width; };
  const lay = t => { if (t < T_INTRO) return { k: 'in', lt: t }; if (t >= T_INTRO + 4 * T_SEG) return { k: 'out', lt: t - T_INTRO - 4 * T_SEG }; const u = t - T_INTRO; return { k: 'seg', si: Math.min(3, Math.floor(u / T_SEG)), lt: u - Math.min(3, Math.floor(u / T_SEG)) * T_SEG }; };
  const ease = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  function card(g, lines) {
    g.fillStyle = '#FBF6EE'; g.fillRect(0, 0, W, H);
    if (VS.jj && VS.jj.complete) { g.save(); g.beginPath(); g.arc(W / 2, 330, 150, 0, 7); g.clip(); g.drawImage(VS.jj, W / 2 - 150, 180, 300, 300); g.restore(); }
    let y = 540; lines.forEach(([s, size, c]) => { txt(g, s, W / 2, y, size, c, 'center'); y += size + 30; });
  }
  // 晚上：整張蓋深藍，夜燈位置挖出暖光
  function night(g, a, lights) {
    if (a <= 0) return; const o = VS.ov || (VS.ov = document.createElement('canvas')); o.width = W / 2; o.height = IH / 2; const q = o.getContext('2d');
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, o.width, o.height); q.fillStyle = `rgba(6,9,26,${0.84 * a})`; q.fillRect(0, 0, o.width, o.height);
    q.globalCompositeOperation = 'destination-out';
    lights.forEach(([x0, y0, x1, y1]) => { const cx = (x0 + x1) / 2 * W / 1152 / 2, cy = (y0 + y1) / 2 * IH / 864 / 2, r = 170; const gr = q.createRadialGradient(cx, cy + 30, 4, cx, cy + 30, r); gr.addColorStop(0, `rgba(0,0,0,${0.95 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(cx - r, cy - r, 2 * r, 2 * r + 60); });
    g.drawImage(o, 0, 0, W, IH);
    lights.forEach(([x0, y0, x1, y1]) => { const cx = (x0 + x1) / 2 * W / 1152, cy = (y0 + y1) / 2 * IH / 864; g.beginPath(); g.arc(cx, cy, (x1 - x0) * 0.3 * W / 1152, 0, 7); g.fillStyle = `rgba(255,236,190,${a})`; g.fill(); });
  }
  const pill = (g, s, x, y, bg, fg, right) => { g.font = `700 34px ${FONT}`; const w = g.measureText(s).width + 36; const X = right ? x - w : x; rr(g, X, y, w, 56, 14); g.fillStyle = bg; g.fill(); txt(g, s, X + 18, y + 9, 34, fg); };
  function paint() {
    const cv = VS.cv; if (!cv) return; const g = cv.getContext('2d'), SC = cv.width / W, t = VS.t, L = lay(t); g.setTransform(SC, 0, 0, SC, 0, 0); g.globalCompositeOperation = 'source-over';
    if (L.k === 'in') { card(g, [[hn() + '｜改善前後走一趟', 60, '#2b2b2b'], ['從床邊走到浴室，白天和晚上都看一次', 38, '#6f676c']]); if (L.lt < 0.4) { g.fillStyle = `rgba(255,255,255,${1 - L.lt / 0.4})`; g.fillRect(0, 0, W, H); } return; }
    if (L.k === 'out') { card(g, [['示意影片', 56, '#2b2b2b'], ['實際位置與尺寸以師傅到府複量為準', 36, '#6f676c'], ['預約門市，請店員報價', 44, RED]]); return; }
    const k = VID[L.si][0], bx = boxesFor(k), lt = L.lt, lights = bx.filter(b => b[5] === 'light');
    const draw = (im, x0, x1) => { if (!im || !im.complete || !im.naturalWidth) return; g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, IH); g.clip(); const r = Math.max(W / im.naturalWidth, IH / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r; g.drawImage(im, (W - w) / 2, (IH - h) / 2, w, h); g.restore(); };
    g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
    const wipe = ease(P_WIPE[0], P_WIPE[1], lt), x = Math.round(W * wipe), n0 = lt < P_WIPE[0] ? ease(P_DARK0[0], P_DARK0[1], lt) : 0, n1 = ease(P_DARK1[0], P_DARK1[1], lt);
    // 擦拭時：左邊是改善前晚上、右邊是改善後白天
    draw(imgOf(shotOf(k).url), x, W); if (lt >= P_WIPE[0] && x < W) { g.save(); g.beginPath(); g.rect(x, 0, W - x, IH); g.clip(); night(g, 1, []); g.restore(); }
    if (lt < P_WIPE[0]) night(g, n0, []);
    if (x > 0) { draw(imgOf(afterOf(k)), 0, x); if (n1 > 0) night(g, n1, lights); }
    if (x > 0 && x < W) { g.fillStyle = '#fff'; g.fillRect(x - 3, 0, 6, IH); }
    if (lt >= P_BOX) {
      const kk = Math.min(bx.length, 1 + Math.floor((lt - P_BOX) / 0.4)), order = labels(bx), sx = W / 1152, sy = IH / 864, placed = [], drawn = {};
      bx.slice(0, kk).forEach(([x0, y0, x1, y1, t2]) => {
        const A = x0 * sx, B = y0 * sy, C = x1 * sx, D = y1 * sy;
        rr(g, A, B, C - A, D - B, 10); g.lineWidth = 6; g.strokeStyle = RED; g.stroke();
        g.beginPath(); g.arc(A, B, 22, 0, 7); g.fillStyle = RED; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); txt(g, String(order.indexOf(t2) + 1), A, B - 16, 24, '#fff', 'center');
        if (drawn[t2]) return; drawn[t2] = 1;
        g.font = `700 30px ${FONT}`; const w = g.measureText(t2).width + 24, h = 48; let lx = Math.min(Math.max(A + 28, 8), W - w - 8), ly = B > h + 20 ? B - h - 12 : D + 10;
        for (let q = 0; q < 12; q++) { if (placed.some(([a, b, c, e]) => !(lx + w < a || lx > c || ly + h < b || ly > e))) { ly -= h + 6; if (ly < 70) ly = D + 10 + q * (h + 6); } else break; }
        placed.push([lx, ly, lx + w, ly + h]); rr(g, lx, ly, w, h, 10); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = RED; g.stroke(); txt(g, t2, lx + 12, ly + 5, 30, RED);
      });
    }
    const after = lt >= P_WIPE[1], isN = after ? n1 > 0.5 : n0 > 0.5;
    const wiping = lt >= P_WIPE[0] && lt < P_WIPE[1];
    if (wiping) { pill(g, '改善後', 22, 22, RED, '#fff'); pill(g, '改善前', W - 22, 22, 'rgba(60,55,58,.85)', '#fff', true); }
    else pill(g, after ? '改善後' : '改善前', 22, 22, after ? RED : 'rgba(60,55,58,.85)', '#fff');
    if (!shotOf(k).demo) pill(g, '你拍的照片・位置示意', 22, 90, 'rgba(0,0,0,.6)', '#FFD43B');
    if (!wiping) pill(g, isN ? '🌙 晚上關燈' : '☀️ 白天', W - 22, IH - 78, 'rgba(0,0,0,.6)', isN ? '#ffe08a' : '#fff', true);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 0, W, 8); g.fillStyle = RED; g.fillRect(0, 0, W * ((L.si + lt / T_SEG) / 4), 8);
    // 字幕條
    g.fillStyle = '#111'; g.fillRect(0, IH, W, SUBH); const yc = IH + SUBH / 2;
    g.beginPath(); g.arc(52, yc, 26, 0, 7); g.fillStyle = RED; g.fill(); txt(g, String(L.si + 1), 52, yc - 20, 32, '#fff', 'center');
    let xx = 96 + txt(g, POS[k] + '｜', 96, yc - 24, 44, '#fff');
    const Ls = labels(bx), line = wiping ? [['改善前 → ', '#fff'], ['改善後', '#FFD43B']] : !after ? (isN ? [['關燈後', '#fff'], ['一片黑', '#FFD43B'], [lights.length || k === 'c' || k === 'd' ? '，看不清楚腳下' : '，摸黑下床', '#fff']] : [['改善前', '#fff'], ['（白天）', '#bbb']])
      : isN ? (lights.length ? [['感應夜燈', '#FFD43B'], ['半夜走過自動亮', '#fff']] : [['路線清空', '#FFD43B'], ['，晚上不會絆到', '#fff']])
        : Ls.length ? Ls.slice(0, 2).map((s, i) => [circN(i) + ' ' + s + '　', '#FFD43B']) : [['這個位置沒有要改的項目', '#fff']];
    line.forEach(([s, c]) => { xx += txt(g, s, xx, yc - 24, 44, c); });
    if (lt < 0.3) { g.fillStyle = `rgba(17,17,17,${1 - lt / 0.3})`; g.fillRect(0, 0, W, H); }
  }
  const segStart = i => T_INTRO + i * T_SEG, staticT = i => segStart(i) + 4.3;
  function ui() {
    const v = document.getElementById('s70v'); if (!v) return; const L = lay(VS.t), si = L.k === 'in' ? -1 : L.k === 'out' ? 4 : L.si;
    const q = (s) => v.querySelector(s), pl = q('[data-s70="vplay"]');
    if (pl) { pl.setAttribute('aria-pressed', String(VS.playing)); pl.setAttribute('aria-label', VS.playing ? '暫停影片' : '播放影片'); pl.classList.toggle('on', VS.playing); }
    const big = q('.s70playbig'); if (big) big.style.display = VS.playing || VS.t > 0 && !VS.still ? 'none' : '';
    const tc = q('#s70tc'); if (tc) tc.textContent = mmss(VS.t);
    v.querySelectorAll('.s70seg i').forEach((el, i) => { el.style.width = (si > i ? 100 : si === i ? Math.min(100, L.lt / T_SEG * 100) : 0) + '%'; });
    const kn = q('.s70knob'); if (kn) kn.style.left = (si < 0 ? 0 : si > 3 ? 100 : (si + L.lt / T_SEG) * 25) + '%';
    const sk = q('#s70seek'); if (sk && document.activeElement !== sk) sk.value = String(Math.round(Math.max(0, Math.min(1, (VS.t - T_INTRO) / (4 * T_SEG))) * 1000));
    v.querySelectorAll('.s70chap button').forEach((b, i) => { b.className = si > i ? 'd' : si === i ? 'a' : ''; if (si === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function stop() { VS.playing = false; cancelAnimationFrame(VS.raf); }
  function tick(now) { if (!VS.playing) return; VS.t = Math.min(T_ALL, VS.t + (now - VS.last) / 1000); VS.last = now; paint(); ui(); if (VS.t >= T_ALL) { stop(); ui(); if (VS.rec) finishRec(); } else VS.raf = requestAnimationFrame(tick); }
  function play() { if (reduced()) return; if (VS.t >= T_ALL - 0.05 || VS.t === staticT(0) || VS.still) VS.t = 0; VS.still = false; VS.playing = true; VS.last = performance.now(); cancelAnimationFrame(VS.raf); VS.raf = requestAnimationFrame(tick); ui(); }
  function seekSeg(i) { stop(); VS.still = true; VS.t = reduced() ? staticT(i) : segStart(i); paint(); ui(); }
  function record() {
    const cv = VS.cv; if (!cv || !cv.captureStream || !window.MediaRecorder) { toast('這個瀏覽器不能下載影片'); return; }
    const chunks = [], mr = new MediaRecorder(cv.captureStream(30)); VS.rec = mr; mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'video/webm' })); a.download = '林媽媽家_改善前後走一趟.webm'; document.body.appendChild(a); a.click(); a.remove(); VS.rec = null; toast('影片已下載'); };
    VS.t = 0; VS.still = false; mr.start(); VS.playing = true; VS.last = performance.now(); VS.raf = requestAnimationFrame(tick); toast('正在做影片，約 30 秒；做好會自動下載');
  }
  function finishRec() { if (VS.rec && VS.rec.state !== 'inactive') VS.rec.stop(); }
  V.s70h = () => {
    const st = reduced(), bx = i => labels(boxesOf(VID[i][0]));
    return `${head()}${steps(4)}${subs(1)}<div class="scroll s70sc"><div class="s70card" style="padding:10px 12px" id="s70v"><div class="s70lab">${esc(hn())}｜改善前後走一趟　<span id="s70tt">${mmss(T_ALL)}</span></div>
      <div class="s70vid"><canvas id="s70cv" width="640" height="546" role="img" aria-label="${esc(hn())}改善前後走一趟的示意影片：每個位置先看改善前白天和晚上，再左右擦拭到改善後白天和晚上，紅框標出改了哪裡"></canvas><span class="s70playbig" ${st ? 'style="display:none"' : ''} aria-hidden="true"></span></div>
      <div class="s70tl"><div class="s70seg">${[0, 1, 2, 3].map(() => '<span><i></i></span>').join('')}<span class="s70knob"></span></div>${st ? '' : '<input type="range" id="s70seek" min="0" max="1000" value="0" aria-label="影片進度" data-s70v="seek">'}</div>
      <div class="s70tln">${[1, 2, 3, 4].map(i => `<span>${i}</span>`).join('')}</div>
      <div class="s70ctl">${st ? `<span class="s70note2" style="margin:0">已依你的裝置設定關閉動畫；點下面的位置，看改善前後和紅框。</span>` : '<button type="button" class="s70pl" data-s70="vplay" aria-pressed="false" aria-label="播放影片">播放</button>'}<span class="s70tm"><span id="s70tc">0:00</span>／${mmss(T_ALL)}</span></div>
      <div class="s70chap" role="group" aria-label="影片章節">${Object.keys(POS).map((k, i) => `<button type="button" data-s70="vseg|${i}"><i>${i + 1}</i>${POS[k]}<small>${bx(i).join('、') || '沒有要改的項目'}</small></button>`).join('')}</div>
      <div class="s70note2">示意影片｜用你拍的照片做成；<button type="button" class="s70lk" data-s70="vdl">下載影片</button></div></div>
      <div class="s70card s70line">想看可以走動的 3D 版？預約門市後，揪揪會用 LINE 傳給你。</div></div>
      ${bar('<button class="btn" data-s70="to|s70i">下一步：決定要怎麼做</button>')}`;
  };

  // ---------- 畫面 9：決定（價格在這裡） ----------
  V.s70i = () => {
    const s = ST(), it = chosen(), q = SH().quote(it), self = ['A', 'B'].filter(k => SEL()[k]).length, off = (q.combo && q.combo.off) || 0, tier = q.combo && q.combo.tier;
    return `${head()}${steps(4)}${subs(2)}<div class="scroll s70sc">
      <div class="s70card" style="padding:10px 12px"><div style="display:flex;gap:10px;align-items:center"><div style="position:relative"><img src="${pic('c', 1)}" alt="" style="width:84px;height:63px;object-fit:cover;border-radius:8px;display:block"></div><div><b style="font-size:15.5px">${esc(hn())}｜臥室到浴室</b><div class="s70lab" style="margin:0">你選了 ${nSel()} 項｜<button type="button" class="s70lk" data-s70="to|s70h">重看前後影片 ›</button></div></div></div></div>
      <div class="s70card" style="padding:6px 12px"><div class="s70lab" style="margin:4px 0 2px">改善清單與價格</div>
        ${it.map(x => { const p = prod(x.sku); return `<div class="s70pr"><img src="${p.img}" alt=""><span>${esc(pname(x.sku))}<small>× ${x.qty}${p.fee ? '｜含師傅安裝' : ''}</small></span><b>${$n(p.price * x.qty)}</b></div>`; }).join('')}
        ${self ? `<div class="s70pr"><span class="s70c s" style="background:#4a4347;border-color:#4a4347;color:#fff">A</span><span>自己就能做 ${self} 項<small>已加到「${esc(hn())}」待辦</small></span><b style="color:var(--ink,#2b2b2b)">免費</b></div>` : ''}
        <div class="s70tot"><span>小計</span><span>${$n(q.sub)}</span></div>
        <div class="s70tot sm"><span>組合優惠${tier ? '（' + tier[0] + ' 件以上 ' + tier[2] + '）' : ''}</span><span>${off ? '-' + $n(off) : '再多選一件就有折扣'}</span></div>
        <div class="s70tot"><span>合計</span><b class="s70sum" id="s70sum">${$n(q.total)}</b></div><p class="s70foot" style="margin:6px 0 0">這裡是單品價加總，你勾幾項算幾項。揪夜安組合包 $3,399 起，另含起身感應，到府設定費免收；到門市可以請店員兩種都報價。</p></div>
      <div class="s70card" style="padding:10px 12px"><div class="s70lab" style="margin:0 0 6px" id="s70via">要怎麼做？</div><div role="radiogroup" aria-labelledby="s70via">
        <button type="button" class="s70opt ${s.via === 'staff' ? 'on' : ''}" role="radio" aria-checked="${s.via === 'staff'}" data-s70="via|staff"><span class="rd"></span><span><b>請門市店員報價</b><small>到府複量、含安裝，${esc(elder())}本人確認才成交</small></span><span class="rec">推薦</span></button>
        <button type="button" class="s70opt ${s.via === 'self' ? 'on' : ''}" role="radio" aria-checked="${s.via === 'self'}" data-s70="via|self"><span class="rd"></span><span><b>自己線上買</b><small>商品寄到家；扶手仍建議師傅安裝</small></span></button></div></div></div>
      <div class="s70bar s70two"><button type="button" class="s70share" data-go="share">分享給家人</button><button type="button" class="btn s70go" data-s70="decide">${s.via === 'staff' ? '預約門市報價' : '加入購物車去結帳'}</button></div>`;
  };

  // ---------- 預約完成頁：加一張「3D 走動版製作中」 ----------
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, el) => {
    if (v === 's70h') { VS.cv = el.querySelector('#s70cv'); loadImgs(); if (VS.cv) { if (!VS.playing) { VS.t = reduced() ? staticT(0) : (VS.t > 0 && VS.t < T_ALL ? VS.t : staticT(0)); VS.still = !VS.playing && VS.t === staticT(0); } paint(); ui(); } } else if (VS.playing && !VS.rec) stop();
    if (v === 'b5' && S.s70 && S.s70.on && !el.querySelector('.s70line2')) {
      const c = el.querySelector('.scroll > *'); if (c) c.insertAdjacentHTML('afterend', `<div class="card s70line2" style="margin-top:12px"><img src="${pic('c', 1)}" alt=""><div><b>3D 走動版製作中</b><br>做好會傳到你的 LINE</div></div>`);
    }
  });

  // ---------- 互動 ----------
  const syncText = () => { const s = ST(), el = document.getElementById('s70txt'); document.querySelectorAll('.s70chip').forEach((b, i) => b.setAttribute('aria-pressed', String(TAGS[i][2].test(s.text || '')))); const h = document.getElementById('s70heard'); if (h) h.textContent = '揪揪已聽懂 ' + covered() + ' 件事'; if (el && el.value !== s.text) el.value = s.text; };
  // 12/20：語音輸入改用共用 voice.js（跟揪問 AI、幫我挑同一套）；一直聽到再按一次，只把已確定的字接在後面。原本的程式封存在 舊版/2026-12-20_共用語音前/
  function mic() {
    const VX = window.JJJVOICE; if (!VX) return;
    VX.listen({ toast, continuous: true,
      onText: t => { const s = ST(); s.text = (s.text ? s.text + (/[。，\s]$/.test(s.text) ? '' : '，') : '') + t; syncText(); },
      onState: on => { const b = document.getElementById('s70mic'); if (b) b.setAttribute('aria-pressed', on); } });
  }
  function fromFile(k, file) {
    const u = URL.createObjectURL(file); ST().photos[k] = { url: u, demo: 0 }; renderKeep();
  }
  const view = document.getElementById('view');
  view.addEventListener('change', e => {
    const t = e.target; if (t.dataset && t.dataset.s70f && t.files && t.files[0]) fromFile(t.dataset.s70f, t.files[0]);
    else if (t.dataset && t.dataset.s70c === 'consent') { ST().consent = t.checked; renderKeep(); }
  });
  view.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 's70txt') { ST().text = t.value; syncText(); }
    else if (t.dataset && t.dataset.meas && S.stack[S.stack.length - 1] === 's70d') { S.measSrc = Object.assign({}, S.measSrc, { [t.dataset.meas]: 'manual' }); } // R5：自己輸入的數字標成手動
    else if (t.dataset && t.dataset.s70r) { const p = +t.value; S.cmp70 = p; const w = document.querySelector('#cmp_s70p .cmpw'); if (w) w.style.setProperty('--p', p + '%'); }
    else if (t.dataset && t.dataset.s70v === 'seek') { stop(); VS.still = false; VS.t = T_INTRO + (+t.value / 1000) * 4 * T_SEG; paint(); ui(); }
  });
  view.addEventListener('submit', e => {
    const f = e.target.closest('[data-s70form]'); if (!f) return; e.preventDefault();
    const q = (document.getElementById('s70jq') || {}).value || ''; if (!q.trim()) return; const s = ST(), L = labels(boxesOf(s.pp));
    go('ai'); setTimeout(() => { if (window.JJJAI && window.JJJAI.ask) window.JJJAI.ask(`${POS[s.pp]}（${L.join('、') || '還沒選商品'}）：${q.trim()}`); }, 60);
  });
  view.addEventListener('click', async e => {
    const b = e.target.closest('[data-s70]'); if (!b) return; const [a, x, y] = b.dataset.s70.split('|'), s = ST();
    if (a === 'sheet') return;
    if (a === 'to') { go(x); }
    else if (a === 'tag') { const T = TAGS[+x]; if (!T[2].test(s.text || '')) { s.text = (s.text ? s.text + '\n' : '') + T[1]; syncText(); const el = document.getElementById('s70txt'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } } }
    else if (a === 'mic') mic();
    else if (a === 'photoNext') { SHOTS.forEach(([k]) => { if (!s.photos[k]) s.photos[k] = { url: pic(k, 0), demo: 1 }; }); go('s70d'); }
    else if (a === 'arm') { const A = window.JJJAR && window.JJJAR.A(); if (A) { A.k = x; A.step = 'pick'; } go('arm'); }
    else if (a === 'demoM') { S.meas = { ...demoM }; S.measSrc = {}; toast('已帶入林媽媽家的示範量測值'); renderKeep(); }
    else if (a === 'arNext') {
      const R = (S.cfg && S.cfg.measure_range) || {};
      for (const k in S.meas) { const v = S.meas[k]; if (v === '' || v == null) { delete S.meas[k]; continue; } const n = Number(v); if (!isFinite(n) || (R[k] && (n < R[k][0] || n > R[k][1]))) { toast('請確認量測數字是否正確'); return; } }
      b.disabled = true; try { await assess(); } catch (err) { b.disabled = false; toast(err.message || '送出失敗，請再試一次'); return; } go('s70e');
    }
    else if (a === 'mtab') { s.mtab = x; renderKeep(); }
    else if (a === 'flt') { s.filter = x; renderKeep(); }
    else if (a === 'gopen') { s.gopen = !s.gopen; renderKeep(); }
    else if (a === 'goodAll') { finds().filter(f => f.good).forEach(f => { s.ans[f.id] = 'y'; }); renderKeep(); }
    else if (a === 'tplback' && window.JJJTPL && window.JJJTPL.back) window.JJJTPL.back();
    else if (a === 'ans') {
      s.ans[x] = s.ans[x] === y ? '' : y; if (!s.ans[x]) delete s.ans[x]; s.sel = null;
      if (x === 'f3') { clearTimeout(asmT); asmT = setTimeout(() => { assess().then(renderKeep).catch(() => {}); }, 150); }
      renderKeep();
    }
    else if (a === 'nextOne') { // S131：捲到第一個還沒確認的項目
      const f = finds().find(q => !s.ans[q.id]); if (!f) return; s.filter = 'all'; if (f.good) s.gopen = true; renderKeep();
      const el = document.querySelector(`#view .s70fr[data-f="${f.id}"]`); if (el) { el.scrollIntoView({ block: 'center' }); el.style.outline = '2px solid #D4003C'; el.style.borderRadius = '10px'; }
    }
    else if (a === 'confNext') { if (nAns() === finds().length) { defSel(); go('s70f'); } }
    else if (a === 'sel') { const q = SEL(); q[x] = !q[x]; renderKeep(); }
    else if (a === 'q') { const v = Math.max(1, Math.min(20, qtyOf(x) + (+y))); s.qty[x] = v; renderKeep(); }
    else if (a === 'bb') { if (J.openBB) J.openBB({ sku: x, once: 1 }); }
    else if (a === 'spec') { s.spec = x; renderKeep(); }
    else if (a === 'specx') { if (e.target.closest('[data-s70sheet]') && !b.matches('button')) return; s.spec = null; renderKeep(); }
    else if (a === 'ptab') { s.ptab = x; renderKeep(); }
    else if (a === 'pp') { s.pp = x; s.jt = null; renderKeep(); }
    else if (a === 'more') { s.more = !s.more; renderKeep(); }
    else if (a === 'jq') { const t = JQA[+x](s.pp); s.jt = [s.pp, t]; const el = document.getElementById('s70jt'); if (el) el.textContent = t; }
    else if (a === 'vplay') { if (VS.playing) stop(); else play(); ui(); }
    else if (a === 'vseg') seekSeg(+x);
    else if (a === 'vdl') record();
    else if (a === 'via') { s.via = x; renderKeep(); }
    else if (a === 'decide') {
      if (s.via === 'staff') go('b4');
      else if (window.JJJCART && window.JJJCART.addCart) { const it = chosen(); window.JJJCART.addCart(it, 's70'); }
    }
  });
  window.JJJS70 = { ensure, finds, lightOf, answers, video: { state: () => ({ t: VS.t, playing: VS.playing, total: T_ALL, reduced: reduced() }), paint }, lay };

  // ---------- 樣式 ----------
  if (!document.getElementById('s70Css')) {
    const st = document.createElement('style'); st.id = 's70Css'; st.textContent = `
.s70sc{padding-top:6px!important}
.s70card{background:var(--card,#fff);border-radius:14px;margin:8px 14px;padding:14px}
.s70h2{font-size:21px;margin:10px 0 4px}.s70hero{width:110px;height:110px;border-radius:50%;object-fit:cover;background:#fbf3e4}
.s70lab{color:#6f676c;font-size:13px;margin-bottom:6px;display:block}
.s70note{font-size:12.5px;color:#6f676c;line-height:1.6}.s70note b{color:var(--brand,#D4003C)}.s70note2{font-size:12px;color:#6f676c;margin-top:6px;line-height:1.55}
.s70lk{border:0;background:none;color:var(--brand,#D4003C);font:inherit;font-size:13.5px;font-weight:700;padding:6px 4px;min-height:44px;cursor:pointer;margin:0}
.s70r3{display:flex;gap:8px;align-items:center;font-size:14px;padding:5px 0}
.s70c{width:26px;height:26px;border-radius:50%;text-align:center;line-height:22px;font-size:13px;font-weight:700;box-sizing:border-box;flex:none;display:inline-block;font-style:normal}
.s70c.d{background:#D4003C;color:#fff;border:2px solid #D4003C}.s70c.a{background:#fff;color:#D4003C;border:2px solid #D4003C;box-shadow:0 0 0 4px #FDE7EC}.s70c.w{background:#fff;color:#736b70;border:2px solid #d6d0d3}
.s70c.s{width:20px;height:20px;line-height:16px;font-size:11px;border-width:2px}.s70c.a.s{box-shadow:0 0 0 3px #FDE7EC}
.s70sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.s70c{position:relative}
.s70stp{display:flex;align-items:flex-start;list-style:none;margin:0;padding:10px 20px 2px;background:var(--card,#fff)}
.s70stp li{flex:1;display:flex;flex-direction:column;align-items:center;position:relative;min-width:0;gap:4px}
.s70stp .ln{position:absolute;top:12px;right:calc(50% + 17px);left:calc(-50% + 17px);height:2px;background:#e4dfe1}.s70stp li.d .ln,.s70stp li.a .ln{background:#D4003C}
.s70stp .l{font-size:12px;color:#6f676c;white-space:nowrap}.s70stp li.a .l{color:#2b2b2b;font-weight:700}.s70stp li.w .l{color:#6f676c}
.s70sub{display:flex;gap:4px;list-style:none;margin:6px 14px 4px;padding:6px;background:var(--card,#fff);border-radius:12px}
.s70sub li{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;font-size:12.5px;color:#6f676c;padding:5px 0;border-radius:8px;white-space:nowrap}
.s70sub li.a{background:#fff5f8;color:#D4003C;font-weight:700}.s70sub li.d{color:#4a4347}
.s70jj{display:flex;gap:10px;align-items:flex-start}.s70jj img{width:44px;height:44px;border-radius:50%;background:#fbf3e4;flex:none;object-fit:cover}
.s70say{background:#fbf6ee;border-radius:12px;padding:10px 12px;font-size:15px;line-height:1.6}
.s70chiprow{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.s70chip{border:1.5px solid #e4dfe1;border-radius:16px;padding:4px 12px;font:inherit;font-size:13.5px;background:#fff;color:#2b2b2b;min-height:36px;margin:0;cursor:pointer}
.s70chip[aria-pressed=true]{border-color:#D4003C;color:#D4003C;background:#fff5f8}
.s70ta{position:relative;border:1.5px solid #e4dfe1;border-radius:12px;margin-top:4px}
.s70ta textarea{display:block;width:100%;box-sizing:border-box;border:0;background:none;font:inherit;font-size:15.5px;line-height:1.7;padding:12px 52px 12px 12px;min-height:170px;resize:none;color:inherit;outline:0}
.s70ta:focus-within{border-color:#D4003C;box-shadow:0 0 0 3px #FDE7EC}
#s70mic{position:absolute;right:8px;bottom:8px;width:44px}
.s70mi{display:flex;justify-content:space-between;gap:10px;margin-top:8px;font-size:12.5px;color:#6f676c;line-height:1.5}
.s70shot{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #f1eeec}.s70shot:last-of-type{border-bottom:0}
.s70shot img,.s70ph0{width:92px;height:70px;border-radius:8px;object-fit:cover;flex:none}
.s70ph0{border:2px dashed #d6d0d3;display:flex;align-items:center;justify-content:center;color:#6f676c;font-size:12px;box-sizing:border-box}
.s70shot .t{font-size:15px;font-weight:700;flex:1;min-width:0}.s70shot small{display:block;color:#6f676c;font-weight:400;font-size:12.5px;line-height:1.5}
.s70take{position:relative;flex:none;border:1.5px solid #D4003C;color:#D4003C;border-radius:8px;padding:0 12px;font-weight:700;font-size:14px;min-height:44px;min-width:56px;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden}
.s70take input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}.s70take:focus-within{box-shadow:0 0 0 3px #FDE7EC}
.s70cons{display:flex;gap:10px;font-size:13px;line-height:1.6;align-items:flex-start;cursor:pointer;position:relative}
.s70cons input{position:absolute;opacity:0;width:24px;height:24px;margin:0;left:0;top:0}.s70cons .bx{width:22px;height:22px;border:2px solid #d6d0d3;border-radius:4px;flex:none;box-sizing:border-box;background:#fff;margin-top:1px}
.s70cons input:checked+.bx{background:#D4003C;border-color:#D4003C}.s70cons input:checked+.bx:after{content:"✓";color:#fff;font-size:14px;line-height:18px;display:block;text-align:center;font-weight:700}
.s70cons input:focus-visible+.bx{box-shadow:0 0 0 3px #FDE7EC,0 0 0 5px #D4003C}.s70cons b{color:var(--brand,#D4003C)}
.s70bar{background:var(--card,#fff);border-top:1px solid #eee;padding:10px 14px 14px;flex:none}.s70bar .btn{margin:0}.s70bar .btn:disabled{opacity:.55}
.s70two{display:flex;gap:8px}.s70share{flex:1;border:1.5px solid #e4dfe1;border-radius:12px;background:#fff;font:inherit;font-weight:700;font-size:15px;padding:12px;color:#2b2b2b;cursor:pointer;margin:0;min-height:48px}.s70go{flex:1.6}
body:has(.s70bar) #jgOpen,body:has(.s70bar) #webDemo{bottom:96px!important;top:auto}
.s70ar{background:#1d1b1c;flex:none}.s70art{display:flex;align-items:center;justify-content:space-between;color:#fff;padding:8px 14px;min-height:48px}.s70art h1{font-size:16px;margin:0;font-weight:700;flex:1;text-align:center;color:#fff}
.s70art .back{background:none;border:0;color:#fff;font:inherit;font-size:15px;min-height:44px;padding:0 4px;margin:0;cursor:pointer}.s70art span{width:48px}
.s70arp{position:relative;height:236px;overflow:hidden}.s70arp img{width:100%;height:100%;object-fit:cover;display:block}
.s70aim{position:absolute;left:46%;top:24%;width:30px;height:30px;border:2px solid #fff;border-radius:50%}
.s70artag{position:absolute;background:#D4003C;color:#fff;font-weight:700;font-size:14px;border-radius:8px;padding:3px 9px;white-space:nowrap}.s70artag.g{background:rgba(0,0,0,.65);font-weight:400;font-size:12px}
.s70arh{color:#e9e4e6;font-size:13px;line-height:1.6;padding:8px 16px 10px;margin:0}
.s70mrow{display:flex;gap:8px;align-items:center;padding:6px 0;font-size:14px;flex-wrap:wrap}.s70mrow label{flex:1;min-width:90px}.s70mrow .unit{display:flex;align-items:center;gap:4px}.s70mrow .fld{width:84px;padding:8px;min-height:44px;box-sizing:border-box}.s70mrow .unit i{font-style:normal;color:#6f676c;font-size:12.5px}
.s70src{font-size:11.5px;color:#6f676c;border:1px solid #e4dfe1;border-radius:4px;padding:0 5px}
.s70bt{border:1.5px solid #D4003C;color:#D4003C;background:#fff;border-radius:8px;font:inherit;font-weight:700;font-size:13.5px;min-height:44px;padding:0 12px;margin:0;cursor:pointer}
.s70ol{min-height:44px;margin:0 0 0 4px}
.s70mid{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:#6f676c}
.s70tabs{display:flex;background:#f4f2f0;border-radius:10px;padding:3px}.s70tabs button{flex:1;text-align:center;font:inherit;font-size:13.5px;padding:5px 0;border-radius:8px;color:#6f676c;border:0;background:none;min-height:40px;margin:0;cursor:pointer}
.s70tabs button[aria-pressed=true]{background:#fff;color:#D4003C;font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.s70pm{position:relative;width:342px;max-width:100%;aspect-ratio:342/260;margin:6px auto 0}.s70pm>img{position:absolute;left:12%;top:0;width:76%;height:100%;border-radius:8px;background:#fff}.s70pm svg{position:absolute;inset:0;width:100%;height:100%}
.s70mp{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;color:#fff;font-weight:700;font-size:12.5px;text-align:center;line-height:20px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);box-sizing:border-box;display:inline-block}
.s70mp.r{background:#D4003C}.s70mp.y{background:#9A6500}.s70mp.g{background:#2e8b57}.s70mp.dot{width:20px;height:20px}.s70mp.inl{position:static;margin:0 5px 0 0;vertical-align:1px;width:20px;height:20px;line-height:16px;font-size:11.5px}
.s70leg{display:flex;gap:14px;font-size:12px;color:#6f676c;margin-top:6px;justify-content:center}.s70leg i,.s70lsum i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}.s70leg i.r,.s70lsum i.r{background:#D4003C}.s70leg i.y,.s70lsum i.y{background:#c98a00}.s70leg i.g,.s70lsum i.g{background:#2e8b57}
.s70judge{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#4a4347}
.s70ths{display:flex;gap:6px;margin-top:6px}.s70th{margin:0;flex:1}.s70th img{width:100%;height:96px;object-fit:cover;border-radius:8px;display:block}.s70th figcaption{font-size:12px;color:#6f676c;text-align:center}
.s70lsum{display:flex;gap:6px;margin:4px 0 2px}.s70lsum button{flex:1;border:1.5px solid #e4dfe1;border-radius:14px;background:#fff;font:inherit;font-size:12.5px;padding:4px 2px;color:#2b2b2b;min-height:40px;margin:0;cursor:pointer;white-space:nowrap}
.s70lsum button.on{background:#4a4347;color:#fff;border-color:#4a4347}
.s70fr{padding:8px 0;border-bottom:1px solid #f1eeec}.s70fr .t1{font-size:14.5px}.s70fr .t1 b{color:#D4003C}
.s70fr .t2{display:flex;justify-content:space-between;align-items:center;margin-top:4px;gap:6px}.s70fr small{color:#6f676c;font-size:12px;flex:1}
.s70lt{display:inline-block;border:1.5px solid;border-radius:3px;padding:0 6px;font-weight:700;font-size:12px;line-height:1.6}.s70lt.r{color:#D4003C;border-color:#D4003C}.s70lt.y{color:#7A4F00;border-color:#c98a00}.s70lt.g{color:#1E6B3E;border-color:#2e8b57}
.yn{display:flex;gap:6px;flex:none}.yn button{border:1.5px solid #e4dfe1;border-radius:8px;padding:0 12px;min-height:44px;min-width:48px;font:inherit;font-size:13.5px;background:#fff;color:#2b2b2b;margin:0;cursor:pointer}.yn button.y{border-color:#D4003C;background:#D4003C;color:#fff;font-weight:700}.yn button.x{border-color:#4a4347;background:#4a4347;color:#fff;font-weight:700}
.s70goodrow{display:flex;width:100%;gap:8px;justify-content:space-between;align-items:center;border:0;background:none;font:inherit;font-size:13.5px;color:#6f676c;padding:12px 0;min-height:44px;text-align:left;margin:0;cursor:pointer}
.s70foot{font-size:12px;color:#6f676c;margin:0 16px 6px;line-height:1.6}
.s70grp{display:flex;justify-content:space-between;align-items:center;margin:8px 0 2px}.s70grp .gt{font-size:12.5px;color:#6f676c;font-weight:700}
.s70sel{display:flex;gap:10px;align-items:center;padding:7px 8px;border:1.5px solid #e4dfe1;border-radius:10px;margin:5px 0;width:100%;background:#fff;font:inherit;color:inherit;text-align:left;min-height:44px;cursor:pointer}.s70sel.on{border-color:#D4003C;background:#fff8fa}.s70sel .pn{font-size:14px;flex:1}
.s70sel .tg{font-size:12.5px;border:1.5px solid #d6d0d3;color:#6f676c;border-radius:4px;padding:3px 10px;white-space:nowrap}.s70sel.on .tg{background:#D4003C;border-color:#D4003C;color:#fff;font-weight:700}
.s70pgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 4px}
.s70pc{border:1.5px solid #e4dfe1;border-radius:12px;padding:6px;font-size:12.5px;position:relative;min-width:0}.s70pc.on{border-color:#D4003C;background:#fff8fa}
.s70pc .pim{position:relative;background:#f6f3f1;border-radius:8px}.s70pc .pim img{width:100%;height:96px;object-fit:contain;display:block}
.s70pc .ck{position:absolute;right:5px;top:5px;width:22px;height:22px;border-radius:50%;background:#D4003C;color:#fff;font-size:13px;text-align:center;line-height:22px;font-weight:700}
.pin2{display:flex;align-items:center;gap:2px;margin:5px 0 2px;background:#fdf3d8;border-radius:10px;padding:1px 6px 1px 2px;width:fit-content;max-width:100%;font-size:11.5px;color:#2b2b2b}
.pin2 i{font-style:normal;width:16px;height:16px;border-radius:50%;background:#D4003C;color:#fff;font-size:10px;text-align:center;line-height:16px;font-weight:700;flex:none}.pin2 span{margin-left:3px}
.s70pc .pnm{display:block;font-size:13.5px;line-height:1.35}.s70pc small{display:block;color:#6f676c;font-size:11.5px;line-height:1.4;margin:2px 0 4px}
.ins{display:inline-block;border:1px solid #D4003C;color:#D4003C;border-radius:4px;font-size:10.5px;padding:0 4px;margin-top:2px}
.stp{display:flex;align-items:center;border:1.5px solid #e4dfe1;border-radius:8px;width:fit-content;margin:2px 0 6px}.stp button{width:44px;min-height:44px;text-align:center;font-size:17px;color:#4a4347;border:0;background:none;margin:0;padding:0;cursor:pointer}.stp b{min-width:24px;text-align:center}
.pact{display:flex;justify-content:space-between;margin-bottom:6px}.pact button{border:0;background:none;font:inherit;font-size:12.5px;color:#D4003C;font-weight:700;min-height:44px;padding:0 2px;margin:0;cursor:pointer}
.s70pc .tgl{display:block;width:100%;text-align:center;border-radius:8px;padding:5px;font:inherit;font-weight:700;border:1.5px solid #d6d0d3;color:#6f676c;background:#fff;min-height:44px;margin:0;cursor:pointer}.s70pc.on .tgl{background:#D4003C;border-color:#D4003C;color:#fff}
.s70md{position:absolute;inset:0;background:rgba(0,0,0,.45);z-index:45;display:flex;align-items:flex-end}.s70sh{background:#fff;border-radius:18px 18px 0 0;width:100%;padding:16px 18px 20px;box-sizing:border-box}
.s70kv{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #f0ece8;font-size:14px}.s70kv span{color:#6f676c}
.s70loc{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.s70loc button{border:1.5px solid #e4dfe1;border-radius:16px;padding:3px 10px 3px 4px;font:inherit;font-size:12.5px;display:flex;gap:4px;align-items:center;background:#fff;min-height:44px;margin:0;cursor:pointer;color:#2b2b2b}
.s70loc i{font-style:normal;width:18px;height:18px;border-radius:50%;background:#736b70;color:#fff;font-size:11px;line-height:18px;text-align:center;font-weight:700}.s70loc .on{border-color:#D4003C;color:#D4003C;background:#fff5f8}.s70loc .on i{background:#D4003C}
.s70th{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.s70th button{position:relative;border:2px solid transparent;border-radius:9px;padding:0;overflow:hidden;background:#eee;cursor:pointer;margin:0;min-height:44px}.s70th button.on{border-color:#D4003C}.s70th img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.s70th span{position:absolute;left:4px;bottom:4px;background:rgba(255,255,255,.9);border-radius:6px;font-size:12px;padding:1px 6px;color:#2b2b2b}
.s70big{aspect-ratio:4/3}.s70big>img,.s70big .cmpa>img{position:absolute;inset:0;width:100%!important;height:100%;object-fit:cover}.s70yb{position:absolute;border:3px solid #FFD43B;border-radius:6px;box-shadow:0 0 0 1px rgba(0,0,0,.35);pointer-events:none}
.s70wm{position:absolute;right:8px;top:40px;font-size:11.5px;background:rgba(0,0,0,.6);color:#fff;border-radius:8px;padding:2px 8px;pointer-events:none}.s70big .cmph span{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:#fff;color:#D4003C;font-weight:900;font-size:13px;line-height:34px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.3)}
.s70pos{margin-top:6px;font-size:13px;line-height:1.7}.s70pos .s70c{margin-right:6px}
.s70its{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.s70it{display:flex;flex-direction:column;align-items:center;gap:3px;border:1.5px solid #e4dfe1;border-radius:10px;background:#fff;padding:6px 4px;font:inherit;font-size:12.5px;color:#2b2b2b;cursor:pointer;margin:0;min-height:44px;text-align:center}.s70it img{width:44px;height:34px;object-fit:contain}.s70it.on{border-color:#D4003C;background:#fff8fa;color:#D4003C;font-weight:700}
.s70lk2{display:flex;justify-content:space-between;margin-top:6px}
.s70jm{display:flex;gap:8px;align-items:flex-start}.s70jm img{width:34px;height:34px;border-radius:50%;background:#fbf3e4;object-fit:contain;flex:none}.s70jm div{background:#f6f3f1;border-radius:4px 12px 12px 12px;padding:8px 10px;font-size:14px;line-height:1.6}
.s70qc{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.s70qc button{border:1.5px solid #e4dfe1;border-radius:16px;background:#fff;font:inherit;font-size:13px;padding:6px 11px;min-height:36px;cursor:pointer;margin:0;color:#2b2b2b}
.s70jf{display:flex;gap:6px}.s70jf input{flex:1;min-width:0;border:1.5px solid #ddd;border-radius:20px;padding:9px 12px;font:inherit;font-size:14px}.s70jf .btn{width:auto;margin:0;padding:0 16px;border-radius:20px}
.s70vid{position:relative;border-radius:10px;overflow:hidden;background:#111;margin:0 auto}.s70vid canvas{display:block;width:100%;height:auto;aspect-ratio:1280/1092}
.s70playbig{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:rgba(255,255,255,.92);pointer-events:none}.s70playbig:after{content:"";position:absolute;left:23px;top:17px;border-left:18px solid #D4003C;border-top:12px solid transparent;border-bottom:12px solid transparent}
.s70tl{position:relative;margin:14px 0 2px}.s70seg{position:relative;display:flex;gap:3px;height:6px}.s70seg>span{flex:1;background:#e4dfe1;border-radius:3px;overflow:hidden}.s70seg i{display:block;height:100%;background:#D4003C}
.s70knob{position:absolute;top:-6px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#fff;border:3px solid #D4003C;box-sizing:border-box;left:0;pointer-events:none}
.s70tl input[type=range]{position:absolute;left:0;top:-12px;width:100%;height:30px;opacity:0;margin:0;cursor:pointer}.s70tl:focus-within{outline:3px solid #FDE7EC;outline-offset:6px}
.s70tln{display:flex;margin-top:8px}.s70tln span{flex:1;text-align:center;font-size:11px;font-weight:700;color:#6f676c}
.s70ctl{display:flex;justify-content:space-between;align-items:center;margin-top:4px;gap:8px}.s70pl{border:1.5px solid #D4003C;color:#D4003C;background:#fff;border-radius:8px;font:inherit;font-weight:700;min-height:44px;padding:0 18px;margin:0;cursor:pointer}.s70pl.on{background:#D4003C;color:#fff}.s70tm{font-size:12px;color:#6f676c}
.s70chap{display:flex;flex-direction:column;gap:2px;margin-top:6px}.s70chap button{display:flex;gap:6px;align-items:center;font:inherit;font-size:13.5px;padding:3px 0;color:#4a4347;border:0;background:none;text-align:left;min-height:44px;margin:0;cursor:pointer}
.s70chap small{color:#6f676c;font-size:12px;margin-left:auto;text-align:right}
.s70chap i{font-style:normal;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid #d6d0d3;color:#736b70;font-size:11px;line-height:16px;text-align:center;font-weight:700;box-sizing:border-box;flex:none}
.s70chap .d i{background:#D4003C;border-color:#D4003C;color:#fff}.s70chap .a{color:#D4003C;font-weight:700}.s70chap .a i{background:#fff;color:#D4003C;border-color:#D4003C;box-shadow:0 0 0 3px #FDE7EC}
.s70line{font-size:13.5px;line-height:1.6;background:#fbf6ee}.s70line2{display:flex;gap:10px;align-items:center;background:#fbf6ee}.s70line2 img{width:80px;height:60px;border-radius:8px;object-fit:cover}.s70line2 div{font-size:13.5px;line-height:1.55}
.s70pr{display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #f1eeec;font-size:14.5px}.s70pr img{width:36px;height:36px;border-radius:8px;object-fit:cover;background:#f6f3f1}.s70pr small{display:block;color:#6f676c;font-size:12px}.s70pr b{margin-left:auto}
.s70pr>span:nth-child(2){flex:1}.s70tot{display:flex;justify-content:space-between;padding:8px 0 2px;font-size:15px}.s70tot.sm{font-size:12.5px;color:#6f676c;padding-top:0}.s70sum{color:#D4003C;font-size:18px}
.s70opt{display:flex;gap:10px;align-items:flex-start;border:1.5px solid #e4dfe1;border-radius:4px;padding:9px 10px;margin-bottom:8px;width:100%;background:#fff;font:inherit;color:inherit;text-align:left;min-height:48px;cursor:pointer}.s70opt.on{border-color:#D4003C;background:#fff8fa}
.s70opt b{font-size:15px;display:block}.s70opt small{display:block;color:#6f676c;font-size:12px}.s70opt .rd{width:18px;height:18px;border-radius:50%;border:2px solid #d6d0d3;flex:none;margin-top:2px;box-sizing:border-box}.s70opt.on .rd{border:6px solid #D4003C}
.s70opt .rec{margin-left:auto;border:1.5px solid #D4003C;color:#D4003C;font-size:11.5px;font-weight:700;padding:0 6px;border-radius:2px;white-space:nowrap;background:#fff}
@media (prefers-reduced-motion:reduce){.s70sc *{transition:none!important;animation:none!important}}`;
    document.head.appendChild(st);
  }
})();
