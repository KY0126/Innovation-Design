// 揪居家｜全國修繕工坊接入（示範版）
// ① 工作包帶入修繕工坊預約 ② 技師卡標示修繕工坊 ③ 雷達打卡上班 ④ 長輩給 4 碼打卡碼 ⑤ 技師輸入才開工
// ⑥ LINE 通知家人（示意） ⑦ 完工報告主動顯示修繕工坊施工紀錄 ⑧ 家電檔案顯示保固到期、接月費
// 進門與完工時間只在背景記錄（給門市與總部看工時），不顯示給家人與技師。資料存在瀏覽器（示範）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, hdr } = J;
  ['rwb', 'rwc', 'rwl'].forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  const KEY = 'jjj_rw';
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const sv = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  const kOf = o => (o && o.code) || 'demo';
  const get = k => ld()[k] || {};
  const put = (k, patch) => { const d = ld(); d[k] = Object.assign({}, d[k] || {}, patch); sv(d); return d[k]; };
  const hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const md = t => { const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate(); };
  const ins = () => (S.hh && S.hh.install) || {};
  const techOf = o => { const a = (o && o.assignee) || '吳技師'; return /技師$/.test(a) ? a : a + '技師'; };
  const jobItems = () => { const p = S.hh && S.hh.plan, sel = (p && p.sel) || {}; return sel.night ? ['床邊感應夜燈 ×1', '走道感應夜燈 ×1', '浴室門口門檻燈條 ×1'] : ['關懷設備安裝']; };
  const msg = (k, text, btn) => { const r = get(k), L = (r.msgs || []).concat([{ t: Date.now(), text, btn: btn || '' }]); put(k, { msgs: L }); };
  const guideOn = () => { const g = document.getElementById('jg'); return !!(g && !g.hidden); };

  if (!document.getElementById('rwCss')) { const s = document.createElement('style'); s.id = 'rwCss'; s.textContent = `
.rwTag{display:inline-block;font-size:.8em;padding:2px 8px;border-radius:10px;background:#FBEAF0;color:#993556;margin-right:4px}
.rwTag.ok{background:#EAF3DE;color:#3B6D11}.rwTag.am{background:#FAEEDA;color:#854F0B}
.rwWhite{background:#fff;min-height:100%}
.rwRadar{position:relative;width:240px;height:240px;margin:28px auto 10px}
.rwRadar i{position:absolute;inset:0;border-radius:50%;border:2px solid #F4C0D1}.rwRadar i+i{inset:36px}
.rwRadar button{position:absolute;inset:66px;margin:0;padding:0;width:auto;border-radius:50%;border:0;background:#C42D5A;color:#fff;font-size:1.15em;font-weight:500;cursor:pointer;display:flex;align-items:center;justify-content:center;white-space:nowrap}
.rwRadar button:disabled{background:#D4CFD3;cursor:not-allowed}
.rwCode{display:flex;justify-content:center;gap:10px;margin:14px 0}
.rwCode span{width:60px;height:78px;border:3px solid #C42D5A;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:2.4em;font-weight:500;color:#C42D5A;background:#fff}
.rwIn{display:block;margin:14px auto;width:220px;text-align:center;font-size:2.2em;letter-spacing:.45em;padding:8px 0 8px .45em;border:3px solid #C42D5A;border-radius:12px}
.rwLine{background:#8CABD9;min-height:100%;padding:12px}
.rwB{display:flex;gap:8px;margin-bottom:12px}.rwB .av{width:34px;height:34px;border-radius:50%;background:#C42D5A;color:#fff;display:flex;align-items:center;justify-content:center;flex:none}
.rwB .bb{background:#fff;border-radius:14px;padding:10px 12px;flex:1}.rwB .tm{font-size:.75em;color:#2C3A55;align-self:flex-end}
.rwB .bt{display:block;border-top:1px solid #E5E5E5;margin-top:8px;padding-top:6px;text-align:center;color:#1D6EC8}`; document.head.appendChild(s); }

  // ---------- ① 家庭：預約修繕（工作包帶入） ----------
  V.rwb = () => {
    const H = S.hh || {}, o = ins(), m = (H.assessment && H.assessment.measures) || {}, p = H.plan, r = get(kOf(o));
    const rows = [['走道寬', m.corridor_cm ? m.corridor_cm + ' cm' : '—'], ['浴室門檻', m.threshold_cm != null ? m.threshold_cm + ' cm' : '—']]
      .concat(jobItems().map(x => { const [n, q] = x.split(' ×'); return [n, q ? '×' + q : '']; }))
      .concat([['長輩同意', p && p.version ? 'v' + p.version + '｜已確認' : '已確認']]);
    return `${hdr('預約修繕｜全國修繕工坊')}<div class="scroll" style="padding-top:12px">
    <div class="card"><span class="rwTag ok">由揪居家帶入</span><span class="rwTag">門市人員已審核</span><b style="display:block;margin-top:6px">${esc((H.household && H.household.name) || '長輩家')}｜揪夜安</b></div>
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">工作包（不必重新丈量）</div>${rows.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    <div class="card"><b>到府時段</b><div class="muted" style="margin-top:4px">${o.slot ? esc(o.label) + '｜與送裝合併到府' : '門市排定後通知你'}</div><div class="rs" style="margin-top:6px">AR 判斷不了的地方，才另派技師場勘。</div></div>
    <div class="pad">${r.booked ? '<div class="card" style="text-align:center"><b>✓ 已交給全國修繕工坊</b></div>' : '<button class="btn" data-a="rwBook">確認交給全國修繕工坊</button>'}
    <div class="rs" style="margin-top:8px">施工由全國修繕工坊排協力工班；保固 3 個月後，由揪居家月費接手。</div></div></div>`;
  };

  // ---------- ④ 長輩／家人：打卡碼 ----------
  V.rwc = () => {
    const o = ins(), r = get(kOf(o)), n = techOf(o);
    if (!r.code || r.in) return `${hdr('技師到了')}<div class="scroll"><div class="card" style="margin-top:12px">${r.in ? '<b>✓ 技師已進門，確認是本人</b>' : '技師還沒到，到樓下時這裡會出現打卡碼。'}</div></div>`;
    return `${hdr('技師到了｜打卡碼')}<div class="scroll rwWhite" style="padding-top:12px">
    <div class="card trkTech" style="display:flex;gap:12px;align-items:center"><img src="map/real/icons/av_go.png" alt="" style="width:52px;height:62px">
      <div style="flex:1"><b>全國電子 ${esc(n)}</b><div class="muted" style="font-size:.88em">已到樓下，正在等您開門</div><div class="muted" style="font-size:.85em">全國修繕工坊｜開門前對照照片</div></div></div>
    <div style="text-align:center;margin-top:18px"><b style="color:#C42D5A;font-size:1.15em">開門後，把這組號碼告訴技師</b>
      <div class="rwCode" aria-label="打卡碼 ${r.code.split('').join(' ')}">${r.code.split('').map(c => `<span>${c}</span>`).join('')}</div>
      <div class="muted" style="font-size:.88em">5 分鐘內有效，只能用一次<br>家裡電話也會念兩次這組號碼</div></div>
    <div class="card" style="margin-top:14px"><b>技師今天會做</b>${jobItems().map(x => `<div class="row"><span>${esc(x)}</span></div>`).join('')}</div>
    <div class="pad"><button class="btn ghost" data-a="trkCall">不是他？撥客服</button></div></div>`;
  };

  // ---------- ⑥ LINE 通知家人（示意） ----------
  V.rwl = () => {
    const r = get(kOf(ins())), L = r.msgs || [];
    return `${hdr('LINE｜揪居家（示意）')}<div class="scroll"><div class="rwLine">
    ${L.length ? L.map(m => `<div class="rwB"><span class="av">揪</span><div class="bb">${esc(m.text)}${m.btn ? `<span class="bt">${esc(m.btn)}</span>` : ''}</div><span class="tm">${hm(m.t)}</span></div>`).join('') : '<div class="card">技師出發、到府確認本人、施工完成時，會用 LINE 通知長輩指定的家人。</div>'}
    <div class="card" style="font-size:.85em">只通知長輩指定的家人；訊息不寫地址、不附長輩照片。</div></div></div>`;
  };

  // ---------- ③⑤ 技師：打卡上班才看得到施工步驟 ----------
  const tc0 = V.tc;
  V.tc = () => {
    const o = S.order; if (!o || guideOn() || o.status === '待驗收' || o.status === '已完成') return tc0();
    const k = kOf(o), r = get(k); if (r.in) return tc0();
    const top = J.stf(esc(o.household) + '｜打卡');
    if (!r.radar) return `${top}<div class="scroll rwWhite"><div class="card" style="margin-top:12px"><b>${esc(o.household)}</b><div class="muted" style="font-size:.9em">${esc(o.label || '')}</div><div style="color:#3B6D11;margin-top:4px">雷達：距離 18 公尺 ✓ 在範圍內（示範）</div></div>
      <div class="rwRadar"><i></i><i></i><button data-a="rwRadar">打卡上班</button></div>
      <div style="text-align:center"><b>到了，按一下</b><div class="muted" style="font-size:.9em">在長輩家 100 公尺內才按得下去</div></div></div>`;
    return `${top}<div class="scroll rwWhite"><div style="text-align:center;padding-top:20px"><b style="color:#3B6D11">✓ 已打卡上班</b>
      <div style="font-size:1.2em;margin-top:18px"><b>請長輩開門後<br>告訴你 4 碼打卡碼</b></div>
      <input class="rwIn" id="rwIn" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="輸入打卡碼">
      <div class="muted" style="font-size:.88em">輸入後才看得到今天的施工步驟</div>
      <div id="rwErr" role="alert" style="color:var(--brand-ink,#993556);min-height:1.4em;margin-top:6px"></div>
      <div class="pad"><button class="btn" data-a="rwCode">確認</button><button class="btn ghost" data-a="rwFill" style="margin-top:8px">示範：帶入長輩手機上的號碼</button>
      <div class="rs" style="margin-top:8px">完工送出＋長輩按「我很好」＝打卡下班</div></div></div></div>`;
  };

  // ---------- 掛在既有畫面上的卡片 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    const sc = view.querySelector('.scroll'); if (!sc) return;
    if (v === 'trk') {
      view.querySelectorAll('.muted').forEach(e => { if (/協力工班：南區水電/.test(e.textContent) && !/修繕工坊/.test(e.textContent)) e.textContent = e.textContent.replace('協力工班：南區水電', '全國修繕工坊｜協力工班：南區水電'); });
      return;
    }
    if (S.me && S.me.role !== 'family') return;
    const o = ins(); if (!o || !o.code) return; const k = kOf(o), r = get(k);
    const add = (html, after) => { const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild; (after || sc.firstElementChild) ? (after || sc.firstElementChild).after(el) : sc.prepend(el); return el; };
    if (v === 'ip' || v === 'm2') {
      if (r.code && !r.in) add(`<button class="card" data-go="rwc" style="display:block;width:calc(100% - 24px);text-align:left;border:2px solid #C42D5A"><b style="color:#C42D5A">技師到了：打卡碼 ${esc(r.code)}</b><div class="muted" style="font-size:.88em">開門後把號碼告訴技師｜點這裡看大字</div></button>`);
    }
    if (v === 'ip') {
      add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>全國修繕工坊</b><div class="muted" style="font-size:.88em">${r.booked ? '已交給修繕工坊｜工作包已帶入' : '工作包已帶入，不必重新丈量'}</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwb">${r.booked ? '查看' : '預約'}</button></div>`);
      if ((r.msgs || []).length) add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>LINE 通知家人</b><div class="muted" style="font-size:.88em">${esc(r.msgs[r.msgs.length - 1].text.slice(0, 22))}…</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwl">看訊息</button></div>`);
      if (o.status === '已完成') {
        const done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setMonth(until.getMonth() + 3);
        const parts = (o.diff ? '依現場回報：' + o.diff : '無');
        add(`<div class="card"><span class="rwTag ok">修繕工坊施工紀錄</span><span class="rwTag am">原本要開口才看得到</span>
          <div class="row" style="margin-top:6px"><span>技師</span><span>${esc(techOf(o))}</span></div><div class="row"><span>施工日期</span><span>${md(done)}</span></div>
          ${jobItems().map(x => `<div class="row"><span>${esc(x.split(' ×')[0])}</span><span>×${esc(x.split(' ×')[1] || '1')}</span></div>`).join('')}
          <div class="row"><span>更換配件</span><span style="text-align:right">${esc(parts)}</span></div>
          <div class="row"><span>施工保固</span><span>3 個月｜到 ${until.getFullYear()}/${md(until)}</span></div>
          <div class="rs" style="margin-top:4px">保固到期前會提醒你，之後由揪居家月費接手。</div></div>`, sc.lastElementChild.previousElementSibling || null);
      }
    }
    if (v === 'hf' && o.status === '已完成') {
      const done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setMonth(until.getMonth() + 3);
      add(`<div class="card"><div class="muted" style="font-size:.88em">下一件事</div><b>施工保固 ${until.getFullYear()}/${md(until)} 到期</b><div class="muted" style="font-size:.88em">修繕工坊施工｜${esc(techOf(o))}｜接手：揪夜安月費（含年度到府健檢）</div></div>`);
    }
  });

  // ---------- 完工＝打卡下班（背景記錄） ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v) => {
    const o = (S.me && S.me.role === 'family') ? ins() : S.order; if (!o || !o.code) return;
    const k = kOf(o), r = get(k);
    if (r.in && !r.out && (o.status === '待驗收' || o.status === '已完成')) {
      put(k, { out: Date.now() }); msg(k, '施工完成：' + jobItems().join('、') + '已裝好；請長輩按「我很好」確認', '看完工報告與施工紀錄');
    }
  });

  // ---------- 按鈕 ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a="rwBook"],[data-a="rwRadar"],[data-a="rwCode"],[data-a="rwFill"]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'rwBook') { const k = kOf(ins()); put(k, { booked: Date.now() }); msg(k, '已預約全國修繕工坊：工作包已帶入，技師出發時會再通知你'); toast('已交給全國修繕工坊'); return J.render(); }
    const o = S.order; if (!o) return; const k = kOf(o);
    if (a === 'rwRadar') {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      put(k, { radar: Date.now(), code, codeAt: Date.now() });
      msg(k, techOf(o) + '已到樓下，打卡碼已傳給長輩（家裡電話也會念）');
      toast('已打卡上班；打卡碼已傳給長輩'); return J.render();
    }
    const r = get(k), inp = document.getElementById('rwIn'), err = document.getElementById('rwErr');
    if (a === 'rwFill') { if (inp) { inp.value = r.code || ''; inp.focus(); } return; }
    const val = (inp && inp.value || '').trim();
    if (!/^\d{4}$/.test(val)) { if (err) err.textContent = '請輸入 4 位數字'; return; }
    if (r.codeAt && Date.now() - r.codeAt > 5 * 60000) { put(k, { code: String(Math.floor(1000 + Math.random() * 9000)), codeAt: Date.now() }); if (err) err.textContent = '號碼已過期，已重新傳一組給長輩'; return; }
    if (val !== r.code) {
      const bad = (r.bad || 0) + 1; put(k, { bad });
      if (bad >= 3) msg(k, '有人連續 3 次輸入錯誤的打卡碼，請確認長輩家狀況');
      if (err) err.textContent = bad >= 3 ? '錯誤 3 次，已通知家人與門市' : '號碼不對，請再跟長輩確認一次'; return;
    }
    put(k, { in: Date.now(), bad: 0 });
    msg(k, '✓ 技師已到，確認是本人：長輩開門後給了打卡碼，' + techOf(o) + '開始施工');
    toast('打卡完成，開始施工'); J.render();
  });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rwIn') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); const er = document.getElementById('rwErr'); if (er) er.textContent = ''; } });
})();
