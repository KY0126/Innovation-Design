// 12/16 S89 定稿（S89-6）：存到我家——共用抽屜、提示條、我家清單頁、主頁卡、擺擺看三步驟、後台「家人存的商品」
const { test } = require('playwright/test');
const { fresh, expect, tapDemo, act } = require('./helpers');
const SHOT = process.env.S89_SHOT;
const shot = async (page, n) => { if (SHOT) await page.screenshot({ path: `${SHOT}/${n}.png` }); };
const login = async page => {
  const errs = await fresh(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => { const r = document.getElementById('jgRoot'); if (r) r.remove(); });
  return errs;
};
// 圖示鈕：符號中心和按鈕中心差超過 1.5 px 就列出來（12/16 圖示置中盤點）
const off = (page, sel) => page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.offsetWidth).map(e => {
  const r = e.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect();
  const dx = (t.left + t.right - r.left - r.right) / 2, dy = (t.top + t.bottom - r.top - r.bottom) / 2; return Math.abs(dx) > 1.5 || Math.abs(dy) > 3 ? `${e.textContent.trim()} ${dx.toFixed(1)},${dy.toFixed(1)}` : null; }).filter(Boolean), sel);
const openCard = (page, sku) => act(page, async sku => { const J = window.JJJ; const c = J.S.c9 || (J.S.c9 = {}); c.sku = sku; c.store = null; c.space = null; J.S.stack = ['home', 'pc']; await J.LOAD.pc(); J.render(); }, sku);

test('S89 小卡「存到我家」：抽屜選家、空間、數量 → 提示條 → 按鈕變「✓ 已存到我家」→ 再按可修改、移除；我家清單與主頁卡', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  await openCard(page, 'light'); await page.waitForTimeout(800);
  await expect(page.locator('#view [data-c9="save"]')).toHaveText('存到我家');
  await expect(page.locator('#view .c9to')).toHaveCount(0);
  await page.click('#view [data-c9="save"]'); await page.waitForTimeout(500);
  const sh = page.locator('#s89sheet');
  await expect(sh).toBeVisible();
  await expect(sh).toContainText('存到哪個家');
  await expect(sh.locator('[data-s89s="走道"]')).toHaveClass(/on/);
  await expect(sh.locator('[data-s89q]')).toHaveText('3'); // 12/16 示意第 2 版：數量只顯示數字
  expect(await off(page, '#s89sheet [data-s89="x"], #s89sheet [data-s89="m"], #s89sheet [data-s89="p"]')).toEqual([]);
  expect(await page.evaluate(() => [...document.querySelectorAll('#s89sheet .s89st button')].map(b => b.offsetWidth + 'x' + b.offsetHeight))).toEqual(['44x44', '44x44']);
  await expect(sh).toContainText('建議 3 顆');
  await shot(page, '01_sheet');
  await sh.locator('[data-s89="ok"]').click(); await page.waitForTimeout(600);
  await expect(page.locator('#s89snack')).toContainText('已存到 林媽媽家・走道（3 顆）');
  await expect(page.locator('#view [data-c9="save"]')).toContainText('已存到我家');
  await shot(page, '02_saved');
  let picks = await page.evaluate(async () => (await window.JJJ.api('/home/picks')).picks);
  expect(picks.find(p => p.sku === 'light' && p.space === '走道').qty).toBe(3);
  // 再按：修改（空間改臥室、數量 2）
  await page.click('#view [data-c9="save"]'); await page.waitForTimeout(500);
  await expect(sh).toContainText('修改我家清單');
  await sh.locator('[data-s89s="臥室"]').click(); await sh.locator('[data-s89="m"]').click();
  await sh.locator('[data-s89="ok"]').click(); await page.waitForTimeout(600);
  picks = await page.evaluate(async () => (await window.JJJ.api('/home/picks')).picks);
  const L = picks.filter(p => p.sku === 'light'); expect(L.length).toBe(1); expect(L[0].space).toBe('臥室'); expect(L[0].qty).toBe(2);
  // 再存一件止滑地墊（門市 QR 來源）
  await page.evaluate(async () => { const J = window.JJJ; J.S.c9.store = 'mz'; });
  await openCard(page, 'mat'); await page.evaluate(() => { window.JJJ.S.c9.store = 'mz'; }); await page.waitForTimeout(500);
  await page.click('#view [data-c9="save"]'); await page.waitForTimeout(400); await page.locator('#s89sheet [data-s89="ok"]').click(); await page.waitForTimeout(600);
  // 提示條「查看清單」→ 我家清單
  await page.locator('#s89snack [data-s89sn]').click(); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJ.S.stack[window.JJJ.S.stack.length - 1])).toBe('mylist');
  await expect(page.locator('#view .top h1')).toHaveText('我家清單');
  await expect(page.locator('#view .s89tb')).toContainText('林媽媽家 2 件');
  await expect(page.locator('#view .s89gp b')).toHaveText(['臥室', '浴室']);
  await expect(page.locator('#view .s89it').first()).toContainText('× 2');
  await expect(page.locator('#view .s89it .src')).toContainText(['商品小卡', '門市 QR']);
  await expect(page.locator('#view .s89bar')).toContainText('合計 3 件');
  await shot(page, '03_list');
  // 清單裡修改 → 移除
  await page.locator('#view [data-s89l="edit"]').last().click(); await page.waitForTimeout(400);
  await page.locator('#s89sheet [data-s89="rm"]').click(); await page.waitForTimeout(800);
  await expect(page.locator('#view .s89tb')).toContainText('林媽媽家 1 件');
  // 主頁卡
  await page.evaluate(() => { const J = window.JJJ; J.S.home = 'parents'; J.S.stack = ['m2']; J.render(); }); await page.waitForTimeout(1200);
  await expect(page.locator('#view .s89card')).toContainText('已存 2 件');
  await page.locator('#view .s89card .s89cb').click(); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJ.S.stack[window.JJJ.S.stack.length - 1])).toBe('mylist');
  expect(errs).toEqual([]);
});

