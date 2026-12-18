# 揪居家｜最新交接（2026/12/18 09:15）

> 這是唯一的交接入口（C15）：每完成一段就更新本檔與 `docs/STATUS.md`（W8）；舊交接在 `docs/handoff_old/`，不再修改。
> 新視窗開工順序：`CLAUDE.md` → **本檔** → `docs/STATUS.md` → 要接的任務所需檔案。讀完先回報「停在哪一步」，使用者確認才動手（W6）。

---



## 0-S113. 12/18 20:10｜Demo 跨裝置同步：整份快照同步（PR #219 已合併 main e97d096）
- 程式：`jiujujia/sync.js`（`window.JJJSYNC`：status、ver、last、pairCreate、pairJoin、reset；事件 `jjj-sync`、`jjj:sync`）、`jiujujia/store113.js`（後台 7 個 key 進 admin_docs）。雲端表與 rpc 見 migration `20261218113336_jjj_demo_snapshot_sync.sql`。
- 新的後台層級 localStorage key 要跨裝置同步，就加進 store113.js 的 KEYS；家庭層級加進 store4.js 的 BIZ。
- 本機跑 Playwright 要設 `launchOptions.executablePath: '/opt/pw-browsers/chromium'`；e2e 預設不連雲端。細節見 STATUS 同名段。

## 0-FX. 12/18 09:15｜後台其他頁修正 ①～㉓（PR #208 已合併 main e6fc526；S101～S104 PR #206 已合併 310821d）
- 程式：`jiujujia/adm-fx.js`（ADM80.initFX 掛在 adm-s80.js initBI 之後）；每頁渲染後依分頁補圖表與示範資料（T 對照表），原有內容全部保留。
- 系統設定 10 分頁＝新 4（設定中心、自動化〔單一規則｜循環模組〕、AI 管理、整合）＋原 6；側欄 37 項（新增 培訓與系統›試點專案管理）；業績與分潤獨立頁（含夥伴費率表）；投資效益改名「損益試算（原投資效益）」。
- Demo 設定存 localStorage `jjj_fx`；正式版要改存 Supabase。示意與截圖：/mnt/project-files/admin-fix-1218/（專案檔，不在 repo）。
- 還沒做：S100 損益試算組合包模型（等「照這樣改」）。

## 0-S105. 12/18 09:00｜揪夜安整合＋商品頁五格＋按鈕文字置中（PR #207）
- 程式：`jiujujia/scen.js`（x35go/x35pg 子頁切換、plan59 平面圖、detail59 收合）、`shop.js`（方案專區拿掉、M3D/LIT/CARE、ncmp 比較、.esgo 連結卡、JJJCART.put）、`prow.js`（hero 五格）、`shopar.js`（buildNight 3D 外型）、`card9.js`（拿掉 .c9ent）、`guide.js`（shop 導覽 4 站）、`app.html`（按鈕置中、導覽列光暈）。
- 訪客不能用 J.go 開非 GUEST_OK 的頁；從線上購物開的頁要像 shop.js 那樣直接 S.stack.push。
- 待做：S105 之後的新題目用編號 S106。

## 0-S98. 12/17 22:40｜導覽改版：核心停點、收成一條、里程碑提示、歡迎卡（PR #205 已合併 main 9ad2551）
- 程式：`jiujujia/guide.js`（FLOWS 只留核心停點、bubble 兩顆按鈕、mini()/chk() 收成一條、stageFlow() 依階段開導覽）、新檔 `jiujujia/s98.js`（JJJS98：milestones、welcome）。
- 等使用者：PR「合併」。之後要做：揪夜安橫幅與依空間逛整合成同一頁、商品頁五個功能強調（使用者選方案 C：照片上加 AR 鈕＋五格光暈紅點＋購物導覽多停一次），先畫示意。

## 0-S93. 12/17 13:00｜兩層導覽、三角色首頁、評價與討論＋門市串接（PR #202 已合併 main 503d947）
- 導覽改兩層（guide.js；`JJJGUIDE.run(id)` 直接開流程），三角色首頁 s93.js，商品頁討論 s93c.js，社群資料庫 store13.js＋comm.js。細節見 STATUS 同名段。
- 示範資料沒有「待核准」現場差異：要師傅 App 先回報一筆，店員首頁才看得到。
- 等使用者：第二層其他功能的步驟清單。

## 0-S92 可點圖示光暈＋試點門市（12/17，併入 PR #198 分支 stage2-s89-savehome）
- 光暈＝能點、紅點＝揪居家新增；首頁 6 顆、導覽列（行動支付除外）、揪居家社群分頁。試點維持三家（民族店主店），橫幅紅標「高雄民族店試點」。細節見 STATUS 12/17 07:40。

## 0-S89. 12/16 20:30｜存到我家：共用抽屜、我家清單、擺擺看三步驟、後台家人存的商品（PR #198 已合併 main 82ebd5e）
- 依據：示意 S89-6（https://claude.ai/artifact/7oNMhGuKFSWvXybt46qYYt），使用者 12/16 16:53 回「照這樣改」。用語只用「存到我家」（商品進清單）與「擺放位置」（擺擺看裡的位置）。
- 程式：新檔 `jiujujia/s89.js`（共用抽屜 `JJJ.S89.open`、提示條、我家清單頁 `mylist`、主頁卡）；`store9.js`（home_picks 加 qty、meas、quoted，空間加客廳與還沒想好，PATCH、後台 `/api/admin/home-picks`）；`card9.js`、`shop.js`、`shopar.js` 改開抽屜；`bb15.js` 三步驟；`adm-hh.js` 家庭檔案分頁「家人存的商品」（admin.html 補載 store9.js）。細節見 STATUS 同名段。

## 0-S88. 12/16 16:53｜好物大賞活動卡加縮圖（PR #195 已合併 main a5322d5，Pages 部署綠燈）
- 當期活動的好物大賞卡改成和親子活動卡一樣的有圖卡（`jiujujia/s54b.js` awardCard）；縮圖 `jiujujia/home/award/56_好物大賞_卡片縮圖_v1.jpg`，生圖 prompt、參考圖、示意與原圖在專案檔 `award-thumb-1216/`。細節見 STATUS 同名段。

## 0-S87-LINE. 12/16 16:30｜家人保養建議改 LINE 為主（PR #194 已合併 main 774964c）
- 程式在 `jiujujia/s85.js`（A1 一行＋抽屜、讀回 LINE 決定）、`demoline.js`（KINDS 加 maint）、`supabase/functions/demo-push`、`line-webhook`、`jjj-ai-decide`；三支函式合併後部署。細節見 STATUS 同名段。

## 0-App圖示. 12/16 15:50｜S80、App 圖示都已上線；交接 repo 已更新（交接 repo PR #9 已合併）
- S80 後台規劃 v1（PR #191）已合併 main c6bc854，Pages 部署綠燈；手機後台登入頁跑版已修，小安與李小姐一樣從一鍵登入藏起來（資料留著）。
- App 圖示：使用者選白底揪揪＋紅字「揪居家」，PR #192 已合併 main b13ca2f，細節見 STATUS 同名段。
- 12/16 15:50 使用者說「更新」：交接 repo 補計畫書 v3 定稿（送件版，`10_計畫書/19_…`）、S80～S86 示意與截圖、App 圖示；清單見 STATUS「待更新進 zip」。
- 還在等使用者：營運責任與變革附件 MD 修改稿 v1（交接 repo `19_…/草稿與修改稿/`）回「照這樣改」才做 Word＋PDF。

## 0-S86. 12/16 02:40｜選擇格局公版搬進評估確認頁（PR #190 已合併 main 0e6242c，#180 已關閉）
- 入口：選擇格局公版不再有獨立入口。換格局只從 ④ 確認頁「格局不像？換一個 ›」與家人與設定「家的格局」打開抽屜（`jiujujia/tpl.js` 的 `swHTML`／`useTpl`，`data-tplsw`）；自己篩選沿用 `V.tplf`，`S.tplFrom` 記住從哪頁來，選好回那頁。
- 使用者選的格局存 `jjj_tpl`＋`jjj_tpl_user=1`；沒選時 `JJJTPL.chosen()` 用 `fromS70()` 推薦。首頁 `homeMap()` 在 ph===1 回空字串。
- 詳見 STATUS「12/16 02:40｜S86」。

## 0-S85. 12/16 01:30｜S85 揪揪建議卡＋AI 採用紀錄（PR #189 已合併 main d8205a2）
- 程式在 `jiujujia/s85.js`（三個頁面各加一行 script）；雲端函式 `supabase/functions/jjj-ai-decide/` 未部署，等 S80 的 `jjj.ai_suggestions` 表上線後再部署（verify_jwt 關）。細節見 STATUS 同名段。

## 0-串接盤點. 12/15 23:59｜前後端、資料庫、LINE 串接盤點（PR #184 已合併，main 979d875）

> 編號注意：PR #184 的 commit 與測試檔用了「S80」字樣（`e2e/tests/s80-links.spec.js`），但 S80 是後台與入口流程那個視窗的編號；本段請寫「串接盤點」區分。

- **盤點方式**：Playwright 以家人（陳小姐、李小姐）、門市店員、師傅、總部五個身分，把 44 個畫面約 920 個可點元素逐一點過，比對點擊前後的畫面變化；另跑跨端 e2e 22 項（fullstack、pilot、s21line、s70-assess、s54booking、svc4、repair），全部通過。
- **修好（#184）**：① 首頁輪播 banner 點了沒反應：`homebar.js` 在捕獲階段攔截所有 `[data-hb]`，banner 也用 `data-hb="0…4"`，改成只處理 sw／bg／pick／own／add ② LINE 圖文選單連結停在登入頁：LINE 內建瀏覽器每次都沒登入，`app.html` 遇到 `?demo=1&to=<白名單>` 時自動用陳小姐登入、直接開到對應頁（使用者 12/15 選「直接開到那一頁」）。
- **雲端現況（唯讀查詢）**：Supabase「KY0126's Project」揪居家在 jjj schema（51 表、43 函式）；實用版 0 戶；Demo LINE 綁定碼產生 123 組、0 組綁定成功（bot_logs 無 demo:bind）；line-webhook v9 部署後還沒有人從 LINE 傳訊息測過。
- **使用者決定**：Demo 全端走 Supabase（C13 例外），手機與電腦同步由 S80 後台工作寫 migration。
- **還沒做**：技術堆疊 T7「Webhook 關閉」已過時；`decide.spec.js` 第 2、6 項在 main 上本來就失敗（本機重現）；Demo LINE 綁定與推播請使用者實測一次。
- 本機跑 Playwright：`launchOptions.executablePath` 要設 `/opt/pw-browsers/chromium`，不然版本對不上全部失敗。
## 0-S84. 12/15 23:50｜S83 打卡雷達＋S84 師傅即時位置（PR #183 合併）
- 程式：`jiujujia/tech3.js`（radar、sweep）、`jiujujia/track.js`（demoT0、fracAt，每 0.1 秒重畫）、`jiujujia/map/real/dispatch.js`（同一起點 `jjjTrkT0`，CACHE.run）。
- 示意：本帳號畫布「揪居家｜示意 S83 打卡雷達動畫」（S83 上排、S84 下兩排）。
- 四端揪揪 AI 補強報告（Claude Doc）等使用者選方案 A／B／C；AI 模型已定 Gemini 免費額度＋規則備援。
- 截原型畫面時要先移除導覽遮罩 `#jgRoot`。

