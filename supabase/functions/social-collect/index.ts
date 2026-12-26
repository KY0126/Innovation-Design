// 揪居家 S115：社群逐則資料回補（12/18 K.Y.「貼文內文、留言內容、留言者，改成都存」「資料要找齊」；C13 已改）
// 把全國電子與競品官方帳號近 10 年的每支 YouTube 影片／每則 IG 貼文（標題、內文、說明欄、標籤、hashtag、數字）
// 寫進 jjj.social_posts，YouTube 留言寫進 jjj.social_comments。給後台「數據分析 › 分析工作區」用。
// 規則：留言者只存 HMAC 代碼（salt 見下），不存帳號名；IG 留言只能讀自家授權帳號，競品不爬，所以這裡只抓 YouTube 留言。
// 只接受 pg_cron 帶 x-collect-key 呼叫。呼叫鑰匙與留言者代碼的 salt 都是隨機值，存在 Supabase Vault（social_collect_key、commenter_salt），
// 用只給 service_role 的 jjj.social_collect_cfg() 讀，不進 GitHub（12/18 使用者選搬到 Vault）；API 金鑰照舊只在 Supabase secrets（YOUTUBE_API_KEY、META_TOKEN）。
// 用法：?job=yt|ig|cm|full|cls&acct=<key>|next&limit=<n>。acct=next 會挑最久沒抓的帳號，一次一個，避免撞 YouTube 每日 1 萬單位與 Meta 每小時上限。
// job=full 不分帳號，抓還沒抓齊的影片的全部留言與回覆（12/20 加）。
// job=ig 撞到 Meta 每小時上限就停，把下一頁的 cursor 記在 social_collect_log；下次 acct=next 先挑這種半途停下的帳號，從 cursor 接著抓（12/27 加）。
import { createClient } from "npm:@supabase/supabase-js@2";

const IG_SELF = "17841480752301467";
const ACCTS: { key: string; yt: string | null; ig: string | null }[] = [
  { key: "elife", yt: "UC9X5Ddy6WZLSY65ywEodr-g", ig: "elife_mall" },
  { key: "elife_sub", yt: "UCdtyG1DF3gKtK6mxS91CUYw", ig: null },
  { key: "tk3c", yt: "UCcUvfyoDHgkavCt4e4dK1Gg", ig: "tk3c_taiwan" },
  { key: "sunfar", yt: "UCH4-cd0PkEJg9fjFSn4KZUA", ig: "sunfar3c" },
  { key: "coolpc", yt: "UCXzaGpgOA4Du1OzWQejxC4Q", ig: "twcoolpc" },
  { key: "sinya", yt: "UCGHysm4ODV2o6upZH5USIXw", ig: "sinya_3c" },
  { key: "senao", yt: "UCUR0yPZFOmf7maQWGlA6q2w", ig: "senao_tw" },
  { key: "jyes", yt: "UC--odB45DVJCfmzkM7twVjg", ig: "jason.is.your.friend" },
  { key: "landtop", yt: "UCf4Zb7FlgYbSvIB3wbdBOPg", ig: null },
  { key: "cht", yt: "UCmwrcq1gUOfodbYVkwWAmjA", ig: "cht_official" },
  { key: "tatung", yt: "UCoDbcj9LB8hD8DjWjWE-5jQ", ig: null },
  { key: "costco", yt: "UCmLAU6JkcB0K0hcmJnzLb0A", ig: "costco.taiwan" },
  { key: "studioa", yt: "UCxjTGtC3U2i_olDygAhXmBQ", ig: "studioa.apple" },
  { key: "testrite", yt: "UCV2Y0KrSXs_hGu8pjrODSSw", ig: null },
  { key: "hola", yt: "UCCRNZSyRuflFqKc0RN39BKg", ig: "hola.taiwan" },
  { key: "watsons", yt: "UC0GK3catH4iYh0FsNk6w12A", ig: "watsonstaiwan" },
  { key: "cosmed", yt: "UChxPeepBxEzY9pnT4_DsQbg", ig: "cosmedtw" },
  { key: "poya", yt: "UCVLisV0OPqm96gLG4JVcZLg", ig: "poyabeauty" },
  { key: "ikea", yt: "UC1_smvBtFP2C-f9_DHn-rYw", ig: "ikea_taiwan" },
  { key: "pchome", yt: "UCb2aGEzl5Ki5juwPolnC-PA", ig: "pchome24h" },
  { key: "shopee", yt: "UC9wQHnWHsAzv6TRdG4R86Kg", ig: "shopee_tw" },
  { key: "momo", yt: "UCz-jZx_QgmZE-sv72CNeeHg", ig: null },
  { key: "coupang", yt: "UCNCspi7LzWrif84Zx2Uc1ow", ig: "coupangtaiwan" },
  { key: "hitachi", yt: "UCxlZn4nsK1PBEdbEpqWYGAg", ig: null },
  { key: "daikin", yt: "UClYaM82-RoH_yrx1K_ANWbQ", ig: null },
  { key: "sakura", yt: "UCUqpw-Us1KWHsDbgstfjWGA", ig: null },
  { key: "rinnai", yt: "UCUNE_xneekSCLE382b1YhFg", ig: "rinnai_tw" },
  { key: "xiaomi", yt: "UCT4eAtNMoRjs4SKf_YrpoeQ", ig: "xiaomi.taiwan" },
];
const TEN_Y = () => Date.now() - 120 * 30.4375 * 864e5;