test('S89 擺擺看三步驟：① 擺放（推薦／我家清單）② 看效果（頁內）③ 存起來（擺放位置＋我家清單）→ 存好了；頂列上一步', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  await page.evaluate(async () => { const J = window.JJJ; J.S.home = 'parents'; J.S.stack = ['m2']; await J.openBB({}); }); await page.waitForTimeout(1500);
  const R = page.locator('#bb15');
  await expect(R).toHaveAttribute('data-step', '1');
  await expect(page.locator('#view .bbhl')).toContainText('林媽媽家');
  await expect(page.locator('#view .bbstp span')).toHaveText(['1擺放', '2看效果', '3存起來']);
  await expect(page.locator('#view .bbtab button')).toHaveText(['揪夜安推薦', '我家清單']);
  await expect(page.locator('#view .bbft')).toHaveCount(0);
  await expect(page.locator('#view [data-bbx="savehome"]')).toHaveCount(0);
  // 空狀態：第 2 步
  await page.click('[data-bbx="cmp"]'); await page.waitForTimeout(500);
  await expect(R).toHaveAttribute('data-step', '2');
  await expect(page.locator('#view [data-bb="emp2"]')).toBeVisible();
  await expect(page.locator('#view .top .back')).toHaveText('‹ 上一步');
  await shot(page, '10_empty');
  await page.click('#view .top .back'); await page.waitForTimeout(500);
  await expect(R).toHaveAttribute('data-step', '1');
  await expect(page.locator('#view .top .back')).toHaveText('‹ 返回');
  await page.click('[data-bbadd="light"]'); await page.waitForTimeout(500); await page.click('[data-bbs="done"]');
  await page.click('[data-bbadd="mat"]'); await page.waitForTimeout(500);
  // 7b：選中商品有 AR 放現場
  await expect(page.locator('#view [data-bbs="photo"]')).toBeVisible();
  await page.click('[data-bbs="done"]');
  await expect(page.locator('#view [data-bb="nav"]')).toContainText('已擺 2 件');
  await shot(page, '11_step1');
  await page.click('[data-bbx="cmp"]'); await page.waitForTimeout(1200);
  await expect(page.locator('.bbxo')).toHaveClass(/on/);
  await expect(page.locator('.bbxo')).toHaveClass(/inl/);
  await expect(page.locator('.bbxo [data-xo="close"]')).toBeHidden();
  await expect(page.locator('.bbxo .xt').first()).toHaveText('裝好前');
  await page.click('[data-xo="day"]'); await expect(page.locator('[data-xo="day"]')).toHaveAttribute('aria-pressed', 'true');
  await shot(page, '12_step2');
  await page.click('[data-bbx="next3"]'); await page.waitForTimeout(500);
  await expect(R).toHaveAttribute('data-step', '3');
  await expect(page.locator('#view .bbck b')).toHaveText(['擺放位置', '商品存到我家清單']);
  await shot(page, '13_step3');
  await page.click('[data-bbx="dosave"]'); await page.waitForTimeout(1200);
  await expect(R).toHaveAttribute('data-step', '4');
  await expect(page.locator('#view .bbok')).toContainText('存好了');
  await expect(page.locator('#view [data-bb="nav"]')).toContainText('請店員報價');
  await shot(page, '14_done');
  const picks = await page.evaluate(async () => (await window.JJJ.api('/home/picks')).picks);
  expect(picks.some(p => p.sku === 'light' && p.src === '擺擺看')).toBe(true);
  expect(picks.some(p => p.sku === 'mat' && p.src === '擺擺看')).toBe(true);
  const lay = await page.evaluate(async () => (await window.JJJ.api('/home/layout/parents')).pins);
  expect(lay.length).toBe(2);
  // 查看我家清單
  await page.click('[data-bbx="list"]'); await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.JJJ.S.stack[window.JJJ.S.stack.length - 1])).toBe('mylist');
  await expect(page.locator('#view .s89it .src').first()).toHaveText('擺擺看');
  expect(errs).toEqual([]);
});