## 0-S82. 12/15 22:50｜S81 響應式修正＋S82 幫我挑跟揪揪說（PR #185 已合併 main 1b800c2；和 0-S80、0-S81 一起看）
- 分支 `stage2-s81-rwd`。新檔：`jiujujia/prow.js`（共用商品動作列）、`jiujujia/pickchat.js`（幫我挑兩種作答）、`supabase/functions/jjj-pick-chat/`、`supabase/migrations/20261215200000_jjj_s82_ai_chat.sql`、`e2e/tests/s82.spec.js`。
- 決定（使用者 12/15）：導覽入口在頂列、揪問 AI 是唯一浮動鈕；問卷不全改 AI，點選為主、跟揪揪說為輔，兩者寫同一組欄位＋摘要確認卡；跟揪揪說是互動討論、不顯示進度、用「畫重點」取代「記下的事」；Demo 全端（雲端資料庫，C13 例外）；AI 用 Gemini 免費額度＋規則備援。
- 已上線雲端：Edge Function jjj-pick-chat v1、jjj.ai_sessions／ai_messages。金鑰 `GEMINI_API_KEY` 由使用者自己設，沒設就用規則。
- 示意：本帳號畫布「揪居家｜示意總表 S81 響應式修正」（S81 主板、S82 第 2～4 版在右邊）。
- 另一項工作 S80（stage2-s80-ops）建 jjj.ai_suggestions，外鍵指到 ai_sessions；誰先合併，另一個 rebase 時保留兩邊的 `?v=`。

## 0-S80. 12/15 18:50 換帳號交接｜另一視窗：S67～S73（先看這段）

> 編號撞號：12/15 兩個視窗同時改 repo。本段的 S70＝**揪揪居家評估**（`s70.js`）、S71＝**後台頂列**；另一視窗的 S70＝長輩關懷移到擴展期（`s70care.js`）、S71＝回家積木。**本視窗之後的編號從 S80 開始。**

### 1. 一句話現況
main = `fa76002`（12/15 14:28 Pages 部署成功）。12/14～15 本視窗上線：S67、S68、S71 後台頂列、S72、S70 揪揪居家評估、S73；全部 CI 綠燈、已合併。

### 2. 上線內容與程式在哪
| 編號 | 內容 | PR／commit | 程式 |
|---|---|---|---|
| S67 | 選功能導覽：先選一條流程、數字圈進度、看完再選 | #173 | `jiujujia/guide.js`（FLOWS） |
| S68 | 預約門市「確認預約」被切掉 | 7c0c039、0bb503f | `visit.js`（`.vs .bar` 撞名） |
| S71 後台頂列 | 後台「通知」、帳號按鈕被商品小卡樣式放大 | 80b48c2 | `shelf.js` 樣式只套在 `.shc` 裡 |
| S72 | 居家安全地圖：換角度、縮放、商品圖為主（無數字圈）、止滑地墊平鋪 60×40 cm（擺擺看共用） | #175 | `bb15.js`（cmpParts、cmpCtl、matSVG）、`app.html` cmpPlan |
| S70 揪揪居家評估 | 12 畫面：說說看取代五題問卷、拍照 3 處、AR（沿用 ar.js 真實量測）、確認頁紅黃綠燈號（規則判斷 R3／R4）、要裝哪些（線上購物商品卡、不顯示價格）、前後照片、前後影片（瀏覽器 canvas 即時合成＋紅框）、決定（才顯示價格）、預約（visit.js）；導覽流程 1 改 6 步 | #176 | `jiujujia/s70.js`、照片 `jiujujia/home/s70/`（已登記圖片清單） |
| S73 | 照片隱私說明：照片只在手機上分析、不上傳不存檔；拿掉未實作的人臉模糊；PRD AC3、資料模型 M3、使用流程第 7 點 | #179 | `s70.js`、`ar.js`、docs |

- 舊五題問卷程式還在，入口改走 S70；`S.s70legacy = true` 可切回舊流程（使用者未決定，建議保留到決選後）。
- 示意圖、定稿圖、影片、prompt 都在交接 repo `20_原型與介面/23_原型優化建議/2026-12-15_S67-S73/`（README 有清單）與 `28_示意影片/林媽媽家_改善前後走一趟_直式_v3.mp4`（交接 repo PR #8，等「合併」）。

### 3. 等使用者的事
1. 交接 repo PR #8 說「合併」。
2. 舊五題問卷要不要留（建議留到決選後）。
3. 後台 AI 功能研究：prompt 在交接 repo 同資料夾 `後台AI功能研究_prompt_v1.md`，使用者要在其他視窗跑，結果帶回來再做方案與示意。
4. 延後一起改：會員分級表（使用者同意方向，晚點一起改）、AI 路線圖頁（先給 MD 稿）。

### 4. 還沒做（照優先）
1. S67 補充：流程 2 報價卡加前後影片縮圖。
2. 無障礙（非導覽）：16 顆按鈕缺 aria-pressed（s54b `data-s54b`，嚴重）、對比不足（#8c8389 12px 3.66:1、#2e9e5b 3.41:1；LINE 按鈕品牌色保留）、按鈕太小（.eye 23×18、.aix 22×22）。改顏色先示意。
3. 實用版接 AI 看照片時才要：人臉模糊、同意條款、保存期限（S73 修改稿「之後」段）。

### 5. 這兩天學到的（避免重犯）
- 改 JS 一定換 `?v=`（手機快取）；兩個視窗都改 `app.html` 腳本列時，這一行每次都會衝突，合併前先 rebase，衝突時兩邊的新版號都要留。
- 撞名：全域 CSS class（`.bar`、`.shb`、`.shp`）會互相蓋，新樣式一律加元件前綴。
- 推送前確認目前分支（S71 後台頂列曾 commit 到別人的分支，回報已上線其實沒有）。
- 排程提醒要等使用者傳訊息才會送到；要真的接著做，開背景子 agent。

## 0-S81. 12/15 19:00 換帳號交接｜S73 選擇格局公版視窗（和 0-S80、0-S80b 一起看）

- **編號衝突**：本視窗的 S73＝居家地圖「選擇格局公版」；另一視窗的 S73＝照片隱私（#179，已合併）。之後本題目沿用「S73 選公版」稱呼。
- **PR #180（`stage2-s73-tpl`，c81e5bf，基於 main fa76002）等「合併」**：選擇格局公版改成兩張上下卡片入口（① 揪揪幫我挑：沿用 S70 揪揪居家評估的聊天＋照片，結果頁顯示公版與像在／不一樣；② 自己挑：原篩選）。S70 揪揪判斷原本寫死「A 型｜兩房一廳」（公版庫沒有這款），改成 `JJJTPL.fromS70()` 從公版庫比對；距離沒說時標「推測」（`distGuess`），不當成相符。卡片圖：`home/tour/67_導覽_安全評估_v1.jpg`、`home/tpl/73_選公版_自己挑_v1.jpg`（已登記圖片清單）。舊檔封存 `jiujujia/舊版/2026-12-15_S73公版前/`。測試：`npm run check` 45 通過；e2e tpl、tpl-unify、s70-assess 13 通過，相關 25 個 spec 112 通過。
- **進行中：S73 評估流程統一（第 3 版示意，等使用者選方案並回「照這樣改」）**。使用者 18:30 覺得「開始 AR 量測」和「選房型開始擺」兩條流程不同，要合併統一；18:36 指示：① 說明頁和入口合併、優化說明頁內容 ② 「不像，換一個」連到選擇格局公版兩卡頁。示意圖在本帳號 Design 畫布「揪居家｜示意總表 4」板 S73_flow 最右（第 3 版）；新帳號看不到畫布，請使用者重新提供 `S73_flow_v3.png`，或照下表重拍。

| 畫面 | 統一後 |
|---|---|
| 首頁「先幫長輩家做評估」 | 只留「開始居家評估」；地圖下方「選房型開始擺」拿掉；地圖蓋板的「公版：兩房一廳（示意）」改成實際選到的公版名稱（同樣是不存在的公版名） |
| 說明頁（`V.s70a`／`b1`） | **方案 A**：3 件事改寫（① 說說看：聊聊爸媽家，揪揪幫你挑最像的格局公版 ② 拍照＋AR 量測：揪揪看問題，量走道、門檻和房間大小 ③ 看結果：居家地圖、改善前後、要裝哪些｜約 10 分鐘），下方加「已經知道房型了？直接自己挑 ›」。**方案 B（Claude 建議）**：說明頁和兩卡入口合成一頁，揪揪頭像＋標題下直接放「揪揪幫我挑」「自己挑」兩張卡，卡片就是按鈕。**等使用者選 A 或 B** |
| ① 說說看（`V.s70b`） | 描述下方加「揪揪覺得最像」公版小卡（例：F｜老公寓・一房一廳，像在／還不確定），打字時跟著更新；「不像，換一個 ›」開兩卡頁（方案 B 時就是說明頁） |
| ② 拍照 | 不變 |
| ③ AR 量測（`V.s70d`） | 3 項加臥室寬、浴室寬共 5 項（原本首頁「輸入尺寸」彈窗問的房間大小移到這裡），沒量的先用公版範本值 |
| ④ 確認（`V.s70e`） | 地圖用 ① 的公版、③ 的尺寸；拿掉「回到選擇格局公版」那行 |
| ⑤ 看結果 | 不變 |
| 回首頁 | 居家地圖顯示「林媽媽家｜尺寸已量好」與實際尺寸；首頁「輸入尺寸」彈窗（`#dsheet`）第一次不再自動跳出，只留給之後修改，欄位與 ③ 共用數字 |

- 實作時：在 `stage2-s73-tpl` 上做、一起更新 PR #180；e2e `tpl.spec.js`、`s70-assess`、`home.spec.js` 要跟著改；實作前照 C14 確認 `tpl.js` 的 `dimOpen` 自動彈窗與 `live-measure.js` 不受影響。
- 本視窗其他交付（工作區檔案，交接 zip 等「更新」）：回家積木 7 款定稿圖與 prompt、選公版入口卡片 prompt。

## 0-S80b. 12/15 18:55 換帳號交接｜計畫書財務與 LINE 視窗（和 0-S80 一起看）

- **財務已定案「甲＋C」（12/14 15:53）**：組合包價格不動（3,399／5,299／6,799），打平改寫「每店每月約 53～76 組組合包」（設備毛利 25%／20% 假設），延伸期「單店每月約 100 組以上〔示範〕」**等使用者決定**。修改稿已改：交接 repo `10_計畫書/16_決選v2修改稿_待確認/…1214組合包版.md` 第 8 節；試算 `打平試算_甲C_1214.py`。
- **S65 計畫書圖 10、11 示意**：https://claude.ai/artifact/X92HbdDFWB1WZkzr4Eyy6d **等「照這樣改」**。之後：v2 封存、建 Word＋PDF（15 頁、12 級字）、改 `13_口頭問答備用.md` 4 處月費、改原型總部投資效益模型與「單店約 140 戶」（開 PR）。作圖程式（bmc_new.py、finm2_new.py）建圖時一起放進交接 repo figs。
- **LINE**：12/14 19:05 第 8 版＋S67 兩頁選單上線（S66 紅字卡片、不用灰字）；12/15 S70 後改成 tab_jjj_v3（見 0-S70）。`line-richmenu-setup` 平常是 verify_jwt=true，要重建選單：先以 false 部署、呼叫一次、再改回 true。待使用者：OA Manager 關鍵字自動回應改成新選單名稱；Demo 綁定測試字「四種通知」改兩種（小 PR）。
- **分支**：12/14 已整理，舊分支內容在 `archive/2026-12-14`。本環境刪不了分支，要刪用瀏覽器。
- **PR #170（docs-1214d）**：內容已併入本段，本 PR 合併後可關閉 #170。

