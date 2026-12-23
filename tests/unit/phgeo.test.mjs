// S129「放進自家照片」的空間計算（phgeo.js）：照片座標與走道座標互換、商品擺放、消失點、夜間光線
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';
const G = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(src('jiujujia/phgeo.js')));
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} 應接近 ${b}`);
const cam = G.camera(780, 1248, [.2, .76], [.8, .76], 90, { x: .5, y: .33 });
const MAT = { w: 60, h: 1, d: 40, y: 0 }, LIGHT = { w: 17, h: 8.6, d: 3.2, y: 30 }, STRIP = { w: 60, h: 1.5, d: .4, y: 0 };

test('牆腳兩點之間就是走道寬；地板上的點換算過去再換回來一樣', () => {
  near(cam.R - cam.L, 90); const p = G.floorAt(cam, 390, 900), q = G.project(cam, p.x, 0, p.z); near(q[0], 390); near(q[1], 900);
  near(G.floorAt(cam, .2 * 780, .76 * 1248).x, cam.L, 1e-6); near(G.floorAt(cam, .8 * 780, .76 * 1248).x, cam.R, 1e-6);
});
test('兩點順序相反，結果一樣', () => { const b = G.camera(780, 1248, [.8, .76], [.2, .76], 90, { x: .5, y: .33 }); near(b.L, cam.L); near(b.R, cam.R); });
test('地墊平鋪在地板、不會穿牆；越往照片上方越小', () => {
  const a = G.place(cam, 'mat', .02, .9, MAT); assert.equal(a.on, 'floor'); near(a.x, cam.L + 30); near(a.y, 0);
  const w = y => G.box(G.outline(cam, 'mat', G.place(cam, 'mat', .5, y, MAT), MAT)).w; assert.ok(w(.55) < w(.75) * .8);
});
test('夜燈點在地板上會貼到最近的牆、用建議高度；點在牆上就貼在那個位置', () => {
  let p = G.place(cam, 'light', .7, .7, LIGHT); assert.equal(p.on, 'R'); near(p.y, 30); near(p.x, cam.R);
  p = G.place(cam, 'light', .3, .7, LIGHT); assert.equal(p.on, 'L');
  p = G.place(cam, 'light', .95, .6, LIGHT); assert.equal(p.on, 'R'); const q = G.project(cam, p.x, p.y, p.z); near(q[0], .95 * 780, .01); near(q[1], .6 * 1248, .01);
});
test('任何位置（含照片最上面和中心點）都算得出有限的外框', () => {
  for (const [k, sp] of [['mat', MAT], ['light', LIGHT], ['strip', STRIP], ['rail', { w: 52, h: 8, d: 10, y: 75 }]]) for (const x of [.01, .5, .99]) for (const y of [.01, .33, .5, .99]) { const b = G.box(G.outline(cam, k, G.place(cam, k, x, y, sp), sp)); assert.ok([b.l, b.t, b.w, b.h].every(Number.isFinite) && b.w > 0, `${k} ${x} ${y}`); }
});
test('消失點：畫一條走道，找得到兩條牆腳線的交會點；整張同色就回 null', () => {
  const w = 200, h = 320, v = [.52, .33], g = new Float32Array(w * h), at = (e, y) => v[0] + (e - v[0]) * (y - v[1]) / (.76 - v[1]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const fx = x / w, fy = y / h; g[y * w + x] = fy > v[1] + .1 && fx > at(.2, fy) && fx < at(.8, fy) ? 120 : 220; }
  const r = G.findVP(g, w, h, [.21, .76], [.79, .76]); assert.ok(r); near(r.x, v[0], .04); near(r.y, v[1], .04);
  assert.equal(G.findVP(new Float32Array(w * h).fill(180), w, h, [.2, .76], [.8, .76]), null);
});
test('夜間：離夜燈近的地板比遠的亮；沒有燈只剩暗的環境光', () => {
  const L = G.lamps([{ k: 'light', p: G.place(cam, 'light', .7, .7, LIGHT), sp: LIGHT }]), z = L[0][2], f = [0, 1, 0];
  assert.ok(G.lightAt([10, 0, z], f, L) > G.lightAt([10, 0, z + 150], f, L) * 4); assert.equal(G.lightAt([0, 0, 200], f, []), 0);
  const m = G.lightMap(cam, [], 20, 30); assert.ok(m.every((v, i) => i % 4 === 3 ? v === 255 : v < 110));
});
test('走道盡頭：找得到牆腳線斷掉、地板換成浴室的那條橫線；整張同色就回 null', () => {
  const w = 200, h = 320, v = [.5, .33], g = new Float32Array(w * h), at = (e, y) => v[0] + (e - v[0]) * (y - v[1]) / (.76 - v[1]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const fx = x / w, fy = y / h; g[y * w + x] = fy > .55 && fx > at(.2, fy) && fx < at(.8, fy) ? 120 : 220; }
  const vp = { x: v[0], y: v[1], l: [.2, .76], r: [.8, .76] }; near(G.findEnd(g, w, h, vp), .55, .01);
  assert.equal(G.findEnd(new Float32Array(w * h).fill(180), w, h, vp), null); assert.equal(G.findEnd(g, w, h, null), null);
});
test('建議位置：燈條在門檻、地墊在門檻前且不重疊、夜燈和扶手貼牆並且整件看得到、第二顆夜燈換另一面牆', () => {
  const g = Object.assign({}, cam, { end: 400 }), RAIL = { w: 52, h: 8, d: 10, y: 75 }, put = (k, sp, n = 0) => { const q = G.suggest(g, k, sp, n); return G.place(g, k, q[0], q[1], sp); };
  const s = put('strip', STRIP), m = put('mat', MAT); assert.ok(s.z > 390 && s.z <= 400); assert.ok(m.z + 20 < s.z && m.z > 340);
  const a = put('light', LIGHT), b = put('light', LIGHT, 1), r = put('rail', RAIL); assert.equal(a.on, 'R'); assert.equal(b.on, 'L'); assert.equal(r.on, 'L'); near(a.y, 30, 1); near(r.y, 75, 1);
  for (const [k, sp, p] of [['light', LIGHT, a], ['light', LIGHT, b], ['rail', RAIL, r]]) { const x = G.box(G.outline(g, k, p, sp)); assert.ok(x.l >= 0 && x.l + x.w <= g.W, k); }
});
test('擦掉雜物：牆腳線接得回來，跟沒放東西的照片幾乎一樣；圈外的地方不動', () => {
  const w = 200, h = 320, g = Object.assign(G.camera(200, 320, [.2, .76], [.8, .76], 90, { x: .5, y: .33 }), { end: 400 });
  const paint = () => { const D = new Uint8ClampedArray(w * h * 4).fill(255); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = G.floorAt(g, x, y), v = y <= g.vy + 5 ? 220 : Math.abs(p.x - g.L) < 4 || Math.abs(p.x - g.R) < 4 ? 30 : p.x > g.L && p.x < g.R ? 150 : 220; for (let c = 0; c < 3; c++) D[(y * w + x) * 4 + c] = v; } return D; };
  const clean = paint(), D = paint(), M = new Uint8Array(w * h);
  for (let y = 215; y < 240; y++) for (let x = 38; x < 75; x++) { M[y * w + x] = 1; for (let c = 0; c < 3; c++) D[(y * w + x) * 4 + c] = 90; }
  assert.ok(G.heal(D, w, h, M, g) >= 25 * 37); let bad = 0, out = 0;
  for (let i = 0; i < w * h; i++) { const d = Math.abs(D[i * 4] - clean[i * 4]); if (M[i]) bad += d > 40; else out += d > 0; }
  assert.equal(out, 0); assert.ok(bad < 25 * 37 * .06, '差很多的點 ' + bad);
});
