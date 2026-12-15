// 揪居家｜S80 企業營運資訊平台（2026/12/16 使用者確認示意 S80 第 3 版）
// ai_suggestions：揪揪 AI 的建議（調度建議指派、知識庫草稿…）與人的決定（採用／修改後採用／不採用）。
// 欄位照 jjj.ai_suggestions（雲端另接）：source、kind、target、household_id、field、value、reasons、confidence、
//   decision（adopt／modify／reject）、final_value、decided_by、decided_at。AI 只建議，決定一律由人（通用規則 8）。
// 載入順序：store.js 之後。實用版（JJJ_LIVE）不載入。
(function () {
  const S = window.JJJSTORE; if (!S || window.JJJ_LIVE) return;
  const { all, one, run, persist, J, ERR } = S;
  const p2 = n => String(n).padStart(2, '0');
  const now = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
  const SQL = `CREATE TABLE IF NOT EXISTS ai_suggestions (
  id INTEGER PRIMARY KEY, source TEXT NOT NULL, kind TEXT NOT NULL, target TEXT, household_id INTEGER, field TEXT, value TEXT,
  reasons TEXT, confidence REAL, decision TEXT, final_value TEXT, decided_by TEXT, decided_at TEXT, created_at TEXT NOT NULL
);`;
  const DEC = ['adopt', 'modify', 'reject'];
  const view = r => Object.assign({}, r, { reasons: (() => { try { return JSON.parse(r.reasons || '[]'); } catch (e) { return []; } })() });
  const R = [
    // 總部、門市主管、門市店員：看 AI 建議與決定紀錄（AI 成效）
    ['GET', /^\/api\/admin\/ai-suggestions$/, ['hq', 'advisor'], (u, m, b, q) => {
      const src = q && q.get && q.get('source');
      const L = all(`SELECT * FROM ai_suggestions${src ? ' WHERE source=?' : ''} ORDER BY id DESC`, src ? [src] : []).map(view);
      const n = d => L.filter(x => x.decision === d).length;
      return J({ items: L, stats: { total: L.length, adopt: n('adopt'), modify: n('modify'), reject: n('reject'), open: L.filter(x => !x.decision).length } });
    }],
    // 記下人的決定；同一筆建議（source＋target＋field）只留最後一次決定
    ['POST', /^\/api\/admin\/ai-suggestions$/, ['hq', 'advisor'], (u, m, b) => {
      const source = String(b.source || '').trim(), kind = String(b.kind || '').trim(), decision = String(b.decision || '');
      if (!source || !kind) return ERR('缺少建議來源', 400);
      if (!DEC.includes(decision)) return ERR('請選採用、修改後採用或不採用', 400);
      const target = String(b.target || ''), field = String(b.field || '');
      const fin = decision === 'reject' ? null : String(b.final_value != null ? b.final_value : (b.value || ''));
      if (decision === 'modify' && !String(b.final_value || '').trim()) return ERR('修改後採用要寫修改後的內容', 400);
      const old = one('SELECT id FROM ai_suggestions WHERE source=? AND target=? AND field=?', [source, target, field]);
      const args = [kind, b.household_id == null ? null : +b.household_id, String(b.value || ''), JSON.stringify(b.reasons || []), b.confidence == null ? null : +b.confidence, decision, fin, u.name, now()];
      if (old) run('UPDATE ai_suggestions SET kind=?, household_id=?, value=?, reasons=?, confidence=?, decision=?, final_value=?, decided_by=?, decided_at=? WHERE id=?', [...args, old.id]);
      else run('INSERT INTO ai_suggestions(kind,household_id,value,reasons,confidence,decision,final_value,decided_by,decided_at,source,target,field,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)', [...args, source, target, field, now()]);
      persist();
      const row = one('SELECT * FROM ai_suggestions WHERE source=? AND target=? AND field=?', [source, target, field]);
      return J({ ok: true, item: view(row) });
    }],
  ];
  S.add('ai_suggestions', SQL, R);
})();
