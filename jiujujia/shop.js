// 揪居家｜線上購物重做（2026/12/02 使用者定稿「示意_線上購物重做_定稿」並說「按照這樣的方式實作」）
// ① 首頁 ② 分類（冷暖空調：坪數篩選）③ 商品頁（3D、AR、放進我家看看＋適配判斷）④ AR 擺完（量測數據、存到我家）
// ⑤ 揪夜安方案專區（預設收合；展開為長輩家公版情境＋同方案商品＋組合優惠）⑥ 購物車（訪客可放、組合整組顯示、選安裝時段）
// 現有購物車與訂單規則不改（使用者 12/02「#14 不要改現有的後端機制」）；只新增「線上購物下單」API（使用者 12/02 選「新增一支結帳 API」）。
// 商品與價格：12/02 全國電子官網資料（以官網為準）；揪居家商品沿用原型清單。組合優惠：2 件 95 折、3～4 件 9 折、5 件 85 折。
(function () {
  // =====================================================================
  // 共用資料（前端、Demo 模擬後端、實用版 API 都讀這一份）
  // =====================================================================
  const A = 'home/appl/', SH = 'home/shop/';
  const AC = (o) => Object.assign({ cat: 'ac', img: A + '02.jpg', inst: 1, size: [82, 30, 24] }, o);
  const P = [
    AC({ sku: 'ac_hi36', n: '日立豪華型冷暖空調 3.6kW RAC-36VP', br: 'HITACHI 日立', no: '2152784', price: 31017, was: 36490, kw: 3.6, fit: [5, 6], grade: 1, alt: 'ac_hi28', tags: ['凍結洗淨', '防霉風扇', '機體防霉 5 段', '台灣製造'], spec: [['冷氣能力', '3.6kW'], ['暖氣能力', '3.8kW'], ['CSPF', '6.24']] }),
    AC({ sku: 'ac_hi28', n: '日立豪華型冷暖空調 2.8kW RAC-28VP', br: 'HITACHI 日立', price: 29690, kw: 2.8, fit: [4, 5], grade: 1, tags: ['凍結洗淨', '防霉風扇', '台灣製造'], spec: [['冷氣能力', '2.8kW'], ['適用', '4～5 坪'], ['能效', '1 級']] }),
    AC({ sku: 'ac_pa28', n: 'Panasonic 變頻冷暖 UJ 精緻 2.8kW', br: 'Panasonic', price: 29920, was: 35200, kw: 2.8, fit: [4, 5], grade: 1, tags: ['變頻冷暖'], spec: [['冷氣能力', '2.8kW'], ['適用', '4～5 坪'], ['能效', '1 級']] }),
    AC({ sku: 'ac_he23', n: '禾聯 AR3 變頻冷暖（耀金防鏽）HO-AR23H3', br: '禾聯', price: 20000, kw: 2.3, fit: [3, 4], grade: 1, tags: ['耀金防鏽'], spec: [['冷氣能力', '2.3kW'], ['適用', '3～4 坪'], ['能效', '1 級']] }),
    AC({ sku: 'ac_sa23', n: '台灣三洋 變頻冷暖 速捷淨 2.3kW', br: '台灣三洋', price: 18500, was: 23200, kw: 2.3, fit: [3, 4], grade: 1, tags: ['速捷淨'], spec: [['冷氣能力', '2.3kW'], ['適用', '3～4 坪'], ['能效', '1 級']] }),
    { sku: 'wm_wh10', n: '惠而浦 10KG 直立式洗衣機 WM10GN', cat: 'wash', img: A + '01.jpg', price: 7590, was: 9500, inst: 1 },
    { sku: 'tv_he43', n: '禾聯 43型 4K QLED Google TV HX-43QM370F', cat: 'tv', img: A + '05.jpg', price: 11490, was: 18900 },
    { sku: 'dh_nwt6', n: 'NWT 威技 一級能效 6L 除濕機', cat: 'dehum', img: A + '06.jpg', price: 3588, was: 4890 },
    // 揪居家原型商品（與 store3.js 線上購物商品同價）
    { sku: 'light', n: 'IRIS LED 造型感應燈（電池式）', cat: 'care', img: 'pk/elife/x35d_感應燈_BSL-SMSP_v1.jpg', price: 597, on: 'IRIS LED 造型感應燈 BSL-SMSP', no: '2165872', ft: '人體感應自動亮燈｜高亮、低亮兩段調光｜乾電池供電，免插電、免配線' }, // 12/13 官網價
    { sku: 'strip', n: 'PHILIPS WiZ 全彩燈帶 2 米', cat: 'care', img: 'pk/elife/x35d_燈帶_PW001_v2.jpg', price: 1990, on: 'PHILIPS WiZ 全彩燈帶 2 米 PW001', no: '2121313', ft: '全彩 1600 萬色｜可自由剪裁｜Wi‑Fi＋藍牙連線' },
    { sku: 'wizsensor', n: 'PHILIPS WiZ 動作感應器', cat: 'care', img: 'pk/elife/x35d_動作感應器_PW007_v1.jpg', price: 999, on: 'PHILIPS WiZ 動作感應器 PW007', no: '2121312', ft: '有人走過自動開燈、人走即暗｜探測距離 3 米｜2 顆鹼性電池' },
    { sku: 'wizbulb', n: '飛利浦照明 WiZ 全彩球泡', cat: 'care', img: 'pk/elife/x35d_球泡_PW004_v1.jpg', price: 799, on: '飛利浦照明 WiZ 全彩球泡 PW004', no: '2121357', ft: 'Wi‑Fi 直連免網關｜App 調色 1600 萬色｜806 流明、7.5W' },
    { sku: 'callbell', n: 'KINYO 直流式遠距離無線門鈴（床邊呼叫鈴）', cat: 'care', img: 'home/shop/callbell.jpg', price: 249, on: 'KINYO 直流式遠距離無線門鈴 DB-371', no: '2107531', ft: '超高頻設計，空間穿透力高｜按下後在家裡響，給同住家人或鄰居' },
    { sku: 'heater', n: 'Panasonic 30 型浴室暖風機', cat: 'care', img: 'pk/elife/x35d_暖風機_FV30BD1R_v1.jpg', price: 11650, on: 'Panasonic 30 型浴室暖風機 FV-30BD1R', no: '2161111', inst: 1, volts: [['110V', 'FV-30BD1R', '2161111', '無線遙控器｜12 項安全設計｜陶瓷加熱器｜直流馬達'], ['220V', 'FV-30BD1W', '2161110', '無線遙控器｜12 項安全設計｜乾燥烘衣｜定時功能']] },
    { sku: 'ceiling', n: '舞光 30W 雲朵吸頂燈（含師傅安裝）', cat: 'care', img: 'pk/elife/x35d_吸頂燈_DCEN30WR2_v1.jpg', price: 1910, item: 1110, fee: 800, inst: 1, on: '舞光 30W 雲朵吸頂燈 D-CEN30WR2', no: '2155346', ft: '通過 CNS 認證｜無藍光危害｜高光效 100LM/W' }, // 吸頂燈 1,110＋師傅安裝 800；第二盞起安裝 600
    { sku: 'mat', n: '止滑地墊', cat: 'care', img: SH + 'mat.jpg', price: 139, on: 'KEYTOSS P5600 專利環保止滑墊', no: '2117310', ft: 'SGS 無毒認證｜可自然分解｜親膚' },
    { sku: 'rail', n: '起身扶手（含師傅安裝）', cat: 'care', img: SH + 'rail.jpg', price: 1499, item: 699, fee: 800, inst: 1, on: '手易坊 抗菌防滑超荷重扶手 52cm', no: '2162587', ft: '耐腐蝕、耐重｜抗菌表層｜防滑握持' }, // 扶手 699＋師傅安裝 800（12/07 使用者選甲）
    { sku: 'gas', n: '瓦斯偵測器', cat: 'care', img: A + '11.jpg', price: 1290 },
    { sku: 'smoke', n: '煙霧偵測器', cat: 'care', img: A + '11.jpg', price: 690 },
    { sku: 'plug', n: '智慧插座', cat: 'care', img: A + '12.jpg', price: 590 },
    { sku: 'ih', n: 'IH 單口爐', cat: 'care', img: A + '12.jpg', price: 2490 },
    { sku: 'speaker', n: '語音報平安音箱', cat: 'care', img: A + '12.jpg', price: 1490 },
    { sku: 'hygro', n: '溫濕度計', cat: 'care', img: A + '12.jpg', price: 490 },
    { sku: 'rack', n: '電動曬衣架（含師傅安裝）', cat: 'care', img: A + '12.jpg', price: 6990, inst: 1 },
    { sku: 'washer', n: '洗脫烘洗衣機（1 級能效，含舊機回收）', cat: 'wash', img: A + '01.jpg', price: 26900, inst: 1 },
    { sku: 'ac', n: '1 級變頻冷氣（含標準安裝、舊機回收）', cat: 'ac', img: A + '02.jpg', price: 32900, inst: 1 },
    // S130：修或換新比較的六款（價格與 appl.js REN 同一份）
    { sku: 'washer_a', n: '直立式變頻洗衣機 13 kg（甲款）', cat: 'wash', img: A + '01.jpg', price: 18900, inst: 1, cmp: 1 },
    { sku: 'washer_b', n: '直立式變頻洗衣機 12 kg（乙款）', cat: 'wash', img: A + '01.jpg', price: 16900, inst: 1, cmp: 1 },
    { sku: 'washer_c', n: '直立式定頻洗衣機 12 kg（丙款）', cat: 'wash', img: A + '01.jpg', price: 13900, inst: 1, cmp: 1 },
    { sku: 'ac_a', n: '變頻分離式冷氣 3.6 kW（甲款）', cat: 'ac', img: A + '02.jpg', price: 32900, inst: 1, cmp: 1 },
    { sku: 'ac_b', n: '變頻分離式冷氣 3.6 kW（乙款）', cat: 'ac', img: A + '02.jpg', price: 29900, inst: 1, cmp: 1 },
    { sku: 'ac_c', n: '變頻分離式冷氣 4.1 kW（丙款）', cat: 'ac', img: A + '02.jpg', price: 27900, inst: 1, cmp: 1 },
    { sku: 'fridge', n: '1 級能效冰箱（含舊機回收）', cat: 'fridge', img: A + '04.jpg', price: 28900, inst: 1 },
    { sku: 'dimlight', n: '可調光感應夜燈（心願預購）', cat: 'care', img: A + '07.jpg', price: 590 },
  ];
  const BY = Object.fromEntries(P.map((p) => [p.sku, p]));
  // 揪夜安｜臥室到浴室（12/02 公版統一：長輩家公版，① 床邊 ② 走道 ③ 浴室門口）
  const NIGHT = {
    id: 'night', n: '揪夜安｜臥室到浴室', img: 'home/tpl/A_plan.jpg',
    pins: [['床邊', 47.8, 33], ['走道', 42.8, 42.8], ['浴室門口', 60.6, 48.1]],
    items: [
      { sku: 'light', q: 3, pin: [1, 2, 3], why: '床邊、走道、浴室門口各 1' },
      { sku: 'callbell', q: 1, pin: [1], why: '躺著按一下，家裡門鈴會響' },
      { sku: 'strip', q: 1, pin: [3], why: '浴室門檻高 3 cm' },
      { sku: 'mat', q: 1, pin: [3], why: '浴室門口地面濕' },
      { sku: 'rail', q: 1, pin: [1], why: '床邊起身用｜含師傅安裝', opt: 1 },
    ],
  };
  const TIERS = [[2, 0.95, '95 折'], [3, 0.9, '9 折'], [5, 0.85, '85 折']];
  const rateOf = (n) => { let r = null; for (const t of TIERS) if (n >= t[0]) r = t; return r; };
  // 依購物車算揪夜安組合：L = [{sku, qty}]
  function combo(L) {
    const ids = NIGHT.items.map((x) => x.sku), M = (L || []).filter((x) => ids.includes(x.sku) && x.qty > 0);
    const sum = M.reduce((a, x) => a + BY[x.sku].price * x.qty, 0), t = rateOf(M.length);
    const off = t ? Math.round(sum * (1 - t[1])) : 0;
    const next = TIERS.find((x) => x[0] > M.length) || null;
    return { items: M, n: M.length, sum, tier: t, off, next, missing: ids.filter((k) => !M.some((x) => x.sku === k)) };
  }
  // 依品項算訂單（後端一律用這支重算，不信任前端金額）
  function quote(L) {
    const items = (L || []).map((x) => ({ sku: String(x.sku), qty: Math.max(1, Math.min(20, x.qty | 0 || 1)) })).filter((x) => BY[x.sku]);
    const c = combo(items), sub = items.reduce((a, x) => a + BY[x.sku].price * x.qty, 0);
    return { items, combo: c, sub, total: sub - c.off, inst: items.some((x) => BY[x.sku].inst) };
  }
  window.JJJSHOP = { P, BY, NIGHT, TIERS, combo, quote };

  const orderItems = (Q) => Q.items.map((x) => ({ id: x.sku, n: BY[x.sku].n + (x.qty > 1 ? ' ×' + x.qty : ''), monthly: 0, one: BY[x.sku].price * x.qty, g: '商品' }))
    .concat(Q.combo.off ? [{ id: 'night_combo', n: `揪夜安組合優惠（${Q.combo.n} 件 ${Q.combo.tier[2]}）`, monthly: 0, one: -Q.combo.off, g: '折扣' }] : []);
  const isAppl = (p) => ['ac', 'wash', 'tv', 'dehum', 'fridge'].includes(p.cat);
  const chk = (b) => {
    if (!String(b.name || '').trim() || !String(b.phone || '').trim() || !String(b.address || '').trim()) return '請填寫收件人、電話與地址';
    if (!b.pay) return '請選擇付款方式';
    return null;
  };

  // =====================================================================
  // Demo 模擬後端：新增 POST /api/shop/order（現有 /api/cart 不動）
  // =====================================================================
  const ST = window.JJJSTORE;
  if (ST && ST.now && !window.JJJ_LIVE) {
    const { one, run, persist, J: SJ, ERR } = ST;
    const hidOf = (uid) => { const r = one('SELECT id FROM households WHERE owner_id=?', [uid]) || one('SELECT household_id AS id FROM members WHERE user_id=?', [uid]); return r ? r.id : null; };
    // 12/05：原本 SQL 是 SELECT 1，表永遠不存在，每次 /api 呼叫都重存整個資料庫，會蓋掉其他分頁剛寫入的資料（例如門市店員的登入）；改成建一張標記表
    ST.add('shop_order', 'CREATE TABLE IF NOT EXISTS shop_order (done INTEGER);', [
      ['POST', /^\/api\/shop\/order$/, 'any', (u, m, b) => {
        if (!u) return ERR('請先登入', 401);
        const Q = quote(b.items); if (!Q.items.length) return ERR('購物車是空的', 400);
        const er = chk(b); if (er) return ERR(er, 400);
        if (Q.inst && !b.slot) return ERR('請選擇安裝時段', 400);
        const hid = hidOf(u.id) || 0, code = 'EC' + Date.now().toString(36).slice(-6).toUpperCase(), now = ST.now();
        run('INSERT INTO orders(household_id,code,items,monthly,one_time,pay,status,note,by_id,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)', [hid, code, JSON.stringify(orderItems(Q)), 0, Q.total, String(b.pay), '已成立', JSON.stringify({ name: b.name, phone: b.phone, address: b.address, kind: '線上購物', slot: b.slot || null, combo: Q.combo.off ? { n: Q.combo.n, off: Q.combo.off } : null }), u.id, now]);
        if (hid) for (const x of Q.items) { const p = BY[x.sku]; if (isAppl(p) || p.cat === 'care') run("INSERT INTO devices(household_id,home,name,years,grade,status,warn,kwh,warranty,old,source,qty) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)", [hid, 'parents', p.n, 0, p.grade || null, '正常', 0, null, '保固 1 年', 0, '購買紀錄', x.qty]); }
        if (hid) run('INSERT INTO notifications(household_id,audience,channel,kind,title,body,link,created_at) VALUES(?,?,?,?,?,?,?,?)', [hid, 'owner', 'App', 'order', '線上購物訂單已成立 ' + code, Q.inst ? '安裝時段：' + b.slot + '；門市店員會再打電話確認' : '商品將依物流配送', '', now]);
        persist(); return SJ({ code, total: Q.total, off: Q.combo.off });
      }],
    ]);
  }

  // =====================================================================
  // 實用版：同一支 API 接 Supabase（訂單寫進現有 orders；家電檔案寫入失敗不影響下單）
  // =====================================================================
  if (window.JJJ_LIVE) {
    (function boot() {
      if (!window.JJJLIVEAPI || !window.JJJLIVEAPI.H) return setTimeout(boot, 30);
      const { q, db, J: LJ, E, rpc } = window.JJJLIVEAPI.H;
      window.JJJLIVEAPI._routes.unshift(['POST', /^\/api\/shop\/order$/, window.JJJLIVEAPI.H.NOHH, async (c, m, b) => {
        const Q = quote(b.items); if (!Q.items.length) throw new E('購物車是空的');
        const er = chk(b); if (er) throw new E(er); if (Q.inst && !b.slot) throw new E('請選擇安裝時段');
        const code = 'EC' + Date.now().toString(36).slice(-6).toUpperCase();
        await q(db('orders').insert({ household_id: c.hid, code, items: orderItems(Q), monthly: 0, one_time: Q.total, pay: String(b.pay), status: '已成立', note: JSON.stringify({ name: b.name, phone: b.phone, address: b.address, kind: '線上購物', slot: b.slot || null, combo: Q.combo.off ? { n: Q.combo.n, off: Q.combo.off } : null }), by_id: c.uid }));
        if (c.hid) { try { await q(db('devices').insert(Q.items.filter((x) => isAppl(BY[x.sku]) || BY[x.sku].cat === 'care').map((x) => ({ household_id: c.hid, home: 'parents', name: BY[x.sku].n, years: 0, grade: BY[x.sku].grade || null, status: '正常', warn: false, warranty: '保固 1 年', old: false, source: '購買紀錄', qty: x.qty })))); } catch (e) { /* 家電檔案權限不足時略過 */ } }
        if (c.hid) { try { await rpc('notify_household', { p_household: c.hid, p_kind: 'order', p_title: '線上購物訂單已成立 ' + code, p_body: Q.inst ? '安裝時段：' + b.slot : '商品將依物流配送', p_link: null }); } catch (e) { } }
        return LJ({ code, total: Q.total, off: Q.combo.off });
      }]);
    })();
  }

  // =====================================================================
  // 畫面
  // =====================================================================
  const JJ = window.JJJ; if (!JJ) return;
  const { V, S, esc, toast, render, api } = JJ;
  const nf = (n) => Number(n).toLocaleString('en-US'), $ = (n) => 'NT$' + nf(n);
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } return v; };
  const CART = () => (LS('jjj_ecart') || []).filter((x) => BY[x.sku]);
  const setCart = (L) => LS('jjj_ecart', L.filter((x) => x.qty > 0));
  const addItems = (items, src) => { const L = CART(); for (const it of items) { const p = BY[it.sku]; if (!p) continue; const q = Math.max(1, it.qty | 0 || 1), o = L.find((x) => x.sku === it.sku); if (o) o.qty = Math.min(20, o.qty + q); else L.push({ sku: it.sku, qty: Math.min(20, q), src: src || '' }); } setCart(L); };
  const cnt = () => CART().reduce((a, x) => a + x.qty, 0);
  const EN = () => esc((S.ctx && S.ctx.elder) || (S.hh && S.hh.household && S.hh.household.elder_name) || '林媽媽');
  const ROOM = 4.2; // 示範：臥室 AR 量測 4.2 坪
  ['esar'].forEach((v) => { if (!JJ.NO_NAV.includes(v)) JJ.NO_NAV.push(v); });
  const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };
  const go = (v) => { S.stack.push(v); render(); const sc = document.querySelector('#view .scroll'); if (sc) sc.scrollTop = 0; };

  if (!document.getElementById('esCss')) {
    const s = document.createElement('style'); s.id = 'esCss'; s.textContent = `
.estop{display:flex;align-items:center;gap:10px;background:#fff;padding:10px 12px;border-bottom:1px solid var(--line)}
.estop .bk{border:0;background:none;font-size:1.4em;color:#555;cursor:pointer;padding:0 4px}.estop b{font-size:1.05em;white-space:nowrap}
.estop .esrch{flex:1;background:#F2F0EE;border-radius:18px;padding:7px 12px;font-size:.86em;color:#999;min-width:0}
.estop .ct{position:relative;border:0;background:none;cursor:pointer;padding:4px;color:#333}.estop .ct svg{width:24px;height:24px;stroke:#333;fill:none;stroke-width:1.8}
.estop .ct i{position:absolute;right:-2px;top:-2px;background:#D4003C;color:#fff;font-style:normal;font-size:10px;border-radius:9px;min-width:17px;line-height:17px;text-align:center;padding:0 3px}
#view:has(.estop) .aifab{display:none}
.esarb button,.esab button,.esarv .bt button,.essbar button,.esfit .bt button,.estz .ex,.escl{text-align:center;justify-content:center}
.esdemo{background:#FFF6E0;color:#8A5A00;font-size:.74em;text-align:center;padding:3px 6px}
.esbn{margin:10px 20px 0;height:120px;border-radius:12px;background:linear-gradient(120deg,#D4003C,#FF7A59);color:#fff;padding:14px;position:relative;overflow:hidden}.esbn b{font-size:1.25em;display:block}.esbn span{font-size:.8em;opacity:.9}.esbn img{position:absolute;right:12px;top:16px;height:88px;border-radius:8px;background:#fff}
.esw3{display:flex;gap:6px;margin:10px 20px 0}.esw3 div{flex:1;background:#fff;border-radius:10px;padding:8px;text-align:center;font-size:.76em;color:#666}.esw3 b{display:block;font-size:1.3em;color:#D4003C}
.esyb{display:flex;gap:10px;align-items:center;width:calc(100% - 40px);margin:10px 20px 0;background:#FFF5F7;border:1.5px solid #F3C2CF;border-radius:12px;padding:10px;font:inherit;text-align:left;cursor:pointer;color:inherit}.esyb img{width:52px;height:52px;border-radius:8px;object-fit:cover}.esyb b{display:block}.esyb span{font-size:.8em;color:#666}.esyb em{font-style:normal;margin-left:auto;color:#D4003C;font-weight:700;white-space:nowrap;font-size:.86em}
.essec{background:#fff;margin-top:10px;padding:12px}.essec h4{display:flex;justify-content:space-between;font-size:1em}.essec h4 small{font-size:.78em;color:#888;font-weight:400}
.esrow{display:flex;gap:8px;margin-top:10px;overflow-x:auto}.espc{flex:none;width:112px;font-size:.78em;border:0;background:none;padding:0;text-align:left;font:inherit;cursor:pointer;color:inherit}.espc img{width:112px;height:112px;object-fit:cover;border-radius:8px;background:#F6F4F1}.espc p{line-height:1.35;height:2.7em;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;margin:4px 0 0;font-size:.95em}.espc s{color:#999;font-size:.9em}.espc b{color:#D4003C;display:block}
.eschip{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.eschip button{border:1px solid #ddd;border-radius:14px;padding:4px 10px;font:inherit;font-size:.82em;background:#fff;cursor:pointer;color:#555}.eschip button[aria-pressed="true"]{border-color:#D4003C;color:#D4003C;background:#FFF5F7;font-weight:700}
.esflt{background:#fff;padding:10px 12px;margin-top:8px}.esflt .lb{font-size:.78em;color:#888;margin:6px 0 2px}
.esbar{display:flex;justify-content:space-between;padding:8px 12px;font-size:.82em;color:#666}
.esgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 20px}.esgc{background:#fff;border-radius:10px;padding:8px;font-size:.82em;border:0;text-align:left;font:inherit;cursor:pointer;color:inherit}.esgc img{width:100%;height:118px;object-fit:cover;border-radius:8px;background:#F6F4F1}.esgc p{line-height:1.35;height:2.7em;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;margin:4px 0 0}.esgc .tg{font-size:.85em;color:#2E7D4F;background:#EEF8F1;border-radius:6px;padding:0 5px;display:inline-block;margin-top:3px}.esgc s{color:#999;font-size:.85em;margin-left:4px}.esgc b{color:#D4003C;font-size:1.1em}
.espi{background:#fff;position:relative}.espi img{width:100%;height:240px;object-fit:cover;background:#F6F4F1;display:block}.espi i{position:absolute;right:10px;bottom:10px;font-style:normal;background:rgba(0,0,0,.45);color:#fff;font-size:.72em;border-radius:8px;padding:1px 7px}
.esarb{display:flex;gap:8px;background:#fff;padding:8px 12px 10px}.esarb button{flex:1;border:1.5px solid #ccc;border-radius:18px;padding:7px 0;font:inherit;font-size:.86em;font-weight:700;color:#333;background:#fff;cursor:pointer}.esarb .on{border-color:#1D2433;background:#1D2433;color:#fff}.es3d{position:relative;height:300px;background:linear-gradient(#FAF8F5,#EEEAE4);touch-action:none}.es3d canvas{width:100%!important;height:100%!important;display:block}.es3dh{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);font-size:.74em;color:#666;background:rgba(255,255,255,.9);border-radius:10px;padding:2px 10px;text-align:center;white-space:nowrap}
.esarb .m{border-color:#D4003C;color:#D4003C;background:#FFF5F7}
.espd{background:#fff;padding:10px 12px}.espd .br{font-size:.78em;color:#888}.espd h2{font-size:1.05em;line-height:1.4;margin:4px 0}.espd .tgs span{display:inline-block;font-size:.75em;background:#F2F0EE;border-radius:6px;padding:1px 6px;margin:0 4px 4px 0}
.espr{display:flex;align-items:baseline;gap:8px;margin-top:4px}.espr s{color:#999;font-size:.85em}.espr b{color:#D4003C;font-size:1.45em}.espr small{font-size:.72em;color:#888}
.esvolt{display:inline-flex;border:1px solid #D6D0CA;border-radius:8px;overflow:hidden;margin:8px 0 4px}.esvolt button{border:0;background:#fff;padding:4px 14px;font-size:.88em}.esvolt button[aria-pressed=true]{background:#D4003C;color:#fff}.esft{font-size:.84em;color:#555;line-height:1.5;margin-top:6px}
.esks{display:flex;gap:6px;margin-top:8px}.esks div{flex:1;border:1px solid #eee;border-radius:8px;padding:6px;text-align:center;font-size:.75em;color:#666}.esks b{display:block;font-size:1.15em;color:#222}
.espt{display:inline-block;font-size:.72em;color:#fff;background:#1D2433;border-radius:6px;padding:1px 6px}.esev{display:inline-block;font-size:.76em;color:#2E7D4F;background:#EEF8F1;border-radius:6px;padding:2px 7px;margin-top:6px}
.esfit{margin:10px 20px 0;background:#fff;border-radius:12px;padding:12px;border:1.5px solid #D4003C}.esfit h4{font-size:1em;margin:0 0 2px}.esfit .rs2{display:flex;gap:10px;align-items:center;margin-top:8px;background:#FFF8E6;border-radius:10px;padding:8px}.esfit .rs2 b{color:#8A5A00;white-space:nowrap}.esfit .rs2 span{font-size:.82em;line-height:1.5}
.esfit .mp{display:flex;gap:8px;margin-top:8px;font-size:.78em;color:#666}.esfit .mp div{flex:1;background:#F6F4F1;border-radius:8px;padding:6px;text-align:center}.esfit .mp b{display:block;font-size:1.15em;color:#222}
.esfit .bt{display:flex;gap:8px;margin-top:10px}.esfit .bt button{flex:1;border-radius:20px;padding:8px;font:inherit;font-size:.9em;font-weight:700;cursor:pointer}.esfit .bt .a{background:#D4003C;color:#fff;border:0}.esfit .bt .b{border:1.5px solid #D4003C;color:#D4003C;background:#fff}
.esfit .nt{font-size:.75em;color:#888;margin-top:6px}
.esdl{background:#fff;margin-top:10px;padding:10px 12px;font-size:.82em;color:#555}
.esab{display:flex;gap:8px;background:#fff;padding:10px 12px;border-top:1px solid #eee}.esab button{flex:1;border-radius:20px;padding:10px;font:inherit;font-size:.92em;font-weight:700;cursor:pointer}.esab .a{border:1.5px solid #D4003C;color:#D4003C;background:#fff}.esab .b{background:#D4003C;color:#fff;border:0}.esab .b:disabled{background:#ccc}
.esacc{background:#fff;margin-top:10px}.esacc>div{border-bottom:1px solid #f0eeec}.esacc button{display:flex;justify-content:space-between;width:100%;padding:12px;border:0;background:none;font:inherit;cursor:pointer;color:inherit}.esacc button span{color:#999}.esacc p{margin:0;padding:0 12px 12px;font-size:.84em;color:#555;line-height:1.6}
.estz{margin:10px 20px 0;border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(29,36,51,.12);background:#fff}
.estz .hd{background:linear-gradient(120deg,#1D2433,#3A2F4A);color:#fff;padding:12px 14px;position:relative}
.estz .tg2{display:inline-block;font-size:.72em;color:#F2D3A0;border:1px solid #9C8456;border-radius:10px;padding:0 8px}.estz .in{position:absolute;right:12px;top:12px;font-size:.72em;background:#fff;color:#1D2433;border-radius:10px;padding:1px 8px;font-weight:700}
.estz h3{font-size:1.1em;margin:6px 0 0}.estz p{font-size:.78em;color:#C9CCD6;margin:2px 0 0}
.estz .r3{display:flex;align-items:center;gap:10px;margin-top:10px}.estz .stk{display:flex}.estz .stk img{width:34px;height:34px;border-radius:50%;border:2px solid #2B2A3F;object-fit:cover;margin-left:-8px;background:#fff}.estz .stk img:first-child{margin-left:0}
.estz .sv{flex:1;font-size:.78em;color:#C9CCD6;line-height:1.4}.estz .sv b{color:#fff;font-size:1.3em}.estz .sv i{font-style:normal;color:#FF8FA9;font-weight:700;margin-left:4px}
.estz .ex{display:flex;justify-content:center;align-items:center;gap:6px;width:100%;background:#fff;color:#D4003C;font:inherit;font-weight:700;padding:11px 0;border:0;border-top:1px solid #eee;cursor:pointer}
.estz .scn{position:relative;margin:12px 0 2px;border-radius:12px;overflow:hidden;background:#F4F1EC}.estz .scn img{width:100%;display:block}
.espin{position:absolute;display:grid;place-items:center;box-sizing:border-box;width:26px;height:26px;margin:-13px 0 0 -13px;padding:0;border-radius:50%;background:#D4003C;color:#fff;font-size:13px;font-weight:700;line-height:1;border:2px solid #fff;box-shadow:0 0 0 3px #F6C4D1,0 1px 4px 3px rgba(0,0,0,.18)}
.espin i{position:absolute;left:30px;top:50%;transform:translateY(-50%);white-space:nowrap;font-style:normal;font-size:11.5px;color:#1D2433;background:rgba(255,255,255,.96);border-radius:6px;padding:0 6px;line-height:21px;box-shadow:0 1px 3px rgba(0,0,0,.2)}.espin i small{font-weight:400;color:#888;margin-left:4px;font-size:10.5px}
.esgo{display:flex;gap:12px;align-items:center;width:calc(100% - 40px);margin:12px 20px 0;padding:12px;border:0;border-radius:14px;background:linear-gradient(120deg,#1D2433,#3A2F4A);color:#fff;font:inherit;text-align:left;cursor:pointer}.esgo img{width:64px;height:64px;border-radius:10px;object-fit:cover;background:#fff;flex:none}.esgo .m{flex:1;min-width:0}.esgo small{display:block;font-size:.76em;color:#F2D3A0}.esgo b{display:block;font-size:1.02em;margin:2px 0}.esgo span{display:block;font-size:.8em;color:#C9CCD6;line-height:1.45}.esgo em{font-style:normal;font-weight:700;white-space:nowrap}
.es3dsw{position:absolute;top:10px;right:10px;display:flex;background:rgba(255,255,255,.92);border-radius:16px;padding:3px;z-index:2}.es3dsw button{border:0;background:none;font:inherit;font-size:12.5px;padding:3px 10px;border-radius:13px;color:#555;text-align:center;cursor:pointer}.es3dsw button[aria-pressed=true]{background:#D4003C;color:#fff}.es3dsz{position:absolute;top:10px;left:10px;font-size:12px;color:#555;background:rgba(255,255,255,.92);border-radius:10px;padding:2px 9px;z-index:2}
.esncmp table{width:100%;border-collapse:collapse;font-size:.84em}.esncmp td,.esncmp th{border-top:1px solid #eee;padding:8px 4px;text-align:left;vertical-align:top}.esncmp th{color:#888;font-weight:400;white-space:nowrap}.esncmp img{width:40px;height:40px;border-radius:8px;object-fit:cover;background:#F6F4F1}.esncmp tr.me td{background:#FFF5F7}
.estz .cap{position:absolute;left:8px;bottom:8px;font-size:11px;color:#444;background:rgba(255,255,255,.92);border-radius:6px;padding:1px 7px}
.estz .sb2{font-size:.86em;color:#333;padding:12px 12px 0}
.escards{display:flex;gap:8px;overflow-x:auto;padding:10px 12px 2px}
.escd{flex:none;width:126px;border:1.5px solid #eee;border-radius:12px;padding:6px;position:relative;font:inherit;font-size:.78em;background:#fff;text-align:left;cursor:pointer;color:inherit}
.escd[aria-pressed="true"]{border-color:#D4003C;background:#FFFBFC}.escd img{width:100%;height:84px;object-fit:cover;border-radius:8px;background:#F6F4F1;display:block}
.escd .k{position:absolute;right:10px;top:10px;width:22px;height:22px;border-radius:50%;background:#fff;border:1.5px solid #bbb;text-align:center;line-height:19px;font-size:13px;color:#fff;font-weight:700}.escd[aria-pressed="true"] .k{background:#D4003C;border-color:#D4003C}
.escd .me{position:absolute;left:10px;top:10px;background:#1D2433;color:#fff;font-size:10.5px;border-radius:6px;padding:0 5px}
.escd .loc{display:inline-block;margin-top:5px;font-size:.92em;background:#FFF5D9;color:#7A5B00;border-radius:6px;padding:0 5px}.escd .pn{display:inline-block;width:14px;height:14px;border-radius:50%;background:#D4003C;color:#fff;font-size:9.5px;line-height:14px;text-align:center;margin-right:3px}
.escd b{display:block;margin-top:4px;font-size:1.05em;line-height:1.3;min-height:34px}.escd small{display:block;color:#888;font-size:.92em;min-height:28px}.escd em{font-style:normal;font-weight:700;font-size:1.1em}
.estiers{display:flex;gap:6px;padding:10px 12px 0}.estiers span{flex:1;text-align:center;border:1.5px solid #eee;border-radius:10px;padding:5px 0;font-size:.74em;color:#888;line-height:1.3}.estiers span b{display:block;font-size:1.25em;color:#555}
.estiers .on{border-color:#D4003C;background:#D4003C;color:#fff}.estiers .on b{color:#fff}.estiers .nx{border-style:dashed;border-color:#E6B7C3;color:#B4002F}.estiers .nx b{color:#B4002F}
.eshint{font-size:.8em;color:#B4002F;padding:6px 12px 0}.escl{display:block;margin:6px auto 12px;border:0;background:none;color:#888;font:inherit;font-size:.82em;cursor:pointer}
.essbar{display:flex;align-items:center;gap:10px;background:#fff;border-top:1px solid #eee;padding:10px 12px}.essbar .l{flex:1;font-size:.8em;color:#666;line-height:1.35}.essbar .l s{color:#999}.essbar .l b{font-size:1.4em;color:#D4003C;margin-left:4px}.essbar .l i{font-style:normal;color:#D4003C;font-weight:700;margin-left:4px}
.essbar button{background:#D4003C;color:#fff;border:0;border-radius:22px;padding:11px 16px;font:inherit;font-weight:700;white-space:nowrap;cursor:pointer}.essbar button:disabled{background:#ccc}
.esarv{position:relative;flex:1;min-height:560px;overflow:hidden;background:#d9d3cb}.esarv .bg{position:absolute;left:0;top:0;width:100%}
.esarv .tp{position:absolute;left:12px;right:12px;top:12px;background:rgba(0,0,0,.5);color:#fff;font-size:.8em;border-radius:10px;padding:7px 10px}
.esarv .info{position:absolute;left:12px;right:12px;top:52px;background:rgba(255,255,255,.93);border-radius:10px;padding:7px 10px;font-size:.76em;line-height:1.6;color:#333}.esarv .info .w{color:#B4002F;font-weight:700}
.esarv svg.mm{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.esarv .alb{position:absolute;background:rgba(255,255,255,.93);border-radius:7px;font-size:11px;padding:2px 7px;color:#222;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.esarv .nt{position:absolute;left:12px;right:12px;bottom:70px;background:rgba(255,255,255,.92);border-radius:10px;padding:7px 10px;font-size:.78em;color:#444}
.esarv .bt{position:absolute;left:12px;right:12px;bottom:14px;display:flex;gap:8px}.esarv .bt button{flex:1;border-radius:22px;padding:11px 0;font:inherit;font-size:.92em;font-weight:700;border:0;cursor:pointer}.esarv .bt .x{background:rgba(255,255,255,.92);color:#333}.esarv .bt .s{background:#D4003C;color:#fff}
.esstp{display:flex;background:#fff;padding:10px 12px;gap:4px}.esstp span{flex:1;text-align:center;font-size:.74em;color:#999}.esstp b{display:block;width:22px;height:22px;border-radius:50%;margin:0 auto 3px;background:#ddd;color:#fff;font-size:12px;line-height:22px}.esstp .on{color:#D4003C;font-weight:700}.esstp .on b,.esstp .ok b{background:#D4003C}
.esgst{margin:10px 20px 0;background:#EEF4FB;border-radius:10px;padding:8px 10px;font-size:.82em;color:#1D4F86}
.esci{display:flex;gap:10px;align-items:center;background:#fff;margin:10px 20px 0;border-radius:12px;padding:10px}.esci img{width:64px;height:64px;border-radius:8px;object-fit:cover;background:#F6F4F1}.esci .t{flex:1;font-size:.86em;line-height:1.4}.esci .t small{display:block;color:#888}.esci .t b{color:#D4003C}
.esq{display:flex;align-items:center;gap:6px;margin-top:4px}.esq button{width:26px;height:26px;border:1px solid #ddd;border-radius:6px;background:#fff;cursor:pointer;font:inherit}
.escg{background:#fff;margin:10px 20px 0;border-radius:12px;overflow:hidden;border:1.5px solid #F3C2CF}
.escg .hd{display:flex;justify-content:space-between;align-items:center;background:#1D2433;color:#fff;padding:9px 12px;font-size:.9em}.escg .hd small{font-size:.8em;color:#F2D3A0;border:1px solid #9C8456;border-radius:8px;padding:0 6px;margin-right:6px}.escg .hd span{font-size:.78em;background:#D4003C;color:#fff;border-radius:6px;padding:1px 7px}
.escg .rw{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:.82em}.escg .rw img{width:36px;height:36px;border-radius:6px;object-fit:cover}.escg .rw .n{flex:1}.escg .rw s{color:#aaa;font-size:.9em;margin-right:4px}
.escg .up{display:flex;align-items:center;gap:8px;margin:6px 20px 10px;background:#FFF5F7;border-radius:10px;padding:7px 8px;font-size:.78em}.escg .up img{width:36px;height:36px;border-radius:6px;object-fit:cover}.escg .up .n{flex:1;line-height:1.4}.escg .up .n b{color:#B4002F}.escg .up button{border:1.5px solid #D4003C;color:#D4003C;background:#fff;border-radius:16px;padding:4px 10px;font:inherit;font-weight:700;white-space:nowrap;cursor:pointer}
.esslot{margin:10px 20px 0;background:#fff;border-radius:12px;padding:10px 12px;border:1.5px solid #D4003C}.esslot h5{font-size:.9em;margin:0}.esslot p{font-size:.76em;color:#888;margin:6px 0 0}
.essum{background:#fff;margin:10px 20px 0;border-radius:12px;padding:10px 12px;font-size:.86em}.essum div{display:flex;justify-content:space-between;padding:3px 0}.essum .dc{color:#D4003C;font-weight:700}.essum .tt b{color:#D4003C;font-size:1.25em}
.esafter{margin:10px 20px 0;background:#EEF8F1;border-radius:10px;padding:8px 10px;font-size:.8em;color:#2E5E3A}
.esfm{background:#fff;margin:10px 20px 0;border-radius:12px;padding:12px}.esfm label{display:block;font-size:.84em;color:#888;margin-bottom:10px}
`; document.head.appendChild(s);
  }

  const CARTIC = '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11l2-8H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg>';
  const top = (t, o = {}) => `<div class="estop">${o.back === false ? '' : '<button class="bk" data-a="back" aria-label="返回">‹</button>'}<b>${t}</b>${o.search === false ? '<span style="flex:1"></span>' : `<span class="esrch">${esc(o.ph || '搜尋商品、型號')}</span>`}<button class="ct" data-es="cart" aria-label="購物車">${CARTIC}${cnt() ? `<i>${cnt()}</i>` : ''}</button></div>`;
  const demo = () => ''; // 12/17 K.Y.：線上購物不再顯示「示意｜…」說明列（官網資料、以官網為準等）
  const shell = (head, body, foot = '') => `${head}<div class="scroll" style="padding-top:0;background:#F4F2F0">${body}</div>${foot}${JJ.nav('cart')}`;
  const card = (p, cls = 'espc') => `<button class="${cls}" data-esp="${p.sku}"><img src="${p.img}" alt=""><p>${esc(p.n)}</p>${cls === 'esgc' && p.fit ? `<span class="tg">適用 ${p.fit[0]}～${p.fit[1]} 坪</span><br>` : cls === 'esgc' && p.grade ? '<span class="tg">1 級能效</span><br>' : ''}${cls === 'espc' && p.was ? `<s>${$(p.was)}</s>` : ''}<b>${$(p.price)}</b>${cls === 'esgc' && p.was ? `<s>${nf(p.was)}</s>` : ''}</button>`;

  // ---------- ① 首頁 ----------
  V.eshop = () => {
    const hot = ['ac_hi36', 'ac_pa28', 'ac_sa23'].map((k) => BY[k]), rank = ['wm_wh10', 'tv_he43', 'dh_nwt6'].map((k) => BY[k]);
    return shell(top('線上購物', { back: S.stack.length > 1 }) + demo(),
      `<div class="esbn"><b>年終家電回饋</b><span>指定冷氣、冰箱、洗衣機</span><img src="${A}02.jpg" alt=""></div>
      <div class="esw3"><div>空調延長保固<b>8 年</b></div><div>冰箱延長保固<b>5 年</b></div><div>洗衣機延長保固<b>5 年</b></div></div>
      <button class="esyb" data-esx="1"><img src="home/tpl/A_3d.jpg" alt="${EN()}家公版"><span><b>揪夜安｜臥室到浴室</b><span>依${EN()}家評估選組合，含師傅到府設定</span></span><em>去看看 ›</em></button>
      <div class="essec"><h4>本週活動<small>看全部 ›</small></h4><div class="eschip"><button aria-pressed="true" data-escat="ac">空調每週爆品</button><button data-escat="ac">冷暖空調</button><button data-esp="wm_wh10">洗衣機回饋</button><button data-esp="tv_he43">電視速達</button></div><div class="esrow">${hot.map((p) => card(p)).join('')}</div></div>
      <div class="essec"><h4>購物排行榜<small>Top 20 ›</small></h4><div class="esrow">${rank.map((p) => card(p)).join('')}</div></div><div style="height:12px"></div>`);
  };

  // ---------- ② 分類：冷暖空調 ----------
  const SIZES = [['3～4 坪', 3, 4], ['4～5 坪', 4, 5], ['5～6 坪', 5, 6], ['6 坪以上', 6, 99]];
  V.escat = () => {
    const f = S.esf || (S.esf = { size: '4～5 坪', g1: true, price: '' });
    const sz = SIZES.find((x) => x[0] === f.size);
    let L = P.filter((p) => p.cat === 'ac' && p.kw);
    if (sz) L = L.filter((p) => p.fit[1] >= sz[1] && p.fit[0] < sz[2]);
    if (f.price === '2 萬以下') L = L.filter((p) => p.price <= 20000); else if (f.price === '2～3 萬') L = L.filter((p) => p.price > 20000 && p.price <= 30000);
    L.sort((a, b) => a.price - b.price);
    const ch = (k, v, on) => `<button data-esf="${k}|${v}" aria-pressed="${on}">${v}</button>`;
    return shell(top('冷暖空調', { ph: '在冷暖空調中搜尋' }) + demo(),
      `<div class="esflt"><div class="lb">坪數（依你家：臥室 ${ROOM} 坪）</div><div class="eschip">${SIZES.map(([v]) => ch('size', v, f.size === v)).join('')}</div>
      <div class="lb">能效、價格、安裝</div><div class="eschip">${ch('g1', '1 級能效', !!f.g1)}${ch('price', '2 萬以下', f.price === '2 萬以下')}${ch('price', '2～3 萬', f.price === '2～3 萬')}<button aria-pressed="true" disabled>師傅到府安裝</button></div></div>
      <div class="esbar"><span>符合 ${L.length} 筆</span><span>排序：價格低到高</span></div>
      <div class="esgrid">${L.map((p) => card(p, 'esgc')).join('') || '<div class="muted" style="grid-column:1/-1;padding:20px;text-align:center">沒有符合的商品，換個坪數試試</div>'}</div><div style="height:12px"></div>`);
  };

  // ---------- ③ 商品頁 ----------
  function fitOf(p) {
    if (!p.fit) return null;
    if (ROOM < p.fit[0]) { const alt = BY[p.alt]; return { lv: '偏大一級', txt: `這間 ${ROOM} 坪${alt ? `，${alt.kw}kW（${alt.fit[0]}～${alt.fit[1]} 坪）就夠，同品牌便宜 ${$(p.price - alt.price)}` : '，可以選小一級'}。<br>如果房間西曬或頂樓，${p.kw}kW 也可以。`, alt }; }
    if (ROOM > p.fit[1]) return { lv: '偏小', txt: `這間 ${ROOM} 坪，建議選大一級，冷房才夠。` };
    return { lv: '適合', txt: `這間 ${ROOM} 坪，${p.kw}kW（${p.fit[0]}～${p.fit[1]} 坪）剛好。` };
  }
  const inNight = (sku) => NIGHT.items.some((x) => x.sku === sku);
  // S105：揪夜安方案專區收掉（平面圖搬到揪夜安頁「選組合」）；商品頁改放連結卡，比較同類用這張表
  const M3D = ['light', 'strip', 'mat', 'rail', 'wizsensor', 'wizbulb', 'callbell'], LIT = ['light', 'strip', 'wizbulb'], CARE = ['wizsensor', 'wizbulb'];
  const NOTE = { wizsensor: '配燈帶、球泡，有人走過自動開燈', wizbulb: '裝在浴室或走道燈座，夜間調暗光' };
  function ncmp(p) {
    const L = NIGHT.items.map((x) => [x.sku, x.why]).concat(CARE.map((k) => [k, NOTE[k]]));
    return `<div class="card esncmp" id="esNcmp" style="margin:12px 20px 0"><div style="display:flex;justify-content:space-between;align-items:center"><b>揪夜安商品比較</b><button type="button" data-es="ncmp" style="border:0;background:none;font:inherit;color:#888;padding:4px">收合 ︿</button></div>
      <table><tr><th></th><th>商品</th><th>用在哪</th><th>價格</th></tr>${L.map(([k, w]) => { const q = BY[k]; return q ? `<tr class="${k === p.sku ? 'me' : ''}"><td><img src="${q.img}" alt=""></td><td>${esc(q.n.replace('（含師傅安裝）', ''))}${k === p.sku ? '<br><small style="color:#D4003C">這件</small>' : ''}</td><td>${esc(w)}</td><td>${$(q.price)}${q.inst ? '<br><small style="color:#888">含安裝</small>' : ''}</td></tr>` : ''; }).join('')}</table></div>`;
  }
  const ACC = [['spec', '商品規格'], ['ship', '配送與安裝'], ['wty', '保固與維修']];
  V.esprod = () => {
    const p = BY[S.esp] || BY.ac_hi36, f = fitOf(p), acc = S.esacc || (S.esacc = {});
    const head = top('商品', { ph: '搜尋' }) + demo(p.cat === 'care' ? '價格沿用原型揪居家商品清單' : '');
    let body = S.es3d && (p.cat === 'ac' || M3D.includes(p.sku)) ? `<div class="es3d" data-es3d="${p.sku}"><span class="es3dh">手指拖曳旋轉・雙指縮放</span>${p.cat === 'ac' ? '' : `<span class="es3dsz">尺寸照商品規格</span>${LIT.includes(p.sku) ? `<div class="es3dsw" role="group" aria-label="開關燈"><button type="button" data-es="lit1" aria-pressed="${!S.es3doff}">亮燈</button><button type="button" data-es="lit0" aria-pressed="${!!S.es3doff}">關燈</button></div>` : ''}`}</div>` : `<div class="espi"><img src="${p.img}" alt=""><i>1／${p.fit ? 6 : 4}</i></div>`;
    // S81-P：共用商品動作列（樣式 B）
    // S105：每個商品頁都用同一組五格（照片上不另放 AR 鈕）；揪夜安商品的「放進我家」開擺擺看
    const BB = ['light', 'strip', 'rail', 'mat'], A5 = p.cat === 'ac' ? { '3D 看看': 'data-es="3d"', 'AR 放現場': 'data-es="ar"', 放進我家: 'data-es="fit"', 比較同類: 'data-go="cmp3" data-k="ac"', 分享給家人: 'data-go="share"' }
      : Object.assign(M3D.includes(p.sku) ? { '3D 看看': 'data-es="3d"' } : {}, { 'AR 放現場': 'data-es="ar"', 放進我家: `data-prowbb="${BB.includes(p.sku) ? p.sku : ''}"`, 比較同類: inNight(p.sku) || CARE.includes(p.sku) ? 'data-es="ncmp"' : '', 分享給家人: 'data-go="share"' });
    Object.keys(A5).forEach((k) => { if (!A5[k]) delete A5[k]; });
    if (window.JJJPROW) body += window.JJJPROW.html(A5, { hero: 1, label: { '3D 看看': S.es3d ? '看照片' : '3D 看看' }, pressed: { '3D 看看': !!S.es3d } });
    body += `<div class="espd">${p.br ? `<div class="br">${esc(p.br)}${p.no ? '｜商品貨號 ' + p.no : ''}</div>` : p.on ? `<div class="br">官網：${esc(p.on)}｜商品貨號 ${p.no}</div>` : ''}${inNight(p.sku) ? '<span class="espt">揪夜安方案商品</span>' : ''}<h2>${esc(p.n)}</h2>${p.tags ? `<div class="tgs">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="espr">${p.was ? `<s>${$(p.was)}</s>` : ''}<b>${$(p.price)}</b></div>${p.spec ? `<div class="esks">${p.spec.map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('')}</div>` : ''}
      ${p.volts ? `<div class="esvolt" data-esvoltbox="1">${p.volts.map((v, i) => `<button type="button" data-esvolt="${i}" aria-pressed="${(S.esvolt | 0) === i}">${v[0]}</button>`).join('')}</div><div class="esft">${p.volts[S.esvolt | 0][1]}｜商品編號 ${p.volts[S.esvolt | 0][2]}｜${p.volts[S.esvolt | 0][3]}（兩種電壓同價）</div>` : p.ft ? `<div class="esft">${p.ft}</div>` : ''}${p.sku === 'ceiling' ? '<div class="esft">吸頂燈 $1,110＋師傅安裝 $800；第二盞起安裝 $600</div>' : ''}${p.sku === 'light' ? `<span class="esev">${EN()}家評估：臥室到浴室建議 3 顆</span>` : ''}</div>`;
    let foot = `<div class="esab"><button class="a" data-esadd="${p.sku}">加入購物車</button><button class="b" data-esbuy="${p.sku}">直接購買</button></div>`;
    if (f) body += `<div class="esfit" id="esFit"><h4>放進我家｜${EN()}家 臥室</h4><div class="mp"><div>臥室大小<b>${ROOM} 坪</b>AR 量測</div><div>這台適合<b>${p.fit[0]}～${p.fit[1]} 坪</b>${p.kw}kW</div></div>
      <div class="rs2"><b>${f.lv}</b><span>${f.txt}</span></div><div class="bt">${f.alt ? `<button class="b" data-esp="${f.alt.sku}">看 ${f.alt.kw}kW</button>` : ''}</div><div class="nt">依房間尺寸估算，最後以師傅到府確認為準</div></div>`;
    if (inNight(p.sku) || CARE.includes(p.sku)) body += `<button type="button" class="esgo" data-esx="1"><img src="home/tpl/A_3d.jpg" alt="${EN()}家公版"><span class="m"><small>這件在揪夜安組合裡</small><b>揪夜安｜臥室到浴室</b><span>夜燈組 $3,399 起，含師傅到府設定</span></span><em>看組合 ›</em></button>`;
    if (S.esnc) body += ncmp(p);
    body += `<div class="esacc">${ACC.map(([k, l]) => `<div><button data-esacc="${k}" aria-expanded="${!!acc[k]}">${l}<span>${acc[k] ? '－' : '＋'}</span></button>${acc[k] ? `<p>${k === 'spec' ? (p.size ? `機身 ${p.size.join('×')} cm（寬×高×深）；` : '') + (p.spec ? p.spec.map(([a, b]) => a + ' ' + b).join('；') : '詳細規格請洽門市店員') : k === 'ship' ? (p.inst ? '師傅到府安裝，<b>結帳時可選安裝時段</b>，不用等門市來電。' : '宅配到府，約 2～3 個工作天。') : (p.cat === 'care' ? '揪夜安設備由綁定門市負責保固與檢修。' : '原廠保固；裝好後自動放進「家電檔案」，到期前會提醒。')}</p>` : ''}</div>`).join('')}</div><div style="height:12px"></div>`;
    return shell(head, body, foot);
  };

  // ---------- ④ AR 擺完 ----------
  V.esar = () => {
    const p = BY[S.esp] || BY.ac_hi36, saved = (LS('jjj_es_home') || []).includes(p.sku);
    return `${top('AR 放現場', { search: false })}${demo('正式版沿用「AR 家的魔法秀」模型，需全國電子授權')}<div class="esarv"><img class="bg" src="${SH}ar_room.jpg" alt="臥室手機鏡頭畫面（示意）">
      <div class="tp">${esc(p.n.replace(/ RAC-\w+|豪華型/g, ''))}｜用手指移動、旋轉</div>
      <svg class="mm" viewBox="0 0 390 620" preserveAspectRatio="xMidYMin slice"><g stroke="#fff" stroke-width="2" fill="none" style="filter:drop-shadow(0 0 1.5px rgba(0,0,0,.6))"><path d="M39 175v-12h12M178 163h12v12M39 217v12h12M178 229h12v-12"/><path d="M46 242h137M46 237v10M183 237v10"/><path d="M200 152v17M195 152h10M195 169h10"/><path d="M214 223v160M209 223h10M209 383h10" stroke-dasharray="5 4"/><path d="M214 383v122M209 505h10" stroke-dasharray="5 4"/></g></svg>
      <div class="info"><b>AR 量測（估算）</b>｜臥室 ${ROOM} 坪｜機身 ${(p.size || [82, 30, 24]).join('×')} cm<br><span class="w">出風口在床頭正上方</span>：建議風向朝上或朝牆，不直吹睡覺的人</div>
      <div class="alb" style="left:76px;top:250px">機身寬 ${(p.size || [82])[0]} cm</div><div class="alb" style="left:226px;top:150px">上方留空 15 cm</div><div class="alb" style="left:226px;top:292px">距床頭 1.0 m</div><div class="alb" style="left:226px;top:436px">離地 1.8 m</div>
      <div class="nt">${saved ? '已存到我家：在「我家清單」看得到，門市店員報價時也看得到' : '存到我家後，在「我家清單」看得到，門市店員報價時也看得到'}</div>
      <div class="bt"><button class="x" data-es="rear">重新擺</button><button class="s" data-es="save">${saved ? '✓ 已存到我家' : '存到我家'}</button></div></div>`;
  };

  // ---------- ⑥ 購物車 ----------
  const SLOTS = () => { const d = new Date(); const f = (n, s) => { const x = new Date(d.getTime() + n * 864e5); return `${x.getMonth() + 1}/${String(x.getDate()).padStart(2, '0')}（${'日一二三四五六'[x.getDay()]}）${s}`; }; return [`最快可到府｜${f(3, '上午')}`, f(4, '下午'), f(6, '上午'), '什麼時候都可以']; };
  const PAYS = ['信用卡一次付清', '信用卡分期', '行動支付', '會員點數折抵'];
  V.escart = () => {
    const c = S.esc || (S.esc = { step: 0 }), L = CART(), Q = quote(L), cb = Q.combo;
    const steps = `<div class="esstp">${['購物車', '收件填寫', '選擇支付方式', '訂單結果'].map((x, i) => `<span class="${i === c.step ? 'on' : i < c.step ? 'ok' : ''}"><b>${i + 1}</b>${x}</span>`).join('')}</div>`;
    const head = top('購物車', { search: false });
    let body = steps, foot = '';
    if (c.step === 0) {
      if (!L.length) return shell(head, steps + `<div style="text-align:center;padding:40px 16px"><div style="font-size:3em;color:var(--muted)">🛒</div><div style="margin:10px 0 18px">您的購物車裡還沒有任何商品。</div><button class="btn" data-es="home" style="width:auto;padding:10px 26px">回到商店</button></div>`);
      if (!S.me) body += '<div class="esgst">還沒登入也可以先放購物車；按「去結帳」再登入，商品會保留</div>';
      const qty = (x) => `<div class="esq"><button data-esq="${x.sku}|${x.qty - 1}" aria-label="減少">−</button><span>${x.qty}</span><button data-esq="${x.sku}|${x.qty + 1}" aria-label="增加">＋</button></div>`;
      const nIds = cb.items.map((x) => x.sku);
      body += L.filter((x) => !nIds.includes(x.sku)).map((x) => { const p = BY[x.sku]; return `<div class="esci"><img src="${p.img}" alt=""><div class="t">${esc(p.n)}<small>${p.inst ? '師傅到府安裝' : '宅配'}${x.src ? '｜來自' + esc(x.src) : ''}</small><b>${$(p.price * x.qty)}</b>${qty(x)}</div></div>`; }).join('');
      if (cb.items.length) {
        const r = cb.tier ? cb.tier[1] : 1, nx = cb.next, miss = nx && nx[0] - cb.n === 1 ? BY[cb.missing[0]] : null;
        const nxOff = miss ? Math.round((cb.sum + miss.price) * (1 - nx[1])) - cb.off : 0;
        body += `<div class="escg" id="esCombo"><div class="hd"><b><small>揪夜安方案</small>臥室到浴室組合</b>${cb.tier ? `<span>${cb.n} 件 ${cb.tier[2]}</span>` : '<span style="background:#555">再 1 件有折扣</span>'}</div>
          ${cb.items.map((x) => { const p = BY[x.sku], o = p.price * x.qty; return `<div class="rw"><img src="${p.img}" alt=""><span class="n">${esc(p.n.replace('（背膠免鑽孔）', ''))}${x.qty > 1 ? ' ×' + x.qty : ''}${(L.find((y) => y.sku === x.sku) || {}).src ? `<small style="display:block;color:#888">來自${esc(L.find((y) => y.sku === x.sku).src)}</small>` : ''}${qty(x)}</span><span>${r < 1 ? `<s>${$(o).replace('NT', '')}</s>` : ''}${$(Math.round(o * r)).replace('NT', '')}</span></div>`; }).join('')}
          ${miss ? `<div class="up"><img src="${miss.img}" alt=""><span class="n">${esc(miss.n)} ${$(miss.price).replace('NT', '')}<br><b>加了整組改 ${nx[2]}，再省 ${$(nxOff).replace('NT', '')}</b></span><button data-esup="${miss.sku}">＋加入</button></div>` : ''}</div>`;
      }
      if (Q.inst) { const SL = SLOTS(); if (!c.slot || !SL.includes(c.slot)) c.slot = SL[0]; body += `<div class="esslot"><h5>選安裝時段</h5><div class="eschip">${SL.map((s) => `<button data-esslot="${esc(s)}" aria-pressed="${c.slot === s}">${s}</button>`).join('')}</div><p>下單就確定日期，不用等門市來電；門市店員會再打電話確認</p></div>`; }
      body += `<div class="essum"><div><span>商品小計</span><span>${$(Q.sub)}</span></div>${cb.off ? `<div class="dc"><span>揪夜安組合優惠</span><span>－${$(cb.off)}</span></div>` : ''}${Q.inst ? '<div><span>標準安裝</span><span>含</span></div>' : ''}<div class="tt"><span>合計</span><b>${$(Q.total)}</b></div></div>
        <div class="esafter">訂單成立後，家電與揪夜安設備自動放進「家電檔案」；揪夜安設備由綁定門市負責保固</div><div style="height:12px"></div>`;
      foot = `<div class="esab"><button class="b" data-esnext="1">去結帳${S.me ? '' : '（登入）'}</button></div>`;
    } else if (c.step === 1) {
      const h = (S.hh && S.hh.household) || {}, f = c.f || (c.f = { name: (S.me && S.me.name) || '', phone: h.phone || '', address: h.address || '' });
      body += `<div class="esfm">${[['name', '收件人'], ['phone', '手機'], ['address', '收件地址']].map(([k, l]) => `<label>${l}<input class="fld" data-esfm="${k}" value="${esc(f[k])}"></label>`).join('')}${Q.inst ? `<div class="rs">安裝時段：${esc(c.slot || '')}</div>` : ''}</div>`;
      foot = `<div class="esab"><button class="a" data-esnext="0">上一步</button><button class="b" data-esnext="2">下一步</button></div>`;
    } else if (c.step === 2) {
      body += `<div class="esfm">${PAYS.map((p) => `<button class="row" data-espay="${p}" style="width:100%"><span>${c.pay === p ? '◉' : '○'} ${p}</span></button>`).join('')}</div><div class="essum">${cb.off ? `<div class="dc"><span>揪夜安組合優惠</span><span>－${$(cb.off)}</span></div>` : ''}<div class="tt"><span>合計</span><b>${$(Q.total)}</b></div></div>`;
      foot = `<div class="esab"><button class="a" data-esnext="1">上一步</button><button class="b" data-esnext="3" ${c.pay ? '' : 'disabled'}>確認付款</button></div>`;
    } else {
      body += c.res ? `<div class="esfm" style="text-align:center;padding:24px 16px"><div style="font-size:2em;color:var(--ok)">✓</div><b style="font-size:1.2em">訂單已成立</b><div class="muted">訂單編號 ${esc(c.res.code)}｜${$(c.res.total)}${c.res.off ? `（已折 ${$(c.res.off)}）` : ''}</div>${c.res.slot ? `<div class="rs" style="margin-top:8px">安裝時段：${esc(c.res.slot)}；門市店員會再打電話確認</div>` : ''}<div class="rs" style="margin-top:8px">家電已放進「家電檔案」；訂單在會員中心「購買紀錄」</div></div>`
        : '<div class="esfm muted">送出中…</div>';
      foot = c.res ? '<div class="esab"><button class="a" data-esdone="ords">查看購買紀錄</button><button class="b" data-esdone="home">繼續逛逛</button></div>' : '';
    }
    return shell(head, body, foot);
  };

  // =====================================================================
  // 事件（document capture：比 app.html／family.js 先處理線上購物入口）
  // =====================================================================
  // 訪客去結帳：同 app.html 的登入提示（登入後回到購物車，購物車存在瀏覽器不會不見）
  function loginSheet(why) {
    const old = document.getElementById('gsheet'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'gsheet'; d.className = 'gsheet'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', '需要登入');
    d.innerHTML = `<div><div class="grab"></div><h3>${esc(why)}</h3><p>登入後會回到購物車，剛放的商品都會保留。</p><button class="btn" data-g="login">登入</button><button class="btn ghost" data-g="register">註冊會員（約 2 分鐘）</button><button class="lglink" style="display:block;margin:10px auto 0;color:var(--muted)" data-g="close">繼續逛逛</button></div>`;
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-g]'); if (e.target === d || (b && b.dataset.g === 'close')) { d.remove(); return; } if (!b) return; d.remove(); S.after = 'escart'; if (b.dataset.g === 'register') { S.reg = null; S.stack = ['login', 'register']; } else S.stack = ['login']; render(); });
    document.body.appendChild(d);
  }
  const openShop = () => { S.stack = ['eshop']; S.esc = { step: 0 }; render(); };
  document.addEventListener('click', async (e) => {
    // 主選單「線上購物」：訪客也能逛（#14）
    const nav = e.target.closest('[data-nav="cart"]');
    if (nav) { e.stopPropagation(); e.preventDefault(); openShop(); return; }
    // 其他頁面的「加入購物車」也進同一個購物車（訪客購物車存瀏覽器；登入後用新的下單 API）
    const ac = e.target.closest('[data-addcart]');
    if (ac) { e.stopPropagation(); e.preventDefault(); const [sku, src] = ac.dataset.addcart.split('|'); addItems([{ sku, qty: 1 }], src); S.esc = { step: 0 }; S.stack.push('escart'); render(); toast('已加入購物車'); return; }
    const t = e.target.closest('[data-es],[data-esp],[data-escat],[data-esf],[data-esx],[data-esadd],[data-esbuy],[data-esacc],[data-esq],[data-esup],[data-esslot],[data-esnext],[data-espay],[data-esdone],[data-esvolt]');
    if (!t || t.disabled) return; e.stopPropagation(); const d = t.dataset;
    if (d.esvolt != null) { S.esvolt = +d.esvolt; keep(); return; }
    if (d.esp) { S.esp = d.esp; S.esvolt = 0; S.esacc = {}; S.es3d = false; S.esnc = false; if (S.stack[S.stack.length - 1] === 'esprod') { render(); const sc = document.querySelector('#view .scroll'); if (sc) sc.scrollTop = 0; } else go('esprod'); return; }
    if (d.escat) { go('escat'); return; }
    if (d.esf) { const [k, v] = d.esf.split('|'), f = S.esf; if (k === 'g1') f.g1 = !f.g1; else f[k] = f[k] === v ? '' : v; keep(); return; }
    if (d.esx) { S.scen = 0; S.x35k = 1; go('x35d'); return; }
    if (d.esadd) {
      addItems([{ sku: d.esadd, qty: 1 }], '線上購物'); toast('已加入購物車');
      keep(); return;
    }
    if (d.esbuy) { addItems([{ sku: d.esbuy, qty: 1 }], '線上購物'); S.esc = { step: 0 }; go('escart'); return; }
    if (d.esacc) { S.esacc[d.esacc] = !S.esacc[d.esacc]; keep(); return; }
    if (d.esq) { const [k, q] = d.esq.split('|'), L = CART(), o = L.find((x) => x.sku === k); if (o) o.qty = Math.min(20, +q); setCart(L); keep(); return; }
    if (d.esup) { addItems([{ sku: d.esup, qty: 1 }], '揪夜安方案專區'); toast('已加入，整組折扣已更新'); keep(); return; }
    if (d.esslot) { S.esc.slot = d.esslot; keep(); return; }
    if (d.espay) { S.esc.pay = d.espay; keep(); return; }
    if (d.esnext) {
      const c = S.esc, n = +d.esnext;
      if (n === 1 && c.step === 0 && !S.me) { S.guestWant = 'escart'; loginSheet('登入後就能結帳，購物車會保留'); return; }
      if (n === 2 && c.step === 1) { const f = c.f; if (!f.name.trim() || !f.phone.trim() || !f.address.trim()) { toast('請填寫收件人、手機與地址'); return; } }
      if (n === 3) {
        c.step = 3; c.res = null; render();
        try { const r = await api('/shop/order', { method: 'POST', body: { items: CART().map((x) => ({ sku: x.sku, qty: x.qty })), slot: quote(CART()).inst ? c.slot : null, ...c.f, pay: c.pay } }); c.res = { ...r, slot: quote(CART()).inst ? c.slot : null }; setCart([]); S.ords = null; if (JJ.LOAD.hh) JJ.LOAD.hh().catch(() => { }); }
        catch (er) { c.step = 2; toast(er.message); }
        render(); return;
      }
      c.step = n; render(); const sc = document.querySelector('#view .scroll'); if (sc) sc.scrollTop = 0; return;
    }
    if (d.esdone) { S.esc = { step: 0 }; if (d.esdone === 'ords') { S.stack = ['m1', 'ords']; render(); if (JJ.LOAD.ords) JJ.LOAD.ords().then(render).catch(() => { }); } else openShop(); return; }
    const a = d.es;
    if (a === 'cart') { S.esc = { step: 0 }; if (S.stack[S.stack.length - 1] !== 'escart') go('escart'); return; }
    if (a === 'home') { openShop(); return; }
    if (a === 'fit') { const z = document.getElementById('esFit'); if (z) { z.scrollIntoView({ block: 'center', behavior: 'smooth' }); z.animate([{ boxShadow: '0 0 0 0 rgba(212,0,60,.5)' }, { boxShadow: '0 0 0 10px rgba(212,0,60,0)' }], { duration: 900 }); } return; }
    if (a === '3d') { S.es3d = !S.es3d; keep(); return; }
    if (a === 'lit0' || a === 'lit1') { S.es3doff = a === 'lit0'; keep(); return; }
    if (a === 'ncmp') { S.esnc = !S.esnc; keep(); if (S.esnc) setTimeout(() => { const z = document.getElementById('esNcmp'); if (z) z.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 30); return; }
    if (a === 'ar') { S.ea = null; go('esar'); return; }
    if (a === 'rear') { toast('移動手機對準牆面，重新偵測'); return; }
    if (a === 'save') {
      // S89：改開共用「存到我家」抽屜，存進我家清單（門市店員看得到）；AR 量到的尺寸一起存
      const p = BY[S.esp] || BY.ac_hi36, mark = () => { const H = LS('jjj_es_home') || []; if (!H.includes(p.sku)) H.push(p.sku); LS('jjj_es_home', H); };
      if (JJ.S89) JJ.S89.open({ sku: p.sku, src: 'AR 量好', space: '臥室', qty: 1, edit: true, meas: { wall: (p.size || [82])[0], top: 15, txt: '距床頭 1.0 m、離地 1.8 m' }, done: () => { mark(); render(); } });
      else { mark(); toast('已存到我家'); render(); }
      return;
    }
  }, true);
  document.addEventListener('input', (e) => { const t = e.target.closest('[data-esfm]'); if (t && S.esc && S.esc.f) S.esc.f[t.dataset.esfm] = t.value; }, true);

  // 其他模組呼叫 JJJCART.addCart（例：擺擺看「我想買的」）也進同一個購物車
  window.JJJCART = Object.assign(window.JJJCART || {}, { addCart: async (items, src) => { addItems(items, src); S.esc = { step: 0 }; S.stack.push('escart'); render(); toast('已加入購物車'); }, open: openShop, count: cnt, put: (items) => addItems(items, '線上購物') }); // count／put：購物導覽示範結帳時放進感應夜燈（S105）
})();
