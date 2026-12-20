// 揪居家｜分析工作區「留言輿情 › 問揪揪」（2026/12/20 使用者在決策卡選「送抽樣留言給 AI」；CLAUDE.md C13 例外，條文見同一個 PR）
// - 從 jjj.social_comments 抽樣最多 200 則頂層留言（按讚最多的一半＋最新的一半），依 acct、sentiment、topic、months 篩選。
// - 筆數、情緒比例、主題排行一律由規則算（stats）；Gemini 只寫說明（answer），並從抽樣裡挑代表留言的編號。
//   引用的留言內文由這支程式從抽樣取回，AI 不能自己編留言。
// - 送出前遮掉電話、Email、身分證；不送也不回留言者代碼、留言編號、帳號名。
// - AI 回答裡出現 stats 與抽樣原文以外的數字、用了「→」「＝」、沒有回應或沒有金鑰時，改回規則版（via:'rule'）。
// - 用量（模型、token、延遲、估算成本、是否退回規則版）記進 jjj.ai_messages（feature insight、channel admin）；
//   text 只存「留言問答」，不存問句與回答內容。
// - 金鑰只從 Supabase secrets 的 GEMINI_API_KEY 讀；防濫用：只收 POST、內容上限 4KB、同一個 IP 每小時 20 次。
import { json as j0, UUID, scrub, ipOf, limited } from "../_shared/util.ts";
import { callGemini, MODEL, estimateCost } from "../_shared/gemini.ts";
import { admin, ensureSession, logTurn } from "../_shared/log.ts";

const MAX_BYTES = 4096, PER_HOUR = 20, SAMPLE = 200, QUOTES = 3;
const SENTI = ["正面", "中立", "負面"];
const TOPICS = ["售後維修", "配送安裝", "門市服務", "價格優惠", "商品詢問", "商品評價", "其他"];
const json = (req: Request, status: number, body: unknown) => j0(req, status, body);
const str = (v: unknown, n: number) => typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) : "";

type Row = { body: string; sentiment: string | null; topic: string | null; likes: number; title: string };
type Stats = { n_sampled: number; by_sentiment: Record<string, number>; pct: Record<string, number>; by_topic: [string, number][] };

export function clean(b: any) {
  const acct = /^[a-z0-9_]{2,20}$/.test(String(b?.acct || "")) ? String(b.acct) : "elife";
  const months = [1, 3, 6, 12, 36, 60, 120].includes(Number(b?.months)) ? Number(b.months) : 12;
  return {
    acct, months,
    q: scrub(str(b?.q, 200)),
    sentiment: SENTI.includes(b?.sentiment) ? b.sentiment as string : null,
    topic: TOPICS.includes(b?.topic) ? b.topic as string : null,
  };
}
type Ask = ReturnType<typeof clean>;

// 抽樣：同樣條件下按讚最多 100 則＋最新 100 則，去重後最多 200 則；只取頂層留言
async function sample(db: any, a: Ask): Promise<Row[]> {
  const since = new Date(Date.now() - a.months * 30.4375 * 864e5).toISOString();
  const base = () => {
    let q = db.from("social_comments").select("comment_id,body,sentiment,topic,likes,social_posts!inner(account_key,title)")
      .eq("social_posts.account_key", a.acct).is("parent_id", null).gte("posted_at", since).not("body", "is", null);
    if (a.sentiment) q = q.eq("sentiment", a.sentiment);
    if (a.topic) q = q.eq("topic", a.topic);
    return q;
  };
  const [top, recent] = await Promise.all([
    base().order("likes", { ascending: false }).limit(SAMPLE / 2),
    base().order("posted_at", { ascending: false }).limit(SAMPLE / 2),
  ]);
  if (top.error) throw new Error(top.error.message);
  const seen = new Set<string>(), out: Row[] = [];
  for (const r of [...(top.data || []), ...(recent.data || [])]) {
    if (seen.has(r.comment_id)) continue; seen.add(r.comment_id);
    out.push({ body: scrub(String(r.body || "")).slice(0, 300), sentiment: r.sentiment, topic: r.topic, likes: r.likes || 0, title: String(r.social_posts?.title || "").slice(0, 80) });
  }
  return out.slice(0, SAMPLE);
}

