# 格局公版圖產生工具（2026/12/01）

六種格局公版（A～F）的 2D 平面圖、Blender 3D 白天版與夜間版，都從同一份格局資料產生，2D 與 3D 一定一致。

| 檔案 | 用途 |
|---|---|
| `defs.py` | 六種公版的格局資料（mm）：房間、門、窗、家具；A 照 `jiujujia/cad.js` |
| `gen.py` | 由格局資料畫 2D SVG（雙線牆、門弧、窗三線、家具線框，無文字） |
| `export.py` | 匯出 `plans.json`（牆段、門、窗、家具）給 Blender 用 |
| `blender_layout.py` | Blender（Cycles）建 3D 剖面模型：`python blender_layout.py -- A day 輸出.png 48`；`night` 為夜間版，三盞貼地夜燈位置寫在 `NL` |
| `blender_washer.py` | 洗衣機主圖（直立式、上掀透明蓋、素面無字） |
| `place.py` | 把 2D／3D／夜間圖縮圖後放進 `jiujujia/home/tpl/` |

步驟：`python3 defs.py` 產生 SVG → 用瀏覽器輸出 PNG（2048×2048）→ `python3 export.py` → 需要 `pip install bpy`（Blender 5.x Python 模組）後跑 `blender_layout.py` → `place.py`。
尺寸與面積為常見房型推估的示意值，不是任何一戶的真實圖面。
