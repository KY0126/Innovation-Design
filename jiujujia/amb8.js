// 揪居家｜S14 校園大使畫面（12/05 使用者定稿）：任務首頁、5 段拍攝模板、送審自動檢查、開團、我的團購、團購頁、成果
// 方案 A：大使開團，結帳與出貨都在全國電子；大使不經手貨款。載入順序：pilot7.js 之後；實用版不載入。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast, render } = J;
  const GR = '#2E7D4F';
  const chip = (t, c, bg) => `<span class="a8chip" style="color:${c || 'var(--ink)'};background:${bg || '#F4F2F0'}">${t}</span>`;
  if (!document.getElementById('a8css')) {
    const st = document.createElement('style'); st.id = 'a8css'; st.textContent = `
.a8chip{display:inline-block;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;white-space:nowrap}
.a8card{margin:10px 20px 0;background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.06);padding:14px}
.a8task{display:flex;gap:12px;align-items:center;width:calc(100% - 40px);text-align:left;border:0;font:inherit;color:inherit;cursor:pointer}
.a8task img{width:76px;height:76px;border-radius:12px;object-fit:cover;flex:none;background:#F4F2F0}
.a8stat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 20px 0;text-align:center}
.a8stat div{background:#fff;border-radius:14px;padding:10px 4px;box-shadow:0 1px 3px rgba(0,0,0,.06)}.a8stat b{font-size:1.35em;display:block}
.a8seg{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
.a8seg .n{flex:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#E6E1DD;font-weight:700;font-size:13px}
.a8seg.on .n{background:var(--brand);color:#fff}
.a8seg input{width:100%;box-sizing:border-box;margin-top:6px;height:38px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:inherit;font-size:14px}
.a8ck{display:flex;gap:8px;align-items:center;width:100%;padding:8px 0;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}
.a8ck i{width:20px;height:20px;border-radius:6px;flex:none;border:1.5px solid var(--muted);display:flex;align-items:center;justify-content:center;font-style:normal;color:#fff;font-size:13px}
.a8ck[aria-pressed="true"] i{background:var(--brand);border-color:var(--brand)}
.a8bar{height:10px;border-radius:5px;background:#E6E1DD;overflow:hidden;margin-top:6px}.a8bar i{display:block;height:100%;background:var(--brand)}
.a8row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line);font-size:.93em}.a8row:last-child{border-bottom:0}
.a8line{width:100%;min-height:46px;text-align:center;justify-content:center;display:flex;align-items:center;border-radius:23px;border:0;background:#06C755;color:#fff;font:inherit;font-weight:800;cursor:pointer}
.a8tabs{display:flex;gap:6px;margin:12px 20px 0}.a8tabs button{flex:1;padding:8px 0;border-radius:10px;font:inherit;font-weight:700;border:1px solid var(--line);background:#fff;cursor:pointer}.a8tabs button[aria-selected="true"]{background:var(--brand);color:#fff;border-color:var(--brand)}
.a8hero{margin:12px;height:150px;border-radius:16px;background:#EEE center/cover no-repeat;position:relative}.a8hero .a8chip{position:absolute;left:10px;top:10px}`;
    document.head.appendChild(st);
  }
  const SEG = [['痛點', '0～3 秒', '阿嬤半夜起床都摸黑走？'], ['示範', '3～10 秒', '人一經過就亮，不用找開關'], ['一句一個好處', '10～25 秒', '免鑽孔，租屋也能貼'], ['誠實說限制', '25～30 秒', '走道超過 5 公尺要多 1 顆'], ['留言關鍵字', '最後 3 秒', '留言「夜燈」LINE 傳團購給你']];
  const CK = [['a', '長輩本人同意拍攝（家人在場確認）'], ['b', '不拍長輩的臉，只拍設備與動線'], ['c', '不拍地址、門牌與窗外街景'], ['d', '不進臥室與浴室內部拍攝'], ['e', '影片與文案標「合作」'], ['f', '不寫「保證不會跌倒」這類保證效果'], ['g', '使用總部的留言關鍵字']];
  const TOP = [['t1', '夜裡起床的那 5 步：臥室到浴室怎麼亮'], ['t2', '門檻 2 公分也會絆倒：三種不鑽孔的改法']];
  const D = () => S.a8 || {};
  const load = async () => { S.a8 = await api('/amb/home'); };
  const isAmb = () => S.me && S.me.role === 'ambassador';
  const U3 = V.u3, LU3 = J.LOAD.u3;   // 家庭帳號進「校園大使短影音」沿用 stage2.js 的原畫面
  ['u1', 'ugb', 'ugbn', 'u3c'].forEach(v => { J.LOAD[v] = load; });
  J.LOAD.u0 = async () => { await load(); try { S.ambRef = await api('/ref/amb'); } catch (e) { S.ambRef = null; } };
  J.LOAD.u3 = async () => { if (isAmb()) return load(); if (LU3) return LU3(); };
  J.LOAD.ugbn = async () => { await load(); S.a8cfg = await api('/gb/cfg'); };
  const cur = () => (D().groups || []).find(g => g.status === '進行中');
  const daysLeft = g => Math.max(0, Math.ceil((new Date(g.ends.replace(' ', 'T')) - Date.now()) / 864e5));
  const shareUrl = id => location.origin + location.pathname + '?openExternalBrowser=1#gb=' + id;   // LINE 連結改用手機的瀏覽器開
  const loading = t => `${J.stf(t, false)}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;

  // ---------- S14-1 任務首頁 ----------
  V.u0 = () => {
    const d = D(); if (!d.cfg) return loading('任務');
    const c = d.cfg, g = cur(), v = (d.videos || [])[0], visit = (d.visits || [])[0];
    const prog = S.a8f ? S.a8f.segs.filter(Boolean).length : 0;
    const task = (img, t, sub, tag, go) => `<button class="a8card a8task" data-go="${go}"><img src="${img}" alt=""><span style="flex:1;min-width:0"><span style="display:flex;justify-content:space-between;gap:6px;align-items:center"><b>${t}</b>${tag}</span><span class="muted" style="display:block;font-size:.85em;margin-top:3px;line-height:1.55">${sub}</span></span></button>`;
    return `${J.stf('任務', false)}<div class="scroll">
      <div style="background:#fff;padding:14px 16px 12px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:12px"><img src="home/av/sis.png" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px #fff,0 0 0 4px var(--brand)">
        <span style="flex:1;min-width:0"><b style="font-size:1.08em">${esc(S.me.name)}｜校園大使</b><span class="muted" style="display:block;font-size:.83em">${esc(d.school)}｜推薦碼 <span style="white-space:nowrap">${esc(d.code)}</span></span></span>${J.LOAD.m0 ? '<button type="button" class="tag" data-mfam="1">切換到家人成員</button>' : ''}</div>
      <div class="muted" style="font-size:.8em;line-height:1.6;background:#fff;padding:0 16px 12px;border-bottom:1px solid var(--line);margin-top:-1px">家人在 App 會員中心「我的推薦碼」輸入，完成居家評估後家人得 $${((S.ref && S.ref.rules && S.ref.rules.amount) || (window.JJJREF ? window.JJJREF.rules().amount : 300)).toLocaleString()} 折價券｜已有 ${S.ambRef ? S.ambRef.records.length : 0} 位輸入、${S.ambRef ? S.ambRef.done : 0} 位完成評估</div>
      <div class="a8stat"><div><b>${(d.videos || []).length}</b><span class="muted" style="font-size:.8em">短影音</span></div><div><b>${g ? g.joined + '/' + g.min_n : '—'}</b><span class="muted" style="font-size:.8em">團購成團</span></div><div><b>${d.points.toLocaleString()}</b><span class="muted" style="font-size:.8em">點數</span></div></div>
      <div class="sec">本月任務</div>
      ${task('home/svc/amb.jpg', '拍一支揪夜安短影音', `照 5 段模板拍 15～60 秒；上架 +${c.pt_video} 點`, v && v.status === '審核中' ? chip('審核中') : prog ? chip(`進行中 ${prog}/5`, '#A3002E', '#FCE8EE') : chip('去拍'), 'u3')}
      ${task('pk/p_nightlight.jpg', g ? '我的團購：' + esc(g.title) : '開團：揪夜安商品', g ? `${g.min_n} 人成團，每人 ${g.disc / 10} 折；成團 +${c.pt_group} 點` : `${c.min} 人成團，每人 ${c.disc / 10} 折；結帳都在全國電子`, g ? chip(`${g.joined}/${g.min_n} 人`, '#fff', GR) : chip('開團'), g ? 'ugb' : 'ugbn')}
      ${task('home/tpl/A_3d.jpg', '陪同居家觀察', `陪家人量走道和門檻，確認後 +${c.pt_visit} 點`, visit ? chip(visit.status === '已確認' ? '已完成' : '待門市確認', visit.status === '已確認' ? GR : null, visit.status === '已確認' ? '#E8F3EC' : null) : chip('去做'), 'uvisit')}
      <div class="a8card" style="background:#F4F2F0;box-shadow:none"><b style="font-size:.95em">校園大使守則</b><div class="muted" style="font-size:.85em;line-height:1.7;margin-top:4px">影片和文案都標「合作」｜不寫保證效果｜不經手貨款，結帳都在全國電子｜點數固定，不抽成、不做個人排名</div></div>
      <div style="height:16px"></div></div>`;
  };

  // ---------- S14-2 拍攝模板與檢查 ----------
  const F = () => S.a8f || (S.a8f = { topic: '', segs: [0, 0, 0, 0, 0], subs: SEG.map(s => s[2]), ck: {}, file: '' });
  V.u3 = () => {
    if (!isAmb() && U3) return U3();
    const d = D(); if (!d.cfg) return loading('短影音｜拍攝模板');
    const f = F(), done = f.segs.filter(Boolean).length, all = CK.every(([k]) => f.ck[k]);
    return `${J.stf('短影音｜拍攝模板')}<div class="scroll">
      <div class="a8hero" style="background-image:url(home/svc/amb.jpg)">${chip('試點主題：臥室到浴室的夜間動線', '#fff', 'rgba(43,43,41,.82)')}</div>
      <div class="a8card"><b>本月主題（擇一）</b>${TOP.map(([k, t]) => `<button type="button" class="a8ck" data-a8top="${k}" aria-pressed="${f.topic === k}"><i>${f.topic === k ? '✓' : ''}</i>${t}</button>`).join('')}</div>
      <div class="a8card"><div style="display:flex;justify-content:space-between;align-items:center"><b>5 段結構</b><span class="muted" style="font-size:.85em">已拍 ${done}／5</span></div>
        ${SEG.map(([t, s, ex], i) => `<div class="a8seg ${f.segs[i] ? 'on' : ''}"><span class="n">${i + 1}</span><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;gap:8px"><b>${t}</b><span class="muted" style="font-size:.8em">${s}</span></div>
          <label class="muted" style="font-size:.82em;display:block;margin-top:2px">這段的字幕<input data-a8sub="${i}" value="${esc(f.subs[i])}" maxlength="40"></label></div>
          <button type="button" class="tag ${f.segs[i] ? 'ok' : ''}" data-a8seg="${i}" style="flex:none;align-self:flex-start">${f.segs[i] ? '已拍' : '標記已拍'}</button></div>`).join('')}</div>
      <div class="a8card"><b>拍攝前確認（7 項）</b>${CK.map(([k, t]) => `<button type="button" class="a8ck" data-a8ck="${k}" aria-pressed="${!!f.ck[k]}"><i>${f.ck[k] ? '✓' : ''}</i>${t}${k === 'g' ? `「${esc(d.cfg.keyword)}」` : ''}</button>`).join('')}</div>
      <div class="a8card"><b>影片檔</b><label class="muted" style="display:block;font-size:.88em;margin-top:6px">選擇剪好的影片（直式 9:16、15～60 秒）<input type="file" accept="video/*" id="a8file" style="display:block;margin-top:6px"></label>${f.file ? `<div style="margin-top:6px;font-size:.9em">已選：${esc(f.file)}</div>` : ''}</div>
      <div class="pad"><button class="btn" data-go="u3c" ${f.topic && done === 5 && all ? '' : 'disabled'}>下一步：送出前檢查</button>
      <div class="muted" style="text-align:center;font-size:.82em;margin-top:6px">${!f.topic ? '先選一個主題' : done < 5 ? '5 段都拍好再送出' : !all ? '7 項確認都要勾' : '自動檢查通過後送總部審核'}</div></div></div>`;
  };
  // ---------- S14-3 送審 ----------
  const autoCheck = f => {
    const L = f.subs.map(s => String(s || '').trim()), BAN = ['保證', '絕對不會', '一定不會', '百分之百', '100%', '治療', '根治'];
    const long = L.map((s, i) => [i, s.replace(/[\s，。、！？「」]/g, '').length]).filter(([, n]) => n > 14), bad = L.map((s, i) => [i, BAN.find(w => s.includes(w))]).filter(([, w]) => w);
    return [{ t: '5 段結構齊全', ok: f.segs.filter(Boolean).length === 5 }, { t: '字幕每句簡短（14 字以內）', ok: !long.length, m: long.length ? `第 ${long[0][0] + 1} 段字幕太長，請拆成兩句` : '' }, { t: '標示「合作」', ok: !!f.ck.e },
      { t: '沒有保證效果的字眼', ok: !bad.length, m: bad.length ? `第 ${bad[0][0] + 1} 段有「${bad[0][1]}」，請改成「晚上走得比較安心」這類說法` : '' }, { t: '看不到長輩的臉', ok: !!f.ck.b }];
  };
  V.u3c = () => {
    const d = D(); if (!d.cfg) return loading('上傳與送審');
    const v = (d.videos || [])[0], sent = S.a8sent && v, f = sent && S.a8last ? S.a8last : F(), A = autoCheck(f), ok = A.every(x => x.ok);
    const stepOn = sent ? (v.status === '已上架' ? 3 : 2) : 1;
    return `${J.stf('上傳與送審')}<div class="scroll">
      <div class="a8card" style="display:flex;gap:12px"><div style="width:96px;height:160px;border-radius:12px;background:#222 url(home/svc/amb.jpg) center/cover;flex:none"></div>
        <div style="min-width:0"><b>${esc((TOP.find(t => t[0] === f.topic) || ['', '短影音'])[1].split('：')[0])}</b><div class="muted" style="font-size:.85em;margin-top:4px;line-height:1.7">主題：${esc((TOP.find(t => t[0] === f.topic) || ['', ''])[1].split('：')[1] || '')}<br>關鍵字：${esc(d.cfg.keyword)}<br>${cur() ? '綁定團購：' + esc(cur().title) : '還沒開團（可以先送審）'}${f.file ? '<br>影片：' + esc(f.file) : ''}</div></div></div>
      <div class="a8card"><b>送出前自動檢查</b>${A.map(x => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div style="display:flex;justify-content:space-between;font-size:.93em"><span>${x.t}</span><b style="color:${x.ok ? GR : 'var(--brand)'}">${x.ok ? '通過' : '要修改'}</b></div>${x.m ? `<div style="font-size:.85em;color:#A3002E;margin-top:4px;background:#FCE8EE;border-radius:8px;padding:6px 8px">${esc(x.m)}</div>` : ''}</div>`).join('')}</div>
      <div class="a8card"><b>審核進度</b><div style="display:flex;justify-content:space-between;text-align:center;margin-top:10px">${['自動檢查', '總部審核', '可以發布'].map((t, i) => `<div style="flex:1"><b style="display:inline-block;width:26px;height:26px;line-height:26px;border-radius:50%;background:${i < stepOn ? 'var(--brand)' : '#E6E1DD'};color:${i < stepOn ? '#fff' : 'var(--ink)'};font-size:.8em">${i + 1}</b><div style="font-size:.8em;margin-top:4px">${t}</div></div>`).join('')}</div><div class="muted" style="font-size:.82em;margin-top:8px;text-align:center">總部通常 1 個工作天內回覆</div></div>
      <div class="pad">${sent ? `<button class="btn ghost" disabled style="opacity:.7">已送審，${esc(v.status)}</button>` : ok ? '<button class="btn" data-a8send="1">送總部審核</button>' : '<button class="btn" data-go="u3">回去修改字幕</button>'}</div></div>`;
  };

  // ---------- S14-4 開團 ----------
  V.ugbn = () => {
    const d = D(), C = S.a8cfg; if (!d.cfg || !C) return loading('開團｜選商品');
    const c = C.cfg, sel = S.a8sel || (S.a8sel = { light: 1, strip: 1 }), keys = Object.keys(sel).filter(k => sel[k]);
    const end = new Date(Date.now() + c.days * 864e5), md = x => `${x.getMonth() + 1}/${String(x.getDate()).padStart(2, '0')}`;
    return `${J.stf('開團｜選商品')}<div class="scroll">
      <div class="muted pad" style="font-size:.88em;padding-bottom:0">試點只開揪夜安的商品；成團後全團都拿團購價，結帳和發票都在全國電子</div>
      ${C.skus.map(p => `<button type="button" class="a8card a8task" data-a8sku="${p.sku}" aria-pressed="${!!sel[p.sku]}" style="padding:10px 14px"><img src="${p.img}" alt="" style="width:64px;height:64px"><span style="flex:1"><b>${esc(p.n)}</b><span class="muted" style="display:block;font-size:.85em">單買 $${p.price.toLocaleString()}｜團購 <b style="color:var(--brand)">$${Math.round(p.price * c.disc / 100).toLocaleString()}</b></span></span><span class="a8ck" style="width:auto;padding:0" aria-pressed="${!!sel[p.sku]}"><i>${sel[p.sku] ? '✓' : ''}</i></span></button>`).join('')}
      <div class="a8card"><b>團購設定</b>
        <div class="a8row"><span class="muted">成團人數</span><b>${c.min} 人（總部設定）</b></div><div class="a8row"><span class="muted">團購價</span><b>每人 ${c.disc / 10} 折</b></div>
        <div class="a8row"><span class="muted">開團期間</span><b>${md(new Date())}～${md(end)}，共 ${c.days} 天</b></div><div class="a8row"><span class="muted">取貨方式</span><b>宅配，或到民族店取貨</b></div>
        <div class="a8row"><span class="muted">留言關鍵字</span><b>${esc(c.keyword)}</b></div><div class="muted" style="font-size:.8em;margin-top:8px">賣家：全國電子股份有限公司（團購頁會寫統一編號）</div></div>
      <div class="pad"><button class="btn" data-a8open="1" ${keys.length ? '' : 'disabled'}>開團</button></div></div>`;
  };
  // ---------- S14-5 我的團購 ----------
  V.ugb = () => {
    const d = D(); if (!d.cfg) return loading('我的團購');
    const tab = S.a8tab || '進行中', L = (d.groups || []).filter(g => tab === '進行中' ? g.status === '進行中' : tab === '已成團' ? g.status === '已成團' : !/進行中|已成團/.test(g.status));
    const g = L[0];
    return `${J.stf('我的團購', false)}<div class="scroll">
      <div class="a8tabs" role="tablist">${['進行中', '已成團', '已結束'].map(t => `<button type="button" role="tab" data-a8tab="${t}" aria-selected="${t === tab}">${t}</button>`).join('')}</div>
      ${!L.length ? `<div class="a8card" style="text-align:center"><b>${tab === '進行中' ? '目前沒有進行中的團購' : '還沒有' + tab + '的團購'}</b>${tab === '進行中' ? '<div class="pad" style="padding-bottom:0"><button class="btn" data-go="ugbn">開團</button></div>' : ''}</div>`
        : L.map(g => `<div class="a8card"><div style="display:flex;gap:12px;align-items:center"><img src="${g.items[0] ? g.items[0].img : ''}" alt="" style="width:64px;height:64px;border-radius:12px;object-fit:cover"><div style="flex:1;min-width:0"><b>${esc(g.title)}</b><div class="muted" style="font-size:.85em">${g.items.map(i => esc(i.n)).join('＋')}｜團購 ${g.disc / 10} 折</div></div>${g.status === '進行中' ? chip('剩 ' + daysLeft(g) + ' 天', '#A3002E', '#FCE8EE') : chip(g.status, g.status === '已成團' ? GR : null, g.status === '已成團' ? '#E8F3EC' : null)}</div>
          <div style="display:flex;justify-content:space-between;font-size:.9em;margin-top:12px"><b>已 ${g.joined} 人參團</b><span class="muted">${g.joined >= g.min_n ? '已達成團人數' : '再 ' + (g.min_n - g.joined) + ' 人成團'}</span></div><div class="a8bar"><i style="width:${Math.min(100, Math.round(g.joined / g.min_n * 100))}%"></i></div>
          <div class="a8stat" style="margin:12px 0 0">${[[g.views.toLocaleString(), '影片觀看'], [g.comments, '留言「' + esc(g.keyword) + '」'], [g.joined, '參團訂單']].map(([n, t]) => `<div style="box-shadow:none;background:#F4F2F0"><b>${n}</b><span class="muted" style="font-size:.75em">${t}</span></div>`).join('')}</div></div>`).join('')}
      ${g && g.status === '進行中' ? `<div class="a8card"><b>分享團購</b><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
        <button type="button" class="a8line" data-a8line="${g.id}">用 LINE 傳給家人和朋友</button>
        <button type="button" class="btn ghost" data-a8ig="${g.id}">複製 IG 文案（含關鍵字和「合作」標示）</button>
        <button type="button" class="btn ghost" data-a8copy="${g.id}">複製團購連結</button>
        <button type="button" class="btn ghost" data-a8view="${g.id}">看家人打開的團購頁</button></div></div>
      <div class="a8card" style="background:#F4F2F0;box-shadow:none"><b style="font-size:.95em">留言「${esc(g.keyword)}」之後</b><div class="muted" style="font-size:.85em;line-height:1.7;margin-top:4px">自動回覆留言，並私訊加入揪居家 LINE 的連結；在 LINE 裡打開這個團購頁</div></div>` : ''}
      <div style="height:16px"></div></div>`;
  };
  // ---------- S14-7 成果 ----------
  V.u1 = () => {
    const d = D(); if (!d.cfg) return loading('成果');
    return `${J.stf('成果', false)}<div class="scroll">
      <div class="a8card"><div style="display:flex;justify-content:space-between;align-items:center"><span><span class="muted" style="font-size:.85em">目前點數</span><div style="font-size:1.9em;font-weight:800">${d.points.toLocaleString()}</div></span>${chip('可換門市折價券', '#A3002E', '#FCE8EE')}</div><div class="muted" style="font-size:.8em;margin-top:4px">獎勵用點數和折價券發放；點數規則由總部統一設定</div></div>
      <div class="a8card"><b>點數紀錄</b>${d.log.length ? d.log.map(x => `<div class="a8row"><span><span class="muted" style="font-size:.8em">${esc(String(x.d).slice(5, 10).replace('-', '/'))}</span><br>${esc(x.t)}</span><span style="text-align:right;flex:none"><b style="color:${x.s === '已入帳' ? 'var(--brand)' : 'var(--muted)'}">+${x.p}</b><br><span class="muted" style="font-size:.75em">${esc(x.s)}</span></span></div>`).join('') : '<div class="muted" style="margin-top:6px">還沒有點數紀錄</div>'}</div>
      <div class="a8card"><b>我的影片</b>${d.videos.length ? d.videos.map(v => `<div class="a8row"><span style="display:flex;gap:10px;align-items:center"><span style="width:40px;height:60px;border-radius:8px;background:#222 url(home/svc/amb.jpg) center/cover;flex:none"></span><span><b>${esc(v.topic || '短影音')}</b><br><span class="muted" style="font-size:.8em">${esc(String(v.created_at).slice(5, 16))}${v.review_note ? '｜' + esc(v.review_note) : ''}</span></span></span>${chip(v.status, v.status === '已上架' ? GR : null, v.status === '已上架' ? '#E8F3EC' : null)}</div>`).join('') : '<div class="muted" style="margin-top:6px">還沒有送審的影片</div>'}</div>
      <div class="a8card"><b>居家觀察</b>${d.visits.length ? d.visits.map(v => `<div class="a8row"><span><b>${esc(v.family)}</b><br><span class="muted" style="font-size:.8em">${esc(String(v.created_at).slice(5, 16))}${v.note ? '｜' + esc(v.note) : ''}</span></span>${chip(v.status, v.status === '已確認' ? GR : null, v.status === '已確認' ? '#E8F3EC' : null)}</div>`).join('') : '<div class="muted" style="margin-top:6px">還沒有</div>'}</div>
      <div style="height:16px"></div></div>`;
  };

  // ---------- S14-6 團購頁（家人從 LINE 打開） ----------
  J.LOAD.gb = async () => { S.gbd = await api('/gb/' + (S.gbId || 1), { noGate: true }); };
  V.gb = () => {
    const R = S.gbd; if (!R) return `${J.hdr('揪居家｜團購')}<div class="scroll"><div class="card muted" style="margin-top:12px">載入中…</div></div>`;
    const g = R.gb, mine = R.mine, fam = S.me && S.me.role === 'family', end = String(g.ends).slice(5, 10).replace('-', '/');
    const pick = S.gbPick || '民族店取貨';
    return `${J.hdr('揪居家｜團購')}<div class="scroll">
      <div class="a8hero" style="height:200px;background-image:url(${g.items[0] ? g.items[0].img : ''})">${chip('合作｜校園大使' + esc(g.amb) + '推薦', '#fff', 'rgba(43,43,41,.82)')}</div>
      <div class="pad" style="padding-top:0"><b style="font-size:1.2em">${esc(g.title)}</b><div class="muted" style="font-size:.88em;margin-top:2px">${g.items.map(i => esc(i.n) + ' ×1').join('＋')}</div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-top:6px;flex-wrap:wrap"><b style="font-size:1.6em;color:var(--brand)">$${g.price.toLocaleString()}</b><span class="muted" style="text-decoration:line-through">$${g.list.toLocaleString()}</span>${chip('成團價 ' + g.disc / 10 + ' 折', '#A3002E', '#FCE8EE')}</div></div>
      <div class="a8card" style="margin-top:0"><div style="display:flex;justify-content:space-between;font-size:.9em"><b>${g.joined}／${g.min_n} 人</b><span class="muted">${g.status === '進行中' ? '剩 ' + daysLeft(g) + ' 天｜' + end + ' 截止' : esc(g.status)}</span></div><div class="a8bar"><i style="width:${Math.min(100, Math.round(g.joined / g.min_n * 100))}%"></i></div><div class="muted" style="font-size:.85em;margin-top:8px">沒成團就不扣款，也不出貨</div></div>
      <div class="a8card"><div class="a8row"><span class="muted">取貨</span><span>${mine ? esc(mine.pickup) : ['民族店取貨', '宅配'].map(p => `<button type="button" class="tag ${pick === p ? 'ok' : ''}" data-gbpick="${p}" style="margin-left:6px">${p === '民族店取貨' ? '到高雄民族店取貨' : '宅配'}</button>`).join('')}</span></div>
        <div class="a8row"><span class="muted">付款</span><span>成團後在全國電子線上購物結帳</span></div><div class="a8row"><span class="muted">退貨</span><span>到貨 7 天內可退</span></div>
        <div class="muted" style="font-size:.8em;padding-top:8px">賣家：${esc(R.seller.name)}｜統一編號 ○○○○○○○○（示意）｜${esc(R.seller.note)}</div></div>
      <div class="pad">${mine ? `<button class="btn ghost" disabled style="opacity:.75">${esc(mine.status)}</button>${mine.status === '已參團' ? '<button class="btn ghost" data-gbleave="1" style="margin-top:8px">取消參團</button>' : mine.status === '已成團，待結帳' ? '<button class="btn" data-go="eshop" style="margin-top:8px">去線上購物結帳</button>' : ''}`
        : g.status !== '進行中' ? `<button class="btn ghost" disabled>這團${esc(g.status)}</button>` : fam ? '<button class="btn" data-gbjoin="1">參加團購</button>' : S.me ? '<div class="muted" style="text-align:center">家庭帳號才能參團</div>' : '<button class="btn" data-a="demoSheet">登入後參加團購</button>'}
        <button class="btn ghost" data-go="${fam ? 'home' : 'x0'}" style="margin-top:8px">先加入我家，晚點再買</button></div></div>`;
  };
  // LINE 打開 app.html#gb=1：登入後直接到團購頁
  // LINE 打開 app.html#gb=1：先登入（未登入會在登入頁），登入後直接到這一團
  let deep = null, dT = null, keep = null;
  const readGb = () => { const m = /#gb=(\d+)/.exec(location.hash); deep = m ? +m[1] : null; };
  const ready = v => S.me && S.me.role && !/^(login|staffLogin|register|fgpw|boot)$/.test(v || '') && (S.me.role !== 'family' || S.hh);
  const openGb = () => { const id = deep; deep = null; if (!id) return; S.gbId = id; setTimeout(() => { S.stack = [S.stack[0] || 'home', 'gb']; J.LOAD.gb().then(render).catch(() => { }); }, 0); };
  readGb(); window.addEventListener('hashchange', () => { readGb(); if (deep && ready(S.stack[S.stack.length - 1])) openGb(); });
  (window.JJJHOOKS = window.JJJHOOKS || []).push(() => {
    // 登入流程最後會把畫面設回首頁；連結打開後 5 秒內、使用者還沒點畫面，被設回首頁就再換回來
    if (keep && Date.now() < keep.until && S.stack.length === 1 && S.stack[0] !== 'gb') { deep = keep.d; keep = null; }
    if (!deep) return; clearTimeout(dT); dT = setTimeout(() => { if (deep && ready(S.stack[S.stack.length - 1])) { keep = { d: deep, until: Date.now() + 5000 }; openGb(); } }, 300);
  });
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => { keep = null; }, true));
  document.getElementById('view').addEventListener('input', e => { const t = e.target.closest('[data-a8sub]'); if (t) F().subs[+t.dataset.a8sub] = t.value; });
  document.getElementById('view').addEventListener('change', e => { if (e.target.id === 'a8file' && e.target.files[0]) { F().file = e.target.files[0].name; render(); } });
  document.getElementById('view').addEventListener('click', async e => {
    const t = e.target.closest('[data-a8top],[data-a8seg],[data-a8ck],[data-a8send],[data-a8sku],[data-a8open],[data-a8tab],[data-a8line],[data-a8ig],[data-a8copy],[data-a8view],[data-gbjoin],[data-gbleave],[data-gbpick]'); if (!t || t.disabled) return;
    e.stopPropagation(); const d = t.dataset, f = F();
    if (d.a8top) { f.topic = d.a8top; render(); }
    else if (d.a8seg !== undefined) { f.segs[+d.a8seg] = f.segs[+d.a8seg] ? 0 : 1; render(); }
    else if (d.a8ck) { f.ck[d.a8ck] = !f.ck[d.a8ck]; render(); }
    else if (d.a8send) {
      try { await api('/amb/clips', { method: 'POST', body: { topic: (TOP.find(x => x[0] === f.topic) || ['', ''])[1], segs: f.segs, subs: f.subs, checks: f.ck, file: f.file } }); S.a8sent = 1; S.a8last = JSON.parse(JSON.stringify(f)); S.a8f = null; await load(); render(); toast('已送總部審核'); } catch (er) { toast(er.message); }
    } else if (d.a8sku) { S.a8sel[d.a8sku] = !S.a8sel[d.a8sku]; render(); }
    else if (d.a8open) {
      try { await api('/gb', { method: 'POST', body: { skus: Object.keys(S.a8sel).filter(k => S.a8sel[k]) } }); await load(); S.a8tab = '進行中'; S.stack = ['ugb']; render(); toast('已開團，分享給家人和朋友吧'); } catch (er) { toast(er.message); }
    } else if (d.a8tab) { S.a8tab = d.a8tab; render(); }
    else if (d.a8line) { const g = (D().groups || []).find(x => x.id === +d.a8line); window.open('https://line.me/R/share?text=' + encodeURIComponent(`【合作】揪夜安團購｜${g.title} ${g.min_n} 人成團 ${g.disc / 10} 折，${String(g.ends).slice(5, 10).replace('-', '/')} 截止 ${shareUrl(g.id)}`), '_blank', 'noopener'); }
    else if (d.a8ig || d.a8copy) {
      const g = (D().groups || []).find(x => x.id === +(d.a8ig || d.a8copy));
      const txt = d.a8ig ? `【合作】阿嬤半夜起床都摸黑走？\n✓ 人一經過就亮，不用找開關\n✓ 免鑽孔，租屋也能貼\n✓ 走道超過 5 公尺要多 1 顆\n${g.min_n} 人成團 ${g.disc / 10} 折，結帳與出貨由全國電子處理\n💬 留言「${g.keyword}」，LINE 傳團購給你\n#揪居家 #揪夜安 #合作` : shareUrl(g.id);
      try { await navigator.clipboard.writeText(txt); toast(d.a8ig ? '已複製 IG 文案' : '已複製團購連結'); } catch (er) { toast('請長按選取文字複製'); }
    } else if (d.a8view) { S.gbId = +d.a8view; S.stack.push('gb'); await J.LOAD.gb(); render(); }
    else if (d.gbpick) { S.gbPick = d.gbpick; render(); }
    else if (d.gbjoin) { try { const r = await api('/gb/' + S.gbId + '/join', { method: 'POST', body: { pickup: S.gbPick === '宅配' ? '宅配' : '民族店取貨' } }); await J.LOAD.gb(); render(); toast(r.formed ? '成團了！請到線上購物結帳' : '已參團，成團後通知你結帳'); } catch (er) { toast(er.message); } }
    else if (d.gbleave) { try { await api('/gb/' + S.gbId + '/leave', { method: 'POST' }); await J.LOAD.gb(); render(); toast('已取消參團'); } catch (er) { toast(er.message); } }
  }, true);
})();
