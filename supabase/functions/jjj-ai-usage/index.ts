// 揪居家｜企業後台「AI 管理」讀 AI 用量彙總（2026/12/19 使用者「照這樣改」；CLAUDE.md C13 後台彙總例外）
// 讀 view jjj.ai_usage_daily（只給 service_role）：台北日期 × feature × route × tier 的筆數、規則筆數、token、估算成本、平均延遲、轉真人、被擋。
// 只回彙總列，不回任何問句或回答。Demo 後台不帶登入也可讀（只有彙總）；實用版帶使用者 JWT 時，只有總部或門市店員可讀。
import { json } from "../_shared/util.ts";
import { admin } from "../_shared/log.ts";

Deno.serve(async (req) => {
  const M = "GET, OPTIONS";
  if (req.method === "OPTIONS") return new Response("ok", { headers: json(req, 200, {}, M).headers });
  if (req.method !== "GET") return json(req, 405, { error: "GET only" }, M);
  const db = admin();
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (jwt.split(".").length === 3) { // 使用者登入的 JWT（publishable key 不是 JWT）
    const { data: { user } } = await db.auth.getUser(jwt);
    if (user) {
      const { data: me } = await db.from("profiles").select("role, disabled").eq("id", user.id).maybeSingle();
      if (!me || me.disabled || !["hq", "advisor"].includes(me.role)) return json(req, 403, { error: "只有總部或門市店員可以看" }, M);
    }
  }
  const days = Math.min(90, Math.max(1, Number(new URL(req.url).searchParams.get("days")) || 30));
  const from = new Date(Date.now() + 8 * 3600e3 - (days - 1) * 864e5).toISOString().slice(0, 10);
  const { data, error } = await db.from("ai_usage_daily").select("*").gte("day", from).order("day", { ascending: true });
  if (error) return json(req, 500, { error: "讀取失敗" }, M);
  const rows = data || [], sum = (k: string) => rows.reduce((a: number, r: any) => a + (Number(r[k]) || 0), 0);
  return json(req, 200, { days, from, rows, total: { replies: sum("replies"), by_rule: sum("by_rule"), tokens_in: sum("tokens_in"), tokens_out: sum("tokens_out"), cost_est: Math.round(sum("cost_est") * 1e6) / 1e6, handed: sum("handed"), refused: sum("refused") } }, M);
});
