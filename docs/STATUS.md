# 揪居家｜進度檔（STATUS）

> 唯一的進度檔（CLAUDE.md W5）。每完成一件就更新；新視窗開工先讀這份（W6）。
> 最後更新：2026/12/02 10:20

## 目前版本

| 項目 | 版本／位置 |
|---|---|
| 原型（Demo 版） | main（GitHub Pages `/app/`、`/admin/`），含 PR #43、#47（`/app/` 轉址修 LINE 404）；介面總整理第 1～4 批已合併（PR #78、#81、#82，main a0a7abc，12/01） |
| 原型（實用版） | 骨架已上線 `/live/app/`、`/live/admin/`（PR #48）；LINE 登入、長輩家、評估燈號、分享、後台報價、我很好、揪心願公開頁在分支 `stage2-live-db`（PR 待合併）；資料庫 jjj 區與 Edge Function `line-login`、`line-push` 已上線 |
| 實用版設計稿 | `docs/design/實用版_資料表權限與LINE循環.md`（v2，已確認） |
| 決選構想計畫書 | 決選 v2（11/26 約 07:25，docx＋pdf＋md） |
| 交接 zip | 最終版 v3（原型快照為 main 204e02f） |
| LINE 官方帳號 | 五子登科：歡迎訊息、12 則自動回覆、頭貼、分頁圖文選單（richmenuswitch）已上線 |
| 示意總表畫布 | 「揪居家｜示意總表」 https://claude.ai/artifact/9AMwfpvtMjKaUytfGsLjSj （S00 目錄與規則；下一個題目從 S01 開始） |

## 待使用者確認

| 項目 | 你要做的事 |
|---|---|
| 第 6 步 ⑥ 手機實測 | ①～⑤ 已完成（11/26 21:00）：LINE Login「五子登科｜揪居家」Channel ID 2012816604、綁定 @071iyyoa、Callback 已設；Supabase 4 個 secrets 已存；Exposed schemas 已加 `jjj`；門市店員測試帳號 `e100001@staff.jiujujia.example`（高雄民族店，密碼 K.Y. 自設）。PR #55 合併後用手機測 |
| 用語規範列出的 15 處禁用詞（基準線 9 組） | 決定要不要修 |
| LINE 分頁選單與 12 個拼圖按鈕 | 用手機實測 |
| 11/1 草稿 PR #11、#12、#13、#22（jiujujia-app）、#23（jiujujia-agent） | 先不合併；要用到時再整理（11/26 決定） |
| 17 個 issue、標籤、里程碑（`docs/prd/issues.md`） | 同意後才建立（目前都還沒建） |
| 另一視窗 10:28 未提交的改動：門市店員電腦版頂部加「登出」＋ `e2e/tests/advisor-logout.spec.js` | 已備份到 git stash「他窗1028_店員電腦版登出」與 /tmp/他窗_1028；依 11/30 全站規則，電腦版登出要放側邊欄底部，決定沿用或改寫 |

## 待更新進 zip（說「更新」時照這張清單做）

- 原型快照換成 AR 放現場真實版（stage2-shop-ar）合併後的 main：新增 `jiujujia/shopar.js`、`acmodel.js`、`home/shop/room_plate.jpg`、`e2e/tests/shopar.spec.js`；定稿示意 `docs/design/img/示意_S18_AR放現場真實版_定稿.png`。
- 原型快照換成線上購物重做（stage2-shop，PR #84 已合併）的 main：新增 `jiujujia/shop.js`、`home/shop/ar_room.jpg`、`e2e/tests/shop.spec.js`；定稿示意 `docs/design/img/示意_線上購物重做_定稿.png`。
- `15_揪揪IP與周邊/揪揪一家人_周邊商品_定稿.png` 換成補揪阿嬤的 6 款版（repo `docs/design/img/`，舊 5 款版封存在 `docs/design/img/舊版/`）；角色規範補揪阿嬤（11/30）。
- 原型快照換成修繕工坊接入 PR #66（stage2-repair-workshop）合併後的 main：新增 `jiujujia/repair.js`、`jiujujia/repair/`（完工報告前後示意圖）、`e2e/tests/repair.spec.js`；11/30 依示意圖重排畫面並統一上下導覽（一般頁上方列＋主選單；長輩打卡碼、LINE 示意為全螢幕任務頁；技師單一工單只留上方列）；AI 改名「全國電子 AI 顧問揪揪」（原阿國），浮動按鈕與對話頭像改用揪揪光滑版 `jiujujia/home/jiujiu_ai.png`。

- 原型快照換成介面總整理第 4 批合併後的 main：新增 `jiujujia/b4.js`、`home/brick/`（三層積木、聯名商品）、`home/shop/`（扶手、地墊）、`home/tpl/G_*`；`docs/context/用語規範.md` 加 G20～G23（舊版封存 `docs/context/舊版/`）。
- 原型快照換成介面總整理第 1～3 批合併後的 main（83462bb）：新增 `svc4.js`、`appl.js`、`elder.js`、`home/appl/`。
- 原型快照換成 PR #43 之後的 main（圖 6 ② 3D 邊界修正）。
- 新增專案規範：`CLAUDE.md`、`docs/context/` 七份、`docs/STATUS.md`。
- 新增測試基礎：`tests/`、e2e 新 projects、CI `checks`。
- 新增 `.claude/agents/`、`.claude/skills/`、`docs/prd/`、`.github/` 範本（PR #46 已合併，main 5d47e88）。
- 原型快照換成 PR #47、#48 之後的 main（`/app/` 轉址、實用版骨架 `/live/`）。
- 新增 `docs/design/`、`supabase/`（jjj 區，PR 合併後）。

