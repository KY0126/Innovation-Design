// 12/20 幫我挑、揪揪居家評估說說看改用共用 voice.js：語音輸入按鈕、自動唸設定跟揪問 AI 同一套
const { test } = require('playwright/test');
const { fresh, expect, tapDemo } = require('./helpers');
const MOBILE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

// 假的 SpeechRecognition：continuous 時分兩段送（第二段才是新的、第一段沒說完不算）
const STUB = () => {
  window.__rec = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak() {}, cancel() {}, getVoices: () => [{ lang: 'zh-TW', name: 'tw' }] } });
  window.SpeechRecognition = function () {
    const r = this; window.__rec.push(r);
    const R = (t, fin) => { const x = [{ transcript: t }]; x.isFinal = fin; return x; };
    r.start = () => setTimeout(() => {
      if (r.continuous) { r.onresult && r.onresult({ resultIndex: 0, results: [R('浴室門檻有點高', true), R('還沒說完', false)] }); }
      else r.onresult && r.onresult({ results: [[{ transcript: '走廊很暗' }]] });
    }, 50);
    r.stop = () => { r.onend && r.onend(); };
  };
  navigator.mediaDevices && (navigator.mediaDevices.getUserMedia = async () => ({ getTracks: () => [] }));
};

test('揪揪居家評估說說看：用共用語音按鈕，一直聽到再按一次，只接已確定的字', async ({ browser }) => {
  const ctx = await browser.newContext(MOBILE); const page = await ctx.newPage();
  const errs = await fresh(page);
  await page.addInitScript(STUB);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="chen@example.com"]'); await page.waitForTimeout(2500);
  await page.evaluate(() => JJJ.go('b1')); await page.waitForTimeout(400);
  await page.click('[data-a="loginChild"]'); await page.waitForTimeout(600);
  const mic = page.locator('#s70mic');
  await expect(mic).toHaveClass(/vx-mic/);
  await expect(mic).toHaveAttribute('aria-label', '用說的輸入');
  await page.fill('#s70txt', '媽媽一個人住');
  await mic.click();
  await expect(mic).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => window.__rec[0].continuous)).toBe(true);
  await expect(page.locator('#s70txt')).toHaveValue('媽媽一個人住，浴室門檻有點高');
  await mic.click();
  await expect(mic).toHaveAttribute('aria-pressed', 'false');
  // 麥克風在輸入框右下角（不蓋住輸入框外面）
  const tb = await page.locator('#s70txt').boundingBox(), mb = await mic.boundingBox();
  expect(mb.x + mb.width).toBeLessThanOrEqual(tb.x + tb.width + 1); expect(mb.y + mb.height).toBeLessThanOrEqual(tb.y + tb.height + 1);
  expect(errs).toEqual([]);
  await ctx.close();
});

test('幫我挑跟揪問 AI 共用同一份自動唸設定與同一種按鈕', async ({ page }) => {
  const errs = await fresh(page);
  await page.addInitScript(STUB);
  await page.route('**/functions/v1/jjj-pick-chat', r => r.fulfill({ status: 503, contentType: 'application/json', body: '{}' }));
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(600);
  await page.evaluate(() => { const J = window.JJJ; J.S.svq = { step: 0, who: [], worry: [], room: [], mob: [], manual: true }; J.tourGo([J.S.stack[0], 'svq']); });
  await page.click('.pkseg [data-pk="chat"]');
  await expect(page.locator('.vx-bar')).toContainText('用說的問，就用說的回');
  await expect(page.locator('#pkForm .vx-mic')).toHaveCount(1);
  await page.click('.vx-bar .vx-sw');
  await expect(page.locator('.vx-bar .vx-sw')).toHaveAttribute('aria-checked', 'false');
  expect(await page.evaluate(() => window.JJJVOICE.pref().on)).toBe(false);
  // 揪問 AI 的開關跟著關掉
  await page.evaluate(() => window.JJJ.go('ai')); await page.waitForTimeout(500);
  await expect(page.locator('.vx-bar .vx-sw')).toHaveAttribute('aria-checked', 'false');
  expect(errs).toEqual([]);
});
