// 揪居家｜五子登科官方帳號的自動回覆（Messaging API webhook）
// 圖文選單（拼圖）12 個按鈕（S70：後關心只留產品售後；夜間關懷與長輩關懷移到擴展期）、自己打字提問、加好友，都由這裡回答；回不出來的問題記下來，並幫已綁定的家庭轉給門市店員。
// 12/08 使用者：官方帳號改接 Demo 版（按鈕都開 Demo 的示範帳號清單、綁定走 Demo 6 碼）；已綁實用版的帳號仍照真實資料回覆（第三階段用）。
// 金鑰只從 Supabase secrets 讀：LINE_OA_CHANNEL_ID、LINE_OA_CHANNEL_SECRET（驗簽、換短效存取權杖）。
// LINE 訊息一律寫「揪居家／五子登科」，不寫全國電子；不放地址、平面圖、作息細節（R15）。
import { createClient } from "npm:@supabase/supabase-js@2";
import { FAQ, match, plain } from "./faq.ts";

const BASE = "https://ky0126.github.io/Innovation-Design/jiujujia/app.html?demo=1"; // 按鈕加 &to=<頁面>：選示範帳號登入後直接開對應的頁（app.html 的 deepLink）
const RED = "#C8003A";
const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false }, db: { schema: "jjj" } });

// ── LINE ──
async function verify(body: string, sig: string | null) {
  const sec = Deno.env.get("LINE_OA_CHANNEL_SECRET"); if (!sec || !sig) return false;
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(sec), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(body)));
  return btoa(String.fromCharCode(...mac)) === sig;
}
let tokCache: { t: string; exp: number } | null = null;
async function token(): Promise<string | null> {
  if (tokCache && tokCache.exp > Date.now()) return tokCache.t;
  const id = Deno.env.get("LINE_OA_CHANNEL_ID"), sec = Deno.env.get("LINE_OA_CHANNEL_SECRET");
  if (!id || !sec) return null;
  const r = await fetch("https://api.line.me/v2/oauth/accessToken", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: sec }) });
  if (!r.ok) return null;
  const j = await r.json(); tokCache = { t: j.access_token, exp: Date.now() + (Math.min(j.expires_in || 3600, 86400) - 300) * 1000 };
  return tokCache.t;
}
async function reply(rt: string, messages: unknown[]) {
  const t = await token(); if (!t) return false;
  const r = await fetch("https://api.line.me/v2/bot/message/reply", { method: "POST", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ replyToken: rt, messages: messages.slice(0, 5) }) });
  if (!r.ok) console.error("reply", r.status, await r.text());
  return r.ok;
}

// ── 訊息格式 ──
const QR = (labels: string[]) => ({ items: labels.slice(0, 13).map((l) => ({ type: "action", action: { type: "message", label: l.slice(0, 20), text: l } })) });
const MAIN_QR = ["居家診斷", "費用", "會不會裝鏡頭", "維修與安裝", "家電檔案", "找真人"];
const text = (t: string, qr = MAIN_QR) => ({ type: "text", text: t, quickReply: QR(qr) });
// 12/07 S21：AI 一律是揪揪——常見問題的回答以揪揪署名（Messaging API 單則訊息換名稱與頭像）；推播與選單仍是官方帳號頭貼
const JJ = { name: "揪揪｜AI 顧問", iconUrl: "https://ky0126.github.io/Innovation-Design/jiujujia/home/jiujiu_ai.png" };
const asJJ = (m: Record<string, unknown>) => ({ ...m, sender: JJ });
type Btn = { label: string; uri?: string; text?: string; primary?: boolean };
// 12/14 S66：⟦…⟧ 包住的重點變紅字粗體（#C8003A），其餘維持一般內文色（#555555）；標題與 altText 會拿掉標記
const rich = (x: string) => {
  const parts = x.split(/⟦([^⟧]*)⟧/);
  const spans = parts.map((p, i) => (p ? (i % 2 ? { type: "span", text: p, color: RED, weight: "bold" } : { type: "span", text: p, color: "#555555" }) : null)).filter(Boolean);
  return { type: "text", text: plain(x), size: "sm", wrap: true, color: "#555555", ...(parts.length > 1 ? { contents: spans } : {}) };
};
function card(alt: string, title: string, body: string | string[], btns: Btn[], qr = MAIN_QR) {
  alt = plain(alt); title = plain(title);
  const lines = Array.isArray(body) ? body : [body];
  return {
    type: "flex", altText: alt.slice(0, 300), quickReply: QR(qr),
    contents: {
      type: "bubble",
      body: { type: "box", layout: "vertical", spacing: "sm", contents: [
        { type: "text", text: title, weight: "bold", size: "md", wrap: true, color: "#222222" },
        ...lines.map(rich),
      ] },
      footer: { type: "box", layout: "vertical", spacing: "sm", contents: [
        ...btns.map((b) => ({ type: "button", style: b.primary === false ? "secondary" : "primary", ...(b.primary === false ? {} : { color: RED }), height: "sm",
          action: b.uri ? { type: "uri", label: b.label, uri: b.uri } : { type: "message", label: b.label, text: b.text || b.label } })),
        { type: "text", text: "揪居家｜五子登科", size: "xxs", color: "#8C959F" },
      ] },
    },
  };
}
const TO = new Set(["b1", "ch", "svp", "wall", "b4", "pl", "shop", "lineo", "m2", "hf"]);
const app = (to = "") => (TO.has(to) ? `${BASE}&to=${to}` : BASE);
const DEMO_BIND = { label: "在 Demo 綁定 LINE", text: "會員綁定", primary: false };

