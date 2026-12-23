#!/usr/bin/env node
// S130「用到才載入」的對照表工具（產生 jiujujia/lazy-map.js、逐頁比對畫面）
// 先在 repo 根目錄起站：python3 -m http.server 8790；Playwright 用 e2e/ 裝的那份。
//   node tools/lazy-map.cjs map            逐支拿掉一支程式，看哪些頁的畫面變了 → 重新產生對照表（約 15 分鐘）
//   node tools/lazy-map.cjs check          每一頁：只載需要的 vs ?nolazy=1 全載，畫面要一樣（約 10 分鐘）
//   node tools/lazy-map.cjs check m2,rb family   只比幾頁、幾種身分
// 什麼時候要跑：新增或改動「會改到別頁畫面」的程式之後。沒跑也不會壞：對照表沒寫到的程式與頁面一律等全部到齊。
const fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), JJ = path.join(ROOT, 'jiujujia');
const { chromium } = require(require.resolve('playwright', { paths: [path.join(ROOT, 'e2e'), process.cwd()] }));
const URL0 = `http://127.0.0.1:${process.env.PORT || 8790}/jiujujia/app.html`;
const ROLES = { family: 'chen@example.com', advisor: 'advisor@example.com', tech: 'tech@example.com', ambassador: 'amb@example.com', elder: 'elder@example.com' };
// 逐支比對抓不到（要兩支一起才看得出來），由 check 找到後補的
const EXTRA = { t3: ['s85.js'], b4: ['svc4.js'], wall: ['wish.js'], pc: ['homebar.js'], m1: ['ref.js'] };
// 後面的程式會包住前面程式的函式（不是 V／LOAD／J 的覆寫，要自己寫）
const WRAP = [['shopar.js', 'shop.js'], ['book5.js', 'appl.js'], ['plan3.js', 'appl.js'], ['plan3.js', 'book5.js'], ['home2.js', 'appl.js']];
const AUTH = ['boot', 'login', 'staffLogin', 'register', 'fgpw'];
const SAFE = ['data-hb', 'data-demo', 'data-for', 'data-p', 'data-nav', 'data-snav', 'data-a=big', 'data-a=back', 'data-a=pwEye', 'data-a=lgSso', 'data-a=guest', 'data-a=demoSheet', 'data-a=logout'];

