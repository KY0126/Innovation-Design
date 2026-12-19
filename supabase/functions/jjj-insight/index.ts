// 揪居家 S115g｜分析工作區「揪揪洞察」的說明文字（2026/12/19 使用者「照這樣改」；CLAUDE.md C13 例外，修改稿見 PR）
// - 數字全由前端規則算好；這支只請 Gemini 把同一份數字說得更好懂、寫素材建議。
// - 只收彙總數字與公開影片標題、hashtag（全國電子官方 YouTube），不收留言、留言者、任何個資；也不寫資料庫。
// - Gemini 回的文字只要出現送來的資料裡沒有的數字，就丟掉，前端改顯示規則版（數字一定跟表格一致）。
// - 金鑰只從 Supabase secrets 的 GEMINI_API_KEY 讀；模型 GEMINI_MODEL（預設 gemini-3.1-flash-lite）。
// - 12/19 階段 2b：用量（模型、token、延遲、估算成本、是否退回規則版）記進 jjj.ai_messages（feature insight、channel admin），text 只存「洞察:kind」，不存數字與回答。
// - 防濫用：只收 POST、內容上限 8KB、同一個 IP 每小時 30 次；同一份數字 6 小時內直接回快取。
import { callGemini, MODEL, estimateCost } from "../_shared/gemini.ts";
import { admin, ensureSession, logTurn } from "../_shared/log.ts";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767"];
const MAX_BYTES = 8192, PER_HOUR = 30, CACHE_MS = 6 * 3600e3;
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

const hits = new Map<string, number[]>();
const cache = new Map<string, { at: number; out: unknown }>();
const limited = (ip: string) => {
  const now = Date.now(), L = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  L.push(now); hits.set(ip, L); return L.length > PER_HOUR;
};

// 只留需要的欄位，字串截短，避免把多餘的東西送出去
const str = (v: unknown, n = 60) => typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").slice(0, n) : "";
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? Math.round(v * 10) / 10 : 0;
type Grp = { n: number; s: number; a: number };
const grp = (g: any): Grp => ({ n: num(g?.n), s: num(g?.s), a: num(g?.a) });
function clean(b: any) {
  const f = b?.facts || {};
  return {
    kind: ["line", "why", "next"].includes(b?.kind) ? b.kind : "line",
    facts: {
      range: str(f.range, 40), ad: !!f.ad,
      cur: grp(f.cur), prv: grp(f.prv),
      cats: (Array.isArray(f.cats) ? f.cats : []).slice(0, 8).map((c: any) => ({ k: str(c?.k, 24), cur: grp(c?.cur), prv: grp(c?.prv), d: num(c?.d) })),
      top: (Array.isArray(f.top) ? f.top : []).slice(0, 3).map((t: any) => ({ title: str(t?.title, 80), views: num(t?.views), cat: str(t?.cat, 24) })),
      next: f.next ? { topic: str(f.next.topic, 24), tags: (Array.isArray(f.next.tags) ? f.next.tags : []).slice(0, 5).map((x: unknown) => str(x, 30)), dur: str(f.next.dur, 20), when: str(f.next.when, 40), qa: num(f.next.qa), na: num(f.next.na) } : null,
    },
    rule: str(b?.rule, 600), // 前端規則版的說法，給 Gemini 參考，也用來核對數字
  };
}

