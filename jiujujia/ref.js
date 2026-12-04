// 揪居家｜會員中心「我的推薦碼」「保固補貼紀錄」（stage2-referral，2026/12/04）
// 原本兩項都是 data-orig（按下只 toast「維持全國電子 App 原功能」）；資料與規則在 store5.js。
// 版型：推薦碼用註冊綁定禮同一款票券（.tkw／.tk），其他沿用 card、sec、glist、row、tag，不新增元件。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render } = J;
  const css = document.createElement('style');
  css.textContent = `.rfw{margin:12px 12px 0}.rfw .tkw{margin-top:0}.rfw .tn{letter-spacing:3px}
.rfbt{display:flex;gap:8px;padding:0 14px 12px}.rfbt button{flex:1;border-radius:22px;padding:9px 8px;font-weight:700;font-size:.86em;border:1.5px solid var(--brand);color:var(--brand);background:#fff}.rfbt button.ln{background:#06C755;border-color:#06C755;color:#fff}
.rfst{display:flex;gap:10px;align-items:flex-start;padding:7px 0}.rfst i{flex:none;width:22px;height:22px;border-radius:50%;background:var(--brand);color:#fff;font-style:normal;font-size:.78em;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:1px}
.rfpg{display:flex;gap:6px;font-size:.78em;color:#B5AEA9;margin-top:3px}.rfpg b{color:var(--brand)}
.rfin{display:flex;gap:8px;margin-top:8px}.rfin .fld{margin-top:0;text-transform:uppercase;letter-spacing:1px}.rfin .btn{width:auto;flex:none;padding:0 18px}
.sbpg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:10px}.sbpg span{font-size:.74em;text-align:center;color:#B5AEA9;border-top:4px solid #EEE9E5;padding-top:5px;line-height:1.3}.sbpg span.on{color:var(--ok);border-color:var(--ok);font-weight:700}.sbpg span.no{color:var(--brand);border-color:var(--brand);font-weight:700}`;
  document.head.appendChild(css);
  const $ = n => '$' + Number(n || 0).toLocaleString();
  const ST = ['已輸入推薦碼', '已預約', '已評估', '已發券'];
  const pgs = s => { const i = ST.indexOf(s); return `<div class="rfpg">${ST.slice(1).map((t, k) => k + 1 <= i ? `<b>${t}</b>` : `<span>${t}</span>`).join('<span>・</span>')}</div>`; };

  // ---------- 我的推薦碼 ----------
  V.ref = () => {
    const D = S.ref; if (!D) return `${J.hdr('我的推薦碼')}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    const R = D.rules, rec = D.records, C = D.coupons;
    const enter = D.entered
      ? `<div class="card"><b>已輸入${esc(D.entered.by)}的推薦碼 ${esc(D.entered.code)}</b><div class="muted" style="font-size:.86em;margin-top:4px">${D.entered.stage === '已發券' ? '折價券已放進下方「我的折價券」' : '完成第一次居家評估後，你會得到一張 ' + $(R.amount) + ' 折價券'}</div>${pgs(D.entered.stage)}</div>`
      : D.canEnter
        ? `<div class="card"><b>好友給你推薦碼？</b><div class="muted" style="font-size:.86em;margin-top:2px">家人或校園大使的推薦碼都可以，第一次居家評估前輸入</div>
          <div class="rfin"><input class="fld" id="rfCode" maxlength="10" placeholder="例如 JJ1234" autocomplete="off" aria-label="推薦碼"><button class="btn" data-ref="enter">送出</button></div></div>`
        : `<div class="card muted" style="font-size:.88em">${esc(D.why || '已無法輸入推薦碼')}</div>`;
    return `${J.hdr('我的推薦碼')}<div class="scroll">
      <div class="rfw"><div class="tkw"><div class="tk"><div class="tt"><span class="pill">推薦好友</span><span class="wh">揪夜安加裝包適用</span></div>
        <div class="tm"><div><div class="tn" data-refcode>${esc(D.code)}</div><div class="ts">好友完成居家評估，你和好友各得 ${$(R.amount)}</div></div><div class="tb${D.got ? ' got' : ''}">已得<br>${D.got} 張</div></div>
        <div class="rfbt"><button data-ref="copy">複製推薦碼</button><button class="ln" data-ref="line">用 LINE 傳給好友</button></div>
        <div class="td"></div><div class="tf">每人最多 ${R.cap} 位好友得券｜折價券折抵揪夜安加裝包，門市報價時使用</div></div></div></div>
      <div class="sec">怎麼拿到</div><div class="card" style="padding:8px 14px">
        <div class="rfst"><i>1</i><span>把推薦碼傳給想顧好爸媽家的朋友</span></div>
        <div class="rfst"><i>2</i><span>朋友在會員中心「我的推薦碼」輸入，再預約居家評估</span></div>
        <div class="rfst"><i>3</i><span>朋友完成第一次居家評估，你們各得一張 ${$(R.amount)} ${esc('揪夜安加裝包折價券')}</span></div></div>
      <div class="sec">推薦紀錄｜${rec.length} 位</div><div class="glist">${rec.length ? rec.map(r => `<div class="gi" style="cursor:default"><span><b>${esc(r.name)}</b><span class="muted" style="display:block;font-size:.85em">${esc(r.at)} 輸入${r.capped ? '｜已達上限，這位只發給好友' : ''}</span>${pgs(r.stage)}</span><span class="tag ${r.stage === '已發券' ? 'ok' : ''}">${esc(r.stage)}</span></div>`).join('') : '<div class="gi muted" style="cursor:default">還沒有好友輸入你的推薦碼</div>'}</div>
      <div class="sec">我的折價券｜${C.length} 張</div><div class="glist">${C.length ? C.map(c => `<div class="gi" style="cursor:default"><span><b>${esc(c.title)} ${$(c.amount)}</b><span class="muted" style="display:block;font-size:.85em">${esc(c.source || '')}｜${esc(String(c.at).slice(0, 10).replace(/-/g, '/'))}</span></span><span class="tag ok">${esc(c.status)}</span></div>`).join('') : '<div class="gi muted" style="cursor:default">還沒有折價券</div>'}</div>
      <div class="sec">我有推薦碼</div>${enter}
      <p class="muted pad" style="font-size:.8em">同一個家庭的家人不能互相推薦；推薦碼只能輸入一次。</p></div>`;
  };
  J.LOAD.ref = async () => { S.ref = await api('/ref/me'); };

  // ---------- 保固補貼紀錄 ----------
  const SUBST = ['家人申請', '門市轉介 1966', '照管專員評估', '核定結果'];
  function subStep(d) {
    if (d.ok === '已核准' || d.ok === '不符資格') return 4;
    if (d.ref) return 3; if (d.req || (d.has && d.has !== '未確認')) return 1; return 0;
  }
  V.wsub = () => {
    const W = S.wsub; if (!W) return `${J.hdr('保固補貼紀錄')}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    const w = W.w, d = W.sub || {}, n = subStep(d), on = w.care.length > 0;
    const pk = (window.JJJPK && window.JJJPK.warranty) || '設備保固 5 年、施工保固 1 年';
    const dev = w.parents.concat(w.mine).slice(0, 4);
    const row = x => `<div class="gi" style="cursor:default"><span><b>${esc(x.name)}</b><span class="muted" style="display:block;font-size:.85em">${x.home === 'mine' ? '我家' : '長輩家'}｜保固：${esc(x.warranty || '—')}</span></span>${x.repairing ? '<span class="tag">報修中</span>' : x.expired ? '<span class="tag" style="background:var(--bg);color:var(--muted)">已過保</span>' : '<span class="tag ok">保固中</span>'}</div>`;
    const res = d.ok === '已核准' ? '已核准，依核定項目到特約單位施作，只付差額' : d.ok === '不符資格' ? '這次不符資格；門市店員會說明其他做法' : n === 3 ? '已轉介 1966，等照管專員到府評估' : n === 1 ? '門市店員已收到，會先打電話跟你確認' : '';
    return `${J.hdr('保固補貼紀錄')}<div class="scroll">
      <div class="sec">保固</div>
      <div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>揪夜安設備與施工</b>${on ? '<span class="tag ok">保固中</span>' : '<span class="tag" style="background:var(--bg);color:var(--muted)">安裝後開始</span>'}</div>
        <div class="muted" style="font-size:.86em;margin-top:4px">${esc(pk)}｜由綁定門市負責${on ? '，有問題從「報修與預約到府」找門市店員' : ''}</div></div>
      <div class="glist">${dev.length ? dev.map(row).join('') : '<div class="gi muted" style="cursor:default">家電檔案還沒有資料</div>'}<button class="gi" data-go="wty"><span><b>看全部保固與線上報修</b><span class="muted" style="display:block;font-size:.85em">我家與長輩家共 ${w.mine.length + w.parents.length} 項</span></span><span class="chev">›</span></button></div>
      <div class="sec">補貼</div>
      <div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>長照居家無障礙改善補助</b>${n === 4 ? `<span class="tag ${d.ok === '已核准' ? 'ok' : ''}">${esc(d.ok)}</span>` : n ? '<span class="tag">申請中</span>' : ''}</div>
        <div class="muted" style="font-size:.86em;margin-top:4px">扶手、斜坡、止滑等改善；長輩符合長照需要等級（2～8 級）可申請，由 1966 長照專線受理</div>
        ${n ? `<div class="sbpg">${SUBST.map((t, i) => `<span class="${i < n ? (i === 3 && d.ok === '不符資格' ? 'no' : 'on') : ''}">${t}</span>`).join('')}</div><div style="font-size:.88em;margin-top:8px">${esc(res)}</div>` : '<button class="btn" data-sub="req" style="margin-top:10px">請門市協助轉介 1966</button>'}
        <div class="muted" style="font-size:.8em;margin-top:8px">門市店員協助轉介，不代辦、不保證核准；進度由門市店員更新。</div></div>
      <div class="card sbdim"><b>員工家庭福利補助</b><div class="muted" style="font-size:.86em;margin-top:4px">公司福委會補助員工爸媽家的揪夜安｜擴展期開放</div></div></div>`;
  };
  J.LOAD.wsub = async () => { const [w, s] = await Promise.all([api('/home/warranty'), api('/home/subsidy')]); S.wsub = { w, sub: s.data || {} }; };

  document.getElementById('view').addEventListener('click', async e => {
    const t = e.target.closest('[data-ref],[data-sub]'); if (!t || t.disabled) return; e.stopPropagation();
    if (t.dataset.ref === 'copy') { const c = S.ref && S.ref.code; try { await navigator.clipboard.writeText(c); } catch (er) { } toast('已複製推薦碼 ' + c); return; }
    if (t.dataset.ref === 'line') { toast('示範：用 LINE 傳送推薦碼'); return; }
    if (t.dataset.ref === 'enter') {
      const v = ((document.getElementById('rfCode') || {}).value || '').trim(); if (!v) { toast('請輸入推薦碼'); return; }
      t.disabled = true;
      try { const d = await api('/ref/enter', { method: 'POST', body: { code: v } }); await J.LOAD.ref(); render(); toast('已輸入' + d.by + '的推薦碼，完成居家評估後送你 $' + d.amount + ' 折價券'); }
      catch (er) { t.disabled = false; toast(er.message); }
      return;
    }
    if (t.dataset.sub === 'req') {
      t.disabled = true;
      try { await api('/home/subsidy', { method: 'POST' }); await J.LOAD.wsub(); render(); toast('已送給綁定門市，門市店員會打電話跟你確認'); }
      catch (er) { t.disabled = false; toast(er.message); }
    }
  }, true);

  // ---------- 校園大使：推薦碼接上（原本寫「家人完成居家評估時輸入」，家人端沒有輸入欄位） ----------
  const u0 = V.u0;
  if (u0) {
    V.u0 = () => {
      const h = u0(), A = S.ambRef;
      return h.replace(/(<div class="muted" style="font-size:\.88em">)家人完成居家評估時輸入[^<]*/, `$1家人在 App 會員中心「我的推薦碼」輸入，完成居家評估後家人得 ${$((S.ref && S.ref.rules && S.ref.rules.amount) || (window.JJJREF ? window.JJJREF.rules().amount : 300))} 折價券｜已有 ${A ? A.records.length : 0} 位輸入、${A ? A.done : 0} 位完成評估`);
    };
    const L0 = J.LOAD.u0;
    J.LOAD.u0 = async () => { await L0(); try { S.ambRef = await api('/ref/amb'); } catch (e) { S.ambRef = null; } };
  }
})();
