# 揪居家｜未開放公版 5 款：Gemini 提示詞與檢查標準

> 版本：2026/12/02 第 1 版
> 目的：把還沒開放的 5 款公版重做成「精準、完整、真實」的 2D 平面圖、3D 示意圖與夜間圖，畫風和已開放的 A 子女家、F 長輩家一致，做好就能直接換進原型。
> 預計工時：2～3 天。建議一天做 1～2 款，每款做完先用第 5 節的檢查表自己打勾，再傳給 Claude 換進原型。

---

## 0. 先看這裡

### 0.1 這次要做哪 5 款

畫面上的編號已經依「三民區 2026 成交占比」重新排序。**檔名仍用舊字母**（程式、存檔都靠它），交圖時請照「檔名字首」命名。

| 畫面編號 | 名稱 | 檔名字首 | 室內面積 | 臥室走到浴室 | 現況問題 |
|---|---|---|---|---|---|
| B | 電梯大樓・兩房（退休小宅） | `D_` | 64 m²（約 19 坪） | 經客廳旁小走道約 3 公尺 | 2D 與 3D 格局對不起來 |
| C | 一房一廳小宅／社宅 | `E_` | 39 m²（約 12 坪） | 臥室門口旁就是浴室，約 2 公尺 | 2D 與 3D 格局對不起來 |
| D | 透天厝・三層（長輩臥室在二樓） | `G_` | 約 240 m²（三層） | 2F 臥室到浴室約 4 公尺；夜裡下樓經樓梯 1 段 | 沒有 2D 平面圖與夜間圖；3D 只有疊層小圖 |
| E | 透天厝一樓（長輩臥室在一樓） | `F_` | 80 m²（一樓） | 臥室經樓梯口、廚房到浴室約 7 公尺 | 2D 與 3D 比例不一致 |
| G | 老公寓・三房兩廳（長型） | `B_` | 104 m²（約 31 坪） | 主臥經中段走道約 5 公尺 | 2D 與 3D 格局對不起來 |

已開放、**不用重做**：A 電梯大樓・三房兩廳（子女家，檔名 `C_`）、F 老公寓・一房一廳（長輩家，檔名 `A_`）。這兩款是畫風的標準。

### 0.2 優先順序

1. **D 透天三層（`G_`）**：缺圖最多，又是高雄最常見的長輩住法之一。
2. **E 透天一樓（`F_`）**：和 D 共用透天的尺寸，一起做最省事。
3. **B 電梯兩房（`D_`）**：電梯大樓占三民區成交約七成。
4. **C 小宅／社宅（`E_`）**。
5. **G 老公寓長型（`B_`）**。

### 0.3 原本要優化的 prompt

你訊息裡「可以優化以下 prompt：」後面沒有貼上內容，所以這份是依原型現有資料重寫的完整版。之後把原本的 prompt 貼給我，我再把裡面有、這份沒有的要求併進來。

---

## 1. 做法：每款 3 步，一定照順序

圖要精準，關鍵是**先定 2D，再用 2D 生 3D，最後用 3D 改出夜間圖**。三張圖不要分開各自生成；現在 2D 跟 3D 對不起來，就是因為三張是分開生的。

| 步驟 | 產出 | 要附給 Gemini 的參考圖 | 重點 |
|---|---|---|---|
| ① 2D 平面圖 | `X_2d.png` | `A_2d.png`（畫風）＋第 3 節的尺寸表 | 先把牆、門、窗、家具位置定死 |
| ② 3D 示意圖 | `X_3d.jpg` | ① 做好的 2D ＋ `A_3d.jpg`（畫風） | 只改視角與材質，格局完全照 2D |
| ③ 夜間圖 | `X_night.jpg` | ② 做好的 3D ＋ `A_night.jpg`（畫風） | 用「編輯圖片」，不要重新生成；只改光線 |

**參考圖在哪裡**：都在 repo 的 `jiujujia/home/tpl/`（也在交接 zip 的 `20_原型與介面/21_原型_main/jiujujia/home/tpl/`）。

**小技巧**
- 每一款開一個新的 Gemini 對話，避免上一款的格局混進來。
- 生成後不滿意，用「只修改＿＿，其他完全不變」的句型修，不要整張重生。
- 每張圖存 3～4 個候選，用第 5 節的檢查表挑最好的。

---

## 2. 共用畫風（每次都貼在 prompt 最前面）

### 2.1 2D 平面圖共用段

