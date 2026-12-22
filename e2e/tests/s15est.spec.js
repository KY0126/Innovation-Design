// 12/06 S15-2 第 2 版（使用者「照這樣改」）：預估清單（售價＋區間、購物車式）、全屋前後改用帳號公版圖、擺擺看 B1 比例尺、C1 放進自家照片、S17 進度條
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const login = async page => { await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500); };
const PINS = [{ sku: 'light', x: 2.0, z: 4.0 }, { sku: 'light', x: 5.0, z: 4.1 }, { sku: 'strip', x: 4.1, z: 3.3 }, { sku: 'mat', x: 5.0, z: 2.6 }];

test('S15-2 擺擺看「請店員報價」（原看預估清單）進改善方案頁：檢核＋擺擺看合併、售價與區間分開、給長輩看的確認卡、送門市店員的是同一張', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(p => window.JJJ.api('/home/layout/parents', { method: 'PUT', body: { pins: p } }), PINS);
  await page.evaluate(() => { const J = window.JJJ; J.S.stack = ['home']; J.S.home = 'parents'; J.openBB(); }); await page.waitForTimeout(2000);
  // 12/16 S89：擺擺看三步驟，存好後「請店員報價」進改善方案頁（原「看預估清單」）
  await page.click('[data-bbx="cmp"]'); await page.click('[data-bbx="next3"]'); await page.click('[data-bbx="dosave"]'); await page.waitForTimeout(1200);
  await expect(page.locator('[data-bbs="store"]')).toHaveText('請店員報價');
  await page.click('[data-bbs="store"]'); await page.waitForTimeout(1200);
  expect(await page.evaluate(() => window.JJJ.S.stack.slice(-1)[0])).toBe('optC');
  await expect(page.locator('.v5top')).toHaveCount(0); // 包含項目不再放第二個合計
  const est = page.locator('.v5est');
  await expect(est).toContainText('從擺擺看帶入 4 件'); // 只留這一行小字，不放第二個合計
  await expect(est).toContainText('可以直接買');
  await expect(est).toContainText('IRIS LED 造型感應燈');
  await expect(est).toContainText('裝在走道｜2 個');
  await expect(est.locator('.v5src')).toHaveCount(0); // 來源標籤拿掉
  await expect(est.locator('img')).toHaveCount(3);     // 每列商品圖
  // 合計＝線上購物售價加總
  const sum = await page.evaluate(() => { const B = window.JJJSHOP.BY; return B.light.price * 2 + B.strip.price + B.mat.price; });
  await expect(page.locator('.v5bar')).toContainText('$' + sum.toLocaleString());
  // 計價說明收合
  await expect(page.locator('#view')).not.toContainText('計價方式：組合包一次付清（不收月費）');
  await page.click('[data-v5fine]'); await expect(page.locator('#view')).toContainText('計價方式：組合包一次付清（不收月費）');
  // 全屋改善前後：這個家的公版效果圖（公版 A）與擺擺看的位置
  const src = await page.locator('#cmp_v5c .cmpw > img').getAttribute('src');
  expect(src).toMatch(/home\/s15\/A\d\.jpg$/);
  await expect(page.locator('#cmp_v5c .cmpa [data-pin]')).toHaveCount(4);
  await expect(page.locator('#cmp_v5c')).toContainText('你在擺擺看放的位置');
  // 進度：S17 紅底圓圈加數字
  await expect(page.locator('.jt .ji').first().locator('i')).toHaveText('1');
  await expect(page.locator('.jt .cu')).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('.jt')).not.toContainText('現在');
  // 給長輩看的確認卡
  await page.click('[data-v5elder]'); await page.waitForTimeout(600);
  await expect(page.locator('#view')).toContainText('售價合計');
  await expect(page.locator('#view')).toContainText('量過再報價');
  await page.evaluate(() => { const J = window.JJJ; J.S.stack.pop(); J.render(); }); await page.waitForTimeout(500);
  // 送門市店員：同一張合併清單
  await page.click('[data-v5handoff]'); await page.waitForTimeout(1000);
  const h = await page.evaluate(() => window.JJJ.api('/home/handoffs'));
  const items = h.handoffs[0].items;
  expect(items.filter(x => x.type === '售價').map(x => x.name).join('|')).toContain('IRIS LED 造型感應燈');
  expect(items.some(x => x.type === '到府丈量後報價' && x.name === '斜坡墊')).toBe(true);
  expect(errs).toEqual([]);
});

