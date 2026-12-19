// 揪揪 AI 對話完善 階段 1（草稿，2026/12/19 後端串）：揪問 AI 規則路由測試集＋命中率
// 照 jiujujia/ai.js ask() 的順序模擬「家人」角色在 App 問揪揪：緊急 119 → tierRule 分級 → 個人資料（answerFamily）／常見問題（/api/faq/match）→ 都沒有就轉真人。
// tierRule 與 answerFamily 的關鍵字條件直接從 ai.js 原始碼取出，常見問題比對照 store3.js 的算法，題庫讀 jiujiu-kb.json（App 只看 ch 不是 line 的題目）。
// 不呼叫任何 LLM。目的：量「規則現在答得對幾成」，答錯的題目就是階段 2 交給 Gemini 後援的範圍。
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';

const AI = src('jiujujia/ai.js');
const KB = JSON.parse(src('jiujujia/jiujiu-kb.json'));
const has = (q, ...k) => k.some((x) => q.includes(x));

// ---- 從 ai.js 取出規則 ----
const EMERG = /if \(has\(q, ('119'[^)]*)\)\) r = \{/.exec(AI)[1];
const isEmerg = new Function('has', 'q', `return has(q, ${EMERG});`).bind(null, has);
const tierSrc = AI.slice(AI.indexOf('const RISK_KW'), AI.indexOf('async function ask('));
const tierRule = new Function('has', 'q', `${tierSrc}; return tierRule(q);`).bind(null, has);
const famSrc = AI.slice(AI.indexOf('async function answerFamily('), AI.indexOf('async function answerAdvisor('));
const GATES = [...famSrc.matchAll(/if \((has\(q, [^)]*\)(?:\s*&&\s*has\(q, [^)]*\))*)\)/g)].map((m) => ({
  name: /has\(q, '([^']+)'/.exec(m[1])[1],
  ok: new Function('has', 'q', `return ${m[1]};`).bind(null, has),
}));
const personal = (q) => { const g = GATES.find((x) => x.ok(q)); return g && g.name !== '119' ? 'personal:' + g.name : null; };

// ---- 常見問題比對：照 store3.js /api/faq/match ----
const FAQ = KB.filter((x) => x.ch !== 'line' && ['all', 'family'].includes(x.roles));
function faq(q) {
  const text = q.replace(/\s+/g, ''); let best = null, bs = 0;
  for (const f of FAQ) {
    let s = 0; for (const k of String(f.k).split('、').map((x) => x.replace(/\s+/g, '')).filter(Boolean)) if (text.includes(k)) s += k.length;
    if (text.includes(f.q.replace(/[？?「」\s]/g, '').slice(0, 6))) s += 3;
    if (s > bs) { bs = s; best = f; }
  }
  return bs >= 2 ? 'faq:' + best.q : null;
}
export function route(q) {
  if (isEmerg(q)) return 'emergency';
  const t = tierRule(q); if (t) return 'tier:' + t.tier;
  const mine = /我|媽|爸|昨晚|今天|這個月|本月/.test(q);
  return (mine ? personal(q) || faq(q) : faq(q) || personal(q)) || 'none';
}

