# 揪居家｜交接（2026/12/06 23:10）

> 使用者每週額度快用完，先交接再實作。新視窗開工順序：`CLAUDE.md` → **本檔** → `docs/STATUS.md` → `docs/HANDOFF_1205.md`（帳號與 repo 設定）→ 要接的任務所需檔案。
> 讀完先回報「停在哪一步」，使用者確認才動手（CLAUDE.md W6）。

## 1. 現況（main，2026/12/06 22:45）

| PR | 內容 | 狀態 |
|---|---|---|
| #122、#123、#124 | S15-2 預估清單、擺擺看 A～D、S17 進度圈、S18 量測尺寸（平面／3D 切換） | 已合併 |
| #125 | S13 刪除舊的長輩家 3D 看看頁（s3d） | 已合併 |
| #126 | S19 示範帳號 App 與企業平台同步、企業平台手機版（900 以下「選單」抽屜、表格轉卡片）、王主任功能擴展中（頭像 `home/av/biz.png`）；S20「功能擴展中，敬請期待」模板 `J.xpCard()`／`J.xpRow()`（xp.js），員工家庭福利改橫幅卡 `pk/p_welfare.jpg` | 已合併（main 1ad80f7） |

- 測試：e2e 252 項（243 過、2 略過；其餘為預期改動已改測試或單獨重跑通過）；`tests` npm run check 全過；CI 綠燈。
- 畫布「揪居家｜示意總表 2」slug `477d524b-c7ad-4891-b368-0476bcee7ef6`，最新版本 `1796557386-4d94`；S19_login（y=21700）、S20_xptpl（y=25400，第 2 版在第三區）。

## 2. 12/06 檢查結果：系統串接

| 項目 | 結果 |
|---|---|
| Demo 版（`/app`、`/admin`、`consultant.html`） | 前端、模擬後端、瀏覽器內 SQL 資料庫都在瀏覽器裡，所有角色可完整操作；LINE、揪揪讀不到它的資料（每人一份） |
| 實用版（`/live/`） | Supabase 登入（Email、匿名）正常；未登入讀表被擋（401，權限有效）；`line-login`、`line-push`、`staff-admin`、`line-richmenu-setup` 已部署 |
| LINE 收（LINE → 我們） | LINE Developers 的 Messaging API Channel（ID 2012800219）Webhook 網址＝`…/functions/v1/line-webhook`、Use webhook 開啟；按 Verify 回 **Success**（簽章金鑰一致） |
| LINE 送（我們 → LINE） | `line-push` 已部署；只有實用版門市送正式報價、關懷事件會呼叫；**未做真機實測** |
| LINE 登入 Channel（2012816604） | 仍是 **Developing**：只有管理員／測試人員能登入；改 Published 屬公開動作，要使用者同意（C9），決選後再說 |
| 揪揪（`ai.js`） | 規則比對＋查資料，沒有接 AI 模型；LINE 小幫手（`line-webhook/faq.ts`）是另一套規則，回覆仍寫「生活顧問」（要改「門市店員」） |
| Supabase MCP | 這個帳號沒有讀該專案的權限（list_tables 被拒），看不到 bot_logs 等資料 |
| 3D | 擺擺看（效果圖＋AI 示意圖）、量測平面／3D 切換、3D 鳥瞰（three.js＋家具 GLB）、3D 商品頁、冷氣 3D 看看：都可用 |
| AR | AR 量測（Android WebXR／iPhone 拍照＋尺）、在我家看看（鏡頭疊圖，不偵測牆面）、冷氣 AR 放現場：功能做好，**都沒實機測過**；正式版（快速查看／實境檢視）未做 |

注意：LINE 官方帳號後台 Messaging API 頁會直接顯示 Channel secret，不要截圖或貼進對話（C7）。

## 3. 使用者 12/06 決定（「照建議」）

