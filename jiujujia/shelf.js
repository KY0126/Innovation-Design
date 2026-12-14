// 揪居家｜總部後台「店頭商品卡列印」（2026/12/14 使用者同意兩缺口之二）
// 選門市與揪夜安商品，預覽 A4 版面，每張卡有商品圖、名稱、品牌、價格與 QR code（app.html#p=<sku>&s=<門市>），列印用 window.print。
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
  const BRAND = { light: 'IRIS OHYAMA', strip: 'PHILIPS WiZ', mat: 'KEYTOSS', rail: '手易坊' }; // 12/14 依 S59 官網品項；沒有品牌的不顯示
  const SH = () => window.JJJSHOP || { BY: {}, NIGHT: { items: [] } };
  const items = () => SH().NIGHT.items.map(x => SH().BY[x.sku]).filter(Boolean);
  const $ = n => '$' + Number(n || 0).toLocaleString('en-US');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MEM = { stores: ['mz'], skus: null }, st = () => MEM; // 選擇狀態只在這個頁面裡，不存資料庫
  const pickedSkus = () => { const s = st(); return s.skus || items().map(p => p.sku); };
  const base = () => location.origin + location.pathname.replace(/[^/]*$/, '') + 'app.html';
  const linkOf = (sku, store) => base() + '#p=' + sku + '&s=' + store;
  const cards = () => { const L = []; STORES.filter(([c]) => st().stores.includes(c)).forEach(([c, n]) => pickedSkus().forEach(k => { const p = SH().BY[k]; if (p) L.push({ p, c, n }); })); return L; };
  const PER = 8; // A4 一頁 2 欄 4 列
  const card = ({ p, c, n }) => { const u = linkOf(p.sku, c); return `<div class="shc" data-shc="${esc(p.sku)}" data-link="${esc(u)}">
    <div class="shi" style="background-image:url(${esc(p.img)})" role="img" aria-label="${esc(p.n)}"></div>
    <div class="shb"><small>${esc(BRAND[p.sku] || '')}</small><b>${esc(p.n)}</b><div class="shp">${$(p.price)}</div><small>${esc(n)}</small></div>
    <div class="shq">${qrSvg(u, '商品小卡 QR code：' + p.n)}<small>掃描看商品與價格</small></div></div>`; };
  const view = () => {
    if (!SH().NIGHT.items.length) return '<div class="panel pb c-mu">商品資料載入中…</div>';
    const s = st(), L = cards(), pages = []; for (let i = 0; i < L.length; i += PER) pages.push(L.slice(i, i + PER));
    const chk = (name, val, on, text) => `<label class="shl"><input type="checkbox" data-sh${name}="${esc(val)}" ${on ? 'checked' : ''}> ${esc(text)}</label>`;
    return `<div class="panel shctl"><div class="ph">店頭商品卡列印 <span><small>總部印給門市貼在展示架上，掃 QR 就能看商品小卡</small></span></div><div class="pb">
      <div class="shg"><b>門市</b>${STORES.map(([c, n]) => chk('st', c, s.stores.includes(c), n)).join('')}</div>
      <div class="shg"><b>商品（揪夜安）</b>${items().map(p => chk('sk', p.sku, pickedSkus().includes(p.sku), p.n.replace(/（.*$/, ''))).join('')}</div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="b pri" data-shprint="1" ${L.length ? '' : 'disabled'}>列印</button><span class="c-mu" id="shn" style="font-size:13px">共 ${L.length} 張，${pages.length} 頁（A4，每頁 ${PER} 張）</span></div></div></div>
    <div class="shsheet" id="shsheet" aria-label="A4 預覽">${L.length ? pages.map((pg, i) => `<div class="shpage" data-shpage="${i + 1}">${pg.map(card).join('')}</div>`).join('') : '<div class="panel pb c-mu">請至少選一間門市與一項商品。</div>'}</div>`;
  };
  window.JJJSHELF = { qrMatrix, qrSvg, linkOf, view, cards };

  // ---------- 事件 ----------
  document.addEventListener('change', e => {
    const a = e.target.closest('[data-shst],[data-shsk]'); if (!a) return;
    const s = st(); const v = a.dataset.shst || a.dataset.shsk;
    if (a.dataset.shst) s.stores = STORES.map(x => x[0]).filter(c => c === v ? a.checked : s.stores.includes(c));
    else { const cur = pickedSkus(); s.skus = items().map(p => p.sku).filter(k => k === v ? a.checked : cur.includes(k)); }
    if (window.JJJSHELF.rerender) window.JJJSHELF.rerender(); // admin.html 把 hqRender 掛進來（它在立即函式裡，不是全域）
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-shprint]')) window.print(); });

  // ---------- 畫面與列印樣式 ----------
  const css = document.createElement('style'); css.textContent = `
.shg{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin-bottom:10px}.shg>b{min-width:96px}.shl{display:inline-flex;gap:6px;align-items:center;font-size:14px;cursor:pointer;min-height:32px}
.shsheet{display:flex;flex-direction:column;gap:14px;align-items:center}
.shpage{width:210mm;min-height:297mm;background:#fff;color:#1F1A1A;border:1px solid var(--line,#ddd);box-shadow:0 1px 4px rgba(0,0,0,.08);padding:10mm;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:66mm;gap:4mm;box-sizing:border-box;max-width:100%}
.shc{display:flex;gap:3mm;border:1px dashed #b9b2ac;border-radius:3mm;padding:3mm;overflow:hidden;break-inside:avoid}
.shi{flex:none;width:30mm;height:100%;background:#F4F2F0 center/cover no-repeat;border-radius:2mm}
.shc .shb{flex:1;min-width:0;display:flex;flex-direction:column;gap:1.5mm}.shc .shb small,.shc .shq small{color:#6B6560;font-size:9pt}.shc .shb b{font-size:11pt;line-height:1.35}.shc .shp{font-size:18pt;font-weight:800;color:#D4003C;margin-top:auto} /* 12/15 只套在商品小卡 .shc 裡：原本全域 .shb／.shp 和後台頂列按鈕撞名，通知、帳號按鈕被放大 */
.shc .shq{flex:none;width:28mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1mm}.shc .shq svg{width:28mm;height:28mm}
@page{size:A4;margin:0}
@media print{
 html,body{background:#fff!important;height:auto}
 .side,.top,#alerts,.shctl,.subt,#drawer,.drawer,#webDemo,#gate,#bellPop,#swPop,#gtip,.tour,#pv,.tabs{display:none!important}
 .app{display:block!important}.main,main,#view{display:block!important;padding:0!important;margin:0!important}
 .shsheet{display:block}.shpage{border:0;box-shadow:0 0 0;margin:0;page-break-after:always;break-after:page;width:210mm;height:297mm;min-height:0}.shpage:last-child{page-break-after:auto;break-after:auto}
 .shc{border:1px dashed #999}
}`; document.head.appendChild(css);
})();
