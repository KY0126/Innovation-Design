// 揪居家｜Gemini 呼叫共用模組（2026/12/19 揪揪 AI 階段 2b；jjj-ask、jjj-insight 共用）
// 金鑰只從 Supabase secrets 的 GEMINI_API_KEY 讀（C7）；模型名稱放 env，換模型不改程式。
// 回傳 token 數與延遲，給 jjj.ai_messages 記用量。
export const MODEL = () => Deno.env.get("GEMINI_MODEL") || "gemini-3.1-flash-lite";
export const MODEL_LITE = () => Deno.env.get("GEMINI_MODEL_LITE") || "gemini-flash-lite-latest";

// 付費版標準價（美元／100 萬 token），2026/12/19 查 Google AI Studio 官方定價頁 https://aistudio.google.com/docs/pricing
// 免費額度內實際是 0；這裡估的是「如果付費」的成本，給後台 AI 管理看。
const PRICE: Record<string, [number, number]> = {
  "gemini-3.1-flash-lite": [0.25, 1.5],
  "gemini-2.5-flash-lite": [0.1, 0.4],
  "gemini-flash-lite-latest": [0.1, 0.4],
};
export function estimateCost(model: string, tin: number, tout: number) {
  const p = PRICE[model] || PRICE["gemini-3.1-flash-lite"];
  return Math.round(((tin * p[0] + tout * p[1]) / 1e6) * 1e6) / 1e6;
}

export type GeminiOk = { ok: true; data: any; tokensIn: number; tokensOut: number; latencyMs: number; model: string };
export type GeminiErr = { ok: false; error: string; latencyMs: number; model: string };
export async function callGemini(o: { model: string; system: string; contents: { role: string; parts: { text: string }[] }[]; schema: unknown; temperature?: number; maxTokens?: number; timeoutMs?: number; extra?: Record<string, unknown> }): Promise<GeminiOk | GeminiErr> {
  const t0 = Date.now(), key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return { ok: false, error: "no_key", latencyMs: 0, model: o.model };
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), o.timeoutMs || 8000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(o.model)}:generateContent`, {
      method: "POST", signal: ctl.signal, headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: o.system }] }, contents: o.contents, generationConfig: { temperature: o.temperature ?? 0.3, maxOutputTokens: o.maxTokens || 700, responseMimeType: "application/json", responseSchema: o.schema, ...(o.extra || {}) } }),
    });
    if (!r.ok) return { ok: false, error: `${r.status}`, latencyMs: Date.now() - t0, model: o.model };
    const j = await r.json(), u = j?.usageMetadata || {};
    const data = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || "null");
    if (!data) return { ok: false, error: "empty", latencyMs: Date.now() - t0, model: o.model };
    return { ok: true, data, tokensIn: u.promptTokenCount || 0, tokensOut: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0), latencyMs: Date.now() - t0, model: o.model };
  } catch (e) { return { ok: false, error: (e as Error).name === "AbortError" ? "timeout" : "fail", latencyMs: Date.now() - t0, model: o.model }; }
  finally { clearTimeout(tm); }
}
