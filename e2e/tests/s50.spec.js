// S50 新莊店訪談回饋（12/11）：第一批（預覽標籤、長輩同意、方案明細、手機核准、施工條件、代客建檔）與第二批（揪問分級、提醒、追蹤上限、必修、任務核銷、校園大使測驗、1966 準備卡、社群）
const { test } = require('playwright/test');
const { fresh, expect, tapDemo, seedDiff } = require('./helpers');

async function login(page, email) {
  const errs = await fresh(page);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, `[data-demo="${email}"]`);
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me);
  await page.waitForTimeout(800);
  return errs;
}
const go = (page, v) => page.evaluate(x => window.JJJ.go(x), v).then(() => page.waitForTimeout(400));

test('S50 家人：預覽標籤、外部關懷服務、方案明細、別處買的家電、提醒頻率、過保修理', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'opt');
  await expect(page.locator('#view .s54cap')).toContainText('以師傅到府覆核為準');
  await expect(page.locator('#view [data-s50pv]')).toContainText('位置與效果是示意');
  await page.click('[data-s50="exp|清洗"]');
  await expect(page.locator('#view [data-s50pv]')).toContainText('清洗前後實拍');
  await page.evaluate(() => window.JJJPHASE_SET(1)); // S70：長輩關懷是擴展期功能
  await go(page, 'ch');
  await page.click('[data-s50^="pick|guard|有保全"]');
  await expect(page.locator('[data-s50^="pick|guard|有保全"]')).toHaveAttribute('aria-pressed', 'true');
  await go(page, 'x35d');
  // S54 正式版型：規格表＋四個直式展開區塊（不包含與加價、延保都在展開區塊裡）
  await expect(page.locator('#view [data-s54spec]')).toContainText('預計施工時間');
  await expect(page.locator('#view [data-s54acc]')).toContainText('不包含與加價條件');
  await expect(page.locator('#view [data-s59svc]')).toContainText('冷氣已含 8 年');
  await expect(page.locator('#view [data-s54acc] summary b')).toHaveText(['加購（不算在組合包）', '陸續開放（4）', '不包含與加價條件', '服務流程', '常見問題']);
  await go(page, 'hf'); await page.click('#view [data-go="xreg"]');
  await page.click('[data-s50="pick|xrKind|冷氣|0"]'); await page.fill('#xrModel', '日立 RAS-36NJP'); await page.click('[data-s50="xrgo"]');
  await expect(page.locator('#view')).toContainText('門市店員確認後會出現在家電檔案');
  await go(page, 'nset'); await expect(page.locator('#view [data-n95="care"]')).toContainText('保固到期前 30、7 天'); // S95：提醒頻率收進「保固與保養提醒」
  await page.click('[data-n95cf="q"]'); await expect(page.locator('[data-n95cf="q"]')).toHaveAttribute('aria-pressed', 'true');
  await go(page, 'wty'); await expect(page.locator('#view [data-s50care]')).toContainText('修理會員');
  expect(errs).toEqual([]);
});

test('S50 家人：1966 申請準備卡要長輩同意才能產生摘要；不放身分證', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'm1');
  // C1：會員中心拿掉四宮格，1966 申請準備卡改從「保固補貼紀錄」進
  await page.click('#view .row[data-go="wsub"]'); await page.click('#view [data-go="ltc"]'); await page.waitForTimeout(300);
  await expect(page.locator('#view')).toContainText('不代辦、不保證核准');
  await expect(page.locator('[data-s50="ltcout"]')).toBeDisabled();
  await page.click('[data-s50="ltcok"]');
  await page.click('[data-s50="pick|mob|要用拐杖|0"]');
  await page.click('[data-s50="ltcout"]');
  await expect(page.locator('#view .s50pre')).toContainText('行動狀況：要用拐杖');
  await expect(page.locator('#view .s50pre')).not.toContainText('身分證');
  await page.click('[data-s50="pick|ltcSt|已核定|0"]');
  await expect(page.locator('#view')).toContainText('已通知王小明');
  expect(errs).toEqual([]);
});

