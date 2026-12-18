// 12/06 S15 定稿：擺擺看（公版 A 長輩家／公版 C 我家）——擺位置、存進資料庫、看裝好的樣子、沿路走一遍、三個入口
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const login = async page => { await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500); };
const layout = (page, k) => page.evaluate(async k => (await window.JJJ.api('/home/layout/' + k)), k);

test('S15 從線上購物商品頁進擺擺看：商品放到建議位置、拖曳後位置存進資料庫、換角度、看裝好的樣子與感應式走一遍', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(() => { const J = window.JJJ; J.S.esp = 'light'; J.S.stack = ['home', 'esprod']; J.render(); }); await page.waitForTimeout(800);
  await page.click('#view .prow [data-prowbb="light"]'); await page.waitForTimeout(1500);
  await expect(page.locator('#bb15')).toHaveAttribute('data-tpl', 'A');
  await expect(page.locator('#view .top h1')).toContainText('林媽媽家');
  await expect(page.locator('[data-bb="sheet"]')).toContainText('IRIS LED 造型感應燈（電池式）');
  let r = await layout(page, 'parents');
  expect(r.pins).toEqual([expect.objectContaining({ sku: 'light', x: 2.3, z: 3.8 })]);
  // 按住拖曳：位置改變並存回資料庫
  const g = page.locator('[data-pin]').first(), bx = await g.boundingBox();
  await page.mouse.move(bx.x + bx.width / 2, bx.y + bx.height * .6); await page.mouse.down();
  await page.mouse.move(bx.x + bx.width / 2 + 40, bx.y + bx.height * .6 + 25, { steps: 6 });
  await expect(page.locator('.bbtip')).toContainText('離最近的牆約');
  await page.mouse.up(); await page.waitForTimeout(900);
  r = await layout(page, 'parents');
  expect(r.pins.length).toBe(1); expect(r.pins[0].x === 2.3 && r.pins[0].z === 3.8).toBe(false);
  // 再放一件，價格讀線上購物
  await page.click('[data-bbs="done"]'); await page.click('[data-bbadd="mat"]'); await page.waitForTimeout(500);
  const mat = await page.evaluate(() => window.JJJSHOP.BY.mat.price);
  await page.click('[data-bbs="done"]');
  await expect(page.locator('[data-bb="nav"]')).toContainText('已擺 2 件'); // 12/16 S89：底欄合計
  await expect(page.locator('[data-bb="nav"]')).toContainText('$' + (597 + mat).toLocaleString());
  // 換角度：4 個角度輪流
  await page.click('[data-bbx="rot"]'); await page.waitForTimeout(400);
  await expect(page.locator('.bblay img')).toHaveAttribute('src', /A1\.jpg/);
  // 看裝好的樣子：12/16 S89 改成第 2 步「看效果」，區域特寫放在頁面裡
  await page.click('[data-bbx="cmp"]'); await page.waitForTimeout(800);
  await expect(page.locator('.bbxo')).toHaveClass(/on/);
  await expect(page.locator('.bbxo .xt').first()).toHaveText('裝好前');
  await page.click('[data-xo="day"]'); await expect(page.locator('[data-xo="day"]')).toHaveAttribute('aria-pressed', 'true');
  // 沿路走一遍：一站一站走完
  await page.click('[data-xo="walk"]'); await page.waitForTimeout(600);
  await expect(page.locator('[data-bb="xcap"]')).toContainText('床邊起身');
  await expect(page.locator('[data-bb="xcap"]')).toContainText('浴室門口', { timeout: 9000 });
  await expect(page.locator('[data-bb="xcap"]')).toContainText('全程有光', { timeout: 9000 });
  await page.click('[data-bb="nav"] [data-bbx="prev"]'); await expect(page.locator('.bbxo')).not.toHaveClass(/on/);
  // 重新進來還在（讀資料庫）
  await page.evaluate(() => { const J = window.JJJ; J.S.bb = null; J.openBB(); }); await page.waitForTimeout(1200);
  expect(await page.locator('[data-pin]').count()).toBe(2);
  expect(errs).toEqual([]);
});

