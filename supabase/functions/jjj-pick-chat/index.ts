// 揪居家 S82｜幫我挑「跟揪揪說」的後端（2026/12/15 使用者「照這樣改」；CLAUDE.md C13 例外：Demo 只送示範戶資料）
// - action "chat"：收一句話，交給 Gemini（金鑰只從 Supabase secrets 的 GEMINI_API_KEY 讀，模型名稱 GEMINI_MODEL 放設定），
//   Gemini 只能回 JSON：reply（揪揪的話）、highlights（使用者原句裡的重點字）、set（4 個欄位，值只能是 options 裡的字）、chips、card。
//   沒有金鑰、額度用完或逾時，就回前端算好的規則結果（rule）。兩種情況都把一問一答記進 jjj.ai_messages。
// - action "confirm"：使用者在摘要確認卡按「看建議」，每個欄位記一筆 jjj.ai_suggestions（對話填的＝採用；改用點選的＝修改）。
// - 防濫用：同一個對話每小時最多 60 句、一句最多 300 字；不收姓名電話地址以外的個資也不回存（R15）。
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767"];
const MAX_PER_HOUR = 60, MAX_LEN = 300;
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const strs = (a: unknown, n = 8) => Array.isArray(a) ? a.filter((x) => typeof x === "string").map((x) => (x as string).slice(0, 60)).slice(0, n) : [];
// 遮掉電話、Email、身分證字號，再存進資料庫或送給模型
const scrub = (t: string) => t.replace(/09\d{2}[- ]?\d{3}[- ]?\d{3}/g, "［電話］").replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "［Email］").replace(/[A-Z][12]\d{8}/g, "［身分證］");

type Known = { who: string[]; worry: string[]; room: string[]; mob: string[] };
type Opts = Known;
const FIELDS = ["who", "worry", "room", "mob"] as const;

const SYSTEM = (o: Opts) => `你是「揪揪」，全國電子揪居家的 AI 顧問，正在幫一位不同住的子女，聊聊長輩家需要先改善什麼。
規則：
1. 用台灣繁體中文、口語、一次只說 1～3 句，像朋友聊天，不要像問卷，不要出現「第幾題」或進度。
2. 你要了解 4 件事：家裡住著誰、最擔心什麼、想先改哪個空間、長輩走路要不要協助。不用照順序，挑最值得問的一件主動反問，並用半句話說為什麼要問。
3. 使用者反問時先回答；可以提出你的看法並問對方同不同意（例：扶手可能比止滑墊更該先做，你覺得呢？）。
4. 不做醫療判斷、不保證效果、不報不存在的價格；揪夜安組合包組合價 $3,399 起（夜燈組、夜燈＋防滑組、夜燈＋防滑＋扶手組）。電線、插座、瓦斯、打孔要說「請門市店員確認」。
5. set 的值只能從下列選項原文挑，沒把握就不要填：
   who：${o.who.join("、")}
   worry：${o.worry.join("、")}
   room：${o.room.join("、")}
   mob：${o.mob.join("、")}
6. highlights 只能是使用者這一句裡原封不動的短詞（2～10 字），挑能對應到上面 4 件事的重點，最多 4 個。
7. chips 是使用者下一句可能會點的回答，最多 3 個、每個 12 字內。card 在適合推薦方案時填 {"k":"night"|"food"|"tv"|"wash"}，否則 null。`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    reply: { type: "STRING" },
    highlights: { type: "ARRAY", items: { type: "STRING" } },
    set: { type: "OBJECT", properties: Object.fromEntries(FIELDS.map((f) => [f, { type: "ARRAY", items: { type: "STRING" } }])) },
    chips: { type: "ARRAY", items: { type: "STRING" } },
    card: { type: "OBJECT", nullable: true, properties: { k: { type: "STRING" } } },
  },
  required: ["reply", "highlights", "set", "chips"],
};

