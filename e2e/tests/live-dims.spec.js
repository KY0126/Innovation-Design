// 實用版 S111 家的尺寸：/api/home/dims/:hid 改接 jjj.home_dims_current／jjj.home_dims_put（模擬，規則同 supabase/migrations/20261220023000_jjj_home_dims.sql）
const { test } = require('playwright/test');
const { fresh, expect } = require('./helpers');
const { familyDB, loginToApp, api, ME } = require('./live-db');

const desktopOnly = (info) => test.skip(info.project.name !== 'desktop');
const LIM = { corridor_cm: [30, 300], threshold_cm: [0, 30], bed_bath_cm: [50, 3000], outlets: [0, 10] };
const RANK = { staff: 4, ar: 3, photo: 2, manual: 1 };

function withDims(M) {
  const st = M.st; st.db.home_dims = [];
  const isMember = (hid) => st.db.members.some((m) => m.household_id === hid && m.user_id === (st.me ? st.me.id : ME));
  const fail = (msg) => ({ __err: msg });
  st.rpc.home_dims_current = (b) => {
    if (!isMember(b.p_hid)) return [];
    const best = {};
    for (const d of st.db.home_dims.filter((x) => x.household_id === b.p_hid && !x.superseded)) {
      const k = [d.key, d.room || '', d.sku || ''].join('|'), o = best[k];
      if (!o || RANK[d.src] > RANK[o.src] || (RANK[d.src] === RANK[o.src] && d.at >= o.at)) best[k] = d;
    }
    return Object.values(best).map((d) => ({ key: d.key, value: String(d.value), room: d.room, sku: d.sku, src: d.src, by_role: d.by_role, by_name: '陳測試', at: d.at }));
  };
  st.rpc.home_dims_put = (b) => {
    if (!isMember(b.p_hid)) return fail('沒有權限改這個家的尺寸');
    for (const it of b.p_items) {
      const l = LIM[it.key]; if (!l) return fail('不認得這個尺寸：' + it.key);
      if (!(it.value >= l[0] && it.value <= l[1])) return fail('數字超出合理範圍：' + it.key);
      if (it.src === 'staff') return fail('只有門市店員能存「店員丈量」');
    }
    for (const it of b.p_items) {
      st.db.home_dims.filter((x) => x.household_id === b.p_hid && x.key === it.key && (x.room || '') === (it.room || '') && (x.sku || '') === (it.sku || '') && x.src === it.src).forEach((x) => { x.superseded = true; });
      st.db.home_dims.push({ household_id: b.p_hid, key: it.key, value: it.value, room: it.room, sku: it.sku, src: it.src, by_role: '家人', at: new Date(Date.now() + st.db.home_dims.length * 1000).toISOString(), superseded: false });
    }
    return b.p_items.length;
  };
  return M;
}

test('實用版 S111：家的尺寸讀寫走 home_dims_current／home_dims_put，格式同 Demo；範圍與權限由資料庫函式擋', async ({ page }, info) => {
  desktopOnly(info);
  await page.setViewportSize({ width: 390, height: 844 });
  await fresh(page, false);
  const M = withDims(familyDB());
  await loginToApp(page, M);
  expect((await api(page, '/home/dims/7')).body).toEqual({ dims: [] });
  // 一次存兩個（AR、手動），回傳目前值
  const r = await api(page, '/home/dims/7', { method: 'POST', body: { items: [{ key: 'corridor_cm', value: '88.44', src: 'ar' }, { key: 'bed_bath_cm', value: 420, src: 'manual' }] } });
  expect(r.status).toBe(200);
  expect(r.body.ok).toBe(true);
  const cor = r.body.dims.find((d) => d.key === 'corridor_cm');
  expect(cor).toMatchObject({ value: 88.44, room: null, sku: null, src: 'ar', by_role: '家人', by_name: '陳測試' });
  expect(cor.at).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  // 單筆格式也可以；同來源新值蓋舊值，AR 仍比手動優先
  await api(page, '/home/dims/7', { method: 'POST', body: { key: 'corridor_cm', value: 95, src: 'manual' } });
  const g = (await api(page, '/home/dims/7')).body.dims;
  expect(g.filter((d) => d.key === 'corridor_cm')).toEqual([expect.objectContaining({ value: 88.44, src: 'ar' })]);
  // 擋：超出範圍、家人存店員丈量、別人家
  expect((await api(page, '/home/dims/7', { method: 'POST', body: { key: 'threshold_cm', value: 99, src: 'manual' } })).body.error).toBe('數字超出合理範圍：threshold_cm');
  expect((await api(page, '/home/dims/7', { method: 'POST', body: { key: 'threshold_cm', value: 2, src: 'staff' } })).body.error).toBe('只有門市店員能存「店員丈量」');
  expect((await api(page, '/home/dims/99', { method: 'POST', body: { key: 'threshold_cm', value: 2, src: 'manual' } })).body.error).toBe('沒有權限改這個家的尺寸');
  expect((await api(page, '/home/dims/7', { method: 'POST', body: { items: [] } })).body.error).toBe('一次最多存 20 個數字');
  expect(M.st.db.home_dims.filter((x) => !x.superseded).length).toBe(3);
});