export function statsOf(rows: Row[]): Stats {
  const by_sentiment: Record<string, number> = { 正面: 0, 中立: 0, 負面: 0 }, t: Record<string, number> = {};
  for (const r of rows) { if (r.sentiment && r.sentiment in by_sentiment) by_sentiment[r.sentiment]++; if (r.topic) t[r.topic] = (t[r.topic] || 0) + 1; }
  const n = rows.length, pct: Record<string, number> = {};
  for (const k of SENTI) pct[k] = n ? Math.round(by_sentiment[k] / n * 100) : 0;
  return { n_sampled: n, by_sentiment, pct, by_topic: Object.entries(t).sort((x, y) => y[1] - x[1]).slice(0, 5) };
}

const quote = (r: Row) => ({ text: r.body.slice(0, 120), sentiment: r.sentiment || "中立", video_title: r.title });

// 規則版：照 stats 說，引用按讚最多的 3 則
export function ruleAnswer(a: Ask, s: Stats, rows: Row[]) {
  if (!s.n_sampled) return { answer: `近 ${a.months} 個月沒有符合條件的留言。`, quotes: [] };
  const tp = s.by_topic.slice(0, 2).map(([k, n]) => `${k} ${n} 則`).join("、");
  const answer = `抽樣近 ${a.months} 個月 ${s.n_sampled} 則留言：正面 ${s.pct["正面"]}%、中立 ${s.pct["中立"]}%、負面 ${s.pct["負面"]}%。${tp ? `最常聊的是${tp}。` : ""}`;
  return { answer, quotes: [...rows].sort((x, y) => y.likes - x.likes).slice(0, QUOTES).map(quote) };
}

// 允許出現的數字：stats 的所有數字、月數、問句與抽樣原文裡本來就有的數字
export function allowed(a: Ask, s: Stats, rows: Row[]) {
  const set = new Set<string>([String(a.months), String(s.n_sampled), "1", "2", "3"]);
  for (const k of SENTI) { set.add(String(s.by_sentiment[k])); set.add(String(s.pct[k])); }
  for (const [, n] of s.by_topic) { set.add(String(n)); if (s.n_sampled) set.add(String(Math.round(n / s.n_sampled * 100))); }
  (a.q + " " + rows.map((r) => r.body + " " + r.title).join(" ")).match(/\d+(\.\d+)?/g)?.forEach((x) => set.add(x));
  return set;
}
export const badNumbers = (text: string, ok: Set<string>) => (text.replace(/[，,](?=\d{3})/g, "").match(/\d+(\.\d+)?/g) || []).filter((x) => !ok.has(x) && !ok.has(String(Number(x))));

const SYSTEM = `你是「揪揪」，全國電子揪居家企業後台的數據小幫手，對象是行銷與門市主管。你會拿到一份留言抽樣（已編號）與規則算好的統計。
規則：
1. 用台灣繁體中文，口語、短句，先講結論，2～4 句、150 字內；不要用箭頭符號（→、⇒），也不要用「＝」。
2. 數字只能用統計裡給的（筆數、百分比、主題則數），不可以自己算新數字或估計比例。
3. 只根據抽樣留言回答；抽樣看不出來的就直說「抽樣裡看不出來」，不要猜。
4. 不提到任何留言者，不寫帳號、電話、Email。
5. quote_ids 從抽樣編號挑 1～3 則最能代表你說法的留言。`;
const SCHEMA = { type: "OBJECT", properties: { answer: { type: "STRING" }, quote_ids: { type: "ARRAY", items: { type: "INTEGER" } } }, required: ["answer", "quote_ids"] };

