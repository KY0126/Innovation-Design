const { test } = require('playwright/test');
const path = require('path');
const { fresh, expect } = require('./helpers');
// 線上購物「3D 看看」「AR 放現場」真實版（12/02 定稿 示意_S18_AR放現場真實版_定稿）：和原型 AR 量測同一套技術
async function login(page, ph) { const errs = await fresh(page); await page.goto('/jiujujia/app.html'); await page.fill('#lgEmail', ph); await page.fill('#lgPw', 'demo1234'); await page.click('#lgBtn'); await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home'); return errs; }
const PHOTO = path.join(__dirname, '../../jiujujia/home/shop/room_plate.jpg');
async function toAC(page) { await page.click('nav.nav [data-nav="cart"]'); await page.evaluate(() => { const A = window.JJJAPP; A.S.esp = 'ac_hi36'; A.S.stack.push('esprod'); A.render(); }); }

test('3D 看看：商品頁直接用 three.js 模型，可拖曳旋轉', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await toAC(page);
  await page.click('.prow [data-es="3d"]');
  await expect(page.locator('[data-es3d][data-ready="1"] canvas')).toHaveCount(1, { timeout: 15000 });
  const box = await page.locator('[data-es3d] canvas').boundingBox();
  await page.mouse.move(box.x + 100, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + 200, box.y + 110); await page.mouse.up();
  await page.click('.prow [data-es="3d"]');
  await expect(page.locator('.espi img')).toBeVisible();
  expect(errs).toEqual([]);
});

// S111：量到的尺寸改存這個家的 home_dims（/api/home/dims），不再存這台手機的 jjj_es_meas
const dimsOf = async (page, key, sku) => { await page.waitForTimeout(300); return page.evaluate(async ([k, sku]) => {
  const r = await fetch('/api/home/dims/' + window.JJJ.S.hh.household.id); const d = (await r.json()).dims || [];
  return d.find(x => x.key === k && (sku ? x.sku === sku : true)) || null;
}, [key, sku || null]); };

test('AR 放現場：不支援 WebXR 的手機改用拍照擺放；尺定比例 → 拖曳 → 量高度 → 存到我家', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await toAC(page);
  await page.click('.prow [data-es="ar"]');
  await expect(page.locator('[data-ea="xr"]')).toBeDisabled();
  await expect(page.locator('label.pb')).toHaveClass(/rec/);
  await page.setInputFiles('label.pb input[data-eaf="ruler"]', PHOTO);
  await expect(page.locator('#eaC')).toBeVisible();
  await expect(page.locator('.eastp .on')).toContainText('定比例');
  const c = page.locator('#eaC'), b = await c.boundingBox();
  await c.click({ position: { x: b.width * 0.62, y: b.height * 0.62 } });
  await c.click({ position: { x: b.width * 0.78, y: b.height * 0.62 } });
  await expect(page.locator('.eastp .on')).toContainText('擺冷氣');
  await page.click('[data-ea="toh"]');
  await c.click({ position: { x: b.width * 0.5, y: b.height * 0.1 } });
  await c.click({ position: { x: b.width * 0.5, y: b.height * 0.95 } });
  await expect(page.locator('.eahint')).toContainText('上方留空');
  await page.click('[data-ea="save"]');
  await page.click('#s89sheet [data-s89="ok"]'); // S111-6：尺寸存到抽屜選的空間
  const fl = await dimsOf(page, 'floor_gap_cm', 'ac_hi36');
  expect(fl && fl.src).toBe('photo'); expect(typeof fl.value).toBe('number');
  expect(errs).toEqual([]);
});