// ── 使用者（LINE 登入過實用版的家庭） ──
type Who = { uid: string; name: string; hid: number | null; h: any; role: string } | null;
async function who(sb: ReturnType<typeof db>, lineId: string): Promise<Who> {
  const { data: p } = await sb.from("profiles").select("id, display_name, role").eq("line_user_id", lineId).maybeSingle();
  if (!p) return null;
  const { data: m } = await sb.from("members").select("household_id").eq("user_id", p.id).order("household_id").limit(1);
  let h = null; if (m && m.length) ({ data: h } = await sb.from("households").select("id, elder_name, store, phase").eq("id", m[0].household_id).maybeSingle());
  return { uid: p.id, name: p.display_name || "", hid: h ? h.id : null, h, role: p.role || "family" };
}
const PHASE = ["還沒開始評估", "已預約門市諮詢", "門市店員在準備方案", "方案已確認，等待安裝", "已安裝，關懷中"];
const tw = (iso: string | null) => { if (!iso) return ""; const d = new Date(new Date(iso).getTime() + 8 * 3600e3); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };
const slotLabel = (s: string | null) => { if (!s) return "待排定"; const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(s); if (!m) return s; const wd = "日一二三四五六"[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()]; return `${+m[2]}/${+m[3]}（${wd}）${m[4]}`; };
const DEMO_INSTALL = card("示範｜林媽媽家的安裝進度與報修", "示範｜林媽媽家的安裝進度與報修", ["門市諮詢：高雄民族店", "方案：林媽媽 12/01 本人確認，揪夜安組合包｜夜燈＋防滑＋扶手組＋斜坡墊、把手，⟦一次付清 9,399 元，不收月費⟧", "到府安裝：第 7 天吳師傅、陳師傅到府，林媽媽逐區驗收完成", "保固：揪夜安組合包⟦設備保固 5 年⟧、⟦師傅施工保固 1 年⟧，保固內正常使用下故障由綁定門市免費處理", "報修：在家電檔案按「線上報修」，進度在「線上報修清單」追蹤；夜燈不亮輸入「找真人」", "在 Demo 用「示範時間」切換第 1、7、30 天與半年後，可以看每個階段"], [{ label: "打開揪居家 Demo", uri: app("svp") }, { label: "家電檔案與報修", text: "家電檔案", primary: false }]);
const NEED_HH = card("先建立長輩家", "還沒有長輩家", ["登入後先建立長輩家，或用家人給的邀請碼加入。"], [{ label: "建立或加入長輩家", uri: app("m2") }]);