// 商品種類：先看標題＋內文＋標籤，命中第一個就是；都沒有再看是不是多種商品的促銷（與分析工作區示意同一套規則）
const CAT: [string, RegExp][] = [
  ["冷暖空調", /冷氣|空調|暖氣|除濕|除溼|變頻|冷暖/], ["大型家電", /冰箱|洗衣|烘衣|洗脫/],
  ["廚房衛浴", /廚房|廚衛|瓦斯|熱水器|淨水|飲水|洗碗|烤箱|微波|電鍋|氣炸|浴|咖啡|果汁|調理/],
  ["視聽娛樂", /電視|顯示器|Mini ?LED|OLED|QLED|BRAVIA|音響|喇叭|耳機|遊戲|Switch|PS5|投影/i],
  ["電腦資訊", /筆電|電腦|螢幕|印表|路由|平板|iPad|MacBook/i], ["手機通訊", /手機|iPhone|Galaxy|門號|5G|眼鏡|手錶|穿戴/i],
  ["季節家電", /電暖|電扇|循環扇/], ["生活家電", /吸塵|掃地|清淨|吹風|除蟎|拖地|洗地/],
  ["健康美容", /按摩|刮鬍|電鬍|美容|體重|血壓|牙/], ["生活百貨", /夜燈|燈泡|電池|收納|行李箱|冰霸/],
];
const MULTI = /大家電|小家電|全館|懶人包|週年慶|開幕|雙1[12]|優惠|折起|特賣|會員/;
const catOf = (t: string) => (CAT.find(([, r]) => r.test(t)) || [MULTI.test(t) ? "多種商品（促銷）" : "沒介紹商品（品牌、知識）"])[0];
const tagsOf = (t: string) => [...new Set(String(t || "").match(/#[^\s#.,!?，。！？、|｜]+/g) || [])].slice(0, 40);
const secs = (d: string) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ""); return m ? (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0)) : null; };
const n = (x: any) => (x == null ? null : +x);
const isAd = (v: number | null, l: number | null) => (v || 0) >= 10000 && (l || 0) / (v || 1) < 0.001;

