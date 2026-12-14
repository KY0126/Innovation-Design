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

async function load(faqStub) {
  let s = src('supabase/functions/line-webhook/index.ts');
  s = s.replace(/^import \{ createClient \} from "npm:[^"]+";$/m, 'const createClient = () => null;')
    .replace(/^import \{ FAQ, match, plain \} from "\.\/faq\.ts";$/m, (faqStub || 'const FAQ: any[] = []; const match = (_t: string) => ({ f: null, near: [] as string[] });') + ' const plain = (s: string) => String(s || "").replace(/[⟦⟧]/g, "");')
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

// ── S66 LINE 回覆卡：標題粗體、重點紅字粗體；標籤與一般內文維持 #555555，不用灰字 ──
const bodyTexts = (m) => m[0].contents.body.contents;
const spansOf = (m) => bodyTexts(m).flatMap((t) => t.contents || []);
test('S66 門市型錄：價格、免收、不收月費是紅字粗體 span，以租代買與揪全家那兩行維持一般色', async () => {
  const { tile } = await load();
  const m = await tile(sb, '門市型錄', null), sp = spansOf(m);
  for (const t of ['3,399 元', '5,299 元', '6,799 元', '免收', '不收月費']) assert.ok(sp.some((x) => x.text === t && x.color === '#C8003A' && x.weight === 'bold'), t);
  assert.equal(bodyTexts(m)[0].weight, 'bold'); // 標題粗體
  const lines = bodyTexts(m).slice(1);
  for (const l of lines.filter((x) => /以租代買|揪全家|正式金額/.test(x.text))) assert.ok(!l.contents, l.text);
});
test('S66 安裝進度（未綁定）：「一次付清 9,399 元，不收月費」整段紅字粗體，其餘一般色', async () => {
  const { tile } = await load();
  const sp = spansOf(await tile(sb, '安裝進度', null));
  assert.ok(sp.some((x) => x.text === '一次付清 9,399 元，不收月費' && x.color === '#C8003A' && x.weight === 'bold'));
  assert.ok(sp.filter((x) => x.color !== '#C8003A').every((x) => x.color === '#555555'));
});
test('S66 本文沒有灰字 #8C959F（只有頁尾署名維持原樣）', async () => {
  const { tile } = await load();
  for (const k of ['安裝進度', '門市型錄']) {
    const m = await tile(sb, k, null);
    assert.ok(!JSON.stringify(m[0].contents.body).includes('#8C959F'), k);
    assert.ok(JSON.stringify(m[0].contents.footer).includes('揪居家｜五子登科'), k);
    assert.ok(!JSON.stringify(m).includes('⟦') && !JSON.stringify(m).includes('⟧'), k + ' 不可殘留標記');
  }
});
test('S66 沒有按鈕的常見問題改用 Flex 卡片（標題粗體、揪揪署名、altText 無標記、快速回覆保留）', async () => {
  const stub = 'const FAQ: any[] = [{ cat: "c", q: "設定費怎麼算？", a: "組合包⟦免收⟧。", k: [] }, { cat: "c", q: "別題", a: "x", k: [] }]; const match = (_t: string) => ({ f: FAQ[0], near: [] as string[] });';
  const { answer } = await load(stub);
  const r = await answer(sb, 'U1', '設定費怎麼算？');
  const m = r.msgs[0];
  assert.equal(m.type, 'flex');
  assert.equal(m.sender.name, '揪揪｜AI 顧問');
  assert.equal(m.altText, '設定費怎麼算？');
  assert.ok(m.quickReply.items.length >= 2);
  assert.equal(bodyTexts(r.msgs)[0].weight, 'bold');
  assert.ok(spansOf(r.msgs).some((x) => x.text === '免收' && x.color === '#C8003A' && x.weight === 'bold'));
  assert.ok(!m.contents.footer.contents.some((c) => c.type === 'button'));
});
test('S66 App 揪揪題庫（jiujiu-kb.js）沒有 ⟦ ⟧ 標記；LINE 的 kb.json 保留標記', () => {
  assert.ok(!/[⟦⟧]/.test(src('jiujujia/jiujiu-kb.js')));
  assert.ok(/⟦免收⟧/.test(src('supabase/functions/line-webhook/kb.json')));
});
test('S66 LINE 回覆（含新的 FAQ 卡片）不出現「全國電子」（C8）', async () => {
  const stub = 'const FAQ: any[] = [{ cat: "c", q: "問", a: "答⟦重點⟧", k: [] }]; const match = (_t: string) => ({ f: FAQ[0], near: [] as string[] });';
  const { answer, tile } = await load(stub);
  assert.ok(!/全國電子/.test(JSON.stringify((await answer(sb, 'U1', '問')).msgs)));
  for (const k of TILES) assert.ok(!/全國電子/.test(JSON.stringify(await tile(sb, k, null))), k);
});
