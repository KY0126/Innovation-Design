// 12/21：前端揪揪建議卡用到的來源（src: 's85_*'）都要在 jjj-ai-decide 的允許清單裡，否則雲端一律回 400、紀錄存不進去
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';

test('建議卡來源都在 jjj-ai-decide 允許清單', () => {
  const allow = JSON.parse(src('supabase/functions/jjj-ai-decide/index.ts').match(/const SOURCES = (\[[^\]]*\])/)[1]);
  const used = new Set();
  for (const f of ['jiujujia/s85.js', 'jiujujia/ai.js']) for (const m of src(f).matchAll(/src: '(s85_[a-z]+)'/g)) used.add(m[1]);
  assert.ok(used.size >= 8, '應該找到 8 種以上來源');
  for (const s of used) assert.ok(allow.includes(s), s + ' 不在允許清單');
});