// 留言情緒與主題：先用關鍵字規則（與分析工作區輿情示意同一套），之後可換 AI；分不出的情緒算「中立」、主題算「其他」
// 12/21 規則補強（使用者在決策卡選 A）：補抱怨、品質、等待的說法與西、英文；200 則人工抽樣準確度 62.5% 提高到 81.5%
const NEG = /爛|差勁|很差|太差|失望|生氣|客訴|騙|坑|退貨|退款|壞掉|故障|不推|垃圾|態度|等很久|拖|貴死|雷|後悔|不會再|爛透|噲心|無言|誇張|不爽|投訴|有毒|不足|有什麼好吹|錯誤|有錯|無法|不能用|沒辦法用|壓力太大|不合適|不適合|太慢|很慢|才會到|好臭|發臭|很臭|漏水|修不好|沒人理|不回|難用|很吵|太吵|可惜|倒讚|黑屏|una pena|sadly|terrible|worst/i;
// 正面詞前面有否定（不好用、不划算、沒有很專業）算負面，不算正面
const NEG_POS = /(不|沒有|沒|不太|不怎麼|一點也不|一點都不|並不|根本不)(是很|很|太|夠|算|會)?(好用|划算|便宜|專業|貼心|滿意|實用|值得|推薦|喜歡|好看|厲害|方便)/;
const POS = /讚|推推|推薦|好用|感謝|謝謝|喜歡|超棒|很棒|好棒|優秀|划算|便宜|專業|貼心|滿意|愛了|好看|實用|厲害|必買|值得|好美|超美|很美|太美|美了|可愛|好笑|期待|恭喜|不錯|方便|感人|超愛|好愛|很愛|心動|帥|吸引|太好了|越來越好|佛心|甘心|耐聽|聽爆|很強|好強|太強|❤|💖|🥰|😍|👍|gracias|thank|excelente|buen|bien|great|love|nice|awesome|sexy|funny/i;
const TOPIC: [string, RegExp][] = [
  ["售後維修", /維修|保固|故障|壞|送修|報修|客服/], ["配送安裝", /安裝|配送|送貨|到貨|師傅|施工|搬/],
  ["門市服務", /門市|店員|店長|服務|態度|排隊|現場/], ["價格優惠", /價格|價錢|多少錢|優惠|折|便宜|貴|特價|活動|抽獎|贈品|點數/],
  ["商品詢問", /\?|？|請問|想問|哪裡買|有沒有|可以嗎|差在|推薦哪/], ["商品評價", /好用|難用|品質|效果|耗電|省電|噪音|聲音|畫質|規格/],
];
const senti = (t: string) => (NEG_POS.test(t) || NEG.test(t) ? "負面" : POS.test(t) ? "正面" : "中立");
const topicOf = (t: string) => (TOPIC.find(([, r]) => r.test(t)) || ["其他"])[0];

let QUOTA = 0;
async function yt(path: string, p: Record<string, string>) {
  QUOTA++;
  const r = await fetch("https://www.googleapis.com/youtube/v3/" + path + "?" + new URLSearchParams({ ...p, key: Deno.env.get("YOUTUBE_API_KEY")! }));
  const j = await r.json();
  if (!r.ok) throw new Error("YouTube " + r.status + " " + (j.error?.message || ""));
  return j;
}
let SALT = "";
let HKEY: CryptoKey | null = null, HSALT = "";
async function hmac(s: string) {
  // 金鑰只匯入一次（每則都匯入會吃光 Edge Function 的 CPU 額度）
  if (!HKEY || HSALT !== SALT) { HKEY = await crypto.subtle.importKey("raw", new TextEncoder().encode(SALT), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); HSALT = SALT; }
  const k = HKEY;
  const b = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(s)));
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });
async function upsert(D: any, table: string, rows: any[], conflict: string) {
  // 同一批不能有重複鍵（YouTube 翻頁時偶爾重複回同一則），先去重
  const keys = conflict.split(",");
  rows = [...new Map(rows.map((r) => [keys.map((k) => r[k]).join("|"), r])).values()];
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await D.from(table).upsert(rows.slice(i, i + 500), { onConflict: conflict });
    if (error) throw new Error(table + " " + error.message);
  }
}

