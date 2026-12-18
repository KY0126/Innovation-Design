// 揪居家 S109：全國電子社群公開數據（12/18 K.Y.「甲、乙都做」）
// 甲 YouTube：用 YouTube Data API 讀公開的訂閱數、總觀看、最近影片的觀看／按讚／留言數。
// 乙 Instagram：用我們自己的 IG 專業帳號做 Business Discovery，讀對方公開的粉絲數與最近貼文的讚／留言數（金鑰設好才會有）。
// 只回公開彙總數字，不回任何留言內容或個人資料；金鑰只從 Supabase secrets 讀（YOUTUBE_API_KEY、META_TOKEN；META_TOKEN 是 60 天長效權杖，到期要重拿）。
// 每天台北 0:00 由 pg_cron（s109-social-daily）呼叫 ?refresh=1，抓一次存進 jjj.social_snapshots；平常只讀最新一筆快照。
// 抓 10 年約 30 單位，YouTube 每天免費 1 萬單位；台北同一天只抓一次，別人亂按也不會多花額度。
import { createClient } from "npm:@supabase/supabase-js@2";
const ORIGINS = ["https://ky0126.github.io", "http://127.0.0.1:8766", "http://localhost:8766", "http://localhost:8767", "http://127.0.0.1:8777"];
const cors = (req: Request) => {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, OPTIONS", "Vary": "Origin" };
};
const json = (req: Request, status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "max-age=600" } });

const YT_Q = "全國電子";            // 找頻道用的關鍵字（頻道名要含這幾個字）
// 我們自己的 IG 專業帳號 kky.0126（掛在「揪居家 Demo」粉專），Business Discovery 要從它查別人；編號不是金鑰
const IG_SELF = "17841480752301467";
const IG_NAME = "elife_mall";       // 全國電子 IG（12/18 K.Y. 提供 instagram.com/elife_mall）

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
  // 往回翻上傳清單，直到超過 10 年（最多 40 頁、2000 支）
  const since = Date.now() - 120 * 30.4375 * 864e5;
  const vids: string[] = [];
  let tok = "", stop = false;
  for (let pg = 0; up && pg < 40 && !stop; pg++) {
    const pl = await yt("playlistItems", { part: "contentDetails", playlistId: up, maxResults: "50", ...(tok ? { pageToken: tok } : {}) });
    for (const x of pl.items || []) {
      if (Date.parse(x.contentDetails.videoPublishedAt || "") < since) { stop = true; break; }
      vids.push(x.contentDetails.videoId);
    }
    tok = pl.nextPageToken || ""; if (!tok) break;
  }
  const n = (x: any) => (x == null ? null : +x);
  const all: any[] = [];
  for (let i = 0; i < vids.length; i += 50) {
    const v = await yt("videos", { part: "snippet,statistics,contentDetails", id: vids.slice(i, i + 50).join(",") });
    for (const x of v.items || []) all.push({
      id: x.id, title: x.snippet.title, at: x.snippet.publishedAt, sec: secs(x.contentDetails.duration),
      views: n(x.statistics.viewCount), likes: n(x.statistics.likeCount), comments: n(x.statistics.commentCount),
    });
  }
  all.sort((a, z) => Date.parse(z.at) - Date.parse(a.at));
  // 依發布時間分 1／3／6／12 個月、3／5／10 年；讚數不到觀看千分之一、觀看過萬的算「廣告投放」（推估，公開資料不標示）；觀看數是「到現在的累計」，不是那段期間內新增的觀看
  const isAd = (x: any) => (x.views || 0) >= 10000 && (x.likes || 0) / x.views < 0.001;
  const periods = [1, 3, 6, 12, 36, 60, 120].map((m) => {
    const from = Date.now() - m * 30.4375 * 864e5;
    const L = all.filter((x) => Date.parse(x.at) >= from);
    const sum = (k: string) => L.reduce((t, x) => t + (x[k] || 0), 0);
    const S = L.filter((x) => (x.sec ?? 999) <= 180);
    const views = sum("views"), likes = sum("likes"), comments = sum("comments");
    const med = L.length ? [...L].map((x) => x.views || 0).sort((a, z) => a - z)[Math.floor(L.length / 2)] : 0;
    return {
      months: m, videos: L.length, shorts: S.length, views, likes, comments,
      avg: L.length ? Math.round(views / L.length) : 0, median: med,
      engage: views ? +((likes + comments) / views * 100).toFixed(2) : 0,
      shorts_views: S.reduce((t, x) => t + (x.views || 0), 0),
      ad: (() => { const A = L.filter(isAd); return { videos: A.length, views: A.reduce((t, x) => t + (x.views || 0), 0) }; })(),
      organic: (() => { const O = L.filter((x) => !isAd(x)), v = O.reduce((t, x) => t + (x.views || 0), 0), e = O.reduce((t, x) => t + (x.likes || 0) + (x.comments || 0), 0); return { videos: O.length, views: v, engage: v ? +(e / v * 100).toFixed(2) : 0 }; })(),
      top: [...L].sort((a, z) => (z.views || 0) - (a.views || 0)).slice(0, 3).map((x) => ({ id: x.id, title: x.title, at: x.at, views: x.views })),
    };
  });
  return {
    channel: { id, title: ch.snippet.title, handle: ch.snippet.customUrl || null, subs: ch.statistics.hiddenSubscriberCount ? null : n(ch.statistics.subscriberCount), views: n(ch.statistics.viewCount), videos: n(ch.statistics.videoCount) },
    periods, recent: all.slice(0, 12), videos: all, oldest: all.length ? all[all.length - 1].at : null,
  };
}

