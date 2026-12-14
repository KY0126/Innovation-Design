// 12/07 S21：Demo 綁定自己的 LINE（6 碼）與推播觸發；Edge Function demo-push 用 page.route 模擬
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');

test('S21 會員中心「揪居家｜五子登科」：6 碼綁定碼、綁好後可傳測試訊息；夜間關懷已移到擴展期，不再觸發推播', async ({ page }, info) => {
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
  // S70：夜間關懷建立後，長輩按「我很好」不再推播（擴展期）
  await page.evaluate(async () => {
    const post = (p, m, body) => fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify(body) }).then((r) => r.json());
    const d = await post('/care/drill', 'POST', { kind: 'act', title: '浴室停留時間較長', timeline: [], notify: [] });
    await post('/care/drill/' + d.id, 'PUT', { timeline: [], outcome: '長輩確認', notify: [] });
  });
  await page.waitForTimeout(800);
  expect(calls.filter((c) => c.act === 'push' && (c.kind === 'night' || c.kind === 'noreply')).length).toBe(0);
  expect(calls.every((c) => !('to' in c))).toBe(true); // 前端不能自己填收件人
  expect(errs).toEqual([]);
});

test('S21 AR 正式版：依手機選快速查看／實境檢視／鏡頭版；4 件模型檔都在', async ({ browser }, info) => {
  test.skip(info.project.name !== 'desktop');
  for (const [ua, want] of [['Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', '實境檢視'], ['Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 Line/14.0.0', '鏡頭版']]) {
    const ctx = await browser.newContext({ userAgent: ua, viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
    await fresh(page); await page.goto('/jiujujia/app.html');
    expect(await page.evaluate(() => window.JJJ.C9AR.arWay('light'))).toBe(want === '實境檢視' ? 'android' : 'cam');
    for (const f of ['light', 'strip', 'mat', 'rail']) for (const x of ['glb', 'usdz']) expect((await page.request.get('/jiujujia/models/' + f + '.' + x)).status()).toBe(200);
    await ctx.close();
  }
});
