// 揪居家｜S129「放進自家照片」的空間計算與畫面（2026/12/23 使用者「照這樣改」示意 S128 v1 第 ③ 項；編號改 S129）
// 用走道兩邊牆腳＋走道寬，推回地板和兩面側牆在照片裡的位置：地墊平鋪、夜燈與扶手貼牆、夜間的光照在牆和地板上
// 只在手機裡用 canvas 計算，不上傳、不下載模型。長度單位公分；座標 x 右、y 離地、z 往前。純數學有單元測試（tests/unit/phgeo.test.mjs）
export const FOCAL = 0.75;             // 手機主鏡頭（約 26 mm）焦距 ÷ 照片長邊；裁切過的照片會有誤差
export const ZMIN = 60, ZMAX = 600;    // 商品離鏡頭最近、最遠（公分）
export const FLOOR = ['mat', 'strip'], LIT = ['light', 'strip'];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// 走道兩條牆腳線的交會點（消失點）：在照片上找「兩條線都壓在明顯邊緣上」的位置；找不到就回 null
// gray：w×h 的亮度（0～255）；a、b：使用者點的兩個牆腳（0～1）
export function findVP(gray, w, h, a, b) {
  const G = (x, y) => gray[cl(y | 0, 0, h - 1) * w + cl(x | 0, 0, w - 1)];
  const line = (px, py, qx, qy) => { // 這條線上有多少比例的點兩側亮度差很多
    const dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 1.6, ny = dx / L * 1.6; let s = 0, n = 0;
    for (let t = -.35; t <= .62; t += .03) { const x = px + dx * t, y = py + dy * t; if (x < 1 || y < 1 || x > w - 2 || y > h - 2) continue; n++; const m = G(x, y), u = G(x + nx, y + ny), v = G(x - nx, y - ny); s += Math.min(1, Math.max(Math.abs(u - v), Math.abs(u - m), Math.abs(v - m)) / 40); }
    return n > 10 ? s / n : 0;
  };
  const [l, r] = a[0] <= b[0] ? [a, b] : [b, a], y0 = (l[1] + r[1]) / 2, off = [0, -.006, .006, -.012, .012, -.018, .018, -.026, .026, -.034, .034], W = r[0] - l[0];
  if (W < .15) return null;
  let best = null;
  for (let vy = Math.max(.12, y0 - .62); vy <= y0 - .16; vy += .01) for (let vx = l[0] + W * .12; vx <= r[0] - W * .12; vx += .01) {
    let sl = 0, sr = 0, ol = 0, or = 0;
    for (const o of off) { const k = 1 - Math.abs(o) * 2, u = line((l[0] + o) * w, l[1] * h, vx * w, vy * h) * k, v = line((r[0] + o) * w, r[1] * h, vx * w, vy * h) * k; if (u > sl) { sl = u; ol = o; } if (v > sr) { sr = v; or = o; } }
    const s = Math.min(sl, sr); if (!best || s > best.score) best = { x: vx, y: vy, score: s, l: [l[0] + ol, l[1]], r: [r[0] + or, r[1]] };
  }
  return best && best.score >= .5 ? best : null;
}