// 允許出現的數字：送來的原始值、萬為單位（1 位小數）、百分比、整數
function allowed(c: ReturnType<typeof clean>) {
  const set = new Set<string>();
  const add = (x: number) => {
    if (!x) return; const a = Math.abs(x);
    set.add(String(Math.round(a))); set.add(String(a));
    if (a >= 1e4) { set.add((a / 1e4).toFixed(1)); set.add(String(Math.round(a / 1e4))); set.add((Math.round(a / 1e3) / 10).toString()); }
  };
  const F = c.facts, gs = [F.cur, F.prv, ...F.cats.flatMap((k) => [k.cur, k.prv])];
  gs.forEach((g) => { add(g.n); add(g.s); add(g.a); });
  F.cats.forEach((k) => { add(k.d); if (k.prv.a) add(Math.round((k.cur.a - k.prv.a) / k.prv.a * 100)); if (k.prv.n) add(Math.round((k.cur.n - k.prv.n) / k.prv.n * 100)); });
  const p = (x: number, y: number) => y ? add(Math.round((x - y) / y * 100)) : 0;
  p(F.cur.s, F.prv.s); p(F.cur.a, F.prv.a); p(F.cur.n, F.prv.n);
  F.top.forEach((t) => add(t.views));
  if (F.next) { add(F.next.qa); add(F.next.na); }
  (c.rule + " " + JSON.stringify(F.top) + " " + JSON.stringify(F.next || {}) + " " + F.range).match(/\d+(\.\d+)?/g)?.forEach((x) => set.add(x));
  ["1", "2", "3", "5", "90", "100", "24"].forEach((x) => set.add(x)); // 前 3 支、近 90 天、破百萬、24 小時等固定說法
  return set;
}
const badNumbers = (text: string, ok: Set<string>) => (text.replace(/[，,](?=\d{3})/g, "").match(/\d+(\.\d+)?/g) || []).filter((x) => !ok.has(x) && !ok.has(String(Number(x))));

const SYSTEM = `你是「揪揪」，全國電子揪居家企業後台的數據小幫手，對象是行銷與門市主管。
規則：
1. 用台灣繁體中文，口語、短句，先講結論再講原因；不要用箭頭符號（→、⇒），也不要用「＝」。
2. 只能用使用者給的數字，不可以自己算出新數字、不可以四捨五入成別的數字、不可以猜原因以外的事實；觀看數用「萬」為單位（例 4.2 萬）時，照給的數字寫。
3. 商品種類、hashtag、影片標題照原文寫。
4. 不保證成效，用「可以試試」「值得多拍」這類說法。
5. 依 kind 回：
   line：summary 一段 2～3 句，說這期跟前期比的整體變化和亮點。
   why：summary 一段說為什麼變了；reasons 2～3 點，每點 30 字內，都要對應到某個商品種類或影片數的變化。
   next：summary 一句說為什麼建議這個主題；idea 填 topic、title（建議標題，20 字內，一定要填）、tags（從 next.tags 挑，一定要填）、shoot（拍法 30 字內）、when（照 next.when 寫成自然的話，例如「週三中午 12～15 點」）。不要把欄位名稱（qa、na、cur、prv 等）寫進回答。
6. 觀看數 1 萬以上一律用「萬」寫，例如 36.5 萬，不要寫 365333。`;
const SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" },
    reasons: { type: "ARRAY", items: { type: "STRING" } },
    idea: { type: "OBJECT", nullable: true, properties: { topic: { type: "STRING" }, title: { type: "STRING" }, tags: { type: "ARRAY", items: { type: "STRING" } }, shoot: { type: "STRING" }, when: { type: "STRING" } } },
  },
  required: ["summary"],
};

