// 揪居家｜揪夜安商品規格（12/20 S117 商品資料補齊；使用者「根據建議實作」）
// 一份資料給商品小卡（card9.js）、擺擺看（bb15.js）、揪心願（stage2.js）與 S117 照片擺放共用，不再各寫一份。
// 尺寸單位公分：w 寬（或長）、h 高、d 深；on 裝在哪；y 建議離地公分（揪夜安建議，不是 AR 量的）；src 資料來源；todo 還沒查到的欄位。
// 商品代號以線上購物（shop.js）為準：床邊呼叫鈴是 callbell；App 內部舊代號 btn 視同 callbell。
(function () {
  const S = {
    light: { w: 17, h: 8.6, d: 3.2, on: '牆面（附固定板）或平放', y: 30, img: 'home/s15/cut_light.png', src: '好市多 IRIS BSL-SMSP 同型號頁', size: '17 × 8.6 × 3.2 公分', how: '平放，或用附的固定板鎖在牆上；建議離地 30 公分', ar: '離地 30 公分' },
    strip: { w: 60, h: 1.5, d: 0.4, roll: 200, on: '門檻前緣', y: 0, img: 'home/s15/cut_strip.png', src: '官網 PHILIPS WiZ 燈帶 2 米（整卷 200 公分，剪成門寬）', size: '整卷 200 公分，剪成門寬約 60 公分', how: '貼在門檻前緣，背膠黏貼', ar: '貼在門檻前緣', todo: ['寬度'] },
    callbell: { w: null, h: null, d: null, on: '床頭牆面', y: 60, img: 'home/s15/cut_callbell.png', src: '官網 KINYO DB-371', size: '待查', how: '貼在床頭牆面，躺著伸手按得到', ar: '床高再加 15 公分', todo: ['尺寸'] },
    mat: { w: 60, h: 1, d: 40, on: '浴室門口地面', y: 0, img: 'home/s15/cut_mat.png', src: '市售同類規格（官網尺寸待查）', size: '60 × 40 公分', how: '直接鋪在浴室門口', ar: '鋪在浴室門口', todo: ['官網尺寸'] },
    rail: { w: 52, h: 8, d: 10, on: '床邊牆面', y: 75, img: 'home/s15/cut_rail.png', src: '官網 手易坊 抗菌防滑超荷重扶手 52cm（壁掛）', size: '長 52 公分', how: '師傅到府鑽孔，鎖在床邊牆面', ar: '握把離地約 75 公分' },
  };
  const key = k => (k === 'btn' ? 'callbell' : k);
  // 呼叫鈴的高度跟著床高：AR 量過床高就用床高再加 15 公分，沒量過用建議值
  const yOf = (k, bedCm) => (key(k) === 'callbell' && +bedCm > 0 ? Math.round(+bedCm + 15) : (S[key(k)] || {}).y);
  window.JJJSPEC = { BY: S, get: k => S[key(k)], key, yOf };
})();
