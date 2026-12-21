// 12/21 揪揪 AI：送給 Gemini 與存進 jjj.ai_messages 前的遮個資（supabase/functions/_shared/util.ts 的 scrub）
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';

// util.ts 是 Deno 程式；只取出 scrub 這段、拿掉型別後在 Node 執行
const code = src('supabase/functions/_shared/util.ts').match(/export const scrub = \(t: string\) =>[\s\S]*?;\n/)[0]
  .replace('export const scrub = (t: string) =>', 'return (t) =>');
const scrub = new Function(code)();

test('手機、+886 手機遮掉', () => {
  for (const t of ['0912345678', '0912-345-678', '0912 345 678', '+886912345678', '886-912345678'])
    assert.equal(scrub(`電話${t}請回撥`), '電話［電話］請回撥', t);
});
test('市話遮掉', () => {
  for (const t of ['02-2345-6789', '0223456789', '(02)23456789', '04-2345678', '07 345 6789', '049-2345678'])
    assert.equal(scrub(`市話${t}`), '市話［電話］', t);
});
test('Email、身分證（大小寫、居留證新式）遮掉', () => {
  assert.equal(scrub('寄到 abc.d+1@mail.example.com 謝謝'), '寄到 ［Email］ 謝謝');
  for (const t of ['A123456789', 'a223456789', 'F800000000', 'Z912345678'])
    assert.equal(scrub(`證號${t}`), '證號［身分證］', t);
});
test('客服電話、日期、金額、型號不遮', () => {
  for (const t of ['請撥 0800-021-921', '撥 119 或 1966', '2026-12-15 出貨', '$3,399', '每月 $149', 'WiZ PW007', 'KINYO DB-371', '保固到 2027-12-15', '訂單 AB1234567890'])
    assert.equal(scrub(t), t, t);
});