## 0-S70. 12/15 上午｜長輩關懷移到擴展期、後關心＝產品售後（PR #174 已合併）
- 12/15 18:50 狀態：已合併、已上線。LINE 已部署（line-webhook v9、line-push v5、demo-push v2、line-richmenu-setup v8），選單重建並讀回確認（預設 tab-jjj，兩個別名都在，每張 8 個按鈕；圖 tab_jjj_v3.jpg 在 line-assets）。題庫分類「長輩關懷與隱私」已改「揪夜安與隱私」。
- 剩下：① 使用者到 LINE OA Manager 把舊關鍵字自動回應（安裝進度、長輩關懷、維修保固）改名成新名稱或關掉，讓 webhook 回答；② 小 PR：demo-push 測試訊息「Demo 裡的四種通知」改成兩種（改完要重新部署 demo-push）；③ 計畫書與 Demo 影片裡提到夜間關懷、我很好、每週語音電話的地方，要使用者檢查；④ 交接 zip 等使用者說「更新」。
- 命名注意：另一個視窗也有「S70 揪揪居家評估」（`jiujujia/s70.js`）。長輩關懷這邊是 `jiujujia/s70care.js`，請寫「S70 長輩關懷」區分。
- 部署方法（雲端環境連不到 supabase.co 時）：用 Supabase 連接器部署函式；要呼叫 line-richmenu-setup，就在內建瀏覽器打開函式網址本身（同網域，不會有跨網域問題），再用 fetch 送 {} 重建、送 {verify:true} 讀回。Authorization 用 anon 公開金鑰，LINE 金鑰從 Supabase secrets 讀，不貼進聊天（C7）。
- 決定與改動清單見 STATUS「12/15 上午｜S70」。示意：Design 畫布「揪居家｜示意總表 4」S70 v3。
- 程式：遮罩在 `jiujujia/s70care.js`（App 路由 ch、gl、n0、e1、c1、c2、c3、msum 整頁蓋；nset 只蓋上半部長輩關懷設定，行銷訊息與提醒頻率照常。檔名、class（s70c*）、全域 JJJS70C 都和另一個視窗的 S70 揪揪居家評估 s70.js 分開）、`admin.html` 的 `S70W()`、`consultant.html` care 頁；判斷都是 `JJJPHASE()>=1` 不蓋、實用版（JJJ_LIVE）不蓋。
- LINE：`menus.ts` 指向 `tab_jjj_v3.jpg`（圖在 line-assets 分支上傳前還不存在，所以要先上傳再重建選單）；webhook 打「長輩關懷」「夜間關懷」「我很好」回「擴展期規劃，試點不提供」。
- 下一步：使用者說「合併」後，經同意部署 LINE 四個 function 與選單（順序見 STATUS）。
## 0-S71 回家積木. 12/15 午間｜DM型錄限時優惠輪播（已合併 #177）
- 程式：`jiujujia/s54b.js` 的 `HB`（7 款名稱與故事）、`hbCar`（輪播）；DMS「限時優惠」加 `car: 1` 才走輪播。版本號 `s54b.js?v=20261215s71`。
- 圖：`home/dm/61_DM型錄_周邊好禮_v3.jpg`（Gemini 依海報視角重畫 G，只取展示台區塊貼回，字與 QR 是原檔）、`home/brick/hb_A～G.jpg`。
- 未定：A～F 的兌換方式（目前標「陸續推出」）；周邊好禮頁可換的仍只有 G 三層。

## 0-S67. 12/14 晚間｜選功能導覽（PR 等「合併」）
- 程式：`jiujujia/guide.js`（全部重寫；流程與步驟在檔案上方 `FLOWS`，文字照 S67 導覽文字稿 v1），插畫 `jiujujia/home/tour/`。舊版封存 `jiujujia/舊版/2026-12-14_S67前/guide.js`。
- 行為：打開導覽先選功能；流程中遮罩擋住頁面，點任一處／→ 下一步、← 上一步、Escape 整個關掉、「略過」回選功能；看完列出同帳號全部功能，看過的標「已看完」（localStorage `jjj_g_seen`）。
- 等使用者：PR 說「合併」；實作與文字稿不同處見 PR 說明「與規格不同的地方」。

## 0-S58. 12/14 15:50 完整交接（先看這段；專案「全國電子」的 claude/HANDOFF_1214.md 是同一份）

### 1. 一句話現況

main = `cbe93bb`，已包含 S57～S64 全部（PR #165、#166、#168 已合併，CI 全綠）。
還沒收尾的事：
- **LINE 機器人**：線上是第 6 版＝main `805c912`（12/14 10:33 部署），**S63 之後還沒重新部署**。
- **兩個 PR 互相衝突**：#167 使用者已說「合併」，但和 main 衝突要先解；#169 等使用者說「合併」。
- **計畫書財務（甲／乙）與總部投資效益模型**：由新視窗比較甲、乙後提建議，使用者決定（第 6 節）。
- **計畫書其餘部分**：使用者已確認（15:30），等財務定案與圖 10、11 示意 S65 後，一次建 Word＋PDF。

### 2. 連結

| 用途 | 連結 |
|---|---|
| 家人 App（線上版） | https://ky0126.github.io/Innovation-Design/jiujujia/app.html |
| 門市店員電腦版 | https://ky0126.github.io/Innovation-Design/jiujujia/consultant.html |
| 總部 | https://ky0126.github.io/Innovation-Design/jiujujia/admin.html |
| 某個 commit 的預覽 | `https://raw.githack.com/KY0126/Innovation-Design/<完整 commit>/jiujujia/app.html` |
| DM 深連結 | `app.html#go=m2`（揪居家頁）、`app.html#go=gift`（周邊好禮） |
| 商品卡 QR | `app.html#p=<sku>&s=<mz｜cq｜sm>`（未登入也能看） |

### 3. 今天上線的內容（12/13 晚～12/14 上午）

| PR | 內容 |
|---|---|
| #165 | S60 最新頁、首頁（精選 9 類、DM 2 張）；S59 組合包；S58 未開放遮罩第 5 版；S57 折價券；S61 親子活動；商品卡 QR 兩缺口（未登入看小卡、總部店頭商品卡列印 shelf.js，真的可掃）；併入 main 的 #157、#161 |
| #166 | 門市報價頁 S62 第 4 版（名稱、價格分兩行；付款／誰付款／成交三列；未開放區）；扶手組 b3；活動成效加滿意度、帶動成交、本季／上一季、「正取＋候補／名額」；清掉月費殘字；舊設備名改 WiZ／KINYO；揪揪／LINE 問答 8 題改組合包說法；R13 品牌規則 |
| #168 | S63 租屋族與以租代買；S64 方案明細 B 版；揪全家改一次付清；單店約 140 戶打平；D2 改名 |

### 4. 已定案的數字與規則（R7 已寫進 `docs/context/領域鐵律.md`）

**揪夜安組合包（試點，不收月費）**

| 組合 | 組合價 | 原價 | 省 | 以租代買（24 期 0 利率） |
|---|---|---|---|---|
| 夜燈組（basic） | $3,399 | $4,338 | $939 | 每月 $149 |
| 夜燈＋防滑組（two，主推） | $5,299 | $6,467 | $1,168 | 每月 $229 |
| 夜燈＋防滑＋扶手組（b3） | $6,799 | $7,966 | $1,167 | 每月 $289 |

- 規則：3 件以上 9 折、組合價取 99 結尾；師傅到府設定費原價 $500，組合包免收。
- 關懷設備（每組都有）：WiZ 動作感應器 PW007 $999＋WiZ 全彩球泡 PW004 $799＋KINYO DB-371 床邊呼叫鈴 $249＝$2,047；家中沒有 Wi‑Fi 減 $1,618。
- 以租代買：所有方案都能選，**試點就開放**；免押金、期滿設備歸你；每月＝組合價 ÷ 24，取 9 結尾。用語用「以租代買」，不用「月租方案」（G25）。
- 揪全家｜全屋套餐（擴展期，放在未開放）：一次付清 $11,499（原價 $12,799，省 $1,300），含首年 2 次到府健檢；或每月 $479 × 24 期〔金額示範〕。三個擴展期場域每個約 $2,500 是假設。
- 單店約 140 戶打平〔試算〕：每戶每月成本約 $659＝設備攤提 $178＋健檢 $112＋雲端 $20＋門市店員分攤 $349，壞帳 2%。（計畫書財務若選甲，這個數字會改，見第 6 節）
- 親子活動：$399，當天送 $399 折價券（限揪夜安組合包、90 天）；每位小朋友捐 $100；2027/01/09～01/24，高雄民族店、高雄澄清店。
- 聯盟三層收費：① 不收入盟費、成交分潤 ② 建置費＋年費 ③ 單季贊助（金額〔待議定〕）。
- 方案代碼：b3＝扶手組；adv＝揪全家（擴展期）。backend.js 打包檔不手改，b3 和新欄位由 `store2.js` 補正層處理。

**租屋族路徑（S63）**
- 門市「了解需求」多問「長輩家是」：自有／租屋，房東同意鑽孔／租屋，不能鑽孔。
- 報價頁提醒：夜燈組、夜燈＋防滑組「免鑽孔，租屋可裝、搬家帶走」；扶手組「扶手要鑽孔，租屋需房東同意」（只提醒，仍可選）。
- 灰底卡「長照補助可以租」：長照 3.0 智慧科技輔具租賃補助，每 3 年最高 6 萬元，連到 1966 說明。
- 家電換新、以租代買（家電）留在維修與家電檔案，不放在揪夜安報價頁。

### 5. 等使用者的事（15:50 更新）

| # | 事項 | 狀態 | 下一步 |
|---|---|---|---|
| 1 | **LINE 機器人部署最新 main** | 線上第 6 版＝`805c912`（已是組合包說法：9,399 元一次付清、三個組合包）；S63（#168）的題庫還沒上線 | #167 解完衝突並合併後，部署第 7 版（第 10 節）。來不及的話，先部署 main `cbe93bb` 也可以 |
| 2 | **PR #167**：LINE 題庫擴展期改「價格待重算」＋兩個雲端 migration 檔＋STATUS／HANDOFF | 使用者 10:41 已說「合併」；15:48 使用者確認題庫新寫法，衝突已解（6 檔，npm run check 34/34） | CI 綠燈就合併 |
| 3 | **PR #169**：STATUS、HANDOFF 12/14 上午 | 等「合併」 | 和 #167 都改到 HANDOFF 0-S58，先合一個，另一個重讀再合 |
| 4 | **計畫書財務甲／乙＋組合包是否調價**＋總部投資效益模型「194 戶（加店員後 310 戶）」 | 甲、乙兩版都寫好（第 6 節） | 新視窗比較後提一個建議，使用者決定；定案後計畫書與原型一起改 |
| 5 | Supabase plans 表的以租代買與租屋欄位 | ✅ 已建（migration `20261214_jjj_plans_rent`） | 不用再做 |
| 6 | 使用者在 LINE 驗收「安裝進度」「門市型錄」 | 還沒回報 | 第 7 版部署後再看一次 |
| 7 | 計畫書圖 10、11 示意 S65 | 財務定案後畫 | 使用者回「照這樣改」才換圖、建 Word＋PDF |

### 6. 計畫書與之後再做

