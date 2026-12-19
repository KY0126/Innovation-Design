// 揪居家｜S108 九大流程成效（12/18 K.Y.「照這樣改」示意 v2）
// 以全國電子九步服務流程（計畫書 F5：熱情接待…最後一哩）為核心，對應 NES／RFM 家庭分群與數位行銷指標。
// 放「數據分析」第一項；三個分頁：九大流程總覽／家庭分群（RFM／NES）／指標與門檻設定；另在「活動與文案」加「歸因」分頁。
// 數字：除標「真資料」（LINE 官方統計，讀 S107 line-insight）外都是示範，切換篩選會一起變；每戶 5 年價值、每組貢獻讀損益試算。
// 門檻存本機 jjj_ps（Demo），總部可改、要寫原因、留紀錄；門市帳號只能看。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  const KEY = 'jjj_ps';
  const P = '#8f5d8a', R = '#D20A3C', MU = 'var(--muted)';
  const STEPS = [
    ['熱情接待', '先評估'], ['建立連結', '先評估'], ['洞察需求', '先評估'], ['觸發體驗', '先評估'], ['製造驚奇', '先評估'],
    ['拉近關係', '再改善'], ['提供方案', '再改善'], ['貼心提醒', '後關心'], ['最後一哩', '再改善＋後關心']];
  // 九步 × NES 到達率（%）；第 8、9 步未成交不適用
  const NES = [['none', '未成交', 6640, [100, 14, 7, 3, 2, 1, 0, null, null]], ['N', '新客 N', 168, [100, 92, 81, 64, 58, 52, 100, 71, 46]],
    ['E', '既有客 E', 1020, [100, 61, 33, 18, 12, 10, 6, 58, 39]], ['S', '沉睡客 S', 390, [100, 22, 9, 4, 2, 2, 1, 12, 8]]];
  const RFM = [['vip', '高價值', 86, [100, 96, 88, 70, 66, 61, 40, 82, 71]], ['rise', '潛力新星', 240, [100, 90, 76, 58, 50, 45, 100, 68, 40]],
    ['wake', '需喚醒', 310, [100, 48, 22, 10, 7, 6, 3, 31, 20]], ['risk', '流失風險', 190, [100, 30, 12, 5, 3, 2, 1, 18, 9]]];
  const STORES = [['all', '三民區試點 3 店', 1], ['mz', '民族店', 0.45], ['cc', '澄清店', 0.3], ['zh', '三民中華店', 0.25]];
  const PER = [[7, '近 7 天', 0.23], [30, '近 30 天', 1], [90, '本季', 3]];
  // 管道：花費（30 天、3 店）、CPC、CPM、成交數、來源人次
  const CHS = [['meta', 'Meta（FB、IG）', 210000, 8.2, 164, 87, 2500], ['google', 'Google 搜尋廣告', 125000, 11.6, null, 42, 980], ['line', 'LINE 推播', 6000, null, null, 8, 1640],
    ['qr', '門市 QR 立牌', 40000, null, null, 30, 640], ['amb', '校園大使', 100000, null, null, 27, 420], ['tiktok', 'TikTok', null, null, null, null, null]];
  const DEF = { sleep: 120, r_days: 90, m_amt: 20000, ltv: 27000, red_next: 30, red_roas: 1.3, repeat: 18, churn: 6, refresh: 'open' };
  const NAMES = { sleep: ['沉睡客：幾天沒互動', '天'], r_days: ['RFM 高價值：最近幾天內有服務', '天'], m_amt: ['RFM 高價值：累計金額', '元'], ltv: ['每戶 5 年價值（毛利）', '元'],
    red_next: ['接到下一步低於多少標紅', '%'], red_roas: ['ROAS 低於多少標紅', '倍'], repeat: ['回購率（示範）', '%'], churn: ['每月流失率（示範）', '%'] };
  const load = () => { try { return Object.assign({ cfg: Object.assign({}, DEF), log: [], ops: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { cfg: Object.assign({}, DEF), log: [], ops: {} }; } };
  const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* 本機存不下就略過 */ } };
  const f = (n, d = 0) => n == null || isNaN(n) ? '—' : Number(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const wan = n => f(n / 1e4, 1) + ' 萬';

  A.psCalc = function (F, cfg) {
    const per = (PER.find(p => p[0] === F.per) || PER[1])[2], st = (STORES.find(s => s[0] === F.st) || STORES[0])[2], k = per * st;
    const ch = F.act !== 'all' ? CHS.find(c => c[0] === F.act) : null, chShare = ch && ch[6] ? ch[6] / 6180 : 1;
    const groups = F.nes === 'all' ? NES : NES.filter(g => g[0] === F.nes);
    const steps = STEPS.map((s, i) => {
      let n = 0, base = 0; groups.forEach(g => { const r = g[3][i]; if (r != null) { n += g[2] * r / 100; base += g[2]; } });
      return Math.round(n * k * (i < 2 ? chShare : (ch ? chShare : 1)));
    });
    const pf = window.JJJFS && window.JJJFS.pf ? window.JJJFS.pf() : { price: 5029 }, pc = A.pfCalc ? A.pfCalc(pf) : { c: 933 };
    const spend = Math.round((ch ? (ch[2] || 0) : CHS.reduce((a, c) => a + (c[2] || 0), 0) + 39000) * k);
    const deals = steps[6], newc = Math.max(1, Math.round(168 * k * (ch ? chShare : 1) * (F.nes === 'all' || F.nes === 'N' ? 1 : 0)) || 0);
    const rev = deals * (pf.price || 5029), cac = newc ? spend / newc : null;
    return { k, steps, spend, deals, newc, rev, cac, ltvcac: cac ? cfg.ltv / cac : null, roas: spend ? rev / spend : null, roi: spend ? (deals * pc.c - spend) / spend * 100 : null, contrib: pc.c, price: pf.price || 5029 };
  };

  A.initPS = function (X) {
    const { V, TABS, SUB, PARENT, LD, LIVE, esc: E } = X;
    const addT = (key, n) => { if (!TABS.some(t => t[0] === key)) TABS.push([key, n, 0]); if (!LIVE.includes(key)) LIVE.push(key); };
    addT('ps', '九大流程總覽'); addT('psseg', '家庭分群（RFM／NES）'); addT('psset', '指標與門檻設定'); addT('attr', '歸因');
    SUB.ps = ['psseg', 'psset']; PARENT.psseg = 'ps'; PARENT.psset = 'ps';
    SUB.kidkpi = (SUB.kidkpi || []).filter(x => x !== 'attr').concat('attr'); PARENT.attr = 'kidkpi';
    Object.assign(A.TITLE || {}, { ps: '九大流程成效', psseg: '九大流程成效', psset: '九大流程成效', attr: '活動與文案' });
    if (A.NAV) A.NAV.forEach(g => { if (g[0] === '數據分析' && !g[1].some(it => it[1] === 'ps')) g[1].unshift(['九大流程成效', 'ps']); });
    if (A.NAVK) A.NAVK.add('ps');
    ['ps', 'psseg', 'psset', 'attr'].forEach(t => { A.load[t] = async () => { if (!LD.lineoa && A.load.lineoa) { try { await A.load.lineoa(); } catch (e) { /* 連不上就用示範 */ } } }; });
    const F = () => (LD.psF = LD.psF || { per: 30, st: 'all', nes: 'all', act: 'all', step: 1, mode: 'nes' });
    const canEdit = () => !(X.me && X.me.store);
    const tag = k => k === 'r' ? '<span class="pstag pstr">真資料</span>' : k === 'n' ? '<span class="pstag pstn">尚未串接</span>' : '<span class="pstag">示範</span>';
    const chip = (attr, val, label, on) => `<button type="button" class="b pschip${on ? ' on' : ''}" data-psf="${attr}" data-psv="${val}">${label}</button>`;
    const lineReal = () => LD.lineoa && LD.lineoa.line ? LD.lineoa : null;

    const filters = (fx, lite) => {
      const L = lineReal();
      return `<div class="panel psflt" data-ps-filter>
      <span class="psl">期間</span>${PER.map(p => chip('per', p[0], p[1], fx.per === p[0])).join('')}
      <span class="psl">範圍</span><select data-psf="st" aria-label="範圍">${STORES.map(s => `<option value="${s[0]}"${fx.st === s[0] ? ' selected' : ''}>全部 › 高雄 › ${s[1]}</option>`).join('')}</select>
      ${lite ? '' : `<span class="psl">家庭分群</span>${[['all', '全部']].concat(NES.map(g => [g[0], g[1]])).map(g => chip('nes', g[0], g[1], fx.nes === g[0])).join('')}
      <span class="psl">活動</span><select data-psf="act" aria-label="活動"><option value="all">全部活動</option>${CHS.filter(c => c[2]).map(c => `<option value="${c[0]}"${fx.act === c[0] ? ' selected' : ''}>${c[1]}</option>`).join('')}</select>`}
      <span class="psl">地區</span><button type="button" class="b" data-ps-heat>全部 <small style="color:${MU}">看熱區地圖</small></button>
      <span class="psl">裝置</span>${tag('n')}
      <span style="flex:1"></span><span class="psl">資料來源</span>${L ? '<span class="pstag pstr">LINE 官方帳號 真資料</span>' : '<span class="pstag">LINE 官方帳號（連不上，暫用示範）</span>'}<span class="pstag">自家訂單 示範</span><span class="pstag">Meta 示範</span><span class="pstag pstn">YouTube 未連接</span></div>`;
    };

    V.ps = function () {
      const fx = F(), d = load(), cfg = d.cfg, C = A.psCalc(fx, cfg), s = C.steps, CH = window.CH, L = lineReal(), H = A.psCalc(Object.assign({}, fx, { nes: 'all' }), cfg);
      const hc = (l, n, u, sub, red) => `<div class="panel pshc"><div class="psl">${l}</div><div class="psbig"${red ? ` style="color:${R}"` : ''}>${n}<small>${u}</small></div><div class="pssub">${sub}</div></div>`;
      const health = `<div data-ps-health><div class="psh3">生意健不健康 <small>${E((PER.find(p => p[0] === fx.per) || [0, ''])[1])}；每戶 5 年價值、每組貢獻讀損益試算；不受家庭分群篩選影響</small></div><div class="psg7">
        ${hc('行銷花費', wan(H.spend).replace(' 萬', ''), '萬', fx.act === 'all' ? '廣告＋立牌、大使' : '只算選取的活動')}
        ${hc('獲客成本 CAC', f(H.cac), '元', `花費 ÷ 新客 ${f(H.newc)} 戶`)}
        ${hc('每戶 5 年價值 ÷ CAC', f(H.ltvcac, 1), '倍', `${f(cfg.ltv)} ÷ ${f(H.cac)}；3 倍以上算健康`, H.ltvcac != null && H.ltvcac < 3)}
        ${hc('ROAS', f(H.roas, 1), '倍', `營收 ${wan(H.rev)} ÷ 花費`, H.roas != null && H.roas < cfg.red_roas)}
        ${hc('首單 ROI', f(H.roi), '%', `每組貢獻 ${f(H.contrib)} 元，首單回不了本，靠後續服務`, H.roi < 0)}
        ${hc('回購率', f(cfg.repeat), '%', '第二次服務：保養、換新、加購')}
        ${hc('流失率', f(cfg.churn), '%／月', '既有客轉沉睡')}</div></div>`;
      const nx = i => i < 6 && s[i] ? Math.round(s[i + 1] / s[i] * 100) : null;
      const M = [
        [`曝光 ${f(s[0] * 22)}｜觸及 ${f(s[0] * 7.9)}`, '點擊率 3.4%｜跳出率 48%', 'd'],
        [`LINE 加好友 ${f(s[1] * 0.72)}｜綁定 App ${f(s[1] * 0.28)}`, `轉換率 ${s[0] ? f(s[1] / s[0] * 100) : '—'}%`, 'd'],
        [`揪揪五項摘要 ${f(s[2] * 0.68)}｜站內搜尋 ${f(s[2] * 0.32)}`, '互動率 62%｜停留 3 分 40 秒', 'd'],
        [`預約評估 ${f(s[3] * 0.67)}｜擺擺看 ${f(s[3] * 0.33)}`, '影片完看率 41%', 'd'],
        [`收到評估報告 ${f(s[4])}｜好評 ${f(s[4] * 0.16)}`, '報告開啟率 88%', 'd'],
        [`門市店員回覆 ${f(s[5] * 0.92)}｜LINE 回覆率 98%`, '回訪率 64%', 'd'],
        [`營收 ${wan(C.rev)}｜客單價 ${f(C.price)}`, '報價沒成交 35%｜購物車放棄 71%', 'd'],
        ['LINE 提醒開啟率', '點擊率 18%｜耗材回購 9%', 'd'],
        [`安裝完成 ${f(s[6] * 0.9)}｜推薦新家庭 ${f(s[6] * 0.125)}`, `回購率 ${f(cfg.repeat)}%｜流失率 ${f(cfg.churn)}%／月`, 'd']];
      const big = i => i === 7 ? ['62', '%'] : i === 8 ? ['46', 'NPS'] : [f(s[i]), i === 0 ? '人次' : i === 6 ? '組' : '戶'];
      const ph = `<div class="psph"><div style="grid-column:1/6">先評估（第 1～5 步）</div><div style="grid-column:6/8">再改善（第 6、7 步，第 9 步安裝）</div><div style="grid-column:8/10">後關心（第 8 步，第 9 步售後）</div></div>`;
      const cards = `<div class="ps9" data-ps-steps>${STEPS.map((st, i) => { const b = big(i), n = nx(i); return `<button type="button" class="panel pscard${fx.step === i ? ' on' : ''}" data-psstep="${i}">
        <div class="psct"><span class="psn">${i + 1}</span><b>${st[0]}</b></div><div class="psbig">${b[0]}<small>${b[1]}</small></div>
        <div class="pssub" style="min-height:32px">${M[i][0]}</div><div style="font-size:12px;margin-top:4px">${M[i][1]}</div>
        <div class="psnx">${n != null ? `接到下一步 <b${n < cfg.red_next ? ` style="color:${R}"` : ''}>${n}%</b>` : '&nbsp;'}</div><div style="margin-top:6px">${tag(M[i][2])}</div></button>`; }).join('')}</div>`;
      const rows = fx.mode === 'rfm' ? RFM : NES, st = (STORES.find(x => x[0] === fx.st) || STORES[0])[2];
      const cell = x => x == null ? '<td class="c" style="color:#bbb">—</td>' : `<td class="r" style="background:rgba(143,93,138,${(0.08 + x / 100 * 0.75).toFixed(2)});color:${x > 55 ? '#fff' : 'var(--ink)'}">${x}%</td>`;
      const worst = (() => { const g = rows.find(r => r[0] === 'E' || r[0] === 'wake'); let w = 1; for (let i = 1; i < 7; i++) if (g[3][i] - g[3][i + 1] > g[3][w] - g[3][w + 1]) w = i; return [g[1], w + 2, g[3][w + 1]]; })();
      const heat = `<div class="panel" data-ps-heat-table style="margin-top:12px"><div class="ph">九步 × 家庭分群 <small>每一群家庭走到第幾步（到達率）；點列篩選那一群</small><span style="flex:1"></span>${chip('mode', 'nes', '依 NES', fx.mode === 'nes')}${chip('mode', 'rfm', '依 RFM', fx.mode === 'rfm')}</div><div class="pb" style="overflow-x:auto"><table class="psheat">
        <tr><th style="text-align:left">分群</th><th class="r">戶數</th>${STEPS.map((x, i) => `<th>${i + 1} ${x[0]}</th>`).join('')}</tr>
        ${rows.map(r => `<tr${fx.mode === 'nes' ? ` data-psrow="${r[0]}"` : ''}${fx.nes === r[0] ? ' class="on"' : ''}><td><b>${r[1]}</b></td><td class="r">${f(r[2] * st)}</td>${r[3].map(cell).join('')}</tr>`).join('')}</table>
        <div class="pssub" style="margin-top:6px">${E(worst[0])}進到第 ${worst[1]} 步「${STEPS[worst[1] - 1][0]}」時掉最多，只剩 ${worst[2]}%。</div></div></div>`;
      const i = fx.step, srow = (l, v, u, k) => `<div class="psrow"><span class="psl">${l}</span><span><b>${v}</b> <small class="psl">${u}</small> ${tag(k)}</span></div>`;
      const DET = {
        0: [['曝光', f(s[0] * 22), '次', 'd'], ['觸及人數', f(s[0] * 7.9), '人', 'd'], ['點擊次數', f(s[0] * 0.75), '次', 'd'], ['點擊率', '3.4', '%', 'd'], ['跳出率', '48', '%', 'd'], ['工作階段（新／回訪）', '62 ／ 38', '%', 'd']],
        1: (L ? [['五子登科 LINE 好友（目前）', f(L.line.followers.slice(-1)[0].followers), '人', 'r'], ['LINE 封鎖', f(L.line.followers.slice(-1)[0].blocks), '人', 'r'], ['Demo 綁定成功', f(L.logs.bind.bound) + '／' + f(L.logs.bind.codes), '組', 'r']] : []).concat([['LINE 好友新增', f(s[1] * 0.72), '人', 'd'], ['LINE 封鎖率', '4.2', '%', 'd'], ['加好友連結點擊率', '3.8', '%', 'd'], ['QR 掃描（門市立牌）', f(s[1] * 0.41), '次', 'd'], ['綁定 App 轉換率', '39', '%', 'd'], ['每位好友獲客成本', '42', '元', 'd']]),
        2: [['互動率', '62', '%', 'd'], ['平均停留', '3 分 40 秒', '', 'd'], ['平均瀏覽頁數', '4.1', '頁', 'd'], ['標籤收集率', '68', '%', 'd']],
        3: [['預約評估', f(s[3] * 0.67), '戶', 'd'], ['影片完看率', '41', '%', 'd'], ['擺擺看使用', f(s[3] * 0.33), '戶', 'd'], ['轉換率（預約）', s[0] ? f(s[3] / s[0] * 100, 1) : '—', '%', 'd']],
        4: [['評估報告開啟率', '88', '%', 'd'], ['社群好評', f(s[4] * 0.16), '則', 'd'], ['驚喜禮核銷率', '57', '%', 'd']],
        5: (L ? [['LINE 自動回覆答到', f(L.logs.answered) + '／' + f(L.logs.total), '則', 'r'], ['近 7 天 LINE 回覆', f(L.line.delivery.reduce((a, x) => a + x.reply, 0)), '則', 'r']] : []).concat([['門市店員回覆', f(s[5] * 0.92), '戶', 'd'], ['LINE 回覆率', '98', '%', 'd'], ['回訪率', '64', '%', 'd']]),
        6: [['成交', f(s[6]), '組', 'd'], ['營收', wan(C.rev), '', 'd'], ['客單價（讀損益試算）', f(C.price), '元', 'd'], ['報價沒成交率', '35', '%', 'd'], ['購物車放棄率（線上購物）', '71', '%', 'd'], ['每筆成交成本 CPA', f(C.deals ? C.spend / C.deals : null), '元', 'd']],
        7: [['LINE 提醒開啟率', '62', '%', 'd'], ['LINE 提醒點擊率', '18', '%', 'd'], ['耗材回購率', '9', '%', 'd']],
        8: [['NPS', '46', '', 'd'], ['售後滿意度', '4.6', '分', 'd'], ['推薦新家庭（MGM）', f(s[6] * 0.125), '戶', 'd'], ['回購率', f(cfg.repeat), '%', 'd'], ['流失率', f(cfg.churn), '%／月', 'd']] };
      const det = `<div class="panel s4" data-ps-detail><div class="ph">第 ${i + 1} 步 ${STEPS[i][0]} <small>真資料：五子登科帳號現況</small></div><div class="pb">${DET[i].map(x => srow(...x)).join('')}
        ${i === 1 || i === 5 ? '<div class="pssub" style="margin-top:8px">LINE 帳號本身的狀況（用量、連線）在「推播規則 › LINE 官方帳號狀況」</div>' : ''}</div></div>`;
      const rq = RFM.map(r => [r[1], Math.round(r[2] * st)]), rdesc = { 高價值: `近 ${cfg.r_days} 天有服務、2 次以上、累計 ${f(cfg.m_amt / 1e4)} 萬以上`, 潛力新星: '近 30 天第一次成交', 需喚醒: `服務 1 次、${cfg.sleep} 天沒互動`, 流失風險: '保固快到期、沒回保養提醒' };
      const rfm = `<div class="panel s4" data-ps-rfm><div class="ph">RFM 家庭價值 <small>R 最近一次服務｜F 服務次數｜M 累計金額</small></div><div class="pb"><div class="psq">${rq.map(q => `<div><div class="psl">${q[0]}</div><div class="psbig" style="font-size:22px">${f(q[1])}<small>戶</small></div><div class="pssub">${rdesc[q[0]]}</div></div>`).join('')}</div>
        <div style="font-size:12.5px;margin-top:10px"><b>需喚醒</b>最常卡在第 8 步「貼心提醒」：提醒開啟率 31%，全體平均是 62%</div><div class="pssub" style="margin-top:4px">門檻在「指標與門檻設定」修改；只顯示戶數，不顯示姓名、電話、LINE ID</div></div></div>`;
      const OPS = [['o8', 8, 'LINE 推播', `需喚醒 ${f(rq[2][1])} 戶滿 ${cfg.sleep} 天沒互動`, '送 LINE 保養提醒＋免費檢查券'], ['o3', 3, '門市店員', `既有客 E 有 ${f(410 * st)} 戶加了好友、沒做評估`, '店員打電話邀約到府評估'], ['o1', 1, '活動與文案', 'IG Reels 完看率 18%，低於平均 41%', '請揪揪改寫前 3 秒文案']];
      const opp = `<div class="panel s4" data-ps-opp><div class="ph">機會與警示 <small>系統偵測；AI 只出建議</small></div><div class="pb">${OPS.map(o => { const st2 = d.ops[o[0]]; return `<div class="psop"><div style="font-size:12px;color:${P};font-weight:700">第 ${o[1]} 步｜${o[2]}</div><div style="font-size:13px;margin:2px 0">${E(o[3])}</div><div class="pssub">建議：${E(o[4])}</div>
        <div style="margin-top:6px;display:flex;gap:6px;align-items:center">${st2 ? `<span class="pstag${st2 === 'draft' ? ' pstr' : ' pstn'}">${st2 === 'draft' ? '已建立草稿，等店長核准' : '不採用'}</span><button type="button" class="b" data-psop="${o[0]}" data-psdo="undo">復原</button>` : `<button type="button" class="b" data-psop="${o[0]}" data-psdo="draft">建立草稿</button><button type="button" class="b" data-psop="${o[0]}" data-psdo="no">不採用</button>`}</div></div>`; }).join('')}
        <div class="pssub" style="margin-top:8px">草稿送「系統設定 › 自動化」，由店長核准才送出；系統記錄採用、修改、拒絕</div></div></div>`;
      const k = C.k, chr = CHS.map(c => { const sp = c[2] == null ? null : c[2] * k, deals = c[5] == null ? null : c[5] * k, roas = sp ? deals * C.price / sp : null; return [c[1] + (c[2] == null ? '（未連接）' : ''), sp == null ? '—' : wan(sp), c[3] == null ? '—' : f(c[3], 1), c[4] == null ? '—' : f(c[4]), deals ? f(sp / deals) : '—', roas == null ? '—' : f(roas, 1), roas != null && roas < cfg.red_roas]; });
      const roi = `<div class="panel s6" data-ps-roi><div class="ph">各管道花費與投報 <small>明細與 UTM 歸因在「活動與文案 › 歸因」</small></div><div class="pb"><table class="pst"><tr><th style="text-align:left">管道</th><th class="r">花費</th><th class="r">CPC</th><th class="r">CPM</th><th class="r">CPA（每筆成交）</th><th class="r">ROAS</th></tr>
        ${chr.map(c => `<tr><td>${E(c[0])}</td>${c.slice(1, 6).map((x, j) => `<td class="r"${j === 4 && c[6] ? ` style="color:${R};font-weight:700"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</table>
        <div class="pssub" style="margin-top:6px">花費從廣告平台 API 讀，或手動輸入、匯入 CSV；沒連接的管道不顯示數字。ROAS 低於 ${f(cfg.red_roas, 1)} 標紅（門檻在設定裡改）</div></div></div>`;
      const src = CH ? CH.panel('第 1 步流量從哪裡來', '進站與來客', CH.hbar([['門市來客', Math.round(1820 * k)], ...CHS.filter(c => c[6]).map(c => [c[1], Math.round(c[6] * k)])], { max: Math.max(1, Math.round(2500 * k)), u: ' 次', hi: [2] }), 's6') : '';
      const coh = cohort('s6');
      const tr = CH ? CH.panel('九步到達率趨勢', '近 8 週；第 2 步與第 7 步', CH.line(['10/26', '11/02', '11/09', '11/16', '11/23', '11/30', '12/07', '12/14'], [{ n: '第 2 步 建立連結', c: P, d: [12, 13, 15, 14, 17, 18, 19, 19] }, { n: '第 7 步 提供方案', c: R, d: [1.2, 1.4, 1.5, 1.6, 1.8, 1.9, 2.0, 2.0] }], { min: 0, max: 25 }), 's6') : '';
      return `<div class="bi" data-ps-root>${filters(fx)}${health}${ph}${cards}${heat}<div class="g12" style="margin-top:12px">${det}${rfm}${opp}</div><div class="g12">${roi}${src}</div><div class="g12">${coh}${tr}</div>
        <div class="panel pssub" style="padding:10px 16px">標「真資料」的數字讀五子登科 LINE 官方統計；其餘是試點示範資料，企業連接各平台帳號後換成真資料。指標口徑固定，門檻在「指標與門檻設定」修改。</div></div>`;
    };
    function cohort(cls) {
      const co = [['9 月', 212, [100, 58, 41, 33]], ['10 月', 245, [100, 61, 44, null]], ['11 月', 298, [100, 64, null, null]], ['12 月', 168, [100, null, null, null]]];
      return `<div class="panel ${cls}" data-ps-cohort><div class="ph">同期群留存 <small>依加入月份，第 1、3、6 個月還有互動或服務的比例</small></div><div class="pb"><table class="psheat"><tr><th style="text-align:left">加入月份</th><th class="r">戶數</th><th>當月</th><th>第 1 個月</th><th>第 3 個月</th><th>第 6 個月</th></tr>
        ${co.map(r => `<tr><td>${r[0]}</td><td class="r">${r[1]}</td>${r[2].map(x => x == null ? '<td></td>' : `<td class="r" style="background:rgba(143,93,138,${(0.08 + x / 100 * 0.75).toFixed(2)});color:${x > 55 ? '#fff' : 'var(--ink)'}">${x}%</td>`).join('')}</tr>`).join('')}</table><div class="pssub" style="margin-top:6px">試點才開始幾個月，第 6 個月還沒有資料；目前是示範</div></div></div>`;
    }
    V.psseg = function () {
      const fx = F(), d = load(), cfg = d.cfg, st = (STORES.find(x => x[0] === fx.st) || STORES[0])[2], CH = window.CH, sg = fx.seg || 'all';
      const SEGN = { all: '全部', vip: '高價值', rise: '潛力新星', wake: '需喚醒', risk: '流失風險' };
      const segCount = k => k === 'all' ? Math.round(RFM.reduce((a, r) => a + r[2], 0) * st) : Math.round(RFM.find(r => r[0] === k)[2] * st);
      const tabs = `<div class="panel psflt" data-ps-segtabs><span class="psl">看哪一群</span>${Object.keys(SEGN).map(k => `<button type="button" class="b pschip${sg === k ? ' on' : ''}" data-psseg="${k}">${SEGN[k]} <small style="opacity:.8">${f(segCount(k))}</small></button>`).join('')}<span style="flex:1"></span><span class="psl">點格子、四群表或這裡都會切換，下面三區一起變</span></div>`;
      const Rl = [`30 天內`, `31～${cfg.r_days} 天`, `${cfg.r_days + 1}～180 天`, '181～365 天', '超過 1 年'], Fl = ['1 次', '2 次', '3 次', '4 次', '5 次以上'];
      const GM = [[96, 58, 22, 9, 4], [88, 41, 18, 7, 3], [120, 30, 11, 4, 2], [140, 22, 6, 2, 1], [94, 12, 3, 1, 0]];
      const segOf = (r, c) => (r <= 1 && c >= 2) ? 'vip' : (r === 0 && c <= 1) ? 'rise' : (r >= 2 && r <= 3 && c <= 1) ? 'wake' : r === 4 ? 'risk' : '';
      const grid = `<div class="panel s6" data-ps-rf><div class="ph">R × F 格子圖 <small>列：最近一次服務（R），欄：服務次數（F）；顏色：戶數，外框：選中的那群</small></div><div class="pb"><table class="psrf"><tr><th></th>${Fl.map(x => `<th>${x}</th>`).join('')}</tr>${GM.map((row, r) => `<tr><th class="r">${Rl[r]}</th>${row.map((v0, c) => { const v = Math.round(v0 * st), s0 = segOf(r, c); return `<td${s0 ? ` data-psseg="${s0}"` : ''} class="${sg !== 'all' && s0 === sg ? 'on' : ''}" style="background:rgba(143,93,138,${(0.06 + v0 / 140 * 0.8).toFixed(2)});color:${v0 / 140 > .5 ? '#fff' : 'var(--ink)'}"><b>${f(v)}</b><div>${s0 ? SEGN[s0] : ''}</div></td>`; }).join('')}</tr>`).join('')}</table><div class="pssub" style="margin-top:6px">四群的切法（天數、金額）在「指標與門檻設定」修改；M 累計金額用來分出高價值</div></div></div>`;
      const rq = RFM.map(r => `<tr data-psseg="${r[0]}"${sg === r[0] ? ' class="on"' : ''}><td><b>${r[1]}</b></td><td class="r">${f(Math.round(r[2] * st))}</td><td>${{ vip: '專屬保養方案、邀請推薦新家庭', rise: '第 30 天關心、介紹第二件', wake: 'LINE 保養提醒＋免費檢查券', risk: '保固到期前門市店員來電' }[r[0]]}</td><td class="r">第 ${{ vip: 9, rise: 8, wake: 8, risk: 6 }[r[0]]} 步</td></tr>`).join('');
      const rfmT = `<div class="panel s6" data-ps-rfmtable><div class="ph">RFM 四群與建議動作 <small>F 用服務次數（家電一買好幾年）</small></div><div class="pb"><table class="pst psrfmt"><tr><th style="text-align:left">分群</th><th class="r">戶數</th><th style="text-align:left">建議動作</th><th class="r">對應步驟</th></tr>${rq}</table></div></div>`;
      const ALL = NES[2][3], SR = sg === 'all' ? null : RFM.find(r => r[0] === sg)[3];
      const cl = x => x == null ? '<td></td>' : `<td class="r" style="background:rgba(143,93,138,${(0.08 + x / 100 * 0.75).toFixed(2)});color:${x > 55 ? '#fff' : 'var(--ink)'}">${x}%</td>`;
      let worst = 1; if (SR) for (let i = 1; i < 9; i++) if (SR[i] - ALL[i] < SR[worst] - ALL[worst]) worst = i;
      const ACT = { vip: '邀請推薦新家庭', rise: '第 30 天關心、介紹第二件', wake: 'LINE 保養提醒＋免費檢查券', risk: '保固到期前門市店員來電' };
      const strip = `<div class="panel" data-ps-strip><div class="ph">${SEGN[sg]} 在九步走到哪 <small>${SR ? '跟全部家庭比；差最多的一步標紅' : '選一群就能跟全部家庭比較'}</small></div><div class="pb" style="overflow-x:auto"><table class="psheat"><tr><th></th>${STEPS.map((x, i) => `<th>${i + 1} ${x[0]}</th>`).join('')}</tr>
        ${SR ? `<tr><td><b>${SEGN[sg]}</b></td>${SR.map(cl).join('')}</tr>` : ''}<tr><td class="psl">全部</td>${ALL.map(cl).join('')}</tr>
        ${SR ? `<tr><td class="psl">差距</td>${SR.map((x, i) => { const dd = x - ALL[i]; return `<td class="r"${i === worst ? ` style="color:${R};font-weight:700"` : ''}>${dd === 0 ? '—' : (dd > 0 ? '+' : '') + dd + '%'}</td>`; }).join('')}</tr>` : ''}</table>
        ${SR ? `<div style="font-size:12.5px;margin-top:8px">${SEGN[sg]}在第 ${worst + 1} 步「${STEPS[worst][0]}」差最多（${SR[worst] - ALL[worst]}%）。建議：${ACT[sg]}。</div><div style="margin-top:6px"><button type="button" class="b" data-ps-go="ps">在九大流程總覽看</button></div>` : ''}</div></div>`;
      // 家庭清單（示範；只有代號）
      const own = X.me && X.me.store ? '民族店' : null, SN = ['民族店', '澄清店', '三民中華店'], SC = { 民族店: 'MZ', 澄清店: 'CC', 三民中華店: 'ZH' };
      const why = { vip: [9, '可邀請推薦'], rise: [8, '第 30 天還沒關心'], wake: [8, '保養提醒沒開'], risk: [9, '保固剩 2 個月'] };
      const keys = sg === 'all' ? ['wake', 'risk', 'rise', 'vip'] : [sg];
      let rows = []; keys.forEach((k, ki) => { for (let j = 0; j < 6; j++) { const store = SN[(j + ki) % 3]; if (own && store !== own) continue; if (fx.st !== 'all' && store !== (STORES.find(x => x[0] === fx.st) || [0, ''])[1]) continue; const n = 100 + ((ki * 37 + j * 53) % 400); rows.push([`KH-${SC[store]}-0${n}`, store, k === 'rise' ? 12 + j * 3 : k === 'vip' ? 20 + j * 9 : k === 'risk' ? 380 + j * 11 : cfg.sleep + 8 + j * 9, k === 'vip' ? 3 + (j % 3) : 1, k === 'vip' ? 21000 + j * 1500 : 3399 + j * 820, why[k][0], why[k][1], k]); } });
      rows = rows.slice(0, 8); const total = sg === 'all' ? segCount('all') : segCount(sg);
      const chk = LD.psChk = LD.psChk || {};
      const list = `<div class="panel" data-ps-list style="margin-top:12px"><div class="ph">${SEGN[sg]} 家庭清單 <small>${f(total)} 戶；只顯示家庭代號，不顯示姓名、電話、LINE ID${own ? '；門市帳號只看自己門市' : ''}</small><span style="flex:1"></span><button type="button" class="b" data-ps-listdraft>勾選的建立草稿</button><button type="button" class="b" data-ps-export>⋯ 匯出代號</button></div><div class="pb"><table class="pst"><tr><th></th><th style="text-align:left">家庭代號</th><th style="text-align:left">門市</th><th class="r">幾天沒互動</th><th class="r">服務次數</th><th class="r">累計金額</th><th class="r">卡在第幾步</th><th style="text-align:left">原因</th><th style="text-align:left">建議動作</th></tr>
        ${rows.map(r => `<tr><td><input type="checkbox" data-pschk="${r[0]}"${chk[r[0]] ? ' checked' : ''} aria-label="勾選 ${r[0]}"></td><td><a href="#hh" style="color:${P}">${r[0]}</a></td><td>${r[1]}</td><td class="r">${f(r[2])}</td><td class="r">${f(r[3])}</td><td class="r">${f(r[4])}</td><td class="r">第 ${r[5]} 步</td><td>${r[6]}</td><td>${ACT[r[7]]}</td></tr>`).join('')}</table>
        <div class="pssub" style="display:flex;justify-content:space-between;margin-top:8px"><span>依「卡在第幾步」排序；示範資料</span><span>第 1～${rows.length} 筆，共 ${f(total)} 筆</span></div></div></div>`;
      const nesBar = CH ? CH.panel('NES 生命週期', `戶數；沉睡：${cfg.sleep} 天沒互動（可在設定修改）`, CH.hbar(NES.map(g => [g[1], Math.round(g[2] * st)]), { max: Math.round(6640 * st), u: ' 戶', hi: [1] }), 's6') : '';
      const flow = `<div class="panel s6" data-ps-flow><div class="ph">本月流動 <small>示範</small></div><div class="pb"><table class="pst"><tr><th style="text-align:left">從</th><th style="text-align:left">到</th><th class="r">戶數</th><th class="r">比例</th></tr>
        <tr><td>未成交</td><td>新客 N</td><td class="r">${f(168 * st)}</td><td class="r">2.5%</td></tr><tr><td>新客 N</td><td>既有客 E（第二次服務）</td><td class="r">${f(30 * st)}</td><td class="r">${f(cfg.repeat)}%</td></tr>
        <tr><td>既有客 E</td><td>沉睡客 S</td><td class="r">${f(61 * st)}</td><td class="r" style="color:${R}">${f(cfg.churn)}%</td></tr><tr><td>沉睡客 S</td><td>既有客 E（喚醒）</td><td class="r">${f(23 * st)}</td><td class="r">5.9%</td></tr></table></div></div>`;
      LD.psRows = rows.map(r => r[0]);
      return `<div class="bi" data-ps-root>${filters(fx, 1)}${tabs}<div class="g12">${grid}${rfmT}</div>${strip}<div class="g12" style="margin-top:12px">${nesBar}${flow}</div><div class="g12">${cohort('s6')}</div>${list}</div>`;
    };
    V.psset = function () {
      const d = load(), ed = canEdit();
      const rowsH = Object.keys(NAMES).map(key => `<tr><td>${NAMES[key][0]}</td><td class="r"><input data-pscfg="${key}" value="${f(d.cfg[key], key === 'red_roas' ? 1 : 0)}" ${ed ? '' : 'readonly'} style="width:140px"><small class="psl psu">${NAMES[key][1]}</small></td><td class="psl">預設 ${f(DEF[key], key === 'red_roas' ? 1 : 0)}</td></tr>`).join('');
      const rf = `<tr><td>LINE 數據更新頻率</td><td class="r"><select data-pscfg="refresh" ${ed ? '' : 'disabled'}>${[['open', '打開頁面時'], ['10m', '每 10 分鐘'], ['1h', '每小時'], ['1d', '每天一次']].map(o => `<option value="${o[0]}"${d.cfg.refresh === o[0] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></td><td class="psl">LINE 官方統計本來就一天更新一次</td></tr>`;
      const lg = d.log.length ? d.log.slice().reverse().map(x => `<tr><td>${E(x.at)}</td><td>${E(x.by)}</td><td>${E(x.what)}</td><td>${E(x.why)}</td></tr>`).join('') : '<tr><td colspan="4" class="psl">還沒有修改紀錄</td></tr>';
      return `<div class="bi" data-ps-root><div class="g12"><div class="panel s8" data-ps-set><div class="ph">指標與門檻 <small>${ed ? '總部可修改；存檔要寫原因' : '門市帳號只能看，修改請找總部'}</small></div><div class="pb"><table class="pst">${rowsH}${rf}</table>
        ${ed ? `<div style="display:flex;gap:8px;margin-top:12px;align-items:center"><input data-pswhy placeholder="修改原因（必填）" style="flex:1"><button type="button" class="b" data-pssave style="background:${P};color:#fff;border-color:${P}">儲存</button><button type="button" class="b" data-psreset>回到預設</button></div>` : ''}</div></div>
        <div class="panel s4"><div class="ph">指標口徑（固定）</div><div class="pb pssub" style="line-height:1.7">點擊率：點擊 ÷ 曝光<br>完看率：看完的次數 ÷ 開始播放<br>轉換率：完成目標的戶數 ÷ 上一步戶數<br>CAC：行銷花費 ÷ 新客戶數<br>ROAS：營收 ÷ 行銷花費<br>首單 ROI：（成交組數 × 每組貢獻 − 花費）÷ 花費<br>每組貢獻讀損益試算</div></div></div>
        <div class="panel"><div class="ph">修改紀錄</div><div class="pb"><table class="pst"><tr><th style="text-align:left">時間</th><th style="text-align:left">誰</th><th style="text-align:left">改了什麼</th><th style="text-align:left">原因</th></tr>${lg}</table></div></div></div>`;
    };
    V.attr = function () {
      const k = 1, rows = [['冬季保暖 Reels', 'Meta', 'ig_reels_1215', 2480, 3.9, 41, 22], ['揪夜安搜尋', 'Google', 'g_search_night', 980, 5.1, null, 18], ['保養提醒 12 月', 'LINE', 'line_care_12', 1640, 18, null, 31], ['民族店立牌', '門市 QR', 'qr_mz', 640, null, null, 14], ['大使 A 組素材', '校園大使', 'amb_a', 420, 6.2, 35, 9]];
      return `<div class="bi" data-ps-root><div class="panel" data-ps-attr><div class="ph">歸因 <small>每檔活動、每位 KOL、每組素材各一個短網址（UTM），一路對到訂單；示範</small></div><div class="pb"><table class="pst"><tr><th style="text-align:left">活動／素材</th><th style="text-align:left">管道</th><th style="text-align:left">UTM 代碼</th><th class="r">點擊</th><th class="r">點擊率</th><th class="r">完看率</th><th class="r">成交</th></tr>
        ${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><code>${r[2]}</code></td><td class="r">${f(r[3] * k)}</td><td class="r">${r[4] == null ? '—' : f(r[4], 1) + '%'}</td><td class="r">${r[5] == null ? '—' : r[5] + '%'}</td><td class="r">${f(r[6] * k)}</td></tr>`).join('')}</table>
        <div class="pssub" style="margin-top:8px">歸因方式：最後一次點擊（可在設定改成第一次點擊）。校園大使的推薦碼併入同一套代碼。成交數會進「九大流程成效」第 7 步。</div></div></div></div>`;
    };

    // 事件
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-psf],[data-psstep],[data-psrow],[data-psop],[data-pssave],[data-psreset],[data-ps-heat],[data-ps-go],[data-psseg],[data-pschk],[data-ps-listdraft],[data-ps-export]'); if (!t || !t.closest('#view')) return;
      const fx = F();
      if (t.matches('button[data-psf]')) { const k = t.dataset.psf, v = t.dataset.psv; fx[k] = k === 'per' ? Number(v) : v; return X.hqRender(); }
      if (t.dataset.psseg) { fx.seg = t.dataset.psseg; return X.hqRender(); }
      if (t.dataset.pschk) { const c = LD.psChk = LD.psChk || {}; c[t.dataset.pschk] = t.checked; return; }
      if (t.matches('[data-ps-listdraft]')) { const c = LD.psChk || {}, n = (LD.psRows || []).filter(k => c[k]).length; if (!n) { X.toast('請先勾選家庭'); return; } const d = load(); d.ops['list_' + Date.now()] = 'draft'; save(d); (LD.psRows || []).forEach(k => { delete c[k]; }); X.toast('已為 ' + n + ' 戶建立草稿，送到「系統設定 › 自動化」等店長核准'); return X.hqRender(); }
      if (t.matches('[data-ps-export]')) { const rows = LD.psRows || []; try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff家庭代號\n' + rows.join('\n')], { type: 'text/csv' })); a.download = '家庭分群_代號.csv'; a.click(); } catch (err) { /* 不支援下載就只提示 */ } X.toast('已匯出 ' + rows.length + ' 筆家庭代號（不含個資）'); return; }
      if (t.dataset.psstep != null) { fx.step = Number(t.dataset.psstep); return X.hqRender(); }
      if (t.dataset.psrow) { fx.nes = fx.nes === t.dataset.psrow ? 'all' : t.dataset.psrow; return X.hqRender(); }
      if (t.dataset.psop) { const d = load(), v = t.dataset.psdo; if (v === 'undo') delete d.ops[t.dataset.psop]; else d.ops[t.dataset.psop] = v; save(d); if (v === 'draft') X.toast('已建立草稿，送到「系統設定 › 自動化」等店長核准'); return X.hqRender(); }
      if (t.matches('[data-ps-heat]')) return X.go ? X.go('heat') : null;
      if (t.matches('[data-ps-go]')) return X.go ? X.go(t.dataset.psGo) : null;
      if (t.matches('[data-psreset]')) { const d = load(); d.cfg = Object.assign({}, DEF); d.log.push({ at: new Date().toLocaleString('zh-TW', { hour12: false }), by: (X.me && X.me.name) || '總部', what: '全部回到預設', why: '回到預設' }); save(d); X.toast('已回到預設'); return X.hqRender(); }
      if (t.matches('[data-pssave]')) {
        const why = (document.querySelector('[data-pswhy]') || {}).value || ''; if (!why.trim()) { X.toast('請先寫修改原因'); return; }
        const d = load(), ch = [];
        document.querySelectorAll('[data-pscfg]').forEach(el => { const k = el.dataset.pscfg, v = k === 'refresh' ? el.value : Number(String(el.value).replace(/,/g, '')); if (k !== 'refresh' && (isNaN(v) || v < 0)) return; if (d.cfg[k] !== v) { ch.push((NAMES[k] ? NAMES[k][0] : 'LINE 數據更新頻率') + ' ' + d.cfg[k] + ' 改 ' + v); d.cfg[k] = v; } });
        if (!ch.length) { X.toast('沒有改動'); return; }
        d.log.push({ at: new Date().toLocaleString('zh-TW', { hour12: false }), by: (X.me && X.me.name) || '總部', what: ch.join('；'), why: why.trim() }); d.log = d.log.slice(-30); save(d); X.toast('已儲存'); return X.hqRender();
      }
    });
    document.addEventListener('change', e => { const t = e.target; if (!t.matches('select[data-psf]') || !t.closest('#view')) return; F()[t.dataset.psf] = t.value; X.hqRender(); });
    // 原「分群」頁保留，上方加一條連到九大流程成效
    const mo = new MutationObserver(() => { const v = document.getElementById('view'), ti = document.getElementById('title'); if (!v || !ti || ti.textContent.trim() !== '分群' || v.querySelector('[data-ps-link]')) return; const d = document.createElement('div'); d.className = 'panel'; d.dataset.psLink = '1'; d.style.cssText = 'padding:10px 16px;font-size:13px;display:flex;align-items:center;gap:10px'; d.innerHTML = 'RFM／NES 家庭分群細看已整合到「數據分析 › 九大流程成效」<button type="button" class="b" data-ps-go="psseg">前往家庭分群</button>'; v.prepend(d); });
    const vv = document.getElementById('view'); if (vv) mo.observe(vv, { childList: true });
    const css = document.createElement('style');
    css.textContent = '.psflt{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:12px 16px;font-size:13px}.psl{color:var(--muted)}.psu{display:inline-block;width:28px;text-align:left;margin-left:6px}.pschip{padding:4px 10px}.pschip.on{background:#8f5d8a;color:#fff;border-color:#8f5d8a}' +
      '.pstag{font-size:11px;padding:1px 6px;border-radius:4px;border:1px solid #c7a6c2;color:#8f5d8a;white-space:nowrap}.pstag.pstr{border-color:#2e7d4f;color:#2e7d4f}.pstag.pstn{border-color:#c9c6cc;color:#9a97a0}' +
      '.psh3{font-size:13px;font-weight:700;margin:12px 0 6px}.psh3 small{font-weight:400;color:var(--muted)}.psg7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}.pshc{padding:12px 14px;margin:0}' +
      '.psbig{font-size:24px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;margin-top:6px}.psbig small{font-size:12px;font-weight:500;margin-left:3px;color:var(--muted)}.pssub{font-size:11.5px;color:var(--muted)}' +
      '.psph{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:8px;margin:12px 0 4px;font-size:12.5px;text-align:center}.psph div{background:#f4eef3;border-radius:6px;padding:4px;color:#8f5d8a;font-weight:700}' +
      '.ps9{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:8px}.pscard{padding:12px;margin:0;text-align:left;display:flex;flex-direction:column;justify-content:flex-start;width:100%;cursor:pointer;font:inherit;color:inherit}.pscard.on{outline:2px solid #8f5d8a}' +
      '.psct{display:flex;align-items:center;gap:6px}.psct b{font-size:14px}.psn{width:22px;height:22px;border-radius:50%;background:#8f5d8a;color:#fff;font:700 12px sans-serif;display:inline-flex;align-items:center;justify-content:center;flex:none}' +
      '.psnx{font-size:11.5px;color:var(--muted);margin-top:6px;border-top:1px solid var(--line);padding-top:6px}' +
      '.psheat{width:100%;border-collapse:separate;border-spacing:3px;font-size:12.5px}.psheat th{color:var(--muted);font-weight:500}.psheat td{padding:6px 10px;font-variant-numeric:tabular-nums}.psheat tr[data-psrow]{cursor:pointer}.psheat tr.on td:first-child{color:#8f5d8a}' +
      '.psrow{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--line);font-size:13px}.psrow b{font-variant-numeric:tabular-nums}' +
      '.psq{display:grid;grid-template-columns:1fr 1fr;gap:8px}.psq>div{border:1px solid var(--line);border-radius:8px;padding:10px}.psop{border-bottom:1px solid var(--line);padding:8px 0}' +
      '.psrf{width:100%;border-collapse:separate;border-spacing:4px;font-size:12.5px}.psrf th{color:var(--muted);font-weight:500;white-space:nowrap}.psrf td{height:50px;text-align:center;border-radius:6px;cursor:default}.psrf td[data-psseg]{cursor:pointer}.psrf td b{font-size:15px}.psrf td div{font-size:10.5px;opacity:.85}.psrf td.on{outline:2.5px solid #8f5d8a}.psrfmt tr[data-psseg]{cursor:pointer}.psrfmt tr.on td{background:#f4eef3}' +
      '.pst{width:100%;border-collapse:collapse;font-size:12.5px}.pst th{color:var(--muted);font-weight:500;padding:4px}.pst td{border-top:1px solid var(--line);padding:6px 4px;vertical-align:middle}' +
      '@media (max-width:1100px){.ps9,.psph{grid-template-columns:repeat(3,minmax(0,1fr))}.psph div{grid-column:auto!important}.psg7{grid-template-columns:repeat(2,minmax(0,1fr))}}';
    document.head.appendChild(css);
  };
})();
