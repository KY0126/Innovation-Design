// 揪居家｜S93 社群資料的前端快取（store13.js 的 /api/comm）
// s50（發文）、s54b（社群、貼文、留言、有幫助）、s54c／s93c（商品頁評價與討論）、s93（門市「家人提問」）都讀這一份。
// 畫面是同步畫的，所以先把資料抓進快取；每次換畫面最多 3 秒重抓一次，有新資料而且正在看社群相關畫面才重畫。
(function () {
  const J = window.JJJ; if (!J || window.JJJ_LIVE) return;
  const { S } = J;
  const VIEWS = ['cm', 'cmb', 'cmp', 'cmu', 'news', 'newsx', 'x35d', 'esprod', 's93ask', 'a1'];
  const C = { items: [], me: null, t: 0, busy: 0, sig: '' };
  const top = () => S.stack[S.stack.length - 1];
  function load(force) {
    if (!S.me) return Promise.resolve();
    if (C.me !== null && C.me !== S.me.id) { C.items = []; C.sig = ''; C.t = 0; C.me = null; }
    if (C.busy || (!force && Date.now() - C.t < 3000)) return C.p || Promise.resolve();
    C.busy = 1;
    C.p = J.api('/comm').then(d => {
      const items = d.items || [], sig = items.map(i => i.id).join(',');
      const changed = sig !== C.sig; C.items = items; C.sig = sig; C.me = d.me; C.t = Date.now(); C.busy = 0;
      if (changed && VIEWS.includes(top())) { const sc = document.querySelector('#view .scroll'), y = sc ? sc.scrollTop : 0; J.render(); const s2 = document.querySelector('#view .scroll'); if (s2) s2.scrollTop = y; }
    }).catch(() => { C.busy = 0; C.t = Date.now(); });
    return C.p;
  }
  const flat = i => Object.assign({}, i.data, { id: i.id, uid: i.uid, mine: i.mine, name: i.name, role: i.role, staff: i.staff, store: i.store, at: i.at });
  const ago = at => { const t = Date.parse(String(at || '').replace(' ', 'T')); if (!t) return '剛剛'; const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? '剛剛' : m < 60 ? m + ' 分鐘' : m < 1440 ? Math.round(m / 60) + ' 小時' : Math.round(m / 1440) + ' 天'; };
  // 商品鍵：yna＝揪夜安組合包、acw＝冷氣深層清洗、sku:xxx＝線上購物的商品（shop.js 的 JJJSHOP.BY）
  const PROD0 = { yna: { n: '揪夜安組合包', p: '組合價 $3,399 起', img: 'pk/p_nightlight.jpg', attr: 'data-go="x35d"' }, acw: { n: '冷氣深層清洗', p: '單台示範價', img: 'pk/p_doorsensor.jpg', attr: 'data-go="rb"' } };
  const prod = k => { if (PROD0[k]) return PROD0[k]; const m = /^sku:(.+)$/.exec(k || ''), B = window.JJJSHOP && window.JJJSHOP.BY, x = m && B && B[m[1]]; return x ? { n: x.n, p: x.price ? '$' + Number(x.price).toLocaleString() : '', img: x.img, attr: `data-esp="${m[1]}"` } : null; };
  const API = {
    load,
    prod,
    ago,
    posts: () => C.items.filter(i => i.kind === 'post').map(flat).reverse(),
    cms: pid => C.items.filter(i => i.kind === 'cm' && i.post === pid).map(flat),
    helpN: key => C.items.filter(i => i.kind === 'help' && i.post === key).length,
    helped: key => C.items.some(i => i.kind === 'help' && i.post === key && i.mine),
    async add(kind, data, post_id) {
      const r = await J.api('/comm', { method: 'POST', body: { kind, data, post_id } });
      if (r.item) { C.items.push(r.item); C.sig += ',' + r.item.id; }
      return r.item ? flat(r.item) : null;
    },
    async help(key) {
      const on = !API.helped(key), id = 'h' + (S.me && S.me.id) + ':' + key;
      if (on) C.items.push({ id, kind: 'help', post: key, mine: true, data: {} }); else C.items = C.items.filter(i => i.id !== id);
      J.render();
      try { await J.api('/comm/help', { method: 'POST', body: { key } }); } catch (e) { J.toast(e.message); }
      load(1);
    },
  };
  window.JJJCOMM = API;
  (window.JJJHOOKS = window.JJJHOOKS || []).push(() => { if (S.me) load(); });
})();