- **計畫書修改稿（W3）**：交接 repo `10_計畫書/16_決選v2修改稿_待確認/揪居家_決選構想計畫書_v2修改稿_1214組合包版.md`（commit 11c96f6），共 14 段。
  - **使用者 15:30 已確認**（「根據你的建議修正」）：第 1～7、9～14 段照稿改；親子活動與聯盟放「五、行銷策略」〈孫輩帶進門〉末尾；舊 3 份月費版修改稿已改名加「_作廢」保留（C5）。
  - **第 8 段財務：甲、乙兩版並列（15:27「甲、乙都做，給新模型決定」）**。新視窗：讀兩版、比較，提一個建議給使用者決定。
    - 甲：每店每月約 40～80 組組合包（含加購與保養）打平。試算程式 `打平試算_甲_1214.py`（同資料夾），假設：組合比例 3:5:2、設備毛利率 20／30／35%、師傅 2～2.5 小時 × 450 元、30% 選以租代買（資金成本約本金 8.6%）、每店固定成本 48,800 元／月。
    - 乙：每店約 140 戶打平（和原型一致，但用的是月費式算法，評審追問不好解釋）。
    - **試算發現**：設備毛利 20% 時，組合包（9 折、設定費免收、師傅 2 小時）**每賣一組虧約 500 元**，要靠加購、保養、換新才賺。要不要調價（設定費收部分、折扣縮小，或寫明打平需要的設備毛利率）〔待使用者決定〕。
  - 定案後：畫圖 10、11 的示意 S65 → 「照這樣改」→ 一次建 Word＋PDF（v2 封存到舊版），守 15 頁、12 級字。`13_口頭問答備用.md` 的 4 處月費一起改。
- **96px 小商品圖換清楚版（W9）**：`jiujujia/pk/elife/` 有 4 張是 96px，已在圖片清單標「暫用」。
- **交接 zip**：使用者說「更新」才重建。
- **實用版 `/live`**：第三階段延到決選後；這次的新功能都只在 Demo。雲端表已建，前端還沒串。

### 7. 程式在哪

| 功能 | 檔案 |
|---|---|
| 最新頁、首頁 | `jiujujia/s54b.js`（最新、首頁、DM）、`card9.js`（`#go=`、`#p=`、商品小卡） |
| 組合包方案頁、細項 | `jiujujia/scen.js`（x35d；共用 `J.bundleDetail`）、`shop.js`（JJJSHOP.BY、NIGHT） |
| 門市問診與報價 a2～a6 | `jiujujia/app.html`（a2 了解需求、a3 調整方案、a4 報價、a5 同意、a6 已傳送、pl 家人方案頁） |
| 方案明細 | `jiujujia/s50.js` planCard（時間／費用／售後） |
| 未開放遮罩 | `jiujujia/xp.js`（S58 第 5 版） |
| 折價券、親子活動 | `jiujujia/store12.js`（資料表與 API）、`s61.js`（家人）、`s61d.js`（門市報到）、`ref.js`（我的折價券）、admin.html（活動成效、夥伴費率表） |
| 店頭商品卡列印 | `jiujujia/shelf.js`（含真的 QR 編碼器） |
| 模擬後端 | `jiujujia/store*.js`（sql.js），`store2.js` 是補正層 |
| 揪揪／LINE 題庫 | `jiujujia/jiujiu-kb.json` → `node tools/kb-sync.mjs` 產生 `jiujiu-kb.js` 和 `supabase/functions/line-webhook/kb.json` |
| LINE 機器人 | `supabase/functions/line-webhook/index.ts`（安裝進度卡、門市型錄卡） |
| 雲端 migration | `supabase/migrations/20261214100000_jjj_coupons_activity.sql`、`20261214110000_jjj_plans_rent.sql`（在 #167 分支） |
| 決選計畫書 | 交接 repo `10_計畫書/11_決選構想計畫書_v2/`（Word、PDF、MD、figs、build.js）；修改稿與試算程式在 `16_決選v2修改稿_待確認/` |

### 8. 技術注意

- 改任何 JS，所有載入它的 HTML 的 `?v=` 都要加大（app.html、consultant.html、admin.html、business.html）。
- 測試：`cd tests && npm run check`（34 項）；e2e 用 Playwright desktop。CI 的「執行測試」上限已調到 30 分鐘（約 368 項）。
- 測試 spec **不可以**把截圖寫到 `/home/claude/...`，CI 會失敗。要寫就用 `test.info().outputPath()`。
- `ar.spec`、`live-measure.spec` 在沒有 headless shell 的機器會直接失敗，屬環境問題。
- 這個 repo 沒開 GitHub 自動合併；CI 綠燈後用 `gh api -X PUT repos/KY0126/Innovation-Design/pulls/<n>/merge -f merge_method=merge`（使用者要先說「合併」或已授權）。
- 工作區（本機、非 repo）：示意圖在 `/home/claude/mock-s63`、`mock-home`、`mock-mask`；規格在 `/home/claude/specs`。換帳號後這些不在，要用的圖請先下載。
- **Supabase 連接器要用擁有 KY0126's Project 的帳號**（ref `mmownoqzrhvgguxpukgl`）。另一個帳號只看得到 45th_IMCAP_Wedding（`alayjdkvhdjemadzbmkl`），不要部署到那裡。

### 9. 示意圖編號（本輪）

| 編號 | 內容 | 狀態 |
|---|---|---|
| S58 | 未開放遮罩第 5 版 | 已實作 |
| S59 | 組合包方案頁第 2 版 | 已實作 |
| S60 | 首頁、最新頁 | 已實作 |
| S61 | 親子活動、聯盟 | 已實作 |
| S62 | 門市報價頁第 4 版（扶手組按鈕、分兩行、說明重排） | 已實作 |
| S63 | 租屋族與以租代買（第 5 版、完整流程 6 畫面） | 已實作 |
| S64 | 方案明細 B 版（時間／費用／售後） | 已實作 |
| S65 | 計畫書圖 10 商業模式畫布、圖 11 單店損益（組合包版） | 財務定案後才畫 |

---

### 10. Supabase＋LINE 部署（12/14 上午，另一個視窗）

#### 10-1 使用者的決定
- LINE：先部署 main（A），再用 PR 改題庫那句（B）。（10:29「照建議」）
- 資料表分兩批；以租代買那批等分支出現再建（已建）。
- 門市店員現場名單只給暱稱、年齡、過敏，不給身高與報名者帳號；總部只看統計。
- #167：10:41「合併」。因為 CI 和衝突，還沒合併。

#### 10-2 已完成
- **line-webhook**：原本線上是第 5 版（12/08 `7967430`，深層連結版一直沒上線）。10:33 部署 main `805c912` → 第 6 版，讀回確認內容和 main 一致。部署方式：Supabase MCP `deploy_edge_function`，index.ts、faq.ts、kb.json 三個一起傳，`verify_jwt: false`，不動 secrets。
- **雲端表第一批** `20261214_jjj_coupons_activity`（jjj schema）：
  - `activity_sessions`（活動場次）：title、store（外鍵到 stores.name）、starts_at、ends_at、capacity
  - `activity_regs`（活動報名）：
    - role：小小點燈師／小小防滑檢查員
    - status：報名／抽中／候補／已報到／已取消
    - 其他：checkin_code（不重複）、survey 1～5、child_nick、child_age、child_height、allergy
    - 同一場次同一家只能報一次
  - `coupons`（折價券）：
    - kind：store／auto／quote
    - status：可使用／已使用／已過期
    - 外鍵：reg_id、used_booking_id
    - used_plan_code：記成交方案
  - RLS（列權限）：
    - 家人：讀自己與自己家的；報名只能新增「報名」狀態，只能改滿意度
    - 門市店員：看、發、核銷自己門市的家的券，也包含自己門市活動報名發的券
    - 總部：看全部的券
  - 函式：
    - `activity_roster(場次)`：店員名單，只給暱稱、年齡、過敏
    - `activity_checkin(報到碼)`：抽中改成已報到
    - `activity_taken()`：各場次已報名組數
    - `activity_kpi(起, 迄)`：只回統計，不碰小朋友個資
  - 沒有放示範資料（R15）。
  - **還沒做**：抽籤（報名改成抽中）的函式，串接前端時一起做。
- **雲端表第二批** `20261214_jjj_plans_rent`：plans 加四個欄位。
  - pay_mode：once／rent，預設 once
  - months：0～60
  - monthly_rent
  - home：自有／租屋，房東同意鑽孔／租屋，不能鑽孔
  - pay_mode 是 rent 時，months 和 monthly_rent 一定要大於 0。
- **get_advisors**：新物件只有預期中的提醒。
  - 6 個函式登入的人都能呼叫，但函式裡會自己檢查門市；專案現有 51 個函式同樣做法。
  - 8 個新索引還沒被用到，因為表還是空的。
  - 專案本來就開著「允許匿名登入」，這個提醒也套到 3 張新表。新表的資料都要是該戶家人或該門市店員才看得到，匿名帳號拿不到；只有活動場次（時間、門市、名額）開放所有登入的人看，匿名登入也看得到。

#### 10-3 下一個視窗照這個順序做
1. **解 #167 衝突**（分支 `stage2-1214-line-kb`，合併或 rebase 最新 main）：
   - `jiujujia/jiujiu-kb.json`「揪夜安組合包多少錢？」最後一句。建議寫法如下，**先給使用者確認**（C12）：
     > 擴展期會再開放揪食光、揪團聚、揪清爽（價格待重算）；四個場域都要時改用揪全家全屋套餐，一次付清 $11,499，或每月 $479 × 24 期。正式金額以門市店員報價為準。
   - `e2e/tests/ai.spec.js`、`s30.spec.js`：照 main 檢查 `11,499`。
   - `tests/unit/rules.test.mjs` R7：檢查上面那句，並確認沒有「揪食光每月 +200」這類每月加價。`每月 $479 × 24 期` 是以租代買分期，不算月費。
   - STATUS／HANDOFF：以 main（或已合併的 #169）為主，補第 10 節內容。
   - 跑 `node tools/kb-sync.mjs`，再到 `tests/` 跑 `npm run check`，推上去等 CI 綠燈後合併（使用者已說「合併」）。
2. **部署 line-webhook 第 7 版**：從合併後的 main 部署，用 `get_edge_function` 讀回，核對以下幾點：
   - 有「一次付清 9,399 元，不收月費」
   - 有三個組合包 3,399／5,299／6,799
   - 有揪問 AI 範例「揪夜安組合包多少錢？」
   - 沒有「每月 299／449／699 元」、「揪食光每月 +200」
   - LINE 畫面不出現「全國電子」（題庫的 src 欄位不會顯示，可以忽略）
3. **請使用者在 LINE 點「安裝進度」「門市型錄」驗收**。沒有綁定實用版的 LINE 會看到示範卡片：
   - 安裝進度：標題「示範｜林媽媽家的安裝進度」，有「一次付清 9,399 元，不收月費」
   - 門市型錄：標題「揪居家方案型錄」，有三個組合包，以及「師傅到府設定費免收，一次付清、不收月費」
   - 如果看到「月費 299 元」，就代表還是舊版，要查 Supabase 的執行紀錄。

## 0-S57. 12/14 清晨進度（先看這段，再看 0-S56）

- S60 最新／首頁、S59 組合包、S58 遮罩第 5 版、S57 折價券、S61 親子活動、商品卡 QR 兩缺口：全部實作完成，合在 stage2-1214-all，PR 到 main（CI 綠燈自動合併，使用者已同意）。
- 模擬後端新表：coupons（擴欄）、activity_sessions、activity_regs（jiujujia/store12.js）；方案代碼 b3＝夜燈＋防滑＋扶手組 $6,799，由 store2.js 補正層處理（backend.js 打包檔不手改）。
- 測試：npm run check 32 過；desktop Playwright 全套約 296 過、0 不過（ar／live-measure 需把 headless shell 指到 google-chrome 才跑得起來，屬環境問題）。
- 等使用者決定的 6 件見 STATUS「12/14 清晨」段。

## 0-S56. 12/13 晚間進度（先看這段，再看 0-S55）