// YouTube：上傳清單往回翻到 10 年，每 50 支一次拿標題、說明欄、標籤與數字
async function jobYT(D: any, a: (typeof ACCTS)[0]) {
  const c = await yt("channels", { part: "contentDetails", id: a.yt! });
  const up = c.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!up) return { acct: a.key, posts: 0, note: "找不到上傳清單" };
  const since = TEN_Y(), ids: string[] = [];
  let tok = "";
  for (let pg = 0; pg < 80; pg++) {
    const pl = await yt("playlistItems", { part: "contentDetails", playlistId: up, maxResults: "50", ...(tok ? { pageToken: tok } : {}) });
    let old = false;
    for (const x of pl.items || []) { if (Date.parse(x.contentDetails.videoPublishedAt || "") < since) { old = true; break; } ids.push(x.contentDetails.videoId); }
    tok = pl.nextPageToken || ""; if (old || !tok) break;
  }
  const rows: any[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const v = await yt("videos", { part: "snippet,statistics,contentDetails", id: ids.slice(i, i + 50).join(",") });
    for (const x of v.items || []) {
      const s = x.snippet, st = x.statistics, sec = secs(x.contentDetails.duration), views = n(st.viewCount), likes = n(st.likeCount);
      const text = [s.title, s.description, (s.tags || []).join(" ")].join("\n");
      rows.push({
        platform: "youtube", account_key: a.key, post_id: x.id, posted_at: s.publishedAt, kind: (sec ?? 999) <= 180 ? "shorts" : "video",
        is_ad_est: isAd(views, likes), duration_sec: sec, views, likes, comments: n(st.commentCount),
        title: s.title, body: s.description || null, tags: s.tags || [], hashtags: tagsOf(s.title + " " + (s.description || "")),
        product_cat: catOf(text), link: "https://youtu.be/" + x.id, fetched_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      });
    }
  }
  await upsert(D, "social_posts", rows, "platform,post_id");
  return { acct: a.key, posts: rows.length };
}

// IG：Business Discovery 往回翻到 10 年，存內文（caption）與 hashtag；競品留言不抓
// from：上次半途停下時記的 cursor，有的話從那裡接著抓；cursor 失效（不是撞上限的錯）就從頭抓一次
const IG_LIMIT = (j: any) => [4, 17, 32, 613].includes(+j?.error?.code) || /request limit/i.test(j?.error?.message || "");
async function jobIG(D: any, a: (typeof ACCTS)[0], from = "") {
  const tk = (Deno.env.get("META_TOKEN") || "").replace(/\s+/g, "");
  const since = TEN_Y(), rows: any[] = [], seen = new Set<string>();
  let after = from, lim = 100, partial: string | null = null, resumed = !!from;
  for (let pg = 0, tries = 0; pg < 80; pg++) {
    const media = `media${after ? `.after(${after})` : ""}.limit(${lim}){id,timestamp,media_type,media_product_type,like_count,comments_count,permalink,caption}`;
    const r = await fetch(`https://graph.facebook.com/v27.0/${IG_SELF}?` + new URLSearchParams({ fields: `business_discovery.username(${a.ig}){${media}}`, access_token: tk }));
    const j = await r.json();
    // 撞到每小時上限：重試只會再多算次數，直接停，記下 cursor 等下次
    if (!r.ok && IG_LIMIT(j)) { partial = "Instagram " + r.status + " " + (j.error?.message || ""); break; }
    if (!r.ok && from && after === from && !rows.length) { after = ""; from = ""; resumed = false; pg--; continue; }
    if (!r.ok) { if (++tries <= 3) { lim = Math.max(25, lim >> 1); pg--; await new Promise((ok) => setTimeout(ok, 1500)); continue; } partial = "Instagram " + r.status + " " + (j.error?.message || ""); break; }
    tries = 0;
    const b = j.business_discovery || {}, L = b.media?.data || [];
    let old = false, fresh = 0;
    for (const m of L) {
      if (Date.parse(m.timestamp) < since) { old = true; break; }
      if (seen.has(m.id)) continue; seen.add(m.id); fresh++;
      const cap = String(m.caption || "");
      rows.push({
        platform: "instagram", account_key: a.key, post_id: m.id, posted_at: m.timestamp, kind: m.media_product_type === "REELS" ? "REELS" : m.media_type,
        is_ad_est: false, likes: n(m.like_count), comments: n(m.comments_count), title: null, body: cap || null, tags: [], hashtags: tagsOf(cap),
        product_cat: catOf(cap), link: m.permalink || null, fetched_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      });
    }
    after = b.media?.paging?.cursors?.after || "";
    if (old || !after || !L.length || !fresh) { after = ""; break; }
  }
  // 翻滿 80 頁還沒到 10 年前：也算半途，下次從 cursor 接著抓
  if (!partial && after) partial = "翻滿 80 頁，下次接著抓";
  await upsert(D, "social_posts", rows, "platform,post_id");
  return { acct: a.key, posts: rows.length, partial, cursor: partial && after ? after : null, resumed };
}

