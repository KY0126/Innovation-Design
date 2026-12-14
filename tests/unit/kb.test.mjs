// 12/07 S21 揪揪大腦合一：App（jiujiu-kb.js）與 LINE（line-webhook/kb.json）都由 jiujujia/jiujiu-kb.json 產生，內容要一致
import test from 'node:test';
import assert from 'node:assert/strict';
import { src, loadBrowserScript } from './_load.mjs';

const KB = JSON.parse(src('jiujujia/jiujiu-kb.json'));
// 12/14 S66：⟦…⟧ 是 LINE 紅字重點標記，App 的題庫拿掉標記
const strip = (s) => String(s).replace(/[⟦⟧]/g, '');
const KBAPP = KB.map((x) => ({ ...x, a: strip(x.a) }));

test('揪揪大腦只有一份：App 與 LINE 的題庫都和 jiujiu-kb.json 一致（改完要跑 node tools/kb-sync.mjs）', () => {
  assert.equal(JSON.stringify(loadBrowserScript('jiujujia/jiujiu-kb.js').JJJKB), JSON.stringify(KBAPP));
  assert.deepEqual(JSON.parse(src('supabase/functions/line-webhook/kb.json')), KB.filter((x) => x.ch !== 'app'));
});

test('題庫用語：不用「生活顧問」；LINE 看得到的回答不出現「全國電子」（C8）；月費提醒以門市店員報價為準（R4）', () => {
  for (const x of KB) assert.ok(!/生活顧問/.test(x.a + x.q), x.q);
  for (const x of KB.filter((y) => y.ch !== 'app')) assert.ok(!/全國電子/.test(x.a), x.q);
  assert.match(KB.find((x) => x.q === '揪夜安組合包多少錢？').a, /以門市店員報價為準/);
  assert.equal(new Set(KB.map((x) => x.q)).size, KB.length);
});

test('S63 以租代買：新增「可以分期嗎？以租代買怎麼算？」、「租屋可以裝嗎？」App 與 LINE 都能問；揪全家不再寫每月 699／899 元', () => {
  const r = KB.find((x) => x.q === '可以分期嗎？以租代買怎麼算？');
  assert.ok(r && r.ch === 'both');
  assert.match(r.a, /24 期 0 利率/); assert.match(r.a, /\$149.*\$229.*\$289/); assert.match(r.a, /不是月費/);
  const h = KB.find((x) => x.q === '租屋可以裝嗎？');
  assert.equal(h.ch, 'both'); assert.match(h.a, /免鑽孔/); assert.match(h.a, /房東同意/);
  for (const x of KB) assert.ok(!/揪全家[^。]*(699|899)/.test(x.a), x.q);
  assert.match(KB.find((x) => x.q === '揪夜安組合包多少錢？').a, /揪全家全屋套餐，一次付清 \$11,499/);
});
