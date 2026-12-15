// 12/15 S82：幫我挑「點選作答｜跟揪揪說」、揪揪畫重點、摘要確認卡、推薦頁討論；S82-B 選項方框改右側圓圈；S81-P 共用商品動作列
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const FN = '**/functions/v1/jjj-pick-chat';

async function open(page, backend) {
  const errs = await fresh(page);
  const calls = [];
  await page.route(FN, async r => { const b = JSON.parse(r.request().postData() || '{}'); calls.push(b); await r.fulfill({ status: backend ? 200 : 503, contentType: 'application/json', body: JSON.stringify(backend ? backend(b) : { error: 'down' }) }); });
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(600);
  await page.evaluate(() => { const J = window.JJJ; J.S.svq = { step: 0, who: [], worry: [], room: [], mob: [], manual: true }; J.tourGo([J.S.stack[0], 'svq']); });
  await page.waitForTimeout(400);
  return { errs, calls };
}

test('S82 跟揪揪說（後端沒回應時用規則）：畫重點、主動反問、方案小卡、確認卡、推薦頁討論', async ({ page }) => {
  const { errs, calls } = await open(page);
  // 點選作答：切換鈕、方框改圓圈、沒有揪問 AI 浮動鈕
  await expect(page.locator('.pkseg [data-pk="tap"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#view .opt .ckc')).toHaveCount(4);
  await expect(page.locator('#view')).not.toContainText('☐');
  await page.click('[data-svqo^="0|長輩獨居"]');
  await expect(page.locator('#view [data-svqo^="0|長輩獨居"] .ckc.on')).toHaveCount(1);
  await expect(page.locator('.aifab:visible')).toHaveCount(0);
  // 跟揪揪說：不顯示題數與進度
  await page.click('.pkseg [data-pk="chat"]');
  await expect(page.locator('#pkS')).toContainText('想到什麼說什麼就好');
  await expect(page.locator('#view')).not.toContainText('／4');
  await page.fill('#pkQ', '我媽 78 歲自己住，晚上會起來上廁所兩三次，浴室那邊很暗');
  await page.click('#pkForm button[type=submit]');
  await expect(page.locator('#pkS .aim').last()).toContainText('走道', { timeout: 15_000 });
  await expect(page.locator('#pkS .pkhl').first()).toBeVisible();
  expect(await page.locator('#pkS .pkhl').allInnerTexts()).toEqual(expect.arrayContaining(['自己住', '很暗']));
  await expect(page.locator('.pktip')).toHaveText('揪揪幫你畫了重點，最後整理給你確認');
  await page.fill('#pkQ', '走道比較暗，浴室有燈但開關在裡面');
  await page.click('#pkForm button[type=submit]');
  await expect(page.locator('#pkS .pkpc')).toContainText('揪夜安組合包', { timeout: 15_000 });
  await expect(page.locator('.pktip')).toHaveCount(1); // 小字只出現一次
  // 反問揪揪
  await page.click('.pkpc [data-pksay^="為什麼推薦"]');
  await expect(page.locator('#pkS .aim').last()).toContainText('浴室這段路', { timeout: 15_000 });
  await page.locator('.aichip', { hasText: '整理成建議' }).click();
  await expect(page.locator('.pksum')).toContainText('長輩獨居');
  await expect(page.locator('.pksum')).toContainText('臥室到浴室');
  // 修改：回點選作答的那一題，按下一題回確認卡
  await page.click('[data-pkedit="3"]');
  await page.click('[data-svqo^="3|會扶牆或家具"]');
  await page.click('[data-svqn="next"]');
  await expect(page.locator('.pksum')).toContainText('會扶牆或家具');
  await expect(page.locator('.pkrow', { hasText: '走路' }).locator('.src')).toHaveText('點選');
  await page.click('[data-pk="ok"]');
  await expect(page.locator('#view')).toContainText('建議先做這');
  await expect(page.locator('.pkdis')).toContainText('跟揪揪討論這個建議');
  await page.click('[data-pkdis="也想顧廚房"]');
  await expect(page.locator('#pkS .aim').last()).toContainText('廚房', { timeout: 15_000 });
  // 確認卡送出時記一次 confirm（後端掛掉也不影響畫面）
  expect(calls.filter(c => c.action === 'confirm').length).toBe(1);
  expect(calls.filter(c => c.action === 'chat').every(c => c.demo === true && c.rule && c.rule.reply)).toBe(true);
  expect(errs).toEqual([]);
});

test('S82 後端用 Gemini 回答時，欄位只收選項原文、重點字只收原句裡有的', async ({ page }) => {
  const { errs } = await open(page, b => b.action === 'confirm' ? { ok: true, saved: 3 } : { via: 'gemini', reply: '了解！想先從臥室到浴室開始嗎？', highlights: ['自己住', '不存在的字'], set: { who: ['長輩獨居', '亂填'], room: ['臥室到浴室'], mob: [], worry: ['半夜起身，浴室又冷又滑'] }, chips: ['好', '先看廚房'], card: { k: 'night' } });
  await page.click('.pkseg [data-pk="chat"]');
  await page.fill('#pkQ', '我爸自己住');
  await page.click('#pkForm button[type=submit]');
  await expect(page.locator('#pkS .aim').last()).toContainText('想先從臥室到浴室開始嗎', { timeout: 10_000 });
  expect(await page.locator('#pkS .pkhl').allInnerTexts()).toEqual(['自己住']);
  await expect(page.locator('.aichips .aichip')).toHaveText(['好', '先看廚房', '整理成建議']);
  const q = await page.evaluate(() => window.JJJ.S.svq);
  expect(q.who).toEqual(['長輩獨居']);
  expect(q.room).toEqual(['臥室到浴室']);
  expect(q.worry.length).toBe(1);
  expect(errs).toEqual([]);
});

test('S81-P 商品頁用共用商品動作列，「放進我家」取代「放進我家看看」', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(600);
  await page.click('nav.nav [data-nav="cart"]');
  await page.click('[data-escat="ac"] >> nth=0');
  await page.click('[data-esf="size|5～6 坪"]');
  await page.click('.esgc[data-esp="ac_hi36"]');
  await expect(page.locator('#view .prow button')).toHaveText(['3D 看看', 'AR 放現場', '放進我家', '比較同類', '分享給家人']);
  await expect(page.locator('#view')).not.toContainText('放進我家看看');
  await page.click('.prow [data-es="3d"]');
  await expect(page.locator('.prow [data-es="3d"]')).toHaveText('看照片');
  await page.click('.prow [data-go="cmp3"]');
  await expect(page.locator('#view')).toContainText('比較 3 款');
  expect(errs).toEqual([]);
});
