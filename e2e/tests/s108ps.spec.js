const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const fs = require('fs'), path = require('path');
// S108 九大流程成效（12/18 K.Y.「照這樣改」示意 v2）：九步 × NES／RFM、數位行銷指標、生意健不健康、歸因
const body = fs.readFileSync(path.join(__dirname, 'fixtures/line-insight.json'), 'utf8');
async function hq(page, who = 'manager@example.com') {
  await page.route('**/functions/v1/line-insight', r => r.fulfill({ status: 200, contentType: 'application/json', body }));
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, `#gate [data-demo="${who}"]`); await page.waitForSelector('#nav .grp');
  return errs;
}
test('數據分析第一項；九步卡片、熱圖、健康指標；篩選連動；LINE 真資料出現在明細', async ({ page }) => {
  const errs = await hq(page);
  await expect(page.locator('#nav .grp', { hasText: '數據分析' }).locator('xpath=following-sibling::*[1]')).toContainText('九大流程成效');
  await page.click('#nav [data-tab="ps"]');
  await expect(page.locator('#title')).toHaveText('九大流程成效');
  await expect(page.locator('[data-psstep]')).toHaveCount(9);
  await expect(page.locator('[data-ps-health]')).toContainText('首單 ROI');
  const n1 = await page.locator('[data-psstep="0"] .psbig').innerText();
  await page.click('button[data-psf="per"][data-psv="7"]');
  await expect(page.locator('[data-psstep="0"] .psbig')).not.toHaveText(n1);
  await page.click('[data-psrow="E"]');
  await expect(page.locator('button[data-psf="nes"][data-psv="E"]')).toHaveClass(/on/);
  await expect(page.locator('[data-ps-health]')).toContainText('不受家庭分群篩選影響');
  await page.click('[data-psstep="1"]');
  await expect(page.locator('[data-ps-detail]')).toContainText('五子登科 LINE 好友');
  await expect(page.locator('[data-ps-detail]')).toContainText('3／309');
  await page.click('button[data-psf="mode"][data-psv="rfm"]');
  await expect(page.locator('[data-ps-heat-table]')).toContainText('需喚醒');
  await page.click('[data-psop="o8"][data-psdo="draft"]');
  await expect(page.locator('[data-ps-opp]')).toContainText('已建立草稿');
  await expect(page.locator('#view')).not.toContainText(/U[0-9a-f]{32}/);
  expect(errs).toEqual([]);
});
test('門檻設定：總部要寫原因才能存、留紀錄、數字跟著變；門市只能看；歸因分頁；原分群頁有連結', async ({ page }) => {
  const errs = await hq(page);
  await page.click('#nav [data-tab="ps"]'); await page.click('#view .subt button:has-text("指標與門檻設定")');
  await page.fill('[data-pscfg="ltv"]', '30000'); await page.click('[data-pssave]');
  await expect(page.locator('[data-pscfg="ltv"]')).toHaveValue(/30,?000/);
  await page.fill('[data-pswhy]', '試點回饋調整'); await page.click('[data-pssave]');
  await expect(page.locator('#view')).toContainText('試點回饋調整');
  await page.click('#view .subt button:has-text("九大流程總覽")');
  await expect(page.locator('[data-ps-health]')).toContainText('30,000 ÷');
  await page.click('#nav [data-tab="kidkpi"]'); await page.click('#view .subt button:has-text("歸因")');
  await expect(page.locator('[data-ps-attr]')).toContainText('UTM');
  await page.click('#nav [data-tab="seg"]'); await expect(page.locator('[data-ps-link]')).toBeVisible();
  expect(errs).toEqual([]);
});
test('家庭分群：切換群組、R×F 格子、九步比較、家庭清單只有代號、勾選建立草稿', async ({ page }) => {
  const errs = await hq(page);
  await page.click('#nav [data-tab="ps"]'); await page.click('#view .subt button:has-text("家庭分群")');
  await expect(page.locator('[data-ps-rf] td[data-psseg]').first()).toBeVisible();
  await page.click('[data-ps-segtabs] [data-psseg="wake"]');
  await expect(page.locator('[data-ps-strip]')).toContainText('需喚醒在第 8 步「貼心提醒」差最多');
  await expect(page.locator('[data-ps-rf] td.on').first()).toBeVisible();
  await page.click('[data-ps-rfmtable] tr[data-psseg="risk"]');
  await expect(page.locator('[data-ps-list]')).toContainText('流失風險 家庭清單');
  await expect(page.locator('[data-ps-list]')).toContainText('KH-');
  await expect(page.locator('[data-ps-list]')).not.toContainText(/09\d{8}|U[0-9a-f]{32}/);
  await page.locator('[data-pschk]').first().check(); await page.click('[data-ps-listdraft]');
  await expect(page.locator('body')).toContainText('已為 1 戶建立草稿');
  expect(errs).toEqual([]);
});
test('門市店長只能看門檻', async ({ page }) => {
  await hq(page, 'store.mgr@example.com');
  await page.click('#nav [data-tab="ps"]'); await page.click('#view .subt button:has-text("指標與門檻設定")');
  await expect(page.locator('[data-pscfg="ltv"]')).toHaveAttribute('readonly', '');
  await expect(page.locator('[data-pssave]')).toHaveCount(0);
});
