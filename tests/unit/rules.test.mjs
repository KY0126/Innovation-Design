// 領域鐵律的數字守門（R7、R8）：共用設定檔建立前，先檢查程式裡的數字和規範一致
// 規範數字改了（例如 11/27 交流會重算），這裡會先失敗，提醒同步修改程式與計畫書
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';
const store3 = src('jiujujia/store3.js'), wish = src('jiujujia/wish.js');

test('R8：揪心願三段門檻是 30 天 20 戶、90 天 50 戶、最終 100 戶', () => {
  const m = store3.match(/STAGES\s*=\s*(\[\[.*?\]\])/);
  assert.ok(m, '找不到 STAGES');
  assert.deepEqual(JSON.parse(m[1]), [[20, 30], [50, 90], [100, 0]]);
  assert.match(wish, /\[20, 50, 100\]/, '作品頁進度條刻度要和門檻一致');
});
test('R8：沒有訂閱該場域方案的家庭不能按「我也需要」', () => {
  assert.match(store3, /的家庭才能按「我也需要」/);
  assert.match(store3, /403\)/);
});
test('R7：揪夜安組合包一次付清（3,399／5,299／6,799，不收月費）；擴展期方案待重算、問答不寫月費金額', () => {
  const kb = src('jiujujia/jiujiu-kb.json').replace(/[⟦⟧]/g, ''); // 12/07 常見問題移到揪揪大腦（jiujiu-kb.json）
  assert.match(kb, /夜燈組 \$3,399、夜燈＋防滑組 \$5,299、夜燈＋防滑＋扶手組 \$6,799/);
  assert.match(kb, /不收月費/);
  // 12/14 15:48 使用者「確認」：揪食光、揪團聚、揪清爽寫「價格待重算」；揪全家一次付清 $11,499 或以租代買每月 $479 × 24 期（分期，不是月費）
  assert.match(kb, /擴展期會再開放揪食光、揪團聚、揪清爽（價格待重算）；四個場域都要時改用揪全家全屋套餐，一次付清 \$11,499，或每月 \$479 × 24 期/);
  assert.doesNotMatch(kb, /揪(食光|團聚|清爽)每月/); // 不可再出現「揪食光每月 +200」這類每月加價
  assert.doesNotMatch(kb, /每月 ?(\+?\d+|\d+ ?元)/);
});