async function instagram(name: string) {
  const uid = Deno.env.get("IG_USER_ID") || IG_SELF, tk = (Deno.env.get("META_TOKEN") || "").replace(/\s+/g, "");
  if (!tk) return { error: "META_TOKEN 還沒設定" };
  // Business Discovery 一次最多拿一頁貼文，用 after 游標往回翻，最多 40 頁、直到超過 10 年
  const since = Date.now() - 120 * 30.4375 * 864e5;
  let acc: any = null, after = "";
  const posts: any[] = [], seen = new Set<string>();
  for (let pg = 0; pg < 40; pg++) {
    const media = `media${after ? `.after(${after})` : ""}.limit(100){id,timestamp,media_type,media_product_type,like_count,comments_count}`;
    const f = `business_discovery.username(${name}){username,name,followers_count,media_count,${media}}`;
    const r = await fetch(`https://graph.facebook.com/v27.0/${uid}?` + new URLSearchParams({ fields: f, access_token: tk }));
    const j = await r.json();
    if (!r.ok) { if (!acc) return { error: "Instagram " + r.status + " " + (j.error?.message || "") }; break; }
    const b = j.business_discovery || {};
    acc = acc || { username: b.username, name: b.name, followers: b.followers_count ?? null, posts: b.media_count ?? null };
    const D = b.media?.data || [];
    let old = false, fresh = 0;
    // 翻頁會重複回傳同一則，用貼文 id 去重；整頁都看過就停
    for (const m of D) { if (Date.parse(m.timestamp) < since) { old = true; break; } if (seen.has(m.id)) continue; seen.add(m.id); fresh++; posts.push({ at: m.timestamp, type: m.media_product_type === "REELS" ? "REELS" : m.media_type, likes: m.like_count ?? null, comments: m.comments_count ?? null }); }
    after = b.media?.paging?.cursors?.after || "";
    if (old || !after || !D.length || !fresh) break;
  }
  posts.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  // 依發布時間分 1／3／6／12 個月、3／5／10 年；讚與留言是到今天的累計；互動率＝平均每則（讚＋留言）÷ 目前粉絲數
  const periods = [1, 3, 6, 12, 36, 60, 120].map((m) => {
    const from = Date.now() - m * 30.4375 * 864e5;
    const L = posts.filter((x) => Date.parse(x.at) >= from);
    const likes = L.reduce((t, x) => t + (x.likes || 0), 0), comments = L.reduce((t, x) => t + (x.comments || 0), 0);
    const by: Record<string, number> = {};
    for (const x of L) by[x.type] = (by[x.type] || 0) + 1;
    const per = L.length ? (likes + comments) / L.length : 0;
    return { months: m, posts: L.length, likes, comments, per_post: +per.toFixed(1), engage: acc?.followers ? +(per / acc.followers * 100).toFixed(2) : 0, by_type: by };
  });
  return { account: acc, periods, recent: posts.slice(0, 12), posts, oldest: posts.length ? posts[posts.length - 1].at : null };
}

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
const tpeDay = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const json2 = (req: Request, body: any, prev: any) => json(req, 200, { ...body, snapshot_day: body.snapshot_day, prev_day: prev?.day || null, prev: prev ? { subs: prev.body?.youtube?.channel?.subs ?? null, views: prev.body?.youtube?.channel?.views ?? null, videos: prev.body?.youtube?.channel?.videos ?? null } : null });

async function fetchLive(ch: string | null, ig: string) {
  const [y, i] = await Promise.all([youtube(ch).catch((e) => ({ error: String(e.message || e) })), instagram(ig).catch((e) => ({ error: String(e.message || e) }))]);
  return { ok: true, fetched_at: new Date().toISOString(), youtube: y, instagram: i };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "GET") return json(req, 405, { error: "只能讀" });
  const u = new URL(req.url);
  const D = db();
  const { data: last } = await D.from("social_snapshots").select("day,taken_at,body").order("day", { ascending: false }).limit(2);
  const cur = last?.[0], prev = last?.[1];
  // 台北換日後第一次 ?refresh=1 才重抓（一天最多抓一次）；沒有任何快照時也抓
  if (cur && (cur.day === tpeDay() || u.searchParams.get("refresh") !== "1")) return json2(req, { ...cur.body, snapshot_day: cur.day }, prev);
  const body = await fetchLive(null, IG_NAME);
  if ((body.youtube as any).error) return cur ? json2(req, { ...cur.body, snapshot_day: cur.day, refresh_error: (body.youtube as any).error }, prev) : json(req, 200, body);
  const day = tpeDay();
  await D.from("social_snapshots").upsert({ day, taken_at: new Date().toISOString(), body }, { onConflict: "day" });
  return json2(req, { ...body, snapshot_day: day }, cur && cur.day !== day ? cur : prev);
});
