// S54 第二批（B1～B13）：最新的四個分頁、社群、看板、貼文、個人頁、依空間逛與賣場評價、品牌頁、揪心願頁、年度好物大賞、揪感心循環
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
const BADGES = ['新來報到', '好幫手', '最佳解答', '熱心解惑', '實拍分享'];

test('B1/B2 最新有四個分頁；社群分推薦、追蹤、看板；貼文最多兩行、五種徽章、沒有已認證、只有一顆揪揪圓鈕', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await page.click('[data-nav="news"]'); await page.waitForTimeout(400);
  await expect(page.locator('#view .top h1')).toHaveText('最新');
  await expect(page.locator('#view [data-s54b^="tab|"]')).toHaveText(['分享好生活', '影音專區', '當期活動', '揪居家社群']);
  await expect(page.locator('#view nav.nav [aria-current="page"]')).toContainText('最新');
  await expect(page.locator('#view')).toContainText('扶手要裝多高？三種高度實測');
  await page.click('[data-s54b="tab|vid"]');
  await expect(page.locator('#view')).not.toContainText('會員實拍'); // S60：分類沿用現行 App
  await page.click('[data-s54b="tab|act"]');
  await expect(page.locator('#view [data-s54b="tab|act"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#view')).toContainText('全國電子年度好物大賞 2027');
  await page.click('[data-s54b="tab|comm"]');
  await expect(page.locator('#view')).toContainText('爸媽家最近有什麼小困擾？');
  await expect(page.locator('#view .s52fab')).toHaveCount(0); // 右下發文浮動鈕拿掉
  await expect(page.locator('#view .aifab')).toHaveCount(1); // 全 App 只留揪揪一顆
  await page.click('[data-s54b="more|comm"]');
  await expect(page.locator('#view [data-s54b^="csub|"]')).toHaveText(['推薦', '追蹤', '看板']);
  // 貼文最多兩行：第一行名字、第二行一個徽章
  const posts = page.locator('#view .s54bpost');
  expect(await posts.count()).toBeGreaterThan(3);
  for (let i = 0; i < await posts.count(); i++) {
    const p = posts.nth(i);
    expect(await p.locator('.s54bnm').count()).toBe(1);
    expect(await p.locator('.s54bbd').count()).toBeLessThanOrEqual(1);
    if (await p.locator('.s54bbd').count()) expect(BADGES).toContain((await p.locator('.s54bbd').innerText()).trim());
  }
  const txt = await page.locator('#view').innerText();
  expect(txt).not.toMatch(/已認證|未認證/);
  await expect(page.locator('#view .s54bco').first()).toHaveText('合作'); // 校園大使的合作標籤固定顯示
  await expect(page.locator('#view')).toContainText('王小明｜門市店員');
  await page.click('[data-s54b="csub|boards"]');
  await expect(page.locator('#view')).toContainText('商品分類（同官網）');
  await expect(page.locator('#view')).toContainText('保固與客服');
  await expect(page.locator('#view')).toContainText('暫不開社群，可問門市');
  await page.fill('#s54bQ', '冷氣');
  await expect(page.locator('#view .s54bgh', { hasText: '大型家電' })).toBeHidden();
  await expect(page.locator('#view .s54bgh', { hasText: '冷暖空調' }).first()).toBeVisible();
  expect(errs).toEqual([]);
});