```
STYLE — 2D FLOOR PLAN (match the attached reference A_2d.png exactly):
- Pure top-down orthographic architectural floor plan, square canvas 1024x1024 px, pure white background.
- Exterior walls: thick solid dark grey (#4A4A4A) double lines; interior walls thinner solid dark grey.
- Doors: thin line leaf plus a quarter-circle swing arc. Windows: three thin parallel lines in the wall.
- Furniture and fixtures as simple light-grey (#E6E6E6 fill, #9A9A9A outline) symbols: bed with pillows, nightstands, wardrobe, sofa, coffee table, TV cabinet, dining table with chairs, kitchen counter with sink and stove, toilet, washbasin, shower area, washing machine.
- Floors: wood rooms plain white; bathroom, kitchen and balconies light grey square tile grid.
- NO text, NO room names, NO dimensions, NO north arrow, NO logo, NO watermark, NO people, NO shadows, NO color accents.
- The whole plan fills about 85% of the canvas, centered, with even white margins.
```

### 2.2 3D 示意圖共用段

```
STYLE — 3D CUTAWAY (match the attached reference A_3d.jpg exactly):
- Isometric-like cutaway dollhouse view of ONE floor, roof removed, walls cut at full height, seen from the front-left corner, about 35° from above. Same camera angle and lens as A_3d.jpg.
- Canvas 1200x900 px (4:3), very light warm-grey seamless background (#F2F1EF), soft daylight from the upper left, soft contact shadows only.
- Materials: matte white walls, light natural oak plank floors in bedrooms/living/corridor, light grey 30x30 cm anti-slip tiles in bathroom, kitchen and balconies, light grey concrete slab edge around the building.
- Furniture: simple modern Taiwanese home furniture in white, light oak and light grey fabric; a few small potted plants; no clutter.
- Photorealistic architectural visualization, clean and calm, consistent scale (door height 2.1 m, ceiling 2.8 m, bed 1.5 x 2.0 m).
- NO text, NO labels, NO people, NO pets, NO logos, NO brand names on appliances, NO watermark.
- The layout MUST follow the attached 2D plan exactly: same rooms, same wall positions, same door and window positions, same furniture positions. Do not add or remove rooms.
```

### 2.3 夜間圖共用段（用「編輯圖片」）

```
EDIT THE ATTACHED 3D IMAGE — do not change geometry, camera, furniture or materials. Only change the lighting:
- Night scene matching the attached reference A_night.jpg: deep navy blue ambient (#141C2E to #1E2A40), all ceiling lights off, faint cool moonlight through the windows.
- Exactly THREE warm 2700K motion-sensor night lights, each a small glowing puck at about 30 cm above the floor:
  (1) beside the bed on the side the elder gets up,
  (2) halfway along the walking route on the corridor wall,
  (3) at the bathroom door frame.
- Each light casts a soft warm pool of light on the floor (radius about 0.8 m) so the route from bed to bathroom is visibly lit as a continuous path; everything else stays dark.
- NO other light sources, NO glowing screens, NO text, NO people.
```

---

## 3. 各款的格局規格與 prompt

> 尺寸是依台灣常見房型與原型裡的面積推估的示意值，用來讓圖「一看就像台灣的家」。
> 座標：左上角為原點，向右為「寬」、向下為「深」；**下方是大門或臨路的一側**（和 A 子女家、F 長輩家相同）。

### 3.1 D｜透天厝・三層（檔名 `G_`）— 優先

**建築外框**：每層 4.5 m 寬（面寬）× 17.8 m 深，三層同外框；樓梯固定在左側中段（2F、3F 位置對齊 1F）。

| 樓層 | 由前（下方，臨路）到後（上方） | 長輩相關 |
|---|---|---|
| 1F | 前院停車／騎樓 4.5×3.0 → 客廳 4.5×5.0 → 左側樓梯 1.1×3.6、右側走道 → 廚房＋餐桌 4.5×3.5 → 浴室 1.8×2.4（右後）＋後院洗衣 | — |
| 2F | 前陽台 4.5×1.2（鐵窗） → **長輩臥室** 4.5×4.0（床靠右牆） → 走道 1.0 寬沿右側 → 左側樓梯 → 次臥 3.4×3.2 → **浴室** 1.8×2.4（右側中後段） | 臥室門口到浴室門約 4 公尺 |
| 3F | 神明廳 4.5×4.0（前，供桌靠後牆） → 左側樓梯 → 臥室 3.4×3.6 → 浴室 1.8×2.2 → 後陽台曬衣 | — |

