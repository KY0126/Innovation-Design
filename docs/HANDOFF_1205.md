# 揪居家｜換帳號交接（2026/12/05 14:00）

> 使用者 K.Y.（楊承穎）換 Claude 帳號繼續做 InnoConnect+ 2026「揪居家」。新帳號**帶不過去**：Claude 記憶、對話、claude.ai Project「Innoconnect 2026+」的文件、Claude Design 畫布、雲端工作資料夾。**帶得過去**：兩個 GitHub repo 和使用者手上的 zip。
> 這份取代 `docs/HANDOFF_1202.md`（留作紀錄）。新視窗開工順序：`CLAUDE.md` → **本檔** → `docs/STATUS.md` → 交接 repo `00_交接與規則/00.01_交接任務.md` → 要接的題目。

## 0. 新帳號第一次要做的事

| 順序 | 做什麼 | 誰做 |
|---|---|---|
| 1 | 新帳號連 GitHub，授權兩個 repo：`KY0126/Innovation-Design`（原型，公開，main＝GitHub Pages）、`KY0126/jiujujia-handoff`（交接，**私人，不可改公開**） | 使用者 |
| 2 | 新建 claude.ai Project（建議同名「Innoconnect 2026+」），把交接 repo `00_交接與規則/00.04_Claude專案文件/` 的 12 份 md 上傳成專案文件（舊 Project 文件原樣匯出） | 使用者 |
| 3 | 把交接 repo `00_交接與規則/00.05_專案記憶與偏好.md` 的「使用者偏好」貼進新帳號的設定或請 Claude 記住；其餘決定 Claude 開工時自己讀 | 使用者 |
| 4 | 上傳 zip：Releases「揪居家 交接最終版（自動更新）」的 `jiujujia_handoff_final.zip`；需要示意圖原始檔時再加 `jiujujia_workspace_1202.zip` | 使用者 |
| 5 | Supabase（實用版，專案 `mmownoqzrhvgguxpukgl`）、LINE 官方帳號（@071iyyoa）要用到時再連；金鑰只放 Supabase secrets（C7），不要貼進對話 | 使用者 |
| 6 | 新視窗讀完本檔後先回報「停在哪一步」，使用者確認才動手（CLAUDE.md W6） | Claude |

## 1. 一句話與時程

- 提案：**揪居家**，讓不同住的子女透過全國電子門市店員「先評估、再改善、後關心」，顧好爸媽家的居家安全；試點只做**揪夜安**（臥室到浴室的夜間動線）。團隊五子登科（輔大資管），出題企業全國電子，報名序號 20261027MpWW。
- 決選構想計畫書 **2026/12/16 中午 12:00 截止**（Word、A4、15 頁內含附錄、標楷體／TNR 12）。計畫書正式版在交接 repo `10_計畫書/11_決選構想計畫書_v2/`（11/26 後沒有再改）。
- 12/03 決定：決選前以 **Demo 版**（`/app`、`/admin`、`consultant.html`）為主；實用版 `/live/` 凍結不刪。

## 2. 現在做到哪（main 15d56f1，12/05 13:30）

| 日期 | PR | 內容 | 截圖／定稿 |
|---|---|---|---|
| 12/04 | #110 | 我的推薦碼（分階段、折價券）、保固補貼紀錄、施工保固統一 1 年 | `docs/design/推薦碼與保固補貼_1204/` |
| 12/05 | #111 | **定稿完整版 21 張**：S01 推薦碼逐字框與折價券「可使用／票券紀錄」紅印章；S02 保固補貼跟著目前的家、進度圈（完成紅實心、正在做空心紅、還沒做灰）；S03 **我家與長輩家完全分開**＋統一家列（`JJJ.homeBar()`）＋切換面板；S04 說明書、揪居家｜五子登科 LINE、個人資料、電子發票、會員點數；S05 診斷結果頁四分頁（結論／風險／設備／尺寸）、完整方案、之後還可以加、底部「先存起來／送門市店員報價」 | 定稿 HTML `docs/design/定稿_1205/`；實作截圖 `docs/design/定稿實作_1205/`（22 張） |
| 12/05 | #112 | STATUS 紀錄 | — |
| 12/05 | #113 | **9 題決定事項**：折價券 180 天＋到期 LINE 提醒；點數沿用全國電子點數、評估 50／安裝 100 加碼（示範值）；月費依 R7（揪夜安基本 $299、安心 $449）；說明書連官網 PDF＋標頁碼；我家共用預約流程；每個家首頁「居家評估紀錄」卡；完整方案頁加設備保固 5 年 | `docs/design/決定事項實作_1205/`（10 張） |

