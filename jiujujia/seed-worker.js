// 揪居家｜S128：在背景執行緒建第一次的示範資料庫（seed.js 叫用）。給 backend.js、store*.js 一個最小的瀏覽器替身，跑完把 localStorage 內容交回去
self.window = self;
self.onmessage = async e => {
  const { list, had, now, tz } = e.data;
  if (Math.abs(Date.now() - now) > 60000 || new Date().getTimezoneOffset() !== tz) return self.postMessage(null); // 時間跟頁面不同（例如測試換了時鐘）：讓頁面自己建
  const M = new Map(Object.entries(had));
  self.Storage = class { getItem(k) { return M.has(String(k)) ? M.get(String(k)) : null; } setItem(k, v) { M.set(String(k), String(v)); } removeItem(k) { M.delete(String(k)); } key(i) { return [...M.keys()][i] ?? null; } get length() { return M.size; } };
  self.localStorage = new self.Storage(); self.sessionStorage = { getItem: () => null, setItem() { }, removeItem() { } };
  const no = () => { }, el = () => ({ style: {}, dataset: {}, classList: { add: no, remove: no, toggle: no }, setAttribute: no, appendChild: no, addEventListener: no });
  self.document = { readyState: 'loading', visibilityState: 'visible', currentScript: null, scripts: [], addEventListener: no, removeEventListener: no, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], createElement: el, head: el(), body: el(), documentElement: el() };
  try {
    self.importScripts(...list);
    await self.JJJSTORE.start();
    await new Promise(r => setTimeout(r, 0)); // 各 store 登記的資料表都建完
    self.JJJSTORE.persist(); self.dispatchEvent(new Event('pagehide')); // 立刻存
    self.postMessage(Object.fromEntries(M));
  } catch (x) { self.postMessage(null); }
};
