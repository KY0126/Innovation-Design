// 揪居家 S109：全國電子社群公開數據（12/18 K.Y.「甲、乙都做」）
// 甲 YouTube：用 YouTube Data API 讀公開的訂閱數、總觀看、最近影片的觀看／按讚／留言數。
// 乙 Instagram：用我們自己的 IG 專業帳號做 Business Discovery，讀對方公開的粉絲數與最近貼文的讚／留言數（金鑰設好才會有）。
// 只回公開數字與官方帳號貼文內文（S115 ?posts=1）；留言只回彙總（?comments=1），不回逐則留言與個人資料；金鑰只從 Supabase secrets 讀（YOUTUBE_API_KEY、META_TOKEN；META_TOKEN 是 60 天長效權杖，到期要重拿）。
// 每天台北 0:00 由 pg_cron（s109-social-daily）呼叫 ?refresh=1，抓一次存進 jjj.social_snapshots；平常只讀最新一筆快照。
// 全國電子＋約 25 個競品頻道抓 10 年約 1,000 單位，YouTube 每天免費 1 萬單位；台北同一天只抓一次，別人亂按也不會多花額度。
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
// 全國電子賣的 10 類商品（官網精選商品分類）；競品依類別分組，畫面可篩選
const CATS = ["電腦資訊", "手機通訊", "大型家電", "視聽娛樂", "冷暖空調", "廚房衛浴", "季節家電", "生活家電", "健康美容", "生活百貨"];
// 競品（12/18 K.Y.「照這個模式去做」）：group store＝實體通路（跟全國電子最像）、brand＝品牌與電商（規模差很多，只當參考）
// YouTube 頻道用 search 找到後寫死編號；IG 帳號用 Business Discovery 測通才填（null＝沒有或還沒測）
// 12/18 19:15 social-probe v8 查 56 個候選：新增 IKEA、蝦皮、林內、小米
// 12/18 19:30 第二輪：帳號取自各品牌官網頁尾連結，再用 social-probe v11 驗證（帳號名稱都對得上品牌）：新增屈臣氏、康是美、寶雅、好市多、HOLA、原價屋、欣亞、Studio A、中華電信、傑昇、酷澎；
//   順發、HOLA 的 YouTube 也從官網補上。官網沒掛、猜也找不到的：大同、日立、大金、Dyson、地標、momo、家樂福（已改名萬家福）、櫻花、特力屋
// Threads 帳號名稱和 IG 相同；查別人的 Threads 要另申請 Threads API 權杖＋threads_profile_discovery，一般權限只能查 Meta 自家帳號、要過審查才能查競品，先不抓
const PEERS: { key: string; brand: string; group: "self" | "store" | "brand"; cats: string[]; yt: string | null; ig: string | null }[] = [
  { key: "elife_sub", brand: "全國電子（抖出你的全國魂）", group: "self", cats: [], yt: "UCdtyG1DF3gKtK6mxS91CUYw", ig: null },
  { key: "tk3c", brand: "燦坤", group: "store", cats: ["電腦資訊", "大型家電", "視聽娛樂", "冷暖空調", "生活家電"], yt: "UCcUvfyoDHgkavCt4e4dK1Gg", ig: "tk3c_taiwan" },
  { key: "sunfar", brand: "順發", group: "store", cats: ["電腦資訊"], yt: "UCH4-cd0PkEJg9fjFSn4KZUA", ig: "sunfar3c" },
  { key: "coolpc", brand: "原價屋", group: "store", cats: ["電腦資訊"], yt: "UCXzaGpgOA4Du1OzWQejxC4Q", ig: "twcoolpc" },
  { key: "sinya", brand: "欣亞數位", group: "store", cats: ["電腦資訊"], yt: "UCGHysm4ODV2o6upZH5USIXw", ig: "sinya_3c" },
  { key: "senao", brand: "神腦", group: "store", cats: ["手機通訊"], yt: "UCUR0yPZFOmf7maQWGlA6q2w", ig: "senao_tw" },
  { key: "jyes", brand: "傑昇通信", group: "store", cats: ["手機通訊"], yt: "UC--odB45DVJCfmzkM7twVjg", ig: "jason.is.your.friend" },
  { key: "landtop", brand: "地標網通", group: "store", cats: ["手機通訊"], yt: "UCf4Zb7FlgYbSvIB3wbdBOPg", ig: null },
  { key: "cht", brand: "中華電信", group: "store", cats: ["手機通訊"], yt: "UCmwrcq1gUOfodbYVkwWAmjA", ig: "cht_official" },
  { key: "tatung", brand: "大同 3C", group: "store", cats: ["大型家電", "冷暖空調"], yt: "UCoDbcj9LB8hD8DjWjWE-5jQ", ig: null },
  { key: "costco", brand: "好市多", group: "store", cats: ["大型家電", "視聽娛樂", "季節家電"], yt: "UCmLAU6JkcB0K0hcmJnzLb0A", ig: "costco.taiwan" },
  { key: "studioa", brand: "Studio A", group: "store", cats: ["視聽娛樂", "電腦資訊"], yt: "UCxjTGtC3U2i_olDygAhXmBQ", ig: "studioa.apple" },
  { key: "carrefour", brand: "家樂福", group: "store", cats: ["季節家電"], yt: null, ig: null },
  { key: "testrite", brand: "特力屋", group: "store", cats: ["廚房衛浴", "生活百貨"], yt: "UCV2Y0KrSXs_hGu8pjrODSSw", ig: null },
  { key: "hola", brand: "HOLA", group: "store", cats: ["廚房衛浴"], yt: "UCCRNZSyRuflFqKc0RN39BKg", ig: "hola.taiwan" },
  { key: "watsons", brand: "屈臣氏", group: "store", cats: ["健康美容"], yt: "UC0GK3catH4iYh0FsNk6w12A", ig: "watsonstaiwan" },
  { key: "cosmed", brand: "康是美", group: "store", cats: ["健康美容"], yt: "UChxPeepBxEzY9pnT4_DsQbg", ig: "cosmedtw" },
  { key: "poya", brand: "寶雅", group: "store", cats: ["健康美容", "生活百貨"], yt: "UCVLisV0OPqm96gLG4JVcZLg", ig: "poyabeauty" },
  { key: "ikea", brand: "IKEA", group: "store", cats: ["生活百貨"], yt: "UC1_smvBtFP2C-f9_DHn-rYw", ig: "ikea_taiwan" },
  { key: "pchome", brand: "PChome 24h", group: "brand", cats: ["電腦資訊"], yt: "UCb2aGEzl5Ki5juwPolnC-PA", ig: "pchome24h" },
  { key: "shopee", brand: "蝦皮", group: "brand", cats: ["手機通訊"], yt: "UC9wQHnWHsAzv6TRdG4R86Kg", ig: "shopee_tw" },
  { key: "momo", brand: "momo", group: "brand", cats: ["視聽娛樂"], yt: "UCz-jZx_QgmZE-sv72CNeeHg", ig: null },
  { key: "coupang", brand: "酷澎", group: "brand", cats: ["生活百貨"], yt: "UCNCspi7LzWrif84Zx2Uc1ow", ig: "coupangtaiwan" },
  { key: "hitachi", brand: "日立家電", group: "brand", cats: ["大型家電", "冷暖空調"], yt: "UCxlZn4nsK1PBEdbEpqWYGAg", ig: null },
  { key: "daikin", brand: "大金空調", group: "brand", cats: ["冷暖空調"], yt: "UClYaM82-RoH_yrx1K_ANWbQ", ig: null },
  { key: "sakura", brand: "櫻花", group: "brand", cats: ["廚房衛浴"], yt: "UCUqpw-Us1KWHsDbgstfjWGA", ig: null },
  { key: "rinnai", brand: "林內", group: "brand", cats: ["廚房衛浴"], yt: "UCUNE_xneekSCLE382b1YhFg", ig: "rinnai_tw" },
  { key: "xiaomi", brand: "小米台灣", group: "brand", cats: ["季節家電", "生活家電"], yt: "UCT4eAtNMoRjs4SKf_YrpoeQ", ig: "xiaomi.taiwan" },
  { key: "dyson", brand: "Dyson", group: "brand", cats: ["生活家電"], yt: null, ig: null },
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
async function instagram(name: string, full: boolean, prev: any, months = 120) {
  const uid = Deno.env.get("IG_USER_ID") || IG_SELF, tk = (Deno.env.get("META_TOKEN") || "").replace(/\s+/g, "");
  if (!tk) return { error: "META_TOKEN 還沒設定" };
  const old0: any[] = Array.isArray(prev?.posts) && prev.posts.length && prev.posts[0].id ? prev.posts : [];
  const cut = old0.length ? fromM(13) : 0;
  // Business Discovery 一次最多拿一頁貼文，用 after 游標往回翻，最多 60 頁、直到超過 10 年
  // caption 只拿來數 hashtag，不存原文
  const since = Math.max(TEN_Y(), fromM(months));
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

// 競品：同樣的期間彙總，YouTube 也分廣告／自然；競品 IG 只抓近 13 個月（夠算 1～12 月），一個一個抓，避免撞到 Meta 每小時上限
const err = (e: any) => ({ error: String(e?.message || e) });
async function fetchLive(prevBody: any, olds: any[] = []) {
  const ytP = Promise.all([youtube(null, true).catch(err), ...PEERS.map((p) => (p.yt ? youtube(p.yt, false).catch(err) : Promise.resolve(null)))]);
  const igMain = await instagram(IG_NAME, true, prevBody?.instagram).catch(err);
  const igPeers: any[] = [];
  // 撞到 Meta 每小時上限（#4）後，後面的競品不再呼叫，改沿用前一天快照的數字並標 stale，畫面才不會整排空白
  // 往回找最近幾天快照裡，這個競品還有正常數字的那一筆
  const keep = (k: string, f: "instagram" | "youtube", e: any) => {
    for (const b of [prevBody, ...olds]) { const o = (b?.peers || []).find((x: any) => x.key === k)?.[f]; if (o && !o.error) return { ...o, stale: o.stale || b?.fetched_at || true }; }
    return e;
  };
  let limited = false;
  for (const p of PEERS) {
    if (!p.ig) { igPeers.push(null); continue; }
    if (limited) { igPeers.push(keep(p.key, "instagram", { error: "Instagram 403 (#4) Application request limit reached" })); continue; }
    const r = await instagram(p.ig, false, null, 13).catch(err);
    if (r?.error && /\(#4\)|request limit/i.test(r.error)) limited = true;
    igPeers.push(r?.error ? keep(p.key, "instagram", r) : r);
  }
  const [y, ...yPeers] = await ytP;
  const peers = PEERS.map((p, i) => ({ key: p.key, brand: p.brand, group: p.group, cats: p.cats, youtube: yPeers[i]?.error ? keep(p.key, "youtube", yPeers[i]) : yPeers[i], instagram: igPeers[i] }));
  return { ok: true, fetched_at: new Date().toISOString(), cats: CATS, youtube: y, instagram: igMain, peers };
}

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
const tpeDay = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
let HIST: any[] = [];
const json2 = (req: Request, body: any, prev: any) => json(req, 200, { ...body, daily: HIST, snapshot_day: body.snapshot_day, prev_day: prev?.day || null, prev: prev ? { subs: prev.body?.youtube?.channel?.subs ?? null, views: prev.body?.youtube?.channel?.views ?? null, videos: prev.body?.youtube?.channel?.videos ?? null } : null });

// S115（12/18）：給後台「分析工作區」讀逐則資料（jjj.social_posts／social_comments 由 social-collect 回補）。
// ?posts=1：官方帳號的逐則貼文與影片（本來就公開的內容），內文截 500 字。
// ?comments=1：只回彙總（情緒、主題、總數；12/20 起只算頂層留言，回覆另給筆數），不回逐則留言與留言者代碼（C13：只在企業後台分析、不對外公開；12/18 決策卡）。
const SRC: Record<string, string> = { yt: "youtube", ig: "instagram" };
async function posts(req: Request, D: any, u: URL) {
  const limit = Math.min(1000, Math.max(1, +(u.searchParams.get("limit") || 1000))), offset = Math.max(0, +(u.searchParams.get("offset") || 0));
  let q = D.from("social_posts").select("post_id,platform,account_key,posted_at,kind,title,body,tags,hashtags,product_cat,views,likes,comments,is_ad_est", { count: "exact" });
  const acct = u.searchParams.get("acct"), src = SRC[u.searchParams.get("src") || ""], since = u.searchParams.get("since");
  if (acct) q = q.eq("account_key", acct);
  if (src) q = q.eq("platform", src);
  if (since && /^\d{4}-\d{2}-\d{2}$/.test(since)) q = q.gte("posted_at", since);
  const { data, count, error } = await q.order("posted_at", { ascending: false }).range(offset, offset + limit - 1);
  if (error) return json(req, 500, { ok: false, error: error.message });
  return json(req, 200, { ok: true, total: count ?? 0, posts: (data || []).map((r: any) => ({
    id: r.post_id, src: r.platform === "youtube" ? "yt" : "ig", acct: r.account_key, at: r.posted_at, kind: r.kind, title: r.title,
    body: r.body ? String(r.body).slice(0, 500) : null, tags: r.tags || [], hashtags: r.hashtags || [], product_cat: r.product_cat,
    views: r.views, likes: r.likes, comments: r.comments, is_ad_est: r.is_ad_est,
  })) });
}
// 12/20：改用資料庫彙總函式 jjj.social_comment_summary（SQL group by，只給 service_role），取代原本每次 1,000 列、最多 2 萬列的迴圈。
// 情緒、主題只算頂層留言（p_top）；回覆另外回筆數，畫面寫「另有 N 則回覆，不列入統計」。
// 回傳：total＝列入統計的頂層留言數、top_level、replies＝回覆數、all＝頂層＋回覆、summary.by_sentiment／by_topic（只算頂層）。
async function comments(req: Request, D: any, u: URL) {
  const acct = u.searchParams.get("acct") || null;
  const { data, error } = await D.rpc("social_comment_summary", { p_acct: acct, p_top: true });
  if (error || !data) return json(req, 500, { ok: false, error: error?.message || "沒有資料" });
  const top = +data.top_level || 0, rep = +data.replies || 0;
  return json(req, 200, { ok: true, total: top, top_level: top, replies: rep, all: +data.total || top + rep, summary: { by_sentiment: data.by_sentiment || {}, by_topic: data.by_topic || {} }, comments: [], note: "逐則留言只在實用版後台登入後提供" });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "GET") return json(req, 405, { error: "只能讀" });
  const u = new URL(req.url);
  const D = db();
  if (u.searchParams.get("posts") === "1") return posts(req, D, u);
  if (u.searchParams.get("comments") === "1") return comments(req, D, u);
  const { data: last } = await D.from("social_snapshots").select("day,taken_at,body").order("day", { ascending: false }).limit(2);
  // 每日曲線：每天快照的訂閱、總觀看、IG 粉絲（最多 400 天）
  const { data: hist } = await D.from("social_snapshots").select("day,subs:body->youtube->channel->subs,views:body->youtube->channel->views,ig:body->instagram->account->followers").order("day", { ascending: false }).limit(400);
  const cur = last?.[0], prev = last?.[1];
  HIST = (hist || []).reverse();
  // 台北換日後第一次 ?refresh=1 才重抓（一天最多抓一次）；沒有任何快照時也抓；今天那筆 IG（自家或競品）抓失敗或沿用舊數字的話，?refresh=1 可再補抓（每天 0:00 與 2:00 各叫一次）
  const igBad = !!cur?.body?.instagram?.error || (cur?.body?.peers || []).some((p: any) => p?.instagram?.error || p?.instagram?.stale);
  if (cur && ((cur.day === tpeDay() && !igBad) || u.searchParams.get("refresh") !== "1")) return json2(req, { ...cur.body, snapshot_day: cur.day }, prev);
  // 找最近一筆有 IG 資料的快照當底（今天那筆被刪掉重抓時也能沿用）
  const { data: base } = await D.from("social_snapshots").select("body").not("body->instagram->account", "is", null).order("day", { ascending: false }).limit(3);
  const body = await fetchLive(base?.[0]?.body || cur?.body, (base || []).slice(1).map((x: any) => x.body));
  if ((body.youtube as any).error) return cur ? json2(req, { ...cur.body, snapshot_day: cur.day, refresh_error: (body.youtube as any).error }, prev) : json(req, 200, body);
  const day = tpeDay();
  await D.from("social_snapshots").upsert({ day, taken_at: new Date().toISOString(), body }, { onConflict: "day" });
  return json2(req, { ...body, snapshot_day: day }, cur && cur.day !== day ? cur : prev);
});
