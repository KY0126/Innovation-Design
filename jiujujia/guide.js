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
  const K_FLOW = 'jjj_g_flow', K_STEP = 'jjj_g_step', OFF = 'jjj_g_off', DS = 'jjj_g_dset', SEEN = 'jjj_g_seen', T3 = 'jjj_g_t3';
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
      { nav: ['home'], hl: ['#view .hgrid'], say: '<b>揪居家</b>幫爸媽家做安全評估。有<b>粉色光暈</b>的圖示都能點；<b>紅點</b>是揪居家新增的功能。' },
      { nav: ['home'], hl: ['%#view .hgrid|50,18,74,51', '#view .hg2'], say: '買了之後的<b>保固、保養和報修</b>，都從這兩個圖示進去。' },
      { nav: ['home'], hl: ['#view nav.nav button:last-child'], say: '<b>點數、折價券</b>和<b>當期活動</b>在會員中心。' },
      { nav: ['home'], hl: ['#view .aifab'], say: '有問題隨時<b>問揪揪</b>，每一頁右下角都有。' },
      { nav: ['home'], hl: ['#view .hhelp'], say: '想再看介紹，點右上角<b>「導覽」</b>；點進功能後，會再教你怎麼用。' },
    ] },
    elderHome: { n: '首頁介紹', home: 1, big: 1, as: 'elder@example.com', steps: [
      { nav: ['eldh'], hl: ['#view [data-s93h]', '#view [data-s93="pend"]'], say: '家人送來要您確認的事，都在<b>待確認</b>。' },
      { nav: ['eldh'], hl: ['#view .s93e'], say: '<b>家裡的服務</b>看保固和保養；<b>今天誰會來</b>看師傅到哪了；想找女兒，按<b>打給女兒</b>。' },
    ] },
    advHome: { n: '首頁介紹', home: 1, as: 'advisor@example.com', steps: [
      { nav: ['a1'], hl: ['#view [data-s93h]'], say: '今天的<b>行程、待核准、待派工</b>一眼看完，紅字是要先處理的。' },
      { nav: ['a1'], hl: ['#view [data-s93g]'], say: '常用功能都在這<b>八格</b>：有光暈的最常用，紅點代表有待處理。' },
      { nav: ['a1'], hl: ['#view .nexttrip'], say: '下一個行程在這裡；點<b>開始問診</b>後，會再教你怎麼做。' },
    ] },
    techHome: { n: '首頁介紹', home: 1, as: 'tech@example.com', steps: [
      { nav: ['t1'], hl: ['#view [data-s93h]'], say: '今天幾張<b>工單</b>、揪揪排好的<b>車程</b>、<b>下一站</b>幾點，都在這裡。' },
      { nav: ['t1'], hl: ['#view [data-s93g]'], say: '出發、打卡、施工步驟、完工拍照都在這<b>八格</b>。' },
      { nav: ['t1'], hl: ['#view .card.focus'], say: '點開<b>今天的工單</b>，會再教你怎麼做。' },
    ] },
    // ---------- 第二層：點進功能才出現（照真正的點擊順序；下一步＝幫你按紅框按鈕並帶入示範資料） ----------
    safety: { n: '爸媽家安全評估', sub: '用手機量一量，知道哪裡要改善，再預約門市', img: '67_導覽_安全評估_v1.jpg', pos: 'center 72%', as: 'chen@example.com', on: ['m2'], steps: [
      { nav: ['home', 'm2'], day: '1', hl: ['#view [data-go="b1"]'], say: '<b>先評估、再改善、後關心</b>，現在在第 1 步。', act: '點「開始 AR 量測」' },
      { pre: async () => { J().tourGo(['home', 'm2', 'b1'], 'parents'); }, hl: ['#view [data-a="loginChild"]'], say: '<b>不用填問卷</b>：說說看、拍照＋AR、看改善前後。', act: '點「開始評估」' },
      { pre: async () => { J().tourGo(['home', 'm2', 's70b'], 'parents'); }, hl: ['.s70chiprow', '.s70ta'], say: '點標籤起個頭，<b>打字或按麥克風</b>都可以。', act: '點「下一步：拍照」' },
      { pre: async () => { J().tourGo(['home', 'm2', 's70c'], 'parents'); }, hl: ['.s70shots', '.s70cons'], say: '照床邊、走廊、浴室門口拍 <b>3 張</b>，照片<b>不上傳</b>。', act: '點「下一步：AR 量測尺寸」' },
      { pre: async () => { await window.JJJS70.ensure(); J().tourGo(['home', 'm2', 's70d'], 'parents'); }, hl: ['#view .s70mid', '#view .s70bar .btn'], say: '量<b>走道寬、門檻高</b>；手機不支援就直接輸入。', act: '點「下一步：確認揪揪看到的」' },
      { pre: async () => { await window.JJJS70.ensure(); J().tourGo(['home', 'm2', 's70e'], 'parents'); }, hl: ['.s70lsum', '.s70foot'], say: '燈號由<b>規則</b>判斷，你按<b>「對」</b>才算數。', act: '逐項按「對／不對」後看結果' },
      { pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 'm2', 's70f'], 'parents'); }, hl: ['#view .hplan', '#view .s70bar .btn'], say: '點地圖上的位置，看<b>那裡要裝什麼</b>。', act: '點「下一步：看改善前後」' },
      { pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 'm2', 's70g'], 'parents'); }, hl: ['#view .s70sc > .s70card', '#view .s70bar .btn'], say: '照片和 3D 晚上，比較<b>改善前後</b>。', act: '點「下一步：看改善影片」' },
      { pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 'm2', 's70h'], 'parents'); }, hl: ['#view .s70line', '#view .s70bar .btn'], say: '從臥室走到浴室，看<b>晚上的樣子</b>。', act: '點「下一步：決定要怎麼做」' },
      { pre: async () => { await window.JJJS70.ensure('f'); J().tourGo(['home', 'm2', 's70i'], 'parents'); }, hl: ['.s70opt', '.s70share'], say: '<b>價格到這裡才出現</b>，可以先<b>分享給家人</b>商量，再預約民族店。', act: '點「預約門市報價」或「分享給家人」' },
    ] },
    // ---------- S97 第二層（陳小姐）：報價與安裝進度、保固與保養、線上報修、社群、活動與點數 ----------
    quote: { n: '報價與安裝進度', sub: '看門市報價、選付款方式，追安裝 4 段進度', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 40%', as: 'chen@example.com', on: ['ip', 'pl'], steps: [
      { nav: ['home', 'm2'], day: '7', dl: '7', hl: ['#view [data-go="pl"]'], say: '門市報價送來後，在<b>方案與費用</b>看。', act: '點「方案與費用」' },
      { nav: ['home', 'm2', 'pl'], day: '7', dl: '1', hl: ['[data-s63q="1"]'], say: '一張報價包含<b>設備、安裝、工程</b>，可選<b>一次付清或以租代買</b>；價格以門市店員報價為準。', act: '確認報價後回上一頁' },
      { nav: ['home', 'm2'], day: '7', dl: '7', hl: ['#view [data-go="ip"]'], say: '確認之後，到府日期會出現在這裡。', act: '點「看安裝進度」' },
      { nav: ['home', 'm2', 'ip'], day: '7', dl: '7', hl: ['.s4hd'], say: '安裝分<b>4 段</b>：預約確認、到府前準備、施工、驗收；點已完成的段可以回看。', act: '點上方的段落' },
      { nav: ['home', 'm2', 'ip'], day: '7', dl: '7', hl: ['#view [data-go="trk"]'], say: '師傅出發後，按<b>查看</b>就能看工程車到哪了；做完會請媽媽<b>逐區驗收</b>。', act: '點「查看」' },
    ] },
    warranty: { n: '保固與保養', sub: '家電檔案、保固到期、保養提醒和半年健檢', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 60%', as: 'chen@example.com', on: ['hf', 'wsub', 'wty'], steps: [
      { nav: ['home', 'm2'], day: '180', dl: '180', hl: ['#view [data-go="hf"]'], say: '媽媽家的家電和揪夜安設備都在<b>家電檔案</b>，紅點是要處理的。', act: '點「家電檔案」' },
      { nav: ['home', 'm2', 'hf'], day: '180', dl: '180', hl: ['#view [data-hff="wty"]', '#view .apR'], say: '點<b>依保固到期</b>排序；揪夜安設備的<b>施工保固</b>也一起列。', act: '點「依保固到期」' },
      { nav: ['home', 'mysvc'], day: '180', dl: '180', pre: () => { const S = J().S; S.msT2 = 'care'; S.msS = 'all'; J().render(); }, hl: ['~系統依使用 11 年主動提醒，陳小姐一鍵預約', '[data-h2t="care"]'], say: '系統主動提醒<b>冷氣清洗</b>；夜燈半年<b>健檢</b>先遠端檢查，異常才派師傅。', act: '點「保養清洗」' },
      { nav: ['home', 'm1', 'wsub'], day: '180', dl: '180', hl: ['#view [data-go="wty"]', '#view [data-sub="req"]'], say: '<b>保固補貼</b>和長照 1966 轉介紀錄在這裡；資格由照管專員評估。', act: '點「看全部保固與線上報修」' },
    ] },
    repair: { n: '線上報修', sub: '壞了一鍵報修，保固自動帶出，追進度', img: '67_導覽_安裝售後_v1.jpg', pos: 'center 75%', as: 'chen@example.com', on: ['rb', 'rbs', 'mysvc'], steps: [
      { nav: ['home', 'rb'], day: '180', dl: '180', hl: ['#view [data-bkgo="rep"]', '#view [data-bk="pick"]'], say: '選<b>維修與安裝</b>或<b>保養清洗</b>；不知道選哪個，直接跟揪揪說哪裡怎麼了。', act: '點「維修與安裝」' },
      { nav: ['home', 'rb', 'rbs'], day: '180', dl: '180', hl: ['#view [data-rbcat]', '#view [data-rb="next"]'], say: '照類別選項目和數量，價格照<b>全國修繕工坊價目表</b>。', act: '點「下一步：地點與需求」' },
      { nav: ['home', 'm2', 'hf'], day: '180', dl: '180', hl: ['~除濕機@.apR'], say: '除濕機壞了不記得在哪買？從<b>家電檔案</b>一鍵報修，保固自動帶出。', act: '點家電後按「預約檢修」' },
      { nav: ['home', 'mysvc'], day: '180', dl: '180', pre: () => { const S = J().S; S.msT2 = 'rep'; S.msS = 'all'; J().render(); }, hl: ['#view [data-h2s="doing"]', '#view [data-s4open]'], say: '送出後在<b>我的服務</b>追進度：已受理、處理中、已結案，完成後可以<b>評價</b>。', act: '點「看服務進度」' },
    ] },
    community: { n: '揪居家社群', sub: '問大家、看看板、揪心願「我也需要」', img: '67_導覽_購物會員_v1.jpg', pos: 'center 30%', as: 'chen@example.com', on: ['cm'], steps: [
      { nav: ['home', 'cm'], day: '180', dl: '180', hl: ['#view [data-s54b="csub|rec"]', '#view [data-s54b="csub|boards"]'], say: '<b>推薦、追蹤、看板</b>三個分頁，看別的家怎麼改善。', act: '點「看板」' },
      { nav: ['home', 'cm'], day: '180', dl: '180', hl: ['#view .s54bsay', '#view .s54bsend'], say: '爸媽家有小困擾就<b>發文問大家</b>，揪揪會幫你整理回覆。', act: '點「發文」' },
      { nav: ['home', 'cm'], day: '180', dl: '180', pre: boards, hl: ['.s54bwish'], say: '媽媽的一句話可以變成<b>揪心願</b>，別家也需要就按「我也需要」。', act: '點「揪心願」' },
    ] },
    points: { n: '活動與點數', sub: '報名門市活動，查點數與折價券', img: '67_導覽_購物會員_v1.jpg', pos: 'center 60%', as: 'chen@example.com', on: ['act95', 'act95d', 'pts', 'cpn'], steps: [
      { nav: ['home'], day: '7', dl: '7', hl: ['#view .a95hg'], say: '首頁的<b>活動報名</b>進到門市活動專區。', act: '點「活動報名」' },
      { nav: ['home', 'act95'], day: '7', dl: '7', hl: ['#view [data-a95="sheet|f"]', '#view [data-a95c="night"]'], say: '可以換<b>門市</b>、篩選；揪夜安<b>夜間防跌體驗</b>現在可報名，其他活動陸續開放。', act: '點「夜間防跌體驗」' },
      { nav: ['home', 'act95'], day: '7', dl: '7', pre: async () => { const c = await waitFor(() => document.querySelector('#view [data-a95c="night"]')); if (c) { c.click(); await wait(600); } }, hl: ['#view .a95ses', '#view [data-a95="reg|night"]'], say: '選<b>場次和人數</b>就能報名，報到後送<b>報名好禮</b>。', act: '點「確定報名」' },
      { nav: ['home', 'm1'], day: '7', dl: '7', hl: ['#view [data-go="pts"]', '#view [data-go="cpn"]'], say: '<b>點數紀錄、折價券</b>和活動紀錄都在會員中心。', act: '點「折價券」' },
      { nav: ['home', 'm1', 'cpn'], day: '7', dl: '7', hl: ['#view [data-cpnt="use"]', '#view .ub'], say: '到門市按<b>出示</b>給店員掃；線上購物結帳也能用。', act: '點「出示」' },
    ] },
    // S93-10：線上購物照「依空間逛」的點擊順序
    shop: { n: '線上購物', sub: '依空間逛、看方案與評價、擺擺看、結帳用點數', img: '67_導覽_購物會員_v1.jpg', pos: 'center 45%', as: 'chen@example.com', on: ['eshop'], steps: [
      { nav: ['home', 'eshop'], pre: () => { const c = window.JJJS54C; if (c && c.tab) { c.tab('cat'); J().render(); } }, hl: ['#view [data-s54c="tw|space"]', '#view [data-s54ctw]'], say: '三種逛法：<b>商品分類、品牌購物、依空間逛</b>。', act: '點「依空間逛」' },
      { nav: ['home', 'eshop'], pre: () => { const c = window.JJJS54C; if (c && c.tab) { c.tab('space'); J().render(); } }, hl: ['#view [data-s54c="plan"]'], say: '已開放的空間：<b>揪夜安｜臥室到浴室</b>。', act: '點「揪夜安」' },
      { pre: () => { J().S.scen = 0; J().tourGo(['home', 'eshop', 'x35d'], 'parents'); }, hl: ['#view [data-x35tab]', '#view [data-s59]'], say: '選組合、看價格；<b>評價</b>分頁看揪揪整理與師傅照片。', act: '點商品的「看商品頁」' },
      { pre: () => { const S = J().S; S.esp = 'light'; S.esz = false; S.es3d = false; J().tourGo(['home', 'eshop', 'x35d', 'esprod'], 'parents'); }, hl: ['.esab'], say: '往下看<b>大家怎麼說</b>，可以公開問大家或私訊門市；確定了就<b>加入購物車</b>。', act: '點「加入購物車」' },
      { pre: () => { J().tourGo(['home', 'eshop', 'escart'], 'parents'); }, hl: ['#view .scroll'], say: '結帳時可以用<b>會員點數和折價券</b>。', act: '點「結帳」' },
    ] },
    // ---------- S97 第二層（門市店員）：開始問診、現場差異、今日到府 ----------
    advAsk: { n: '開始問診', sub: '讀燈號、補現場待確認，交給長輩大字確認', as: 'advisor@example.com', on: ['a2'], ctx: 1, steps: [
      { nav: ['a1'], day: '1', hl: ['#view [data-s93="case"]'], say: '客人到店，按<b>開始問診</b>，揪揪的評估和 AR 尺寸已經帶進來。', act: '點「開始問診」' },
      { day: '1', pre: async () => { if (J().S.stack.slice(-1)[0] !== 'a2') { J().tourGo(['a1']); await advCase(); } }, hl: ['#view [data-goal]'], say: '先問這次<b>最想解決什麼</b>，可以複選。', act: '點選目標' },
      { day: '1', pre: async () => { if (J().S.stack.slice(-1)[0] !== 'a2') { J().tourGo(['a1']); await advCase(); } }, hl: ['~家庭條件@h3', '#view [data-a="remeas"]'], say: '燈號與尺寸看一遍；AI 判定不了、<b>尺寸不足</b>的，列為現場待確認或到府複量。', act: '確認尺寸' },
      { day: '1', pre: async () => { if (J().S.stack.slice(-1)[0] !== 'a2') { J().tourGo(['a1']); await advCase(); } }, hl: ['#view [data-advhome]', '#view [data-a="advRec"]'], say: '問清楚<b>自有或租屋</b>、預算，再產生建議方案。', act: '點「產生建議方案」' },
      { day: '1', pre: async () => { J().tourGo(['a1']); const b = await waitFor(() => document.querySelector('#view [data-a="aHandElder"]')); if (b) { b.click(); await wait(800); } }, hl: ['#view [data-a="elderOk"]'], say: '把手機轉給長輩，<b>大字</b>看會裝哪些；<b>本人按同意</b>才成交。', act: '請長輩按「同意這一版」' },
    ] },
    advDiff: { n: '現場差異', sub: '師傅回報的差異：核准或退回', as: 'advisor@example.com', steps: [
      { nav: ['a1'], day: '1', hl: ['#view [data-s93="diff"]'], say: '師傅在現場發現和報價不同，會出現在<b>現場差異</b>，有紅點就是待處理。', act: '點「現場差異」' },
      { nav: ['a1'], day: '1', hl: ['[data-s50diff]'], say: '<b>核准</b>就通知師傅與家人；<b>退回</b>一定要寫原因。', act: '按「核准」或「退回」' },
      { nav: ['a1'], day: '1', hl: ['~折讓或加價超過 500 元'], say: '折讓或加價<b>超過 500 元</b>，由門市主管在企業平台核准。' },
    ] },
    advVisit: { n: '今日到府', sub: '今天的工作包、師傅與時段', as: 'advisor@example.com', steps: [
      { nav: ['a1'], day: '1', hl: ['#view [data-s93="visit"]'], say: '今天要到府的案子都在<b>今日到府</b>。', act: '點「今日到府」' },
      { nav: ['a1'], day: '1', hl: ['#view [data-board]'], say: '每張卡是一個<b>工作包</b>：時段、師傅、完成狀態；同一戶的工作<b>合併到府</b>。', act: '點工作包' },
      { day: '1', pre: async () => { J().tourGo(['a1']); const b = await waitFor(() => document.querySelector('#view [data-board]')); if (b) { b.click(); await wait(800); } }, hl: ['~到府工單@h3'], say: '點開看<b>方案圖面與工單</b>；師傅回報的差異也在這裡。' },
    ] },
    advisor: { n: '案件與報價', sub: '看懂揪揪評估，一次報好價，請長輩本人確認', as: 'advisor@example.com', on: ['acases'], steps: [
      { pg: 'app', nav: ['a1'], day: '1', hl: ['.nexttrip'], say: '今天的新案件：<b>林媽媽家</b>，AR 量到的尺寸和燈號已經帶進來。' },
      { pg: 'con', nav: { view: 'case', hid: 1, tab: 1 }, day: '1', hl: ['[data-tab="1"]', '~待現場確認@.panel'], say: '先讀懂燈號與理由；AI 判定不了的，列為<b>待現場確認</b>。' },
      { pg: 'con', nav: { view: 'case', hid: 1, tab: 5 }, day: '1', hl: ['~整合報價（編輯中）@.panel'], say: '設備、安裝與工程合成<b>一張報價</b>，每次修改都留下版本。' },
      { pg: 'app', day: '1', pre: async () => { await J().openBoard(3); J().tourGo(['a1', 'apm', 'aec']); }, hl: ['~不裝鏡頭、不錄音@.card', '[data-a="elderOk"]'], say: '把手機轉給林媽媽，<b>大字</b>看會裝哪些、<b>不裝鏡頭、不錄音</b>，本人按同意才成交。' },
      { pg: 'con', nav: { view: 'case', hid: 3, tab: 7 }, day: '1', hl: ['~工作包與施工順序@.panel'], say: '工作包排好順序：<b>先動工、再安裝設備、最後長輩驗收</b>。' },
      { pg: 'app', nav: ['a1'], day: '1', hl: ['[data-s50diff]'], say: '吳師傅回報的<b>現場差異</b>在「待確認」：<b>核准</b>就通知師傅與家人，<b>退回</b>要寫原因。' },
    ] },
    // ---------- S97 第二層（師傅）：出發與打卡、施工步驟、完工拍照 ----------
    techGo: { n: '出發與到府打卡', sub: '核對要帶的、出發、到了打卡、長輩念 4 碼', as: 'tech@example.com', on: ['tc'], steps: [
      { nav: ['t1'], day: '1', hl: ['#view .card.focus', '#view [data-s93="o|tc"]'], say: '只看得到<b>自己今天的工單</b>；完整地址出發當天才顯示。', act: '點「出發導航」' },
      { day: '1', pre: () => t3at({}), hl: ['#view .stpr', '#view [data-t3="go"]'], say: '上方是今天的<b>到府步驟</b>；要帶的設備核對完再按出發，家人 App 會看到工程車在路上。', act: '點「出發」' },
      { day: '1', pre: () => t3at({ go: Date.now() }), hl: ['#view .zmap', '#view [data-t3="arrive"]'], say: '到門口在<b>打卡範圍內</b>才能按「我到了」；定位只在打卡時用。', act: '點「我到了」' },
      { day: '1', pre: () => t3at({ go: Date.now(), arrived: Date.now(), code: '2468' }), hl: ['#view .zcode', '#view [data-t3="codeok"]'], say: '請林媽媽念 LINE 上的 <b>4 碼</b>，對得上才開始服務。', act: '輸入 4 碼後按「確認，開始服務」' },
    ] },
    techWork: { n: '施工步驟', sub: '照圖施工、AI 帶固定方式、回報差異', as: 'tech@example.com', on: ['t3'], steps: [
      { day: '1', pre: clockIn, hl: ['.tmapc', '[data-tgrp]'], say: '施工圖只標<b>順序號碼</b>，顏色代表狀態，點開分區就看到要做什麼。', act: '點分區' },
      { day: '1', pre: async () => { await clockIn(); const S = J().S; S.topen = '玄關'; S.tsel = 'pin:D2'; J().render(); }, hl: ['.trow.sel', '[data-a="tDiffGo"]'], say: '大門是鋁框，AI 帶出<b>背膠固定、不鑽孔</b>；現場不符就直接<b>回報差異</b>。', act: '點「回報差異」' },
      { day: '1', pre: async () => { await clockIn(); J().go('t3'); }, hl: ['#view [data-ts]'], say: '<b>安裝步驟</b>照順序做，做完一步按完成；差異選常見原因就能送。', act: '點一個步驟' },
    ] },
    techDone: { n: '完工拍照與驗收', sub: '長輩逐區驗收，三樣結案證明', as: 'tech@example.com', on: ['tacc'], steps: [
      { day: '1', pre: async () => { await clockIn(); J().go('t3'); }, hl: ['.s80t3'], say: '結案前要有<b>近照、5 秒測試影片、保固序號</b>三樣，缺一樣就不能結案。', act: '點「去拍」' },
      { day: '1', pre: async () => { await openOrder(); const S = J().S; S.acc = {}; S.accNote = ''; J().go('tacc'); }, hl: ['.tacc'], say: '做完請林媽媽<b>逐區驗收</b>：夜燈會不會亮、按鈕按不按得到。', act: '請林媽媽逐區按「好」' },
    ] },
    hq: { n: '營運總覽', sub: '試點數字、派工、揪心願，一個畫面看完', as: 'manager@example.com', steps: [
      { pg: 'adm', nav: { tab: 'live' }, day: '1', hl: ['#nav', '.today3'], say: '總部和門市主管看的是<b>同一份即時資料</b>。' },
      { pg: 'adm', nav: { tab: 'bk' }, day: '1', hl: ['~到府工單@.panel'], say: '門市的報價請求與預約都在這裡，<b>合併到府</b>同一天排好師傅。' },
      { pg: 'adm', nav: { tab: 'wl' }, day: '1', hl: ['~共鳴中@.panel'], say: '揪心願看<b>離 100 戶還差多少</b>，達門檻才進審查。' },
      { pg: 'adm', nav: { tab: 'kpi' }, day: '1', hl: ['.k5g'], say: '試點看<b>5 個指標</b>：每案服務貢獻、AR 誤差、轉換、留存、售後，<b>達標才擴展</b>。' },
    ] },
  };
  Object.values(FLOWS).forEach(f => f.steps.forEach(s => { s.pg = s.pg || (f.as === 'manager@example.com' ? 'adm' : 'app'); }));
  const SETS = { 'chen@example.com': ['safety', 'quote', 'warranty', 'repair', 'community', 'points', 'shop'], 'advisor@example.com': ['advAsk', 'advDiff', 'advVisit', 'advisor'], 'tech@example.com': ['techGo', 'techWork', 'techDone'], 'manager@example.com': ['hq'] };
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
#jgB{cursor:default}#jgB .jg-act{margin-top:6px;font-size:13.5px;color:#6f676c}#jgB .jg-act:before{content:"下一步＝";color:#D4003C;font-weight:700}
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
    b.innerHTML = `<div class="jg-tail" aria-hidden="true"></div><div class="jg-h"><span>${f.n}　${i + 1}／${N}${dl}</span><button type="button" data-t="skip">略過</button></div>${circles(i, N)}<p class="jg-say">${s.say}</p>${s.act && PAGE === 'app' ? `<div class="jg-act">${s.act}</div>` : ''}<div class="jg-nv"><button type="button" data-t="prev" ${i ? '' : 'disabled aria-disabled="true"'}>上一步</button><button type="button" class="jg-nx" data-t="next">${i === N - 1 ? '完成' : '下一步'}</button></div>`;
    b.classList.toggle('jg-big', !!f.big);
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
  function start() {
    LS.del(OFF); const h = document.getElementById('jgHint'); if (h) h.remove();
    if (PAGE !== 'app' || !J() || !J().S || !J().S.me) return chooser();
    const e = J().S.me.email, v = curV(), sub = Object.keys(FLOWS).find(k => FLOWS[k].as === e && (FLOWS[k].on || []).includes(v));
    const id = sub || HOME[e]; if (!id) return chooser(); // 其他帳號：照舊提示沒有導覽
    run(id);
  }
  // 直接開始某一條（S93：不再先選三張功能卡）
  async function run(id) { if (busy) return; LS.set(K_FLOW, id); LS.set(K_STEP, '0'); LS.del(DS); await who(); if (me) sesMark(me.email, id); step(); }
  // S93-1／S93-7：登入後進首頁出第一層；點進功能出第二層；每次登入各一次
  function auto(v) {
    if (PAGE !== 'app' || LS.get(OFF) || busy || (root && !root.hidden) || LS.get(K_FLOW)) return;
    const S = J() && J().S; if (!S) return;
    if (!S.me) { try { sessionStorage.removeItem(SES); } catch (e) {} return; }
    const e = S.me.email, h = HOME[e];
    let id = null;
    if (h && HOMEV[h] === v && !sesHas(e, h)) id = h;
    else { const k = Object.keys(FLOWS).find(x => FLOWS[x].as === e && (FLOWS[x].on || []).includes(v)); if (k && !sesHas(e, k) && sesHas(e, h || '')) id = k; else if (k && !h) id = k; }
    if (!id) return;
    sesMark(e, id); setTimeout(() => { if (curV() === v && !(root && !root.hidden) && !busy) run(id); }, 700);
  }
  // S97：不是獨立畫面的第二層（店員首頁的「現場差異」「今日到府」）：點了才出，每次登入一次
  function sub(id) {
    if (PAGE !== 'app' || LS.get(OFF) || busy || (root && !root.hidden) || LS.get(K_FLOW)) return;
    const S = J() && J().S, f = FLOWS[id]; if (!S || !S.me || !f || f.as !== S.me.email || sesHas(S.me.email, id)) return;
    sesMark(S.me.email, id); setTimeout(() => { if (!(root && !root.hidden) && !busy) run(id); }, 900);
  }
  (window.JJJHOOKS = window.JJJHOOKS || []).push(v => auto(v));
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
  window.JJJGUIDE = { start, stop, run, sub, flows: FLOWS, sets: SETS, isOpen: () => !!(root && !root.hidden), state: () => ({ mode, flow: cur && cur.id, step: cur && cur.i, busy }), missing: () => (mode === 'step' && cur ? FLOWS[cur.id].steps[cur.i].hl.filter(h => !findAll(h).length) : []) };
  // 頁面載入（含換畫面、切示範時間後）自動接續流程；第一次打開自動出現選功能，按 ✕ 或「先不用」後不再自動出現
  const begin = () => {
    mergeDemo();
    if (FLOWS[LS.get(K_FLOW)]) { step(); return; } // 進行中的流程（切示範時間、換頁、重新整理）一律接續
    if (LS.get(OFF)) { openBtn(true); return; }
    if (PAGE === 'app') { openBtn(true); auto(curV()); return; } // S93-1：App 沒登入（登入頁）不跳；登入後由畫面掛勾 auto() 決定
    chooser();
  };
  setTimeout(begin, 1400);
})();
