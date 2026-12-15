// 實用版（Live）員工端 API：門市店員（第 2 批）；師傅（第 3 批）、總部（第 4 批）接在後面
// 接在 live-api.js 的路由表後面：同一套 Demo 畫面（app.html 店員模式、consultant.html），回傳格式同 Demo 模擬後端（backend.js、store*.js）
// 權限由資料庫把關（jjj.is_store_staff：本門市門市店員或總部）；這裡再檢查一次，訊息才會跟 Demo 一樣
(function () {
  if (!window.JJJ_LIVE) return;
  function boot() {
    if (!window.JJJLIVEAPI || !window.JJJLIVEAPI.H) return setTimeout(boot, 30);
    const { q, rpc, db, J, E, ls, nf, oa, u5, label, R, T, work, touch, audit, uname, ctx, OPEN } = window.JJJLIVEAPI.H;
    const routes = window.JJJLIVEAPI._routes;
    const ADV = ['advisor', 'hq'];
    const v2 = (x, n = 200) => (typeof x === 'string' ? x.trim().slice(0, n) : '');
    const Ce = (h) => `${h.elder_name}家`;
    const today = () => T().ymd(T().now());
    const short = (iso) => T().short(ls(iso));
    const nowIso = () => new Date().toISOString();

    // 門市範圍：總部可用 ?store= 篩選，門市店員固定自己門市（同 Demo 的 c4）
    const storeOf = (c, qs) => { if (c.role === 'hq') { const s = qs && qs.get && v2(qs.get('store')); const st = s && R().storeByName(s); return st ? st.name : null; } return c.store; };
    async function hhOf(c, hid) {
      const h = await q(db('households').select('*').eq('id', Number(hid)).maybeSingle());
      if (!h) throw new E('找不到家庭', 404);
      if (c.role !== 'hq' && h.store !== c.store) throw new E('只能處理自己門市的資料', 403);
      return h;
    }
    const inStore = (qb, st, col = 'store') => (st ? qb.eq(col, st) : qb);
    async function hhMap(ids) {
      const L = [...new Set(ids.filter(Boolean))]; if (!L.length) return {};
      return Object.fromEntries((await q(db('households').select('*').in('id', L))).map((h) => [h.id, h]));
    }
    async function storeHH(st) { return q(inStore(db('households').select('*'), st)); }
    const ids = (L) => L.map((h) => h.id);
    async function nfN(b) { const o = nf(b); if (o && b.assignee_id) o.assignee = (await uname([b.assignee_id]))[b.assignee_id] || null; return o; }

    // 預約卡片（同 Demo 的 ja）：家庭、評估、聯絡人、長輩家電
    async function jaList(B) {
      if (!B.length) return [];
      const H = await hhMap(B.map((b) => b.household_id)), hids = Object.keys(H).map(Number);
      const [as, devs, mems] = await Promise.all([
        q(db('assessments').select('*').in('household_id', hids).order('id', { ascending: false })),
        q(db('devices').select('household_id, name, years, status, warn').in('household_id', hids).eq('home', 'parents').eq('source', '購買紀錄')),
        Promise.all(hids.map((id) => rpc('household_members', { p_household: id }).then((m) => [id, m]).catch(() => [id, []]))),
      ]);
      const N = await uname([...B.map((b) => b.assignee_id), ...Object.values(H).map((h) => h.created_by)]);
      const owner = Object.fromEntries(mems.map(([id, m]) => { const h = H[id]; const o = (m || []).find((x) => x.user_id === h.created_by); return [id, o ? o.display_name : N[h.created_by] || null]; }));
      return B.map((b) => { const h = H[b.household_id] || {}; const a = as.find((x) => x.household_id === h.id);
        return { ...nf(b), assignee: N[b.assignee_id] || null, household_id: h.id, household: Ce(h), elder_name: h.elder_name, elder_note: h.elder_note, owner: owner[h.id] || null, phase: h.phase || 0, assessment: u5(a), obs: h.obs || null, contacts: h.contacts || [], devices: devs.filter((d) => d.household_id === h.id).map(({ household_id, ...d }) => d) }; });
    }
    // 差異回報（同 Demo 的 $p）
    async function diffOut(L) {
      if (!L.length) return [];
      const H = await hhMap(L.map((d) => d.household_id)), bk = await q(db('bookings').select('id, code').in('id', [...new Set(L.map((d) => d.booking_id))]));
      const pv = {}; for (const hid of Object.keys(H)) pv[hid] = await work.latestVersion(+hid);
      return L.map((d) => { const v = pv[d.household_id], pin = v && (v.pins || []).find((p) => p.id === d.pin_id), b = bk.find((x) => x.id === d.booking_id);
        return { id: d.id, booking_id: d.booking_id, code: b && b.code, household_id: d.household_id, household: H[d.household_id] ? Ce(H[d.household_id]) : '', pkg: d.pkg, pin_id: d.pin_id, pin: pin ? pin.label : null, level: d.level, text: d.text, photo: !!d.photo, move: d.move || null, status: d.status, by: d.by_name, review_note: d.review_note, new_ver: d.new_ver, when: short(d.created_at) }; });
    }
    // 個案方案頁（同 Demo 的 l5）
    async function planView(h) {
      const [pl, as, ins, ds] = await Promise.all([
        q(db('plans').select('*').eq('household_id', h.id).in('status', ['待確認', '已確認']).order('id', { ascending: false }).limit(1)),
        q(db('assessments').select('*').eq('household_id', h.id).order('id', { ascending: false }).limit(1)),
        q(db('bookings').select('*').eq('household_id', h.id).eq('kind', '到府安裝').neq('status', '已取消').order('id', { ascending: false }).limit(1)),
        q(db('site_diffs').select('*').eq('household_id', h.id).order('id', { ascending: false }).limit(20)),
      ]);
      const p = oa(pl[0]); if (p && pl[0].advisor_id) p.advisor = (await uname([pl[0].advisor_id]))[pl[0].advisor_id] || null;
      const [pv, versions, fp] = await Promise.all([work.latestVersion(h.id).then(work.versionOut), work.versionsOf(h.id), q(db('floorplans').select('layout, note, updated_at').eq('household_id', h.id).maybeSingle())]);
      return { household_id: h.id, household: Ce(h), elder_name: h.elder_name, elder_note: h.elder_note, phase: h.phase || 0, plan: p, assessment: u5(as[0]), pv, versions,
        install: ins[0] ? { ...(await nfN(ins[0])), packages: await work.packagesOf(ins[0].id) } : null, diffs: await diffOut(ds), floorplan: fp ? { layout: fp.layout, note: fp.note, updated_at: ls(fp.updated_at) } : null };
    }

    // 方案圖面標記（同 Demo 的 qp、defaultPins）
    const PIN_K = ['light', 'door', 'btn', 'gw', 'motion', 'ac', 'rail', 'note'];
    const cleanPins = (L) => L.slice(0, 40).map((g, i) => ({ id: v2(g.id, 8) || `P${i + 1}`, pkg: ['A', 'B', 'C', 'S'].includes(g.pkg) ? g.pkg : 'A', k: PIN_K.includes(g.k) ? g.k : 'note', label: v2(g.label, 40) || '標記',
      x: Math.max(0, Math.min(9, Number(g.x) || 0)), y: Math.max(0, Math.min(9, Number(g.y) || 0)), room: v2(g.room, 10), st: ['plan', 'done', 'diff'].includes(g.st) ? g.st : 'plan', note: v2(g.note, 60) || undefined }));
    function defaultPins(sel, o = {}) {
      const L = [], F = (id, pkg, k, lb, x, y, room) => L.push({ id, pkg, k, label: lb, x, y, room, st: 'plan' });
      if (sel.night) { F('L1', 'B', 'light', '感應小夜燈｜床邊', 3.08, 1, '臥室'); F('L2', 'B', 'light', '感應小夜燈｜走道', 4.2, 3.66, '走道'); F('L3', 'B', 'light', '感應小夜燈｜浴室門口', 5.3, 3.25, '浴室');
        F('D1', 'A', 'door', 'WiZ 動作感應器｜浴室門口', 4.75, 3.5, '浴室'); F('D2', 'A', 'door', 'WiZ 動作感應器｜大門', 8.1, 8, '玄關'); F('BT', 'A', 'btn', 'KINYO 床邊呼叫鈴｜浴室', 5.8, 1, '浴室'); F('GW', 'A', 'gw', 'WiZ 全彩球泡｜客廳', 6.5, 6, '客廳'); }
      if (sel.morning) { F('M1', 'A', 'motion', 'WiZ 動作感應器｜客廳', 5.4, 6.4, '客廳'); F('D3', 'A', 'door', 'WiZ 動作感應器｜臥室門口', 2, 3.5, '臥室'); }
      if (o.threshold != null && o.threshold > 0.5) F('N1', 'B', 'strip', `門檻提示燈條｜浴室門檻 ${o.threshold} cm`, 5.15, 3.5, '浴室');
      return L;
    }
    // 工作包（同 Demo 的 ensurePackages）
    const PKG = { A: ['起身感應與呼叫鈴安裝', '師傅'], B: ['夜間照明', '師傅'], S: ['設備檢修', '師傅'] };
    async function ensurePackages(bid, hid, sel, o = {}) {
      const have = new Set((await q(db('work_packages').select('code').eq('booking_id', bid))).map((x) => x.code));
      const add = async (code, who) => { if (have.has(code)) return; await q(db('work_packages').insert({ booking_id: bid, household_id: hid, code, name: PKG[code][0], team: PKG[code][1], assignee_id: who || null })); have.add(code); };
      if (sel.night) await add('B', o.b); if (sel.night || sel.morning) await add('A', o.a); if (o.service) await add('S', o.a);
      if (have.has('A') && have.has('B')) await q(db('work_packages').update({ prereq: 'B' }).eq('booking_id', bid).eq('code', 'A'));
    }
    const codeFor = async (pfx) => rpc('next_code', { p_prefix: `${pfx}-${today().replace(/-/g, '')}` });
    // 提醒轉維護工單草稿（同 Demo 的 Ka）
    async function reminderDraft(r, h, uid) {
      const code = await codeFor('M');
      const [b] = await q(db('bookings').insert({ code, household_id: h.id, kind: '設備維護', store: h.store, slot_start: '', status: '待確認', note: `${r.device}｜${r.kind}`, created_by: uid }).select('*'));
      await ensurePackages(b.id, h.id, {}, { service: true });
      await q(db('reminders').update({ status: '已建立工單', booking_id: b.id, by_family: false }).eq('id', r.id));
      return b;
    }

    // 個案清單（同 store2.js 的 cases／caseDetail）
    const STAGES = ['待問診', '待報價', '待長輩確認', '施工中', '售後'];
    const fmtSlot = (t) => String(t || '').replace('T', ' ').slice(5, 16).replace('-', '/');
    async function cases(st) {
      const H = await storeHH(st); if (!H.length) return [];
      const I = ids(H);
      const [bk, pl, qt, ce, rq, as, mems] = await Promise.all([
        q(db('bookings').select('id, household_id, code, kind, status, slot_start').in('household_id', I).in('kind', ['門市諮詢', '到府安裝']).order('id', { ascending: false })),
        q(db('plans').select('id, household_id, status, one_time, monthly').in('household_id', I).order('id', { ascending: false })),
        q(db('quotes').select('household_id, version, total, status').in('household_id', I).order('version', { ascending: false })),
        q(db('care_events').select('household_id').in('household_id', I).eq('followed_up', false)),
        q(db('requests').select('household_id').in('household_id', I).eq('status', '待處理')),
        q(db('assessments').select('household_id').in('household_id', I)),
        uname(H.map((h) => h.created_by)),
      ]);
      const out = [];
      for (const h of H) {
        const cons = bk.find((b) => b.household_id === h.id && b.kind === '門市諮詢'), inst = bk.find((b) => b.household_id === h.id && b.kind === '到府安裝');
        const plan = pl.find((p) => p.household_id === h.id) || null, qq = qt.find((x) => x.household_id === h.id), quote = qq ? { ver: qq.version, total: qq.total, status: qq.status } : null;
        const care = ce.filter((x) => x.household_id === h.id).length, req = rq.filter((x) => x.household_id === h.id).length;
        let s = null, next = '';
        if (inst && inst.status === '已完成') { s = '售後'; next = care || req ? `待事後關心 ${care} 件、家庭需求 ${req} 件` : '定期關心'; }
        else if (inst) { s = '施工中'; next = `到府 ${fmtSlot(inst.slot_start)}｜${inst.status}`; }
        else if (plan && plan.status === '已確認') { s = '施工中'; next = '待排程派工'; }
        else if (quote && quote.status === '待長輩確認') { s = '待長輩確認'; next = `正式報價第 ${quote.ver} 版待長輩同意`; }
        else if (plan) { s = '待報價'; next = '方案草稿待整合成正式報價'; }
        else if (cons && cons.status !== '已完成') { s = '待問診'; next = `門市諮詢 ${fmtSlot(cons.slot_start)}${cons.status === '待指派' ? '｜待指派' : ''}`; }
        else if (cons) { s = '待報價'; next = '已問診，待建立方案'; }
        if (!s) continue;
        out.push({ hid: h.id, household: Ce(h), elder_note: h.elder_note, owner: mems[h.created_by] || null, store: h.store, stage: s, next, care, req, assessed: as.some((a) => a.household_id === h.id), booking_id: cons ? cons.id : null, plan, quote, install: inst || null });
      }
      return out.sort((a, b) => STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage));
    }
    async function caseDetail(c) {
      const [a, E2, Q2] = await Promise.all([
        q(db('assessments').select('answers, measures, dims, lights, rec, created_at').eq('household_id', c.hid).order('id', { ascending: false }).limit(1)),
        q(db('care_events').select('id, occurred_at, kind, title, outcome, followed_up').eq('household_id', c.hid).order('occurred_at', { ascending: false }).limit(5)),
        q(db('requests').select('id, kind, note, status, created_at').eq('household_id', c.hid).order('id', { ascending: false }).limit(5)),
      ]);
      const x = a[0];
      return { ...c, assessment: x ? { answers: x.answers || {}, measures: u5(x).measures, lights: x.lights || [], rec: x.rec, at: ls(x.created_at) } : null,
        care_events: E2.map((e) => ({ ...e, occurred_at: ls(e.occurred_at), followed_up: e.followed_up ? 1 : 0 })), requests: Q2.map((r) => ({ ...r, created_at: ls(r.created_at) })) };
    }

    const add = (...r) => routes.splice(routes.length, 0, r);
    // ── 門市店員 ──
    add('GET', /^\/api\/advisor\/bookings$/, ADV, async (c, m, b, qs) => {
      const st = storeOf(c, qs), d = today();
      const B = await q(inStore(db('bookings').select('*').eq('kind', '門市諮詢').in('status', ['待指派', '已指派']).gte('slot_start', d), st).order('slot_start'));
      return J({ today: d, bookings: await jaList(B) });
    });
    add('GET', /^\/api\/advisor\/todos$/, ADV, async (c, m, b, qs) => {
      const H = await storeHH(storeOf(c, qs)), I = ids(H), name = (id) => { const h = H.find((x) => x.id === id); return h ? Ce(h) : ''; };
      if (!I.length) return J({ care: [], requests: [] });
      const [ce, rq] = await Promise.all([
        q(db('care_events').select('id, title, outcome, occurred_at, household_id').in('household_id', I).eq('followed_up', false).order('occurred_at', { ascending: false })),
        q(db('requests').select('id, kind, note, status, created_at, household_id').in('household_id', I).eq('status', '待處理').order('id', { ascending: false })),
      ]);
      return J({ care: ce.map((e) => ({ ...e, occurred_at: ls(e.occurred_at), elder_name: (H.find((h) => h.id === e.household_id) || {}).elder_name, household: name(e.household_id), when: short(e.occurred_at) })),
        requests: rq.map((r) => ({ ...r, created_at: ls(r.created_at), elder_name: (H.find((h) => h.id === r.household_id) || {}).elder_name, household: name(r.household_id), when: short(r.created_at) })) });
    });
    add('GET', /^\/api\/advisor\/home$/, ADV, async (c, m, b, qs) => {
      const st = storeOf(c, qs), d = today(), H = await storeHH(st), I = ids(H), name = (id) => { const h = H.find((x) => x.id === id); return h ? Ce(h) : ''; };
      const none = { today: d, store: st || '全部門市', kpi: { consults: 0, waiting: 0, review: 0, dispatch: 0, care: 0 }, insight: '今天的待辦都處理完了。', consults: [], diffs: [], drafts: [], reminders: [], waiting: [], installs: [], techs: [] };
      const techs = (await q(inStore(db('profiles').select('id, display_name').eq('role', 'tech').eq('disabled', false), st).order('created_at'))).map((t) => ({ id: t.id, name: t.display_name || '師傅' }));
      if (!I.length) return J({ ...none, techs });
      const [cons, sd, dr, rm, wt, ins, care] = await Promise.all([
        q(db('bookings').select('*').in('household_id', I).eq('kind', '門市諮詢').in('status', ['待指派', '已指派']).like('slot_start', d + '%').order('slot_start')),
        q(db('site_diffs').select('*').in('household_id', I).eq('status', '待審核').order('id')),
        q(db('bookings').select('*').in('household_id', I).eq('kind', '設備維護').eq('status', '待確認').order('id')),
        q(db('reminders').select('*').in('household_id', I).eq('status', '待處理').order('due').order('id')),
        q(db('plans').select('*').in('household_id', I).eq('status', '待確認').order('id')),
        q(db('bookings').select('*').in('household_id', I).neq('kind', '門市諮詢').in('status', ['已指派', '進行中']).like('slot_start', d + '%').order('slot_start')),
        q(db('care_events').select('id').in('household_id', I).eq('followed_up', false)),
      ]);
      const diffs = await diffOut(sd.sort((a, b) => (a.level === '暫停' ? 0 : 1) - (b.level === '暫停' ? 0 : 1) || a.id - b.id));
      const byFam = dr.length ? await q(db('reminders').select('booking_id').in('booking_id', dr.map((x) => x.id)).eq('by_family', true)) : [];
      const drafts = await Promise.all(dr.map(async (x) => ({ ...(await nfN(x)), household_id: x.household_id, household: name(x.household_id), packages: (await work.packagesOf(x.id)).map((p) => p.name), by_family: byFam.some((r) => r.booking_id === x.id) })));
      const reminders = rm.map((x) => ({ id: x.id, household_id: x.household_id, household: name(x.household_id), device: x.device, kind: x.kind, reason: x.reason, due: x.due }));
      const waiting = await Promise.all(wt.map(async (x) => ({ household_id: x.household_id, household: name(x.household_id), since: short(x.created_at), one_time: x.one_time, monthly: x.monthly, pv: await work.versionOut(await work.latestVersion(x.household_id)) })));
      const installs = await Promise.all(ins.map(async (x) => ({ ...(await nfN(x)), household_id: x.household_id, household: name(x.household_id), packages: (await work.packagesOf(x.id)).map((p) => ({ code: p.code, name: p.name, assignee: p.assignee, status: p.status })) })));
      const kpi = { consults: cons.length, waiting: waiting.length, review: diffs.length, dispatch: drafts.length + reminders.length, care: care.length };
      const stop = diffs.find((x) => x.level === '暫停');
      const insight = stop ? `${stop.household}的師傅暫停施工等您核准，請先處理差異回報。` : drafts.length ? `${drafts[0].household}已從 App 一鍵預約維護，確認時段後即可派工。`
        : diffs.length ? `有 ${diffs.length} 則師傅差異回報待審核，核准後圖面會產生新版本。` : waiting.length ? `${waiting[0].household}的方案已送出 ${waiting[0].since} 起尚未確認，可以打電話關心。` : '今天的待辦都處理完了。';
      return J({ today: d, store: st || '全部門市', kpi, insight, consults: await jaList(cons), diffs, drafts, reminders, waiting, installs, techs });
    });
    add('POST', /^\/api\/advisor\/plans$/, ADV, async (c, m, body) => {
      const h = await hhOf(c, body.household_id), RL = R();
      const sel = { mgr: 1 }, later = {};
      for (const it of RL.CATALOG) if (!it.exp && !it.lock) { if (it.later) { if (body.later && body.later[it.id]) later[it.id] = 1; } else if (body.sel && body.sel[it.id]) sel[it.id] = 1; }
      if (RL.CATALOG.some((it) => it.g && it.id !== 'alert' && sel[it.id])) sel.alert = 1; else delete sel.alert;
      const plan = RL.PLANS[body.plan] && !RL.PLANS[body.plan].exp ? body.plan : 'basic', pay = body.pay === 'y' ? 'y' : 'm', tot = RL.totals(sel, plan);
      const c2n = v2(body.c2n, 20), c2p = v2(body.c2p, 20), ewish = v2(body.ewish, 200);
      if (tot.guard && !c2n) throw new E('請填寫第二聯絡人姓名');
      const dur = Math.max(0, Math.min(7200, Number(body.duration_s) || 0)) || null, bid = Number(body.booking_id) || null;
      await q(db('plans').update({ status: '已取代' }).eq('household_id', h.id).eq('status', '待確認'));
      const [p] = await q(db('plans').insert({ household_id: h.id, advisor_id: c.uid, sel, later, plan_code: plan, pay, one_time: tot.one, monthly: tot.m, escort: !!body.escort, duration_s: dur, status: '待確認' }).select('id'));
      if (bid) await q(db('bookings').update({ status: '已完成', assignee_id: c.uid, completed_at: nowIso() }).eq('id', bid).eq('household_id', h.id).eq('kind', '門市諮詢'));
      const hu = { phase: Math.max(h.phase || 0, 2), updated_at: nowIso() };
      if (c2n) { const K = (h.contacts || []).filter((x) => x.r !== '第二聯絡人'); K.unshift({ n: c2n, r: '第二聯絡人', d: '依序通知', p: c2p || undefined }); hu.contacts = K; }
      await q(db('households').update(hu).eq('id', h.id));
      if (ewish) { const d = new Date(); await q(db('wishes').insert({ code: `WS-${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(Date.now()).slice(-4)}`, household_id: h.id, user_id: c.uid, store: h.store, home: 'parents', category: '其他', text: ewish, source: '門市代記｜長輩', status: '待分類' })); }
      if (dur) { try { await db('metrics').insert({ type: 'advisor', duration_s: dur, meta: { escort: !!body.escort, items: Object.keys(sel).length } }); } catch (e) {} }
      const as = await q(db('assessments').select('measures, dims').eq('household_id', h.id).order('id', { ascending: false }).limit(1));
      const th = as[0] ? u5(as[0]).measures.threshold_cm : null;
      const pins = Array.isArray(body.pins) ? cleanPins(body.pins) : defaultPins(sel, { threshold: th });
      await rpc('add_plan_version', { p_hid: h.id, p_plan: p.id, p_pins: pins, p_status: '草稿', p_reason: '門市店員建立方案' });
      await rpc('notify_household', { p_household: h.id, p_kind: 'plan', p_title: '門市店員送出改善方案', p_body: `一次付清 ${tot.one} 元${tot.m > 0 ? `，月費 ${tot.m} 元` : '，不收月費'}；請和長輩一起確認`, p_link: 'plan' });
      await audit('建立方案', Ce(h), `一次性 ${tot.one}／月費 ${tot.m}`);
      return J({ ok: true, totals: tot, household: Ce(h) });
    });
    add('GET', /^\/api\/advisor\/plan\/(\d+)$/, ADV, async (c, m) => J(await planView(await hhOf(c, m[1]))));
    add('PUT', /^\/api\/advisor\/plan\/(\d+)\/pins$/, ADV, async (c, m, body) => {
      const h = await hhOf(c, m[1]); if (!Array.isArray(body.pins)) throw new E('圖面資料不正確');
      const pins = cleanPins(body.pins), v = await work.latestVersion(h.id);
      if (v && v.status === '草稿') await q(db('plan_versions').update({ pins }).eq('id', v.id));
      else await rpc('add_plan_version', { p_hid: h.id, p_plan: v && v.plan_id, p_pins: pins, p_status: '草稿', p_reason: v2(body.reason, 60) || '門市店員調整圖面（需長輩再確認）' });
      await audit('調整方案圖面', Ce(h), `${pins.length} 個標記`);
      return J(await planView(h));
    });
    add('POST', /^\/api\/advisor\/plan\/(\d+)\/elder-confirm$/, ADV, async (c, m) => {
      const h = await hhOf(c, m[1]), v = await work.latestVersion(h.id);
      if (!v) throw new E('尚未建立方案圖面'); if (v.status !== '草稿') throw new E(`v${v.ver} 已鎖定，不需要重複確認`);
      const nv = await rpc('add_plan_version', { p_hid: h.id, p_plan: v.plan_id, p_pins: v.pins || [], p_status: '長輩已確認', p_reason: '長輩在門市看過安裝前後對比並同意' });
      await q(db('plan_versions').update({ status: '已取代' }).eq('id', v.id));
      await audit('長輩確認方案圖面', Ce(h), `v${nv} 鎖定`);
      return J(await planView(h));
    });
    add('POST', /^\/api\/advisor\/diffs\/(\d+)$/, ADV, async (c, m, body) => {
      const d = await q(db('site_diffs').select('*').eq('id', +m[1]).maybeSingle()); if (!d) throw new E('找不到差異回報', 404);
      const h = await hhOf(c, d.household_id); if (d.status !== '待審核') throw new E('這則回報已審核');
      const ok = body.action === 'approve', note = v2(body.note, 100) || null, v = await work.latestVersion(h.id), mv = d.move;
      const pins = ((v && v.pins) || []).map((p) => (p.id !== d.pin_id ? p : ok ? { ...p, st: 'plan', note: d.text.slice(0, 60), ...(mv ? { x: Math.max(0, Math.min(9, Number(mv.x))), y: Math.max(0, Math.min(9, Number(mv.y))) } : {}) } : { ...p, st: 'plan' }));
      let nv = null;
      if (ok) nv = await rpc('add_plan_version', { p_hid: h.id, p_plan: v && v.plan_id, p_pins: pins, p_status: '差異已核准', p_reason: `差異核准：${d.text.slice(0, 40)}` });
      else if (v) await q(db('plan_versions').update({ pins }).eq('id', v.id));
      await q(db('site_diffs').update({ status: ok ? '已核准' : '已退回', reviewed_by: c.uid, review_note: note, new_ver: nv, reviewed_at: nowIso() }).eq('id', d.id));
      await q(db('work_packages').update({ status: '進行中' }).eq('booking_id', d.booking_id).eq('code', d.pkg).eq('status', '暫停'));
      const bk = await q(db('bookings').select('code').eq('id', d.booking_id).maybeSingle());
      await audit(ok ? '核准差異回報' : '退回差異回報', bk && bk.code, ok ? `圖面 v${nv}` : note);
      return J(await planView(h));
    });
    add('POST', /^\/api\/advisor\/reminders\/(\d+)\/draft$/, ADV, async (c, m) => {
      const r = await q(db('reminders').select('*').eq('id', +m[1]).maybeSingle()); if (!r) throw new E('找不到提醒', 404);
      const h = await hhOf(c, r.household_id); if (r.status !== '待處理') throw new E('這則提醒已處理');
      const b = await reminderDraft(r, h, c.uid); await audit('建立維護工單草稿', b.code, `${Ce(h)}｜${r.device}`);
      return J({ ok: true, code: b.code });
    });
    add('POST', /^\/api\/advisor\/households\/(\d+)\/draft$/, ADV, async (c, m, body) => {
      const h = await hhOf(c, m[1]), dev = v2(body.device, 30) || '感應小夜燈｜走道', kind = v2(body.kind, 20) || '年度健檢';
      const [r] = await q(db('reminders').insert({ household_id: h.id, device: dev, kind, reason: v2(body.reason, 60) || '營運平台建立', due: today(), status: '待處理' }).select('*'));
      const b = await reminderDraft(r, h, c.uid); await audit('建立維護工單草稿', b.code, `${Ce(h)}｜${dev}`);
      return J({ ok: true, code: b.code });
    });
    // 正式報價、勾選、補助、家庭交付（同 store.js）
    add('GET', /^\/api\/advisor\/quotes\/(\d+)$/, ADV, async (c, m) => {
      const h = await hhOf(c, m[1]);
      const L = await q(db('quotes').select('*').eq('household_id', h.id).order('version', { ascending: false }));
      return J({ quotes: L.map((x) => ({ v: x.version, total: x.total, pending: x.pending, items: x.items || [], status: x.status, at: x.at || ls(x.created_at) })) });
    });
    add('POST', /^\/api\/advisor\/quotes\/(\d+)$/, ADV, async (c, m, body) => {
      const h = await hhOf(c, m[1]);
      const prev = await q(db('quotes').select('version').eq('household_id', h.id).order('version', { ascending: false }).limit(1)), v = ((prev[0] && prev[0].version) || 0) + 1;
      const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
      const [x] = await q(db('quotes').insert({ household_id: h.id, version: v, total: body.total | 0, pending: body.pending | 0, items, is_formal: true, advisor_id: c.uid, status: '待長輩確認', at: v2(body.at, 40) || null }).select('id'));
      await q(db('households').update({ phase: Math.max(h.phase || 0, 2), updated_at: nowIso() }).eq('id', h.id));
      await rpc('notify_household', { p_household: h.id, p_kind: 'quote', p_title: `正式報價第 ${v} 版`, p_body: '門市店員已送出正式報價，請和長輩一起確認；長輩同意後才成交', p_link: 'quote' });
      // LINE 推播（家人有加官方帳號才會收到；失敗不影響報價）
      try { const C = window.JJJ_LIVE_CFG, { data: { session } } = await window.JJJLIVEAPI.H.sb().auth.getSession();
        await fetch(C.supabaseUrl + '/functions/v1/line-push', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey, Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ action: 'quote', quote_id: x.id }) }); } catch (e) {}
      await audit('送出正式報價', Ce(h), `第 ${v} 版｜${body.total | 0} 元`);
      return J({ v });
    });
    const kv = (tbl, col) => [
      ['GET', new RegExp(`^\\/api\\/advisor\\/${tbl === 'quote_selections' ? 'selections' : 'subsidy'}\\/(\\d+)$`), ADV, async (c, m) => { const h = await hhOf(c, m[1]); const r = await q(db(tbl).select(col).eq('household_id', h.id).maybeSingle()); return J({ [col === 'sel' ? 'sel' : 'data']: r ? r[col] : col === 'sel' ? null : {} }); }],
      ['PUT', new RegExp(`^\\/api\\/advisor\\/${tbl === 'quote_selections' ? 'selections' : 'subsidy'}\\/(\\d+)$`), ADV, async (c, m, body) => { const h = await hhOf(c, m[1]); await q(db(tbl).upsert({ household_id: h.id, [col]: (col === 'sel' ? body.sel : body.data) || {}, updated_by: c.uid, updated_at: nowIso() })); return J({ ok: true }); }],
    ];
    [...kv('quote_selections', 'sel'), ...kv('subsidies', 'data')].forEach((r) => add(...r));
    add('GET', /^\/api\/advisor\/choices\/(\d+)$/, ADV, async (c, m) => { const h = await hhOf(c, m[1]); const r = await q(db('hh_kv').select('v').eq('household_id', h.id).eq('k', 'choices').maybeSingle()); return J({ state: r ? r.v : null }); });
    add('GET', /^\/api\/advisor\/handoffs$/, ADV, async (c, m, b, qs) => {
      const I = ids(await storeHH(storeOf(c, qs))); if (!I.length) return J({ handoffs: [] });
      return J({ handoffs: (await q(db('family_handoffs').select('household_id, items, at').in('household_id', I).order('id', { ascending: false }).limit(20))).map((x) => ({ hid: x.household_id, items: x.items || [], at: x.at })) });
    });
    add('GET', /^\/api\/advisor\/drafts$/, ADV, async (c) => {
      const L = await q(db('plans').select('household_id, created_at').eq('advisor_id', c.uid).eq('status', '待確認').order('id', { ascending: false }));
      const H = await hhMap(L.map((x) => x.household_id));
      return J({ drafts: L.map((x) => ({ hid: x.household_id, elder_name: (H[x.household_id] || {}).elder_name, created_at: ls(x.created_at) })) });
    });
    add('GET', /^\/api\/advisor\/cases$/, ADV, async (c, m, b, qs) => J({ cases: await cases(storeOf(c, qs)) }));
    add('GET', /^\/api\/advisor\/cases\/(\d+)$/, ADV, async (c, m, b, qs) => { const x = (await cases(storeOf(c, qs))).find((y) => y.hid === +m[1]); if (!x) throw new E('找不到案件', 404); return J({ case: await caseDetail(x) }); });
    add('GET', /^\/api\/advisor\/orders$/, ADV, async (c, m, b, qs) => {
      const H = await storeHH(storeOf(c, qs)), I = ids(H); if (!I.length) return J({ orders: [] });
      return J({ orders: (await q(db('orders').select('*').in('household_id', I).order('id', { ascending: false }))).map((o) => { const h = H.find((x) => x.id === o.household_id); return { ...o, created_at: ls(o.created_at), confirmed_at: ls(o.confirmed_at), items: o.items || [], elder_name: h.elder_name, store: h.store, household: Ce(h) }; }) });
    });
    add('POST', /^\/api\/advisor\/orders\/(\d+)\/confirm$/, ADV, async (c, m) => {
      const o = await q(db('orders').select('*').eq('id', +m[1]).maybeSingle()); if (!o) throw new E('找不到訂單', 404);
      await hhOf(c, o.household_id);
      await q(db('orders').update({ status: '已確認', confirmed_at: nowIso() }).eq('id', o.id));
      await rpc('notify_household', { p_household: o.household_id, p_kind: 'plan', p_title: '門市店員已確認訂單 ' + o.code, p_body: '', p_link: 'order:' + o.id });
      return J({ ok: true });
    });
    // 門市待辦（門市店員與總部共用；同 Demo 的 /api/admin/*）
    add('POST', /^\/api\/admin\/requests\/(\d+)\/done$/, ADV, async (c, m) => {
      const r = await q(db('requests').select('*').eq('id', +m[1]).maybeSingle()); if (!r) throw new E('找不到資料', 404);
      await hhOf(c, r.household_id);
      await q(db('requests').update({ status: '已處理', handled_by: c.uid, handled_at: nowIso() }).eq('id', r.id));
      await audit('處理門市待辦', r.kind); return J({ ok: true });
    });
    add('POST', /^\/api\/admin\/care\/(\d+)\/followup$/, ADV, async (c, m) => {
      const e = await q(db('care_events').select('id, title, household_id').eq('id', +m[1]).maybeSingle()); if (!e) throw new E('找不到資料', 404);
      await hhOf(c, e.household_id);
      await q(db('care_events').update({ followed_up: true }).eq('id', e.id));
      await audit('完成事後關心', e.title); return J({ ok: true });
    });
    add('POST', /^\/api\/admin\/installs\/(\d+)\/schedule$/, ADV, async (c, m, body) => {
      const g = await q(db('bookings').select('*').eq('id', +m[1]).in('kind', ['到府安裝', '設備維護']).maybeSingle()); if (!g) throw new E('找不到資料', 404);
      const h = await hhOf(c, g.household_id);
      if (!['待排程', '待確認', '已指派'].includes(g.status)) throw new E('這張工單已開始或完成，無法重新排程');
      const dd = v2(body.date, 10), tt = v2(body.time, 5), S = T().parseSlot(`${dd}T${tt}`);
      if (!S) throw new E('請選擇日期與時間'); if (S < T().now()) throw new E('到府時間不能早於現在');
      const tech = await q(db('profiles').select('id, display_name, store, role, disabled').eq('id', String(body.tech_id || '')).maybeSingle());
      if (!tech || tech.role !== 'tech' || tech.disabled) throw new E('請選擇師傅');
      const x = `${dd}T${tt}`, end = new Date(S.getTime() + 2 * 36e5), y = T().slotOf(end, T().hm(end));
      const clash = await q(db('bookings').select('code').eq('assignee_id', tech.id).neq('id', g.id).in('status', ['已指派', '進行中']).lt('slot_start', y).gt('slot_end', x).limit(1));
      if (clash.length) throw new E(`${tech.display_name} 在這個時段已有工單 ${clash[0].code}`, 409);
      await q(db('bookings').update({ slot_start: x, slot_end: y, assignee_id: tech.id, status: '已指派' }).eq('id', g.id));
      // 工作包：A／S 給主師傅，B（夜間照明）給第二位師傅或同門市另一位（同 Demo 的 wD）
      await q(db('work_packages').update({ assignee_id: tech.id }).eq('booking_id', g.id).in('code', ['A', 'S']));
      const pb = await q(db('work_packages').select('id, assignee_id').eq('booking_id', g.id).eq('code', 'B').maybeSingle());
      if (pb) { let who = body.tech_b_id ? String(body.tech_b_id) : null;
        if (!who && !pb.assignee_id) { const o = await q(db('profiles').select('id').eq('role', 'tech').eq('disabled', false).eq('store', g.store).neq('id', tech.id).limit(1)); who = o[0] ? o[0].id : tech.id; }
        if (who) await q(db('work_packages').update({ assignee_id: who }).eq('id', pb.id)); }
      await q(db('reminders').update({ status: '已派工' }).eq('booking_id', g.id));
      await touch(h.id);
      await rpc('notify_household', { p_household: h.id, p_kind: 'install', p_title: g.kind === '設備維護' ? '維護已排定' : '到府安裝已排定', p_body: `${label(x, y)}｜師傅 ${tech.display_name || ''}`, p_link: 'install' });
      await audit(g.kind === '設備維護' ? '派工' : '排定到府安裝', g.code, `${label(x, y)}｜${tech.display_name || ''}`);
      return J({ ok: true, label: label(x, y) });
    });
    // 真實格局（第 2 批新增；Demo 沒有這支，畫面在 live-layout.js 的編輯器）
    add('GET', /^\/api\/advisor\/floorplan\/(\d+)$/, ADV, async (c, m) => {
      const h = await hhOf(c, m[1]);
      const [fp, as] = await Promise.all([q(db('floorplans').select('layout, note, updated_at, updated_by').eq('household_id', h.id).maybeSingle()), q(db('assessments').select('measures, dims').eq('household_id', h.id).order('id', { ascending: false }).limit(1))]);
      return J({ household: Ce(h), layout: fp ? fp.layout : null, note: fp ? fp.note : null, updated_at: fp ? ls(fp.updated_at) : null, measures: as[0] ? u5(as[0]).measures : {} });
    });
    add('PUT', /^\/api\/advisor\/floorplan\/(\d+)$/, ADV, async (c, m, body) => {
      const h = await hhOf(c, m[1]), L = window.JJJLAYOUT ? window.JJJLAYOUT.norm(body.layout) : null;
      if (!L) throw new E('格局資料不正確');
      const note = v2(body.note, 100); if (/門牌|地址|號|巷|弄|路|街/.test(note)) throw new E('備註不寫地址或門牌');
      const layout = { bed: L.bed, bath: L.bath, ldy: L.ldy, kit: L.kit, top: L.top, hall: L.hall, bot: L.bot, fin: L.fin, ceil: L.ceil };
      await q(db('floorplans').upsert({ household_id: h.id, layout, note: note || null, updated_by: c.uid, updated_at: nowIso() }));
      await touch(h.id);
      await rpc('notify_household', { p_household: h.id, p_kind: 'plan', p_title: '門市店員畫好您家的格局了', p_body: '2D 施工圖、3D 鳥瞰和夜間模擬已換成您家的格局', p_link: 'plan' });
      await audit('更新真實格局', Ce(h), `總寬 ${L.W}｜走道 ${L.hall} mm`);
      return J({ ok: true, layout });
    });
    add('DELETE', /^\/api\/advisor\/floorplan\/(\d+)$/, ADV, async (c, m) => { const h = await hhOf(c, m[1]); await q(db('floorplans').delete().eq('household_id', h.id)); await audit('改回範本格局', Ce(h)); return J({ ok: true }); });

    // 格局編輯入口：App 店員模式的「案件詳情」、門市電腦版的個案頁
    const fpCard = (hid, fp) => `<div class="card lv-fp" style="margin-top:12px;display:flex;align-items:center;gap:10px;justify-content:space-between"><span><b>真實格局</b><span class="muted" style="display:block;font-size:.85em">${fp ? '已畫好｜家人與師傅看到的施工圖、3D 都用這份' : '尚未畫｜家人目前看到的是示意格局'}</span></span><button class="btn" style="width:auto;padding:8px 14px" data-lvfp="${hid}">${fp ? '修改格局' : '到府畫格局'}</button></div>`;
    const fpState = {};
    async function fpLoad(hid) { if (fpState[hid] === undefined) { try { const r = await q(db('floorplans').select('household_id').eq('household_id', hid).maybeSingle()); fpState[hid] = !!r; } catch (e) { fpState[hid] = false; } } return fpState[hid]; }
    (window.JJJHOOKS || (window.JJJHOOKS = [])).push((v, view) => {
      if (v !== 'acase') return; const S = window.JJJAPP && window.JJJAPP.S, c = S && S.acase; if (!c || view.querySelector('.lv-fp')) return;
      fpLoad(c.hid).then((fp) => { const sc = view.querySelector('.scroll'); if (sc && !sc.querySelector('.lv-fp')) sc.insertAdjacentHTML('afterbegin', fpCard(c.hid, fp)); });
    });
    if (/consultant\.html/.test(location.pathname)) new MutationObserver(() => {
      const J0 = window.JCON, v = document.getElementById('view'); if (!J0 || !v || J0.ST.view !== 'case' || !J0.ST.hid || v.querySelector('.lv-fp')) return;
      const hid = J0.ST.hid; fpLoad(hid).then((fp) => { if (!v.querySelector('.lv-fp') && J0.ST.view === 'case') v.insertAdjacentHTML('afterbegin', fpCard(hid, fp).replace('class="card lv-fp"', 'class="panel lv-fp" style="padding:12px 14px;margin-bottom:12px"').replace('class="btn"', 'class="b pri"')); });
    }).observe(document.getElementById('view') || document.body, { childList: true, subtree: true });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lvfp]'); if (!b || !window.JJJLAYOUT) return;
      const hid = +b.dataset.lvfp;
      window.JJJLAYOUT.editor(hid, (L) => { fpState[hid] = !!L; document.querySelectorAll('.lv-fp').forEach((x) => x.remove()); if (window.JJJAPP && window.JJJAPP.render) window.JJJAPP.render(); else if (window.JCON) window.JCON.render(); }).catch((x) => alert(x.message));
    });

    // ── 師傅（第 3 批） ──
    const TECH = ['tech', 'hq'];
    const STEPS = ['m', 'ph0', 'g', 's', 'b', 'scan', 'fine', 'test', 'ph1', 'rc', 'teach'];
    // 工單詳情（同 Demo 的 Q4）：電話、地址到府當天或施工中才完整顯示
    async function orderOut(b, c) {
      const h = await q(db('households').select('*').eq('id', b.household_id).maybeSingle()) || {};
      const [pl, as, ds, logs, pk] = await Promise.all([
        q(db('plans').select('*').eq('household_id', h.id).eq('status', '已確認').order('id', { ascending: false }).limit(1)),
        q(db('assessments').select('measures, dims').eq('household_id', h.id).order('id', { ascending: false }).limit(1)),
        q(db('site_diffs').select('id, pkg, pin_id, level, text, photo, status, by_name, review_note, new_ver, created_at').eq('booking_id', b.id).order('id', { ascending: false })),
        b.code ? q(db('audit').select('action, detail, at, user_id').eq('target', b.code).order('id')) : [],
        work.packagesOf(b.id),
      ]);
      const N = await uname([...logs.map((x) => x.user_id), h.created_by, b.assignee_id]);
      const show = c.role === 'hq' || (b.slot_start || '').slice(0, 10) === today() || b.status === '進行中', addr = h.address || '';
      const fp = await q(db('floorplans').select('layout').eq('household_id', h.id).maybeSingle());
      return { ...nf(b), assignee: N[b.assignee_id] || null, household_id: h.id, household: Ce(h), elder_name: h.elder_name, owner: N[h.created_by] || null,
        phone: show ? h.phone : h.phone ? h.phone.slice(0, 4) + '-***-***' : null,
        address: show ? addr : addr ? addr.slice(0, 6) + '（完整地址出發當天顯示）' : '尚未提供',
        plan: oa(pl[0]), measures: as[0] ? u5(as[0]).measures : {}, obs: h.obs || null,
        packages: pk.map((x) => ({ ...x, mine: c.role === 'hq' || x.assignee_id === c.uid })),
        pv: await work.versionOut(await work.latestVersion(h.id)),
        diffs: ds.map((d) => ({ ...d, photo: d.photo ? 1 : 0, created_at: ls(d.created_at), when: short(d.created_at) })),
        acceptance: await work.acceptanceOf(b.id),
        log: logs.map((x) => ({ action: x.action, detail: x.detail, at: ls(x.at), name: N[x.user_id] || null, when: short(x.at) })),
        floorplan: fp ? fp.layout : null };
    }
    async function myOrder(c, id) {
      const b = await q(db('bookings').select('*').eq('id', +id).maybeSingle());
      if (!b || b.kind === '門市諮詢') throw new E('找不到工單', 404);
      if (c.role !== 'hq' && b.assignee_id !== c.uid && !(await q(db('work_packages').select('id').eq('booking_id', b.id).eq('assignee_id', c.uid))).length) throw new E('這不是您的工單', 403);
      return b;
    }
    async function myPkg(c, b, code) {
      const P = (await work.packagesOf(b.id)).find((x) => x.code === String(code || '').toUpperCase());
      if (!P) throw new E('找不到工作包', 404);
      if (c.role !== 'hq' && P.assignee_id !== c.uid) throw new E(`工作包 ${P.code} 由${P.team}負責，您只能查看`, 403);
      return P;
    }
    // 圖面標記狀態（同 Demo 的 s5）
    async function pinState(hid, pkg, st, pid) {
      const v = await work.latestVersion(hid); if (!v) return;
      const pins = (v.pins || []).map((x) => ((pid ? x.id === pid : x.pkg === pkg) && x.k !== 'note' ? { ...x, st } : x));
      await q(db('plan_versions').update({ pins }).eq('id', v.id));
    }
    const reload = async (b, c) => J(await orderOut(await q(db('bookings').select('*').eq('id', b.id).single()), c));
    const stopped = async (b, pkg) => (await q(db('site_diffs').select('id').eq('booking_id', b.id).eq('pkg', pkg).eq('status', '待審核').eq('level', '暫停'))).length > 0;
    add('GET', /^\/api\/tech\/orders$/, TECH, async (c) => {
      const ST = ['已指派', '進行中', '待驗收', '已完成'];
      let L;
      if (c.role === 'hq') L = await q(db('bookings').select('*').neq('kind', '門市諮詢').in('status', ST).order('slot_start', { ascending: false }).limit(30));
      else {
        const pk = await q(db('work_packages').select('booking_id').eq('assignee_id', c.uid));
        const a = await q(db('bookings').select('*').neq('kind', '門市諮詢').in('status', ST).eq('assignee_id', c.uid));
        const b2 = pk.length ? await q(db('bookings').select('*').neq('kind', '門市諮詢').in('status', ST).in('id', [...new Set(pk.map((x) => x.booking_id))])) : [];
        const seen = new Set(); L = [...a, ...b2].filter((x) => !seen.has(x.id) && seen.add(x.id));
        L.sort((x, y) => (x.status === '已完成' ? 1 : 0) - (y.status === '已完成' ? 1 : 0) || String(x.slot_start).localeCompare(String(y.slot_start))); L = L.slice(0, 30);
      }
      return J({ today: today(), orders: await Promise.all(L.map((b) => orderOut(b, c))) });
    });
    add('GET', /^\/api\/tech\/orders\/(\d+)$/, TECH, async (c, m) => {
      const o = await orderOut(await myOrder(c, m[1]), c);
      if (window.JJJLAYOUT) window.JJJLAYOUT.setHome(o.floorplan || null); // 施工圖用這一家的真實格局
      return J(o);
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/start$/, TECH, async (c, m) => {
      const b = await myOrder(c, m[1]); if (!['已指派', '進行中'].includes(b.status)) throw new E('這張工單無法開始');
      const A = (await work.packagesOf(b.id)).find((x) => x.code === 'A'); if (A && A.locked) throw new E(`請等前置工作包 ${A.prereq} 完成`);
      await q(db('bookings').update({ status: '進行中', progress: Math.max(b.progress || 0, 2) }).eq('id', b.id));
      if (A && ['未開始', '可施工'].includes(A.status)) await q(db('work_packages').update({ status: '進行中', started_at: A.started_at ? undefined : nowIso() }).eq('id', A.id));
      await audit('開始安裝', b.code); return reload(b, c);
    });
    const pickSteps = (x) => { const o = {}; for (const k of STEPS) if (x && x[k]) o[k] = true; return o; };
    add('PUT', /^\/api\/tech\/orders\/(\d+)\/steps$/, TECH, async (c, m, body) => {
      const b = await myOrder(c, m[1]); if (b.status !== '進行中') throw new E('請先按「開始安裝」');
      const st = pickSteps(body.steps), n = Object.keys(st).length, pr = Math.min(5, 2 + Math.floor((n / STEPS.length) * 3.99));
      await q(db('bookings').update({ steps: st, diff: v2(body.diff, 100) || null, progress: pr }).eq('id', b.id));
      return J({ ok: true, progress: pr });
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/complete$/, TECH, async (c, m, body) => {
      const b = await myOrder(c, m[1]); if (b.status !== '進行中') throw new E('請先按「開始安裝」');
      const st = pickSteps(body.steps); if (Object.keys(st).length < STEPS.length) throw new E('請完成全部安裝步驟');
      if (await stopped(b, 'A')) throw new E('有暫停中的差異回報，請等門市店員核准');
      await q(db('work_packages').update({ status: '已完成', done_at: nowIso() }).eq('booking_id', b.id).eq('code', 'A'));
      const left = (await q(db('work_packages').select('id').eq('booking_id', b.id).neq('status', '已完成'))).length;
      await q(db('bookings').update({ status: left ? '進行中' : '待驗收', progress: 5, steps: st, diff: v2(body.diff, 100) || null }).eq('id', b.id));
      await pinState(b.household_id, 'A', 'done');
      await audit('完工', b.code, v2(body.diff, 100)); return reload(b, c);
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/packages\/([A-Za-z])\/start$/, TECH, async (c, m) => {
      const b = await myOrder(c, m[1]), P = await myPkg(c, b, m[2]);
      if (P.locked) throw new E(`請等前置工作包 ${P.prereq} 完成`); if (!['未開始', '可施工', '進行中'].includes(P.status)) throw new E('這個工作包無法開始');
      await q(db('work_packages').update(Object.assign({ status: '進行中' }, P.started_at ? {} : { started_at: nowIso() })).eq('id', P.id));
      if (b.status === '已指派') await q(db('bookings').update({ status: '進行中', progress: Math.max(b.progress || 0, 2) }).eq('id', b.id));
      await audit(`開始工作包 ${P.code}`, b.code, P.name); return reload(b, c);
    });
    add('PUT', /^\/api\/tech\/orders\/(\d+)\/packages\/([A-Za-z])\/steps$/, TECH, async (c, m, body) => {
      const b = await myOrder(c, m[1]), P = await myPkg(c, b, m[2]); if (P.status !== '進行中') throw new E('請先開始這個工作包');
      const o = {}; (P.step_names || []).forEach((x, i) => { if (body.steps && body.steps[i]) o[i] = true; });
      await q(db('work_packages').update({ steps: o }).eq('id', P.id)); return J({ ok: true });
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/packages\/([A-Za-z])\/complete$/, TECH, async (c, m) => {
      const b = await myOrder(c, m[1]), P = await myPkg(c, b, m[2]);
      if (P.code === 'A') throw new E('工作包 A 請用完工回報'); if (P.status !== '進行中') throw new E('請先開始這個工作包');
      if (Object.keys(P.steps || {}).length < (P.step_names || []).length) throw new E('請完成全部步驟');
      if (await stopped(b, P.code)) throw new E('有暫停中的差異回報，請等門市店員核准');
      await q(db('work_packages').update({ status: '已完成', done_at: nowIso() }).eq('id', P.id));
      await pinState(b.household_id, P.code, 'done');
      if (P.code === 'S') await q(db('devices').update({ status: '正常', warn: null }).eq('household_id', b.household_id).eq('source', '到府安裝').not('warn', 'is', null));
      const left = (await q(db('work_packages').select('id').eq('booking_id', b.id).neq('status', '已完成'))).length;
      if (!left && b.kind === '到府安裝') await q(db('bookings').update({ status: '待驗收', progress: 5 }).eq('id', b.id));
      else if (!left) { await q(db('bookings').update({ status: '已完成', progress: 6, completed_at: nowIso() }).eq('id', b.id)); await q(db('reminders').update({ status: '已完成' }).eq('booking_id', b.id)); }
      await audit(`完成${P.name}`, b.code, P.name); return reload(b, c);
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/pins\/([A-Za-z0-9]+)$/, TECH, async (c, m, body) => {
      const b = await myOrder(c, m[1]), v = await work.latestVersion(b.household_id), pin = v && (v.pins || []).find((x) => x.id === m[2]);
      if (!pin) throw new E('找不到圖面標記', 404);
      const P = (await work.packagesOf(b.id)).find((x) => x.code === pin.pkg);
      if (c.role !== 'hq' && (!P || P.assignee_id !== c.uid)) throw new E('這個標記屬於其他人員', 403);
      if (P && P.locked) throw new E(`請等前置工作包 ${P.prereq} 完成`);
      await pinState(b.household_id, pin.pkg, body.st === 'plan' ? 'plan' : 'done', pin.id); return reload(b, c);
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/diffs$/, TECH, async (c, m, body) => {
      const b = await myOrder(c, m[1]), text = v2(body.text, 120); if (!text) throw new E('請描述現場差異');
      const v = await work.latestVersion(b.household_id), pin = v && (v.pins || []).find((x) => x.id === v2(body.pin_id, 8));
      const pkg = pin ? pin.pkg : ['A', 'B', 'C', 'S'].includes(body.pkg) ? body.pkg : 'A', level = body.level === '暫停' ? '暫停' : '輕微';
      const move = body.move && Number.isFinite(Number(body.move.x)) ? { x: Number(body.move.x), y: Number(body.move.y) } : null;
      const me = await q(db('profiles').select('display_name').eq('id', c.uid).maybeSingle());
      await q(db('site_diffs').insert({ booking_id: b.id, household_id: b.household_id, pkg, pin_id: pin ? pin.id : null, level, text, photo: !!body.photo, move, by_id: c.uid, by_name: (me && me.display_name) || '師傅', status: '待審核' }));
      if (pin) await pinState(b.household_id, pkg, 'diff', pin.id);
      if (level === '暫停') await q(db('work_packages').update({ status: '暫停' }).eq('booking_id', b.id).eq('code', pkg));
      await audit(level === '暫停' ? '回報差異（暫停施工）' : '回報差異', b.code, text.slice(0, 40)); return reload(b, c);
    });
    add('POST', /^\/api\/tech\/orders\/(\d+)\/(accept|reject)$/, TECH, async (c, m, body) => {
      const b = await myOrder(c, m[1]), h = await q(db('households').select('elder_name').eq('id', b.household_id).single());
      if (m[2] === 'reject' && b.status !== '待驗收') throw new E('這張工單不在待驗收狀態');
      const ok = m[2] === 'accept', note = v2(body.note, 100);
      await rpc('install_finish', { p_booking: b.id, p_accept: ok, p_by_role: '長輩', p_by_name: h.elder_name, p_items: ok ? (Array.isArray(body.items) ? body.items.slice(0, 20) : []) : (body.areas || []), p_note: note || null });
      await audit(ok ? '長輩驗收通過' : '驗收退回', b.code, ok ? `${h.elder_name}在現場驗收｜摘要已同步給家人` : `${(body.areas || []).join('、')}｜${note || ''}`);
      if (ok) await rpc('notify_household', { p_household: b.household_id, p_kind: 'install', p_title: '到府安裝驗收通過', p_body: `${h.elder_name}在現場驗收通過，夜間關懷已啟用`, p_link: 'install' }).catch(() => {});
      return reload(b, c);
    });
    add('POST', /^\/api\/tech\/acceptance-result$/, TECH, async (c, m, body) => {
      await q(db('acceptance_results').upsert({ booking_code: String(body.code || '').slice(0, 30), first_pass: !!body.first_pass, by_id: c.uid })); return J({ ok: true });
    });

    // ── 總部後台（第 4 批）：門市店員共用的列表限自己門市，總部看全部 ──
    const HQ = ['hq'];
    const staffFn = async (body) => {
      const C = window.JJJ_LIVE_CFG, { data: { session } } = await window.JJJLIVEAPI.H.sb().auth.getSession();
      const r = await fetch(C.supabaseUrl + '/functions/v1/staff-admin', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.supabaseKey, Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify(body) });
      const d = await r.json().catch(() => ({})); if (!r.ok) throw new E(d.error || '沒有成功', r.status); return d;
    };
    add('GET', /^\/api\/admin\/overview$/, ADV, async (c, m, b, qs) => {
      const st = storeOf(c, qs), o = await rpc('admin_overview', { p_store: st || '' }), d = today();
      const H = await storeHH(st), I = ids(H);
      const tc = I.length ? await q(db('bookings').select('*').in('household_id', I).eq('kind', '門市諮詢').like('slot_start', d + '%').neq('status', '已取消').order('slot_start')) : [];
      const act = c.role === 'hq' ? await q(db('audit').select('action, target, detail, at, user_id').order('id', { ascending: false }).limit(10)) : [];
      const N = await uname(act.map((x) => x.user_id)), R0 = act.length ? await q(db('profiles').select('id, role').in('id', [...new Set(act.map((x) => x.user_id))])) : [];
      const { funnel, store, ...kpi } = o;
      return J({ store, today: d, kpi, funnel, today_consults: await jaList(tc), activity: act.map((x) => ({ action: x.action, target: x.target, detail: x.detail, at: ls(x.at), name: N[x.user_id] || null, role: (R0.find((r) => r.id === x.user_id) || {}).role || null, when: short(x.at) })) });
    });
    add('GET', /^\/api\/admin\/staff$/, ADV, async (c, m, b, qs) => {
      const st = storeOf(c, qs), L = await q(inStore(db('profiles').select('id, display_name, store, role').in('role', ['advisor', 'tech']).eq('disabled', false), st).order('created_at'));
      const f = (r) => L.filter((x) => x.role === r).map((x) => ({ id: x.id, name: x.display_name, store: x.store }));
      return J({ advisors: f('advisor'), techs: f('tech') });
    });
    add('GET', /^\/api\/admin\/bookings$/, ADV, async (c, m, b, qs) => {
      const st = storeOf(c, qs), since = new Date(Date.now() - 14 * 864e5).toISOString();
      const [cs, ins] = await Promise.all([
        q(inStore(db('bookings').select('*').eq('kind', '門市諮詢').or(`status.in.(待指派,已指派),created_at.gte.${since}`), st)),
        q(inStore(db('bookings').select('*').neq('kind', '門市諮詢').neq('status', '已取消'), st).order('slot_start', { ascending: false }).limit(40)),
      ]);
      const O1 = { 待指派: 0, 已指派: 1 }, O2 = { 待排程: 0, 已指派: 1, 進行中: 2 };
      cs.sort((x, y) => (O1[x.status] ?? 2) - (O1[y.status] ?? 2) || String(x.slot_start).localeCompare(String(y.slot_start)));
      ins.sort((x, y) => (O2[x.status] ?? 3) - (O2[y.status] ?? 3));
      const all = [...cs, ...ins], H = await hhMap(all.map((x) => x.household_id)), hids = Object.keys(H).map(Number);
      const [pl, as] = hids.length ? await Promise.all([q(db('plans').select('household_id, sel').in('household_id', hids).eq('status', '已確認').order('id', { ascending: false })), q(db('assessments').select('*').in('household_id', hids).order('id', { ascending: false }))]) : [[], []];
      const N = await uname(all.map((x) => x.assignee_id)), CAT = R().CATALOG;
      const x = (bk) => { const h = H[bk.household_id] || {}, p = pl.find((y) => y.household_id === h.id);
        return { ...nf(bk), assignee: N[bk.assignee_id] || null, household_id: h.id, household: Ce(h), elder_note: h.elder_note, address: h.address, phase: h.phase || 0, assessment: u5(as.find((y) => y.household_id === h.id)), items: p ? CAT.filter((a) => (p.sel || {})[a.id] && a.p).map((a) => a.n) : [] }; };
      return J({ consults: cs.map(x), installs: ins.map(x) });
    });
    add('POST', /^\/api\/admin\/bookings\/(\d+)\/assign$/, ADV, async (c, m, body) => {
      const g = await q(db('bookings').select('*').eq('id', +m[1]).eq('kind', '門市諮詢').maybeSingle()); if (!g) throw new E('找不到資料', 404);
      if (c.role !== 'hq' && g.store !== c.store) throw new E('只能處理自己門市的資料', 403);
      const a = await q(db('profiles').select('id, display_name, role, store, disabled').eq('id', String(body.assignee_id || '')).maybeSingle());
      if (!a || a.role !== 'advisor' || a.disabled) throw new E('請選擇門市店員'); if (a.store !== g.store) throw new E('只能指派同門市的門市店員');
      if (!['待指派', '已指派'].includes(g.status)) throw new E('這筆預約已結束');
      await q(db('bookings').update({ assignee_id: a.id, status: '已指派' }).eq('id', g.id));
      await audit('指派門市店員', g.code, a.display_name); return J({ ok: true });
    });
    add('POST', /^\/api\/admin\/bookings\/(\d+)\/status$/, ADV, async (c, m, body) => {
      const g = await q(db('bookings').select('*').eq('id', +m[1]).maybeSingle()); if (!g) throw new E('找不到資料', 404);
      if (c.role !== 'hq' && g.store !== c.store) throw new E('只能處理自己門市的資料', 403);
      if (!['已取消', '未到店'].includes(body.status)) throw new E('狀態不正確');
      await q(db('bookings').update({ status: '已取消' }).eq('id', g.id));
      await audit(body.status === '未到店' ? '標記未到店' : '取消預約', g.code); return J({ ok: true });
    });
    const WCLS = ['浴室安全', '夜間照明', '操作簡化', '數位陪伴', '設備維護', '其他'];
    add('GET', /^\/api\/admin\/wishes$/, ADV, async (c, m, b, qs) => {
      const st = storeOf(c, qs), L = await q(inStore(db('wishes').select('*'), st).order('id', { ascending: false }).limit(60));
      L.sort((x, y) => (x.status === '已回覆' ? 1 : 0) - (y.status === '已回覆' ? 1 : 0));
      const H = await hhMap(L.map((w) => w.household_id)), N = await uname(L.map((w) => w.replied_by));
      return J({ wishes: L.map((w) => ({ id: w.id, code: w.code, household: H[w.household_id] ? Ce(H[w.household_id]) : '—', store: w.store, category: w.category, text: w.text, source: w.source, status: w.status, class: w.class, reply: w.reply, replied_by: N[w.replied_by] || null, when: short(w.created_at) })) });
    });
    add('POST', /^\/api\/admin\/wishes\/(\d+)$/, ADV, async (c, m, body) => {
      const g = await q(db('wishes').select('*').eq('id', +m[1]).maybeSingle()); if (!g) throw new E('找不到資料', 404);
      if (g.store && c.role !== 'hq' && g.store !== c.store) throw new E('只能處理自己門市的資料', 403);
      const cls = WCLS.includes(body.class) ? body.class : g.class, rep = v2(body.reply, 300);
      const up = { class: cls, status: rep ? '已回覆' : cls ? '已分類' : g.status }; if (rep) Object.assign(up, { reply: rep, replied_by: c.uid, replied_at: nowIso() });
      await q(db('wishes').update(up).eq('id', g.id));
      if (rep && g.household_id) await rpc('notify_household', { p_household: g.household_id, p_kind: 'wish', p_title: '門市回覆了您的心願', p_body: rep.slice(0, 100), p_link: 'wish' }).catch(() => {});
      await audit(rep ? '回覆揪心願' : '分類揪心願', g.code, rep ? rep.slice(0, 30) : cls); return J({ ok: true });
    });
    add('GET', /^\/api\/admin\/households$/, ADV, async (c, m, b, qs) => {
      const PH = ['尚未預約', '已預約門市', '方案待確認', '待到府安裝', '', '', '', '', '', '關懷中'];
      const H = (await storeHH(storeOf(c, qs))).sort((x, y) => String(y.updated_at || y.created_at).localeCompare(String(x.updated_at || x.created_at))), N = await uname(H.map((h) => h.created_by));
      return J({ households: H.map((h) => ({ id: h.id, name: Ce(h), elder_note: h.elder_note, owner: N[h.created_by] || null, store: h.store, phase: h.phase || 0, phase_label: PH[Math.min(9, h.phase || 0)] || '安裝中', updated: short(h.updated_at || h.created_at) })) });
    });
    add('GET', /^\/api\/admin\/workorders$/, ADV, async (c, m, b, qs) => {
      const L = await q(inStore(db('bookings').select('*').neq('kind', '門市諮詢').neq('status', '已取消'), storeOf(c, qs)).order('slot_start', { ascending: false }).limit(40));
      const O = { 待確認: 0, 待排程: 1, 進行中: 2, 已指派: 3 }; L.sort((x, y) => (O[x.status] ?? 4) - (O[y.status] ?? 4));
      return J({ orders: await Promise.all(L.map((x) => orderOut(x, { role: 'hq', uid: c.uid }))) });
    });
    add('GET', /^\/api\/admin\/care$/, ADV, async (c, m, b, qs) => {
      const H = await storeHH(storeOf(c, qs)), I = ids(H); if (!I.length) return J({ events: [] });
      const L = await q(db('care_events').select('*').in('household_id', I).order('occurred_at', { ascending: false }).limit(60));
      return J({ events: L.map((e) => { const h = H.find((x) => x.id === e.household_id); return { id: e.id, household: Ce(h), store: h.store, kind: e.kind, title: e.title, outcome: e.outcome, timeline: e.timeline || [], followed_up: !!e.followed_up, when: short(e.occurred_at) }; }) });
    });
    add('GET', /^\/api\/admin\/reminders$/, ADV, async (c, m, b, qs) => {
      const H = await storeHH(storeOf(c, qs)), I = ids(H); if (!I.length) return J({ reminders: [] });
      const L = await q(db('reminders').select('*').in('household_id', I).order('due')); const O = { 待處理: 0, 家人已預約: 1 };
      L.sort((x, y) => (O[x.status] ?? 2) - (O[y.status] ?? 2));
      return J({ reminders: L.map((r) => ({ id: r.id, household_id: r.household_id, household: Ce(H.find((h) => h.id === r.household_id)), device: r.device, kind: r.kind, reason: r.reason, due: r.due, status: r.status })) });
    });
    // 帳號（總部）：建立、停用、重設密碼走 staff-admin（需要服務端權限）
    add('GET', /^\/api\/admin\/users$/, HQ, async () => J({ users: (await staffFn({ action: 'list' })).users }));
    add('POST', /^\/api\/admin\/users$/, HQ, async (c, m, body) => { const d = await staffFn({ action: 'create', email: body.email, name: body.name, role: body.role, store: body.store }); return J({ id: d.id, temp_password: d.temp_password }); });
    add('POST', /^\/api\/admin\/users\/([0-9a-f-]+)$/, HQ, async (c, m, body) => J(await staffFn(Object.assign({ action: 'update', id: m[1] }, body))));
    // 試點指標（同 Demo store2.js 的 METRICS；數字由資料庫 admin_metrics 一次算好）
    const pct = (a, b) => (b ? Math.round((a * 1000) / b) / 10 : null);
    const MET = [
      ['試點漏斗', 'diag', '完成居家評估的家庭', '戶', null, 1, 'assessments', (r) => r.diag],
      ['試點漏斗', 'book', '評估後預約門市', '%', 60, 1, 'assessments、bookings', (r) => pct(r.booked, r.diag)],
      ['試點漏斗', 'conv', '問診後確認方案', '%', 20, 1, 'bookings、plans', (r) => pct(r.conf, r.consulted)],
      ['試點漏斗', 'inst', '到府安裝完成', '戶', null, 1, 'bookings', (r) => r.inst],
      ['服務品質', 'plan_min', '單次規劃時間（平均）', '分', 30, 0, 'metrics（門市店員計時）', (r) => (r.plan_s ? Math.round(r.plan_s / 6) / 10 : null)],
      ['服務品質', 'first_pass', '驗收一次通過率', '%', 90, 1, 'acceptance_results', (r) => pct(r.fp, r.fpn)],
      ['服務品質', 'diff', '師傅現場差異（待核准）', '件', null, 1, 'site_diffs', (r) => r.diffs],
      ['服務品質', 'bot', 'LINE 小幫手答得出來', '%', 80, 1, 'bot_logs（LINE 官方帳號）', (r) => pct(r.bota, r.bot)],
      ['長輩關懷', 'care', '關懷事件', '件', null, 1, 'care_events', (r) => r.care],
      ['長輩關懷', 'self', '長輩自己按「我很好」', '%', 60, 1, 'care_events', (r) => pct(r.self, r.act)],
      ['長輩關懷', 'follow', '事後關心完成率', '%', 90, 1, 'care_events', (r) => pct(r.fol, r.care)],
      ['長輩關懷', 'notify', '送出的通知', '則', null, 1, 'notifications', (r) => r.noti],
      ['家庭與營收', 'req', '門市需求處理率', '%', 90, 1, 'requests', (r) => pct(r.reqd, r.reqn)],
      ['家庭與營收', 'orders', '加購與訂閱訂單', '筆', null, 1, 'orders', (r) => r.ord],
      ['家庭與營收', 'mrr', '加購月費合計', '元', null, 1, 'orders', (r) => r.mrr],
      ['家庭與營收', 'wish', '揪心願', '件', null, 1, 'wishes', (r) => r.wish],
      ['家庭與營收', 'wish_reply', '心願已回覆', '%', 80, 1, 'wishes', (r) => pct(r.wishr, r.wish)],
      ['家庭與營收', 'video', '校園大使短影音送審', '支', null, 1, 'video_tasks', (r) => r.video],
    ];
    add('GET', /^\/api\/admin\/metrics$/, ADV, async (c, m, b, qs) => {
      const d = await rpc('admin_metrics', { p_store: storeOf(c, qs) || '' }), raw = d.raw, G = [];
      for (const [g, k, l, u, t, hi, src, f] of MET) { const v = f(raw); let x = G.find((y) => y.g === g); if (!x) G.push((x = { g, items: [] })); x.items.push({ k, l, u, v, t: t == null ? undefined : t, ok: t == null || v == null ? null : hi ? v >= t : v <= t, src }); }
      return J({ groups: G, store: d.store, at: d.at });
    });
    add('GET', /^\/api\/admin\/wish-summary$/, ADV, async () => {
      const W = await q(db('wishes').select('code, category, text, status, store, source, class, created_at').order('id', { ascending: false }));
      const by = (col) => { const o = {}; W.forEach((w) => { const k = w[col] || '未填'; o[k] = (o[k] || 0) + 1; }); return Object.entries(o).map(([k, n]) => ({ k, n })).sort((a, b2) => b2.n - a.n); };
      const [T0, cnt] = await Promise.all([q(db('wish_topics').select('*')), rpc('wish_topic_counts').catch(() => [])]);
      const topics = T0.map((t) => ({ id: t.id, n: t.name, status: t.status, threshold: t.threshold, votes: (t.base || 0) + (((cnt || []).find((x) => x.topic_id === t.id) || {}).votes || 0) })).sort((a, b2) => b2.votes - a.votes).slice(0, 8);
      return J({ total: W.length, byStatus: by('status'), byCat: by('category'), byClass: by('class'), byStore: by('store'), bySource: by('source'), topics, recent: W.slice(0, 6).map((w) => ({ ...w, created_at: ls(w.created_at) })) });
    });
    add('GET', /^\/api\/admin\/staff-stats$/, ADV, async () => {
      const U = await q(db('profiles').select('id, display_name, role, store, disabled, last_login').in('role', ['advisor', 'tech', 'hq']).order('role'));
      const I = U.map((u) => u.id);
      const [bk, pl, qt, wp, ar] = I.length ? await Promise.all([q(db('bookings').select('assignee_id').in('assignee_id', I)), q(db('plans').select('advisor_id').in('advisor_id', I)), q(db('quotes').select('advisor_id').in('advisor_id', I)), q(db('work_packages').select('assignee_id, status').in('assignee_id', I)), q(db('acceptance_results').select('by_id').in('by_id', I))]) : [[], [], [], [], []];
      const n = (L, k, id) => L.filter((x) => x[k] === id).length;
      return J({ staff: U.map((x) => { const o = { id: x.id, name: x.display_name, role: x.role, store: x.store, disabled: x.disabled ? 1 : 0, last_login: ls(x.last_login) };
        return x.role === 'advisor' ? { ...o, cases: n(bk, 'assignee_id', x.id), plans: n(pl, 'advisor_id', x.id), quotes: n(qt, 'advisor_id', x.id) } : x.role === 'tech' ? { ...o, pk: n(wp, 'assignee_id', x.id), pkDone: wp.filter((y) => y.assignee_id === x.id && y.status === '已完成').length, acc: n(ar, 'by_id', x.id) } : o; }) });
    });
    // 營運設定（關懷規則）
    const RULE0 = { bath_min: 30, morning: '10:00', elder_wait: 5, family_wait: 5 };
    add('GET', /^\/api\/admin\/settings$/, ADV, async () => { const r = await q(db('config').select('value').eq('key', 'care_rules').maybeSingle()); return J({ rules: r ? r.value : RULE0 }); });
    add('PUT', /^\/api\/admin\/settings$/, HQ, async (c, m, body) => {
      const r = body.rules || {}, v = { bath_min: Math.max(10, Math.min(90, r.bath_min | 0)), morning: /^\d\d:\d\d$/.test(r.morning) ? r.morning : '10:00', elder_wait: Math.max(1, Math.min(15, r.elder_wait | 0)), family_wait: Math.max(1, Math.min(15, r.family_wait | 0)) };
      await q(db('config').upsert({ key: 'care_rules', value: v, updated_by: c.uid, updated_at: nowIso() }, { onConflict: 'key' })); await audit('更新關懷規則', '營運設定', `浴室 ${v.bath_min} 分`); return J({ rules: v });
    });
    // 客服轉真人：家人在揪問 AI 按「找真人」（Demo 的 /api/support/handoff）
    routes.unshift(['POST', /^\/api\/support\/handoff$/, window.JJJLIVEAPI.H.NOHH, async (c, m, body) => J(await rpc('support_handoff', { p_target: body.target === 'cs' ? 'cs' : 'store', p_topic: v2(body.topic, 80), p_transcript: Array.isArray(body.transcript) ? body.transcript.map((x) => String(x).slice(0, 300)) : [] }))]);
    add('GET', /^\/api\/admin\/support$/, ADV, async () => {
      const L = await q(db('support_tickets').select('*').order('id', { ascending: false }).limit(50)), N = await uname(L.map((t) => t.user_id));
      return J({ tickets: L.map((t) => ({ ...t, name: N[t.user_id] || '家人', transcript: t.transcript || [], created_at: ls(t.created_at), handled_at: ls(t.handled_at) })) });
    });
    add('POST', /^\/api\/admin\/support\/(\d+)\/close$/, ADV, async (c, m) => { await q(db('support_tickets').update({ status: '已回覆', handled_at: nowIso(), handled_by: c.uid }).eq('id', +m[1])); return J({ ok: true }); });
    // FAQ：Demo 內建題庫＋總部新增或修改（jjj.faq）；缺口＝LINE 小幫手答不出來的問題（bot_logs）
    add('GET', /^\/api\/admin\/faq$/, ADV, async (c) => {
      const base = ((await window.JJJLIVEAPI.H.passJSON('/api/faq')).faq || []).map((f) => ({ ...f, hits: 0, up: 0, down: 0 }));
      const own = await q(db('faq').select('*').order('id'));
      const faq = [...base.filter((f) => !own.some((o) => o.q === f.q)), ...own.map((f) => ({ ...f, id: 'L' + f.id, updated_at: ls(f.updated_at), hits: 0, up: 0, down: 0 }))];
      let gaps = [], stats = { asked: 0, matched: 0, handed: 0 };
      if (c.role === 'hq') {
        const B = await q(db('bot_logs').select('text, intent, answered, created_at').order('id', { ascending: false }).limit(1000));
        const g = {}; B.filter((x) => !x.answered).forEach((x) => { const k = x.text; if (!g[k]) g[k] = { q: k, n: 0, last: ls(x.created_at) }; g[k].n++; });
        gaps = Object.values(g).sort((a, b2) => b2.n - a.n).slice(0, 20);
        stats = { asked: B.length, matched: B.filter((x) => x.answered).length, handed: B.filter((x) => x.intent === 'handoff').length };
      }
      return J({ faq, gaps, stats });
    });
    add('POST', /^\/api\/admin\/faq$/, HQ, async (c, m, b) => {
      const f = { cat: v2(b.cat, 20), q: v2(b.q, 80), a: v2(b.a, 600), alias: v2(b.alias, 200), roles: ['all', 'family', 'advisor'].includes(b.roles) ? b.roles : 'all', status: b.status === '草稿' ? '草稿' : '上架', source: v2(b.source, 30) || '總部', url: v2(b.url, 200), updated_at: nowIso(), updated_by: (await q(db('profiles').select('display_name').eq('id', c.uid).maybeSingle()) || {}).display_name || '總部' };
      if (!f.cat || !f.q || !f.a) throw new E('分類、問題、答案都要填');
      const id = String(b.id || ''), own = /^L\d+$/.test(id) ? +id.slice(1) : null;
      if (own) await q(db('faq').update(f).eq('id', own)); else { const ex = await q(db('faq').select('id').eq('q', f.q).maybeSingle()); if (ex) await q(db('faq').update(f).eq('id', ex.id)); else await q(db('faq').insert(f)); }
      await audit('更新常見問題', f.q.slice(0, 30)); return J({ ok: true });
    });
    // 揪心願管理（同 store3.js）
    add('GET', /^\/api\/admin\/wish\/board$/, ADV, async () => {
      const W = await q(db('wish_works').select('*').order('id', { ascending: false }));
      const br = await window.JJJLIVEAPI.H.briefs(W, null);
      const S2 = W.length ? await q(db('wish_supports').select('work_id, buy, price, kind').in('work_id', W.map((w) => w.id)).eq('kind', 'support')) : [];
      const works = br.map((d) => { const L = S2.filter((x) => x.work_id === d.id), w = W.find((x) => x.id === d.id);
        return { ...d, buy: { 會: L.filter((x) => x.buy === '會').length, 看價格: L.filter((x) => x.buy === '看價格').length, 不會: L.filter((x) => x.buy === '不會').length }, price: L.reduce((a, x) => { if (x.price) a[x.price] = (a[x.price] || 0) + 1; return a; }, {}), review_note: w.review_note }; });
      return J({ works, themes: (await q(db('wish_themes').select('*').order('id', { ascending: false }))).map((t) => ({ ...t, created_at: ls(t.created_at) })) });
    });
    add('POST', /^\/api\/admin\/wish\/works\/(\d+)\/status$/, HQ, async (c, m, body) => {
      if (!['審查中', '評估中', '通過', '不通過', '預購', '量產'].includes(body.status)) throw new E('狀態不正確');
      const note = v2(body.note, 200); if (body.status === '不通過' && !note) throw new E('不通過要寫理由');
      const w = await q(db('wish_works').select('*').eq('id', +m[1]).maybeSingle()); if (!w) throw new E('找不到作品', 404);
      await q(db('wish_works').update({ status: body.status, review_note: note, updated_at: nowIso() }).eq('id', w.id));
      await q(db('wish_updates').insert({ work_id: w.id, by_name: '總部', text: `狀態更新：${body.status}${note ? '｜' + note : ''}` }));
      const sup = await q(db('wish_supports').select('user_id').eq('work_id', w.id));
      const hs = new Set([w.household_id, ...(sup.length ? (await q(db('members').select('household_id').in('user_id', sup.map((x) => x.user_id)))).map((x) => x.household_id) : [])].filter(Boolean));
      for (const h of hs) await rpc('notify_household', { p_household: h, p_kind: 'wish', p_title: `揪心願「${w.title}」${body.status}`, p_body: note, p_link: 'wish:' + w.id }).catch(() => {});
      if (body.status === '量產') await rpc('wish_add_points', { p_user: w.owner, p_work: w.id, p_reason: '作品量產（設計者回饋）', p_points: 1000 }).catch(() => {});
      await audit(`揪心願${body.status}`, w.title); return J({ ok: true, notified: hs.size });
    });
    add('GET', /^\/api\/admin\/wish\/parts$/, ADV, async () => {
      const P = await q(db('wish_cparts').select('*').order('id', { ascending: false })), W = P.length ? await q(db('wish_works').select('id, title, base').in('id', [...new Set(P.map((p) => p.work_id))])) : [];
      const cnt = W.length ? await rpc('wish_support_counts', { p_ids: W.map((w) => w.id) }) : [], C2 = (id) => { const w = W.find((x) => x.id === id); const r = (cnt || []).find((x) => x.work_id === id); return r ? r.n : w ? w.base || 0 : 0; };
      return J({ parts: P.map((p) => { const same = P.filter((x) => x.name.trim() === p.name.trim()), used = new Set(same.map((x) => x.work_id)).size, maxc = Math.max(0, ...same.map((x) => C2(x.work_id)));
        return { ...p, work: (W.find((w) => w.id === p.work_id) || {}).title, photo: p.photo ? 1 : 0, used, maxc, ready: used >= 5 || maxc >= 100, created_at: ls(p.created_at) }; }) });
    });
    add('POST', /^\/api\/admin\/wish\/parts\/(\d+)$/, HQ, async (c, m, b) => { if (!['選品評估中', '通過', '不採用'].includes(b.status)) throw new E('狀態不正確'); await q(db('wish_cparts').update({ status: b.status }).eq('id', +m[1])); return J({ ok: true }); });
    add('POST', /^\/api\/admin\/wish\/themes$/, HQ, async (c, m, b) => { const t = v2(b.title, 40); if (!t) throw new E('請寫題目'); await q(db('wish_themes').insert({ title: t, by_name: '全國電子', reward: v2(b.reward, 40) || '點數加倍', deadline: v2(b.deadline, 20), phase: b.phase | 0 })); return J({ ok: true }); });
    add('GET', /^\/api\/admin\/wish\/points$/, ADV, async () => {
      const L = await q(db('wish_points').select('*').order('id', { ascending: false }).limit(60)); L.sort((a, b2) => (a.status === '待檢核' ? 0 : 1) - (b2.status === '待檢核' ? 0 : 1));
      const N = await uname(L.map((x) => x.user_id)), W = L.length ? await q(db('wish_works').select('id, title').in('id', [...new Set(L.map((x) => x.work_id).filter(Boolean))])) : [];
      return J({ points: L.map((p) => ({ ...p, name: N[p.user_id] || '使用者', title: (W.find((w) => w.id === p.work_id) || {}).title || null, created_at: ls(p.created_at) })) });
    });
    add('POST', /^\/api\/admin\/wish\/points\/(\d+)$/, ADV, async (c, m, b) => { await q(db('wish_points').update({ status: b.ok ? '已入帳' : '退回', checked_at: nowIso() }).eq('id', +m[1])); return J({ ok: true }); });
    add('GET', /^\/api\/admin\/wish\/comments$/, ADV, async () => {
      const L = await q(db('wish_comments').select('*').eq('status', '待審核').order('id', { ascending: false })), W = L.length ? await q(db('wish_works').select('id, title').in('id', [...new Set(L.map((x) => x.work_id))])) : [];
      return J({ comments: L.map((x) => ({ ...x, title: (W.find((w) => w.id === x.work_id) || {}).title, created_at: ls(x.created_at) })) });
    });
    add('POST', /^\/api\/admin\/wish\/comments\/(\d+)$/, ADV, async (c, m, b) => { await q(db('wish_comments').update({ status: b.show ? '顯示' : '隱藏' }).eq('id', +m[1])); return J({ ok: true }); });
    add('GET', /^\/api\/admin\/videos$/, ADV, async () => { const L = await q(db('video_tasks').select('*').order('id', { ascending: false })), N = await uname(L.map((v) => v.user_id)); return J({ videos: L.map((v) => ({ ...v, name: N[v.user_id] || '使用者', created_at: ls(v.created_at), reviewed_at: ls(v.reviewed_at) })) }); });
    add('POST', /^\/api\/admin\/videos\/(\d+)\/review$/, ADV, async (c, m, b) => { await q(db('video_tasks').update({ status: b.ok ? '已上架' : '需修改', review_note: v2(b.note, 200), reviewed_at: nowIso() }).eq('id', +m[1])); return J({ ok: true }); });
    // 家人看到的常見問題：Demo 題庫＋總部新增的（同一題以總部版本為準）
    routes.unshift(['GET', /^\/api\/faq$/, OPEN, async () => {
      const base = (await window.JJJLIVEAPI.H.passJSON('/api/faq')).faq || [];
      let own = []; try { own = await q(db('faq').select('*').eq('status', '上架').in('roles', ['all', 'family'])); } catch (e) {}
      return J({ faq: [...base.filter((f) => !own.some((o) => o.q === f.q)), ...own.map((f) => ({ id: 'L' + f.id, cat: f.cat, q: f.q, a: f.a, source: f.source, url: f.url, updated_at: ls(f.updated_at) }))] });
    }]);
    // 關懷規則：總部在營運設定改的，家人端「關懷設定」讀同一份
    routes.unshift(['GET', /^\/api\/care\/rules$/, OPEN, async () => { try { const r = await q(db('config').select('value').eq('key', 'care_rules').maybeSingle()); if (r) return J({ rules: r.value }); } catch (e) {} return J(await window.JJJLIVEAPI.H.passJSON('/api/care/rules')); }]);
    // 營運階段（試點／擴展／延伸）：總部切換，存在 config；沒設定時用 Demo 預設
    routes.unshift(['GET', /^\/api\/ops\/phase$/, OPEN, async () => { try { const r = await q(db('config').select('value').eq('key', 'phase').maybeSingle()); if (r) return J({ phase: +r.value }); } catch (e) {} return J(await window.JJJLIVEAPI.H.passJSON('/api/ops/phase')); }]);
    add('PUT', /^\/api\/ops\/phase$/, HQ, async (c, m, b) => { const p = Math.max(0, Math.min(2, b.phase | 0)); await q(db('config').upsert({ key: 'phase', value: p, updated_by: c.uid, updated_at: nowIso() }, { onConflict: 'key' })); await audit('切換營運階段', String(p)); return J({ phase: p }); });
    // 校園大使、商用客戶：試點沒有開放這兩種帳號，回真實的空清單（不放示範資料）
    add('GET', /^\/api\/admin\/amb-visits$/, ADV, async () => J({ visits: [] }));
    add('GET', /^\/api\/admin\/biz-repairs$/, ADV, async () => J({ repairs: [] }));
    add('GET', /^\/api\/admin\/partner-orders$/, ADV, async (c, m, b, qs) => {
      const H = await storeHH(storeOf(c, qs)), I = ids(H); if (!I.length) return J({ orders: [] });
      const L = (await q(db('orders').select('*').in('household_id', I).order('id', { ascending: false }))).filter((o) => JSON.stringify(o.items || []).includes('異業加購'));
      return J({ orders: L.map((o) => ({ ...o, items: o.items || [], household: Ce(H.find((h) => h.id === o.household_id)), created_at: ls(o.created_at) })) });
    });

    // 有人登入就記錄計時（Demo 的 /api/metrics）
    const mi = routes.findIndex((r) => r[0] === 'POST' && String(r[1]) === String(/^\/api\/metrics$/));
    if (mi >= 0) routes.splice(mi, 1);
    routes.unshift(['POST', /^\/api\/metrics$/, OPEN, async (c0, m, body) => {
      try { await ctx(false); } catch (e) { return J({ ok: true }); }
      const type = ['diag', 'advisor'].includes(body.type) ? body.type : null, d = Math.round(Number(body.duration_s));
      if (!type || !(d > 0 && d < 7200)) throw new E('紀錄格式不正確');
      await q(db('metrics').insert({ type, duration_s: d, meta: body.meta || {} })); return J({ ok: true });
    }]);
    window.JJJLIVEAPI.install(); if (window.JJJLIVEREADY_DONE) window.JJJLIVEREADY_DONE();
    window.JJJLIVESTAFF = { cases, planView, defaultPins, cleanPins, ensurePackages, hhOf, storeOf, jaList, diffOut, PKG };
  }
  boot();
})();
