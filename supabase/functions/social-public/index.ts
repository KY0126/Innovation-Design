// 揪居家 S109：全國電子社群公開數據（12/18 K.Y.「甲、乙都做」）
// 甲 YouTube：用 YouTube Data API 讀公開的訂閱數、總觀看、最近影片的觀看／按讚／留言數。
// 乙 Instagram：用我們自己的 IG 專業帳號做 Business Discovery，讀對方公開的粉絲數與最近貼文的讚／留言數（金鑰設好才會有）。
// 只回公開彙總數字，不回任何留言內容或個人資料；金鑰只從 Supabase secrets 讀（YOUTUBE_API_KEY、META_TOKEN；META_TOKEN 是 60 天長效權杖，到期要重拿）。
// 每天台北 0:00 由 pg_cron（s109-social-daily）呼叫 ?refresh=1，抓一次存進 jjj.social_snapshots；平常只讀最新一筆快照。
// 全國電子＋競品 6 個頻道抓 10 年約 200 單位，YouTube 每天免費 1 萬單位；台北同一天只抓一次，別人亂按也不會多花額度。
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
// 競品與全國電子其他頻道（12/18 K.Y. 選「丙：甲乙都做」；帳號用公開搜尋與 Business Discovery 確認過）
// 只抓期間彙總與熱圖，不留每支影片清單；順發沒有官方 YouTube、Studio A 沒找到 IG
const PEERS = [
  { key: "elife_sub", brand: "全國電子（抖出你的全國魂）", yt: "UCdtyG1DF3gKtK6mxS91CUYw", ig: null },
  { key: "tk3c", brand: "燦坤", yt: "UCcUvfyoDHgkavCt4e4dK1Gg", ig: "tk3c_taiwan" },
  { key: "senao", brand: "神腦", yt: "UCUR0yPZFOmf7maQWGlA6q2w", ig: "senao_tw" },
  { key: "sunfar", brand: "順發", yt: null, ig: "sunfar3c" },
  { key: "studioa", brand: "Studio A", yt: "UCxjTGtC3U2i_olDygAhXmBQ", ig: null },
];
const MONTHS = [1, 3, 6, 12, 36, 60, 120];
const TEN_Y = () => Date.now() - 120 * 30.4375 * 864e5;
const fromM = (m: number) => Date.now() - m * 30.4375 * 864e5;

async function yt(path: string, p: Record<string, string>) {
  const key = Deno.env.get("YOUTUBE_API_KEY")!;
  const r = await fetch("https://www.googleapis.com/youtube/v3/" + path + "?" + new URLSearchParams({ ...p, key }));
  const j = await r.json();
  if (!r.ok) throw new Error("YouTube " + r.status + " " + (j.error?.message || ""));
  return j;
}

// ISO 8601 長度（PT1M5S）換成秒
const secs = (d: string) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ""); return m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : null; };
// 台北時間的星期（1＝週一…7＝週日）與小時
const tpe = (iso: string) => { const d = new Date(Date.parse(iso) + 8 * 3600e3); return { dow: d.getUTCDay() || 7, hr: d.getUTCHours() }; };
// 近 12 個月 7×24 熱圖：每格發文數與平均互動（YouTube 用觀看、IG 用讚＋留言）
function heat(L: any[], val: (x: any) => number) {
  const n = Array.from({ length: 7 }, () => Array(24).fill(0)), v = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const x of L) { const t = tpe(x.at); n[t.dow - 1][t.hr]++; v[t.dow - 1][t.hr] += val(x); }
  return { count: n, avg: n.map((r, i) => r.map((c, h) => (c ? Math.round(v[i][h] / c) : 0))) };
}
const DUR = [["≤15 秒", 15], ["16～60 秒", 60], ["1～3 分", 180], ["3～10 分", 600], ["10 分以上", 1e9]] as const;

// 讚數不到觀看千分之一、觀看過萬的算「廣告投放」（推估，公開資料不標示）
const isAd = (x: any) => (x.views || 0) >= 10000 && (x.likes || 0) / x.views < 0.001;

