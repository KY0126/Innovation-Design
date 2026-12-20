// 揪居家｜共用語音（12/19 C14：揪問 AI、幫我挑、揪夜安共用一套；使用者對示意回「照這樣改」）
// 12/20：幫我挑（pickchat.js）、揪揪居家評估說說看（s70.js）也改用這支；listen 加 continuous
// 朗讀用瀏覽器內建 speechSynthesis、語音輸入用瀏覽器內建 SpeechRecognition，都不送雲端。
// 設定存在本機 jjj_tts_v1（{on, rate}），跟幫我挑的朗讀設定同一份。
(function () {
  if (window.JJJVOICE) return;
  const K = 'jjj_tts_v1';
  const ok = () => 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const pref = () => { try { return Object.assign({ on: true, rate: 0.85 }, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) { return { on: true, rate: 0.85 }; } };
  const setPref = o => { try { localStorage.setItem(K, JSON.stringify(Object.assign(pref(), o))); } catch (e) {} };
  const speakable = t => String(t || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[｜|]/g, '，').trim();
  let cur = null; const subs = [];
  const voice = () => { const v = speechSynthesis.getVoices() || []; return v.find(x => /zh[-_]TW/i.test(x.lang)) || v.find(x => /^zh/i.test(x.lang)) || null; };
  const changed = () => subs.forEach(f => { try { f(cur); } catch (e) {} });
  function stop() { if (ok()) speechSynthesis.cancel(); cur = null; changed(); }
  // key：這段話的代號（畫面用來標「正在唸」）
  function say(text, key) {
    if (!ok()) return false;
    const t = speakable(text); if (!t) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'zh-TW'; u.rate = pref().rate; const v = voice(); if (v) u.voice = v;
    u.onend = u.onerror = () => { if (cur === key) { cur = null; changed(); } };
    cur = key; changed(); speechSynthesis.speak(u); return true;
  }
  // iPhone 要在使用者手勢裡先唸一次（空白）才允許之後自動唸
  function warm() { if (!ok()) return; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }

  // 先用 getUserMedia 叫出「允許使用麥克風」詢問（有些手機瀏覽器直接開語音辨識不會問）
  async function askMic(toast) {
    const md = navigator.mediaDevices; if (!md || !md.getUserMedia) return true;
    try { const s = await md.getUserMedia({ audio: true }); s.getTracks().forEach(t => t.stop()); return true; }
    catch (e) { toast && toast(e && e.name === 'NotAllowedError' ? '麥克風權限被關掉了：請到瀏覽器網址列旁的設定打開麥克風，或直接打字' : '這支手機的麥克風打不開，請直接打字'); return false; }
  }
  let rec = null;
  // o：{ toast, onText(t), onState(listening), continuous }；continuous＝一直聽到再按一次（揪揪居家評估說說看用），只送已確定的字
  async function listen(o) {
    o = o || {};
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { o.toast && o.toast('這支手機的瀏覽器不能語音輸入，請直接打字'); return; }
    if (rec) { rec.stop(); return; }
    warm();
    if (!(await askMic(o.toast))) return;
    rec = new SR(); rec.lang = 'zh-TW'; rec.interimResults = false; if (o.continuous) rec.continuous = true;
    rec.onresult = e => {
      let t = '';
      if (o.continuous) { for (let i = e.resultIndex || 0; i < e.results.length; i++) if (e.results[i].isFinal !== false) t += e.results[i][0].transcript; }
      else t = Array.from(e.results).map(r => r[0].transcript).join('');
      if (t && o.onText) o.onText(t);
    };
    rec.onerror = e => o.toast && o.toast(e && e.error === 'not-allowed' ? '麥克風權限被關掉了：請到瀏覽器網址列旁的設定打開麥克風，或直接打字' : '沒聽清楚，再說一次或直接打字');
    rec.onend = () => { rec = null; o.onState && o.onState(false); };
    try { rec.start(); o.onState && o.onState(true); } catch (e) { rec = null; }
  }
  const listening = () => !!rec;

  // ---------- 共用畫面片段（.vx-*） ----------
  const MIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M9 21h6"/></svg>';
  const micHTML = attr => `<button type="button" class="vx-mic" ${attr || ''} aria-label="用說的輸入" aria-pressed="${listening()}">${MIC}</button>`;
  // 自動朗讀開關列（attr 前綴：data-xx，按鈕會帶 data-xx="rate"／"tts"）
  const bar = (dk, sub) => { if (!ok()) return ''; const p = pref(); return `<div class="vx-bar"><span class="vx-ic" aria-hidden="true">🔊</span><div class="vx-bt"><b>揪揪自動唸出回答</b>${sub ? `<div class="vx-sub">${sub}</div>` : ''}</div><div class="vx-rt">語速 <button type="button" ${dk}="rate" data-r="0.7" aria-pressed="${p.rate < 0.8}">慢</button>｜<button type="button" ${dk}="rate" data-r="0.9" aria-pressed="${p.rate >= 0.8}">正常</button></div><button type="button" class="vx-sw" role="switch" ${dk}="tts" aria-checked="${p.on}" aria-label="揪揪自動唸出回答"><i></i></button></div>`; };
  const btnHTML = (attr, on) => ok() ? `<button type="button" class="vx-spk${on ? ' on' : ''}" ${attr || ''} aria-pressed="${!!on}">${on ? '<i class="vx-bars" aria-hidden="true"><b></b><b></b><b></b></i>正在唸…<span class="vx-stop">停</span>' : '🔊 唸給我聽'}</button>` : '';

  if (!document.getElementById('vxCss')) {
    const s = document.createElement('style'); s.id = 'vxCss';
    s.textContent = `
.vx-bar{display:flex;align-items:center;gap:10px;margin:8px 16px 4px;padding:10px 14px;background:#FFF6E6;border-radius:14px;font-size:14px;color:var(--ink,#222)}
.vx-bar .vx-ic{font-size:18px}.vx-bar .vx-bt{flex:1;min-width:0}.vx-bar .vx-sub{font-size:12px;color:var(--mu,#6F6670)}
.vx-bar .vx-rt{color:var(--mu,#6F6670);font-size:13px;white-space:nowrap}
.vx-bar .vx-rt button{background:none;border:0;padding:0 4px;min-height:32px;font:inherit;color:inherit;cursor:pointer;width:auto;margin:0;text-align:center}
.vx-bar .vx-rt button[aria-pressed="true"]{color:var(--brand,#D4003C);font-weight:700}
.vx-sw{position:relative;width:52px;height:30px;border-radius:15px;border:0;background:#CFC7CC;cursor:pointer;flex:none;padding:0;margin:0}
.vx-sw[aria-checked="true"]{background:var(--brand,#D4003C)}.vx-sw i{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .15s}
.vx-sw[aria-checked="true"] i{left:25px}
.vx-spk{display:inline-flex;align-items:center;justify-content:center;gap:6px;margin:8px 0 0;min-height:36px;padding:0 14px;border-radius:18px;border:1.5px solid var(--brand,#D4003C);background:#fff;color:var(--brand,#D4003C);font:inherit;font-size:14px;font-weight:700;cursor:pointer;width:auto;text-align:center}
.vx-spk.on{background:#FDECF1}.vx-spk .vx-stop{margin-left:4px;padding:0 6px;border-radius:8px;background:var(--brand,#D4003C);color:#fff;font-size:12px}
.vx-bars{display:inline-flex;gap:2px;align-items:flex-end;height:14px}.vx-bars b{width:3px;background:currentColor;animation:vxb .8s infinite ease-in-out}.vx-bars b:nth-child(2){animation-delay:.15s}.vx-bars b:nth-child(3){animation-delay:.3s}
@keyframes vxb{0%,100%{height:4px}50%{height:14px}}
@media (prefers-reduced-motion:reduce){.vx-bars b{animation:none;height:10px}}
.vx-mic{display:inline-flex;align-items:center;justify-content:center;flex:none;width:48px;min-height:44px;border-radius:24px;border:1.5px solid #CFC7CC;background:#fff;color:var(--ink,#333);cursor:pointer;margin:0;padding:0}
.vx-mic[aria-pressed="true"]{border-color:var(--brand,#D4003C);color:var(--brand,#D4003C);background:#FDECF1}`;
    document.head.appendChild(s);
  }

  window.JJJVOICE = { ok, canListen, pref, setPref, speakable, say, stop, warm, listen, listening, cur: () => cur, onChange: f => { if (!subs.includes(f)) subs.push(f); }, bar, btnHTML, micHTML };
})();
