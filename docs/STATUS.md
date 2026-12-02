# 揪居家｜進度檔（STATUS）

> 唯一的進度檔（CLAUDE.md W5）。每完成一件就更新；新視窗開工先讀這份（W6）。
> 最後更新：2026/12/02 22:55（目前版本 S20 改寫 PR #88／main 87e7392）；2026/12/02 21:55（S20 公版統一定稿；S19 選擇格局公版定稿；換帳號交接：先讀 `docs/HANDOFF_1202.md`；12/01 的 `docs/HANDOFF_1201.md` 留作紀錄）

## 目前版本

| 項目 | 版本／位置 |
|---|---|
| 原型（Demo 版） | 12/02 晚：公版統一 S20（PR #88，main 87e7392）、選擇格局公版 S19（PR #87，main 33d1047）；main 820358e（12/02）：線上購物重做 PR #84、AR 放現場真實版 PR #85；介面總整理第 1～4 批 PR #78、#81、#82、#83；格局公版 PR #75；報修與預約到府 PR #72、#73 |
| 原型（實用版） | `/live/app/`、`/live/admin/` 已上線；搬遷第 1～4 批與 LINE 小幫手已合併（#59～#63）；Supabase jjj 區 47 張表、5 支 Edge Function；收尾待總部帳號與手機實測 |
| 實用版設計稿 | `docs/design/實用版_資料表權限與LINE循環.md`（v2，已確認） |
| 決選構想計畫書 | 決選 v2（11/26 約 07:25，docx＋pdf＋md） |
| 交接 zip | 最終版 v3（原型快照為 main 204e02f） |
| LINE 官方帳號 | 五子登科：歡迎訊息、12 則自動回覆、頭貼、分頁圖文選單（richmenuswitch）已上線 |
| 示意總表畫布 | 「揪居家｜示意總表」 https://claude.ai/artifact/9AMwfpvtMjKaUytfGsLjSj （S00 目錄與規則；下一個題目從 S01 開始） |

## 12/03 凌晨實作（stage2-tpl-g，使用者授權「依序進行、推完自動 merge」）
- ✅ 第 1 步：公版大卡改「2D｜3D」，3D 可轉、可縮放，中間軸左右拖開燈關燈（長輩家、子女家、透天三層）；各公版 3D 資料 `jiujujia/tplcad.js`（`tools/tpl/export_cad.py` 由 defs.py 產生）；透天三層未開放但可點開先看（1F／2F／3F 切換，只有 2F 有夜燈軸）；G 圖檔換新（舊 Gemini 寫實圖封存 `docs/design/img/舊版/G公版_Gemini寫實_1202/`）。
- ✅ 第 2 步：擺擺看跟著「認識你的家」選的公版走：`cad.js` 新增 `useTpl()`，就地換格局，2D 擺放、3D 看效果、夜燈涵蓋率一起換；離開擺擺看自動換回長輩家（其他頁面不受影響）；換公版時清空已擺商品。
- ✅ 寫實化候選：Gemini 1 張格局完全不同，不採用；Manus 3 張格局保留，採用候選 2 為 `G_2F.jpg`（候選 1 後房改磁磚不採用、候選 3 備選），全部封存在 `docs/design/S21_透天三層/寫實化候選_1203/`。1F、3F、疊層總覽仍是 Blender 版，要同一份 prompt 再跑才能一致。
- ✅ 第 3 步：揪心願送出時存公版（PR #91），作品頁用同一款顯示；舊作品維持長輩家。
- ⏸ 第 4 步：主頁居家地圖、安裝前後、方案圖、施工圖、線上購物揪夜安 5 處跟著公版換圖。依建議順序排在決選後：要做子女家寫實 3D 的座標對位（燈號範圍、設備標記），會動到 Demo 主線，需你確認再開工。
- 測試：desktop 158 項、其他層 42 項全過（1 項原本就 skip）。PR #90（第 1、2 步）、#91（第 3 步）已合併到 main。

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

