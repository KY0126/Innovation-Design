// 揪居家｜S107 後台看 LINE 官方帳號狀況（12/18 K.Y. 選「真資料（C13 新例外）」、說「可以幫我連嗎」）
// 讀 Supabase Edge Function line-insight：LINE 官方統計（好友、封鎖、可觸及、每天送出、本月用量）＋我們的紀錄（Webhook、Demo 綁定）。
// 只拿彙總數字，不拿 LINE ID 與對話；Demo 其他資料一樣留在瀏覽器。放在「行銷與成長 › 推播規則」的分頁。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const URL = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/line-insight';
  const OAM = 'https://manager.line.biz/';
  A.initLine = function (X) {
    const { V, TABS, SUB, PARENT, LD, LIVE, esc: E } = X;
    if (!TABS.some(t => t[0] === 'lineoa')) TABS.push(['lineoa', 'LINE 官方帳號狀況', 0]);
    SUB.push = (SUB.push || []).filter(k => k !== 'lineoa').concat('lineoa'); PARENT.lineoa = 'push';
    if (!LIVE.includes('lineoa')) LIVE.push('lineoa');
    if (A.TITLE) A.TITLE.lineoa = 'LINE 官方帳號狀況';
    A.load.lineoa = async () => {
      LD.lineoa = { loading: true };
      try { const r = await fetch(URL, { headers: { Accept: 'application/json' } }); LD.lineoa = r.ok ? await r.json() : { err: '連不上 LINE 統計（' + r.status + '），請稍後按「重新整理」' }; } catch (e) { LD.lineoa = { err: '連不上 LINE 統計，請確認網路後按「重新整理」' }; }
    };
    const f = n => n == null ? '—' : Number(n).toLocaleString('en-US');
    const card = (l, n, u, s, src) => `<div class="panel" style="padding:16px"><div style="color:var(--muted);font-size:12.5px">${l}</div><div style="font-size:28px;font-weight:700;margin:4px 0 2px">${n}<small style="font-size:14px;font-weight:500;margin-left:4px">${u}</small></div><div style="font-size:12.5px;color:var(--muted)">${s}</div><div style="font-size:11.5px;color:#9a97a0;margin-top:6px">${src}</div></div>`;
    V.lineoa = function () {
      const d = LD.lineoa;
      if (!d || d.loading) return '<div class="panel pb c-mu">讀取 LINE 官方帳號狀況…</div>';
      if (d.err) return `<div class="panel pb"><p style="margin:0 0 10px">${E(d.err)}</p><button class="b" data-lineoa="reload">重新整理</button></div>`;
      const L = d.line, G = d.logs || { asks: [], total: 0, answered: 0, bind: { codes: 0, bound: 0, pushed: 0 } }, CH = window.CH;
      const last = L && L.followers.length ? L.followers[L.followers.length - 1] : {}, first = L && L.followers.length ? L.followers[0] : {};
      const S1 = 'LINE 官方統計｜' + (L ? L.latest : '—'), S2 = '我們的紀錄｜即時';
      const rate = G.total ? Math.round(G.answered / G.total * 100) : null, bindRate = G.bind.codes ? Math.round(G.bind.bound / G.bind.codes * 1000) / 10 : 0;
      const bar = `<div class="panel" style="display:flex;align-items:center;gap:12px;padding:12px 16px;flex-wrap:wrap"><span style="font-size:13px;color:var(--muted)">帳號 <b style="color:var(--ink)">${E((L && L.name) || '五子登科')}</b>${L && L.basicId ? '（' + E(L.basicId) + '）' : ''}｜LINE 連線 ${L ? '<span class="badge c-ok">正常</span>' : '<span class="badge c-rd">讀不到</span>'}｜官方統計更新到 <b style="color:var(--ink)">${L ? L.latest : '—'}</b>（LINE 隔天才給）｜我們的紀錄 <b style="color:var(--ink)">即時</b></span><span style="flex:1"></span><button class="b" data-lineoa="reload">重新整理</button><a class="b" href="${OAM}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">到 LINE Official Account Manager</a></div>`;
      const kp = `<div data-lineoa-kpi style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin:12px 0">${card('好友數', f(last.followers), '人', `四週前 ${f(first.followers)} 人｜封鎖 ${f(last.blocks)} 人`, S1)}${card('可觸及人數', f(last.reach), '人', '扣掉封鎖、未驗證', S1)}${card('本月訊息用量', f(L && L.used), '則', L && L.quota ? `方案上限 ${f(L.quota)} 則｜還剩 ${Math.max(0, Math.round((1 - L.used / L.quota) * 100))}%` : '方案沒有上限或讀不到', 'LINE 官方統計｜即時')}${card('Demo 綁定成功', f(G.bind.bound), '／' + f(G.bind.codes) + ' 組', `產生的綁定碼有 ${bindRate}% 綁成`, S2)}${card('自動回覆答到', rate == null ? '—' : rate, '%', `${f(G.total)} 則裡答到 ${f(G.answered)} 則`, S2)}</div>`;
      let charts = '';
      if (CH && L) {
        const fl = L.followers, dl = L.delivery, mx = Math.max(5, ...fl.map(x => x.followers || 0)) * 1.2;
        charts += CH.row(CH.panel('好友數與封鎖', '每週；LINE 官方統計', CH.line(fl.map(x => x.day), [{ n: '好友數', c: '#8f5d8a', d: fl.map(x => x.followers || 0) }, { n: '封鎖', c: '#D20A3C', d: fl.map(x => x.blocks || 0) }], { min: 0, max: Math.ceil(mx) }), 's6'),
          CH.panel('近 7 天每天送出幾則', '依送法；LINE 官方統計', CH.stack(dl.map(x => x.day), [{ n: '回覆', c: '#8f5d8a', d: dl.map(x => x.reply) }, { n: '推播（報價、完工、保養）', c: '#c7a6c2', d: dl.map(x => x.push) }, { n: '群發', c: '#b9b9c0', d: dl.map(x => x.broadcast) }], { lw: 50, u: ' 則' }), 's6'));
      }
      if (CH) {
        const asks = G.asks.length ? G.asks : [['還沒有紀錄', 0]], am = Math.max(1, ...asks.map(x => x[1]));
        charts += CH.row(CH.panel('好友問了什麼', 'Webhook 紀錄；圖文選單與常見問題', CH.hbar(asks, { max: am, u: ' 次', hi: [0] }), 's6'),
          CH.panel('Demo 綁定與推播', '我們的紀錄；從產生綁定碼到真的收到推播', CH.hbar([['產生綁定碼', G.bind.codes], ['綁定成功', G.bind.bound], ['收到推播', G.bind.pushed]], { max: Math.max(1, G.bind.codes), u: ' 組', hi: [1] }) + (bindRate < 10 ? `<div style="font-size:12.5px;color:#D20A3C;margin-top:8px">綁定成功率只有 ${bindRate}%：評審現場示範前要先實測一次</div>` : ''), 's6'));
      }
      const priv = '<div class="panel" style="padding:12px 16px;font-size:12.5px;color:var(--muted)">只顯示彙總數字，不顯示好友的 LINE ID 與對話內容；LINE 金鑰只存在 Supabase，後台拿不到。好友屬性（年齡、性別、地區）要好友滿 20 人才有，目前先不顯示。</div>';
      return `<div class="bi" data-lineoa-root>${bar}${kp}${charts}${priv}</div>`;
    };
    document.addEventListener('click', async e => {
      const b = e.target.closest && e.target.closest('[data-lineoa="reload"]'); if (!b) return;
      await A.load.lineoa(); X.hqRender();
    });
  };
})();
