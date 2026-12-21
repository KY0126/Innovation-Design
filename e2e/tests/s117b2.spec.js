// 12/20 S117 免費版其餘步驟（使用者「先把成品當中的內容實作完成」）：自動找雜物、手指補圈、擦掉、換顏色、跌倒風險、方案比較、傳 LINE、請店員報價、付費版示意動畫；照片只在手機處理
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('S117-2 放進自家照片：自動找雜物、手指補圈、擦掉與復原、換顏色、風險、存方案、傳 LINE、付費版示意、請店員報價', async ({ page }) => {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  const reqs = []; page.on('request', r => { if (r.method() !== 'GET') reqs.push(r.url()); });
  await page.evaluate(() => { window.__open = []; window.open = u => { window.__open.push(u); return null; }; const J = window.JJJ; J.S.bbph = { sku: 'light', step: 1, pts: [], night: false }; J.S.stack.push('bbph'); J.render(); });
  await page.click('[data-ph="demo"]'); await page.waitForTimeout(600);
  let bx = await page.locator('.phimg').boundingBox();
  for (const fx of [170 / 780, 595 / 780]) { await page.mouse.click(bx.x + bx.width * fx, bx.y + bx.height * 945 / 1248); await page.waitForTimeout(200); }
  await page.click('[data-ph="next"]');
  // 自動找雜物：示範照片有收納箱、拖鞋、延長線、垃圾桶
  await expect(page.locator('.pht')).toContainText('個可能是雜物', { timeout: 10000 });
  const n = await page.locator('[data-ph="cand"]').count(); expect(n).toBeGreaterThanOrEqual(2);
  // 點一下紅圈取消、再點恢復
  const c0 = page.locator('[data-ph="cand"]').first(), cb = await c0.boundingBox();
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await expect(page.locator('.phrow')).toContainText(`要擦掉 ${n - 1} 處`);
  await page.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2); await expect(page.locator('.phrow')).toContainText(`要擦掉 ${n} 處`);
  // 手指補圈（拖一圈）
  bx = await page.locator('.phimg').boundingBox(); const P = (x, y) => [bx.x + bx.width * x, bx.y + bx.height * y];
  await page.mouse.move(...P(.62, .3)); await page.mouse.down(); for (const q of [[.7, .3], [.7, .36], [.62, .36], [.62, .3]]) await page.mouse.move(...P(...q), { steps: 4 }); await page.mouse.up();
  await expect(page.locator('.phcl polygon')).toHaveCount(1); await expect(page.locator('.phrow')).toContainText(`要擦掉 ${n + 1} 處`);
  const before = await page.locator('.phimg img[data-ph="img"]').getAttribute('src');
  await page.click('[data-ph="erase"]'); await expect(page.locator('.pht')).toContainText('已擦掉', { timeout: 20000 });
  const after = await page.locator('.phimg img[data-ph="img"]').getAttribute('src'); expect(after).not.toBe(before); expect(after.startsWith('data:image/jpeg')).toBeTruthy();
  await page.click('[data-ph="undo"]'); expect(await page.locator('.phimg img[data-ph="img"]').getAttribute('src')).toBe(before);
  await page.click('[data-ph="refind"]'); await expect(page.locator('.pht')).toContainText('個可能是雜物', { timeout: 10000 });
  await page.click('[data-ph="erase"]'); await expect(page.locator('.pht')).toContainText('已擦掉', { timeout: 20000 });
  await page.click('[data-ph="s3next"]');
  await page.click('[data-ph="add"][data-k="mat"]'); await page.click('[data-ph="add"][data-k="strip"]');
  // 改善前看得到原本的照片（有雜物）
  await page.click('[data-ph="bef"]'); await expect(page.locator('.phorig')).toHaveCount(1); await page.click('[data-ph="aft"]');
  // 換顏色：選灰色點地板
  await page.click('[data-ph="s4next"]'); await page.click('[data-ph="pal"][data-c="#a19d97"]');
  bx = await page.locator('.phimg').boundingBox();
  await page.locator('.phimg img[data-ph="img"]').click({ position: { x: bx.width * .5, y: bx.height * .97 } }); await expect(page.locator('.phrow')).toContainText('已換 1 處', { timeout: 20000 });
  // 決定：風險改善前高、改善後比較低；存方案；傳 LINE；付費版示意
  await page.click('[data-ph="decide"]');
  await expect(page.locator('.phrisk .lv').first()).toContainText('改善前　高');
  await expect(page.locator('.phrisk .ck.ok')).toHaveCount(4);
  await page.click('[data-ph="save"]'); await expect(page.locator('.phpl .pc')).toHaveCount(1); await expect(page.locator('[data-ph="save"]')).toContainText('存成方案 B');
  await page.click('[data-ph="line"]'); const op = await page.evaluate(() => window.__open);
  expect(op[0]).toContain('https://line.me/R/share?text='); expect(decodeURIComponent(op[0])).toContain('止滑地墊×1');
  await page.click('[data-ph="paid"]'); await expect(page.locator('.phpaid .ptag')).toContainText('付費版示意動畫');
  await page.click('[data-ph="store"]'); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJ.S.stack.includes('bbph'))).toBeFalsy();
  expect(reqs.filter(u => /ar_clutter|blob:|data:/.test(u))).toHaveLength(0);
  expect(errs).toEqual([]);
});
