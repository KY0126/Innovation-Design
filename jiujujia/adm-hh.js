// 揪居家｜S80 家庭檔案（V3-5）：家庭總覽（每戶服務階段進度圈）當清單頁，點一戶才進家庭檔案；
// 檔案頂端是家庭名稱、居住者、聯絡人（手機中間遮罩），下面分頁：居家評估、設備與保固（含家電檔案｜主動提醒）、方案與報價、工單、同意紀錄、存取紀錄。
// 關懷紀錄維持「家庭檔案」底下的頁內分頁。側欄的「居家評估」「設備與保固」「同意紀錄」直接開林媽媽家的對應分頁。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const E = A.esc;
  A.initHH = function (X) {
    const { V, LD, TABS, toast, hqRender, stBadge, api } = X; const ST = A.state;
    const hh0 = V.hh;
    // S130：想看某一家的報價，最先會按「方案與報價」；那裡是價目，上面加一排直接進家庭檔案的報價
    const pkp0 = V.pkp;
    if (pkp0) V.pkp = function () {
      const L = ['林媽媽家', '黃先生家', '周先生家', '李先生家', '王女士家'];
      return `<div class="panel"><div class="ph">看某一家的報價 <small>報價放在家庭檔案；下面是全部門市共用的價目</small></div><div class="pb" style="display:flex;gap:8px;flex-wrap:wrap">${L.map((n, i) => `<button class="b${i ? '' : ' pri'}" data-s130q="${n}">${n}</button>`).join('')}</div></div>` + pkp0.apply(this, arguments);
    };
    // S130：權限矩陣第 32 項，店長對系統設定只能看，不能改規則
    const sys0 = V.sys;
    if (sys0) V.sys = function () {
      const h = sys0.apply(this, arguments); if (!(X.me && X.me.store)) return h;
      const d = document.createElement('div'); d.innerHTML = h;
      d.querySelectorAll('input,select').forEach(x => { if (x.closest('.fbar,.filters')) return; if (x.closest('.panel') && /關懷判斷規則/.test(x.closest('.panel').textContent)) x.setAttribute('disabled', ''); });
      d.querySelectorAll('button').forEach(x => { if (/儲存規則/.test(x.textContent)) x.outerHTML = '<span class="c-mu">規則由總部調整，店長可以看、不能改</span>'; });
      return d.innerHTML;
    };
    document.addEventListener('click', e => {
      const q = e.target.closest('[data-s130q]');
      if (q) { ST.hhSel = q.dataset.s130q; ST.ht = ST.ht || {}; ST.ht.hh = '方案與報價'; const n = document.querySelector('#nav [data-tab="hh"]'); if (n) n.click(); return; }
      const r = e.target.closest('[data-s130r]');
      if (r) { const m = r.closest('.panel').querySelector('[data-s130m]'); if (m) m.textContent = r.dataset.s130r; toast(r.dataset.s130r); }
    });
    const PT = ['居家評估', '設備與保固', '家人存的商品', '方案與報價', '工單', '同意紀錄', '存取紀錄']; // S89：家人在 App 按「存到我家」的商品，店員只能看、帶進報價
    const DEF = { hh: '居家評估', hassess: '居家評估', hequip: '設備與保固', hconsent: '同意紀錄' };
    const sel = () => ST.hhSel;
    const tabOf = () => { const k = X.cur; ST.ht = ST.ht || {}; return ST.ht[k] || DEF[k] || PT[0]; };
    const accLog = (what) => { ST.acc = ST.acc || []; const me = (X.me || {}).name || ''; if (!ST.acc.length || ST.acc[0].what !== what || ST.acc[0].by !== me) { ST.acc.unshift({ at: A.now(), by: me, what, why: '查看家庭檔案' }); ST.acc = ST.acc.slice(0, 20); A.save(); } };
    const head = h => `<div class="panel"><div class="pb" style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap">
<div><div style="font-size:19px;font-weight:700">${E(h.name)}　<span class="c-mu" style="font-size:14px;font-weight:400">高雄市三民區建工路（只顯示到路段）</span></div><div class="c-mu">綁定 ${E(X.SHORT(h.store))}｜門市店員 王小明</div><div class="c-mu" style="font-size:13px">由${E(h.owner)}建檔（12/9）｜家庭編號 H-${String(h.id).padStart(4, '0')}</div></div>
<div style="display:flex;gap:8px"><button class="b" data-a80h="back">回家庭總覽</button><button class="b" data-a80h="exp">匯出（要填用途）</button><button class="b pri" data-tab="wo">建立工單</button></div></div></div>
<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:10px" class="hhg">
<div class="panel"><div class="ph">居住者</div><div class="pb"><div class="kvl"><span>姓名</span><span>${h.name === '林媽媽家' ? '林媽媽' : E(h.name.replace('家', ''))}</span><span>年齡</span><span>70 多歲<span class="c-mu">（遮罩，不顯示精確年齡）</span></span><span>居住</span><span>${h.name === '林媽媽家' ? '一個人住，剛開始' : E(h.elder_note || '—')}</span><span>本人同意</span><span>${h.name === '林媽媽家' ? '12/15 大字畫面確認' : '尚未確認'}</span></div></div></div>
<div class="panel"><div class="ph">聯絡人 <small>手機中間遮罩</small></div><table><thead><tr><th class="c">順位</th><th>姓名</th><th>關係</th><th>角色</th><th>手機</th></tr></thead><tbody>
<tr><td class="c">①</td><td><b>${E(h.owner)}</b></td><td>${h.name === '林媽媽家' ? '女兒' : '家人'}</td><td>第一聯絡人（主要照顧者、付款）</td><td class="id">0912-***-678</td></tr>
${h.name === '林媽媽家' ? '<tr><td class="c">②</td><td>陳先生</td><td>兒子</td><td>第二聯絡人</td><td class="id">0933-***-215</td></tr>' : ''}</tbody></table></div></div>`;
    const tabsH = a => `<div class="v3tabs" role="tablist" style="margin-top:12px">${PT.map(t => `<button role="tab" data-a80ht="${t}" aria-selected="${t === a}">${t}</button>`).join('')}</div>`;
    const evalP = `<div class="panel"><div class="ph">五項摘要 <small>12/9 陳小姐 AR 量測＋揪揪評估｜12/15 王小明確認</small></div><div style="overflow-x:auto"><table><thead><tr><th>項目</th><th>內容</th><th class="c">揪揪填寫</th><th class="c">店員確認</th><th>備註</th></tr></thead><tbody>
<tr><td>空間痛點</td><td>臥室到浴室約 6 公尺，走道暗，半夜要摸黑找開關</td><td class="c">●</td><td class="c">●</td><td></td></tr>
<tr><td>風險燈號</td><td>走道 黃｜浴室門口 紅</td><td class="c">●</td><td class="c">●</td><td></td></tr>
<tr><td>優先設備</td><td>感應夜燈 ×3、浴室感應器、止滑地墊</td><td class="c">●</td><td class="c">●</td><td></td></tr>
<tr><td>插座／牆面／門檻</td><td>床邊沒有插座（改電池型）；浴室是推拉門；門檻約 2 cm</td><td class="c">●</td><td class="c">○</td><td><span class="badge c-rd">到府補量</span></td></tr>
<tr><td>決策者</td><td>陳小姐決定與付款；林媽媽本人同意才施工</td><td class="c">●</td><td class="c">●</td><td></td></tr></tbody></table></div>
<div class="pb c-mu" style="font-size:13px">● 已完成｜○ 還沒｜門檻高度要師傅到府用尺補量，店員才能確認。</div></div>`;
    const remP = () => `<div class="panel"><div class="ph">家電檔案｜主動提醒 <small>起身感應與呼叫鈴電量、年度健檢；可一鍵建立維護工單草稿</small></div><div style="overflow-x:auto"><table><thead><tr><th>家庭</th><th>家電／設備</th><th>提醒</th><th class="r">建議日期</th><th>狀態</th><th></th></tr></thead><tbody>${(LD.rem || []).map(r => `<tr><td>${E(r.household)}</td><td>${E(r.device)}</td><td>${E(r.kind)}<div class="v3sub">${E(r.reason || '')}</div></td><td class="r">${E((r.due || '').slice(5).replace('-', '/'))}</td><td>${stBadge(r.status === '待處理' ? '待指派' : r.status === '已派工' || r.status === '已完成' ? '已完成' : '已指派').replace(/>[^<]+</, '>' + E(r.status) + '<')}</td><td class="r">${r.status === '待處理' ? `<button class="b" data-la="remdraft" data-id="${r.id}">建立工單草稿</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="c-mu">目前沒有提醒</td></tr>'}</tbody></table></div></div>`;
    const equipP = () => `<div class="panel"><div class="ph">設備與保固 <small>施工完成後序號與保固到期日自動建檔</small></div><div style="overflow-x:auto"><table><thead><tr><th>設備</th><th>位置</th><th>狀態</th><th class="r">保固到期</th></tr></thead><tbody><tr><td>感應夜燈 ×3</td><td>床邊、走道、浴室門口</td><td>12/16 安裝中</td><td class="r">2027/12/16</td></tr><tr><td>浴室感應器（夾式）</td><td>浴室推拉門</td><td>12/16 下午補裝</td><td class="r">2027/12/16</td></tr><tr><td>止滑地墊</td><td>浴室門口</td><td>待安裝</td><td class="r">—</td></tr></tbody></table></div></div>${remP()}`;
    const planP = () => { const w = (Array.isArray(LD.wo) ? LD.wo : []).find(x => x.household === '林媽媽家' && x.plan); const p = w && w.plan; return `<div class="panel"><div class="ph">方案與報價 <small>${w ? E(w.code) : ''}</small></div><div style="overflow-x:auto"><table><thead><tr><th>項目</th><th>內容</th><th class="r">金額</th></tr></thead><tbody><tr><td>揪夜安組合包</td><td>${p ? '一次付清' : '—'}</td><td class="r">NT$${(p ? p.one_time : 3399).toLocaleString('en-US')}</td></tr><tr><td>現場差異加價</td><td>夾式支架 1 組（還沒核准，先不計入）</td><td class="r">+NT$300</td></tr><tr><td><b>合計</b></td><td></td><td class="r"><b>NT$${(p ? p.one_time : 3399).toLocaleString('en-US')}</b><div class="c-mu" style="font-size:12px">核准加價後 NT$${((p ? p.one_time : 3399) + 300).toLocaleString('en-US')}</div></td></tr></tbody></table></div></div>`; };
    const woP = h => { const L = (Array.isArray(LD.wo) ? LD.wo : []).filter(w => w.household === h.name); return `<div class="panel"><div class="ph">工單 <small>${L.length} 張</small></div><div style="overflow-x:auto"><table><thead><tr><th>工單編號</th><th>類型</th><th>師傅</th><th>狀態</th><th class="r">時段</th></tr></thead><tbody>${L.map(w => `<tr><td class="id">${E(w.code)}</td><td>${E(w.kind)}</td><td>${E(w.assignee || '—')}</td><td>${stBadge(w.status)}</td><td class="r">${E(w.label)}</td></tr>`).join('') || '<tr><td colspan="5" class="c-mu">沒有工單</td></tr>'}</tbody></table></div></div>`; };
    const consP = `<div class="panel"><div class="ph">同意紀錄 <small>家人與長輩本人分開記</small></div><div style="overflow-x:auto"><table><thead><tr><th>同意人</th><th>身分</th><th>同意內容</th><th>方式</th><th class="r">時間</th><th>狀態</th></tr></thead><tbody>
<tr><td><b>陳小姐</b></td><td>家人（第一聯絡人）</td><td>個資蒐集、評估照片、正式報價</td><td>App 勾選</td><td class="r">12/09 20:15</td><td><span class="badge c-ok">有效</span></td></tr>
<tr><td><b>林媽媽</b></td><td>長輩本人</td><td>到府施工、感應器安裝位置</td><td>大字畫面確認（王小明陪同）</td><td class="r">12/15 10:58</td><td><span class="badge c-ok">有效</span></td></tr></tbody></table></div></div>`;
    const accP = () => `<div class="panel"><div class="ph">存取紀錄 <small>打開家庭檔案就留紀錄，只增不改</small></div><div style="overflow-x:auto"><table><thead><tr><th class="r">時間</th><th>誰</th><th>看了什麼</th><th>用途</th></tr></thead><tbody>${(ST.acc || []).map(a => `<tr><td class="r">${E(a.at)}</td><td>${E(a.by)}</td><td>${E(a.what)}</td><td>${E(a.why)}</td></tr>`).join('')}
<tr><td class="r">12/15 10:50</td><td>王小明（店員）</td><td>家庭檔案、現場照片</td><td>核准現場差異</td></tr><tr><td class="r">12/15 09:05</td><td>吳師傅（師傅）</td><td>工單地址（出發當天才顯示）</td><td>到府施工</td></tr><tr><td class="r">12/14 18:20</td><td>林店長（店長）</td><td>方案與報價</td><td>覆核報價</td></tr></tbody></table></div></div>`;
    // S89 家人存的商品（jjj home_picks；示範版在這台瀏覽器的資料庫）
    const PK = {}, PKQ = {};
    const SRC = { 'AR': 'AR 放現場', '小卡': '商品小卡' };
    const picksP = h => {
      const L = PK[h.id];
      if (!L) { if (!PKQ[h.id] && api) { PKQ[h.id] = 1; api('/admin/home-picks?hid=' + h.id).then(r => { PK[h.id] = r.picks || []; hqRender(); }).catch(() => { PK[h.id] = []; hqRender(); }); } return '<div class="panel pb c-mu">載入中…</div>'; }
      const meas = m => { if (!m) return '—'; const a = []; if (m.wall) a.push('牆寬 ' + m.wall); if (m.top != null) a.push('上留空 ' + m.top); if (m.ceil) a.push('天花板 ' + m.ceil); return a.length ? a.join('、') + ' cm' : '—'; };
      return `<div class="panel"><div class="ph">家人存的商品 <small>${L.length} 項｜家人在 App 按「存到我家」的商品</small></div><div style="overflow-x:auto"><table><thead><tr><th>商品</th><th>空間</th><th class="r">數量</th><th>來源</th><th>AR 量測</th><th>存的人／時間</th><th></th></tr></thead><tbody>
${L.map(r => `<tr><td>${E(r.p ? r.p.n : r.sku)}</td><td>${E(r.space)}</td><td class="r">${r.qty || 1}</td><td>${E(SRC[r.src] || r.src || '商品小卡')}</td><td>${E(meas(r.meas))}</td><td>${E(r.by_name || '家人')} ${E((r.created_at || '').slice(5).replace('-', '/'))}</td><td>${r.quoted ? '<span class="badge c-ok">已帶進報價</span>' : `<button class="b" data-a80pk="${r.id}" data-hid="${h.id}">帶進報價</button>`}</td></tr>`).join('') || '<tr><td colspan="7" class="c-mu">家人還沒存任何商品</td></tr>'}</tbody></table></div>
<div class="pb c-mu" style="font-size:13px">店員只能看與帶進報價，不能改家人的清單（權限矩陣：家人 R、店員 C）。「帶進報價」會把品項加進方案與報價的草稿。</div></div>`;
    };
    const profile = () => {
      const H = LD.hh; if (!H) return '<div class="panel pb c-mu">載入中…</div>';
      const h = H.find(x => x.id === (sel() || 1)) || H[0]; const t = tabOf(); accLog('家庭檔案（' + h.name + '）');
      const full = h.name === '林媽媽家';
      const body = t === '家人存的商品' ? picksP(h) : !full && t !== '工單' ? `<div class="panel"><div class="pb c-mu">示範資料只為林媽媽家建了完整檔案；${E(h.name)}目前階段：${E((h.ops && h.ops.label) || h.phase_label)}。</div></div>` : t === '居家評估' ? evalP : t === '設備與保固' ? equipP() : t === '方案與報價' ? planP() : t === '工單' ? woP(h) : t === '同意紀錄' ? consP : accP();
      return head(h) + tabsH(t) + body;
    };
    const ListBase = () => hh0();
    const list = () => { let h = hh0(); const d = document.createElement('div'); d.innerHTML = h; const rows = d.querySelectorAll('tbody tr');
      // 家庭名稱改成可點，點了進家庭檔案；家電檔案｜主動提醒移到「設備與保固」分頁
      const ps = [...d.children]; const first = ps[0]; if (!first) return h;
      first.querySelectorAll('tbody tr').forEach((tr, i) => { const b = tr.querySelector('td b'); const name = b ? b.textContent : ''; const hid = (LD.hh || []).find(x => x.name === name); if (b && hid) b.outerHTML = `<button class="lnk" data-a80hh="${hid.id}"><b>${E(name)}</b></button>`; });
      return first.outerHTML + `<div class="c-mu" style="font-size:13px;margin:-2px 0 10px">點家庭名稱進家庭檔案；家電提醒在檔案的「設備與保固」。</div>`; };
    V.hh = () => ST.hhSel ? profile() : (LD.hh ? list() : '<div class="panel pb c-mu">載入中…</div>');
    ['hassess', 'hequip', 'hconsent'].forEach(k => { V[k] = () => profile(); });
    document.addEventListener('click', e => {
      const n = e.target.closest('[data-a80hh]'); if (n) { ST.hhSel = +n.dataset.a80hh; A.save(); hqRender(); scrollTo(0, 0); return; }
      const t = e.target.closest('[data-a80ht]'); if (t) { ST.ht = ST.ht || {}; ST.ht[X.cur] = t.dataset.a80ht; A.save(); hqRender(); return; }
      const q = e.target.closest('[data-a80pk]'); if (q) { q.disabled = true; api('/admin/home-picks/' + q.dataset.a80pk + '/quote', { method: 'POST' }).then(() => { const L = PK[+q.dataset.hid] || [], r = L.find(x => x.id === +q.dataset.a80pk); if (r) r.quoted = 1; toast('已帶進方案與報價的草稿'); hqRender(); }).catch(er => { q.disabled = false; toast(er.message); }); return; }
      const b = e.target.closest('[data-a80h]'); if (!b) return;
      if (b.dataset.a80h === 'back') { ST.hhSel = null; X.go('hh'); } else toast('匯出要先填用途（示意）：用途會寫進存取紀錄');
    });
  };
})();