- 預覽版 preview-1208 = 0c395fb（stage2-s54-all 4f62e50 併入）：https://raw.githack.com/KY0126/Innovation-Design/0c395fb/jiujujia/app.html；main 未動，等使用者說「合併」（送件 12/16 中午）。
- 已做完並併入預覽版：
  - 揪居家周邊好禮（原集章；分支 stage2-s56-gift 64a759e）：最新 › 當期活動 › 全部活動／登記抽的活動卡（封面 A `jiujujia/home/gift/gift_cover_A_v1.jpg`）、活動詳情（分類 全部／積木／絨毛玩偶／居家織品、輪播 1／7、任務進度圓圈 3／6／10、下一步可以做、全部任務 11 項、活動辦法、固定底欄「登記抽獎」）；為你推薦拿掉集章分頁；兌換不減少完成項數；J.giftToast 只做 helper 未掛流程。券制（COUP、zcp、cpn）刻意沒動，等 S57。
  - 全國電子年度好物大賞（分支 stage2-s56-award）：取代 B12，三分頁（網友票選組／達人評選組／得獎名單）、四場域卡無進度、揪夜安投票頁 V.awardz、達人評選加長輩友善與師傅獎、當期活動 › 全部活動入口。擴展期三場域沿用 xp.js 遮罩（S58 實作時改）。
  - 測試：npm run check 27／27；desktop Playwright 相關 13 組 62 passed。
- 已定稿、等實作（順序）：① S59 原型（方案頁改組合包價格、x24／x26 拿掉 449、1966 加特約一行）② S58 遮罩第 5 版（照選擇格局公版：已開放／虛線／未開放（N）灰階 45%，單卡、單鈕、本月對帳清單列、家電狀態靠右、填表小鈕隱藏）③ S57 優惠券合一（C 案：依用法分三段、預約頁自動套用）。示意圖與腳本在 /home/claude/mock-mask、/home/claude/mock-coupon（工作區，非 repo）。
- 已套用到文件（ac9bf9d）：S59 商業模式定案（STATUS「12/13 商業模式定案」、R7、J5；修改稿在 docs/修改稿/）。
- 計畫書：交接 repo `10_計畫書/11_決選構想計畫書_v2`（19 頁）頁碼對照：月費 p2、p4、p7、p10～p11、p13～p15；損益 p11～p12；夥伴 p10、p11、p13、p15、p16；長照 1966 p2、p4、p6、p14、p15、p17；無 ESG 段。舊價 $390／$2,800 在 v2 找不到（結案）。待使用者決定：試點組合包是否沿用 12/03「揪一盞 4,300／揪一路 5,900／揪到底 9,900」；兩份未合併 v2 修改稿以本視窗版為底。
- 其他已討論定案（細節見 STATUS 12/13 段）：商品卡 QR 補兩缺口（未登入也能看小卡、總部後台加店頭商品卡列印）；親子活動學齡前版；聯盟三層收費。

## 0-S55. 12/13 中午進度（先看這段，再看 0-S54）

**一句話：6 件待決定已全部定案；B14、x35d 官網商品圖已實作並併進 `stage2-s54-all`（8b8abc7）；第 5、6 件在 `stage2-s54-fix`（4deba71）等併入。還沒併進 `preview-1208`，main 未動。**

- 使用者 12/13 決定：
  1. A5 p3d：不做。
  2. x35d 品牌名：**保留品牌**，加全國電子官網商品圖（使用者提供 5 張，存 `jiujujia/pk/elife/`，登記在同資料夾 `圖片清單.md`）＋「型號｜商品編號」：FV-30BD1R 2161111、D-CEN30WR2 2155346、5132-93 2162587、P5600 2117310、PW002 2121308。
  3. x35d 底欄上方加一行固定「還沒評估過爸媽家？先做免費居家診斷」（data-go=b1）；不補「看月費方案」。另：x35d 與 optC 標題下的重複價格刪除，只留白底底欄（使用者「照這樣改」）。
  4. 服務流程、常見問題：獨立審查對照領域鐵律與 PRD 後校正（審查進行中）。
  5. 店員「＋1」＝現場被問按一下，加小字；說明「被問＝線上自動＋現場＋1」。
  6. 預約完成頁「原廠 1～2 個工作天內」改「師傅」。
- 揪問 AI 圓鈕：有 `.s54bar` 或 `.v5bar` 的頁放底欄下方左側；底欄下方空檔補白（`box-shadow:0 60px 0 0 #fff`）。bb、par、esar 圓鈕仍會蓋內容（S54 前就如此，待使用者試用時決定）。
- 待使用者決定：家電維修流程（svc4、booking、store4/11、fs-app、plan3、appl NX）裡的「原廠」字樣要不要改。
- 分支：`stage2-s54-b14`（a97dad3）、`stage2-s54-x35d`（b2e0727）已併入 `stage2-s54-all`；`stage2-s54-fix`（4deba71，從 s54-all 開）待併。
- 下一步：全套 e2e（背景）＋獨立審查（背景）結果出來，修必改項，併 `stage2-s54-fix`，再併進 `preview-1208`，給預覽網址。
- B14 的「推薦」分頁原本的標語「揪居家，讓家更有電」已不見（推薦直接顯示 x0 內容），使用者若要可加回。

## 0-S54. 12/13 示意總表 2 全部換進原型（先看這段，換帳號接手）

**一句話：示意總表 2 的 A、B、C1、D1、D9、D10、E1 都已實作，合在整合分支 `stage2-s54-all`（ab5e505），全套測試除已知 9 項 AR 相機測試外全過。還沒併進 `preview-1208`，main 未動。**

### 分支（都在 GitHub，接手直接 fetch）
| 分支 | 內容 | 基底 |
|---|---|---|
| `preview-1208` | 12/12 21:50 已快轉到 S52（含 S50、S51、S52 與文件） | — |
| `stage2-s54-a` | A1～A10：S53 方案頁正式版型（x35d、optA、opt、optC、bb、par、esar）、#228 揪問名字與「直接回答」、A10 門市電腦佇列；新檔 `jiujujia/s54.js` | preview-1208 |
| `stage2-s54-b` | B1～B13：最新四分頁、社群、看板、貼文、依空間逛＋賣場評價、品牌頁、個人頁與成就、頭貼、揪心願、年度好家電、循環經濟；新檔 `s54b.js`、`s54c.js` | s54-a |
| `stage2-s54-e` | E1：開相機 AR 白牆流程（找地面、點牆腳、旁邊牆腳、量天花板、沿牆拖曳、數字連動）；改 `shopar.js`、`acmodel.js`（純數學 `ARW`） | s54-a |
| `stage2-s54-booking` | C1 會員中心、D1 共用日曆缺陷 1～7、D9 預約門市 15 步（新檔 `visit.js`、`visit-staff.js`）、D10 維修與安裝合併 | preview-1208 |
| **`stage2-s54-all`** | 上面四個合在一起（衝突已解：四個 HTML 的 script 版本號取聯集、`s50.js` 兩邊刪的段落一起刪、預約批測試改名 `e2e/tests/s54booking.spec.js`） | preview-1208 |
| `lab-ar-wall-1212` | AR 白牆實測頁 `jiujujia/lab/ar-wall.html`（給使用者 Android 實測，不連原型） | main |

### 測試
- 各批：`npm run check` 都過；A 批 e2e 285 過；預約批 244 過；B 批 269 過（修 1 項後相關 14 項重跑過）；E 批 shopar 5 項過、單元 27 項過。
- 已知、非本次造成：`live-batch1.spec.js:173`（2D／3D 示意格局）原本就失敗；AR 拍照量測 9 項本機缺 chromium 1194 跑不起來，要靠 CI。
- 整合分支全套：12/13 已跑完（commit ab5e505）：`npm run check` 過（單元 27/27）；e2e 桌面＋手機 311 項，300 過、2 略過、9 失敗＝已知 AR 相機測試（ar.spec 4、live-measure.spec 5，本機開不了相機）；live-batch1:173 這次通過；L2、L4～L8 共 12 項全過。合併造成的失敗 0。唯一修正：`ai.js` 方案頁（optA／opt／optC）揪揪圓鈕改放底欄下方左側，不再蓋住「居家改善／清洗／安裝」。截圖在對話工作區，不進 repo。
- 本機跑 e2e：Playwright 1.56 要 chromium 1194，機器只有 google-chrome；用暫存設定檔指定 `/usr/bin/google-chrome` 與埠號，不要提交。整套桌面約 30 分鐘，worker 開 2 個以下避免逾時。`--project` 加過濾字時避開路徑裡會出現的字（如 home）。

### 等使用者決定（接手先問，使用者說會回覆）
1. A5 p3d 感應夜燈 3D 頁（S40 已刪）：建議「不做」。
2. x35d 包含項目的品牌名（Panasonic、舞光）：建議方案頁改「品類＋規格」，商品頁保留官網名（R13）。
3. x35d 底欄改單一「請門市店員報價」後，「免費居家診斷」「看月費方案」兩顆不見：建議只補「免費居家診斷」為底欄上方一行文字連結。
4. 方案頁服務流程（5 步）與常見問題（3 題）是子 agent 自寫：建議預覽時看；併 preview 前先對照領域鐵律與 PRD 校正時數、保固、價格。
5. 店員端常見問題「＋1」：建議＝店員記錄現場被問一次（線上次數系統自動算），旁加小字「現場被問時按一下」。
6. 服務進度頁仍有「原廠 1～2 個工作天內來電」：建議改「師傅」（D10 畫面不出現原廠、修繕工坊；G10）。
7. 揪心願入口與三個分頁（示意 B14，畫布「B 今晚定案」頁最下面；**12/13 10:26 使用者回「照這樣改」，已定案，接手直接實作**）：
   - 入口：只留社群「看板」最上面的揪心願入口卡，一律先開「家庭 › 我家出題」。拿掉首頁「為你推薦」的揪心願分頁（分頁剩「推薦｜集章」，「推薦」直接放全部服務 x0 的內容，不再多點一層）；拿掉揪居家首頁的「揪心願」格與 mw 頁（我家許過的願），「我家許過的願」併到「我家出題」最上面；mw 頁兩顆鈕拿掉。計畫書圖、Demo 影片、導覽「揪心願」章要改成從社群看板進。
   - 家庭、公益、企業三個分頁同一套版型（B11）：一句說明＋規則｜展開、一排狀態篩選附數量、白卡（狀態章、# 標籤、整排按鈕）、底部主按鈕＋揪揪。分頁下的「試點 1 個專案」「擴展期」小字都拿掉。
   - 公益：只放全國電子真實做過的合作（不放虛構與永齡）——① 華山基金會「一點心意，電亮溫暖」社區送暖（2025/10/1～11/15，物資送門市、華山志工送長輩家；全國電子多年關懷超過 1,000 位長輩）② 花蓮光復鄉加碼送暖（華山光復站）③ 全國電子 × 恆隆行（Dyson）× 勵馨基金會「全國傳愛馨，戴舊來換新」，每賣一台 Dyson 新主機捐 200 元給勵馨（使用者 12/13 決定寫出名稱）。狀態皆「已完成」、按鈕「看活動成果」；底部「機構發起公益專案」。
   - 企業：拿掉擴展期與原型虛構兩張，改放全國電子真實企業合作——① 全國電子 × PHILIPS 行動電源 7 折舊換新（2026/8/17～9/30）② 全國電子 × 寶元智造 家具 × 3C 複合通路（2026，只查到標題，不加細節）③ 三麗鷗聯名概念店、引進正官庄。篩選「汰舊換新／新品引進」；按鈕「看合作內容」；底部「企業合作提案」（wcorp）。員工家庭福利查無實例，篩選已拿掉。
   - 規則：真實合作案例直接寫品牌與機構名（使用者 12/13 決定，R13 的「不指名品牌」只用在我們自己的提案）。來源：TVBS、蕃薯藤、時報資訊、三立新聞、聯合新聞網、全國電子公司介紹。
   - 連動：`s54c.js`（預設分頁、我家許過的願、公益與企業卡資料）、`b4.js` 為你推薦分頁、`app.html` mw 入口、`guide.js`「揪心願」章、B11 與原型公益卡（原「冬天洗澡」卡換掉）。