test('B4/B5/B8/B10 看板內頁、貼文內頁（@揪揪、選解答、排序）、個人頁與換頭貼、改名規則', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await page.click('[data-nav="news"]'); await page.click('[data-s54b="more|comm"]'); await page.click('[data-s54b="csub|boards"]');
  await page.click('[data-s54b="board|night"]');
  await expect(page.locator('#view')).toContainText('管理：門市店員＋總部');
  await expect(page.locator('#view')).toContainText('你想問什麼？');
  await expect(page.locator('#view [data-s54b^="bsort|"]')).toHaveText(['熱門', '最新']);
  await expect(page.locator('#view')).toContainText('置頂｜板規與常見問題（8）');
  await expect(page.locator('#view')).toContainText('此問題涉及自行改電線，內容已收合');
  await page.click('#view [data-s54b="post|p7"]');
  await expect(page.locator('#view [data-s54b^="csort|"]')).toHaveText(['熱門', '由舊至新', '由新至舊', '我的']);
  await expect(page.locator('#view .s54bsum')).toContainText('討論摘要（14 則留言）');
  await expect(page.locator('#view .s54bsum')).toContainText('揪揪整理自本篇留言，AI 產生，可能有誤');
  await expect(page.locator('#view .s54bmain')).toContainText('#已解決');
  await expect(page.locator('#view .s54bcm.sol')).toContainText('發問者選的解答');
  await expect(page.locator('#view .s54bcm.sol')).toContainText('最佳解答');
  await expect(page.locator('#view')).not.toContainText('看解答（B1）');
  await page.click('[data-s54b="jump|c2"]');
  // 改選別則：解答換到吳師傅，狀態仍為已解決
  await page.click('[data-s54b="solve|p7|c2"]');
  await expect(page.locator('#view .s54bcm.sol')).toContainText('吳師傅');
  await page.click('[data-s54b="solve|p7|c2"]');
  await expect(page.locator('#view .s54bmain')).toContainText('#討論中');
  await page.click('[data-s54b="reps|p7c1"]');
  await expect(page.locator('#view .s54brep')).toHaveCount(3);
  await page.fill('#s54bIn', '想問轉角那顆要多高'); await page.press('#s54bIn', 'Enter');
  await expect(page.locator('#view')).toContainText('想問轉角那顆要多高');
  // 個人頁：點頭貼進入；換頭貼 20 款；名字保留字不可用
  await page.click('#view .s54bcm [data-s54b="prof|wu"]');
  await expect(page.locator('#view')).toContainText('證照與訓練');
  await expect(page.locator('#view')).not.toContainText('刑事紀錄');
  await page.click('[data-a="back"]');
  await page.click('#view .s54bmain [data-s54b="prof|me"]');
  await expect(page.locator('#view')).toContainText('我的成就');
  await page.click('[data-s54b="avs"]');
  await expect(page.locator('#view .s54bavg button')).toHaveCount(20);
  await page.click('[data-s54b="avpick|9"]');
  await expect(page.locator('#view [data-s54b="avpick|9"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('[data-s54b="rename"]'); await page.fill('#s54bNm', '門市小幫手'); await page.click('[data-s54b="rensave"]');
  await expect(page.locator('#view')).not.toContainText('已改名字');
  await page.fill('#s54bNm', '小陳的女兒'); await page.click('[data-s54b="rensave"]');
  await expect(page.locator('#view')).toContainText('小陳的女兒');
  await page.click('[data-s54b="badge|ac"]');
  await expect(page.locator('#view [data-s54b="badge|ac"]')).toHaveText('顯示中');
  await expect(page.locator('#view [data-s54b="badge|night"]')).toHaveText('已隱藏');
  expect(errs).toEqual([]);
});

test('B6/B7 依空間逛卡片有星等分布與看方案；方案頁賣場評價用遮罩編號；品牌頁標籤', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'eshop');
  await expect(page.locator('#view [data-s54c^="tw|"]')).toHaveText(['商品分類', '品牌購物', '依空間逛']);
  await page.click('[data-s54c="tw|space"]');
  // S93-11：依空間逛改格局公版版型，三種檢視
  const card = page.locator('#view .s54csp');
  await expect(card.locator('[data-s54c^="spv|"]')).toHaveText(['空間卡片', '長輩困擾', '家的平面圖']);
  await expect(card).toContainText('已開放（1）');
  await expect(card).toContainText('陸續開放（4）');
  await expect(card.locator('.tplc[data-s54c="plan"]')).toContainText('揪夜安');
  await expect(card.locator('.tplc[data-s54c="plan"]')).toContainText('組合價 $3,399 起');
  await expect(card.locator('.tplc.dev')).toHaveCount(4);
  await page.click('#view [data-s54c="spv|p"]');
  await expect(page.locator('#view .s54csp')).toContainText('半夜起床怕跌倒');
  await page.click('#view [data-s54c="spv|m"]');
  await expect(page.locator('#view .s54csp .pin.on')).toContainText('揪夜安');
  await page.click('#view [data-s54c="spv|c"]');
  await page.click('#view .tplc[data-s54c="plan"]');
  await expect(page.locator('#view .top h1')).toHaveText('揪夜安'); // S93-12：標題改方案名
  await page.click('#view [data-x35t="3"]'); // S105：評價在「評價」子頁
  await expect(page.locator('#view [data-s54crev]')).toContainText('大家常提到');
  await expect(page.locator('#view [data-s54crev]')).toContainText('揪揪整理自 26 則評價，AI 產生，可能有誤');
  await expect(page.locator('#view')).not.toContainText('看大家怎麼說');
  await expect(page.locator('#view .s54crv')).toHaveCount(2); // S93-12：先看 2 則
  await page.click('#view .s54cmore');
  const ids = await page.locator('#view .s54crv .s54crh b').allInnerTexts();
  expect(ids.length).toBeGreaterThan(3);
  for (const i of ids) expect(i).toMatch(/^[A-Z]\*{5}\d{2}$/);
  await expect(page.locator('#view .s54crv .s54cgray').first()).toBeVisible();
  await expect(page.locator('#view [data-s54crev]')).not.toContainText(/新來報到|好幫手|最佳解答|熱心解惑|實拍分享/);
  await expect(page.locator('#view .s54crv', { hasText: 'K*****05' })).toContainText('王小明｜門市店員');
  await expect(page.locator('#view')).toContainText('完工驗收後才能寫評價');
  await page.click('[data-s54c="rfil|3 星以下"]');
  await expect(page.locator('#view .s54crv')).toHaveCount(2);
  await page.click('[data-s54c="pv|0"]');
  await expect(page.locator('#view [data-s54cpv] img')).toHaveCount(11);
  await page.click('[data-s54c="pvx"]');
  // 品牌頁：品牌館 5 個不變；年度好物標籤只在公布結果後出現；一件商品最多一個標籤
  await go(page, 'eshop'); await page.click('[data-s54c="tw|brand"]');
  await expect(page.locator('#view .s54cbc button')).toHaveText(['dyson', 'HITACHI', 'LG 樂金', 'Panasonic', 'SAMSUNG']);
  await expect(page.locator('#view .s54ctag:not(.no)')).toHaveText(['揪居家適用']);
  await go(page, 'award'); await page.click('[data-s54c="atab|win"]'); await page.click('[data-s54c="pubdemo"]');
  await go(page, 'eshop');
  await expect(page.locator('#view .s54ctag:not(.no)')).toHaveText(['揪居家適用', '年度好物']);
  expect(errs).toEqual([]);
});

