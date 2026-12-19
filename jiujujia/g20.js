// 揪居家｜畫面不用「→」「＝」（2026/12/19 使用者「照這樣改」，全系統一起改）
// 七類改法：1 流程步驟＝編號膠囊 st()；2 前後變化＝改前劃掉、改後粗體 cmp()；3 交給誰＝動詞寫成一句（直接改字）；
// 4 圖例＝色塊＋文字 lg()；5 名詞定義＝名詞粗體＋說明 dl()；6 代號＝小方塊＋說明 code()；7 活動卡裝飾＝小標籤 tag()。
// 不改：算式裡的等號、麵包屑「›」。
(function () {
  if (window.G20) return;
  const css = `.g20st{display:inline-flex;flex-wrap:wrap;gap:4px 6px;vertical-align:middle}
.g20st>span{display:inline-flex;align-items:center;gap:5px;background:#f3ebf6;color:#3a2a38;border-radius:14px;padding:1px 9px 1px 2px;font-size:.92em;line-height:1.6;white-space:nowrap;font-weight:400}
.g20st>span>i{font-style:normal;min-width:18px;height:18px;border-radius:50%;background:#6b3f67;color:#fff;font-size:11px;display:inline-flex;align-items:center;justify-content:center}
.g20old{color:#999;text-decoration:line-through;margin-right:6px;font-weight:400}.g20new{font-weight:700}
.g20lg{display:inline-flex;flex-wrap:wrap;gap:4px 14px;align-items:center}.g20lg>span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.g20sw{width:12px;height:12px;border-radius:3px;display:inline-block;flex:none;box-sizing:border-box}
.g20dl{display:grid;grid-template-columns:max-content 1fr;gap:2px 12px;margin:0}.g20dl dt{font-weight:700;margin:0}.g20dl dd{margin:0}
.g20cd{display:inline-flex;flex-wrap:wrap;gap:4px 12px;align-items:center}.g20cd>span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.g20cd b{border:1px solid #ccc;border-radius:4px;padding:0 5px;font-weight:700;line-height:1.5;background:#fff}
.g20tag{display:inline-block;font-size:12px;font-weight:700;color:#D20A3C;background:#fde8ec;border-radius:10px;padding:1px 9px;letter-spacing:0}`;
  const add = () => { if (document.getElementById('g20css')) return; const s = document.createElement('style'); s.id = 'g20css'; s.textContent = css; (document.head || document.documentElement).appendChild(s); };
  add(); document.addEventListener('DOMContentLoaded', add);
  const L = x => Array.isArray(x) ? x : String(x).split(/\s*→\s*|｜/).filter(Boolean);
  // st('A｜B｜C') 或 st(['A','B'])：編號步驟膠囊
  const st = (x, o) => `<span class="g20st"${o && o.label ? ` aria-label="${o.label}"` : ''}>${L(x).map((t, i) => `<span><i>${i + 1}</i>${t}</span>`).join('')}</span>`;
  // cmp(改前, 改後)
  const cmp = (a, b) => `<span class="g20old">${a}</span><span class="g20new">${b}</span>`;
  // lg([[顏色或樣式, 文字], ...])；樣式以 border: 開頭就是外框
  const lg = arr => `<span class="g20lg">${arr.map(([c, t]) => `<span><i class="g20sw" style="${/^border|^background/.test(c) ? c : 'background:' + c}"></i>${t}</span>`).join('')}</span>`;
  // dl([[名詞, 說明], ...])
  const dl = arr => `<dl class="g20dl">${arr.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  // code([[代號, 說明], ...])
  const code = arr => `<span class="g20cd">${arr.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('')}</span>`;
  const tag = t => `<span class="g20tag">${t}</span>`;
  window.G20 = { st, cmp, lg, dl, code, tag };
})();
