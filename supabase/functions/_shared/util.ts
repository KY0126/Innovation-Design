// 揪居家｜Edge Function 共用小工具（2026/12/19 揪揪 AI 階段 2b）：CORS、JSON 回應、遮個資、每 IP 限次
export const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767"];
export const cors = (req: Request, methods = "POST, OPTIONS") => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": methods, "Vary": "Origin" };
};
export const json = (req: Request, status: number, body: unknown, methods?: string) => new Response(JSON.stringify(body), { status, headers: { ...cors(req, methods), "Content-Type": "application/json" } });
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// 遮掉電話、Email、身分證字號，再存進資料庫或送給模型（R15）
// 12/21：補市話（02-2345-6789、(04)2345678）、+886 手機、小寫與新式統一證號（居留證 8、9 開頭）；0800-021-921 這類 3 碼結尾的客服電話不會被遮
export const scrub = (t: string) => String(t || "")
  .replace(/(?:\+?886[- ]?|0)9\d{2}[- ]?\d{3}[- ]?\d{3}/g, "［電話］")
  .replace(/(?<!\d)\(?0[2-8]\d?\)?[- ]?\d{3,4}[- ]?\d{4}(?!\d)/g, "［電話］")
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "［Email］")
  .replace(/(?<![A-Za-z0-9])[A-Za-z][1289]\d{8}(?!\d)/g, "［身分證］");
export const ipOf = (req: Request) => (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
// 同一個 IP 每小時上限（記在這個執行個體的記憶體，重啟會歸零；夠擋連發）
const hits = new Map<string, number[]>();
export function limited(key: string, perHour: number) {
  const now = Date.now(), L = (hits.get(key) || []).filter((t) => now - t < 3600e3);
  L.push(now); hits.set(key, L); if (hits.size > 5000) hits.delete(hits.keys().next().value!);
  return L.length > perHour;
}
