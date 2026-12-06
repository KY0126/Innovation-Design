// 12/07 S21：Demo 綁定自己的 LINE（6 碼）與推播觸發；Edge Function demo-push 用 page.route 模擬
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('S21 會員中心「揪居家｜五子登科」：6 碼綁定碼、綁好後可傳測試訊息；夜間關懷長輩按我很好會觸發推播', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const calls = []; let st = 0;
  await page.route('**/functions/v1/demo-push', async (r) => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, body: 'ok' });
    const b = JSON.parse(r.request().postData() || '{}'); calls.push(b);
    const body = b.act === 'code' ? { code: '482913', ttl_min: 10 } : b.act === 'status' ? { bound: ++st >= 2, expired: false } : b.act === 'push' ? { sent: true, left: 9 } : { ok: true };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => window.JJJ.go('lineo')); await page.waitForTimeout(1500);
  const v = page.locator('#view');
  await expect(v).toContainText('還沒綁定這個 Demo');
  await expect(page.locator('.dlcode')).toHaveText('482 913');
  await expect(v).toContainText('施工完成');
  await expect(v).toContainText('會傳到 LINE');
  await expect(v).not.toContainText('已用 LINE 登入綁定');
  await expect(v).toContainText('已綁定這個 Demo', { timeout: 12000 });
  await page.click('[data-dl="test"]');
  await expect.poll(() => calls.filter((c) => c.act === 'push' && c.kind === 'test').length).toBe(1);
  // 觸發：夜間關懷建立後，長輩按「我很好」
  await page.evaluate(async () => {
    const post = (p, m, body) => fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify(body) }).then((r) => r.json());
    const d = await post('/care/drill', 'POST', { kind: 'act', title: '浴室停留時間較長', timeline: [], notify: [] });
    await post('/care/drill/' + d.id, 'PUT', { timeline: [], outcome: '長輩確認', notify: [] });
  });
  await expect.poll(() => calls.filter((c) => c.act === 'push' && c.kind === 'night').length).toBe(1);
  expect(calls.every((c) => !('to' in c))).toBe(true); // 前端不能自己填收件人
  expect(errs).toEqual([]);
});