test('B3/B11 揪心願頁結構；B12 年度好物大賞；B13 家電檔案的揪感心循環', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'wall'); await page.waitForTimeout(800);
  await expect(page.locator('#view .top h1')).toHaveText('揪心願');
  await expect(page.locator('#view [data-s54c^="wsub|"]')).toHaveText(['家庭', '公益', '企業']);
  await expect(page.locator('#view [data-s54c^="wline|"]')).toHaveText(['我家出題', '全國電子']);
  await expect(page.locator('#view')).toContainText('從自己家遇到的問題出發');
  await expect(page.locator('#view')).toContainText('30 天 20 戶、90 天 50 戶、100 戶進每季審查，通過才開放預購。');
  await page.click('[data-s54c="rule"]');
  await expect(page.locator('#view')).toContainText('不公開任何家庭的內容');
  await expect(page.locator('#view [data-s54c^="wf|"]')).toHaveText([/^全部 \d/, /^預購中 \d/, /^季審中 \d/, /^集共鳴 \d/]);
  await expect(page.locator('#view')).not.toContainText('已併入');
  await expect(page.locator('#view')).not.toContainText('我的闖關進度與點數');
  await expect(page.locator('#view .s54cwc .ht').first()).toContainText('#居家安全照明');
  await expect(page.locator('#view .s54cwc').first()).toContainText('做過 62 戶');
  await expect(page.locator('#view .s54cwc').first()).toContainText('前往預購：可調光感應夜燈組');
  await expect(page.locator('#view .s54cwc').nth(1)).toContainText('我也需要');
  expect((await page.locator('#view .s54cwc').allInnerTexts()).join('')).not.toContain('陳小姐'); // 卡片上不放出題者
  await expect(page.locator('#view [data-wcreate]')).toHaveText('許一個揪心願');
  await expect(page.locator('#view .aifab')).toHaveCount(1);
  await page.click('[data-s54c="wsub|pub"]');
  await expect(page.locator('#view')).toContainText('全國電子 × 華山基金會');
  // 年度好物大賞
  await go(page, 'award');
  await expect(page.locator('#view .top h1')).toHaveText('年度好物大賞');
  await expect(page.locator('#view [data-s54c^="atab|"]')).toHaveText([/網友票選組/, /達人評選組/, /得獎名單/]);
  await page.click('[data-s54c="zone2"]');
  await expect(page.locator('#view .top h1')).toHaveText('揪夜安｜臥室到浴室');
  await expect(page.locator('#view')).toContainText('揪夜安已投 1／3 類');
  await expect(page.locator('#view')).toContainText('浴室防滑獎');
  await page.click('[data-s54c="opt|easy|rail"]'); await page.click('[data-s54c="cast|easy"]');
  await expect(page.locator('#view')).toContainText('揪夜安已投 2／3 類');
  // 家電檔案：揪感心循環
  await go(page, 'hf');
  await page.evaluate(() => document.querySelector('[data-hc]').click()); await page.waitForTimeout(500);
  const cir = page.locator('#view [data-s54ccir]');
  await expect(cir).toContainText('揪感心｜這台冷氣的一生');
  await expect(cir.locator('.n')).toHaveCount(5);
  await expect(cir).toContainText('換新，舊機免費回收');
  await expect(cir.locator('[data-s4mt]')).toHaveText('預約保養');
  await expect(page.locator('#view')).toContainText('我家的揪感心紀錄');
  await expect(page.locator('#view')).toContainText('廢四機回收專線 0800-085717');
  await expect(page.locator('#view')).not.toContainText('減碳公斤');
  expect(errs).toEqual([]);
});
