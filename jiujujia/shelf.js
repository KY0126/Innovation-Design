// 揪居家｜總部後台「店頭商品卡列印」（2026/12/14 使用者同意兩缺口之二）
// 選門市與揪夜安商品，預覽 A4 版面，列印用 window.print。12/21 S121：卡片改成全國電子價卡樣式＋揪揪標章＋「掃我存起來」QR（app.html#p=<sku>&s=<門市>&src=shelf）。
// 價格與商品圖讀線上購物同一份（shop.js 的 JJJSHOP.BY）；QR 連結用目前網址的相對位置，預覽版與正式版都能掃。
// QR 編碼器：repo 內原本的 QR 都是示意圖樣（s61.js、b4.js、stage2.js），掃不起來，所以這裡自寫一個最小編碼器（位元組模式、糾錯 L、版本 1～6），不引入外部套件。
(function () {
  // ---------- QR 編碼（ISO 18004，byte 模式、糾錯 L、版本 1～6） ----------
  const VT = [null, [26, 7, 1, 19], [44, 10, 1, 34], [70, 15, 1, 55], [100, 20, 1, 80], [134, 26, 1, 108], [172, 18, 2, 68]]; // 總碼字、每塊糾錯碼字、區塊數、每塊資料碼字
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]];
  const EXP = [], LOG = [];
  (() => { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  const gmul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  const rsEc = (data, n) => {
    let g = [1]; for (let i = 0; i < n; i++) { const ng = new Array(g.length + 1).fill(0); g.forEach((c, j) => { ng[j] ^= c; ng[j + 1] ^= gmul(c, EXP[i]); }); g = ng; }
    const r = new Array(n).fill(0);
    data.forEach(b => { const f = b ^ r.shift(); r.push(0); if (f) g.slice(1).forEach((c, i) => { r[i] ^= gmul(c, f); }); });
    return r;
  };
  function qrMatrix(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let v = 1; while (v <= 6 && bytes.length > VT[v][2] * VT[v][3] - 2) v++; if (v > 6) return null;
    const [, ecn, nb, dpb] = VT[v], total = nb * dpb, bits = [], put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, total * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0; cw.length < total; p++) cw.push(p % 2 ? 0x11 : 0xec);
    const blocks = [], ecs = []; for (let i = 0; i < nb; i++) { const d = cw.slice(i * dpb, (i + 1) * dpb); blocks.push(d); ecs.push(rsEc(d, ecn)); }
    const all = []; for (let i = 0; i < dpb; i++) blocks.forEach(b => all.push(b[i])); for (let i = 0; i < ecn; i++) ecs.forEach(e => all.push(e[i]));
    const stream = []; all.forEach(b => { for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1); });
    const N = 17 + 4 * v, M = Array.from({ length: N }, () => new Array(N).fill(false)), F = Array.from({ length: N }, () => new Array(N).fill(false));
    const setF = (x, y, d) => { if (x < 0 || y < 0 || x >= N || y >= N) return; M[y][x] = d; F[y][x] = true; };
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); setF(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    for (let i = 0; i < N; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    finder(3, 3); finder(N - 4, 3); finder(3, N - 4);
    const al = ALIGN[v]; al.forEach((cy, i) => al.forEach((cx, j) => { if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const fmt = mask => {
      let d = (1 << 3) | mask, r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) setF(8, i, g(i)); setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8)); for (let i = 9; i < 15; i++) setF(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) setF(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) setF(8, N - 15 + i, g(i)); setF(8, N - 8, true);
    };
    fmt(0);
    let k = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let vert = 0; vert < N; vert++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - vert : vert; if (!F[y][x] && k < stream.length) M[y][x] = stream[k++] === 1; } }
    const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0, (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
    const pen = m => {
      let p = 0; const line = a => { let run = 1; for (let i = 1; i < N; i++) { if (a[i] === a[i - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } };
      for (let y = 0; y < N; y++) { line(m[y]); line(m.map(r => r[y])); }
      for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      const dark = m.reduce((a, r) => a + r.filter(Boolean).length, 0); p += Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10; return p;
    };
    let best = null, bp = 1e9;
    for (let mk = 0; mk < 8; mk++) { const m = M.map(r => r.slice()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MASK[mk](x, y)) m[y][x] = !m[y][x]; const q = pen(m); if (q < bp) { bp = q; best = { m, mk }; } }
    const out = best.m; const save = M.map(r => r.slice()); M.forEach((r, y) => r.forEach((_, x) => { M[y][x] = out[y][x]; })); fmt(best.mk); const res = M.map(r => r.slice()); void save; return res;
  }
  const qrSvg = (text, label) => {
    const m = qrMatrix(text); if (!m) return '';
    const N = m.length, q = 4, cells = []; m.forEach((r, y) => r.forEach((on, x) => { if (on) cells.push(`M${x + q} ${y + q}h1v1h-1z`); }));
    return `<svg viewBox="0 0 ${N + q * 2} ${N + q * 2}" role="img" aria-label="${label || 'QR code'}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${cells.join('')}" fill="#1F1A1A"/></svg>`;
  };

  // ---------- 資料 ----------
  const STORES = [['mz', '高雄民族店'], ['cq', '高雄澄清店'], ['sm', '高雄三民中華店']]; // 代碼與 App 小卡（card9.js STORES）一致
  const BRAND = { light: 'IRIS OHYAMA', strip: 'PHILIPS WiZ', mat: 'KEYTOSS', rail: '手易坊', callbell: 'KINYO' }; // 12/14 依 S59 官網品項；12/21 補 KINYO
  // 12/21 S121 v3.2（使用者「照這樣改」）：照全國電子現有價卡的版面，只加揪揪標章（揪夜安・整套方案）與「掃我存起來，回家隨時看」。
  // 生產地只寫官網查得到的（KINYO 官網：中國）；其他查到前寫「依外包裝標示」，不猜。
  const TAG = {
    light: { cat: '感應夜燈', main: '免配線', m: 'BSL-SMSP', mf: 'IRIS OHYAMA', sp: '臥室到浴室的夜路', ft: '人體感應自動亮燈｜高亮、低亮兩段調光｜乾電池供電，免配線' },
    callbell: { cat: '呼叫鈴', main: '免配線', m: 'DB-371', mf: '耐嘉股份有限公司', org: '中國', sp: '床頭伸手按得到', ft: '按一下，家人那頭響｜32 首鈴聲可選｜電池式，免接線' },
    rail: { cat: '居家安全', main: '含安裝', m: '5132-93', mf: '手易坊', sp: '床邊起身扶一把', ft: '抗菌表層、防滑握持｜耐腐蝕、耐重｜師傅到府鑽孔固定' },
    strip: { cat: '燈條/燈帶', main: '2米', m: 'PW001', mf: '昕諾飛（Signify）', sp: '照亮浴室門檻' },
    mat: { cat: '止滑墊', main: '免黏', m: 'P5600', mf: '詰朵斯國際', sp: '浴室門口不滑倒', ft: 'SGS 無毒認證｜可自然分解｜親膚止滑' }
  };
  // Code 128B 條碼（商品編號），表格取自 Code 128 規格的 107 個符號
  const C128 = '1cc,19o,19i,wo,wc,uk,y0,xw,v8,18o,18k,17o,13w,yk,y6,158,z0,yu,19u,198,18u,1d0,19w,1gu,1fw,1f0,1eu,1gk,1f8,1f6,1co,1c6,186,108,uw,ue,13c,vc,v6,1ag,17s,17m,14o,13i,vi,15k,152,vq,1h2,1am,17y,1d4,1cy,1da,1g8,1fq,1ee,1go,1gi,1ei,1h6,18i,1hm,10w,zw,xc,w6,to,ti,13k,138,y8,xu,tw,tu,176,18w,1iy,178,vu,118,xo,wu,15w,z8,z6,1ic,1hw,1hu,1cu,1di,1iu,12w,10e,v2,160,15u,1ig,1ia,15q,166,1ge,1im,1ac,1ao,1b0'.split(',').map(x => parseInt(x, 36).toString(2));
  const code128 = text => {
    const v = String(text).split('').map(ch => ch.charCodeAt(0) - 32).filter(n => n >= 0 && n < 95);
    const sum = v.reduce((a, n, i) => a + n * (i + 1), 104) % 103;
    return [104, ...v, sum].map(n => C128[n]).join('') + '1100011101011';
  };
  const barSvg = text => {
    const b = code128(text), q = 10, W = b.length + q * 2; let d = '';
    for (let i = 0; i < b.length; i++) if (b[i] === '1') { let j = i; while (b[j + 1] === '1') j++; d += `M${i + q} 0h${j - i + 1}v40h-${j - i + 1}z`; i = j; }
    return `<svg viewBox="0 0 ${W} 40" preserveAspectRatio="none" role="img" aria-label="條碼 ${esc(text)}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  };
  const SH = () => window.JJJSHOP || { BY: {}, NIGHT: { items: [] } };
  const items = () => SH().NIGHT.items.map(x => SH().BY[x.sku]).filter(Boolean);
  const $ = n => '$' + Number(n || 0).toLocaleString('en-US');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MEM = { stores: ['mz'], skus: null }, st = () => MEM; // 選擇狀態只在這個頁面裡，不存資料庫
  const pickedSkus = () => { const s = st(); return s.skus || items().map(p => p.sku); };
  const base = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'app.html';
  const linkOf = (sku, store) => base() + '#p=' + sku + '&s=' + store + '&src=shelf'; // src=shelf：之後統計店頭掃碼用
  const cards = () => { const L = []; STORES.filter(([c]) => st().stores.includes(c)).forEach(([c, n]) => pickedSkus().forEach(k => { const p = SH().BY[k]; if (p) L.push({ p, c, n }); })); return L; };
  const PER = 8; // A4 一頁 2 欄 4 列
  const SEAL = 'icon-512.png';
  const card = ({ p, c, n }) => {
    const u = linkOf(p.sku, c), t = TAG[p.sku] || {}, ft = String(t.ft || p.ft || '').split('｜').slice(0, 3);
    return `<div class="shc" data-shc="${esc(p.sku)}" data-link="${esc(u)}" data-store="${esc(c)}"><div class="sht">
    <div class="sth"><b>${esc(t.cat || '')}</b><em>${esc(t.main || '')}</em></div>
    <div class="stb"><div class="stseal"><div class="stc"><img src="${SEAL}" alt="揪揪"></div><b>揪夜安・整套方案</b></div>
      <div class="stbr">${esc(BRAND[p.sku] || p.n)}</div>
      <div class="stinfo">型號：${esc(t.m || '')}<br>製造商：${esc(t.mf || BRAND[p.sku] || '')}<br>生產地：${esc(t.org || '依外包裝標示')}</div>
      <div class="stft">${ft.map(esc).join('<br>')}</div>
      <div class="stjj"><b>揪夜安</b>${esc(t.sp || '')}</div>
      <div class="stbc">${barSvg(p.no || p.sku)}<div class="stsku">SKU ${esc(p.no || p.sku)}</div></div>
      <div class="shp"><small>NT$</small>${Number(p.price || 0).toLocaleString('en-US')}</div></div>
    <div class="stbt"><div class="stdis">消費前請閱說明書<br>正確與否請洽門市店員<br><span>${esc(n)}</span></div>
      <div class="shq">${qrSvg(u, '店頭商品卡 QR code：' + p.n)}</div>
      <div class="stcta">掃我存起來，<br>回家隨時看</div>
      <div class="stlogo">全國電子</div></div></div></div>`;
  };
  // ---------- 12/21 S121-2 成效（使用者選「照這樣改，真實紀錄存雲端」）：同一頁分「列印／成效」，成效分「模擬上線／真實紀錄」 ----------
  // 模擬上線：次數是模擬的，金額＝官網實際價 × 模擬下單數；真實紀錄：讀雲端 jjj.shelf_stats（只回彙總，App 的 shelfx.js 記錄）
  const EVS = [['scan', '掃描'], ['save', '存起來'], ['revisit', '回家再看'], ['cart', '加入購物車'], ['order', '下單或預約']];
  const SIM = { days: 30, scans: 1284, total: { scan: 1284, save: 402, revisit: 236, cart: 131, order: 88 },
    store: { mz: { scan: 612, save: 198, order: 45 }, cq: { scan: 401, save: 121, order: 27 }, sm: { scan: 271, save: 83, order: 16 } },
    sku: { light: { scan: 488, save: 171, order: 39 }, mat: { scan: 302, save: 88, order: 22 }, callbell: { scan: 215, save: 71, order: 14 }, rail: { scan: 159, save: 44, order: 8 }, strip: { scan: 120, save: 28, order: 5 } },
    daily: [30, 42, 38, 55, 80, 95, 60, 35, 40, 48, 52, 85, 100, 66] };
  const REAL = { d: null, busy: false, err: '' };
  const SB = { url: 'https://mmownoqzrhvgguxpukgl.supabase.co', key: 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_' };
  async function loadReal(force) {
    if (REAL.busy || (REAL.d && !force)) return; REAL.busy = true; REAL.err = '';
    try {
      const r = await fetch(SB.url + '/rest/v1/rpc/shelf_stats', { method: 'POST', headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Profile': 'jjj', 'Content-Type': 'application/json' }, body: JSON.stringify({ p_days: 30 }) });
      if (!r.ok) throw new Error(String(r.status)); REAL.d = await r.json();
    } catch (e) { REAL.err = '讀不到雲端紀錄，請稍後再試'; }
    REAL.busy = false; if (window.JJJSHELF.rerender) window.JJJSHELF.rerender();
  }
  const n0 = v => Number(v || 0), pct = (a, b) => (b ? Math.round(a * 100 / b) + '%' : '—'), fmtN = v => n0(v).toLocaleString('en-US');
  const perf = () => {
    const s = st(), sim = s.perf !== 'real';
    if (!sim && !REAL.d && !REAL.err) { loadReal(); return perfShell(s, '<div class="panel pb c-mu" data-shperfload>讀取雲端紀錄中…</div>'); }
    if (!sim && REAL.err) return perfShell(s, `<div class="panel pb">${esc(REAL.err)} <button class="b" data-shreload>重新整理</button></div>`);
    const D = sim ? SIM : REAL.d, T = D.total || {}, price = k => n0((SH().BY[k] || {}).price);
    const money = Object.entries(D.sku || {}).reduce((a, [k, v]) => a + n0(v.order) * price(k), 0);
    const kp = (t, v, i) => `<div class="shk"><small>${t}</small><b>${v}</b><i>${i}</i></div>`;
    const kpis = `<div class="shkpi">${kp('掃描次數', fmtN(D.scans), '門市顧客掃店頭商品卡')}${kp('存起來', fmtN(T.save), '掃描後按「存到我家」｜' + pct(n0(T.save), n0(T.scan)))}${kp('回家再看', fmtN(T.revisit), '存起來後 7 天內再打開｜' + pct(n0(T.revisit), n0(T.save)))}${kp('下單或預約', fmtN(T.order), '線上購物或預約安裝｜' + pct(n0(T.order), n0(T.save)))}${kp('帶來金額', '$' + fmtN(money), '官網實際價 × ' + (sim ? '模擬' : '實際') + '筆數')}</div>`;
    const top = Math.max(1, n0(T.scan));
    const fun = EVS.map(([k, t], i) => `<div class="shfr" data-shfn="${k}"><span>${t}</span><div class="shbar"><i style="width:${Math.max(n0(T[k]) ? 2 : 0, Math.round(n0(T[k]) * 100 / top))}%"></i></div><span>${fmtN(T[k])}${i ? '（' + pct(n0(T[k]), n0(T[EVS[i - 1][0]])) + '）' : ''}</span></div>`).join('');
    const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5 + 8 * 36e5); days.push(d.toISOString().slice(0, 10)); }
    const dv = sim ? D.daily : days.map(d => n0((D.daily || {})[d])), dm = Math.max(1, ...dv);
    const spark = `<div class="shsp">${dv.map((v, i) => `<i title="${days[i]}：${v}" style="height:${Math.max(v ? 4 : 1, Math.round(v * 100 / dm))}%"></i>`).join('')}</div>`;
    const row = (name, v) => `<tr><td>${esc(name)}</td><td class="r">${fmtN(v.scan)}</td><td class="r">${fmtN(v.save)}</td><td class="r">${fmtN(v.order)}</td></tr>`;
    const stT = STORES.map(([c, n]) => row(n, (D.store || {})[c] || {})).join('');
    const skL = items().map(p => [p, (D.sku || {})[p.sku] || {}]).sort((a, b) => n0(b[1].scan) - n0(a[1].scan));
    const best = skL.slice().sort((a, b) => n0(b[1].save) - n0(a[1].save))[0];
    const skT = skL.map(([p, v]) => row(`${BRAND[p.sku] || ''} ${(TAG[p.sku] || {}).cat || p.n}`.trim() + (best && best[0] === p && n0(v.save) ? '｜最多人存' : ''), v)).join('');
    const empty = !sim && !n0(D.scans) ? '<div class="c-mu" style="font-size:13px;margin-top:8px">還沒有人掃店頭商品卡。卡片印出貼到門市後，掃描會出現在這裡。</div>' : '';
    return perfShell(s, `<div class="panel pb" data-shperf="${sim ? 'sim' : 'real'}">${kpis}${empty}</div>
      <div class="shg2"><div class="panel pb"><div class="ph" style="padding:0 0 8px">從掃描到下單 <span><small>括號是上一步的轉換率</small></span></div><div class="shfn">${fun}</div>
        <div class="ph" style="padding:14px 0 4px">每天掃描次數 <span><small>近 14 天</small></span></div>${spark}</div>
      <div class="panel pb"><div class="ph" style="padding:0 0 8px">各門市、各商品</div><table class="shtb"><tr><th>門市</th><th class="r">掃描</th><th class="r">存起來</th><th class="r">下單或預約</th></tr>${stT}</table>
        <table class="shtb" style="margin-top:12px"><tr><th>商品</th><th class="r">掃描</th><th class="r">存起來</th><th class="r">下單或預約</th></tr>${skT}</table></div></div>`);
  };
  const perfShell = (s, body) => `<div class="panel pb"><div class="ph" style="padding:0 0 10px">店頭商品卡成效 <span><small>近 30 天｜所有門市${s.perf === 'real' ? '｜只算真的有人掃店頭 QR' : '｜次數是模擬的，金額用官網實際價格'}</small></span></div>
    <div class="shseg" role="group" aria-label="資料來源"><button type="button" data-shperfseg="sim" aria-pressed="${s.perf !== 'real'}">模擬上線</button><button type="button" data-shperfseg="real" aria-pressed="${s.perf === 'real'}">真實紀錄</button></div></div>${body}`;
  const tabs = s => `<div class="shtabs" role="tablist"><button type="button" role="tab" data-shtab="print" aria-selected="${s.tab !== 'perf'}">列印</button><button type="button" role="tab" data-shtab="perf" aria-selected="${s.tab === 'perf'}">成效</button></div>`;
  const view = () => {
    if (!SH().NIGHT.items.length) return '<div class="panel pb c-mu">商品資料載入中…</div>';
    if (st().tab === 'perf') return tabs(st()) + perf();
    return tabs(st()) + viewPrint();
  };
  const viewPrint = () => {
    const s = st(), L = cards(), pages = []; for (let i = 0; i < L.length; i += PER) pages.push(L.slice(i, i + PER));
    const chk = (name, val, on, text) => `<label class="shl"><input type="checkbox" data-sh${name}="${esc(val)}" ${on ? 'checked' : ''}> ${esc(text)}</label>`;
    return `<div class="panel shctl"><div class="ph">店頭商品卡列印 <span><small>總部印給門市貼在展示架上，掃 QR 就能看商品小卡</small></span></div><div class="pb">
      <div class="shg"><b>門市</b>${STORES.map(([c, n]) => chk('st', c, s.stores.includes(c), n)).join('')}</div>
      <div class="shg"><b>商品（揪夜安）</b>${items().map(p => chk('sk', p.sku, pickedSkus().includes(p.sku), p.n.replace(/（.*$/, ''))).join('')}</div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="b pri" data-shprint="1" ${L.length ? '' : 'disabled'}>列印</button><span class="c-mu" id="shn" style="font-size:13px">共 ${L.length} 張，${pages.length} 頁（A4，每頁 ${PER} 張）</span></div></div></div>
    <div class="shsheet" id="shsheet" aria-label="A4 預覽">${L.length ? pages.map((pg, i) => `<div class="shpage" data-shpage="${i + 1}">${pg.map(card).join('')}</div>`).join('') : '<div class="panel pb c-mu">請至少選一間門市與一項商品。</div>'}</div>`;
  };
  window.JJJSHELF = { qrMatrix, qrSvg, linkOf, view, cards, code128, TAG, SIM, REAL, loadReal };

  // ---------- 事件 ----------
  document.addEventListener('change', e => {
    const a = e.target.closest('[data-shst],[data-shsk]'); if (!a) return;
    const s = st(); const v = a.dataset.shst || a.dataset.shsk;
    if (a.dataset.shst) s.stores = STORES.map(x => x[0]).filter(c => c === v ? a.checked : s.stores.includes(c));
    else { const cur = pickedSkus(); s.skus = items().map(p => p.sku).filter(k => k === v ? a.checked : cur.includes(k)); }
    if (window.JJJSHELF.rerender) window.JJJSHELF.rerender(); // admin.html 把 hqRender 掛進來（它在立即函式裡，不是全域）
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-shprint]')) return window.print();
    const t = e.target.closest('[data-shtab],[data-shperfseg],[data-shreload]'); if (!t) return;
    const s = st();
    if (t.dataset.shtab) s.tab = t.dataset.shtab; else if (t.dataset.shperfseg) s.perf = t.dataset.shperfseg; else { REAL.d = null; REAL.err = ''; }
    if (window.JJJSHELF.rerender) window.JJJSHELF.rerender();
  });

  // ---------- 畫面與列印樣式 ----------
  const css = document.createElement('style'); css.textContent = `
.shtabs{display:flex;gap:8px;margin:0 0 12px}.shtabs button,.shseg button{font:inherit;cursor:pointer;min-height:36px}
.shtabs button{padding:6px 18px;border-radius:999px;background:#fff;border:1px solid #DDD5D0}.shtabs button[aria-selected=true]{background:#1F1A1A;color:#fff;border-color:#1F1A1A}
.shseg{display:inline-flex;border:1px solid #DDD5D0;border-radius:8px;overflow:hidden}.shseg button{border:0;background:#fff;padding:6px 14px}.shseg button[aria-pressed=true]{background:#C63B78;color:#fff}
.shkpi{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.shk{border:1px solid #EEE7E2;border-radius:10px;padding:12px 14px;min-width:0}.shk small{color:#7A736D;font-size:13px}.shk b{display:block;font-size:26px;margin-top:4px}.shk i{font-style:normal;font-size:12px;color:#7A736D}
.shg2{display:grid;grid-template-columns:1.3fr 1fr;gap:16px;margin-top:16px}.shfn{display:flex;flex-direction:column;gap:8px}.shfr{display:grid;grid-template-columns:96px 1fr 104px;align-items:center;gap:10px;font-size:14px}
.shbar{height:20px;background:#F1ECE9;border-radius:6px;overflow:hidden}.shbar i{display:block;height:100%;background:#C63B78;border-radius:6px}
.shsp{display:flex;align-items:flex-end;gap:5px;height:90px;margin-top:6px}.shsp i{flex:1;background:#E8B5CC;border-radius:3px 3px 0 0}
.shtb{width:100%;border-collapse:collapse;font-size:14px}.shtb th{color:#7A736D;font-weight:500;text-align:left;border-bottom:1px solid #E5DED9;padding:6px}.shtb td{padding:6px;border-bottom:1px solid #F1ECE9}.shtb .r{text-align:right}
@media (max-width:900px){.shkpi{grid-template-columns:repeat(2,minmax(0,1fr))}.shg2{grid-template-columns:1fr}}
.shg{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin-bottom:10px}.shg>b{min-width:96px}.shl{display:inline-flex;gap:6px;align-items:center;font-size:14px;cursor:pointer;min-height:32px}
.shsheet{display:flex;flex-direction:column;gap:14px;align-items:center}
.shpage{width:210mm;min-height:297mm;background:#fff;color:#1F1A1A;border:1px solid var(--line,#ddd);box-shadow:0 1px 4px rgba(0,0,0,.08);padding:10mm;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:66mm;gap:4mm;box-sizing:border-box;max-width:100%}
.shc{position:relative;overflow:hidden;break-inside:avoid;border-radius:2mm}
.sht{position:absolute;left:50%;top:50%;width:1000px;height:720px;margin:-360px 0 0 -500px;transform:scale(.345);transform-origin:50% 50%;background:#fff;color:#111;border:14px solid #C63B78;border-radius:46px;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;font-family:"Noto Sans TC","Microsoft JhengHei",sans-serif} /* 12/21 S121：卡片照 1000×720 設計，縮成約 91×66mm */
.sth{flex:none;height:96px;background:#C63B78;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 36px}.sth b{font-size:56px;font-weight:900}.sth em{font-style:normal;font-size:54px;font-weight:900}
.stb{flex:1;display:grid;grid-template-columns:330px 1fr;grid-template-rows:auto auto auto 1fr;column-gap:18px;padding:16px 34px 0 38px;position:relative;min-height:0}
.stbr{grid-column:1/-1;font-size:64px;font-weight:900;line-height:1;letter-spacing:2px;padding-right:190px;white-space:nowrap;overflow:hidden}
.stseal{position:absolute;right:30px;top:33px;width:170px;text-align:center} /* 上緣對齊商品名稱（12/21 使用者） */
.stseal .stc{width:140px;height:140px;margin:0 auto;border-radius:50%;background:#fff;border:6px solid #C63B78;overflow:hidden;box-shadow:0 0 0 3px #fff,0 0 0 5px #C63B78;display:flex;align-items:center;justify-content:center}.stseal img{width:140px;height:140px;display:block}
.stseal b{display:inline-block;margin-top:8px;background:#C63B78;color:#fff;font-size:19px;border-radius:14px;padding:3px 12px;white-space:nowrap}
.stinfo,.stft{font-size:24px;line-height:1.5;margin-top:10px}.stft{max-width:300px}
.stjj{grid-column:1/-1;margin:10px 0 6px;display:flex;align-items:center;gap:10px;font-size:22px;border:2px solid #C63B78;border-radius:10px;padding:4px 12px;width:max-content;max-width:100%}.stjj b{background:#C63B78;color:#fff;border-radius:6px;padding:0 10px}
.stbc{display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:8px}.stbc svg{width:300px;height:56px;display:block}.stsku{font-family:"Courier New",monospace;font-weight:900;font-size:24px;letter-spacing:2px;margin-top:2px}
.sht .shp{display:flex;align-items:flex-end;justify-content:flex-end;padding:0 10px 8px 0;color:#D4003C;font-weight:900;font-size:80px;line-height:1}.sht .shp small{font-size:38px;margin:0 10px 8px 0}
.stbt{flex:none;height:178px;border-top:2px solid #999;margin:0 34px;display:grid;grid-template-columns:270px 166px 1fr 190px;align-items:center;gap:14px}
.stdis{font-size:20px;line-height:1.5}.stdis span{color:#6B6560}
.sht .shq svg{width:166px;height:166px;display:block}
.stcta{font-size:27px;font-weight:900;line-height:1.35;white-space:nowrap}
.stlogo{color:#C8102E;font-size:38px;font-weight:900;letter-spacing:4px;text-align:right;white-space:nowrap}
@page{size:A4;margin:0}
@media print{
 html,body{background:#fff!important;height:auto}
 .side,.top,#alerts,.shctl,.shtabs,.subt,#drawer,.drawer,#webDemo,#gate,#bellPop,#swPop,#gtip,.tour,#pv,.tabs{display:none!important}
 .app{display:block!important}.main,main,#view{display:block!important;padding:0!important;margin:0!important}
 .shsheet{display:block}.shpage{border:0;box-shadow:0 0 0;margin:0;page-break-after:always;break-after:page;width:210mm;height:297mm;min-height:0}.shpage:last-child{page-break-after:auto;break-after:auto}
}`; document.head.appendChild(css);
})();