// 走道盡頭（門檻）在照片多高的位置（0～1）：沿兩條牆腳線往裡走，到線斷掉的地方，再對到最近的一條橫線；找不到回 null
export function findEnd(gray, w, h, vp) {
  if (!vp) return null; const G = (x, y) => gray[cl(Math.round(y), 0, h - 1) * w + cl(Math.round(x), 0, w - 1)];
  const y0 = (vp.l[1] + vp.r[1]) / 2 * h, vy = vp.y * h, at = (e, y) => (vp.x + (e[0] - vp.x) * (y - vy) / (e[1] * h - vy)) * w;
  const side = (e, y) => { let a = 255, b = 0; for (let d = -4; d <= 4; d++) { const v = G(at(e, y) + d, y); a = Math.min(a, v); b = Math.max(b, v); } return b - a; };
  const lo = vy + (y0 - vy) * .18, base = [vp.l, vp.r].map(e => { const v = []; for (let y = y0 - (y0 - vy) * .3; y <= y0; y++) v.push(side(e, y)); return v.sort((a, b) => a - b)[v.length >> 1]; });
  let end = y0, miss = 0;
  for (let y = y0; y > lo; y--) { if (side(vp.l, y) > base[0] * .5 && side(vp.r, y) > base[1] * .5) { end = y; miss = 0; } else if (++miss > 5) break; }
  if (end > y0 - (y0 - vy) * .15) return null;
  let best = null; for (let y = Math.max(lo, end - 9); y <= end + 6; y++) { const a = at(vp.l, y), b = at(vp.r, y); let s = 0, n = 0; for (let x = a + (b - a) * .12; x <= b - (b - a) * .12; x++) { n++; s += Math.min(40, Math.abs(G(x, y + 1) - G(x, y - 1))); } if (n && (!best || s / n > best.s)) best = { s: s / n, y }; }
  return best && best.s > 8 ? best.y / h : null;
}

// 相機與走道：W、H 照片像素；a、b 牆腳（0～1）；cw 走道寬（公分）；vp 消失點（沒有就用照片 4 成高、兩點中間）
export function camera(W, H, a, b, cw, vp) {
  let [l, r] = a[0] <= b[0] ? [a, b] : [b, a]; if (vp && vp.l) { l = vp.l; r = vp.r; }
  const y0 = (l[1] + r[1]) / 2 * H, vy = Math.min((vp ? vp.y : .4) * H, y0 - H * .05), vx = (vp ? vp.x : (l[0] + r[0]) / 2) * W;
  const k = Math.max(1, (r[0] - l[0]) * W) / cw, h = (y0 - vy) / k; // k：牆腳那條線上 1 公分幾像素；h：鏡頭離地
  return { W, H, vx, vy, h, f: FOCAL * Math.max(W, H), L: (l[0] * W - vx) / k, R: (r[0] * W - vx) / k };
}
export const project = (g, x, y, z) => [g.vx + g.f * x / z, g.vy + g.f * (g.h - y) / z];
export function floorAt(g, px, py) { const z = cl(g.f * g.h / Math.max(1e-3, py - g.vy), ZMIN, ZMAX); return { x: (px - g.vx) * z / g.f, z: py <= g.vy ? ZMAX : z }; }

