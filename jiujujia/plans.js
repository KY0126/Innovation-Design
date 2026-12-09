// 揪居家｜五個場域方案的唯一來源（12/07 S25）：名稱、範圍、圖片、順序、加價。
// 全部服務（family.js x0）、師傅可以接的場域與服務包（svcpk.js）都讀這份；價目仍以 store2.js CATALOG 為準。
(function () {
  const L = [
    { k: 'night', price: '—', n: '揪夜安', s: '臥室、走道、浴室', img: 'home/banners/j0.jpg', add: 0, need: 0 },
    { k: 'food', price: '+200 元／月', n: '揪食光', s: '廚房、餐桌', img: 'home/banners/j1.jpg', add: 200, need: 1 },
    { k: 'tv', price: '+150 元／月', n: '揪團聚', s: '客廳、視訊', img: 'home/banners/j2.jpg', add: 150, need: 1 },
    { k: 'wash', price: '+100 元／月', n: '揪清爽', s: '洗衣陽台', img: 'home/banners/j3.jpg', add: 100, need: 1 },
    { k: 'all', price: '699 元／月', n: '揪全家', s: '四個場域一起｜每月 699 元', img: 'home/banners/j4.jpg', add: 0, need: 1 },
  ];
  window.JJJPLAN = { list: L, find: k => L.find(p => p.k === k || p.n === k) };
})();