async function youtube(id: string | null, full: boolean) {
  if (!Deno.env.get("YOUTUBE_API_KEY")) return { error: "YOUTUBE_API_KEY 還沒設定" };
  if (!id) {
    const s = await yt("search", { part: "snippet", q: YT_Q, type: "channel", maxResults: "5", regionCode: "TW" });
    const hit = (s.items || []).find((x: any) => String(x.snippet?.title || "").includes(YT_Q)) || (s.items || [])[0];
    if (!hit) return { error: "找不到頻道" };
    id = hit.snippet.channelId;
  }
  const c = await yt("channels", { part: "snippet,statistics,contentDetails", id: id! });
  const ch = (c.items || [])[0];
  if (!ch) return { error: "找不到頻道" };
  const up = ch.contentDetails?.relatedPlaylists?.uploads;
  // 往回翻上傳清單，直到超過 10 年（最多 40 頁、2000 支）
  const since = TEN_Y();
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
  // 依發布時間分 1／3／6／12 個月、3／5／10 年；觀看數是「到現在的累計」，不是那段期間內新增的觀看
  const periods = MONTHS.map((m) => {
    const L = all.filter((x) => Date.parse(x.at) >= fromM(m));
    const sum = (k: string) => L.reduce((t, x) => t + (x[k] || 0), 0);
    const S = L.filter((x) => (x.sec ?? 999) <= 180);
    const views = sum("views"), likes = sum("likes"), comments = sum("comments");
    const med = L.length ? [...L].map((x) => x.views || 0).sort((a, z) => a - z)[Math.floor(L.length / 2)] : 0;
    return {
      months: m, videos: L.length, shorts: S.length, views, likes, comments,
      avg: L.length ? Math.round(views / L.length) : 0, median: med,
      engage: views ? +((likes + comments) / views * 100).toFixed(2) : 0,
      shorts_views: S.reduce((t, x) => t + (x.views || 0), 0),
      per_week: +(L.length / (m * 30.4375 / 7)).toFixed(1),
      ad: (() => { const A = L.filter(isAd); return { videos: A.length, views: A.reduce((t, x) => t + (x.views || 0), 0) }; })(),
      organic: (() => { const O = L.filter((x) => !isAd(x)), v = O.reduce((t, x) => t + (x.views || 0), 0), e = O.reduce((t, x) => t + (x.likes || 0) + (x.comments || 0), 0); return { videos: O.length, views: v, avg: O.length ? Math.round(v / O.length) : 0, engage: v ? +(e / v * 100).toFixed(2) : 0 }; })(),
      top: [...L].sort((a, z) => (z.views || 0) - (a.views || 0)).slice(0, 3).map((x) => ({ id: x.id, title: x.title, at: x.at, views: x.views })),
    };
  });
  const channel = { id, title: ch.snippet.title, handle: ch.snippet.customUrl || null, since: ch.snippet.publishedAt, subs: ch.statistics.hiddenSubscriberCount ? null : n(ch.statistics.subscriberCount), views: n(ch.statistics.viewCount), videos: n(ch.statistics.videoCount) };
  if (!full) return { channel, periods };
  // 深挖（只給全國電子主頻道）：近 12 個月自然內容的熱圖、長度分組、自然／廣告各 Top 10
  const Y = all.filter((x) => Date.parse(x.at) >= fromM(12)), O = Y.filter((x) => !isAd(x));
  const dur = DUR.map(([label, max], i) => {
    const min = i ? DUR[i - 1][1] : -1, L = O.filter((x) => (x.sec ?? 0) > min && (x.sec ?? 0) <= max);
    const v = L.reduce((t, x) => t + (x.views || 0), 0), e = L.reduce((t, x) => t + (x.likes || 0) + (x.comments || 0), 0);
    return { label, videos: L.length, avg: L.length ? Math.round(v / L.length) : 0, engage: v ? +(e / v * 100).toFixed(2) : 0 };
  });
  const pick = (L: any[]) => [...L].sort((a, z) => (z.views || 0) - (a.views || 0)).slice(0, 10).map((x) => ({ id: x.id, title: x.title, at: x.at, sec: x.sec, views: x.views, likes: x.likes, comments: x.comments }));
  return {
    channel, periods, recent: all.slice(0, 12), videos: all, oldest: all.length ? all[all.length - 1].at : null,
    deep: { heat: heat(O, (x) => x.views || 0), duration: dur, top_organic: pick(O), top_ad: pick(Y.filter(isAd)) },
  };
}