// 模型：GEMINI_MODEL（預設 gemini-3.1-flash-lite）與 gemini-flash-lite-latest 同時送，誰先回有效答案就用誰；
// 12/15 實測 Flash 系列常 503 滿載、Lite 約 2～8 秒，兩個並行比較穩。總時間 8 秒內（前端 9 秒逾時），都失敗就回規則。
const RACE: [string, Record<string, unknown>][] = [["gemini-flash-lite-latest", { thinkingConfig: { thinkingLevel: "minimal" } }]];
async function gemini(text: string, known: Known, opts: Opts, history: { role: string; t: string }[]) {
  const key = Deno.env.get("GEMINI_API_KEY"); if (!key) return null;
  const list: [string, Record<string, unknown>][] = [[Deno.env.get("GEMINI_MODEL") || "gemini-3.1-flash-lite", {}], ...RACE.filter(([m]) => m !== (Deno.env.get("GEMINI_MODEL") || "gemini-3.1-flash-lite"))];
  const contents = history.slice(-10).map((h) => ({ role: h.role === "user" ? "user" : "model", parts: [{ text: scrub(String(h.t || "")).slice(0, MAX_LEN) }] }));
  if (!contents.length || contents[contents.length - 1].role !== "user") contents.push({ role: "user", parts: [{ text }] });
  contents[contents.length - 1].parts[0].text = `目前已知：${JSON.stringify(known)}\n使用者這一句：${text}`;
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 8000); const errs: string[] = [];
  const one = async ([model, extra]: [string, Record<string, unknown>]) => {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM(opts) }] }, contents, generationConfig: { temperature: 0.4, maxOutputTokens: 600, responseMimeType: "application/json", responseSchema: SCHEMA, ...extra } }),
      });
      if (!r.ok) throw new Error(`${model} ${r.status} ${(await r.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 120)}`);
      const j = await r.json(), raw = j?.candidates?.[0]?.content?.parts?.[0]?.text;
      const o = JSON.parse(raw || "{}");
      if (typeof o.reply !== "string" || !o.reply.trim()) throw new Error(`${model} empty`);
      const set: Record<string, string[]> = {};
      for (const f of FIELDS) set[f] = strs(o.set?.[f]).filter((v) => (opts[f] as string[]).includes(v));
      const card = o.card && ["night", "food", "tv", "wash"].includes(o.card.k) ? { k: o.card.k } : null;
      return { reply: o.reply.slice(0, 400), highlights: strs(o.highlights, 4).filter((h) => h.length <= 12 && text.includes(h)), set, chips: strs(o.chips, 3).map((c) => c.slice(0, 12)), card, model };
    } catch (e) { const m = (e as Error).name === "AbortError" ? `${model} timeout` : String((e as Error).message || e); errs.push(m); throw e; }
  };
  try { const g = await Promise.any(list.map(one)); ctl.abort(); return g; }
  catch { return { error: errs.join("; ") || "timeout" }; } finally { clearTimeout(tm); }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { error: "POST only" });
  let b: Record<string, any> = {}; try { b = await req.json(); } catch { /* 空白 */ }
  const sid = String(b.sid || ""); if (!UUID.test(sid)) return json(req, 400, { error: "sid" });
  const db = admin(), demo = b.demo !== false;
  // 一次對話一列（沒有就建）
  await db.from("ai_sessions").upsert({ id: sid, channel: "app", feature: "pick", demo }, { onConflict: "id", ignoreDuplicates: true });
  if (Math.random() < 0.05) await db.rpc("purge_ai_messages"); // 對話保存 90 天（沒有排程器，偶爾順手清）

  if (b.action === "confirm") {
    const k = b.known || {}, src = b.src || {};
    const rows = FIELDS.flatMap((f) => strs(k[f]).length ? [{ session_id: sid, source: "pick_chat", field: f, value: strs(k[f]).join("、"), decision: src[f] === "tap" ? "modify" : "adopt", final_value: strs(k[f]).join("、"), demo }] : []);
    let saved = 0;
    if (rows.length) { const { error } = await db.from("ai_suggestions").insert(rows); if (!error) saved = rows.length; }
    await db.from("ai_sessions").update({ confirmed_at: new Date().toISOString() }).eq("id", sid);
    return json(req, 200, { ok: true, saved });
  }

  const text = scrub(String(b.text || "")).trim().slice(0, MAX_LEN); if (!text) return json(req, 400, { error: "text" });
  const since = new Date(Date.now() - 3600e3).toISOString();
  const { count } = await db.from("ai_messages").select("id", { count: "exact", head: true }).eq("session_id", sid).eq("role", "user").gte("created_at", since);
  if ((count || 0) >= MAX_PER_HOUR) return json(req, 429, { error: "這個對話這小時聊太多了，請稍後再試" });

  const known: Known = { who: strs(b.known?.who), worry: strs(b.known?.worry), room: strs(b.known?.room), mob: strs(b.known?.mob) };
  const opts: Opts = { who: strs(b.options?.who, 10), worry: strs(b.options?.worry, 20), room: strs(b.options?.room, 10), mob: strs(b.options?.mob, 10) };
  const history = Array.isArray(b.history) ? b.history.slice(-10) : [];
  const kind = /[?？]|嗎|為什麼|怎麼|哪/.test(text) ? "ask" : "answer";
  await db.from("ai_messages").insert({ session_id: sid, role: "user", kind, text, demo });

  const g = await gemini(text, known, opts, history);
  const rule = b.rule && typeof b.rule.reply === "string" ? b.rule : null;
  const out = g && !("error" in g) ? { ...g, via: "gemini" } : rule ? { reply: String(rule.reply).slice(0, 400), highlights: strs(rule.highlights, 4), set: rule.set || {}, chips: strs(rule.chips, 4), card: null, via: "rule", why: g && "error" in g ? g.error : "no_key" } : null;
  if (!out) return json(req, 503, { error: "沒有可用的回答" });
  const bkind = out.card ? "card" : /[?？]/.test(out.reply) ? "followup" : "answer";
  await db.from("ai_messages").insert({ session_id: sid, role: "jiujiu", kind: bkind, text: out.reply, highlights: out.highlights, fields: out.set, via: out.via, demo });
  return json(req, 200, out);
});