async function ai(a: Ask, s: Stats, rows: Row[]) {
  const list = rows.map((r, i) => `${i}｜${r.sentiment || "中立"}｜${r.topic || "其他"}｜${r.body.replace(/\s+/g, " ").slice(0, 200)}`).join("\n");
  const g = await callGemini({
    model: MODEL(), system: SYSTEM, schema: SCHEMA, temperature: 0.3, maxTokens: 500, timeoutMs: 12000,
    contents: [{ role: "user", parts: [{ text: `問題：${a.q || "整體來說大家在留言裡說什麼？"}\n統計（規則算好，數字以這份為準）：${JSON.stringify({ 近幾個月: a.months, 抽樣則數: s.n_sampled, 情緒則數: s.by_sentiment, 情緒百分比: s.pct, 主題則數前五: s.by_topic })}\n抽樣留言（編號｜情緒｜主題｜內文）：\n${list}` }] }],
  });
  const m = { model: g.model, tokensIn: g.ok ? g.tokensIn : 0, tokensOut: g.ok ? g.tokensOut : 0, latencyMs: g.latencyMs };
  if (!g.ok) return { error: g.error, m };
  const o = g.data || {};
  const answer = str(o.answer, 400);
  if (!answer) return { error: "empty", m };
  if (/[→⇒＝]/.test(answer)) return { error: "arrow", m };
  const bad = badNumbers(answer, allowed(a, s, rows));
  if (bad.length) return { error: `numbers:${bad.slice(0, 5).join(",")}`, m };
  const ids = [...new Set((Array.isArray(o.quote_ids) ? o.quote_ids : []).filter((i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < rows.length))].slice(0, QUOTES) as number[];
  return { out: { answer, quotes: ids.map((i) => quote(rows[i])) }, m };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: j0(req, 200, {}).headers });
  if (req.method !== "POST") return json(req, 405, { error: "POST only" });
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json(req, 413, { error: "too_big" });
  if (limited("cm:" + ipOf(req), PER_HOUR)) return json(req, 429, { error: "這小時問太多次了，請稍後再試" });
  let b: any = {}; try { b = JSON.parse(raw); } catch { return json(req, 400, { error: "json" }); }
  const a = clean(b), db = admin();
  let rows: Row[];
  try { rows = await sample(db, a); } catch { return json(req, 500, { error: "讀取留言失敗" }); }
  const s = statsOf(rows), stats = { n_sampled: s.n_sampled, by_sentiment: s.by_sentiment };
  const rule = ruleAnswer(a, s, rows);
  if (!s.n_sampled) return json(req, 200, { ...rule, stats, via: "rule", why: "empty" });
  const g = await ai(a, s, rows);
  // 記用量（sid 由後台分頁產生；沒有就不記），不存問句與回答
  const sid = String(b?.sid || "");
  if (UUID.test(sid)) {
    const demo = b?.demo !== false, why = g.error || "";
    await ensureSession(db, sid, "insight", "admin", demo).catch(() => {});
    await logTurn(db, { session_id: sid, role: "jiujiu", kind: "answer", text: "留言問答", via: g.out ? "gemini" : "rule", demo, tier: 2, model: g.m.model,
      tokens_in: g.m.tokensIn, tokens_out: g.m.tokensOut, latency_ms: g.m.latencyMs, cost_est: estimateCost(g.m.model, g.m.tokensIn, g.m.tokensOut),
      route: why === "no_key" ? "none" : "ai", refused: /^(numbers|arrow)/.test(why) });
  }
  if (!g.out) return json(req, 200, { ...rule, stats, via: "rule", why: g.error });
  return json(req, 200, { answer: g.out.answer, quotes: g.out.quotes.length ? g.out.quotes : rule.quotes, stats, via: "ai", model: g.m.model });
});
