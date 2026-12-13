// S60 最新：一頁往下滑，分頁置中固定在頂端，點了捲到該區段；分類沿用現行 App
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
async function login(page) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}
test('最新：五個區段、分頁捲動、分類名稱、看更多', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page);
  await page.evaluate(() => window.JJJ.go('news')); await page.waitForTimeout(600);
  await expect(page.locator('#view .top h1')).toHaveText('最新');
  await expect(page.locator('#view .s60tabs [data-s54b^="tab|"]')).toHaveText(['分享好生活', '影音專區', '當期活動', '揪居家社群']);
  await expect(page.locator('#view .s60sec h2')).toHaveText(['分享好生活', '資訊捷徑', '影音專區', '當期活動', '揪居家社群']);
  await expect(page.locator('#view [data-s54b^="nc|share|"]')).toHaveText(['全部分類', '主題指南', '新聞稿', '網紅推薦', '部落客推薦', '家電知識', '重要通知']);
  await expect(page.locator('#view [data-s54b^="nc|vid|"]')).toHaveText(['全部分類', '人才招募', '品牌影片', '檔期優惠', '網紅推薦']);
  await page.click('[data-s54b="tab|act"]'); await page.waitForTimeout(1500);
  await page.waitForFunction(() => { const sc = document.querySelector('#view .scroll'), s = document.getElementById('s60-act'), t = document.querySelector('#view .s60tabs'); const d = s.getBoundingClientRect().top - t.getBoundingClientRect().bottom; return Math.abs(d) < 6 || sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4; }, null, { timeout: 4000 }); // 捲到該區段頂端（頁尾不夠長時捲到底）
  await expect(page.locator('#view [data-s54b="tab|act"]')).toHaveAttribute('aria-selected', 'true');
  await page.click('[data-s54b="nc|share|新聞稿"]');
  await expect(page.locator('#s60-share')).toContainText('暫無相關內容');
  await page.click('[data-s54b="more|share"]');
  await expect(page.locator('#view .top h1')).toHaveText('分享好生活');
  expect(errs).toEqual([]);
});