**交圖**：`G_2d_1F.png`、`G_2d_2F.png`、`G_2d_3F.png`（每層一張 2D，1024×1024，長條平面置中）；`G_1F.jpg`、`G_2F.jpg`、`G_3F.jpg`（每層 3D，1200×900）；`G_3d.jpg`（三層疊起來的總覽，直式 680×1740，可沿用現有構圖）；`G_night.jpg`（2F 夜間圖，1200×900）。

**2D prompt（每層換括號內容）**

```
[貼上 2.1 共用段]
Draw the [2F] floor plan of a typical 3-storey Kaohsiung terraced house (透天厝).
Building footprint: 4.5 m wide x 17.8 m deep, long narrow rectangle drawn vertically (street side at the BOTTOM).
Staircase: straight-run stair with a landing, 1.1 m wide x 3.6 m long, against the LEFT wall in the middle of the depth (from 6.5 m to 10.1 m measured from the street side). The stair must be in the same position on every floor.
Rooms from the street side (bottom) to the back (top):
[2F: front balcony 4.5 x 1.2 m with metal security grille; elder's bedroom 4.5 x 4.0 m with a 1.5 x 2.0 m bed against the RIGHT wall, nightstand on the side facing the door, wardrobe on the left; bedroom door opens to a 1.0 m wide corridor running along the RIGHT side; secondary bedroom 3.4 x 3.2 m behind the stair; bathroom 1.8 x 2.4 m on the right side at the back third, door facing the corridor, with toilet, basin and shower area, small 2 cm threshold at the bathroom door.]
Walking distance from the elder's bedroom door to the bathroom door is about 4 m along the corridor.
```

**3D prompt**

```
[貼上 2.2 共用段]
Attached: (1) the 2D plan of this floor, (2) A_3d.jpg for style.
Render the [2F] of the 3-storey terraced house exactly as the attached 2D plan, as a single-floor cutaway.
Show the staircase opening going down with the handrail, the metal security grille on the front balcony, terrazzo-look light grey floor on the stair landing.
The elder's bed, the 1.0 m corridor and the bathroom door must be clearly visible from the camera.
```

**夜間 prompt**：貼 2.3 共用段，並補一句：

```
Light (1) at the right side of the elder's bed, (2) on the corridor wall halfway to the bathroom, (3) at the bathroom door. Also add a dim warm step light at the top of the staircase.
```

> 疊層總覽 `G_3d.jpg`：附上做好的 1F／2F／3F 三張 3D，請 Gemini「把三張垂直疊成爆炸圖，樓梯對齊，層與層之間留 40 px 空白，背景同 2.2」。

### 3.2 E｜透天厝一樓（檔名 `F_`）

**建築外框**：4.5 m × 17.8 m，和 D 的 1F 同外框、同樓梯位置（兩款同一棟透天的不同住法）。

由前到後：前院停車 4.5×3.0 → 客廳 4.5×4.5 → 左側樓梯 1.1×3.6（不使用，樓梯口加扶手） → **長輩臥室**（原本的和室改）3.4×3.3，在樓梯後方右側 → 廚房＋餐桌 4.5×3.5 → **浴室** 1.8×2.4 在最後方右側。

**動線**：臥室門 → 經樓梯口 → 穿過廚房 → 浴室門，約 7 公尺（這款最長，是重點）。

**2D prompt**

```
[貼上 2.1 共用段]
Draw the ground floor plan of a typical Kaohsiung terraced house where the elderly parent now sleeps downstairs.
Footprint 4.5 m wide x 17.8 m deep, street side at the BOTTOM.
From the street side to the back: front parking court 4.5 x 3.0 m with a rolling shutter line; living room 4.5 x 4.5 m with sofa and TV cabinet; straight stair 1.1 x 3.6 m against the LEFT wall (6.5 m to 10.1 m from the street side); elder's bedroom 3.4 x 3.3 m on the RIGHT behind the living room (converted tatami room), single bed 1.0 x 2.0 m along the back wall, door opening toward the stair area; open kitchen and dining 4.5 x 3.5 m; bathroom 1.8 x 2.4 m at the RIGHT back corner with toilet, basin and shower; small back yard with washing machine.
The walking route from the bedroom door passes the foot of the stair, crosses the kitchen and reaches the bathroom door: about 7 m.
```

**3D／夜間**：照 2.2、2.3；夜間的燈 (2) 放在**廚房入口牆邊**。