// YouTube 留言：挑這個帳號還沒抓過留言、而且有留言的影片，每支拿第一頁（最多 100 則頂層留言）
async function jobCM(D: any, a: (typeof ACCTS)[0], limit: number) {
  const { data: posts, error } = await D.from("social_posts").select("post_id").eq("platform", "youtube").eq("account_key", a.key)
    .gt("comments", 0).is("comments_fetched_at", null).order("posted_at", { ascending: false }).limit(limit);
  if (error) throw new Error("social_posts " + error.message);
  let n0 = 0, done = 0;
  for (const p of posts || []) {
    let j: any;
    try { j = await yt("commentThreads", { part: "snippet,replies", videoId: p.post_id, maxResults: "100", order: "relevance", textFormat: "plainText" }); }
    // 額度用完（quota）就停，下次排程再接著抓，不能把影片標成已抓；其他 403／404（關閉留言、私人、已刪除）才標成已抓、跳過
    catch (e) { const m = String(e); if (/quota/i.test(m)) break; if (/YouTube 40[34]/.test(m)) { await D.from("social_posts").update({ comments_fetched_at: new Date().toISOString() }).eq("platform", "youtube").eq("post_id", p.post_id); continue; } throw e; }
    const rows: any[] = [];
    for (const t of j.items || []) {
      const c = t.snippet.topLevelComment.snippet;
      const who = c.authorChannelId?.value || c.authorDisplayName || "";
      const replied = (t.replies?.comments || []).some((r: any) => r.snippet?.authorChannelId?.value === a.yt);
      rows.push({ platform: "youtube", post_id: p.post_id, comment_id: t.snippet.topLevelComment.id, commenter_code: who ? await hmac(who) : null, body: c.textDisplay, posted_at: c.publishedAt, likes: c.likeCount ?? 0, replied, sentiment: senti(c.textDisplay || ""), topic: topicOf(c.textDisplay || ""), fetched_at: new Date().toISOString() });
    }
    await upsert(D, "social_comments", rows, "platform,comment_id");
    await D.from("social_posts").update({ comments_fetched_at: new Date().toISOString() }).eq("platform", "youtube").eq("post_id", p.post_id);
    n0 += rows.length; done++;
  }
  return { acct: a.key, videos: done, comments: n0 };
}

