const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// K11、K12（11/30 確認）：門市店員電腦版 5 組 16 項＋帳號區；總部側邊欄下拉收合、三組合成「管理」
test('門市店員電腦版：4 組 16 項（會員查詢改由上方搜尋；S61 加「親子活動報到」）、分組標題、底部帳號區可登出', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/consultant.html');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForSelector('#nav button');
  await expect(page.locator('#nav .grp')).toHaveText(['今日工作', '案件', '售後', '工具']);
  await expect(page.locator('#nav button[data-v]')).toHaveCount(16)
  await expect(page.locator('#nav [data-v="member"]')).toHaveCount(0);
  for (const k of ['visit', 'msg', 'coupon', 'subs', 'care', 'repair', 'wish', 'bbk', 'crew', 'kid', 'act']) {
    await page.click(`#nav [data-v="${k}"]`); await expect(page.locator('#view .panel').first()).toBeVisible();
  }
  await expect(page.locator('#view')).toContainText('擴展期開放');
  await page.click('#nav [data-v="bbk"]'); await page.locator('#view [data-tabgo="2"]').first().click();
  await expect(page.locator('#title')).toHaveText('案件詳細');
  await expect(page.locator('.side #acct, .side .acct')).toHaveCount(0);
  await page.click('#swBtn'); await expect(page.locator('#acct')).toContainText('王小明');
  await page.click('#swPop [data-acc=out]'); await expect(page.locator('#swPop [data-acc=out]')).toHaveText('再按一次確認登出'); await page.click('#swPop [data-acc=out]');
  await expect(page.locator('#gate')).toBeVisible();
  expect(errs).toEqual([]);
});
test('總部（S80）：側邊欄 9 組 38 項全部展開（12/18 S108 加九大流程成效；S101～S104 加數據分析 4 項；12/18 加試點專案管理，S110 改名專案管理並移到工作台）、預設不收合、無數字，子頁面走頁內分頁，連結搬到上方「開啟其他端」', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await expect(page.locator('#nav .grp')).toHaveText(['工作台', '家庭與客戶', '銷售與方案', '派工與施工', '售後關心', '行銷與成長', '營運與財務', '數據分析', '培訓與系統']);
  await expect(page.locator('#nav .nvk')).toHaveCount(0);
  await expect(page.locator('#nav [data-tog]')).toHaveCount(0);
  await expect(page.locator('#nav .n')).toHaveCount(0);
  await expect(page.locator('#nav button[data-tab]')).toHaveCount(38);
  await expect(page.locator('#nav button[data-tab] > span:first-child')).toHaveText(['今日總覽', '待確認清單', '通知', '專案管理', '家庭檔案', '居家評估', '設備與保固', '同意紀錄', '預約', '方案與報價', '訂單', '變更單', '調度板', '工單', '路線', '師傅與外包廠商', '完工驗收', '售後待辦', '報修與客服', '長照 1966 說明紀錄', '分群', '活動與文案', '推播規則', '評價回饋', '周邊好禮', '收款對帳', '業績歸屬與拆帳', '成本與試點成效', '九大流程成效', '營運儀表板', '服務品質', 'AI 成效', '公式與預測', '趨勢探索', '熱區地圖', '分析工作區', '培訓與認證', '系統設定']);
  await expect(page.locator('.side', { hasText: '連結' }).locator('.grp', { hasText: '連結' })).toHaveCount(0);
  // 子頁面從頁內分頁進入，父項維持高亮
  await page.click('#nav [data-tab="wl"]');
  await page.click('#view .subt [data-tab="wlaunch"]'); await expect(page.locator('#view .subt [data-tab="wlaunch"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#nav [data-tab="wl"]')).toHaveAttribute('aria-current', 'page');
  // 上方工具列：搜尋、通知、開啟其他端
  await expect(page.locator('#gSearch')).toHaveAttribute('placeholder', '搜尋功能、家庭、工單號');
  await page.click('#swBtn'); await expect(page.locator('#swPop a')).toHaveCount(2);
  await page.keyboard.press('Escape'); await expect(page.locator('#swPop')).toBeHidden();
  await page.click('#bellBtn'); await expect(page.locator('#bellPop')).toBeVisible();
  await page.click('#title'); await expect(page.locator('#bellPop')).toBeHidden();
  await page.press('#gSearch', 'Enter'); await expect(page.locator('#gSearchPop')).toBeHidden();
  await expect(page.locator('.side #logoutBtn')).toHaveCount(0); await expect(page.locator('#logoutBtn')).toBeHidden();
  await expect(page.locator('#swBtn')).toContainText('張經理'); await page.click('#swBtn');
  await expect(page.locator('#swPop #logoutBtn')).toBeVisible(); await expect(page.locator('#swPop #pwBtn')).toBeVisible();
  await expect(page.locator('#acName')).toHaveText('張經理'); await expect(page.locator('#swPop a')).toHaveCount(2);
  expect(errs).toEqual([]);
});
test('總部（S133）：選單預設全部打開，可以自己收起一組、下次登入照舊；正在看的那一頁不會被收掉；按「全部打開」還原', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  const inn = async w => { await tapDemo(page, `#gate [data-demo="${w}"]`); await page.waitForSelector('#nav .grp'); }, item = k => page.locator(`#nav [data-tab="${k}"]`), grp = g => page.locator(`#nav [data-ncol="${g}"]`);
  await inn('manager@example.com');
  await expect(page.locator('#nav button[data-tab]:visible')).toHaveCount(38); await expect(page.locator('#nav .grp[aria-expanded="false"]')).toHaveCount(0); await expect(page.locator('#nav .ncall')).toHaveCount(0);
  await grp('數據分析').click(); await expect(grp('數據分析')).toHaveAttribute('aria-expanded', 'false'); await expect(item('heat')).toBeHidden(); await expect(item('hh')).toBeVisible();
  await expect(grp('數據分析')).toBeFocused();
  // 收起來的功能用搜尋打得開，那一頁會留在選單上
  await page.locator('#gSearch').pressSequentially('熱區'); await page.locator('#gSearchPop .row', { hasText: '熱區地圖' }).getByRole('button').click();
  await expect(page.locator('#title')).toContainText('熱區'); await expect(item('heat')).toBeVisible(); await expect(item('trend')).toBeHidden();
  // 重新整理照舊；換帳號各記各的
  await page.reload(); await page.waitForSelector('#nav .grp', { state: 'attached' }); await expect(grp('數據分析')).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('jjj_navc_')))).toEqual(['jjj_navc_manager@example.com']);
  await page.locator('#nav .ncall').click(); await expect(page.locator('#nav button[data-tab]:visible')).toHaveCount(38); await expect(page.locator('#nav .ncall')).toHaveCount(0);
  expect(errs).toEqual([]);
});
test('門市店員電腦版：上方搜尋手機帶出會員查詢、通知與開啟其他端', async ({ page }) => {
  const errs = await fresh(page); await page.goto('/jiujujia/consultant.html');
  await tapDemo(page, '#gate [data-demo="advisor@example.com"]'); await page.waitForSelector('#nav button');
  await expect(page.locator('#gSearch')).toHaveAttribute('placeholder', '輸入手機號碼查會員');
  await page.press('#gSearch', 'Enter'); await expect(page.locator('#mq')).toHaveCount(0);
  await page.fill('#gSearch', '0912000001'); await page.press('#gSearch', 'Enter');
  await expect(page.locator('#title')).toHaveText('會員查詢'); await expect(page.locator('#mq')).toHaveValue('0912000001');
  await page.click('#swBtn'); await expect(page.locator('#swPop a')).toHaveText(['揪居家 App（手機）', '企業管理端（電腦版）']);
  await page.keyboard.press('Escape'); await expect(page.locator('#swPop')).toBeHidden();
  await page.click('#bellBtn'); await expect(page.locator('#bellPop')).toBeVisible();
  expect(errs).toEqual([]);
});
