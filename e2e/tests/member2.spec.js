const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
// 12/05 定稿完整版（stage2-member2）：統一家列與切換面板、我家與長輩家分開、推薦碼逐字框、折價券兩分頁、保固補貼進度圈、說明書帶入家電
async function fam(page, email = 'chen@example.com') {
  await page.goto('/jiujujia/app.html');
  await page.evaluate(e => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: e, password: 'demo1234' }) }), email);
  await page.goto('/jiujujia/app.html');
  await page.waitForFunction(() => window.JJJAPP && window.JJJAPP.S.stack[0] === 'home');
}
const go = (page, v, base = 'm1') => page.evaluate(([v, b]) => { const A = window.JJJAPP; A.S.stack = [b]; window.JJJ.go(v); }, [v, base]);
const sw = async (page, k) => { await page.click('#view [data-hb="sw"]'); await expect(page.locator('.jhbg')).toBeVisible(); await page.click(`.jhbg [data-hbk="${k}"]`); };

test('家列：長輩家紅框格局圖、家的主人林媽媽；切換面板列出兩個家，選了就切換，可切回', async ({ page }) => {
  const errs = await fresh(page); await fam(page);
  await go(page, 'm2', 'home');
  const bar = page.locator('#view [data-homebar]');
  await expect(bar).toHaveAttribute('data-homebar', 'parents');
  await expect(bar).toContainText('長輩家'); await expect(bar).toContainText('林媽媽家'); await expect(bar).toContainText('高雄民族店｜成員 4 位'); // 12/07 S22：小安合併成一位成員（不再同時算 App 帳號與聯絡人）
  await expect(bar.locator('.jhpic img')).toHaveAttribute('src', /A_3d/);
  await expect(bar.locator('[data-hb="own"]')).toContainText('林媽媽');
  await expect(bar.locator('[data-hb="own"] img')).toHaveCount(1); // 家人頭像不排在家列上
  await page.click('#view [data-hb="sw"]');
  await expect(page.locator('.jhbg h3')).toHaveText('切換要照顧的家');
  await expect(page.locator('.jhbg [data-hbk]')).toHaveCount(2);
  await expect(page.locator('.jhbg [data-hbk="parents"]')).toContainText('目前');
  await page.click('.jhbg [data-hbk="mine"]');
  await expect(page.locator('.jhbg')).toHaveCount(0);
  await expect(bar).toHaveAttribute('data-homebar', 'mine');
  await expect(bar).toContainText('自己的家'); await expect(bar).toContainText('成員 1 位｜邀請同住家人');
  await expect(bar.locator('.jhpic img')).toHaveAttribute('src', /C_3d/);
  await expect(bar.locator('[data-hb="own"]')).toContainText('我');
  await expect(page.locator('.jhsn')).toContainText('已切換到「我家」');
  await page.click('.jhsn [data-hbk="parents"]');
  await expect(bar).toHaveAttribute('data-homebar', 'parents');
  await page.click('#view [data-hb="own"]'); await expect(page.locator('.top h1')).toHaveText('家人與設定');
  expect(errs).toEqual([]);
});

