# 揪居家｜換帳號交接（2026/12/02 12:40）

> 使用者 K.Y. 換 Claude 帳號繼續做這個專案。新帳號的記憶、對話、Claude Design 畫布、雲端工作資料夾都不會帶過去，**能帶過去的只有 GitHub repo 和使用者手上的 zip**。
> 新視窗開工順序：`CLAUDE.md` → 本檔 → `docs/STATUS.md` → `docs/design/MD定稿確認清單.md` → 要接的題目的 MD。
> 12/01 的交接 PR #74 已合進本 PR（`docs/HANDOFF_1201.md` 留作紀錄、`docs/design/MD定稿確認清單.md`）；本 PR 合併後 #74 會一起顯示已合併。

## 0. 新帳號第一次要做的事

| 順序 | 做什麼 | 誰做 |
|---|---|---|
| 1 | 在新帳號連 GitHub（KY0126/Innovation-Design）、Supabase（專案 `mmownoqzrhvgguxpukgl`）；要用瀏覽器就在 Claude 桌面 App 開「內建瀏覽器」 | 使用者 |
| 2 | 把「使用者偏好」（第 6 節）貼進新帳號的設定或記憶 | 使用者 |
| 3 | 上傳兩個 zip：交接最終版（含計畫書）與 `揪居家_工作區_1202.zip`（示意圖原始檔與腳本） | 使用者 |
| 4 | 新視窗讀本檔後，先回報「停在哪一步」，使用者確認才動手（CLAUDE.md W6） | Claude |
| 5 | 本機測試環境：repo 根目錄開 `python3 -m http.server 8766`，`e2e/` 用 Playwright；`e2e/_local.config.js`（workers 1）是本機用、沒進 repo，照 `e2e/playwright.config.js` 另建 | Claude |

## 1. 現在做到哪（main 820358e，12/02 09:50）

| 題目 | 狀態 | 位置 |
|---|---|---|
| 線上購物重做 | ✅ PR #84 已合併：首頁、分類（坪數篩選）、商品頁（3D／AR／放進我家看看＋適配判斷）、揪夜安方案專區（預設收合、透天厝 2F 情境、組合優惠 2 件 95 折／3～4 件 9 折／5 件 85 折）、訪客購物車、安裝時段、新增 `POST /api/shop/order` | `jiujujia/shop.js`；定稿 `docs/design/img/示意_線上購物重做_定稿.png`；提案 `docs/design/線上購物_重做與優化提案_1202.md`（第 6 版） |
| AR 放現場真實版 | ✅ PR #85 已合併：3D 看看、Android WebXR 貼牆、照片＋尺擺放、手動輸入＋半遮罩「怎麼量」3 步、結果擺進照片或公版場景；和 `ar.js` 同一套技術 | `jiujujia/shopar.js`、`acmodel.js`；定稿 `docs/design/img/示意_S18_AR放現場真實版_定稿.png` |
| 介面總整理第 1～4 批 | ✅ PR #78、#81、#82、#83 已合併（揪心願第 9 版、擺擺看兩步驟、集章第 7 版、優惠券第 3 版、配色 G20～G23） | `jiujujia/b4.js` 等 |
| 盤點與企業回饋優化 | 📝 MD 第 3 版，**等使用者回答第 8 節 10 題** | `docs/design/盤點與企業回饋優化_1202.md` |

## 2. 等使用者決定的事（依優先）

| # | 項目 | 說明 |
|---|---|---|
| 1 | AR 放現場手機實測 | Android（Chrome、支援 ARCore）測 WebXR 能否偵測牆面；iPhone 測拍照＋尺擺放。CI 沒有相機，程式只測過電腦能跑的部分 |
| 2 | 盤點 MD 第 8 節 10 題 | 商業小卡定義、深度算法、停損數字、P0 先做計畫書還是原型、要不要拆 Supabase 專案、開洩漏密碼檢查等 |
| 3 | ⑦ 總部商品上架 | 定稿寫「之後決定」；資料模型修改稿 `docs/修改稿/修改稿_資料模型_商品上架_1202.md`（他窗 12/02 寫，未確認） |
| 4 | 兩份規範補檔（W3 先給修改稿） | `docs/context/目錄結構.md` 補 `shop.js`、`shopar.js`、`acmodel.js`；`資料模型.md` 補 `POST /api/shop/order`（寫進現有 orders、devices，不新增資料表） |
| 5 | 實用版：家電檔案寫入權限 | `/api/shop/order` 在實用版寫 devices 若被 RLS 擋會略過，未用真實帳號測 |
| 6 | STATUS「待使用者確認」舊項 | LINE Login 手機實測、禁用詞 15 處、草稿 PR #11～#13、#22、#23、17 個 issue、他窗 10:28 店員登出 stash |

