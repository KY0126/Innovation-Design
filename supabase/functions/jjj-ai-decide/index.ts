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

// 12/21 成效圖表（使用者對示意 v2 回「照這樣改」）：只回彙總數字，不回單筆紀錄
// rej／mod＝「不用」「修改」原因前 5 名；funnel＝保養與揪問 AI 的出現→採用→預約→完工與金額；role＝各角色採用率與處理時間中位數；hr＝各角色每小時按的次數（台北時間）
const med = (a: number[]) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const top = (o: Record<string, number>, n = 5) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
export const charts = (rows: any[]) => {
  const rej: Record<string, number> = {}, mod: Record<string, number> = {}, funnel: Record<string, { n: number; am: number; booked: number; done: number; amt: number }> = {};
  const role: Record<string, { n: number; am: number; lat: number[]; line: number }> = {}, hr: Record<string, number[]> = {};
  for (const r of rows) {
    const v = r.value || {}, am = r.decision !== "reject", who = ROLES.includes(v.role) ? v.role : null;
    if (v.why && r.decision === "reject") rej[v.why] = (rej[v.why] || 0) + 1;
    if (v.why && r.decision === "modify") mod[v.why] = (mod[v.why] || 0) + 1;
    if (r.source === "s85_maint" || r.source === "s85_ask") {
      const f = (funnel[r.source] ||= { n: 0, am: 0, booked: 0, done: 0, amt: 0 }); f.n++;
      if (am) { f.am++; if (v.booked) f.booked++; if (v.booked && v.done) { f.done++; f.amt += Number(v.amt) || 0; } }
    }
    if (who) {
      const x = (role[who] ||= { n: 0, am: 0, lat: [], line: 0 }); x.n++; if (am) x.am++;
      if (typeof v.lat_min === "number") x.lat.push(v.lat_min); if (v.ch === "line") x.line++;
      (hr[who] ||= new Array(24).fill(0))[new Date(Date.parse(r.decided_at) + 8 * 3600e3).getUTCHours()]++;
    }
  }
  return {
    rej: top(rej), mod: top(mod), funnel, hr,
    role: Object.fromEntries(Object.entries(role).map(([k, x]) => [k, { n: x.n, am: x.am, lat: med(x.lat), line: x.n ? Math.round(x.line * 100 / x.n) : 0 }])),
  };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  const db = admin();
  const url = new URL(req.url);
  // 12/21 模擬上線（使用者對示意 v2 回「照這樣改」）：value.sim='sim30' 是 30 天模擬紀錄，和真實紀錄分開算
  // 回 { total, by }＝真實紀錄（沿用舊欄位）；sim＝模擬上線的各來源、每週採用率、原因與時段（之後的圖表用）
  if (req.method === "GET" && url.searchParams.get("action") === "stats") {
    const { data, error } = await db.from("ai_suggestions").select("source, decision, decided_at, value").eq("demo", true).in("source", SOURCES).limit(20000);
    if (error) return json(req, 200, { ok: false, reason: noTable(error) ? "no_table" : "error" });
    const tally = () => ({} as Record<string, Record<string, number>>);
    const add = (by: Record<string, Record<string, number>>, r: any) => { const x = (by[r.source] ||= { adopt: 0, modify: 0, reject: 0, total: 0 }); x.total++; if (r.decision && x[r.decision] != null) x[r.decision]++; };
    const real = tally(), sim = tally(); let nReal = 0; const simRows: any[] = [];
    for (const r of data || []) { if ((r.value as any)?.sim) { add(sim, r); simRows.push(r); } else { add(real, r); nReal++; } }
    const t0 = simRows.reduce((m, r) => Math.min(m, Date.parse(r.decided_at)), Infinity);
    const weeks: { n: number; am: number }[] = [];
    for (const r of simRows) { const w = Math.min(3, Math.floor((Date.parse(r.decided_at) - t0) / (7 * 864e5))); const k = (weeks[w] ||= { n: 0, am: 0 }); k.n++; if (r.decision !== "reject") k.am++; }
    return json(req, 200, { ok: true, total: nReal, by: real, sim: simRows.length ? { total: simRows.length, by: sim, weeks, ...charts(simRows) } : null });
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
    // 12/21：sim 只能由模擬資料寫入，前端送來的一律拿掉，免得混進模擬上線的數字
    value: { ...(b.value && typeof b.value === "object" ? b.value as Record<string, unknown> : {}), role, sim: undefined },
    reasons: strs(b.reasons), decision: b.decision,
    final_value: null,  // 修改後的內容：Demo 只記「有修改」，不收自由文字
    decided_at: new Date().toISOString(), demo: true,
  };
  const { error } = await db.from("ai_suggestions").insert(row);
  if (error) return json(req, 200, { ok: false, reason: noTable(error) ? "no_table" : "error" });
  return json(req, 200, { ok: true });
});
