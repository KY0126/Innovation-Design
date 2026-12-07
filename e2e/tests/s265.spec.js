// S265 我的角色卡：課程列表、闖關、影片考點、總複習、第 5 堂小遊戲（桌面版）
const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');

test.use({ viewport: { width: 1440, height: 900 } });

async function openCard(page) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/consultant.html');
  await page.fill('#cLogin [name=email]', 'advisor@example.com');
  await page.fill('#cLogin [name=password]', 'demo1234');
  await page.click('#cLogin button[type=submit]');
  await page.click('#swBtn');
  await page.click('[data-acc="card"]');
  await expect(page.locator('.crs .ph')).toContainText('我的角色卡');
  return errs;
}

test('S265 列表：分頁數字、分組與擴展中', async ({ page }) => {
  const errs = await openCard(page);
  const tabs = page.locator('.crs .tb button');
  await expect(tabs).toHaveText(['全部9', '未完成2', '待測驗0', '已認證5']);
  await expect(page.locator('.crs .intro')).toContainText('已完成 5／9 堂');
  await expect(page.locator('.crs .intro')).toContainText('主打技：夜間動線照明');
  await expect(page.locator('.crs')).toContainText('影片都看完的課會出現在這裡。');
  await expect(page.locator('.crs')).toContainText('課程擴展中，敬請期待');
  await expect(page.locator('.crs .cc.dim.soon')).toHaveCount(2);
  await expect(page.locator('.crs')).toContainText('上到第 2 節');
  await tabs.nth(3).click();
  await expect(page.locator('.crs .cc')).toHaveCount(5);
  await expect(page.locator('.crs')).toContainText('已認證｜12/03');
  expect(errs).toEqual([]);
});

test('S265 闖關：答錯看詳解、提示刪去 2 個選項、過關', async ({ page }) => {
  const errs = await openCard(page);
  await page.locator('.crs .cc', { hasText: '第 6 堂' }).locator('[data-crs="open"]').click();
  await expect(page.locator('.crs .card.hd')).toContainText('已過 1／5 關');
  await expect(page.locator('.crs')).toContainText('團隊完成 85%示範資料（不排個人名次）');
  await page.click('.crs .lv.cur [data-crs="lvl"]');
  await expect(page.locator('.crs .ptop')).toContainText('考點 2 題');
  await page.evaluate(() => window.JJJCRS.seek(130));
  await expect(page.locator('.crs .ov .chip')).toContainText('考點 1／2｜影片已暫停');
  // 提示：刪去 2 個選項，只能用 1 次
  await expect(page.locator('.crs .op')).toHaveCount(4);
  await page.click('[data-crs="hint"]');
  await expect(page.locator('.crs .op')).toHaveCount(2);
  await expect(page.locator('[data-crs="hint"]')).toBeDisabled();
  await page.evaluate(() => window.JJJCRS.state.p.removed.length);
  // 選一個錯的：先找出錯誤選項
  const wrong = await page.evaluate(() => {
    const S = window.JJJCRS.state, q = window.JJJCOURSE.courses[5].levels[1].qs[S.p.qi];
    return [...document.querySelectorAll('.crs .op')].map(b => +b.dataset.i).find(i => i !== q.a);
  });
  await page.click(`.crs .op[data-i="${wrong}"]`);
  await expect(page.locator('.crs .ex')).toContainText('詳解');
  await expect(page.locator('.crs .op.no')).toContainText('你選的');
  await expect(page.locator('.crs .op.ok')).toContainText('正確答案');
  await expect(page.locator('.crs .ov')).toContainText('這題是練習，不扣機會');
  await page.click('[data-crs="go"]');
  await expect(page.locator('.crs .ov')).toHaveCount(0);
  // 第二個考點：答對
  await page.evaluate(() => window.JJJCRS.seek(window.JJJCRS.state.p.t + 400));
  await expect(page.locator('.crs .ov .chip')).toContainText('考點 2／2');
  const right = await page.evaluate(() => window.JJJCOURSE.courses[5].levels[1].qs[1].a);
  await page.click(`.crs .op[data-i="${right}"]`);
  await expect(page.locator('.crs .op.ok')).toContainText('答對了');
  await expect(page.locator('[data-crs="replay"]')).toContainText('重看這段');
  await page.click('[data-crs="go"]');
  await page.evaluate(() => window.JJJCRS.seek(100000));
  await expect(page.locator('.crs .done')).toContainText('這一關完成');
  await page.click('[data-crs="back"]');
  await expect(page.locator('.crs .card.hd')).toContainText('已過 2／5 關');
  expect(errs).toEqual([]);
});

