// 揪居家 S85｜揪揪建議卡（App 與企業管理端）的採用紀錄（2026/12/16 使用者對示意 S85 回「照這樣改」）
// - POST {action:"decide"}：每次有人在建議卡按「採用／修改／不用」，記一筆 jjj.ai_suggestions（demo=true，只收示範資料，不收姓名電話地址）。
// - GET ?action=last&code=6碼：S87 App 讀回 LINE 上的決定。
// - GET ?action=stats：總部「揪揪 AI 採用紀錄」看板讀各來源的採用、修改、不用筆數。
// - jjj.ai_suggestions 由 S80（後台）建立；表還沒建時回 {ok:false, reason:"no_table"}，前端繼續用本機紀錄。
// - 防濫用：來源只收 s85_* 白名單、內容最多 2 KB；verify_jwt 關（Demo 沒登入），CORS 只開 GitHub Pages 與本機。
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767", "http://localhost:8768"];
// 12/21：補 s85_ask（揪問 AI 建議卡），之前不在清單裡，家人按採用一直被拒（400）
const SOURCES = ["s85_ask", "s85_maint", "s85_brief", "s85_quote", "s85_route", "s85_depart", "s85_photo", "s85_dispatch"];
const ROLES = ["family", "advisor", "tech", "hq"];
const DECISIONS = ["adopt", "modify", "reject"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
const str = (v: unknown, n = 60) => typeof v === "string" ? v.slice(0, n) : null;
const strs = (a: unknown, n = 6) => Array.isArray(a) ? a.filter((x) => typeof x === "string").map((x) => (x as string).slice(0, 60)).slice(0, n) : [];
const noTable = (e: { code?: string; message?: string } | null) => !!e && (e.code === "42P01" || /does not exist|schema cache/i.test(e.message || ""));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  const db = admin();
  const url = new URL(req.url);
  if (req.method === "GET" && url.searchParams.get("action") === "stats") {
    const { data, error } = await db.from("ai_suggestions").select("source, decision").eq("demo", true).in("source", SOURCES).limit(5000);
    if (error) return json(req, 200, { ok: false, reason: noTable(error) ? "no_table" : "error" });
    const by: Record<string, Record<string, number>> = {};
    for (const r of data || []) { const s = (by[r.source] ||= { adopt: 0, modify: 0, reject: 0, total: 0 }); s.total++; if (r.decision && s[r.decision] != null) s[r.decision]++; }
    return json(req, 200, { ok: true, total: (data || []).length, by });
  }
  // 12/16 S87：App 讀回這個綁定碼在 LINE 上最後一次對保養提醒的決定（只回決定與時段，不回 LINE userId）
  if (req.method === "GET" && url.searchParams.get("action") === "last") {
    const code = url.searchParams.get("code") || "";
    if (!/^\d{6}$/.test(code)) return json(req, 400, { ok: false, reason: "bad_input" });
    const { data, error } = await db.from("ai_suggestions").select("decision, final_value, decided_at").eq("demo", true).eq("source", "s85_maint").eq("value->>code", code).order("decided_at", { ascending: false }).limit(1).maybeSingle();
    if (error) return json(req, 200, { ok: false, reason: noTable(error) ? "no_table" : "error" });
    return json(req, 200, { ok: true, last: data ? { d: data.decision, slot: (data.final_value as Record<string, unknown> | null)?.slot ?? null, at: data.decided_at } : null });
  }
  if (req.method !== "POST") return json(req, 405, { ok: false });
  const raw = await req.text();
  if (raw.length > 2048) return json(req, 413, { ok: false, reason: "too_big" });
  let b: Record<string, unknown>; try { b = JSON.parse(raw); } catch { return json(req, 400, { ok: false }); }
  if (b.action !== "decide" || !SOURCES.includes(b.source as string) || !DECISIONS.includes(b.decision as string)) return json(req, 400, { ok: false, reason: "bad_input" });
  const role = ROLES.includes(b.actor_role as string) ? b.actor_role : null;
  const row = {
    source: b.source, kind: str(b.kind), target: str(b.target),
    value: { ...(b.value && typeof b.value === "object" ? b.value as Record<string, unknown> : {}), role },
    reasons: strs(b.reasons), decision: b.decision,
    final_value: null,  // 修改後的內容：Demo 只記「有修改」，不收自由文字
    decided_at: new Date().toISOString(), demo: true,
  };
  const { error } = await db.from("ai_suggestions").insert(row);
  if (error) return json(req, 200, { ok: false, reason: noTable(error) ? "no_table" : "error" });
  return json(req, 200, { ok: true });
});
