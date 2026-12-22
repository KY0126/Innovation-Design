// 揪居家｜S50 電腦版（門市店員端、總部後台）：派工前長輩同意、售後提醒先經店員、社群審核佇列（12/11 新莊店回饋）
(function () {
  const view = document.getElementById('view'); if (!view || window.JJJ_LIVE) return;
  const KEY = 'jjj_s50d';
  const st = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const isAdmin = /admin\.html/.test(location.pathname), isCon = /consultant\.html/.test(location.pathname);
  const TT = { '排程與派工': 'sched', '售後與待辦': 'after', '揪心願': 'wish' };
  const page = () => {
    if (isAdmin) { const c = document.querySelector('#nav [aria-current="page"]'); return c ? c.dataset.tab : ''; }
    const t = document.getElementById('title'); return t ? TT[t.textContent.trim()] || '' : '';
  };
  const CASES = [['林媽媽家', '陳小姐', '12/10 長輩本人確認', 1], ['黃先生家', '黃小姐', '尚未確認', 0], ['周先生家', '周小姐', '尚未確認', 0]];
  function gate() {
    return `<div class="panel" data-s50gate="1" style="margin-bottom:14px"><div class="ph">派工前確認｜長輩已知悉並同意 <small>沒有確認，派工按鈕不能按；師傅只看得到聯絡窗口與風險點</small></div><div class="pb"><table><thead><tr><th>家庭</th><th>聯絡窗口</th><th>長輩同意</th><th></th></tr></thead><tbody>
      ${CASES.map(([h, c, s, ok]) => { const done = ok || (st.ok && st.ok[h]); return `<tr><td>${h}</td><td>${c}</td><td>${done ? (ok ? s : '已送長輩確認卡，長輩已確認') : s}</td><td>${done ? '<span class="tag ok">可以派工</span>' : `<button class="b" data-s50d="ask|${h}">送長輩確認卡</button> <button class="b pri" disabled title="長輩確認後才能派工">派工</button>`}</td></tr>`; }).join('')}
      </tbody></table></div></div>`;
  }
  function afterRule() {
    return `<div class="panel" data-s50after="1" style="margin-bottom:14px"><div class="ph">提醒怎麼發 <small>新莊店回饋：保固自動提醒，過保換機先由店員看過</small></div><div class="pb"><table><tbody>
      <tr><td>保養摘要</td><td>每月最多 1 次，系統自動發</td></tr><tr><td>保固到期</td><td>到期前 30 天、7 天各 1 次，系統自動發</td></tr>
      <tr><td>過保換機、修理會員</td><td>先進你的待辦，看過再通知家人</td></tr><tr><td>異常關懷</td><td>一律人工聯絡，不發罐頭訊息</td></tr><tr><td>長照 1966</td><td>家人問到才說明，提醒家人自己撥；不逐一詢問條件、不轉介、不主動通知</td></tr></tbody></table>
      <div class="mu" style="margin-top:8px">我的深度追蹤 4 戶／上限 40 戶（試點 30～50 戶）</div></div></div>`;
  }
  const Q = [
    ['紅', '冷氣插座要改 220V，可以自己換嗎？', '冷氣空調', '電線改裝｜已摺疊', '總部', 0],
    ['黃', '冷氣清洗後還是有味道，保固內嗎？', '安裝清洗維修', '保固判斷', '高雄民族店', 1],
    ['黃', '走道 5 公尺要裝幾顆感應夜燈？', '居家安全照明', '推薦｜揪揪擬稿待確認', '高雄民族店', 3],
    ['綠', '冷氣多久要洗一次？', '冷氣空調', '揪揪已依原廠說明回答', '—', 0],
    ['檢舉', '這牌子冷氣是不是很吵？', '冷氣空調', '檢舉：疑似同業', '總部', 2]];
  const LV = { 紅: '請找真人', 黃: '需店員確認', 綠: '直接回答', 檢舉: '檢舉處理' };
  const TG = { 紅: 'tg-r', 黃: 'tg-y', 綠: 'tg-g' };
  if (!document.getElementById('s50dcss')) { const s = document.createElement('style'); s.id = 's50dcss'; s.textContent = '.tg-g,.tg-y{background:var(--line);color:var(--muted)}.tg-r{background:var(--line);color:#9B0F25}'; document.head.appendChild(s); }
  function cmQueue() {
    return `<div class="panel" data-s50cm="1" style="margin-bottom:14px"><div class="ph">揪居家社群｜回覆與審核佇列 <small>直接回答、需店員確認、請找真人三級分流；24 小時沒回覆自動轉總部</small></div><div class="pb"><table><thead><tr><th>分級</th><th>貼文</th><th>看板</th><th>原因</th><th>負責</th><th>已等（小時）</th><th></th></tr></thead><tbody>
      ${Q.map(([l, t, b, w, who, h], i) => { const d = st.cm && st.cm[i]; return `<tr><td><span class="tag ${TG[l] || ''}">${LV[l]}</span></td><td>${t}</td><td>${b}</td><td>${w}</td><td>${who}</td><td>${h}</td><td>${l === '綠' ? '<span class="mu">不用處理</span>' : d ? `<span class="mu">${d}</span>` : `<button class="b pri" data-s50d="cm|${i}|已回覆">回覆</button> ${l === '檢舉' ? `<button class="b" data-s50d="cm|${i}|已移到問答">移到問答</button>` : ''}`}</td></tr>`; }).join('')}
      </tbody></table><div class="mu" style="margin-top:8px">真實的負評不刪除，改由官方公開回覆處理進度；合作內容一律標「合作」。門市每週負擔 1～2 小時，規格問題由總部或原廠回覆。</div></div></div>`;
  }
  function inject() {
    const p = page(); if (!p) return;
    const top = (key, html) => { if (view.querySelector(`[data-${key}]`)) return; view.insertAdjacentHTML('afterbegin', html); };
    if (isCon && p === 'sched') top('s50gate', gate());
    if (isCon && p === 'after') top('s50after', afterRule());
    if (isCon && p === 'wish') top('s50cm', cmQueue());
    if (isAdmin && p === 'bk' && !window.ADM80) top('s50gate', gate()); // S80：總部調度板把「派工前確認」放進左欄分頁（adm-dp.js）
    // S123：回覆佇列只放在「作品審查」分頁；切到選品與出題等分頁就拿掉，免得手機上新內容被推到畫面外
    const sub = view.querySelector('.subt [aria-current="page"]'), wlMain = !sub || sub.dataset.tab === 'wl';
    if (isAdmin && p === 'wl' && wlMain) top('s50cm', cmQueue());
    if (isAdmin && p === 'wl' && !wlMain) { const q = view.querySelector('[data-s50cm]'); if (q) q.remove(); }
  }
  let busy = false;
  new MutationObserver(() => { if (busy) return; busy = true; try { inject(); } finally { busy = false; } }).observe(view, { childList: true });
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-s50d]'); if (!t) return; e.stopPropagation();
    const [a, x, y] = t.dataset.s50d.split('|');
    if (a === 'ask') { st.ok = st.ok || {}; st.ok[x] = 1; save(); }
    if (a === 'cm') { st.cm = st.cm || {}; st.cm[x] = y; save(); }
    view.querySelectorAll('[data-s50gate],[data-s50cm]').forEach(n => n.remove()); inject();
  }, true);
  setTimeout(inject, 300);
})();