### 3.3 B｜電梯大樓・兩房（檔名 `D_`）

**外框**：8.0 m × 8.0 m（64 m²），大門在下方中間偏右，前方（下方）有 1.2 m 深的陽台。

| 位置 | 空間 |
|---|---|
| 下半部 | 客廳＋餐廳 5.0×4.0（陽台在客廳外）、開放式廚房 3.0×2.4（左下） |
| 右側 | 小走道 1.0 寬，沿客廳右側往上 3 公尺 |
| 上半部 | 主臥 3.6×3.4（左上）、浴室 2.0×2.2（中上，門開向走道）、次臥 2.8×3.0（右上） |

**動線**：主臥門 → 經客廳旁小走道 → 浴室門，約 3 公尺。

```
[貼上 2.1 共用段]
Draw a 2-bedroom flat in a Taiwanese elevator building for a retired couple, 8.0 m x 8.0 m (64 m²), entrance door at the bottom right, 1.2 m deep balcony along the bottom outside the living room.
Bottom half: living and dining 5.0 x 4.0 m, open kitchen 3.0 x 2.4 m at the bottom left.
A 1.0 m wide short corridor runs up along the right side of the living room for about 3 m.
Top half from left to right: master bedroom 3.6 x 3.4 m (1.5 x 2.0 m bed against the top wall), bathroom 2.0 x 2.2 m in the top middle with its door on the corridor, second bedroom 2.8 x 3.0 m at the top right.
Route from the master bedroom door to the bathroom door: about 3 m.
```

### 3.4 C｜一房一廳小宅／社宅（檔名 `E_`）

**外框**：6.0 m × 6.5 m（39 m²），大門在下方左側，上方有 1.0 m 深的小陽台（洗衣機）。

由下到上：玄關＋一字型廚房 沿左牆 → 客廳 3.6×3.0 → 臥室 3.2×3.0（右上） → **浴室** 1.8×2.0 緊鄰臥室門左邊（左上）。

**動線**：臥室門口旁就是浴室，約 2 公尺。

```
[貼上 2.1 共用段]
Draw a 1-bedroom social-housing unit in Taiwan, 6.0 m x 6.5 m (39 m²), entrance at the bottom left.
Along the left wall from the entrance: shoe cabinet, then a straight kitchenette 2.4 m long.
Living room 3.6 x 3.0 m in the middle with a 2-seat sofa.
Bedroom 3.2 x 3.0 m at the top right with a 1.5 x 2.0 m bed; bathroom 1.8 x 2.0 m at the top left, its door right next to the bedroom door (2 m apart).
Small 1.0 m deep balcony across the top with a washing machine.
```

### 3.5 G｜老公寓・三房兩廳（長型）（檔名 `B_`）

**外框**：6.5 m 寬 × 16.0 m 深（104 m²），4～5 樓無電梯，大門在右側中段（接公共樓梯間），前（下）後（上）各有陽台。

| 由前到後 | 空間 |
|---|---|
| 前（下） | 前陽台 6.5×1.2（鐵窗）→ 客廳 6.5×4.5 |
| 中段 | 餐廳＋廚房 6.5×3.0（廚房在左）；走道 1.0 寬沿右側往後；次臥 3.2×3.0（左）；**浴室** 1.8×2.4（右側中段，門開向走道） |
| 後（上） | 次臥 3.0×3.0（左）、**主臥** 3.5×3.6（右上）→ 後陽台 6.5×1.2（洗衣） |

**動線**：主臥門 → 中段走道 → 浴室門，約 5 公尺。

```
[貼上 2.1 共用段]
Draw a typical 1980s Taiwanese walk-up apartment (老公寓), long narrow 3-bedroom unit, 6.5 m wide x 16.0 m deep (104 m²), street side at the BOTTOM, entrance door on the RIGHT wall at mid-depth from the public stairwell.
From bottom to top: front balcony 6.5 x 1.2 m with metal security grille; living room 6.5 x 4.5 m; dining and kitchen 6.5 x 3.0 m (kitchen counter on the left); a 1.0 m corridor runs along the RIGHT side toward the back; bedroom 3.2 x 3.0 m on the left; bathroom 1.8 x 2.4 m on the right at mid-depth with its door on the corridor; second bedroom 3.0 x 3.0 m at the back left; master bedroom 3.5 x 3.6 m at the back right; rear balcony 6.5 x 1.2 m with washing machine.
Route from the master bedroom door to the bathroom door along the corridor: about 5 m.
```

