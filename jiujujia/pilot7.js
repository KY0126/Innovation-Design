// 揪居家｜S10、S11 畫面（12/05 使用者「照這樣改」）
// 1 小安（家人成員＋校園大使）登入後先到「家人成員主頁」m0，可切換到校園大使；大使帳號頁可切回。
// 2 登記優先通知：還沒開放的服務頁按「登記優先通知」；會員中心「我登記的通知」mynt 可取消。
// 載入順序：ext.js、ref.js 之後；實用版不載入。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render } = J;
  const NAME = { x24: '全家場域方案', x25: '廚房用火用電診斷', x26: '揪全家', x27: '換新建議', x28: '以租代買', x29: '異業加購', x30: '長輩關懷 2.0', x31: '進階影像版', x32: '節氣食譜與共煮', x33: '新家與老宅翻修', x34: '育兒與寵物模式' };
  const PH = ['試點期', '擴展期', '延伸期'];
  // 登記狀態放記憶體，進畫面前讀一次
  const NT = window.JJJNTF = { list: null, has: v => !!(NT.list || []).find(x => x.feature === v),
    load: async () => { try { NT.list = (await api('/notify')).items; } catch (e) { NT.list = []; } } };
  ['x24', 'x25', 'x26', 'x27', 'x28', 'x29', 'x30', 'x31', 'x32', 'x33', 'x34'].forEach(v => {
    const L0 = J.LOAD[v]; J.LOAD[v] = async () => { if (L0) await L0(); await NT.load(); };
  });
  J.LOAD.mynt = NT.load;

  V.mynt = () => {
    const L = NT.list || [];
    return `${J.hdr('我登記的通知')}<div class="scroll" style="padding-top:12px">
      <div class="card muted" style="font-size:.9em">這些功能還沒開放；開放時第一時間用 LINE 和 App 通知你。不需要了可以直接取消。</div>
      ${L.length ? `<div class="glist">${L.map(x => `<div class="gi" style="cursor:default"><span><b>${esc(x.title || NAME[x.feature] || x.feature)}</b><span class="muted" style="display:block;font-size:.85em">${PH[x.phase] || ''}功能｜${esc(String(x.created_at || '').slice(5, 16).replace('-', '/'))} 登記</span></span><button type="button" class="tag" data-ntoff="${esc(x.feature)}">取消</button></div>`).join('')}</div>`
        : `<div class="card" style="text-align:center"><b>目前沒有登記</b><div class="muted" style="font-size:.88em;margin-top:4px">在「全部服務」點進還沒開放的服務，可以按「開放時通知我」</div><button class="btn ghost" data-go="x0" style="margin-top:10px">看全部服務</button></div>`}</div>`;
  };

  // ---------- 小安：家人成員主頁 ----------
  J.LOAD.m0 = async () => { S.mhome = await api('/member/home'); };
  V.m0 = () => {
    const D = S.mhome || {}, H = D.home;
    if (!H) return `${J.stf('家人成員', false)}<div class="scroll"><div class="card muted" style="margin-top:12px">${S.mhome ? '還沒加入任何長輩家；請管理者在「家人成員」傳邀請碼給你。' : '載入中…'}</div>${D.amb ? '<div class="pad"><button class="btn" data-mamb="1">切換到校園大使</button></div>' : ''}</div>`;
    const E = esc(H.elder_name), M = esc(H.manager || '管理者');
    return `${J.stf(E + '家', false)}<div class="scroll">
      <div class="card" style="margin-top:12px;display:flex;gap:12px;align-items:center"><img src="home/plans/63_揪夜安_情境_無字_v1.jpg" alt="" style="width:56px;height:56px;border-radius:12px;object-fit:cover"><div><span class="tag">長輩家</span> <b>${E}家</b><div class="muted" style="font-size:.88em">${esc(String(H.store || '').replace('Digital City ', ''))}｜你是家人成員</div></div></div>
      <div class="card"><b>你是${E}家的家人成員</b><div class="muted" style="font-size:.9em;line-height:1.7;margin-top:4px">可以看${E}的關懷狀態、每月摘要和服務進度。<br>要改設定、預約或付款，請找管理者${M}。</div></div>
      <div class="sec">目前進度</div><div class="card"><div style="display:flex;justify-content:space-between;text-align:center">${['先評估', '再改善', '後關心'].map((t, i) => `<div style="flex:1"><b style="display:inline-block;width:28px;height:28px;line-height:28px;border-radius:50%;background:${i ? '#E6E1DD' : 'var(--brand)'};color:${i ? 'var(--ink)' : '#fff'}">${i + 1}</b><div style="font-size:.88em;margin-top:4px">${t}</div></div>`).join('')}</div><div class="muted" style="font-size:.88em;margin-top:8px;text-align:center">${M}正在幫${E}家做居家評估</div></div>
      <div class="sec">長輩關懷</div><div class="card"><b>安裝後開啟</b><div class="muted" style="font-size:.88em;line-height:1.7;margin-top:4px">裝好夜間照明後，這裡會顯示${E}每天是否平安；有異常時，先通知${M}，再依序通知其他家人。</div></div>
      <div class="sec">每月摘要</div><div class="card"><div class="row" style="padding:0"><span>每月 1 號</span><span class="muted">第一份摘要在安裝滿一個月後送出</span></div><div class="row" style="padding:6px 0 0"><span>我收到的方式</span><span class="muted">LINE（揪居家｜五子登科）</span></div></div>
      ${D.amb ? `<div class="sec">你也是校園大使</div><div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span><b>${esc(D.amb.school)}</b><span class="muted" style="display:block;font-size:.88em">推薦碼 ${esc(D.amb.code)}</span></span><button type="button" class="btn" data-mamb="1" style="width:auto;padding:0 16px">切換到校園大使</button></div>` : ''}
      <div class="pad"><button type="button" class="btn ghost" data-a="logout">登出</button></div></div>`;
  };
  if (!J.NO_NAV.includes('m0')) J.NO_NAV.push('m0');

  // 校園大使帳號頁：可切回家人成員
  const UA = V.uacct;
  if (UA) V.uacct = () => UA().replace('<div class="scroll">', '<div class="scroll"><div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px"><span><b>你也是林媽媽家的家人成員</b><span class="muted" style="display:block;font-size:.85em">切回家人成員看長輩的關懷狀態</span></span><button type="button" class="tag" data-mfam="1">切回家人成員</button></div>');

  document.getElementById('view').addEventListener('click', async e => {
    const t = e.target.closest('[data-ntf],[data-ntoff],[data-mamb],[data-mfam]'); if (!t) return; e.stopPropagation();
    const d = t.dataset;
    if (d.ntf !== undefined) {
      const on = !NT.has(d.ntf);
      try { await api('/notify', { method: 'POST', body: { feature: d.ntf, title: NAME[d.ntf] || '', phase: +d.ntfp || 1, on } }); await NT.load(); toast(on ? '已登記，開放時第一時間通知你' : '已取消登記'); render(); } catch (er) { toast(er.message); }
    } else if (d.ntoff) {
      try { await api('/notify', { method: 'POST', body: { feature: d.ntoff, on: false } }); await NT.load(); toast('已取消登記'); render(); } catch (er) { toast(er.message); }
    } else if (d.mamb) { S.stack = ['u0']; render(); if (J.LOAD.u0) J.LOAD.u0().then(render).catch(() => {}); }
    else if (d.mfam) { S.stack = ['m0']; render(); J.LOAD.m0().then(render).catch(() => {}); }
  });
})();
