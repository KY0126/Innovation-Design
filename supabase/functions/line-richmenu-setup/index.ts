// 五子登科 LINE OA：建立「揪居家｜五子登科好康」分頁式圖文選單
// 呼叫方式：POST { token } ；token 只在本次請求中使用，不寫入任何地方、不回傳。
// 也可改用 Supabase secret LINE_CHANNEL_ACCESS_TOKEN，或 LINE_OA_CHANNEL_ID＋LINE_OA_CHANNEL_SECRET（body 不帶金鑰時）。
import { IMG, W, H, MENUS, tabs } from "./menus.ts";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const log: string[] = [];
  try {
    const body = await req.json().catch(() => ({}));
    let token = (body.token || Deno.env.get("LINE_CHANNEL_ACCESS_TOKEN") || "").trim();
    if (!token && body.channelId && body.channelSecret) {
      // 用 Channel ID/secret 換一把 30 天短效 token，只存在本次請求的記憶體
      const r = await fetch("https://api.line.me/v2/oauth/accessToken", {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "client_credentials", client_id: String(body.channelId), client_secret: String(body.channelSecret) }),
      });
      if (!r.ok) throw new Error(`oauth ${r.status} ${await r.text()}`);
      token = (await r.json()).access_token; log.push("token issued (short-lived)");
    }
    if (!token) {
      // 沒帶 token 也沒帶 Channel ID/secret：用 Supabase secrets 的 LINE_OA_CHANNEL_ID / LINE_OA_CHANNEL_SECRET 換短效 token（不記錄、不回傳）
      const id = Deno.env.get("LINE_OA_CHANNEL_ID"), sec = Deno.env.get("LINE_OA_CHANNEL_SECRET");
      if (id && sec && !body.channelId) {
        const r = await fetch("https://api.line.me/v2/oauth/accessToken", {
          method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: sec }),
        });
        if (!r.ok) throw new Error(`oauth ${r.status}`);
        token = (await r.json()).access_token; log.push("token issued from secrets (short-lived)");
      }
    }
    if (!token) throw new Error("缺少 token");
    const H1 = { Authorization: `Bearer ${token}` };
    const api = async (method: string, path: string, json?: unknown, host = "https://api.line.me") => {
      const r = await fetch(host + path, {
        method, headers: { ...H1, ...(json ? { "Content-Type": "application/json" } : {}) },
        body: json ? JSON.stringify(json) : undefined,
      });
      const t = await r.text();
      if (!r.ok && !(method === "DELETE" && r.status === 404) && !(path.includes("alias/") && method === "DELETE" && r.status === 400))
        throw new Error(`${method} ${path} → ${r.status} ${t}`);
      return t ? JSON.parse(t) : {};
    };
    if (body.verify) {
      const list = await api("GET", "/v2/bot/richmenu/list");
      const aliases = await api("GET", "/v2/bot/richmenu/alias/list");
      const def = await api("GET", "/v2/bot/user/all/richmenu").catch((e) => ({ error: String(e) }));
      return new Response(JSON.stringify({ ok: true, menus: list.richmenus?.map((m: any) => ({ id: m.richMenuId, name: m.name, size: m.size, areas: m.areas.length, chatBarText: m.chatBarText })), aliases, default: def }), { headers: { ...CORS, "Content-Type": "application/json" } });
    }
    // 清掉舊的同名選單與別名（可重跑）
    for (const m of MENUS) { await api("DELETE", `/v2/bot/richmenu/alias/${m.alias}`); log.push(`alias ${m.alias} cleared`); }
    const old = await api("GET", "/v2/bot/richmenu/list");
    for (const m of old.richmenus || []) if (String(m.name).startsWith("wzdk-tab-")) { await api("DELETE", `/v2/bot/richmenu/${m.richMenuId}`); log.push(`deleted ${m.name}`); }
    const ids: Record<string, string> = {};
    for (const m of MENUS) {
      const { richMenuId } = await api("POST", "/v2/bot/richmenu", {
        size: { width: W, height: H }, selected: true, name: m.name,
        chatBarText: "揪居家｜五子登科好康", areas: [...tabs(), ...m.buttons],
      });
      const img = await fetch(IMG + m.img);
      if (!img.ok) throw new Error(`image ${m.img} ${img.status}`);
      const up = await fetch(`https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`, {
        method: "POST", headers: { ...H1, "Content-Type": "image/jpeg" }, body: await img.arrayBuffer(),
      });
      if (!up.ok) throw new Error(`upload ${m.img} → ${up.status} ${await up.text()}`);
      await api("POST", "/v2/bot/richmenu/alias", { richMenuAliasId: m.alias, richMenuId });
      ids[m.alias] = richMenuId; log.push(`created ${m.name} + alias ${m.alias}`);
    }
    await api("POST", `/v2/bot/user/all/richmenu/${ids["tab-jjj"]}`);
    log.push("default = tab-jjj");
    return new Response(JSON.stringify({ ok: true, ids, log }), { headers: { ...CORS, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e), log }), { status: 500, headers: { ...CORS, "Content-Type": "application/json" } });
  }
});
