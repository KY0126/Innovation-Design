// 12/20 S117 第 1 批（使用者決策卡「免費版實做」）：放進自家照片可擺多樣商品、越遠越小（透視）、跟照片調色、加影子，照片不上傳
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('S117-1 放進自家照片：擺多樣商品、透視大小、調色影子開關、拿掉商品、照片不上傳', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  const reqs = []; page.on('request', r => { if (r.method() !== 'GET') reqs.push(r.url()); });
  await page.evaluate(() => { const J = window.JJJ; J.S.bbph = { sku: 'light', step: 1, pts: [], night: false }; J.S.stack.push('bbph'); J.render(); });
  await page.click('[data-ph="demo"]'); await page.waitForTimeout(600);
  const bx = await page.locator('.phimg').boundingBox();
  for (const fx of [170 / 780, 595 / 780]) { await page.mouse.click(bx.x + bx.width * fx, bx.y + bx.height * 945 / 1248); await page.waitForTimeout(200); }
  await page.click('[data-ph="next"]'); await page.waitForTimeout(400);
  await expect(page.locator('[data-ph="item"]')).toHaveCount(1);
  await page.click('[data-ph="add"][data-k="mat"]'); await page.click('[data-ph="add"][data-k="rail"]');
  await expect(page.locator('[data-ph="item"]')).toHaveCount(3);
  await expect(page.locator('.pht')).toContainText('擺了 3 件');
  // 透視：同一件商品拖到照片上方（較遠）會變小
  const it = page.locator('[data-ph="item"][data-i="2"]'), b0 = await it.boundingBox();
  await page.mouse.move(b0.x + b0.width / 2, b0.y + b0.height / 2); await page.mouse.down();
  await page.mouse.move(bx.x + bx.width * .5, bx.y + bx.height * .55, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
  const b1 = await page.locator('[data-ph="item"][data-i="2"]').boundingBox(); expect(b1.width).toBeLessThan(b0.width * .8);
  // 調色、影子：預設開，關掉就回到原色
  await expect(page.locator('.phtint')).toHaveCount(3);
  await page.click('.phsw input'); await expect(page.locator('.phtint')).toHaveCount(0);
  await page.click('.phsw input'); await expect(page.locator('.phtint')).toHaveCount(3);
  // 晚上：夜燈發光
  await page.click('[data-ph="night"]'); await expect(page.locator('.phglow')).toHaveCount(1);
  // 拿掉選中的商品
  await page.click('[data-ph="del"]'); await expect(page.locator('[data-ph="item"]')).toHaveCount(2);
  expect(reqs.filter(u => /ar_plain|blob:/.test(u))).toHaveLength(0);
  expect(errs).toEqual([]);
});
