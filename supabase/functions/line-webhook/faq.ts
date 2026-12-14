import KB from "./kb.json" with { type: "json" };
// 揪居家 LINE 小幫手的常見問題：題庫與 App 揪揪共用（kb.json）；LINE 只用 ch 為 both／line 的題目，不寫全國電子
// k：同義詞（比對前會去掉空白與標點）；link：「#jjj」這類代表實用版頁面
// 12/14 S66：回答裡的 ⟦…⟧ 是紅字重點標記，比對前先拿掉，比對結果不變
export const plain = (s: string) => String(s || "").replace(/[⟦⟧]/g, "");
export const norm = (s: string) => plain(s).toLowerCase().replace(/[\s？?！!。，,、．.「」『』（）()~～:：;；"'”“]/g, "");
type F = { cat: string; q: string; a: string; k: string[]; link?: string; linkLabel?: string };
// 12/07 揪揪大腦合一：題庫改讀 kb.json（由 jiujujia/jiujiu-kb.json 經 tools/kb-sync.mjs 產生，與 App 揪揪同一份）
const raw: [string, string, string, string, string?, string?][] = (KB as { cat: string; q: string; a: string; k: string; link?: string; linkLabel?: string }[]).map((x) => [x.cat, x.q, x.a, x.k, x.link, x.linkLabel]);
export const FAQ: F[] = raw.map(([cat, q, a, k, link, linkLabel]) => ({ cat, q, a, k: k.split("、").map(norm).filter(Boolean), link, linkLabel }));

// 比對：同義詞依長度加分（「多久」「多少」這類泛用詞只算半分），再用字組（兩字一組）重疊度分出高下；
// 都對不上時回傳最接近的 3 題，讓使用者點選「您是不是想問」。
const WEAK = new Set(["多久", "多少", "怎麼", "可以", "什麼", "幾點", "時間", "安裝", "通知", "費用"].map(norm));
const bi = (s: string) => { const o = new Set<string>(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; };
const FB = FAQ.map((f) => bi(norm(f.q) + "|" + f.k.join("|")));
export function match(t: string) {
  const q = norm(t), qb = bi(q); let best: F | null = null, bs = 0;
  const near: [number, F][] = [];
  FAQ.forEach((f, i) => {
    let s = 0;
    for (const k of f.k) if (k && q.includes(k)) s += WEAK.has(k) ? 0.5 : k.length;
    let ov = 0; qb.forEach((b) => { if (FB[i].has(b)) ov++; });
    s += ov * 0.5;
    near.push([ov, f]);
    if (s > bs) { bs = s; best = f; }
  });
  near.sort((a, b) => b[0] - a[0]);
  return { f: bs >= 2 ? best : null, s: bs, near: near.filter((x) => x[0] >= 2).slice(0, 3).map((x) => x[1].q) };
}
