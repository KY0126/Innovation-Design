// S54 B14：揪心願只留社群看板一個入口；為你推薦只有推薦；公益、企業版型同家庭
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
const go = (page, v) => page.evaluate(x => window.JJJ.go(x), v).then(() => page.waitForTimeout(500));

test('B14 看板的揪心願入口卡一律開到 家庭 › 我家出題；首頁沒有揪心願快捷', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  // 先把揪心願停在 企業 與「全國電子」路線，再從看板進入
  await go(page, 'wall'); await page.waitForTimeout(800);
  await page.click('[data-s54c="wline|hq"]'); await page.click('[data-s54c="wsub|corp"]');
  await go(page, 'cm'); await page.click('[data-s54b="csub|boards"]');
  await expect(page.locator('#view .s54bwish')).toContainText('揪心願');
  await page.click('#view .s54bwish'); await page.waitForTimeout(800);
  await expect(page.locator('#view .top h1')).toHaveText('揪心願');
  await expect(page.locator('#view [data-s54c^="wsub|"][aria-selected="true"]')).toHaveText('家庭');
  await expect(page.locator('#view [data-s54c="wline|own"]')).toHaveAttribute('aria-pressed', 'true');
  // 首頁沒有揪心願快捷，mw 頁面拿掉
  await go(page, 'home');
  await expect(page.locator('#view [data-go="mw"]')).toHaveCount(0);
  await go(page, 'm2');
  await expect(page.locator('#view [data-go="mw"]')).toHaveCount(0);
  await expect(page.locator('#view')).not.toContainText('看看大家的心願');
  expect(await page.evaluate(() => typeof window.JJJ.V.mw)).toBe('undefined');
  expect(errs).toEqual([]);
});

test('B14 為你推薦只有推薦（沒有分頁），推薦直接是全部服務', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'rec');
  await expect(page.locator('#view .top h1')).toHaveText('為你推薦');
  await expect(page.locator('#view [data-k4rt]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('不知道從哪裡改？');
  await expect(page.locator('#view')).toContainText('幫我挑');
  await expect(page.locator('#view')).toContainText('目前營運階段');
  await expect(page.locator('#view [data-svview]')).toHaveText(['卡片', '清單', '平面圖']);
  await expect(page.locator('#view')).toContainText('全家場域方案'.slice(0, 0) + '長輩家的安全');
  await expect(page.locator('#view [data-go="x0"]')).toHaveCount(0); // 不再多一層「全部服務」列
  await expect(page.locator('#view')).not.toContainText('我家許過的願');
  expect(errs).toEqual([]);
});

