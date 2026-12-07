// 揪居家｜全部服務「平面圖」檢視（12/07 S26）：點房間看對應方案。2D 用帳號自己的家平面圖，3D 用公版 A 的 3D 圖與同一組投影。
// 載入順序：family.js 之後。提供 window.JJJSVMAP = { html, reset }；事件綁在 #view。
(function () {
  const J = window.JJJ; if (!J) return;
  const { S, render } = J;
  const Z = { bed: ['臥室', 'night'], hall: ['走道', 'night'], bath: ['浴室', 'night'], kit: ['廚房', 'food'], liv: ['客廳', 'tv'], ldy: ['洗衣陽台', 'wash'], door: ['玄關', 'all'] };
  const plan = k => window.JJJPLAN.find(k);
  const zoom = () => S.svZoom || (S.svZoom = { s: 1, tx: 0, ty: 0 });
  const mode = () => S.svMap || '2d';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SH = '<filter id="svsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".45"/></filter>';

  function pill(cx, top, text, k) { // 房間名稱標籤；k 是 SVG 單位對螢幕像素的比例
    const fs = 13 * k, w = text.length * fs + 22 * k, h = 26 * k;
    return `<g pointer-events="none"><rect x="${(cx - w / 2).toFixed(0)}" y="${(top - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="${(h / 2).toFixed(0)}" fill="#D4003C"/><text x="${cx.toFixed(0)}" y="${(top - h / 2 + fs * .36).toFixed(0)}" font-size="${fs.toFixed(0)}" font-weight="700" fill="#fff" text-anchor="middle">${esc(text)}</text></g>`;
  }
  function label(sel) { const [rn, pk] = Z[sel]; return rn + '｜' + plan(pk).n; }

  function svg2d() {
    const C = window.JJJCAD; if (!C) return '<div class="muted" style="padding:12px">平面圖載入中</div>';
    const raw = C.plan('全屋', [], { px: 340 }), vb = raw.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), inner = raw.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const [vx, vy, vw, vh] = vb, k = vw / 340, R = C.ROOMS, sel = S.svSel && R[S.svSel] ? S.svSel : null;
    let g = `<defs>${SH}${sel ? `<clipPath id="svclip"><rect x="${R[sel][1]}" y="${R[sel][2]}" width="${R[sel][3]}" height="${R[sel][4]}"/></clipPath>` : ''}</defs><g id="svPlanG">${inner}</g>`;
    g += `<rect data-svroom="" x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#000" fill-opacity="0"/>`;
    if (sel) {
      const [, x, y, w, h] = R[sel], dy = h * .06, band = 12 * k;
      g += `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#000" fill-opacity=".5" pointer-events="none" class="svfade"/>`;
      g += `<rect x="${x}" y="${(y + h - dy).toFixed(0)}" width="${w}" height="${(dy + band).toFixed(0)}" fill="#6E5A4C" pointer-events="none"/>`;
      g += `<g class="svlift" style="transform:translateY(${(-dy).toFixed(0)}px);--dy:${(-dy).toFixed(0)}px" pointer-events="none"><g filter="url(#svsh)"><g clip-path="url(#svclip)"><use href="#svPlanG"/></g></g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#D4003C" stroke-width="3" vector-effect="non-scaling-stroke"/></g>`;
      const top = Math.max(y - dy, vy + 30 * k);
      g += pill(x + w / 2, top > vy + 40 * k ? top - 4 * k : y + 34 * k, label(sel), k);
    }
    Object.entries(R).forEach(([key, r]) => { if (Z[key]) g += `<rect data-svroom="${key}" x="${r[1]}" y="${r[2]}" width="${r[3]}" height="${r[4]}" fill="#000" fill-opacity="0" style="cursor:pointer"><title>${Z[key][0]}</title></rect>`; });
    return `<svg viewBox="${vb.join(' ')}" role="img" aria-label="我家的平面圖，點房間看方案" style="display:block;width:100%;height:auto;background:#fff">${g}</svg>`;
  }
  function svg3d() {
    const HPR = (J.JJJS2 || window.JJJS2 || {}).HPR, V = J.HPV, FT = J.HPJ.FT; if (!HPR) return '';
    const sel = S.svSel && HPR[S.svSel] ? S.svSel : null, k = V[2] / 366;
    const poly = key => { const [x0, z0, x1, z1] = HPR[key]; return [[x0 + .05, z0 + .05], [x1 - .05, z0 + .05], [x1 - .05, z1 - .05], [x0 + .05, z1 - .05]].map(([x, z]) => J.hpp(x, FT + .02, z)); };
    const pts = a => a.map(p => p[0].toFixed(0) + ',' + p[1].toFixed(0)).join(' ');
    let g = `<defs>${SH}${sel ? `<clipPath id="svcp3"><polygon points="${pts(poly(sel))}"/></clipPath>` : ''}</defs>`;
    g += `<rect data-svroom="" x="${V[0]}" y="${V[1]}" width="${V[2]}" height="${V[3]}" fill="#000" fill-opacity="0"/>`;
    Object.keys(HPR).forEach(key => { g += `<polygon points="${pts(poly(key))}" fill="rgba(255,255,255,.08)" stroke="rgba(110,100,95,.55)" stroke-width="2" stroke-dasharray="8 6" pointer-events="none"/>`; });
    if (sel) {
      const P = poly(sel), top = Math.min(...P.map(p => p[1])), cx = P.reduce((a, p) => a + p[0], 0) / 4;
      g += `<rect x="${V[0]}" y="${V[1]}" width="${V[2]}" height="${V[3]}" fill="#000" fill-opacity=".5" pointer-events="none" class="svfade"/>`;
      g += `<polygon points="${pts(P.map(p => [p[0], p[1] + 4]))}" fill="#968070" pointer-events="none"/>`;
      g += `<g class="svlift" style="transform:translateY(-16px);--dy:-16px" pointer-events="none"><g filter="url(#svsh)"><g clip-path="url(#svcp3)"><image href="home/tpl/A_plan.jpg" x="${V[0]}" y="${V[1]}" width="${V[2]}" height="${V[3]}" preserveAspectRatio="none"/></g></g><polygon points="${pts(P)}" fill="none" stroke="#D4003C" stroke-width="3" vector-effect="non-scaling-stroke"/></g>`;
      g += pill(cx, Math.max(top - 20, V[1] + 40 * k), label(sel), k);
    }
    Object.keys(HPR).forEach(key => { g += `<polygon data-svroom="${key}" points="${pts(poly(key))}" fill="#000" fill-opacity="0" style="cursor:pointer"><title>${Z[key][0]}</title></polygon>`; });
    return `<div style="position:relative"><img src="home/tpl/A_plan.jpg" alt="公版 A 的 3D 居家模型" style="display:block;width:100%;height:auto"><svg viewBox="${V.join(' ')}" style="position:absolute;inset:0;width:100%;height:100%">${g}</svg></div>`;
  }
  function html() {
    const m = mode(), sel = S.svSel && Z[S.svSel] ? S.svSel : null, z = zoom(), p = sel ? plan(Z[sel][1]) : null;
    const tg = p ? (p.k === 'night' ? '<span class="tag ok">試點開放</span>' : '<span class="tag svgy">擴展期</span>') : '';
    const sheet = p ? `<div class="svsheet" role="dialog" aria-label="${esc(p.n)}｜${Z[sel][0]}"><span class="grab"></span><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${p.n}｜${Z[sel][0]}</b>${tg}</div><div class="muted" style="margin:2px 0 8px">${p.s}｜${p.price}</div><button type="button" class="btn" data-svgo="${p.k === 'night' ? 'pl' : 'x26'}|${p.k}" style="min-height:44px;margin:0">看${p.n}方案</button></div>` : '';
    return `<div data-svmapbox="1">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 20px 8px"><span class="muted">點一個房間看方案</span>
        <span class="seg" role="group" aria-label="2D 或 3D" style="width:110px;flex:none">${[['2d', '2D'], ['3d', '3D']].map(([k, n]) => `<button type="button" data-svmap="${k}" aria-pressed="${m === k}" style="min-height:44px">${n}</button>`).join('')}</span></div>
      <div class="svmbox${sel ? ' sel' : ''}"><div class="svmz" data-svz="1" data-svscale="${z.s}"><div class="svmi" style="transform:translate(${z.tx}px,${z.ty}px) scale(${z.s})">${m === '3d' ? svg3d() : svg2d()}</div>
        <span class="svchip">雙指縮放、拖曳移動</span>
        <span class="svzc"><button type="button" data-svzoom="in" aria-label="放大">＋</button><button type="button" data-svzoom="out" aria-label="縮小">－</button></span></div>${sheet}</div></div>`;
  }
  function reset() { S.svZoom = { s: 1, tx: 0, ty: 0 }; }
  function redraw() { const b = document.querySelector('[data-svmapbox]'); if (!b) return render(); b.outerHTML = html(); }
  const clamp = (z, W, H) => { z.s = Math.max(1, Math.min(3, z.s)); z.tx = Math.min(0, Math.max(W * (1 - z.s), z.tx)); z.ty = Math.min(0, Math.max(H * (1 - z.s), z.ty)); };
  function apply(box) { const z = zoom(), i = box.querySelector('.svmi'); i.style.transform = `translate(${z.tx}px,${z.ty}px) scale(${z.s})`; box.dataset.svscale = z.s; }
  function zoomAt(box, f, cx, cy) { const z = zoom(), W = box.clientWidth, H = box.clientHeight, s2 = Math.max(1, Math.min(3, z.s * f)), r = s2 / z.s; z.tx = cx - (cx - z.tx) * r; z.ty = cy - (cy - z.ty) * r; z.s = s2; clamp(z, W, H); apply(box); }

  const view = document.getElementById('view'), P = new Map();
  let moved = false, last = null;
  view.addEventListener('click', e => {
    const t = e.target.closest('[data-svroom],[data-svmap],[data-svzoom]'); if (!t) return;
    e.stopPropagation(); const d = t.dataset;
    if (moved) { moved = false; return; }
    if (d.svroom !== undefined) { S.svSel = d.svroom && S.svSel !== d.svroom ? d.svroom : null; redraw(); }
    else if (d.svmap) { S.svMap = d.svmap; S.svSel = null; reset(); redraw(); }
    else if (d.svzoom) { const box = document.querySelector('[data-svz]'); zoomAt(box, d.svzoom === 'in' ? 1.5 : 1 / 1.5, box.clientWidth / 2, box.clientHeight / 2); }
  }, true);
  view.addEventListener('pointerdown', e => { const box = e.target.closest('[data-svz]'); if (!box || e.target.closest('.svzc')) return; P.set(e.pointerId, [e.clientX, e.clientY]); last = null; moved = false; });
  document.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; const box = document.querySelector('[data-svz]'); if (!box) return;
    const prev = P.get(e.pointerId), z = zoom(), W = box.clientWidth, H = box.clientHeight;
    if (P.size === 1) { const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; if (Math.abs(dx) + Math.abs(dy) > 0 && z.s > 1) { z.tx += dx; z.ty += dy; clamp(z, W, H); apply(box); } if (Math.hypot(dx, dy) > 3) moved = true; P.set(e.pointerId, [e.clientX, e.clientY]); }
    else if (P.size === 2) {
      const o = [...P.entries()].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(prev[0] - o[0], prev[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
      P.set(e.pointerId, [e.clientX, e.clientY]); moved = true;
      if (d0 > 0) { const rc = box.getBoundingClientRect(); zoomAt(box, d1 / d0, (e.clientX + o[0]) / 2 - rc.left, (e.clientY + o[1]) / 2 - rc.top); }
    }
  });
  const up = e => { P.delete(e.pointerId); if (!P.size) setTimeout(() => { moved = false; }, 0); };
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);

  if (!document.getElementById('svmCss')) { const st = document.createElement('style'); st.id = 'svmCss'; st.textContent = `
.svmbox{position:relative;margin:0 20px 6px;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.06);padding-bottom:0;transition:padding .2s}
.svmbox.sel{padding-bottom:132px}
.svmz{position:relative;overflow:hidden;touch-action:none;user-select:none}
.svmi{transform-origin:0 0}
.svlift{animation:svup .2s ease-out}@keyframes svup{from{transform:translateY(0)}}
.svfade{animation:svfd .2s}@keyframes svfd{from{fill-opacity:0}}
.svchip{position:absolute;left:8px;bottom:8px;background:rgba(43,43,41,.75);color:#fff;border-radius:12px;padding:3px 10px;font-size:12px;pointer-events:none}
.svzc{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px}
.svzc button{width:44px;height:44px;border-radius:50%;background:#fff;border:1px solid var(--line);box-shadow:0 1px 4px rgba(0,0,0,.18);font-size:20px;line-height:1;color:var(--ink)}
.svsheet{position:absolute;left:0;right:0;bottom:0;height:132px;box-sizing:border-box;background:var(--card);border-radius:16px 16px 0 0;box-shadow:0 -2px 10px rgba(0,0,0,.14);padding:8px 14px 10px;animation:svsl .2s ease-out}
.svsheet .grab{display:block;width:36px;height:4px;border-radius:2px;background:#D9D4CF;margin:0 auto 8px}
@keyframes svsl{from{transform:translateY(100%)}}`; document.head.appendChild(st); }
  window.JJJSVMAP = { html, reset };
})();