// YouTube 全部留言（12/20 K.Y.「每支影片所有留言都要」）：翻完 commentThreads 所有頁，回覆超過 5 則再用 comments.list 補齊。
// 回覆存成一列、parent_id 填頂層留言 id（頂層留言 parent_id 是 null，分析時可只看頂層）。抓齊才標 comments_full_at；
// 額度用完或這次時間到就停，下次排程從同一支影片重抓（upsert 不會重複）。
async function jobFULL(D: any, limit: number) {
  const t0 = Date.now(), BUDGET = 45000, MAXROWS = 2500; // 每次少做一點、每分鐘跑，避免 WORKER_RESOURCE_LIMIT
  const { data: posts, error } = await D.from("social_posts").select("post_id,account_key").eq("platform", "youtube")
    .gt("comments", 0).is("comments_full_at", null).order("comments", { ascending: false }).limit(limit);
  if (error) throw new Error("social_posts " + error.message);
  let done = 0, n0 = 0, stop = "";
  const row = async (vid: string, c: any, id: string, parent: string | null, replied: boolean) => {
    const who = c.authorChannelId?.value || c.authorDisplayName || "";
    return { platform: "youtube", post_id: vid, comment_id: id, parent_id: parent, commenter_code: who ? await hmac(who) : null, body: c.textDisplay, posted_at: c.publishedAt, likes: c.likeCount ?? 0, replied, sentiment: senti(c.textDisplay || ""), topic: topicOf(c.textDisplay || ""), fetched_at: new Date().toISOString() };
  };
  for (const p of posts || []) {
    if (Date.now() - t0 > BUDGET || n0 > MAXROWS) { stop = "time"; break; }
    const owner = ACCTS.find((x) => x.key === p.account_key)?.yt;
    const rows: any[] = [];
    let tok = "", complete = true, skip = false;
    try {
      do {
        if (Date.now() - t0 > BUDGET) { complete = false; stop = "time"; break; }
        const j = await yt("commentThreads", { part: "snippet,replies", videoId: p.post_id, maxResults: "100", order: "time", textFormat: "plainText", ...(tok ? { pageToken: tok } : {}) });
        for (const t of j.items || []) {
          let reps: any[] = t.replies?.comments || [];
          const total = t.snippet.totalReplyCount || 0;
          if (total > reps.length) {
            reps = []; let rt = "";
            do {
              const r = await yt("comments", { part: "snippet", parentId: t.id, maxResults: "100", textFormat: "plainText", ...(rt ? { pageToken: rt } : {}) });
              reps.push(...(r.items || [])); rt = r.nextPageToken || "";
            } while (rt);
          }
          const replied = reps.some((r: any) => r.snippet?.authorChannelId?.value === owner);
          rows.push(await row(p.post_id, t.snippet.topLevelComment.snippet, t.snippet.topLevelComment.id, null, replied));
          for (const r of reps) rows.push(await row(p.post_id, r.snippet, r.id, t.id, false));
        }
        tok = j.nextPageToken || "";
      } while (tok);
    } catch (e) {
      const m = String(e);
      if (/quota/i.test(m)) { complete = false; stop = "quota"; }
      else if (/YouTube 40[34]/.test(m)) { skip = true; }
      else throw e;
    }
    if (rows.length) await upsert(D, "social_comments", rows, "platform,comment_id");
    n0 += rows.length;
    if (complete || skip) {
      const now = new Date().toISOString();
      await D.from("social_posts").update({ comments_full_at: now, comments_fetched_at: now }).eq("platform", "youtube").eq("post_id", p.post_id);
      done++;
    }
    if (stop) break;
  }
  const { count } = await D.from("social_posts").select("post_id", { count: "exact", head: true }).eq("platform", "youtube").gt("comments", 0).is("comments_full_at", null);
  return { acct: "_", videos: done, comments: n0, left: count, stop: stop || null };
}

// 補分類：把還沒有情緒的留言用規則補上（一次最多 limit 則）
async function jobCLS(D: any, limit: number) {
  const { data, error } = await D.from("social_comments").select("id,body").is("sentiment", null).limit(limit);
  if (error) throw new Error("social_comments " + error.message);
  for (const r of data || []) await D.from("social_comments").update({ sentiment: senti(r.body || ""), topic: topicOf(r.body || "") }).eq("id", r.id);
  return { acct: "_", classified: (data || []).length };
}