// ── 圖文選單 12 格 ──
const STORES = [
  ["Digital City 高雄民族店", "有揪居家情境角，可以實際走一次夜燈動線", "10:30、14:00、16:30、19:00"],
  ["Digital City 高雄澄清店", "每月社區健檢日，可順便諮詢長輩居家安全", "11:00、15:00、19:30"],
  ["Digital City 高雄三民中華店", "校園大使合作門市，學生可陪長輩一起來", "10:00、14:30、18:30"],
];
async function tile(sb: ReturnType<typeof db>, k: string, u: Who): Promise<unknown[] | null> {
  switch (k) {
    case "居家診斷": {
      if (u && u.hid) {
        const { data: a } = await sb.from("assessments").select("lights, created_at").eq("household_id", u.hid).order("id", { ascending: false }).limit(1);
        if (a && a.length && a[0].lights) {
          const L = a[0].lights as [string, string, string][], red = L.filter((x) => x[1] === "r"), yel = L.filter((x) => x[1] === "y");
          return [card("居家診斷結果", `${u.h.elder_name}家｜最近一次評估 ${tw(a[0].created_at)}`, [`紅燈 ${red.length} 處、黃燈 ${yel.length} 處`, ...[...red, ...yel].slice(0, 4).map((x) => `・${x[0]}：${x[2]}`)], [{ label: "看完整結果與改善方式", uri: app("b1") }, { label: "預約門市免費諮詢", text: "預約門市", primary: false }])];
        }
      }
      return [card("免費居家診斷", "免費居家診斷｜約 10 分鐘", ["用手機 AR 量走道寬、浴室門檻、床到浴室的距離，再回答 5 題生活習慣，就會看到每個空間的紅黃綠燈。", "iPhone 可拍一張旁邊放了尺的照片換算；只存數字，不存影像。"], [{ label: "開始居家診斷", uri: app("b1") }])];
    }
    case "長輩關懷": return [card("長輩關懷", "長輩關懷｜擴展期規劃", ["夜間關懷（燈光與語音詢問長輩、通知家人）是擴展期規劃，會與保全夥伴一起推出，⟦試點不提供⟧。", "試點先把產品做好：居家診斷、安裝、保固、保養清洗與報修。"], [{ label: "看家電檔案", text: "家電檔案" }, { label: "找真人", text: "找真人", primary: false }])];
    case "維修與安裝": {
      if (!u) return [DEMO_INSTALL];
      if (!u.hid) return [NEED_HH];
      const [{ data: bk }, { data: pl }] = await Promise.all([
        sb.from("bookings").select("kind, status, slot_start, store").eq("household_id", u.hid).neq("status", "已取消").order("id", { ascending: false }).limit(5),
        sb.from("plans").select("status, monthly, one_time").eq("household_id", u.hid).in("status", ["待確認", "已確認"]).order("id", { ascending: false }).limit(1),
      ]);
      const ph = u.h.phase || 0, lines = [`目前階段：${PHASE[Math.min(ph, 4)]}`];
      const c = (bk || []).find((b: any) => b.kind === "門市諮詢"), ins = (bk || []).find((b: any) => b.kind === "到府安裝");
      if (c) lines.push(`門市諮詢：${slotLabel(c.slot_start)}｜${String(c.store || "").replace("Digital City ", "")}｜${c.status}`);
      if (pl && pl.length) lines.push(`方案：${pl[0].status}｜${Number(pl[0].monthly) > 0 ? `月費 ${pl[0].monthly} 元、` : ""}一次 ${pl[0].one_time} 元`);
      if (ins) lines.push(`到府安裝：${ins.status}${ins.slot_start ? "｜" + slotLabel(ins.slot_start) : ""}`);
      if (!c && !ins && !(pl && pl.length)) lines.push("還沒有預約或方案，可以先做居家診斷。");
      lines.push("保固：揪夜安組合包⟦設備保固 5 年⟧、⟦師傅施工保固 1 年⟧，保固內正常使用下故障由綁定門市免費處理。", "報修：在家電檔案按「線上報修」，進度在「線上報修清單」追蹤；夜燈不亮輸入「找真人」，門市店員會安排師傅。");
      return [card("維修與安裝", `${u.h.elder_name}家｜維修與安裝`, lines, [{ label: "看完整進度", uri: app("svp") }, { label: "家電檔案與報修", text: "家電檔案", primary: false }])];
    }
    case "揪心願": return [card("揪心願", "揪心願｜一起拼出想要的照顧小物", ["把「希望長輩家有什麼」拼成作品，30 天內 20 戶、90 天內 50 戶、累積 100 戶共鳴就進入每季審查，通過後開放預購。", "訂閱該場域方案的家庭可以按「我也需要」，其他人可以先追蹤。"], [{ label: "去拼一個作品", uri: app("wall") }, { label: "作品達 100 戶之後呢？", text: "作品達到 100 戶之後呢？", primary: false }])];
    case "預約門市": {
      if (u && u.hid) {
        const { data: c } = await sb.from("bookings").select("slot_start, store, status").eq("household_id", u.hid).eq("kind", "門市諮詢").in("status", ["待指派", "已指派"]).order("id", { ascending: false }).limit(1);
        if (c && c.length) return [card("已預約門市諮詢", "您已預約門市諮詢", [`${slotLabel(c[0].slot_start)}｜${c[0].store}`, `狀態：${c[0].status}（門市店員會在前一天用 LINE 跟您確認）`], [{ label: "改時間或取消", uri: app("b4") }])];
      }
      return [card("預約門市免費諮詢", "預約門市免費諮詢", ["做完居家診斷後就能預約，門市店員會帶著結果跟您討論改善方式。", ...STORES.map((s) => `・${s[0].replace("Digital City ", "")}：${s[2]}`)], [{ label: "預約門市諮詢", uri: app("b4") }, { label: "門市資訊", text: "查詢門市", primary: false }])];
    }
    case "揪揪客服": return [asJJ(text("嗨，我是揪揪，揪居家的 AI 顧問。可以直接打字問我，例如：\n・揪夜安組合包多少錢？\n・會不會裝鏡頭？\n・長輩不同意可以裝嗎？\n・安裝要多久？\n・家電壞了怎麼報修？\n回答不了的，我會幫您轉給門市店員。\n要找真人，輸入「找真人」，我幫您轉給門市店員。", ["揪夜安組合包多少錢？", "會不會裝鏡頭？", "長輩不同意可以安裝嗎？", "安裝要多久？", "家電壞了怎麼報修？", "找真人"]))];
    case "家電檔案": {
      if (u && u.hid) {
        const { data: dv } = await sb.from("devices").select("name, years, warranty, warn").eq("household_id", u.hid).order("id").limit(6);
        const L = dv || [];
        return [card("家電檔案", `${u.h.elder_name}家｜家電檔案`, L.length ? [...L.map((d: any) => `・${d.name}${d.warranty ? "｜保固：" + d.warranty : ""}${d.warn ? "｜" + d.warn : ""}`), "保固快到期會提醒；壞了在家電檔案按「線上報修」。"] : ["還沒有家電資料；師傅安裝揪夜安設備後，會自動建立家電檔案與保固。"], [{ label: "看家電檔案", uri: app("hf") }, { label: "預約保養清洗", text: "保養清洗", primary: false }])];
      }
      return [card("示範｜家電檔案", "示範｜家電檔案", ["把家裡的家電與揪夜安設備記在一起：品牌型號、使用年數、⟦保固到期日⟧、保養與維修紀錄。", "揪夜安組合包⟦設備保固 5 年⟧、⟦師傅施工保固 1 年⟧，保固到期前會提醒，壞了可以在檔案裡直接報修。"], [{ label: "看家電檔案", uri: app("hf") }, { label: "預約保養清洗", text: "保養清洗", primary: false }])];
    }
    case "保養清洗": {
      const lines = ["冷氣、洗衣機等家電可以預約到府保養清洗：在家電檔案按「預約保養」，門市會確認時段並安排師傅。", "到保養時間前，揪居家會提醒；保養紀錄也會記在家電檔案。", "實際費用與時段以門市確認為準（提案示意）。"];
      if (u && u.hid) {
        const { data: dv } = await sb.from("devices").select("name, warn").eq("household_id", u.hid).not("warn", "is", null).limit(3);
        for (const d of (dv || []) as any[]) lines.unshift(`・${d.name}：${d.warn}`);
      }
      return [card("保養清洗", "保養清洗", lines, [{ label: "到家電檔案預約", uri: app("hf") }, { label: "找真人", text: "找真人", primary: false }])];
    }
    case "門市型錄": return [card("方案型錄", "揪居家方案型錄", ["揪夜安｜夜燈組 ⟦3,399 元⟧", "揪夜安｜夜燈＋防滑組 ⟦5,299 元⟧（主推）", "揪夜安｜夜燈＋防滑＋扶手組 ⟦6,799 元⟧", "師傅到府設定費⟦免收⟧，一次付清、⟦不收月費⟧", "也可 24 期 0 利率以租代買：每月 149／229／289 元，免押金、期滿設備歸您", "揪全家全屋套餐（擴展期開放）一次付清 11,499 元，或每月 479 元 × 24 期（示範）", "正式金額以門市店員送出的正式報價為準。"], [{ label: "先做免費居家診斷", uri: app("b1") }, { label: "設定費怎麼算？", text: "設定費怎麼算？", primary: false }])];
    case "查詢門市": return [card("試辦門市", "揪居家試辦門市（高雄）", STORES.map((s) => `・${s[0]}：${s[1]}；可預約 ${s[2]}`), [{ label: "預約門市免費諮詢", uri: app("b4") }])];
    case "線上購物": return [card("線上購物", "線上購物", ["在揪居家的「線上購物」可以買夜燈、止滑墊、扶手等照顧小物，大型家電由師傅到府安裝。", "訂單和保固都在會員中心查得到。"], [{ label: "去逛逛", uri: app("shop") }])];
    // 12/22 使用者「都以高雄民族店為主」：一日小師傅只在高雄民族店（STORES 是試辦門市清單，不動）
    case "好康活動": return [card("好康活動", "好康活動", ["冬季親子活動「一日小師傅」：2027/01/09～01/24，高雄民族店；報名費 ⟦$399⟧，當天送 ⟦$399 折價券⟧（限揪夜安組合包、90 天）。", "居家診斷與門市諮詢⟦免費⟧", "揪夜安組合包師傅到府設定費⟦免收⟧，可 24 期 0 利率以租代買"], [{ label: "先做免費居家診斷", uri: app("b1") }, { label: "親子活動怎麼報名？", text: "冬季親子活動「一日小師傅」是什麼？", primary: false }])];
    case "App 下載": return [card("不用下載", "揪居家不用下載 App", ["用手機瀏覽器打開就能用，示範帳號點一下就能登入。", "想放在桌面：iPhone 用 Safari 的「分享 › 加入主畫面」；Android 用 Chrome 的「⋮ › 加到主畫面」。"], [{ label: "打開揪居家", uri: app() }])];
    case "會員綁定": {
      if (u) return [text(`您已綁定揪居家（${u.name || "會員"}）${u.hid ? "，長輩家：" + u.h.elder_name + "家" : "，還沒有長輩家"}。`, ["維修與安裝", "家電檔案", "居家診斷", "找真人"])];
      return [card("在 Demo 綁定 LINE", "在 Demo 綁定 LINE", ["按下方按鈕，選陳小姐登入，就會打開綁定頁，把 6 碼傳到這裡就完成。", "之後在 Demo 裡門市送報價、施工完成，都會傳到這裡。"], [{ label: "打開綁定頁", uri: app("lineo") }])];
    }
  }
  return null;
}
const TILES = ["居家診斷", "家電檔案", "維修與安裝", "揪心願", "預約門市", "揪揪客服", "保養清洗", "好康活動", "門市型錄", "查詢門市", "線上購物", "會員綁定"];
const ALIAS: [RegExp, string][] = [
  [/^(診斷|評估|免費評估|居家評估|ar|AR|量測|開始)$/, "居家診斷"], [/^(關懷|長輩|爸媽|昨晚|長輩關懷|夜間關懷)$/, "長輩關懷"], [/^(進度|安裝|施工進度|我的進度|查進度|安裝進度|維修保固)$/, "維修與安裝"], [/^(家電|家電檔案|保固到期|我的家電)$/, "家電檔案"], [/^(保養|清洗|冷氣清洗|保養清洗|洗冷氣)$/, "保養清洗"],
  [/^(心願|拼圖|作品)$/, "揪心願"], [/^(預約|諮詢|約時間)$/, "預約門市"], [/^(AI|ai|問問題|小幫手|揪問|揪問 AI)$/, "揪揪客服"], [/^(保固|維修|報修)$/, "維修與安裝"], [/^(折價券|活動|好康)$/, "好康活動"], [/^(型錄|方案|方案介紹)$/, "門市型錄"],
  [/^(門市|門市地址|地點|分店)$/, "查詢門市"], [/^(購物|買東西|商城)$/, "線上購物"], [/^(優惠|優惠券|折扣)$/, "好康活動"], [/^(下載|app|APP)$/, "App 下載"], [/^(綁定|登入|會員)$/, "會員綁定"],
  // 已綁定的家庭最常問「我家現在怎樣」：直接回真實資料
  [/(什麼時候來|何時來|哪天來|到哪了|進度如何|進度到哪|裝好了沒|排到了嗎|報價單在哪|方案確認了嗎)/, "維修與安裝"],
  [/(改預約|取消預約|預約.*(改|取消|換時間)|我預約的)/, "預約門市"],
  [/(昨晚|昨天晚上|今天早上).*(還好|怎樣|有沒有事|平安)|爸媽還好嗎|媽還好嗎|爸還好嗎|有沒有異常/, "長輩關懷"],
  [/(我家|爸媽家|我媽家|我爸家).*(診斷|評估|紅燈|結果)|診斷結果|評估結果/, "居家診斷"],
];

