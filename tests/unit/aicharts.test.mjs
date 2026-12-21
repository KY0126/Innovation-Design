// 12/21 成效圖表：jjj-ai-decide 的 charts() 只回彙總（原因前 5 名、出現→採用→預約→完工與金額、各角色採用率與處理時間中位數、每小時次數）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const src = readFileSync(new URL('../../supabase/functions/jjj-ai-decide/index.ts', import.meta.url), 'utf8');
const body = src.slice(src.indexOf('const ROLES'), src.indexOf('\n', src.indexOf('const ROLES'))) + '\n' +
  src.slice(src.indexOf('const med ='), src.indexOf('\nDeno.serve(')).replace('export const charts', 'const charts');
const charts = new Function(stripTypeScriptTypes(body) + '\nreturn charts;')();

const at = h => new Date(Date.UTC(2026, 11, 10, h - 8, 5)).toISOString(); // 台北時間 h 點
const rows = [
  { source: 's85_maint', decision: 'adopt', decided_at: at(21), value: { role: 'family', ch: 'line', lat_min: 10, booked: true, done: true, amt: 1899 } },
  { source: 's85_maint', decision: 'modify', decided_at: at(21), value: { role: 'family', ch: 'app', lat_min: 30, booked: true, done: false, why: '換一個時段' } },
  { source: 's85_maint', decision: 'reject', decided_at: at(20), value: { role: 'family', ch: 'app', lat_min: 50, why: '長輩說還不用' } },
  { source: 's85_ask', decision: 'adopt', decided_at: at(9), value: { role: 'family', ch: 'line', lat_min: 70, booked: true, done: true, amt: 5299 } },
  { source: 's85_brief', decision: 'adopt', decided_at: at(10), value: { role: 'advisor', lat_min: 20 } },
  { source: 's85_brief', decision: 'reject', decided_at: at(10), value: { role: 'advisor', lat_min: 35, why: '客人臨時改時間' } },
];

test('原因前 5 名分「不用」與「修改」', () => {
  const c = charts(rows);
  assert.deepEqual(c.rej, [['長輩說還不用', 1], ['客人臨時改時間', 1]]);
  assert.deepEqual(c.mod, [['換一個時段', 1]]);
});

test('出現→採用→預約→完工，金額只算完工的', () => {
  const c = charts(rows);
  assert.deepEqual(c.funnel.s85_maint, { n: 3, am: 2, booked: 2, done: 1, amt: 1899 });
  assert.deepEqual(c.funnel.s85_ask, { n: 1, am: 1, booked: 1, done: 1, amt: 5299 });
  assert.equal(c.funnel.s85_brief, undefined);
});

test('各角色採用率、處理時間中位數、LINE 占比與台北時間的時段', () => {
  const c = charts(rows);
  assert.deepEqual(c.role.family, { n: 4, am: 3, lat: 40, line: 50 });
  assert.deepEqual(c.role.advisor, { n: 2, am: 1, lat: 27.5, line: 0 });
  assert.equal(c.hr.family[21], 2); assert.equal(c.hr.family[20], 1); assert.equal(c.hr.family[9], 1);
  assert.equal(c.hr.advisor[10], 2);
});

test('沒有角色的紀錄不進角色與時段', () => {
  const c = charts([{ source: 's85_photo', decision: 'adopt', decided_at: at(8), value: {} }]);
  assert.deepEqual(c.role, {}); assert.deepEqual(c.hr, {});
});