## 進行中

| 任務 | 步驟 | 狀態 | 時間 |
|---|---|---|---|
| AR 放現場真實版（stage2-shop-ar） | 1 定稿示意 `docs/design/img/示意_S18_AR放現場真實版_定稿.png` ✅／2 `shopar.js`＋`acmodel.js`：3D 看看、Android WebXR、照片＋尺、手動輸入＋怎麼量 3 步、結果擺進照片或公版場景 ✅／3 測試 ✅／4 PR 等「合併」／5 手機實測（Android、iPhone） | 等確認 | 12/02 10:20 |
| 格局公版 6 種（stage2-layout-templates） | 1 研究與 2D 正式圖（A 照 cad.js，B～F 程式繪製）✅／2 Blender 3D 白天與夜間版 ✅／3 原型「選擇格局公版」頁（篩選住宅類型、房間數，2D／3D／夜間切換，選好接輸入尺寸）✅／4 測試 ✅／5 PR 等「合併」 | 等確認 | 12/01 04:15 |
| 報修與預約到府（stage2-repair-booking，疊在 PR #72 上） | 1 示意第 23 版定稿（MD 清單 M1–M27）✅／2 booking.js 18 個畫面、地圖點房間、燈號依完工驗收重算、步驟條數字、同意清單 ✅／3 測試：e2e desktop＋mobile 158、各層 12、check 全過 ✅／4 PR 等「合併」（先合併 #72） | 等確認 | 11/30 22:05 |
| 揪居家主頁定稿（stage2-m2-home） | 1 主頁新版面（目前的家、橫式三步、四格）✅／2 居家地圖接施工圖 2D／3D＋尺寸輸入 ✅／3 會員中心我的服務一行 ✅／4 測試 ✅／5 PR 等「合併」 | 等確認 | 11/30 19:40 |
| App 使用流程統整 | 1 全站規則 ✅（PR #69 已合併）／2 盤點原型畫面 ✅（11/30 截圖）／3 流程表 ⬜／4 改原型：登入註冊與側邊欄 ✅（PR #70），其餘頁面 ⬜ | 等確認 | 11/30 13:10 |
| 實用版拆分 | 1～5 ✅／6 LINE Login 設定 ①～⑤ ✅、⑥ 手機實測 ⏸／7 程式與測試 ✅，PR 等「合併」 | 等確認 | 11/26 13:20 |
| 實用版搬遷第 1 批（家庭端） | Demo 畫面接 Supabase（`live-api.js`）、資料表與函式（migration 20261127090000、091000，已套用）、2D／3D 標示意格局、AR 用 `live-measure.js`；e2e 146 passed | 等「合併」與手機實測 | 11/26 22:15 |

## 實用版全功能搬遷（11/26 確認設計 v2）

| 批次 | 內容 | 目標 | 狀態 |
|---|---|---|---|
| 第 1 批 | 家庭端：Demo 畫面接 Supabase；2D／3D 範本標「示意格局」 | 12/2 | ✅ 11/27（#59） |
| 第 2 批 | 門市店員：個案、報價、格局編輯器（真實格局） | 12/6 | ✅ 11/27（#60；格局編輯器用範本＋改房間尺寸） |
| 第 3 批 | 技師：工單、施工、驗收 | 12/9 | ✅ 11/27（#62） |
| 第 4 批 | 總部後台 | 12/12 | ✅ 11/27（#63；總部帳號待建立） |
| 收尾 | 手機實測、修問題 | 12/14 | ⬜ 待總部帳號與手機實測 |
| LINE 小幫手 | 圖文選單 12 格、72 題常見問題、綁定家庭查真實資料、轉門市店員 | — | ✅ 11/27（#61） |

設計：`docs/design/實用版_Live版全功能搬遷設計.md`。Demo 不改寫；Live 真實量測用 `live-measure.js`（#57 已合併）。

## 之後要做

| 時間 | 項目 |
|---|---|
| 12/11 起（已排提醒） | 實用版第三階段：主線接真實資料（US-01～US-12）；LINE 第二批（S2、P2、P5～P7） |
| 12/14 | 實用版 MVP 里程碑 |
| 12/16 | 決選交件 |

## IP：揪揪一家人（2026/11/26）

| 項目 | 狀態 |
|---|---|
| 角色定裝（頭頂小揪揪＋愛心髮圈） | ✅ 確認；示意總表 S06 |
| 周邊（帽兜抱枕毯＋9 款） | ✅ 確認；示意總表 S05 第三版 |
| 角色規範與周邊企劃 | ✅ `docs/design/揪揪一家人_角色規範與周邊企劃.md` |
| LINE 貼圖改新造型、輸出 PNG | ⬜ 說「輸出」時做 |
| 正式商標與角色檢索 | ⬜ 正式使用前要做 |

## 2026/11/30 角色改名（PR stage2-rename-roles）
- 「生活顧問」「門市人員」「門市顧問」一律改「門市店員」（簡稱店員）；「全國電子技師」「合作技師」改「協力技師」，團隊仍叫協力工班（全國電子沒有自有技師）。用語規範 G2、G10 已改，舊稱列入「不用」。
- 實用版資料庫仍存舊值（需求類別「聯絡生活顧問」、狀態「待生活顧問確認」、工班「全國電子技師」等），live-api.js 進出時轉換；Supabase migration 與 LINE webhook 文字待決定後再改。
- 圖片內的字（PNG）沒有跟著改。