- 原型快照換成公版統一 S20（stage2-tpl-unify）合併後的 main：新增 `jiujujia/home/tpl/A_plan.jpg`、`A_bed.jpg`、`e2e/tests/tpl-unify.spec.js`；改 `app.html`、`planmap.js`、`stage2.js`、`consultant.html`、`b4.js`、`shop.js`、`shopar.js`、`tpl.js`；定稿示意 `docs/design/img/示意_S20_公版統一_定稿.png`；未開放公版的 Gemini 提示詞 `docs/design/揪居家_未開放公版_Gemini提示詞與檢查標準.md`。舊的 `home/plan.jpg` 保留不刪（實用版與舊資料可能仍引用）。
- 原型快照換成選擇格局公版 S19 定稿（stage2-s19-tpl）合併後的 main：改 `jiujujia/tpl.js`、`e2e/tests/tpl.spec.js`、`e2e/tests/home.spec.js`；定稿示意 `docs/design/img/示意_S19_選擇格局公版_定稿.png`。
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
| 透天三層 G 格局資料與 3D（stage2-tpl-g） | 1 分支 ✅／2 `tools/tpl/defs.py` 加 G1～G3（依 Gemini 定稿 2D 量測）✅／3 2D 疊圖核對 ✅／4 Blender 試算 2F 白天、夜間與 1F、3F ✅／5 互動示意 S21 https://claude.ai/artifact/AcHYjsHBuSUuj5uy1nUCEu ✅／5b 第 2 版：在地細節（鐵捲門、鐵花窗、磨石子樓梯與扶手、神明燈、浴室門檻）＋三層疊層＋介面藍圖 S21-1～3（`docs/design/S21_透天三層/`）✅／6 等「照這樣改」／7 接進擺擺看（cad.js 多公版、縮放範圍依大小自動）＋測試＋PR | 等確認 | 12/03 00:00 |
| 換帳號交接（handoff-1202） | 1 `docs/HANDOFF_1202.md`、STATUS 整理 ✅／2 盤點 MD、線上購物提案、MD 定稿清單、商品上架修改稿進 repo ✅／3 工作區 zip ✅／4 PR 等「合併」 | 等確認 | 12/02 12:40 |
| AR 放現場真實版 | PR #85 已合併；手機實測（Android WebXR、iPhone 照片＋尺） | 等使用者實測 | 12/02 |
| 盤點與企業回饋優化 | `docs/design/盤點與企業回饋優化_1202.md` 第 3 版；等使用者回答第 8 節 10 題，再做 P0 | 等確認 | 12/02 |
| App 使用流程統整 | 1 全站規則 ✅（PR #69）／2 盤點畫面 ✅／3 流程表 ⬜／4 登入註冊與側邊欄 ✅（PR #70），其餘頁面 ⬜ | 等確認 | 11/30 |
| 實用版收尾 | LINE Login 手機實測 ⏸、總部帳號待建立、手機實測 | 等使用者 | 11/26 起 |

已完成並合併（從進行中移出）：公版統一 S20（12/02：安裝前後對比、方案圖面、全家場域、門市店員標記圖改用長輩家公版；認識你的家只開放兩款；揪夜安組合與 AR 怎麼量改用長輩家公版；畫面編號依成交占比重排 A 子女家…F 長輩家…G，內部檔名不變）、選擇格局公版 S19 定稿（12/02：只開放 A 長輩家、C 子女家，其餘灰底；幫我挑 3 題→推薦、自己篩選分房子／長輩動線兩大類；依三民區 2026 成交占比排序；分區標題帶款數、圓圈數字篩選鈕、已選條件一行）、格局公版 #75、報修與預約到府 #72／#73、揪居家主頁 #72、實用版拆分與搬遷第 1～4 批 #49、#59～#63、線上購物 #84。

## 12/03 凌晨討論結論（stage2-tpl-g，待接續）
- 編號：維持現在 A～G 不動；7 款全部實作完成後，依「高雄現有住宅類型占比」一次重排（營建署 2015 住宅狀況抽樣調查：高雄透天約 56.5%、住宅大樓約 24.9%，其餘公寓與華廈）。
- 實作優先序（和編號分開）：1 F 長輩家、A 子女家補功能（擺擺看接各自模型、公版大卡改「2D｜3D＋左右軸」）／2 D 透天三層／3 E 透天一樓／4 B 電梯兩房／5 C 小宅／6 G 老公寓長型。
- S21-1 縮圖改 2D（三層並排）；公版大卡取消「夜間」分頁，改 3D 可轉＋中間軸左右拖開燈關燈（同擺擺看）；介面藍圖第 3 版在 `docs/design/S21_透天三層/`（待更新成 2D｜3D＋左右軸）。
- 發現：擺擺看、揪心願 3D 只讀長輩家模型（cad.js），選子女家仍顯示長輩家；主頁地圖等 5 處固定用 A_plan.jpg。
- 寫實化：不用 Gemini 自由編輯（易偷改格局）；主力改 Blender 照片級（Poly Haven CC0 材質、HDRI、家具），不夠再加 ControlNet 鎖結構（FLUX/SDXL depth＋canny）。先做透天三層 2F 白天一張和長輩家寫實版並排比較。
- 網域：使用者已在雲端環境 Default 加 polyhaven.com、api.polyhaven.com、dl.polyhaven.org；本 session 仍連不到（設定可能新 session 才生效）。
- 要做成專案 skill `.claude/skills/template-pipeline/`（規格、2D 由資料畫、Blender、寫實化、疊圖核對、互動 3D、AR、介面示意、實作、收尾），格局資料改每款一個 JSON；先用透天三層走完一遍再整理。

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