- 使用者若回「照建議」就照上面做。另告知過、不用馬上決定：B3 與 B11 內容重疊（B3 做成看板分類＋揪心願入口卡）；B10 頭貼由 `home/jiu_family.png` 裁出 20 款，正式版需重新輸出；B7「年度好家電」標籤 Demo 要按「模擬公布結果」才出現。

### 接下來的步驟（流程卡同步在 STATUS「進行中｜示意總表 2 全部換進原型」）
1. 照使用者 6 項決定在 `stage2-s54-all` 補改（等級 2，Sonnet）。
2. 另派沒參與的 independent-reviewer（Opus）審查：用語、品牌、G16 箭頭、G21 進度圈、價格一致。
3. 併進 `preview-1208`，給預覽網址：`https://raw.githack.com/KY0126/Innovation-Design/<commit>/jiujujia/app.html`（綁 commit 避免快取）。
4. 使用者試用後說「合併」才開 PR 併 main（C3）；12/16 中午送件，最晚 12/15 要定。
5. E1 要使用者用 Android 實測：實測頁 `https://raw.githack.com/KY0126/Innovation-Design/b09cd1adb289fbea395f7b2d8ded995fba4f7dfb/jiujujia/lab/ar-wall.html`，原型裡是 線上購物 › 冷氣 › AR 放現場 › 開相機 AR。

### 示意與規則
- 畫布「揪居家｜示意總表 2（待一起實作）」https://claude.ai/artifact/SY6JGM92U2SDbCFwNYTfbY 屬於原帳號，另一個帳號打不開；要看的話請使用者在原帳號分享。實作已完成，接手主要看分支程式與本段。
- 新規則：G21 補充「所有有步驟的畫面與示意圖一律用進度圈」；D10 空間不用「#」、畫面不出現「原廠」「修繕工坊」；E1 上方留空預設 10 cm、最少 5 cm（示意值，依機型說明書）。
- 待一起做、還沒畫：總部試點數字報表（D9 未畫）；iPhone 的拍照擺放（E1 另畫）。

## 0-S52. 12/11 六項 UIUX
- 分支 `stage2-s52-uiux`（疊在 S51 上），PR 等使用者說「合併」。細節見 STATUS「12/11 S52」；主要改 `jiujujia/s50.js`（pvCard、t3Stepper、社群看板、V.chat、u0 關卡）、`v5.js`（箭頭）、`app.html`／`consultant.html`／`admin.html`（五門必修）。

## 0-S51. 12/11 門市代填評估
- 分支 `stage2-s51-store-assess` 併進 `preview-1208`；main 未動。代填從家人手機搬到門市店員端（`s50.js` 的 `V.acr` 四步、`V.acrv` 家人端），細節見 STATUS「12/11 S51」。
- 新印樣已更新 #7 與代客建檔相關畫面；等使用者回「定稿」才合併 main。

## 0-S50. 12/11 新莊店回饋修改（先看這段）

- 分支 `stage2-s50-xinzhuang-1211` 已合併進 `preview-1208`（使用者 12/11 同意放 preview 並合併）；**main 未動**。
- 內容：新莊店訪談回饋的第一批（優先）＋第二批（含 1966 申請準備卡、揪居家社群、代客建檔、集章核銷）。細節見 `docs/STATUS.md` 的「12/11 S50」。
- 程式：手機 `jiujujia/s50.js`（用 `JJJHOOKS` 插卡片、8 個新畫面 acr／astamp／apq／ltc／cm／cmp／cmw／xreg）；電腦 `jiujujia/s50d.js`（MutationObserver 依頁名插派工前確認、售後規則、社群佇列）；狀態存 localStorage `jjj_s50`、`jjj_s50d`，不接雲端。
- 新印樣「揪居家 全介面印樣（新莊店回饋修改稿）」：紅框紅字標修改、可「只看有修改」。截圖腳本在對話工作區，不進 repo。
- 等使用者的事：看新印樣回「定稿」或圈出問題 → 才合併 main、更新原「全介面定稿印樣」與交接 repo PR #7。
- 未決：門市回報 $199 與知識庫 299／449 的價格差異；蘆洲店腳本把 10 題校園大使觀察誤標為家人評估。

## 0. 下一個視窗先做這個（12/08 19:00 更新，換帳號交接）

**一句話：方案服務包、P0 案件查詢與案件版本／封存切片已在 `stage2-solution-packs-1208` 完成；完整 `industry.spec.js` 9/9 通過，尚未合併。main 仍是 85bfd21，LINE webhook 第 6 版仍待使用者說「部署」。**

### 0-A 等使用者的事（照順序）
| # | 事項 | 怎麼做 | 狀態 |
|---|---|---|---|
| 1 | 部署 LINE webhook 第 6 版（深層連結） | 問使用者；同意才用 Supabase MCP `deploy_edge_function`（project `mmownoqzrhvgguxpukgl`、`line-webhook`、verify_jwt **false**），檔案取 main 的 `supabase/functions/line-webhook/` 的 index.ts、faq.ts、kb.json 三個一起傳。部署前先確認 GitHub Pages 已載到 85bfd21（app.html 有 `function deepLink`） | 等「部署」 |
| 2 | 手機驗收 LINE | 每個圖文選單按鈕：選陳小姐登入後應停在對應頁（見 0-C）；會員綁定卡「打開綁定頁」到 6 碼綁定頁 | 等使用者 |
| 3 | 新導覽＋示範時間進 main | 目前只在 preview-1208；main 要 `?tour=week` 才看得到。使用者決定何時開放 | 等決定 |
| 4 | Tally 4 份問卷 | aO6rZW、BEXbA4、LDbMvz、X5DB1e 草稿已建，說「發布」才發布 | 等「發布」 |
| 5 | S45 LINE 貼圖示意 | 推播用貼圖、長輩回貼圖算「我很好」；示意還沒畫（W2） | 未開始 |
| 6 | 交接 zip | 說「更新」才重建（W5） | 等「更新」 |

### 0-A1 本次方案服務包第一切片
- 分支：`stage2-solution-packs-1208`，目前修改 `jiujujia/plans.js`、`jiujujia/svcpk.js`、`jiujujia/stage2.js`、`e2e/tests/industry.spec.js`，以及 `docs/STATUS.md`、`docs/HANDOFF.md`；沒有合併 main、preview 或 PR。
- 揪食光｜廚房、揪團聚｜客廳、揪清爽｜洗衣陽台各有自己的診斷、關懷規則與三種服務包。揪全家沿用五個場域方案資料。
- 消費者服務包可切換三個擴展期場域並查看診斷與服務包展示；揪全家仍顯示擴展期遮罩。師傅端維持階段控管，只讓揪夜安進入，其他場域顯示名稱與遮罩。
- `stage2.js` 的進階影像版現在展示情境／風險、設備方向、標準安裝包、加裝包、居家改善包、示意收費，以及本機保存、異常截圖、暫停／刪除與事故規則；仍標示擴展期選配，預設不裝鏡頭。
- 新增驗收在 `e2e/tests/industry.spec.js`。指令：`cd e2e && npx playwright test tests/stage2.spec.js tests/v2.spec.js tests/family.spec.js tests/industry.spec.js --reporter=line`；結果 22 passed，測試產物已清除。
- 已通過：`node --check jiujujia/plans.js`、`node --check jiujujia/svcpk.js`、`git diff --check`。未做正式價格鍵、報價／施工資料閉環、migration、Live API 或 LINE 串接。
- 影像版只補 Demo／規格展示；真實影像設備、資安、保存期限、權限、刪除、事故處理與正式報價／施工閉環仍未完成。
- 下一步只有使用者決定是否說「合併」；未獲明確指示前不要合併任何分支或 PR。

### 0-A2 本次 P0 案件查詢切片
- `jiujujia/store2.js` 的 Demo `GET /api/advisor/cases` 已加入 `q`、`status/stage`、`sort_by`、`sort_order`、`page`、`page_size` 查詢契約，回傳原案件欄位與 `meta`。
- `jiujujia/consultant.html` 案件清單已加入排序、排序方向、每頁筆數、上一頁／下一頁、總件數與空結果；原搜尋與狀態篩選保留。
- 根因修正位於 `jiujujia/store11.js`：示範日補入林媽媽家後，現在會依 URL 查詢條件重新篩選並分頁，避免案件列數超過 `page_size`。
- 三個 Demo 入口的 `store2.js`／`store11.js` cache-busting 已更新；`e2e/tests/industry.spec.js` 以版本化 app 入口驗收案件 API。
- 檢查已通過：三個 `node --check`、`git diff --check`、完整 `industry.spec.js` 8/8。Playwright artifacts 已清除。
- 本輪修改仍未 merge、rebase、push；Live、LINE 與 Demo 資料路徑未合併。

### 0-B 12/08 下午到晚上做了什麼
- #150（13:40）導覽以外全部上 main；#154 main 的示範時間先藏；#155 LINE「還沒有長輩家」修正，webhook 第 5 版已部署。
- **#157（18:52 合併，main 85bfd21）LINE 深層連結**：
  - `jiujujia/app.html`：`?demo=1&to=<頁>`（白名單 b1、ch、svp、wall、b4、pl、shop、lineo、m2），家人帳號登入後 `deepLink()` 直接 `go(k)`，用一次就從網址拿掉；帶 `to=` 時寫入 `jjj_g_off`，導覽不自動跳出。
  - `supabase/functions/line-webhook/index.ts`：`app(to)` 只接白名單，其他一律回 Demo 首頁；會員綁定卡改「按下方按鈕，選陳小姐登入，就會打開綁定頁，把 6 碼傳到這裡就完成。」＋「打開綁定頁」；長輩關懷卡加「看長輩關懷」；預約卡按鈕改「預約門市諮詢」。
  - 測試：`tests/unit/line-demo.test.mjs`（5 項）、`e2e/tests/line-deeplink.spec.js`（9 案）；全套 292 過、2 略過；check 19 過。
- Overture 建物資料：民族店一帶輪廓粗、沒有樓層，服務地圖不改；「門牌資料」想法留到決選後。

### 0-C LINE 按鈕對應頁（第 6 版）
| 按鈕 | to= | 頁面標題 |
|---|---|---|
| 居家診斷、門市型錄、歡迎訊息 | b1 | 居家評估 |
| 長輩關懷 | ch | 長輩關懷 |
| 安裝進度（含示範林媽媽家卡） | svp | 服務進度 |
| 揪心願 | wall | 大家的心願 |
| 預約門市、查詢門市 | b4 | 預約門市 |
| 線上購物 | shop | 線上購物 |
| 會員綁定 | lineo | 揪居家｜五子登科（會員中心那列叫「加入Line好友」） |
| 還沒有長輩家 | m2 | 揪居家 |
| App 下載、找真人、揪問 AI 常見問題 | （無） | Demo 首頁 |

### 0-D 環境提醒（12/08 實測）
- 背景子 agent 改程式會被系統擋（worktree 隔離與一般背景都被拒），改在前景做；chore-runner 背景合併可以。
- 本機全套：`/tmp/pwtour/pw.config.js`（port 8785，根目錄指到工作副本）約 11 分鐘；新視窗要自己重建這份設定（見第 9 節）。
- `gh api` 開 PR、合併（GraphQL 被擋）；Supabase 用 MCP 部署，shell 連不到 supabase.co。