// ── 自由提問：常見問題比對（同義詞加權）＋小對話 ──
function smalltalk(t: string): unknown[] | null {
  if (/^(嗨|hi|hello|哈囉|你好|您好|安安|早安|午安|晚安)[!！~～。]*$/i.test(t)) return [text("您好，我是揪揪，揪居家的 AI 顧問。想了解什麼呢？可以點下面的按鈕，或直接打字問我。")];
  if (/^(謝謝|感謝|謝啦|thanks|thank you|3q|好的|好|ok|OK|了解|知道了)[!！~～。]*$/i.test(t)) return [text("不客氣，有問題隨時問我 😊")];
  if (/^(我很好|長輩很好|平安)$/.test(t)) return [text("收到。夜間關懷（長輩按「我很好」讓家人放心）是擴展期規劃，試點不提供；有需要可以輸入「找真人」。", ["家電檔案", "找真人"])];
  if (/(笨|爛|沒用|聽不懂|答非所問|白痴)/.test(t)) return [text("抱歉沒幫上忙 🙏 換個說法再問一次，或輸入「找真人」，我轉給門市店員。", ["找真人", "揪揪客服", "居家診斷"])];
  if (/(天氣|股票|新聞|彩券|樂透|笑話|唱歌)/.test(t)) return [text("這題我幫不上忙，我只會回答揪居家、長輩居家安全和家電服務的問題喔。", ["揪居家是什麼？", "揪夜安組合包多少錢？", "會不會裝鏡頭？", "找真人"])];
  return null;
}
async function handoff(sb: ReturnType<typeof db>, u: Who, q: string) {
  if (!u || !u.hid) return [card("找真人", "轉給門市店員", ["示範期間不會真的轉給門市；試辦時會轉給您綁定門市的門市店員，1 個工作天內回覆。", "想先看門市店員怎麼接案，可以在 Demo 選王小明登入。"], [{ label: "打開揪居家 Demo", uri: app() }, { label: "查詢門市", text: "查詢門市", primary: false }])];
  const { data: dup } = await sb.from("requests").select("id").eq("household_id", u.hid).eq("kind", "聯絡門市店員").eq("status", "待處理").limit(1);
  if (!dup || !dup.length) await sb.from("requests").insert({ household_id: u.hid, user_id: u.uid, kind: "聯絡門市店員", note: ("LINE 提問：" + q).slice(0, 200) });
  return [text(`已幫您轉給${String(u.h.store || "綁定門市").replace("Digital City ", "")}的門市店員，1 個工作天內會用 LINE 或電話跟您聯絡。${dup && dup.length ? "（您之前的需求還在處理中，已一併轉達）" : ""}`, ["維修與安裝", "家電檔案", "居家診斷"])];
}