test('S50 家人：社群三個看板、守則、電線改裝發文會摺疊並轉官方、緊急字眼提示 119', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'cm');
  await expect(page.locator('#view [data-s54b^="csub|"]')).toHaveText(['推薦', '追蹤', '看板']);
  await page.click('[data-s54b="csub|boards"]'); await page.click('[data-s54b="board|night"]');
  await expect(page.locator('#view .s50fold').first()).toContainText('已收合');
  await page.click('[data-s54b="rules"]'); await expect(page.locator('#view')).toContainText('板規：不要教別人自己改電線');
  await page.click('[data-a="back"]');
  await page.click('[data-s54b="board|ac"]');
  await expect(page.locator('#view')).toContainText('合作');
  await expect(page.locator('#view')).not.toContainText('未認證');
  await page.click('[data-a="back"]'); await page.click('[data-s54b="board|night"]');
  await page.click('#view [data-s54b="post|p7"]');
  await expect(page.locator('#view')).toContainText('直接回答');
  await expect(page.locator('#view [data-go="b4"]')).toContainText('我也要預約');
  await go(page, 'cmw');
  await page.fill('#cmT', '家裡有人跌倒'); await page.fill('#cmB', '怎麼辦'); await page.click('[data-s50="wsend"]');
  await expect(page.locator('#view')).toContainText('請立刻撥 119');
  await page.fill('#cmT', '插座想自己換'); await page.fill('#cmB', '想改 220 自己拆'); await page.click('[data-s50="wsend"]');
  await page.waitForTimeout(300);
  await expect(page.locator('#view .top h1')).toHaveText('揪居家社群');
  await expect(page.locator('#view .s50fold').first()).toBeVisible();
  expect(errs).toEqual([]);
});

test('S50 揪問：回答分級（直接回答／需店員確認／請找真人）與兩個快捷問題', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await page.evaluate(() => { const A = window.JJJAPP; A.S.stack = ['home', 'm2']; A.render(); });
  await page.click('[data-aigo]');
  await page.fill('#aiQ', '預估施工時間'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('.aim').last()).toContainText('約 2 小時');
  await expect(page.locator('.aim').last().locator('.aitr')).toHaveText('直接回答');
  // #228：泡泡名字「揪揪｜AI 顧問」只出現一次
  await expect(page.locator('.aim').last().locator('.ain')).toContainText('揪揪｜AI 顧問');
  expect(((await page.locator('.aim').last().locator('.ain').innerText()).match(/AI 顧問/g) || []).length).toBe(1);
  await page.fill('#aiQ', '插座可以自己換成 220 嗎'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('.aim').last().locator('.aitr')).toHaveText('請找真人');
  await expect(page.locator('.aim').last()).toContainText('合格人員');
  await page.fill('#aiQ', '我家報價可以算便宜嗎'); await page.press('#aiQ', 'Enter');
  await expect(page.locator('.aim').last().locator('.aitr')).toHaveText('需店員確認');
  expect(errs).toEqual([]);
});

test('S50 門市手機：年齡只顯示區間、現場差異手機核准、代客建檔、任務核銷、追蹤上限、必修', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page); await seedDiff(page);
  await page.goto('/jiujujia/app.html'); await tapDemo(page, '[data-demo="advisor@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me); await page.waitForTimeout(800);
  await go(page, 'a1');
  await expect(page.locator('#view')).not.toContainText('74 歲');
  await expect(page.locator('#view')).toContainText('70 多歲');
  await expect(page.locator('#view [data-s50diff]')).toContainText('感應器改用夾式固定'); // S93：讀資料庫裡師傅真的回報的差異
  await expect(page.locator('#view [data-s93k="待核准"]')).toHaveText('1'); // 首頁數字與差異卡同一份
  await page.locator('#view [data-s50diff] [data-s50$="|ok"]').first().click();
  await expect(page.locator('#view [data-s50diff]')).toContainText('已核准');
  await page.click('#view [data-go="acr"]');
  await page.click('[data-s50="acrgo"]'); await expect(page.locator('#view')).not.toContainText('LINE 邀請已產生');
  await page.fill('#acrPhone', '0912000001'); await page.fill('#acrName', '林媽媽'); await page.click('[data-s50="acrgo"]');
  await expect(page.locator('#view')).toContainText('LINE 邀請已產生');
  await go(page, 'astamp');
  await expect(page.locator('#view')).toContainText('單純到店或報名活動不核銷');
  await page.click('[data-s50="stamp|評估"]'); await expect(page.locator('[data-s50="stamp|評估"]')).toContainText('已核銷');
  await go(page, 'acases'); await expect(page.locator('#view [data-s50cap]')).toContainText('上限 40 戶');
  await go(page, 'acard'); await expect(page.locator('#view [data-s50crs]')).toContainText('（AR）'); await expect(page.locator('#view [data-s50crs]')).toContainText('五門課');
  expect(errs).toEqual([]);
});

