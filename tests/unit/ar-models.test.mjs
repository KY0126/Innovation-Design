// AR 放現場的模型尺寸要和商品規格（prodspec.js）一致：換商品時忘了重做模型，這裡會擋下來（S129）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repo, loadBrowserScript } from './_load.mjs';
const SPEC = loadBrowserScript('jiujujia/prodspec.js').JJJSPEC.BY;
const size = sku => { // glb 的外框（公分）
  const b = fs.readFileSync(path.join(repo, `jiujujia/models/${sku}.glb`)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString());
  const A = j.meshes.flatMap(m => m.primitives.map(p => j.accessors[p.attributes.POSITION])), r = f => [0, 1, 2].map(i => f(...A.map(a => f === Math.min ? a.min[i] : a.max[i])));
  const lo = r(Math.min), hi = r(Math.max); return hi.map((v, i) => (v - lo[i]) * 100);
};
for (const [sku, dims] of [['light', ['w', 'h', 'd']], ['strip', ['w']], ['mat', ['w', 'h', 'd']], ['rail', ['w', 'h', 'd']]]) test(`${sku} 的 AR 模型和商品規格一致`, () => {
  const s = size(sku); dims.forEach(k => { const i = 'whd'.indexOf(k); assert.ok(Math.abs(s[i] - SPEC[sku][k]) < .15, `${sku} ${k}：模型 ${s[i].toFixed(1)}，規格 ${SPEC[sku][k]}`); });
  assert.ok(fs.existsSync(path.join(repo, `jiujujia/models/${sku}.usdz`)));
});