async function answer(sb: ReturnType<typeof db>, lineId: string, raw: string): Promise<{ msgs: unknown[]; intent: string; ok: boolean }> {
  const t = raw.trim().replace(/\s+/g, " ").slice(0, 300);
  // 12/07 S21：Demo 版綁定碼（6 碼，可有空白）。只記這個 LINE 的 userId，Demo 的家資料不上傳（C13）
  const dc = t.replace(/\s/g, "");
  if (/^\d{6}$/.test(dc)) {
    const { data: b } = await sb.from("demo_line_bind").select("code, line_user_id, created_at").eq("code", dc).maybeSingle();
    if (!b) return { msgs: [text("這組綁定碼找不到或已過期。請回到揪居家 Demo 的「揪居家｜五子登科」頁按「換一組」，再傳新的 6 碼。")], intent: "demo:bind-miss", ok: true };
    if (!b.line_user_id && Date.now() - new Date(b.created_at).getTime() > 10 * 60000) return { msgs: [text("這組綁定碼已超過 10 分鐘，請在 Demo 按「換一組」再傳一次。")], intent: "demo:bind-expired", ok: true };
    await sb.from("demo_line_bind").update({ line_user_id: lineId, bound_at: new Date().toISOString() }).eq("code", dc);
    return { msgs: [text("綁定好了！之後在揪居家 Demo 裡：門市送出報價、施工完成，都會傳到這裡。")], intent: "demo:bind", ok: true };
  }
  // 12/08：只有「已綁實用版且有長輩家」才回真實資料；登入過實用版但沒有長輩家的帳號（例如測試帳號）一律當成 Demo 使用者
  const u0 = await who(sb, lineId).catch(() => null), u = u0 && u0.hid ? u0 : null;
  let k = TILES.find((x) => x === t) || (ALIAS.find(([re]) => re.test(t)) || [])[1];
  if (/^(找真人|真人|客服|轉真人|聯絡顧問|找門市店員|門市店員)$/.test(t)) return { msgs: await handoff(sb, u, "（請門市店員聯絡我）"), intent: "handoff", ok: true };
  if (k) { const m = await tile(sb, k, u); if (m) return { msgs: m, intent: "tile:" + k, ok: true }; }
  const st = smalltalk(t); if (st) return { msgs: st.map((x) => asJJ(x as Record<string, unknown>)), intent: "smalltalk", ok: true };
  const m = match(t === "費用" ? "月費多少" : t);
  if (m.f) {
    const f = m.f, btns: Btn[] = f.link ? [{ label: f.linkLabel || "去看看", uri: f.link.startsWith("#") ? app(({ care: "ch" } as Record<string, string>)[f.link.slice(1)] || "") : f.link }] : [];
    const more = FAQ.filter((x) => x.cat === f.cat && x !== f).slice(0, 3).map((x) => x.q);
    return { msgs: [asJJ(card(f.q, f.q, f.a, btns, [...more, "找真人"]))], intent: "faq:" + f.q, ok: true };
  }
  if (m.near.length) return { msgs: [asJJ(text("這題我不太確定，您是不是想問：\n" + m.near.map((x) => "・" + x).join("\n") + "\n點下面的問題看答案；都不是的話，輸入「找真人」我幫您轉給門市店員。", [...m.near, "找真人"]))], intent: "near", ok: false };
  return { msgs: [asJJ(text("這題我還不太確定怎麼回答 🙏\n可以換個說法，或點下面的常見問題；要的話我幫您轉給門市店員。", ["揪夜安組合包多少錢？", "會不會裝鏡頭？", "安裝要多久？", "家電壞了怎麼報修？", "找真人"]))], intent: "unknown", ok: false };
}