test('兩個家資料不混：我家首頁、家電檔案、保固補貼、電子發票、LINE 通知都只看目前這個家', async ({ page }) => {
  const errs = await fresh(page); await fam(page);
  await go(page, 'm2', 'home'); await sw(page, 'mine');
  await expect(page.locator('[data-minetop]')).toContainText('我家的提醒');
  await expect(page.locator('#view')).toContainText('只列我家的家電；長輩家的在「林媽媽家」');
  await expect(page.locator('#view')).not.toContainText('客廳冷氣');
  await go(page, 'hf');
  await expect(page.locator('#view [data-homebar="mine"]')).toBeVisible();
  await expect(page.locator('#view .apR')).toHaveCount(2);
  await expect(page.locator('#view')).not.toContainText('冰箱');
  await go(page, 'wsub');
  await expect(page.locator('#view')).toContainText('只列我家的家電，共 2 項');
  await expect(page.locator('#view')).not.toContainText('揪夜安設備與施工');
  await go(page, 'einv');
  await expect(page.locator('[data-invlist]')).toHaveAttribute('data-invlist', 'mine');
  await expect(page.locator('#view')).not.toContainText('兄弟姊妹分攤');
  await go(page, 'lineo');
  await expect(page.locator('[data-lnlist]')).toHaveAttribute('data-lnlist', 'mine');
  await expect(page.locator('#view')).not.toContainText('昨晚還好嗎');
  // 通知開關各家分開記
  await page.click('[data-lns="book"]');
  await expect(page.locator('[data-lns="book"]')).toHaveAttribute('aria-checked', 'false');
  await sw(page, 'parents');
  await expect(page.locator('#view')).toContainText('昨晚還好嗎');
  await expect(page.locator('[data-lns="book"]')).toHaveAttribute('aria-checked', 'true');
  // 個人資料可以同時列兩個家；不放家列
  await go(page, 'prof');
  await expect(page.locator('[data-prfh]')).toHaveCount(2);
  await expect(page.locator('#view [data-homebar]')).toHaveCount(0);
  await go(page, 'mpts');
  await expect(page.locator('#view [data-homebar]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('揪居家沿用全國電子會員點數');
  expect(errs).toEqual([]);
});

test('推薦碼逐字紅框、折價券張數圓圈；折價券可使用／票券紀錄兩分頁與印章；會員中心接張數', async ({ page }) => {
  const errs = await fresh(page); await fam(page);
  await go(page, 'ref');
  const code = await page.locator('[data-refcode]').getAttribute('data-refcode');
  expect(await page.locator('[data-refcode] span').allInnerTexts()).toEqual(code.split(''));
  await expect(page.locator('[data-refcode] span').first()).toHaveCSS('border-top-color', 'rgb(214, 0, 58)');
  await expect(page.locator('#view .tk .tb')).toHaveCount(0);
  await expect(page.locator('#view [data-cpn-n]')).toHaveText('2');
  await expect(page.locator('#view [data-cpn-n]')).toHaveCSS('background-color', 'rgb(214, 0, 58)');
  await page.click('#view [data-go="cpn"]');
  await expect(page.locator('.top h1')).toHaveText('折價券');
  await expect(page.locator('[data-cpnt]')).toHaveText(['可使用', '票券紀錄']);
  await expect(page.locator('[data-cpnt="use"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.rfcp[data-cpn="use"]')).toHaveCount(2);
  await expect(page.locator('.rfcp[data-cpn="use"]').first()).toContainText('推薦好友');
  await expect(page.locator('.rfcp[data-cpn="use"] svg[aria-label="已領取印章"]')).toHaveCount(2);
  await page.click('[data-cpnt="rec"]');
  await expect(page.locator('svg[aria-label="已使用印章"]')).toHaveCount(1);
  // 12/05 決定事項：已過期依效期自動移過來（示範資料的券都還在效期內）
  await expect(page.locator('svg[aria-label="已過期印章"]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('示意');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = []; window.JJJ.go('m1'); });
  await expect(page.locator('#view button.card[data-go="cpn"]')).toContainText('2 張');
  await expect(page.locator('#view .qi[data-go="cpn"] .rfn')).toHaveText('2');
  expect(errs).toEqual([]);
});

test('保固補貼紀錄進度圈；說明書查詢從目前這個家的家電帶入，切到我家換成我家的家電', async ({ page }) => {
  const errs = await fresh(page); await fam(page);
  await go(page, 'wsub');
  await expect(page.locator('#view [data-homebar="parents"]')).toBeVisible();
  await page.click('[data-sub=req]');
  await expect(page.locator('[data-sbst]')).toHaveCount(4);
  await expect(page.locator('[data-sbst="dn"]')).toHaveCount(1);
  await expect(page.locator('[data-sbst="cu"]')).toHaveCount(1);
  await expect(page.locator('[data-sbst="todo"] b').first()).toHaveCSS('border-top-color', 'rgb(181, 174, 169)');

  await go(page, 'man');
  await expect(page.locator('#view [data-homebar="parents"]')).toBeVisible();
  await expect(page.locator('#view .mnDv')).toContainText('林媽媽家的家電｜點一下自動帶入');
  await expect(page.locator('[data-mnd]')).toHaveCount(5);
  const tv = await page.evaluate(() => window.JJJAPP.S.hh.devices.find(d => d.home === 'parents' && d.name === '電視').id);
  await page.click(`[data-mnd="${tv}"]`);
  await expect(page.locator(`[data-mnd="${tv}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#mnCat')).toHaveValue('電視');
  await expect(page.locator('#mnMd')).toHaveValue(/電視/);
  await page.click('[data-mnq]');
  await expect(page.locator('.top h1')).toHaveText('電視說明書');
  await expect(page.locator('#view')).toContainText('電視｜林媽媽家');
  await page.click('[data-mnc="遙控器設定"]');
  await expect(page.locator('[data-mnqq]')).toHaveText('遙控器沒反應怎麼辦？');
  await go(page, 'man'); await sw(page, 'mine');
  await expect(page.locator('#view .mnDv')).toContainText('我家的家電');
  await expect(page.locator('[data-mnd]')).toHaveCount(2);
  await expect(page.locator('[data-mnd][aria-pressed="true"]')).toHaveCount(0);
  expect(errs).toEqual([]);
});