const html = fs.readFileSync(path.join(JJ, 'app.html'), 'utf8');
const TAGS = [...html.slice(html.indexOf('window.JJJ={BP')).matchAll(/<script( type="jjj\/lazy")?[^>]* src="([\w-]+\.js)\?/g)].map(m => ({ name: m[2], lazy: !!m[1] }));
const LAZY = TAGS.filter(t => t.lazy).map(t => t.name);

async function open(b, role, { query = '', drop = '', hold = false, rec = false } = {}) {
  const c = await b.newContext({ viewport: { width: 393, height: 852 }, serviceWorkers: 'block', timezoneId: 'Asia/Taipei', locale: 'zh-TW' }), p = await c.newPage();
  await p.clock.setFixedTime(new Date('2026-12-23T10:00:00+08:00'));
  await p.addInitScript(() => { let s = 1; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; try { localStorage.setItem('jjj_g_off', '1'); } catch (e) { } });
  await p.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.route('**/*.{png,jpg,jpeg,webp,mp4,glb}*', r => r.abort());
  if (hold) await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { JJJLAZY.preload = () => { }; })); // 不要背景預載，只看「需要的」夠不夠
  if (rec) await p.addInitScript(() => { // 記下每支程式一載入就設定、讀取了哪些 V／LOAD／J
    const R = window.__R = {}, r = (k, v) => { const s = document.currentScript, f = s && s.src && s.src.split('/').pop().split('?')[0]; if (f) { const o = R[f] = R[f] || {}; (o[k] = o[k] || []).push(v); } };
    const wrap = (o, n) => new Proxy(o, { get(t, k) { if (typeof k === 'string') r(n + '.get', k); return t[k]; }, set(t, k, v) { r(n + '.set', k); t[k] = v; return true; } });
    let J; Object.defineProperty(window, 'JJJ', { configurable: true, get: () => J, set: o => { o.V = wrap(o.V, 'V'); o.LOAD = wrap(o.LOAD, 'LOAD'); J = wrap(o, 'J'); } });
  });
  await p.goto(URL0 + '?nolazy=1'); await p.waitForFunction(() => window.JJJ && JJJ.S.stack[0] === 'login');
  if (role) { await p.evaluate(async em => { const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-JJJ': '1' }, body: JSON.stringify({ email: em, password: 'demo1234' }) }); if (!r.ok) throw new Error('登入失敗 ' + em); }, ROLES[role]); await p.waitForTimeout(500); }
  const store = await p.evaluate(() => JSON.stringify({ ...localStorage }));
  if (drop) await p.route('**/jiujujia/' + drop + '*', r => r.abort());
  const go = async () => {
    await p.evaluate(s => { localStorage.clear(); const o = JSON.parse(s); for (const k in o) localStorage.setItem(k, o[k]); }, store);
    await p.goto('about:blank'); await p.goto(URL0 + query);
    await p.waitForFunction(r => window.JJJ && JJJ.S.stack[0] !== 'boot' && (JJJ.S.stack[0] === 'login') === !r, role || '', { timeout: 15000 });
    await p.waitForTimeout(350);
  };
  await go(); return { p, c, go };
}
const shot = (p, v, ms) => p.evaluate(async ([v, ms]) => {
  const S = JJJ.S, nap = t => new Promise(r => setTimeout(r, t));
  window.__base = window.__base || S.stack.slice(); S.stack = window.__base.slice();
  try { if (v !== S.stack[S.stack.length - 1]) JJJ.go(v); else JJJ.render(); } catch (e) { return 'ERR ' + e.message; }
  for (let i = 0; i < 300 && !(window.JJJLAZY.eager || JJJLAZY.ok(v)); i++) await nap(20);
  await nap(ms);
  const one = e => e.outerHTML.replace(/\s+/g, ' ');
  return S.stack.join('/') + '§' + document.getElementById('view').innerHTML.replace(/\s+/g, ' ') + '||' + [...document.getElementById('app').children].filter(x => !/^(view|toast)$/.test(x.id) && !x.classList.contains('sbar')).map(one).join('');
}, [v, ms]);
const pool = async (n, L, f) => { L = L.slice(); await Promise.all(Array.from({ length: n }, async () => { while (L.length) await f(L.shift()); })); };

async function check(b, views, roles) {
  const jobs = []; for (const r of roles) for (let i = 0; i < views.length; i += 40) jobs.push([r, views.slice(i, i + 40)]);
  const bad = []; let n = 0;
  await pool(6, jobs, async ([role, vs]) => {
    const [A, L] = await Promise.all([open(b, role, { query: '?nolazy=1' }), open(b, role, { hold: true })]);
    for (const v of vs) {
      let x, y; for (const ms of [320, 1500]) { [x, y] = await Promise.all([A, L].map(async q => { await q.go(); return shot(q.p, v, ms); })); if (x === y) break; }
      n++; if (x === y || x.startsWith('ERR') || /maplibregl/.test(x + y)) continue; // 這個身分本來就開不了的頁、地圖（畫的時間不一定）不算
      let i = 0; while (x[i] === y[i]) i++; bad.push([role, v, '全載：' + x.slice(Math.max(0, i - 60), i + 110), '只載需要的：' + y.slice(Math.max(0, i - 60), i + 110)].join('\n   '));
    }
    await A.c.close(); await L.c.close();
  });
  console.log(`比對 ${n} 頁次，不一樣 ${bad.length}`); if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1; }
}

async function map(b, views) {
  // 1. 逐支拿掉，看哪些頁變了（同一頁以多數結果為準；時好時壞的寧可多算）
  const D = {};
  await pool(3, LAZY, async f => { D[f] = {}; await Promise.all(Object.keys(ROLES).filter(r => r !== 'elder').map(async r => { const q = await open(b, r, { query: '?nolazy=1', drop: f }); D[f][r] = {}; for (const v of views) D[f][r][v] = await shot(q.p, v, 60); await q.c.close(); })); console.log('已比對', f); });
  // 2. 誰改寫了誰（V／LOAD／J）
  const q = await open(b, 'family', { query: '?nolazy=1', rec: true }), R = await q.p.evaluate(() => window.__R); await q.c.close();
  const at = (f, k) => new Set((R[f] || {})[k] || []), dep = {}, add = (a, x) => { const L = dep[a] = dep[a] || []; if (!L.includes(x)) L.push(x); };
  for (const n of ['V', 'LOAD', 'J']) LAZY.forEach((f, i) => { const t = new Set([...at(f, n + '.set'), ...at(f, n + '.get')]); LAZY.slice(0, i).forEach(g => { if ([...at(g, n + '.set')].some(k => t.has(k) && !(n === 'J' && k === 'LOAD'))) add(f, g); }); });
  WRAP.forEach(([a, x]) => add(a, x));
  // 首頁一定要的程式不能去改寫延後程式設定的東西（順序會反過來）
  TAGS.filter(t => !t.lazy).forEach(t => LAZY.forEach(g => { for (const n of ['V', 'LOAD']) for (const k of at(t.name, n + '.set')) if (at(g, n + '.set').has(k)) console.warn('注意：', t.name, '會被晚載的', g, '蓋掉', n + '.' + k, '→ 把', g, '也改成一開始就載'); }));
  const need = {};
  for (const v of views) {
    const S = new Set(EXTRA[v] || []);
    if (!AUTH.includes(v)) for (const r in D[LAZY[0]]) { const c = {}; LAZY.forEach(f => { const h = D[f][r][v]; c[h] = (c[h] || 0) + 1; }); const base = Object.entries(c).sort((a, x) => x[1] - a[1])[0][0]; LAZY.forEach(f => { if (D[f][r][v] !== base && !(r === 'ambassador' && f === 'pilot7.js' && v !== 'm0')) S.add(f); }); }
    LAZY.forEach(f => { if (at(f, 'V.set').has(v) || at(f, 'LOAD.set').has(v)) S.add(f); });
    need[v] = [...S].map(f => LAZY.indexOf(f)).filter(i => i >= 0).sort((a, x) => a - x);
  }
  fs.writeFileSync(path.join(JJ, 'lazy-map.js'), `// 揪居家｜S130 用到才載入的對照表：由 tools/lazy-map.cjs 產生，請勿手改
// js：延後載入的程式（依原本順序）；need：每一頁要哪幾支（js 的編號；沒列到的頁＝全部要等）；dep：這支要等哪幾支先跑
// auth：登入前的頁；safe：按了不用等全部程式的按鈕（換頁鈕會等那一頁要的程式）
window.JJJLAZYMAP = {
  js: ${JSON.stringify(LAZY).replace(/,/g, ', ')},
  auth: ${JSON.stringify(AUTH)},
  safe: ${JSON.stringify(SAFE)},
  dep: ${JSON.stringify(dep)},
  need: ${JSON.stringify(need).replace(/"(\w+)":/g, '$1:')}
};
`);
  console.log('已寫入 jiujujia/lazy-map.js；接著跑 check，並把 app.html 的 lazy-map.js 版號加一');
}

(async () => {
  const [cmd, vs, rs] = process.argv.slice(2);
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  try {
    const q = await open(b, 'family', { query: '?nolazy=1' }), all = await q.p.evaluate(() => Object.keys(JJJ.V)); await q.c.close();
    if (cmd === 'map') await map(b, all); else if (cmd === 'check') await check(b, vs ? vs.split(',') : all, rs ? rs.split(',') : Object.keys(ROLES)); else console.log('用法：node tools/lazy-map.cjs map｜check [頁,頁] [身分,身分]');
  } finally { await b.close(); }
})();