測試（12/05）：`tests` 的 `npm run check` 全過（ESLint、用語基準 13、unit 12）；Playwright 全套 229 passed、2 skipped、0 failed；CI（checks、test）綠燈。

## 3. 等使用者決定的事（依優先）

| # | 項目 | 說明 |
|---|---|---|
| 1 | 月費要不要改 | 12/05 建議 $199 與領域鐵律 R7（基本 299／安心 449）衝突，已依 R7 實作；要改就改 R7、`member.js` 的 `JJJFEE`、方案頁與 R7 單元測試 |
| 2 | 加碼點數是否真的入帳 | 目前只顯示「已加碼」，沒有寫進點數紀錄 |
| 3 | 主頁五處跟著公版換圖 | STATUS「⏸ 第 4 步」，建議決選後做 |
| 4 | 企業回饋 5 則對應功能 | `docs/design/盤點與企業回饋優化_1202.md` 第 8 節；師傅覆核、實際成本、服務貢獻、停損門檻、服務商品包、責任表 |
| 5 | 盤點 MD 的 P0 | 實用版分流 Demo 模組、Supabase 安全（anon 可執行函式、洩漏密碼檢查）、migration 補檔、總部帳號、手機實測（LINE Login、AR） |
| 6 | 其他示範值 | 合作品牌甲／乙／丁、單次保養 $1,990 起、照片保存 30 天／AI 對話 90 天、同意條文待法務、師傅結算方式（月結或付個人） |
| 7 | STATUS「待使用者確認」舊項 | 禁用詞 15 處、草稿 PR #11～#13、#22、#23、17 個 issue、他窗 10:28 店員登出 stash |
| 8 | 交接 repo 的待確認草稿 | `10_計畫書/16_決選v2修改稿_待確認`、`17_揪團長校園計畫`、`40_企業與參訪/43_參訪後草稿_待確認` |

## 4. 規則（摘要，完整見 CLAUDE.md）

- C2 繁體中文；每輪開頭一行狀態（版本＋待確認），結尾只留一個下一步。
- C3 **使用者沒說「合併」不合併**；C9 公開動作（發訊、建 issue、改帳號設定）先問。
- C4／W2 改正式檔前：文字說明 → 畫布「改之前／改之後」示意 → 使用者回「照這樣改」才動。第二版起紅框只框改動處、紅字寫改了什麼；定稿不加紅框。
- C5 原檔封存到舊版資料夾；C6 改動最小、沿用用語；C7 金鑰不進對話與 GitHub；C8 五子登科 LINE 畫面不出現「全國電子」；C10 新檔放進 zip 前先列清單問；C11 同一份檔只在一個視窗改（12/05 曾有兩個視窗同時改畫布互相覆蓋）。
- W5 `docs/STATUS.md` 是唯一進度檔；zip 只在使用者說「更新」時重建。W7 三步以上先給流程卡。
- 用語：到府的人一律「**師傅**」；門市端「**門市店員**」；AI 叫「AI顧問阿國」／首頁的「揪揪」；品牌不指名（R13，用甲牌、乙牌）；店名「Digital City 高雄三民店」。
- 視覺：不要箭頭 →、一般細線條圖示、標題上方短金線（使用者覺得有 AI 感）；介面文字要像真的 App；標題與 Icon 置中。
- 介面原則（12/04～12/05）：我家與長輩家資訊**不可混在同一畫面**（個人資料頁例外）；開發中功能一律灰底半遮罩＋「功能擴展中，敬請期待」（`xp.js`）；家列只放家的主人一個頭像（紅圈＋名字）。