test('手動輸入：每格有半遮罩「怎麼量」3 步；結果擺進公版場景、顯示適配判斷', async ({ page }) => {
  const errs = await login(page, '0912000002');
  await toAC(page);
  await page.click('.prow [data-es="ar"]');
  await page.click('[data-ea="man"]');
  await expect(page.locator('[data-ea="res"]')).toBeDisabled();
  await page.click('[data-ea="how"][data-k="wall"]');
  await expect(page.locator('#eaHow .stn')).toContainText('1／3');
  await page.click('#eaHow [data-eh="next"]');
  await expect(page.locator('#eaHow .stn')).toContainText('2／3');
  await page.click('#eaHow [data-eh="next"]');
  await expect(page.locator('#eaHow h4')).toContainText('不要量到窗框或衣櫃邊');
  await page.click('#eaHow [data-eh="done"]');
  await expect(page.locator('#eaHow')).toHaveCount(0);
  await expect(page.locator('[data-eam="wall"]')).toBeFocused();
  await page.fill('[data-eam="wall"]', '320');
  await expect(page.locator('.eaqh').first()).toContainText('左右各留 119 cm');
  await page.fill('[data-eam="ceil"]', '260');
  await page.click('[data-ea="res"]');
  await expect(page.locator('#eaC')).toBeVisible();
  await expect(page.locator('.eares')).toContainText('偏大一級');
  await expect(page.locator('[data-ea="src"][data-v="tpl"]')).toHaveAttribute('aria-pressed', 'true');
  await page.click('[data-ea="save"]');
  await page.click('#s89sheet [data-s89="ok"]');
  const w = await dimsOf(page, 'wall_w_cm');
  expect(w && w.src).toBe('manual'); expect(w.value).toBe(320);
  expect(errs).toEqual([]);
});

// 12/12 E1「白牆也能放」第三版：WebXR 本身無法在無頭瀏覽器跑，這裡測疊層建得出來、退路與不支援時的拍照擺放
const XRMOCK = (mode) => { const xr = { isSessionSupported: async () => true, requestSession: mode === 'reject' ? async () => { throw new Error('no ar'); } : () => new Promise(() => {}) }; Object.defineProperty(navigator, 'xr', { value: xr, configurable: true }); };

test('AR 放現場（開相機 AR）：疊層先找地面、再點牆腳；有「整面牆腳都被擋住？」三個退路', async ({ page }) => {
  await page.addInitScript(XRMOCK, 'pending');
  const errs = await login(page, '0912000002');
  await toAC(page);
  await page.click('.prow [data-es="ar"]');
  await expect(page.locator('[data-ea="xr"]')).toBeEnabled();
  await page.click('[data-ea="xr"]');
  const ov = page.locator('.xrov2');
  await expect(ov).toHaveCount(1);
  await expect(ov.locator('#eaxT')).toContainText('先往下照地面');
  await expect(ov.locator('#eaxF')).toHaveText('地面：還在找');
  await expect(ov.locator('#eaxN')).toHaveText('下一步：點牆腳');
  await expect(ov.locator('#eaxS')).toBeDisabled();
  await expect(ov.locator('#eaxX')).toHaveText('取消');
  await expect(ov).not.toContainText('找平面');
  await expect(ov.locator('#eaxB')).toHaveText('整面牆腳都被擋住？'); // 按鈕的動作要有真實 WebXR 工作階段才會綁上，這裡只確認三個退路都在
  for (const t of ['改用拍照擺放', '自己輸入天花板高度', '回去點牆腳']) await expect(ov.locator('#eaxSH button', { hasText: t })).toHaveCount(1);
  expect(errs).toEqual([]);
});

test('AR 放現場：開相機 AR 開不起來時退回拍照擺放，不卡住', async ({ page }) => {
  await page.addInitScript(XRMOCK, 'reject');
  const errs = await login(page, '0912000002');
  await toAC(page);
  await page.click('.prow [data-es="ar"]');
  await page.click('[data-ea="xr"]');
  await expect(page.locator('.xrov2')).toHaveCount(0);
  await expect(page.locator('h1', { hasText: '拍照擺放' })).toBeVisible();
  expect(errs).toEqual([]);
});
