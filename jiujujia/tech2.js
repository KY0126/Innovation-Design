// 揪居家｜技師到府打卡與輸入打卡碼重新設計（12/03 使用者：路線 7 ⑥⑦ 介面不好看，參考業界改）
// 參考：Jobber 以客戶住家周圍的地理圍欄提醒或自動開始計時；Urban Company 技師要在客戶位置、輸入客戶給的開工碼才能開始；Uber 上車前核對 4 碼。
// 保留原本的 data-a="rwRadar" / "rwCode" / "rwFill" 與 #rwIn、#rwErr，打卡與驗證邏輯不變（repair.js）。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S, V, esc, toast } = J;
  if (!document.getElementById('t2Css')) {
    const s = document.createElement('style'); s.id = 't2Css'; s.textContent = `
.t2{padding:12px 0 8px}
.t2 .jb{background:#fff;margin:0 12px;border-radius:14px;padding:12px 14px}.t2 .jb b{display:block;font-size:1.05em}.t2 .jb small{display:block;color:#777;font-size:.86em;line-height:1.6}
.t2 .geo{background:#fff;margin:10px 12px;border-radius:14px;padding:14px}
.t2 .geo .map{position:relative;height:170px;border-radius:12px;background:#EEF2EC;overflow:hidden}
.t2 .geo .map .rg{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:rgba(46,125,79,.10);border:2px dashed rgba(46,125,79,.55)}
.t2 .geo .map .st{position:absolute;left:0;right:0;top:50%;height:16px;margin-top:-8px;background:#fff}
.t2 .geo .map .st2{position:absolute;top:0;bottom:0;left:34%;width:14px;background:#fff}
.t2 .geo .map img{position:absolute;object-fit:contain}
.t2 .geo .map .hm{left:50%;top:50%;width:34px;height:46px;margin:-40px 0 0 -17px}
.t2 .geo .map .vn{left:calc(50% + 32px);top:calc(50% - 6px);width:26px;height:42px}
.t2 .geo .map .r100{position:absolute;right:10px;bottom:8px;font-size:11px;color:#2E7D4F;background:#fff;border-radius:999px;padding:1px 8px}
.t2 .geo .row2{display:flex;justify-content:space-between;align-items:center;margin-top:10px}
.t2 .geo .row2 b{font-size:1.05em}.t2 .ok{display:inline-block;border-radius:999px;padding:3px 10px;font-size:.85em;font-weight:700;background:#E7F6EC;color:#1E7B45}
.t2 .geo small{display:block;color:#888;font-size:.82em;margin-top:6px;line-height:1.5}
.t2 .nx{background:#fff;margin:10px 12px;border-radius:14px;padding:10px 14px}.t2 .nx .h{font-weight:800;margin-bottom:4px}
.t2 .nx .it{display:flex;gap:10px;padding:6px 0;font-size:.92em}.t2 .nx .it i{width:22px;height:22px;border-radius:50%;background:#F3EFEB;color:#5C5650;font-style:normal;font-weight:800;font-size:.8em;display:flex;align-items:center;justify-content:center;flex:none}
.t2Bar{flex:none;padding:10px 12px;background:#F4F2F0;border-top:1px solid #e6e1dc}.t2Bar .btn{margin:0}
.t2 .jb .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.t2 .jb .two .btn{margin:0;background:#fff;color:var(--ink);border:1px solid #D8D2CC;padding:9px;font-size:.92em}
.t2 .nx .it{border:0!important}
.t2 .chip{display:inline-block;margin:0 16px;border-radius:999px;padding:4px 12px;background:#E7F6EC;color:#1E7B45;font-weight:700;font-size:.86em}
.t2 .ttl{margin:14px 16px 4px;font-size:1.3em;font-weight:900;line-height:1.4}.t2 .sub{margin:0 16px;color:#777;font-size:.9em}
.t2 .otp{position:relative;margin:22px auto 6px;width:292px}
.t2 .otp input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;border:0;caret-color:transparent}
.t2 .otp .bx{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;pointer-events:none}
.t2 .otp .bx span{height:76px;border-radius:14px;border:2px solid #D8D2CC;background:#fff;display:flex;align-items:center;justify-content:center;font-size:2.2em;font-weight:800;color:var(--ink)}
.t2 .otp .bx span.on{border-color:var(--brand);box-shadow:0 0 0 3px rgba(212,0,60,.12)}
.t2 .otp .bx span.f{border-color:#B9B3AE}
.t2 #rwErr{text-align:center;color:var(--brand-ink,#993556);min-height:1.4em;margin-top:6px;font-size:.92em}
.t2 .lk{display:block;margin:4px auto 0;border:0;background:none;color:#555;font:inherit;font-size:.9em;text-decoration:underline}
`; document.head.appendChild(s);
  }
  const tc0 = V.tc;
  V.tc = () => {
    const h = tc0(), o = S.order;
    if (!o || h.indexOf('rwRadar') < 0 && h.indexOf('id="rwIn"') < 0) return h;
    const top = h.slice(0, h.indexOf('<div class="scroll'));
    const job = `<div class="jb"><b>${esc(o.household)}</b><small>${esc(o.label || '')}</small><small>到府安裝｜夜間動線照明、門檻提示燈條</small><div class="two"><button class="btn" data-t2="nav">導航</button><button class="btn" data-t2="call">撥給長輩（轉接）</button></div></div>`;
    if (h.indexOf('rwRadar') >= 0) {
      return `${top}<div class="scroll t2" style="background:#F4F2F0">${job}
        <div class="geo"><div class="map" aria-label="打卡範圍"><span class="st"></span><span class="st2"></span><span class="rg"></span><img class="hm" src="map/real/icons/home.png" alt="長輩家"><img class="vn" src="map/real/icons/van.png" alt="你的位置"><span class="r100">打卡範圍 100 公尺</span></div>
          <div class="row2"><b>距離 18 公尺</b><span class="ok">在打卡範圍內</span></div><small>到長輩家 100 公尺內才能打卡；位置只在打卡這一刻記錄，不持續追蹤（示範）</small></div>
        <div class="nx"><div class="h">打卡後</div><div class="it"><i>1</i><span>4 碼打卡碼傳到長輩手機，家裡電話也會念兩次</span></div><div class="it"><i>2</i><span>通知家人「技師到了」</span></div><div class="it"><i>3</i><span>長輩開門後，請他告訴你 4 碼</span></div></div></div>
        <div class="t2Bar"><button class="btn" data-a="rwRadar">到了，打卡上班</button></div>`;
    }
    const at = (() => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); })();
    return `${top}<div class="scroll t2" style="background:#F4F2F0"><span class="chip">已打卡上班 ${at}</span>
      <div class="ttl">請長輩開門後<br>告訴你 4 碼打卡碼</div><div class="sub">${esc(o.household)}｜輸入後才看得到今天的施工步驟</div>
      <div class="otp"><input class="rwIn" id="rwIn" inputmode="numeric" maxlength="4" autocomplete="one-time-code" aria-label="輸入打卡碼"><div class="bx">${'<span></span>'.repeat(4)}</div></div>
      <div id="rwErr" role="alert"></div>
      <button class="lk" data-t2="resend">長輩沒收到？重新傳送打卡碼</button></div>
      <div class="t2Bar"><button class="btn" data-a="rwCode">確認，開始施工</button><button class="btn ghost" data-a="rwFill" style="margin-top:8px">示範：帶入長輩手機上的號碼</button></div>`;
  };
  const paint = () => { const i = document.getElementById('rwIn'); if (!i) return; const v = (i.value || '').replace(/\D/g, '').slice(0, 4); if (i.value !== v) i.value = v; document.querySelectorAll('.t2 .otp .bx span').forEach((s, k) => { s.textContent = v[k] || ''; s.className = k === v.length && document.activeElement === i ? 'on' : v[k] ? 'f' : ''; }); };
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rwIn') paint(); });
  document.addEventListener('focusin', e => { if (e.target && e.target.id === 'rwIn') paint(); });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-a="rwFill"]')) setTimeout(paint, 0);
    const t = e.target.closest('[data-t2]'); if (!t) return;
    const a = t.dataset.t2;
    if (a === 'nav') toast('示範：用手機的地圖 App 導航到長輩家');
    if (a === 'call') toast('示範：用轉接號碼撥給長輩，不顯示雙方手機號碼');
    if (a === 'resend') toast('示範：已重新傳送打卡碼，家裡電話也會再念一次');
  });
  (window.JJJHOOKS || (window.JJJHOOKS = [])).push(v => { if (v === 'tc') paint(); });
})();
