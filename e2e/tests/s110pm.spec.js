const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
// S110 專案管理（12/18 K.Y.「照這樣改」v5）：給全國電子行銷企劃、AI 創新應用工程師用；職位姓名從名單選、像 Notion 指派任務
async function pm(page) {
  const errs = await fresh(page); await page.goto('/jiujujia/admin.html');
  await tapDemo(page, '#gate [data-demo="manager@example.com"]'); await page.waitForSelector('#nav .grp');
  await page.click('#nav [data-tab="pm"]'); await expect(page.locator('#title')).toHaveText('專案管理');
  return errs;
}
const st = (page, id) => page.locator(`#pmTT tr[data-t="${id}"] td:nth-child(6)`);

test('側欄在工作台、三個分頁、專案清單職位姓名分兩欄', async ({ page }) => {
  const errs = await pm(page);
  await expect(page.locator('#view .subt button')).toHaveText(['全部專案', '行銷檔期', 'AI 導入']);
  await expect(page.locator('#pmP thead th')).toHaveText(['專案', '類型', '職位', '姓名', '階段', '上線日', '狀態']);
  await expect(page.locator('#pmP select[data-pw="p2"]')).toHaveValue('u2');
  await page.selectOption('#pmP select[data-pr="p2"]', '設計');
  await expect(page.locator('#pmP select[data-pw="p2"]')).toHaveValue('u4'); // 換職位，姓名改成該職位的人
  await page.click('#view .subt [data-pt="ai"]');
  await expect(page.locator('#view')).toContainText('AI 導入看板'); await expect(page.locator('#view')).not.toContainText('宣傳物與審稿');
  await page.click('#view .subt [data-pt="mkt"]');
  await expect(page.locator('#view')).toContainText('宣傳物與審稿'); await expect(page.locator('#view')).not.toContainText('AI 導入看板');
  expect(errs).toEqual([]);
});

test('任務：指派、前置任務擋住、延誤往後推、新增、留言、四種檢視', async ({ page }) => {
  const errs = await pm(page);
  await page.click('#pmTT tr[data-t="t2"]');
  await page.selectOption('#pmD select[data-st]', '完成');
  await expect(st(page, 't2')).toHaveText('等審核'); // 前置「DM 文案初稿」沒完成
  await page.selectOption('#pmD select[data-addw]', 'u5');
  await expect(page.locator('#pmTT tr[data-t="t2"] td:nth-child(3)')).toContainText('吳宗翰');
  await page.click('#pmTT tr[data-t="t1"]');
  const due = async id => page.evaluate(i => JSON.parse(localStorage.getItem('jjj_pm')).tasks.find(t => t.id === i).due, id);
  const d2 = await due('t2'), d1 = await page.inputValue('#pmD input[data-due]');
  const plus = (s, n) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  await page.fill('#pmD input[data-due]', plus(d1, 3)); await page.dispatchEvent('#pmD input[data-due]', 'change');
  await expect.poll(() => due('t2')).toBe(plus(d2, 3));
  await page.selectOption('#pmD select[data-st]', '完成');
  await expect(st(page, 't1')).toHaveText('完成');
  await page.click('#pmT [data-a="new"]'); await page.fill('#pmnewi', '門市 POP 校稿'); await page.press('#pmnewi', 'Enter');
  await expect(page.locator('#pmTT')).toContainText('門市 POP 校稿');
  await page.fill('#pmcmi', '@周美玲 請幫看'); await page.press('#pmcmi', 'Enter');
  await expect(page.locator('#pmD')).toContainText('請幫看');
  await page.click('#pmT [data-v="kanban"]'); await expect(page.locator('#pmT .pmkb h4').first()).toContainText('未開始');
  await page.click('#pmT [data-v="timeline"]'); await expect(page.locator('#pmT svg')).toBeVisible();
  await page.click('#pmT [data-v="mine"]'); await expect(page.locator('#pmT')).toContainText('看誰的任務');
  expect(errs).toEqual([]);
});

test('範本建立專案、自動化開關、工作量上限、決策紀錄、設定中心人員與職位', async ({ page }) => {
  const errs = await pm(page);
  await page.click('#pmtpl [data-k="mkt"]');
  await expect(page.locator('#pmP')).toContainText('新檔期');
  await expect(page.locator('#pmTT tbody tr[data-t]')).toHaveCount(12);
  await page.click('#pmA [data-rule="0"]'); await expect(page.locator('#pmA [data-rule="0"]')).not.toHaveClass(/on/);
  await page.fill('#pmW input[data-cap]', '1'); await page.dispatchEvent('#pmW input[data-cap]', 'change');
  await expect(page.locator('#pmW')).toContainText('超過上限 1');
  await page.fill('#pmdt', '春節主推改成除濕機'); await page.click('#pmL [data-a="dec"]');
  await expect(page.locator('#pmL tbody tr').first()).toContainText('春節主推改成除濕機');
  await page.click('#nav [data-tab="sys"]'); await page.click('#view .subt [data-tab="setc"]');
  await expect(page.locator('#pmPeople')).toContainText('人員與職位');
  await page.fill('#pmnp', '黃小安'); await page.click('#pmPeople [data-padd]');
  await expect(page.locator('#pmPeople input[data-pn]').last()).toHaveValue('黃小安');
  await page.click('#nav [data-tab="pm"]');
  await page.click('#pmTT tr[data-t]');
  await expect(page.locator('#pmD select[data-addw] option', { hasText: '黃小安' })).toHaveCount(1);
  expect(errs).toEqual([]);
});
