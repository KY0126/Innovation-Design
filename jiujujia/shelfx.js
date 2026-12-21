// 揪居家｜S121-2 店頭商品卡成效：記錄掃店頭 QR 之後的動作（使用者 2026-12-21 選「照這樣改，真實紀錄存雲端」）
// 店頭商品卡的 QR 連到 app.html#p=<sku>&s=<門市>&src=shelf。這支只在這種連結打開時開始記，送到雲端 jjj.shelf_log：
//   scan 掃描｜save 存到我家（/api/home/picks）｜revisit 存起來後 7 天內再打開 App｜cart 加入購物車（/api/cart）｜order 下單或預約
// 只送商品、門市代碼、動作，和這個瀏覽器的隨機代碼（串成漏斗用）；不送姓名、電話、LINE ID、帳號。
// 自動化測試（navigator.webdriver）預設不送，測試要驗時設 window.JJJSHELFX_FORCE；實用版（?mode=live）不啟用。
(function () {
  const K = 'jjj_shelfx', SKUS = ['light', 'callbell', 'rail', 'strip', 'mat'], STORES = ['mz', 'cq', 'sm'];
  const URL0 = 'https://mmownoqzrhvgguxpukgl.supabase.co', KEY = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_';
  const DAY = 864e5, KEEP = 30 * DAY, REVISIT = 7 * DAY;
  const off = () => window.JJJ_LIVE || /(^|[?&])mode=live(&|$)/.test(location.search.slice(1)) || (navigator.webdriver && !window.JJJSHELFX_FORCE);
  const load = () => { try { return JSON.parse(localStorage.getItem(K) || 'null') || {}; } catch (e) { return {}; } };
  const save = s => { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { } };
  const rid = () => { let s = ''; const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); a.forEach(b => { s += (b % 36).toString(36); }); return s; };
  const st = () => { const s = load(); if (!s.sid) s.sid = rid(); s.items = (s.items || []).filter(x => Date.now() - x.at < KEEP); return s; };

  function send(sku, store, ev) {
    if (off()) return Promise.resolve(false);
    const s = st(); save(s);
    return fetch(URL0 + '/rest/v1/rpc/shelf_log', {
      method: 'POST', keepalive: true,
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Profile': 'jjj', 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_sid: s.sid, p_sku: sku, p_store: store, p_ev: ev })
    }).then(r => r.ok).catch(() => false);
  }
  // 這支手機之前掃過的商品＋門市
  const track = sku => st().items.filter(x => !sku || x.sku === sku);
  const mark = (sku, store, k) => { const s = st(); const it = s.items.find(x => x.sku === sku && x.store === store); if (it) { it[k] = Date.now(); save(s); } };

  // ① 掃描：連結帶 src=shelf
  function onLink() {
    const m = /#p=([a-z0-9_]+)&s=([a-z]+)(?:&[^#]*)?&src=shelf\b/.exec(location.hash);
    if (!m || !SKUS.includes(m[1]) || !STORES.includes(m[2])) return false;
    const s = st(), it = s.items.find(x => x.sku === m[1] && x.store === m[2]);
    if (it) it.at = Date.now(); else s.items.push({ sku: m[1], store: m[2], at: Date.now() });
    save(s); send(m[1], m[2], 'scan'); return true;
  }
  // ③ 回家再看：存起來後 7 天內再打開 App（同一天只記一次）
  function onOpen() {
    const today = new Date().toDateString();
    track().forEach(x => { if (x.save && Date.now() - x.save < REVISIT && Date.now() - x.save > 3600e3 && x.rv !== today) { mark(x.sku, x.store, 'rvAt'); const s = st(); const it = s.items.find(y => y.sku === x.sku && y.store === x.store); it.rv = today; save(s); send(x.sku, x.store, 'revisit'); } });
  }
  // ②④⑤ 存起來、加入購物車、下單或預約：看 App 送出的 /api 寫入成功才記
  const f0 = window.fetch;
  window.fetch = async function (u, o) {
    const r = await f0.apply(this, arguments);
    try {
      const path = String(typeof u === 'string' ? u : (u && u.url) || ''), m = String((o && o.method) || 'GET').toUpperCase();
      if (m === 'POST' && r.ok && /\/api\//.test(path) && track().length) {
        let b = {}; try { b = JSON.parse((o && o.body) || '{}'); } catch (e) { }
        if (/\/api\/home\/picks$/.test(path)) track(b.sku).forEach(x => { mark(x.sku, x.store, 'save'); send(x.sku, x.store, 'save'); });
        else if (/\/api\/cart$/.test(path)) (b.items || []).forEach(i => track(i.sku).forEach(x => { mark(x.sku, x.store, 'cart'); send(x.sku, x.store, 'cart'); }));
        else if (/\/api\/(cart\/checkout|shop\/order|home\/orders|bookings)$/.test(path)) {
          const skus = (b.items || []).map(i => i.sku);
          track().filter(x => skus.includes(x.sku) || x.cart || x.save).forEach(x => { mark(x.sku, x.store, 'order'); send(x.sku, x.store, 'order'); });
        }
      }
    } catch (e) { }
    return r;
  };
  window.JJJSHELFX = { send, track, onLink, onOpen, K };
  if (!onLink()) onOpen();
  addEventListener('hashchange', onLink);
})();
