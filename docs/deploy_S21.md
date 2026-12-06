# S21 部署步驟（使用者做，約 5 分鐘）

Demo 版的 LINE 綁定與推播、揪揪大腦合一要用到 Supabase；PR 合併後照下面做一次。金鑰都已在 Supabase secrets（LINE_OA_CHANNEL_ID、LINE_OA_CHANNEL_SECRET），不用另外設定（C7）。

## 1. 建資料表（SQL Editor）
Supabase 後台 → 專案 mmownoqzrhvgguxpukgl → SQL Editor → 貼上 `supabase/migrations/20261207090000_jjj_demo_line_bind.sql` 全文 → Run。

## 2. 部署兩支 Edge Function（電腦終端機，已裝 Supabase CLI 並登入）
```
supabase functions deploy demo-push --project-ref mmownoqzrhvgguxpukgl --no-verify-jwt
supabase functions deploy line-webhook --project-ref mmownoqzrhvgguxpukgl --no-verify-jwt
```
`demo-push` 由 Demo 網頁直接呼叫（只用公開的 publishable key），所以要 `--no-verify-jwt`；防濫發寫在程式裡（只推給綁定的 LINE、每小時 10 則、60 秒去重）。
`line-webhook` 原本就是 `--no-verify-jwt`，這次多了：6 碼綁定、題庫改讀 kb.json、常見問題以揪揪署名。

## 3. 驗證
1. 打開 Demo（https://ky0126.github.io/Innovation-Design/jiujujia/app.html）→ 示範帳號登入家人 → 會員中心 →「揪居家｜五子登科」，看到 6 碼。
2. 在 LINE 傳這 6 碼給「揪居家 | 五子登科」→ 收到「綁定好了」，Demo 頁自動變「已綁定」。
3. 按「傳一則測試訊息」→ LINE 收到測試卡片。
4. LINE 點選單「揪問 AI」→ 回覆者顯示「揪揪｜AI 顧問」。

## 4. 實機測試（AR）
- iPhone（Safari 開 Demo）：商品小卡 → 3D 看看 → 在我家看看（AR）→ 應開啟 Apple 快速查看。
- Android（Chrome）：同上 → 應開啟 Google 實境檢視。
- 若 iPhone 打不開模型，檢查 `jiujujia/models/light.usdz` 的 Content-Type（要 model/vnd.usdz+zip），不對就改放 Supabase Storage。
