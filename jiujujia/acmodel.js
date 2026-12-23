// 揪居家｜壁掛冷氣 3D 模型（three.js，照規格尺寸，單位公尺）
// 線上購物「3D 看看」「AR 放現場」共用；外觀為依規格自建的近似模型，正式版沿用「AR 家的魔法秀」模型（需全國電子授權）。
// buildAC(THREE, [寬, 高, 深] cm) 回傳 Group：原點在機身背板中心，+Z 朝前（出風口朝前下方）。
export function buildAC(THREE, size = [82, 30, 24]) {
  const [w, h, d] = size.map((v) => v / 100), r = Math.min(h, d) * 0.22;
  const g = new THREE.Group(); g.name = 'ac';
  const white = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.35, metalness: 0 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.7 });
  const flapM = new THREE.MeshStandardMaterial({ color: 0xe4e1db, roughness: 0.4 });
  // 側面輪廓（深 × 高）圓角矩形，沿寬度擠出
  const s = new THREE.Shape(), x0 = 0, x1 = d, y0 = -h / 2, y1 = h / 2;
  s.moveTo(x0, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0, y1); s.lineTo(x0, y0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 5, curveSegments: 10 });
  geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2); // 擠出方向改成 X（寬），輪廓的深度改成 +Z
  const body = new THREE.Mesh(geo, white); body.castShadow = true; g.add(body);
  // 面板分割線、出風口、導風板、指示燈
  const line = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, 0.003, 0.002), dark); line.position.set(0, h * 0.02, d + 0.0125); g.add(line);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.004, d * 0.45), dark); vent.position.set(0, -h / 2 - 0.0105, d * 0.62); g.add(vent);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(w - 0.11, 0.006, d * 0.38), flapM); flap.position.set(0, -h / 2 - 0.016, d * 0.66); flap.rotation.x = -0.12; g.add(flap);
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.003, 12), new THREE.MeshBasicMaterial({ color: 0x46d27a })); led.position.set(w / 2 - 0.08, -h * 0.28, d + 0.0126); g.add(led);
  g.userData.size = size;
  return g;
}

// ---------- AR 放現場「白牆也能放」的純數學（S54 E1 第三版；單位公尺，點用 {x,y,z}，不依賴 three.js，好測試） ----------
// 牆腳點 B、牆面朝向 N（水平、指向使用者）、沿牆水平方向 SD；冷氣中心沿牆位置 x、離地 bottom（機身下緣）。
export const ARW = {
  GAP: 0.10,        // 上方留空預設 10 cm（示意值，依機型說明書）
  MIN_GAP: 0.05,    // 上方留空最少 5 cm（示意值，依機型說明書）
  MIN_FLOOR: 1.0,   // 離地最低 1 m（不讓冷氣拖到床頭以下）
  // 牆腳往上的垂直尺，和畫面中心視線最接近的高度（相對牆腳，公尺）；視線幾乎垂直時回傳 fallback
  rulerHeight(cam, dir, B, fallback) {
    const b = dir.y, d = cam.y - B.y, e = dir.x * (cam.x - B.x) + dir.y * d + dir.z * (cam.z - B.z), den = 1 - b * b;
    const h = den > 1e-4 ? (d - b * e) / den : fallback;
    return Math.max(0.3, Math.min(4.5, h));
  },
  // 牆面朝向（水平、指向使用者）與沿牆方向（UP × N）
  wallBasis(B, cam) {
    let nx = cam.x - B.x, nz = cam.z - B.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    return { N: { x: nx, y: 0, z: nz }, SD: { x: nz, y: 0, z: -nx } };
  },
  // S129（12/23）：真正的牆面朝向，站在側邊也不會歪。① 手機偵測到的直立平面 ② 同一面牆的兩個牆腳點；都沒有才用 wallBasis（人站的方向）
  // N 是水平單位向量，翻到指向使用者那一面；SD＝UP × N
  _basis(nx, nz, B, cam) {
    const l = Math.hypot(nx, nz); if (l < 1e-4) return null; nx /= l; nz /= l;
    if (nx * (cam.x - B.x) + nz * (cam.z - B.z) < 0) { nx = -nx; nz = -nz; }
    return { N: { x: nx, y: 0, z: nz }, SD: { x: nz, y: 0, z: -nx } };
  },
  // planes：[{ n: 法線, p: 平面上一點, r: 平面半徑 }]；只收直立（法線接近水平）、離牆腳 20 cm 內的，取最近的
  wallFromPlanes(planes, B, cam) {
    let best = null;
    for (const { n, p, r } of planes || []) {
      const l = Math.hypot(n.x, n.z); if (l < 0.95) continue; // 傾斜超過約 18 度的不是牆
      const nx = n.x / l, nz = n.z / l, d = Math.abs((B.x - p.x) * nx + (B.z - p.z) * nz), side = Math.abs((B.x - p.x) * nz - (B.z - p.z) * nx);
      if (d > 0.2 || side > (r || 1) + 0.5) continue;
      if (!best || d < best.d) best = { d, nx, nz };
    }
    return best && this._basis(best.nx, best.nz, B, cam);
  },
  MIN_PAIR: 0.3,    // 同一面牆的兩個牆腳點至少相隔 30 cm，太近方向不準
  wallFromPoints(B, B2, cam) {
    const dx = B2.x - B.x, dz = B2.z - B.z; if (Math.hypot(dx, dz) < this.MIN_PAIR) return null;
    return this._basis(-dz, dx, B, cam);
  },
  // 旁邊牆腳點 p 在沿牆方向上的位置（牆角）；離牆腳太近（小於半個機身＋5 cm）回傳 null
  cornerT(B, SD, p, W) {
    const t = (p.x - B.x) * SD.x + (p.z - B.z) * SD.z;
    return Math.abs(t) < W / 2 + 0.05 ? null : t;
  },
  // 冷氣側邊到牆角的距離（沒點牆角回傳 null）
  distCorner(x, cornerT, W) {
    if (cornerT == null) return null;
    return cornerT >= 0 ? cornerT - (x + W / 2) : (x - W / 2) - cornerT;
  },
  // 左右不能超過牆角：回傳修正後的 x 與是否被擋住
  clampX(x, cornerT, W) {
    if (cornerT == null) return { x, hit: false };
    if (cornerT >= 0 && x + W / 2 > cornerT) return { x: cornerT - W / 2, hit: true };
    if (cornerT < 0 && x - W / 2 < cornerT) return { x: cornerT + W / 2, hit: true };
    return { x, hit: false };
  },
  // 上下：上方留空至少 MIN_GAP，離地至少 MIN_FLOOR；atTop＝已頂到最小留空
  clampBottom(want, ceilH, H) {
    const maxB = ceilH - this.MIN_GAP - H;
    return { bottom: Math.max(this.MIN_FLOOR, Math.min(maxB, want)), atTop: want >= maxB - 0.002 };
  },
  startBottom(ceilH, H) { return ceilH - this.GAP - H; },
  gap(ceilH, bottom, H) { return ceilH - bottom - H; },
};
