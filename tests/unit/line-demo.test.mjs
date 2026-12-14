// 12/08 使用者「照這樣改」：五子登科官方帳號改接 Demo 版
// 把 line-webhook/index.ts 去掉 Deno 與 npm 匯入後，用假的資料庫跑「沒綁實用版的人」會看到的回覆
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { src } from './_load.mjs';

const DEMO = 'https://ky0126.github.io/Innovation-Design/jiujujia/app.html?demo=1';
const TILES = ['居家診斷', '長輩關懷', '安裝進度', '揪心願', '預約門市', '揪問 AI', '門市型錄', '查詢門市', '線上購物', '折價券', 'App 下載', '會員綁定'];

async function load() {
  let s = src('supabase/functions/line-webhook/index.ts');
  s = s.replace(/^import \{ createClient \} from "npm:[^"]+";$/m, 'const createClient = () => null;')
    .replace(/^import \{ FAQ, match \} from "\.\/faq\.ts";$/m, 'const FAQ: any[] = []; const match = (_t: string) => ({ f: null, near: [] as string[] });')
    .replace(/Deno\.serve\([\s\S]*$/, '')
    + '\nexport { tile, answer, handoff };\n';
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lw-')), 'index.ts');
  fs.writeFileSync(f, s);
  return import(pathToFileURL(f).href);
}
// 假資料庫：沒有任何實用版帳號（who 回 null）
const sb = { from: () => { const q = { select: () => q, eq: () => q, neq: () => q, in: () => q, order: () => q, limit: () => q, maybeSingle: async () => ({ data: null }), update: () => q, insert: async () => ({}) }; return q; } };
const flat = (m) => JSON.stringify(m);
const uris = (m) => [...flat(m).matchAll(/"uri":"([^"]+)"/g)].map((x) => x[1]);
const labels = (m) => [...flat(m).matchAll(/"label":"([^"]+)"/g)].map((x) => x[1]);

test('官方帳號 12 個按鈕：連結都開 Demo（可帶 &to= 頁面）、不再提實用版或 LINE 登入，按鈕字數符合 LINE 上限 20 字', async () => {
  const { tile } = await load();
  for (const k of TILES) {
    const m = await tile(sb, k, null);
    assert.ok(m && m.length, k);
    for (const u of uris(m)) assert.match(u, /^https:\/\/ky0126\.github\.io\/Innovation-Design\/jiujujia\/app\.html\?demo=1(&to=(b1|ch|svp|wall|b4|pl|shop|lineo|m2))?$/, `${k} 的連結`);
    assert.ok(!/實用版|live\/app|用 LINE 登入/.test(flat(m)), `${k} 不再引導到實用版`);
    for (const l of labels(m)) assert.ok([...l].length <= 20, `${k} 按鈕「${l}」超過 20 字`);
  }
});

test('安裝進度回標「示範」的林媽媽家；會員綁定說明 Demo 6 碼；找真人註明示範期間不會轉門市', async () => {
  const { tile, handoff } = await load();
  assert.match(flat(await tile(sb, '安裝進度', null)), /示範｜林媽媽家的安裝進度.*9,399.*不收月費/);
  assert.match(flat(await tile(sb, '會員綁定', null)), /打開綁定頁.*to=lineo/);
  assert.match(flat(await handoff(sb, null, 'x')), /示範期間不會真的轉給門市/);
});

test('每個按鈕開對應的頁（深層連結）', async () => {
  const { tile } = await load();
  const want = { 居家診斷: 'b1', 長輩關懷: 'ch', 安裝進度: 'svp', 揪心願: 'wall', 預約門市: 'b4', 查詢門市: 'b4', 門市型錄: 'b1', 線上購物: 'shop', 會員綁定: 'lineo' };
  for (const [k, v] of Object.entries(want)) assert.ok(uris(await tile(sb, k, null)).some((u) => u.endsWith('&to=' + v)), `${k} 應開 ${v}`);
});

test('門市型錄：組合包可以租代買，揪全家改一次付清 11,499 元，不再寫每月 699／899 元（S63）', async () => {
  const { tile } = await load();
  const m = flat(await tile(sb, '門市型錄', null));
  assert.match(m, /24 期 0 利率以租代買.*149／229／289/);
  assert.match(m, /揪全家.*11,499 元.*479 元 × 24 期/);
  assert.ok(!/699 元|899 元/.test(m));
});

test('LINE 看得到的回覆不出現「全國電子」（C8）', async () => {
  const { tile, handoff } = await load();
  for (const k of TILES) assert.ok(!/全國電子/.test(flat(await tile(sb, k, null))), k);
  assert.ok(!/全國電子/.test(flat(await handoff(sb, null, 'x'))));
});

test('登入過實用版但沒有長輩家的 LINE 帳號，也回 Demo 的卡片（不出現「還沒有長輩家」）', async () => {
  const { answer } = await load();
  // 假資料庫：profiles 查得到人，members 沒有長輩家
  const sb2 = { from: (t) => { const q = { select: () => q, eq: () => q, neq: () => q, in: () => q, order: () => q, update: () => q, insert: async () => ({}),
    limit: async () => ({ data: [] }), maybeSingle: async () => ({ data: t === 'profiles' ? { id: 'u1', display_name: 'K', role: 'family' } : null }) }; return q; } };
  for (const k of ['安裝進度', '會員綁定', '長輩關懷']) {
    const r = await answer(sb2, 'Uxxx', k);
    assert.ok(!/還沒有長輩家/.test(JSON.stringify(r.msgs)), k);
  }
  assert.match(JSON.stringify((await answer(sb2, 'Uxxx', '安裝進度')).msgs), /示範｜林媽媽家/);
  assert.match(JSON.stringify((await answer(sb2, 'Uxxx', '會員綁定')).msgs), /打開綁定頁/);
});
