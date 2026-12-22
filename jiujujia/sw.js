// 揪居家 App 離線快取（S126，2026/12/22 使用者「照這樣改」示意 S126 v1 第 3 項）
// 只管 jiujujia/ 底下同網域的 GET：
//   1. app.html：先抓網路（拿最新版），沒網路才用手機裡存的那份
//   2. 帶 ?v= 版號的程式、樣式：版號變就是新檔，存一份直接用；同一支檔的舊版號自動刪掉
//   3. 圖片（png、jpg、webp、svg）：先用手機裡的，背景再更新
//   其他（企業後台頁面、Supabase、AI、LINE、/api）一律照常走網路，不經過快取
// 改版不會卡舊版：VERSION 一改，手機就裝新的一份並刪掉舊快取；出問題時把 KILL 改成 true 部署，
// 所有手機下次開啟就清空快取並解除註冊（保險開關）。
const VERSION = '20261222sp';
const KILL = false;
const CACHE = 'jjj-app-' + VERSION;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith('jjj-app-') && (KILL || k !== CACHE)).map(k => caches.delete(k)));
  if (KILL) { await self.registration.unregister(); const cs = await self.clients.matchAll(); cs.forEach(c => c.navigate(c.url)); return; }
  await self.clients.claim();
})()));

const isImg = p => /\.(png|jpe?g|webp|svg|gif)$/i.test(p);
// 存檔一次一筆排隊做，後存的版號會把同一支檔的其他版號刪掉
let queue = Promise.resolve();
function putVersioned(req, res) {
  queue = queue.then(async () => {
    const c = await caches.open(CACHE), u = new URL(req.url);
    await c.put(req, res);
    for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) await c.delete(k); }
  }).catch(() => {});
  return queue;
}
self.addEventListener('fetch', e => {
  if (KILL) return;
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url); if (u.origin !== location.origin) return;
  const base = new URL('./', self.registration.scope).pathname;
  if (!u.pathname.startsWith(base)) return;
  const rel = u.pathname.slice(base.length);
  if (req.mode === 'navigate') {
    if (rel !== 'app.html') return; // 只有 App 頁用快取；企業後台等頁面照常
    e.respondWith((async () => {
      try { const r = await fetch(req, { cache: 'no-store' }); if (r.ok) { const c = await caches.open(CACHE); await c.put(new Request(u.origin + u.pathname), r.clone()); } return r; }
      catch (err) { const c = await caches.open(CACHE); return (await c.match(u.origin + u.pathname)) || Response.error(); }
    })());
    return;
  }
  if (u.searchParams.has('v')) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok && r.type === 'basic') e.waitUntil(putVersioned(req, r.clone())); return r;
    })());
    return;
  }
  if (isImg(rel)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE), hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => hit);
      if (hit) { e.waitUntil(net); return hit; }
      return net;
    })());
  }
});
