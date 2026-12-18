// 揪居家 S109：全國電子社群公開數據（12/18 K.Y.「甲、乙都做」）
// 甲 YouTube：用 YouTube Data API 讀公開的訂閱數、總觀看、最近影片的觀看／按讚／留言數。
// 乙 Instagram：用我們自己的 IG 專業帳號做 Business Discovery，讀對方公開的粉絲數與最近貼文的讚／留言數（金鑰設好才會有）。
// 只回公開彙總數字，不回任何留言內容或個人資料；金鑰只從 Supabase secrets 讀（YOUTUBE_API_KEY、IG_USER_ID、META_TOKEN）。
// 結果快取 6 小時，YouTube 每天免費 1 萬單位，這樣一天用不到 100 單位。
const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767", "http://127.0.0.1:8777"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "max-age=600" } });

const YT_Q = "全國電子";            // 找頻道用的關鍵字（頻道名要含這幾個字）
const IG_NAME = "elifemall";        // 對方 IG 帳號名稱，之後確認正確帳號再改（可用 ?ig= 覆寫，只收英數底線點）

async function yt(path: string, p: Record<string, string>) {
  const key = Deno.env.get("YOUTUBE_API_KEY")!;
  const r = await fetch("https://www.googleapis.com/youtube/v3/" + path + "?" + new URLSearchParams({ ...p, key }));
  const j = await r.json();
  if (!r.ok) throw new Error("YouTube " + r.status + " " + (j.error?.message || ""));
  return j;
}

// ISO 8601 長度（PT1M5S）換成秒；3 分鐘以內多半是 Shorts，前端自己判斷
const secs = (d: string) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ""); return m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : null; };

let CH_ID: string | null = null;
async function youtube(chParam: string | null) {
  if (!Deno.env.get("YOUTUBE_API_KEY")) return { error: "YOUTUBE_API_KEY 還沒設定" };
  let id = chParam || CH_ID;
  if (!id) {
    const s = await yt("search", { part: "snippet", q: YT_Q, type: "channel", maxResults: "5", regionCode: "TW" });
    const hit = (s.items || []).find((x: any) => String(x.snippet?.title || "").includes(YT_Q)) || (s.items || [])[0];
    if (!hit) return { error: "找不到頻道" };
    id = CH_ID = hit.snippet.channelId;
  }
  const c = await yt("channels", { part: "snippet,statistics,contentDetails", id: id! });
  const ch = (c.items || [])[0];
  if (!ch) return { error: "找不到頻道" };
  const up = ch.contentDetails?.relatedPlaylists?.uploads;
  const pl = up ? await yt("playlistItems", { part: "contentDetails", playlistId: up, maxResults: "12" }) : { items: [] };
  const ids = (pl.items || []).map((x: any) => x.contentDetails.videoId).join(",");
  const v = ids ? await yt("videos", { part: "snippet,statistics,contentDetails", id: ids }) : { items: [] };
  const n = (x: any) => (x == null ? null : +x);
  return {
    channel: { id, title: ch.snippet.title, handle: ch.snippet.customUrl || null, subs: ch.statistics.hiddenSubscriberCount ? null : n(ch.statistics.subscriberCount), views: n(ch.statistics.viewCount), videos: n(ch.statistics.videoCount) },
    recent: (v.items || []).map((x: any) => ({
      id: x.id, title: x.snippet.title, at: x.snippet.publishedAt, dur: x.contentDetails.duration,
      sec: secs(x.contentDetails.duration),
      views: n(x.statistics.viewCount), likes: n(x.statistics.likeCount), comments: n(x.statistics.commentCount),
    })),
  };
}

async function instagram(name: string) {
  const uid = Deno.env.get("IG_USER_ID"), tk = Deno.env.get("META_TOKEN");
  if (!uid || !tk) return { error: "IG 金鑰還沒設定（要先建 Meta App 與我們自己的 IG 專業帳號）" };
  const f = `business_discovery.username(${name}){username,name,followers_count,media_count,media.limit(12){timestamp,media_type,like_count,comments_count}}`;
  const r = await fetch(`https://graph.facebook.com/v21.0/${uid}?` + new URLSearchParams({ fields: f, access_token: tk }));
  const j = await r.json();
  if (!r.ok) return { error: "Instagram " + r.status + " " + (j.error?.message || "") };
  const b = j.business_discovery || {};
  return {
    account: { username: b.username, name: b.name, followers: b.followers_count ?? null, posts: b.media_count ?? null },
    recent: (b.media?.data || []).map((m: any) => ({ at: m.timestamp, type: m.media_type, likes: m.like_count ?? null, comments: m.comments_count ?? null })),
  };
}

const CACHE = new Map<string, { at: number; body: unknown }>();
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "GET") return json(req, 405, { error: "只能讀" });
  const u = new URL(req.url);
  const ch = /^UC[\w-]{22}$/.test(u.searchParams.get("channel") || "") ? u.searchParams.get("channel") : null;
  const ig = /^[\w.]{1,30}$/.test(u.searchParams.get("ig") || "") ? u.searchParams.get("ig")! : IG_NAME;
  const k = (ch || "") + "|" + ig;
  const hit = CACHE.get(k);
  if (hit && Date.now() - hit.at < 6 * 3600e3) return json(req, 200, hit.body);
  const [y, i] = await Promise.all([youtube(ch).catch((e) => ({ error: String(e.message || e) })), instagram(ig).catch((e) => ({ error: String(e.message || e) }))]);
  const body = { ok: true, fetched_at: new Date().toISOString(), youtube: y, instagram: i };
  if (!(y as any).error) { if (CACHE.size > 20) CACHE.clear(); CACHE.set(k, { at: Date.now(), body }); }
  return json(req, 200, body);
});
