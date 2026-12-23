// 揪居家導覽（S67，2026/12/14 使用者「照這樣改」示意 S67 v7 與導覽文字稿 v1）
// S93（12/17 使用者「照這樣改」）：App 改兩層。第一層＝登入後在首頁介紹主要功能（每次登入一次）；第二層＝點進某個功能才照真正的點擊順序教（每個功能每次登入一次）。
// 泡泡改「上一步／下一步」，點遮罩不再往下走；點亮處的按鈕＝自己操作，導覽跟著走。關掉時提示右上角「導覽」鈕。企業管理端、門市電腦版照舊。
// 先選一個功能（插畫卡片），導覽只走那一條：半透明遮罩挖洞＋對話泡泡；看完再問想了解哪個功能。
// 流程依登入的帳號分開，流程中不登出、不換帳號；門市店員可在 App 與門市電腦版之間切換（同一個帳號）。
// 舊版（右側說明面板、跨身分 27 步、「林媽媽家的一週」）封存在 舊版/2026-12-14_S67前/guide.js。
(function () {
  if (window.JJJ_LIVE) return; // 實用版不顯示導覽
  const PAGE = /admin\.html/.test(location.pathname) ? 'adm' : /consultant\.html/.test(location.pathname) ? 'con' : 'app';
  const PURL = { app: 'app.html', con: 'consultant.html', adm: 'admin.html' };
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const MINI = 'jjj_g_mini', K_FLOW = 'jjj_g_flow', K_STEP = 'jjj_g_step', OFF = 'jjj_g_off', DS = 'jjj_g_dset', SEEN = 'jjj_g_seen', T3 = 'jjj_g_t3';
  const NEXT_CON = PAGE === 'adm' && /[?&]next=consultant\.html/.test(location.search); // 從門市店員電腦版被導來登入頁
  const IMG = 'home/tour/';
  const DAYN = { 1: '第 1 天', 7: '第 7 天', 30: '第 30 天', 180: '半年後' };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (fn, ms = 4000) => { for (let t = 0; t < ms; t += 200) { const r = fn(); if (r) return r; await wait(200); } return null; };
  const J = () => window.JJJ;
  const openOrder = async () => { const S = J().S; if (S.stack.includes('tc') && S.order) return; if (S.stack[S.stack.length - 1] !== 't1') { J().tourGo(['t1']); await wait(600); } const c = await waitFor(() => document.querySelector('#view .card.focus')); if (c) { c.click(); await wait(1200); } };
  // 師傅要先打卡到府才看得到施工圖（tech3.js）：導覽先記下原本的打卡狀態，看完流程再還原
  const clockIn = async () => { await openOrder(); const T = window.JJJT3, S = window.JJJAPP && window.JJJAPP.S; if (!T || !S || !S.order) return; if (LS.get(T3) == null) LS.set(T3, LS.get('jjj_rw') || ''); T.put({ go: Date.now(), arrived: Date.now(), in: Date.now(), k4: Date.now(), rv: Date.now() }); S.t3real = true; J().render(); await wait(400); };
  // S97：師傅到府四步（出發、到了、打招呼）：導覽先記下原本狀態，看完流程再還原（同 clockIn）
  const t3at = async p => { await openOrder(); const T = window.JJJT3, S = window.JJJAPP && window.JJJAPP.S; if (!T || !S || !S.order) return; if (LS.get(T3) == null) LS.set(T3, LS.get('jjj_rw') || ''); T.put(Object.assign({ go: 0, arrived: 0, in: 0, k4: 0, rv: 0 }, p)); S.t3real = false; if (S.stack[S.stack.length - 1] !== 'tc') J().go('tc'); else J().render(); await wait(400); };
  const advCase = async () => { const b = await waitFor(() => document.querySelector('#view [data-a="advCase"]')); if (b) { b.click(); await wait(800); } };
  const boards = async () => { const b = await waitFor(() => document.querySelector('#view [data-s54b="csub|boards"]')); if (b) b.click(); await waitFor(() => document.querySelector('#view .s54bwish')); };
  // ---------- 流程與步驟（文字照導覽文字稿 v1；<b>＝紅色粗體重點字） ----------
  // pg：哪個畫面（app／con 門市電腦版／adm 企業管理端）；nav：帶到哪裡；hl：亮哪裡（CSS 選擇器，或「~文字@往外找的選擇器」）
  // day：示範時間（store11.js 的 JJJDEMO），dl：泡泡上顯示的示範時間
  const FLOWS = {
    // ---------- 第一層：首頁介紹（S93-7、S93-3～5） ----------
    chenHome: { n: '首頁介紹', home: 1, as: 'chen@example.com', steps: [
      { lb: '揪居家', nav: ['home'], hl: ['#view .hgrid'], say: '揪居家幫爸媽家做居家安全評估。圖示外圍有<b>粉色光暈</b>的可以點，右上角有紅點的是這次新增的功能。' },
      { lb: '保固報修', nav: ['home'], hl: ['%#view .hgrid|50,18,74,51', '#view .hg2'], say: '家電買了之後，<b>保固、保養和報修</b>都從這兩個圖示進去。' },
      { lb: '導覽', nav: ['home'], hl: ['#view .hhelp'], say: '想再看一次介紹，點右上角的<b>「導覽」</b>。進到各功能頁面再按「導覽」，會看到那一頁的操作說明。' },
    ] },
    elderHome: { n: '首頁介紹', home: 1, big: 1, as: 'elder@example.com', steps: [
      { lb: '待確認', nav: ['eldh'], hl: ['#view [data-s93h]', '#view [data-s93="pend"]'], say: '女兒送來要您確認的事情，都放在<b>「待確認」</b>。' },
      { lb: '家裡的服務', nav: ['eldh'], hl: ['#view .s93e'], say: '「家裡的服務」看保固和保養，「今天誰會來」看師傅到哪裡了。想找女兒，按<b>「打給女兒」</b>。' },
    ] },
    advHome: { n: '首頁介紹', home: 1, as: 'advisor@example.com', steps: [
      { lb: '今日數字', nav: ['a1'], hl: ['#view [data-s93h]'], say: '上方三個數字是今天的行程、待核准和待派工，<b>紅字</b>代表要先處理。常用功能在下方八格，有紅點代表有事情待處理。' },
      { lb: '下一個行程', nav: ['a1'], hl: ['#view .nexttrip'], say: '下一個行程是林媽媽家。按<b>「開始問診」</b>，揪揪的評估結果和 AR 尺寸會一起帶進來。' },
    ] },
    techHome: { n: '首頁介紹', home: 1, as: 'tech@example.com', steps: [
      { lb: '今日工單', nav: ['t1'], hl: ['#view [data-s93h]'], say: '上方是今天的工單數、揪揪排好的車程和<b>下一站</b>時間。出發、打卡、施工和完工拍照都在下方八格。' },
      { lb: '打開工單', nav: ['t1'], hl: ['#view .card.focus'], say: '點開<b>今天的工單</b>，可以看到要帶的設備、地址和施工順序。' },
    ] },
    // ---------- 第二層：點進功能才出現（S98：只停核心步驟；按「知道了，我來按」收成一條自己操作，按「幫我按（示範）」代按並帶入示範資料） ----------
    safety: { n: '爸媽家安全評估', sub: '用手機量一量，知道哪裡要改善，再預約門市', img: '67_導覽_安全評估_v1.jpg', pos: 'center 72%', as: 'chen@example.com', on: ['m2'], steps: [
      { lb: '開始', nav: ['home', 'm2'], day: '1', hl: ['#view [data-go="b1"]'], say: '評估分成說說看、拍照、AR 量測三段，大約 5 分鐘，<b>不用填問卷</b>。', act: '請點紅框裡的「開始 AR 量測」，下一頁再點「開始評估」。' },
      { lb: '說說看', pre: async () => { J().tourGo(['home', 'm2', 's70b'], 'parents'); }, hl: ['.s70chiprow', '.s70ta'], say: '先說說爸媽家的狀況。可以點上面的標籤，也可以<b>打字或按麥克風</b>說。', act: '說完後點最下方的「下一步：拍照」。下一頁要拍 3 張照片，照片只在手機上分析，不會上傳。' },
      { lb: 'AR 量測', pre: async () => { await window.JJJS70.ensure(); J().tourGo(['home', 'm2', 's70d'], 'parents'); }, hl: ['#view .s70mid', '#view .s70bar .btn'], say: '用手機量<b>走道寬度和門檻高度</b>。手機不支援 AR 的話，直接輸入數字也可以。', act: '量完後點最下方的「下一步：確認揪揪看到的」。' },
      { lb: '確認燈號', pre: async () => { await window.JJJS70.ensure(); J().tourGo(['home', 'm2', 's70e'], 'parents'); }, hl: ['.s70lsum', '.s70foot'], say: '燈號是依規則判斷的，每一項要<b>你按「對」</b>才算數。', act: '每一項按「對」或「不對」。全部確認後，接下來三頁依序是要裝哪些、改善前後和影片。' },
      { lb: '決定', pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 'm2', 's70i'], 'parents'); }, hl: ['.s70opt', '.s70share'], say: '到這一頁才會看到<b>價格</b>。可以先分享給家人商量，再預約高雄民族店報價。', act: '點「預約門市報價」，或點「分享給家人」。' },
    ] },
    // ---------- S97 第二層（陳小姐）：報價與安裝進度、保固與保養、線上報修、社群、活動與點數 ----------
    quote: { n: '報價與安裝進度', sub: '看門市報價、選付款方式，追安裝 4 段進度', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 40%', as: 'chen@example.com', on: ['ip', 'pl'], steps: [
      { lb: '報價內容', nav: ['home', 'm2', 'pl'], day: '7', dl: '1', hl: ['[data-s63q="1"]'], say: '報價把設備、安裝和工程合在一張，可以選<b>一次付清或以租代買</b>。實際價格以門市店員報價為準。', act: '看完後點左上角的「返回」。' },
      { lb: '安裝四段', nav: ['home', 'm2', 'ip'], day: '7', dl: '7', hl: ['.s4hd'], say: '安裝分成預約確認、到府前準備、施工、驗收<b>四段</b>。已完成的段落可以點開回看。', act: '點上方任一個段落。' },
      { lb: '師傅位置', nav: ['home', 'm2', 'ip'], day: '7', dl: '7', hl: ['#view [data-go="trk"]'], say: '師傅出發後，可以在這裡看<b>工程車的位置</b>。施工完成後，師傅會請媽媽逐區驗收。', act: '點「查看」。' },
    ] },
    warranty: { n: '保固與保養', sub: '家電檔案、保固到期、保養提醒和半年健檢', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 60%', as: 'chen@example.com', on: ['hf', 'wsub', 'wty'], steps: [
      { lb: '家電檔案', nav: ['home', 'm2'], day: '180', dl: '180', hl: ['#view [data-go="hf"]'], say: '媽媽家的家電和揪夜安設備都記在<b>「家電檔案」</b>，有紅點的是需要處理的。', act: '點「家電檔案」。' },
      { lb: '保養提醒', nav: ['home', 'mysvc'], day: '180', dl: '180', pre: () => { const S = J().S; S.msT2 = 'care'; S.msS = 'all'; J().render(); }, hl: ['~系統依使用 11 年主動提醒，陳小姐一鍵預約', '[data-h2t="care"]'], say: '冷氣該清洗時，系統會<b>主動提醒</b>。夜燈每半年先遠端檢查，有異常才派師傅。', act: '點「保養清洗」。' },
    ] },
    repair: { n: '線上報修', sub: '壞了一鍵報修，保固自動帶出，追進度', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 75%', as: 'chen@example.com', on: ['rb', 'rbs', 'mysvc'], steps: [
      { lb: '選類別', nav: ['home', 'rb'], day: '180', dl: '180', hl: ['#view [data-bkgo="rep"]', '#view [data-bk="pick"]'], say: '先選「維修與安裝」或「保養清洗」。不確定選哪個，可以直接<b>告訴揪揪</b>哪裡壞了。', act: '點「維修與安裝」。' },
      { lb: '追進度', nav: ['home', 'mysvc'], day: '180', dl: '180', pre: () => { const S = J().S; S.msT2 = 'rep'; S.msS = 'all'; J().render(); }, hl: ['#view [data-h2s="doing"]', '#view [data-s4open]'], say: '送出後，到<b>「我的服務」</b>看處理到哪一步，完成後可以給評價。', act: '點「看服務進度」。' },
    ] },
    community: { n: '揪居家社群', sub: '問大家、看看板、揪心願「我也需要」', img: '67_導覽_購物會員_v1.jpg', pos: 'center 30%', as: 'chen@example.com', on: ['cm'], steps: [
      { lb: '發文', nav: ['home', 'cm'], day: '180', dl: '180', hl: ['#view .s54bsay', '#view .s54bsend'], say: '爸媽家有小困擾，可以<b>發文問大家</b>，揪揪會幫你整理回覆。', act: '點「發文」。' },
      { lb: '揪心願', nav: ['home', 'cm'], day: '180', dl: '180', pre: boards, hl: ['.s54bwish'], say: '媽媽說過的一句話可以發成<b>揪心願</b>，其他家也有同樣需要，就會按「我也需要」。', act: '點「揪心願」。' },
    ] },
    points: { n: '活動與點數', sub: '報名門市活動，查點數與折價券', img: '67_導覽_購物會員_v1.jpg', pos: 'center 60%', as: 'chen@example.com', on: ['act95', 'act95d', 'pts', 'cpn'], steps: [
      { lb: '報名活動', nav: ['home', 'act95'], day: '7', dl: '7', hl: ['#view [data-a95="sheet|f"]', '#view [data-a95c="night"]'], say: '可以切換門市和篩選活動。揪夜安的<b>夜間防跌體驗</b>現在開放報名，其他活動陸續開放。', act: '點「夜間防跌體驗」。' },
      { lb: '出示折價券', nav: ['home', 'm1', 'cpn'], day: '7', dl: '7', hl: ['#view [data-cpnt="use"]', '#view .ub'], say: '在門市結帳時按<b>「出示」</b>給店員掃描，線上購物結帳也可以用。', act: '點「出示」。' },
    ] },
    // S93-10：線上購物照「依空間逛」的點擊順序
    shop: { n: '線上購物', sub: '依空間逛、看方案與評價、擺擺看、結帳用點數', img: '67_導覽_購物會員_v1.jpg', pos: 'center 45%', as: 'chen@example.com', on: ['eshop'], steps: [
      { lb: '揪夜安', nav: ['home', 'eshop'], pre: () => { const c = window.JJJS54C; if (c && c.tab) { c.tab('space'); J().render(); } }, hl: ['#view [data-s54c="plan"]'], say: '目前開放的空間是<b>揪夜安</b>，範圍是臥室到浴室。', act: '點「揪夜安」，到「選組合」展開商品清單，再點「看商品頁」。' },
      { lb: '先放家裡看', pre: () => { const S = J().S; S.esp = 'light'; S.es3d = false; S.esnc = false; J().tourGo(['home', 'eshop', 'x35d', 'esprod'], 'parents'); }, hl: ['#view .prow .pg'], say: '買之前可以先在家裡看看。<b>AR 放現場</b>用相機量尺寸，「放進我家」看擺好的樣子，也能分享給家人一起看。', act: '點「AR 放現場」。' },
      { lb: '評價與發問', pre: () => { const S = J().S; S.esp = 'light'; S.es3d = false; J().tourGo(['home', 'eshop', 'x35d', 'esprod'], 'parents'); }, hl: ['#view .esab [data-esadd]'], say: '往下滑可以看<b>其他人的評價</b>，也可以公開發問或私訊門市。', act: '決定後點「加入購物車」。' },
      { lb: '結帳', pre: () => { const C = window.JJJCART; if (C && C.count && !C.count()) C.put([{ sku: 'light', qty: 1 }]); J().tourGo(['home', 'eshop', 'escart'], 'parents'); }, hl: ['#view .scroll'], say: '結帳時可以使用<b>會員點數和折價券</b>。', act: '點「結帳」。' },
    ] },
    // ---------- S97 第二層（門市店員）：開始問診、現場差異、今日到府 ----------
    advAsk: { n: '開始問診', sub: '讀燈號、補現場待確認，交給長輩大字確認', as: 'advisor@example.com', on: ['a2'], ctx: 1, steps: [
      { lb: '開始問診', nav: ['a1'], day: '1', hl: ['#view [data-s93="case"]'], say: '客人到店後按「開始問診」，揪揪的評估結果和 <b>AR 尺寸</b>會自動帶入。', act: '點「開始問診」。' },
      { lb: '待確認', day: '1', pre: async () => { if (J().S.stack.slice(-1)[0] !== 'a2') { J().tourGo(['a1']); await advCase(); } }, hl: ['~家庭條件@h3', '#view [data-a="remeas"]'], say: '看一遍燈號和尺寸。AI 判斷不了或尺寸不足的項目，列為<b>現場待確認</b>或到府複量。', act: '確認尺寸後往下。' },
      { lb: '長輩同意', day: '1', pre: async () => { J().tourGo(['a1']); const b = await waitFor(() => document.querySelector('#view [data-a="aHandElder"]')); if (b) { b.click(); await wait(800); } }, hl: ['#view [data-a="elderOk"]'], say: '把手機交給長輩，用<b>大字</b>確認要裝哪些。長輩本人按同意才算成交。', act: '請長輩按「同意這一版」。' },
    ] },
    advDiff: { n: '現場差異', sub: '師傅回報的差異：核准或退回', as: 'advisor@example.com', steps: [
      { lb: '核准退回', nav: ['a1'], day: '1', hl: ['[data-s50diff]'], say: '按「核准」會通知師傅和家人，按「退回」要<b>填寫原因</b>。', act: '按「核准」或「退回」。' },
      { lb: '主管核准', nav: ['a1'], day: '1', hl: ['~折讓或加價超過 500 元'], say: '折讓或加價<b>超過 500 元</b>，要由門市主管在企業平台核准。' },
    ] },
    advVisit: { n: '今日到府', sub: '今天的工作包、師傅與時段', as: 'advisor@example.com', steps: [
      { lb: '工作包', nav: ['a1'], day: '1', hl: ['#view [data-board]'], say: '每張卡片是一個<b>工作包</b>，顯示時段、師傅和完成狀態。同一戶的工作會安排在同一天到府。', act: '點任一個工作包。' },
      { lb: '圖面工單', day: '1', pre: async () => { J().tourGo(['a1']); const b = await waitFor(() => document.querySelector('#view [data-board]')); if (b) { b.click(); await wait(800); } }, hl: ['~到府工單@h3'], say: '點開可以看<b>方案圖面和工單</b>，師傅回報的差異也在這裡。' },
    ] },
    advisor: { n: '案件與報價', sub: '看懂揪揪評估，一次報好價，請長輩本人確認', as: 'advisor@example.com', on: ['acases'], steps: [
      { lb: '讀燈號', pg: 'con', nav: { view: 'case', hid: 1, tab: 1 }, day: '1', hl: ['[data-tab="1"]', '~待現場確認@.panel'], say: '先看懂燈號和判斷理由。AI 判斷不了的項目，會列為<b>待現場確認</b>。' },
      { lb: '一張報價', pg: 'con', nav: { view: 'case', hid: 1, tab: 5 }, day: '1', hl: ['~整合報價（編輯中）@.panel'], say: '設備、安裝和工程合成<b>一張報價</b>，每次修改都會留下版本紀錄。' },
      { lb: '長輩同意', pg: 'app', day: '1', pre: async () => { await J().openBoard(3); J().tourGo(['a1', 'apm', 'aec']); }, hl: ['~不裝鏡頭、不錄音@.card', '[data-a="elderOk"]'], say: '把手機交給林媽媽，用大字確認要裝哪些。<b>不裝鏡頭、不錄音</b>，本人按同意才算成交。' },
      { lb: '現場差異', pg: 'app', nav: ['a1'], day: '1', hl: ['[data-s50diff]'], say: '吳師傅回報的<b>現場差異</b>在「待確認」。核准後會通知師傅和家人，退回要填寫原因。' },
    ] },
    // ---------- S97 第二層（師傅）：出發與打卡、施工步驟、完工拍照 ----------
    techGo: { n: '出發與到府打卡', sub: '核對要帶的、出發、到了打卡、長輩念 4 碼', as: 'tech@example.com', on: ['tc'], steps: [
      { lb: '出發', day: '1', pre: () => t3at({}), hl: ['#view .stpr', '#view [data-t3="go"]'], say: '上方是今天的到府步驟。核對要帶的設備後再按出發，家人的 App 會看到<b>工程車在路上</b>。', act: '點「出發」。' },
      { lb: '打卡', day: '1', pre: () => t3at({ go: Date.now() }), hl: ['#view .zmap', '#view [data-t3="arrive"]'], say: '到門口、進入<b>打卡範圍</b>後，才能按「我到了」。定位只在打卡時使用。', act: '點「我到了」。' },
      { lb: '念 4 碼', day: '1', pre: () => t3at({ go: Date.now(), arrived: Date.now(), code: '2468' }), hl: ['#view .zcode', '#view [data-t3="codeok"]'], say: '請林媽媽念出 LINE 收到的 <b>4 碼</b>，核對正確才開始服務。', act: '輸入 4 碼，再按「確認，開始服務」。' },
    ] },
    techWork: { n: '施工步驟', sub: '照圖施工、AI 帶固定方式、回報差異', as: 'tech@example.com', on: ['t3'], steps: [
      { lb: '回報差異', day: '1', pre: async () => { await clockIn(); const S = J().S; S.topen = '玄關'; S.tsel = 'pin:D2'; J().render(); }, hl: ['.trow.sel', '[data-a="tDiffGo"]'], say: '大門是鋁框，AI 建議用<b>背膠固定、不鑽孔</b>。現場狀況不符時，直接回報差異。', act: '點「回報差異」。' },
      { lb: '安裝步驟', day: '1', pre: async () => { await clockIn(); J().go('t3'); }, hl: ['#view [data-ts]'], say: '安裝步驟照順序做，每做完一步按<b>完成</b>。回報差異時，可以直接選常見原因。', act: '點任一個步驟。' },
    ] },
    techDone: { n: '完工拍照與驗收', sub: '長輩逐區驗收，三樣結案證明', as: 'tech@example.com', on: ['tacc'], steps: [
      { lb: '結案三樣', day: '1', pre: async () => { await clockIn(); J().go('t3'); }, hl: ['.s80t3'], say: '結案前要拍近照、5 秒測試影片和保固序號，<b>少一樣就不能結案</b>。', act: '點「去拍」。' },
      { lb: '長輩驗收', day: '1', pre: async () => { await openOrder(); const S = J().S; S.acc = {}; S.accNote = ''; J().go('tacc'); }, hl: ['.tacc'], say: '完工後請林媽媽<b>逐區驗收</b>，確認夜燈會亮、按鈕按得到。', act: '請林媽媽每一區按「好」。' },
    ] },
    hq: { n: '營運總覽', sub: '試點數字、派工、揪心願，一個畫面看完', as: 'manager@example.com', steps: [
      { lb: '即時資料', pg: 'adm', nav: { tab: 'live' }, day: '1', hl: ['#nav', '.today3'], say: '總部和門市主管看到的是<b>同一份即時資料</b>。' },
      { lb: '揪心願', pg: 'adm', nav: { tab: 'wl' }, day: '1', hl: ['~共鳴中@.panel'], say: '揪心願會顯示距離 <b>100 戶門檻</b>還差多少，達到門檻才進入審查。' },
      { lb: '5 個指標', pg: 'adm', nav: { tab: 'kpi' }, day: '1', hl: ['.k5g'], say: '試點追蹤 <b>5 個指標</b>，包括每案服務貢獻、AR 誤差、轉換率、留存率和售後，達標才擴大。' },
    ] },
    // 12/19 使用者：把 S67／S98 砍掉的經理導覽照現在的後台功能補回來，並新增店長（林店長只看自己門市）
    hqOps: { n: '預約與派工', sub: '預約、調度板、工單、師傅，同一戶合併到府', as: 'manager@example.com', steps: [
      { lb: '預約', nav: { tab: 'book' }, day: '1', hl: ['#view'], say: '門市送來的<b>預約與報價請求</b>都在這裡，先確認時段再派工。' },
      { lb: '調度板', nav: { tab: 'bk' }, day: '1', hl: ['#view'], say: '調度板把同一戶的工作<b>合併成一次到府</b>，拖曳就能換師傅或時段。' },
      { lb: '工單', nav: { tab: 'wo' }, day: '1', hl: ['#view'], say: '每張工單都看得到<b>狀態、師傅與完工照片</b>，現場差異也從這裡追。' },
      { lb: '師傅', nav: { tab: 'partner' }, day: '1', hl: ['~師傅名單@.panel'], say: '師傅與外包廠商的<b>名單、證照和工單量</b>在這裡管理。' },
    ] },
    hqWish: { n: '揪心願與選品', sub: '看共鳴戶數、審查、選品出題、上市追蹤', as: 'manager@example.com', steps: [
      { lb: '共鳴', nav: { tab: 'wl' }, day: '1', hl: ['#view .panel'], say: '家人的心願累積到<b>100 戶門檻</b>才進審查，這裡看每個心願還差多少。' },
      { lb: '選品', nav: { tab: 'wl', sub: '選品與出題' }, day: '1', hl: ['#view .panel'], say: '通過審查的心願由總部<b>選品或出題</b>，對到既有商品、新情境或新服務。' },
      { lb: '上市', nav: { tab: 'wl', sub: '上市追蹤' }, day: '1', hl: ['#view .panel'], say: '上市後追蹤<b>預購與回饋</b>，回頭通知當初按「我也需要」的家庭。' },
    ] },
    hqKpi: { n: '試點成效', sub: '打平線、服務品質、熱區，達標才擴大', as: 'manager@example.com', steps: [
      { lb: '打平線', nav: { tab: 'kpi' }, day: '1', hl: ['~每月成交組數與打平線@.panel'], say: '每月成交組數和<b>打平線</b>放在一起看，知道離打平還差多少。' },
      { lb: '服務品質', nav: { tab: 'qual' }, day: '1', hl: ['~一次通過率@.panel'], say: '看<b>一次通過率</b>和各師傅準時率，點師傅可以看他的驗收明細。' },
      { lb: '熱區', nav: { tab: 'heat' }, day: '1', hl: ['~三民區 86 里@.panel'], say: '熱區地圖看<b>哪些里的需求高</b>，決定下一家門市或下一場活動。' },
      { lb: '九大流程', nav: { tab: 'ps' }, day: '1', hl: ['~九步 × 家庭分群@.panel'], say: '九大流程從流量到回購一路看，<b>卡在哪一步</b>一眼就知道。' },
    ] },
    hqSys: { n: '營運階段與權限', sub: '試點、擴展的功能開關，誰能看、誰能改', as: 'manager@example.com', steps: [
      { lb: '營運階段', nav: { tab: 'sys', sub: '營運階段' }, day: '1', hl: ['#view .panel'], say: '依<b>營運階段</b>開關功能：試點只開揪夜安，其他情境擴展時再打開。' },
      { lb: '責任權限', nav: { tab: 'sys', sub: '責任與權限' }, day: '1', hl: ['#view .panel'], say: '每個工作<b>誰負責、誰核准</b>，門市、總部各能看和改什麼都在這張表。' },
    ] },
    smAppr: { n: '主管核准', sub: '超額折扣、現場差異超過 500 元由店長核准', as: 'store.mgr@example.com', steps: [
      { lb: '待確認', nav: { tab: 'appr' }, day: '1', hl: ['~待確認@.panel'], say: '店員送來要<b>主管核准</b>的事都在待確認清單，紅點是還沒處理的。' },
      { lb: '現場差異', nav: { tab: 'appr' }, day: '1', hl: ['~現場差異｜林媽媽家@.panel'], say: '折讓或加價<b>超過 500 元</b>由店長核准；退回一定要寫原因。' },
    ] },
    smStore: { n: '門市今日', sub: '自己門市的預約、派工與服務品質', as: 'store.mgr@example.com', steps: [
      { lb: '今日總覽', nav: { tab: 'live' }, day: '1', hl: ['#view'], say: '店長只看得到<b>自己門市</b>的案件、工單和售後待辦。' },
      { lb: '調度板', nav: { tab: 'bk' }, day: '1', hl: ['#view'], say: '今天的工作包和師傅都在調度板，<b>同一戶合併到府</b>。' },
      { lb: '服務品質', nav: { tab: 'qual' }, day: '1', hl: ['~一次通過率@.panel'], say: '門市的<b>一次通過率</b>和客訴，月底跟總部一起檢討。' },
    ] },
  };
  Object.values(FLOWS).forEach(f => f.steps.forEach(s => { s.pg = s.pg || (/^(manager|store\.mgr)@/.test(f.as) ? 'adm' : 'app'); }));
  const SETS = { 'chen@example.com': ['safety', 'quote', 'warranty', 'repair', 'community', 'points', 'shop'], 'advisor@example.com': ['advAsk', 'advDiff', 'advVisit', 'advisor'], 'tech@example.com': ['techGo', 'techWork', 'techDone'], 'manager@example.com': ['hq', 'hqOps', 'hqWish', 'hqKpi', 'hqSys'], 'store.mgr@example.com': ['smAppr', 'smStore'] };
  const HOME = { 'chen@example.com': 'chenHome', 'elder@example.com': 'elderHome', 'advisor@example.com': 'advHome', 'tech@example.com': 'techHome' }; // S93：App 第一層
  const HOMEV = { chenHome: 'home', elderHome: 'eldh', advHome: 'a1', techHome: 't1' };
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
#jgCol.jg-wide{display:flex;flex-direction:column;justify-content:center}#jgCol.jg-wide #jgC .jg-cards{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:20px;margin-top:20px}#jgCol.jg-wide #jgC{width:100%;max-width:none}#jgCol.jg-wide #jgC .jg-cd{container-type:size;display:grid;grid-template-rows:1.618fr 1fr;height:clamp(300px,calc(100vh - 290px),720px)}#jgCol.jg-wide #jgC .jg-cd>img,#jgCol.jg-wide #jgC .jg-cd>.jg-pl{height:100%;min-height:0;width:100%;object-fit:cover}#jgCol.jg-wide #jgC .jg-cd .jg-t{--s:min(4.6cqh,7.2cqw);min-height:0;overflow:hidden;box-sizing:border-box;padding:calc(var(--s)*.9) calc(var(--s)*.9) 8px;gap:calc(var(--s)*.6);align-items:flex-start}#jgCol.jg-wide #jgC .jg-n{width:calc(var(--s)*1.618*1.15);height:calc(var(--s)*1.618*1.15);font-size:calc(var(--s)*1.1);flex:none}#jgCol.jg-wide #jgC .jg-nm{font-size:calc(var(--s)*1.618);line-height:1.25}#jgCol.jg-wide #jgC .jg-nm small{font-size:var(--s);line-height:1.5;margin-top:calc(var(--s)*.35)}#jgCol.jg-wide #jgC .jg-tag{font-size:calc(var(--s)*.7)}#jgCol.jg-wide #jgC .jg-say{font-size:clamp(22px,2vw,28px)}#jgCol.jg-wide #jgC .jg-say small{font-size:clamp(15px,1.2vw,17px)}#jgCol.jg-wide #jgC .jg-skip{font-size:17px}#jgCol.jg-wide #jgC .jg-t{align-items:flex-start}#jgCol.jg-wide #jgC .jg-skip{margin-top:18px}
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
#jgB{cursor:default}#jgB .jg-act{margin-top:6px;font-size:14px;color:#3D3A40}
#jgB .jg-steps.jg-lb{align-items:flex-start}#jgB .jg-steps.jg-lb .jg-ln{margin-top:12px!important}#jgB .jg-lbi{display:flex!important;flex-direction:column;align-items:center;gap:2px}#jgB .jg-lbi small{font-size:11px;color:#6f676c;white-space:nowrap;line-height:1.3}
#jgS{position:fixed;z-index:10012;display:flex;align-items:center;gap:8px;background:#fff6f8;border:1px solid #F4C9D5;border-radius:12px;padding:6px 8px 6px 10px;box-shadow:0 4px 14px rgba(0,0,0,.15);font:14px/1.45 "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#2b2b2b;box-sizing:border-box}#jgS img{width:26px;height:26px;border-radius:50%;flex:none;background:#fbf3e4}#jgS .t{flex:1}#jgS .t b{color:#D4003C}#jgS button{flex:none;min-height:36px;min-width:44px;border:1px solid #DDD5D0!important;border-radius:18px!important;background:#fff!important;font-size:13px!important;padding:0 10px!important;color:#3D3A40!important;cursor:pointer}#jgS.jg-big{font-size:18px}
#jgB .jg-nv{display:flex;gap:10px;margin-top:12px}#jgB .jg-nv button{flex:1;min-height:44px;border-radius:22px!important;border:1.5px solid #D4003C!important;color:#D4003C!important;font-size:15px!important;font-weight:700;text-align:center!important}#jgB .jg-nv .jg-nx{background:#D4003C!important;color:#fff!important}#jgB .jg-nv button:disabled{border-color:#ddd!important;color:#bbb!important;cursor:default}
#jgB.jg-big{font-size:22px}#jgB.jg-big .jg-nv button{min-height:52px;font-size:18px!important}
#jgHint{position:fixed;z-index:10011;pointer-events:none}#jgHint .rg{position:fixed;border:3px solid #D4003C;border-radius:20px;animation:jgBl .5s ease-in-out 4 alternate}#jgHint .bb{position:fixed;width:250px;background:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 6px 20px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center;font:14px/1.5 "Noto Sans TC",system-ui,sans-serif;color:#2b2b2b}#jgHint .bb img{width:40px;height:40px;border-radius:50%;flex:none;background:#fbf3e4}#jgHint .bb b{color:#D4003C}#jgHint .bb small{display:block;color:#6f676c;font-size:12px}#jgHint .tl{position:fixed;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
@keyframes jgBl{from{opacity:1}to{opacity:.15}}
@media (prefers-reduced-motion:reduce){#jgHint .rg{animation:none}}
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
    if (spec[0] === '%') { // S93：圖片裡的區域（百分比），例：%#view .hgrid|50,18,74,51
      const [sel, box] = spec.slice(1).split('|'), base = [...document.querySelectorAll(sel)].find(vis); if (!base) return [];
      const [x0, y0, x1, y1] = box.split(',').map(Number);
      return [{ getBoundingClientRect: () => { const r = base.getBoundingClientRect(); return { left: r.left + r.width * x0 / 100, top: r.top + r.height * y0 / 100, right: r.left + r.width * x1 / 100, bottom: r.top + r.height * y1 / 100, width: r.width * (x1 - x0) / 100, height: r.height * (y1 - y0) / 100 }; }, getClientRects: () => base.getClientRects(), scrollIntoView: o => base.scrollIntoView(o) }];
    }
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
  let root = null, live = null, mode = '', busy = false, tok = 0, shownAt = 0, lastFocus = null, cur = null, placeT = 0, curHoles = [];
  // S93：這次登入看過哪些（sessionStorage；登出或換帳號就重來）
  const SES = 'jjj_g_ses';
  const ses = () => { try { return JSON.parse(sessionStorage.getItem(SES) || 'null'); } catch (e) { return null; } };
  const sesMark = (email, id) => { const o = ses(); const v = o && o.e === email ? o : { e: email, s: [] }; if (!v.s.includes(id)) v.s.push(id); try { sessionStorage.setItem(SES, JSON.stringify(v)); } catch (e) {} };
  const sesHas = (email, id) => { const o = ses(); return !!(o && o.e === email && o.s.includes(id)); };
  const curV = () => { const k = J() && J().S && J().S.stack; return k && k[k.length - 1]; };
  function ensure() {
    if (root) return;
    root = document.createElement('div'); root.id = 'jgRoot'; root.hidden = true; document.body.appendChild(root);
    live = document.createElement('div'); live.className = 'jgSr'; live.setAttribute('aria-live', 'polite'); live.id = 'jgLive'; document.body.appendChild(live);
    root.addEventListener('click', onClick);
  }
  const closeBtn = () => `<button type="button" id="jgX" data-t="close" aria-label="關閉導覽">✕</button>`;
  function placeX() { const x = document.getElementById('jgX'); if (!x) return; const c = clipRect(); x.style.left = c.left + 2 + 'px'; x.style.top = c.top + 2 + 'px'; }
  function colBox(el) { const c = clipRect(); const wide = PAGE !== 'app' && innerWidth >= 900 && mode === 'chooser'; el.classList.toggle('jg-wide', wide); const w = wide ? c.right - c.left : Math.min(c.right - c.left, 440); Object.assign(el.style, { left: c.left + (c.right - c.left - w) / 2 + 'px', top: c.top + 'px', width: w + 'px', height: c.bottom - c.top + 'px' }); }
  function openUI() { ensure(); if (root.hidden) lastFocus = document.activeElement; root.hidden = false; document.body.classList.add('jgOn'); openBtn(false); }
  function hideUI() { LS.del(MINI); if (root) { root.hidden = true; root.innerHTML = ''; root.style.pointerEvents = ''; } document.body.classList.remove('jgOn'); mode = ''; cur = null; }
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
  // self＝使用者自己操作到了這個停點（S98）：不切示範時間、不帶畫面、不帶示範資料
  async function step(self) {
    const id = LS.get(K_FLOW), f = FLOWS[id]; if (!f) return chooser();
    const i = Math.max(0, Math.min(+LS.get(K_STEP) || 0, f.steps.length - 1)), s = f.steps[i];
    LS.del(MINI); clicked = false; if (root) { root.style.pointerEvents = ''; const st = document.getElementById('jgS'); if (st) st.remove(); }
    const t = ++tok; busy = true; openUI(); mode = 'step'; cur = { id, i };
    if (!root.querySelector('#jgB')) root.innerHTML = `<svg id="jgMask" aria-hidden="true"><path fill="rgba(20,18,20,0.62)" fill-rule="evenodd"></path></svg><div id="jgTap" aria-hidden="true"></div>${closeBtn()}`;
    placeX();
    await who(); if (t !== tok) return;
    if (!me || me.email !== f.as) { busy = false; chooser(); return; } // 帳號不對（例如中途自己登出）：回到選功能，不幫你換帳號
    // 換畫面：同一個帳號，從 App 到門市電腦版或企業管理端（不登出）
    if (s.pg !== PAGE) { location.href = PURL[s.pg]; return; }
    // 示範時間：每一步只切一次（之後使用者自己切換，導覽不再蓋掉）
    const D = window.JJJDEMO, mark = id + ':' + i;
    if (!self && s.day && D && LS.get(DS) !== mark) { LS.set(DS, mark); if (D.day() !== s.day) { await D.set(s.day); return; } }
    if (!self) { try { await nav(s); if (s.pre) await s.pre(); } catch (e) {} }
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
    else if (PAGE === 'adm') { const b = document.querySelector(`#nav [data-tab="${s.nav.tab}"]`); if (b) b.click(); else if (window.JJJA) window.JJJA.go(s.nav.tab); await wait(900); if (s.nav.sub) { const t = [...document.querySelectorAll('#view .subt button')].find(x => x.textContent.trim() === s.nav.sub); if (t) { t.click(); await wait(700); } } }
  }
  const circles = (i, N, f) => { const lb = f && f.steps.every(x => x.lb) ? f.steps.map(x => x.lb) : null; return `<ol class="jg-steps${lb ? ' jg-lb' : ''}" aria-label="第 ${i + 1} 步，共 ${N} 步">${Array.from({ length: N }, (_, k) => `${k ? '<li aria-hidden="true"><span class="jg-ln"></span></li>' : ''}<li${lb ? ' class="jg-lbi"' : ''}><i class="jg-c ${k < i ? 'jg-d' : k === i ? 'jg-a' : 'jg-w'}"${k === i ? ' aria-current="step"' : ''}>${k + 1}</i>${lb ? `<small>${lb[k]}</small>` : ''}</li>`).join('')}</ol>`; };
  function bubble(f, i) {
    const s = f.steps[i], N = f.steps.length, dl = s.dl ? '｜' + DAYN[s.dl] : '';
    // S98：要使用者操作的停點（有 act）：「幫我按（示範）」代按、「知道了，我來按」收成一條；最後一個停點只留上一步／完成
    const self = s.act && PAGE === 'app' && i < N - 1;
    const nv = self ? `<div class="jg-nv"><button type="button" data-t="next">幫我按（示範）</button><button type="button" class="jg-nx" data-t="mini">知道了，我來按</button></div>`
      : `<div class="jg-nv"><button type="button" data-t="prev" ${i ? '' : 'disabled aria-disabled="true"'}>上一步</button><button type="button" class="jg-nx" data-t="next">${i === N - 1 ? '完成' : '下一步'}</button></div>`;
    let b = document.getElementById('jgB');
    if (!b) { b = document.createElement('div'); b.id = 'jgB'; b.setAttribute('role', 'dialog'); b.tabIndex = -1; root.appendChild(b); }
    b.setAttribute('aria-label', `導覽：${f.n}`);
    b.innerHTML = `<div class="jg-tail" aria-hidden="true"></div><div class="jg-h"><span>${f.n}　${i + 1}／${N}${dl}</span><button type="button" data-t="skip">略過</button></div>${document.querySelector('#view .s70stp') ? '' : circles(i, N, f)}<p class="jg-say">${s.say}</p>${s.act && PAGE === 'app' ? `<div class="jg-act">${s.act}</div>` : ''}${nv}`;
    b.classList.toggle('jg-big', !!f.big);
    place();
  }
  // ---------- S98：收成一條（使用者自己操作，導覽在旁邊等） ----------
  let clicked = false;
  function mini() {
    if (!cur) return; const f = FLOWS[cur.id], s = f.steps[cur.i];
    tok++; busy = false; mode = 'mini'; LS.set(MINI, '1'); clicked = false;
    ensure(); root.innerHTML = ''; root.hidden = false; root.style.pointerEvents = 'none'; document.body.classList.remove('jgOn');
    const d = document.createElement('div'); d.id = 'jgS'; d.setAttribute('role', 'status'); d.style.pointerEvents = 'auto';
    d.innerHTML = `<img src="${IMG}67_導覽_揪揪頭像_v1.jpg" alt=""><span class="t"><b>${f.n}　${cur.i + 1}／${f.steps.length}</b>　${s.act}</span><button type="button" data-t="open">展開</button><button type="button" data-t="close" aria-label="結束導覽">✕</button>`;
    d.classList.toggle('jg-big', !!f.big); root.appendChild(d); placeS(); say(s.act || '');
  }
  // 放在畫面底部的按鈕列（下方選單、下一步按鈕）上方，不擋操作
  function placeS() {
    const d = document.getElementById('jgS'); if (!d) return; const c = clipRect();
    let bot = c.bottom;
    const box = PAGE === 'app' ? document.getElementById('view') : document.body;
    if (box) for (const e of box.querySelectorAll('nav, button, [class*="bar"], [class*="foot"]')) { const r = e.getBoundingClientRect(); if (!r.height || r.height > 200 || r.bottom < c.bottom - 6 || r.width < (c.right - c.left) * 0.5) continue; bot = Math.min(bot, r.top); }
    const w = Math.min(c.right - c.left - 20, 440);
    Object.assign(d.style, { left: c.left + (c.right - c.left - w) / 2 + 'px', width: w + 'px' });
    d.style.top = Math.max(c.top + 60, bot - d.offsetHeight - 8) + 'px';
  }
  // 自己按了之後，下一個停點的亮處出現在畫面上，就接著說明
  function chk() {
    if (mode !== 'mini' || !cur) return; placeS();
    const f = FLOWS[cur.id], n = f.steps[cur.i + 1]; if (!n || n.pg !== PAGE || !clicked) return;
    if (n.hl.every(h => findAll(h).length)) { LS.set(K_STEP, String(cur.i + 1)); step(true); }
  }
  document.addEventListener('click', e => { if (mode !== 'mini' || e.target.closest('#jgS')) return; clicked = true; setTimeout(chk, 800); setTimeout(chk, 1800); }, true);
  addEventListener('resize', () => { if (mode === 'mini') placeS(); });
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
    curHoles = holes; maskDraw(holes); placeX();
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
    if (n >= f.steps.length) { markSeen(cur.id); restoreT3(); LS.del(K_FLOW); LS.del(K_STEP); LS.del(DS); if (PAGE === 'app') { tok++; hideUI(); openBtn(true); return; } done(cur.id); return; }
    LS.set(K_STEP, String(n)); step();
  }
  function onClick(e) {
    const b = e.target.closest('button');
    const t = b && b.dataset.t;
    if (t === 'close' || t === 'off') { e.stopPropagation(); return stop(); }
    if (t === 'skip') { e.stopPropagation(); return chooser(); }
    if (b && b.dataset.flow) { e.stopPropagation(); return pick(b.dataset.flow); }
    if (t === 'next') { e.stopPropagation(); return go(1); }
    if (t === 'mini') { e.stopPropagation(); return mini(); }
    if (t === 'open') { e.stopPropagation(); return step(true); }
    if (t === 'prev') { e.stopPropagation(); return go(-1); }
    // S93-7：點遮罩不再往下走；點在亮處（紅框）＝自己按那個按鈕，導覽跟著走
    if (mode === 'step' && e.target.id === 'jgTap') { e.stopPropagation(); passThrough(e.clientX, e.clientY); }
  }
  function passThrough(x, y) {
    if (!cur || busy) return; const h = curHoles[0]; if (!h || x < h.left || x > h.right || y < h.top || y > h.bottom) return;
    const f = FLOWS[cur.id], i = cur.i; root.style.pointerEvents = 'none'; const el = document.elementFromPoint(x, y); root.style.pointerEvents = '';
    if (!el) return;
    if (f.home) { markSeen(cur.id); tok++; LS.del(K_FLOW); LS.del(K_STEP); hideUI(); openBtn(true); tap(el); return; } // 第一層：點了就去那個功能（第二層會接著出現）
    tok++; busy = true; tap(el);
    setTimeout(() => { busy = false; if (i + 1 >= f.steps.length) { markSeen(cur && cur.id || ''); LS.del(K_FLOW); LS.del(K_STEP); hideUI(); openBtn(true); return; } LS.set(K_STEP, String(i + 1)); step(); }, 700);
  }
  // 亮處裡點到的可能是圖示的 SVG（沒有 .click()），改送一個會冒泡的點擊事件
  function tap(el) { if (typeof el.click === 'function') el.click(); else el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); }
  // 關閉：整個導覽關掉（含 Escape），之後從「導覽與展示」或「導覽」按鈕再打開
  // S93-2：App 不再永久關掉（每次登入還會出現一次），並提示右上角「導覽」鈕的位置
  function stop() { tok++; busy = false; restoreT3(); const was = mode; LS.del(K_FLOW); LS.del(K_STEP); LS.del(DS); if (PAGE !== 'app') LS.set(OFF, '1'); hideUI(); openBtn(true); if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus(); if (PAGE === 'app' && was) hint(); }
  function hint() {
    const old = document.getElementById('jgHint'); if (old) old.remove();
    const btn = [...document.querySelectorAll('#view .hhelp, #jgOpen')].find(e => e.getClientRects().length); if (!btn) return;
    const r = btn.getBoundingClientRect(), d = document.createElement('div'); d.id = 'jgHint'; d.setAttribute('role', 'status');
    const bw = 250, bl = Math.max(8, Math.min(r.right - bw, innerWidth - bw - 8)), bt = r.bottom + 14;
    d.innerHTML = `<span class="rg" style="left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 4}px;height:${r.height + 4}px"></span><span class="tl" style="left:${r.left + r.width / 2 - 7}px;top:${bt - 6}px"></span><div class="bb" style="left:${bl}px;top:${bt}px"><img src="${IMG}67_導覽_揪揪頭像_v1.jpg" alt=""><span>想再看導覽，隨時點右上角的<b>「導覽」</b><small>每次登入也會再出現一次</small></span></div>`;
    document.body.appendChild(d); say('想再看導覽，隨時點右上角的「導覽」');
    const off = () => { d.remove(); document.removeEventListener('click', off, true); };
    setTimeout(() => document.addEventListener('click', off, true), 0); setTimeout(off, 5000);
  }
  function restoreT3() { const v = LS.get(T3); if (v == null) return; if (v) LS.set('jjj_rw', v); else LS.del('jjj_rw'); LS.del(T3); }
  // S98：揪居家主頁的「導覽」依「現在這一步」開對應的教學（先評估／再改善／後關心）
  function stageFlow(e, v) {
    if (e !== 'chen@example.com' || v !== 'm2') return null;
    const li = [...document.querySelectorAll('#view .hst li')], k = li.findIndex(x => x.classList.contains('on'));
    return ['safety', 'quote', 'warranty'][k] || 'safety';
  }
  function start() {
    LS.del(OFF); const h = document.getElementById('jgHint'); if (h) h.remove();
    if (window.JJJS98 && window.JJJS98.welcome(true)) return; // S98：還沒登入（登入頁）按「導覽」＝再看一次歡迎卡
    if (PAGE !== 'app' || !J() || !J().S || !J().S.me) return chooser();
    const e = J().S.me.email, v = curV(), sub = stageFlow(e, v) || Object.keys(FLOWS).find(k => FLOWS[k].as === e && (FLOWS[k].on || []).includes(v));
    const id = sub || HOME[e]; if (!id) return chooser(); // 其他帳號：照舊提示沒有導覽
    run(id);
  }
  // 直接開始某一條（S93：不再先選三張功能卡）
  async function run(id) { if (busy) return; { const h = document.getElementById('jgHint'); if (h) h.remove(); } LS.set(K_FLOW, id); LS.set(K_STEP, '0'); LS.del(DS); await who(); if (me) sesMark(me.email, id); step(); }
  // S93-1／S93-7：登入後進首頁出第一層；點進功能出第二層；每次登入各一次
  function auto(v) {
    if (PAGE !== 'app' || LS.get(OFF) || busy || (root && !root.hidden) || LS.get(K_FLOW)) return;
    const S = J() && J().S; if (!S) return;
    if (!S.me) { try { sessionStorage.removeItem(SES); } catch (e) {} return; }
    const e = S.me.email, h = HOME[e];
    let id = null;
    if (h && HOMEV[h] === v && !sesHas(e, h)) id = h;
    else { const k = Object.keys(FLOWS).find(x => FLOWS[x].as === e && (FLOWS[x].on || []).includes(v)); if (k && stageFlow(e, v) && stageFlow(e, v) !== k) { /* S98：揪居家主頁只在「先評估」階段自動出評估導覽 */ } else if (k && !sesHas(e, k) && sesHas(e, h || '')) id = k; else if (k && !h) id = k; }
    if (!id) return;
    sesMark(e, id); setTimeout(() => { if (curV() === v && !(root && !root.hidden) && !busy) run(id); }, 700);
  }
  // S97：不是獨立畫面的第二層（店員首頁的「現場差異」「今日到府」）：點了才出，每次登入一次
  function sub(id) {
    if (PAGE !== 'app' || LS.get(OFF) || busy || (root && !root.hidden) || LS.get(K_FLOW)) return;
    const S = J() && J().S, f = FLOWS[id]; if (!S || !S.me || !f || f.as !== S.me.email || sesHas(S.me.email, id)) return;
    sesMark(S.me.email, id); setTimeout(() => { if (!(root && !root.hidden) && !busy) run(id); }, 900);
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push(v => { if (mode === 'mini') { setTimeout(chk, 500); return; } auto(v); });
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
  window.JJJGUIDE = { start, stop, run, sub, pick, flows: FLOWS, sets: SETS, isOpen: () => !!(root && !root.hidden), state: () => ({ mode, flow: cur && cur.id, step: cur && cur.i, busy }), missing: () => (mode === 'step' && cur ? FLOWS[cur.id].steps[cur.i].hl.filter(h => !findAll(h).length) : []) };
  // 頁面載入（含換畫面、切示範時間後）自動接續流程；第一次打開自動出現選功能，按 ✕ 或「先不用」後不再自動出現
  const begin = () => {
    mergeDemo();
    if (FLOWS[LS.get(K_FLOW)]) { // 進行中的流程（切示範時間、換頁、重新整理）一律接續；收成一條的照樣收著
      if (LS.get(MINI)) { const id = LS.get(K_FLOW), f = FLOWS[id]; cur = { id, i: Math.max(0, Math.min(+LS.get(K_STEP) || 0, f.steps.length - 1)) }; mini(); clicked = true; setTimeout(chk, 600); return; }
      step(); return;
    }
    if (document.getElementById('s98w')) { openBtn(true); return; } // S98：登入頁的歡迎卡開著，先不跳選功能
    if (LS.get(OFF)) { openBtn(true); return; }
    if (PAGE === 'app') { openBtn(true); auto(curV()); return; } // S93-1：App 沒登入（登入頁）不跳；登入後由畫面掛勾 auto() 決定
    chooser();
  };
  setTimeout(begin, 1400);
})();