test('S89 後台家庭檔案「家人存的商品」：看得到家人存的、帶進報價', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  await openCard(page, 'light'); await page.waitForTimeout(800);
  await page.click('#view [data-c9="save"]'); await page.waitForTimeout(400); await page.locator('#s89sheet [data-s89="ok"]').click(); await page.waitForTimeout(800);
  const hid = await page.evaluate(() => window.JJJ.S.hh.household.id);
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto('/jiujujia/admin.html'); await page.waitForTimeout(1500);
  await tapDemo(page, '[data-demo]'); await page.waitForTimeout(2500);
  await page.evaluate(hid => { const A = window.ADM80; A.state.hhSel = hid; A.state.ht = { hh: '家人存的商品' }; A.save(); }, hid);
  await page.evaluate(() => { const b = document.querySelector('[data-tab="hh"]'); if (b) b.click(); }); await page.waitForTimeout(1500);
  await expect(page.locator('[data-a80ht="家人存的商品"]')).toBeVisible();
  await page.click('[data-a80ht="家人存的商品"]'); await page.waitForTimeout(1200);
  await expect(page.locator('body')).toContainText('IRIS');
  await expect(page.locator('body')).toContainText('陳小姐');
  await shot(page, '20_admin');
  await page.locator('[data-a80pk]').first().click(); await page.waitForTimeout(800);
  await expect(page.locator('body')).toContainText('已帶進報價');
  expect(errs).toEqual([]);
});

test('S89 圖示置中：預約保養加購數量、揪問留言「⋯」的符號都在按鈕正中間', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  for (const [v, sel] of [['rbs', '#view .rbQ button'], ['cmp', '#view .s54bmore']]) {
    await page.evaluate(async v => { const J = window.JJJ; J.S.stack = ['m2', v]; if (J.LOAD[v]) await J.LOAD[v](); J.render(); }, v); await page.waitForTimeout(600);
    expect(await page.locator(sel).count()).toBeGreaterThan(0);
    expect(await off(page, sel)).toEqual([]);
  }
  expect(await page.evaluate(() => { const b = document.querySelector('#view .s54bmore'); return b.offsetWidth + 'x' + b.offsetHeight; })).toBe('36x36');
  expect(errs).toEqual([]);
});

test('S92 首頁可點圖示光暈：保固服務、影音專區、當期活動、線上DM 都能點；最新橫幅不裁切；揪居家社群紅點點過就消失', async ({ page }) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('/app.html'); await page.evaluate(() => { localStorage.clear(); localStorage.setItem('jjj_g_off', '1'); }); await page.reload(); // 關掉歡迎卡：機器慢時歡迎卡會先跳出來，蓋住示範帳號按鈕
  await page.click('[data-a="demoSheet"]').catch(() => {}); await page.click('[data-demo="chen@example.com"]');
  await page.evaluate(() => document.querySelector('#jgRoot')?.remove());
  await expect(page.locator('.hgrid .hgx')).toHaveCount(6); await expect(page.locator('.hact .hax')).toHaveCount(2);
  await page.click('.hgx[data-go="wsub"]'); await expect(page.locator('#view .top h1')).toHaveText('保固補貼紀錄');
  await page.click('[data-nav="home"]').catch(async () => { await page.click('[data-a="back"]'); });
  await page.evaluate(() => document.querySelector('#jgRoot')?.remove());
  await page.click('[data-hgo="act"]'); await expect(page.locator('#view .s60tabs [aria-selected=true]')).toHaveText('當期活動');
  const r = await page.evaluate(() => { const b = document.querySelector('.s60bn').getBoundingClientRect(); return b.width / b.height; });
  expect(Math.abs(r - 1080 / 550)).toBeLessThan(0.05);
  await expect(page.locator('.s92d')).toHaveCount(1); await page.click('[data-s54b="tab|comm"]'); await expect(page.locator('.s92d')).toHaveCount(0);
  expect(errs).toEqual([]);
});
