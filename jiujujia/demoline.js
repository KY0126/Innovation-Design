// 揪居家 Demo 版：綁定自己的 LINE 與四種推播（12/07 S21；CLAUDE.md C13 例外）
// Demo 的資料仍只在瀏覽器；這裡只把「哪一種通知」送給 Edge Function demo-push，訊息內容與收件人由伺服器決定。
// 觸發：門市送出正式報價、夜間關懷長輩按「我很好」、長輩沒回應通知家人、師傅完工。實用版（JJJ_LIVE）不用這支。
(function () {
  const URL = 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/demo-push', KEY = 'sb_publishable_k-ePRVf5164vA9hp76YlLA_HgHclwY_', LS = 'jjj_demo_line';
  const st = () => { try { return JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { return null; } };
  const save = (v) => { try { if (v) localStorage.setItem(LS, JSON.stringify(v)); else localStorage.removeItem(LS); } catch (e) { /* 無痕模式 */ } };
  const of = window.fetch.bind(window);
  async function call(b) {
    const r = await of(URL, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(b) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok && r.status !== 429) throw new Error(d.error || d.reason || '連線不穩，請稍後再試');
    return d;
  }
  const KINDS = { quote: '方案好了', night: '昨晚還好嗎', noreply: '長輩沒回應', done: '施工完成' };
  const DL = {
    KINDS, state: st,
    async newCode() { const d = await call({ act: 'code' }); const v = { code: d.code, at: Date.now(), bound: false, off: (st() || {}).off || {} }; save(v); return v; },
    async check() { const v = st(); if (!v || !v.code) return v; const d = await call({ act: 'status', code: v.code }); v.bound = !!d.bound; v.expired = !!d.expired; save(v); return v; },
    async push(kind, data) { const v = st(); if (!v || !v.bound || (v.off && v.off[kind])) return { sent: false }; return call({ act: 'push', code: v.code, kind, data: data || {} }); },
    async unbind() { const v = st(); if (v && v.code) { try { await call({ act: 'unbind', code: v.code }); } catch (e) { /* 已刪 */ } } save(null); },
    setOff(kind, off) { const v = st() || {}; v.off = v.off || {}; v.off[kind] = !!off; save(v); },
  };
  window.JJJDL = DL;
  const RULES = [
    [/^\/api\/advisor\/quotes\/\d+$/, 'POST', (b) => ['quote', { total: b && b.total }]],
    [/^\/api\/care\/drill\/\d+$/, 'PUT', (b) => (b && b.outcome === '長輩確認' ? ['night', {}] : b && b.outcome === '通知家人' ? ['noreply', {}] : null)],
    [/^\/api\/tech\/orders\/\d+\/complete$/, 'POST', () => ['done', {}]],
  ];
  window.fetch = async function (u, o) {
    const res = await of(u, o);
    try {
      const v = st();
      if (!window.JJJ_LIVE && v && v.bound && res.ok) {
        const path = String(typeof u === 'string' ? u : (u && u.url) || '').replace(/^https?:\/\/[^/]+/, '').split('?')[0], m = ((o && o.method) || 'GET').toUpperCase();
        for (const [re, mm, f] of RULES) {
          if (mm !== m || !re.test(path)) continue;
          let b = null; try { b = o && o.body ? JSON.parse(o.body) : null; } catch (e) { /* 非 JSON */ }
          const k = f(b); if (k) DL.push(k[0], k[1]).catch(() => {});
          break;
        }
      }
    } catch (e) { /* 推播失敗不影響 Demo */ }
    return res;
  };
})();
