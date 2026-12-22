const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const AxeBuilder = require('@axe-core/playwright').default;
// S70 揪揪居家評估：不用問卷、說說看、拍照、AR 量測、確認（燈號由規則算）、要裝哪些（無價格）、前後照片、前後影片、決定（有價格）、預約
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const view = page => page.locator('#view');
async function open(page) {
  const errs = await fresh(page);
  // 只收本機網站的錯誤；外部字型網址（fonts.googleapis.com）在沒有外網的環境會失敗，與本功能無關
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g(oogleapis|static)\.com/.test(m.text()) && /127\.0\.0\.1|localhost/.test(m.location().url || '') && !/^Failed to load resource: net::ERR_FAILED/.test(m.text())) errs.push('console: ' + m.text() + ' ' + m.location().url); });
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  return errs;
}
const axe = async (page, name) => {
  const r = (await new AxeBuilder({ page }).include('#view').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.filter(v => v.impact === 'critical').map(v => `${v.id}：${v.nodes.map(x => x.target.join(' ')).join('、')}`);
  expect(r, name).toEqual([]);
};
test('陳小姐從 0 走到 11：沒有問卷、6 沒價格、9 有價格、影片會播、預約完成', async ({ browser }) => {
  test.setTimeout(100_000);
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
  const errs = await open(page);
  // 0 首頁 → 1 開始
  await page.evaluate(() => JJJ.go('b1')); await page.waitForTimeout(400);
  await expect(view(page)).toContainText('幫爸媽家做安全評估');
  await expect(view(page)).toContainText('不用填問卷');
  await page.click('[data-a="loginChild"]'); await page.waitForTimeout(600);
  // 2 說說看
  await expect(view(page)).toContainText('跟我聊聊爸媽家的狀況');
  await expect(view(page).locator('.opt[data-ans]')).toHaveCount(0);
  await expect(view(page)).not.toContainText('第 1 題');
  await page.fill('#s70txt', '媽媽一個人住快兩年，晚上會起來上廁所兩三次。她不太會用 LINE，都是打電話。我最怕她半夜跌倒沒人知道。');
  await expect(view(page).locator('#s70heard')).toContainText('揪揪已聽懂 4 件事');
  await axe(page, '畫面 2');
  await page.click('[data-s70="to|s70c"]');
  // 3 拍照（Demo：沒拍就用示範照片）
  await expect(view(page)).toContainText('拍這 3 個位置');
  await expect(view(page).locator('[data-s70="photoNext"]')).toBeDisabled();
  await page.check('#s70cons');
  await expect(view(page)).toContainText('同意讓揪揪看這 3 張照片；照片只在這支手機上分析，不上傳、不存檔，不會拿去訓練 AI；長輩家不裝鏡頭、不錄影');
  await page.click('[data-s70="photoNext"]');
  // 4 AR 量測（沿用 ar.js：數字寫回 S.meas；改過標成手動）
  await expect(view(page)).toContainText('要量 3 個尺寸');
  await page.fill('#m_corridor_cm', '92'); await page.fill('#m_threshold_cm', '3'); await page.fill('#m_bed_bath_m', '4.2');
  expect(await page.evaluate(() => JJJ.S.meas.corridor_cm)).toBe('92');
  expect(await page.evaluate(() => JJJ.S.measSrc && JJJ.S.measSrc.corridor_cm)).toBe('manual');
  await page.click('[data-s70="arNext"]');
  // 5 確認：燈號由規則算，按「對」才算數
  await expect(view(page)).toContainText('燈號依《建築物無障礙設施設計規範》由規則判斷；揪揪只找出問題，你按「對」才算數。');
  await expect(view(page).locator('.s70lsum button')).toHaveCount(4);
  const lights = await page.evaluate(() => JJJ.S.hh.assessment.lights);
  expect(lights.find(x => x[0] === '走道')[1]).toBe('r');
  expect(lights.find(x => x[0] === '浴室')[1]).toBe('y'); // R3：門檻 3 cm 以內為黃燈
  await expect(view(page).locator('[data-f="f1"] .s70lt')).toHaveText('需處理');
  await expect(view(page).locator('[data-f="f4"] .s70lt')).toHaveText('建議處理');
  await page.click('[data-s70="flt|r"]'); await expect(view(page).locator('.s70fr[data-f]')).toHaveCount(1);
  await page.click('[data-s70="flt|all"]');
  await axe(page, '畫面 5');
  await expect(view(page).locator('[data-s70="confNext"]')).toBeDisabled();
  for (const f of ['f1', 'f2', 'f3', 'f4']) await page.click(`[data-s70="ans|${f}|y"]`);
  await page.click('[data-s70="gopen"]'); await page.click('[data-s70="goodAll"]');
  await expect(view(page).locator('[data-s70="confNext"]')).toContainText('已確認 13／13');
  await page.click('[data-s70="confNext"]');
  // 6 看裝好的樣子（S125：合併要裝哪些＋前後照片）：沒有價格
  await expect(view(page)).toContainText('看裝好的樣子');
  await expect(view(page)).toContainText('點一下加入或拿掉');
  await expect(view(page)).toContainText('IRIS LED 感應夜燈');
  expect(await view(page).innerText()).not.toMatch(/\$\s?\d|NT\$/);
  await expect(page.locator('#cmp_s70p .cmpw')).toBeVisible();
  await expect(page.locator('#cmp_s70p .s70yb')).not.toHaveCount(0);
  await axe(page, '畫面 6');
  await page.click('[data-s70="pp|d"]'); await expect(view(page).locator('#s70jt')).toContainText('止滑地墊');
  await page.click('[data-s70="jq|1"]'); await expect(view(page).locator('#s70jt')).toContainText('30 公分');
  await page.click('[data-s70="more"]'); await expect(view(page).locator('.s70pgrid')).toBeVisible();
  const chip = view(page).locator('.s70it[data-s70="sel|btn"]'), was = await chip.getAttribute('aria-pressed');
  await chip.click(); await expect(chip).toHaveAttribute('aria-pressed', was === 'true' ? 'false' : 'true');
  await chip.click(); await expect(chip).toHaveAttribute('aria-pressed', was);
  await page.click('[data-s70="to|s70h"]');
  // 8 前後影片：canvas 會播
  await expect(page.locator('#s70cv')).toBeVisible();
  await page.click('[data-s70="vplay"]'); await page.waitForTimeout(900);
  const t1 = await page.evaluate(() => JJJS70.video.state());
  expect(t1.playing).toBe(true); expect(t1.t).toBeGreaterThan(0.3);
  const px = await page.evaluate(() => { const c = document.getElementById('s70cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4000) if (d[i] !== d[0]) n++; return n; });
  expect(px).toBeGreaterThan(5);
  await page.click('[data-s70="vplay"]'); expect((await page.evaluate(() => JJJS70.video.state())).playing).toBe(false);
  await page.click('[data-s70="vseg|2"]'); await expect(view(page).locator('.s70chap .a')).toContainText('走廊');
  await expect(view(page).locator('.s70sub [aria-current]')).toContainText('前後影片');
  await page.click('[data-s70="to|s70i"]');
  // 9 決定：有價格
  await expect(view(page)).toContainText('改善清單與價格');
  await expect(view(page).locator('.s70sum')).toHaveText(/\$[\d,]+/);
  await expect(view(page).locator('.s70opt.on .rec')).toHaveText('推薦');
  await axe(page, '畫面 9');
  await page.click('[data-s70="decide"]');
  // 10 預約門市、11 完成
  await expect(view(page)).toContainText('希望到店的時間');
  await expect(page.locator('#view [data-vs="book"]')).toBeEnabled();
  await page.click('#view [data-vs="book"]');
  await expect(view(page)).toContainText('預約完成'); await expect(view(page)).toContainText('3D 走動版製作中');
  await expect(view(page)).toContainText('做好會傳到你的 LINE');
  expect(errs).toEqual([]);
  await ctx.close();
});
test('前後影片在「減少動態」下顯示靜態前後與紅框', async ({ browser }) => {
  const ctx = await browser.newContext({ ...MOBILE, reducedMotion: 'reduce' }); const page = await ctx.newPage();
  const errs = await open(page);
  await page.evaluate(async () => { await JJJS70.ensure('f'); JJJ.tourGo(['home', 's70h'], 'parents'); }); await page.waitForTimeout(600);
  await expect(page.locator('[data-s70="vplay"]')).toHaveCount(0);
  await expect(view(page)).toContainText('已依你的裝置設定關閉動畫');
  await page.click('[data-s70="vseg|3"]');
  const st = await page.evaluate(() => JJJS70.video.state()); expect(st.playing).toBe(false); expect(st.t).toBeGreaterThan(2);
  expect(errs).toEqual([]);
  await ctx.close();
});