test('S15 我家用公版 C：四個角度、區域特寫與感應式走一遍（床已移到南牆）；兩個家分開存', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(() => { const J = window.JJJ; J.S.home = 'mine'; J.openBB(); }); await page.waitForTimeout(1500);
  await expect(page.locator('#bb15')).toHaveAttribute('data-tpl', 'C');
  await expect(page.locator('[data-bb="sum"]')).toContainText('需處理 1');
  await page.click('[data-bbadd="strip"]'); await page.waitForTimeout(400); await page.click('[data-bbs="done"]');
  await page.click('[data-bbadd="light"]'); await page.waitForTimeout(400); await page.click('[data-bbs="done"]');
  await page.click('[data-bbadd="mat"]'); await page.waitForTimeout(900); await page.click('[data-bbs="done"]');
  await expect(page.locator('[data-bb="sum"]')).toContainText('良好 2');
  for (const n of ['C1', 'C2', 'C3', 'C0']) { await page.click('[data-bbx="rot"]'); await page.waitForTimeout(350); await expect(page.locator('.bblay img')).toHaveAttribute('src', new RegExp(n + '\\.jpg')); }
  // 12/06 公版 C 移床後補上區域特寫：看裝好的樣子、感應式沿路走一遍
  await page.click('[data-bbx="cmp"]'); await page.waitForTimeout(800);
  await expect(page.locator('.bbxo')).toHaveClass(/on/);
  await expect(page.locator('.bbxo .xt').first()).toHaveText('裝好前');
  await expect(page.locator('[data-bb="xcv"]')).toBeVisible();
  await page.click('[data-xo="walk"]'); await page.waitForTimeout(500);
  await expect(page.locator('[data-bb="xcap"]')).toContainText('床邊起身');
  await expect(page.locator('[data-bb="xcap"]')).toContainText('浴室門口', { timeout: 9000 });
  await expect(page.locator('[data-bb="xcap"]')).toContainText('全程有光', { timeout: 9000 });
  await page.click('[data-bb="nav"] [data-bbx="prev"]');
  // 床往南推後，扶手建議位置在床北側、浴室門前的走道上（z 小於床的 3.1 m）
  const cad = await page.evaluate(() => window.JJJTPLCAD.C.FURN.find(f => f[0] === 'bed' && f[1] === 8900));
  expect(cad.slice(1, 5)).toEqual([8900, 3100, 2000, 1500]);
  const mine = await layout(page, 'mine'), par = await layout(page, 'parents');
  expect(mine.tpl).toBe('C'); expect(mine.pins.map(p => p.sku).sort()).toEqual(['light', 'mat', 'strip']);
  expect(par.tpl).toBe('A'); expect(par.pins).toEqual([]);
  expect(errs).toEqual([]);
});

test('S15 檢核房間頁「到擺擺看調整位置」；API 只收揪夜安四件、要登入', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(() => { const J = window.JJJ; J.S.home = 'mine'; J.S.stack = ['home', 'optA']; J.render(); }); await page.waitForTimeout(800);
  await page.click('[data-v5go="hall"]'); await page.waitForTimeout(600);
  await page.click('[data-v5bb]'); await page.waitForTimeout(1200);
  await expect(page.locator('#bb15')).toHaveAttribute('data-tpl', 'A');
  const put = (k, pins) => page.evaluate(async ([k, pins]) => { const r = await fetch('/api/home/layout/' + k, { method: 'PUT', headers: { 'X-JJJ': '1', 'Content-Type': 'application/json' }, body: JSON.stringify({ pins }) }); return r.status; }, [k, pins]);
  expect(await put('parents', [{ sku: 'tv', x: 1, z: 1 }])).toBe(400);
  expect(await put('parents', [{ sku: 'light', x: 99, z: 1 }])).toBe(400);
  expect(await put('parents', Array.from({ length: 31 }, () => ({ sku: 'light', x: 1, z: 1 })))).toBe(400);
  expect(await put('parents', [{ sku: 'light', x: 1, z: 1 }])).toBe(200);
  await page.evaluate(async () => { await fetch('/api/auth/logout', { method: 'POST', headers: { 'X-JJJ': '1' } }); });
  expect(await put('parents', [{ sku: 'light', x: 1, z: 1 }])).toBe(401);
  expect(errs).toEqual([]);
});