test('B14 家庭先放「我家許過的願」；三個分頁沒有小字說明；公益、企業同版型', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'wall'); await page.waitForTimeout(800);
  const v = page.locator('#view');
  await expect(v.locator('[data-s54c^="wsub|"]')).toHaveText(['家庭', '公益', '企業']);
  await expect(v).not.toContainText('試點 1 個專案');
  // 第一張卡是我家許過的願，後面才是規則列、篩選、心願卡
  const cards = v.locator('.scroll .card');
  await expect(cards.first()).toContainText('我家許過的願');
  await expect(cards.first()).toContainText('門市已回覆');
  await expect(cards.first()).toContainText('門市回覆：');
  const y = async sel => (await v.locator(sel).first().boundingBox()).y;
  expect(await y('.s54cmine')).toBeLessThan(await y('.s54crule'));
  expect(await y('.s54crule')).toBeLessThan(await y('.s54cchips2'));
  expect(await y('.s54cchips2')).toBeLessThan(await y('.s54cwc'));
  await page.click('[data-s54c="wline|hq"]');
  await expect(v).not.toContainText('我家許過的願');
  await page.click('[data-s54c="wline|own"]');
  // 公益
  await page.click('[data-s54c="wsub|pub"]');
  await expect(v).toContainText('基金會、社福團體、社區據點發起的專案');
  await expect(v).toContainText('受益戶由立案單位轉介，不公開個人資料。');
  await expect(v.locator('[data-s54c="rl|pub"]')).toHaveText('規則｜展開');
  await expect(v.locator('.s54cchips2 button')).toHaveText(['全部 3', '募集中 0', '施工中 0', '已完成 3']);
  await expect(v.locator('.s54cwc')).toHaveCount(3);
  await expect(v.locator('.s54cwc .btn')).toHaveText(['看活動成果', '看活動成果', '看活動成果']);
  await expect(v.locator('.s54cwc .badge')).toHaveText(['已完成', '已完成', '已完成']);
  await expect(v.locator('.s54cwc').first()).toContainText('全國電子 × 華山基金會（2025 年實際合作）');
  await expect(v.locator('.s54cwc').first()).toContainText('#社區送暖');
  await expect(v.locator('.s54cwc').nth(2)).toContainText('全國電子 × 恆隆行（Dyson）× 勵馨基金會');
  await expect(v).toContainText('以上是全國電子做過的公益合作');
  await expect(v).not.toContainText('永齡'); await expect(v).not.toContainText('冬天洗澡');
  await expect(v.locator('.s54ccta .btn')).toHaveText('機構發起公益專案'); await expect(v.locator('.s54ccta')).toContainText('陸續開放'); await expect(v.locator('.s54ccta')).not.toContainText('擴展期開放');
  await page.click('[data-s54c="rl|pub"]'); await expect(v.locator('[data-s54c="rl|pub"]')).toHaveText('規則｜收合');
  await page.click('[data-s54c="pc|pub|募集中"]'); await expect(v.locator('.s54cwc')).toHaveCount(0);
  await page.click('[data-s54c="pc|pub|all"]');
  await page.click('.s54cwc [data-s54c="det|pub|0"]');
  await expect(v.locator('.sheet')).toContainText('資料來源：蕃薯藤新聞（2025/10/03）');
  await page.click('.sheet [data-s54c="dx"]');
  await page.click('.s54cwc [data-s54c="det|pub|1"]');
  await expect(v.locator('.sheet')).toContainText('花蓮光復鄉');
  await expect(v.locator('.sheet')).toContainText('資料來源：新聞報導');
  await page.click('.sheet [data-s54c="dx"]'); await expect(v.locator('.sheet')).toHaveCount(0);
  // 企業
  await page.click('[data-s54c="wsub|corp"]');
  await expect(v).toContainText('企業、品牌和全國電子一起做的合作專案');
  await expect(v).toContainText('家人可以許願想要的合作，企業也可以提案。');
  await expect(v.locator('.s54cchips2 button')).toHaveText(['全部 3', '汰舊換新 1', '新品引進 2']);
  await expect(v.locator('.s54cwc .btn')).toHaveText(['看合作內容', '看合作內容', '看合作內容']);
  await expect(v.locator('.s54cwc .badge')).toHaveText(['已完成', '已推出', '已推出']);
  await expect(v.locator('.s54cwc').first()).toContainText('全國電子 × PHILIPS（2026 年 8/17～9/30）');
  await expect(v).not.toContainText('員工爸媽家的揪夜安'); await expect(v).not.toContainText('冬天熱水器');
  await expect(v.locator('.s54ccta .btn')).toHaveText('企業合作提案'); await expect(v.locator('.s54ccta')).toContainText('陸續開放'); await expect(v.locator('.s54ccta')).not.toContainText('擴展期開放');
  await page.click('[data-s54c="pc|corp|新品引進"]'); await expect(v.locator('.s54cwc')).toHaveCount(2);
  await page.click('.s54cwc [data-s54c="det|corp|2"]');
  await expect(v.locator('.sheet')).toContainText('三麗鷗');
  await expect(v.locator('.sheet')).toContainText('資料來源：新聞報導');
  await expect(v.locator('#view .aifab, .aifab')).toHaveCount(1);
  expect(await page.evaluate(() => document.querySelector('#view').innerText.includes('→'))).toBe(false);
  expect(errs).toEqual([]);
});