// 照片上的一點 → 商品擺在哪。地墊、燈條在地板；夜燈、扶手貼最近的側牆（點在地板上就貼到旁邊的牆、用建議高度）
export function place(g, k, fx, fy, sp) {
  const px = fx * g.W, py = fy * g.H, hw = sp.w / 2;
  if (FLOOR.includes(k)) {
    const p = floorAt(g, px, py), room = g.R - g.L, d = k === 'mat' ? sp.d / 2 : 0;
    return { on: 'floor', x: room > sp.w ? cl(p.x, g.L + hw, g.R - hw) : (g.L + g.R) / 2, y: 0, z: cl(p.z, ZMIN + d, ZMAX) };
  }
  const u = (px - g.vx) / g.f, right = u >= 0, X = right ? g.R : g.L, fl = py > g.vy ? floorAt(g, px, py) : null;
  if (fl && fl.x > g.L && fl.x < g.R) { const near = fl.x - g.L < g.R - fl.x ? 'L' : 'R'; return { on: near, x: g[near], y: sp.y, z: cl(fl.z, ZMIN + hw, ZMAX) }; }
  const z = cl(Math.abs(u) > 1e-4 ? X / u : ZMAX, ZMIN + hw, ZMAX);
  return { on: right ? 'R' : 'L', x: X, y: cl(g.h - (py - g.vy) * z / g.f, sp.h / 2 + 2, 210), z };
}
// 擦掉雜物：從消失點往外的同一條線，是地板或牆上同一個位置的延伸（牆腳線、木板縫都順著它）。
// 被擦掉的點，照這條線到圈外，把鏡射過去的顏色接回來，兩端按遠近混合，牆腳線就不會糊掉。
// D：w×h 的 RGBA；M：1＝要擦；g：camera() 的結果。直接改 D 和 M，回傳補了幾點
export function heal(D, w, h, M, g) {
  const k = w / g.W, vx = g.vx * k, vy = g.vy * k, f = g.f * k, L = g.L, R = g.R, lum = (x, y) => { const p = ((y | 0) * w + (x | 0)) * 4; return .299 * D[p] + .587 * D[p + 1] + .114 * D[p + 2]; };
  const inside = (x, y) => x >= 1 && y >= 1 && x < w - 2 && y < h - 2;
  // 這條線上最遠能取到哪裡（走道盡頭以內）：回傳離消失點的倍數
  const far = (dx, dy) => { let z = 1e9; if (dy > 0) z = Math.min(z, g.h * f / dy); if (dx > 0) z = Math.min(z, R * f / dx); if (dx < 0) z = Math.min(z, L * f / dx); return g.end ? z / (g.end - 6) : .2; };
  // 1. 圈的範圍連著的東西（例如延伸到牆上的電線）：跟同一條線前後的顏色差很多，就一起擦
  //    比的時候左右挪幾點取最接近的，牆腳線才不會因為消失點差一點點就被當成東西
  const odd = (x, y) => {
    const dx = x - vx, dy = y - vy, r = Math.hypot(dx, dy), a = lum(x, y), nx = -dy / r, ny = dx / r, v = [];
    for (const o of [-.17, -.13, -.09, -.06, .06, .09, .13, .17]) { const s = 1 + o * w / r, X = vx + dx * s, Y = vy + dy * s; if (s < far(dx, dy) || !inside(X, Y) || M[(Y | 0) * w + (X | 0)]) continue; let b = 255; for (let e = -3; e <= 3; e++) { const X2 = X + nx * e, Y2 = Y + ny * e; if (inside(X2, Y2)) b = Math.min(b, Math.abs(a - lum(X2, Y2))); } v.push(b); }
    if (v.length < 2) return false; v.sort((m, n) => m - n); return v[v.length >> 1] > 45;
  };
  const wide = rad => { // 外擴 rad 點
    const T = new Uint8Array(w * h); for (let y = 0; y < h; y++) { let n = 1e9; for (let x = 0; x < w; x++) { n = M[y * w + x] ? 0 : n + 1; if (n <= rad) T[y * w + x] = 1; } n = 1e9; for (let x = w - 1; x >= 0; x--) { n = M[y * w + x] ? 0 : n + 1; if (n <= rad) T[y * w + x] = 1; } }
    for (let x = 0; x < w; x++) { let n = 1e9; for (let y = 0; y < h; y++) { n = T[y * w + x] ? 0 : n + 1; if (n <= rad) M[y * w + x] = 1; } n = 1e9; for (let y = h - 1; y >= 0; y--) { n = T[y * w + x] ? 0 : n + 1; if (n <= rad) M[y * w + x] = 1; } }
  };
  wide(Math.max(3, Math.round(w * .018))); // 軟影子也擦掉
  let q = []; for (let i = 0; i < w * h; i++) if (M[i] && !(M[i - 1] && M[i + 1] && M[i - w] && M[i + w])) q.push(i); const lim = w * h * .03; let grew = 0;
  const seen = new Uint8Array(w * h); let rch = Math.round(w * .024); // 第一輪找遠一點：電線跨過牆腳線那一小段，顏色跟牆腳線一樣深，看不出來
  while (q.length && grew < lim) { const n = []; for (const i of q) { const x = i % w, y = (i / w) | 0; for (let a = -rch; a <= rch; a++) for (let b = -rch; b <= rch; b++) { const X = x + a, Y = y + b, j = Y * w + X; if (!inside(X, Y) || Y <= vy || M[j] || seen[j]) continue; seen[j] = 1; if (far(X - vx, Y - vy) < 1 && odd(X, Y)) n.push(j); } } n.forEach(j => { M[j] = 1; }); grew += n.length; q = n; rch = 3; }
  if (grew) wide(Math.max(2, Math.round(w * .012)));
  // 3. 順著線補
  const O = new Uint8ClampedArray(D), get = (x, y, c) => { const X = x | 0, Y = y | 0, a = x - X, b = y - Y, p = (Y * w + X) * 4 + c; return (O[p] * (1 - a) + O[p + 4] * a) * (1 - b) + (O[p + w * 4] * (1 - a) + O[p + w * 4 + 4] * a) * b; };
  const free = (x, y) => inside(x, y) && !M[(y | 0) * w + (x | 0)] && !M[((y | 0) + 1) * w + (x | 0) + 1]; let cnt = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!M[i]) continue; const dx = x - vx, dy = y - vy, r = Math.hypot(dx, dy); if (r < 4 || dy <= 0) continue; const st = 1 / r, lo = far(dx, dy); if (lo >= 1) continue;
    const S = []; for (const dir of [-1, 1]) {
      const on = t => t > lo && free(vx + dx * t, vy + dy * t), ok = t => on(t) && on(t + dir * 6 * st); // 夾在中間的一小截不算
      let s = 1; while (s > lo && inside(vx + dx * s, vy + dy * s) && !ok(s)) s += dir * st; if (!ok(s)) continue;
      const m = s * s, t = ok(m) ? m : s + dir * 2 * st; if (ok(t)) S.push([t, Math.abs(Math.log(s))]);
    }
    if (!S.length) continue; let a = 1; if (S.length > 1) { a = S[1][1] / (S[0][1] + S[1][1]); a = a * a * (3 - 2 * a); }
    for (let c = 0; c < 3; c++) { let v = get(vx + dx * S[0][0], vy + dy * S[0][0], c) * a; if (S.length > 1) v += get(vx + dx * S[1][0], vy + dy * S[1][0], c) * (1 - a); D[i * 4 + c] = v; } cnt++;
  }
  // 4. 零星一兩點跟左右差很多的，用左右的中間值蓋掉
  const C = new Uint8ClampedArray(D), LM = j => .299 * C[j * 4] + .587 * C[j * 4 + 1] + .114 * C[j * 4 + 2];
  for (let y = 1; y < h - 1; y++) for (let x = 3; x < w - 3; x++) { const i = y * w + x; if (!M[i]) continue; const n = [i - 3, i - 2, i, i + 2, i + 3].sort((m, k2) => LM(m) - LM(k2))[2]; if (Math.abs(LM(i) - LM(n)) > 80) for (let c = 0; c < 3; c++) D[i * 4 + c] = C[n * 4 + c]; }
  return cnt;
}

