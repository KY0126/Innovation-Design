// 揪居家 Demo 版：綁定自己的 LINE 與推播（12/16 S87 加保養到期 maint）（12/07 S21；CLAUDE.md C13 例外）
// 防濫發：只推給用綁定碼綁好的 LINE、每小時最多 10 則、同一種 60 秒內只送一次、不能自填收件人；訊息內容由這裡組，前端只能選種類。
// 金鑰只從 Supabase secrets 讀（LINE_OA_CHANNEL_ID、LINE_OA_CHANNEL_SECRET）；訊息不寫全國電子（C8）、不放地址（R15）。
import { createClient } from "npm:@supabase/supabase-js@2";

const BASE = "https://ky0126.github.io/Innovation-Design/jiujujia/app.html";
const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767"];
const LIMIT = 10, TTL_MIN = 10;
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });

async function oaToken(): Promise<string | null> {
  const id = Deno.env.get("LINE_OA_CHANNEL_ID"), sec = Deno.env.get("LINE_OA_CHANNEL_SECRET");
  if (!id || !sec) return null;
  const r = await fetch("https://api.line.me/oauth2/v3/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: sec }) });
  return r.ok ? (await r.json()).access_token : null;
}

// 四種推播＋測試訊息（與畫布 S21 一致）；顏色：方案好了紅、昨晚還好嗎青、長輩沒回應橘、施工完成綠
const money = (n: unknown) => (typeof n === "number" && n > 0 && n < 1e7) ? "$" + Math.round(n).toLocaleString("en-US") : "";
// 12/16 S87：保養到期提醒（揪揪建議 A1）。三顆按鈕是 postback：line-webhook 收到後回確認、寫 jjj.ai_suggestions（source s85_maint）
export function maint(elder = "林媽媽") {
  const pb = (label: string, d: string, primary = false) => ({ type: "button", style: primary ? "primary" : "secondary", color: primary ? "#D6003A" : undefined, height: "sm", action: { type: "postback", label, data: `s85=maint&d=${d}`, displayText: label } });
  return {
    type: "flex", altText: `揪揪提醒｜${elder}家：客廳冷氣該清洗了`,
    contents: {
      type: "bubble",
      header: { type: "box", layout: "vertical", backgroundColor: "#2F6FB0", paddingAll: "10px", contents: [{ type: "text", text: `揪揪提醒｜${elder}家`, color: "#FFFFFF", size: "sm", weight: "bold" }] },
      body: { type: "box", layout: "vertical", spacing: "sm", contents: [
        { type: "text", text: "客廳冷氣該清洗了", weight: "bold", size: "md", wrap: true, color: "#222222" },
        ...["上次清洗 2025/11，已經 13 個月", "清洗＋濾網檢查，約 40 分鐘", "最近可約：12/20（六）上午"].map((x) => ({ type: "text", text: x, size: "sm", wrap: true, color: "#555555" })),
      ] },
      footer: { type: "box", layout: "vertical", spacing: "sm", contents: [
        pb("一鍵預約 12/20 上午", "adopt", true), pb("換時間", "modify"), pb("先不用", "reject"),
        { type: "text", text: "揪居家｜五子登科（Demo）", size: "xxs", color: "#8C959F" },
      ] },
    },
  };
}

export function build(kind: string, d: Record<string, unknown> = {}) {
  const elder = typeof d.elder === "string" && /^[一-龥]{1,6}$/.test(d.elder) ? d.elder : "林媽媽"; // 只接受短中文稱呼，避免被拿去發任意文字
  const T: Record<string, [string, string, string, string[], [string, string][]]> = {
    quote: ["#D6003A", `方案好了｜${elder}家`, "門市店員送出正式報價", [money(d.total) ? `合計 ${money(d.total)}（示範）` : "請打開揪居家看報價內容", `請和${elder}一起看；長輩本人同意後才成交`], [["看報價", "#m2"]]],
    night: ["#0B7480", `昨晚還好嗎｜${elder}家`, `${elder}夜間起身，已平安回到床上`, [`${elder}已按「我很好」`, "這次沒有通知其他家人"], [["看這次紀錄", "#ch"]]],
    noreply: ["#B45309", `請關心一下｜${elder}家`, `${elder}在浴室停留較久，沒有按「我很好」`, ["請先打電話確認；緊急狀況請撥 119", "揪居家不取代緊急救護"], [["看這次紀錄", "#ch"]]],
    done: ["#1E7A44", `施工完成｜${elder}家`, "師傅完成施工，驗收照片已上傳", ["感應夜燈、門檻提示燈條已裝好", "保固內有問題可在揪居家線上報修"], [["看完工報告", "#m2"]]],
    test: ["#2B2B29", "揪居家 Demo", "這是一則測試訊息", ["綁定成功，Demo 裡的四種通知會傳到這裡"], [["打開揪居家", "#m2"]]],
  };
  if (kind === "maint") return maint(elder); // 12/16 S87：保養到期提醒，按鈕直接在 LINE 決定（postback 給 line-webhook）
  const t = T[kind]; if (!t) return null;
  const [color, head, title, lines, btns] = t;
  return {
    type: "flex", altText: `${head}：${title}`,
    contents: {
      type: "bubble",
      header: { type: "box", layout: "vertical", backgroundColor: color, paddingAll: "10px", contents: [{ type: "text", text: head, color: "#FFFFFF", size: "sm", weight: "bold" }] },
      body: { type: "box", layout: "vertical", spacing: "sm", contents: [
        { type: "text", text: title, weight: "bold", size: "md", wrap: true, color: "#222222" },
        ...lines.map((x) => ({ type: "text", text: x, size: "sm", wrap: true, color: "#555555" })),
      ] },
      footer: { type: "box", layout: "vertical", spacing: "sm", contents: [
        ...btns.map(([label, h], i) => ({ type: "button", style: i ? "secondary" : "primary", color: i ? undefined : "#D6003A", height: "sm", action: { type: "uri", label, uri: `${BASE}?openExternalBrowser=1${h}` } })),
        { type: "text", text: "揪居家｜五子登科（Demo）", size: "xxs", color: "#8C959F" },
      ] },
    },
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, 405, { error: "POST only" });
  let b: Record<string, unknown> = {}; try { b = await req.json(); } catch { /* 空白 */ }
  const db = admin(), act = String(b.act || ""), code = String(b.code || "");
  if (act === "code") {
    for (let i = 0; i < 5; i++) {
      const c = String(Math.floor(100000 + Math.random() * 900000));
      const { error } = await db.from("demo_line_bind").insert({ code: c });
      if (!error) return json(req, 200, { code: c, ttl_min: TTL_MIN });
    }
    return json(req, 500, { error: "請再試一次" });
  }
  if (!/^\d{6}$/.test(code)) return json(req, 400, { error: "綁定碼格式不對" });
  const { data: row } = await db.from("demo_line_bind").select("*").eq("code", code).maybeSingle();
  if (!row) return json(req, 404, { error: "找不到這組綁定碼，請換一組" });
  const expired = !row.line_user_id && Date.now() - new Date(row.created_at).getTime() > TTL_MIN * 60000;
  if (act === "status") return json(req, 200, { bound: !!row.line_user_id, expired });
  if (act === "unbind") { await db.from("demo_line_bind").delete().eq("code", code); return json(req, 200, { ok: true }); }
  if (act === "push") {
    if (!row.line_user_id) return json(req, 409, { error: "還沒綁定 LINE" });
    const kind = String(b.kind || "");
    if (kind === "night" || kind === "noreply") return json(req, 400, { error: "此功能擴展期開放" }); // S70：夜間關懷移到擴展期
    const msg = build(kind, (b.data || {}) as Record<string, unknown>);
    if (!msg) return json(req, 400, { error: "不支援的通知種類" });
    const now = Date.now(), win = now - new Date(row.win_start).getTime() > 3600000;
    const count = win ? 0 : row.win_count;
    if (row.last_kind === kind && row.last_at && now - new Date(row.last_at).getTime() < 60000) return json(req, 200, { sent: false, reason: "60 秒內已送過" });
    if (count >= LIMIT) return json(req, 429, { sent: false, reason: "這個小時已達 10 則上限" });
    const tok = await oaToken();
    if (!tok) return json(req, 503, { sent: false, reason: "官方帳號金鑰還沒設定" });
    const r = await fetch("https://api.line.me/v2/bot/message/push", { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ to: row.line_user_id, messages: [msg] }) });
    await db.from("demo_line_bind").update({ win_start: win ? new Date(now).toISOString() : row.win_start, win_count: count + 1, last_kind: kind, last_at: new Date(now).toISOString() }).eq("code", code);
    return json(req, 200, { sent: r.ok, left: LIMIT - count - 1 });
  }
  return json(req, 400, { error: "不支援的動作" });
});
