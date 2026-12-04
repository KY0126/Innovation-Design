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
    { k: '揪夜安｜臥室、走道、浴室', t: '半夜起身，浴室又冷又滑', open: 1, img: ['banners/j0.jpg', '205% auto', '100% 50%'],
      s: '林媽媽半夜要上兩次廁所：床頭摸不到開關，浴室比臥室低 8 度，洗完手地上一攤水。', lt: 'r', risk: '夜間如廁跌倒',
      sec: [['關懷設備', [['揪夜安套組：感應夜燈、門窗感測器、緊急按鈕、網關', null]]],
        ['標準安裝包', [['Panasonic 30 型浴室暖風機', 11650], ['舞光 30W 雲朵吸頂燈（臥室換裝）', 1110]]],
        ['加裝包', [['手易坊抗菌防滑超荷重扶手 52cm', 699], ['KEYTOSS 環保止滑墊', 139], ['PHILIPS WiZ 延伸燈帶（門檻提示）', 599]]],
        ['居家改善包', [['浴室止滑地板、床頭加裝開關', null]]]],
      rule: '浴室停留 30 分鐘先用燈光語音問長輩，沒回應才通知家人', n: 974, cats: '衛浴設備、免治便座、浴室暖風機、照明燈具' },
    { k: '揪食光｜廚房', t: '煮一鍋湯，人走開了', img: ['banners/j1.jpg', '205% auto', '100% 50%'],
      s: '爸爸燉湯後回客廳看電視，一睡就是一小時。', lt: 'r', risk: '瓦斯爐沒防乾燒，長輩常忘記關火',
      sec: [['關懷設備', [['正德住宅用偵煙型火災警報器 RD-888', 480], ['PHILIPS WiZ 智慧插座', 799]]],
        ['標準安裝包', [['Panasonic IH 電磁爐 KY-T31（定時）', 2490], ['櫻花全白鐵安全爐 G632KS', 6460]]],
        ['加裝包', [['Fire Gone 滅火毯', 999], ['PROTENG 10 自動滅火管', 1900]]],
        ['居家改善包', [['流理台降低、抽油煙機高度調整', null]]]],
      rule: '住警器一響，不等回覆，立刻通知家人與就近聯絡人', n: 305, cats: '瓦斯爐、除油煙機、電磁爐、滅火器與防災商品' },
    { k: '揪食光｜三餐', t: '冰箱裡的菜放到壞', img: ['banners/j1.jpg', '330% auto', '82% 70%'],
      s: '女兒每週帶菜回來，爸爸一個人吃不完，也不記得放了多久。', lt: 'y', risk: '獨居長輩三餐隨便吃，食物放到過期',
      sec: [['關懷設備', [['米家恆溫電水壺 1S（用電判斷有沒有開伙）', 699]]],
        ['標準安裝包', [['LG 243L 變頻雙門冰箱', 14500], ['Panasonic 桌上型淨水器 TK-CS500', 5190]]],
        ['加裝包', [['大同 6 人份電鍋', 2691], ['聲寶天廚 20L 微波爐', 1890]]],
        ['居家改善包', [['吊櫃下移，常用物品放在腰到肩', null]]]],
      rule: '到 13:00 電鍋和熱水壺都沒用電，語音問「吃飯了嗎？」', n: 2476, cats: '冰箱、電鍋、微波爐、淨水、熱水瓶、餐廚用具、鍋具' },
    { k: '揪清爽｜洗衣陽台', t: '寒流夜的熱水器，搬不動的濕衣服', img: ['banners/j3.jpg', '205% auto', '100% 50%'],
      s: '陽台加了窗戶，熱水器還是屋外型；媽媽每天把一籃濕衣服從洗衣機抱到陽台。', lt: 'r', risk: '一氧化碳風險；抱重物走過門檻',
      sec: [['關懷設備', [['正德一氧化碳及天然氣警報器 KN-COEG-3', 3200]]],
        ['標準安裝包', [['海爾智能恆溫強排熱水器 13L', 8500], ['歐蘭特電動曬衣機 OT-09-CL', 11800]]],
        ['加裝包', [['Panasonic 8 公斤電子式乾衣機', 10390], ['IRIS 室內 X 型曬衣架', 849]]],
        ['居家改善包', [['熱水器遷移、陽台地面防滑', null]]]],
      rule: '寒流日傍晚，語音提醒洗澡時打開陽台窗戶', n: 578, cats: '熱水器、電動曬衣機、洗衣機、乾衣機、衣物整燙' },
    { k: '揪團聚｜客廳', t: '午後客廳 33 度', img: ['shop/ar_room.jpg', 'cover', '50% 30%'],
      s: '媽媽怕費電不開冷氣，下午在沙發上睡著。', lt: 'y', risk: '夏天室溫常超過 30°C，又不開冷氣',
      sec: [['關懷設備', [['Xiaomi 電子溫濕度計 Pro', 599]]],
        ['標準安裝包', [['變頻冷暖分離式冷氣（依坪數）', 13900, '起']]],
        ['加裝包', [['元山 8 吋循環扇', 1071], ['PHILIPS 8 合 1 萬用遙控器', 449]]],
        ['居家改善包', [['沙發旁扶手、客廳照明線路', null]]]],
      rule: '室溫 30°C 以上持續 1 小時，語音提醒開冷氣、喝水', n: 1148, cats: '冷氣（各品牌、各坪數）、移動式空調、電風扇' },
    { k: '揪團聚｜客廳', t: '孫子視訊，媽媽接不起來', img: ['banners/j2.jpg', '205% auto', '100% 50%'],
      s: '手機字太小、常沒電；電視聲音越開越大，視訊時還是聽不清楚。', lt: 'y', risk: '家人聯絡不上，就會擔心',
      sec: [['關懷設備', [['Panasonic 大字鍵數位無線電話', 1990]]],
        ['標準安裝包', [['iPad A16 11 吋（客廳視訊，到府設定大字）', 14155], ['SHARP 43 型 4K 液晶顯示器', 8888]]],
        ['加裝包', [['SKYWORTH 藍芽聲霸 Soundbar', 4880], ['Xiaomi 磁吸行動電源', 499]]],
        ['居家改善包', [['電視牆插座與線路收整', null]]]],
      rule: '視訊響 3 次沒接，改撥家中電話', n: 3339, cats: '手機、平板、穿戴、電視、家庭劇院、卡拉 OK、耳機與喇叭' },
    { k: '揪全家｜門口', t: '家人進得了門', img: ['banners/j0_hall.jpg', 'cover', '50% 60%'],
      s: '媽媽在家沒回電話，弟弟趕到門口，鑰匙卻在鄰居家。', lt: 'y', risk: '救援要找鑰匙，備用鑰匙放在別人家',
      sec: [['關懷設備', [['KINYO 遠距離無線門鈴（大鈴聲）', 249]]],
        ['標準安裝包', [['FAMMIX 六合一指紋 Wi-Fi 電子鎖', 8512]]],
        ['加裝包', [['Swann 智慧無線視訊門鈴（長輩同意才裝）', 3490]]],
        ['居家改善包', [['門檻斜坡、玄關扶手', null]]]],
      rule: '家人通知就近聯絡人時，同時傳一次性開門密碼', n: 111, cats: '電子鎖、門鈴、攝影機與監控、安全防身' },
    { k: '揪全家｜健康', t: '每天早上量血壓', img: ['banners/j4.jpg', '205% auto', '100% 50%'],
      s: '醫生要媽媽每天量，紀錄本常常空白，回診說不清楚。', lt: 'y', risk: '量測紀錄斷斷續續',
      sec: [['關懷設備', [['OMRON 藍牙手臂式血壓計 HEM-7157T', 2280]]],
        ['加裝包', [['OMRON 體脂計', 1880], ['高島氣壓按摩器', 1980]]],
        ['居家改善包', [['床邊量測桌與插座位置', null]]]],
      rule: '連續 3 天沒量，門市店員打電話關心；只記錄，不做診斷', n: 517, cats: '血壓計、體重計、醫療用品、按摩、養生保健' },
    { k: '揪全家｜季節', t: '寒流與梅雨，臥室最難熬', img: ['shop/room_plate.jpg', 'cover', '50% 55%'],
      s: '寒流時電暖器被推到床邊；梅雨季衣櫃有霉味，媽媽咳了兩週。', lt: 'r', risk: '電暖器靠近棉被；濕度長期偏高',
      sec: [['關懷設備', [['Xiaomi 電子溫濕度計 Pro（臥室）', 599]]],
        ['標準安裝包', [['聲寶人體感知陶瓷電暖器（沒人自動關）', 1490], ['日立除濕機 9L', 8541]]],
        ['加裝包', [['北方雙人恆溫電熱毯', 1290], ['IRIS 雙筒強力烘被機', 3629]]],
        ['居家改善包', [['臥室專用插座迴路、牆面防霉', null]]]],
      rule: '寒流日 21:00 提醒電暖器離床一公尺；濕度連 3 天超過 75% 提醒除濕', n: 745, cats: '電暖器、電熱毯、烘被機、除濕機、清淨機、寢具' },
    { k: '揪全家｜日常省力', t: '彎腰拖地，閃到腰', img: ['plan.jpg', 'cover', '50% 50%'],
      s: '媽媽每天跪著擦地、拉延長線接電暖器，上週起身時腰一閃，躺了三天。', lt: 'y', risk: '彎腰、跪地、絆到延長線',
      sec: [['標準安裝包', [['Xiaomi 掃拖機器人 H40（師傅到府設定路線）', 6499], ['PHILIPS 4 開 4 插延長線（沿牆固定）', 699]]],
        ['加裝包', [['Panasonic 雙負離子吹風機', 1590], ['Panasonic 音波電動牙刷', 1990]]],
        ['居家改善包', [['移除小門檻、增設插座', null]]]],
      rule: '不錄影；清掃時間避開長輩起身時段', n: 1357, cats: '掃拖機器人、吸塵器、清潔、延長線、收納、吹風機、牙刷' }
  ];
  const card = c => {
    const masked = !c.open;
    const rows = c.sec.map(([sn, its]) => `<div class="zs"><div class="zsh">${sn}</div>${its.map(([n, p, sfx]) => `<div class="zi"><span>${n}</span><b>${p == null ? '' : '$' + $n(p) + (sfx ? ' ' + sfx : '')}</b></div>`).join('')}</div>`).join('');
    const tot = c.sec.reduce((a, [, its]) => a + its.reduce((b, [, p]) => b + (p || 0), 0), 0);
    const act = c.open
      ? `<div class="zact"><button class="btn" data-go="b1">免費居家診斷</button><button class="btn ghost" data-go="plan">看月費方案</button></div>`
      : `<div class="zact"><button class="btn ghost" data-zp="notify">登記優先通知</button></div>`;
    return `<div class="card zc${masked ? ' xp' : ''}"><div class="zim" style="background:#EEE url(home/${c.img[0]}) ${c.img[2]}/${c.img[1]} no-repeat"></div><div class="zb">
      <div class="zk">${c.k}${c.open ? '<span class="zop">試點開放</span>' : ''}</div><div class="zt">${c.t}</div><p class="zd">${c.s}</p>
      <div class="zr"><i style="background:${DOT[c.lt]}"></i>${c.risk}</div>${rows}
      <div class="zru"><b>關懷規則</b>${c.rule}</div><div class="zcv">涵蓋官網 ${$n(c.n)} 件：${c.cats}</div>
      <div class="zsum"><span>商品參考價（官網 12/04）</span><b>$${$n(tot)}${c.sec.some(([, its]) => its.some(i => i[2])) ? ' 起' : ''}</b></div>${act}</div>${masked ? `<span class="xpl">${LAB}</span>` : ''}</div>`;
  };
  if (!document.getElementById('zcCss')) {
    const s = document.createElement('style'); s.id = 'zcCss'; s.textContent = `
.zc{padding:0!important;overflow:hidden;margin:0 12px 14px!important}.zim{height:140px}
.zb{padding:12px 14px 14px}.zk{font-size:12px;color:#A3002E;font-weight:700;display:flex;align-items:center;gap:6px}.zop{background:#E9F5EE;color:#2E7D57;border-radius:999px;padding:1px 8px;font-size:11px}
.zt{font-size:19px;font-weight:800;margin:2px 0 4px;color:#222}.zd{margin:0 0 8px;color:#555;font-size:13.5px;line-height:1.55}
.zr{display:flex;align-items:center;gap:6px;font-size:13px;background:#F7F4F1;border-radius:8px;padding:6px 10px;margin-bottom:8px}.zr i{width:11px;height:11px;border-radius:50%;flex:none}
.zs{border-top:1px solid #EEE;padding:6px 0}.zsh{font-size:12px;font-weight:800;color:#5C5650;margin-bottom:2px}
.zi{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;line-height:1.6}.zi b{white-space:nowrap;font-weight:700}
.zru{font-size:13px;color:#444;border-top:1px solid #EEE;padding-top:6px}.zru b{display:block;font-size:12px;color:#5C5650}
.zcv{font-size:12px;color:#777;margin-top:6px;line-height:1.5}
.zsum{display:flex;justify-content:space-between;margin-top:8px;padding-top:8px;border-top:1px solid #DDD;font-size:13.5px}.zsum b{color:#D4003C;font-size:15px}
.zact{display:flex;gap:8px;margin-top:10px}.zact .btn{flex:1;margin:0}`;
    document.head.appendChild(s);
  }
  V.x35 = () => `${hdr('情境方案')}<div class="scroll" style="padding-top:0">
    <div class="card" style="margin:12px"><b>情境方案</b><div class="muted" style="font-size:.88em;margin-top:4px;line-height:1.6">照揪夜安的做法，把全國電子現有商品配成家裡的情境：先看風險，再配關懷設備、標準安裝包、加裝包與居家改善包。試點期開放揪夜安，其他情境擴展期陸續開放。</div></div>
    ${SC.map(card).join('')}
    <p class="pad muted" style="font-size:.8em;line-height:1.6">價格為全國電子官網 2026-12-04 售價，實際以門市報價為準。網路設備是每個情境的基本條件，由師傅到府時一併檢查；戶外休閒、育兒與寵物商品歸延伸期。</p></div>`;
})();