## 3. 盤點 MD 的 P0（使用者確認後做）

1. **實用版擋住 Demo 模組**：`b4.js`、`tpl.js`、`shop.js` 沒有依 `window.JJJ_LIVE` 分流；實用版會出現示範資料，要加標示或分流。
2. **Supabase 安全**：`user_names`、`wish_count`、`wish_support_counts` 可被 anon 執行；36 個 jjj SECURITY DEFINER 函式可被 authenticated 執行；匿名登入開著（給 passport App 的表用）；洩漏密碼檢查關著。
3. **migration 落差**：資料庫有 13 個 jjj migration，repo 只有 10 個檔；要把缺的補回 `supabase/migrations/`。
4. **帳號**：門市店員測試帳號已有；總部帳號待建立。
5. **手機實測**：LINE Login、AR 量測、AR 放現場。

## 4. 技術重點（新帳號容易踩的）

- 前端是靜態 SPA `jiujujia/app.html`＋多個模組；全域 `JJJ`（V、S、render、api、toast、nav、NO_NAV）、`JJJAPP`、`JJJHOOKS`（render 後呼叫 `f(v, view)`）。
- 兩種模式：Demo 用瀏覽器內 sql.js 模擬後端（`backend.js`、`store*.js` 攔 `/api`）；實用版 `?mode=live` 用 `live-api.js` 接 Supabase。新增 Demo API 用 `JJJSTORE.add(名稱, sql, routes)`；實用版用 `JJJLIVEAPI._routes.unshift(...)`（見 `shop.js`）。
- 改了被引用的 JS 要加大 `?v=`（`app.html` 的 `shop.js?v=20261202b`、`shopar.js?v=20261202a`）。
- three.js 在 `jiujujia/vendor/three.module.min.js`；ES module 檔（`cad3d.js`、`acmodel.js`）要在 `tests/lint/eslint.config.mjs` 設 `sourceType: 'module'`。
- 線上購物的購物車存 `localStorage.jjj_ecart`；組合優惠前後端共用 `JJJSHOP.quote()`，後端一律重算。
- GitHub 用 `gh api`（GraphQL 被擋）；開 PR：`gh api repos/KY0126/Innovation-Design/pulls -f title=… -f head=… -f base=main -F body=@檔案`；合併：`PUT …/pulls/N/merge`，偶爾回 500，間隔 20 秒重試。
- 測試：`cd tests && npm run check`；`e2e` 全部約 16 分鐘、191 passed（12/02）。

## 5. 示意圖做法（W2）

- HTML 畫手機畫面 → Playwright 元素截圖（2 倍）→ PIL 拼板；第二版起紅框只框改動元素、編號放框外；定稿不加紅框。
- 3D：Blender（`bpy`）或 three.js；去背用 rembg（isnet-general-use）。
- 原始檔在 `揪居家_工作區_1202.zip`：`mk15/`（線上購物，`mk_full_v5.html`、`boardF.py`）、`mk16/`（組合優惠、Blender 冷氣 `ac_scene.py`）、`_mk17/`（AR 放現場，`mk.html`、`boardF.py`）、`audit/`（盤點 MD、爬層數腳本 `crawl.js`）、`tools_tpl/`（格局公版 Blender 腳本）。

## 6. 使用者偏好（貼進新帳號）

- 一律繁體中文；回覆第一句先給結論；多輪工作每輪開頭一行狀態（版本＋待確認）；結尾只留一個下一步。
- 表格、分層、理由清楚；要具體可執行；歡迎反駁 Claude 的推論。
- 任何圖片修改先看示意，確認才實作；差異用紅框＋紅字標明。
- 找參考或做提案：多角度大量搜尋網路、圖片、影片，先列提案再優化。
- 改文件先給 MD 修改稿，確認後才改正式檔；優化介面只換要改的那一段。
- 做任務前先給流程，每做完一步告知後續。
- 交接 zip 只在使用者說「更新」時才更新。
- 簡報與圖表不用箭頭（→）這類寫法；簡報每次給 pptx＋pdf；做簡報前先問中文或英文。
- 揪居家配色：沿用原色；標題、欄位名灰色，一般內容正常，重要的才用紅色；按鈕、圖示文字置中。
- 品質優先，但流程精簡、省重工與重複輸出。
