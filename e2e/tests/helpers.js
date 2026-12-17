const { expect } = require('playwright/test');
// 每個測試前：清空示範資料、關閉自動導覽，收集頁面錯誤與對話框
async function fresh(page, guideOff = true) {
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await page.goto('/index.html');
  await page.evaluate(off => { localStorage.clear(); if (off) localStorage.setItem('jjj_g_off', '1'); }, guideOff);
  return errs;
}
// 示範帳號收在「展示用」抽屜裡（S11）：測試直接觸發按鈕，不必先展開
async function tapDemo(page, sel) {
  await page.locator(sel).first().waitFor({ state: 'attached' });
  await page.$eval(sel, (e) => e.click());
}
// 全國修繕工坊接入後：師傅要先雷達打卡、輸入長輩打卡碼才看得到施工步驟（示範用帶入號碼）
// 師傅 App 定稿（12/04）：到府服務四步與覆核由 tech3.spec.js 測；其他測試直接標成已到府、已覆核，進原型的施工圖與步驟
async function clockIn(page) {
  await page.evaluate(() => { const T = window.JJJT3, S = window.JJJAPP.S; if (!T || !S.order) return; T.put({ go: Date.now(), arrived: Date.now(), in: Date.now(), k4: Date.now(), rv: Date.now() }); S.t3real = true; window.JJJ.render(); });
  await page.waitForTimeout(300);
}
// S93：門市手機「現場差異」改讀資料庫：先用師傅帳號真的回報一筆（同一個瀏覽器資料庫），再換店員看
async function seedDiff(page, text = '浴室門是推拉門，感應器改用夾式固定') {
  await page.goto('/jiujujia/app.html');
  await page.evaluate(async t => {
    const H = { 'Content-Type': 'application/json', 'X-JJJ': '1' };
    await fetch('/api/auth/logout', { method: 'POST', headers: H });
    await fetch('/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ email: 'tech@example.com', password: 'demo1234' }) });
    const o = await (await fetch('/api/tech/orders', { headers: H })).json();
    const id = (o.orders || []).find(x => x.status !== '已完成').id;
    const r = await fetch(`/api/tech/orders/${id}/diffs`, { method: 'POST', headers: H, body: JSON.stringify({ pkg: 'A', level: '暫停', text: t, photo: false }) });
    if (!r.ok) throw new Error('回報差異失敗 ' + r.status + ' ' + await r.text());
    await fetch('/api/auth/logout', { method: 'POST', headers: H });
  }, text);
}
module.exports = { fresh, expect, tapDemo, clockIn, seedDiff };
