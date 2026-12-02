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
