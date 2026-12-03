// 揪居家｜3D 鳥瞰（WebGL，three.js）
// 讀 cad.js 的住宅模板：牆剖切到腰高、木地板與止滑磚材質、光影；零件位置與 2D 相同（mm）。
// 手指拖曳旋轉、雙指或滾輪縮放；夜間模擬會讓夜燈與燈條亮起。
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
// 12/03 真實家具：Poly Haven CC0 模型（home/models，見 README）；沒有的家具用圓角幾何建模
const GLB = { sofa: 'sofa_02', stand: 'painted_wooden_nightstand', ward: 'painted_wooden_cabinet', shoe: 'painted_wooden_cabinet', chair: 'dining_chair_02', coffee: 'modern_coffee_table_01', dining: 'dining_table' };
const MODELS = {}, GL = new GLTFLoader(); // 載入時一律當非金屬：沒有環境貼圖時金屬度會讓木頭發黑
const model = n => MODELS[n] || (MODELS[n] = GL.loadAsync('home/models/' + n + '.glb').then(g => { g.scene.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; [].concat(o.material).forEach(mt => { mt.metalness = 0; mt.metalnessMap = null; mt.envMapIntensity = 1; mt.needsUpdate = true; }); } }); return g.scene; }));

// 12/03 多公版：o.tpl 指定公版（tplcad.js），沒指定就用 cad.js 的長輩家
let C = window.JJJCAD;
const m = v => v / 1000;
let R = null; // 共用一個 renderer，畫面重繪時搬到新的容器

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function tex(w, h, draw, rx, ry) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const woodC = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), ph = 64; seed = 7; for (let i = 0; i < 8; i++) { let x = -rnd() * 200; while (x < 512) { const L = 190 + rnd() * 210, t = .88 + rnd() * .14; g.fillStyle = `rgb(${200 * t | 0},${170 * t | 0},${132 * t | 0})`; g.fillRect(x, i * ph, L, ph); for (let k = 0; k < 8; k++) { g.strokeStyle = `rgba(120,85,55,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd(); const yy = i * ph + rnd() * ph; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + L * .3, yy + rnd() * 4 - 2, x + L * .7, yy + rnd() * 4 - 2, x + L, yy); g.stroke(); } g.fillStyle = 'rgba(90,65,45,.55)'; g.fillRect(x, i * ph, 2, ph); x += L; } g.fillStyle = 'rgba(90,65,45,.5)'; g.fillRect(0, i * ph, 512, 2); } return c; })();
const tileC = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#cfcac4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const t = .95 + rnd() * .05; g.fillStyle = `rgb(${226 * t | 0},${224 * t | 0},${219 * t | 0})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } return c; })();
const fromC = (c, rx, ry) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// 12/03 B 寫實化：花色被單（淡粉底、小碎花）
const duvetC = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f3e9e2'; g.fillRect(0, 0, 256, 256); seed = 11; for (let i = 0; i < 70; i++) { const x = rnd() * 256, y = rnd() * 256, r = 4 + rnd() * 7, hue = rnd() < .6 ? '#d99aa0' : '#e8b9a0'; g.fillStyle = hue; for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7, r * .45, 0, 7); g.fill(); } g.fillStyle = '#f7e6a8'; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill(); g.fillStyle = '#9bb08f'; g.beginPath(); g.ellipse(x + r, y + r * .6, r * .5, r * .22, .6, 0, 7); g.fill(); } return c; })();
const fab = col => tex(64, 64, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(0,0,0,${rnd() * .05})`; g.fillRect(rnd() * w, rnd() * h, 1, 1); } }, 4, 4);

function build(o) {
  const night = !!o.night, scene = new THREE.Scene(), B = C.bbox(o.field), pad = 400;
  scene.background = new THREE.Color(night ? 0x1b1c22 : 0xf4f2ef);
  const inB = (x, y) => x >= B[0] - pad && x <= B[2] + pad && y >= B[1] - pad && y <= B[3] + pad;
  const M = {
    wall: new THREE.MeshStandardMaterial({ color: 0xf3f1ee, roughness: .92 }), cut: new THREE.MeshBasicMaterial({ color: 0x5a5560 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }), oak: new THREE.MeshStandardMaterial({ map: fromC(woodC, 1, 1), roughness: .6 }),
    linen: new THREE.MeshStandardMaterial({ map: fab('#e9e4dc'), roughness: .95 }), sage: new THREE.MeshStandardMaterial({ map: fab('#9aa79a'), roughness: .95 }), sofa: new THREE.MeshStandardMaterial({ map: fab('#8c8f96'), roughness: .95 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xfdfdfb, roughness: .15 }), glass: new THREE.MeshStandardMaterial({ color: 0xdfeff3, roughness: .05, transparent: true, opacity: .3 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: .25, metalness: .9 }), dark: new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: .4 }), door: new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: .7 }),
    mat: new THREE.MeshStandardMaterial({ map: fab('#7e8b95'), roughness: 1 }), red: new THREE.MeshStandardMaterial({ color: 0xd4003c, roughness: .45 }),
    duvet: new THREE.MeshStandardMaterial({ map: fromC(duvetC, 1.5, 1.5), roughness: .95 }), leaf: new THREE.MeshStandardMaterial({ color: 0x5f8a4e, roughness: .8 }), pot: new THREE.MeshStandardMaterial({ color: 0xb9876a, roughness: .7 }), stool: new THREE.MeshStandardMaterial({ color: 0x8fb6d8, roughness: .5 }), towel: new THREE.MeshStandardMaterial({ map: fab('#e9dcc6'), roughness: 1 }), throw: new THREE.MeshStandardMaterial({ map: fab('#d8c7ad'), roughness: 1 }), slip: new THREE.MeshStandardMaterial({ color: 0x9a8f86, roughness: .9 }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc985, emissiveIntensity: night ? 3.2 : .5 }), cust: new THREE.MeshStandardMaterial({ color: 0xfaeeda, roughness: .8 })
  };
  const box = (w, h, d, mat, x, y, z, cast = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.set(x, y, z); b.castShadow = cast; b.receiveShadow = true; scene.add(b); return b; };
  const cyl = (r1, r2, h, mat, x, y, z, sz = 1) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24), mat); b.scale.z = sz; b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const plant = (x, z, s = 1) => { cyl(.09 * s, .07 * s, .18 * s, M.pot, x, .09 * s, z); const l = new THREE.Mesh(new THREE.SphereGeometry(.17 * s, 12, 10), M.leaf); l.position.set(x, .3 * s, z); l.castShadow = true; scene.add(l); };
  const rbox = (w, h, d, r, mat, x, y, z) => { const b = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)), mat); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const roomC = (x, z) => { for (const k of Object.keys(C.ROOMS)) { const [, rx, ry, rw, rh] = C.ROOMS[k]; if (m(rx) <= x && x <= m(rx + rw) && m(ry) <= z && z <= m(ry + rh)) return [m(rx + rw / 2), m(ry + rh / 2)]; } return [x, z]; };
  const tables = C.FURN.filter(f => f[0] === 'table').map(f => [m(f[1] + f[3] / 2), m(f[2] + f[4] / 2)]);
  // 放真實模型：朝向房間中心（椅子朝最近的桌子），以 90 度為單位轉，依家具框等比縮放、貼地
  const place = (name, X, Z, W, D, face) => { const g = new THREE.Group(); scene.add(g); model(name).then(src => { const o = src.clone(true); let yaw = Math.atan2(face[0], face[1]); yaw = Math.round(yaw / (Math.PI / 2)) * (Math.PI / 2); o.rotation.y = yaw; const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()); let sc = Math.min(W / sz.x, D / sz.z); if (sz.y * sc > CUT - .03) sc = Math.min(sc, (CUT - .03) / sz.y); o.scale.setScalar(sc); const b2 = new THREE.Box3().setFromObject(o), c2 = b2.getCenter(new THREE.Vector3()); o.position.set(X + W / 2 - c2.x, -b2.min.y, Z + D / 2 - c2.z); g.add(o); if (R && R.built) draw(); }).catch(() => { }); };
  // 地坪
  // 底座：只到圖框（像建築剖切模型），四周留一點白邊
  box(m(B[2] - B[0]) + .3, .14, m(B[3] - B[1]) + .3, new THREE.MeshStandardMaterial({ color: night ? 0x34353b : 0xfbfaf8, roughness: .9 }), m((B[0] + B[2]) / 2), -.07, m((B[1] + B[3]) / 2), false);
  const clip = (x, y, w, h) => { const x0 = Math.max(x, B[0]), y0 = Math.max(y, B[1]), x1 = Math.min(x + w, B[2]), y1 = Math.min(y + h, B[3]); return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null; };
  for (const key of C.FR[o.field] || C.FR['全屋']) {
    const [, rx, ry, rw, rh, fin] = C.ROOMS[key], cr = clip(rx, ry, rw, rh); if (!cr) continue; const [x, y, w, h] = cr;
    const mat = fin === 'tile' ? new THREE.MeshStandardMaterial({ map: fromC(tileC, m(w) / .6, m(h) / .6), roughness: .35 }) : new THREE.MeshStandardMaterial({ map: fromC(woodC, m(w) / 2.4, m(h) / 1.2), roughness: .55 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(m(w), m(h)), mat); p.rotation.x = -Math.PI / 2; p.position.set(m(x + w / 2), .001, m(y + h / 2)); p.receiveShadow = true; scene.add(p);
  }
  // 牆（剖切 1.15 m，頂面深色表示剖到）
  const CUT = 1.15;
  const touches = (px, py, me) => C.WALLS.some(w => w !== me && Math.min(w[0], w[2]) - 1 <= px && px <= Math.max(w[0], w[2]) + 1 && Math.min(w[1], w[3]) - 1 <= py && py <= Math.max(w[1], w[3]) + 1);
  const piece = (x1, y1, x2, y2, t, y0, y1h, e1, e2) => {
    const hz = y1 === y2, h = t / 2, a = (hz ? x1 : y1) - (e1 ? h : 0), b = (hz ? x2 : y2) + (e2 ? h : 0), L = m(b - a), T = m(t), hh = y1h - y0, c = m((a + b) / 2);
    if (hz) box(L, hh, T, M.wall, c, y0 + hh / 2, m(y1)); else box(T, hh, L, M.wall, m(x1), y0 + hh / 2, c);
    if (Math.abs(y1h - CUT) < 1e-6) { if (hz) box(L, .006, T, M.cut, c, CUT + .003, m(y1), false); else box(T, .006, L, M.cut, m(x1), CUT + .003, c, false); }
  };
  const near = (x1, y1, x2, y2) => inB(x1, y1) || inB(x2, y2) || inB((x1 + x2) / 2, (y1 + y2) / 2);
  // 牆裁到圖框內：超出圖框的牆不畫，被圖框切到的那一端不往外延伸
  const cw = (x1, y1, x2, y2, t) => { const hz = y1 === y2, h = t / 2; if (hz) { if (y1 < B[1] - h || y1 > B[3] + h) return null; const a = Math.max(Math.min(x1, x2), B[0]), b = Math.min(Math.max(x1, x2), B[2]); return b > a ? [a, y1, b, y2, a > Math.min(x1, x2), b < Math.max(x1, x2)] : null; } if (x1 < B[0] - h || x1 > B[2] + h) return null; const a = Math.max(Math.min(y1, y2), B[1]), b = Math.min(Math.max(y1, y2), B[3]); return b > a ? [x1, a, x2, b, a > Math.min(y1, y2), b < Math.max(y1, y2)] : null; };
  C.WALLS.forEach(w => { const [x1, y1, x2, y2, t] = w, c = cw(x1, y1, x2, y2, t); if (!c) return; const [a1, b1, a2, b2, cut1, cut2] = c; piece(a1, b1, a2, b2, t, 0, CUT, !cut1 && touches(a1, b1, w), !cut2 && touches(a2, b2, w)); });
  C.WINS.forEach(([wx1, wy1, wx2, wy2, t, , size, sill]) => { const c = cw(wx1, wy1, wx2, wy2, t); if (!c) return; const [x1, y1, x2, y2] = c; const s = m(sill); if (s > 0) piece(x1, y1, x2, y2, t, 0, Math.min(s, CUT), false, false); if (s < CUT) { const hz = y1 === y2, L = m(hz ? x2 - x1 : y2 - y1), top = CUT; if (hz) box(L, top - s, .01, M.glass, m((x1 + x2) / 2), (s + top) / 2, m(y1), false); else box(.01, top - s, L, M.glass, m(x1), (s + top) / 2, m((y1 + y2) / 2), false); } });
  C.DOORS.forEach(([[hx, hy], , [ox, oy], w]) => { if (!(hx >= B[0] && hx <= B[2] && hy >= B[1] && hy <= B[3])) return; const L = m(w), hh = CUT - .03; box(ox ? L : .04, hh, oy ? L : .04, M.door, m(hx + ox * w / 2), hh / 2, m(hy + oy * w / 2)); });
  // 家具
  C.FURN.forEach(([k, x, y, w, d]) => {
    if (!(x >= B[0] - 50 && y >= B[1] - 50 && x + w <= B[2] + 50 && y + d <= B[3] + 50)) return;
    const X = m(x), Z = m(y), W = m(w), D = m(d), cx = X + W / 2, cz = Z + D / 2;
    const gk = k === 'table' ? (Math.max(W, D) >= 1.2 && Math.min(W, D) >= .7 ? 'dining' : 'coffee') : k;
    if (GLB[gk]) { let f; if (k === 'chair' && tables.length) { const t = tables.slice().sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz))[0]; f = [t[0] - cx, t[1] - cz]; } else { const rc = roomC(cx, cz); f = [rc[0] - cx, rc[1] - cz]; if (Math.hypot(f[0], f[1]) < .05) f = [0, -1]; } if (k === 'sofa') f = [0, -1]; place(GLB[gk], X, Z, W, D, f); if (k === 'sofa') { box(.5, .03, D * .8, M.throw, X + .35, .46, cz); plant(X + W + .25, Z + D - .2); } return; }
    if (k === 'bed') { rbox(W, .28, D, .03, M.oak, cx, .14, cz); rbox(W, .95, .07, .03, M.oak, cx, .475, Z + .035); rbox(W - .08, .2, D - .14, .07, M.white, cx, .37, cz + .04); rbox(W - .02, .07, D * .62, .035, M.duvet, cx, .49, Z + D - D * .31); rbox(.6, .13, .36, .06, M.linen, X + .38, .52, Z + .3); rbox(.6, .13, .36, .06, M.linen, X + W - .38, .52, Z + .3); rbox(.11, .04, .26, .02, M.slip, cx - .1, .02, Z + D + .2); rbox(.11, .04, .26, .02, M.slip, cx + .06, .02, Z + D + .22); }
    else if (k === 'stand') { box(W, .5, D, M.oak, cx, .25, cz); cyl(.09, .12, .2, new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: .9 }), cx, .72, cz); }
    else if (k === 'ward' || k === 'shoe') { const hh = Math.min(k === 'ward' ? 2.1 : 1, CUT - .05); box(W, hh, D, M.white, cx, hh / 2, cz); }
    else if (k === 'toilet') { rbox(W * .85, .4, .2, .04, M.ceramic, cx, .55, Z + .12); const bowl = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.13, 0), new THREE.Vector2(.15, .2), new THREE.Vector2(.2, .36), new THREE.Vector2(.19, .4), new THREE.Vector2(.14, .38)], 32), M.ceramic); bowl.scale.z = 1.3; bowl.position.set(cx, 0, Z + .47); bowl.castShadow = bowl.receiveShadow = true; scene.add(bowl); rbox(.38, .03, .48, .1, M.ceramic, cx, .41, Z + .47); }
    else if (k === 'basin') { rbox(W, .78, D, .02, M.oak, cx, .39, cz); rbox(W + .02, .06, D + .02, .02, M.ceramic, cx, .81, cz); cyl(.17, .13, .08, M.dark, cx, .82, cz + .02, .7); cyl(.015, .015, .16, M.chrome, cx, .92, Z + .06); }
    else if (k === 'shower') { box(W, .03, D, new THREE.MeshStandardMaterial({ color: 0xe4e2de, roughness: .4 }), cx, .015, cz, false); box(W, CUT - .05, .01, M.glass, cx, (CUT - .05) / 2, Z, false);  cyl(.14, .12, .32, M.stool, X + W * .3, .16, Z + D * .6); box(.04, .5, .3, M.towel, X + W - .05, CUT - .35, cz); }
    else if (k === 'sofa') { box(W, .42, D, M.sofa, cx, .21, cz); box(W, .4, .2, M.sofa, cx, .62, Z + D - .1); box(.18, .22, D, M.sofa, X + .09, .53, cz); box(.18, .22, D, M.sofa, X + W - .09, .53, cz);  box(.5, .03, D * .8, M.throw, X + .35, .44, cz); plant(X + W + .25, Z + D - .2); }
    else if (k === 'tv') { rbox(W, .45, D, .02, M.oak, cx, .225, cz); rbox(1.2, .68, .04, .015, M.dark, cx, .45 + .36, Z + .12); }
    else if (k === 'washer') { rbox(W, .85, D, .04, M.white, cx, .425, cz); const ring = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 12, 32), M.chrome); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, .855, cz); scene.add(ring); cyl(.15, .15, .01, M.glass, cx, .86, cz); plant(X - .25, cz, .9); }
    else if (k === 'counter') { box(W, .86, D, M.white, cx, .43, cz); box(W + .02, .04, D + .02, M.dark, cx, .88, cz);  cyl(.13, .13, .22, M.white, X + .25, 1.01, cz); }
    else if (k === 'fridge') { const hh = Math.min(1.7, CUT - .05); rbox(W, hh, D, .04, M.white, cx, hh / 2, cz); box(.02, hh * .4, .03, M.chrome, X + W - .08, hh * .6, Z + D + .01); }
    else if (k === 'table') box(W, .42, D, M.oak, cx, .21, cz);
    // 12/03 其他公版會用到的家具（長輩家沒有這些，不影響）
    else if (k === 'chair') box(W * .8, .45, D * .8, M.oak, cx, .225, cz);
    else if (k === 'desk') box(W, .74, D, M.oak, cx, .37, cz);
    else if (k === 'altar') { box(W, .88, D, new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: .35 }), cx, .44, cz); box(.1, .14, .1, M.red, X + W * .18, .95, cz); box(.1, .14, .1, M.red, X + W * .82, .95, cz); }
    else if (k === 'stairs') { const n = 12; for (let i = 0; i < n; i++) { const sh = (CUT - .05) * (i + 1) / n, sd = D / n; box(W, sh, sd, M.white, cx, sh / 2, Z + D - (i + .5) * sd); } }
    else if (k === 'scooter') { box(W * .6, .5, D * .8, M.chrome, cx, .45, cz); cyl(.17, .17, .1, M.dark, cx, .17, Z + .2); cyl(.17, .17, .1, M.dark, cx, .17, Z + D - .2); }
    else if (k === 'rail' || k === 'shutter') { const hh = Math.min(1, CUT - .05), dk = new THREE.MeshStandardMaterial({ color: k === 'rail' ? 0x3a3d42 : 0xb9bcc0, roughness: .45, metalness: .6 }); if (k === 'shutter') box(W, hh, D, dk, cx, hh / 2, cz); else { box(W, .05, D, dk, cx, hh, cz); for (let i = 0; i * .18 < W; i++) box(.025, hh, .025, dk, X + i * .18 + .05, hh / 2, cz); } }
    else if (k === 'thresh') box(W, .02, D, M.dark, cx, .01, cz);
  });
  // 心願零件（位置與 2D 相同）
  const tags = [];
  (o.items || []).forEach(it => {
    const [w, d, h, , , sym] = it.spec || C.spec(it.part), X = m(it.x), Z = m(it.y), nw = C.nearWall(it.x, it.y), vert = nw[1] === 'v';
    let top = .1;
    if (sym === 'strip') { box(m(w), .015, .012, M.led, X, .05, Z, false); top = .08; }
    else if (sym === 'pir') { box(.08, .08, .03, M.led, X, .3, Z); top = .36; }
    else if (sym === 'mat') { box(m(w), .012, m(d), M.mat, X, .006, Z); top = .03; }
    else if (sym === 'rail') { const L = m(w); const g = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, L, 12), M.chrome); g.rotation[vert ? 'x' : 'z'] = Math.PI / 2; g.position.set(X, .8, Z); g.castShadow = true; scene.add(g); top = .86; }
    else if (sym === 'btn') { box(.1, .04, .1, M.white, X, .57, Z); box(.07, .015, .07, M.red, X, .6, Z); top = .62; }
    else if (sym === 'new') { box(m(w), m(h), m(d), M.cust, X, m(h) / 2, Z); top = m(h) + .02; }
    else { const hh = Math.max(m(h), .06), y0 = sym === 'det' ? CUT - .1 : (sym === 'plug' ? .3 : .45); box(Math.max(m(w), .06), hh, Math.max(m(d), .06), M.red, X, y0, Z); top = y0 + hh / 2; }
    tags.push([it.tag, new THREE.Vector3(X, top, Z), sym === 'new']);
  });
  // 燈光
  if (!night) {
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c8, 1.1)); scene.add(new THREE.AmbientLight(0xffffff, .35));
    const sun = new THREE.DirectionalLight(0xfff3e2, 2.4), cx = m((B[0] + B[2]) / 2), cz = m((B[1] + B[3]) / 2); sun.position.set(cx - 2.5, 7, cz - 4.5); sun.target.position.set(cx, 0, cz); scene.add(sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 25 }); sun.shadow.bias = -.0005; scene.add(sun);
  } else {
    scene.add(new THREE.HemisphereLight(0x5b6a90, 0x1a1a1e, .35));
    const moon = new THREE.DirectionalLight(0x8fa3d8, .4); moon.position.set(-3, 8, -2); scene.add(moon);
    (o.items || []).forEach(it => { const sym = (it.spec || C.spec(it.part))[5]; if (sym !== 'pir' && sym !== 'strip') return; const l = new THREE.PointLight(0xffc27a, sym === 'pir' ? 1.6 : 1.1, sym === 'pir' ? 3.2 : 2.2, 2); l.position.set(m(it.x), sym === 'pir' ? .32 : .08, m(it.y)); scene.add(l); });
  }
  return { scene, tags, B };
}

function ensure() {
  if (R) return R;
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 100);
  R = { r, cam, key: '', az: .42, el: .98, dist: 13, target: new THREE.Vector3(), host: null, lab: null, built: null };
  const cv = r.domElement; cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  const P = new Map(); let pinch = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const [px, py] = P.get(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) R.dist = Math.max(R.zmin || 5, Math.min(R.zmax || 26, R.dist * pinch / d)); pinch = d; }
    else { R.az -= (e.clientX - px) * .008; R.el = Math.max(.35, Math.min(1.45, R.el + (e.clientY - py) * .006)); } draw(); });
  const up = e => { P.delete(e.pointerId); if (P.size < 2) pinch = 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); R.dist = Math.max(R.zmin || 5, Math.min(R.zmax || 26, R.dist * (1 + Math.sign(e.deltaY) * .08))); draw(); }, { passive: false });
  return R;
}
function draw() {
  if (!R || !R.built || !R.host) return;
  const { r, cam, target } = R, w = R.host.clientWidth || 320, h = R.host.clientHeight || 240;
  r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  cam.position.set(target.x + R.dist * Math.cos(R.el) * Math.sin(R.az), target.y + R.dist * Math.sin(R.el), target.z + R.dist * Math.cos(R.el) * Math.cos(R.az)); cam.lookAt(target);
  const sx = R.before ? Math.round(w * R.pos / 100) : 0;
  if (R.before) { r.setScissorTest(true); r.setScissor(0, 0, sx, h); r.render(R.before.scene, cam); r.setScissor(sx, 0, w - sx, h); r.render(R.built.scene, cam); r.setScissorTest(false); if (R.hd) R.hd.style.left = R.pos + '%'; }
  else r.render(R.built.scene, cam);
  if (R.lab) R.lab.innerHTML = R.built.tags.map(([t, v, nw]) => { const p = v.clone().project(cam); if (p.z > 1 || (!R.dn && (p.x + 1) / 2 * w < sx)) return ''; return `<span class="w3tag${nw ? ' nw' : ''}" style="left:${((p.x + 1) / 2 * w).toFixed(0)}px;top:${((1 - p.y) / 2 * h).toFixed(0)}px">${t}</span>`; }).join('');
}
// 掛到容器上：o = { field, items:[{tag,part,x,y,spec?}], night }
// o.compare = true：關燈看看，左邊裝之前、右邊裝之後，中間的軸可左右拖
// o.dn = true（擺擺看第 2 步）：左邊開燈（白天）、右邊關燈（只剩夜燈），兩邊都有放好的商品
export function mount(host, o) {
  C = (o.tpl && window.JJJTPLCAD && window.JJJTPLCAD[o.tpl]) || window.JJJCAD;
  const S = ensure(), key = JSON.stringify([o.tpl || '', o.field, o.night, !!o.compare, !!o.dn, (o.items || []).map(i => [i.tag, i.part, i.x, i.y]), C.ROOMS]); // 格局（尺寸）改了也要重建
  if (S.key !== key) {
    S.built = build(o); S.key = key; S.before = o.compare ? build(o.dn ? Object.assign({}, o, { night: false }) : Object.assign({}, o, { items: [] })) : null; S.dn = !!o.dn; S.r.toneMappingExposure = o.night ? .95 : 1.05;
    const B = S.built.B, span = Math.max(B[2] - B[0], (B[3] - B[1]) * 1.3) / 1000; S.target.set(m((B[0] + B[2]) / 2), 0, m((B[1] + B[3]) / 2) + .15); const fk = (o.tpl || '') + '|' + o.field; if (S.field !== fk) { S.dist = (span * 1.95 + 1.5) * (o.zoom || 1); S.field = fk; S.zmin = 5; S.zmax = Math.max(26, span * 3.2); }
  }
  host.innerHTML = ''; host.appendChild(S.r.domElement); const lab = document.createElement('div'); lab.className = 'w3lab'; host.appendChild(lab);
  S.host = host; S.lab = lab; S.hd = null;
  if (o.compare) {
    S.pos = o.pos == null ? 50 : o.pos;
    host.insertAdjacentHTML('beforeend', (o.dn ? '<div class="wcmp-l" style="background:rgba(255,255,255,.92);color:#1D2433">開燈</div><div class="wcmp-r">關燈｜只剩揪夜安亮</div>' : '<div class="wcmp-l">裝之前</div><div class="wcmp-r">裝之後</div>') + '<div class="wcmp-h" role="slider" tabindex="0" aria-label="' + (o.dn ? '左右拖曳比較開燈與關燈' : '左右拖曳比較裝之前與裝之後') + '" aria-valuemin="0" aria-valuemax="100"><i>‹ ›</i></div>');
    const hd = S.hd = host.querySelector('.wcmp-h'), set = x => { S.pos = Math.max(2, Math.min(98, x)); hd.setAttribute('aria-valuenow', Math.round(S.pos)); if (o.onPos) o.onPos(S.pos); draw(); };
    hd.addEventListener('pointerdown', e => { e.stopPropagation(); hd.setPointerCapture(e.pointerId); const mv = ev => { const r = host.getBoundingClientRect(); set((ev.clientX - r.left) / r.width * 100); }, upx = () => { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', upx); }; hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', upx); });
    hd.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(S.pos + (e.key === 'ArrowLeft' ? -5 : 5)); } });
  }
  draw();
  return S;
}
window.JJJ3D = { mount };
