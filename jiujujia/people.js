// 人物與角色頭像的唯一來源（12/07 B、E）：App、企業平台、門市店員端都讀這份
// 名字或 email 都能查；沒有照片的人回傳空字串，畫面才用文字頭像
(function () {
  const P = [
    // 家庭
    { n: '陳小姐', e: 'chen@example.com', av: 'chen', role: '家人（管理者）' },
    { n: '林媽媽', e: 'elder@example.com', av: 'grandma', role: '長輩' },
    { n: '李小姐', e: 'li@example.com', av: 'li', role: '家人' },
    { n: '小安', e: 'amb@example.com', av: 'sis', role: '家人（女兒，大學生）' },
    { n: '陳先生', av: 'bro', role: '第二聯絡人' },
    { n: '王阿姨', av: 'wang', role: '就近聯絡人' },
    { n: '黃先生', e: 'huang@example.com', av: 'huang', role: '家人' },
    // 門市與師傅
    { n: '王小明', e: 'advisor@example.com', av: 'advisor', role: '門市店員', alias: ['小明店員', '小明'] },
    { n: '阿哲店員', av: 'clerk_zhang', role: '門市店員' },
    { n: '吳師傅', e: 'tech@example.com', av: 'tech', role: '師傅' },
    { n: '陳師傅', av: 'tech2', role: '師傅' },
    { n: '林師傅', av: 'tech3', role: '師傅' },
    { n: '林店長', e: 'store.mgr@example.com', av: 'clerk_lin', role: '門市主管' },
    { n: '張經理', e: 'manager@example.com', av: 'boss', role: '總部' },
    { n: '王主任', e: 'biz@example.com', av: 'biz', role: '商用客戶' },
  ];
  // 角色（不是真人）：揪揪與 LINE 官方帳號，名稱照 LINE 已上線的寫法
  const R = {
    jiujiu: { n: '揪揪｜AI 顧問', full: '全國電子 AI 顧問揪揪', src: 'home/jiujiu_ai.png' },
    lineoa: { n: '揪居家｜五子登科', id: '@071iyyoa', src: 'home/line_oa.jpg' },
  };
  const find = k => { if (!k) return null; k = String(k).trim(); return P.find(p => p.e === k || p.n === k || (p.alias || []).includes(k)) || null; };
  const av = k => { const p = find(k); return p ? 'home/av/' + p.av + '.png' : ''; };
  const key = k => { const p = find(k); return p ? p.av : ''; };
  const name = k => { const p = find(k); return p ? p.n : (k || ''); };
  // 頭像 HTML：有照片用照片，沒有用文字頭像（同一個圓框樣式）
  const img = (k, size, cls) => { const s = size || 40, a = av(k), nm = name(k); return a ? `<img class="jpav${cls ? ' ' + cls : ''}" src="${a}" alt="${nm}" width="${s}" height="${s}" style="width:${s}px;height:${s}px">` : `<span class="jpav jptx${cls ? ' ' + cls : ''}" aria-hidden="true" style="width:${s}px;height:${s}px;font-size:${Math.round(s * .42)}px">${String(nm).slice(0, 1)}</span>`; };
  const role = (r, size) => { const x = R[r], s = size || 40; return `<img class="jpav${r === 'jiujiu' ? ' jpjj' : ''}" src="${x.src}" alt="${x.n}" width="${s}" height="${s}" style="width:${s}px;height:${s}px">`; };
  window.JJJP = { list: P, roles: R, find, av, key, name, img, role };
  const css = document.createElement('style');
  css.textContent = '.jpav{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:50%;object-fit:cover;background:#fff;box-shadow:0 0 0 1px #EDE7E2;vertical-align:middle}.jptx{background:#C42D5A;color:#fff;font-weight:700;line-height:1}.jpjj,.aim img,.agav{object-fit:contain;background:#FFF4D9;object-view-box:inset(8% 13.5% 19% 13.5%)}';
  (document.head || document.documentElement).appendChild(css);
})();