// 剛放進照片時的建議位置：燈條在門檻、地墊在門檻前、扶手在牆上看得到全長的地方、夜燈在走道牆邊（第 2、3 顆換另一面牆、門口）
// end：走道盡頭離鏡頭幾公分；n：同一種商品已經有幾件。回傳照片上的位置（0～1）
export function suggest(g, k, sp, n) {
  const E = g.end || 280, near = (X, m) => Math.abs(X) * g.f / Math.max(40, (X < 0 ? g.vx : g.W - g.vx) - g.W * m), mid = (g.L + g.R) / 2; let q;
  if (k === 'strip') q = [mid, 0, E - 1 - n * 60];
  else if (k === 'mat') q = [mid, 0, E - 12 - sp.d / 2 - n * (sp.d + 25)];
  else {
    const right = (k === 'light') === (n % 2 === 0), X = right ? g.R : g.L, lo = near(X, .05) + sp.w / 2;
    q = [X, sp.y, k === 'rail' ? lo + 15 + n * 20 : lo + (E - lo) * [.4, .8, .1][n % 3]];
  }
  const p = project(g, q[0], q[1], cl(q[2], ZMIN + sp.w / 2, ZMAX)); return [cl(p[0] / g.W, .02, .98), cl(p[1] / g.H, .02, .98)];
}
// 商品在照片上的外框（像素）：給拖曳範圍、尺寸標籤用
export function outline(g, k, p, sp) {
  const hw = sp.w / 2;
  if (p.on === 'floor') { const d = k === 'mat' ? sp.d / 2 : 0, t = k === 'mat' ? 0 : sp.h; return [[p.x - hw, t, p.z + d], [p.x + hw, t, p.z + d], [p.x + hw, 0, p.z - d], [p.x - hw, 0, p.z - d]].map(q => project(g, ...q)); }
  const s = p.on === 'R' ? -1 : 1, q = []; for (const o of [0, sp.d]) for (const [dz, dy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) q.push(project(g, p.x + s * o, p.y + dy * sp.h / 2, p.z + dz * hw)); return q;
}
export function box(P) { const x = P.map(p => p[0]), y = P.map(p => p[1]), l = Math.min(...x), t = Math.min(...y); return { l, t, w: Math.max(...x) - l, h: Math.max(...y) - t }; }

// 夜間：某個點收到多少燈光。n：表面朝向；燈＝[x, y, z, 強度]
export function lightAt(P, n, lamps) {
  let e = 0; for (const [lx, ly, lz, p] of lamps) { const dx = lx - P[0], dy = ly - P[1], dz = lz - P[2], c = dx * n[0] + dy * n[1] + dz * n[2]; if (c > 0) { const r2 = dx * dx + dy * dy + dz * dz + 60; e += p * c / (Math.sqrt(r2) * r2); } } return e;
}
export function lamps(items) {
  const L = []; items.forEach(({ k, p, sp }) => {
    if (k === 'light') L.push([p.x + (p.on === 'R' ? -11 : 11), p.y + 1, p.z, 5200]);
    if (k === 'strip') for (const t of [-.4, -.13, .13, .4]) L.push([p.x + sp.w * t, 4, p.z - 6, 130]);
  }); return L;
}
const AMB = [.045, .055, .095], WARM = [.62, .434, .223];
export function lightMap(g, L, w, h) { // 每一格算出照片該乘多少（已換成螢幕亮度）
  const out = new Uint8ClampedArray(w * h * 4), kx = g.W / w, ky = g.H / h, N = { f: [0, 1, 0], c: [0, -1, 0], r: [-1, 0, 0], l: [1, 0, 0], b: [0, 0, -1] };
  for (let y = 0; y < h; y++) { const v = ((y + .5) * ky - g.vy) / g.f; for (let x = 0; x < w; x++) {
    const u = ((x + .5) * kx - g.vx) / g.f; let z = ZMAX * 1.2, n = N.b, t;
    if (v > 1e-5 && (t = g.h / v) < z) { z = t; n = N.f; } if (v < -1e-5 && (t = Math.max(20, 240 - g.h) / -v) < z) { z = t; n = N.c; }
    if (u > 1e-5 && (t = g.R / u) < z) { z = t; n = N.r; } if (u < -1e-5 && (t = g.L / u) < z) { z = t; n = N.l; }
    const e = L.length ? lightAt([u * z, g.h - v * z, z], n, L) + .012 : 0, i = (y * w + x) * 4;
    // 太亮時三個顏色一起壓，不各自壓到頂，燈的外圈才不會變成一圈黃綠色
    const q = [0, 1, 2].map(c => AMB[c] + e * WARM[c]), m = Math.max(...q), k = Math.min(1, m / (1 + m * .35) * 1.2) / m;
    for (let c = 0; c < 3; c++) out[i + c] = 255 * Math.pow(q[c] * k, 1 / 2.2); out[i + 3] = 255;
  } }
  return out;
}

// ---------- 畫面 ----------
const path = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
// 影子：把形狀畫在畫面外、只留 shadowBlur（各家瀏覽器都支援，不用 ctx.filter）
const shade = (c, P, blur, a) => { c.save(); c.shadowColor = `rgba(25,16,10,${a})`; c.shadowBlur = blur; c.shadowOffsetX = 9999; c.fillStyle = '#000'; path(c, P.map(([x, y]) => [x - 9999, y])); c.fill(); c.restore(); };
const round = (w, h, r) => { const P = []; [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => { for (let i = 0; i <= 5; i++) { const t = (q + i / 5) * Math.PI / 2; P.push([sx * (w / 2 - r) + Math.cos(t) * r, sy * (h / 2 - r) + Math.sin(t) * r]); } }); return P; };
const mul = (c, t) => `rgb(${c.map((v, i) => Math.round(cl(v * t[i], 0, 255))).join(',')})`;

function drawItem(c, g, it, t, blend) {
  const { k, p, sp } = it, pr = (x, y, z) => project(g, x, y, z), pxcm = g.f / p.z;
  if (k === 'mat') {
    const Q = (w, d, ox = 0, oz = 0, r = 3) => round(w, d, r).map(([a, b]) => pr(p.x + ox + a, 0, p.z + oz + b));
    if (blend) shade(c, Q(sp.w + 2, sp.d + 2), 3 * pxcm, .55);
    c.fillStyle = mul([188, 197, 192], t); path(c, Q(sp.w, sp.d, 0, -.5)); c.fill(); // 前緣厚度
    c.fillStyle = mul([206, 214, 209], t); path(c, Q(sp.w, sp.d)); c.fill();
    const nx = Math.round(sp.w / 3.5), nz = Math.round(sp.d / 3.5), sx = (sp.w - 3) / nx, sz = (sp.d - 3) / nz;
    c.fillStyle = mul([223, 230, 226], t); c.strokeStyle = mul([178, 188, 183], t); c.lineWidth = Math.max(.5, .2 * pxcm);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { path(c, Q(sx * .7, sz * .7, (i + .5) * sx - (sp.w - 3) / 2, (j + .5) * sz - (sp.d - 3) / 2, .7)); c.fill(); if (pxcm > 1.6) c.stroke(); }
  } else if (k === 'strip') {
    const h = Math.max(sp.h, 3 / pxcm); if (blend) shade(c, [pr(p.x - sp.w / 2, h, p.z), pr(p.x + sp.w / 2, h, p.z), pr(p.x + sp.w / 2, 0, p.z - 1), pr(p.x - sp.w / 2, 0, p.z - 1)], 2 * pxcm, .4);
    c.fillStyle = mul([250, 246, 236], t); path(c, bar(g, p, sp)); c.fill();
  } else {
    const s = p.on === 'R' ? -1 : 1, W = (o, w, h, r, dy = 0, dz = 0) => round(w, h, r).map(([a, b]) => pr(p.x + s * o, p.y + dy + b, p.z + dz + a));
    if (k === 'light') {
      const d = sp.d; if (blend) shade(c, W(0, sp.w + 1, sp.h + 1, 1.5, -1.5), 3 * pxcm, .5);
      c.fillStyle = mul([205, 203, 197], t); for (let o = 0, st = d / cl(Math.ceil(d * pxcm), 6, 30); o < d; o += st) { path(c, W(o, sp.w, sp.h, 1.2)); c.fill(); }
      c.fillStyle = mul([246, 245, 240], t); path(c, W(d, sp.w, sp.h, 1.2)); c.fill();
      c.fillStyle = mul([232, 230, 222], t); path(c, face(g, p, sp)); c.fill();
      c.fillStyle = mul([208, 206, 200], t); path(c, W(d, 1.8, 1.8, .9, -sp.h * .33)); c.fill();
    } else { // 扶手：橫裝、白色（同官網實品），兩端固定座
      const r = 1.6, o = 7, a = pr(p.x + s * o, p.y, p.z + sp.w / 2 - r), b = pr(p.x + s * o, p.y, p.z - sp.w / 2 + r), wa = 2 * r * g.f / (p.z + sp.w / 2), wb = 2 * r * g.f / Math.max(ZMIN / 2, p.z - sp.w / 2);
      if (blend) shade(c, [[a[0], a[1] + wa * 1.6], [b[0], b[1] + wb * 1.6], [b[0], b[1] + wb * 2.8], [a[0], a[1] + wa * 2.8]], 3 * pxcm, .45);
      for (const e of [1, -1]) { const dz = e * (sp.w / 2 - 4); c.fillStyle = mul([222, 221, 224], t); path(c, W(.6, 8, 8, 4, 0, dz)); c.fill(); c.strokeStyle = mul([200, 199, 203], t); c.lineWidth = 2.2 * g.f / (p.z + dz); c.beginPath(); c.moveTo(...pr(p.x + s * .8, p.y, p.z + dz)); c.lineTo(...pr(p.x + s * o, p.y, p.z + dz)); c.stroke(); }
      [[.5, [188, 187, 192]], [.38, [226, 225, 228]], [.2, [250, 250, 250]]].forEach(([q, col], i) => { const up = i * .1; path(c, [[a[0], a[1] - wa * (q + up)], [b[0], b[1] - wb * (q + up)], [b[0], b[1] + wb * (q - up)], [a[0], a[1] + wa * (q - up)]]); c.fillStyle = mul(col, t); c.fill(); });
    }
  }
}
const bar = (g, p, sp) => { const h = Math.max(sp.h, 3 * p.z / g.f); return [[-1, h], [1, h], [1, 0], [-1, 0]].map(([s, y]) => project(g, p.x + s * sp.w / 2, y, p.z)); };
const face = (g, p, sp) => { const s = p.on === 'R' ? -1 : 1; return round(sp.w * .88, sp.h * .55, .6).map(([a, b]) => project(g, p.x + s * sp.d, p.y + sp.h * .13 + b, p.z + a)); };

// cv：畫布；im：照片；items：[{ k, p, sp }]；o：{ night, blend, tone:{ rgb, br }, fast }
export function draw(cv, im, g, items, o) {
  const c = cv.getContext('2d'), W = g.W, H = g.H; if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.drawImage(im, 0, 0, W, H);
  const L = items.slice().sort((a, b) => b.p.z - a.p.z), rgb = ((o.tone && o.tone.rgb) || '').match(/\d+/g), m = rgb ? (+rgb[0] + +rgb[1] + +rgb[2]) / 3 || 1 : 1;
  const t = o.blend && o.tone ? [0, 1, 2].map(i => cl(o.tone.br, .7, 1.05) * (.82 + .18 * (rgb ? +rgb[i] / m : 1))) : [1, 1, 1];
  const body = () => L.forEach(it => drawItem(c, g, it, t, o.blend));
  if (!o.night) { body(); return; }
  if (o.blend) body();
  const w = Math.max(24, Math.round(W / (o.fast ? 8 : 2))), h = Math.max(24, Math.round(H / (o.fast ? 8 : 2))), q = draw.q || (draw.q = document.createElement('canvas')); q.width = w; q.height = h;
  q.getContext('2d').putImageData(new ImageData(lightMap(g, lamps(L), w, h), w, h), 0, 0);
  c.imageSmoothingEnabled = true; c.globalCompositeOperation = 'multiply'; c.drawImage(q, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
  if (!o.blend) body();
  L.filter(it => LIT.includes(it.k)).forEach(({ k, p, sp }) => { // 亮著的燈面和外圈的光
    const P = k === 'light' ? face(g, p, sp) : bar(g, p, sp), px = g.f / p.z;
    c.save(); c.shadowColor = 'rgba(255,196,110,.95)'; c.shadowBlur = Math.max(8, 7 * px); c.fillStyle = '#ffeccb'; path(c, P); c.fill(); c.shadowBlur = Math.max(4, 2.5 * px); c.fill(); c.restore();
  });
}
