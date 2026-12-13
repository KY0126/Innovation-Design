// S57 折價券＋S61 親子活動的數字守門（12/13 使用者確認示意）：改數字時這裡先失敗，提醒同步改畫面與計畫書
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';
const store12 = src('jiujujia/store12.js');

test('S61：報名費 $399、當天送 $399 折價券（限揪夜安組合包、90 天）、每位提撥 $100', () => {
  const m = store12.match(/const KID = (\{[^}]*\})/);
  assert.ok(m, '找不到 KID');
  const K = Function('return ' + m[1])();
  assert.deepEqual([K.fee, K.gift, K.days, K.donate, K.scope], [399, 399, 90, 100, '揪夜安組合包']);
  assert.equal(K.draw, '2027-01-05', '1/05 公布抽籤');
  assert.equal(K.cancel, '2027-01-07', '1/07 前取消全額退費');
});
test('S61：角色二選一（小小點燈師／小小防滑檢查員），報名狀態照資料模型', () => {
  assert.match(store12, /ROLES = \['小小點燈師', '小小防滑檢查員'\]/);
  for (const s of ['報名', '候補', '抽中', '未抽中', '已報到', '已取消']) assert.ok(store12.includes(`'${s}'`), s);
});
test('S57：折價券三種用法 store／auto／quote，畫面用語一律「折價券」', () => {
  for (const k of ['store', 'auto', 'quote']) assert.ok(store12.includes(`'${k}'`), k);
  assert.doesNotMatch(store12, /優惠券/);
});
test('S61：不新增 LINE 推播（C13 只有四個動作）', () => {
  for (const f of ['store12.js', 's61.js', 's61d.js']) assert.doesNotMatch(src('jiujujia/' + f), /\/api\/line|linePush|pushMessage|demoline/i, f);
});