// 12/16 S87：保養到期提醒（demo-push maint）的三顆按鈕。在 LINE 直接決定，寫 jjj.ai_suggestions（source s85_maint、demo=true），App 依綁定碼讀回
const SLOTS = ["12/20（六）下午", "12/21（日）上午", "12/22（一）晚上"];
async function s87(sb: ReturnType<typeof db>, lineId: string, data: string): Promise<{ msgs: unknown[]; intent: string }> {
  const p = new URLSearchParams(data), d = p.get("d") || "", slot = p.get("s") || "";
  const { data: b } = await sb.from("demo_line_bind").select("code").eq("line_user_id", lineId).order("bound_at", { ascending: false }).limit(1).maybeSingle();
  const rec = async (decision: string, fin: unknown = null) => {
    await sb.from("ai_suggestions").insert({ source: "s85_maint", kind: "保養到期建議", target: "客廳冷氣", value: { device: "客廳冷氣", last: "2025/11", slot: "12/20（六）上午", via: "line", code: b ? b.code : null, role: "family" }, reasons: ["上次清洗 13 個月前", "建議每 12 個月清洗"], decision, final_value: fin, decided_at: new Date().toISOString(), demo: true });
  };
  const done = ["家電檔案", "找真人"];
  if (d === "adopt") { await rec("adopt"); return { msgs: [asJJ(text("好的，已幫林媽媽家預約 12/20（六）上午 清洗客廳冷氣。\n高雄民族店會再打電話確認，App 裡也看得到這筆預約。", done))], intent: "s87:adopt" }; }
  if (d === "reject") { await rec("reject"); return { msgs: [asJJ(text("好，這台冷氣 30 天後再提醒你。", done))], intent: "s87:reject" }; }
  if (d === "slot" && SLOTS.includes(slot)) { await rec("modify", { slot }); return { msgs: [asJJ(text(`好的，改約 ${slot} 清洗客廳冷氣。\n高雄民族店會再打電話確認，App 裡也看得到這筆預約。`, done))], intent: "s87:slot" }; }
  // 換時間：下面跳出三個最近時段＋「其他日期」（開 App 選）
  return { msgs: [asJJ({ type: "text", text: "想約哪個時段？點下面選一個；都不行就打開 App 選別天。", quickReply: { items: [
    ...SLOTS.map((x) => ({ type: "action", action: { type: "postback", label: x.replace(/（.）/, " "), data: `s85=maint&d=slot&s=${encodeURIComponent(x)}`, displayText: x } })),
    { type: "action", action: { type: "uri", label: "其他日期", uri: app("m2") } },
  ] } })], intent: "s87:modify" };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  if (!(await verify(raw, req.headers.get("x-line-signature")))) return new Response("bad signature", { status: 401 });
  const body = JSON.parse(raw || "{}"), sb = db();
  for (const ev of body.events || []) {
    try {
      const lineId = ev.source && ev.source.userId; if (!lineId) continue;
      if (ev.type === "follow") {
        await sb.from("profiles").update({ is_friend: true }).eq("line_user_id", lineId);
        await reply(ev.replyToken, [card("歡迎加入揪居家", "歡迎加入揪居家｜五子登科", ["幫爸媽家做一次免費居家診斷，夜裡走到浴室更安心。", "點下方選單，或直接打字問我；在 Demo 綁定 LINE 後，門市報價、施工完成的通知都會傳到這裡。"], [{ label: "開始免費居家診斷", uri: app("b1") }, DEMO_BIND])]);
        continue;
      }
      if (ev.type === "unfollow") { await sb.from("profiles").update({ is_friend: false }).eq("line_user_id", lineId); continue; }
      let q = "";
      if (ev.type === "message" && ev.message.type === "text") q = ev.message.text;
      else if (ev.type === "postback") q = String(ev.postback.data || "").replace(/^q=/, "");
      else if (ev.type === "message") { await reply(ev.replyToken, [text("目前只看得懂文字訊息喔，可以打字問我，或點下方的按鈕。")]); continue; }
      if (ev.type === "postback" && /^s85=maint/.test(String(ev.postback.data || ""))) {
        const r = await s87(sb, lineId, String(ev.postback.data));
        await reply(ev.replyToken, r.msgs);
        await sb.from("bot_logs").insert({ line_user_id: lineId, text: String(ev.postback.data).slice(0, 300), intent: r.intent, answered: true });
        continue;
      }
      if (!q || /^tab=/.test(q)) continue;
      const r = await answer(sb, lineId, q);
      await reply(ev.replyToken, r.msgs);
      await sb.from("bot_logs").insert({ line_user_id: lineId, text: q.slice(0, 300), intent: r.intent, answered: r.ok });
    } catch (e) { console.error("line-webhook", e); }
  }
  return new Response("ok");
});

