// 五子登科 LINE OA 分頁圖文選單定義（S67 改版：先評估、再改善、後關心）；獨立成檔，單元測試可直接匯入
export const IMG = "https://raw.githubusercontent.com/KY0126/Innovation-Design/line-assets/";
export const W = 2500, H = 1724, TB = 236;

type Area = { bounds: { x: number; y: number; width: number; height: number }; action: Record<string, unknown> };
const msg = (x: number, y: number, width: number, height: number, text: string): Area => ({ bounds: { x, y, width, height }, action: { type: "message", label: text, text } });

export function cells(labels: string[]): Area[] {
  const ch = H - TB, rh = Math.floor(ch / 2), xs = [0, 833, 1666, 2500];
  return labels.map((text, i) => {
    const c = i % 3, r = Math.floor(i / 3);
    return msg(xs[c], TB + r * rh, xs[c + 1] - xs[c], r ? ch - rh : rh, text);
  });
}
export function tabs(): Area[] {
  return [
    { bounds: { x: 0, y: 0, width: 1250, height: TB }, action: { type: "richmenuswitch", richMenuAliasId: "tab-jjj", data: "tab=jjj" } },
    { bounds: { x: 1250, y: 0, width: 1250, height: TB }, action: { type: "richmenuswitch", richMenuAliasId: "tab-deals", data: "tab=deals" } },
  ];
}
// 揪居家頁：左大格「居家診斷」，右側 2×2，底部一條「揪揪客服」
export function jjjButtons(): Area[] {
  return [
    msg(0, 236, 1000, 1488, "居家診斷"), msg(1000, 236, 750, 619, "預約門市"), msg(1750, 236, 750, 619, "安裝進度"),
    msg(1000, 855, 750, 619, "長輩關懷"), msg(1750, 855, 750, 619, "維修保固"), msg(1000, 1474, 1500, 250, "揪揪客服"),
  ];
}
export const DEALS_LABELS = ["好康活動", "揪心願", "門市型錄", "查詢門市", "線上購物", "會員綁定"];
export const MENUS = [
  { alias: "tab-jjj", name: "wzdk-tab-jjj", img: "tab_jjj_v2.jpg", buttons: jjjButtons() },
  { alias: "tab-deals", name: "wzdk-tab-deals", img: "tab_deals_v2.jpg", buttons: cells(DEALS_LABELS) },
];