type Meter = { model: string; tokensIn: number; tokensOut: number; latencyMs: number };
async function gemini(c: ReturnType<typeof clean>): Promise<{ out?: any; error?: string; m: Meter }> {
  const g = await callGemini({
    model: MODEL(), system: SYSTEM, schema: SCHEMA, temperature: 0.3, maxTokens: 700, timeoutMs: 9000,
    contents: [{ role: "user", parts: [{ text: `kind：${c.kind}\n數字（已算好，cur 是近 90 天、prv 是前 90 天；n 支數、s 總觀看、a 每支平均、d 總觀看增減）：${JSON.stringify(c.facts)}\n規則版說法（數字以這份為準）：${c.rule}` }] }],
  });
  const m: Meter = { model: g.model, tokensIn: g.ok ? g.tokensIn : 0, tokensOut: g.ok ? g.tokensOut : 0, latencyMs: g.latencyMs };
  if (!g.ok) return { error: g.error, m };
  const o = g.data || {};
  if (typeof o.summary !== "string" || !o.summary.trim()) return { error: "empty", m };
  const out = {
    summary: o.summary.slice(0, 400),
    reasons: (Array.isArray(o.reasons) ? o.reasons : []).filter((x: unknown) => typeof x === "string").slice(0, 3).map((x: string) => x.slice(0, 60)),
    idea: c.kind === "next" && o.idea ? { topic: str(o.idea.topic, 24), title: str(o.idea.title, 40), tags: (Array.isArray(o.idea.tags) ? o.idea.tags : []).slice(0, 5).map((x: unknown) => str(x, 30)), shoot: str(o.idea.shoot, 60), when: str(o.idea.when, 40) } : null,
    model: g.model,
  };
  // idea 品質：標題空白、沒有 hashtag、或混進參數名（qa、na、cur、prv…）就整個不用，前端照規則版
  if (out.idea) { const t = JSON.stringify(out.idea); if (!out.idea.title.trim() || !out.idea.tags.length || !out.idea.when.trim() || /\b(qa|na|cur|prv|kind|facts|n|s|a|d)\s*[：:=]/i.test(t)) out.idea = null; }
  const bad = badNumbers(JSON.stringify([out.summary, out.reasons, out.idea]), allowed(c));
  if (bad.length) return { error: `numbers:${bad.slice(0, 5).join(",")}`, m };
  if (/[→⇒＝]/.test(JSON.stringify(out))) return { error: "arrow", m };
  return { out, m };
}

// 記用量：sid 由後台分頁產生（沒有就不記）；紀錄失敗不影響回答
async function meter(b: any, kind: string, m: Meter, via: "gemini" | "rule", why: string, cached = false) {
  const sid = String(b?.sid || ""); if (!UUID.test(sid)) return;
  try {
    const db = admin(), demo = b?.demo !== false;
    await ensureSession(db, sid, "insight", "admin", demo);
    await logTurn(db, { session_id: sid, role: "jiujiu", kind: "answer", text: `洞察:${kind}`, via, demo, tier: 2, model: m.model,
      tokens_in: m.tokensIn, tokens_out: m.tokensOut, latency_ms: m.latencyMs, cost_est: estimateCost(m.model, m.tokensIn, m.tokensOut),
      route: via === "gemini" ? "ai" : "rule", refused: /^(numbers|arrow)/.test(why) });
  } catch { /* 不影響回答 */ }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { error: "POST only" });
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return json(req, 413, { error: "too_big" });
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  if (limited(ip)) return json(req, 429, { error: "rate" });
  let b: any = {}; try { b = JSON.parse(raw); } catch { return json(req, 400, { error: "json" }); }
  const c = clean(b);
  if (!c.facts.cur.n || !c.facts.prv.n) return json(req, 400, { error: "facts" });
  const k = c.kind + JSON.stringify(c.facts);
  const t0 = Date.now(), hit = cache.get(k);
  if (hit && Date.now() - hit.at < CACHE_MS) { await meter(b, c.kind, { model: (hit.out as any).model, tokensIn: 0, tokensOut: 0, latencyMs: Date.now() - t0 }, "gemini", "cache"); return json(req, 200, { ...(hit.out as object), via: "gemini", cached: true }); }
  const g = await gemini(c);
  await meter(b, c.kind, g.m, g.out ? "gemini" : "rule", g.error || "");
  if (!g.out) return json(req, 200, { via: "rule", why: g.error }); // 前端照規則版顯示
  cache.set(k, { at: Date.now(), out: g.out }); if (cache.size > 200) cache.delete(cache.keys().next().value!);
  return json(req, 200, { ...g.out, via: "gemini" });
});
