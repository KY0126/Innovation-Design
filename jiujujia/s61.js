// 揪居家｜S61 冬季親子活動「一日小師傅」＋S57 預約頁「已自動套用」（2026/12/13 使用者確認示意 S61 v3、S57 C 案）
// 家人 App：最新 › 當期活動 › 門市活動卡 › 活動詳情（kid）› 報名資料（kidf）› 會員中心 › 我的活動（kidmy）
// 資料在 store12.js（/api/kid…、/api/home/coupons）；門市店員報到後發 $399 折價券、證書開放、周邊好禮「參加門市活動」完成。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { V, S, api, esc, toast } = J;
  const render = () => J.render(), go = v => J.go(v);
  const IMG = n => `home/kid/62_親子活動_${n}.jpg`;
  const $ = n => '$' + Number(n || 0).toLocaleString();
  const css = document.createElement('style');
  css.textContent = `.kdhero{position:relative;background:#F6EEE6}.kdhero img{width:100%;display:block}.kdhero .ht{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:38%}
.kdhero small{display:block;color:#D4003C;font-size:12px;font-weight:700}.kdhero b{display:block;font-size:17px;line-height:1.25;color:#2B2B2B}.kdhero b.r{color:#D4003C}.kdhero span{display:block;font-size:10.5px;color:#5B5550;margin-top:6px;line-height:1.5}
.kdkv{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:7px 0;border-top:1px solid #F0ECE8}.kdkv:first-child{border:0}.kdkv span:first-child{color:#6B6560;flex:none}.kdkv span:last-child{text-align:right}
.kdsec{font-weight:700;font-size:15px;margin:2px 0 8px}
.kdroles{display:flex;gap:8px}.kdrole{flex:1;border:1.5px solid #E8E4E0;border-radius:12px;overflow:hidden;text-align:center;font:inherit;font-size:13px;padding:0 0 8px;background:#fff;color:inherit;cursor:pointer}.kdrole[aria-pressed=true]{border-color:#D4003C;box-shadow:0 0 0 1px #D4003C inset}.kdrole img{width:100%;display:block;aspect-ratio:1/1;object-fit:cover}.kdrole b{display:block;font-size:14px;margin-top:6px}
.kdst{display:flex;border-bottom:1px solid var(--line);margin:0 0 8px}.kdst button{flex:1;border:0;background:none;font:inherit;font-size:14px;color:#888;padding:8px 0;border-bottom:2px solid transparent;cursor:pointer}.kdst button[aria-selected=true]{color:#222;font-weight:700;border-bottom-color:#D4003C}
.kdses{display:flex;flex-direction:column;gap:6px}.kds{display:flex;justify-content:space-between;align-items:center;border:1.5px solid #E8E4E0;border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;background:#fff;color:inherit;text-align:left;cursor:pointer}.kds[aria-pressed=true]{border-color:#D4003C}.kds small{color:#6B6560;flex:none}.kds.full{opacity:.55}
.kdnote{background:#FFF8E6;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.55;color:#5B4A1A}
.kdf label{display:block;font-size:13px;color:#6B6560;margin-top:10px}.kdf label:first-of-type{margin-top:0}
.kdqr{display:flex;gap:12px;align-items:center;margin-top:10px}.kdqr svg{width:110px;height:110px;flex:none}
.kdtg{font-size:12.5px;color:#2E7D4F;font-weight:700}.kdtg.w{color:#8A5A00}.kdtg.g{color:#888}
.kdcert{position:relative}.kdcert img{width:100%;display:block;border-radius:8px}.kdcert .t{position:absolute;left:0;right:0;top:34%;text-align:center}.kdcert .t b{display:block;font-size:17px;color:#8A1C2B}.kdcert .t span{font-size:12px;color:#555}
.kdtake{display:flex;gap:10px;align-items:center}.kdtake img{width:72px;height:72px;border-radius:10px;border:1px solid #eee;object-fit:cover;flex:none}
.kdlink{display:block;border:0;background:none;font:inherit;color:#1F4E86;font-size:13.5px;padding:8px 0 0;min-height:40px;cursor:pointer;text-align:left}
.cpauto{display:flex;justify-content:space-between;gap:10px;margin:12px 20px 0;padding:10px 14px;border:1px dashed #E7B9C5;border-radius:10px;background:#fff;font-size:14px}.cpauto b{color:#D4003C;flex:none}`;
  document.head.appendChild(css);

  // ---------- 資料 ----------
  const load = async () => { S.kid = await api('/kid'); };
  const cur = () => { const D = S.kid; if (!D) return null; return D.regs.find(r => r.status !== '已取消' && r.status !== '未抽中') || null; };
  J.kidDone = () => { const D = S.kid; const r = D && D.regs.find(x => x.status === '已報到'); if (!r) return null; const d = new Date(String(r.checked_in_at).replace(' ', 'T')); return (d.getMonth() + 1) + '/' + d.getDate(); };
  const F = () => (S.kidF = S.kidF || { role: '小小點燈師', sid: null, store: 'Digital City 高雄民族店', nick: '', age: '', ht: '', allergy: '' });
  const qr = seed => { let s = seed * 7919 + 13; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, N = 25, c = 6, cells = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const ax = x < 7 ? x : x - (N - 7), ay = y < 7 ? y : y - (N - 7), fin = (x < 7 || x >= N - 7) && (y < 7 || y >= N - 7) && !(x >= N - 7 && y >= N - 7);
      const on = fin ? (ax === 0 || ax === 6 || ay === 0 || ay === 6 || (ax >= 2 && ax <= 4 && ay >= 2 && ay <= 4)) : rnd() > .52; if (on) cells.push(`<rect x="${x * c}" y="${y * c}" width="${c}" height="${c}"/>`); }
    return `<svg viewBox="0 0 ${N * c} ${N * c}" role="img" aria-label="報到 QR Code（示意）" fill="#1F1A1A">${cells.join('')}</svg>`; };
  const dLong = s => String(s || '').slice(0, 10).replace(/-/g, '/');

  // ---------- ① 活動詳情 ----------
  V.kid = () => {
    const D = S.kid, f = F();
    const hero = `<div class="kdhero"><img src="${IMG('封面_v2')}" alt="冬季親子活動一日小師傅：小朋友和門市店員一起幫揪揪的家裝夜燈"><div class="ht"><small>＝ 門市活動 ＝</small><b>冬季親子活動</b><b class="r">一日小師傅</b><span>2027/01/09～01/24<br>高雄民族店<br>高雄澄清店</span></div></div>`;
    if (!D) return `${J.hdr('活動詳情')}<div class="scroll" style="padding-top:0">${hero}<div class="card muted">載入中…</div></div>`;
    const mine = cur(), SS = D.sessions.filter(s => s.store === f.store), stores = [...new Set(D.sessions.map(s => s.store))];
    const kv = (k, v, red) => `<div class="kdkv"><span>${k}</span><span${red ? ' style="color:#D4003C;font-weight:700"' : ''}>${v}</span></div>`;
    const ok = f.role && f.sid && !mine;
    return `${J.hdr('活動詳情')}<div class="scroll" style="padding-top:0">${hero}
      <div class="card"><div class="muted" style="font-size:13.5px;line-height:1.6">陪孩子在門市幫揪揪的家裝夜燈、貼止滑墊，帶回證書和冬季收藏模型。</div><div style="margin-top:8px">
        ${kv('對象', '3 歲以上學齡前，身高約 120 公分以內')}${kv('時間', '全程約 40 分鐘，每站 8 分鐘內')}${kv('大人陪同', '插電、加熱、按鍵由大人做')}${kv('報名費', `${$(D.fee)}（含證書、收藏模型）`)}${kv('當天送', `${$(D.gift)} 折價券`, 1)}${kv('公益', `每位提撥 ${$(D.donate)} 捐社區送暖`)}</div></div>
      <div class="card"><div class="kdsec">選一個角色</div><div class="kdroles">
        <button type="button" class="kdrole" data-kd="role|小小點燈師" aria-pressed="${f.role === '小小點燈師'}"><img src="${IMG('角色_點燈師_v1')}" alt="小小點燈師"><b>小小點燈師</b>把夜燈裝在牆面低處</button>
        <button type="button" class="kdrole" data-kd="role|小小防滑檢查員" aria-pressed="${f.role === '小小防滑檢查員'}"><img src="${IMG('角色_檢查員_v1')}" alt="小小防滑檢查員"><b>小小防滑檢查員</b>找出會滑的地方貼止滑墊</button></div></div>
      <div class="card"><div class="kdsec">選門市場次</div><div class="kdst" role="tablist">${stores.map(s => `<button type="button" role="tab" data-kd="store|${esc(s)}" aria-selected="${f.store === s}">${esc(s.replace(/^Digital City\s*/, ''))}</button>`).join('')}</div>
        <div class="kdses">${SS.map(s => `<button type="button" class="kds${s.full ? ' full' : ''}" data-kd="ses|${s.id}" data-kdsid="${s.id}" aria-pressed="${f.sid === s.id}"><span>${esc(s.store_short)}｜${esc(s.label)}</span><small>${s.full ? '已額滿，可候補' : `剩 ${s.left} 組`}</small></button>`).join('')}</div>
        <div class="muted" style="margin-top:8px;font-size:13px">名額多時抽籤，1/05 公布；沒抽中不收費。</div></div>
      <div class="card kdnote">報名費等值回饋：當天送 ${$(D.gift)} 折價券，限揪夜安組合包、${D.days} 天內使用。<br>完成算周邊好禮第 10 項任務｜點心與成品由合作夥伴提供</div>
      <div class="s54bar" data-s54bar="1"><div class="s54bl"><b>${$(D.fee)}</b>／組，送 ${$(D.gift)} 折價券</div>${mine ? '<button type="button" class="btn" data-go="kidmy">看我的活動</button>' : `<button type="button" class="btn" data-kd="next" ${ok ? '' : 'disabled'}>下一步：填資料</button>`}</div></div>`;
  };
  J.LOAD.kid = load;

  // ---------- ② 報名資料 ----------
  V.kidf = () => {
    const D = S.kid, f = F(); if (!D) return `${J.hdr('報名資料')}<div class="scroll"><div class="card muted">載入中…</div></div>`;
    const s = D.sessions.find(x => x.id === f.sid), me = D.me || {}, ph = String((S.me && S.me.phone) || me.phone || '0912000678').replace(/\D/g, '');
    const kv = (k, v) => `<div class="kdkv"><span>${k}</span><span>${v}</span></div>`;
    return `${J.hdr('報名資料')}<div class="scroll" style="padding-top:8px">${J.stepper(['選角色', '選場次', '填資料', '抽籤'], 2)}
      <div class="card kdf"><div class="kdsec">小朋友</div>
        <label for="kdNick">小名（印在證書上）</label><input class="fld" id="kdNick" data-kdi="nick" maxlength="8" placeholder="例：小安" value="${esc(f.nick)}">
        <label for="kdAge">年齡</label><select class="fld" id="kdAge" data-kdi="age"><option value="">請選擇</option>${[3, 4, 5, 6].map(a => `<option value="${a}" ${+f.age === a ? 'selected' : ''}>${a} 歲</option>`).join('')}</select>
        <label for="kdHt">身高（公分）</label><input class="fld" id="kdHt" data-kdi="ht" inputmode="numeric" maxlength="3" placeholder="例：105" value="${esc(f.ht)}">
        <label for="kdAl">過敏食物（點心用）</label><input class="fld" id="kdAl" data-kdi="allergy" maxlength="30" placeholder="沒有就填「無」" value="${esc(f.allergy)}"></div>
      <div class="card kdf"><div class="kdsec">陪同大人</div><input class="fld" value="${esc(me.name || (S.me && S.me.name) || '')}（帶入會員資料）" readonly aria-label="陪同大人"><input class="fld" value="${esc(ph.length >= 10 ? ph.slice(0, 4) + '-***-' + ph.slice(-3) : '帶入會員手機')}" readonly aria-label="陪同大人手機" style="margin-top:8px"></div>
      <div class="card kdnote">現場有點心，請先填過敏食物；身高超過 120 公分可報名，但體驗背心可能不合身。</div>
      <div class="card">${kv('角色', esc(f.role))}${kv('場次', s ? esc(s.store_short + '｜' + s.label) : '—')}${kv('報名費', `${$(D.fee)}，抽中後付款`)}${kv('當天送', `${$(D.gift)} 折價券（揪夜安組合包）`)}${s && s.full ? kv('狀態', '已額滿，送出後列入候補') : ''}</div>
      <div class="s54bar" data-s54bar="1"><div class="s54bl" style="font-size:13px">送出後 1/05 公布結果</div><button type="button" class="btn" data-kd="send">送出報名</button></div></div>`;
  };
  J.LOAD.kidf = async () => { if (!S.kid) await load(); };

  // ---------- ③ 會員中心 › 我的活動 ----------
  const TAG = { 報名: ['已報名｜1/05 公布抽籤結果', 'w'], 候補: ['候補中｜有人取消就通知你', 'w'], 抽中: ['已抽中｜已付款', ''], 已報到: ['已報到｜活動完成', ''], 已取消: ['已取消｜已全額退費', 'g'], 未抽中: ['沒抽中｜不收費', 'g'] };
  V.kidmy = () => {
    const D = S.kid; if (!D) return `${J.hdr('我的活動')}<div class="scroll"><div class="card muted">載入中…</div></div>`;
    const r = cur() || D.regs[0];
    if (!r) return `${J.hdr('我的活動')}<div class="scroll"><div class="card"><b>還沒有報名的活動</b><div class="muted" style="font-size:13.5px;margin:6px 0 12px">冬季親子活動「一日小師傅」1/09 起在高雄民族店、高雄澄清店舉行。</div><button type="button" class="btn" data-go="kid">看活動詳情</button></div></div>`;
    const s = r.session || {}, st = r.status, [tg, tc] = TAG[st] || [st, ''], done = st === '已報到', won = st === '抽中' || done;
    const step = won ? 4 : 3, day = dLong(s.starts_at);
    return `${J.hdr('我的活動')}<div class="scroll" style="padding-top:8px">${J.stepper(['選角色', '選場次', '填資料', '抽籤'], step)}
      <div class="card" data-kdreg="${r.id}" data-kdst="${esc(st)}"><div class="kdtg ${tc}">${esc(tg)}</div><h2 style="margin:4px 0 4px;font-size:19px">${esc(D.title)}</h2>
        <div class="muted" style="font-size:13.5px;line-height:1.6">${esc(s.store_short || '')}｜${esc(day)}（${esc((s.label || '').replace(/^.*（|）.*$/g, ''))}）${esc(s.time || '')}<br>角色：${esc(r.role)}｜1 大 1 小｜小朋友：${esc(r.child_nick || '')}</div>
        ${st === '抽中' ? `<div class="kdqr">${qr(r.id)}<div class="muted" style="font-size:13.5px;line-height:1.7">報到時給店員掃<br>請提早 10 分鐘到<br><b style="color:#222" data-kdcode>報到碼 ${esc(r.checkin_code)}</b></div></div>` : ''}
        ${done ? `<div class="muted" style="font-size:13.5px;margin-top:8px">${esc(dLong(r.checked_in_at))} ${esc(String(r.checked_in_at).slice(11, 16))} 已報到｜報到碼 ${esc(r.checkin_code)}</div>` : ''}
        ${st === '報名' ? '<button type="button" class="btn ghost" data-kd="draw" style="margin-top:12px">示範：1/05 公布抽籤結果（抽中並付款）</button>' : ''}</div>
      <div class="card"><div class="kdsec">當天會帶回家</div><div class="kdtake"><img src="${IMG('收藏模型_冬季_v1')}" alt="揪揪冬季收藏模型"><div class="muted" style="font-size:13px;line-height:1.7">揪揪冬季收藏模型 ×1<br>${done && r.coupon ? `<b style="color:#D4003C">${$(r.coupon.amount)} 折價券</b>（已放進會員中心 › 折價券，限揪夜安組合包，到期 ${esc(r.coupon.expires)}）` : `<b style="color:#D4003C">${$(D.gift)} 折價券</b>（報到後自動放進會員中心 › 折價券，限揪夜安組合包、${D.days} 天內）`}<br>電子證書（${done ? '已開放，在下方' : '完成後出現在這裡'}）<br>合作夥伴點心</div></div>
        ${done && r.coupon ? '<button type="button" class="kdlink" data-go="cpn">看我的折價券 ›</button>' : ''}</div>
      <div class="card" data-kdcert="${done ? 'on' : 'pre'}"><div class="kdsec">${done ? '電子證書' : '完成後的電子證書（示意）'}</div><div class="kdcert"><img src="${IMG('證書底圖_v2')}" alt="結業證書底圖"><div class="t"><b>${esc(r.role)} 結業證書</b><span>${esc(r.child_nick || '')}｜${esc(day)}｜${esc(s.store_short || '')}</span></div></div></div>
      ${['報名', '候補', '抽中'].includes(st) ? `<div class="card" style="padding:10px 14px"><div class="muted" style="font-size:13.5px">不能來？1/07 前取消全額退費</div><button type="button" class="kdlink" data-kd="cancel">取消報名</button></div>` : ''}
      ${['已取消', '未抽中'].includes(st) ? '<div class="card"><button type="button" class="btn" data-go="kid">重新報名</button></div>' : ''}</div>`;
  };
  J.LOAD.kidmy = load;
  // 周邊好禮：任務「參加門市活動」看報到紀錄
  const LG = J.LOAD.gift; J.LOAD.gift = async () => { if (LG) await LG(); try { await load(); } catch (e) { } };

  // ---------- 事件 ----------
  document.getElementById('view').addEventListener('input', e => { const k = e.target && e.target.dataset && e.target.dataset.kdi; if (k) F()[k] = e.target.value; });
  document.getElementById('view').addEventListener('change', e => { const k = e.target && e.target.dataset && e.target.dataset.kdi; if (k) F()[k] = e.target.value; });
  document.getElementById('view').addEventListener('click', async e => {
    const t = e.target.closest('[data-kd]'); if (!t || t.disabled) return; e.stopPropagation();
    const [a, x] = t.dataset.kd.split('|'), f = F();
    const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };
    if (a === 'role') { f.role = x; keep(); return; }
    if (a === 'store') { f.store = x; f.sid = null; keep(); return; }
    if (a === 'ses') { f.sid = +x; keep(); return; }
    if (a === 'next') { go('kidf'); return; }
    if (a === 'send') {
      t.disabled = true;
      try { const d = await api('/kid/regs', { method: 'POST', body: { session_id: f.sid, role: f.role, child_nick: f.nick, child_age: +f.age, child_height: +String(f.ht).replace(/\D/g, ''), allergy: f.allergy } });
        S.kidF = null; await load(); S.stack = ['home', 'm1', 'kidmy']; render(); toast(d.status === '候補' ? '已列入候補，有人取消就通知你' : '已送出報名，1/05 公布抽籤結果'); }
      catch (er) { t.disabled = false; toast(er.message); }
      return;
    }
    const r = cur(); if (!r) return;
    if (a === 'draw') { try { await api('/kid/regs/' + r.id + '/draw', { method: 'POST' }); await load(); render(); toast('示範：已抽中並付款，報到碼 ' + r.checkin_code); } catch (er) { toast(er.message); } return; }
    if (a === 'cancel') {
      if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = '再按一次確認取消（全額退費）'; return; }
      try { await api('/kid/regs/' + r.id + '/cancel', { method: 'POST' }); await load(); render(); toast('已取消報名，報名費全額退回'); } catch (er) { toast(er.message); }
    }
  }, true);

  // ---------- S57 預約頁：有適用的 App 自動套用折價券時顯示一行 ----------
  // 門市預約（揪夜安方案）套用揪夜安組合包、月費券；到府修繕安裝套用施工費券
  const line = c => c ? `<div class="cpauto" data-cpauto="${esc(c.code)}"><span>已自動套用：${esc(c.title)}</span><b>−${$(c.amount)}</b></div>` : '';
  const ensureC = async () => { try { if (J.LOAD.cpn) await J.LOAD.cpn(); else S.cpns = await api('/home/coupons'); } catch (e) { } };
  const wrapLoad = k => { const L0 = J.LOAD[k]; J.LOAD[k] = async function () { await Promise.all([L0 ? L0.apply(this, arguments) : null, ensureC()]); }; };
  wrapLoad('b4'); wrapLoad('bk');
  const b40 = V.b4;
  if (b40) V.b4 = () => { const h = b40(), c = J.cpnAuto && J.cpnAuto(['揪夜安組合包', '揪夜安月費']); if (!c || S.vsChg) return h; const i = h.lastIndexOf('<div class="bar">'); return i < 0 ? h : h.slice(0, i) + line(c) + h.slice(i); };
  const bk0 = V.bk;
  if (bk0) V.bk = () => { const h = bk0(); if (!/data-bk="submit"/.test(h)) return h; const c = J.cpnAuto && J.cpnAuto(['施工費']); if (!c) return h; const i = h.lastIndexOf('</div><div class="bkNx">'); return i < 0 ? h : h.slice(0, i) + line(c) + h.slice(i); };
})();
