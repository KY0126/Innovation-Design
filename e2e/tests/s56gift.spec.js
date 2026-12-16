// S56 揪居家周邊好禮（原「集章」）：最新›當期活動›登記抽 › 詳情（輪播、任務進度、登記抽獎）；為你推薦不再有集章分頁
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

async function login(page, email) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}
const go = (page, v) => page.evaluate(x => window.JJJ.go(x), v).then(() => page.waitForTimeout(400));
async function openGift(page) {
  await page.click('[data-nav="news"]'); await page.waitForTimeout(300);
  await page.click('[data-s54b="tab|act"]');
  await page.click('[data-s54b="nc|act|登記抽"]');
  await page.click('#view [data-go="gift"]');
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
}

test('為你推薦沒有集章分頁；當期活動›登記抽有活動卡，詳情開到活動詳情', async ({ page }) => {
  const errs = await login(page, 'chen@example.com');
  await go(page, 'rec');
  await expect(page.locator('#view .top h1')).toHaveText('為你推薦');
  await expect(page.locator('#view [data-k4rt]')).toHaveCount(0);
  await expect(page.locator('#view')).not.toContainText('集章');
  await page.click('[data-nav="news"]'); await page.waitForTimeout(300);
  await page.click('[data-s54b="tab|act"]');
  await expect(page.locator('#view .k4gcard')).toHaveCount(1); // 全部活動也放一張
  await expect(page.locator('#view [data-go="award"]')).toHaveCount(1); // 原本的票選入口保留
  await page.click('[data-s54b="nc|act|空調特輯"]');
  await expect(page.locator('#view')).toContainText('暫無相關內容');
  await expect(page.locator('#view .k4gcard')).toHaveCount(0);
  await page.click('[data-s54b="nc|act|登記抽"]');
  const card = page.locator('#view .k4gcard');
  await expect(card).toContainText('＝ 登記抽 ＝');
  await expect(card).toContainText('揪居家周邊好禮｜完成任務換好禮、登記抽獎');
  await expect(card).toContainText('2026/12/15-2027/06/30');
  await expect(card.locator('img')).toHaveAttribute('src', 'home/gift/gift_cover_A_v1.jpg');
  await card.locator('[data-go="gift"]').click();
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
  await expect(page.locator('#view')).toContainText('揪居家周邊好禮｜2026/12/15-2027/06/30｜高雄三家試點門市限定');
  await expect(page.locator('#view')).not.toContainText('擴展期開放');
  await expect(page.locator('#view')).not.toContainText('集章');
  expect((await page.request.get('/jiujujia/home/gift/gift_cover_A_v1.jpg')).status()).toBe(200);
  expect(errs).toEqual([]);
});

