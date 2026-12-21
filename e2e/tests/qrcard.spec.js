const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 商品小卡 QR 兩缺口（12/14 使用者同意）：① 未登入掃店頭 QR 直接看小卡 ② 總部「店頭商品卡列印」
test('未登入掃店頭 QR 直接看商品小卡：價格同線上購物，要帳號的動作先問登入，登入後回到同一張並接著做', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html#p=light&s=mz'); await page.waitForSelector('#view .c9big');
  await expect(page.locator('#view')).toContainText('你在高雄民族店');
  const shop = await page.evaluate(() => window.JJJSHOP.BY.light.price);
  await expect(page.locator('#view .c9pz > b')).toHaveText('$' + shop.toLocaleString());
  await expect(page.locator('#view')).toContainText('有人才亮');
  await expect(page.locator('[data-c9go="esprod"]')).toHaveText('看完整商品頁');
  await expect(page.locator('#view [data-demo]')).toHaveCount(0);
  // 看完整商品頁不用登入
  await page.click('[data-c9go="esprod"]'); await expect(page.locator('#view .espd, #view .esab').first()).toBeVisible();
  await page.evaluate(() => { window.JJJ.S.stack.pop(); window.JJJ.render(); });
  // 加入購物車要登入；按「繼續逛逛」留在小卡
  await page.click('[data-esadd="light"]'); await expect(page.locator('#gsheet h3')).toHaveText('登入後就能加入購物車');
  await page.click('#gsheet [data-g="close"]'); await expect(page.locator('#view .c9big')).toBeVisible();
  // 加入我家要登入；登入後回到同一張並完成
  await page.click('[data-c9="save"]'); await expect(page.locator('#gsheet h3')).toHaveText('登入後就能存到我家');
  await page.click('#gsheet [data-g="login"]'); await page.waitForTimeout(500);
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await expect(page.locator('#view')).toContainText('你在高雄民族店', { timeout: 15000 });
  // 12/16 S89：登入後接著開「存到我家」抽屜，按「存起來」
  await expect(page.locator('#s89sheet')).toBeVisible({ timeout: 10000 });
  await page.click('#s89sheet [data-s89="ok"]');
  await expect(page.locator('[data-c9="save"]')).toContainText('已存到我家', { timeout: 10000 });
  expect(errs).toEqual([]);
});
test('未登入按「用 LINE 傳送」也先問登入', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html#p=rail'); await page.waitForSelector('#view .c9big');
  await expect(page.locator('#view')).not.toContainText('你在高雄');
  await page.click('[data-c9line]'); await expect(page.locator('#gsheet h3')).toHaveText('登入後就能用 LINE 傳送');
  expect(errs).toEqual([]);
});
test('總部「店頭商品卡列印」：選門市與商品，A4 預覽每張卡是全國電子價卡樣式（品牌、型號、條碼、價格）＋揪揪標章＋「掃我存起來」QR 與正確連結，列印樣式隱藏側邊欄', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.evaluate(() => window.JJJA.go('shelf')); await page.waitForTimeout(600); await expect(page.locator('#title')).toHaveText('店頭商品卡列印');
  await expect(page.locator('.shctl')).toContainText('高雄民族店'); await expect(page.locator('.shctl')).toContainText('高雄澄清店');
  await expect(page.locator('.shc')).toHaveCount(5); // 民族店 × 揪夜安 5 項
  await page.check('[data-shst="cq"]'); await expect(page.locator('.shc')).toHaveCount(10);
  await expect(page.locator('.shpage')).toHaveCount(2);
  await page.uncheck('[data-shsk="rail"]'); await expect(page.locator('.shc')).toHaveCount(8);
  await expect(page.locator('.shpage')).toHaveCount(1);
  const c = page.locator('.shc[data-shc="light"]').nth(1);
  const link = await c.getAttribute('data-link');
  expect(link).toMatch(/\/jiujujia\/app\.html#p=light&s=cq&src=shelf$/);
  await expect(c.locator('.shq svg')).toHaveCount(1); await expect(c.locator('.stbc svg')).toHaveCount(1);
  await expect(c.locator('.sth')).toContainText('感應夜燈'); await expect(c.locator('.stinfo')).toContainText('型號：BSL-SMSP');
  await expect(c.locator('.stseal')).toContainText('揪夜安・整套方案'); await expect(c.locator('.stcta')).toContainText('掃我存起來');
  await expect(c.locator('.stsku')).toHaveText('SKU ' + await page.evaluate(() => window.JJJSHOP.BY.light.no));
  await expect(page.locator('.shc[data-shc="callbell"] .stbr').first()).toHaveText('KINYO');
  // S121：揪揪標章上緣對齊商品名稱（品牌大字）
  const al = await c.evaluate(el => { const s = el.querySelector('.stseal .stc').getBoundingClientRect(), b = el.querySelector('.stbr').getBoundingClientRect(); return (s.top - 5 * 0.345 - b.top) / b.height; }); expect(al).toBeGreaterThan(0); expect(al).toBeLessThan(0.35); // 外圈上緣落在品牌字的字頂附近
  // 條碼是真的 Code 128（開頭 Start B、結尾 Stop）
  const bc = await page.evaluate(() => JJJSHELF.code128('2165872')); expect(bc.startsWith('11010010000')).toBe(true); expect(bc.endsWith('1100011101011')).toBe(true);
  const price = await page.evaluate(() => window.JJJSHOP.BY.light.price);
  await expect(c.locator('.shp')).toHaveText('NT$' + price.toLocaleString('en-US'));
  await expect(c.locator('.stbr')).toHaveText('IRIS OHYAMA');
  // QR 是真的：矩陣第一列有 finder 圖樣，且各卡 QR 不同
  const m = await page.evaluate(() => JJJSHELF.qrMatrix(JJJSHELF.linkOf('light', 'cq')).map(r => r.map(Number).join('')));
  expect(m.length).toBeGreaterThanOrEqual(21); expect(m[0].slice(0, 7)).toBe('1111111');
  const svgs = await page.locator('.shq svg path').evaluateAll(a => new Set(a.map(p => p.getAttribute('d'))).size); expect(svgs).toBe(8);
  // 列印樣式
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.side')).toBeHidden(); await expect(page.locator('.shctl')).toBeHidden(); await expect(page.locator('.shc').first()).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => { window.__p = 0; window.print = () => { window.__p++; }; });
  await page.click('[data-shprint]'); expect(await page.evaluate(() => window.__p)).toBe(1);
  await page.screenshot({ path: test.info().outputPath('qrimpl_admin_1280.png'), fullPage: false });
  expect(errs).toEqual([]);
});
