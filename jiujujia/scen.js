// 揪居家｜情境方案（x35）。12/04 使用者：全國電子官網 10 大分類 14,018 件商品照揪夜安的做法配成情境；
// 只有揪夜安開放，其他情境一律半遮罩灰底「功能擴展中，敬請期待」（不隨營運階段切換）。
// 商品與價格為全國電子官網 2026-12-04 售價；分類對照見 Sheets「揪居家四大場域×全國電子商品對照」的「情境分類對照」分頁。
(function () {
  const J = window.JJJ; if (!J) return;
  const { V, hdr } = J;
  const LAB = J.xpLabel || '功能擴展中，敬請期待';
  const $n = n => n.toLocaleString('en-US');
  const DOT = { r: '#D4003C', y: '#E0A030' };
  // img：[檔名, background-size, background-position]
  const SC = [
    { k: '揪夜安｜臥室、走道、浴室', t: '半夜起身，浴室又冷又滑', w: ['fall'], rm: 'bed', open: 1, img: ['plans/63_揪夜安_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '林媽媽半夜要上兩次廁所：床頭摸不到開關，浴室比臥室低 8 度，洗完手地上一攤水。', lt: 'r', risk: '夜間如廁跌倒',
      sec: [['起身感應與呼叫鈴', [['感應夜燈、動作感應器、全彩球泡、床邊呼叫鈴（每一組都有）', null]]],
        ['標準安裝包', [['Panasonic 30 型浴室暖風機', 11650, '', { img: 'pk/elife/x35d_暖風機_FV30BD1R_v1.jpg', m: 'FV-30BD1R', no: '2161111' }], ['舞光 30W 雲朵吸頂燈（臥室換裝）', 1110, '', { img: 'pk/elife/x35d_吸頂燈_DCEN30WR2_v1.jpg', m: 'D-CEN30WR2', no: '2155346' }]]],
        ['加裝包', [['手易坊抗菌防滑超荷重扶手 52cm', 699, '', { img: 'pk/elife/x35d_扶手_5132-93_v1.jpg', m: '5132-93', no: '2162587' }], ['KEYTOSS 環保止滑墊', 139, '', { img: 'pk/elife/x35d_止滑墊_P5600_v1.jpg', m: 'P5600', no: '2117310' }], ['PHILIPS WiZ 全彩燈帶 2 米（門檻提示）', 1990, '', { img: 'pk/elife/x35d_燈帶_PW001_v1.jpg', m: 'PW001', no: '2121313' }]]],
        ['居家改善包', [['浴室止滑地板、床頭加裝開關', null]]]],
      rule: '半夜起身，感應器自動開燈；按床邊呼叫鈴，家中門鈴會響', n: 974, cats: '衛浴設備、免治便座、浴室暖風機、照明燈具' },
    { k: '揪食光｜廚房', t: '煮一鍋湯，人走開了', w: ['fire'], rm: 'kit', img: ['plans/63_揪食光_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '爸爸燉湯後回客廳看電視，一睡就是一小時。', lt: 'r', risk: '瓦斯爐沒防乾燒，長輩常忘記關火',
      sec: [['關懷設備', [['正德住宅用偵煙型火災警報器 RD-888', 480], ['PHILIPS WiZ 智慧插座', 799]]],
        ['標準安裝包', [['Panasonic IH 電磁爐 KY-T31（定時）', 2490], ['櫻花全白鐵安全爐 G632KS', 6460]]],
        ['加裝包', [['Fire Gone 滅火毯', 999], ['PROTENG 10 自動滅火管', 1900]]],
        ['居家改善包', [['流理台降低、抽油煙機高度調整', null]]]],
      rule: '住警器一響，不等回覆，立刻通知家人與就近聯絡人', n: 305, cats: '瓦斯爐、除油煙機、電磁爐、滅火器與防災商品' },
    { k: '揪食光｜三餐', t: '冰箱裡的菜放到壞', w: ['meal'], rm: 'kit', img: ['plans/63_揪食光_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '女兒每週帶菜回來，爸爸一個人吃不完，也不記得放了多久。', lt: 'y', risk: '獨居長輩三餐隨便吃，食物放到過期',
      sec: [['關懷設備', [['米家恆溫電水壺 1S（用電判斷有沒有開伙）', 699]]],
        ['標準安裝包', [['LG 243L 變頻雙門冰箱', 14500], ['Panasonic 桌上型淨水器 TK-CS500', 5190]]],
        ['加裝包', [['大同 6 人份電鍋', 2691], ['聲寶天廚 20L 微波爐', 1890]]],
        ['居家改善包', [['吊櫃下移，常用物品放在腰到肩', null]]]],
      rule: '到 13:00 電鍋和熱水壺都沒用電，語音問「吃飯了嗎？」', n: 2476, cats: '冰箱、電鍋、微波爐、淨水、熱水瓶、餐廚用具、鍋具' },
    { k: '揪清爽｜洗衣陽台', t: '寒流夜的熱水器，搬不動的濕衣服', w: ['co'], rm: 'ldy', img: ['plans/63_揪清爽_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '陽台加了窗戶，熱水器還是屋外型；媽媽每天把一籃濕衣服從洗衣機抱到陽台。', lt: 'r', risk: '一氧化碳風險；抱重物走過門檻',
      sec: [['關懷設備', [['正德一氧化碳及天然氣警報器 KN-COEG-3', 3200]]],
        ['標準安裝包', [['海爾智能恆溫強排熱水器 13L', 8500], ['歐蘭特電動曬衣機 OT-09-CL', 11800]]],
        ['加裝包', [['Panasonic 8 公斤電子式乾衣機', 10390], ['IRIS 室內 X 型曬衣架', 849]]],
        ['居家改善包', [['熱水器遷移、陽台地面防滑', null]]]],
      rule: '寒流日傍晚，語音提醒洗澡時打開陽台窗戶', n: 578, cats: '熱水器、電動曬衣機、洗衣機、乾衣機、衣物整燙' },
    { k: '揪團聚｜客廳', t: '午後客廳 33 度', w: ['heat'], rm: 'liv', img: ['shop/ar_room.jpg', 'cover', '50% 30%'],
      s: '媽媽怕費電不開冷氣，下午在沙發上睡著。', lt: 'y', risk: '夏天室溫常超過 30°C，又不開冷氣',
      sec: [['關懷設備', [['Xiaomi 電子溫濕度計 Pro', 599]]],
        ['標準安裝包', [['變頻冷暖分離式冷氣（依坪數）', 13900, '起']]],
        ['加裝包', [['元山 8 吋循環扇', 1071], ['PHILIPS 8 合 1 萬用遙控器', 449]]],
        ['居家改善包', [['沙發旁扶手、客廳照明線路', null]]]],
      rule: '室溫 30°C 以上持續 1 小時，語音提醒開冷氣、喝水', n: 1148, cats: '冷氣（各品牌、各坪數）、移動式空調、電風扇' },
    { k: '揪團聚｜客廳', t: '孫子視訊，媽媽接不起來', w: ['contact'], rm: 'liv', img: ['plans/63_揪團聚_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '手機字太小、常沒電；電視聲音越開越大，視訊時還是聽不清楚。', lt: 'y', risk: '家人聯絡不上，就會擔心',
      sec: [['關懷設備', [['Panasonic 大字鍵數位無線電話', 1990]]],
        ['標準安裝包', [['iPad A16 11 吋（客廳視訊，到府設定大字）', 14155], ['SHARP 43 型 4K 液晶顯示器', 8888]]],
        ['加裝包', [['SKYWORTH 藍芽聲霸 Soundbar', 4880], ['Xiaomi 磁吸行動電源', 499]]],
        ['居家改善包', [['電視牆插座與線路收整', null]]]],
      rule: '視訊響 3 次沒接，改撥家中電話', n: 3339, cats: '手機、平板、穿戴、電視、家庭劇院、卡拉 OK、耳機與喇叭' },
    { k: '揪全家｜門口', t: '家人進得了門', w: ['contact'], rm: 'door', img: ['plans/63_揪全家_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '媽媽在家沒回電話，弟弟趕到門口，鑰匙卻在鄰居家。', lt: 'y', risk: '救援要找鑰匙，備用鑰匙放在別人家',
      sec: [['關懷設備', [['KINYO 遠距離無線門鈴（大鈴聲）', 249]]],
        ['標準安裝包', [['FAMMIX 六合一指紋 Wi-Fi 電子鎖', 8512]]],
        ['加裝包', [['Swann 智慧無線視訊門鈴（長輩同意才裝）', 3490]]],
        ['居家改善包', [['門檻斜坡、玄關扶手', null]]]],
      rule: '家人通知就近聯絡人時，同時傳一次性開門密碼', n: 111, cats: '電子鎖、門鈴、攝影機與監控、安全防身' },
    { k: '揪全家｜健康', t: '每天早上量血壓', w: ['health'], rm: 'bed', img: ['plans/63_揪全家_情境_無字_v1.jpg', 'cover', '50% 50%'],
      s: '醫生要媽媽每天量，紀錄本常常空白，回診說不清楚。', lt: 'y', risk: '量測紀錄斷斷續續',
      sec: [['關懷設備', [['OMRON 藍牙手臂式血壓計 HEM-7157T', 2280]]],
        ['加裝包', [['OMRON 體脂計', 1880], ['高島氣壓按摩器', 1980]]],
        ['居家改善包', [['床邊量測桌與插座位置', null]]]],
      rule: '連續 3 天沒量，門市店員打電話關心；只記錄，不做診斷', n: 517, cats: '血壓計、體重計、醫療用品、按摩、養生保健' },
    { k: '揪全家｜季節', t: '寒流與梅雨，臥室最難熬', w: ['heat'], rm: 'bed', img: ['shop/room_plate.jpg', 'cover', '50% 55%'],
      s: '寒流時電暖器被推到床邊；梅雨季衣櫃有霉味，媽媽咳了兩週。', lt: 'r', risk: '電暖器靠近棉被；濕度長期偏高',
      sec: [['關懷設備', [['Xiaomi 電子溫濕度計 Pro（臥室）', 599]]],
        ['標準安裝包', [['聲寶人體感知陶瓷電暖器（沒人自動關）', 1490], ['日立除濕機 9L', 8541]]],
        ['加裝包', [['北方雙人恆溫電熱毯', 1290], ['IRIS 雙筒強力烘被機', 3629]]],
        ['居家改善包', [['臥室專用插座迴路、牆面防霉', null]]]],
      rule: '寒流日 21:00 提醒電暖器離床一公尺；濕度連 3 天超過 75% 提醒除濕', n: 745, cats: '電暖器、電熱毯、烘被機、除濕機、清淨機、寢具' },
    { k: '揪全家｜日常省力', t: '彎腰拖地，閃到腰', w: ['effort'], rm: 'liv', img: ['plan.jpg', 'cover', '50% 50%'],
      s: '媽媽每天跪著擦地、拉延長線接電暖器，上週起身時腰一閃，躺了三天。', lt: 'y', risk: '彎腰、跪地、絆到延長線',
      sec: [['標準安裝包', [['Xiaomi 掃拖機器人 H40（師傅到府設定路線）', 6499], ['PHILIPS 4 開 4 插延長線（沿牆固定）', 699]]],
        ['加裝包', [['Panasonic 雙負離子吹風機', 1590], ['Panasonic 音波電動牙刷', 1990]]],
        ['居家改善包', [['移除小門檻、增設插座', null]]]],
      rule: '不錄影；清掃時間避開長輩起身時段', n: 1357, cats: '掃拖機器人、吸塵器、清潔、延長線、收納、吹風機、牙刷' }
  ];
  window.JJJSC = SC; // 12/07 S26：全部服務的「幫我挑」與各方案頁的相關情境讀這份
  const card = c => {
    const masked = !c.open;
    const rows = c.sec.map(([sn, its]) => `<div class="zs"><div class="zsh">${sn}</div>${its.map(([n, p, sfx]) => `<div class="zi"><span>${n}</span><b>${p == null || !c.open ? '' : '$' + $n(p) + (sfx ? ' ' + sfx : '')}</b></div>`).join('')}</div>`).join('');
    const tot = c.sec.reduce((a, [, its]) => a + its.reduce((b, [, p]) => b + (p || 0), 0), 0);
    const act = c.open
      ? `<div class="zact"><button class="btn" data-go="b1">免費居家診斷</button><button class="btn ghost" data-go="plan">看組合包與方案</button></div>`
      : `<div class="zact"><button class="btn ghost" data-zp="notify">開放時通知我</button></div>`;
    return `<div class="card zc${masked ? ' xp' : ''}"><div class="zim" style="background:#EEE url(home/${c.img[0]}) ${c.img[2]}/${c.img[1]} no-repeat"></div><div class="zb">
      <div class="zk">${c.k}${c.open ? '<span class="zop">試點開放</span>' : ''}</div><div class="zt">${c.t}</div><p class="zd">${c.s}</p>
      <div class="zr"><i style="background:${DOT[c.lt]}"></i>${c.risk}</div>${rows}
      <div class="zru"><b>${c.open ? '使用方式' : '關懷規則'}</b>${c.rule}</div><div class="zcv">涵蓋 ${$n(c.n)} 件商品：${c.cats}</div>
      ${c.open ? `<div class="zsum"><span>商品合計</span><b>$${$n(tot)}${c.sec.some(([, its]) => its.some(i => i[2])) ? ' 起' : ''}</b></div>` : ''}${act}</div>${masked ? `<span class="xpl">${LAB}</span>` : ''}</div>`;
  };
  if (!document.getElementById('zcCss')) {
    const s = document.createElement('style'); s.id = 'zcCss'; s.textContent = `
.zc{padding:0!important;overflow:hidden;margin:0 20px 14px!important}.zim{height:140px}
.zb{padding:12px 14px 14px}.zk{font-size:12px;color:#A3002E;font-weight:700;display:flex;align-items:center;gap:6px}.zop{background:#E9F5EE;color:#2E7D57;border-radius:999px;padding:1px 8px;font-size:11px}
.zt{font-size:19px;font-weight:800;margin:2px 0 4px;color:#222}.zd{margin:0 0 8px;color:#555;font-size:13.5px;line-height:1.55}
.zr{display:flex;align-items:center;gap:6px;font-size:13px;background:#F7F4F1;border-radius:8px;padding:6px 10px;margin-bottom:8px}.zr i{width:11px;height:11px;border-radius:50%;flex:none}
.zs{border-top:1px solid #EEE;padding:6px 0}.zsh{font-size:12px;font-weight:800;color:#5C5650;margin-bottom:2px}
.zi{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;line-height:1.6}.zi b{white-space:nowrap;font-weight:700}
.zru{font-size:13px;color:#444;border-top:1px solid #EEE;padding-top:6px}.zru b{display:block;font-size:12px;color:#5C5650}
.zcv{font-size:12px;color:#777;margin-top:6px;line-height:1.5}
.zsum{display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid #DDD;font-size:13.5px}.zsum b{color:#D4003C;font-size:15px}
.zact{display:flex;gap:8px;margin-top:10px}.zact .btn{flex:1;margin:0}
.zt2{position:relative;overflow:hidden}.zti{display:block;width:100%;aspect-ratio:16/9;border-radius:8px}.tplg.zg1{grid-template-columns:1fr}.tplg.zg1 .zti{aspect-ratio:16/9}.zt2.on1{border-color:#E8E4E0}
.zt2.xp>.xpl{font-size:11.5px;padding:3px 9px}
.zsrch{position:relative;margin:0 20px 8px}.zsrch input{width:100%;box-sizing:border-box;border:1px solid #DDD;border-radius:20px;padding:10px 38px 10px 14px;font:inherit;font-size:.95em;background:#fff}.zsrch button{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:#EEE;border-radius:50%;width:24px;height:24px;color:#666;cursor:pointer}
.zhot{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 20px 6px;font-size:.82em;color:#888}.zhot button{border:1px solid #E2DDD8;background:#fff;border-radius:14px;padding:3px 10px;font:inherit;color:#555;cursor:pointer}
.zbar3{grid-template-columns:1fr 1fr 1fr!important}.zlink{border:0;background:none;color:var(--brand,#D4003C);font:inherit;padding:0;cursor:pointer}`;
    document.head.appendChild(s);
  }
  // 12/04 第3版：照「選擇格局公版」補齊「幫我挑」（3 題問卷 → 推薦）與「自己篩選」（搜尋、篩選、排序、已套用條件），
  // 結果分「已開放（1）」「陸續開放（9）」，陸續開放先列 4 張、其餘「查看更多」；點卡片看完整情境（x35d）。
  const S = J.S, esc = J.esc || (x => x);
  const FIELD = c => c.k.split('｜')[0];
  const tot = c => c.sec.reduce((a, [, its]) => a + its.reduce((b, [, p]) => b + (p || 0), 0), 0);
  const text = c => [c.k, c.t, c.s, c.risk, c.cats, c.rule, ...c.sec.flatMap(([n, its]) => [n, ...its.map(i => i[0])])].join(' ');
  SC.forEach((c, i) => { c.i = i; c.f = FIELD(c); c.tot = tot(c); c.txt = text(c); });
  const BUD = [['s', '1 萬以內', c => c.tot < 10000], ['m', '1～2 萬', c => c.tot >= 10000 && c.tot <= 20000], ['l', '2 萬以上', c => c.tot > 20000]];
  const GROUPS = {
    f: { name: '場域', subs: [['f', '場域', ['揪夜安', '揪食光', '揪清爽', '揪團聚', '揪全家'].map(x => [x, x]), c => c.f]] },
    c: { name: '風險與預算', subs: [['lt', '風險燈號', [['r', '紅燈（風險高）'], ['y', '黃燈']], c => c.lt], ['b', '商品參考價', BUD.map(([k, n]) => [k, n]), c => (BUD.find(b => b[2](c)) || [])[0]]] }
  };
  const SUBS = Object.values(GROUPS).flatMap(g => g.subs.map(x => ({ key: x[0], label: x[1], opts: x[2], val: x[3] })));
  const SORTS = [['rec', '推薦（風險高優先）'], ['n', '涵蓋商品多到少'], ['p', '參考價低到高']];
  const match = (c, f, skip) => SUBS.every(x => x.key === skip || !f[x.key] || x.val(c) === f[x.key]);
  const hit = (c, q) => !q || q.split(/\s+/).filter(Boolean).every(w => c.txt.toLowerCase().includes(w.toLowerCase()));
  const sortBy = (A, k) => A.slice().sort(k === 'n' ? (a, b) => b.n - a.n : k === 'p' ? (a, b) => a.tot - b.tot : (a, b) => (b.open || 0) - (a.open || 0) || (a.lt === 'r' ? 0 : 1) - (b.lt === 'r' ? 0 : 1) || a.i - b.i);
  const HOT = ['跌倒', '忘記關火', '電暖器', '血壓', '冷氣', '電子鎖'];
  const tile = c => `<button class="tplc zt2${c.open ? ' on1' : ' xp'}" data-scen="${c.i}"><span class="zti" style="background:#EEE url(home/${c.img[0]}) ${c.img[2]}/${c.img[1]} no-repeat"></span>
    <span class="tt"><b>${c.t}</b></span><span class="muted">${c.k}</span><span class="muted">涵蓋 ${$n(c.n)} 件商品${c.open ? `｜$${$n(c.tot)}${c.sec.some(([, its]) => its.some(x => x[2])) ? ' 起' : ''}` : ''}</span>${c.open ? '' : `<span class="xpl">${LAB}</span>`}</button>`;
  const lists = (L, keyMore) => {
    const O = L.filter(c => c.open), D = L.filter(c => !c.open), more = !S[keyMore] && D.length > 4;
    return `<div class="sec">已開放（${O.length}）</div>${O.length ? `<div class="tplg zg1">${O.map(tile).join('')}</div>` : '<div class="card muted">沒有符合的已開放情境。</div>'}
      ${D.length ? `<div class="tplhr"></div><div class="sec">陸續開放（${D.length}）</div><div class="tplg">${(more ? D.slice(0, 4) : D).map(tile).join('')}</div>${more ? `<button class="tplmore" data-scenmore="${keyMore}">查看更多（${D.length - 4}）▾</button>` : ''}` : ''}`;
  };
  // 幫我挑：3 題（擔心的事 → 待最久的地方 → 預算，預算放最後）
  const QS = [['w', '最擔心長輩哪一件事？', [['fall', '夜裡起床怕跌倒'], ['fire', '煮東西忘記關火'], ['meal', '三餐隨便吃'], ['co', '熱水器、洗衣曬衣'], ['heat', '太熱或太冷'], ['contact', '聯絡不上、進不了門'], ['health', '量血壓等健康紀錄'], ['effort', '打掃整理太吃力']]],
    ['rm', '長輩在家哪裡待最久？', [['bed', '臥室'], ['kit', '廚房'], ['liv', '客廳'], ['ldy', '陽台']]],
    ['b', '這次想先花多少？', [['s', '1 萬以內'], ['m', '1～2 萬'], ['l', '2 萬以上'], ['x', '還不確定']]]];
  const score = (c, q) => (c.w.includes(q.w) ? 3 : 0) + (c.rm === q.rm ? 2 : 0) + (q.b && q.b !== 'x' && BUD.find(b => b[0] === q.b)[2](c) ? 1 : 0);
  function pickView() {
    const q = S.scQ || (S.scQ = { w: '', rm: '', b: '' });
    if (S.scStep !== 2) {
      const ok = q.w && q.rm && q.b;
      return `<div class="tplstep">第 1 步／共 2 步｜說說${(S.ctx && S.ctx.elder) || '長輩'}家的狀況</div>
        ${QS.map(([k, t, o], i) => `<div class="card"><div class="tplqn"><i>${i + 1}</i>${t}</div><div class="tplops">${o.map(([v, n]) => `<button data-scq="${k}|${v}" aria-pressed="${q[k] === v}" class="${q[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`).join('')}
        <div class="pad" style="padding-bottom:24px"><button class="btn" data-screc="1" ${ok ? '' : 'disabled'}>看推薦</button></div>`;
    }
    const R = SC.slice().sort((a, b) => score(b, q) - score(a, q) || (b.open || 0) - (a.open || 0) || a.i - b.i), P = R[0], also = R.slice(1, 3);
    const alt = !P.open ? SC.find(c => c.open) : null;
    return `<div class="tplstep">第 2 步／共 2 步｜最適合的情境</div>
      <div class="card tplrec"><b>最適合你家的是</b><div class="tplrecn">${P.t}</div><div class="muted">${P.k}｜${P.risk}</div>
        ${alt ? `<div class="tplnote" style="margin:8px 0">這個情境還沒開放，可以按「開放時通知我」；試點期先從「${alt.t}」開始。</div>` : ''}</div>
      <div class="tplg ${P.open ? 'zg1' : ''}" style="margin-bottom:10px">${tile(P)}${alt ? tile(alt) : ''}</div>
      <div class="sec">也可以看看</div><div class="tplg">${also.map(tile).join('')}</div>
      <div class="pad" style="padding-bottom:24px"><div class="tpllinks"><button data-scredo="1">‹ 重新回答</button><button data-scmode="filter">自己篩選全部 ${SC.length} 個 ›</button></div></div>`;
  }
  function filterView() {
    const f = S.scF || (S.scF = {}), qy = S.scS || '', so = S.scSort || 'rec';
    const L = sortBy(SC.filter(c => match(c, f) && hit(c, qy)), so);
    const nOn = g => g === 'sort' ? (so !== 'rec' ? 1 : 0) : GROUPS[g].subs.filter(x => f[x[0]]).length;
    const bar = `<div class="tplbar zbar3">${[...Object.keys(GROUPS), 'sort'].map(g => { const nm = g === 'sort' ? '排序' : GROUPS[g].name; return `<button data-scsh="${g}" class="${nOn(g) ? 'on' : ''}">${nm}${nOn(g) && g !== 'sort' ? `<i class="n">${nOn(g)}</i>` : ''}</button>`; }).join('')}</div>`;
    const set = SUBS.filter(x => f[x.key]);
    const chips = set.length || qy ? `<div class="tplap"><div class="tplaps">${qy ? `<button data-scx="q">「${esc(qy)}」 ×</button>` : ''}${set.map(x => `<button data-scx="${x.key}">${x.opts.find(o => o[0] === f[x.key])[1]} ×</button>`).join('')}</div><button class="clr" data-scx="all">清除全部</button></div>` : '';
    const srch = `<div class="zsrch"><input id="scS" type="text" enterkeyhint="search" placeholder="搜尋情境或商品，例如：電暖器、跌倒" value="${esc(qy)}" aria-label="搜尋情境或商品">${qy ? '<button data-scx="q" aria-label="清除搜尋">×</button>' : ''}</div>
      ${qy ? '' : `<div class="zhot"><span>常搜尋</span>${HOT.map(h => `<button data-schot="${h}">${h}</button>`).join('')}</div>`}`;
    const note = `<div class="tplsort">${SORTS.find(x => x[0] === so)[1]}｜共 ${L.length} 個情境</div>`;
    const body = L.length ? lists(L, 'scMoreF') : `<div class="card muted">找不到符合「${esc(qy) || '這些條件'}」的情境。試試「常搜尋」的字，或<button class="zlink" data-scx="all">清除全部條件</button>。</div>`;
    let sheet = '';
    if (S.scSheet) {
      const g = S.scSheet;
      const inner = g === 'sort'
        ? `<div class="tplops" style="flex-direction:column;align-items:stretch">${SORTS.map(([k, n]) => `<button data-scsort="${k}" class="${so === k ? 'on' : ''}" aria-pressed="${so === k}">${n}</button>`).join('')}</div>`
        : GROUPS[g].subs.map(([k, lab, opts]) => `<div class="tplsg">${lab}</div><div class="tplops">${opts.map(([v, n]) => { const c = SC.filter(x => match(x, f, k) && hit(x, qy) && SUBS.find(s => s.key === k).val(x) === v).length; return `<button data-scf="${k}|${v}" aria-pressed="${f[k] === v}" class="${f[k] === v ? 'on' : ''}" ${c || f[k] === v ? '' : 'disabled'}>${n}<em>（${c}）</em></button>`; }).join('')}</div>`).join('');
      sheet = `<div class="tplsbg" data-scsh="close"></div><div class="tplsheet" role="dialog" aria-label="${g === 'sort' ? '排序' : GROUPS[g].name}"><div class="grab"></div><b>${g === 'sort' ? '排序' : GROUPS[g].name}</b>${inner}
        <div class="tplsbtn">${g === 'sort' ? '' : `<button class="btn ghost" data-scsclr="${g}">清除</button>`}<button class="btn" data-scsh="close">看 ${L.length} 個結果</button></div></div>`;
    }
    return `${srch}${bar}${chips}${note}${body}${sheet}`;
  }
  V.x35 = () => {
    const mode = S.scMode || 'pick';
    return `${hdr('情境方案')}<div class="scroll" style="padding-top:12px">
      <div class="tplmode" role="tablist">${[['pick', '幫我挑'], ['filter', '自己篩選']].map(([k, n]) => `<button role="tab" data-scmode="${k}" aria-selected="${mode === k}" class="${mode === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${mode === 'pick' ? pickView() : filterView()}</div>`;
  };
  // S54：開放的情境（揪夜安）改成正式方案頁版型（大圖、規格表、展開區塊、固定底欄）；陸續開放的維持原本的遮罩小卡
  // S59：揪夜安組合包（一次付清、不收月費）。商品與價格同線上購物（shop.js），官網價 2026-12-13
  const E59 = 'pk/elife/';
  const IT59 = {
    light: { n: 'IRIS LED 造型感應燈（電池式）', md: 'BSL-SMSP｜商品編號 2165872', p: 597, img: E59 + 'x35d_感應燈_BSL-SMSP_v1.jpg', ft: '人體感應自動亮燈｜高亮、低亮兩段調光｜乾電池供電，免插電、免配線' },
    strip: { n: 'PHILIPS WiZ 全彩燈帶 2 米', md: 'PW001｜商品編號 2121313', p: 1990, img: E59 + 'x35d_燈帶_PW001_v1.jpg', ft: '全彩 1600 萬色｜可自由剪裁｜Wi‑Fi＋藍牙連線' },
    mat: { n: 'KEYTOSS 專利環保止滑墊', md: 'P5600｜商品編號 2117310', p: 139, img: E59 + 'x35d_止滑墊_P5600_v1.jpg', ft: 'SGS 無毒認證｜可自然分解｜親膚' },
    rail: { n: '手易坊 抗菌防滑超荷重扶手 52cm', md: '5132-93｜商品編號 2162587', p: 699, img: E59 + 'x35d_扶手_5132-93_v1.jpg', ft: '耐腐蝕、耐重｜抗菌表層｜防滑握持' },
    wizsensor: { n: 'PHILIPS WiZ 動作感應器', md: 'PW007｜商品編號 2121312', p: 999, img: E59 + 'x35d_動作感應器_PW007_v1.jpg', ft: '有人走過自動開燈、人走即暗｜探測距離 3 米｜2 顆鹼性電池' },
    wizbulb: { n: '飛利浦照明 WiZ 全彩球泡', md: 'PW004｜商品編號 2121357', p: 799, img: E59 + 'x35d_球泡_PW004_v1.jpg', ft: 'Wi‑Fi 直連免網關｜App 調色 1600 萬色｜806 流明、7.5W' },
    callbell: { n: 'KINYO 直流式遠距離無線門鈴（床邊呼叫鈴）', md: 'DB-371｜商品編號 2107531', p: 249, img: E59 + 'x35d_呼叫鈴_DB-371_v1.jpg', ft: '超高頻設計，空間穿透力高｜按下後在家裡響，給同住家人或鄰居' },
  };
  const CARE59 = ['wizsensor', 'wizbulb', 'callbell'];
  // 組合價 ＝ 商品合計 9 折後取 99 結尾，再加扶手師傅安裝 800；師傅到府設定原價 500 組合包免收
  const B59 = [
    { n: '夜燈組', d: '感應夜燈 ×3＋起身感應與呼叫鈴', items: [['light', 3]], orig: 4338, off: 439, price: 3399, inst: 0, rent: 149 },
    { n: '夜燈＋防滑組', d: '夜燈組，再加 WiZ 燈帶 2 米、浴室止滑墊', items: [['light', 3], ['strip', 1], ['mat', 1]], orig: 6467, off: 668, price: 5299, inst: 0, rent: 229 },
    { n: '夜燈＋防滑＋扶手組', d: '夜燈＋防滑組，再加浴室扶手（含師傅安裝）', items: [['light', 3], ['strip', 1], ['mat', 1], ['rail', 1]], orig: 7966, off: 667, price: 6799, inst: 800, rent: 289 },
  ];
  const sel59 = () => (S.s59b == null ? 2 : S.s59b);
  const fo59 = () => (S.s59f || (S.s59f = {}));
  const pr59 = (k, key, q, price, open, extra) => {
    const x = IT59[k], on = fo59()[key] != null ? fo59()[key] : open;
    return `<div class="s59pr" data-s59sku="${k}"><img src="${x.img}" alt="" width="48" height="48" loading="lazy"><div class="m"><div class="nm">${x.n}</div><div class="md">${x.md}</div>
      <div class="ac"><button type="button" data-s59f="${key}" aria-expanded="${!!on}">商品特色 ${on ? '▴' : '▾'}</button><button type="button" data-s59go="${k}">看商品頁 ›</button></div>${on ? `<div class="fx">${x.ft}</div>` : ''}</div><div class="pp">$${$n(price)}${q > 1 ? `<small>×${q}</small>` : ''}</div></div>`;
  };
  // S63：組合包細項（這一組包含、關懷設備、合計）抽成共用，家人 App 方案頁與門市店員報價頁（app.html a4）同一份
  const detail59 = (i, fold) => {
    const b = B59[i], merch = b.items.reduce((a, [k, q]) => a + IT59[k].p * q, 0) + CARE59.reduce((a, k) => a + IT59[k].p, 0);
    // S105：在揪夜安頁先收合，點開才看商品與商品頁連結（fold_inc／fold_care 存在 S.s59f）
    const op = (key) => !fold || !!fo59()[key], fb = (key, n) => fold ? `<button type="button" class="s59fold" data-s59f="${key}" aria-expanded="${op(key)}">${n} 件商品，點開看內容和商品頁<em>${op(key) ? '收合 ︿' : '展開 ⌄'}</em></button>` : '';
    return `<div class="s59box" data-s59inc="1"><b>這一組包含（${b.n}）</b>${fb('fold_inc', b.items.length)}${op('fold_inc') ? b.items.map(([k, q], n) => pr59(k, 'i_' + k, q, IT59[k].p, n === 0 && k === 'light' && !fold)).join('') : ''}</div>
      <div class="s59box" data-s59care="1"><b>起身感應與呼叫鈴（每一組都有）</b>${fb('fold_care', CARE59.length)}${op('fold_care') ? CARE59.map((k, n) => pr59(k, 'c_' + k, 1, IT59[k].p, n === 0 && !fold)).join('') : ''}
        ${op('fold_care') ? `<div class="rs" style="padding:8px 0">感應器和球泡需要家中有 Wi‑Fi，居家評估時由師傅確認；沒有 Wi‑Fi 可先不含（組合價減 $1,618），呼叫鈴、夜燈、防滑、扶手照裝。</div>` : ''}</div>
      <div class="s59box" data-s59sum="1"><div class="sum"><span>商品合計</span><span>$${$n(merch)}</span></div><div class="sum"><span>組合價折抵（3 件以上約 9 折）</span><span>－$${$n(b.off)}</span></div>${b.inst ? `<div class="sum"><span>扶手師傅安裝</span><span>＋$${$n(b.inst)}</span></div>` : ''}<div class="sum"><span>師傅到府設定 <s style="color:#999">$500</s></span><span>免收</span></div><div class="sum t"><span>組合價</span><span style="color:#D4003C">$${$n(b.price)}</span></div></div>`;
  };
  J.bundleDetail = i => `<div class="s59 s63dt" data-s63detail="1">${detail59(i)}</div>`;
  J.bundleCount = i => B59[i].items.length + CARE59.length;
  // S93-12：加購、陸續開放改成和「不包含與加價條件」同一種展開列（planPage 放進同一張 s54acc）
  const addOn59 = () => {
    const volts = [['110V', 'FV-30BD1R', '2161111', '無線遙控器｜12 項安全設計｜陶瓷加熱器｜直流馬達'], ['220V', 'FV-30BD1W', '2161110', '無線遙控器｜12 項安全設計｜乾燥烘衣｜定時功能']], vi = S.s59v | 0, vf = fo59().heater != null ? fo59().heater : false;
    const lampBk = fo59().lampbk != null ? fo59().lampbk : true, lampFt = fo59().lampft || false;
    return `<div class="s59addw" data-s59add="1">
        <div class="s59pr" data-s59sku="heater"><img src="${E59}x35d_暖風機_FV30BD1R_v1.jpg" alt="" width="48" height="48" loading="lazy"><div class="m"><div class="nm">Panasonic 30 型浴室暖風機</div><div class="md">${volts[vi][0]} ${volts[vi][1]}｜商品編號 ${volts[vi][2]}</div>
          <div class="s59seg" data-s59volt="1">${volts.map((v, k) => `<button type="button" data-s59v="${k}" aria-pressed="${k === vi}" class="${k === vi ? 'on' : ''}">${v[0]}</button>`).join('')}</div>
          <div class="ac"><button type="button" data-s59f="heater" aria-expanded="${!!vf}">商品特色 ${vf ? '▴' : '▾'}</button><button type="button" data-s59go="heater">看商品頁 ›</button></div>${vf ? `<div class="fx">${volts[vi][3]}</div>` : ''}</div><div class="pp">$11,650<small>兩種電壓同價</small></div></div>
        <div class="s59pr s59lamp" data-s59sku="ceiling"><img src="${E59}x35d_吸頂燈_DCEN30WR2_v1.jpg" alt="" width="48" height="48" loading="lazy"><div class="m"><div class="nm">舞光 30W 雲朵吸頂燈</div><div class="md">D-CEN30WR2｜商品編號 2155346</div>
          <div class="ac"><button type="button" data-s59f="lampbk" aria-expanded="${lampBk}">價格明細 ${lampBk ? '▴' : '▾'}</button><button type="button" data-s59f="lampft" aria-expanded="${lampFt}">商品特色 ${lampFt ? '▴' : '▾'}</button><button type="button" data-s59go="ceiling">看商品頁 ›</button></div>${lampFt ? '<div class="fx">通過 CNS 認證｜無藍光危害｜高光效 100LM/W</div>' : ''}</div><div class="pp">$1,910<small>含安裝</small></div>
          ${lampBk ? '<div class="bk" data-s59bk="1"><div><span>吸頂燈</span><span>$1,110</span></div><div><span>師傅安裝</span><span>$800</span></div><small>第二盞起安裝 $600</small></div>' : ''}</div></div>`;
  };
  const soon59 = () => {
    const hid = (n, d, on) => `<div class="s59c s59dev" data-s59dev="1"><span class="m"><b>${n}</b><small>${d}</small></span></div>`;
    return `<div class="s59soon" data-s59soon="1">
      ${[['揪夜安安心會員', '每月收費：設備保養、耗材換新、會員價'], ['保全加購', '與保全合作，24 小時有人回應'], ['居家安全規劃', '1966 長照特約，協助申請補助'], ['選配：門口影像', '長輩同意才裝；只看門口、不錄臥室與浴室、可隨時關閉、家人看得到誰看過']].map(([n, d]) => hid(n, d)).join('')}
    </div>`;
  };
  // S105：原方案專區的長輩家公版平面圖搬到「選組合」最上方；每個點的件數跟著選的組合變
  const plan59 = (i) => {
    const SH = window.JJJSHOP; if (!SH || !SH.NIGHT) return '';
    const N = SH.NIGHT, has = new Set(B59[i].items.map(x => x[0]).concat(CARE59)), per = [1, 2, 3].map(n => N.items.filter(x => has.has(x.sku) && x.pin.includes(n)).length);
    const en = (S.ctx && S.ctx.elder) || '林媽媽';
    return `<div class="s59plan" data-s59plan="1"><div class="hd"><b>依${en}家評估</b><span>共 ${B59[i].items.length + CARE59.length} 件</span></div>
      <div class="scn"><img src="${N.img}" alt="長輩家公版：臥室、走道、浴室">${N.pins.map(([n, x, y], k) => `<div class="espin" style="left:${x}%;top:${y}%">${k + 1}<i><b>${n}</b><small>${per[k]} 件</small></i></div>`).join('')}</div>
      <div class="cap">長輩家公版｜臥室出門經走道約 4～5 公尺</div></div>`;
  };
  const bundle59 = (c) => {
    const i = sel59(), b = B59[i];
    return `<div class="s59" data-s59="1">${plan59(i)}
      <h3 style="margin-top:6px">選擇組合包</h3><div class="rs">一次付清，不收月費；3 件以上 9 折；師傅到府設定費 原價 $500（試點自訂），組合包免收</div>
      ${B59.map((x, k) => `<button type="button" class="s59c${k === i ? ' on' : ''}" data-s59b="${k}" aria-pressed="${k === i}"><i class="r"></i><span class="m"><b>${x.n}</b>${k === 2 ? '<span class="s59tag">評估建議</span>' : ''}<small>${x.d}</small></span><span class="p"><s>$${$n(x.orig)}</s><b>$${$n(x.price)}</b><small data-s63m="1">或每月 $${x.rent} × 24 期</small></span></button>`).join('')}
      ${detail59(i, true)}
      <div class="rs s59svc" data-s59svc="1" style="padding:10px 4px 0">其他服務：舊機回收，廢四機一對一免費回收（買一台收一台同類）；延長保固，冷氣已含 8 年，電視、小家電可加購。<br>使用方式：${c.rule}</div>
    </div>`;
  };
  if (!document.getElementById('s59Css')) {
    const st = document.createElement('style'); st.id = 's59Css'; st.textContent = `
.s59{margin:12px 16px 0}.s59 h3{font-size:1.05em;margin:0 0 2px}.s59 .rs{color:#6B6560;font-size:.86em}
.s59c{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;font:inherit;color:inherit;background:#fff;border:1.5px solid #E8E4E0;border-radius:14px;padding:12px;margin-top:10px}
.s59c.on{border-color:#D4003C;box-shadow:0 0 0 1px #D4003C inset}
.s59c i.r{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #BDB6B0;margin-top:2px;box-sizing:border-box}.s59c.on i.r{border:6px solid #D4003C}
.s59c .m{flex:1;min-width:0}.s59c b{display:block}.s59c small{display:block;color:#6B6560;font-size:.85em;margin-top:2px;line-height:1.45}
.s59c .p{text-align:right;flex:none}.s59c .p s{display:block;color:#9A938D;font-size:.82em}.s59c .p b{color:#D4003C}
.s59box{background:#fff;border-radius:14px;padding:6px 12px;margin-top:10px;font-size:.92em;line-height:1.5}.s59box>b{display:block;padding:6px 0 2px}
.s59pr{display:flex;gap:10px;padding:10px 0;border-top:1px solid #F0ECE8}.s59box>b+.s59pr{border-top:0}
.s59pr img{width:48px;height:48px;border-radius:8px;border:1px solid #eee;object-fit:contain;background:#fff;flex:none}
.s59pr .m{flex:1;min-width:0}.s59pr .nm{font-weight:600}.s59pr .md{font-size:.8em;color:#8A847F}
.s59pr .ac{display:flex;gap:14px;margin-top:4px;font-size:.84em;flex-wrap:wrap}.s59pr .ac button{border:0;background:none;padding:0;font:inherit;color:#444}.s59pr .ac button[data-s59go]{color:#D4003C}
.s59pr .fx{margin:6px 0 0;padding:8px 10px;background:#F7F5F2;border-radius:8px;font-size:.84em;color:#555}
.s59pr .pp{text-align:right;flex:none;font-size:.95em}.s59pr .pp small{display:block;color:#8A847F;font-size:.78em}
.s59seg{display:inline-flex;border:1px solid #D6D0CA;border-radius:8px;overflow:hidden;margin:8px 0 6px}.s59seg button{border:0;background:#fff;padding:3px 10px;font:inherit;font-size:.82em}.s59seg button.on{background:#D4003C;color:#fff}
.s59lamp{flex-wrap:wrap}.s59lamp .bk{flex-basis:100%;margin-left:58px;margin-top:2px;padding-top:6px;border-top:1px dashed #E0DAD4;font-size:.86em;color:#555}.s59lamp .bk div{display:flex;justify-content:space-between;padding:2px 0}.s59lamp .bk small{display:block;color:#9A938D;font-size:.9em;margin-top:2px}
.s59dev{filter:grayscale(1);opacity:.45}.s59hr{border-top:2px dashed #D6D6D6;margin:16px 0 8px}.s59sec{font-weight:700;margin-top:14px}
.x35tab{position:sticky;top:0;z-index:6;display:flex;background:#fff;border-bottom:1px solid #EEE8E6;margin-bottom:12px}.x35tab button{flex:1;width:auto;min-height:44px;margin:0;padding:0;border:0;border-bottom:2.5px solid transparent;background:none;font:inherit;font-size:14px;color:#6B6262;text-align:center}.x35tab button.on{color:#C8102E;font-weight:700;border-bottom-color:#C8102E}
.s59addw .s59pr:first-child{border-top:0}.s59soon{padding-bottom:10px}.s59soon .s59c:first-child{margin-top:0}
#view .scroll:has(> .x35bar){padding-bottom:16px!important}
.x35bar{flex-wrap:nowrap;gap:8px;padding:10px 14px 28px}.x35bar .s54bl b{font-size:17px}.x35bar .btn{padding:0 12px!important;font-size:14px;border-radius:22px}.x35bar .btn.ghost{background:#fff;color:#C8102E;border:1.5px solid #C8102E}
.scroll[data-x35k="0"]>:is([data-s59],[data-s54acc],[data-s54crev],[data-s93disc],[data-s54ask]){display:none!important}.scroll[data-x35k="1"]>:is([data-x35sec],.s54cap,.s54sec,[data-s54spec],[data-s54acc],[data-s54crev],[data-s93disc],[data-s54ask]){display:none!important}.scroll[data-x35k="2"]>:is([data-x35sec],.s54cap,.s54sec,[data-s54spec],[data-s59],[data-s54crev],[data-s93disc],[data-s54ask]){display:none!important}.scroll[data-x35k="3"]>:is([data-x35sec],.s54cap,.s54sec,[data-s54spec],[data-s59],[data-s54acc]){display:none!important}.x35pg{display:flex;justify-content:space-between;margin:28px 16px 84px;padding:12px 4px 0;border-top:1px solid #E5DED9}.x35pg button{border:0;background:none;padding:4px 0;font:inherit;font-size:13px;color:#8a8287;cursor:pointer;text-align:left}.x35pg button[data-x35nx]{text-align:right}.x35pg b{display:block;font-size:15px;color:#3D3A40;margin-top:2px}.x35pg button[data-x35nx] b{color:#D4003C}.s59plan{margin:4px 0 22px}.s59plan .hd{display:flex;justify-content:space-between;align-items:baseline}.s59plan .hd b{font-size:1.05em}.s59plan .hd span{font-size:.82em;color:#6f676c}.s59plan .scn{position:relative;margin-top:8px;border-radius:12px;overflow:hidden;background:#F4F1EC}.s59plan .scn img{width:100%;display:block}.s59plan .cap{font-size:.8em;color:#6f676c;padding:6px 2px 0}.s59plan .espin:nth-child(3) i{left:auto;right:30px}.s59tag{display:inline-block;margin:3px 0 1px;font-size:.78em;font-weight:700;color:#D4003C;border:1.5px solid #D4003C;border-radius:10px;padding:0 7px;line-height:1.6}.s59fold{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;margin:10px 0 4px;padding:8px 0 2px;border:0;border-top:1px solid #F0ECE8;background:none;font:inherit;font-size:.92em;color:#6f676c;cursor:pointer;text-align:left}.s59fold em{font-style:normal;font-weight:700;color:#D4003C;white-space:nowrap}
.s59 .sum{display:flex;justify-content:space-between;padding:4px 0;font-size:.9em}.s59 .sum.t{font-weight:700;border-top:1px solid #eee;padding-top:8px;margin-top:4px}`;
    document.head.appendChild(st);
  }
  // S93-12：頁內分頁（黏在頂列下方），點了跳到該段；滑動時亮目前那段
  const X35TAB = [['介紹', '[data-x35sec="0"]'], ['選組合', '[data-s59]'], ['說明', '[data-s54acc]'], ['評價', '[data-s54crev],[data-s54ask]']]; // 照頁面由上到下的順序
  // S105（12/18 K.Y. 選 A）：分頁切換成子頁，只顯示那一段；最後放上一段／下一段文字連結
  const X35N = X35TAB.map(x => x[0]);
  const x35on = (k) => document.querySelectorAll('#view [data-x35t]').forEach((b, n) => { b.classList.toggle('on', n === k); b.setAttribute('aria-selected', n === k); });
  const x35pg = (k) => `${k > 0 ? `<button type="button" data-x35t="${k - 1}" data-x35pv="1">上一段<b>‹ ${X35N[k - 1]}</b></button>` : '<span></span>'}${k < 3 ? `<button type="button" data-x35t="${k + 1}" data-x35nx="1">下一段<b>${X35N[k + 1]} ›</b></button>` : '<span></span>'}`;
  const x35go = (k) => { S.x35k = k; const sc = document.querySelector('#view .scroll'); if (!sc) return; sc.dataset.x35k = k; sc.scrollTop = 0; x35on(k); const pg = sc.querySelector('[data-x35pg]'); if (pg) pg.innerHTML = x35pg(k); };
  document.addEventListener('click', e => {
    const t = e.target.closest('#view [data-x35t]'); if (!t) return;
    x35go(+t.dataset.x35t);
  });
  const x35k = () => (S.x35k >= 0 && S.x35k <= 3 ? S.x35k : 0);
  const planPage = c => {
    const K = window.JJJS54, b = B59[sel59()];
    return `${hdr(c.k.split('｜')[0])}<div class="scroll" style="padding-top:0" data-x35k="${x35k()}">
      <div class="x35tab" data-x35tab="1" role="tablist">${X35TAB.map(([t], k) => `<button type="button" role="tab" data-x35t="${k}" class="${k === x35k() ? 'on' : ''}" aria-selected="${k === x35k()}">${t}</button>`).join('')}</div>
      <div class="s54hero" data-x35sec="0"><div style="height:190px;background:#EEE url(home/${c.img[0]}) ${c.img[2]}/${c.img[1]} no-repeat"></div></div><div class="s54cap">${K.CAP}</div>
      ${K.head(c.k, c.t, c.s)}
      ${K.spec([['預計施工時間', '約半天'], ['最快可預約', '12/16 起'], ['保固', '設備 5 年'], ['施工方式', '依項目：背膠或鑽孔，先報價經同意才施工']])}
      ${bundle59(c)}
      ${K.acc([['x_add', '加購（不算在組合包）', '暖風機、吸頂燈', addOn59()], ['x_soon', '陸續開放（4）', '安心會員、保全…', soon59()], ['x_exc', '不包含與加價條件', '需改電線或打孔 +300 起', '泥作、木作、油漆、隔間與電路重拉不包含。需鑽孔、插座要新增或移位、門檻要泥作，先報價經你同意才施工；需改電線或打孔 +300 起。'], ['x_flow', '服務流程', '', K.flow()], ['x_faq', '常見問題', '', K.faq()]])}
      <div class="card" data-s54ask="1" style="padding-top:2px;padding-bottom:2px"><button type="button" class="s54lk" data-s50="prodf|yna">賣場評價 4.5（26）<span>查看全部</span></button><button type="button" class="s54lk" data-s50="chatp|yna">問門市｜一對一私訊<span>王小明｜高雄民族店</span></button></div>
      <div class="x35pg" data-x35pg="1">${x35pg(x35k())}</div>
      ${K.bar(`<b data-s59bar="1">${S.s59b == null ? `組合價 $${$n(B59[0].price)} 起` : `組合價 $${$n(b.price)}`}</b>一次付清，不收月費`, '<button class="btn ghost" data-go="b1" data-x35diag="1">免費診斷</button><button class="btn" data-go="b4">請店員報價</button>').replace('class="s54bar"', 'class="s54bar x35bar"')}</div>`;
  };
  V.x35d = () => { const c = SC[S.scen | 0] || SC[0]; if (c.open && window.JJJS54) return planPage(c); return `${hdr(c.open ? '情境方案' : '情境方案（陸續開放）')}<div class="scroll" style="padding-top:12px">${card(c)}</div>`; };
  const rr = () => J.render();
  const keep59 = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; J.render(); const n = document.querySelector('#view .scroll'); if (n) n.scrollTop = y; };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-s59b],[data-s59v],[data-s59f],[data-s59go]'); if (!t) return;
    const d = t.dataset;
    if (d.s59b != null) { S.s59b = +d.s59b; return keep59(); }
    if (d.s59v != null) { S.s59v = +d.s59v; return keep59(); }
    if (d.s59f) { const f = fo59(), cur = f[d.s59f] != null ? f[d.s59f] : t.getAttribute('aria-expanded') === 'true'; f[d.s59f] = !cur; return keep59(); }
    if (d.s59go) { S.esp = d.s59go; S.esacc = {}; S.esvolt = d.s59go === 'heater' ? (S.s59v | 0) : 0; if (!S.me && S.guest) { S.stack.push('esprod'); J.render(); const sc = document.querySelector('#view .scroll'); if (sc) sc.scrollTop = 0; return; } return J.go('esprod'); } // S105：訪客也能從組合清單看商品頁
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-scen],[data-scenmore],[data-scmode],[data-scq],[data-screc],[data-scredo],[data-scsh],[data-scf],[data-scsclr],[data-scx],[data-scsort],[data-schot]'); if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.scen) { S.scen = +d.scen; return J.go('x35d'); }
    if (d.scenmore) { S[d.scenmore] = true; return rr(); }
    if (d.scmode) { S.scMode = d.scmode; S.scSheet = null; return rr(); }
    if (d.scq) { const [k, v] = d.scq.split('|'); S.scQ[k] = v; return rr(); }
    if (d.screc) { S.scStep = 2; return rr(); }
    if (d.scredo) { S.scStep = 1; return rr(); }
    if (d.scsh) { S.scSheet = d.scsh === 'close' ? null : d.scsh; return rr(); }
    if (d.scf) { const [k, v] = d.scf.split('|'); S.scF[k] = S.scF[k] === v ? '' : v; return rr(); }
    if (d.scsclr) { GROUPS[d.scsclr].subs.forEach(x => { S.scF[x[0]] = ''; }); return rr(); }
    if (d.scsort) { S.scSort = d.scsort; S.scSheet = null; return rr(); }
    if (d.schot) { S.scS = d.schot; return rr(); }
    if (d.scx) { if (d.scx === 'all') { S.scF = {}; S.scS = ''; } else if (d.scx === 'q') S.scS = ''; else S.scF[d.scx] = ''; return rr(); }
  });
  // 搜尋：輸入停 0.4 秒或按 Enter 才更新結果，更新後游標留在輸入框
  let tm = null;
  const apply = el => { S.scS = el.value.trim(); rr(); const n = document.getElementById('scS'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
  document.addEventListener('input', e => { if (e.target.id !== 'scS') return; clearTimeout(tm); const el = e.target; tm = setTimeout(() => apply(el), 400); });
  document.addEventListener('keydown', e => { if (e.target.id === 'scS' && e.key === 'Enter') { clearTimeout(tm); apply(e.target); } });
})();