## 0-舊. 12/08 13:40 的版本（保留參考）

**12/08 13:40：PR #150 已合併 main（導覽以外全部上線，新導覽先藏）；#151 LINE 改接 Demo 版已部署，14:45 再修「還沒有長輩家」（第 5 版）；#154 示範時間在 main 先藏（?tour=week 才出現），已合併 main 240d315。等使用者手機驗收 LINE。**

**現況：第 1～6 項都已併進 `preview-1208`（#139～#144；#144 補林媽媽家報價 v1、量測統一 92／2／5；#146 S41 #49 標題、S43 每案服務貢獻、S44 試點 5 指標、供應商端靠右；#148 S42 導覽預設快版 13 步），測試全過、兩份印樣已重拍。只剩第 7 步：等使用者用預覽網址試用、說「合併」，再把 preview-1208 開 PR 併進 main（C3）。** 待確認的差異見 `docs/STATUS.md`「12/08 預覽分支」。

12/08 另外：S45 LINE 貼圖用在推播與長輩回覆，示意待畫；Tally 4 份問卷草稿（aO6rZW 三明治世代、BEXbA4 大學生含 SUS、LDbMvz 大學生不含 SUS、X5DB1e 訪談紀錄）已建、未發布，等使用者說「發布」。更早討論、還沒動手：簡報 8 頁主線（三明治世代陳小姐；AR 量測用「先看示範怎麼量」模擬版本）；SUS＋需求分析＋訪談意願問卷（IG 抽星巴克）題目已給，等使用者說要不要用 Tally 建草稿。

### 0-1 原始決定（12/07 23:36）

使用者說「照這樣改」，**全部改動先併到預覽分支 `preview-1208`，不合併 main**；使用者用預覽網址操作原型、跑新導覽，確認後說「合併」才併進 main。**排程：12/08（二）02:11 自動開工。**

預覽網址（公開 repo，raw.githack 直接讀分支）：`https://raw.githack.com/KY0126/Innovation-Design/preview-1208/jiujujia/app.html`（後台 `admin.html`、門市 `consultant.html` 同路徑）。

| # | 項目 | 內容 | 依據 |
|---|---|---|---|
| 1 | 門市店員登入頁 | `consultant.html` 沒登入時改用總部 `admin.html` 同一個登入頁（員工編號、示範帳號清單），王小明登入後回門市店員端並保留網址參數；登出回同一頁；導覽換身分那步指向新登入頁；10 支用到 `#cLogin` 的 e2e 要改 | 分支 `stage2-login`（f57fbf0，WIP 未完成） |
| 2 | 林媽媽家補齊 | 「示範時間」切換（第 1 天評估／第 7 天施工／第 30 天關懷／半年後報修，放在 Demo 上方列「重設示範資料」旁）；家庭清單兩列林媽媽家（chen 與 zhang 帳號）併成一列，階段跟示範時間走；店員電腦案件詳情補林媽媽家（黃先生家保留）；關懷紀錄補林媽媽家兩筆；揪心願「床邊大按鍵開關」設計者改陳小姐（林媽媽家）。**其他家庭與已做好的畫面全部保留** | 畫布「揪居家｜示意總表 4」S40 第 1～5 組 |
| 3 | 後關心＝售後 | 林媽媽家補除濕機報修（12/08 02:10 使用者改：走「忘記在哪裡買」流程——陳小姐在 App 報修時選「不記得在哪裡買」，拍機身序號貼紙，系統依序號查原廠保固；王小明在門市受理、代送原廠（或約原廠技師到府），家人端看進度，修好後補建進林媽媽家家電檔案。**全國電子是否受理非本店購買商品代送原廠，網路查不到公開說明（燦坤有公開此服務），畫面標「示範流程｜實際以門市規定為準」，計畫書寫成提案**）、客廳冷氣年度清洗（系統主動提醒）、揪夜安夜燈半年健檢；出現在家人「我的服務」、店員「報修與保固」、總部「家電檔案｜主動提醒」 | S40 第 6 組 |
| 4 | #113 商品 3D | 刪除程式畫方塊的獨立 3D 頁；#112「3D 看看」改成開擺擺看 #115；尺寸併到 #112 規格 | 修改稿 #112、#113 |
| 5 | 新導覽 | 改成「林媽媽家的一週」約 15 步：0 開場、1 先評估、2 一起決定、3 門市、4 到府、5 後關心＝售後（報修、保養、關懷）、6 揪心願、7 總部 | 本檔與對話 12/07 23:05 |
| 6 | 收尾 | 測試全過後重拍兩份印樣（正式版、修改稿），更新 STATUS／HANDOFF，回報預覽網址；**不合併 main，等使用者說「合併」** | — |

已定案用語：一律「王小明」（不用小明店員）；第二聯絡人「陳先生」（哥哥，台中）；就近聯絡人「王阿姨」；小安是陳小姐的女兒（大學生）；Demo 講解一律用林媽媽家。課程題庫還有「隔壁張阿姨」「小安頭像當妹妹」要改成王阿姨、陳小姐頭像。

還在修改稿討論、**這次不做**：重複畫面刪除與合併 12 組、2D／3D 圖定稿、印樣 #152／#154／#155 補拍。

相關連結：正式印樣 https://claude.ai/artifact/2C9HXqmEBF7quFQSdbrvJY ；修改稿 https://claude.ai/artifact/RV71eGhPuLs26EQ9VQTGTf ；示意總表 4 https://claude.ai/artifact/TUnbj9389nKAAekHC2Zk6b 。補拍印樣腳本在工作區 `/home/claude/scripts/`（cap_all、cap_fix、cap_adv2、cap_t4、cap_guest、cap_265、cap_game、cap_map）。

## 1. 一句話現況

12/07 晚：S22～S30、#265 我的角色卡（課程闖關、影片考點、總複習、第 5 堂小遊戲，題庫 89 題在 `jiujujia/course-data.js`，題目稿 `docs/course/題目稿.md`）、S28 手機全站左右留白 20px、#151 方案已傳送改「已包含」、店員手機示範新案件改「林媽媽家｜揪夜安 夜間動線」（店員端專用，不寫入家人端資料），使用者 18:33 說「合併」，已全部合併到 main（8c854a9，CI 綠）；「揪居家 全介面定稿印樣」已重拍（手機畫面全換、#265 新增 #265.1～#265.8、#208／#72 真實地圖）。待辦：交接 zip 等使用者說「更新」；S28 之後新增畫面要照 20px 留白；#266／#267 揪夥伴商用版等店員端、總部端定稿再改。

（以下為 12/07 早上的現況）
S21（Demo 綁定 LINE 與推播、揪揪大腦合一、AR 正式版、揪夜安改官網實品）**已合併 main、Supabase 已部署**，只剩使用者 **實機測試（iPhone＋Android）**。12/07 新增專案憲法 C15～C17、W8～W12（交接入口、圖片上傳與維護、模型分級、背景執行、每則標示模型）。

## 2. 等使用者的事（照順序）

| 順序 | 事項 | 細節 | 狀態 |
|---|---|---|---|
| 1 | 合併規則 PR | 分支 `rules-1207`：CLAUDE.md C2、C15～C17、W7、W8～W12；交接移到 `docs/handoff_old/`、新入口 `docs/HANDOFF.md`；agent 加模型（新增 chore-runner＝Haiku） | 等「合併」 |
| 2 | 實機測試 | 見第 7 節清單；Android、iPhone 各一支，約 40 分鐘 | 等使用者 |
| 3 | 收集各帳號定稿圖 | 照 W9：下載到「揪居家_素材收件匣」、檔名加 `A_`／`B_`／`C_`，再加進 Claude 桌面版對話 | 等使用者 |

12/07 已完成：
- Supabase 部署（09:20，從 dashboard）：SQL Editor 建 `jjj.demo_line_bind`；`line-webhook` 換成 S21 版（index.ts、faq.ts、新增 kb.json，JWT 驗證維持關）；新建 `demo-push`（JWT 驗證關）。從 Demo 網址實測 code→status→unbind 都 200。
- 合併：#129、#130 已合併 main；#131 誤合進 `stage2-s21`（base 沒改到 main），另開 **#132**（`s21-to-main`，解 `HANDOFF_1206` 衝突、兩邊補記都保留）CI 綠後合併，main `683d552`。線上 Demo 已載 `demoline.js`、揪揪題庫 79 題。
- GitHub Pages 送 `.usdz` 的 Content-Type 是 `model/vnd.usdz+zip`、`.glb` 是 `model/gltf-binary`：iPhone 快速查看不用改放 Supabase Storage。

## 3. 12/06～12/07 使用者的決定（都已記進 Claude 記憶）

1. **所有功能要在 Demo 版上就能用。** CLAUDE.md C13 已改（PR #128 合併）：Demo 唯一接雲端的是「LINE 綁定與推播」。
2. **揪揪**＝全國電子 AI 顧問，App 內網頁機器人（右下浮動按鈕「揪問 AI」）；與 LINE 官方帳號 **前台分開、大腦共用**；**AI 一律是揪揪**（LINE 裡的 AI 回答也以揪揪署名）；先用規則比對（甲），接 AI 模型由企業之後升級（乙）。
3. **LINE 官方帳號**「揪居家 | 五子登科」@071iyyoa：沿用現在的頭貼（五子登科｜揪感心）與圖文選單（素材在 `line-assets` 分支：avatar.jpg、tab_jjj.jpg）。
4. **Demo 的 LINE 只做綁定與推播**：6 碼綁定碼＋四種推播（門市送報價、夜間關懷、長輩沒回應、施工完成）；只推給綁定的 LINE、每小時 10 則、不能自填收件人、不上傳家資料。
5. **AR 照 Phase 0 建議**：第一批揪夜安 4 件模型自己做（示意）、先問全國電子有沒有原廠檔、門檻斜坡先用門檻燈條；iPhone 快速查看、Android 實境檢視。
6. **揪夜安改全國電子官網實品**（依使用者的《揪居家四大場域_全國電子商品對照.xlsx》12/04 掃描）：

   | 品名（主標） | 官網品名｜商品編號（副標） | 價格 |
   |---|---|---|
   | 感應夜燈 | 米家感應夜燈2 藍牙版｜2119601 | $339 |
   | 門檻提示燈條 | PHILIPS WiZ 全彩延伸燈帶 PW002｜2121308 | $599 |
   | 止滑地墊 | KEYTOSS P5600 專利環保止滑墊｜2117310 | $139 |
   | 起身扶手 | 手易坊抗菌防滑超荷重扶手 52cm｜2162587 | $1,499＝扶手 $699＋師傅安裝 $800（分兩行列） |

   LINE 只用通用名（C8）。月費不變（基本 299、安心 449）。
7. **S19 王主任**＝延伸期「功能擴展中，敬請期待」；**S20**「功能擴展中」模板 `J.xpCard()`；員工家庭福利＝**異業合作企業的福委會**。
8. 使用者每週額度常不夠：**先記住決定、寫交接，再實作**；每完成一段就更新記憶與本檔。
9. **12/07 專案憲法新增**（使用者「照建議」）：C15 交接單一入口 `docs/HANDOFF.md`；C16 只有定稿圖進 GitHub、照命名規則並登記圖片清單；C17＋W11 依難易度選模型（Haiku／Sonnet／Opus 三級，**不用 Fable**；主視窗 Opus）；W12 能背景就背景（同時最多 2 個、完成推播手機）；C2 每則回覆第一行標模型；W9 帳號代號 A、B、C（email 與額度重設時間在交接 repo `00.07_帳號與額度.md`）；壓縮門檻 5MB。

