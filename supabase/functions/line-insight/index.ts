// 揪居家 S107：後台看 LINE 官方帳號狀況（12/18 K.Y. 選「真資料（C13 新例外）」）
// 只回彙總數字：LINE 官方統計（好友、封鎖、可觸及、每天送出幾則、本月用量）＋我們自己的紀錄（Webhook 問了什麼、Demo 綁定與推播）。
// 不回任何 LINE user ID 或對話內容；金鑰只從 Supabase secrets 讀（LINE_OA_CHANNEL_ID、LINE_OA_CHANNEL_SECRET）。
// LINE 官方統計是隔天才有（日本時間），所以「最新」是昨天。結果在同一個執行個體裡快取 10 分鐘，避免一直打 LINE。
import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767", "http://127.0.0.1:8777"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "max-age=300" } });
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });

async function oaToken(): Promise<string | null> {
  const id = Deno.env.get("LINE_OA_CHANNEL_ID"), sec = Deno.env.get("LINE_OA_CHANNEL_SECRET");
  if (!id || !sec) return null;
  const r = await fetch("https://api.line.me/oauth2/v3/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: sec }) });
  return r.ok ? (await r.json()).access_token : null;
}
// 日本時間的 yyyyMMdd，back 天前
const jst = (back: number) => { const d = new Date(Date.now() + 9 * 3600e3 - back * 864e5); return d.toISOString().slice(0, 10).replace(/-/g, ""); };
const md = (s: string) => +s.slice(4, 6) + "/" + s.slice(6, 8);

async function lineStats(tk: string) {
  const H = { Authorization: "Bearer " + tk };
  const get = async (p: string) => { try { const r = await fetch("https://api.line.me" + p, { headers: H }); return r.ok ? await r.json() : { error: r.status }; } catch (_e) { return { error: "network" }; } };
  const fDays = [1, 8, 15, 22, 29].map(jst), dDays = [7, 6, 5, 4, 3, 2, 1].map(jst);
  const [info, quota, used, ...rest] = await Promise.all([
    get("/v2/bot/info"), get("/v2/bot/message/quota"), get("/v2/bot/message/quota/consumption"),
    ...fDays.map((d) => get("/v2/bot/insight/followers?date=" + d)),
    ...dDays.map((d) => get("/v2/bot/insight/message/delivery?date=" + d)),
  ]);
  const fol = rest.slice(0, 5).map((x: any, i: number) => ({ day: md(fDays[i]), ready: x.status === "ready", followers: x.followers ?? null, reach: x.targetedReaches ?? null, blocks: x.blocks ?? null })).reverse();
  const del = rest.slice(5).map((x: any, i: number) => ({
    day: md(dDays[i]), ready: x.status === "ready",
    reply: (x.apiReply || 0) + (x.autoResponse || 0) + (x.welcomeResponse || 0) + (x.chat || 0),
    push: (x.apiPush || 0) + (x.apiMulticast || 0) + (x.apiNarrowcast || 0),
    broadcast: (x.broadcast || 0) + (x.apiBroadcast || 0) + (x.targeting || 0),
  }));
  return {
    name: info.displayName || null, basicId: info.basicId || null,
    quota: quota.type === "limited" ? quota.value : null, used: used.totalUsage ?? null,
    followers: fol, delivery: del, latest: md(jst(1)),
  };
}

async function ourLogs() {
  const db = admin();
  const [b, d] = await Promise.all([
    db.from("bot_logs").select("intent,answered,created_at").order("id", { ascending: false }).limit(5000),
    db.from("demo_line_bind").select("bound_at,last_kind").limit(10000),
  ]);
  const rows = b.data || [], T: Record<string, number> = {};
  for (const r of rows) { const k = String(r.intent || "其他").replace(/^(tile|faq|demo):/, "").replace(/^bind$/, "綁定 Demo").replace(/^near$/, "附近門市"); T[k] = (T[k] || 0) + 1; }
  const top = Object.entries(T).sort((a, z) => z[1] - a[1]).slice(0, 8);
  const D = d.data || [];
  return {
    asks: top, total: rows.length, answered: rows.filter((r) => r.answered).length,
    last: rows[0] ? rows[0].created_at : null,
    bind: { codes: D.length, bound: D.filter((x) => x.bound_at).length, pushed: D.filter((x) => x.last_kind).length },
  };
}

let CACHE: { at: number; body: unknown } | null = null;
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "GET") return json(req, 405, { error: "只能讀" });
  if (CACHE && Date.now() - CACHE.at < 600e3) return json(req, 200, CACHE.body);
  const tk = await oaToken();
  const [line, logs] = await Promise.all([tk ? lineStats(tk) : Promise.resolve(null), ourLogs().catch(() => null)]);
  const body = { ok: true, fetched_at: new Date().toISOString(), line, line_error: tk ? null : "LINE 金鑰沒設定或取不到 token", logs };
  CACHE = { at: Date.now(), body };
  return json(req, 200, body);
});
