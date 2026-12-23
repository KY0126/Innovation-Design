// 揪居家 S85｜揪揪建議卡（App 與企業管理端）（2026/12/16 使用者對示意 S85 回「照這樣改」）
// AI 只出建議：每張卡有「採用／修改／不用」，按了才算數；每次決定寫一筆紀錄（本機 jjj_ai_sug＋雲端 jjj.ai_suggestions，經 Edge Function jjj-ai-decide）。
// 決選前全用規則與示範資料；雲端只收示範戶資料（demo=true），不送姓名電話地址。
// A1 家人：揪居家主頁保養到期建議（S87 起首頁一行＋點開抽屜，LINE 為主）｜B1 店員：今日案件到店前簡報｜B2 店員：報價檢查｜C 師傅：今日工單排順序與路線
// C1 師傅：出發前簡報｜C2 師傅：長輩驗收前完工照片檢查｜D2 總部：派工建議加理由與第二人選｜D1 總部：AI 採用紀錄看板
(function () {
  if (window.JJJS85) return;
  const KEY = 'jjj_ai_sug', DEC = 'jjj_s85_dec', HIDE = 'jjj_s85_hide';
  const FN = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/jjj-ai-decide', PK = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ld = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const LBL = { adopt: '採用', modify: '修改後採用', reject: '不用' };
  const toast = m => { const J = window.JJJ; if (J && J.toast) return J.toast(m); if (typeof window.toast === 'function') return window.toast(m);
    let t = document.getElementById('s85t'); if (!t) { t = document.createElement('div'); t.id = 's85t'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#2B2B29;color:#fff;padding:10px 16px;border-radius:20px;font-size:14px;z-index:99999;max-width:90vw'; document.body.appendChild(t); }
    t.textContent = m; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(() => { t.style.display = 'none'; }, 2600); };
  const actor = () => { const J = window.JJJ, me = J && J.S && J.S.me; if (me && me.name) return me.name; const n = document.getElementById('swName'); return (n && n.textContent.trim() && n.textContent.trim() !== '—') ? n.textContent.trim() : '示範使用者'; };

  if (!document.getElementById('s85Css')) { const s = document.createElement('style'); s.id = 's85Css'; s.textContent = `
.s85{background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.08);border:1px solid #EFE7EB;padding:14px 16px;display:flex;flex-direction:column;gap:8px;line-height:1.55;font-size:14px;color:#222;text-align:left}
.s85 .s85h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.s85 .s85h b{font-size:15.5px}
.s85 .s85p{display:inline-block;background:#FDECF1;color:#B0244F;border-radius:10px;padding:2px 8px;font-weight:700;font-size:13px}
.s85 .s85g{display:grid;grid-template-columns:auto 1fr;column-gap:14px;row-gap:3px}.s85 .s85l,.s85 .s85s{color:#6F6670}.s85 .s85s{font-size:12.5px}
.s85 .s85x{background:#F7F3F5;border-radius:8px;padding:7px 10px}
.s85 .s85b{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.s85 .s85b button{min-height:40px;padding:0 15px;border-radius:20px;border:1.5px solid #CFC7CC;background:#fff;color:#333;font:inherit;font-weight:600;cursor:pointer;width:auto;margin:0}
.s85 .s85b button.p{background:#D4003C;border-color:#D4003C;color:#fff}.s85 .s85b button[aria-pressed="true"]{outline:3px solid #F2A7BD}
.s85 .r{color:#C0161F;font-weight:700}.s85 .g{color:#0E7A3A;font-weight:700}
.s85ph{display:grid;grid-template-columns:1fr 1fr;gap:6px}.s85ph figure{margin:0;position:relative}.s85ph img{width:100%;height:84px;object-fit:cover;border-radius:6px;display:block}.s85ph i{position:absolute;left:58%;top:28px;width:40px;height:34px;border:2px dashed #E02020;border-radius:4px}
.s87row{display:flex;align-items:center;gap:12px;background:#fff;border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,.08);padding:16px;margin:12px 16px;cursor:pointer;text-align:left;color:#222;font-size:14px}
.s87row .s87m{flex:1;min-width:0}.s87row .s87t{display:flex;align-items:center;gap:8px}.s87row .s87t b{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.s87row .s85p{display:inline-block;background:#FDECF1;color:#B0244F;border-radius:10px;padding:2px 8px;font-weight:700;font-size:13px;flex:none}.s87row .s87s{color:#6F6670;font-size:13px;margin-top:6px}.s87row .s87c{color:#D4003C;font-size:22px;flex:none}
#s87sh{position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}
#s87sh .s85{width:100%;max-width:480px;border:0;box-shadow:none;border-radius:20px 20px 0 0;padding:20px 20px 28px;gap:12px;font-size:15px;box-sizing:border-box}
#s87sh .s87g{width:40px;height:4px;border-radius:2px;background:#ddd;margin:0 auto 2px}#s87sh .s85h b{font-size:18px}#s87sh .s85g{column-gap:16px;row-gap:8px}
#s87sh .s85b{flex-direction:column;align-items:stretch;gap:12px}#s87sh .s85b>button{display:flex;align-items:center;justify-content:center;text-align:center;width:100%;min-height:48px;border-radius:24px;font-size:16px;font-weight:700}
#s87sh .s87two{display:flex;gap:12px}#s87sh .s87two button{display:flex;align-items:center;justify-content:center;text-align:center;flex:1;min-height:44px;border-radius:22px;border:1.5px solid #CFC7CC;background:#fff;color:#333;font:inherit;font-weight:600;cursor:pointer;margin:0}#s87sh .s87two button[aria-pressed="true"]{outline:3px solid #F2A7BD}
.s85tab{border:0;border-radius:999px;padding:4px 14px;font-size:13px;margin-right:6px;background:#f1f1f1;color:#555;cursor:pointer}.s85tab.on{background:#c8102e;color:#fff;font-weight:700}.s85sim{display:inline-block;font-size:12px;color:#8a5a00;background:#fff6e0;border:1px solid #f0d9a0;border-radius:6px;padding:4px 8px}.s85trend{display:flex;align-items:center;gap:18px;margin-top:12px;padding:10px 12px;border:1px solid #eee;border-radius:8px}.s85ch{margin-top:14px}.s85chh{font-weight:700;font-size:14px;margin-bottom:8px}.s85chh small{font-weight:400;color:#777;margin-left:8px}.s85cg{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media (max-width:900px){.s85cg{grid-template-columns:1fr}}.s85c{border:1px solid #eee;border-radius:10px;padding:12px 14px;background:#fff}.s85ct{font-weight:700;font-size:14px}.s85ct span{color:#c8102e}.s85cs{font-size:12px;color:#777;margin:2px 0 10px}.s85cl{font-size:12px;color:#555;margin-bottom:2px}.s85cl span{float:right;font-weight:400;color:#555}.s85cl b{color:#222}.s85hb{display:grid;grid-template-columns:150px 1fr 76px;align-items:center;gap:8px;margin:5px 0;font-size:12.5px;color:#444}.s85hf{grid-template-columns:40px 1fr 92px;margin:3px 0}.s85bg{background:#f4f4f4;border-radius:4px;overflow:hidden}.s85bg>div{border-radius:0 4px 4px 0}.s85big{display:flex;align-items:baseline;gap:8px;margin-bottom:6px}.s85big b{font-size:30px;font-weight:800;color:#222}.s85big span{font-size:13px;color:#555}.s85cf{font-size:11.5px;color:#888;margin-top:6px}.s85fn{margin:6px 0 12px}.s85rl{display:grid;grid-template-columns:44px 1fr 48px 170px;align-items:center;gap:8px;margin:10px 0;font-size:13px}.s85rl>div:last-child{color:#555;font-size:12px}.s85hm{display:grid;grid-template-columns:44px repeat(17,1fr);gap:2px;font-size:11px;align-items:center}.s85hm>div[title]{height:22px;border-radius:3px}.s85hm>div:not([title]):not(.s85hx){font-size:12.5px}.s85hx{text-align:center;color:#888}table.s85t{border-collapse:collapse;width:100%}.s85t th{background:#F7F3F5;color:#6F6670;font-weight:500}.s85t th,.s85t td{padding:6px 8px;text-align:right}.s85t th:nth-child(-n+2),.s85t td:nth-child(-n+2){text-align:left}.s85t tr+tr td{border-top:1px solid #EEE}`; document.head.appendChild(s); }

  // ---------- 紀錄 ----------
  const log = () => ld(KEY, []);
  function decide(c, d) {
    const at = Date.now(), who = actor();
    const row = { id: c.id + '-' + at, card: c.id, source: c.src, kind: c.kind, target: c.target || null, value: c.value || null, reasons: c.reasons || [], decision: d, actor: who, at };
    const L = log(); L.push(row); sv(KEY, L.slice(-300));
    const D = ld(DEC, {}); D[c.id] = { d, who, at }; sv(DEC, D);
    try { fetch(FN, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: PK, Authorization: 'Bearer ' + PK }, body: JSON.stringify({ action: 'decide', source: c.src, kind: c.kind, target: c.target || null, value: { ...(c.value || {}), ch: 'app', lat_min: SEEN[c.id] ? Math.max(0, Math.round((at - SEEN[c.id]) / 60000)) : null }, reasons: c.reasons || [], decision: d, actor_role: c.role }) }).catch(() => {}); } catch (e) {}
    return row;
  }
  const recLine = c => { const x = ld(DEC, {})[c.id]; return x ? `已記錄：${LBL[x.d]}｜${esc(x.who)} ${hm(x.at)}｜寫進 AI 採用紀錄` : '還沒決定｜按了才算數，AI 不會自己送出'; };

  // ---------- 卡片 ----------
  const CARDS = {};
  // 12/21 處理時間：記下每張卡第一次出現的時間，按下時算出經過幾分鐘（lat_min），一起送進雲端
  const SEEN = {};
  function card(c, body) {
    if (c && c.id && !SEEN[c.id]) SEEN[c.id] = Date.now();
    CARDS[c.id] = c; const x = ld(DEC, {})[c.id], pr = k => x && x.d === k ? 'true' : 'false';
    const [a, m, n] = c.btn || ['採用', '修改', '不用'];
    return `<section class="s85" data-s85="${c.id}" aria-label="揪揪建議：${esc(c.title)}"><div class="s85h"><span class="s85p">揪揪建議</span><b>${esc(c.title)}</b></div>${body}
<div class="s85s">依據：${esc(c.basis)}</div>
<div class="s85b"><button type="button" class="p" data-s85d="adopt" aria-pressed="${pr('adopt')}" ${c.adoptAttr || ''}>${a}</button><button type="button" data-s85d="modify" aria-pressed="${pr('modify')}">${m}</button><button type="button" data-s85d="reject" aria-pressed="${pr('reject')}">${n}</button></div>
<div class="s85s" data-s85r>${recLine(c)}</div></section>`;
  }
  const rows = R => `<div class="s85g">${R.map(([l, v]) => `<span class="s85l">${esc(l)}</span><span>${v}</span>`).join('')}</div>`;

  // S131：最近可約的日期從今天往後算（下一個星期六），不寫死，才不會過期或星期不對
  const D85 = (() => { const d = new Date(); d.setDate(d.getDate() + (((6 - d.getDay()) + 7) % 7 || 7)); return (d.getMonth() + 1) + '/' + d.getDate() + '（六）'; })();
  const DEF = {
    a1: { id: 'a1', src: 's85_maint', kind: '保養到期建議', role: 'family', title: '林媽媽家的客廳冷氣該清洗了', basis: '家電檔案的使用年數與保養週期（示範資料）', btn: ['一鍵預約', '換時間', '先不用'], target: '客廳冷氣', value: { device: '客廳冷氣', last: '2025/11', slot: D85 + '上午' },
      reasons: ['上次清洗 13 個月前', '建議每 12 個月清洗'], adoptAttr: 'data-s4mt="客廳冷氣"',
      ok: { adopt: '已帶入預約保養，選好時段就送給門市', modify: '請選你方便的時間', reject: '好，30 天內不再提醒這台' } },
    b1: { id: 'b1', src: 's85_brief', kind: '到店前簡報', role: 'advisor', title: '到店前簡報｜14:00 黃先生家', basis: '揪揪評估五項摘要、對話紀錄（規則整理）', btn: ['採用這份簡報', '改話術', '不用'], target: '黃先生家',
      value: { pain: '半夜起身走道暗', risk: { 走道: '紅', 浴室: '黃' }, devices: ['感應夜燈', '止滑墊'] }, reasons: ['五項摘要已填', '1 題待回答'],
      ok: { adopt: '已採用，到店時照這份說明', modify: '已記錄：你改了開場話術', reject: '已記錄：這次不用簡報' } },
    b2: { id: 'b2', src: 's85_quote', kind: '報價檢查', role: 'advisor', title: '報價檢查｜發現 2 件事', basis: 'AR 量測、組合包價目、商品資料（規則檢查）', btn: ['加進報價', '我改一下', '不用'], target: '林媽媽家',
      value: { add: '門檻斜坡 2 cm', price_check: '走道感應夜燈 NT$900 vs 組合包 NT$597' }, reasons: ['浴室門檻 2 cm 未報價', '單價高於組合包'],
      ok: { adopt: '示範：門檻斜坡已加進報價草稿，送出前請再確認', modify: '已記錄：你調整後再加進報價', reject: '已記錄：這次不加' } },
    c0: { id: 'c0', src: 's85_route', kind: '排順序與路線', role: 'tech', title: '今天這樣排最順', basis: '時段、地址、施工時間、林媽媽 12:00 前要結束（示範）', btn: ['照這個順序', '我自己排', '不用'], target: '吳師傅今日工單',
      value: { order: ['林媽媽家 09:30', '周先生家 13:30', '李先生家 15:30'], km_before: 38, km_after: 24 }, reasons: ['少 14 公里', '約少 35 分鐘車程'],
      ok: { adopt: '已照建議順序排好，門市與家人看到的到府時間同步更新', modify: '已記錄：你自己排順序', reject: '已記錄：維持原順序' } },
    c1: { id: 'c1', src: 's85_depart', kind: '出發前簡報', role: 'tech', title: '出發前看一下', basis: '工單、揪揪評估、家人留言（規則整理）', btn: ['知道了', '回報門市', '不用'], target: '林媽媽家',
      value: { parking: '訪客車位 B2-15', measure: '浴室門 71 cm、門檻 2 cm', note: '鑽孔前先說；家裡有小狗' }, reasons: ['店員已覆核量測'],
      ok: { adopt: '好，出發吧', modify: '已通知門市：簡報內容要補充', reject: '已記錄' } },
    c2: { id: 'c2', src: 's85_photo', kind: '完工照片檢查', role: 'tech', title: '完工照片檢查', basis: '施工前後照片（Demo 為示範照片與預設結果）', btn: ['補拍', '送店長覆核', '不用'], target: '林媽媽家',
      value: { ok: ['走道夜燈 3 盞都有亮', '地墊平整'], fix: ['床邊開關沒拍到'] }, reasons: ['1 項要補拍'],
      ok: { adopt: '示範：已補拍床邊開關，檢查通過', modify: '已送店長覆核，有問題店長會回你', reject: '已記錄：這次不檢查' } },
    d2: { id: 'd2', src: 's85_dispatch', kind: '派工建議', role: 'hq', title: '', basis: '', target: 'M-20261215-08' },
  };
  const BODY = {
    a1: () => rows([['上次清洗', '2025/11（13 個月前）'], ['建議', '清洗＋濾網檢查，約 40 分鐘'], ['最近可約', D85 + '上午｜高雄民族店']]),
    b1: () => rows([['空間痛點', '半夜起身走道暗，上週差點跌倒'], ['風險燈號', '走道 <span class="r">紅</span>｜浴室 黃'], ['優先設備', '感應夜燈、止滑墊'], ['插座／牆面／門檻', '走道沒有插座、浴室門檻 2 cm'], ['決策者', '女兒黃小姐（線上一起看）']])
      + '<div class="s85x"><span class="s85l">揪揪已回答 3 題｜待你回答 1 題</span><br>「夜燈要鑽孔嗎？租屋可以嗎？」</div><div><span class="s85l">建議開場</span><br>「黃先生，我們先看您晚上從床到浴室這一段，哪裡最暗。」</div>',
    b2: () => '<div><span class="r">漏項</span>　AR 量到浴室門檻 2 cm，報價沒有門檻斜坡<br><span class="s85l">建議加：</span>門檻斜坡 2 cm（NT$600，示範價）</div><div><span class="r">價格</span>　走道感應夜燈 NT$900，比組合包單價 NT$597 高<br><span class="s85l">請確認：</span>是否含安裝費？</div><div><span class="g">相符</span>　走道寬 85 cm 對應夜燈 3 盞</div>',
    c0: () => rows([['1｜09:30', '林媽媽家｜揪夜安安裝 2 小時'], ['2｜13:30', '周先生家｜走道夜燈 1 小時'], ['3｜15:30', '李先生家｜浴室感測器換電池']]) + '<div class="s85x">照建立順序 <b>38 公里</b>，這樣排 <b>24 公里</b><br>少 14 公里，約少 35 分鐘車程</div>',
    c1: () => rows([['停車', '大樓地下室訪客車位 B2-15（陳小姐留言）'], ['量測', '浴室門 71 cm、門檻 2 cm（店員已覆核）'], ['注意', '林媽媽怕吵，鑽孔前先說；家裡有小狗'], ['缺料', '止滑墊從倉庫調來，已上車']]),
    c2: () => `<div class="s85ph"><figure><img src="repair/before.jpg" alt="施工前：夜間走道很暗"><figcaption class="s85s">施工前</figcaption></figure><figure><img src="repair/after.jpg" alt="施工後：走道夜燈亮起"><i aria-hidden="true"></i><figcaption class="s85s">施工後</figcaption></figure></div>
<div><span class="g">✓</span> 走道夜燈 3 盞都有亮　<span class="g">✓</span> 地墊平整</div><div><span class="r">！</span> 床邊開關沒拍到，請補拍一張</div><div class="s85s">扶手高度不從照片判斷，由師傅量好填寫；長輩逐區驗收不變</div>`,
  };
  const html = k => card(DEF[k], BODY[k]());
  // 12/16 S90：Demo 每次打開 App 也清掉 A1「先不用」（S87b 只在回到登入頁清；自動登入的手機不會經過登入頁）
  if (!window.JJJ_LIVE) { const H0 = ld(HIDE, {}), D0 = ld(DEC, {}); if (H0.a1 || (D0.a1 && D0.a1.d === 'reject')) { delete H0.a1; H0.a1clr = Date.now(); sv(HIDE, H0); if (D0.a1 && D0.a1.d === 'reject') { delete D0.a1; sv(DEC, D0); } } }
  const hidden = k => { const h = ld(HIDE, {})[k]; return h && Date.now() < h; };

  // 按鈕（掛在 window 的捕獲階段：A1「一鍵預約」同時是預約保養按鈕 data-s4mt，book5.js 會在 document 捕獲階段攔下，所以要比它更早記錄）
  window.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-s85d]'); if (!b) return;
    const box = b.closest('[data-s85]'), c = box && CARDS[box.dataset.s85]; if (!c) return;
    const d = b.dataset.s85d; decide(c, d);
    box.querySelectorAll('[data-s85d]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    const r = box.querySelector('[data-s85r]'); if (r) r.innerHTML = recLine(c);
    if (c.id === 'a1' && d === 'reject') { const H = ld(HIDE, {}); H.a1 = Date.now() + 30 * 864e5; sv(HIDE, H); }
    if (c.id === 'a1') { a1After(d); return; }
    if (c.ok) toast(c.ok[d]);
    if (c.id === 'd2') d2After(box, d);
    refreshD1();
  }, true);

  // ---------- S87（12/16）：A1 改成「LINE 為主、App 首頁一行」 ----------
  // 首頁只留一行提醒，點了才從下方展開完整建議；有綁 Demo LINE 時，第一次看到就推一則有三顆按鈕的 LINE（一天最多一次），
  // 在 LINE 按的決定由 line-webhook 寫進 jjj.ai_suggestions，這裡用綁定碼讀回來，App 與 LINE 顯示同一個結果。
  const PUSH = 'jjj_s87_push', DL = () => window.JJJDL, bound = () => { const v = DL() && DL().state(); return v && v.bound ? v : null; };
  const pushedToday = () => ld(PUSH, '') === new Date().toDateString();
  // S92（12/17）：「預約」帶到確認送出頁；真的送出後（預約單 from='s87'），首頁那一行與抽屜只顯示進度，不再出現預約鈕
  const SLOT = D85 + '09:00–11:00';
  const a1Ord = () => { try { return (JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders || []).filter(o => o.from === 's87' && !o.done).pop() || null; } catch (e) { return null; } };
  const a1St = o => o.tech ? `門市已確認｜${esc(o.tech)}` : (o.p | 0) >= 1 ? '門市已確認' : '等門市確認';
  function a1Sub() {
    const x = ld(DEC, {}).a1, ln = x && x.via === 'line' ? '在 LINE ' : '', o = a1Ord();
    if (o) return `已預約 ${esc(o.date || SLOT)}｜${a1St(o)}`;
    if (x && x.d === 'adopt' && x.via !== 'line') return '預約還沒送出｜點開繼續';
    if (x && x.d === 'adopt') return `${ln}已預約 ${D85}上午｜等門市確認`;
    if (x && x.d === 'modify') return x.slot ? `${ln}已改約 ${esc(x.slot)}｜等門市確認` : '換時間中｜選好時段就送給門市';
    return (pushedToday() ? '已傳到 LINE｜' : '') + '最近可約 ' + D85 + '上午';
  }
  const a1Row = () => `<div class="s87row" data-s87="a1" role="button" tabindex="0" aria-haspopup="dialog" aria-label="揪揪提醒：客廳冷氣該清洗了，點開看建議"><div class="s87m"><div class="s87t"><span class="s85p">揪揪提醒</span><b>客廳冷氣該清洗了</b></div><div class="s87s" data-s87s>${a1Sub()}</div></div><span class="s87c" aria-hidden="true">›</span></div>`;
  function a1Refresh() { document.querySelectorAll('[data-s87="a1"]').forEach(r => { if (hidden('a1')) { r.remove(); return; } const t = r.querySelector('[data-s87s]'); if (t) t.innerHTML = a1Sub(); }); }
  function a1Open() {
    const c = DEF.a1; CARDS.a1 = c; const x = ld(DEC, {}).a1, pr = k => x && x.d === k ? 'true' : 'false', o = a1Ord();
    a1Close(); const sh = document.createElement('div'); sh.id = 's87sh';
    if (o) { // 已送出：只看進度
      sh.innerHTML = `<section class="s85" data-s85="a1" data-s92="done" role="dialog" aria-modal="true" aria-label="冷氣清洗預約進度"><div class="s87g" aria-hidden="true"></div><div class="s85h"><span class="s85p">已預約</span><b>客廳冷氣清洗</b></div>
${rows([['到府時間', esc(o.date || SLOT)], ['單號', esc(o.no || '')], ['進度', (o.p | 0) >= 1 || o.tech ? a1St(o) : '等門市確認時段，確認後 App 會通知你']])}
<div class="s85b"><button type="button" class="p" data-s92="svc">看預約進度</button><div class="s87two"><button type="button" data-s92="close">關閉</button></div></div></section>`;
      sh.addEventListener('click', e => { if (e.target === sh) a1Close(); });
      document.body.appendChild(sh); return;
    }
    sh.innerHTML = `<section class="s85" data-s85="a1" role="dialog" aria-modal="true" aria-label="揪揪建議：客廳冷氣該清洗了"><div class="s87g" aria-hidden="true"></div><div class="s85h"><span class="s85p">揪揪建議</span><b>客廳冷氣該清洗了</b></div>
${rows([['上次清洗', '2025/11，已經 13 個月'], ['要做', '清洗＋濾網檢查，約 40 分鐘'], ['可以約', D85 + '上午｜高雄民族店']])}
<div class="s85s" data-s85r>依據家電檔案保養週期（示範資料）｜${x ? `已記錄：${LBL[x.d]}｜${esc(x.who)} ${hm(x.at)}` : '按了才算數'}</div>
<div class="s85b"><button type="button" class="p" data-s85d="adopt" aria-pressed="${pr('adopt')}" data-s4mt="客廳冷氣" data-s4slot="${SLOT}">預約 ${D85.split('（')[0]} 上午</button><div class="s87two"><button type="button" data-s85d="modify" aria-pressed="${pr('modify')}">換時間</button><button type="button" data-s85d="reject" aria-pressed="${pr('reject')}">先不用</button></div></div></section>`;
    sh.addEventListener('click', e => { if (e.target === sh) a1Close(); });
    document.body.appendChild(sh); const f = sh.querySelector('[data-s85d="adopt"]'); if (f) f.focus();
  }
  function a1Close() { const o = document.getElementById('s87sh'); if (o) o.remove(); }
  function a1After(d) {
    setTimeout(() => {
      a1Close(); a1Refresh();
      if (d === 'reject') toast(DEF.a1.ok.reject);
      if (d === 'modify') { // 換時間：打開既有的預約保養，讓家人自己選時段
        const t = document.createElement('button'); t.type = 'button'; t.hidden = true; t.setAttribute('data-s4mt', '客廳冷氣');
        (document.getElementById('view') || document.body).appendChild(t); t.click(); t.remove();
      }
    }, 0);
  }
  function a1Push() {
    const v = bound(); if (!v || pushedToday() || (v.off && v.off.maint)) return;
    sv(PUSH, new Date().toDateString()); a1Refresh();
    DL().push('maint', { elder: '林媽媽' }).catch(() => {});
  }
  let pullAt = 0;
  function a1Pull() {
    const v = bound(); if (!v || Date.now() - pullAt < 15000) return; pullAt = Date.now();
    fetch(`${FN}?action=last&code=${encodeURIComponent(v.code)}`, { headers: { apikey: PK, Authorization: 'Bearer ' + PK } }).then(r => r.json()).then(j => {
      const L = j && j.ok && j.last; if (!L) return; const at = Date.parse(L.at), D = ld(DEC, {});
      if (at <= (ld(HIDE, {}).a1clr || 0)) return; // 重新登入前在 LINE 按的，不再讀回
      if (D.a1 && D.a1.at >= at) return;
      D.a1 = { d: L.d, who: 'LINE', at, via: 'line', slot: L.slot || null }; sv(DEC, D);
      if (L.d === 'reject') { const H = ld(HIDE, {}); H.a1 = at + 30 * 864e5; sv(HIDE, H); }
      a1Refresh();
    }).catch(() => {});
  }
  document.addEventListener('click', e => { const r = e.target.closest && e.target.closest('[data-s87="a1"]'); if (r) a1Open(); });
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('[data-s92]'); if (!t || t.tagName !== 'BUTTON') return;
    a1Close(); if (t.dataset.s92 === 'svc' && window.JJJ) { const J = window.JJJ, o = a1Ord(); J.S.bkDone = o && o.id; J.S.msT2 = 'care'; J.S.msS = 'all'; J.S.stack = ['home', 'mysvc']; J.render(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') a1Close();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-s87="a1"]')) { e.preventDefault(); a1Open(); }
  });

  // ---------- App（家人、師傅）：每次畫面渲染後掛上 ----------
  (window.JJJHOOKS = window.JJJHOOKS || []).push((v, view) => {
    if (window.JJJ_LIVE) return;
    const me = window.JJJ && window.JJJ.S && window.JJJ.S.me, role = me && me.role;
    // 12/16 S87b：Demo 的「先不用」只藏到重新登入（回到登入頁就清掉），評審試按也不會卡住；同一天的 LINE 推播仍只推一次
    if (v === 'login') { const H = ld(HIDE, {}), D = ld(DEC, {}); if (H.a1 || (D.a1 && D.a1.d === 'reject')) { delete H.a1; H.a1clr = Date.now(); sv(HIDE, H); if (D.a1 && D.a1.d === 'reject') { delete D.a1; sv(DEC, D); } } }
    if (v === 'm2' && role === 'family' && !hidden('a1') && !view.querySelector('[data-s87="a1"]')) {
      const hero = view.querySelector('.hcard.jhero'); if (hero) { hero.insertAdjacentHTML('afterend', a1Row()); a1Push(); a1Pull(); }
    }
    if (role !== 'tech') return;
    if (v === 't1' && !view.querySelector('[data-s85="c0"]')) {
      const f = view.querySelector('[data-a="tOpen"].focus') || view.querySelector('[data-a="tOpen"]');
      if (f) f.insertAdjacentHTML('afterend', `<div style="margin:12px 20px 0">${html('c0')}</div>`);
    }
    if (!view.querySelector('[data-s85="c1"]') && /今天要帶/.test(view.textContent)) { const j = view.querySelector('.zjob'); if (j) j.insertAdjacentHTML('afterend', `<div style="margin:10px 0 0">${html('c1')}</div>`); }
    if (v === 'tacc' && !view.querySelector('[data-s85="c2"]')) { const sc = view.querySelector('.scroll.tacc'); if (sc) sc.insertAdjacentHTML('afterbegin', `<div style="margin:12px 16px 4px;font-size:.92em">${html('c2')}</div>`); }
  });

  // ---------- 店員電腦版、總部後台：畫面換了就檢查一次 ----------
  const panelByTitle = (t) => [...document.querySelectorAll('.panel > .ph')].find(h => (h.firstChild && h.firstChild.textContent || '').trim() === t);
  function desk() {
    if (window.JJJ_LIVE || !document.body) return;
    // B1：店員今日案件「今天」下面
    const today = panelByTitle('今天');
    if (today && document.querySelector('.panel.decide') && !document.querySelector('[data-s85="b1"]')) today.parentElement.insertAdjacentHTML('afterend', `<div style="margin:0 0 14px">${html('b1')}</div>`);
    // B2：報價頁右側「報價版本」還沒送出時
    const qv = panelByTitle('報價版本');
    if (qv && !document.querySelector('[data-s85="b2"]')) { const pb = qv.parentElement.querySelector('.pb'); if (pb && /尚未送出報價/.test(pb.textContent)) pb.insertAdjacentHTML('afterbegin', `<div style="margin:0 0 12px">${html('b2')}</div>`); }
    // D2：總部派工，原本的 AI 推薦人力加理由與第二人選
    document.querySelectorAll('.aiRec:not([data-s85d2])').forEach(d2Enhance);
    // D1：即時總覽「最近動態」上面
    const rec = panelByTitle('最近動態');
    if (rec && !document.querySelector('[data-s85="d1"]')) rec.parentElement.insertAdjacentHTML('beforebegin', `<div class="panel" data-s85="d1" style="margin-bottom:14px">${d1Html()}</div>`);
  }
  let q = 0; const kick = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { desk(); } catch (e) { console.error(e); } }); };
  const boot = () => { if (!document.body) return; new MutationObserver(kick).observe(document.body, { childList: true, subtree: true }); kick(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // D2
  function d2Enhance(el) {
    el.dataset.s85d2 = '1';
    const pick = el.querySelector('[data-a="aipick"]'), nm = (el.querySelector('b') || {}).textContent || '';
    const c = Object.assign({}, DEF.d2, { id: 'd2-' + (pick && pick.dataset.id || nm), value: { pick: nm }, reasons: ['同門市', '這時段有空', '手上工單最少', '順路'] }); CARDS[c.id] = c;
    const x = ld(DEC, {})[c.id];
    el.insertAdjacentHTML('beforeend', `<div class="s85" data-s85="${c.id}" style="box-shadow:none;border:0;padding:6px 0 0;gap:6px;font-size:13px;background:transparent">
<div><span class="s85p">揪揪理由</span>　同門市、這時段有空、手上工單最少、順路（同一天附近有另一件）</div>
<div><span class="s85l">第二人選：</span>另一位同門市師傅的下一個空檔（列在下方按鈕）</div>
<div class="s85b"><button type="button" class="p" data-s85d="adopt" aria-pressed="${x && x.d === 'adopt'}">採用</button><button type="button" data-s85d="modify" aria-pressed="${x && x.d === 'modify'}">改成第二人選</button><button type="button" data-s85d="reject" aria-pressed="${x && x.d === 'reject'}">不用</button></div>
<div class="s85s" data-s85r>${recLine(c)}</div></div>`);
  }
  function d2After(box, d) {
    const el = box.closest('.aiRec'), pick = el && el.querySelector('[data-a="aipick"]');
    if (d === 'adopt' && pick) pick.click(); // 沿用原本「套用推薦」：帶入人力與時段，調度再按「排定到府」
    else toast(d === 'modify' ? '已記錄：改用第二人選，請在下方選師傅與時段' : '已記錄：這次不用派工建議');
  }

  // D1
  const BASE = [['家人', '保養到期建議', 's85_maint', 12, 8, 1, 3], ['家人', '揪問 AI 建議卡', 's85_ask', 15, 9, 2, 4], ['店員', '到店前簡報', 's85_brief', 6, 5, 1, 0], ['店員', '報價檢查', 's85_quote', 9, 6, 2, 1], ['師傅', '排順序與路線', 's85_route', 5, 4, 0, 1], ['師傅', '出發前簡報', 's85_depart', 8, 7, 1, 0], ['師傅', '完工照片檢查', 's85_photo', 4, 3, 1, 0], ['總部', '派工建議', 's85_dispatch', 7, 5, 1, 1]];
  let CLOUD = null, TAB = 'sim';
  // 12/21 模擬上線（使用者對示意 v2 回「照這樣改」）：分頁「模擬上線」讀雲端 30 天模擬紀錄（標示範資料），「真實紀錄」只算真實操作；
  // 雲端讀不到時，模擬上線退回前端的本週示範數字（BASE）。這台裝置剛按的會即時加進模擬上線的數字。
  function trendSvg(weeks) {
    const wk = weeks.map(w => Math.round(w.am * 100 / Math.max(1, w.n))), W = 760, H = 64, lo = Math.min(...wk) - 4, hi = Math.max(...wk) + 2;
    const pts = wk.map((v, i) => [22 + i * (W - 44) / Math.max(1, wk.length - 1), H - 10 - (v - lo) * (H - 22) / Math.max(1, hi - lo)]);
    return `<svg width="${W}" height="${H + 14}" viewBox="0 0 ${W} ${H + 14}" role="img" aria-label="每週採用率 ${wk.join('、')}%" style="max-width:100%"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#c8102e" stroke-width="2.5"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#c8102e"/><text x="${p[0]}" y="${p[1] - 8}" font-size="11" text-anchor="middle" fill="#333">${wk[i]}%</text><text x="${p[0]}" y="${H + 10}" font-size="11" text-anchor="middle" fill="#888">第${i + 1}週</text>`).join('')}</svg>`;
  }
  // 12/21 成效圖表（使用者對示意 v2 回「照這樣改」）：模擬上線分頁的 5 張圖；數字全由雲端彙總，前端只畫圖
  // 每次省下的分鐘數是假設（使用者 12/21 定）：揪問 AI 5、保養 5、到店前簡報 10、路線 10、報價檢查 6、派工 10、出發前 5、照片 4
  // 金額用實際單價：冷氣清洗 $1,899／台（全國修繕工坊價目表，原價 $2,500）、揪夜安組合包 $3,399／$5,299／$6,799（官網價）；只有次數是模擬
  const SAVE_MIN = { s85_ask: 5, s85_maint: 5, s85_brief: 10, s85_route: 10, s85_quote: 6, s85_dispatch: 10, s85_depart: 5, s85_photo: 4 };
  const RN = { family: '家人', advisor: '店員', tech: '師傅', hq: '總部' };
  function chartsHtml(sim) {
    if (!sim || !sim.role) return '';
    const R = '#c8102e', G = '#9aa0a6', E = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const box = (n, t, sub, body, k) => `<div class="s85c" data-s85chart="${k}"><div class="s85ct"><span>${n}</span> ${t}</div><div class="s85cs">${sub}</div>${body}</div>`;
    const bar = (pct, c, h = 14) => `<div class="s85bg" style="height:${h}px"><div style="width:${Math.max(0, Math.min(100, pct)).toFixed(1)}%;background:${c};height:${h}px"></div></div>`;
    const hbar = (rows, fmt, c) => { const mx = Math.max(1, ...rows.map(r => r[1])); return rows.map(([l, v]) => `<div class="s85hb"><div>${E(l)}</div>${bar(v * 100 / mx, c)}<div>${fmt(v)}</div></div>`).join(''); };
    const c1 = box('①', '「不用」和「修改」的原因', '模擬上線 30 天｜人按「不用」或改內容時選的原因，看出 AI 哪裡要調',
      `<div class="s85cl">不用（前 5 名）</div>${hbar(sim.rej || [], v => v + ' 次', G)}<div class="s85cl" style="margin-top:10px">修改後採用（前 5 名）</div>${hbar(sim.mod || [], v => v + ' 次', R)}`, 'why');
    const save = BASE.map(([, n, s]) => { const x = sim.by[s]; return [n, x ? Math.round((x.adopt + x.modify) * SAVE_MIN[s] / 6) / 10 : 0]; }).sort((a, b) => b[1] - a[1]);
    const tot = save.reduce((t, x) => t + x[1], 0);
    const c2 = box('②', '省下多少時間（估算）', '採用次數 × 每次省下的分鐘數（分鐘數是假設，標示估算）',
      `<div class="s85big"><b>${tot.toFixed(1)}</b><span>小時／30 天｜約 ${(tot / 8).toFixed(1)} 個工作天</span></div>${hbar(save, v => v.toFixed(1) + ' 小時', R)}<div class="s85cf">每次省下（分鐘）：${BASE.map(([, n, s]) => n.replace(' 建議卡', '') + ' ' + SAVE_MIN[s]).join('、')}</div>`, 'save');
    const fun = [['s85_maint', '保養到期建議'], ['s85_ask', '揪問 AI 建議卡']].map(([s, l]) => { const f = sim.funnel && sim.funnel[s]; if (!f) return '';
      const st = [['出現', f.n], ['採用', f.am], ['預約', f.booked], ['完工', f.done]];
      return `<div class="s85fn"><div class="s85cl" style="font-weight:600;color:#222">${l}<span>完工金額 <b>NT$${f.amt.toLocaleString()}</b></span></div>${st.map(([k, v], i) => `<div class="s85hb s85hf"><div>${k}</div>${bar(v * 100 / Math.max(1, f.n), i ? R : G, 16)}<div>${v}${i ? `（${Math.round(v * 100 / Math.max(1, st[i - 1][1]))}%）` : ''}</div></div>`).join('')}</div>`; }).join('');
    const c3 = box('③', '建議變成行動', '出現、採用、預約、完工，括號是上一步的轉換率；完工金額依官網實際單價 × 模擬次數計算（冷氣清洗 NT$1,899／台；揪夜安組合包 NT$3,399／5,299／6,799，三種各占 50／30／20% 是假設）', fun, 'funnel');
    const lat = m => m == null ? '—' : m >= 60 ? (m / 60).toFixed(1) + ' 小時' : Math.round(m) + ' 分鐘';
    const c4 = box('④', '各角色採用率與處理時間', '採用率含修改後採用；處理時間是建議出現到有人按的中位數',
      Object.keys(RN).filter(k => sim.role[k]).map(k => { const x = sim.role[k], pc = Math.round(x.am * 100 / Math.max(1, x.n));
        return `<div class="s85rl"><div>${RN[k]}</div>${bar(pc, R, 16)}<div><b>${pc}%</b></div><div>處理 ${lat(x.lat)}${k === 'family' && x.line ? `｜LINE 處理 ${x.line}%` : ''}</div></div>`; }).join(''), 'role');
    const H = [...Array(17)].map((_, i) => i + 7), hr = sim.hr || {}, ks = Object.keys(RN).filter(k => hr[k]);
    const mx = Math.max(1, ...ks.flatMap(k => H.map(h => hr[k][h] || 0)));
    const cell = v => v ? `rgba(200,16,46,${(0.12 + v / mx * 0.88).toFixed(2)})` : '#f6f6f6';
    const peak = k => H.reduce((b, h) => ((hr[k][h] || 0) > (hr[k][b] || 0) ? h : b), H[0]);
    const pk = ks.map(k => `${RN[k]}最多在 ${peak(k)} 點`).join('；');
    const c5 = box('⑤', '什麼時段處理建議', '每格是該角色在那個小時按了幾次；顏色越深越多，可用來排推播時間',
      `<div class="s85hm" role="img" aria-label="各角色每小時處理次數：${pk}">${ks.map(k => `<div>${RN[k]}</div>${H.map(h => `<div title="${RN[k]} ${h}:00 ${hr[k][h] || 0} 次" style="background:${cell(hr[k][h] || 0)}"></div>`).join('')}`).join('')}<div></div>${H.map(h => `<div class="s85hx">${h % 3 === 0 ? h + ' 時' : ''}</div>`).join('')}</div><div class="s85cf" style="color:#555">${pk}</div>`, 'hours');
    return `<div class="s85ch"><div class="s85chh">揪揪 AI 成效圖表 <small>模擬上線（示範資料）｜1 家門市、120 戶、30 天</small></div><div class="s85cg">${c1}${c2}${c3}${c4}<div style="grid-column:1 / -1">${c5}</div></div></div>`;
  }
  function d1Html() {
    const L = log(), cnt = (s, d) => L.filter(r => r.source === s && (!d || r.decision === d)).length;
    const sim = CLOUD && CLOUD.sim, real = (CLOUD && CLOUD.by) || {}, nReal = CLOUD ? CLOUD.total : null;
    const row = (w, n, N, a, m, r) => `<tr><td>${w}</td><td>${n}</td><td>${N.toLocaleString()}</td><td>${a}</td><td>${m}</td><td>${r}</td><td><b>${N ? Math.round((a + m) * 100 / N) + '%' : '—'}</b></td></tr>`;
    let tr, note, range;
    if (TAB === 'real') {
      tr = BASE.map(([w, n, s]) => { const x = real[s] || { total: 0, adopt: 0, modify: 0, reject: 0 }; return row(w, n, x.total, x.adopt, x.modify, x.reject); }).join('');
      note = `<div class="s85sim" style="background:#eef6ff;border-color:#c9def5;color:#2a5a8a">真實紀錄：你和試用家庭實際按的採用／修改／不用${nReal == null ? '（雲端讀取中）' : `，共 ${nReal.toLocaleString()} 筆`}</div>`;
      range = '全部';
    } else {
      tr = BASE.map(([w, n, s, N, a, m, r]) => { const x = sim && sim.by[s]; if (x) { N = x.total; a = x.adopt; m = x.modify; r = x.reject; }
        return row(w, n, N + cnt(s), a + cnt(s, 'adopt'), m + cnt(s, 'modify'), r + cnt(s, 'reject')); }).join('');
      note = sim ? `<div class="s85sim">模擬上線（示範資料）：假設 1 家門市、120 戶家庭使用 30 天，共 ${sim.total.toLocaleString()} 筆建議</div>` : '<div class="s85sim">示範數字（本週）：雲端模擬紀錄讀不到時顯示</div>';
      range = sim ? '近 30 天' : '本週';
    }
    const mine = L.length ? `｜其中 ${L.length} 筆是這台裝置剛按的` : '';
    const tab = (k, t) => `<button type="button" data-s85tab="${k}" aria-pressed="${TAB === k}" class="s85tab${TAB === k ? ' on' : ''}">${t}</button>`;
    const trend = TAB === 'sim' && sim && sim.weeks && sim.weeks.length > 1 ? `<div class="s85trend"><div style="font-size:13px;color:#555;white-space:nowrap">每週採用率<br><small>（含修改後採用）</small></div>${trendSvg(sim.weeks)}</div>` : '';
    return `<div class="ph">揪揪 AI 採用紀錄 <small>${range}${mine}｜AI 只出建議，採用與否由各角色決定</small></div><div class="pb" style="overflow-x:auto">
<div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px 18px;margin-bottom:10px"><div>${tab('sim', '模擬上線')}${tab('real', `真實紀錄（${nReal == null ? '…' : nReal.toLocaleString()} 筆）`)}</div>${note}</div>
<table class="s85t" style="width:100%;min-width:620px"><thead><tr><th>誰看到</th><th>建議</th><th>出現</th><th>採用</th><th>修改後採用</th><th>不用</th><th>採用率</th></tr></thead><tbody>${tr}</tbody></table>${trend}${TAB === 'sim' ? chartsHtml(sim) : ''}
<div class="c-mu" style="font-size:12px;margin-top:6px">每一筆都記誰、什麼時候、改了什麼（jjj.ai_suggestions）；AI 不能自己送出報價、派工或驗收。</div><div class="c-mu" style="font-size:12px;margin-top:4px">來源「揪問 AI」：家人在 App 問揪揪，揪揪出的建議卡（例：建議預約師傅到府），家人按採用、修改或不用都記下來。</div></div>`;
  }
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-s85tab]'); if (!t) return; TAB = t.dataset.s85tab; refreshD1(); });
  function refreshD1() { const p = document.querySelector('[data-s85="d1"]'); if (p) p.innerHTML = d1Html(); }
  function loadCloud() {
    try { fetch(FN + '?action=stats', { headers: { apikey: PK, Authorization: 'Bearer ' + PK } }).then(r => r.ok ? r.json() : null).then(j => { if (j && j.ok) { CLOUD = j; refreshD1(); } }).catch(() => {}); } catch (e) {}
  }
  if (/admin\.html/.test(location.pathname)) loadCloud();

  window.JJJS85 = { decide, log, html, card, CARDS, DEF };
})();
