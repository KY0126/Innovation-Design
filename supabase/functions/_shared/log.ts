// 揪居家｜AI 對話與用量紀錄共用模組（2026/12/19 揪揪 AI 階段 2b）：寫 jjj.ai_sessions／ai_messages
// 觀測欄位（tier、grade、model、tokens、latency_ms、cost_est、route、input、handed、refused）由資料庫串 migration 加上；
// 欄位還沒套用時，退回只寫原本的欄位，不讓紀錄失敗影響回答。
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";
export const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
const BASE = ["session_id", "role", "kind", "text", "highlights", "fields", "via", "demo"];
export async function ensureSession(db: SupabaseClient<any, any, any>, id: string, feature: "pick" | "ask" | "insight", channel: "app" | "line" | "admin", demo: boolean) {
  await db.from("ai_sessions").upsert({ id, feature, channel, demo }, { onConflict: "id", ignoreDuplicates: true });
}
export async function logTurn(db: SupabaseClient<any, any, any>, row: Record<string, unknown>) {
  try {
    const r = { ...row, text: String(row.text || "").slice(0, 1200) };
    const { error } = await db.from("ai_messages").insert(r);
    if (error) await db.from("ai_messages").insert(Object.fromEntries(Object.entries(r).filter(([k]) => BASE.includes(k))).valueOf() as Record<string, unknown>).then(() => {}, () => {});
  } catch { /* 紀錄失敗不影響回答 */ }
}