// prev：前一次快照的同帳號資料。有舊資料時只重抓近 13 個月（讚數還會變），更早的貼文沿用舊快照，
// 每天只要打幾次 API；Meta 開發模式每小時有呼叫上限（#4），全部重翻會被擋
async function instagram(name: string, full: boolean, prev: any) {
  const uid = Deno.env.get("IG_USER_ID") || IG_SELF, tk = (Deno.env.get("META_TOKEN") || "").replace(/\s+/g, "");
  if (!tk) return { error: "META_TOKEN 還沒設定" };
  const old0: any[] = Array.isArray(prev?.posts) && prev.posts.length && prev.posts[0].id ? prev.posts : [];
  const cut = old0.length ? fromM(13) : 0;
  // Business Discovery 一次最多拿一頁貼文，用 after 游標往回翻，最多 60 頁、直到超過 10 年
  // caption 只拿來數 hashtag，不存原文
  const since = TEN_Y();
  let acc: any = null, after = "", lim = 100, partial: string | null = null;
  const posts: any[] = [], seen = new Set<string>();
  for (let pg = 0, tries = 0; pg < 60; pg++) {
    const media = `media${after ? `.after(${after})` : ""}.limit(${lim}){id,timestamp,media_type,media_product_type,like_count,comments_count,permalink${full ? ",caption" : ""}}`;
    const f = `business_discovery.username(${name}){username,name,followers_count,media_count,${media}}`;
    const r = await fetch(`https://graph.facebook.com/v27.0/${uid}?` + new URLSearchParams({ fields: f, access_token: tk }));
    const j = await r.json();
    // 中途出錯（多半是回傳太大）就把每頁減半重試同一頁，3 次都不行才停，並標示資料不完整
    if (!r.ok) {
      // 第一頁就失敗：有舊快照就沿用並標 stale，沒有才回錯誤
      if (!acc) return prev && !prev.error ? { ...prev, stale: "Instagram " + r.status + " " + (j.error?.message || "") } : { error: "Instagram " + r.status + " " + (j.error?.message || "") };
      if (++tries <= 3) { lim = Math.max(25, lim >> 1); pg--; await new Promise((ok) => setTimeout(ok, 1500)); continue; }
      partial = "Instagram " + r.status + " " + (j.error?.message || ""); break;
    }
    tries = 0;
    const b = j.business_discovery || {};
    acc = acc || { username: b.username, name: b.name, followers: b.followers_count ?? null, posts: b.media_count ?? null };
    const D = b.media?.data || [];
    let old = false, fresh = 0;
    // 翻頁會重複回傳同一則，用貼文 id 去重；整頁都看過就停
    for (const m of D) {
      if (Date.parse(m.timestamp) < Math.max(since, cut)) { old = true; break; }
      if (seen.has(m.id)) continue; seen.add(m.id); fresh++;
      posts.push({ id: m.id, at: m.timestamp, type: m.media_product_type === "REELS" ? "REELS" : m.media_type, likes: m.like_count ?? null, comments: m.comments_count ?? null, link: m.permalink || null, tags: full ? [...new Set(String(m.caption || "").match(/#[^\s#.,!?，。！？、]+/g) || [])].slice(0, 30) : undefined });
    }
    after = b.media?.paging?.cursors?.after || "";
    if (old || !after || !D.length || !fresh) break;
  }
  // 沒翻完（partial）就不沿用，避免中間缺一段；有翻到 13 個月前才接上舊快照
  if (cut && !partial) for (const x of old0) if (Date.parse(x.at) < cut && Date.parse(x.at) >= since && !seen.has(x.id)) posts.push(x);
  posts.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const eng = (x: any) => (x.likes || 0) + (x.comments || 0);
  // 依發布時間分組；讚與留言是到今天的累計；互動率＝平均每則（讚＋留言）÷ 目前粉絲數
  const periods = MONTHS.map((m) => {
    const L = posts.filter((x) => Date.parse(x.at) >= fromM(m));
    const likes = L.reduce((t, x) => t + (x.likes || 0), 0), comments = L.reduce((t, x) => t + (x.comments || 0), 0);
    const by: Record<string, number> = {};
    for (const x of L) by[x.type] = (by[x.type] || 0) + 1;
    const per = L.length ? (likes + comments) / L.length : 0;
    return { months: m, posts: L.length, likes, comments, per_post: +per.toFixed(1), per_week: +(L.length / (m * 30.4375 / 7)).toFixed(1), engage: acc?.followers ? +(per / acc.followers * 100).toFixed(2) : 0, by_type: by };
  });
  const oldest = posts.length ? posts[posts.length - 1].at : null;
  const slim = (x: any) => ({ id: x.id, at: x.at, type: x.type, likes: x.likes, comments: x.comments });
  if (!full) return { account: acc, periods, oldest, partial, posts: posts.map(slim) };
  // 深挖（只給全國電子）：近 12 個月熱圖、各類型平均互動、hashtag 排行、Top 10
  const Y = posts.filter((x) => Date.parse(x.at) >= fromM(12));
  const types: Record<string, { posts: number; per_post: number }> = {};
  for (const x of Y) { const t = types[x.type] ||= { posts: 0, per_post: 0 }; t.posts++; t.per_post += eng(x); }
  for (const k in types) types[k].per_post = +(types[k].per_post / types[k].posts).toFixed(1);
  const tg: Record<string, { posts: number; e: number }> = {};
  for (const x of Y) for (const h of x.tags || []) { const t = tg[h] ||= { posts: 0, e: 0 }; t.posts++; t.e += eng(x); }
  const hashtags = Object.entries(tg).filter(([, v]) => v.posts >= 3).map(([tag, v]) => ({ tag, posts: v.posts, per_post: +(v.e / v.posts).toFixed(1) })).sort((a, b) => b.posts - a.posts).slice(0, 20);
  const strip = (x: any) => ({ id: x.id, at: x.at, type: x.type, likes: x.likes, comments: x.comments, link: x.link });
  return {
    account: acc, periods, oldest, partial, recent: posts.slice(0, 12).map(strip), posts: posts.map(strip),
    deep: { heat: heat(Y, eng), types, hashtags, top: [...Y].sort((a, b) => eng(b) - eng(a)).slice(0, 10).map(strip) },
  };
}

// 競品：同樣的期間彙總，YouTube 也分廣告／自然
// IG 一個一個抓，避免同時打太多次被 Meta 限流
const err = (e: any) => ({ error: String(e?.message || e) });
async function fetchLive(prevBody: any) {
  const ytP = Promise.all([youtube(null, true).catch(err), ...PEERS.map((p) => (p.yt ? youtube(p.yt, false).catch(err) : Promise.resolve(null)))]);
  const igMain = await instagram(IG_NAME, true, prevBody?.instagram).catch(err);
  const igPeers: any[] = [];
  for (const p of PEERS) igPeers.push(p.ig ? await instagram(p.ig, false, (prevBody?.peers || []).find((x: any) => x?.key === p.key)?.instagram).catch(err) : null);
  const [y, ...yPeers] = await ytP;
  const peers = PEERS.map((p, i) => ({ key: p.key, brand: p.brand, youtube: yPeers[i], instagram: igPeers[i] }));
  return { ok: true, fetched_at: new Date().toISOString(), youtube: y, instagram: igMain, peers };
}

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
const tpeDay = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
let HIST: any[] = [];
const json2 = (req: Request, body: any, prev: any) => json(req, 200, { ...body, daily: HIST, snapshot_day: body.snapshot_day, prev_day: prev?.day || null, prev: prev ? { subs: prev.body?.youtube?.channel?.subs ?? null, views: prev.body?.youtube?.channel?.views ?? null, videos: prev.body?.youtube?.channel?.videos ?? null } : null });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "GET") return json(req, 405, { error: "只能讀" });
  const u = new URL(req.url);
  const D = db();
  const { data: last } = await D.from("social_snapshots").select("day,taken_at,body").order("day", { ascending: false }).limit(2);
  // 每日曲線：每天快照的訂閱、總觀看、IG 粉絲（最多 400 天）
  const { data: hist } = await D.from("social_snapshots").select("day,subs:body->youtube->channel->subs,views:body->youtube->channel->views,ig:body->instagram->account->followers").order("day", { ascending: false }).limit(400);
  const cur = last?.[0], prev = last?.[1];
  HIST = (hist || []).reverse();
  // 台北換日後第一次 ?refresh=1 才重抓（一天最多抓一次）；沒有任何快照時也抓；今天那筆 IG 抓失敗的話，?refresh=1 可再補抓
  const igBad = !!cur?.body?.instagram?.error;
  if (cur && ((cur.day === tpeDay() && !igBad) || u.searchParams.get("refresh") !== "1")) return json2(req, { ...cur.body, snapshot_day: cur.day }, prev);
  // 找最近一筆有 IG 資料的快照當底（今天那筆被刪掉重抓時也能沿用）
  const { data: base } = await D.from("social_snapshots").select("body").not("body->instagram->account", "is", null).order("day", { ascending: false }).limit(1);
  const body = await fetchLive(base?.[0]?.body || cur?.body);
  if ((body.youtube as any).error) return cur ? json2(req, { ...cur.body, snapshot_day: cur.day, refresh_error: (body.youtube as any).error }, prev) : json(req, 200, body);
  const day = tpeDay();
  await D.from("social_snapshots").upsert({ day, taken_at: new Date().toISOString(), body }, { onConflict: "day" });
  return json2(req, { ...body, snapshot_day: day }, cur && cur.day !== day ? cur : prev);
});
