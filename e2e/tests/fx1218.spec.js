const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// 12/18 後台其他頁修正 ①～㉓（K.Y.「全部沒問題」）：原有內容保留，補圖表與新功能
async function hq(page) {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  return errs;
}
const tab = async (page, t) => { await page.click(`#nav [data-tab="${t}"]`); };

test('陸續開放頁、標題、補圖表；原有內容保留', async ({ page }) => {
  const errs = await hq(page);
  for (const t of ['ph1966', 'seg', 'push', 'stamp', 'pay', 'train']) {
    await tab(page, t);
    await expect(page.locator('#view')).toContainText('陸續開放');
    await expect(page.locator('#view')).not.toContainText('功能擴展中');
    await expect(page.locator('#view svg, #view .panel i[style*="width"]').first()).toBeVisible();
  }
  await tab(page, 'wl'); await expect(page.locator('#title')).toHaveText('評價回饋'); await expect(page.locator('#view')).toContainText('評分分布');
  await tab(page, 'svc'); await expect(page.locator('#title')).toHaveText('訂單'); await expect(page.locator('#view')).toContainText('訂單卡在哪一關');
  await tab(page, 'qual'); await expect(page.locator('#view')).toContainText('客訴原因'); await expect(page.locator('#view')).toContainText('原本的三項數字');
  await tab(page, 'sys'); await expect(page.locator('#rB')).toBeVisible(); await expect(page.locator('#view')).toContainText('浴室停留時間分布');
  await expect(page.locator('#view')).toContainText('系統連線狀態'); // 原有保留
  await expect(page.locator('#view .subt button')).toHaveText(['資料流與系統狀態', '設定中心', '自動化', 'AI 管理', '整合', '常見問題', '情境模板與規則', '營運階段', '關於系統（說明）', '責任與權限']);
  await tab(page, 'kpi'); await expect(page.locator('#view .subt')).toContainText('損益試算（原投資效益）'); await expect(page.locator('#view .subt')).not.toContainText('業績與分潤');
  await tab(page, 'split'); await expect(page.locator('#view .subt button')).toHaveText(['業績與分潤', '夥伴費率表']); await expect(page.locator('#view')).toContainText('鑽到明細');
  await tab(page, 'kidkpi'); await expect(page.locator('#view')).toContainText('成效分析'); await expect(page.locator('#view')).toContainText('文案流量預測'); await expect(page.locator('#view')).toContainText('各場次');
  await tab(page, 'pm'); await expect(page.locator('#title')).toHaveText('試點專案管理'); await expect(page.locator('#view')).toContainText('任務看板');
  expect(errs).toEqual([]);
});

test('設定中心要寫原因才存、自動化切換循環模組、匯出與調整', async ({ page }) => {
  const errs = await hq(page);
  await tab(page, 'sys'); await page.click('#view .subt [data-tab="setc"]');
  await page.fill('#view input[data-fxk="平均評分目標"]', '4.4');
  await page.click('#view button:has-text("儲存（要寫原因）")');
  await expect(page.locator('#view input[data-fxk="平均評分目標"]')).toHaveValue('4.4');
  await page.fill('#fxWhy', '冬季目標調整'); await page.click('#view button:has-text("儲存（要寫原因）")');
  await expect(page.locator('#view')).toContainText('平均評分目標 4.3 → 4.4');
  await page.click('#view .subt [data-tab="auto"]'); await expect(page.locator('#view')).toContainText('自動化規則');
  await page.click('#view [data-fx="cycle"]'); await expect(page.locator('#view')).toContainText('社群內容循環'); await expect(page.locator('#view')).toContainText('循環模組庫');
  await page.click('#view .subt [data-tab="aiadm"]'); await expect(page.locator('#view')).toContainText('用到 AI 的地方');
  await page.click('#view .subt [data-tab="integ"]'); await expect(page.locator('#view')).toContainText('連接既有系統');
  await tab(page, 'dash'); await page.click('#view [data-fx="exp"]'); await expect(page.locator('.fxd')).toContainText('匯出報告');
  await page.click('.fxd [data-fx="close"]'); await expect(page.locator('.fxd')).toHaveCount(0);
  await page.locator('#view [data-fx="adj"]').first().click(); await expect(page.locator('.fxd')).toContainText('分組方式');
  await page.click('.fxd [data-fx="ver"]'); await expect(page.locator('.fxd')).toHaveCount(0);
  expect(errs).toEqual([]);
});