test('S50 師傅與校園大使：完工三樣回傳、重工紀錄、隱私測驗通過才放行', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  let errs = await login(page, 'tech@example.com');
  await go(page, 't3');
  for (let i = 0; i < 5; i++) await page.click('[data-s132="done"]'); // S132：第 6 步才填序號
  await page.click('[data-s50="t3|sn"]');
  await expect(page.locator('#view [data-s50t3]')).toContainText('已傳 1／3');
  await go(page, 'tcost'); await expect(page.locator('#view [data-s50rw]')).toContainText('本季第二次到府');
  expect(errs).toEqual([]);
  errs = await login(page, 'amb@example.com');
  await go(page, 'u0'); await expect(page.locator('#view [data-s50pq]')).toBeVisible();
  await page.click('#view [data-s50pq] [data-go="apq"]');
  for (let i = 0; i < 3; i++) await page.click(`[data-s50="pq|${i}|0"]`);
  await expect(page.locator('#view')).toContainText('測驗通過');
  await go(page, 'u0'); await expect(page.locator('#view [data-s50pq]')).toHaveCount(0);
  expect(errs).toEqual([]);
});

test('S50 電腦版：排程與派工要長輩同意才能派工；揪心願頁有社群審核佇列', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await fresh(page);
  await page.goto('/jiujujia/consultant.html'); await page.waitForTimeout(1500);
  await page.evaluate(() => fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: 'advisor@example.com', password: 'demo1234' }) }));
  await page.goto('/jiujujia/consultant.html?r=1'); await page.waitForTimeout(1500);
  await page.click('#nav [data-v="sched"]'); await page.waitForTimeout(500);
  const g = page.locator('[data-s50gate]');
  await expect(g).toContainText('林媽媽家');
  await expect(g.locator('button.pri').first()).toBeDisabled();
  await g.locator('[data-s50d="ask|黃先生家"]').click();
  await expect(page.locator('[data-s50gate]')).toContainText('長輩已確認');
  await page.click('#nav [data-v="wish"]'); await page.waitForTimeout(500);
  await expect(page.locator('[data-s50cm]')).toContainText('請找真人');
  // A10：標籤文字與三色、拿掉未認證、改「移到問答」
  await expect(page.locator('[data-s50cm]')).toContainText('直接回答、需店員確認、請找真人三級分流');
  await expect(page.locator('[data-s50cm]')).not.toContainText('AI 直接回答');
  await expect(page.locator('[data-s50cm]')).not.toContainText('未認證');
  await expect(page.locator('[data-s50cm] .tg-g')).toHaveText('直接回答');
  await expect(page.locator('[data-s50cm] .tg-r')).toHaveCount(1);
  await expect(page.locator('[data-s50cm] [data-s50d^="cm|"]', { hasText: '移到問答' })).toHaveCount(1);
  await expect(page.locator('[data-s50cm]')).toContainText('揪揪已依原廠說明回答');
  await page.click('#nav [data-v="care"]'); await page.waitForTimeout(500);
  await expect(page.locator('#view')).not.toContainText('浴室停留較久');
  expect(errs).toEqual([]);
});

// S51 門市代填評估（12/11）：門市店員用門市手機／平板建檔＋代填 5 題 → 家人確認 → 存進長輩家；家人端看到同一份並可產生建議
test('S51 門市店員代填評估，家人端同步看到並產生建議', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  let errs = await login(page, 'advisor@example.com');
  await go(page, 'acr');
  await page.fill('#acrPhone', '0912345678'); await page.fill('#acrName', '林媽媽'); await page.click('[data-s50="acrgo"]');
  await page.click('[data-s50="acrstep|2"]');
  await expect(page.locator('[data-s50="acrstep|3"]')).toBeDisabled();
  for (const [k, o] of [['live', '剛開始一個人住'], ['night', '一晚兩次以上'], ['light', '偏暗'], ['phone', '只會接電話'], ['worry', '夜間跌倒沒人知道']]) await page.click(`[data-s50="acra|${k}|${o}"]`);
  await page.click('[data-s50="acrstep|3"]');
  await expect(page.locator('[data-s50="acrdone"]')).toBeDisabled();
  await page.click('[data-s50="acrfam|scan"]'); await page.click('[data-s50="acrelder|長輩在場，已口頭同意"]');
  await page.click('[data-s50="acrdone"]');
  await expect(page.locator('#view')).toContainText('只發給主要聯絡人');
  await expect(page.locator('#view')).toContainText('0912-xxx-678');
  expect(errs).toEqual([]);
  const saved = await page.evaluate(() => localStorage.getItem('jjj_s50'));
  errs = await fresh(page);
  await page.evaluate(s => localStorage.setItem('jjj_s50', s), saved);
  await page.goto('/jiujujia/app.html');
  await tapDemo(page, '[data-demo="chen@example.com"]');
  await page.waitForFunction(() => window.JJJ && window.JJJ.S && window.JJJ.S.me); await page.waitForTimeout(800);
  await go(page, 'b1');
  await expect(page.locator('#view [data-s50="proxy"]')).toHaveCount(0);
  await expect(page.locator('#view [data-s51note]')).toContainText('門市平板');
  await expect(page.locator('#view [data-s51sync]')).toContainText('王小明已幫您填好評估');
  await page.click('#view [data-go="acrv"]');
  await expect(page.locator('#view')).toContainText('一晚兩次以上');
  await page.click('[data-s50="acruse"]');
  await page.waitForFunction(() => window.JJJ.S.stack.slice(-1)[0] === 'b3');
  await expect(page.locator('#view [data-s51tag]')).toContainText('門市店員王小明代填');
  expect(errs).toEqual([]);
});