test('分類 chips 篩選輪播：全部 14 張（封面＋回家積木 A～G＋6 款好禮）、積木 10、絨毛玩偶 1、居家織品 2；可以換的排前面', async ({ page }) => {
  const errs = await login(page, 'chen@example.com');
  await go(page, 'gift');
  await expect(page.locator('[data-k4g^="cat|"]')).toHaveText(['全部', '積木', '絨毛玩偶', '居家織品']);
  await expect(page.locator('.k4gs')).toHaveCount(14);
  await expect(page.locator('#k4gc')).toHaveText('1／14');
  expect(await page.locator('#k4gdots i').count()).toBe(14);
  // 12/16：每一款回家積木都有完整圖與名稱；只有 G 能分三階兌換，A～F 陸續推出
  await expect(page.locator('.k4gs[data-k4ghb] b')).toHaveText(['媽媽的老公寓', '我們長大的家', '我們的第一個家', '兩個人的退休宅', '一個人的小窩', '搬到一樓的那間房', '阿公阿嬤的老透天']);
  await expect(page.locator('.k4gs[data-k4ghb="G"]')).toContainText('分 1F、2F、3F 三階兌換');
  await expect(page.locator('.k4gs[data-k4ghb="A"]')).toContainText('陸續推出');
  // 預設完成 4 項：3 項可換的（1F、吊飾）排前面，6、10 項的在後面
  await expect(page.locator('.k4gs[data-k4gid]').first()).toHaveAttribute('data-k4gid', 'charm');
  await expect(page.locator('.k4gs[data-k4gid="charm"]')).toContainText('完成 3 項可換｜可以換');
  await expect(page.locator('.k4gs[data-k4gid="2F"]')).toContainText('再 2 項');
  await expect(page.locator('.k4gs[data-k4gid="blanket"]')).toContainText('再 6 項');
  await page.click('[data-k4g="cat|積木"]');
  await expect(page.locator('.k4gs')).toHaveCount(10);
  await expect(page.locator('#k4gc')).toHaveText('1／10');
  await expect(page.locator('#view')).toContainText('1F＋2F＋3F 集齊一棟高雄老透天');
  await page.click('[data-k4g="cat|絨毛玩偶"]'); await expect(page.locator('.k4gs')).toHaveCount(1);
  await page.click('[data-k4g="cat|居家織品"]'); await expect(page.locator('.k4gs')).toHaveCount(2);
  await expect(page.locator('.k4gs[data-k4gid="blanket"]')).toContainText('抱枕、打開是毯子、披著是斗篷');
  await page.click('[data-k4g="cat|全部"]');
  // 左右滑到第 3 張，計數與圓點同步（不自動播放）
  await page.evaluate(() => { const c = document.getElementById('k4gcar'); c.scrollLeft = c.clientWidth * 2; });
  await expect(page.locator('#k4gc')).toHaveText('3／14');
  await expect(page.locator('#k4gdots i.on')).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('兌換後完成項數不減少，該張改顯示已兌換並排到最後；同階另一款標示已換另一款', async ({ page }) => {
  const errs = await login(page, 'chen@example.com');
  await go(page, 'gift');
  await expect(page.locator('.k4big b')).toHaveText('4');
  await page.click('.k4gs[data-k4gid="1F"] [data-k4red="3"]');
  await expect(page.locator('#view .top h1')).toHaveText('3 項兌換');
  await expect(page.locator('.k4ch .c.on')).toContainText('1F 積木'); // 從 1F 那張進來，預設選積木
  await page.click('[data-k4redgo]');
  await page.click('[data-k4cxgo]');
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
  await expect(page.locator('.k4big b')).toHaveText('4');
  await expect(page.locator('.k4gs[data-k4gid="1F"]')).toContainText('已兌換');
  await expect(page.locator('.k4gs[data-k4gid="charm"]')).toContainText('同階已換另一款');
  await expect(page.locator('.k4gs[data-k4gid="1F"] [data-k4red]')).toHaveCount(0);
  const ids = await page.locator('.k4gs[data-k4gid]').evaluateAll(a => a.map(x => x.dataset.k4gid));
  expect(ids.slice(-2).sort()).toEqual(['1F', 'charm']);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_stamp')).n)).toBe(4);
  expect(errs).toEqual([]);
});

test('任務進度、下一步、看全部任務 11 項；活動辦法展開；登記抽獎後變已登記', async ({ page }) => {
  const errs = await login(page, 'chen@example.com');
  await go(page, 'gift');
  await expect(page.locator('.k4gprog')).toContainText('我家的任務進度｜');
  await expect(page.locator('.k4gprog')).toContainText('家人一起完成');
  await expect(page.locator('.k4gprog .k4big')).toHaveText('4項已完成');
  await expect(page.locator('.k4gcc i')).toHaveText(['3', '6', '10']);
  await expect(page.locator('.k4gcc i.dn')).toHaveCount(1);
  await expect(page.locator('.k4gcc i.cu')).toHaveText('6');
  await expect(page.locator('.k4gcc span')).toHaveText(['可以換 1 樣', '再 2 項', '再 6 項']);
  await expect(page.locator('[data-k4g^="do|"]')).toHaveText(['去做', '去投票']);
  await expect(page.locator('[data-k4g="all"]')).toHaveText('看全部任務（11）');
  await page.click('[data-k4g="all"]');
  await expect(page.locator('.k4gfull .k4gk')).toHaveCount(11);
  await expect(page.locator('.k4gfull .k4gh b')).toHaveText(['先評估', '再改善', '後關心', '隨時']);
  await expect(page.locator('.k4gfull')).toContainText('已完成 11/22');
  await expect(page.locator('.k4gfull')).toContainText('已完成 12/1');
  await expect(page.locator('.k4gfull')).toContainText('年度到府健檢');
  await expect(page.locator('.k4gprog .k4big b')).toHaveText('4'); // 收合展開不影響項數
  await expect(page.locator('.k4gul')).toHaveCount(0);
  await page.click('[data-k4g="rules"]');
  await expect(page.locator('.k4gul li')).toHaveCount(6);
  await expect(page.locator('.k4gul')).toContainText('兌換後，已完成的項數不會減少');
  await expect(page.locator('.k4gbar')).toContainText('本月登記抽');
  await expect(page.locator('.k4gbar')).toContainText('完成 3 項可登記｜1/5 公布');
  await page.click('[data-k4g="reg"]');
  await expect(page.locator('.k4gbar')).toContainText('已登記本月抽獎，1/5 公布');
  await expect(page.locator('.k4gbar .btn')).toHaveText('已登記');
  await expect(page.locator('.k4gbar .btn')).toBeDisabled();
  await expect(page.locator('.k4gprog .k4big b')).toHaveText('4'); // 登記不影響兌換
  expect(errs).toEqual([]);
});

test('完成任務提示：giftToast 出現「看可換的好禮」，點了開到活動詳情', async ({ page }) => {
  const errs = await login(page, 'chen@example.com');
  await go(page, 'home');
  await page.evaluate(() => window.JJJ.giftToast('免費居家診斷'));
  await expect(page.locator('#k4gtoast')).toContainText('完成 1 項任務：免費居家診斷');
  await page.click('[data-k4g="toast"]');
  await expect(page.locator('#view .top h1')).toHaveText('活動詳情');
  await expect(page.locator('#k4gtoast')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('手機寬度：登記抽獎底欄在導覽上方、不被揪問 AI 圓鈕蓋住；看過的畫面都沒有「集章」', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await login(page, 'chen@example.com');
  await openGift(page);
  await page.waitForTimeout(300);
  const bar = await page.locator('.k4gbar .btn').boundingBox(), fab = await page.locator('.aifab').boundingBox(), nav = await page.locator('#view nav.nav').boundingBox();
  expect(bar && fab && nav).toBeTruthy();
  const barBox = await page.locator('.k4gbar').boundingBox(); expect(barBox.y + barBox.height).toBeLessThanOrEqual(nav.y + 2); // 底欄在導覽上方
  const overlap = !(fab.x + fab.width <= bar.x || fab.x >= bar.x + bar.width || fab.y + fab.height <= bar.y || fab.y >= bar.y + bar.height);
  expect(overlap).toBe(false);
  await expect(page.locator('.k4gbar .btn')).toBeVisible();
  for (const v of ['rec', 'gift', 'zcol', 'zred', 'news']) { await go(page, v); expect(await page.locator('#view').innerText(), v).not.toMatch(/集章|蓋章|\d 章/); }
  expect(errs).toEqual([]);
});