---

## 4. 讓圖更真實的台灣細節（可挑著加）

| 類型 | 細節 | 加在哪 |
|---|---|---|
| 老公寓、透天 | 前陽台鐵窗、磨石子樓梯、浴室門口 2～3 cm 門檻 | 3D |
| 透天 | 神明廳供桌（3F）、樓梯下收納、前院鐵捲門 | 2D＋3D |
| 電梯大樓 | 系統櫃、玄關鞋櫃、陽台落地窗 | 3D |
| 社宅 | 一字型廚房、乾淨簡單、家具少 | 3D |
| 全部 | 浴室止滑磚、馬桶旁可加扶手位置（先不要畫扶手，留給擺擺看） | 3D |

**不要加**：品牌標誌、文字、人、寵物、過多裝飾、豪宅感的大理石與吊燈。

---

## 5. 檢查標準（每張圖都要過）

### 5.1 一票否決（有一項不過就重做）

- [ ] 圖上沒有任何文字、數字、浮水印、品牌標誌、人
- [ ] 房間數、房間位置和第 3 節的表一致
- [ ] 大門、樓梯（透天）、臥室門、浴室門的位置和第 3 節一致
- [ ] 2D、3D、夜間三張的格局完全一樣（同一面牆、同一扇門、同一張床在同一個位置）
- [ ] 尺寸正確：檔名、像素大小照 5.4

### 5.2 精準（2D）

- [ ] 外框長寬比正確（透天 4.5:17.8 約 1:4；老公寓 6.5:16 約 1:2.5；兩房 1:1；小宅 6:6.5）
- [ ] 牆有內外之分：外牆粗、內牆細
- [ ] 每扇門都有開門弧線，而且不會打到家具
- [ ] 床、馬桶、門的大小比例合理（床約是門寬的 1.7 倍）
- [ ] 臥室門到浴室門的路線是通的，沒有被家具擋住

### 5.3 真實（3D、夜間）

- [ ] 視角、背景色、光線方向和 `A_3d.jpg` 放在一起看不出差別
- [ ] 材質：木地板（臥室、客廳、走道）、灰磚（浴室、廚房、陽台）分得清楚
- [ ] 看得到長輩臥室的床、走道、浴室門（夜間燈要放的三個點）
- [ ] 透天有樓梯開口與扶手；老公寓、透天有鐵窗
- [ ] 夜間圖只有 3 盞暖光燈（D 透天多一盞樓梯燈），其他都暗
- [ ] 夜間圖的燈光連成一條從床邊到浴室的路，和白天圖的家具位置一致

### 5.4 交檔格式

| 圖 | 檔名 | 格式 | 尺寸 |
|---|---|---|---|
| 2D | `X_2d.png`（透天三層：`G_2d_1F.png` 等） | PNG | 1024×1024 |
| 3D | `X_3d.jpg`（透天三層：`G_1F.jpg` 等＋疊層 `G_3d.jpg`） | JPG，品質 85 以上 | 1200×900（疊層 680×1740） |
| 夜間 | `X_night.jpg` | JPG | 1200×900 |

`X` 是檔名字首（`B`、`D`、`E`、`F`、`G`）。每款放一個資料夾，例如 `透天三層_G/`，連同沒選上的候選圖一起打包傳給 Claude。

### 5.5 Claude 收到後會做的事

1. 再用同一張檢查表核一次，量 2D 外框比例與房間位置，不過的列給你重修。
2. 依 2D 標出床邊、走道、浴室門口三個點的座標，接上原型的燈號與標記。
3. 做「改之前／改之後」示意給你確認，回「照這樣改」才換進原型；舊圖封存不刪。
4. 你決定要開放的款式，才把它從灰底改成可選。

---

## 6. 每日進度表（自己填）

| 日期 | 公版 | ① 2D | ② 3D | ③ 夜間 | 檢查表 | 備註 |
|---|---|---|---|---|---|---|
| | D 透天三層（G_） | ⬜ | ⬜ | ⬜ | ⬜ | 三層各一張 |
| | E 透天一樓（F_） | ⬜ | ⬜ | ⬜ | ⬜ | |
| | B 電梯兩房（D_） | ⬜ | ⬜ | ⬜ | ⬜ | |
| | C 小宅／社宅（E_） | ⬜ | ⬜ | ⬜ | ⬜ | |
| | G 老公寓長型（B_） | ⬜ | ⬜ | ⬜ | ⬜ | |
