// 揪居家｜S111 家的尺寸：畫面共用（2026/12/18 使用者「照這樣改」；示意 S111：https://claude.ai/artifact/QVVGbfjij9ZEDjHD5VA5RU）
// 讀寫 /api/home/dims/:hid（store14.js），畫數字旁的來源標籤（S111-1）、沒量的項目用公版推估（S111-2）。
// 長度一律存公分；「床邊到浴室門口」畫面仍顯示公尺（bed_bath_cm ÷ 100）。
(function () {
  const J = window.JJJ || {}; // 門市店員端沒有 App 的 window.JJJ：不要建一個空的（其他模組靠它判斷是不是 App），改掛 window.JJJDIMS
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CACHE = {}, PEND = {};
  // 公版推估（示意值，量了就換掉）：依「認識你的家」選的公版；沒選用 A（長輩家）
  const EST = {
    A: { corridor_cm: 92, threshold_cm: 2, bed_bath_cm: 450 }, B: { corridor_cm: 90, threshold_cm: 2, bed_bath_cm: 500 },
    C: { corridor_cm: 100, threshold_cm: 1, bed_bath_cm: 200 }, D: { corridor_cm: 95, threshold_cm: 1, bed_bath_cm: 300 },
    E: { corridor_cm: 85, threshold_cm: 1, bed_bath_cm: 200 }, F: { corridor_cm: 100, threshold_cm: 3, bed_bath_cm: 700 },
    G: { corridor_cm: 90, threshold_cm: 2, bed_bath_cm: 400 }
  };
  // 評估量測的三項＋插座（舊的 assessments.measures 仍用 bed_bath_m 公尺，這裡換算）
  const ROWS = [['corridor_cm', '床邊到浴室走道寬', 'cm'], ['threshold_cm', '浴室門檻高度', 'cm'], ['bed_bath_cm', '床邊到浴室門口', '公尺'], ['outlets', '沿路可用插座', '個']];
  const SRC = {
    staff: ['店員丈量', '#1F4E8C', '#E5EEF8'], ar: ['AR 量', '#1F6B3A', '#E6F2EA'], xr: ['AR 量', '#1F6B3A', '#E6F2EA'],
    photo: ['拍照量', '#6B4A00', '#FBF0D9'], manual: ['手動輸入', '#6B4A00', '#FBF0D9'], tpl: ['公版推估', '#5E5757', '#EFEDEC']
  };
  const md = at => { const m = String(at || '').match(/^\d{4}-(\d{2})-(\d{2})/); return m ? `${+m[1]}/${+m[2]}` : ''; };
  const hidNow = () => { const S = window.JJJAPP && window.JJJAPP.S; return S && S.hh && S.hh.household ? S.hh.household.id : null; };
  const tplNow = () => { const S = window.JJJAPP && window.JJJAPP.S; const t = (S && S.tpl) || (() => { try { return localStorage.getItem('jjj_tpl'); } catch (e) { return null; } })(); return EST[t] ? t : 'A'; };
  const api = (p, o) => (J.api ? J.api(p, o) : fetch('/api' + p, { method: (o && o.method) || 'GET', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: o && o.body ? JSON.stringify(o.body) : undefined }).then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || '存不進去'); return d; }));
  function load(hid, cb) {
    if (!hid) return null; if (CACHE[hid]) return CACHE[hid];
    if (!PEND[hid]) PEND[hid] = api('/home/dims/' + hid).then(r => { CACHE[hid] = r.dims || []; if (cb) cb(); }).catch(() => { CACHE[hid] = []; });
    return null;
  }
  async function save(hid, items) {
    if (!hid || !items.length) return null;
    const r = await api('/home/dims/' + hid, { method: 'POST', body: { items } }); CACHE[hid] = r.dims || CACHE[hid]; return r;
  }
  // 評估用的量測（沒有房間、沒有商品）存一次；src 沿用 ar.js 的 xr／photo／manual
  function saveMeas(hid, meas, srcMap) {
    const m = meas || {}, sm = srcMap || {}, items = [];
    const put = (key, v, s) => { const n = Number(v); if (v === '' || v == null || !isFinite(n)) return; items.push({ key, value: n, src: s === 'xr' ? 'ar' : s === 'photo' ? 'photo' : 'manual' }); };
    put('corridor_cm', m.corridor_cm, sm.corridor_cm); put('threshold_cm', m.threshold_cm, sm.threshold_cm);
    if (m.bed_bath_m != null && m.bed_bath_m !== '') put('bed_bath_cm', Number(m.bed_bath_m) * 100, sm.bed_bath_m);
    put('outlets', m.outlets, sm.outlets);
    return save(hid, items).catch(() => null);
  }
  const find = (hid, key, room, sku) => (CACHE[hid] || []).find(d => d.key === key && (d.room || null) === (room || null) && (d.sku || null) === (sku || null));
  // 小標籤：怎麼量的｜誰｜哪天
  function tag(src, who, at) {
    const s = SRC[src]; if (!s) return '';
    const t = src === 'tpl' ? '公版推估｜還沒量' : [s[0], who, md(at)].filter(Boolean).join('｜');
    return `<span class="dimtag" style="display:inline-block;font-size:12px;line-height:1.5;color:${s[1]};background:${s[2]};border-radius:8px;padding:0 7px;white-space:nowrap">${esc(t)}</span>`;
  }
  // S111-1／S111-2：量測結果的每一列。m＝這次評估的量測（S.meas 或 assessments.measures），srcMap＝S.measSrc
  function rows(m, srcMap, opt) {
    const hid = (opt && opt.hid) || hidNow(); load(hid, opt && opt.rerender);
    const mm = m || {}, sm = srcMap || {}, est = EST[tplNow()], out = [];
    for (const [k, l, u] of ROWS) {
      const d = hid && find(hid, k), legacy = k === 'bed_bath_cm' ? mm.bed_bath_m : mm[k], lk = k === 'bed_bath_cm' ? 'bed_bath_m' : k;
      let v = null, src = null, who = '', at = '';
      if (d) { v = d.value; src = d.src; who = d.by_role; at = d.at; }
      else if (legacy != null && legacy !== '') { v = k === 'bed_bath_cm' ? Number(legacy) * 100 : legacy; src = sm[lk] || (opt && opt.defSrc) || null; }
      else if (est[k] != null) { v = est[k]; src = 'tpl'; }
      if (v == null) continue;
      const shown = '約 ' + (k === 'bed_bath_cm' ? Math.round(Number(v) / 10) / 10 : v);
      out.push({ k, l, u, v, shown, src, est: src === 'tpl', tag: src ? tag(src, who, at) : '' });
    }
    return out;
  }
  // 量測結果清單（app.html measRows、diag5 量測分頁共用）
  function listHTML(m, srcMap, opt) {
    const R = rows(m, srcMap, opt), miss = R.filter(r => r.est).length;
    const html = R.map(r => `<div class="row dimrow" data-dimk="${r.k}" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>${esc(r.l)}</span><span style="display:flex;flex-direction:column;align-items:flex-end;gap:2px"><b${r.est ? ' style="color:#6B6262"' : ''}>${esc(r.shown)} ${esc(r.u)}</b>${r.tag}</span></div>`).join('');
    const note = miss ? `<div class="dimnote" style="background:#F6F3F1;border-radius:12px;padding:8px 12px;margin-top:8px;font-size:.9em;line-height:1.6;color:#4A4242">灰字是照公版先估的，燈號和夜燈數量先照這個算；量了更準。</div>` : '';
    return { html, note, miss };
  }
  // 床邊到浴室（公尺）：先看 home_dims 的 bed_bath_cm，沒有才用舊的 assessments.measures.bed_bath_m（S111，12/18 使用者「好」）
  function bedBathM(m, hid) {
    const h = hid || hidNow(); if (h) load(h); const d = h && find(h, 'bed_bath_cm');
    if (d && +d.value > 0) return Math.round(d.value) / 100;
    const v = m && +m.bed_bath_m; return v > 0 ? v : null;
  }
  window.JJJDIMS = J.DIMS = { bedBathM, EST, ROWS, load, save, saveMeas, find, tag, rows, listHTML, tplNow, hidNow, cache: CACHE, clear: hid => { delete CACHE[hid]; delete PEND[hid]; } };
})();