// S52 六項 UIUX（12/11）：會員中心常用四格、心願併入社群＋問門市、方案頁預覽縮小、師傅步驟圈圈數字、大使新手關卡
test('S52 會員中心常用格、心願看板、問門市、看大家怎麼說、方案頁預覽列', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  const errs = await login(page, 'chen@example.com');
  await go(page, 'm1');
  // C1（12/12）：四宮格與點數、折價券兩格已拿掉，改回清單列
  await expect(page.locator('#view [data-s52grid]')).toHaveCount(0);
  await expect(page.locator('#view')).toContainText('保固補貼&線上報修');
  await expect(page.locator('#view')).not.toContainText('會員折價券');
  await go(page, 'x35d');
  await expect(page.locator('#view [data-s54spec]')).toContainText('約半天');
  await expect(page.locator('#view [data-s54bar]')).toContainText('請店員報價'); // S93-12
  await expect(page.locator('#view [data-s50pv]')).toHaveCount(0); // 預覽列已拿掉
  await expect(page.locator('.aifab:visible')).toHaveCount(1); // 揪揪維持右下圓鈕
  // S93-9：「問門市」「看大家怎麼說」收成「大家怎麼說」討論區，切到「問門市」送出＝建立問門市單，門市回覆前顯示等待中
  await page.click('#view [role=tab][data-x35t="3"]'); // S105：討論區在「評價」子頁
  await page.click('#view [data-s93disc] [data-s93c="mode|store"]');
  await page.fill('#s93dIn', '老公寓可以裝嗎？'); await page.click('#view [data-s93c="send|yna"]');
  await expect(page.locator('#view')).toContainText('私訊只有你和門市看得到');
  await expect(page.locator('#view .s52m.u')).toContainText('老公寓可以裝嗎');
  await expect(page.locator('#view [data-s52wait]')).toContainText('店員回覆後');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('jjj_rb') || '{}').orders.filter(o => o.kind === 'ask' && o.prod === 'yna').length)).toBe(1);
  await go(page, 'x35d'); // B6：方案頁評價＝賣場評價；下方是「大家怎麼說」
  await expect(page.locator('#view [data-s54crev]')).toContainText('賣場評價（26）');
  await expect(page.locator('#view [data-s93disc]')).toContainText('大家怎麼說');
  await expect(page.locator('#view [data-s50="chatp|yna"]')).toHaveCount(0);
  await go(page, 'wall'); // B11：揪心願頁；拿掉四格看板分頁與「已併入」那行
  await expect(page.locator('#view .top h1')).toHaveText('揪心願');
  await expect(page.locator('#view [data-s52wtab]')).toHaveCount(0);
  await expect(page.locator('#view .s52fab')).toHaveCount(0);
  await expect(page.locator('.aifab:visible')).toHaveCount(1);
  await go(page, 'opt');
  await expect(page.locator('#view')).not.toContainText('→');
  expect(errs).toEqual([]);
});

test('S52 師傅步驟圈圈數字、三樣回傳放進步驟才可完工；大使新手關卡與本月目標', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  let errs = await login(page, 'tech@example.com');
  await go(page, 't3');
  await expect(page.locator('#view .s52steps [data-ts] .ck').first()).toHaveText('1');
  await expect(page.locator('#view [data-s52at]')).toHaveCount(3);
  await expect(page.locator('#view [data-a="tDone"]')).toBeDisabled();
  expect(errs).toEqual([]);
  errs = await login(page, 'amb@example.com');
  await go(page, 'u0');
  await expect(page.locator('#view [data-s52lv] .s52lvs > div')).toHaveCount(3);
  await expect(page.locator('#view [data-s52goal]')).toContainText('再 3 人成團');
  await expect(page.locator('#view [data-s52team]')).toContainText('不做個人排名');
  expect(errs).toEqual([]);
});
