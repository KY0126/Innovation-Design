// 12/21 使用者「官方電話不能擋」：jjj-ask 的回覆檢查 check() 不能把 119、1966、0800-021-921 當成來路不明的號碼
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const src = readFileSync(new URL('../../supabase/functions/jjj-ask/index.ts', import.meta.url), 'utf8');
const line = n => { const i = src.indexOf(n); return src.slice(i, src.indexOf('\n', i)); };
const fn = src.slice(src.indexOf('export function check'), src.indexOf('\nDeno.serve(')).replace('export function check', 'function check');
const check = new Function(stripTypeScriptTypes(line('const PHONES') + '\n' + fn) + '\nreturn check;')();

test('官方電話各種寫法都放行', () => {
  for (const t of ['有問題可以打客服電話 0800-021-921 喔', '客服專線：0800021921', '電話0800 021 921', '撥打 1966 長照專線', '緊急請打 119', '客服電話(0800)021-921'])
    assert.equal(check(t, ''), '', t);
});

test('資料裡有的門市電話放行，沒有的擋下', () => {
  const ctx = '{"store":"高雄門市","tel":"07-123-4567"}';
  assert.equal(check('門市電話 07-123-4567', ctx), '');
  assert.equal(check('門市電話 07 1234567', ctx), '');
  assert.match(check('門市電話 02-2345-6789', ctx), /^phone:/);
  assert.match(check('可以打 0912-345-678 問', ''), /^phone:/);
  assert.match(check('客服電話 0800-123-456', ''), /^phone:/);
});

test('日期不會被當成電話，金額與箭頭檢查照舊', () => {
  assert.equal(check('保固到 2027-05-01 喔，客服電話 0800-021-921', '{"until":"2027-05-01"}'), '');
  assert.match(check('冷氣清洗 $999', '冷氣清洗 $1,899'), /^money:/);
  assert.equal(check('冷氣清洗 $1,899', '冷氣清洗 $1,899'), '');
  assert.equal(check('先預約→再付款', ''), 'arrow');
});
