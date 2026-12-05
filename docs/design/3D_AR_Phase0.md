# 3D → AR Phase 0：商品模型怎麼做、怎麼放進揪居家

> 2026/12/05 寫。依使用者決定：3D 與 AR 併進揪居家，不另開 Next.js 平台。這份是 Phase 0，只講做法和要使用者決定的事。使用者確認前不動正式模型。

## 結論

- **模型做一次、輸出兩種檔**：用 Blender 依官網尺寸建模，輸出 GLB（Android、網頁 3D 都用它）和 USDZ（iPhone 用）。
- **網頁內 3D**：沿用原型已經內建的 three.js。S13-3 的 3D 商品頁已經可以照實際尺寸顯示，Phase 1 只要把方塊換成 GLB。
- **AR 交給手機內建的檢視器**：
  - iPhone 用 Apple「快速查看」（AR Quick Look）；
  - Android 用 Google「實境檢視」（Scene Viewer）。
  
  這樣不用自己寫 AR 引擎；原型的「在我家看看」鏡頭版保留，給不支援的手機用。
- **LINE 分享的連結一律加 `openExternalBrowser=1`**：LINE 內建瀏覽器開不了 AR，要改用手機自己的瀏覽器開。S13、S14 的分享連結已經改好。

## 1. 三種顯示方式，各自負責什麼

| 方式 | 用在哪 | 檔案 | 現況 |
|---|---|---|---|
| 網頁內 3D（three.js） | S13-1 長輩家 3D、S13-3 3D 商品頁、線上購物冷氣 3D 看看 | GLB | 冷氣用程式建的近似模型（acmodel.js）；揪夜安商品目前是依尺寸的方塊 |
| iPhone 快速查看 | S13-4「在我家看看（AR）」 | USDZ | 未做（等模型） |
| Android 實境檢視 | S13-4「在我家看看（AR）」 | GLB | 未做（等模型） |
| 原型鏡頭版 | 上面兩者都不支援時 | 商品照片 | 已做：開後鏡頭、點一下放上去、可拖曳、拍照擺放 |

## 2. 兩個平台的接法

- **iPhone**：
  - 在 Safari 裡，連結加上 `rel="ar"`，裡面放一張預覽圖，就會用快速查看打開 USDZ。
  - 伺服器要用 `model/vnd.usdz+zip` 這個檔案類型送出 USDZ。
  - FB、IG、LinkedIn 這類 App 內建的瀏覽器常常打不開，所以分享連結要導到手機自己的瀏覽器（見第 4 節）。
- **Android**：
  - 用 `intent://arvr.google.com/scene-viewer/1.0?file=<GLB 網址>&mode=ar_preferred#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=<備用網址>;end;` 打開。
  - `ar_preferred` 會直接進 AR；手機沒有 Google Play AR 服務時，會退回 3D 檢視。
  - 備用網址設成我們自己的 S13-4 鏡頭版。
- **判斷順序**：
  1. iPhone，而且支援 `rel="ar"` 時 → 快速查看；
  2. Android → 實境檢視；
  3. 其他情況 → 原型鏡頭版。

## 3. 模型製作規格（Blender）

| 項目 | 規格 | 原因 |
|---|---|---|
| 單位與比例 | 公尺，1:1；尺寸照官網（感應夜燈 7.5 × 7.5 × 3 公分） | AR 顯示「實際大小 100%」才準 |
| 原點 | 貼牆的商品放背面中心；地墊放底面中心 | 放到牆上或地上時才不會浮起來 |
| 面數 | 每件 2 萬個三角面以內 | 手機開得快 |
| 材質 | PBR（顏色、粗糙度、金屬度），貼圖 1024 px 以內 | GLB、USDZ 都支援 |
| 發光 | 夜燈的燈面另外做一個材質 | 「關燈看看」時要讓它亮 |
| 檔案大小 | GLB 3 MB 以內（加壓縮），USDZ 5 MB 以內 | LINE 點開時，用 4G 也不會等太久 |
| 輸出 | GLB 用 Blender 內建匯出；USDZ 用 Blender 的 USD 匯出，再用 Apple Reality Converter 檢查 | 兩種檔來自同一份 .blend，不會一邊改了另一邊忘了改 |

## 4. LINE 與門市 QR 連結

- **分享連結**：`app.html?openExternalBrowser=1#p=light`。門市 QR 再加 `&s=mz`，也就是 `app.html?openExternalBrowser=1#p=light&s=mz`。
- **登入流程**：沒登入的人先登入，登入後回到同一張小卡（S13、S14 已實作並有測試）。

## 5. 要使用者決定的事

| 編號 | 問題 | 建議 |
|---|---|---|
| 1 | 第一批模型做哪幾件 | 揪夜安 4 件：感應夜燈、門檻燈條、止滑地墊、起身扶手 |
| 2 | 誰建模 | 團隊自己用 Blender 做（免費）；不足時再找外包 |
| 3 | 模型要不要跟全國電子要原廠檔 | 先問；沒有就照官網尺寸自己做，畫面標「示意」 |
| 4 | 公版長輩家 3D 圖的「門檻斜坡」紅點 | 線上購物目前沒有斜坡商品，試點先用「門檻提示燈條」；之後要加斜坡商品再換 |

## 6. Phase 1 要做什麼（使用者確認後）

1. 建 4 件模型，放到 `jiujujia/models/`（GLB、USDZ、預覽圖）。
2. S13-3 的方塊換成 GLB。
3. S13-4 加上判斷順序：快速查看 → 實境檢視 → 鏡頭版。
4. iPhone、Android 實機各測一次。測試規範 L7 是手機實測。

## 出處

- Apple，Previewing a model with AR Quick Look：https://developer.apple.com/documentation/arkit/previewing-a-model-with-ar-quick-look
- WebKit，Viewing Augmented Reality Assets in Safari for iOS（USDZ 檔案類型、`rel="ar"`）：https://webkit.org/blog/8421/viewing-augmented-reality-assets-in-safari-for-ios/
- WebKit Bugzilla 240117（App 內建瀏覽器開不了快速查看）：https://bugs.webkit.org/show_bug.cgi?id=240117
- Google，Scene Viewer：https://developers.google.com/ar/develop/scene-viewer
- LINE Developers，用外部瀏覽器開啟網址（`openExternalBrowser=1`）：https://developers.line.biz/en/docs/line-login/using-line-url-scheme/#opening-url-in-external-browser
