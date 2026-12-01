// 揪居家｜S27-1 存入長輩家（12/01 照這樣改）：第一次按「存入長輩家」時，跳出下方卡片問長輩稱呼與地址。
// 0-3、0-4 不另做頁；地址只給綁定門市與到府技師看，可在「家人與設定」修改。資料存在瀏覽器與示範後端。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, esc, toast } = J;
  const KEY = 'jjj_elder_saved';
  const CITY = { 高雄市: ['三民區', '苓雅區', '新興區', '前金區', '鼓山區', '左營區', '楠梓區', '鳳山區', '前鎮區', '小港區'], 台南市: ['東區', '北區', '中西區', '安平區'], 台中市: ['西屯區', '北屯區', '南屯區', '西區'], 台北市: ['大安區', '信義區', '中山區', '士林區'], 新北市: ['板橋區', '新莊區', '中和區', '三重區'] };
  const asked = () => { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } };
  let pass = false;
  if (!document.getElementById('elCss')) { const s = document.createElement('style'); s.id = 'elCss'; s.textContent = `
.elSh label{display:block;font-size:.86em;color:var(--muted);margin:10px 0 4px}.elSh .fld{width:100%}.elSh .r2{display:flex;gap:8px}.elSh .r2 select{flex:1}
.elSh select{border:1px solid var(--line);border-radius:10px;padding:9px 10px;font:inherit;background:#fff;color:var(--ink)}
.elSh .err{color:var(--brand);font-size:.84em;min-height:1.2em;margin-top:4px}.elSh .sk{display:block;width:100%;border:0;background:none;color:var(--muted);font:inherit;font-size:.9em;margin-top:8px;cursor:pointer}`; document.head.appendChild(s); }
  // 畫面重畫（例如背景更新）時，卡片和已填的字要保留
  function sheet() {
    const h = (S.hh && S.hh.household) || {}, v = S.elSheet || (S.elSheet = { name: h.elder_name || '', city: Object.keys(CITY)[0], dist: '', addr: '' }), c = v.city;
    const el = document.createElement('div');
    el.innerHTML = `<div class="rbBg" id="elBg"><div class="rbSheet elSh" role="dialog" aria-modal="true" aria-label="存入長輩家"><div class="grab"></div>
      <b style="font-size:1.1em">存入「長輩家」</b><div class="muted" style="font-size:.86em;margin-top:2px">第一次存，先告訴我們這是誰的家。之後預約門市、技師到府都用這裡的資料。</div>
      <label for="elName">長輩怎麼稱呼</label><input class="fld" id="elName" placeholder="例：林媽媽" value="${esc(v.name)}" autocomplete="off">
      <label>長輩家地址</label><div class="r2"><select id="elCity" aria-label="縣市">${Object.keys(CITY).map(k => `<option${k === c ? ' selected' : ''}>${k}</option>`).join('')}</select><select id="elDist" aria-label="行政區">${CITY[c].map(k => `<option${k === v.dist ? ' selected' : ''}>${k}</option>`).join('')}</select></div>
      <input class="fld" id="elAddr" style="margin-top:8px" placeholder="路名、門牌、樓層" autocomplete="street-address" value="${esc(v.addr)}">
      <div class="muted" style="font-size:.8em;margin-top:6px">地址只給綁定門市與到府技師看；可在「家人與設定」修改。</div><div class="err" id="elErr" role="alert"></div>
      <button class="btn" data-el="ok">存入長輩家</button><button class="sk" data-el="skip">地址稍後再填</button></div></div>`;
    document.getElementById('view').appendChild(el.firstElementChild);
  }
  const close = () => { S.elSheet = null; const b = document.getElementById('elBg'); if (b) b.remove(); };
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(() => { if (S.elSheet && !document.getElementById('elBg') && document.querySelector('#view [data-a="save"]')) sheet(); });
  document.addEventListener('input', e => { const v = S.elSheet; if (!v) return; if (e.target.id === 'elName') v.name = e.target.value; if (e.target.id === 'elAddr') v.addr = e.target.value; });
  function doSave() { pass = true; const b = document.querySelector('#view [data-a="save"]'); if (b) b.click(); pass = false; }
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-a="save"]');
    if (s && !pass && !asked()) { e.stopImmediatePropagation(); e.preventDefault(); S.elSheet = null; sheet(); return; }
    const x = e.target.closest('[data-el]'); if (!x) { if (e.target.id === 'elBg') close(); return; }
    const name = (document.getElementById('elName') || {}).value || '';
    if (!name.trim()) { const er = document.getElementById('elErr'); if (er) er.textContent = '請填長輩怎麼稱呼'; return; }
    const addr = x.dataset.el === 'ok' ? [document.getElementById('elCity').value, document.getElementById('elDist').value, (document.getElementById('elAddr').value || '').trim()].join('') : '';
    if (x.dataset.el === 'ok' && !(document.getElementById('elAddr').value || '').trim()) { const er = document.getElementById('elErr'); if (er) er.textContent = '請填路名、門牌，或按「地址稍後再填」'; return; }
    const body = { elder_name: name.trim() }; if (addr) body.address = addr;
    try { localStorage.setItem(KEY, '1'); } catch (er) { }
    if (S.hh && S.hh.household) Object.assign(S.hh.household, body);
    S.ctx = Object.assign({}, S.ctx || {}, { elder: name.trim() });
    close(); J.api('/home/profile', { method: 'PUT', body }).catch(() => { });
    doSave(); if (!addr) toast('地址可以之後在「家人與設定」補上');
  }, true);
  document.addEventListener('change', e => { const v = S.elSheet; if (e.target.id === 'elCity') { if (v) { v.city = e.target.value; v.dist = ''; } const d = document.getElementById('elDist'); if (d) d.innerHTML = CITY[e.target.value].map(k => `<option>${k}</option>`).join(''); } if (e.target.id === 'elDist' && v) v.dist = e.target.value; });
})();