test('S265 總複習：答對 4 題以上通過，加入已認證', async ({ page }) => {
  const errs = await openCard(page);
  // 示範：把第 6 堂四關都標成已過，直接進總複習
  await page.evaluate(() => {
    window.JJJCRS.resetData();
    const d = JSON.parse(localStorage.getItem('jjj_crs')); d.c[6].l = ['12/07', '12/07', '12/07', '12/07'];
    localStorage.setItem('jjj_crs', JSON.stringify(d));
  });
  await page.reload();
  await page.click('#swBtn'); await page.click('[data-acc="card"]');
  await expect(page.locator('.crs .tb button').nth(2)).toHaveText('待測驗1');
  await page.click('.crs .cc [data-crs="rv"]');
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.crs .rv')).toContainText(`第 ${i + 1}／5 題`);
    const idx = await page.evaluate(() => window.JJJCRS.correctIdx());
    // 第 5 題故意答錯，共答對 4 題
    const pick = i === 4 ? (idx + 1) % 4 : idx;
    await page.click(`[data-crs="rvpick"][data-d="${pick}"]`);
    await page.click('[data-crs="rvnext"]');
  }
  await expect(page.locator('.crs .res')).toHaveText('答對 4／5');
  await expect(page.locator('.crs')).toContainText('恭喜通過，已加入你的角色卡');
  await expect(page.locator('.crs')).toContainText('答錯的題目');
  await page.click('.crs [data-crs="home"]');
  await expect(page.locator('.crs .tb button').nth(3)).toHaveText('已認證6');
  expect(errs).toEqual([]);
});

test('S265 第 5 堂小遊戲：找到 3 個地方過關，不扣分', async ({ page }) => {
  const errs = await openCard(page);
  await page.locator('.crs .cc[data-crs="open"]', { hasText: '第 5 堂' }).click();
  await page.locator('.crs .lv').nth(3).locator('[data-crs="lvl"]').click();
  await expect(page.locator('.crs')).toContainText('找出林媽媽家夜裡最危險的 3 個地方');
  await expect(page.locator('#crsTimer')).toHaveText(/^(01:00|00:\d\d)$/);
  await expect(page.locator('.crs')).toContainText('已找到 0／3');
  // 沒有答案的區域：只提示、不扣分、不算找到
  await page.click('[data-crs="spot"][data-k="sofa"]');
  await expect(page.locator('.crs .gm .toast')).toContainText('這裡夜裡比較少走到，再找找臥室到浴室的路');
  await expect(page.locator('.crs')).toContainText('已找到 0／3');
  for (const k of ['cor', 'bath']) await page.click(`[data-crs="spot"][data-k="${k}"]`);
  await expect(page.locator('.crs')).toContainText('已找到 2／3');
  await expect(page.locator('.crs .gm .lb').first()).toContainText('① 走道偏暗');
  await page.click('[data-crs="spot"][data-k="bed"]');
  await expect(page.locator('.crs')).toContainText('已找到 3／3');
  await expect(page.locator('.crs .fast')).toHaveText('快手');
  await expect(page.locator('.crs')).toContainText('過關了');
  expect(errs).toEqual([]);
});
