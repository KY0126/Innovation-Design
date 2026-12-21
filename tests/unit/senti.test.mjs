// 12/21 留言情緒規則（supabase/functions/social-collect/index.ts 的 senti）：否定詞、抱怨詞、西英文
import test from 'node:test';
import assert from 'node:assert/strict';
import { src } from './_load.mjs';

// social-collect 是 Deno 程式；只取出 NEG、NEG_POS、POS 與 senti 這幾行在 Node 執行
const code = src('supabase/functions/social-collect/index.ts');
const pick = name => code.match(new RegExp(`^const ${name} = .*$`, 'm'))[0];
const senti = new Function([pick('NEG'), pick('NEG_POS'), pick('POS'), pick('senti').replace(': string', '')].join('\n') + '\nreturn senti;')();

test('正面詞前面有否定算負面', () => {
  for (const t of ['這台不好用', '一點都不划算', '沒有很專業', '不太推薦', '根本不值得']) assert.equal(senti(t), '負面', t);
});
test('抱怨、品質、等待算負面', () => {
  for (const t of ['冷氣洗完三個月就開始好臭', '小孩坐上去根本無法感應', '沒選隔日到貨半個月才會到', '風壓明顯不足', '客服都不回', 'una pena', 'sadly it does not']) assert.equal(senti(t), '負面', t);
});
test('稱讚、喜歡、期待算正面', () => {
  for (const t of ['冰箱也太美了吧', '瑪麗超可愛', '好期待下一集', '新人介紹的不錯', '防蚊乳液好方便', '❤️', 'Muchas gracias', 'excelente canción', 'so funny', '春風真的很帥']) assert.equal(senti(t), '正面', t);
});
test('提問與資訊算中立', () => {
  for (const t of ['請問解析度是4K還是2K', '想問這張聯名卡算是信用卡嗎', '0:11 是哪個號?', '您好~經由確認是可以更換的喔', '不好意思請問一下']) assert.equal(senti(t), '中立', t);
});
test('原有規則照舊', () => {
  assert.equal(senti('物流爛透了'), '負面');
  assert.equal(senti('超好用推推'), '正面');
});
