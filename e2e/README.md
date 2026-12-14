# 揪居家原型｜端到端測試（Playwright）

用 Playwright 測原型（一個揪居家 App＋企業管理端）：入口、登入分流、選功能導覽（6 條流程）、資料串接與版面。電腦版（1440）與手機版（390）各跑一輪。

## 怎麼跑

```
cd e2e
npm install
npx playwright install chromium
npm test
```

- 測試會自動用 `python3 -m http.server` 在 8766 埠開本機伺服器，根目錄預設是上一層（專案根目錄），可用環境變數 `REPO` 指定。
- 跑完用 `npm run report` 打開 HTML 報告。
- 只跑一個檔：`npx playwright test tests/guide.spec.js --project desktop`

## 自動執行

每次推送到 `main` 或開 PR，GitHub Actions（`.github/workflows/e2e.yml`）會自動跑全部測試；結果在 GitHub 的 Actions 分頁，報告可在該次執行的「e2e-report」下載。也可以在 Actions 分頁手動按「Run workflow」。

## 測什麼

| 檔案 | 內容 |
|---|---|
| tests/entry.spec.js | 四個入口各自落在自己的登入頁；首頁所有連結都打得開 |
| tests/auth.spec.js | 揪居家 App 依身分分流（家庭／門市店員／師傅），總部帳號被擋下；企業管理端兩個入口（總部、門市店員門市電腦），家庭與師傅被擋下；門市店員分工：手機只提醒待審差異、長輩大字確認顯示電腦版正式版本 |
| tests/guide.spec.js | 資料串接：家庭送出、門市店員報價、師傅回報差異與驗收、李小姐一鍵預約，各端即時看到（原完整版導覽代按的動作，S67 起直接操作） |
| tests/follow.spec.js | 導覽進行中遮罩擋住頁面（點畫面＝下一步）；關掉後再打開回到選功能；重新整理接續同一步；企業管理端沒登入時先用總部帳號登入 |
| tests/layout.spec.js | 電腦版標準手機框比例、選功能在手機框裡；手機寬度各登入頁與首頁皆無左右溢出；手機導覽泡泡不蓋住亮處 |
| tests/flow-tour.spec.js | S67 選功能導覽：卡片順序、推薦標籤、進度圈狀態、點畫面／左右鍵、略過、看完清單與「已看完」、Escape 關閉、各帳號流程不換帳號、axe 無障礙 |

## 改原型後要注意
- 導覽流程與步驟在 `jiujujia/guide.js` 的 `FLOWS`；flow-tour.spec.js、tracks.spec.js 逐步檢查每步亮處都找得到（`JJJGUIDE.missing()`）。
- 示範資料（`jiujujia/backend.js`）的帳號，或林媽媽家到府安裝工單（`W-年月日-06`）改了，資料串接的檢查也要跟著改。
