// 揪居家｜全國修繕工坊接入（示範版）
// ① 工作包帶入修繕工坊預約 ② 師傅卡標示修繕工坊 ③ 雷達打卡上班 ④ 長輩給 4 碼打卡碼 ⑤ 師傅輸入才開工
// ⑥ LINE 通知家人（示意） ⑦ 完工報告主動顯示修繕工坊施工紀錄 ⑧ 家電檔案顯示保固到期、接月費
// 進門與完工時間只在背景記錄（給門市與總部看工時），不顯示給家人與師傅。資料存在瀏覽器（示範）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, esc, toast, hdr } = J;
  // 導覽規則（全 App 一致）：
  //  一般頁（預約修繕、師傅即時位置、到府紀錄、完工報告）：上方「‹ 返回｜標題｜大字」＋下方 App 主選單
  //  全螢幕任務頁（長輩打卡碼、LINE 通知示意）：只有上方列，不放主選單、不放揪問 AI，畫面只做一件事
  //  師傅：工單清單有下方工作選單；進到單一工單（打卡、施工）只留上方「‹ 返回｜標題」
  ['rwc', 'rwl'].forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  ['trk', 'trd'].forEach(v => { const i = J.NO_NAV ? J.NO_NAV.indexOf(v) : -1; if (i >= 0) J.NO_NAV.splice(i, 1); });
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE) ['rwb', 'rwc', 'rwl'].forEach(v => { if (!AI.HIDE.includes(v)) AI.HIDE.push(v); }); };
  aiHide(); window.addEventListener('DOMContentLoaded', aiHide); window.addEventListener('load', aiHide);
  const KEY = 'jjj_rw';
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const sv = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  const kOf = o => (o && o.code) || 'demo';
  const get = k => ld()[k] || {};
  const put = (k, patch) => { const d = ld(); d[k] = Object.assign({}, d[k] || {}, patch); sv(d); return d[k]; };
  const hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const md = t => { const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate(); };
  const ins = () => (S.hh && S.hh.install) || {};
  const techOf = o => { const a = (o && o.assignee) || '吳師傅'; return /師傅$/.test(a) ? a : a + '師傅'; };
  const jobItems = () => { const p = S.hh && S.hh.plan, sel = (p && p.sel) || {}; return sel.night ? ['床邊感應夜燈 ×1', '走道感應夜燈 ×1', '浴室門口門檻燈條 ×1'] : ['關懷設備安裝']; };
  const msg = (k, text, btn) => { const r = get(k), L = (r.msgs || []).concat([{ t: Date.now(), text, btn: btn || '' }]); put(k, { msgs: L }); };
  // 門市排定時段「12/4（五）09:00–11:00」轉成時間選擇的推薦值
  const labelSlot = l => { const m = String(l || '').match(/(\d{1,2})\/(\d{1,2})[^\d]*(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/); if (!m) return null; const n = new Date(), y = (+m[1] < n.getMonth() + 1 - 6) ? n.getFullYear() + 1 : n.getFullYear();
    return { d: y + '-' + String(m[1]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0'), t: m[3].padStart(5, '0') + '–' + m[4].padStart(5, '0') }; };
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
.rwB .bt{display:block;width:100%;border:0;background:none;font:inherit;border-top:1px solid #E5E5E5;margin-top:8px;padding-top:6px;text-align:center;color:#1D6EC8;cursor:pointer}
.rwLtop{display:flex;align-items:center;gap:8px;background:#242A36;color:#fff;padding:12px 14px}.rwLtop h1{flex:1;font-size:1.05em;margin:0;color:#fff;text-align:left}
.rwLtop .back{background:none;border:0;color:#fff;font:inherit;cursor:pointer}.rwLtop small{color:#C8CDD8;font-size:.78em}
.rwBt{display:flex;gap:8px;margin-top:10px}.rwBt .btn{flex:1;margin:0}
.rwSlot{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.rwSlot button{border:1px solid #D7D2CD;background:#fff;border-radius:18px;padding:6px 12px;font:inherit;cursor:pointer}
.rwSlot button[aria-pressed="true"]{background:#C42D5A;border-color:#C42D5A;color:#fff}
.rwPics{display:flex;gap:8px;margin-top:8px}.rwPics figure{flex:1;margin:0;position:relative}.rwPics img{width:100%;border-radius:8px;display:block}
.rwPics figcaption{position:absolute;left:6px;top:6px;font-size:.75em;color:#fff;background:#2C2C2A;border-radius:8px;padding:1px 6px}.rwPics figure+figure figcaption{background:#C42D5A}
.rwStar{display:flex;gap:4px}.rwStar button{border:0;background:none;font-size:1.6em;color:#D4CFD3;cursor:pointer;padding:0}.rwStar button.on{color:#EF9F27}
.rwTL{position:relative;margin-top:6px}.rwTL>div{display:flex;gap:10px;padding:6px 0}.rwTL i{width:10px;height:10px;border-radius:5px;background:#D4CFD3;flex:none;margin-top:6px}.rwTL .on i{background:#3B6D11}`; document.head.appendChild(s); }

  // ---------- ① 家庭：預約修繕（工作包帶入） ----------
  V.rwb = () => {
    const H = S.hh || {}, o = ins(), m = (H.assessment && H.assessment.measures) || {}, p = H.plan, r = get(kOf(o));
    const rows = [['走道寬', m.corridor_cm ? m.corridor_cm + ' cm' : '—'], ['浴室門檻', m.threshold_cm != null ? m.threshold_cm + ' cm' : '—']]
      .concat(jobItems().map(x => { const [n, q] = x.split(' ×'); return [n, q ? '×' + q : '']; }))
      .concat([['施工方式', '背膠、不鑽孔'], ['長輩同意', p && p.version ? 'v' + p.version + '｜已確認' : '已確認']]);
    const fx = labelSlot(o.label);
    const pickCard = J.s28reg ? (r.booked ? `<div class="card"><b>到府時段</b><div style="margin-top:6px">${esc(r.slotText || o.label || '門市排定的時段')}</div><div class="rs" style="margin-top:6px">師傅出發前可以在「服務進度」改期，免費。</div></div>`
      : J.s28reg({ key: 'rwb', title: '選到府時段', recLab: '門市排定', recSub: '與送裝合併到府', fixed: fx, warn: p => esc((S.ctx && S.ctx.elder) || '長輩') + '在家時段：上午都在；' + (p && p.t < '12' ? '這個時段 ✓ 長輩在家' : '這個時段 ⚠ 請確認有人在家'), note: '與送裝合併到府；AR 判斷不了的地方，才另派師傅場勘。' })) : '';
    return `${hdr('預約修繕')}<div class="scroll" style="padding-top:12px">
    <div class="card"><span class="rwTag ok">由揪居家帶入</span><span class="rwTag">門市店員已審核</span><b style="display:block;margin-top:6px">${esc((H.household && H.household.name) || '長輩家')}｜揪夜安</b><div class="muted" style="font-size:.88em">全國修繕工坊｜施工保固 1 年</div></div>
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">工作包（不必重新丈量）</div>${rows.map(([a, b]) => `<div class="row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>
    ${pickCard}
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">到府前準備</div>
      <div class="row"><span>停車</span><span>大樓地下室（示範）</span></div><div class="row"><span>電梯</span><span>有</span></div><div class="row"><span>長輩在家</span><span>上午都在</span></div></div>
    <div class="pad">${r.booked ? '<div class="card" style="text-align:center"><b>已交給全國修繕工坊</b></div>' : S.s4emb ? '' : '<button class="btn" data-a="rwBook">確認預約</button>'}
    <div class="rs" style="margin-top:8px">施工由全國修繕工坊排施工師傅；師傅出發、到府、完工都會用 LINE 通知你。</div></div></div>`;
  };

  // ---------- ④ 長輩／家人：打卡碼 ----------
  V.rwc = () => {
    const o = ins(), r = get(kOf(o)), n = techOf(o);
    if (!r.code || r.in) return `${hdr('師傅到了')}<div class="scroll"><div class="card" style="margin-top:12px">${r.in ? '<b>✓ 師傅已進門，確認是本人</b>' : '師傅還沒到，到樓下時這裡會出現打卡碼。'}</div></div>`;
    return `${hdr('師傅到了')}<div class="scroll rwWhite" style="padding-top:12px">
    <div class="card trkTech" style="display:flex;gap:12px;align-items:center"><img src="map/real/icons/av_go.png" alt="" style="width:52px;height:62px">
      <div style="flex:1"><b>全國電子 ${esc(n)}</b><div class="muted" style="font-size:.88em">已到樓下，正在等您開門</div><div class="muted" style="font-size:.85em">全國修繕工坊｜開門前對照照片</div><span class="rwTag ok" style="margin-top:4px">已通知家人</span></div></div>
    <div style="text-align:center;margin-top:18px"><b style="color:#C42D5A;font-size:1.15em">開門後，把這組號碼告訴師傅</b>
      <div class="rwCode" aria-label="打卡碼 ${r.code.split('').join(' ')}">${r.code.split('').map(c => `<span>${c}</span>`).join('')}</div>
      <div class="muted" style="font-size:.88em">5 分鐘內有效，只能用一次<br>家裡電話也會念兩次這組號碼</div></div>
    <div class="card" style="margin-top:14px"><b>師傅今天會做</b>${jobItems().map(x => `<div class="row"><span>${esc(x)}</span></div>`).join('')}</div>
    <div class="pad"><div class="rwBt"><button class="btn" data-a="trkCall">撥打師傅（轉接）</button><button class="btn ghost" data-a="trkCall">不是他？撥客服</button></div></div></div>`;
  };

  // ---------- ⑥ LINE 通知家人（示意） ----------
  V.rwl = () => {
    const r = get(kOf(ins())), L = r.msgs || [];
    const go = b => /位置/.test(b) ? 'trk' : /完工/.test(b) ? 'rwr' : '';
    return `<div class="rwLtop"><button class="back" data-a="back" aria-label="返回上一頁">‹</button><h1 style="display:flex;align-items:center;gap:8px">${JJJP.role('lineoa',32)}<span>揪居家｜五子登科<br><small>LINE 官方帳號 @071iyyoa</small></span></h1></div><div class="scroll"><div class="rwLine">
    ${L.length ? L.map(m => `<div class="rwB">${JJJP.role('lineoa',34)}<div class="bb">${esc(m.text)}${m.btn ? `<button class="bt" ${go(m.btn) ? `data-go="${go(m.btn)}"` : ''}>${esc(m.btn)}</button>` : ''}</div><span class="tm">${hm(m.t)}</span></div>`).join('') : '<div class="card">師傅出發、到府確認本人、施工完成時，會用 LINE 通知長輩指定的家人。</div>'}
    <div class="card" style="font-size:.85em">只通知長輩指定的家人；訊息不寫地址、不附長輩照片。</div></div></div>`;
  };

  // ---------- ⑦ 完工報告 ----------
  V.rwr = () => {
    const o = ins(), r = get(kOf(o)), done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setFullYear(until.getFullYear() + 1);
    const remind = new Date(until.getTime() - 14 * 864e5), st = r.star || 0;
    return `${hdr('完工報告')}<div class="scroll" style="padding-top:12px">
    <div class="card"><b>擺擺看模擬 vs 完工照片</b><div class="rwPics"><figure><img src="repair/before.jpg" alt="改善前：夜間走道很暗"><figcaption>改善前</figcaption></figure><figure><img src="repair/after.jpg" alt="改善後：夜燈與門檻燈條亮起"><figcaption>完工</figcaption></figure></div>
      <div class="rs" style="margin-top:6px">照片為示意（AI 生成）；正式版為師傅完工實拍。</div><div style="color:#3B6D11;margin-top:4px"><b>長輩實際走一次：一次通過</b></div></div>
    <div class="card" style="padding:4px 14px"><div style="margin:8px 0 2px"><span class="rwTag ok">修繕工坊施工紀錄</span><span class="rwTag am">原本要開口才看得到</span></div>
      <div class="row"><span>師傅</span><span>${esc(techOf(o))}｜T-0318</span></div><div class="row"><span>施工日期</span><span>${md(done)}</span></div>
      ${jobItems().map(x => `<div class="row"><span>${esc(x.split(' ×')[0])}</span><span>×${esc(x.split(' ×')[1] || '1')}</span></div>`).join('')}
      <div class="row"><span>更換配件</span><span style="text-align:right">${esc(o.diff ? '依現場回報：' + o.diff : '無')}</span></div></div>
    <div class="card" style="padding:4px 14px"><div class="sec" style="margin:8px 0 0">保固</div><div class="row"><span>施工保固</span><span>1 年｜到 ${until.getFullYear()}/${md(until)}</span></div><div class="row"><span>商品保固</span><span>已寫進家電檔案</span></div>
      <div class="rs" style="margin:4px 0 8px;color:#C42D5A">${md(remind)} 提醒：保固到期前，由揪居家月費接手</div></div>
    <div class="card"><b>給${esc(techOf(o))}評分</b><div class="rwStar" role="group" aria-label="評分">${[1, 2, 3, 4, 5].map(i => `<button data-a="rwStar" data-i="${i}" class="${i <= st ? 'on' : ''}" aria-label="${i} 顆星" aria-pressed="${i <= st}">★</button>`).join('')}</div></div>
    <div class="pad"><button class="btn" data-a="rwShare">分享給家人（LINE）</button></div></div>`;
  };

  // ---------- ③⑤ 師傅：打卡上班才看得到施工步驟 ----------
  const tc0 = V.tc;
  V.tc = () => {
    const o = S.order; if (!o || guideOn() || o.status === '待驗收' || o.status === '已完成') return tc0();
    const k = kOf(o), r = get(k); if (r.in) return tc0();
    const top = J.stf(r.radar ? '輸入打卡碼' : '打卡上班');
    if (!r.radar) return `${top}<div class="scroll rwWhite"><div class="card" style="margin-top:12px"><b>${esc(o.household)}</b><div class="muted" style="font-size:.9em">${esc(o.label || '')}</div><div style="color:#3B6D11;margin-top:4px">雷達：距離 18 公尺 ✓ 在範圍內（示範）</div></div>
      <div class="rwRadar"><i></i><i></i><button data-a="rwRadar">打卡上班</button></div>
      <div style="text-align:center"><b>到了，按一下</b><div class="muted" style="font-size:.9em">在長輩家 100 公尺內才按得下去</div></div></div>`;
    return `${top}<div class="scroll rwWhite"><div style="text-align:center;padding-top:20px"><b style="color:#3B6D11">✓ 已打卡上班</b>
      <div style="font-size:1.2em;margin-top:18px"><b>請長輩開門後<br>告訴你 4 碼打卡碼</b></div>
      <input class="rwIn" id="rwIn" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="輸入打卡碼">
      <div class="muted" style="font-size:.88em">${esc(o.household)}｜輸入後才看得到今天的施工步驟</div>
      <div id="rwErr" role="alert" style="color:var(--brand-ink,#993556);min-height:1.4em;margin-top:6px"></div>
      <div class="pad"><button class="btn" data-a="rwCode">確認</button><button class="btn ghost" data-a="rwFill" style="margin-top:8px">示範：帶入長輩手機上的號碼</button>
      <div class="rs" style="margin-top:8px">完工送出＋長輩按「我很好」＝打卡下班</div></div></div></div>`;
  };

  // ---------- 掛在既有畫面上的卡片 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    const sc = view.querySelector('.scroll'); if (!sc) return;
    if (v === 'trk' || v === 'trd') return;
    if (S.me && S.me.role !== 'family') return;
    const o = ins(); if (!o || !o.code) return; const k = kOf(o), r = get(k);
    const add = (html, after) => { const d = document.createElement('div'); d.innerHTML = html; const el = d.firstElementChild; (after || sc.firstElementChild) ? (after || sc.firstElementChild).after(el) : sc.prepend(el); return el; };
    if (v === 'ip' || v === 'm2') {
      if (r.code && !r.in) add(`<button class="card" data-go="rwc" style="display:block;width:calc(100% - 24px);text-align:left;border:2px solid #C42D5A"><b style="color:#C42D5A">師傅到了：打卡碼 ${esc(r.code)}</b><div class="muted" style="font-size:.88em">開門後把號碼告訴師傅｜點這裡看大字</div></button>`);
    }
    if (v === 'ip') {
      add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>全國修繕工坊</b><div class="muted" style="font-size:.88em">${r.booked ? '已交給修繕工坊｜工作包已帶入' : '工作包已帶入，不必重新丈量'}</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwb">${r.booked ? '查看' : '預約'}</button></div>`);
      if ((r.msgs || []).length) add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><b>LINE 通知家人</b><div class="muted" style="font-size:.88em">${esc(r.msgs[r.msgs.length - 1].text.slice(0, 22))}…</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwl">看訊息</button></div>`);
      if (o.status === '已完成') {
        const done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setFullYear(until.getFullYear() + 1);
        add(`<div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><span class="rwTag ok">修繕工坊施工紀錄</span><div style="margin-top:4px"><b>${esc(techOf(o))}｜${md(done)} 完工</b></div><div class="muted" style="font-size:.88em">施工保固 1 年｜到 ${until.getFullYear()}/${md(until)}</div></div><button class="btn ghost" style="margin:0;width:auto" data-go="rwr">完工報告</button></div>`);
      }
    }
    if (v === 'hf' && o.status === '已完成') {
      const done = o.completed_at ? new Date(o.completed_at) : new Date(), until = new Date(done.getTime()); until.setFullYear(until.getFullYear() + 1);
      const H = S.hh || {}, p = H.plan, m = (H.assessment && H.assessment.measures) || {};
      const tl = [[md(done), '修繕工坊施工｜' + techOf(o), jobItems().map(x => x.split(' ×')[0]).join('、'), 'rwr'],
        ['', '門市店員審核報價', p && p.version ? 'v' + p.version + '｜長輩已同意' : '長輩已同意', ''],
        ['', '擺擺看', '改善前後已存', ''],
        ['', 'AR 量測', (m.corridor_cm ? '走道 ' + m.corridor_cm + ' cm' : '') + (m.threshold_cm != null ? '、門檻 ' + m.threshold_cm + ' cm' : ''), '']];
      const first = document.createElement('div'); sc.prepend(first);
      const el = add(`<div class="card"><div class="muted" style="font-size:.88em">下一件事</div><b>施工保固 ${until.getFullYear()}/${md(until)} 到期</b><div class="muted" style="font-size:.88em">接手方案：揪夜安月費（含年度到府健檢）</div></div>`, first); first.remove();
      add(`<div class="card"><b>服務紀錄</b><div class="rwTL">${tl.map(([d, t, sub, g], i) => `<div class="${i === 0 ? 'on' : ''}"><i></i><div style="flex:1">${d ? `<div class="muted" style="font-size:.8em">${d}</div>` : ''}<b style="font-size:.95em">${esc(t)}</b><div class="muted" style="font-size:.85em">${esc(sub || '')}</div></div>${g ? `<button class="btn ghost" style="margin:0;width:auto;align-self:center" data-go="${g}">查看</button>` : ''}</div>`).join('')}</div></div>`, el);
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
    const b = e.target.closest('[data-a="rwBook"],[data-a="rwRadar"],[data-a="rwCode"],[data-a="rwFill"],[data-a="rwStar"],[data-a="rwShare"]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'rwStar') { put(kOf(ins()), { star: +b.dataset.i }); toast('謝謝評分，會給門市排班參考'); return J.render(); }
    if (a === 'rwShare') return toast('示範：正式版會把完工報告用 LINE 傳給長輩指定的家人');
    if (a === 'rwBook') { const k = kOf(ins()), txt = (J.s28val && J.s28val('rwb')) || ins().label || ''; put(k, { booked: Date.now(), slotText: txt }); msg(k, '已預約全國修繕工坊：' + txt + '；工作包已帶入，師傅出發時會再通知你'); toast('已交給全國修繕工坊'); return J.render(); }
    const o = S.order; if (!o) return; const k = kOf(o);
    if (a === 'rwRadar') {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      if (!(get(k).msgs || []).some(m => /出發/.test(m.text))) msg(k, techOf(o) + '出發了，約 20 分鐘到', '查看師傅位置');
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
    msg(k, '✓ 師傅已到，確認是本人：長輩開門後給了打卡碼，' + techOf(o) + '開始施工');
    toast('打卡完成，開始施工'); J.render();
  });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rwIn') { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); const er = document.getElementById('rwErr'); if (er) er.textContent = ''; } });
})();