## 4. 12/06～12/07 完成的（main 上已合併）

| PR | 內容 |
|---|---|
| #125 | S13 刪除舊的長輩家 3D 看看頁（s3d） |
| #126 | S19 示範帳號 App 與企業平台同步、企業平台手機版（900 以下「選單」抽屜、表格轉卡片）、王主任功能擴展中；S20 功能擴展中模板、員工福利橫幅卡 |
| #127 | 交接 1206 |
| #128 | CLAUDE.md C13（Demo 可接 LINE 綁定與推播、揪揪前台分開大腦共用、實用版延到決選後） |
| #129 | 交接補記＋CI 逾時修正 |
| #130 | 揪夜安 4 件改官網實品 |
| #131→#132 | 揪揪大腦合一＋Demo LINE 橋＋AR（#131 誤合進 stage2-s21，由 #132 帶進 main） |

## 5. S21 內容（已合併 main；給接手的人看程式在哪）

### 5-1 揪夜安改官網實品（PR #130）
- 價格與官網品名：`jiujujia/shop.js`（`on`、`no`、`item`、`fee` 欄位）、`store3.js`、`stage2.js`、`bb15.js`（PDEF、SIZEMM）、`card9.js`（INFO 尺寸與規格；小卡與 3D 頁加「官網：…」一行）。
- 價格仍分散在 4 個檔，之後若再改價要四處一起改（建議日後收斂成只讀 `shop.js`）。

### 5-2 揪揪大腦合一（PR #131）
- **唯一題庫** `jiujujia/jiujiu-kb.json`（79 題；`ch`：both＝App 與 LINE、app＝只在 App、line＝只在 LINE）。
- 改題庫後執行 `node tools/kb-sync.mjs` → 產生 `jiujujia/jiujiu-kb.js`（App，`window.JJJKB`）與 `supabase/functions/line-webhook/kb.json`（LINE）。`tests/unit/kb.test.mjs` 會檢查三份一致、不用「生活顧問」、LINE 回答不出現「全國電子」。
- `store3.js` 的 FAQ 改讀 `window.JJJKB`；四個頁面（app、admin、consultant、business）在 store3.js 前載入 `jiujiu-kb.js`。
- `line-webhook/index.ts`：「生活顧問」全改「門市店員」；常見問題與「揪問 AI」回覆加 `sender`（揪揪｜AI 顧問，頭像 `jiujujia/home/jiujiu_ai.png` 的 GitHub Pages 網址）。

### 5-3 Demo 綁定 LINE 與推播（PR #131）
- 資料表：`supabase/migrations/20261207090000_jjj_demo_line_bind.sql`（`jjj.demo_line_bind`：code、line_user_id、次數計算欄位；只給 service_role）。
- Edge Function：`supabase/functions/demo-push/index.ts`（act：code／status／push／unbind；push 只收種類 quote／night／noreply／done／test，訊息由伺服器組；每小時 10 則、同種 60 秒去重）。
- `line-webhook`：收到 6 碼（可含空白）就寫入 line_user_id，回「綁定好了」。
- 前端：`jiujujia/demoline.js`（`window.JJJDL`；包住 fetch，Demo 後端回成功後觸發：POST `/api/advisor/quotes/:hid`＝quote、PUT `/api/care/drill/:id` outcome「長輩確認」＝night、「通知家人」＝noreply、POST `/api/tech/orders/:id/complete`＝done）；`member.js` 會員中心「揪居家｜五子登科」頁改綁定卡（`dlCard()`、`J.LOAD.lineo`、每 4 秒查綁定）。
- 已部署（12/07）；若後端連不上，綁定卡會顯示「綁定服務暫時連不上」，Demo 其他功能不受影響。

### 5-4 AR 正式版（PR #131）
- 模型：`tools/ar-models.py`（trimesh＋usd-core）產生 `jiujujia/models/{light,strip,mat,rail}.{glb,usdz}`，單位公尺、Y 朝上、外觀示意。
- `card9.js`：3D 商品頁載 GLB（GLTFLoader）；「在我家看看（AR）」`data-c9="arnative"` → `arWay()`：iPhone Safari＝快速查看（`rel="ar"` 開 USDZ）、Android＝Scene Viewer intent（GLB）、其他或 LINE 內建瀏覽器＝鏡頭版；鏡頭版標籤改「照比例示意」。
- GitHub Pages 送 `.usdz` 為 `model/vnd.usdz+zip`（12/07 已確認）。

### 5-5 測試
- 新增：`e2e/tests/s21line.spec.js`（綁定碼、測試訊息、夜間關懷觸發、AR 選擇與模型檔）、`tests/unit/kb.test.mjs`。
- 修改：card、bb15、s15est、s18meas、b4、shop（新價格與尺寸）、`tests/unit/rules.test.mjs`（R7 改查 jiujiu-kb.json）、lint 設定排除產生檔 `jiujiu-kb.js`。
- 全套：e2e 254 項（252 過、2 略過）；`tests` npm run check 14 項全過；CI（18 分鐘上限）三個 PR 都綠。

## 6. 系統串接現況（12/06 檢查）

| 項目 | 狀態 |
|---|---|
| LINE → 我們（Webhook） | Messaging API Channel 2012800219、Webhook 開啟、Verify 回 Success |
| 我們 → LINE（推播） | 實用版 `line-push`、Demo 版 `demo-push` 都已部署（demo-push 12/07） |
| LINE 登入 Channel 2012816604 | 仍「Developing」，只有管理員／測試人員能登入；改 Published 是公開動作，決選後再說（C9） |
| 實用版 `/live/` | Supabase 登入、權限正常；第三階段延到決選後 |
| 揪揪 | 規則比對、讀示範資料；沒有接 AI 模型 |
| 注意 | LINE 官方帳號後台 Messaging API 頁會直接顯示 Channel secret，不截圖、不貼進對話（C7） |

## 7. 實機測試清單

1. Demo（https://ky0126.github.io/Innovation-Design/jiujujia/app.html）→ 示範帳號「陳小姐」→ 會員中心 →「揪居家｜五子登科」→ 看到 6 碼。
2. LINE 傳 6 碼給 @071iyyoa → 收到「綁定好了」，Demo 頁自動變「已綁定」→ 按「傳一則測試訊息」→ LINE 收到。
3. 四種推播：門市店員端送正式報價（方案好了）、首頁夜間關懷模擬長輩按「我很好」（昨晚還好嗎）、模擬長輩沒回應（請關心一下）、師傅 App 完工（施工完成）→ LINE 各收到一則（同種 60 秒內只一則）。
4. LINE 點選單「揪問 AI」、打「揪夜安月費多少？」→ 回覆者顯示「揪揪｜AI 顧問」，答案與 App 揪揪一致。
5. iPhone Safari：商品小卡 → 3D 看看 → 在我家看看（AR）→ 開 Apple 快速查看。
6. Android Chrome：同上 → 開 Google 實境檢視。
7. 在 LINE 裡打開 Demo 連結 → AR 走鏡頭版（標「照比例示意」）。

## 8. 之後要做（不在這次範圍）

- 詢問全國電子：揪夜安 4 件的原廠 3D 檔（有就換掉示意模型）。
- 計畫書：確認是否用過舊價格 $390、$2,800 等（計畫書在交接 repo `jiujujia-handoff`，這個視窗打不開）。
- 交接 zip：STATUS「待更新進 zip」累積 S13～S21，使用者說「更新」才重建（W5、C10）。
- 合併完的分支可刪：stage2-s13rm、stage2-s19s20、claude-md-c13、handoff-1206、handoff-1206b、stage2-s21、stage2-s21-kb、s21-to-main。
- LINE 登入 Channel 發布、實用版收尾（總部帳號、手機實測）、揪揪接 AI 模型：決選後。
- 決選交件：2026/12/16 12:00。

## 9. 工作環境提醒（給新視窗）

- repo：`KY0126/Innovation-Design`（main＝GitHub Pages 線上版）；工作區 `/home/claude/innovation-design`。
- 本機測試：`cd e2e && npx playwright test -c pw.local.config.js`（全套約 14 分鐘；`pw.local.config.js` 未進 git）；`cd tests && npm run check`。
- 本機伺服器：`setsid nohup python3 -m http.server 8767`（repo 根目錄）。
- 雲端工作區連不到 supabase.co；部署 Supabase、探測實用版或 LINE 後台，用使用者電腦的內建瀏覽器（已登入 Supabase dashboard、LINE Official Account Manager 與 LINE Developers）。Edge Function 可在 dashboard「Code」分頁改檔並 Deploy updates；新函式預設開 JWT 驗證，要到 Settings 關掉再 Save。
- `gh api` 對 Innovation-Design 要先用 add_repo（access＝push）掛上 repo 才有權限。
- 畫布「揪居家｜示意總表 2」：S19_login、S20_xptpl、S21_line_ar（第 1 版）、S21_line_ar_v2（第 2 版，x=1800）、S21_impl（實作截圖）。發布流程：`upload_asset`（檔案放 /home/claude 下）→ `read_file` 取 `project/canvas.json` → 產生 `project/*.dc.html` 與 canvas.json → `publish_files`（patch，base_version＝最新版）。
- Claude 記憶：各帳號記憶不互通；12/07 前的決定記在前一個帳號的專案記憶 `areas/innoconnect-2026.md`，12/07 起本帳號記在 claude.ai Project「Innoconnect 2026+」的 `areas/jiujujia-proposal.md`。換帳號時以本檔與 STATUS 為準。

## 12/09 P0 案件版本／狀態切片（尚未合併）
- 已依使用者確認的示意實作，示意與差異文件是 `docs/design/案件詳情P0_1209/案件版本狀態示意與差異.md`；修改前副本在 `docs/context/舊版/案件詳情P0_1209/`。
- `store.js` 新增 `case_lifecycle` 表與生命週期 API。`archive` 封存案件並保留歷程；`reopen_aftercare` 將案件重新開啟為售後。門市店員限本門市，總部可操作全部。
- `store2.js` 案件列表預設排除封存，`include_archived=1` 可查詢；`store11.js` 示範時間補正層不會重新插入已封存的林媽媽家。
- `consultant.html` 案件詳情新增「案件狀態與操作」卡，顯示報價／圖面版本鎖定提示，提供封存與重新開啟售後。
- 測試：`node --check`（store.js、store2.js、store11.js、industry.spec.js）、`git diff --check`、industry Playwright 9/9。測試產物已清除。
- 未執行 merge、rebase、push；未改動 Live、LINE，也未開始 P1～P3。


## 12/09 01:37 實際完整介面截圖

案件版本／狀態 P0 切片已依使用者要求產出實際 UI 截圖，不再只有文字示意。檔案位於 `docs/design/案件詳情P0_1209/完整介面截圖/`，共 10 張 PNG：案件列表，以及案件詳情的案件摘要、揪揪評估、空間與成果、改善方案、商品與款式、報價、確認與同意、工單與排程、驗收與售後。

截圖以 Demo 門市店員端登入流程擷取，desktop viewport 為 1440×900；案件詳情使用完整頁面長截圖。已移除自動導覽浮層、遮罩與標註框，並讀取檢查代表畫面。截圖索引已補入 `docs/design/案件詳情P0_1209/案件版本狀態示意與差異.md`。

本次沒有改動正式程式、Live、LINE 或資料路徑，也沒有執行 merge、rebase、push。所有修改與截圖仍在 `stage2-solution-packs-1208`，`preview-1208` 仍只是整合目標，等待使用者確認後由使用者親自合併。