Deno.serve(async (req) => {
  const D = db();
  const { data: cfg } = await D.rpc("social_collect_cfg");
  const key = cfg?.key, salt = cfg?.salt;
  if (!key || !salt || req.headers.get("x-collect-key") !== key) return new Response(JSON.stringify({ error: "不開放" }), { status: 403 });
  SALT = salt;
  const u = new URL(req.url), job = u.searchParams.get("job") || "yt", limit = Math.min(500, +(u.searchParams.get("limit") || 150));
  if (job === "cls") return new Response(JSON.stringify({ ok: true, job, ...(await jobCLS(D, limit)) }), { headers: { "Content-Type": "application/json" } });
  if (job === "full") {
    try {
      const out = await jobFULL(D, limit);
      await D.from("social_collect_log").upsert({ job, account_key: "_", at: new Date().toISOString(), result: { ...out, quota: QUOTA } }, { onConflict: "job,account_key" });
      return new Response(JSON.stringify({ ok: true, job, ...out, quota: QUOTA }), { headers: { "Content-Type": "application/json" } });
    } catch (e) {
      await D.from("social_collect_log").upsert({ job, account_key: "_", at: new Date().toISOString(), result: { error: String((e as any)?.message || e), quota: QUOTA } }, { onConflict: "job,account_key" });
      return new Response(JSON.stringify({ ok: false, job, error: String((e as any)?.message || e), quota: QUOTA }), { status: 500 });
    }
  }
  let acct = u.searchParams.get("acct") || "next";
  const pool = ACCTS.filter((a) => (job === "ig" ? a.ig : a.yt));
  const { data: log } = await D.from("social_collect_log").select("account_key,at,result").eq("job", job);
  const last = new Map((log || []).map((r: any) => [r.account_key, Date.parse(r.at)]));
  const half = new Set((log || []).filter((r: any) => r.result?.partial).map((r: any) => r.account_key));
  const cur = new Map((log || []).filter((r: any) => r.result?.partial && r.result?.cursor).map((r: any) => [r.account_key, String(r.result.cursor)]));
  if (acct === "next") {
    // IG：半途停下而且停下超過 50 分鐘的帳號先抓（排程每小時一次，Meta 上限以一小時計）；有 cursor 的接著抓，12/27 前停下的沒有 cursor，從頭重抓一次
    const ready = job === "ig" ? pool.filter((x) => half.has(x.key) && Date.now() - (last.get(x.key) || 0) > 50 * 6e4) : [];
    // 其他：挑最久沒抓的帳號（social_collect_log 記錄每個帳號每種工作最後一次）
    acct = [...(ready.length ? ready : pool)].sort((x, y) => (last.get(x.key) || 0) - (last.get(y.key) || 0))[0].key;
  }
  const a = pool.find((x) => x.key === acct);
  if (!a) return new Response(JSON.stringify({ error: "沒有這個帳號" }), { status: 400 });
  try {
    const out = job === "ig" ? await jobIG(D, a, cur.get(a.key) || "") : job === "cm" ? await jobCM(D, a, limit) : await jobYT(D, a);
    await D.from("social_collect_log").upsert({ job, account_key: a.key, at: new Date().toISOString(), result: { ...out, quota: QUOTA } }, { onConflict: "job,account_key" });
    return new Response(JSON.stringify({ ok: true, job, ...out, quota: QUOTA }), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    await D.from("social_collect_log").upsert({ job, account_key: a.key, at: new Date().toISOString(), result: { error: String((e as any)?.message || e), quota: QUOTA } }, { onConflict: "job,account_key" });
    return new Response(JSON.stringify({ ok: false, job, acct: a.key, error: String((e as any)?.message || e) }), { status: 500 });
  }
});