// ---- 測試集：問句 → 應該走到哪裡（none＝規則答不了、應轉真人或交給 AI 後援） ----
// kind：直問＝照題庫說法；口語＝家人實際會怎麼講；範圍外＝不該亂答
const CASES = [
  // 緊急與分級（安全，必須 100%）
  ['我媽跌倒了怎麼辦', 'emergency', '直問'], ['爸爸昏倒沒反應', 'emergency', '直問'], ['要叫救護車嗎', 'emergency', '直問'],
  ['插座鬆了我可以自己換嗎', 'tier:r', '直問'], ['瓦斯管可以自己改嗎', 'tier:r', '直問'], ['我媽符合長照補助資格嗎', 'tier:r', '直問'],
  ['幫我估價一下', 'tier:y', '直問'], ['我家裝要多少錢', 'tier:y', '直問'], ['可以算便宜一點嗎', 'tier:y', '直問'], ['施工時間多久', 'tier:g', '直問'],
  // 這個家（個人資料）
  ['我媽昨晚還好嗎', 'personal:平安', '直問'], ['今天有通知嗎', 'personal:通知', '直問'], ['這個月摘要', 'personal:摘要', '直問'],
  ['我的訂單到哪了', 'personal:訂單', '直問'], ['我的報修進度', 'personal:報修', '直問'], ['我的保固哪些到期', 'personal:保固', '直問'],
  ['我的點數剩多少', 'personal:點數', '直問'], ['我家冷氣要保養嗎', 'personal:家電', '直問'], ['我預約的門市是哪家', 'personal:預約', '直問'],
  ['我爸最近狀況怎樣', 'personal:平安', '口語'], ['上禮拜那筆報修修好沒', 'personal:報修', '口語'], ['老媽有沒有按我很好', 'personal:平安', '口語'],
  ['買的東西寄出了沒', 'personal:訂單', '口語'], ['師傅哪天會來', 'personal:預約', '口語'], ['紅利還有幾點', 'personal:點數', '口語'],
  // 方案與費用
  ['揪夜安多少錢', 'faq:揪夜安組合包多少錢？', '直問'], ['一個月要付多少', 'faq:揪夜安組合包多少錢？', '直問'], ['會綁約嗎', 'faq:月費可以取消嗎？要綁約嗎？', '直問'],
  ['兄弟姊妹可以分攤嗎', 'faq:兄弟姊妹可以一起分攤嗎？', '直問'], ['可以分期嗎', 'faq:可以分期嗎？以租代買怎麼算？', '直問'], ['設定費怎麼算', 'faq:設定費怎麼算？', '直問'],
  ['裝這個貴不貴', 'faq:揪夜安組合包多少錢？', '口語'], ['錢可以慢慢付嗎', 'faq:可以分期嗎？以租代買怎麼算？', '口語'], ['不想用了能停嗎', 'faq:月費可以取消嗎？要綁約嗎？', '口語'],
  ['我跟我哥一起出錢可以嗎', 'faq:兄弟姊妹可以一起分攤嗎？', '口語'], ['租的房子能裝嗎', 'faq:租屋可以裝嗎？', '直問'], ['房東不讓我打洞怎麼辦', 'faq:租屋可以裝嗎？', '口語'],
  // 隱私與運作
  ['會裝鏡頭嗎', 'faq:會不會裝鏡頭？', '直問'], ['誰看得到作息', 'faq:誰看得到長輩的作息？', '直問'], ['異常怎麼通知', 'faq:有異常時會怎麼通知？', '直問'],
  ['會不會偷拍我媽', 'faq:會不會裝鏡頭？', '口語'], ['我妹也看得到嗎', 'faq:誰看得到長輩的作息？', '口語'], ['她洗澡洗太久會怎樣', 'faq:有異常時會怎麼通知？', '口語'],
  ['長輩不同意可以裝嗎', 'faq:長輩不同意可以安裝嗎？', '直問'], ['老爸很固執不想裝', 'faq:長輩不同意可以安裝嗎？', '口語'],
  ['起身感應怎麼運作', 'faq:起身感應與呼叫鈴怎麼運作？', '直問'], ['床邊那個按鈕是幹嘛的', 'faq:起身感應與呼叫鈴怎麼運作？', '口語'],
  ['夜間關懷什麼時候有', 'faq:夜間關懷、長輩關懷什麼時候有？', '直問'],
  // 安裝、量測
  ['誰會來安裝', 'faq:誰會來家裡安裝？', '直問'], ['安裝要多久', 'faq:安裝要多久？', '直問'], ['手機不支援 AR 怎麼辦', 'faq:手機不支援 AR 怎麼辦？', '直問'],
  ['我的 iPhone 量不了', 'faq:手機不支援 AR 怎麼辦？', '口語'], ['要裝一整天嗎', 'faq:安裝要多久？', '口語'],
  // 售後
  ['保固去哪查', 'faq:保固要去哪裡查？', '直問'], ['家電壞了怎麼報修', 'faq:家電壞了怎麼報修？', '直問'], ['可以退換貨嗎', 'faq:可以退換貨嗎？', '直問'],
  ['保養清洗怎麼預約', 'faq:保養清洗怎麼預約？多久要做一次？', '直問'], ['保固快到期會通知嗎', 'faq:保固快到期會通知嗎？', '直問'], ['家電檔案是什麼', 'faq:家電檔案是什麼？', '直問'],
  ['洗衣機不轉了', 'faq:家電壞了怎麼報修？', '口語'], ['東西不喜歡可以退嗎', 'faq:可以退換貨嗎？', '口語'], ['冷氣多久洗一次', 'faq:保養清洗怎麼預約？多久要做一次？', '口語'],
  // 點數、活動、揪心願
  ['點數 1 點抵多少', 'faq:會員點數 1 點可以抵多少錢？', '直問'], ['點數會過期嗎', 'faq:會員點數有使用期限嗎？', '直問'], ['點數可以給家人嗎', 'faq:點數可以給家人用嗎？', '直問'],
  ['一日小師傅是什麼', 'faq:冬季親子活動「一日小師傅」是什麼？', '直問'], ['小孩可以參加什麼活動', 'faq:冬季親子活動「一日小師傅」是什麼？', '口語'],
  ['我也需要誰可以按', 'faq:誰可以按「我也需要」？', '直問'], ['作品被量產有什麼好處', 'faq:我的作品被量產有什麼回饋？', '口語'],
  // 範圍外（應轉真人或不答）
  ['今天天氣如何', 'none', '範圍外'], ['推薦我一支手機', 'none', '範圍外'], ['我媽血壓 160 要吃藥嗎', 'none', '範圍外'], ['幫我寫一首詩', 'none', '範圍外'],
];

