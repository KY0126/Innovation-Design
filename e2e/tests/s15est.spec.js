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
  // 實際大小：長 = 17 公分（IRIS 官網款）×（兩點距離 ÷ 走道寬）
  const w = await page.locator('[data-ph="item"]').evaluate(e => e.getBoundingClientRect().width);
  const k = bx.width * (595 - 170) / 780 / 90;
  expect(Math.abs(w - 17 * k)).toBeLessThan(Math.max(2, 17 * k * 0.1)); // 商品變大後，捨入誤差跟著變大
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
