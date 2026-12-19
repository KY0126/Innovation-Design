// 揪居家｜S80 知識庫（KMS）：把「常見問題」升級——種類、可看角色、版本、出處、負責人；待補的問題請揪揪 AI 先寫草稿，
// 總部決定採用、修改後採用或不採用（AI 不能發布；決定記在 ai_suggestions，source＝kms_draft）。原本待補、全部條目、成效 3 個分頁與修改表單都保留。
(function () {
  const A = window.ADM80 = window.ADM80 || {};
  A.css(`.kh{display:none!important}.kmsu{margin:0 0 10px;font-size:13px;color:var(--muted)}.kmsu b{color:var(--ink);font-weight:500}
.kmsk{display:flex;align-items:center;gap:6px;margin:0 0 10px;flex-wrap:wrap}.kmsk .lb{color:var(--muted);font-size:13px;margin-right:4px}
.kmsk button{border:1px solid var(--line);border-radius:6px;padding:4px 10px;font-size:13px;background:var(--card)}.kmsk button[aria-pressed=true]{border:1.5px solid var(--ink);font-weight:700}.kmsk button span{color:var(--muted);margin-left:4px;font-weight:400}
#fqT td.id{white-space:nowrap}#fqT .nx{display:block;color:var(--muted);font-size:12px}
.kmsd{border:1px solid var(--line);border-radius:8px;padding:16px;margin-top:12px;background:var(--card)}.kmsd .dr{border:1px solid var(--line);border-radius:8px;padding:12px 14px;line-height:1.75;background:#fff}`);
  const E = A.esc;
  const KINDS = ['常見問題', '安裝手冊', '話術', '規則', '相容性'];
  const EXTRA = [
    { id: 'K1', kind: '安裝手冊', q: '浴室推拉門的感應器怎麼裝（夾式固定）', roles: '店員、師傅', ver: 'v1.0', src: '揪夜安施工手冊', owner: '吳師傅', nx: '2027/03/01', a: '推拉門不能黏貼時，改用夾式支架固定在門框，先量門框寬度。' },
    { id: 'K2', kind: '話術', q: '長輩說「不用裝」，怎麼回應', roles: '店員', ver: 'v1.1', src: '門市訓練', owner: '王小明', nx: '2027/02/01', a: '先問長輩晚上起床最不方便的事，再說明只是夜間照明，不會常常打擾。' },
    { id: 'K3', kind: '規則', q: '現場差異加價多少元內店員可以核准〔假設〕', roles: '店員、店長、師傅', ver: 'v1.0', src: '責任與權限矩陣 v1', owner: '張經理', nx: '2027/01/15', a: '500 元內店員核准，超過店長核准。' },
    { id: 'K4', kind: '相容性', q: '感應夜燈可以和 WiZ 球泡接同一個 Wi‑Fi 嗎', roles: '店員、師傅', ver: 'v1.0', src: '廠商規格', owner: '總部', nx: '2027/03/01', a: '可以，同一個 2.4GHz Wi‑Fi。' },
    { id: 'K5', kind: '安裝手冊', q: '免鑽孔安裝可以貼哪些牆面', roles: '店員、師傅', ver: 'v1.2', src: '揪夜安施工手冊', owner: '吳師傅', nx: '2027/03/01', a: '平滑的油漆牆與磁磚可貼；壁紙、粉牆改用夾式或插座式。' },
  ];
  const GAPS = [['浴室沒有插座，感應夜燈要怎麼裝', 5, '12/15 10:20'], ['長輩不想被拍照，評估要怎麼做', 3, '12/14 16:05']];
  const roleTxt = r => r === 'family' ? '家人' : r === 'advisor' ? '店員' : '家人、店員';
  A.initKMS = function (X) {
    const { V, LD, api, toast, hqRender } = X; const ST = A.state; const faq0 = V.faq;
    const kindOf = f => f.kind || '常見問題';
    const draft = q => {
      const F = (LD.faq && LD.faq.faq) || []; const ws = q.replace(/[，。？、]/g, ' ').split(/\s+|(?<=[一-龥])/).filter(x => x.length >= 1);
      const sc = f => ws.reduce((n, w) => n + ((f.q + (f.alias || '')).includes(w) ? 1 : 0), 0);
      const top = F.map(f => [sc(f), f]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
      const src = top.length ? top : EXTRA.slice(0, 3);
      const kind = /裝|固定|插座|牆|鑽/.test(q) ? '安裝手冊' : /不想|不要|拒絕/.test(q) ? '話術' : '常見問題';
      return { q, kind, roles: kind === '常見問題' ? '家人、店員' : '店員、師傅', text: /插座/.test(q) ? '床邊或浴室沒有插座時，改用電池型感應夜燈或夾式感應器，免鑽孔；實際位置由店員到府評估後確認。' : '先向長輩說明只拍空間、不拍人，取得本人同意後再拍；長輩不同意就改用門市口頭評估，由店員記錄。', reasons: src.map(f => '與既有條目「' + f.q + '」相關'), sources: src.map(f => ({ q: f.q })), conf: 72 };
    };
    V.faq = () => {
      let h = faq0(); if (!LD.faq) return h;
      const tab = LD.fqTab || 'all';
      const use = `<div class="kmsu">用到這些知識的地方：<b>家人 App 揪揪</b>｜<b>LINE 官方帳號</b>｜<b>店員手機</b>｜<b>師傅手機</b>（同一份知識，回答一致）</div>`;
      h = h.replace(/(<div class="fqh">[\s\S]*?<\/div>)/, '$1' + use);
      if (tab === 'all') {
        const F = LD.faq.faq; const cats = [...new Set(F.map(f => f.cat))]; const cat = cats.includes(LD.fqCat) ? LD.fqCat : cats[0];
        const catX = '評估與到府安裝'; const all = F.map(f => ({ id: f.id, cat: f.cat, q: f.q, alias: f.alias, kind: kindOf(f), roles: roleTxt(f.roles), ver: 'v1.0', src: f.source || '—', owner: f.updated_by || '總部', nx: '2027/01/15', hits: f.hits, up: f.up, down: f.down, st: f.status, real: 1 }))
          .concat(EXTRA.map(x => ({ id: x.id, cat: catX, q: x.q, alias: x.a, kind: x.kind, roles: x.roles, ver: x.ver, src: x.src, owner: x.owner, nx: x.nx, hits: 0, up: 0, down: 0, st: '上架', real: 0 })));
        const K = ST.kmK || '全部'; const cnt = k => all.filter(x => k === '全部' || x.kind === k).length;
        const kbar = `<div class="kmsk" role="group" aria-label="種類"><span class="lb">種類</span>${['全部', ...KINDS].map(k => `<button data-a80kk="${k}" aria-pressed="${k === K}">${k}<span>${cnt(k)}</span></button>`).join('')}</div>`;
        const tbl = `<table id="fqT"><tr><th>問題</th><th id="fqCatH" hidden>分類</th><th>種類</th><th>可看角色</th><th>版本</th><th>出處</th><th>負責人</th><th class="r">用到</th><th class="r">有幫助</th><th>狀態</th><th></th></tr>${all.map(f => `<tr class="${K !== '全部' && f.kind !== K ? 'kh' : ''}" data-fqrow="${E((f.q + ' ' + (f.alias || '')).toLowerCase())}" data-fqst="${E(f.st)}" data-fqc="${E(f.cat)}" ${f.cat === cat ? '' : 'hidden'}><td style="white-space:normal;min-width:180px">${E(f.q)}</td><td class="fqcc" hidden>${E(f.cat)}</td><td class="nw">${E(f.kind)}</td><td class="nw">${E(f.roles)}</td><td class="id">${f.ver}</td><td style="white-space:normal">${E(f.src)}</td><td class="nw">${E(f.owner)}<span class="nx">下次檢視 ${f.nx}</span></td><td class="r">${f.hits}</td><td class="r">${f.up}／${f.up + f.down}</td><td class="nw">${E(f.st)}</td><td class="r">${f.real ? `<button class="b" data-faqedit="${f.id}">修改</button>` : `<button class="b" data-a80kx="1">修改</button>`}</td></tr>`).join('')}</table>`;
        h = h.replace(/<table id="fqT">[\s\S]*?<\/table>/, tbl);
        h = h.replace('<div style="overflow-x:auto"><table id="fqT">', kbar + '<div style="overflow-x:auto"><table id="fqT">');
        h = h.replace(/(<span class="fqcc"[^>]*>)/g, '$1');
      }
      if (tab === 'gap') {
        const rows = LD.faq.gaps.map(g => [g.q, g.n, String(g.last).slice(5, 16)]);
        const seen = new Set(rows.map(r => r[0])); GAPS.forEach(g => { if (!seen.has(g[0])) rows.push(g); });
        const open = ST.kmDraft;
        const list = `<div class="panel">${X.LIVEH('待補｜揪問 AI 找不到依據的問題', '依被問次數排序；「補一條」自己寫，「AI 草稿」請揪揪先寫')}<div class="pb">${rows.map(r => `<div class="item"><span class="t"><b>${E(r[0])}</b><div class="s">被問 ${r[1]} 次｜最近 ${E(r[2])}</div></span><span style="display:flex;gap:8px"><button class="b" data-a80kd="${E(r[0])}">AI 草稿</button><button class="b" data-faqnew="${E(r[0])}">補一條</button></span></div>`).join('') || '<span class="c-mu">目前沒有，揪問 AI 都找得到依據</span>'}</div></div>`;
        let card = '';
        if (open) { const d = draft(open); card = `<div class="panel"><div class="ph">揪揪 AI 草稿｜${E(open)} <small>AI 只寫草稿，不能發布</small></div><div class="pb"><div class="dr"><b>草稿答案</b><textarea class="fld" id="a80kt" rows="4">${E(d.text)}</textarea></div>
<div class="kvl" style="margin-top:10px"><span>為什麼這樣寫</span><span>${d.reasons.map(E).join('；')}</span><span>建議種類</span><span>${d.kind}</span><span>可看角色</span><span>${d.roles}</span><span>出處</span><span>${d.sources.map(s => `<div>${E(s.q)}</div>`).join('')}</span><span>信心</span><span class="num">${d.conf}%</span></div>
<div class="v3btns"><button class="b" data-a80kdec="reject">不採用</button><button class="b" data-a80kdec="modify">修改後採用</button><button class="b pri" data-a80kdec="adopt">採用</button></div>
<div class="c-mu" style="font-size:13px;margin-top:8px">AI 不能發布，由總部決定；決定記在 ai_suggestions（source 為 kms_draft）；發布後版本＋1。</div></div></div>`; }
        h = h.replace(/<div class="panel"><div class="ph">待補[\s\S]*?(?=<div class="drw"|$)/, list + card);
      }
      return h;
    };
    document.addEventListener('click', async e => {
      const k = e.target.closest('[data-a80kk]'); if (k) { ST.kmK = k.dataset.a80kk; A.save(); hqRender(); return; }
      if (e.target.closest('[data-a80kx]')) { toast('這是示範條目，只有原有條目可以修改'); return; }
      const d = e.target.closest('[data-a80kd]'); if (d) { ST.kmDraft = d.dataset.a80kd; A.save(); hqRender(); return; }
      const b = e.target.closest('[data-a80kdec]'); if (!b) return; const dec = b.dataset.a80kdec; const q = ST.kmDraft; if (!q) return;
      const dr = draft(q); const txt = ((document.getElementById('a80kt') || {}).value || '').trim();
      if (dec === 'modify' && txt === dr.text) { toast('修改後採用要先改內容'); return; }
      try {
        await api('/admin/ai-suggestions', { method: 'POST', body: { source: 'kms_draft', kind: 'faq', target: q, field: 'answer', value: dr.text, reasons: dr.reasons, confidence: 0.72, decision: dec, final_value: dec === 'modify' ? txt : undefined } });
        if (dec !== 'reject') await api('/admin/faq', { method: 'POST', body: { cat: '評估與到府安裝', q, a: dec === 'modify' ? txt : dr.text, alias: '', source: 'AI 草稿｜總部採用', url: '', roles: dr.roles === '家人、店員' ? 'all' : 'advisor', status: '上架' } });
      } catch (er) { toast(er.message); return; }
      ST.kmDraft = null; A.save(); try { await X.loadLive('faq'); } catch (er) { }
      toast(dec === 'reject' ? '已記錄：不採用' : '已' + (dec === 'modify' ? '修改後採用' : '採用') + '，由總部發布，版本 v1.0'); hqRender();
    });
  };
})();
