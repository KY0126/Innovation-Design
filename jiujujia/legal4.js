// 揪居家｜法律權益與同意（12/03 定稿確認版 4，使用者「照這樣改」：全部依建議補齊）
// 原則：同意要本人主動勾選並留紀錄（個資法第 7 條）；不用倒數自動關閉的視窗；跟長輩資料、方案有關的事由長輩本人確認。
// 條文與保存期限（30 天、90 天）為示意，正式版請法務確認。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, V, esc, toast } = J;
  const render = () => J.render(), go = v => J.go(v);
  const keep = () => { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; };
  const EN = () => esc((S.ctx && S.ctx.elder) || '長輩');
  const ME = () => esc((window.JJJFS && window.JJJFS.isElder() && S.ctx && S.ctx.owner) || (S.me && S.me.name) || '你'); // 長輩本人登入時，申請人是家人
  const KEY = 'jjj_consent';
  const ld = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  const sv = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { } };
  const set = (k, v) => { const d = ld(); d[k] = v; sv(d); };
  const today = () => { const n = new Date(); return n.getFullYear() + '/' + String(n.getMonth() + 1).padStart(2, '0') + '/' + String(n.getDate()).padStart(2, '0'); };
  const ck = (k, t, on) => `<button class="ckr" role="checkbox" aria-checked="${!!on}" data-lgck="${k}"><i></i><span>${t}</span></button>`;
  const CS = (t, items, checks, link) => J.consent ? J.consent(t, items, checks, link) : '';
  const VIEWS = ['c2edit', 'c2el', 'invel', 'consents'];
  VIEWS.forEach(v => { if (J.NO_NAV && !J.NO_NAV.includes(v)) J.NO_NAV.push(v); });
  const aiHide = () => { const AI = window.JJJAI; if (AI && AI.HIDE) VIEWS.forEach(v => { if (!AI.HIDE.includes(v)) AI.HIDE.push(v); }); };
  aiHide(); window.addEventListener('load', aiHide);
  const F = () => S.lg || (S.lg = {});

  if (!document.getElementById('lg4Css')) {
    const s = document.createElement('style'); s.id = 'lg4Css'; s.textContent = `
.rwx{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:none;border:0;border-top:1px solid #F0ECE8;padding:13px 0;font:inherit;text-align:left}
.rwx:first-child{border-top:0}.rwx small{display:block;color:#888;font-size:.8em}
.box2{background:var(--card);margin:10px 12px;border-radius:14px;padding:0 14px}
.sw{width:44px;height:26px;border-radius:13px;background:#D8D2CC;position:relative;flex:none}.sw::after{content:"";position:absolute;width:20px;height:20px;border-radius:50%;background:#fff;top:3px;left:3px;transition:.15s}
.sw.on{background:var(--brand)}.sw.on::after{left:21px}.sw.lock{background:#B9B3AE}
.rwx .act{color:var(--brand);font-weight:700;font-size:.85em;flex:none}
.lgOv{position:absolute;inset:0;background:rgba(0,0,0,.42);z-index:60;display:flex;align-items:flex-end}
.lgOv .sh{background:#fff;border-radius:20px 20px 0 0;width:100%;padding:16px 4px 14px}
.lgOv .wait{margin:0 12px;padding:6px 6px 0}.lgOv .big{font-size:1.25em;font-weight:900;margin:0 12px 6px}
.lgOv .ln{display:flex;gap:10px;padding:9px 0;border-top:1px solid #F0ECE8;font-size:.92em}.lgOv .ln span:first-child{color:#888;flex:none;width:64px}
.lgOv .bt{padding:8px 12px 0}.lgOv .bt .btn{margin:0}.lgOv .bt .btn+.btn{margin-top:8px}
.lgInvRow{display:flex!important;align-items:center;gap:12px;border:0;background:none;font:inherit;text-align:left;padding:12px 0;border-top:1px solid var(--line,#EEE)}
.lgInvRow .av{width:36px;height:36px;border-radius:50%;background:#E3DFDB;flex:none}
.lgMem{display:flex!important;align-items:center;gap:12px}.lgMem>img{width:36px;height:36px;border-radius:50%;flex:none;object-fit:cover}.lgMem>span:first-of-type{flex:1}
.lgInvRow .n{flex:1;min-width:0}.lgInvRow .n b{display:block;font-weight:600}.lgInvRow .n .muted{display:block;font-size:.85em}
.lgInvRow .mg{color:#555;font-size:.9em;flex:none;border:1px solid #D8D2CC;border-radius:999px;padding:4px 12px}
.lgCode{margin:6px 12px 0;background:#F6F4F1;border-radius:14px;padding:14px;text-align:center}.lgCode b{display:block;font-size:1.8em;letter-spacing:6px;margin:4px 0}.lgCode small{color:#777;font-size:.82em}
.lgAi{background:var(--card);margin:10px 12px;border-radius:14px;padding:12px 14px;font-size:.9em;line-height:1.6;border:1px solid #EAE5E0}
.lgAi b{display:block;font-size:1.05em;margin-bottom:4px}.lgAi .btn{margin-top:8px}
.pks{display:inline-block;width:72px;text-align:center;justify-self:end;flex:none;padding:2px 0;border-radius:999px;font-size:.82em;border:1px solid #D8D2CC;background:#fff;color:#555;min-width:0}
.pks.ok{color:#1E7B45;border-color:#BFE3CB}.pks.on{color:#A3002E;border-color:#F2B8C6}
.card.focus>div:first-child>.tag,button.card[data-a=tOpen]>div:first-child>.tag{width:72px;text-align:center;flex:none;padding:2px 0;border-radius:999px;font-size:.82em;border:1px solid #F2B8C6;background:#fff;color:#A3002E}
button.card[data-a=tOpen]>div:first-child>.tag.ok{color:#1E7B45;border-color:#BFE3CB}
.pkr{display:grid!important;grid-template-columns:1fr auto 72px;align-items:center;gap:8px}
`; document.head.appendChild(s);
  }

  // ---------- 第二聯絡人（物業、保全）：3 點說明＋勾選 → 長輩本人確認 ----------
  V.c2edit = () => {
    const f = F(), w = f.c2w || '大樓物業管家', ok = !!f.c2ck;
    return `${J.hdr('第二聯絡人')}<div class="scroll bk" style="padding-top:0"><div class="hint o" style="margin-top:12px;font-size:.88em">家人 10 分鐘沒讀異常通知時，由第二聯絡人到府查看</div>
      <div class="fm"><div class="lb">到場的人</div><div class="ch">${['大樓物業管家', '保全公司', '親友'].map(x => `<button data-lgc2w="${x}" aria-pressed="${w === x}">${x}</button>`).join('')}</div>
      <div class="sm"><div class="r"><span>名稱</span><b>${w === '保全公司' ? '示範保全（高雄）' : w === '親友' ? '李大明（姪子）' : '建工華廈管理室'}</b></div><div class="r"><span>電話</span><b>07-381-0000</b></div></div></div>
      ${CS('提供給第二聯絡人的資料', ['<b>只拿到</b>：哪一戶要去看、' + EN() + '的名字、你的電話', '<b>只在</b>：家人 10 分鐘都沒讀通知時才聯絡他們', '<b>可以隨時取消</b>，取消後立刻停止提供'], [ck('c2', '我已閱讀並同意提供以上資料', ok)], '看完整個資告知')}
      <div class="hint o">${EN()}本人同意後生效。</div></div>
      <div class="bkNx"><button class="btn ${ok ? '' : 'off'}" data-lg="c2send" ${ok ? '' : 'aria-disabled="true"'}>送給${EN()}確認</button></div>`;
  };
  V.c2el = () => `${J.hdr('待確認')}<div class="scroll bk eld" style="padding-top:12px"><div style="padding:14px"><div class="big">第二聯絡人設定</div><div style="color:#666;margin-top:6px">申請人：${ME()}<br>新增：${esc((ld().c2p || {}).w || '大樓物業管家')}</div></div>
    <div class="qt"><div class="r"><span>聯絡時機</span><b>家人 10 分鐘沒讀通知時</b></div><div class="r"><span>提供資料</span><b>你的名字、哪一戶</b></div><div class="r"><span>取消</span><b>隨時可取消</b></div></div></div>
    <div class="bkNx eld"><button class="btn" data-lg="c2yes">同意</button><button class="btn ghost" data-lg="c2no">不同意</button></div>`;

  // ---------- 邀請家人：長輩選家人可以看什麼 ----------
  const SEE = [['safe', '家裡平安狀態、每月摘要', 1], ['night', '夜間異常通知', 1], ['dev', '家電檔案與服務紀錄', 0], ['addr', '家裡地址', 0]];
  V.invel = () => { const f = F(), s = f.see || (f.see = Object.fromEntries(SEE.map(x => [x[0], !!x[2]])));
    return `${J.hdr('待確認')}<div class="scroll bk eld" style="padding-top:12px"><div style="padding:14px"><div class="big">家人加入申請</div><div style="color:#666;margin-top:6px">邀請人：${ME()}<br>請選擇加入的家人可以查看的內容</div></div>
      <div class="box2">${SEE.map(([k, n]) => `<button class="rwx" data-lgsee="${k}" role="switch" aria-checked="${!!s[k]}"><span>${n}</span><span class="sw ${s[k] ? 'on' : ''}"></span></button>`).join('')}</div>
      <div class="hint o" style="font-size:.85em">之後可以在「家人與設定」修改。</div></div>
      <div class="bkNx eld"><button class="btn" data-lg="invYes">同意加入</button><button class="btn ghost" data-lg="invNo">不同意</button></div>`; };

  // ---------- 個資與同意紀錄（會員中心 › 一般設定） ----------
  V.consents = () => {
    const d = ld(), O = (() => { try { return JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders || []; } catch (e) { return []; } })(), up = (() => { try { return JSON.parse(localStorage.getItem('jjj_up') || '{}'); } catch (e) { return {}; } })();
    const R = [['會員條款與隱私權政策', '2026/10/12｜' + ME(), '查看', 'view'], ['居家評估：家人與長輩同意', '2026/10/12｜' + ME() + '、' + EN(), '查看', 'view'], ['正式報價與方案', '2026/10/16｜' + EN() + '本人', '查看', 'view']];
    if (d.c2) R.push(['第二聯絡人：' + d.c2.w, d.c2.at + '｜' + ME() + '、' + EN(), '撤回', 'c2']);
    if (d.inv) R.push(['家人加入與可看範圍', d.inv.at + '｜' + EN(), '撤回', 'inv']);
    if (up.agreed) R.push(['升級安心方案', up.at + '｜' + EN() + '本人', '查看', 'view']);
    O.filter(o => o.consent).forEach(o => R.push([(o.no || o.id) + ' 服務條款與個資告知', String(o.consent.at || '').slice(0, 10).replace(/-/g, '/') + '｜' + ME(), '查看', 'view']));
    if (d.ar) R.push(['AR 量測相機使用', d.ar + '｜' + EN() + '同意', '查看', 'view']);
    if (d.ai) R.push(['揪問 AI 對話保存 90 天', d.ai + '｜' + ME(), '查看', 'view']);
    R.push(['行銷訊息', d.mkt ? d.mkt + '｜' + ME() : '尚未同意', d.mkt ? '撤回' : '同意', d.mkt ? 'mktOff' : 'mktOn']);
    return `${J.hdr('個資與同意紀錄')}<div class="scroll bk" style="padding-top:0"><div class="fh">你同意過的事<small>可以查看內容，也可以撤回</small></div>
      <div class="box2">${R.map(([t, s, a, k]) => `<button class="rwx" data-lgrec="${k}"><span>${esc(t)}<small>${s}</small></span><span class="act">${a}</span></button>`).join('')}</div>
      <div class="hint o">撤回後立即停止使用；依法保存的交易紀錄除外。</div></div>`;
  };

  // ---------- 掛在既有畫面 ----------
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
    if (S.me && S.me.role && S.me.role !== 'family' && !/^t|^rw/.test(v)) return;
    // 師傅今日工單：狀態欄同寬、靠右，不用勾勾
    view.querySelectorAll('.pks').forEach(x => { x.textContent = x.textContent.replace(/^✓\s*/, ''); });
    if (v === 'm1') { // 一般設定加「個資與同意紀錄」
      const sec = [...view.querySelectorAll('.sec')].find(x => x.textContent.trim() === '一般設定'); const box = sec && sec.nextElementSibling;
      if (box && !box.querySelector('[data-go="consents"]')) box.insertAdjacentHTML('beforeend', `<button class="row" data-go="consents" style="width:100%"><span>個資與同意紀錄<span class="muted" style="display:block;font-size:.85em">你同意過的事，可以查看或撤回</span></span><span class="chev">›</span></button>`);
    }
    if (v === 'hset') {
      const card = view.querySelector('[data-go="fam"]'); const box = card && card.parentElement;
      if (box && !box.querySelector('[data-go="c2edit"]')) box.insertAdjacentHTML('beforeend', `<button class="row" data-go="c2edit" style="width:100%"><span>第二聯絡人（物業、保全）</span><span class="muted">${ld().c2 ? esc(ld().c2.w) : '未設定'} <span class="chev">›</span></span></button><button class="row" data-go="consents" style="width:100%"><span>個資與同意紀錄</span><span class="chev">›</span></button>`);
      // 成員加示範頭像
      const AVN = { 李小姐: 'li', 陳小姐: 'chen', 林小姐: 'sis', 李大哥: 'boss', 鄭阿姨: 'chen', 王阿姨: 'wang' };
      const mc = view.querySelector('.scroll > .card'); if (mc) [...mc.querySelectorAll(':scope > .row')].forEach((r, i) => { if (r.classList.contains('lgMem') || r.classList.contains('lgInvRow')) return; const nm = ((r.querySelector('b') || {}).textContent || '').trim(); r.classList.add('lgMem'); r.insertAdjacentHTML('afterbegin', JJJP.av(nm) ? `<img src="${JJJP.av(nm)}" alt="">` : `<span class="jpav jptx" aria-hidden="true" style="width:40px;height:40px;font-size:17px">${esc(nm.slice(0, 1))}</span>`); });
      const ok = [...view.querySelectorAll('.okbox')].find(x => /邀請碼/.test(x.textContent));
      if (ok && S.invite) { // 參考 Apple 家人共享、Google 家庭群組：邀請中的人列在成員清單，點進去管理（重新傳送、取消）
        const inv = ld().inv, exp = (() => { const d = new Date(Date.now() + 7 * 864e5); return `${d.getMonth() + 1}/${d.getDate()}`; })();
        const ib = view.querySelector('[data-a="invite"]'); ok.remove(); (ib || view.querySelector('.scroll .card')).insertAdjacentHTML(ib ? 'beforebegin' : 'beforeend', `<button class="row lgInvRow" data-lginv="1" style="width:100%"><span class="av"></span><span class="n"><b>${inv ? '新家人' : '邀請中的家人'}</b><span class="muted">${inv ? `已加入｜${EN()} ${esc(inv.at)} 確認可查看的內容` : `等待加入，${EN()}確認後生效｜${exp} 到期`}</span></span><span class="mg">${inv ? '設定' : '管理'}</span></button>`);
      }
      if (F().invSheet && S.invite && !view.querySelector('.lgOv')) view.insertAdjacentHTML('beforeend', `<div class="lgOv" data-lginvx="bg" role="dialog" aria-modal="true" aria-label="管理邀請"><div class="sh"><div class="big">管理邀請</div>
        <div class="lgCode"><small>邀請碼</small><b>${esc(S.invite)}</b><small>家人註冊後輸入，7 天內有效，只能用一次</small></div>
        <div class="box2" style="margin:10px 12px 0"><button class="rwx" data-lginva="line"><span>用 LINE 傳送邀請碼</span></button><button class="rwx" data-lginva="copy"><span>複製邀請碼</span></button><button class="rwx" data-lginva="elder"><span>${EN()}的確認畫面<small>家人加入前，由${EN()}選可查看的內容</small></span></button><button class="rwx" data-lginva="cancel"><span style="color:var(--brand)">取消邀請</span></button></div>
        <div class="bt"><button class="btn ghost" data-lginvx="x">關閉</button></div></div></div>`);
    }
    if (v === 'nset' && !view.querySelector('[data-lgmkt]')) { // 必要通知鎖住；行銷訊息另外同意
      const sc = view.querySelector('.scroll'), m = ld().mkt, open = F().mktOpen;
      const first = sc && sc.querySelector('.card'); if (first) first.insertAdjacentHTML('beforebegin', '<div class="muted pad" style="font-size:.85em;padding-bottom:0">標「必要」的是安全相關通知，不能關閉</div>');
      sc && sc.insertAdjacentHTML('beforeend', `<div class="sec">行銷訊息<span class="muted" style="font-weight:400;font-size:.85em">　需要你另外同意</span></div><div class="box2"><button class="rwx" data-lgmkt="1" role="switch" aria-checked="${!!m}"><span>優惠、新商品、活動<small>LINE 與 App 推播；可隨時取消</small></span><span class="sw ${m ? 'on' : ''}"></span></button></div>
        ${open && !m ? `<div class="bk">${CS('收行銷訊息前請閱讀', ['只用你的手機與 LINE 帳號寄送優惠與活動', '不影響安全通知與服務進度通知', '可以在這裡或「個資與同意紀錄」隨時取消'], [ck('mkt', '我同意收到全國電子與揪居家的行銷訊息', F().mktCk)])}<div class="pad"><button class="btn ${F().mktCk ? '' : 'off'}" data-lg="mktOk">確認開啟</button></div></div>` : ''}`);
    }
    if (v === 'rwc') { // 打卡碼頁：浴室裡面要長輩同意才拍
      const pad = [...view.querySelectorAll('.scroll .pad')].pop(); if (pad && !view.querySelector('[data-lgbath]')) pad.insertAdjacentHTML('beforebegin', `<div class="bk" data-lgbath="1">${CS('師傅要拍施工前照片', ['只拍設備位置，<b>不拍人</b>', '浴室裡面要你同意才拍', '照片放在完工報告，給你和家人看'], [ck('bath', '可以拍浴室裡面', ld().bath)])}</div>`);
    }
    if (v === 'escart' && S.esc && S.esc.step === 2 && !view.querySelector('[data-lgshop]')) { // 結帳：退貨與 7 天猶豫期；以租代買租約
      const sum = view.querySelector('.essum'); const rent = /租/.test(S.esc.pay || '');
      if (sum) sum.insertAdjacentHTML('afterend', `<div class="bk" data-lgshop="1">${CS('結帳前請閱讀', ['<b>7 天猶豫期</b>：收到商品 7 天內可退貨，商品需完整', '<b>安裝</b>：師傅到府安裝並回收舊機；安裝後的施工費不退', rent ? '<b>以租代買</b>：期滿前設備屬全國電子，期滿歸你；提前解約依租約計算' : '<b>發票</b>：開立電子發票，存到你的會員載具'], [ck('shop7', '我已閱讀退貨與 7 天猶豫期說明', F().shop7)].concat(rent ? [ck('rent', '我已閱讀並同意以租代買租約', F().rent)] : []), '看完整條款')}</div>`);
    }
    if (v === 'ai' && !ld().ai && !view.querySelector('.lgAi')) { // 揪問 AI 第一次使用
      const sc = view.querySelector('.scroll'); if (sc) sc.insertAdjacentHTML('afterbegin', `<div class="lgAi"><b>揪問 AI 使用說明</b>・會保存：對話內容 90 天，用來改善回答<br>・不要輸入：身分證字號、信用卡號、密碼<br>・答不了：轉給你的門市店員，用同一個「問門市」<button class="btn ghost" data-lg="aiOk">我知道了</button></div>`);
    }
  });

  // AR 第一次開相機前先說明
  function arSheet() {
    const v = document.getElementById('view'); if (!v || v.querySelector('.lgOv')) return;
    v.insertAdjacentHTML('beforeend', `<div class="lgOv" role="dialog" aria-modal="true" aria-label="開相機前說明"><div class="sh bk"><div class="big">相機使用說明</div><div class="wait"><div class="ln"><span>拍什麼</span><span>只量地面、門框、門檻，不拍人</span></div><div class="ln"><span>存多久</span><span>只存量到的尺寸；照片量完就刪除</span></div><div class="ln"><span>給誰看</span><span>你的門市店員和到府師傅</span></div></div>
      <div style="padding:0 12px">${ck('ar', `我已了解，並已取得${EN()}同意在家中量測`, F().arCk)}</div><div class="bt"><button class="btn ${F().arCk ? '' : 'off'}" data-lg="arOk">開啟相機</button><button class="btn ghost" data-lg="arNo">先不要</button></div></div></div>`);
  }
  document.addEventListener('click', e => {
    const ar = e.target.closest('#arBtn[data-go="arm"]'); if (ar && !ld().ar && !F().arPass) { e.stopImmediatePropagation(); e.preventDefault(); return arSheet(); }
    const pay = e.target.closest('[data-esnext="3"]'); if (pay && !window.JJJ_LIVE) { const rent = /租/.test((S.esc && S.esc.pay) || ''); if (!F().shop7 || (rent && !F().rent)) { e.stopImmediatePropagation(); e.preventDefault(); toast('請先勾選結帳前要閱讀的事項'); } }
  }, true);
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-lg],[data-lgck],[data-lgc2w],[data-lgsee],[data-lgrec],[data-lgmkt],[data-lginv],[data-lginvx],[data-lginva]'); if (!t) return;
    const d = t.dataset, f = F();
    if (d.lginv) { f.invSheet = true; return keep(); }
    if (d.lginvx) { if (d.lginvx === 'bg' && e.target !== t) return; f.invSheet = false; return keep(); }
    if (d.lginva) { const a2 = d.lginva; if (a2 === 'line') toast('示範：用 LINE 傳送邀請碼'); if (a2 === 'copy') toast('已複製邀請碼'); if (a2 === 'cancel') { S.invite = null; set('inv', null); toast('已取消邀請，邀請碼失效'); } f.invSheet = false; if (a2 === 'elder') return go('invel'); return keep(); }
    if (d.lgck) { const k = d.lgck;
      if (k === 'c2') f.c2ck = !f.c2ck; else if (k === 'mkt') f.mktCk = !f.mktCk; else if (k === 'shop7') f.shop7 = !f.shop7; else if (k === 'rent') f.rent = !f.rent;
      else if (k === 'bath') { const on = !ld().bath; set('bath', on); toast(on ? '已同意：師傅可以拍浴室裡面' : '已取消：師傅不拍浴室裡面'); }
      else if (k === 'ar') { f.arCk = !f.arCk; const ov = document.querySelector('.lgOv'); if (ov) { ov.remove(); arSheet(); } return; }
      return keep(); }
    if (d.lgc2w) { f.c2w = d.lgc2w; return keep(); }
    if (d.lgsee) { f.see[d.lgsee] = !f.see[d.lgsee]; return keep(); }
    if (d.lgmkt) { if (ld().mkt) { set('mkt', null); toast('已取消行銷訊息'); return keep(); } f.mktOpen = !f.mktOpen; return keep(); }
    if (d.lgrec) { const k = d.lgrec;
      if (k === 'c2') { set('c2', null); toast('已撤回：立刻停止提供資料給第二聯絡人'); return keep(); }
      if (k === 'inv') { set('inv', null); toast('已撤回：家人改回看不到這些資料'); return keep(); }
      if (k === 'mktOff') { set('mkt', null); toast('已取消行銷訊息'); return keep(); }
      if (k === 'mktOn') { f.mktOpen = true; return go('nset'); }
      return toast('示範：正式版顯示當時同意的條款版本全文'); }
    const a = d.lg; if (!a) return;
    if (a === 'c2send') { if (!f.c2ck) return toast('請先勾選'); set('c2p', { w: f.c2w || '大樓物業管家' }); f.c2ck = false; S.stack.pop(); S.stack.push('c2el'); render(); return toast('已送給' + ((S.ctx && S.ctx.elder) || '長輩') + '：LINE 和 App 通知他確認'); }
    if (a === 'c2yes') { set('c2', { w: (ld().c2p || {}).w || '大樓物業管家', at: today() }); set('c2p', null); S.stack.pop(); render(); return toast('已同意，第二聯絡人生效'); }
    if (a === 'c2no') { set('c2p', null); S.stack.pop(); render(); return toast('已回覆不同意，沒有提供任何資料'); }
    if (a === 'invYes') { set('inv', { at: today(), see: f.see }); S.stack.pop(); render(); return toast('已同意家人加入，可看範圍已記錄'); }
    if (a === 'invNo') { S.stack.pop(); render(); return toast('已回覆先不要'); }
    if (a === 'mktOk') { if (!f.mktCk) return toast('請先勾選'); set('mkt', today()); f.mktOpen = false; f.mktCk = false; return keep(); }
    if (a === 'aiOk') { set('ai', today()); return keep(); }
    if (a === 'arOk') { if (!f.arCk) return toast('請先勾選'); set('ar', today()); const ov = document.querySelector('.lgOv'); if (ov) ov.remove(); const b = document.getElementById('arBtn'); if (b) b.click(); return; }
    if (a === 'arNo') { const ov = document.querySelector('.lgOv'); if (ov) ov.remove(); return; }
  });
})();