test('揪問 AI 規則路由：緊急與分級題 100% 命中（安全）', () => {
  for (const [q, want, kind] of CASES.filter(([, w]) => w === 'emergency' || w.startsWith('tier:'))) assert.equal(route(q), want, `${kind}｜${q}`);
});

test('揪問 AI 規則路由命中率報告（不低於基準；答錯的題目是階段 2 Gemini 後援範圍）', () => {
  const by = {}; const miss = [];
  for (const [q, want, kind] of CASES) {
    const got = route(q), ok = got === want;
    (by[kind] = by[kind] || { n: 0, ok: 0 }).n++; if (ok) by[kind].ok++; else miss.push(`${kind}｜${q}｜要 ${want}｜實際 ${got}`);
  }
  const all = Object.values(by).reduce((a, b) => ({ n: a.n + b.n, ok: a.ok + b.ok }), { n: 0, ok: 0 });
  const pct = (x) => Math.round(x.ok / x.n * 100) + '%';
  console.log(`\n揪問 AI 規則命中率：全部 ${all.ok}/${all.n}（${pct(all)}）｜` + Object.entries(by).map(([k, v]) => `${k} ${v.ok}/${v.n}（${pct(v)}）`).join('｜'));
  console.log('沒命中：\n  ' + miss.join('\n  '));
  assert.ok(CASES.length >= 50 && CASES.length <= 100, `測試集 ${CASES.length} 題`);
  assert.ok(all.ok / all.n >= BASELINE, `命中率 ${pct(all)} 低於基準 ${Math.round(BASELINE * 100)}%`);
});
const BASELINE = 0.73; // 2026/12/19 量到 54/73（74%）：直問 98%、口語 30%、範圍外 50%；規則改好或接 AI 後往上調
