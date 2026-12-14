// 12/07 S21 揪揪大腦合一：App（jiujiu-kb.js）與 LINE（line-webhook/kb.json）都由 jiujujia/jiujiu-kb.json 產生，內容要一致
import test from 'node:test';
import assert from 'node:assert/strict';
import { src, loadBrowserScript } from './_load.mjs';

const KB = JSON.parse(src('jiujujia/jiujiu-kb.json'));

test('揪揪大腦只有一份：App 與 LINE 的題庫都和 jiujiu-kb.json 一致（改完要跑 node tools/kb-sync.mjs）', () => {
  assert.equal(JSON.stringify(loadBrowserScript('jiujujia/jiujiu-kb.js').JJJKB), JSON.stringify(KB));
  assert.deepEqual(JSON.parse(src('supabase/functions/line-webhook/kb.json')), KB.filter((x) => x.ch !== 'app'));
});

test('題庫用語：不用「生活顧問」；LINE 看得到的回答不出現「全國電子」（C8）；月費提醒以門市店員報價為準（R4）', () => {
  for (const x of KB) assert.ok(!/生活顧問/.test(x.a + x.q), x.q);
  for (const x of KB.filter((y) => y.ch !== 'app')) assert.ok(!/全國電子/.test(x.a), x.q);
  assert.match(KB.find((x) => x.q === '揪夜安組合包多少錢？').a, /以門市店員報價為準/);
  assert.equal(new Set(KB.map((x) => x.q)).size, KB.length);
});