1. **所有功能要在 Demo 版上就能用。**
2. **揪揪**＝全國電子 AI 顧問，是 App 內的網頁機器人；與 LINE 官方帳號 **前台分開、大腦共用**：同一套回答規則，LINE 負責推播通知、圖文選單、轉門市店員，LINE 上提問用同一份規則回答但不扮成揪揪。
3. 揪揪先用 **規則比對（甲）**；接 AI 模型（乙）由企業之後自己升級（LINE 預計 2027 Q1 推官方帳號 AI 代理平台）。
4. **Demo 版的 LINE 只做綁定與推播**：綁定碼（6 碼）＋四種推播：門市送報價、夜間關懷、長輩沒回應、施工完成；防濫發（只推給有綁定的 LINE、每小時限次數、不能自填收件人）。不上傳 Demo 家資料。
5. **AR 照 `docs/design/3D_AR_Phase0.md` 建議**：第一批揪夜安 4 件（感應夜燈、門檻燈條、止滑地墊、起身扶手）；模型自己做（可用程式依官網尺寸產生 GLB＋USDZ，標「示意」）；先問全國電子有沒有原廠檔；門檻斜坡先用門檻燈條。
6. **同意實機測試**：Android、iPhone 各一支，一次測完 LINE＋揪揪＋AR（約 40 分鐘）。

## 4. 任務流程卡（照順序；W7）

| 步驟 | 內容 | 使用者要做的事 | 狀態 |
|---|---|---|---|
| 1 | 確認做法（第 3 節） | — | ✅ 12/06 23:08「照建議」 |
| 2 | CLAUDE.md **C13 修改稿**：Demo 版可接真的 LINE 推播（限綁定碼、限次數）；給「修改稿」格式（位置／原文／改成／原因） | 回「照這樣改」（CLAUDE.md 要使用者同意才改） | ⬜ 下一步 |
| 2 | （補記）CLAUDE.md C13 已改並合併（PR #128） | — | ✅ 12/06 |
| 3 | C14 盤點＋畫布示意 **S21（第 1 版 y=27700；第 2 版在右邊 x=1800）**：會員中心 LINE 頁加 6 碼綁定碼、四種推播（頭像用官方帳號現在的頭貼「五子登科｜揪感心」，素材在 `line-assets` 分支 avatar.jpg）、LINE 下方是現在的圖文選單（`line-assets` 的 tab_jjj.jpg）、**LINE 裡的 AI 回答由揪揪署名**（Messaging API 單則訊息 `sender` 換名稱「揪揪｜AI 顧問」與頭像）、App 浮動按鈕「揪問 AI」不改、AR 依手機打開原生檢視器 | — | ✅ 12/06 23:58「照這樣改」 |
| 4 | **揪揪大腦合一**：把 `ai.js` 的回答規則與 `line-webhook/faq.ts` 的 72 題整理成一份共用資料（例如 `jiujujia/jiujiu-kb.json`，Edge Function 部署時一起帶）；小幫手用語「生活顧問」改「門市店員」（用語規範） | — | ⬜ |
| 5 | **Demo 版 LINE 橋**：Edge Function `demo-push`（綁定碼換 LINE userId、四種推播、限次數）；Supabase 新表 `demo_line_bind`（綁定碼、line_user_id、建立時間、推播次數）；LINE 加好友後傳綁定碼 → webhook 記錄綁定；Demo 四個動作呼叫 `demo-push` | — | ⬜ |
| 6 | **AR**：4 件模型（GLB＋USDZ）放 `jiujujia/models/`；3D 商品頁（card9.js `p3d`）方塊換 GLB；「在我家看看」（`par`）判斷順序：iPhone `rel="ar"` 快速查看 → Android Scene Viewer intent → 鏡頭版；確認 GitHub Pages 送 USDZ 的 Content-Type（不對就改放 Supabase Storage） | — | ▶ 已核准，未開工 |
| 7 | 依 `docs/context/測試規範.md` 跑測試、開 PR（分支 `stage2-…`） | 說「合併」 | ⬜ |
| 8 | 實機測試清單：Demo 綁定 LINE、四種推播、LINE 圖文選單與小幫手回答、App 問揪揪、AR 量測、AR 放商品 | 拿兩支手機操作 | ⬜ |
| 9 | 修實測問題、更新 STATUS | — | ⬜ |