test('S15-2 擺擺看：選中商品顯示實際尺寸比例尺；C1 放進自家照片（示範照片、點兩邊牆腳定比例、照實際大小擺放、夜間、照片不上傳）', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await login(page);
  await page.evaluate(p => window.JJJ.api('/home/layout/parents', { method: 'PUT', body: { pins: p } }), PINS);
  await page.evaluate(() => { const J = window.JJJ; J.S.stack = ['home']; J.S.home = 'parents'; J.openBB(); }); await page.waitForTimeout(2000);
  await page.evaluate(() => { const s = window.JJJ.BB.state(); s.sel = s.pins[1].id; document.querySelector('[data-bbn="0"]').click(); }); await page.waitForTimeout(500);
  await expect(page.locator('[data-bb="sheet"]')).toContainText('長 17 公分（示意）');
  await expect(page.locator('#bb15 svg text', { hasText: '實際 17 公分' })).toHaveCount(1);
  const reqs = []; page.on('request', r => { if (r.method() !== 'GET') reqs.push(r.url()); });
  await page.click('[data-bbs="photo"]'); await page.waitForTimeout(500);
  await expect(page.locator('#view .top h1')).toContainText('放進自家照片｜IRIS 感應夜燈');
  await expect(page.locator('.phst .cu')).toHaveText('1');
  await page.click('[data-ph="demo"]'); await page.waitForTimeout(600);
  await expect(page.locator('[data-ph="next"]')).toBeDisabled();
  const bx = await page.locator('.phimg').boundingBox();
  for (const fx of [170 / 780, 595 / 780]) { await page.mouse.click(bx.x + bx.width * fx, bx.y + bx.height * 945 / 1248); await page.waitForTimeout(200); }
  await expect(page.locator('.phdot')).toHaveCount(2);
  await expect(page.locator('.phimg')).toContainText('走道寬 90 公分');
  await page.click('[data-ph="next"]'); await page.waitForTimeout(500);
  await page.click('[data-ph="s3next"]'); await page.waitForTimeout(300); // 12/20 S117：第 3 步清雜物，直接下一步
  // S129（12/23）：商品順著地板和牆面。燈條（60 公分）移到點牆腳的那一排，寬 = 60 公分 ×（照片裡兩條牆腳的距離 ÷ 走道寬）；往裡面移會變小
  // 點的位置 170、595 離牆腳有一點遠，程式會自己對到照片裡的牆腳線（示範照片在 196、568）
  await expect(page.locator('.phimg.cv .phcv')).toBeVisible();
  const k = bx.width * (568 - 196) / 780 / 90, item = page.locator('[data-ph="item"]'), wide = i => item.nth(i).evaluate(e => e.getBoundingClientRect().width);
  await page.click('[data-ph="add"][data-k="strip"]'); await expect(item).toHaveCount(2);
  // 一加進來就在建議位置：燈條在照片裡的門檻（示範照片約 55% 高）
  const p0 = await page.locator('.phimg').boundingBox(), b0 = await item.nth(1).boundingBox(); expect(Math.abs((b0.y + b0.height / 2 - p0.y) / p0.height - .55)).toBeLessThan(.02);
  const move = async (i, fx, fy) => { const p = await page.locator('.phimg').boundingBox(), b = await item.nth(i).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(p.x + p.width * fx, p.y + p.height * fy, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200); };
  await move(1, 382 / 780, 945 / 1248); const near = await wide(1); expect(Math.abs(near - 60 * k)).toBeLessThan(60 * k * 0.05);
  await move(1, 382 / 780, 800 / 1248); expect(await wide(1)).toBeLessThan(near * 0.85);
  await page.click('[data-ph="del"]'); await expect(item).toHaveCount(1);
  await expect(page.locator('.phimg')).toHaveClass(/nt/);
  await expect(page.locator('.phglow')).toHaveCount(1);
  await page.click('[data-ph="day"]'); await expect(page.locator('.phimg')).not.toHaveClass(/nt/);
  // 拖曳
  const it = await page.locator('[data-ph="item"]').boundingBox();
  await page.mouse.move(it.x + it.width / 2, it.y + it.height / 2); await page.mouse.down(); await page.mouse.move(it.x + 60, it.y + 40, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(300);
  const it2 = await page.locator('[data-ph="item"]').boundingBox(); expect(it2.x).toBeGreaterThan(it.x + 20);
  await page.click('[data-ph="s4next"]'); await page.click('[data-ph="decide"]'); await page.waitForTimeout(300); // 12/20 S117：換顏色、決定
  await page.click('[data-ph="done"]'); await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.JJJ.S.stack.slice(-1)[0])).toBe('bb');
  expect(reqs.filter(u => !/\/api\/(home\/layout|track|log)/.test(u))).toEqual([]); // 照片不上傳
  expect(errs).toEqual([]);
});
