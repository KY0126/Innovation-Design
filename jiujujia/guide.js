// 揪居家導覽（S67，2026/12/14 使用者「照這樣改」示意 S67 v7 與導覽文字稿 v1）
// 先選一個功能（插畫卡片），導覽只走那一條：半透明遮罩挖洞＋對話泡泡；看完再問想了解哪個功能。
// 流程依登入的帳號分開，流程中不登出、不換帳號；門市店員可在 App 與門市電腦版之間切換（同一個帳號）。
// 舊版（右側說明面板、跨身分 27 步、「林媽媽家的一週」）封存在 舊版/2026-12-14_S67前/guide.js。
(function () {
  if (window.JJJ_LIVE) return; // 實用版不顯示導覽
  const PAGE = /admin\.html/.test(location.pathname) ? 'adm' : /consultant\.html/.test(location.pathname) ? 'con' : 'app';
  const PURL = { app: 'app.html', con: 'consultant.html', adm: 'admin.html' };
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const K_FLOW = 'jjj_g_flow', K_STEP = 'jjj_g_step', OFF = 'jjj_g_off', DS = 'jjj_g_dset', SEEN = 'jjj_g_seen', T3 = 'jjj_g_t3';
  const NEXT_CON = PAGE === 'adm' && /[?&]next=consultant\.html/.test(location.search); // 從門市店員電腦版被導來登入頁
  const IMG = 'home/tour/';
  const DAYN = { 1: '第 1 天', 7: '第 7 天', 30: '第 30 天', 180: '半年後' };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (fn, ms = 4000) => { for (let t = 0; t < ms; t += 200) { const r = fn(); if (r) return r; await wait(200); } return null; };
  const J = () => window.JJJ;
  const openOrder = async () => { const S = J().S; if (S.stack.includes('tc')) return; const c = await waitFor(() => document.querySelector('#view .card.focus')); if (c) { c.click(); await wait(1200); } };
  // 師傅要先打卡到府才看得到施工圖（tech3.js）：導覽先記下原本的打卡狀態，看完流程再還原
  const clockIn = async () => { await openOrder(); const T = window.JJJT3, S = window.JJJAPP && window.JJJAPP.S; if (!T || !S || !S.order) return; if (LS.get(T3) == null) LS.set(T3, LS.get('jjj_rw') || ''); T.put({ go: Date.now(), arrived: Date.now(), in: Date.now(), k4: Date.now(), rv: Date.now() }); S.t3real = true; J().render(); await wait(400); };
  const boards = async () => { const b = await waitFor(() => document.querySelector('#view [data-s54b="csub|boards"]')); if (b) b.click(); await waitFor(() => document.querySelector('#view .s54bwish')); };
  // ---------- 流程與步驟（文字照導覽文字稿 v1；<b>＝紅色粗體重點字） ----------
  // pg：哪個畫面（app／con 門市電腦版／adm 企業管理端）；nav：帶到哪裡；hl：亮哪裡（CSS 選擇器，或「~文字@往外找的選擇器」）
  // day：示範時間（store11.js 的 JJJDEMO），dl：泡泡上顯示的示範時間
  const FLOWS = {
    safety: { n: '爸媽家安全評估', sub: '用手機量一量，知道哪裡要改善，再預約門市', img: '67_導覽_安全評估_v1.jpg', pos: 'center 72%', as: 'chen@example.com', steps: [
      { nav: ['home'], day: '1', hl: ['.hg1', '[data-hb="0"]'], say: '從首頁的<b>揪居家</b>進來，先做<b>5 分鐘居家診斷</b>。' },
      { pre: async () => { J().tourGo(['home', 's70b'], 'parents'); }, day: '1', hl: ['.s70chiprow', '.s70ta'], say: '跟揪揪<b>說說看</b>爸媽的狀況，打字或按麥克風都可以，<b>不用填問卷</b>。' },
      { pre: async () => { J().tourGo(['home', 's70c'], 'parents'); }, day: '1', hl: ['.s70shots', '.s70cons'], say: '照指定位置<b>拍照</b>，再用手機<b>AR 量測</b>走道寬、門檻高；手機不支援就手動輸入。' },
      { pre: async () => { await window.JJJS70.ensure(); J().tourGo(['home', 's70e'], 'parents'); }, day: '1', hl: ['.s70lsum', '.s70foot'], say: '揪揪只找出問題；燈號由<b>規則</b>判斷，你按<b>「對」</b>才算數。' },
      { pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 's70f'], 'parents'); }, day: '1', hl: ['.s70sub', '.s70pgrid'], say: '看結果：<b>要裝哪些</b>、<b>前後照片</b>、<b>前後影片</b>，這裡先不顯示價格。' },
      { pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 's70i'], 'parents'); }, day: '1', hl: ['.s70opt', '.s70share'], say: '價格到這裡才出現；選<b>請門市店員報價</b>，也可以<b>分享給家人</b>一起決定，再預約民族店。' },
    ] },
    care: { n: '安裝進度與售後服務', sub: '報價確認、施工驗收、報修和健檢都在這裡', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 55%', as: 'chen@example.com', steps: [
      // 門市報價卡在示範資料第 7 天才有（第 1 天的報價在另一戶），泡泡照文字稿標「第 1 天」
      { nav: ['home', 'm2', 'pl'], day: '7', dl: '1', hl: ['[data-s63q="1"]'], say: '門市送來<b>一張報價</b>：設備、安裝、工程都在裡面，可選<b>一次付清或以租代買</b>。' },
      { nav: ['home', 'm2', 'ch', 'ip'], day: '7', dl: '7', hl: ['.s4hd'], say: '安裝進度分<b>4 段</b>，已完成的段可以點開看當時的畫面與<b>驗收紀錄</b>。' },
      { nav: ['home', 'm2', 'gl'], day: '30', dl: '30', hl: ['~夜間浴室停留較久@.card'], say: '夜裡有異常，<b>先問媽媽本人</b>，沒回應才依序通知家人。' },
      { nav: ['home', 'm2', 'hf'], day: '180', dl: '180', hl: ['~除濕機@.apR'], say: '除濕機壞了不記得在哪買？從<b>家電檔案</b>一鍵報修，保固自動帶出。' },
      { nav: ['home', 'mysvc'], day: '180', dl: '180', pre: () => { const S = J().S; S.msT2 = 'care'; S.msS = 'all'; J().render(); }, hl: ['~系統依使用 11 年主動提醒，陳小姐一鍵預約', '[data-h2t="rep"]'], say: '系統主動提醒<b>冷氣清洗</b>；夜燈半年<b>健檢</b>先遠端檢查，異常才派師傅。' },
      { nav: ['home', 'cm'], day: '180', dl: '180', pre: boards, hl: ['.s54bwish'], say: '媽媽的一句話可以變成<b>揪心願</b>，別家也需要就按「我也需要」。' },
    ] },
    shop: { n: '購物與會員優惠', sub: '看最新活動、選購商品、查點數和折價券', img: '67_導覽_購物會員_v1.jpg', pos: 'center 45%', as: 'chen@example.com', steps: [
      { nav: ['home', 'news'], hl: ['#view .s60tabs'], say: '<b>最新</b>一頁滑到底，上方分頁點一下就跳到那一區。' },
      { nav: ['home', 'cm'], pre: boards, hl: ['[data-s54b="csub|boards"]', '#view .s54bgh'], say: '在<b>社群看板</b>看其他家庭怎麼布置爸媽家。' },
      { nav: ['home', 'eshop'], hl: ['.esyb'], say: '幫爸媽家選，直接進<b>揪夜安方案專區</b>，組合最多<b>85 折</b>。' },
      { pre: () => { const S = J().S; S.esp = 'ac_hi36'; S.esz = false; S.es3d = false; J().tourGo(['home', 'eshop', 'esprod'], 'parents'); }, hl: ['[data-es="fit"]', '.esab'], say: '先用<b>AR 擺擺看</b>放進家裡，合適再加入購物車。' },
      { nav: ['home', 'm1'], hl: ['.qi[data-go="pts"]', '.qi[data-go="cpn"], .qi[data-orig="折價券"]'], say: '<b>會員點數</b>和<b>折價券</b>都在這裡，結帳時可以直接用。' },
    ] },
    advisor: { n: '案件與報價', sub: '看懂揪揪評估，一次報好價，請長輩本人確認', as: 'advisor@example.com', steps: [
      { pg: 'app', nav: ['a1'], day: '1', hl: ['.nexttrip'], say: '今天的新案件：<b>林媽媽家</b>，AR 量到的尺寸和燈號已經帶進來。' },
      { pg: 'con', nav: { view: 'case', hid: 1, tab: 1 }, day: '1', hl: ['[data-tab="1"]', '~待現場確認@.panel'], say: '先讀懂燈號與理由；AI 判定不了的，列為<b>待現場確認</b>。' },
      { pg: 'con', nav: { view: 'case', hid: 1, tab: 5 }, day: '1', hl: ['~整合報價（編輯中）@.panel'], say: '設備、安裝與工程合成<b>一張報價</b>，每次修改都留下版本。' },
      { pg: 'app', day: '1', pre: async () => { await J().openBoard(3); J().tourGo(['a1', 'apm', 'aec']); }, hl: ['~不裝鏡頭、不錄音@.card', '[data-a="elderOk"]'], say: '把手機轉給林媽媽，<b>大字</b>看會裝哪些、<b>不裝鏡頭、不錄音</b>，本人按同意才成交。' },
      { pg: 'con', nav: { view: 'case', hid: 3, tab: 7 }, day: '1', hl: ['~工作包與施工順序@.panel'], say: '工作包排好順序：<b>先動工、再安裝設備、最後長輩驗收</b>。' },
      { pg: 'app', nav: ['a1'], day: '1', hl: ['[data-s50diff]'], say: '吳師傅回報的<b>現場差異</b>在「待確認」：<b>核准</b>就通知師傅與家人，<b>退回</b>要寫原因。' },
    ] },
    tech: { n: '工單與驗收', sub: '只看自己的工單，照圖施工，請長輩驗收', as: 'tech@example.com', steps: [
      { nav: ['t1'], day: '1', hl: ['.card.focus', '~師傅只看得到工單所需資訊'], say: '只看得到<b>自己今天的工單</b>；完整地址出發當天才顯示。' },
      { day: '1', pre: clockIn, hl: ['.tmapc', '[data-tgrp]'], say: '施工圖只標<b>順序號碼</b>，顏色代表狀態，點開分區就看到要做什麼。' },
      { day: '1', pre: async () => { await clockIn(); const S = J().S; S.topen = '玄關'; S.tsel = 'pin:D2'; J().render(); }, hl: ['.trow.sel', '[data-a="tDiffGo"]'], say: '大門是鋁框，AI 帶出<b>背膠固定、不鑽孔</b>；現場不符就直接<b>回報差異</b>。' },
      { day: '1', pre: async () => { await openOrder(); const S = J().S; S.acc = {}; S.accNote = ''; J().go('tacc'); }, hl: ['.tacc'], say: '做完請林媽媽<b>逐區驗收</b>：夜燈會不會亮、按鈕按不按得到。' },
      { nav: ['t1', 't3'], day: '1', hl: ['.s80t3'], say: '結案前要有<b>近照、5 秒測試影片、保固序號</b>三樣，缺一樣就不能結案。' },
    ] },
    hq: { n: '營運總覽', sub: '試點數字、派工、揪心願，一個畫面看完', as: 'manager@example.com', steps: [
      { pg: 'adm', nav: { tab: 'live' }, day: '1', hl: ['#nav', '.today3'], say: '總部和門市主管看的是<b>同一份即時資料</b>。' },
      { pg: 'adm', nav: { tab: 'bk' }, day: '1', hl: ['~到府工單@.panel'], say: '門市的報價請求與預約都在這裡，<b>合併到府</b>同一天排好師傅。' },
      { pg: 'adm', nav: { tab: 'wl' }, day: '1', hl: ['~共鳴中@.panel'], say: '揪心願看<b>離 100 戶還差多少</b>，達門檻才進審查。' },
      { pg: 'adm', nav: { tab: 'kpi' }, day: '1', hl: ['.k5g'], say: '試點看<b>5 個指標</b>：每案服務貢獻、AR 誤差、轉換、留存、售後，<b>達標才擴展</b>。' },
    ] },
  };
  Object.values(FLOWS).forEach(f => f.steps.forEach(s => { s.pg = s.pg || (f.as === 'manager@example.com' ? 'adm' : 'app'); }));
  const SETS = { 'chen@example.com': ['safety', 'care', 'shop'], 'advisor@example.com': ['advisor'], 'tech@example.com': ['tech'], 'manager@example.com': ['hq'] };
  // ---------- 樣式（S67 v7；灰字用 #6f676c，字級 12～13px 時對白底對比 ≥ 4.5:1） ----------
  const css = document.createElement('style');
  css.textContent = `
#jgRoot{position:fixed;inset:0;z-index:10010;font:15px/1.6 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#2b2b2b;-webkit-tap-highlight-color:transparent}
#jgRoot[hidden]{display:none}
#jgRoot button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
#jgRoot button:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px #D4003C}
#jgTap{position:absolute;inset:0;cursor:pointer}
#jgMask{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
#jgDim{position:absolute;inset:0;background:rgba(20,18,20,.94)}
#jgX{position:absolute;width:48px;height:48px;display:flex;align-items:center;justify-content:center;color:#fff!important;font-size:26px!important;line-height:1;z-index:3;border-radius:10px}
#jgCol{position:absolute;overflow-y:auto;overscroll-behavior:contain;padding:58px 16px 16px;box-sizing:border-box}
#jgC .jg-hero{display:flex;align-items:center;gap:10px;min-height:92px}
#jgC .jg-hero img{width:84px;height:84px;border-radius:50%;background:#fbf3e4;object-fit:cover;border:3px solid #fff;flex:none}
#jgC .jg-say{background:#fff;border-radius:14px;padding:10px 14px;font-size:19px;font-weight:700;position:relative;line-height:1.45}
#jgC .jg-say small{display:block;font-size:13px;color:#6f676c;font-weight:400;margin-top:2px}
#jgC .jg-say:before{content:"";position:absolute;left:-7px;top:50%;margin-top:-8px;width:16px;height:16px;background:#fff;transform:rotate(45deg)}
#jgC .jg-cards{display:flex;flex-direction:column;gap:22px;margin-top:12px}
#jgC .jg-cd{display:block;width:100%;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 3px 10px rgba(0,0,0,.25)}
#jgC .jg-cd img{width:100%;height:100px;object-fit:cover;display:block}
#jgC .jg-cd .jg-pl{height:100px;background:#FBF3E4;display:flex;align-items:center;justify-content:center}#jgC .jg-cd .jg-pl img{width:76px;height:76px;object-fit:contain}
#jgC .jg-t{display:flex;align-items:center;gap:10px;padding:9px 12px;min-height:44px}
#jgRoot .jg-n{width:26px;height:26px;border-radius:50%;background:#D4003C;color:#fff;font-weight:700;text-align:center;line-height:26px;font-size:14px;flex:none;font-style:normal}
#jgRoot .jg-n.jg-done{background:#767076}
#jgRoot .jg-nm{font-size:16.5px;font-weight:700;line-height:1.4}#jgRoot .jg-nm small{display:block;font-size:12.5px;color:#6f676c;font-weight:400}
#jgC .jg-tag{display:inline-block;background:#fff;border:1.5px solid #D4003C;color:#D4003C;border-radius:4px;padding:0 6px;font-size:12px;font-weight:700;margin-left:6px;vertical-align:2px;line-height:1.5}
#jgC .jg-msg{background:#fff;border-radius:14px;padding:14px 16px;margin-top:12px;font-size:15px}
#jgRoot .jg-skip{display:block;width:100%;min-height:44px;text-align:center!important;color:#fff!important;font-size:15px!important;margin-top:14px}
#jgB{position:absolute;background:#fff;border-radius:14px;padding:12px 16px;font-size:18px;line-height:1.65;box-shadow:0 4px 14px rgba(0,0,0,.2);box-sizing:border-box;z-index:2;cursor:pointer}
#jgB:focus,#jgC:focus,#jgD:focus{outline:0}
#jgB b{color:#D4003C}
#jgB .jg-h{font-size:13px;color:#6f676c;display:flex;justify-content:space-between;align-items:center;margin:-8px -8px 0 0}
#jgB .jg-h button{min-width:44px;min-height:44px;color:#6f676c!important;font-size:13px!important;text-align:center!important}
#jgB .jg-steps{display:flex!important;align-items:center;margin:6px 0 16px!important;padding:0;list-style:none}
#jgB .jg-steps li{display:contents}
#jgB .jg-c{width:26px;height:26px;border-radius:50%;text-align:center;line-height:22px;font-size:13px;font-weight:700;box-sizing:border-box;flex:none;font-style:normal}
#jgB .jg-c.jg-d{background:#D4003C;color:#fff;border:2px solid #D4003C}
#jgB .jg-c.jg-a{background:#fff;color:#D4003C;border:2px solid #D4003C;box-shadow:0 0 0 4px #FDE7EC}
#jgB .jg-c.jg-w{background:#fff;color:#736b70;border:2px solid #d6d0d3}
#jgRoot ol,#jgRoot li,#jgRoot p{margin:0;padding:0;border:0;background:none}
#jgB .jg-ln{display:block;flex:1 1 auto;height:2px!important;min-height:0;background:#e4dfe1;min-width:6px;margin:0;padding:0;border:0;border-radius:0}
#jgB .jg-say{margin:0}
#jgB .jg-f{text-align:right;font-size:14px;color:#6f676c;margin-top:6px}
#jgB .jg-tail{position:absolute;width:20px;height:20px;background:#fff;transform:rotate(45deg)}
#jgD{position:absolute;background:#fff;border-radius:18px;padding:16px;box-shadow:0 6px 20px rgba(0,0,0,.25);box-sizing:border-box}
#jgD h3{margin:2px 0 4px;font-size:20px;line-height:1.4}#jgD .jg-g{color:#6f676c;font-size:13px}
#jgD .jg-mini{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #f1eeec;width:100%;min-height:44px}
#jgD .jg-mini:last-of-type{border-bottom:0}
#jgD .jg-mini img,#jgD .jg-mini .jg-pl{width:92px;height:52px;object-fit:cover;border-radius:8px;flex:none}
#jgD .jg-mini .jg-pl{background:#FBF3E4;display:flex;align-items:center;justify-content:center}#jgD .jg-mini .jg-pl img{width:40px;height:40px;object-fit:contain}
#jgD .jg-mini .jg-s{margin-left:auto;font-size:12.5px;color:#6f676c;white-space:nowrap}
#jgD .jg-mini.jg-done img{filter:grayscale(.7);opacity:.6}#jgD .jg-mini.jg-done .jg-nm{color:#6f676c}
#jgD .jg-skip{color:#6f676c!important;font-size:14px!important;margin-top:6px}
.jgSr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
body.jgOn #webDemo,body.jgOn #jgOpen{display:none!important}
/* S81：「導覽與展示」不再浮在右下角，改由頂列「導覽」按鈕打開，選單出現在按鈕下方 */
#webDemo .wdm{display:none!important}#webDemo:not(.open){visibility:hidden!important;pointer-events:none!important}
#webDemo.open{top:var(--hy,60px)!important;bottom:auto!important;right:var(--hx,10px)!important;z-index:10000!important}
.hhelp{position:absolute;top:50%;transform:translateY(-50%);left:41%;border:1px solid #DCDCDC;border-radius:13px;background:#fff;color:#4C5058;font-size:13px;padding:2px 10px;min-height:0}
/* 右下角浮動元件（導覽與展示）約 110px 高：各頁捲動區底部留白，最後的按鈕才不會被蓋住 */
.scroll{padding-bottom:76px!important}
body>.ft,#app .ft,.ft{padding-bottom:70px!important}
body:has(.sum) #jgOpen{bottom:auto;top:66px}
body:has(.sum) #webDemo{bottom:86px!important;top:auto}
body:has(.arsheet) #jgOpen,body:has(.arsheet) #webDemo{display:none!important}
#webDemo{flex-direction:column!important;align-items:flex-end!important;gap:6px!important;padding:0!important;background:none!important;border-radius:0!important}
#webDemo .wdm{font:700 13px "Noto Sans TC",system-ui,sans-serif;color:#fff;background:rgba(43,43,41,.86);border:0;border-radius:18px;padding:7px 12px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.18)}
#webDemo .wdm::after{content:" ▴";font-size:11px}#webDemo.open .wdm::after{content:" ▾"}
#webDemo .wdx{display:none}#webDemo.open .wdx{display:flex;flex-direction:column;gap:6px;background:rgba(43,43,41,.92);border-radius:12px;padding:8px;min-width:132px}
#webDemo .wdx small{color:#DDD;font-size:11px;text-align:center}
#webDemo .wdx button{font:700 13px "Noto Sans TC",system-ui,sans-serif!important;padding:7px 10px!important;border-radius:10px!important}
#webDemo #jgOpen{position:static!important;box-shadow:none;right:auto;bottom:auto!important;top:auto!important}
#jgOpen{position:fixed;right:16px;bottom:16px;z-index:9993;background:#D4003C;color:#fff;border:0;border-radius:22px;padding:10px 16px;font:700 14px "Noto Sans TC",system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.2);cursor:pointer}
@media (prefers-reduced-motion:reduce){#jgRoot,#jgRoot *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;
  document.head.appendChild(css);
  // ---------- 小工具 ----------
  const api = async (p, o = {}) => { const r = await fetch('/api' + p, { method: o.method || 'GET', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: o.body ? JSON.stringify(o.body) : undefined }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || '操作失敗'); return d; };
  let me = null;
  async function who() { try { me = (await api('/me')).user; } catch (e) { me = null; } return me; }
  const plain = h => h.replace(/<[^>]+>/g, '');
  function findAll(spec) {
    if (!spec) return [];
    const vis = e => e.getClientRects().length;
    if (spec[0] === '+') return [...document.querySelectorAll(spec.slice(1))].filter(vis);
    if (spec[0] !== '~') { const e = [...document.querySelectorAll(spec)].find(vis); return e ? [e] : []; }
    const [txt, up] = spec.slice(1).split('@'); let best = null, ba = 1e12;
    const root = PAGE === 'app' ? (document.getElementById('view') || document.body) : document.body;
    for (const e of root.querySelectorAll('*')) {
      if (e.closest('#jgRoot')) continue; const t = e.innerText || ''; if (!t.includes(txt)) continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const a = r.width * r.height; if (a < ba) { ba = a; best = e; }
    }
    if (best && up) best = best.closest(up) || best;
    return best ? [best] : [];
  }
  const rectOf = els => { if (!els.length) return null; const rs = els.map(e => e.getBoundingClientRect()); return { left: Math.min(...rs.map(r => r.left)), top: Math.min(...rs.map(r => r.top)), right: Math.max(...rs.map(r => r.right)), bottom: Math.max(...rs.map(r => r.bottom)) }; };
  // 可用範圍：App 用手機畫面（電腦版是置中的手機框），企業管理端與門市電腦版用整個視窗
  const clipRect = () => { const v = PAGE === 'app' && document.getElementById('view'); if (v) { const r = v.getBoundingClientRect(); if (r.width > 100 && r.height > 100) return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; } const vv = window.visualViewport; if (vv) return { left: vv.offsetLeft, top: vv.offsetTop, right: vv.offsetLeft + vv.width, bottom: vv.offsetTop + vv.height }; return { left: 0, top: 0, right: innerWidth, bottom: innerHeight }; }; // 手機看電腦版頁面時，只用看得到的那一塊
  const seen = () => { try { const v = JSON.parse(LS.get(SEEN) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const markSeen = id => { const s = seen(); if (!s.includes(id)) { s.push(id); LS.set(SEEN, JSON.stringify(s)); } };
  // 哪些流程：依登入的帳號；沒登入時，App 給陳小姐的三張、企業管理端給總部、門市電腦版登入頁給門市店員
  function setFor() {
    const e = me && me.email;
    if (e) return SETS[e] ? { ids: SETS[e] } : { ids: [], other: true };
    if (PAGE === 'app') return { ids: SETS['chen@example.com'], login: 'chen@example.com' };
    if (NEXT_CON || PAGE === 'con') return { ids: SETS['advisor@example.com'], login: 'advisor@example.com' };
    return { ids: SETS['manager@example.com'], login: 'manager@example.com' };
  }
  // ---------- 畫面元件 ----------
  let root = null, live = null, mode = '', busy = false, tok = 0, shownAt = 0, lastFocus = null, cur = null, placeT = 0;
  function ensure() {
    if (root) return;
    root = document.createElement('div'); root.id = 'jgRoot'; root.hidden = true; document.body.appendChild(root);
    live = document.createElement('div'); live.className = 'jgSr'; live.setAttribute('aria-live', 'polite'); live.id = 'jgLive'; document.body.appendChild(live);
    root.addEventListener('click', onClick);
  }
  const closeBtn = () => `<button type="button" id="jgX" data-t="close" aria-label="關閉導覽">✕</button>`;
  function placeX() { const x = document.getElementById('jgX'); if (!x) return; const c = clipRect(); x.style.left = c.left + 2 + 'px'; x.style.top = c.top + 2 + 'px'; }
  function colBox(el) { const c = clipRect(); const w = Math.min(c.right - c.left, 440); Object.assign(el.style, { left: c.left + (c.right - c.left - w) / 2 + 'px', top: c.top + 'px', width: w + 'px', height: c.bottom - c.top + 'px' }); }
  function openUI() { ensure(); if (root.hidden) lastFocus = document.activeElement; root.hidden = false; document.body.classList.add('jgOn'); openBtn(false); }
  function hideUI() { if (root) { root.hidden = true; root.innerHTML = ''; } document.body.classList.remove('jgOn'); mode = ''; cur = null; }
  const thumb = f => f.img ? `<img src="${IMG}${f.img}" alt="" style="object-position:${f.pos}">` : `<span class="jg-pl"><img src="home/jiujiu_ai.png" alt=""></span>`;
  // 選功能
  async function chooser() {
    const t = ++tok; await who(); if (t !== tok) return;
    restoreT3(); LS.del(K_FLOW); LS.del(K_STEP); LS.del(DS);
    openUI(); mode = 'chooser';
    const S = setFor(), F = S.ids.map(id => [id, FLOWS[id]]);
    const one = F.length === 1;
    const hero = `<div class="jg-hero"><img src="${IMG}67_導覽_揪揪頭像_v1.jpg" alt="揪揪"><div class="jg-say">${S.other ? '這個帳號沒有導覽' : one ? '這是你今天會用到的功能' : '想先了解哪個功能？'}${S.other ? '<small>請改用陳小姐的示範帳號登入</small>' : one ? '' : '<small>看完一個，可以再選下一個</small>'}</div></div>`;
    const cards = F.map(([id, f], k) => `<button type="button" class="jg-cd" data-flow="${id}">${f.img ? `<img src="${IMG}${f.img}" alt="" style="object-position:${f.pos}">` : '<span class="jg-pl"><img src="home/jiujiu_ai.png" alt=""></span>'}<span class="jg-t"><i class="jg-n">${k + 1}</i><span class="jg-nm">${f.n}${k === 0 && !one ? '<span class="jg-tag">推薦</span>' : ''}<small>${f.sub}</small></span></span></button>`).join('');
    root.innerHTML = `<div id="jgDim"></div>${closeBtn()}<div id="jgCol"><div id="jgC" role="dialog" aria-modal="true" aria-label="導覽：選擇想了解的功能" tabindex="-1">${hero}<div class="jg-cards">${cards}</div><button type="button" class="jg-skip" data-t="off">先不用，我自己逛</button></div></div>`;
    colBox(document.getElementById('jgCol')); placeX();
    say(S.other ? '這個帳號沒有導覽' : one ? `這是你今天會用到的功能：${F[0][1].n}` : '想先了解哪個功能？');
    focusIn('#jgC');
  }
  // 看完一個
  function done(id) {
    openUI(); mode = 'done'; maskDraw([]);
    const f = FLOWS[id], S = setFor(), sn = seen(), N = f.steps.length;
    const L = S.ids.map((k, x) => { const g = FLOWS[k], d = sn.includes(k); return `<button type="button" class="jg-mini${d ? ' jg-done' : ''}" data-flow="${k}">${thumb(g)}<i class="jg-n${d ? ' jg-done' : ''}">${x + 1}</i><span class="jg-nm">${g.n}<small>${g.steps.length} 步</small></span>${d ? '<span class="jg-s">已看完</span>' : ''}</button>`; }).join('');
    root.innerHTML = `<div id="jgDim" style="background:rgba(20,18,20,.6)"></div>${closeBtn()}<div id="jgCol"><div id="jgD" role="dialog" aria-modal="true" aria-label="導覽：${f.n}介紹完畢" tabindex="-1"><div class="jg-g">${f.n}　${N}／${N}</div><h3>「${f.n}」介紹完畢</h3><div class="jg-g" style="margin:10px 0 4px">還想了解哪個功能？</div>${L}<button type="button" class="jg-skip" data-t="off">先不用，我自己逛</button></div></div>`;
    const col = document.getElementById('jgCol'); colBox(col); const d = document.getElementById('jgD'); d.style.position = 'relative'; d.style.marginTop = '52px'; col.style.paddingTop = '0'; placeX();
    say(`「${f.n}」介紹完畢，還想了解哪個功能？`);
    focusIn('#jgD');
  }
  function say(t) { if (live) { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 60); } }
  function focusIn(sel) { setTimeout(() => { const e = document.querySelector(sel); if (e) e.focus({ preventScroll: true }); }, 30); }
  // 選了一個功能：沒登入就先用示範帳號一鍵登入（陳小姐／門市店員／總部），之後整條流程不換帳號
  async function pick(id) {
    if (busy) return; const f = FLOWS[id]; if (!f) return;
    busy = true;
    try {
      await who();
      if (!me) { LS.set(K_FLOW, id); LS.set(K_STEP, '0'); LS.del(DS); hideUI(); await demoLogin(f.as); await who(); }
      if (!me || me.email !== f.as) { busy = false; chooser(); return; }
      LS.set(K_FLOW, id); LS.set(K_STEP, '0'); LS.del(DS); LS.del(OFF);
    } finally { busy = false; }
    step();
  }
  async function demoLogin(email) {
    const b = document.querySelector(`[data-demo="${email}"]`); if (b) { b.click(); await wait(2500); return; }
    await api('/auth/login', { method: 'POST', body: { email, password: 'demo1234' } }); location.reload(); await wait(10000);
  }
  // ---------- 一步 ----------
  async function step() {
    const id = LS.get(K_FLOW), f = FLOWS[id]; if (!f) return chooser();
    const i = Math.max(0, Math.min(+LS.get(K_STEP) || 0, f.steps.length - 1)), s = f.steps[i];
    const t = ++tok; busy = true; openUI(); mode = 'step'; cur = { id, i };
    if (!root.querySelector('#jgB')) root.innerHTML = `<svg id="jgMask" aria-hidden="true"><path fill="rgba(20,18,20,0.62)" fill-rule="evenodd"></path></svg><div id="jgTap" aria-hidden="true"></div>${closeBtn()}`;
    placeX();
    await who(); if (t !== tok) return;
    if (!me || me.email !== f.as) { busy = false; chooser(); return; } // 帳號不對（例如中途自己登出）：回到選功能，不幫你換帳號
    // 換畫面：同一個帳號，從 App 到門市電腦版或企業管理端（不登出）
    if (s.pg !== PAGE) { location.href = PURL[s.pg]; return; }
    // 示範時間：每一步只切一次（之後使用者自己切換，導覽不再蓋掉）
    const D = window.JJJDEMO, mark = id + ':' + i;
    if (s.day && D && LS.get(DS) !== mark) { LS.set(DS, mark); if (D.day() !== s.day) { await D.set(s.day); return; } }
    try { await nav(s); if (s.pre) await s.pre(); } catch (e) {}
    if (t !== tok) return;
    await waitFor(() => s.hl.every(h => findAll(h).length), 3000);
    if (t !== tok) return;
    const els = findAll(s.hl[0]); if (els[0]) els[0].scrollIntoView({ block: els[0].getBoundingClientRect().height > (innerHeight * 0.45) ? 'start' : 'center' });
    await wait(250); if (t !== tok) return;
    bubble(f, i); busy = false; shownAt = Date.now();
    say(`${f.n} ${i + 1}／${f.steps.length}：${plain(s.say)}`);
    focusIn('#jgB');
  }
  async function nav(s) {
    if (!s.nav) return;
    if (PAGE === 'app' && J()) { const st = s.nav.slice(), last = st.pop(); J().tourGo(st.length ? st : [last], 'parents'); if (st.length) J().go(last); await wait(800); } // go() 會載入該畫面的資料（例：預約時段）
    else if (PAGE === 'con' && window.JCON) { Object.assign(window.JCON.ST, s.nav); window.JCON.render(); await wait(500); }
    else if (PAGE === 'adm') { const b = document.querySelector(`#nav [data-tab="${s.nav.tab}"]`); if (b) b.click(); else if (window.JJJA) window.JJJA.go(s.nav.tab); await wait(900); }
  }
  const circles = (i, N) => `<ol class="jg-steps" aria-label="第 ${i + 1} 步，共 ${N} 步">${Array.from({ length: N }, (_, k) => `${k ? '<li aria-hidden="true"><span class="jg-ln"></span></li>' : ''}<li><i class="jg-c ${k < i ? 'jg-d' : k === i ? 'jg-a' : 'jg-w'}"${k === i ? ' aria-current="step"' : ''}>${k + 1}</i></li>`).join('')}</ol>`;
  function bubble(f, i) {
    const s = f.steps[i], N = f.steps.length, dl = s.dl ? '｜' + DAYN[s.dl] : '';
    let b = document.getElementById('jgB');
    if (!b) { b = document.createElement('div'); b.id = 'jgB'; b.setAttribute('role', 'dialog'); b.tabIndex = -1; root.appendChild(b); }
    b.setAttribute('aria-label', `導覽：${f.n}`);
    b.innerHTML = `<div class="jg-tail" aria-hidden="true"></div><div class="jg-h"><span>${f.n}　${i + 1}／${N}${dl}</span><button type="button" data-t="skip">略過</button></div>${circles(i, N)}<p class="jg-say">${s.say}</p><div class="jg-f">點畫面任一處繼續</div>`;
    place();
  }
  // 遮罩挖洞＋泡泡位置：目標下方放得下就放下方，否則放上方；太高的目標只亮出泡泡放得下的那一段
  function place() {
    if (mode !== 'step' || !cur) { if (mode) { placeX(); const col = document.getElementById('jgCol'); if (col) colBox(col); } return; }
    const f = FLOWS[cur.id], s = f.steps[cur.i], b = document.getElementById('jgB'); if (!b) return;
    const c = clipRect(), pad = 6, gap = 14;
    const W = Math.min(c.right - c.left - 32, 420); b.style.width = W + 'px';
    const bh = b.offsetHeight;
    let holes = s.hl.map(h => rectOf(findAll(h))).filter(Boolean).map(r => ({ left: Math.max(r.left, c.left) - pad, top: Math.max(r.top, c.top) - pad, right: Math.min(r.right, c.right) + pad, bottom: Math.min(r.bottom, c.bottom) + pad })).filter(r => r.right - r.left > 12 && r.bottom - r.top > 12);
    const maxH = c.bottom - c.top - bh - gap - 40;
    holes = holes.map(r => r.bottom - r.top > maxH ? Object.assign({}, r, { bottom: r.top + Math.max(80, maxH) }) : r);
    const u = holes.length ? { left: Math.min(...holes.map(r => r.left)), top: Math.min(...holes.map(r => r.top)), right: Math.max(...holes.map(r => r.right)), bottom: Math.max(...holes.map(r => r.bottom)) } : null;
    // 泡泡放的位置：依序試「第 1 個亮處的下方、上方」「所有亮處的下方、上方」「畫面底部、頂部」，選不蓋住亮處的第一個
    const h0 = holes[0], fits = y => y >= c.top + 50 && y + bh <= c.bottom - 8;
    const over = y => holes.reduce((a, r) => a + Math.max(0, Math.min(r.bottom, y + bh) - Math.max(r.top, y)), 0);
    const cands = [];
    if (h0) cands.push([h0.bottom + gap, h0], [h0.top - gap - bh, h0]);
    if (u) cands.push([u.bottom + gap, u], [u.top - gap - bh, u]);
    cands.push([c.bottom - bh - 16, h0], [c.top + 56, h0]);
    const ok = cands.filter(([y]) => fits(y));
    const [top, anc] = ok.find(([y]) => !over(y)) || ok.sort((x, y) => over(x[0]) - over(y[0]))[0] || [c.bottom - bh - 16, h0];
    const cx = anc ? (anc.left + anc.right) / 2 : (c.left + c.right) / 2;
    const left = Math.max(c.left + 16, Math.min(cx - W / 2, c.right - 16 - W));
    Object.assign(b.style, { left: left + 'px', top: top + 'px' });
    const tl = b.querySelector('.jg-tail'), below = anc && top >= anc.bottom - 2, above = anc && top + bh <= anc.top + 2;
    if (tl) { if (!below && !above) tl.style.display = 'none'; else { tl.style.display = ''; tl.style.left = Math.max(14, Math.min(cx - left - 10, W - 34)) + 'px'; tl.style.top = below ? '-9px' : ''; tl.style.bottom = below ? '' : '-9px'; } }
    maskDraw(holes); placeX();
  }
  function maskDraw(H) {
    const m = document.getElementById('jgMask'); if (!m) return;
    const W = innerWidth, Hh = innerHeight, rr = (r, k) => { const x = r.left, y = r.top, w = r.right - r.left, h = r.bottom - r.top, q = Math.min(k, w / 2, h / 2); return `M${x + q} ${y}H${x + w - q}A${q} ${q} 0 0 1 ${x + w} ${y + q}V${y + h - q}A${q} ${q} 0 0 1 ${x + w - q} ${y + h}H${x + q}A${q} ${q} 0 0 1 ${x} ${y + h - q}V${y + q}A${q} ${q} 0 0 1 ${x + q} ${y}Z`; };
    m.setAttribute('viewBox', `0 0 ${W} ${Hh}`); m.setAttribute('width', W); m.setAttribute('height', Hh);
    m.firstChild.setAttribute('d', `M0 0H${W}V${Hh}H0Z` + H.map(r => rr(r, 10)).join(''));
  }
  // ---------- 操作 ----------
  function go(d) {
    if (mode !== 'step' || !cur || busy) return; if (Date.now() - shownAt < 250) return;
    const f = FLOWS[cur.id], n = cur.i + d;
    if (n < 0) return;
    if (n >= f.steps.length) { markSeen(cur.id); restoreT3(); LS.del(K_FLOW); LS.del(K_STEP); LS.del(DS); done(cur.id); return; }
    LS.set(K_STEP, String(n)); step();
  }
  function onClick(e) {
    const b = e.target.closest('button');
    const t = b && b.dataset.t;
    if (t === 'close' || t === 'off') { e.stopPropagation(); return stop(); }
    if (t === 'skip') { e.stopPropagation(); return chooser(); }
    if (b && b.dataset.flow) { e.stopPropagation(); return pick(b.dataset.flow); }
    if (mode === 'step') { e.stopPropagation(); go(1); }
  }
  // 關閉：整個導覽關掉（含 Escape），之後從「導覽與展示」或「導覽」按鈕再打開
  function stop() { tok++; busy = false; restoreT3(); LS.del(K_FLOW); LS.del(K_STEP); LS.del(DS); LS.set(OFF, '1'); hideUI(); openBtn(true); if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); }
  function restoreT3() { const v = LS.get(T3); if (v == null) return; if (v) LS.set('jjj_rw', v); else LS.del('jjj_rw'); LS.del(T3); }
  function start() { LS.del(OFF); chooser(); }
  document.addEventListener('keydown', e => {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stop(); return; }
    if (mode !== 'step') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  }, true);
  // 遮罩擋住頁面點擊：導覽進行中只接受導覽自己的按鈕
  addEventListener('resize', () => place()); if (window.visualViewport) { visualViewport.addEventListener('resize', () => place()); visualViewport.addEventListener('scroll', () => place()); }
  document.addEventListener('scroll', () => { cancelAnimationFrame(placeT); placeT = requestAnimationFrame(place); }, true);
  setInterval(() => { if (root && !root.hidden && !busy) place(); }, 900);
  // ---------- 「導覽與展示」按鈕（瀏覽器展示版）：開啟導覽與重設資料合成一顆，點開再選 ----------
  function mergeDemo() { const d = document.getElementById('webDemo'); if (!d || getComputedStyle(d).display === 'none') return null; if (d._m) return d; d._m = 1;
    const box = document.createElement('div'); box.className = 'wdx'; const cap = document.createElement('small'); cap.textContent = '瀏覽器展示版'; box.appendChild(cap);
    [...d.childNodes].forEach(k => { if (k.nodeType === 1) box.appendChild(k); else k.remove(); });
    const m = document.createElement('button'); m.type = 'button'; m.className = 'wdm'; m.textContent = '導覽與展示'; m.setAttribute('aria-expanded', 'false');
    m.onclick = () => { const o = d.classList.toggle('open'); m.setAttribute('aria-expanded', String(o)); placeDemo(); };
    d.appendChild(box); d.appendChild(m); return d; }
  function openBtn(show) {
    let b = document.getElementById('jgOpen'); if (!show) return;
    const d = mergeDemo();
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'jgOpen'; b.textContent = '開啟導覽'; b.onclick = () => { if (d) { d.classList.remove('open'); const m = d.querySelector('.wdm'); if (m) m.setAttribute('aria-expanded', 'false'); } start(); }; if (d) { const x = d.querySelector('.wdx'); x.insertBefore(b, x.children[1] || null); } else document.body.appendChild(b); }
    placeDemo(); if (!d) b.style.bottom = demoLift(16) + 'px';
  }
  // 手機版 App 底部有選單列：展示版標籤放在選單列上方，不蓋住「會員中心」等按鈕
  function placeDemo() {
    const d = document.getElementById('webDemo'); if (!d) return;
    const v = PAGE === 'app' && document.getElementById('view'), vb = v && v.getBoundingClientRect().bottom;
    const nv = v && [...v.querySelectorAll('nav.nav')].find(n => { const r = n.getBoundingClientRect(); return r.height && Math.abs(r.bottom - vb) < 4; });
    const want = nv ? Math.max(10, Math.round(innerHeight - nv.getBoundingClientRect().top) + 6) + 'px' : '10px';
    if (d.style.bottom !== want) d.style.bottom = want;
  }
  function demoLift(base) { placeDemo(); const d = document.getElementById('webDemo'); if (!d) return base; const r = d.getBoundingClientRect(); if (!r.height) return base; return Math.max(base, Math.round(innerHeight - r.top) + 8); }
  const mo = new MutationObserver(() => { if (!root || root.hidden) placeDemo(); });
  mo.observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
  // S81：頂列「導覽」按鈕：打開「開啟導覽／重設示範資料」選單（電腦版 App 沒有這個選單，就直接開導覽）
  window.JJJHELP = function (b) { const d = mergeDemo(); if (!d) { start(); return; } openBtn(true); const r = b.getBoundingClientRect();
    d.style.setProperty('--hy', Math.round(r.bottom + 6) + 'px'); d.style.setProperty('--hx', Math.max(8, Math.round(innerWidth - r.right)) + 'px');
    const o = d.classList.toggle('open'); b.setAttribute('aria-expanded', String(o));
    if (o) setTimeout(() => document.addEventListener('click', function off(e) { if (d.contains(e.target) || e.target === b) return; d.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', off, true); }, true), 0); };
  window.JJJGUIDE = { start, stop, flows: FLOWS, sets: SETS, isOpen: () => !!(root && !root.hidden), state: () => ({ mode, flow: cur && cur.id, step: cur && cur.i, busy }), missing: () => (mode === 'step' && cur ? FLOWS[cur.id].steps[cur.i].hl.filter(h => !findAll(h).length) : []) };
  // 頁面載入（含換畫面、切示範時間後）自動接續流程；第一次打開自動出現選功能，按 ✕ 或「先不用」後不再自動出現
  const begin = () => {
    mergeDemo();
    if (LS.get(OFF)) { openBtn(true); return; }
    if (FLOWS[LS.get(K_FLOW)]) step(); else chooser();
  };
  setTimeout(begin, 1400);
})();
