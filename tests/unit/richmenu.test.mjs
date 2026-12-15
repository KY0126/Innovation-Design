// R14：五子登科分頁圖文選單（S67 改版：先評估、再改善、後關心）。按鈕範圍不重疊、不超出 2500×1724，
// 直接匯入 Edge Function 實際用的定義（menus.ts），每個按鈕文字都要有對應回覆。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { src } from './_load.mjs';

const M = await import(pathToFileURL(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../supabase/functions/line-richmenu-setup/menus.ts')).href);
const { W, H, TB, MENUS, tabs } = M;
const menu = (alias) => MENUS.find((m) => m.alias === alias);
const areasOf = (alias) => [...tabs(), ...menu(alias).buttons];
const labelsOf = (alias) => menu(alias).buttons.map((b) => b.action.text);

test('尺寸固定 2500×1724、分頁列 236；預設頁與好康頁的別名與圖檔', () => {
  assert.deepEqual([W, H, TB], [2500, 1724, 236]);
  assert.equal(menu('tab-jjj').img, 'tab_jjj_v3.jpg');
  assert.equal(menu('tab-deals').img, 'tab_deals_v2.jpg');
  assert.deepEqual(tabs().map((t) => t.action.richMenuAliasId), ['tab-jjj', 'tab-deals']);
});
test('揪居家頁：2 個分頁＋6 個按鈕，按鈕剛好鋪滿內容區 0..2500 × 236..1724、互不重疊', () => {
  const A = areasOf('tab-jjj').map((a) => a.bounds);
  assert.equal(A.length, 8);
  assert.equal(menu('tab-jjj').buttons.length, 6);
  assert.deepEqual(labelsOf('tab-jjj'), ['居家診斷', '預約門市', '維修與安裝', '家電檔案', '保養清洗', '揪揪客服']);
  assert.deepEqual(menu('tab-jjj').buttons[0].bounds, { x: 0, y: 236, width: 1000, height: 1488 });
  const B = menu('tab-jjj').buttons.map((a) => a.bounds);
  assert.equal(B.reduce((s, a) => s + a.width * a.height, 0), W * (H - TB));
  for (const a of B) assert.ok(a.x >= 0 && a.y >= TB && a.x + a.width <= W && a.y + a.height <= H, JSON.stringify(a));
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const a = A[i], b = A[j];
    assert.ok(!(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height), `第 ${i + 1}、${j + 1} 個重疊`);
  }
});
test('好康頁：8 個按鈕（2 個分頁＋3×2 拼圖）都在圖內、不重疊、鋪滿整張圖', () => {
  const A = areasOf('tab-deals').map((a) => a.bounds);
  assert.equal(A.length, 8);
  assert.deepEqual(labelsOf('tab-deals'), ['好康活動', '揪心願', '門市型錄', '查詢門市', '線上購物', '會員綁定']);
  for (const a of A) assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= W && a.y + a.height <= H, JSON.stringify(a));
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const a = A[i], b = A[j];
    assert.ok(!(a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height), `第 ${i + 1}、${j + 1} 個重疊`);
  }
  assert.equal(A.reduce((s, a) => s + a.width * a.height, 0), W * H);
});
test('每個按鈕都是 line-webhook 的 TILE，tile() 回得出內容；舊字「揪問 AI」「折價券」仍有回覆', async () => {
  let s = src('supabase/functions/line-webhook/index.ts');
  s = s.replace(/^import \{ createClient \} from "npm:[^"]+";$/m, 'const createClient = () => null;')
    .replace(/^import \{ FAQ, match, plain \} from "\.\/faq\.ts";$/m, 'const FAQ: any[] = []; const match = (_t: string) => ({ f: null, near: [] as string[] }); const plain = (s: string) => String(s || "").replace(/[⟦⟧]/g, "");')
    .replace(/Deno\.serve\([\s\S]*$/, '') + '\nexport { tile, answer, TILES };\n';
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'rm-')), 'index.ts');
  fs.writeFileSync(f, s);
  const { tile, answer, TILES } = await import(pathToFileURL(f).href);
  const q = { select: () => q, eq: () => q, neq: () => q, in: () => q, order: () => q, limit: () => q, maybeSingle: async () => ({ data: null }), update: () => q, insert: async () => ({}) };
  const sb = { from: () => q };
  const all = [...labelsOf('tab-jjj'), ...labelsOf('tab-deals')];
  assert.equal(all.length, 12);
  for (const l of all) {
    assert.ok(TILES.includes(l), `${l} 不在 TILES`);
    const m = await tile(sb, l, null);
    assert.ok(m && m.length, `${l} 沒有回覆`);
    assert.ok(!/全國電子/.test(JSON.stringify(m)), `${l} 出現全國電子`);
  }
  const old = JSON.stringify(await tile(sb, '好康活動', null));
  assert.ok(!/試辦期間沒有發折價券/.test(old));
  assert.match(JSON.stringify(await tile(sb, '揪揪客服', null)), /找真人/);
  assert.match(JSON.stringify(await tile(sb, '維修與安裝', null)), /保固 5 年.*線上報修/);
  assert.match(JSON.stringify(await tile(sb, '家電檔案', null)), /保固到期日/);
  assert.match(JSON.stringify(await tile(sb, '保養清洗', null)), /預約保養/);
  assert.match(JSON.stringify(await tile(sb, '長輩關懷', null)), /擴展期.*試點不提供/);
  assert.ok(!TILES.includes('長輩關懷') && !TILES.includes('安裝進度') && !TILES.includes('維修保固'));
  for (const t of ['揪問 AI', '折價券', '優惠', 'App 下載']) {
    const r = await answer(sb, 'U1', t);
    assert.ok(r && r.msgs && r.msgs.length, `${t} 沒有回覆`);
  }
});