## 5. 技術重點（新帳號容易踩的）

- 前端是靜態 SPA：`jiujujia/app.html`＋多個模組；全域 `JJJ`（V、S、api、esc、toast、render、go、hdr、LOAD）、`JJJAPP`、`JJJHOOKS`。點擊委派只抓 `<button>`。
- Demo 後端：瀏覽器內 sql.js（`backend.js`），擴充用 `JJJSTORE.add(表名, sql, routes, seed)`（`store2.js`～`store6.js`）；routes `[METHOD, regex, 角色, handler]`。**標記表的 sql 一定要真的建表**（12/05 `shop.js` 用 `SELECT 1` 導致每次 API 都重存整個資料庫、雙分頁互相蓋掉登入）。
- 12/05 新模組：`homebar.js`（家列、切換面板；`J.homeBar()`、`J.homeIs()`、`J.homeName()`、`J.homeInfo(k)`、`J.homePick(k)`；選擇器 `[data-homebar]`、`[data-hb="sw"]`）、`member.js`（會員中心頁、價格 `JJJFEE`）、`diag5.js`（結果頁 b3、b3full、b3more）、`store6.js`（`diag_sends` 未送出／已送出）、`diag-adv.js`（門市店員「家人送來的居家評估」）、`ref.js`／`store5.js`（推薦碼、折價券、保固補貼、`ref_rules`）。
- 改了被引用的 JS 要調高 `app.html` 裡的 `?v=`。實用版判斷 `window.JJJ_LIVE`，新模組一開頭就略過實用版。
- 測試：`cd tests && npm run check`；e2e `cd e2e && PLAYWRIGHT_BROWSERS_PATH=… TZ=Asia/Taipei npx playwright test`（全套約 25 分鐘）。repo 指定 chromium 1194，雲端環境若只裝別版，建 symlink 或 `npx playwright install`。
- GitHub 用 `gh api`（REST）：開 PR `gh api repos/KY0126/Innovation-Design/pulls -f title=… -f head=… -f base=main -F body=@檔案`；合併 `gh api -X PUT …/pulls/N/merge -f merge_method=merge -f sha=…`（只在使用者說「合併」後）。推送用 `git -c push.negotiate=true push`。
- 子代理用量：12/05 背景工程師兩次碰到 5 小時額度上限中斷；額度恢復後用同一個代理接續即可，工作不會遺失（先看 `git status`）。

## 6. 示意圖做法

- 12/04 起示意放 Claude Design 畫布「揪居家｜示意總表」（舊帳號，**新帳號看不到**）：「示意總表（過程）」頁 S01～S09 與「定稿完整版」頁 21 張。定稿畫面 HTML 已存進 repo `docs/design/定稿_1205/`（390 寬手機畫面、inline style，可直接用瀏覽器開；圖片路徑 `/_blob/…` 換成 repo 內的 `jiujujia/pk/`、`home/` 圖即可）。
- 新帳號開新畫布時：一個題目一塊編號板（S10 起），同題目第二版放右邊並紅框；總表超過約 20 塊或換主題就開新畫布。
- 3D 用 Blender（`bpy`）或 three.js；去背用 rembg；原始檔在 `jiujujia_workspace_1202.zip`。

## 7. 下一步建議

1. 使用者回覆第 3 節第 1 題（月費），以及要不要把加碼點數真的入帳。
2. 決選計畫書（12/16）：依交接 repo `00.01_交接任務.md` 與 `10_計畫書/16_決選v2修改稿_待確認`，用 W3 流程給修改稿；原型新功能（兩個家分開、結果頁四分頁、先存起來／送門市）可補進「原型優化與 POC」。
3. 手機實測：LINE Login、AR 量測、AR 放現場、家列切換。
