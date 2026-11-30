// 揪居家｜報修與預約到府（示範版，11/30 定稿 M1–M27）
// 線上報修＋維修清單＋全國修繕工坊 Google 表單 → 一個入口、三條路線、一張服務進度。
// 主線：揪居家地圖點房間 → 選項目（試點門市）→ 加購商品小卡／同價位比較 → 地點與需求 → 確認送出（條款、取消與費用、個資、長輩同意）
// → 服務進度 → 完工並驗收 → 地圖燈號依規則轉綠。資料存在瀏覽器（示範）。
// 施工費取自全國修繕工坊網頁與預約表單（2026/11/30 查詢，以門市公告為準）；商品、型號、商品價格為示範。
// 12/01 第 24 版串接：揪夜安工作包與預約同一張單、門市待辦與技師今日工單看得到同一張單、家電詳情維修紀錄、首頁線上報修紅點（M28、M29）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast } = J;
  const go = v => J.go(v), render = () => J.render();
  const IMG = k => `repair/svc/${k}.jpg`;
  const EN = () => esc((S.ctx && S.ctx.elder) || '長輩');
  const KEY = 'jjj_rb';
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const sv = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  const md = t => { const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate(); };
  const ymd = t => { const d = new Date(t); return d.getFullYear() + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0'); };
  const $n = n => '$' + Number(n).toLocaleString('en-US');
  const hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

  // 填寫中的表單不放底部導覽列與揪問 AI（K4）
  const FORM = ['rbs', 'rbfix', 'rbac'];
  FORM.forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE) FORM.forEach(v => { if (!AI.HIDE.includes(v)) AI.HIDE.push(v); }); };
  aiHide(); window.addEventListener('load', aiHide);

  // ---------- 資料：全國修繕工坊價目（一般＝全台門市；特殊＝限定門市） ----------
  const CATS = [['bath', '水與衛浴'], ['elec', '電與燈具'], ['rail', '扶手與收納'], ['move', '移機回收'], ['wall', '壁掛'], ['daily', '日常維修']];
  const ITEMS = [
    ['faucet', 'bath', '一般水龍頭更換', '個', 1000, 0, '限洗手台單口龍頭', 0, 'faucet'],
    ['valve', 'bath', '三角凡爾更換', '個', 800, 0, '一般住宅用，含止水測試', 1, 'angle_valve'],
    ['shower', 'bath', '蓮蓬頭整組更換混合龍頭', '個', 1500, 0, '', 1, 'shower'],
    ['lid', 'bath', '馬桶蓋安裝', '個', 800, 0, '', 1, 'toilet_lid'],
    ['slid', 'bath', '智能馬桶蓋安裝', '個', 1000, 0, '', 1, 'smart_toilet'],
    ['sink', 'bath', '洗手／洗衣槽安裝', '個', 800, 0, '不含水龍頭；限塑鋼、不鏽鋼', 1, 'sink'],
    ['wmhose', 'bath', '洗衣機進／排水管安裝', '個', 800, 0, '含測漏、測壓', 0, 'wm_hose'],
    ['wmbase', 'bath', '洗衣機底座安裝', '個', 800, 0, '直立式；需自備底座', 1, 'wm_base'],
    ['bulb', 'elec', '更換燈泡', '趟', 800, 0, '五個以內；第六個起每個 +$100', 0, 'bulb'],
    ['light', 'elec', '安裝照明燈具（吸頂燈）', '個', 800, 600, '第二個起每個 $600；高度超過 330 cm 不安裝；不含舊燈具回收', 1, 'ceiling_light'],
    ['outlet', 'elec', '安裝插座', '個', 800, 200, '單孔／雙孔明裝；第二個起每個 $200；不改原配置', 1, 'outlet'],
    ['switch', 'elec', '安裝開關', '個', 800, 200, '單開／雙開；第二個起每個 $200；不改原配置', 1, 'switch'],
    ['fan', 'elec', '抽風機更換', '個', 800, 0, '以原配置安裝；不含舊機回收', 1, 'fan'],
    ['bell', 'elec', '電鈴／門鈴安裝', '個', 800, 0, '', 1, 'doorbell'],
    ['rail', 'rail', '多向性扶手安裝', '支', 800, 0, '浴室、樓梯；特殊材質另議', 1, 'rail_toilet'],
    ['towel', 'rail', '毛巾架／置物架安裝', '個', 800, 0, '原包裝內容物安裝；不同牆面施工費另計', 1, 'towel_rack'],
    ['bigmove', 'move', '大型家電移機', '台', 800, 0, '依品項報價，$800 起；樓層、加程、拆門費另計', 0, 'fridge_adj'],
    ['recycle', 'move', '回收舊機', '台', 800, 0, '依品項報價，$800 起；不含營業用冰箱', 0, 'recycle'],
    ['tv', 'wall', '電視壁掛安裝（42 吋以下）', '台', 1300, 0, '43–59 吋 $1,500；60–65 吋 $2,500；66 吋以上 $3,000；不同牆面另計', 0, 'tv_wall'],
    ['smallwall', 'wall', '小家電壁掛', '台', 800, 0, '需附壁掛配件', 0, 'small_wall'],
    ['wmlevel', 'daily', '洗衣機水平定位', '台', 800, 0, '', 0, 'wm_level'],
    ['fridge', 'daily', '冰箱角度調整', '台', 800, 0, '', 0, 'fridge_adj'],
    ['setup', 'daily', '家電功能設定', '台', 800, 0, '', 0, 'wm_panel']
  ].map(([id, cat, n, u, p, p2, note, sp, img]) => ({ id, cat, n, u, p, p2, note, sp: !!sp, img }));
  const IT = id => ITEMS.find(x => x.id === id);
  const fee = (it, q) => q <= 0 ? 0 : it.p + (q - 1) * (it.p2 || it.p);

  // 高雄門市（取自修繕工坊預約表單）；試點門市開通特殊安裝（M11）
  const STORES = [['建工二門市', '07-3866303', 1], ['大昌門市', '07-3818727'], ['三民中華店', '07-3110155'], ['民族店', '07-3477997'], ['熱河門市', '07-3153555'], ['博愛店', '07-3418178'], ['澄清店', '07-7774381'], ['大社門市', '07-3551313'], ['鳳林門市', '07-7829366'], ['小港店', '07-8063280'], ['仁武門市', '07-3710006'], ['左營自由門市', '07-5589885']]
    .map(([n, t, pilot]) => ({ n, t, pilot: !!pilot }));
  const ST = n => STORES.find(s => s.n === n) || STORES[0];
  const spOK = st => ST(st).pilot;

  // 加購材料（商品小卡）：商品、型號、價格為示範
  const PROD = {
    rail60: { n: '不鏽鋼一字型扶手', brand: '安步', model: 'GB-60S', price: 1280, stock: 3, len: '60 cm', d: '3.2 cm', shape: '一字型', mat: '不鏽鋼', img: 'rail_hall', fit: 'g', pop: ['不鏽鋼一體成形', '浴室、樓梯都能裝', '直裝橫裝都可以'], tpl: '浴室防跌' },
    rail45: { n: '鋁合金一字型扶手', brand: '安步', model: 'GB-45A', price: 990, stock: 5, len: '45 cm', d: '3.0 cm', shape: '一字型', mat: '鋁合金', img: 'after', fit: 'g', pop: ['鋁合金較輕', '短牆面也裝得下', '直裝橫裝都可以'], tpl: '浴室防跌' },
    railU: { n: '不鏽鋼 U 型可掀扶手', brand: '安步', model: 'GB-70U', price: 1680, stock: 2, len: '70 cm', d: '3.2 cm', shape: 'U 型可掀', mat: '不鏽鋼', img: 'rail_toilet', fit: 'y', pop: ['可往上掀', '適合馬桶旁', '不鏽鋼'], tpl: '浴室防跌' },
    led: { n: 'LED 吸頂燈', brand: '明光', model: 'CL-24', price: 1490, stock: 4, len: '直徑 40 cm', d: '—', shape: '圓形', mat: '壓克力', img: 'ceiling_light', fit: 'g', pop: ['可調亮度', '安裝快', '一般天花板適用'], tpl: '夜間照明' }
  };
  const PRODFOR = { rail: ['rail60', 'rail45', 'railU'], light: ['led'] };

  // ---------- 燈號重算（M17）：原因對應改善項目，完工＋驗收後才轉綠 ----------
  const NEED = { bath: ['rail', 'strip'], hall: ['rail'], bed: ['light'] };
  function fixedRooms() { const o = (ld().orders || []).filter(x => x.accepted); const R = {}; o.forEach(x => (x.rooms || []).forEach(k => { const have = new Set(x.tags || []); if ((NEED[k] || []).every(t => have.has(t))) R[k] = x.accepted; })); return R; }
  const roomKey = n => /臥/.test(n) ? 'bed' : /走道|動線/.test(n) ? 'hall' : /浴/.test(n) ? 'bath' : null;
  function adj(L) { const F = fixedRooms(); return (L || []).map(r => { const k = roomKey(r[0]); return k && F[k] && (r[1] === 'y' || r[1] === 'r') ? [r[0], 'g', md(F[k]) + ' 黃轉綠・已依建議完成改善（依完工紀錄）'] : r; }); }
  const RN = { bath: '浴室', hall: '走道', bed: '臥室' }, LN = { r: '紅燈', y: '黃燈', g: '綠燈' };

  // 地圖點房間：下方顯示燈號原因＋看改善建議／預約修繕（M13）
  function pop(k, L) {
    const r = (L || []).find(x => roomKey(x[0]) === k); if (!r) return '';
    const ok = r[1] === 'g';
    return `<div class="rbPop" role="region" aria-label="${RN[k]}"><b>${RN[k]}｜${LN[r[1]] || ''}</b><small>${esc(r[2] || '')}</small>
      ${ok ? '' : `<div class="rbPopB"><button class="btn ghost" data-go="rec">看改善建議</button><button class="btn" data-rb="room" data-room="${k}">預約修繕</button></div>`}</div>`;
  }

  // 要處理的事：報價待確認、到府時間、保固到期（M12）
  function todo(p) {
    if (!p) return ''; const O = ORD();
    return O.slice().reverse().map(o => {
      if (o.kind === 'fix' && !o.done) return `<div class="row"><span>${esc(o.title)}<span class="muted" style="display:block;font-size:.85em">家電維修・原廠檢測中</span></span><button class="tag" data-rb="prog">看進度</button></div>`;
      if (!o.done) return `<div class="row"><span>${esc(o.title)}<span class="muted" style="display:block;font-size:.85em">修繕與安裝・${esc(o.kind === 'pkg' ? o.label : (o.date || '') + ' ' + (o.slot || ''))}</span></span><button class="tag" data-rb="prog">看進度</button></div>`;
      if (o.warrantyTo) return `<div class="row"><span>${esc(o.title)}保固到 ${esc(o.warrantyTo)}<span class="muted" style="display:block;font-size:.85em">完工後自動加入・到期前提醒</span></span><button class="tag" data-rb="done" data-id="${o.id}">看紀錄</button></div>`;
      return '';
    }).join('');
  }

  // ---------- 樣式 ----------
  if (!document.getElementById('rbCss')) { const s = document.createElement('style'); s.id = 'rbCss'; s.textContent = `
.rbPop{margin-top:8px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card)}.rbPop b{display:block}.rbPop small{display:block;color:var(--muted);font-size:.85em;margin-top:2px}
.rbPopB{display:flex;gap:8px;margin-top:8px}.rbPopB .btn{margin:0;flex:1;padding:9px}
.rbHint{background:#FFF6E6;color:#8A5A00;border-radius:10px;padding:8px 10px;font-size:.88em;margin:0 12px 10px}
.rbOpt{display:flex;gap:12px;align-items:center;width:calc(100% - 24px);margin:0 12px 10px;background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;text-align:left;font:inherit;color:inherit;cursor:pointer}
.rbOpt img{width:62px;height:62px;border-radius:10px;object-fit:cover;flex:none}.rbOpt b{display:block;font-size:1.05em}.rbOpt small{display:block;color:var(--muted);font-size:.84em;margin-top:2px}.rbOpt .chev{margin-left:auto;color:var(--brand)}
.rbKV{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--line);font-size:.95em}.rbKV:last-child{border:0}
.rbKV>span{color:var(--muted);flex:none}.rbKV>b{font-weight:400;color:var(--ink);text-align:right}
.rbKV.tot>span{color:var(--ink);font-weight:700}.rbKV.tot>b{font-weight:800;color:var(--brand);font-size:1.1em}
.rbLab{font-size:.85em;color:var(--muted);font-weight:700;margin-bottom:4px}
.rbLh{display:flex;justify-content:space-between;align-items:baseline}.rbLk{border:0;background:none;color:#1A5FB4;font:inherit;font-size:.85em;font-weight:700;cursor:pointer;padding:0}
.rbChips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.rbChips button{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:4px 12px;font:inherit;font-size:.88em;color:var(--ink);cursor:pointer}
.rbChips button[aria-pressed="true"]{border-color:var(--brand);color:var(--brand);background:#FDF0F3;font-weight:700}
.rbIt{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.rbIt:last-child{border:0}.rbIt img{width:44px;height:44px;border-radius:8px;object-fit:cover;flex:none}
.rbIt .nm{flex:1;min-width:0}.rbIt .nm small{display:block;color:var(--muted);font-size:.8em}.rbIt.dis .nm{color:#B8B2AD}.rbIt.dis img{filter:grayscale(1);opacity:.45}
.rbTag{display:inline-block;font-size:.72em;border-radius:7px;padding:0 6px;margin-left:4px;vertical-align:1px;background:#FFF1D6;color:#8A5A00;white-space:nowrap}.rbTag.ok{background:#E3F4EA;color:#1F7A4B}
.rbQ{display:flex;align-items:center;border:1px solid var(--line);border-radius:16px}.rbQ button{border:0;background:none;font:inherit;width:28px;height:28px;cursor:pointer;color:var(--ink)}.rbQ span{min-width:18px;text-align:center}
.rbAmt{width:64px;text-align:right;font-weight:700}.rbAmt.g{color:#bbb;font-weight:400}
.rbMt{display:flex;align-items:center;gap:8px;margin:4px 0 0 54px;font-size:.85em}.rbMt>span{color:var(--muted)}
.rbSg{display:inline-flex;background:#EFEBE8;border-radius:9px;padding:2px}.rbSg button{border:0;background:none;font:inherit;font-size:.92em;padding:2px 12px;border-radius:7px;color:#666;cursor:pointer}.rbSg button[aria-pressed="true"]{background:#fff;color:var(--ink);font-weight:700;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.rbMp{display:flex;align-items:center;gap:8px;margin:6px 0 0 54px;background:#FAF7F5;border-radius:10px;padding:6px 8px;border:0;width:calc(100% - 54px);font:inherit;text-align:left;cursor:pointer}.rbMp img{width:34px;height:34px;border-radius:6px;object-fit:cover}.rbMp b{display:block;font-size:.88em}.rbMp small{display:block;font-size:.78em;color:var(--muted)}.rbMp .lk{margin-left:auto;font-size:.82em;color:#1A5FB4;font-weight:700;white-space:nowrap}
.rbFee{background:var(--card);border-radius:14px;padding:12px 16px;border:1.5px dashed #E9A6B8;margin:0 12px 10px}.rbFee .fr{display:flex;justify-content:space-between;align-items:baseline}.rbFee .fr b{font-size:1.35em;color:var(--brand)}.rbFee small{display:block;color:var(--muted);font-size:.8em;margin-top:2px}
.rbStore{display:flex;align-items:center;gap:8px;font-size:.92em}.rbStore>span{color:var(--muted)}.rbStore b{flex:1}.rbWarn{margin-top:6px;font-size:.82em;color:#8A5A00;background:#FFF6E6;border-radius:8px;padding:5px 8px}
.rbBg{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:60;display:flex;align-items:flex-end;justify-content:center}
.rbSheet{background:var(--card);width:100%;max-width:480px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:8px 16px 18px}
.rbSheet .grab{width:40px;height:4px;border-radius:2px;background:#DDD;margin:2px auto 10px}.rbSh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}.rbSh b{font-size:1.08em}.rbX{border:0;background:none;font-size:1.3em;color:var(--brand);cursor:pointer}
.rbPimg{width:calc(100% + 32px);margin:0 -16px 10px;height:190px;object-fit:cover;display:block}
.rbPrice{display:flex;align-items:baseline;gap:8px;margin:6px 0}.rbPrice b{font-size:1.4em;color:var(--brand)}.rbPrice small{color:var(--muted);font-size:.78em}
.rbPop3{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.rbPop3 span{background:#FDF0F3;color:#B0002F;font-size:.8em;border-radius:10px;padding:2px 9px;font-weight:700}
.rbAcc{display:flex;align-items:center;gap:8px;width:100%;border:0;border-bottom:1px solid var(--line);background:none;font:inherit;color:inherit;text-align:left;padding:9px 0;cursor:pointer}.rbAcc>span{flex:1}.rbAcc b{display:block}.rbAcc small{display:block;color:var(--muted);font-size:.82em}
.rbCur{display:flex;align-items:center;gap:8px;background:#FAF7F5;border-radius:10px;padding:8px 10px;margin:8px 0 10px;font-size:.88em}.rbCur span{color:var(--muted)}.rbCur b{flex:1}
.rbAlt{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:10px;margin-bottom:8px}.rbAlt img{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:none}
.rbAlt .am{flex:1;min-width:0;border:0;background:none;font:inherit;color:inherit;text-align:left;padding:0;cursor:pointer}.rbAlt .am b{display:block;font-size:.95em}.rbAlt .am em{display:block;font-style:normal;font-weight:700;color:var(--brand);font-size:.9em}
.rbDc{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.rbDc span{font-size:.76em;background:#F1EEEB;color:#444;border-radius:8px;padding:1px 7px}
.rbDot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px;vertical-align:1px}.rbDot.g{background:#2FA36B}.rbDot.y{background:#F5A524}
.rbSwap{border:1px solid var(--brand);color:var(--brand);background:#fff;border-radius:12px;padding:3px 9px;font:inherit;font-size:.8em;font-weight:700;cursor:pointer;white-space:nowrap}
.rbAi{font-size:.85em;color:#555;background:#F7F4F2;border-radius:10px;padding:8px 10px;margin:2px 0 6px;line-height:1.5}
.rbPh{display:flex;gap:8px;margin-top:8px}.rbPh figure{position:relative;width:96px;height:72px;border-radius:8px;overflow:hidden;margin:0}.rbPh img{width:100%;height:100%;object-fit:cover}.rbPh figcaption{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.45);color:#fff;font-size:.72em;text-align:center}
.rbPh button{width:96px;height:72px;border-radius:8px;border:1.5px dashed #E9A6B8;background:#fff;color:var(--brand);font:inherit;font-weight:700;cursor:pointer}
.rbCk{display:flex;gap:9px;align-items:flex-start;padding:8px 0;border:0;border-bottom:1px solid var(--line);font:inherit;font-size:.9em;color:var(--ink);line-height:1.45;background:none;width:100%;text-align:left;cursor:pointer}.rbCk:last-child{border:0}
.rbCk i{flex:none;width:18px;height:18px;border:1.8px solid #B9B2AC;border-radius:4px;margin-top:1px;position:relative}.rbCk[aria-checked="true"] i{background:var(--brand);border-color:var(--brand)}
.rbCk[aria-checked="true"] i:after{content:"";position:absolute;left:5px;top:1px;width:5px;height:10px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg)}
.rbCk u{color:#1A5FB4;font-weight:700}.rbCk small{display:block;color:var(--muted);font-size:.82em}.rbCk.opt{color:#777}
.rbTl{list-style:none;margin:10px 0 0;padding:0 0 0 16px;border-left:2px solid var(--line)}.rbTl li{position:relative;font-size:.92em;color:#aaa;padding:0 0 9px 6px}
.rbTl li:before{content:"";position:absolute;left:-23px;top:3px;width:12px;height:12px;border-radius:50%;background:#fff;border:2px solid #DDD8D4}
.rbTl li.dn{color:#555}.rbTl li.dn:before{background:#2FA36B;border-color:#2FA36B}.rbTl li.on{color:var(--ink);font-weight:700}.rbTl li.on:before{border-color:var(--brand);box-shadow:0 0 0 3px #FDE7EC}.rbTl small{display:block;font-weight:400;color:#999;font-size:.8em}
.rbAd{position:relative;background:#fff;border-radius:22px;width:calc(100% - 48px);max-width:380px;margin:auto;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.25)}
.rbAdBg{position:fixed;inset:0;background:rgba(40,40,40,.55);z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center}
.rbAdH{position:relative;height:190px;background:#FFF7EA}.rbAdH .ph{width:100%;height:150px;object-fit:cover;display:block}.rbAdH .gr{position:absolute;left:0;right:0;top:70px;height:80px;background:linear-gradient(rgba(255,247,234,0),#FFF7EA)}
.rbAdH .fam{position:absolute;left:18px;right:18px;bottom:0;width:calc(100% - 36px);mix-blend-mode:multiply}
.rbAdH .tg{position:absolute;left:14px;top:12px;background:rgba(255,255,255,.92);color:var(--brand);font-size:.78em;font-weight:800;border-radius:12px;padding:3px 10px}
.rbAdX{position:absolute;right:10px;top:8px;width:42px;height:42px;border:0;background:none;padding:0;cursor:pointer}.rbAdX i{position:absolute;right:-2px;bottom:-4px;background:#fff;color:var(--brand);font-style:normal;font-size:.72em;font-weight:800;border-radius:9px;padding:0 5px}
.rbAdB{padding:12px 18px 16px}.rbAdB h2{margin:0;font-size:1.35em;line-height:1.35;color:var(--ink)}.rbAdB p{margin:6px 0 12px;font-size:.85em;color:#777}
.rbAdG{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rbAdG div{background:#FAF7F5;border-radius:14px;padding:10px}.rbAdG b{display:block;font-size:.95em}.rbAdG small{display:block;font-size:.76em;color:#888}
.rbAdG .ic{display:flex;width:32px;height:32px;border-radius:50%;background:#FDE9EE;align-items:center;justify-content:center;margin-bottom:6px}
.rbAdNo{margin-top:12px;color:#fff;font-size:.85em}.rbAdNo button{border:0;background:none;color:#fff;font:inherit;text-decoration:underline;cursor:pointer}
.rbSeg{display:flex;background:#E9E5E1;border-radius:12px;padding:3px;margin:0 12px 10px}.rbSeg button{flex:1;border:0;background:none;padding:7px;font:inherit;font-size:.9em;color:#666;border-radius:10px;cursor:pointer}.rbSeg button[aria-selected="true"]{background:#fff;color:var(--brand);font-weight:700}
.rbPr{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:.92em}.rbPr:last-child{border:0}.rbPr img{width:34px;height:34px;border-radius:6px;object-fit:cover}.rbPr>span{flex:1}.rbPr small{display:block;color:var(--muted);font-size:.8em}.rbPr>b{white-space:nowrap}
.rbLt{border-bottom:1px solid var(--line);padding:9px 2px}.rbLt b{font-size:1em}.rbLt p{margin:3px 0 0;font-size:.88em;color:#555;line-height:1.55}.rbLt p b{font-size:inherit;color:var(--ink)}
.rbSto{display:flex;align-items:center;gap:8px;padding:10px 4px;border:0;border-bottom:1px solid var(--line);width:100%;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}.rbSto>span{flex:1}.rbSto small{display:block;color:var(--muted);font-size:.8em}
.rbSto[aria-pressed="true"]{background:#FFF6F8;border-radius:10px}
.rbSt{border-top:1px solid var(--line);padding:8px 0}.rbOff{background:#D9D4D0!important;color:#fff!important}
.rbBt{display:flex;gap:8px;margin-top:10px}.rbBt .btn{flex:1;margin:0}
.rbCode{display:flex;justify-content:center;gap:10px;margin:10px 0 4px}.rbCode span{width:48px;height:60px;border:2.5px solid var(--brand);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.9em;font-weight:500;color:var(--brand);background:#fff}
.rbMsg{display:flex;gap:12px;padding:6px 0;font-size:.9em}.rbMsg>span{color:#2FA36B;flex:none}.rbMsg>b{font-weight:400;color:var(--ink)}
.rbStar{display:flex;gap:4px}.rbStar button{border:0;background:none;font-size:1.6em;color:#D4CFD3;cursor:pointer;padding:0}.rbStar button.on{color:#EF9F27}
`; document.head.appendChild(s); }

  // ---------- 共用 ----------
  const card = (body, st) => `<div class="card"${st ? ` style="${st}"` : ''}>${body}</div>`;
  const kv = (k, v, cls) => `<div class="rbKV${cls ? ' ' + cls : ''}"><span>${esc(k)}</span><b>${v}</b></div>`;
  const icon = p => `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="#D6003A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const H = () => S.hh || {}, HH = () => (H().household) || {};
  const addr = () => HH().address || '高雄市三民區建工路 123 號 5 樓';
  const ORD0 = () => ld().orders || [];
  const ORD = () => { const p = pkgOrd(); return p ? ORD0().concat([p]) : ORD0(); };
  const saveOrd = o => { if (o.kind === 'pkg') return; o.upd = Date.now(); const d = ld(); d.orders = (d.orders || []).filter(x => x.id !== o.id).concat([o]); sv(d); };
  const KN = o => o.kind === 'fix' ? '家電維修' : o.kind === 'ac' ? '空調' : '修繕與安裝';
  const newCode = now => 'RB-' + ymd(now).replace(/\//g, '') + '-' + String(ORD0().length + 1).padStart(3, '0');
  const who = () => ({ hh: HH().name || (EN() + '家'), by: (S.me && S.me.name) || '', addr: addr() });

  // ---------- 揪夜安工作包＝同一張單（斷點 2）：由到府安裝與修繕工坊紀錄推出，不另存一份 ----------
  const RW = () => { try { return JSON.parse(localStorage.getItem('jjj_rw') || '{}'); } catch (e) { return {}; } };
  const rwOf = c => RW()[c] || {};
  const rwPut = (c, p) => { const d = RW(); d[c] = Object.assign({}, d[c] || {}, p); try { localStorage.setItem('jjj_rw', JSON.stringify(d)); } catch (e) { } };
  function pkgOrd() {
    if (S.me && S.me.role && S.me.role !== 'family') return null;
    const o = H().install; if (!o || !o.code) return null;
    const r = rwOf(o.code), M = r.msgs || [], done = o.status === '已完成';
    const st = done || o.status === '待驗收' ? 6 : r.in ? 5 : r.code ? 4 : M.some(m => /出發/.test(m.text)) ? 3 : o.assignee ? 2 : o.slot ? 1 : 0;
    const dt = o.completed_at ? new Date(String(o.completed_at).replace(' ', 'T')) : null, w = dt ? new Date(dt.getTime()) : null; if (w) w.setMonth(w.getMonth() + 3);
    return { id: 'PKG', kind: 'pkg', title: '揪夜安安裝包', code: o.code, st, done, doneAt: dt ? dt.getTime() : null, warrantyTo: w ? ymd(w) : '', store: HH().store || '', tech: o.assignee || '', label: o.label || '',
      created: String(o.created_at || '').slice(0, 16).replace(/-/g, '/'), upd: M.length ? M[M.length - 1].t : 0, rw: r, inst: o };
  }
  const JOB = () => (window.JJJRW && window.JJJRW.jobItems ? window.JJJRW.jobItems() : []).map(x => { const [n, q] = x.split(' ×'); return [n, q || '1', /床邊/.test(n) ? '臥室床邊' : /走道/.test(n) ? '走道' : /浴室/.test(n) ? '浴室門口' : '']; });
  const stepper = (L, cur) => J.stepper ? J.stepper(L, cur) : '';
  const STEPS = ['選項目', '地點與需求', '確認送出'];

  function newRb(from) {
    S.rb = { from: from || 'entry', step: 0, cat: 'rail', store: '建工二門市', q: {}, mat: {}, prod: {}, rooms: [], desc: '', date: '', slots: [], ck: {}, sheet: null };
    return S.rb;
  }

  // ---------- 入口（⑫）＋推廣卡（⑪） ----------
  V.rb = () => {
    const O = ORD().filter(o => !o.done);
    const opt = (at, img, n, sub) => `<button class="rbOpt" ${at}><img src="${IMG(img)}" alt=""><span><b>${n}</b><small>${sub}</small></span><span class="chev">›</span></button>`;
    return `${J.hdr('報修與預約到府')}<div class="scroll" style="padding-top:12px">
      <div class="rbHint">從哪裡進來都是這一頁：全國電子首頁「線上報修」、會員中心、揪居家的家電檔案與居家地圖</div>
      <div class="sec">你要做什麼？</div>
      ${opt('data-rb="fix"', 'svc_repair', '家電維修', '冰箱、冷氣、洗衣機、電視等，在全國電子買的家電')}
      ${opt('data-rb="svc"', 'svc_fix', '修繕與安裝', '水電、電力、設備安裝、移機回收；衛浴與水五金、燈具、電子鎖安裝')}
      ${opt('data-rb="ac"', 'svc_ac', '空調移機與清洗', '拆、運、裝套餐；分離式清洗；可先場勘')}
      <div class="sec">進行中的服務${O.length ? ` <span class="tag">${O.length}</span>` : ''}</div>
      ${card(O.length ? O.map(o => `<div class="row"><span>${esc(o.title)}<span class="muted" style="display:block;font-size:.85em">${o.kind === 'fix' ? '家電維修' : o.kind === 'ac' ? '空調' : '修繕與安裝'}・${esc(TL(o)[o.st] || '')}</span></span><button class="tag" data-rb="prog">看進度</button></div>`).join('') : '<div class="row"><span class="muted">目前沒有進行中的服務</span></div>', 'padding:4px 14px')}
      <div class="pad"><button class="btn ghost" data-rb="prog">全部服務進度</button></div></div>${adHtml()}`;
  };
  function adOn() { if (S.rbAdSeen) return false; try { return localStorage.getItem('jjj_rb_ad') !== new Date().toDateString(); } catch (e) { return true; } }
  function adHtml() {
    if (!adOn()) return '';
    const T = [['專業技師', '修繕工坊技師到府', '<path d="M14 6a5 5 0 0 0-6.6 6.2L3 16.6 5.4 19l4.4-4.4A5 5 0 0 0 16 8l-2.6 2.6-2.4-.6-.6-2.4z"/>'], ['透明價格', '照價目表，材料另計', '<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>'], ['品質保障', '完工附照片再驗收', '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>'], ['保固三個月', '大家電移機除外', '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9h16M8 3v4M16 3v4"/><path d="M9.5 14.5l2 2 3.5-3.5"/>']];
    return `<div class="rbAdBg" id="rbAd" role="dialog" aria-modal="true" aria-label="全國修繕工坊"><div class="rbAd">
      <div class="rbAdH"><img class="ph" src="${IMG('after')}" alt=""><div class="gr"></div><span class="tg">全國修繕工坊</span>
      <button class="rbAdX" data-rb="adClose" aria-label="關閉"><svg viewBox="0 0 40 40" width="42" height="42"><circle cx="20" cy="20" r="17" fill="rgba(0,0,0,.45)"/><circle id="rbAdRing" cx="20" cy="20" r="17" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="107" stroke-dashoffset="0" transform="rotate(-90 20 20)" stroke-linecap="round" style="transition:stroke-dashoffset 1s linear"/><path d="M14.5 14.5l11 11M25.5 14.5l-11 11" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg><i id="rbAdN">5</i></button>
      <img class="fam" src="home/jiu_family.png" alt="揪揪一家人"></div>
      <div class="rbAdB"><h2>家裡小修小裝，<br>交給我們到府裝修</h2><p>揪揪一家人和修繕工坊技師，一起幫你顧好家</p>
      <div class="rbAdG">${T.map(([a, b, p]) => `<div><span class="ic">${icon(p)}</span><b>${a}</b><small>${b}</small></div>`).join('')}</div>
      <button class="btn" style="margin-top:14px" data-rb="adGo">開始預約</button><button class="btn ghost" data-rb="adPrice">先看價目表</button></div></div>
      <div class="rbAdNo" aria-live="polite"><span id="rbAdS">5</span> 秒後自動關閉・<button data-rb="adToday">今天不再顯示</button></div></div>`;
  }
  let adT = null;
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(v => {
    clearInterval(adT); const el = document.getElementById('rbAd'); if (v !== 'rb' || !el) return;
    let n = 5; adT = setInterval(() => { n--; const a = document.getElementById('rbAdN'), b = document.getElementById('rbAdS'), r = document.getElementById('rbAdRing');
      if (!document.getElementById('rbAd')) return clearInterval(adT);
      if (a) a.textContent = n; if (b) b.textContent = n; if (r) r.setAttribute('stroke-dashoffset', String(107 * (5 - n) / 5));
      if (n <= 0) { clearInterval(adT); S.rbAdSeen = true; const x = document.getElementById('rbAd'); if (x) x.remove(); } }, 1000);
  });

  // ---------- 修繕與安裝（②⑤⑥＋③④⑦⑯ 視窗） ----------
  function items() { const r = S.rb; return Object.keys(r.q).filter(id => r.q[id] > 0).map(id => ({ it: IT(id), q: r.q[id] })); }
  function total() { return items().reduce((a, x) => a + fee(x.it, x.q), 0); }
  function stripOn() { return (S.rb.rooms || []).includes('bath'); }
  V.rbs = () => {
    const r = S.rb || newRb(); const st = ST(r.store), sp = st.pilot;
    const top = J.hdr('修繕與安裝');
    let body = '', foot = '';
    if (r.step === 0) {
      const list = ITEMS.filter(x => x.cat === r.cat);
      const row = it => { const q = r.q[it.id] || 0, dis = it.sp && !sp;
        return dis ? `<div class="rbIt dis"><img src="${IMG(it.img)}" alt=""><span class="nm">${esc(it.n)}<span class="rbTag">限定門市</span><small>此門市暫不提供</small></span><span class="rbAmt g">—</span></div>`
          : `<div class="rbIt"><img src="${IMG(it.img)}" alt=""><span class="nm">${esc(it.n)}${it.sp ? '<span class="rbTag ok">試點開通</span>' : ''}<small>${$n(it.p)}／${it.u}${it.note ? '；' + esc(it.note) : ''}</small></span>
            <span class="rbQ"><button data-rbq="${it.id}|-1" aria-label="減少${esc(it.n)}">－</button><span>${q}</span><button data-rbq="${it.id}|1" aria-label="增加${esc(it.n)}">＋</button></span><span class="rbAmt ${q ? '' : 'g'}">${q ? $n(fee(it, q)) : '—'}</span></div>`; };
      const sel = items().map(({ it, q }) => { const P = PRODFOR[it.id], m = r.mat[it.id] || 'own', pid = r.prod[it.id] || (P && P[0]), p = pid && PROD[pid];
        return `<div style="border-bottom:1px solid var(--line);padding-bottom:8px;margin-bottom:2px"><div class="rbIt" style="border:0;padding-bottom:2px"><img src="${IMG(it.img)}" alt=""><span class="nm">${esc(it.n)} ×${q}</span><span class="rbAmt">${$n(fee(it, q))}</span></div>
          ${P ? `<div class="rbMt"><span>材料</span><span class="rbSg" role="group" aria-label="${esc(it.n)}的材料"><button data-rbmat="${it.id}|own" aria-pressed="${m === 'own'}">自備</button><button data-rbmat="${it.id}|buy" aria-pressed="${m === 'buy'}">加購</button></span></div>
            ${m === 'buy' && p ? `<button class="rbMp" data-rbcard="${it.id}|${pid}"><img src="${IMG(p.img)}" alt=""><span><b>${esc(p.n)} ×${q}</b><small>合併到府安裝</small></span><span class="lk">商品小卡 ›</span></button>` : ''}` : ''}</div>`; }).join('')
        + (stripOn() ? `<div class="rbIt" style="border:0"><span style="width:44px;height:44px;border-radius:8px;flex:none;background:linear-gradient(#5b4a3a 0 55%,#FFD36B 55% 70%,#5b4a3a 70%)"></span><span class="nm">門檻提示燈條<small>揪夜安已含・合併到府</small></span><span class="rbAmt g">—</span></div>` : '');
      body = `${r.rooms.length ? `<div class="rbHint" style="margin-top:10px">從居家地圖帶入：${EN()}家・${r.rooms.map(k => RN[k]).join('、')}</div>` : ''}
        ${card(`<div class="rbStore"><span>服務門市</span><b>${esc(st.n)}${sp ? '' : '（依地址建議）'}</b>${sp ? '<span class="rbTag ok">試點開通特殊安裝</span>' : ''}<button class="rbLk" data-rb="store">換門市</button></div>${sp ? '' : '<div class="rbWarn">這家提供一般服務；特殊服務只有北北基桃竹宜花 16 家門市與試點門市</div>'}`)}
        ${card(`<div class="rbLh"><span class="rbLab">要做的項目</span><button class="rbLk" data-go="rbprice">全國修繕工坊價目表 ›</button></div>
          <div class="rbChips" role="tablist">${CATS.map(([k, n]) => `<button role="tab" data-rbcat="${k}" aria-pressed="${r.cat === k}">${n}</button>`).join('')}<button data-rb="ac">空調</button></div>${list.map(row).join('')}`)}
        ${items().length ? card(`<div class="rbLab">已選項目</div>${sel}`) : ''}
        <div class="rbFee"><div class="fr"><b style="font-size:1em;color:var(--ink)">預估施工費</b><b>${$n(total())}</b></div><small>不含加購材料；以門市公告為準</small></div>`;
      foot = `<button class="btn" data-rb="next" ${items().length ? '' : 'disabled'}>下一步：地點與需求</button>`;
    } else if (r.step === 1) {
      const svg = window.JJJCAD ? window.JJJCAD.plan('全屋', [], { px: 340, route: '臥室到浴室' }) : '';
      body = `${card(`<div class="rbLab">在哪裡做</div><div class="hmap" style="max-height:220px;overflow:hidden">${svg}</div>
          <div class="rbChips">${['bath', 'hall', 'bed'].map(k => `<button data-rbroom="${k}" aria-pressed="${r.rooms.includes(k)}">${RN[k]}</button>`).join('')}</div>
          <div class="muted" style="font-size:.85em">在居家地圖點位置；AR 量過的尺寸一起給技師</div>${kv('施工地址', esc(addr()))}`)}
        ${card(`<label class="rbLab" for="rbDesc">請描述需求（必填）</label><textarea id="rbDesc" class="fld" rows="3" placeholder="例：浴室門口裝一支扶手">${esc(r.desc)}</textarea>
          <div class="rbPh">${r.rooms.includes('bath') ? `<figure><img src="${IMG('before')}" alt=""><figcaption>浴室門口</figcaption></figure>` : ''}<button data-rb="photo">＋ 照片</button></div>`)}
        ${card(`<div class="rbLab">希望的日期</div><div class="rbChips">${dates().map(d => `<button data-rbdate="${d}" aria-pressed="${r.date === d}">${d}</button>`).join('')}</div>
          <div class="rbLab" style="margin-top:10px">方便聯繫的時段（可複選）</div><div class="rbChips">${SLOTS.map(t => `<button data-rbslot="${t}" aria-pressed="${r.slots.includes(t)}">${t}</button>`).join('')}</div>`)}
        <div class="err pad" id="rbErr" role="alert"></div>`;
      foot = `<button class="btn" data-rb="next">下一步：確認送出</button>`;
    } else {
      const elder = S.home === 'parents' || r.from === 'room';
      const C = [['terms', `我已閱讀並同意 <u data-rb="terms">服務條款</u>（2026/11/30 版）`], ['fee', `我已了解 <u data-rb="fee">取消與費用說明</u>（單獨視窗，含 7 天解除權）`], ['priv', `我已閱讀 <u data-rb="privacy">個資告知事項</u>，同意只為這次修繕蒐集與利用`]]
        .concat(elder ? [['elder', `這是${EN()}家：我已取得${EN()}同意到府施工並提供聯絡資料<small>技師出發前，會再打電話通知${EN()}</small>`]] : []);
      const need = C.length - C.filter(([k]) => r.ck[k]).length;
      body = `${card(kv('服務門市', esc(st.n)) + kv('門市電話', esc(st.t)) + kv('施工地址', esc(addr())) + kv('施工位置', r.rooms.map(k => RN[k]).join('、') || '—') + kv('希望日期', esc(r.date || '—')) + kv('希望時段', esc(r.slots.join('、') || '—'))
          + kv('到府聯絡人', elder ? EN() : esc((S.me && S.me.name) || '')) + kv('到府聯絡電話', esc(HH().phone || '07-381-2345'))
          + items().map(({ it, q }) => kv(it.n + ' ×' + q, $n(fee(it, q)))).join('') + (stripOn() ? kv('門檻提示燈條 ×1', '揪夜安已含') : '')
          + items().filter(({ it }) => r.mat[it.id] === 'buy').map(({ it, q }) => { const p = PROD[r.prod[it.id] || PRODFOR[it.id][0]]; return kv('加購：' + p.n + ' ×' + q, $n(p.price * q)); }).join('')
          + kv('預估施工費', $n(total()), 'tot') + '<div class="muted" style="font-size:.8em;margin-top:4px">材料另計；可能另收加程費、二次施工費、空趟費。施工範圍不含天花板、牆面裝修與隔間變更。</div>', 'padding:10px 16px')}
        ${card(`<div class="rbLab">送出前請確認（必填每項都要勾選）</div>${C.map(([k, t]) => `<button class="rbCk" role="checkbox" aria-checked="${!!r.ck[k]}" data-rbck="${k}"><i></i><span>${t}</span></button>`).join('')}
          <button class="rbCk opt" role="checkbox" aria-checked="${!!r.ck.mkt}" data-rbck="mkt"><i></i><span>（選填）同意收到全國電子修繕優惠訊息</span></button>`)}`;
      foot = `<button class="btn ${need ? 'rbOff' : ''}" data-rb="submit" ${need ? 'aria-disabled="true"' : ''}>送出預約</button>${need ? `<div class="muted" style="text-align:center;font-size:.85em;margin-top:6px">還有 <b>${need} 項必填</b>未勾選</div>` : ''}`;
    }
    return `${top}<div class="scroll"><div class="pad" style="padding-bottom:4px">${stepper(STEPS, r.step)}</div>${body}<div class="pad">${foot}</div></div>${sheet()}`;
  };
  const SLOTS = ['11–12 點', '12–13 點', '13–18 點', '18–21:30'];
  function dates() { const L = [], d = new Date(); for (let i = 3; L.length < 4; i++) { const x = new Date(d.getTime() + i * 864e5); if (x.getDay() !== 0) L.push((x.getMonth() + 1) + '/' + x.getDate() + (L.length % 2 ? ' 下午' : ' 上午')); } return L; }

  // ---------- 視窗：商品小卡、同價位比較、換門市、取消與費用 ----------
  function sheet() {
    const r = S.rb, sh = r && r.sheet; if (!sh) return '';
    const wrap = (t, b) => `<div class="rbBg" data-rb="shClose"><div class="rbSheet" role="dialog" aria-modal="true" aria-label="${esc(t)}"><div class="grab"></div>${b}</div></div>`;
    const X = `<button class="rbX" data-rb="shClose" aria-label="關閉">✕</button>`;
    if (sh.t === 'store') return wrap('選擇服務門市', `<div class="rbSh"><b>選擇服務門市</b>${X}</div><div class="rbChips"><button aria-pressed="true">高雄市（${STORES.length} 家示範）</button></div>
      ${STORES.map(s => `<button class="rbSto" data-rbstore="${esc(s.n)}" aria-pressed="${r.store === s.n}"><span><b>${esc(s.n)}</b><small>${esc(s.t)}</small></span><span class="rbTag ${s.pilot ? 'ok' : ''}">${s.pilot ? '試點開通特殊安裝' : '一般服務'}</span></button>`).join('')}
      <div class="rbWarn">特殊服務門市只有北北基桃竹宜花 16 家；換門市後，項目清單會依這家能做的服務更新。</div>`);
    if (sh.t === 'fee') return wrap('取消與費用說明', `<div class="rbSh"><b>取消與費用說明</b>${X}</div>
      <div class="rbLt"><b>可以免費取消或改期</b><p>技師出發前，在「服務進度」按取消或改期，<b>不收任何費用</b>。</p></div>
      <div class="rbLt"><b>7 天解除權</b><p>在 App 預約屬於通訊交易，依消費者保護法，你在接受服務後 <b>7 天內可以解除契約</b>，不需說明理由。</p></div>
      <div class="rbLt"><b>可能另外收的費用</b><p>技師到府後無法施工或其他因素：<b>空趟費 $500</b><br>需要第二次到府：<b>二次施工費 $500／次</b><br>單程超過 15 公里：<b>加程費 $150／趟</b><br>材料費另計，到府前會先報價</p></div>
      <div class="rbLt" style="border:0"><b>保固</b><p>完工後<b>保固三個月</b>，<b>大家電移機除外</b>；保固範圍見服務條款。</p></div>
      <div class="muted" style="font-size:.78em;margin:6px 2px 10px">費用取自全國修繕工坊公告，以門市公告為準。取消規則為示範，正式版本依全國電子法務確認。</div>
      <button class="btn" data-rb="feeOk">我已了解</button>`);
    if (sh.t === 'card') {
      const it = IT(sh.it), q = r.q[sh.it] || 1, p = PROD[sh.p], alts = (PRODFOR[sh.it] || []).filter(x => x !== sh.p);
      const chev = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#888" stroke-width="2" stroke-linecap="round"><path d="' + (sh.cmp ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6') + '"/></svg>';
      const dn = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#888" stroke-width="2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>';
      const diff = a => { const o = PROD[a], L = []; if (o.len !== p.len) L.push((parseInt(o.len) < parseInt(p.len) ? '短 ' : '長 ') + Math.abs(parseInt(o.len) - parseInt(p.len)) + ' cm'); if (o.mat !== p.mat) L.push(o.mat); if (o.shape !== p.shape) L.push(o.shape); return L; };
      const cmp = sh.cmp ? `<div class="rbCur"><span>目前這款</span><b>${esc(p.n)}</b><b style="flex:none">${$n(p.price)}</b></div>
        ${alts.map(a => { const o = PROD[a]; return `<div class="rbAlt"><img src="${IMG(o.img)}" alt=""><button class="am" data-rbcard="${sh.it}|${a}"><b>${esc(o.n)}</b><em>${$n(o.price)}</em><span class="rbDc">${diff(a).map(x => `<span>${esc(x)}</span>`).join('')}</span><small class="muted" style="display:block;font-size:.8em;margin-top:4px"><i class="rbDot ${o.fit}"></i>${o.fit === 'g' ? '浴室門口放得下' : '浴室門口要再量'}</small></button><button class="rbSwap" data-rbswap="${sh.it}|${a}">換成這款</button></div>`; }).join('')}
        <div class="rbAi">一句話：要裝在浴室門口，${esc(p.n)}${alts.filter(a => PROD[a].fit === 'g').map(a => '和' + esc(PROD[a].n)).join('')}都放得下；${alts.filter(a => PROD[a].fit !== 'g').map(a => esc(PROD[a].n)).join('、') || '其他款'}要再量。</div>` : '';
      return wrap('商品小卡', `${sh.hist && sh.hist.length ? `<button class="rbLk" data-rb="cardBack">‹ 回上一款</button>` : ''}<img class="rbPimg" src="${IMG(p.img)}" alt="">
        <div class="rbSh"><b>${esc(p.n)}</b>${X}</div>
        <div class="rbPrice"><span class="muted" style="font-size:.85em">門市價</span><b>${$n(p.price)}</b><small>與門市價卡同步（示範）</small></div>
        <div class="rbPop3">${p.pop.map(x => `<span>${esc(x)}</span>`).join('')}</div>
        ${kv('品牌', esc(p.brand)) + kv('型號', esc(p.model)) + kv('庫存', esc(r.store) + ' ' + p.stock + ' 組') + kv('長度', esc(p.len)) + kv('管徑', esc(p.d)) + kv('擺進我家', `<i class="rbDot ${p.fit}"></i>${p.fit === 'g' ? '浴室門口放得下' : '要再量'}`) + kv('安裝方式', '合併到府') + kv('施工費', $n(it.p) + '／' + it.u + '（修繕工坊）') + kv('施工保固', '三個月') + kv('商品保固', '依原廠保固卡') + kv('揪居家', '屬於「' + esc(p.tpl) + '」改善範本')}
        ${alts.length ? `<button class="rbAcc" data-rb="cmp" aria-expanded="${!!sh.cmp}"><span><b>同價位比較</b><small>${sh.cmp ? '系統依規格挑 ' + alts.length + ' 款，不貶低品牌' : '和 ' + alts.length + ' 款同價位比：長度、材質、價格'}</small></span>${chev}</button>${cmp}` : ''}
        <button class="rbAcc" data-rb="soon"><span><b>適不適合長輩</b><small>握的粗細、建議安裝高度</small></span>${dn}</button>
        <button class="rbAcc" data-rb="soon"><span><b>跟家裡舊的比</b><small>家電檔案沒有舊${esc(it.n.replace(/安裝|（.*）/g, ''))}・第一次安裝</small></span>${dn}</button>
        <button class="btn" style="margin-top:12px" data-rbpick="${sh.it}|${sh.p}">選這款，數量 ${q}，加回預約</button>
        <div style="display:flex;justify-content:center;gap:24px;margin-top:10px"><button class="rbLk" style="color:#555" data-rb="cmp">換一款</button><button class="rbLk" style="color:#555" data-rb="share">分享給家人</button></div>
        <div class="muted" style="font-size:.75em;margin-top:8px;text-align:center">商品、型號、價格為示範</div>`);
    }
    return '';
  }

  // ---------- 家電維修（⑭）、空調（⑮） ----------
  V.rbfix = () => {
    const D = (H().devices || []).filter(d => d.home === 'parents' && !/夜燈|感測|按鈕|閘道/.test(d.name)).slice(0, 3);
    const f = S.rbf || (S.rbf = { dev: S.rbDev || (D[0] && D[0].id), sym: S.rbSym || '異音', slots: ['18–21:30'], desc: '', ck: false });
    const d = D.find(x => x.id === f.dev) || D[0] || { name: '洗衣機', years: 13 };
    const nm = String(d.name || '').split('｜')[0];
    return `${J.hdr('家電維修')}<div class="scroll" style="padding-top:12px">
      ${card(`<div class="rbLh"><b>選哪一台</b><span class="tag">從家電檔案選取</span></div>${D.map(x => `<button class="rbSto" data-rbdev="${x.id}" aria-pressed="${x.id === f.dev}"><span><b>${esc(String(x.name).split('｜')[0])}｜${EN()}家</b><small>${x.years != null ? '使用 ' + x.years + ' 年' : ''}${x.status ? '・' + esc(x.status) : ''}</small></span></button>`).join('')}<button class="rbLk" data-rb="soon" style="margin-top:6px">找不到？依商品類別選，再填型號 ›</button>`)}
      ${card(`<div class="rbLab">家電資料（自動帶入）</div>${kv('類別', esc(nm))}${kv('品牌', '東元')}${kv('型號', 'W1301UW')}${kv('購買日期', '2013/05/18')}${kv('購買門市', '全國電子 建工二門市')}${kv('發票號碼', 'AB-12345678')}
        <div class="rbWarn" style="font-size:.88em"><b>保固已過期</b>・原廠先報價，同意後再維修；大家電原廠到府</div>`)}
      ${card(`<div class="rbLab">聯絡與地址（可修改）</div>${kv('預約人', esc((S.me && S.me.name) || '') + '（你）')}${kv('預約人手機', '0912-345-678')}${kv('到府聯絡人', EN())}${kv('到府聯絡電話', esc(HH().phone || '07-381-2345'))}${kv('縣市', '高雄市')}${kv('行政區', '三民區')}${kv('詳細地址', '建工路 123 號 5 樓')}`)}
      ${card(`<div class="rbLab">怎麼了</div><div class="rbChips">${['異音', '不運轉', '漏水', '定期保養', '其他'].map(x => `<button data-rbsym="${x}" aria-pressed="${f.sym === x}">${x}</button>`).join('')}</div><textarea class="fld" id="rbFixDesc" rows="2" placeholder="例：脫水時很大聲，最近一週開始">${esc(f.desc)}</textarea>
        <div class="rbLab" style="margin-top:10px">方便聯絡的時段</div><div class="rbChips">${SLOTS.map(t => `<button data-rbfslot="${t}" aria-pressed="${f.slots.includes(t)}">${t}</button>`).join('')}</div>`)}
      <div class="card"><button class="rbCk" role="checkbox" aria-checked="${!!f.ck}" data-rb="fixCk"><i></i><span>我已閱讀 <u data-rb="privacy">個資告知事項</u>，同意為報修聯繫蒐集我的個人資料</span></button></div>
      <div class="pad"><button class="btn ${f.ck ? '' : 'rbOff'}" data-rb="fixSubmit">送出報修</button></div></div>`;
  };
  V.rbac = () => {
    const a = S.rba || (S.rba = { svc: '拆運裝套餐', how: 'survey', out: '陽台', ck: false });
    return `${J.hdr('空調移機與清洗')}<div class="scroll" style="padding-top:12px">
      <div class="rbChips pad">${['清洗', '拆運裝套餐', '拆機', '運送', '安裝'].map(x => `<button data-rbac="${x}" aria-pressed="${a.svc === x}">${x}</button>`).join('')}</div>
      ${card(`<div class="rbLab">怎麼處理</div><button class="rbSto" data-rbhow="survey" aria-pressed="${a.how === 'survey'}"><span><b>先場勘再報價</b><small>場勘費 $500／台；不確定管線、室外機能不能裝時選這個</small></span></button><button class="rbSto" data-rbhow="direct" aria-pressed="${a.how === 'direct'}"><span><b>直接預約施工</b><small>師傅到場確認後施工</small></span></button>`)}
      ${card(`<div class="rbLab">冷氣（從家電檔案帶入：客廳冷氣）</div><div class="rbPh"><figure style="width:50%"><img src="${IMG('ac_clean')}" alt=""><figcaption>室內機</figcaption></figure><figure style="width:50%"><img src="${IMG('ac_outdoor')}" alt=""><figcaption>室外機</figcaption></figure></div>
        ${kv('型式', '一對一分離式')}${kv('能力', '3.6 KW 以內')}${kv(a.svc === '清洗' ? '分離式室內機清洗' : '拆＋運＋裝套餐', a.svc === '清洗' ? '$1,899／台' : '$6,000／組')}
        <div class="rbLab" style="margin-top:8px">室外機位置</div><div class="rbChips">${['陽台', '外牆（需吊掛）', '頂樓'].map(x => `<button data-rbout="${x}" aria-pressed="${a.out === x}">${x}</button>`).join('')}</div>`)}
      ${card(`<div class="rbStore"><span>服務門市</span><b>建工二門市（一般服務可預約）</b></div><div class="muted" style="font-size:.8em;margin-top:6px">分離式以管線 5 米內、明管為標準安裝，超出另計；拆機只拆舊機，管線封口現場報價。大家電移機不在三個月保固內。以門市公告為準。</div>`)}
      <div class="card"><button class="rbCk" role="checkbox" aria-checked="${!!a.ck}" data-rb="acCk"><i></i><span>我已了解 <u data-rb="fee">取消與費用說明</u>，並同意 <u data-rb="privacy">個資告知事項</u></span></button></div>
      <div class="pad"><button class="btn ${a.ck ? '' : 'rbOff'}" data-rb="acSubmit">送出預約</button></div></div>`;
  };

  // ---------- 服務進度（⑨）、完工（⑩） ----------
  const TLS = { pkg: ['已受理', '門市店員確認', '已派工', '師傅出發', '到府打卡', '施工中', '完工'], svc: ['已受理', '專人聯繫確認', '協調派工時間', '師傅出發', '施工中', '完工', '已結案'], fix: ['已受理', '原廠檢測中', '維修中', '已結案'], ac: ['已受理', '專人聯繫確認', '場勘', '施工', '已結案'] };
  const TL = o => TLS[o.kind] || TLS.svc;
  V.rbprog = () => {
    const f = S.rbpf || 'all', O = ORD().slice().reverse().filter(o => f === 'all' || o.kind === f || (f === 'svc' && o.kind === 'pkg'));
    return `${J.hdr('服務進度')}<div class="scroll" style="padding-top:12px">
      <div class="muted pad" style="font-size:.82em">修繕工坊流程：了解需求 → 協調派工 → 到府檢修</div>
      <div class="rbChips pad">${[['all', '全部'], ['fix', '家電維修'], ['svc', '修繕與安裝'], ['ac', '空調']].map(([k, n]) => `<button data-rbpf="${k}" aria-pressed="${f === k}">${n}</button>`).join('')}</div>
      ${O.length ? O.map(o => o.kind === 'pkg' ? pkgCard(o) : card(`<div class="rbLh"><b>${esc(o.title)}</b><span class="tag">${KN(o)}</span></div>
        ${o.code ? kv('單號', esc(o.code)) : ''}${kv('地點', EN() + '家')}${o.tech ? kv('協力技師', esc(o.tech)) : ''}${kv(o.kind === 'fix' ? '處理單位' : '服務單位', o.kind === 'fix' ? '原廠' : '全國修繕工坊 ' + esc(o.store || ''))}${o.total ? kv('預估施工費', $n(o.total)) : ''}
        <ol class="rbTl">${TL(o).map((t, i) => `<li class="${i < o.st ? 'dn' : i === o.st ? 'on' : ''}">${t}${i === 0 ? `<small>${esc(o.created)}</small>` : ''}${t === '師傅出發' && o.st === 3 ? `<small>${esc(o.tech || '')}・約 20 分鐘到</small>` : ''}${t === '完工' && o.warrantyTo ? '<small>完工報告＋保固三個月</small>' : ''}</li>`).join('')}</ol>
        ${(o.msgs || []).length ? `<div class="rbLab" style="margin-top:6px">LINE 已通知家人</div>${o.msgs.slice(-2).map(m => `<div class="rbMsg"><span>${hm(m.t)}</span><b>${esc(m.text)}</b></div>`).join('')}` : ''}
        ${o.done ? `<button class="btn ghost" data-rb="done" data-id="${o.id}">看完工報告</button>` : `<button class="btn ghost" data-rbadv="${o.id}">示範：推進到下一步</button>${o.kind === 'svc' ? `<button class="btn ghost" data-rbfin="${o.id}">示範：技師完工，${EN()}用打卡碼驗收</button>` : ''}`}`)).join('') : card('<span class="muted">目前沒有服務紀錄</span>')}
      <div class="pad"><button class="btn" data-rb="entry">預約新的服務</button></div></div>`;
  };
  V.rbdone = () => {
    if (S.rbo === 'PKG') return pkgDone();
    const o = ORD0().find(x => x.id === S.rbo) || ORD0().filter(x => x.done).slice(-1)[0]; if (!o) return pkgOrd() && pkgOrd().done ? pkgDone() : V.rbprog();
    const L = adj((H().assessment && H().assessment.lights) || []), b = L.find(x => roomKey(x[0]) === 'bath');
    return `${J.hdr('完工報告')}<div class="scroll" style="padding-top:12px">
      ${card(`<div class="rbLh"><b>完工報告</b><span class="tag">修繕與安裝</span></div>${kv('完工日期', ymd(o.doneAt))}${kv('服務門市', esc(o.store))}${kv('技師', '陳技師')}
        ${(o.lines || []).map(([n, q]) => kv(n + ' ×' + q, esc(o.place || ''))).join('')}${(o.tags || []).includes('strip') ? kv('門檻提示燈條 ×1', '浴室門檻（揪夜安）') : ''}
        <div class="rbPh"><figure><img src="${IMG('before')}" alt=""><figcaption>施工前</figcaption></figure><figure><img src="${IMG('after')}" alt=""><figcaption>施工後</figcaption></figure></div>
        ${kv('驗收人', EN())}${kv('驗收方式', '長輩打卡碼')}${kv('技師資格', '電類由合格電器承裝業人員施工')}${kv('保固期間', '三個月')}${kv('保固到期日', esc(o.warrantyTo))}`)}
      ${b ? card(`<b>居家地圖｜浴室${b[1] === 'g' ? '轉綠燈' : LN[b[1]]}</b><div class="muted" style="font-size:.88em;margin-top:4px">${esc(b[2])}</div><button class="btn ghost" data-rb="home">回${EN()}家的居家地圖</button>`) : ''}</div>`;
  };

  // ---------- 價目表（⑰）、條款（⑧） ----------
  V.rbprice = () => {
    const t = S.rbpt || 'sp', L = ITEMS.filter(x => t === 'sp' ? x.sp : !x.sp);
    return `${J.hdr('全國修繕工坊價目表')}<div class="scroll" style="padding-top:12px">
      <div class="rbSeg" role="tablist"><button role="tab" data-rbpt="gen" aria-selected="${t === 'gen'}">一般服務（全台）</button><button role="tab" data-rbpt="sp" aria-selected="${t === 'sp'}">特殊服務（限定門市）</button></div>
      ${CATS.map(([k, n]) => { const X = L.filter(x => x.cat === k); return X.length ? card(`<b style="color:var(--brand);font-size:.95em">${n}</b>${X.map(x => `<div class="rbPr"><img src="${IMG(x.img)}" alt=""><span>${esc(x.n)}<small>${esc(x.note || '')}</small></span><b>${$n(x.p)}／${x.u}</b></div>`).join('')}`, 'padding:8px 14px') : ''; }).join('')}
      ${t === 'gen' ? card(`<b style="color:var(--brand);font-size:.95em">空調</b><div class="rbPr"><span>一對一分離式 拆＋運＋裝（3.6 KW 以內）</span><b>$6,000／組</b></div><div class="rbPr"><span>分離式室內機清洗</span><b>$1,899／台</b></div><div class="rbPr"><span>場勘費</span><b>$500／台</b></div>`, 'padding:8px 14px') : ''}
      <div class="muted pad" style="font-size:.8em">材料另計；空趟費 $500；二次施工費 $500／次；加程費 $150／趟（單程 15 公里以上）。價格以門市公告為準。資料：全國修繕工坊網頁（2026/11/30 查詢）</div></div>`;
  };
  V.rbterms = () => {
    const t = S.rbtt || 'priv';
    const P = [['誰蒐集', '全國電子股份有限公司'], ['為了什麼', '只用在這次服務：安排修繕與安裝、聯繫你和到府對象、開立收據、處理保固與客訴'], ['蒐集哪些', '姓名、手機、地址；到府對象（例如家人）的姓名與電話；施工位置、AR 量到的尺寸、施工前後照片'], ['用多久、給誰', '服務期間及保固結束後依法保存；只提供給派工門市與施工技師，在台灣境內使用'], ['你的權利', '可以查詢、閱覽、要求複本、補充或更正、<b>停止使用或刪除</b>，在「會員中心 › 個資與隱私」申請'], ['不提供的話', '<b>無法安排到府服務</b>；照片可以不提供，但技師需要到場確認']];
    const body = t === 'priv' ? card(`<div class="muted" style="font-size:.8em;margin-bottom:6px">2026/11/30 版</div>${P.map(([k, v]) => `<div class="rbKV"><span style="width:76px">${k}</span><b style="text-align:left;flex:1">${v}</b></div>`).join('')}`)
      : t === 'fee' ? card('<div class="rbLt"><b>取消與費用</b><p>技師出發前可免費取消或改期；空趟費 $500、二次施工費 $500／次、加程費 $150／趟；7 天解除權依消費者保護法。</p></div>')
        : card('<div class="rbLt"><b>服務條款（示範）</b><p>費用、取消改期、保固範圍與除外、施工損壞處理、驗收方式。正式條文依全國電子法務確認。</p></div>');
    return `${J.hdr('服務條款與告知事項')}<div class="scroll" style="padding-top:12px">
      <div class="rbSeg" role="tablist">${[['terms', '服務條款'], ['priv', '個資告知'], ['fee', '取消與費用']].map(([k, n]) => `<button role="tab" data-rbtt="${k}" aria-selected="${t === k}">${n}</button>`).join('')}</div>${body}
      <div class="muted pad" style="font-size:.8em">施工範圍<b>不含天花板、牆面裝修與隔間變更</b>。電類工程（插座、開關、燈具）由合格電器承裝業人員施工。</div></div>`;
  };

  // ---------- 動作 ----------
  function submitSvc() {
    const r = S.rb, now = new Date(), its = items(), tags = [];
    its.forEach(({ it }) => tags.push(it.id)); if (stripOn()) tags.push('strip');
    const o = { id: 'S' + now.getTime(), code: newCode(now), ...who(), kind: 'svc', title: its.map(({ it, q }) => it.n.replace(/安裝|（.*）|多向性/g, '') + ' ×' + q).join('、'), lines: its.map(({ it, q }) => [it.n, q]),
      store: r.store, place: r.rooms.map(k => RN[k] + (k === 'bath' ? '門口' : '')).join('、'), rooms: r.rooms.slice(), tags, date: r.date, slot: r.slots.join('、'), total: total(), st: 0, created: ymd(now) + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
      consent: { at: now.toISOString(), terms: '2026/11/30', fee: true, priv: true, elder: !!r.ck.elder, mkt: !!r.ck.mkt } };
    saveOrd(o); S.rb = null; S.stack = S.stack.slice(0, Math.max(1, S.stack.indexOf('rbs'))).concat('rbprog'); render(); toast('已送出：專人會依你選的時段聯繫');
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-rb],[data-rbq],[data-rbcat],[data-rbmat],[data-rbcard],[data-rbswap],[data-rbpick],[data-rbstore],[data-rbroom],[data-rbdate],[data-rbslot],[data-rbck],[data-rbdev],[data-rbsym],[data-rbfslot],[data-rbac],[data-rbhow],[data-rbout],[data-rbpf],[data-rbadv],[data-rbfin],[data-rbpt],[data-rbtt],[data-rbfix],[data-hroom],[data-rbcall],[data-rbdisp],[data-rbgo]');
    if (!t) return; const d = t.dataset, r = S.rb;
    if (d.hroom) { S.hroom = S.hroom === d.hroom ? null : d.hroom; return render(); }
    if (d.rbfix) { S.rbDev = +d.rbfix; S.rbSym = d.sym || null; S.rbf = null; return go('rbfix'); }
    if (d.rbcall || d.rbdisp || d.rbgo) { const o = ORD0().find(x => x.id === (d.rbcall || d.rbdisp || d.rbgo)); if (!o) return;
      if (d.rbcall) { o.st = Math.max(o.st, 1); saveOrd(o); render(); return toast('示範：撥給' + (o.by || '預約人') + '，確認到府時間'); }
      if (d.rbdisp) { o.st = Math.max(o.st, 2); o.tech = '吳技師'; saveOrd(o); render(); return toast('已派工給協力技師吳技師'); }
      o.st = Math.max(o.st, 3); o.msgs = (o.msgs || []).concat([{ t: Date.now(), text: (o.tech || '吳技師') + '出發了，約 20 分鐘到' }]); saveOrd(o); render(); return toast('已出發，已用 LINE 通知家人'); }
    if (d.rbq) { const [id, n] = d.rbq.split('|'); r.q[id] = Math.max(0, (r.q[id] || 0) + (+n)); if (!r.q[id]) delete r.q[id]; return render(); }
    if (d.rbcat) { r.cat = d.rbcat; return render(); }
    if (d.rbmat) { const [id, m] = d.rbmat.split('|'); r.mat[id] = m; if (m === 'buy') { r.prod[id] = r.prod[id] || PRODFOR[id][0]; r.sheet = { t: 'card', it: id, p: r.prod[id], hist: [] }; } return render(); }
    if (d.rbcard) { const [id, p] = d.rbcard.split('|'); const prev = r.sheet && r.sheet.t === 'card' ? r.sheet : null; r.sheet = { t: 'card', it: id, p, hist: prev ? (prev.hist || []).concat(prev.p) : [] }; return render(); }
    if (d.rbswap) { const [id, p] = d.rbswap.split('|'); r.prod[id] = p; r.mat[id] = 'buy'; r.sheet = null; render(); return toast('已換成「' + PROD[p].n + '」，數量沿用'); }
    if (d.rbpick) { const [id, p] = d.rbpick.split('|'); r.prod[id] = p; r.mat[id] = 'buy'; r.sheet = null; render(); return toast('已加回預約：' + PROD[p].n); }
    if (d.rbstore) { r.store = d.rbstore; Object.keys(r.q).forEach(id => { if (IT(id).sp && !spOK(r.store)) delete r.q[id]; }); r.sheet = null; return render(); }
    if (d.rbroom) { const k = d.rbroom, i = r.rooms.indexOf(k); i >= 0 ? r.rooms.splice(i, 1) : r.rooms.push(k); return render(); }
    if (d.rbdate) { r.date = d.rbdate; return render(); }
    if (d.rbslot) { const i = r.slots.indexOf(d.rbslot); i >= 0 ? r.slots.splice(i, 1) : r.slots.push(d.rbslot); return render(); }
    if (d.rbck) { if (e.target.closest('u')) return; r.ck[d.rbck] = !r.ck[d.rbck]; return render(); }
    if (d.rbdev) { S.rbf.dev = +d.rbdev; return render(); }
    if (d.rbsym) { S.rbf.sym = d.rbsym; return render(); }
    if (d.rbfslot) { const L = S.rbf.slots, i = L.indexOf(d.rbfslot); i >= 0 ? L.splice(i, 1) : L.push(d.rbfslot); return render(); }
    if (d.rbac) { S.rba.svc = d.rbac; return render(); }
    if (d.rbhow) { S.rba.how = d.rbhow; return render(); }
    if (d.rbout) { S.rba.out = d.rbout; return render(); }
    if (d.rbpf) { S.rbpf = d.rbpf; return render(); }
    if (d.rbpt) { S.rbpt = d.rbpt; return render(); }
    if (d.rbtt) { S.rbtt = d.rbtt; return render(); }
    if (d.rbadv || d.rbfin) { const o = ORD().find(x => x.id === (d.rbadv || d.rbfin)); if (!o) return; const L = TL(o);
      if (d.rbfin) { const now = Date.now(), w = new Date(now); w.setMonth(w.getMonth() + 3); Object.assign(o, { st: L.length - 1, done: true, doneAt: now, accepted: now, warrantyTo: ymd(w) }); saveOrd(o); S.rbo = o.id; go('rbdone'); return toast('已驗收：完工紀錄寫回家電檔案與居家地圖'); }
      o.st = Math.min(L.length - 1, o.st + 1); if (o.st === L.length - 1) { o.done = true; o.doneAt = Date.now(); } saveOrd(o); return render(); }
    const a = d.rb; if (!a) return;
    if (a === 'adClose' || a === 'adGo' || a === 'adPrice' || a === 'adToday') { clearInterval(adT); S.rbAdSeen = true; if (a === 'adToday') { try { localStorage.setItem('jjj_rb_ad', new Date().toDateString()); } catch (er) { } } const x = document.getElementById('rbAd'); if (x) x.remove(); if (a === 'adGo') { newRb('entry'); go('rbs'); } if (a === 'adPrice') go('rbprice'); return; }
    if (a === 'room') { newRb('room'); S.rb.rooms = [t.dataset.room]; S.rb.cat = 'rail'; if (t.dataset.room === 'bath') S.rb.q.rail = 1; if (t.dataset.room === 'bed') { S.rb.cat = 'elec'; } S.hroom = null; return go('rbs'); }
    if (a === 'entry') return go('rb');
    if (a === 'nav') return toast('示範：正式版開啟地圖導航');
    if (a === 'pkgSubmit') { const o = H().install; if (!o) return; const need = ['terms', 'fee', 'priv', 'elder'].filter(k => !r.ck[k]); if (need.length) return toast('還有 ' + need.length + ' 項必填未勾選');
      const now = Date.now(), x = rwOf(o.code); rwPut(o.code, { booked: now, consent: { at: new Date(now).toISOString(), terms: '2026/11/30', fee: true, priv: true, elder: true, mkt: !!r.ck.mkt }, msgs: (x.msgs || []).concat([{ t: now, text: '已預約全國修繕工坊：工作包已帶入，技師出發時會再通知你' }]) });
      S.rb = null; S.stack = S.stack.slice(0, Math.max(1, S.stack.indexOf('rwb'))).concat('rbprog'); render(); return toast('已送出：工作包交給全國修繕工坊'); }
    if (a === 'svc') { newRb('entry'); return go('rbs'); }
    if (a === 'move') { newRb('dev'); S.rb.cat = 'move'; return go('rbs'); }
    if (a === 'fix') { S.rbf = null; S.rbDev = null; return go('rbfix'); }
    if (a === 'ac') { S.rba = null; return go('rbac'); }
    if (a === 'prog') return go('rbprog');
    if (a === 'done') { S.rbo = t.dataset.id; return go('rbdone'); }
    if (a === 'home') { S.stack = ['home', 'm2']; S.home = 'parents'; return render(); }
    if (a === 'store') { r.sheet = { t: 'store' }; return render(); }
    if (a === 'fee') { if (r) { r.sheet = { t: 'fee' }; return render(); } S.rbtt = 'fee'; return go('rbterms'); }
    if (a === 'feeOk') { r.ck.fee = true; r.sheet = null; return render(); }
    if (a === 'terms') { S.rbtt = 'terms'; return go('rbterms'); }
    if (a === 'privacy') { S.rbtt = 'priv'; return go('rbterms'); }
    if (a === 'shClose') { if (e.target !== t && !e.target.closest('.rbX')) return; r.sheet = null; return render(); }
    if (a === 'cmp') { r.sheet.cmp = !r.sheet.cmp; return render(); }
    if (a === 'cardBack') { const h = r.sheet.hist || []; r.sheet.p = h.pop(); return render(); }
    if (a === 'soon') return toast('示範：正式版依商品小卡 10 區塊展開');
    if (a === 'share') return toast('示範：用 LINE 分享這張商品小卡給家人');
    if (a === 'photo') return toast('示範：正式版開啟相機或相簿');
    if (a === 'next') {
      if (r.step === 1) { const ta = document.getElementById('rbDesc'); r.desc = ta ? ta.value.trim() : r.desc; const er = document.getElementById('rbErr');
        if (!r.rooms.length || !r.desc || !r.date || !r.slots.length) { if (er) er.textContent = !r.rooms.length ? '請選施工位置' : !r.desc ? '請描述需求' : !r.date ? '請選希望的日期' : '請選方便聯繫的時段'; return; } }
      r.step++; return render();
    }
    if (a === 'submit') { const elder = S.home === 'parents' || r.from === 'room'; const need = ['terms', 'fee', 'priv'].concat(elder ? ['elder'] : []).filter(k => !r.ck[k]); if (need.length) return toast('還有 ' + need.length + ' 項必填未勾選'); return submitSvc(); }
    if (a === 'fixCk') { S.rbf.ck = !S.rbf.ck; return render(); }
    if (a === 'acCk') { S.rba.ck = !S.rba.ck; return render(); }
    if (a === 'fixSubmit') { const f = S.rbf; if (!f.ck) return toast('請先勾選個資告知事項'); const ta = document.getElementById('rbFixDesc'); const D = (H().devices || []).find(x => x.id === f.dev); const now = new Date();
      saveOrd({ id: 'F' + now.getTime(), code: newCode(now), ...who(), kind: 'fix', dev: f.dev, sym: f.sym, title: (D ? String(D.name).split('｜')[0] : '洗衣機') + '｜' + f.sym, st: 1, created: ymd(now), desc: ta ? ta.value : '' }); S.rbf = null; S.stack = S.stack.slice(0, Math.max(1, S.stack.indexOf('rbfix'))).concat('rbprog'); render(); return toast('已送出報修：原廠先報價，同意後再維修'); }
    if (a === 'acSubmit') { const x = S.rba; if (!x.ck) return toast('請先勾選取消與費用、個資告知'); const now = new Date();
      saveOrd({ id: 'A' + now.getTime(), code: newCode(now), ...who(), kind: 'ac', title: '客廳冷氣｜' + x.svc, st: 0, created: ymd(now), total: x.how === 'survey' ? 500 : 6000, store: '建工二門市' }); S.rba = null; S.stack = S.stack.slice(0, Math.max(1, S.stack.indexOf('rbac'))).concat('rbprog'); render(); return toast('已送出：專人會聯繫你約場勘或施工'); }
  });

  // ---------- 揪夜安：確認送出（取代原「預約修繕」頁；與修繕與安裝同一套同意清單） ----------
  V.rwb = () => {
    const o = H().install; if (!o) return V.rb();
    const r = S.rb && S.rb.from === 'pkg' ? S.rb : newRb('pkg'), x0 = rwOf(o.code), x = Object.assign({}, x0, { booked: x0.booked || ['進行中', '待驗收', '已完成'].includes(o.status) }), m = (H().assessment && H().assessment.measures) || {}, p = H().plan || {};
    const C = [['terms', `我已閱讀並同意 <u data-rb="terms">服務條款</u>（2026/11/30 版）`], ['fee', `我已了解 <u data-rb="fee">取消與費用說明</u>（單獨視窗，含 7 天解除權）`], ['priv', `我已閱讀 <u data-rb="privacy">個資告知事項</u>，同意只為這次施工蒐集與利用`], ['elder', `這是${EN()}家：我已取得${EN()}同意到府施工<small>技師出發前，會再打電話通知${EN()}</small>`]];
    const need = C.length - C.filter(([k]) => r.ck[k]).length, sd = String(o.slot || ''), tm = (String(o.label || '').match(/\d{1,2}:\d{2}[–-]\d{1,2}:\d{2}/) || [''])[0];
    const plan = p.plan && J.planName ? J.planName(p.plan) + (p.monthly ? ' ' + Number(p.monthly).toLocaleString('en-US') + ' 元／月' : '') : '揪夜安';
    return `${J.hdr('揪夜安｜確認送出')}<div class="scroll"><div class="pad" style="padding-bottom:4px">${stepper(['選方案', '排時間', '確認送出'], 2)}</div>
      <div class="rbHint" style="margin-top:10px">工作包已由門市店員審核，不用再選項目或量尺寸</div>
      ${card(kv('方案', esc(plan)) + kv('施工單位', '全國修繕工坊 ' + esc(HH().store || '')) + kv('施工地址', esc(addr())) + kv('希望日期', sd ? esc(sd.slice(0, 10).replace(/-/g, '/')) : '待門市排定') + kv('希望時段', tm ? esc(tm) : '—') + kv('到府聯絡人', EN()) + kv('到府聯絡電話', esc(HH().phone || '07-381-2345')), 'padding:10px 16px')}
      ${card(`<div class="rbLab">工作包（揪夜安安裝包）</div>${JOB().map(([n, q, w]) => kv(n + ' ×' + q, esc(w))).join('')}${m.corridor_cm ? kv('走道寬（技師覆核）', m.corridor_cm + ' cm') : ''}${m.threshold_cm != null ? kv('門檻高（技師覆核）', m.threshold_cm + ' cm') : ''}<div class="muted" style="font-size:.8em;margin-top:4px">尺寸由手機量測，技師到府再覆核</div>`, 'padding:10px 16px')}
      ${x.booked ? card(`<b>已送出</b><div class="muted" style="font-size:.88em;margin-top:2px">工作包已交給全國修繕工坊；技師出發、到府、完工都會用 LINE 通知你</div>`)
        : card(`<div class="rbLab">送出前請確認（必填每項都要勾選）</div>${C.map(([k, t]) => `<button class="rbCk" role="checkbox" aria-checked="${!!r.ck[k]}" data-rbck="${k}"><i></i><span>${t}</span></button>`).join('')}<button class="rbCk opt" role="checkbox" aria-checked="${!!r.ck.mkt}" data-rbck="mkt"><i></i><span>（選填）同意收到全國電子修繕優惠訊息</span></button>`)}
      <div class="pad">${x.booked ? '<button class="btn" data-rb="prog">看服務進度</button>' : `<button class="btn ${need ? 'rbOff' : ''}" data-rb="pkgSubmit" ${need ? 'aria-disabled="true"' : ''}>送出預約</button>${need ? `<div class="muted" style="text-align:center;font-size:.85em;margin-top:6px">還有 <b>${need} 項必填</b>未勾選</div>` : ''}`}</div></div>${sheet()}`;
  };
  ['rwb'].forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });

  // 服務進度：揪夜安這張單（打卡碼、技師位置、LINE 通知都在同一張）
  function pkgCard(o) {
    const r = o.rw, M = r.msgs || [], wait = o.inst && o.inst.status === '待驗收';
    const sub = (t, i) => t === '已受理' ? `<small>${esc(o.created)}</small>` : t === '門市店員確認' && i < o.st ? `<small>${esc(o.label)} 到府</small>`
      : t === '師傅出發' && (o.st === 3 || o.st === 4) ? `<small>${esc(o.tech)}・<button class="rbLk" data-go="trk">看師傅位置 ›</button></small>` : t === '到府打卡' && !r.in ? `<small>${EN()}開門後給師傅 4 碼</small>` : t === '完工' ? `<small>${wait ? '等你或' + EN() + '驗收' : '完工報告＋保固三個月'}</small>` : '';
    return card(`<div class="rbLh"><b>${esc(o.title)}</b><span class="tag">修繕與安裝</span></div>${kv('單號', esc(o.code))}${kv('施工單位', '全國修繕工坊 ' + esc(o.store))}${kv('協力技師', esc(o.tech || '派工後顯示'))}
      <ol class="rbTl">${TL(o).map((t, i) => `<li class="${i < o.st || (o.done && i === o.st) ? 'dn' : i === o.st ? 'on' : ''}">${t}${sub(t, i)}</li>`).join('')}</ol>
      ${wait ? '<button class="btn" data-go="ip">去驗收</button>' : o.done ? '<button class="btn ghost" data-rb="done" data-id="PKG">看完工報告</button>' : ''}`)
      + (r.code && !r.in ? card(`<b>${EN()}的打卡碼</b><div class="rbCode" aria-label="打卡碼 ${esc(r.code.split('').join(' '))}">${r.code.split('').map(c => `<span>${esc(c)}</span>`).join('')}</div><div class="muted" style="font-size:.85em;text-align:center">師傅到門口才給；不要在電話或 LINE 提供</div>`) : '')
      + (M.length ? card(`<div class="rbLh"><b>LINE 已通知家人</b><button class="rbLk" data-go="rwl">看全部 ›</button></div>${M.slice(-3).map(m => `<div class="rbMsg"><span>${hm(m.t)}</span><b>${esc(m.text)}</b></div>`).join('')}`) : '');
  }

  // 完工報告：只留一份（原修繕工坊施工紀錄併進來）
  function pkgDone() {
    const o = pkgOrd(); if (!o) return V.rbprog();
    const st = o.rw.star || 0, acc = H().acceptance, L = adj((H().assessment && H().assessment.lights) || []), b = L.find(x => roomKey(x[0]) === 'bath');
    return `${J.hdr('完工報告')}<div class="scroll" style="padding-top:12px">
      ${card(`<div class="rbLh"><b>${esc(o.title)}</b><span class="tag">修繕與安裝</span></div>
        <div class="rbPh"><figure><img src="repair/before.jpg" alt="施工前：夜間走道很暗"><figcaption>施工前</figcaption></figure><figure><img src="repair/after.jpg" alt="施工後：夜燈與門檻燈條亮起"><figcaption>施工後</figcaption></figure><figure><img src="${IMG('light_after')}" alt="夜燈"><figcaption>夜燈</figcaption></figure></div>
        ${o.doneAt ? kv('完工日期', ymd(o.doneAt)) : ''}${kv('施工單位', '全國修繕工坊 ' + esc(o.store))}${kv('協力技師', esc(o.tech))}${kv('技師資格', '電類由合格電器承裝業人員施工')}
        ${JOB().map(([n, q, w]) => kv(n + ' ×' + q, esc(w))).join('')}${kv('驗收人', esc((acc && acc.by_name) || EN()))}${kv('驗收方式', '長輩打卡碼＋按「我很好」')}${kv('保固期間', '三個月')}${o.warrantyTo ? kv('保固到期日', esc(o.warrantyTo)) : ''}
        <div class="muted" style="font-size:.8em;margin-top:4px">照片為示意；正式版為技師完工實拍。</div>`)}
      ${b ? card(`<b>居家地圖｜浴室${b[1] === 'g' ? '轉綠燈' : LN[b[1]]}</b><div class="muted" style="font-size:.88em;margin-top:4px">${esc(b[2])}</div>`) : ''}
      ${card(`<b>幫${esc(o.tech || '技師')}評分</b><div class="rbStar" role="group" aria-label="評分">${[1, 2, 3, 4, 5].map(i => `<button data-a="rwStar" data-i="${i}" class="${i <= st ? 'on' : ''}" aria-label="${i} 顆星" aria-pressed="${i <= st}">★</button>`).join('')}</div>`)}
      <div class="pad"><button class="btn" data-a="rwShare">分享給家人（LINE）</button><button class="btn ghost" data-rb="home">回${EN()}家的居家地圖</button></div></div>`;
  }
  V.rwr = () => { S.rbo = 'PKG'; return V.rbdone(); };

  // ---------- 門市待辦、技師今日工單看得到同一張單（斷點 3） ----------
  const L3 = J.LOAD && J.LOAD.d3;
  if (L3) J.LOAD.d3 = async () => { await L3(); try { if (!S.ahome) S.ahome = await J.api('/advisor/home'); } catch (e) { } };
  function staffD3() {
    const O = ORD0().filter(o => !o.done && o.kind !== 'fix').slice().reverse(), I = ((S.ahome && S.ahome.installs) || []).filter(w => w.status !== '已完成');
    const row = o => { const dis = (o.st || 0) >= 2;
      return `<div class="rbSt"><div class="rbLh"><b>${esc(o.title)}</b><span class="rbTag ${dis ? '' : 'ok'}">${dis ? '已派工' : '新預約'}</span></div>${kv('單號', esc(o.code || o.id))}${kv('家庭', esc((o.hh || '') + (o.by ? '（' + o.by + '預約）' : '')))}${kv('希望日期', esc(o.date || '—'))}${kv('聯繫時段', esc(o.slot || '—'))}
        ${dis ? kv('協力技師', esc(o.tech || '吳技師')) : `<div class="rbBt"><button class="btn ghost" data-rbcall="${o.id}">打電話確認</button><button class="btn" data-rbdisp="${o.id}">派工給協力技師</button></div>`}</div>`; };
    const pk = w => `<div class="rbSt"><div class="rbLh"><b>揪夜安安裝包</b><span class="rbTag">${esc(w.status)}</span></div>${kv('單號', esc(w.code))}${kv('家庭', esc(w.household))}${kv('到府時間', esc(w.label))}${kv('協力技師', esc(w.assignee || '待指派'))}</div>`;
    return `<div class="ly"><h3><span class="dot" style="background:#A3002E"></span>報修與預約（${O.length + I.length}）</h3>${O.length + I.length ? I.map(pk).join('') + O.map(row).join('') : '<div class="rs">目前沒有新的報修與預約</div>'}</div>`;
  }
  function staffT1() {
    const O = ORD0().filter(o => !o.done && o.kind !== 'fix' && (o.st || 0) >= 2); if (!O.length) return '';
    const FL = ['出發', '雷達打卡（到樓下 100 公尺內才能打卡）', '輸入長輩 4 碼才開工', '覆核尺寸、拍施工前照片', '完工回報＋施工後照片'];
    return `<div class="sec">全國修繕工坊預約</div>` + O.map(o => { const c = o.st >= 3 ? 1 : 0;
      return card(`<div class="rbLh"><b>${esc(o.date || '')}　${esc(o.hh || '')}</b><span class="rbTag">${KN(o)}</span></div>${kv('單號', esc(o.code || o.id))}${kv('地址', esc(o.addr || addr()))}${kv('工作包', esc(o.title))}${o.place ? kv('施工位置', esc(o.place)) : ''}
        ${c ? '<div class="rbWarn" style="background:#E3F4EA;color:#1F7A4B">已出發，已用 LINE 通知家人</div>' : `<div class="rbBt"><button class="btn" data-rbgo="${o.id}">出發（通知家人）</button><button class="btn ghost" data-rb="nav">導航</button></div>`}
        <div class="rbLab" style="margin-top:10px">到府流程</div><ol class="rbTl">${FL.map((t, i) => `<li class="${i < c ? 'dn' : i === c ? 'on' : ''}">${t}</li>`).join('')}</ol>`); }).join('');
  }

  // ---------- 家電詳情：維修與服務紀錄（斷點 4） ----------
  function devRec(id) {
    const O = ORD0().filter(o => o.kind === 'fix' && o.dev === id).slice().reverse();
    return card(`<div class="rbLab">維修與服務紀錄</div>${O.length ? O.map(o => `<div class="row"><span>${esc(o.sym || o.title)}<span class="muted" style="display:block;font-size:.85em">${esc(o.created)}・家電維修・${esc(TL(o)[o.st] || '')}</span></span><button class="tag" data-rb="prog">${o.done ? '看紀錄' : '看進度'}</button></div>`).join('') : '<div class="muted" style="font-size:.88em">還沒有維修與服務紀錄；報修或保養完成後會自動寫進這裡</div>'}`, 'padding:10px 14px');
  }

  // ---------- 首頁「線上報修」紅點（M29）：有進行中的單且服務進度有新更新、還沒看才亮 ----------
  const SEEN = 'jjj_rb_seen';
  function badge() { let s = 0; try { s = +localStorage.getItem(SEEN) || 0; } catch (e) { } return ORD().some(o => (o.upd || 0) > s && (!o.done || (o.doneAt || 0) > s)); }
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(v => { if (v === 'rbprog' || v === 'rbdone') { try { localStorage.setItem(SEEN, String(Date.now())); } catch (e) { } } });

  window.JJJRB = { adj, pop, todo, roomKey, orders: ORD, badge, staffD3, staffT1, devRec, KN, TL };
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rbDesc' && S.rb) S.rb.desc = e.target.value; if (e.target && e.target.id === 'rbFixDesc' && S.rbf) S.rbf.desc = e.target.value; });
})();