不在這次範圍：LINE 登入 Channel 發布、實用版收尾（總部帳號、手機實測）、揪揪接 AI 模型。
預估：Claude 約 3 天（大腦合一半天、LINE 橋 1 天、AR 約 1.5 天）＋使用者兩次看示意、一次實機測試；決選交件 2026/12/16 12:00 前。

## 5. 其他未完成

- 交接 zip：STATUS「待更新進 zip」累積 S13～S20 的檔案；使用者說「更新」才重建（W5、C10）。
- 合併完的分支（stage2-s13rm、stage2-s19s20 等）可刪，未刪。
- 之前待決定：月費、企業回饋等（見 `docs/HANDOFF_1205.md` 第 3 節、STATUS）。

## 6. 工作環境提醒（給新視窗）

- 雲端工作區的 shell 連不到 supabase.co（代理拒絕）；要檢查實用版，用使用者電腦的內建瀏覽器在 `https://ky0126.github.io/Innovation-Design/live/app/` 頁面裡用 fetch 唯讀探測。
- LINE 後台：使用者的內建瀏覽器已登入 LINE Official Account Manager 與 LINE Developers。
- 畫布發布流程：`upload_asset`（檔案放 /home/claude 底下）→ `read_file` 取 `project/canvas.json` → 產生 `project/*.dc.html` 與 canvas.json → `publish_files`（patch，base_version＝最新版）。
- e2e：`cd e2e && npx playwright test -c pw.local.config.js`（全套約 14 分鐘）；`cd tests && npm run check`。

## 7. 12/06 23:56～23:58 追加決定

- **揪夜安 4 件商品選甲：改用全國電子官網實品**（依使用者提供的 `揪居家四大場域_全國電子商品對照.xlsx`，12/04 掃描）：
  - 感應夜燈：米家感應夜燈2 藍牙版（2119601）$339
  - 門檻提示燈條：PHILIPS WiZ 全彩延伸燈帶 PW002（2121308）$599（官網沒賣門檻燈條，燈帶替代）
  - 止滑地墊：KEYTOSS P5600 專利環保止滑墊（2117310）$139
  - 起身扶手：手易坊抗菌防滑超荷重扶手 52cm（2162587）$699＋安裝費
- **還等使用者決定**：扶手安裝費（建議 $800／支，見對話研究）、品名顯示方式（建議通用名主標＋官網品名與編號副標）、計畫書是否用過 $390、$2,800 等舊價格（請使用者搜尋或傳檔）。
- 影響範圍：價格寫在 `shop.js`、`store3.js`、`stage2.js`、`bb15.js` 四處（建議改成只讀 `shop.js` 一份）；服務包、預估合計、門市報價預設金額連動；3D／擺擺看／AR 尺寸改照官網（扶手 80 改 52 公分）；約 10 支 e2e 測試有寫死價格。
- 流程卡新增步驟 **6b 揪夜安換官網實品**（等上面兩個數字），可和 S21 同一個 PR。

## 8. 12/07 實作進度（這個視窗）

| 項目 | 分支／PR | 狀態 |
|---|---|---|
| 6b 揪夜安改官網實品 | stage2-s21／PR #130 | ✅ 全套測試過，等「合併」 |
| 4 揪揪大腦合一（jiujiu-kb.json 唯一題庫、tools/kb-sync.mjs、生活顧問改門市店員、LINE 回答揪揪署名） | stage2-s21-kb（疊在 #130 上） | ✅ |
| 5 Demo LINE 橋（migration、demo-push、line-webhook 6 碼綁定、demoline.js、會員中心綁定卡） | stage2-s21-kb | ✅ 等部署 |
| 6 AR（4 件 GLB＋USDZ、3D 商品頁真模型、依手機開原生 AR） | stage2-s21-kb | ✅ 等實機測 |
| 部署 | `docs/deploy_S21.md` | 等使用者 |
| 實機測試 | — | 等使用者 |
