// AR 放現場「白牆也能放」的純數學（acmodel.js 的 ARW；E1 第三版）。單位公尺。
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';
// acmodel.js 是瀏覽器用的 ES module：用 data URL 載入，不改檔案、不裝套件
const { ARW: A } = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(src('jiujujia/acmodel.js')));
const W = 0.82, H = 0.30, near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} 應接近 ${b}`);

test('直尺高度：視線水平看向牆腳正上方，就量到視線的高度', () => {
  const B = { x: 0, y: 0, z: 0 }, cam = { x: 0, y: 1.4, z: 2 };
  near(A.rulerHeight(cam, { x: 0, y: 0, z: -1 }, B, 2.4), 1.4);
});
test('直尺高度：手機往上抬，視線和牆腳垂直線最接近的點落在天花板高度', () => {
  const B = { x: 0, y: 0, z: 0 }, cam = { x: 0, y: 1.4, z: 2 };
  const t = { x: 0, y: 2.65, z: 0 }, d = { x: t.x - cam.x, y: t.y - cam.y, z: t.z - cam.z }, l = Math.hypot(d.x, d.y, d.z);
  near(A.rulerHeight(cam, { x: d.x / l, y: d.y / l, z: d.z / l }, B, 2.4), 2.65);
});
test('直尺高度：視線幾乎垂直時用上一次的值；結果限制在 0.3～4.5 m', () => {
  const B = { x: 0, y: 0, z: 0 };
  near(A.rulerHeight({ x: 0, y: 1.4, z: 0 }, { x: 0, y: 1, z: 0 }, B, 2.4), 2.4);
  assert.ok(A.rulerHeight({ x: 0, y: 1.4, z: 2 }, { x: 0, y: 0.99, z: -0.14 }, B, 2.4) <= 4.5);
  near(A.rulerHeight({ x: 0, y: -3, z: 2 }, { x: 0, y: 0, z: -1 }, B, 2.4), 0.3);
});
test('牆面朝向指向使用者、沿牆方向和它垂直（UP × N）', () => {
  const { N, SD } = A.wallBasis({ x: 0, y: 0, z: 0 }, { x: 0, y: 1.4, z: 2 });
  near(N.x, 0); near(N.z, 1); near(SD.x, 1); near(SD.z, 0);
  near(N.x * SD.x + N.z * SD.z, 0);
});
test('牆角：旁邊牆腳點在沿牆方向上的位置；太近（小於半個機身加 5 cm）回傳 null', () => {
  const B = { x: 0, y: 0, z: 0 }, SD = { x: 1, y: 0, z: 0 };
  near(A.cornerT(B, SD, { x: 1.5, y: 0, z: 0.3 }, W), 1.5);
  near(A.cornerT(B, SD, { x: -2, y: 0, z: 0 }, W), -2);
  assert.equal(A.cornerT(B, SD, { x: 0.45, y: 0, z: 0 }, W), null);
});
test('距牆角：冷氣側邊到牆角的距離；沒點牆角就是 null', () => {
  near(A.distCorner(0, 1.5, W), 1.5 - 0.41);
  near(A.distCorner(0, -1.5, W), 1.5 - 0.41);
  assert.equal(A.distCorner(0, null, W), null);
});
test('往牆角拖：停在牆角（側邊貼牆角），並回報被擋住', () => {
  let r = A.clampX(2, 1.5, W); near(r.x, 1.5 - 0.41); assert.equal(r.hit, true);
  r = A.clampX(-2, -1.5, W); near(r.x, -1.5 + 0.41); assert.equal(r.hit, true);
  r = A.clampX(0.3, 1.5, W); near(r.x, 0.3); assert.equal(r.hit, false);
  r = A.clampX(9, null, W); near(r.x, 9); assert.equal(r.hit, false);
  near(A.distCorner(A.clampX(2, 1.5, W).x, 1.5, W), 0);
});
test('預設上方留空 10 cm；離地＋機身高度＋上方留空＝天花板高度', () => {
  const b = A.startBottom(2.65, H); near(b, 2.25); near(A.gap(2.65, b, H), 0.10);
  near(b + H + A.gap(2.65, b, H), 2.65);
});
test('往上拖：上方留空最少 5 cm，到頂就停並標 atTop；往下拖數字連動', () => {
  let r = A.clampBottom(2.6, 2.65, H); near(r.bottom, 2.30); near(A.gap(2.65, r.bottom, H), 0.05); assert.equal(r.atTop, true);
  r = A.clampBottom(2.15, 2.65, H); near(r.bottom, 2.15); near(A.gap(2.65, r.bottom, H), 0.20); assert.equal(r.atTop, false);
  r = A.clampBottom(0.2, 2.65, H); near(r.bottom, 1.0); // 離地最低 1 m
});
